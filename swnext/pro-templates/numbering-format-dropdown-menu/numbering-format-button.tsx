"use client"

import { forwardRef, useCallback } from "react"

// --- Hooks ---
import { useTiptapEditor } from "@/hooks/use-tiptap-editor"

// --- UI Primitives ---
import type { ButtonProps } from "@/components/tiptap-ui-primitive/button"
import { Button } from "@/components/tiptap-ui-primitive/button"

// --- Tiptap UI ---
import type { UseNumberingFormatButtonConfig } from "./use-numbering-format-button"
import { useNumberingFormatButton } from "./use-numbering-format-button"

// --- Types ---
import type { NumberingFormat } from "./numbering-formats"

import "./numbering-format-button.scss"

export interface NumberingFormatButtonProps
  extends Omit<ButtonProps, "type">, UseNumberingFormatButtonConfig {}

type PreviewItem = { level: 1 | 2 | 3; marker: string }

const PREVIEW_FORMATS: Record<NumberingFormat, PreviewItem[]> = {
  decimal: [
    { level: 1, marker: "1." },
    { level: 2, marker: "a." },
    { level: 2, marker: "b." },
    { level: 3, marker: "i." },
    { level: 1, marker: "2." },
  ],
  "decimal-paren": [
    { level: 1, marker: "1)" },
    { level: 2, marker: "a)" },
    { level: 2, marker: "b)" },
    { level: 3, marker: "i)" },
    { level: 1, marker: "2)" },
  ],
  "decimal-nested": [
    { level: 1, marker: "1." },
    { level: 2, marker: "1.1." },
    { level: 2, marker: "1.2." },
    { level: 3, marker: "1.2.1." },
    { level: 1, marker: "2." },
  ],
  "upper-alpha": [
    { level: 1, marker: "A." },
    { level: 2, marker: "a." },
    { level: 2, marker: "b." },
    { level: 3, marker: "i." },
    { level: 1, marker: "B." },
  ],
  "lower-alpha": [
    { level: 1, marker: "a." },
    { level: 2, marker: "1." },
    { level: 2, marker: "2." },
    { level: 3, marker: "i." },
    { level: 1, marker: "b." },
  ],
  "upper-roman": [
    { level: 1, marker: "I." },
    { level: 2, marker: "A." },
    { level: 2, marker: "B." },
    { level: 3, marker: "1." },
    { level: 1, marker: "II." },
  ],
  "lower-roman": [
    { level: 1, marker: "i." },
    { level: 2, marker: "1." },
    { level: 2, marker: "2." },
    { level: 3, marker: "a." },
    { level: 1, marker: "ii." },
  ],
  "decimal-zero": [
    { level: 1, marker: "01." },
    { level: 2, marker: "a." },
    { level: 2, marker: "b." },
    { level: 3, marker: "i." },
    { level: 1, marker: "02." },
  ],
}

function NumberingPreview({ format }: { format: NumberingFormat }) {
  const items = PREVIEW_FORMATS[format]

  return (
    <div className="preview">
      {items.map((item) => (
        <div
          key={`${item.level}-${item.marker}`}
          className={`preview__item preview__item--l${item.level}`}
        >
          <span className="preview__marker">{item.marker}</span>
          <span className="preview__line" />
        </div>
      ))}
    </div>
  )
}

/**
 * Button component for setting numbering format in a Tiptap editor.
 *
 * For custom button implementations, use the `useNumberingFormatButton` hook instead.
 */
export const NumberingFormatButton = forwardRef<
  HTMLButtonElement,
  NumberingFormatButtonProps
>(
  (
    {
      editor: providedEditor,
      format,
      hideWhenUnavailable = false,
      onFormatSet,
      onClick,
      children,
      ...buttonProps
    },
    ref
  ) => {
    const { editor } = useTiptapEditor(providedEditor)
    const { isVisible, canSet, isActive, handleSetFormat, label } =
      useNumberingFormatButton({
        editor,
        format,
        hideWhenUnavailable,
        onFormatSet,
      })

    const handleClick = useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        handleSetFormat()
      },
      [handleSetFormat, onClick]
    )

    if (!isVisible) {
      return null
    }

    return (
      <Button
        type="button"
        data-style="ghost"
        data-active-state={isActive ? "on" : "off"}
        role="button"
        tabIndex={-1}
        disabled={!canSet}
        data-disabled={!canSet}
        aria-label={label}
        aria-pressed={isActive}
        tooltip={label}
        onClick={handleClick}
        {...buttonProps}
        ref={ref}
        style={{ height: "auto" }}
      >
        {children ?? <NumberingPreview format={format} />}
      </Button>
    )
  }
)

NumberingFormatButton.displayName = "NumberingFormatButton"
