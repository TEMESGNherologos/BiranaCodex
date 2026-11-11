"use client"

import { useEffect } from "react"
import { type Editor } from "@tiptap/react"
import { NodeSelection } from "@tiptap/pm/state"

// --- Hooks ---
import {
  HIDE_FLOATING_META,
  selectNodeAndHideFloating,
} from "@/hooks/use-floating-toolbar-visibility"

const DRAG_SCROLL_ZONE = 64
const DRAG_SCROLL_MAX_STEP = 20

function findScrollContainer(element: HTMLElement): HTMLElement {
  let current: HTMLElement | null = element
  while (current) {
    const { overflowY } = window.getComputedStyle(current)
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      current.scrollHeight > current.clientHeight
    ) {
      return current
    }
    current = current.parentElement
  }
  return (document.scrollingElement as HTMLElement) ?? document.documentElement
}

/**
 * Drives block dragging with pointer events instead of the browser's native
 * drag-and-drop session. During a native drag the OS owns the cursor (CSS
 * `cursor` is ignored, so a grab cursor is impossible) — we cancel the native
 * session at `dragstart` and replay the gesture as synthetic dragover/drop
 * events. The drag-handle extension still computes the dragged range (its
 * dragstart listener runs on the canceled event and sets `view.dragging`),
 * and ProseMirror + the dropcursor plugin treat the synthetic events exactly
 * like native ones.
 *
 * Native drags that don't involve the handle (text selections) keep their
 * session; for those we correct `dataTransfer.dropEffect` so the cursor
 * reflects the move that actually happens on drop.
 *
 * @param editor The editor the drag handle belongs to
 * @param anchorRef Ref to an element rendered inside the DragHandle portal;
 * its parent is the draggable `.drag-handle` element
 * @param nodePosRef Position of the block the handle is attached to (from
 * onNodeChange) — the drag source when the extension can't resolve one
 */
