"use client"

import { useCallback, useEffect, useState } from "react"
import { type Editor } from "@tiptap/react"

// --- Hooks ---
import { useTiptapEditor } from "@/hooks/use-tiptap-editor"

// --- Shared Utils ---
import {
  canSetNumberingFormat,
  isNumberingFormatActive,
  setNumberingFormat,
  getFormatLabel,
  hasOrderedListInSchema,
  isEditorReady,
} from "./numbering-format-utils"

// --- Types ---
import type { NumberingFormat } from "./numbering-formats"

/**
 * Configuration for the numbering format button functionality
 */
export interface UseNumberingFormatButtonConfig {
  /**
   * The Tiptap editor instance.
   */
  editor?: Editor | null
  /**
   * The numbering format to set.
   */
  format: NumberingFormat
  /**
   * Whether the button should hide when ordered list is not available.
   * @default false
   */
  hideWhenUnavailable?: boolean
  /**
   * Callback function called after successfully setting the format.
   */
  onFormatSet?: () => void
}

/**
 * Determines if the numbering format button should be shown
 */
function shouldShowNumberingFormatButton(params: {
  editor: Editor | null
  hideWhenUnavailable: boolean
}): boolean {
  const { editor, hideWhenUnavailable } = params

  if (!isEditorReady(editor)) return false

  if (!hideWhenUnavailable) {
    return true
  }

  if (!hasOrderedListInSchema(editor)) return false

  return canSetNumberingFormat(editor)
}

/**
 * Custom hook that provides numbering format button functionality for Tiptap editor
 *
 * @example
 * ```tsx
 * // Simple usage
 * function MyNumberingFormatButton() {
 *   const { isVisible, handleSetFormat, isActive } = useNumberingFormatButton({
 *     format: "decimal"
 *   })
 *
 *   if (!isVisible) return null
 *
 *   return <button onClick={handleSetFormat}>1. 2. 3.</button>
 * }
 *
 * // Advanced usage with configuration
 * function MyAdvancedNumberingFormatButton() {
 *   const { isVisible, handleSetFormat, label, isActive } = useNumberingFormatButton({
 *     format: "decimal-nested",
 *     editor: myEditor,
 *     hideWhenUnavailable: true,
 *     onFormatSet: closeMenu
 *   })
 *
 *   if (!isVisible) return null
 *
 *   return (
 *     <MyButton
 *       onClick={handleSetFormat}
 *       aria-label={label}
 *       aria-pressed={isActive}
 *     >
 *       {label}
 *     </MyButton>
 *   )
 * }
 * ```
 */
export function useNumberingFormatButton(
  config: UseNumberingFormatButtonConfig
) {
  const {
    editor: providedEditor,
    format,
    hideWhenUnavailable = false,
    onFormatSet,
  } = config

  const { editor } = useTiptapEditor(providedEditor)
  const [isVisible, setIsVisible] = useState<boolean>(true)
  const canSet = canSetNumberingFormat(editor)
  const isActive = isNumberingFormatActive(editor, format)

  useEffect(() => {
    if (!editor) return

    const handleSelectionUpdate = () => {
      setIsVisible(
        shouldShowNumberingFormatButton({ editor, hideWhenUnavailable })
      )
    }

    handleSelectionUpdate()

    editor.on("selectionUpdate", handleSelectionUpdate)

    return () => {
      editor.off("selectionUpdate", handleSelectionUpdate)
    }
  }, [editor, format, hideWhenUnavailable])

  const handleSetFormat = useCallback(() => {
    if (!editor) return false

    const success = setNumberingFormat(editor, format)
    if (success) {
      onFormatSet?.()
    }
    return success
  }, [editor, format, onFormatSet])

  return {
    isVisible,
    isActive,
    handleSetFormat,
    canSet,
    label: getFormatLabel(format),
  }
}
