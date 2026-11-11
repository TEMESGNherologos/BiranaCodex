"use client"

import { useCallback, useEffect, useState } from "react"
import type { Editor } from "@tiptap/react"

// --- Hooks ---
import { useTiptapEditor } from "@/hooks/use-tiptap-editor"

// --- Shared Utils ---
import {
  DEFAULT_FORMATS,
  canSetNumberingFormat,
  getCurrentNumberingFormat,
  getFormatLabel,
  hasOrderedListInSchema,
  isEditorReady,
  isNumberingFormatActive,
  setNumberingFormat,
} from "./numbering-format-utils"

// --- Types ---
import type { NumberingFormat } from "./numbering-formats"

/**
 * Configuration for the numbering format dropdown menu functionality
 */
export interface UseNumberingFormatDropdownMenuConfig {
  /**
   * The Tiptap editor instance.
   */
  editor?: Editor | null
  /**
   * Available numbering formats to show in the dropdown.
   * @default DEFAULT_FORMATS
   */
  formats?: NumberingFormat[]
  /**
   * Whether the dropdown should hide when ordered list is not available.
   * @default false
   */
  hideWhenUnavailable?: boolean
}

/**
 * Determines if the numbering format dropdown should be shown
 */
function shouldShowNumberingFormatDropdown(params: {
  editor: Editor | null
  hideWhenUnavailable: boolean
  orderedListInSchema: boolean
  canChange: boolean
}): boolean {
  const { editor, hideWhenUnavailable, orderedListInSchema, canChange } = params

  if (!isEditorReady(editor)) return false

  if (!hideWhenUnavailable) {
    return true
  }

  if (!orderedListInSchema) return false

  if (!editor.isActive("code")) {
    return canChange
  }

  return true
}

/**
 * Custom hook that provides numbering format dropdown menu functionality for Tiptap editor
 *
 * @example
 * ```tsx
 * // Simple usage
 * function MyNumberingFormatDropdown() {
 *   const {
 *     isVisible,
 *     currentFormat,
 *     isActive,
 *     canToggle,
 *     formats,
 *   } = useNumberingFormatDropdownMenu()
 *
 *   if (!isVisible) return null
 *
 *   return (
 *     <DropdownMenu>
 *       // dropdown content
 *     </DropdownMenu>
 *   )
 * }
 *
 * // Advanced usage with configuration
 * function MyAdvancedNumberingFormatDropdown() {
 *   const {
 *     isVisible,
 *     currentFormat,
 *   } = useNumberingFormatDropdownMenu({
 *     editor: myEditor,
 *     formats: ["decimal", "decimal-paren", "decimal-nested"],
 *     hideWhenUnavailable: true,
 *   })
 *
 *   // component implementation
 * }
 * ```
 */
export function useNumberingFormatDropdownMenu(
  config?: UseNumberingFormatDropdownMenuConfig
) {
  const {
    editor: providedEditor,
    formats = DEFAULT_FORMATS,
    hideWhenUnavailable = false,
  } = config || {}

  const { editor } = useTiptapEditor(providedEditor)
  const [isVisible, setIsVisible] = useState(true)

  const orderedListInSchema = hasOrderedListInSchema(editor)
  const canToggle = canSetNumberingFormat(editor)
  const isActive = isNumberingFormatActive(editor, formats)
  const currentFormat = getCurrentNumberingFormat(editor) ?? "decimal"

  useEffect(() => {
    if (!editor) return

    const handleSelectionUpdate = () => {
      setIsVisible(
        shouldShowNumberingFormatDropdown({
          editor,
          hideWhenUnavailable,
          orderedListInSchema,
          canChange: canToggle,
        })
      )
    }

    handleSelectionUpdate()

    editor.on("selectionUpdate", handleSelectionUpdate)

    return () => {
      editor.off("selectionUpdate", handleSelectionUpdate)
    }
  }, [canToggle, editor, hideWhenUnavailable, orderedListInSchema])

  // Applies a format to the current/created ordered list. Returns whether it
  // succeeded so a custom UI can react (e.g. close its menu) on success only.
  const setFormat = useCallback(
    (format: NumberingFormat) => setNumberingFormat(editor, format),
    [editor]
  )

  // Whether a specific format is the one currently applied — for marking the
  // active item in a custom menu.
  const isFormatActive = useCallback(
    (format: NumberingFormat) => isNumberingFormatActive(editor, format),
    [editor]
  )

  return {
    isVisible,
    currentFormat,
    isActive,
    canToggle,
    formats,
    /** Apply a numbering format; returns `true` on success. */
    setFormat,
    /** Whether a given format is the active one (for an active marker). */
    isFormatActive,
    /** Human-readable preview label for a format, e.g. `"1. 2. 3."`. */
    getFormatLabel,
  }
}
