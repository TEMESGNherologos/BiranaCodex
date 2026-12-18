import type { Node as PMNode, ResolvedPos } from "@tiptap/pm/model"
import type { Transaction } from "@tiptap/pm/state"
import type { Editor } from "@tiptap/react"

export const MAX_FILE_SIZE = 5 * 1024 * 1024

export const MAC_SYMBOLS: Record<string, string> = {
  mod: "⌘",
  command: "⌘",
  meta: "⌘",
  ctrl: "⌃",
  control: "⌃",
  alt: "⌥",
  option: "⌥",
  shift: "⇧",
  enter: "⏎",
  return: "⏎",
  backspace: "⌫",
  delete: "⌦",
  escape: "⎋",
  esc: "⎋",
  tab: "⇥",
  space: "␣",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
}

export const SR_ONLY: React.CSSProperties = {
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  borderWidth: 0,
}

export function cn(...classes: unknown[]): string {
  return classes
    .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
    .join(" ")
}

export function isMac(): boolean {
  if (typeof navigator === "undefined") return false
  return /Mac|iPod|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function formatShortcutKey(
  shortcutKeys: string | undefined,
  delimiter = "+",
  capitalize = true
): string[] {
  if (!shortcutKeys) return []
  const mac = isMac()
  return shortcutKeys
    .split(delimiter)
    .map((k) => k.trim())
    .filter(Boolean)
    .map((k) => {
      const lower = k.toLowerCase()
      if (mac && MAC_SYMBOLS[lower]) return MAC_SYMBOLS[lower]
      if (lower === "mod") return mac ? "⌘" : "Ctrl"
      return capitalize ? k.charAt(0).toUpperCase() + k.slice(1) : k
    })
}

export function parseShortcutKeys(props: {
  shortcutKeys: string | undefined
  delimiter?: string
  capitalize?: boolean
}): string[] {
  return formatShortcutKey(
    props.shortcutKeys,
    props.delimiter ?? "+",
    props.capitalize ?? true
  )
}

export function isValidPosition(pos: number | null | undefined): pos is number {
  return typeof pos === "number" && Number.isFinite(pos) && pos >= 0
}

export function isExtensionAvailable(
  editor: Editor | null,
  extensionNames: string | string[],
  _opts?: { silent?: boolean }
): boolean {
  if (!editor) return false
  const names = Array.isArray(extensionNames) ? extensionNames : [extensionNames]
  const loaded = editor.extensionManager.extensions.map((e) => e.name)
  return names.some((name) => loaded.includes(name))
}

export function isNodeInSchema(nodeName: string, editor: Editor | null): boolean {
  if (!editor?.schema) return false
  return Boolean(editor.schema.nodes[nodeName])
}

export function isMarkInSchema(markName: string, editor: Editor | null): boolean {
  if (!editor?.schema) return false
  return Boolean(editor.schema.marks[markName])
}

export function isNodeTypeSelected(
  editor: Editor | null,
  types: string[] = [],
  checkAncestor = false
): boolean {
  if (!editor || !editor.state.selection) return false
  const { selection } = editor.state
  if ("node" in selection && selection.node) {
    const nodeName = (selection.node as PMNode).type.name
    if (types.includes(nodeName)) return true
  }
  if (checkAncestor) {
    const { $from } = selection
    for (let d = $from.depth; d >= 0; d--) {
      if (types.includes($from.node(d).type.name)) return true
    }
  }
  return types.some((t) => editor.isActive(t))
}

export function selectionWithinConvertibleTypes(
  editor: Editor | null,
  types: string[] = []
): boolean {
  if (!editor || types.length === 0) return false
  const { $from } = editor.state.selection
  for (let d = $from.depth; d >= 0; d--) {
    if (types.includes($from.node(d).type.name)) return true
  }
  return false
}

export function findNodePosition(params: {
  editor: Editor | null
  node?: PMNode | null
  nodePos?: number | null
}): { pos: number; node: PMNode } | null {
  const { editor, node, nodePos } = params
  if (!editor || !editor.state?.doc) return null

  if (isValidPosition(nodePos)) {
    try {
      const atPos = editor.state.doc.nodeAt(nodePos)
      if (atPos) return { pos: nodePos, node: atPos }
    } catch {
      // ignore invalid position
    }
  }

  if (node) {
    let found: { pos: number; node: PMNode } | null = null
    editor.state.doc.descendants((cur, pos) => {
      if (found) return false
      if (cur === node) {
        found = { pos, node: cur }
        return false
      }
      return true
    })
    return found
  }

  return null
}

export function getSelectedNodesOfType(
  selection: Editor["state"]["selection"],
  types: string[]
): { node: PMNode; pos: number }[] {
  const result: { node: PMNode; pos: number }[] = []
  if (!selection) return result

  if ("node" in selection && selection.node) {
    const n = selection.node as PMNode
    if (types.includes(n.type.name)) {
      result.push({ node: n, pos: selection.from })
      return result
    }
  }

  const { $from, $to } = selection
  const doc = $from.doc
  doc.nodesBetween($from.pos, $to.pos, (node, pos) => {
    if (types.includes(node.type.name)) {
      result.push({ node, pos })
    }
  })

  if (result.length === 0) {
    for (let d = $from.depth; d > 0; d--) {
      const n = $from.node(d)
      if (types.includes(n.type.name)) {
        result.push({ node: n, pos: $from.before(d) })
        break
      }
    }
  }

  return result
}

export function getSelectedBlockNodes(editor: Editor): PMNode[] {
  const blocks: PMNode[] = []
  if (!editor?.state) return blocks
  const { $from, $to } = editor.state.selection
  editor.state.doc.nodesBetween($from.pos, $to.pos, (node) => {
    if (node.isBlock) {
      blocks.push(node)
      return false
    }
    return true
  })
  return blocks
}

export function selectCurrentBlockContent(editor: Editor): void {
  if (!editor?.state) return
  const { selection } = editor.state
  if (!selection.empty) return
  const { $from } = selection
  if ($from.depth < 1) return
  const start = $from.start($from.depth)
  const end = $from.end($from.depth)
  if (end > start) {
    editor.commands.setTextSelection({ from: start, to: end })
  }
}

export function getAnchorNodeAndPos(
  editor: Editor,
  node?: PMNode | null,
  nodePos?: number | null
): { pos: number; node: PMNode } | null {
  const found = findNodePosition({ editor, node, nodePos })
  if (found) return found
  const { $from } = editor.state.selection
  if ($from.depth >= 1) {
    return { pos: $from.before(1), node: $from.node(1) }
  }
  return null
}

export function findParentNodeClosestToPos(
  $pos: ResolvedPos,
  predicate: (node: PMNode) => boolean
): { pos: number; start: number; depth: number; node: PMNode } | undefined {
  for (let i = $pos.depth; i > 0; i--) {
    const node = $pos.node(i)
    if (predicate(node)) {
      return {
        pos: i > 0 ? $pos.before(i) : 0,
        start: $pos.start(i),
        depth: i,
        node,
      }
    }
  }
  return undefined
}

export function updateNodesAttr<T = any>(
  tr: Transaction,
  targets: { node: PMNode; pos: number }[],
  attrName: string,
  valueOrUpdater: T | ((prev: T) => T)
): boolean {
  let changed = false
  for (const { node, pos } of targets) {
    const prev = node.attrs?.[attrName] as T
    const next =
      typeof valueOrUpdater === "function"
        ? (valueOrUpdater as (p: T) => T)(prev)
        : valueOrUpdater
    if (prev !== next) {
      tr.setNodeMarkup(pos, undefined, { ...node.attrs, [attrName]: next })
      changed = true
    }
  }
  return changed
}

export function sanitizeUrl(
  inputUrl: string,
  baseUrl?: string,
  protocols: string[] = ["http", "https", "mailto", "tel"]
): string {
  const trimmed = inputUrl.trim()
  if (!trimmed) return "#"
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return trimmed
  try {
    const parsed = new URL(trimmed, baseUrl || "https://example.com")
    const proto = parsed.protocol.replace(":", "").toLowerCase()
    if (!protocols.includes(proto)) return "#"
    return trimmed
  } catch {
    return "#"
  }
}

export function handleImageUpload(
  file: File,
  onProgress?: (event: { progress: number }) => void,
  abortSignal?: AbortSignal
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file selected"))
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      reject(new Error("File size exceeds 5MB limit"))
      return
    }
    const reader = new FileReader()
    const onAbort = () => {
      reader.abort()
      reject(new Error("Upload cancelled"))
    }
    abortSignal?.addEventListener("abort", onAbort, { once: true })
    reader.onprogress = (ev) => {
      if (ev.lengthComputable) {
        onProgress?.({ progress: Math.round((ev.loaded / ev.total) * 100) })
      }
    }
    reader.onload = () => {
      abortSignal?.removeEventListener("abort", onAbort)
      onProgress?.({ progress: 100 })
      if (typeof reader.result === "string") resolve(reader.result)
      else reject(new Error("Failed to read image"))
    }
    reader.onerror = () => {
      abortSignal?.removeEventListener("abort", onAbort)
      reject(new Error("Failed to read image"))
    }
    reader.readAsDataURL(file)
  })
}

export function focusNextNode(editor: Editor): boolean {
  const { state, view } = editor
  const { selection } = state
  const nextPos = Math.min(state.doc.content.size, selection.to + 1)
  try {
    const tr = state.tr.setSelection(
      (selection.constructor as any).near(state.doc.resolve(nextPos))
    )
    view.dispatch(tr)
    view.focus()
    return true
  } catch {
    return false
  }
}
