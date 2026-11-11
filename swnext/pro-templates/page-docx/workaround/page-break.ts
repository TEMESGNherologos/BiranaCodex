import { Extension } from "@tiptap/core"
import type { Editor } from "@tiptap/react"
import type {
  Fragment,
  Node as ProseMirrorNode,
  NodeType,
  ResolvedPos,
} from "@tiptap/pm/model"
import {
  TextSelection,
  type Selection as ProseMirrorSelection,
} from "@tiptap/pm/state"

/* -------------------------------------------------------------------------- */
/* Scrolling                                                                  */
/* -------------------------------------------------------------------------- */

/** Invoke `callback` after `frames` animation frames have elapsed. */
function runAfterFrames(frames: number, callback: () => void): void {
  if (frames <= 0) {
    callback()
    return
  }
  window.requestAnimationFrame(() => runAfterFrames(frames - 1, callback))
}

/**
 * Scroll the current selection into view once Pages has re-laid out the page.
 * Pages reflows over a few frames, so we re-scroll after 2 and after 4 frames
 * to land on the final position instead of an intermediate one.
 */
function scrollSelectionIntoViewAfterPageLayout(editor: Editor): void {
  if (typeof window === "undefined") return

  const scrollSelectionIntoView = () => {
    if (editor.isDestroyed) return

    const { view } = editor
    let domAtPos
    try {
      domAtPos = view.domAtPos(view.state.selection.from)
    } catch {
      return
    }

    const element =
      domAtPos.node instanceof HTMLElement
        ? domAtPos.node
        : domAtPos.node.parentElement
    element?.scrollIntoView({ block: "center", inline: "nearest" })
  }

  runAfterFrames(2, scrollSelectionIntoView)
  runAfterFrames(4, scrollSelectionIntoView)
}

/* -------------------------------------------------------------------------- */
/* Node / selection predicates                                                */
/* -------------------------------------------------------------------------- */

function isEmptyParagraph(
  node: ProseMirrorNode | null | undefined,
  paragraph: NodeType
): node is ProseMirrorNode {
  return !!node && node.type === paragraph && node.content.size === 0
}

/** True when the selection is a collapsed caret inside an empty paragraph. */
function isCaretInEmptyParagraph(
  selection: ProseMirrorSelection,
  paragraph: NodeType | undefined
): boolean {
  const { $from, empty } = selection
  return (
    empty &&
    $from.depth > 0 &&
    $from.parent.type === paragraph &&
    $from.parent.content.size === 0
  )
}

/* -------------------------------------------------------------------------- */
/* Page break node                                                            */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* Pages-aware re-scroll after a page break is inserted                       */
/* -------------------------------------------------------------------------- */

/** True when `fragment` contains a node of `type` at any depth. */
function fragmentContainsType(fragment: Fragment, type: NodeType): boolean {
  let found = false

  fragment.forEach((node) => {
    if (found) return
    if (node.type === type) found = true
    else if (node.content.size > 0)
      found = fragmentContainsType(node.content, type)
  })

  return found
}

/**
 * Re-scroll the caret into view whenever a transaction inserts a page break.
 * The base extension scrolls once, but Pages keeps reflowing for a few frames;
 * this lands the caret on the final position. Large slices (e.g. `setContent`)
 * are ignored so we only react to edits.
 */
export const PageBreakPagesScroll = Extension.create({
  name: "pageBreakPagesScroll",

  onTransaction({ transaction }) {
    if (!transaction.docChanged) return

    const pageBreak = this.editor.schema.nodes.pageBreak
    if (!pageBreak) return

    const insertedPageBreak = transaction.steps.some((step) => {
      const slice = (step as { slice?: { content: Fragment } }).slice
      return (
        !!slice &&
        slice.content.size <= 12 &&
        fragmentContainsType(slice.content, pageBreak)
      )
    })

    if (insertedPageBreak) {
      scrollSelectionIntoViewAfterPageLayout(this.editor)
    }
  },
})

/* -------------------------------------------------------------------------- */
/* Backspace: locate an adjacent page break across empty paragraphs           */
/* -------------------------------------------------------------------------- */

/** Position of the page break reached by stepping back over empty paragraphs. */
function findPageBreakBefore(
  $from: ResolvedPos,
  pageBreak: NodeType,
  paragraph: NodeType
): number | null {
  const { doc } = $from
  let pos = $from.before($from.depth)

  while (pos > 0) {
    const node = doc.resolve(pos).nodeBefore
    if (!node) return null

    const nodePos = pos - node.nodeSize
    if (node.type === pageBreak) return nodePos
    if (!isEmptyParagraph(node, paragraph)) return null

    pos = nodePos
  }

  return null
}

/** Position of the page break reached by stepping past empty paragraphs. */
function findPageBreakAfter(
  $from: ResolvedPos,
  pageBreak: NodeType,
  paragraph: NodeType
): number | null {
  const { doc } = $from
  let pos = $from.after($from.depth)

  while (pos < doc.content.size) {
    const node = doc.resolve(pos).nodeAfter
    if (!node) return null

    if (node.type === pageBreak) return pos
    if (!isEmptyParagraph(node, paragraph)) return null

    pos += node.nodeSize
  }

  return null
}

export const PageBreakBackspaceWorkaround = Extension.create({
  name: "pageBreakBackspaceWorkaround",
  addKeyboardShortcuts() {
    return {
      Backspace: () => {
        const { state, view } = this.editor
        const pageBreak = state.schema.nodes.pageBreak
        const paragraph = state.schema.nodes.paragraph

        // Only intercept from an empty paragraph; otherwise Backspace is normal.
        if (
          !pageBreak ||
          !paragraph ||
          !isCaretInEmptyParagraph(state.selection, paragraph)
        ) {
          return false
        }

        const { $from } = state.selection
        const breakPos =
          findPageBreakBefore($from, pageBreak, paragraph) ??
          findPageBreakAfter($from, pageBreak, paragraph)
        const breakNode = breakPos === null ? null : state.doc.nodeAt(breakPos)

        if (breakPos === null || !breakNode) return false

        const tr = state.tr.delete(breakPos, breakPos + breakNode.nodeSize)
        tr.setSelection(
          TextSelection.create(tr.doc, tr.mapping.map(state.selection.from, -1))
        )
        tr.scrollIntoView()
        view.dispatch(tr)

        return true
      },
    }
  },
})
