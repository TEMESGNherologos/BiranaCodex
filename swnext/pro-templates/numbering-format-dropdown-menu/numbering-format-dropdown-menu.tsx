"use client"

import { forwardRef, useCallback, useState } from "react"

// --- Hooks ---
import { useTiptapEditor } from "@/hooks/use-tiptap-editor"

// --- Icons ---
import { ChevronDownIcon } from "@/components/tiptap-icons/chevron-down-icon"

// --- Tiptap UI ---
import { ListButton } from "@/components/tiptap-ui/list-button"
import { NumberingFormatButton } from "./numbering-format-button"
import type { UseNumberingFormatDropdownMenuConfig } from "./use-numbering-format-dropdown-menu"
import { useNumberingFormatDropdownMenu } from "./use-numbering-format-dropdown-menu"

// --- Shared Utils ---
import { DEFAULT_FORMATS } from "./numbering-format-utils"

// --- UI Primitives ---
import type { ButtonProps } from "@/components/tiptap-ui-primitive/button"
import { Button } from "@/components/tiptap-ui-primitive/button"
import { ButtonGroup } from "@/components/tiptap-ui-primitive/button-group"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
} from "@/components/tiptap-ui-primitive/dropdown-menu"

// --- Styles ---
import "./numbering-format-dropdown-menu.scss"

export interface NumberingFormatDropdownMenuProps
  extends Omit<ButtonProps, "type">, UseNumberingFormatDropdownMenuConfig {
  /**
   * Callback for when the dropdown opens or closes
   */
  onOpenChange?: (isOpen: boolean) => void
  /**
   * Whether the dropdown should use a modal
   */
  modal?: boolean
}

/**
 * Dropdown menu component for selecting numbering formats in a Tiptap editor.
 *
 * For custom dropdown implementations, use the `useNumberingFormatDropdownMenu` hook instead.
 */
export const NumberingFormatDropdownMenu = forwardRef<
  HTMLButtonElement,
  NumberingFormatDropdownMenuProps
>(
  (
    {
      editor: providedEditor,
      formats = DEFAULT_FORMATS,
      hideWhenUnavailable = false,
      onOpenChange,
      modal = true,
      ...buttonProps
    },
    ref
  ) => {
    const { editor } = useTiptapEditor(providedEditor)
    const [isOpen, setIsOpen] = useState<boolean>(false)

    const {
      isVisible,
      canToggle,
      currentFormat,
      formats: filteredFormats,
    } = useNumberingFormatDropdownMenu({
      editor,
      formats,
      hideWhenUnavailable,
    })

    const handleOpenChange = useCallback(
      (open: boolean) => {
        if (!editor || !canToggle) return
        setIsOpen(open)
        onOpenChange?.(open)
      },
      [canToggle, editor, onOpenChange]
    )

    const handleFormatSet = useCallback(() => {
      setIsOpen(false)
    }, [])

    if (!isVisible) {
      return null
    }

    return (
      <ButtonGroup>
        <ButtonGroup>
          <ListButton
            editor={editor}
            type="orderedList"
            hideWhenUnavailable={false}
          />
        </ButtonGroup>
        <DropdownMenu
          modal={modal}
          open={isOpen}
          onOpenChange={handleOpenChange}
        >
          <DropdownMenuTrigger asChild>
            <ButtonGroup>
              <Button
                type="button"
                data-style="ghost"
                data-active-state="off"
                role="button"
                tabIndex={-1}
                disabled={!canToggle}
                data-disabled={!canToggle}
                aria-label="Numbering format options"
                tooltip="Numbering format"
                data-weight="xs"
                data-state={isOpen ? "open" : "closed"}
                {...buttonProps}
                ref={ref}
              >
                <ChevronDownIcon className="tiptap-button-dropdown-small" />
              </Button>
            </ButtonGroup>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start" collisionPadding={4}>
            <DropdownMenuGroup className="numbering-picker__grid">
              {filteredFormats.map((format) => (
                <DropdownMenuItem key={format} asChild>
                  <NumberingFormatButton
                    editor={editor}
                    format={format}
                    onFormatSet={handleFormatSet}
                    data-active-state={currentFormat === format ? "on" : "off"}
                    tooltip={undefined}
                  />
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
    )
  }
)

NumberingFormatDropdownMenu.displayName = "NumberingFormatDropdownMenu"

export default NumberingFormatDropdownMenu
