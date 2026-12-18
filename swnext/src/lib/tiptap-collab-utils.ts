import type { Editor } from "@tiptap/react"
import { isNodeTypeSelected } from "./tiptap-utils"

const COLORS = [
  "#958DF1",
  "#F98181",
  "#FBBC88",
  "#FAF594",
  "#70CFF8",
  "#94FADB",
  "#B9F18D",
]

export function getRandomCollabColor(): string {
  return COLORS[Math.floor(Math.random() * COLORS.length)]
}

export function getAvatar(name: string): string {
  const label = (name || "U").trim().slice(0, 2).toUpperCase()
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#1e6afe"/><text x="32" y="40" text-anchor="middle" font-family="system-ui,sans-serif" font-size="24" font-weight="700" fill="#ffffff">${label}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function getNodeDisplayName(editor: Editor | null): string {
  if (!editor) return "Text"
  if (editor.isActive("heading", { level: 1 })) return "Heading 1"
  if (editor.isActive("heading", { level: 2 })) return "Heading 2"
  if (editor.isActive("heading", { level: 3 })) return "Heading 3"
  if (editor.isActive("bulletList")) return "Bulleted list"
  if (editor.isActive("orderedList")) return "Numbered list"
  if (editor.isActive("taskList")) return "To-do list"
  if (editor.isActive("blockquote")) return "Blockquote"
  if (editor.isActive("codeBlock")) return "Code block"
  return "Text"
}

export function isSelectionValid(
  editor: Editor | null,
  selection?: Editor["state"]["selection"],
  excludedNodeTypes: string[] = ["imageUpload", "horizontalRule"]
): boolean {
  if (!editor) return false
  const sel = selection ?? editor.state.selection
  if (!sel || sel.empty) return false
  if (isNodeTypeSelected(editor, excludedNodeTypes, true)) return false
  const text = editor.state.doc.textBetween(sel.from, sel.to, " ")
  return text.trim().length > 0
}

export function isTextSelectionValid(editor: Editor | null): boolean {
  if (!editor) return false
  const { selection } = editor.state
  if (!selection || selection.empty) return false
  if ("node" in selection && selection.node) return false
  return isSelectionValid(editor, selection)
}

export function getElementOverflowPosition(
  targetElement: Element,
  containerElement: HTMLElement
): "top" | "bottom" | "both" | "none" {
  const targetRect = targetElement.getBoundingClientRect()
  const containerRect = containerElement.getBoundingClientRect()
  const isOverflowingTop = targetRect.top < containerRect.top
  const isOverflowingBottom = targetRect.bottom > containerRect.bottom
  if (isOverflowingTop && isOverflowingBottom) return "both"
  if (isOverflowingTop) return "top"
  if (isOverflowingBottom) return "bottom"
  return "none"
}

export function getSelectionBoundingRect(editor: Editor): DOMRect | null {
  try {
    const { selection } = editor.state
    const { from, to } = selection
    const start = editor.view.coordsAtPos(from)
    const end = editor.view.coordsAtPos(to)
    const left = Math.min(start.left, end.left)
    const right = Math.max(start.right, end.right)
    const top = Math.min(start.top, end.top)
    const bottom = Math.max(start.bottom, end.bottom)
    return new DOMRect(left, top, Math.max(1, right - left), Math.max(1, bottom - top))
  } catch {
    return null
  }
}
