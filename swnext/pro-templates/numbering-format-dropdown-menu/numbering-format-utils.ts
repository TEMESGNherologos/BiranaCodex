"use client"

import type { Editor } from "@tiptap/react"

// --- Lib ---
import { isNodeInSchema } from "@/lib/tiptap-utils"

// --- Types ---
import { NUMBERING_FORMAT_IDS } from "./numbering-formats"
import type { NumberingFormat } from "./numbering-formats"

// =============================================================================
// Format Labels & Defaults
// =============================================================================

export const NUMBERING_FORMAT_LABELS: Record<NumberingFormat, string> = {
  decimal: "1. 2. 3.",
  "decimal-paren": "1) 2) 3)",
  "decimal-nested": "1. 1.1. 1.1.1.",
  "upper-alpha": "A. B. C.",
  "lower-alpha": "a. b. c.",
  "upper-roman": "I. II. III.",
  "lower-roman": "i. ii. iii.",
  "decimal-zero": "01. 02. 03.",
}

/** All numbering format ids, in dropdown order — the one source of truth for ids. */
export const DEFAULT_FORMATS: NumberingFormat[] = NUMBERING_FORMAT_IDS

// =============================================================================
// Editor State Helpers
// =============================================================================

/**
 * Checks if the editor is valid and editable
 */
export function isEditorReady(editor: Editor | null): editor is Editor {
  return editor !== null && editor.isEditable
}

/**
 * Checks if ordered list is available in the schema
 */
export function hasOrderedListInSchema(editor: Editor | null): boolean {
  return isNodeInSchema("orderedList", editor)
}

/**
 * Gets the current numbering format of the active ordered list.
 * Returns the format id, "decimal" when none is set, or null when not in a list.
 */
export function getCurrentNumberingFormat(
  editor: Editor | null
): string | null {
  if (!isEditorReady(editor)) return null
  if (!editor.isActive("orderedList")) return null

  // OrderedListNumbering keeps the outermost list's format in sync on its
  // storage, so read it there instead of walking the document. A `null` value
  // means the list carries no explicit format yet — treat that as default decimal.
  return editor.storage.orderedListNumbering.activeNumberingFormat ?? "decimal"
}

/**
 * Checks if numbering format can be set in the current editor state
 */
export function canSetNumberingFormat(editor: Editor | null): boolean {
  if (!isEditorReady(editor)) return false
  if (!hasOrderedListInSchema(editor)) return false

  return true
}

/**
 * Checks if a specific numbering format is currently active
 */
export function isNumberingFormatActive(
  editor: Editor | null,
  format: NumberingFormat | NumberingFormat[]
): boolean {
  if (!isEditorReady(editor)) return false
  if (!editor.isActive("orderedList")) return false

  const currentFormat = getCurrentNumberingFormat(editor)
  if (!currentFormat) return false

  if (Array.isArray(format)) {
    return format.some((candidate) => candidate === currentFormat)
  }

  return currentFormat === format
}

/**
 * Sets the numbering format in the editor
 */
export function setNumberingFormat(
  editor: Editor | null,
  format: NumberingFormat
): boolean {
  if (!isEditorReady(editor)) return false
  if (!canSetNumberingFormat(editor)) return false

  try {
    // Already in a list → change its format. Otherwise start the list and apply
    // the format in one atomic command (a single undo step) — a plain chain
    // can't, because chained commands read the original, pre-toggle selection.
    if (editor.isActive("orderedList")) {
      return editor.chain().focus().setOrderedListNumberingFormat(format).run()
    }
    return editor.chain().focus().toggleOrderedListWithFormat(format).run()
  } catch {
    return false
  }
}

/**
 * Gets the label for a numbering format
 */
export function getFormatLabel(format: NumberingFormat): string {
  return NUMBERING_FORMAT_LABELS[format]
}