export function usePointerDrag(
  editor: Editor | null,
  anchorRef: { current: HTMLDivElement | null },
  nodePosRef: { current: number }
) {
  useEffect(() => {
    if (!editor) return

    // During a native drag the cursor is driven by dataTransfer.dropEffect,
    // which browsers default to "copy"; editor-originated drags move the
    // dragged content, so advertise them as such.
    const handleDragOver = (event: DragEvent) => {
      if (!editor.view.dragging || !event.dataTransfer) return
      event.dataTransfer.dropEffect = editor.view.dragging.move
        ? "move"
        : "copy"
    }

    const editorDom = editor.view.dom
    editorDom.addEventListener("dragover", handleDragOver)
    return () => editorDom.removeEventListener("dragover", handleDragOver)
  }, [editor])

  useEffect(() => {
    if (!editor) return
    // the DragHandle portal target is the draggable `.drag-handle` element
    const handleElement = anchorRef.current?.parentElement
    if (!handleElement) return

    const { view } = editor
    // Never read on drop: ProseMirror uses view.dragging.slice for
    // editor-originated drags.
    const dataTransfer = new DataTransfer()

    let pointerId = -1
    let active = false
    let sawDragStart = false
    let lastX = 0
    let lastY = 0
    let grabOffsetX = 0
    let grabOffsetY = 0
    let insideEditor = false
    let preview: HTMLDivElement | null = null
    let cursorStyle: HTMLStyleElement | null = null
    let scrollContainer: HTMLElement | null = null
    let scrollTimer = -1

    const dispatchDragEvent = (
      type: string,
      target: EventTarget,
      x: number,
      y: number
    ) => {
      target.dispatchEvent(
        new DragEvent(type, {
          dataTransfer,
          bubbles: true,
          cancelable: true,
          clientX: x,
          clientY: y,
        })
      )
    }

    const isOverEditor = (x: number, y: number) => {
      const rect = view.dom.getBoundingClientRect()
      return (
        x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
      )
    }

    const positionPreview = () => {
      if (preview) {
        preview.style.transform = `translate(${lastX - grabOffsetX}px, ${lastY - grabOffsetY}px)`
      }
    }

    const syncDropIndicator = () => {
      if (isOverEditor(lastX, lastY)) {
        insideEditor = true
        dispatchDragEvent("dragover", view.dom, lastX, lastY)
      } else if (insideEditor) {
        insideEditor = false
        dispatchDragEvent("dragleave", view.dom, lastX, lastY)
      }
    }

    const autoScroll = () => {
      if (!scrollContainer) return
      const isRoot = scrollContainer === document.scrollingElement
      const rect = isRoot ? null : scrollContainer.getBoundingClientRect()
      const top = rect ? rect.top : 0
      const bottom = rect ? rect.bottom : window.innerHeight
      let step = 0
      if (lastY < top + DRAG_SCROLL_ZONE) {
        step = -Math.min(
          DRAG_SCROLL_MAX_STEP,
          Math.ceil((top + DRAG_SCROLL_ZONE - lastY) / 4)
        )
      } else if (lastY > bottom - DRAG_SCROLL_ZONE) {
        step = Math.min(
          DRAG_SCROLL_MAX_STEP,
          Math.ceil((lastY - (bottom - DRAG_SCROLL_ZONE)) / 4)
        )
      }
      if (step !== 0) {
        scrollContainer.scrollTop += step
        syncDropIndicator()
      }
    }

    const buildPreview = () => {
      const dom = view.nodeDOM(view.state.selection.from)
      if (!(dom instanceof HTMLElement)) return
      const rect = dom.getBoundingClientRect()
      grabOffsetX = lastX - rect.left
      grabOffsetY = lastY - rect.top
      preview = document.createElement("div")
      preview.dataset.dragPreview = "true"
      preview.setAttribute("aria-hidden", "true")
      // carry the editor's classes so scoped document styles apply to the clone
      preview.className = view.dom.className
      Object.assign(preview.style, {
        position: "fixed",
        left: "0",
        top: "0",
        width: `${rect.width}px`,
        maxHeight: "40vh",
        overflow: "hidden",
        margin: "0",
        padding: "0",
        background: "transparent",
        opacity: "0.5",
        pointerEvents: "none",
        zIndex: "1000",
        willChange: "transform",
      })
      preview.appendChild(dom.cloneNode(true))
      // the clone is presentation-only; duplicated ids would break anchor lookups
      preview.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"))
      document.body.appendChild(preview)
      positionPreview()
    }

    const suppressNextClick = () => {
      const block = (event: MouseEvent) => {
        event.preventDefault()
        event.stopPropagation()
      }
      window.addEventListener("click", block, { capture: true, once: true })
      window.setTimeout(
        () => window.removeEventListener("click", block, { capture: true }),
        150
      )
    }

    const teardown = () => {
      if (pointerId !== -1) {
        try {
          handleElement.releasePointerCapture(pointerId)
        } catch {
          // pointer already released
        }
      }
      active = false
      insideEditor = false
      pointerId = -1
      sawDragStart = false
      window.clearInterval(scrollTimer)
      document.removeEventListener("keydown", onKeyDown, true)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("pointercancel", onPointerCancel)
      cursorStyle?.remove()
      cursorStyle = null
      preview?.remove()
      preview = null
      scrollContainer = null
    }

    // Notion parity: a dropped block ends up node-selected with the floating
    // toolbar suppressed. The drag-handle extension re-selects dropped blocks
    // (in a rAF after drop) as a NodeRangeSelection, which paints no highlight
    // and half-enables the floating toolbar — this runs after that restore.
    const selectDroppedBlocks = () => {
      if (editor.isDestroyed) return
      const { state } = editor
      const { selection } = state
      if (selection.empty || selection.visible) return
      // table plugins may leave the selection inside the dropped block (e.g.
      // a CellSelection) — node-select the top-level block containing it
      const $from = state.doc.resolve(selection.from)
      const blockPos = $from.depth > 0 ? $from.before(1) : selection.from
      const node = state.doc.nodeAt(blockPos)
      const isSingleNode = node && selection.to <= blockPos + node.nodeSize
      if (isSingleNode && NodeSelection.isSelectable(node)) {
        selectNodeAndHideFloating(editor, blockPos)
      } else {
        // multi-block drop: keep the range, just suppress the toolbar
        view.dispatch(
          state.tr.setSelection(selection).setMeta(HIDE_FLOATING_META, true)
        )
      }
    }

    const finishDrag = (x: number, y: number, drop: boolean) => {
      if (drop && isOverEditor(x, y)) {
        dispatchDragEvent("drop", view.dom, x, y)
        // registered after the extension's restore rAF, so it runs after it
        window.requestAnimationFrame(selectDroppedBlocks)
      } else {
        dispatchDragEvent("dragend", view.dom, x, y)
        view.dragging = null
      }
      dispatchDragEvent("dragend", handleElement, x, y)
      teardown()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      finishDrag(lastX, lastY, false)
      // the pointer is still down — swallow the click of its upcoming release
      window.addEventListener("pointerup", () => suppressNextClick(), {
        capture: true,
        once: true,
      })
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      lastX = event.clientX
      lastY = event.clientY
      if (!active) return
      event.preventDefault()
      positionPreview()
      syncDropIndicator()
    }

    // A dragstart we canceled without managing to activate leaves the
    // extension mid-drag (pointer-events off, isDragging set) — natively its
    // dragend would fire on release, so send it ourselves.
    const abortGesture = (x: number, y: number) => {
      if (sawDragStart) {
        view.dragging = null
        dispatchDragEvent("dragend", handleElement, x, y)
      }
      teardown()
    }

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      if (active) {
        finishDrag(event.clientX, event.clientY, true)
        suppressNextClick()
      } else {
        abortGesture(event.clientX, event.clientY)
      }
    }

    const onPointerCancel = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      if (active) finishDrag(event.clientX, event.clientY, false)
      else abortGesture(event.clientX, event.clientY)
    }

    const activate = () => {
      // extension bailed (no draggable range) or the pointer was already
      // released — let the gesture die
      if (!view.dragging || active || pointerId === -1) return
      active = true
      cursorStyle = document.createElement("style")
      cursorStyle.textContent = "* { cursor: grabbing !important; }"
      document.head.appendChild(cursorStyle)
      buildPreview()
      scrollContainer = findScrollContainer(view.dom)
      scrollTimer = window.setInterval(autoScroll, 50)
      document.addEventListener("keydown", onKeyDown, true)
      try {
        // keep receiving pointer events over iframes and embeds
        handleElement.setPointerCapture(pointerId)
      } catch {
        // pointer no longer active — pointerup will tear down
      }
      syncDropIndicator()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return
      pointerId = event.pointerId
      lastX = event.clientX
      lastY = event.clientY
      // a canceled dragstart elsewhere (e.g. tiptap's NodeView.stopEvent on
      // node views without a data-drag-handle) leaves view.dragging stale;
      // clear it so this gesture starts from the truth
      view.dragging = null
      window.addEventListener("pointermove", onPointerMove)
      window.addEventListener("pointerup", onPointerUp)
      window.addEventListener("pointercancel", onPointerCancel)
    }

    // Bubble phase: the extension's dragstart listener sits at the target, so
    // by the time this runs it has already set view.dragging. Canceling here
    // still prevents the native drag session (checked after dispatch), which
    // keeps the cursor ours. Don't defer activation — microtasks run between
    // the listeners of a trusted event, before view.dragging exists.
    const onNativeDragStart = (event: DragEvent) => {
      if (!event.isTrusted || pointerId === -1) return
      if (
        !(event.target instanceof Node) ||
        !handleElement.contains(event.target)
      ) {
        return
      }
      event.preventDefault()
      sawDragStart = true
      // The extension's coordinate-based range finder bails on node views
      // whose inner position doesn't resolve to a child node (e.g. the
      // caption-carrying image) — fall back to dragging the block the handle
      // is attached to.
      if (!view.dragging) {
        const pos = nodePosRef.current
        const node = pos >= 0 ? view.state.doc.nodeAt(pos) : null
        if (node && NodeSelection.isSelectable(node)) {
          const selection = NodeSelection.create(view.state.doc, pos)
          view.dispatch(view.state.tr.setSelection(selection))
          view.dragging = { slice: selection.content(), move: true }
        }
      }
      activate()
    }

    handleElement.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("dragstart", onNativeDragStart)

    return () => {
      handleElement.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("dragstart", onNativeDragStart)
      teardown()
    }
  }, [editor, anchorRef, nodePosRef])
}
