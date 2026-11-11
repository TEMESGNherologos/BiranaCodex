"use client"

import React, { Fragment, useCallback, useMemo, useState } from "react"
import type { Editor } from "@tiptap/react"

import { useIsBreakpoint } from "@/hooks/use-is-breakpoint"
import {
  useToolbarOverflow,
  type ToolbarItem,
} from "@/hooks/use-toolbar-overflow"
import { ArrowLeftIcon } from "@/components/tiptap-icons/arrow-left-icon"
import { ChevronDownIcon } from "@/components/tiptap-icons/chevron-down-icon"
import { EllipsisIcon } from "@/components/tiptap-icons/ellipsis-icon"
import { FileDownIcon } from "@/components/tiptap-icons/file-down-icon"
import { ImagePlusIcon } from "@/components/tiptap-icons/image-plus-icon"
import { PageBreakIcon } from "@/components/tiptap-icons/page-break-icon"
import { PageSettingsIcon } from "@/components/tiptap-icons/page-settings-icon"
import { SquareSplitHorizontalIcon } from "@/components/tiptap-icons/square-split-horizontal-icon"
import { SquareSplitHorizontalFilledIcon } from "@/components/tiptap-icons/square-split-horizontal-filled-icon"
import { Button } from "@/components/tiptap-ui-primitive/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/tiptap-ui-primitive/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/tiptap-ui-primitive/popover"
import { Spacer } from "@/components/tiptap-ui-primitive/spacer"
import {
  ToolbarGroup,
  ToolbarSeparator,
} from "@/components/tiptap-ui-primitive/toolbar"
import { ColorTextPopover } from "@/components/tiptap-ui/color-text-popover"
import { FontSizeDropdownMenu } from "@/components/tiptap-ui/font-size-dropdown-menu"
import { HeadingButton, type Level } from "@/components/tiptap-ui/heading-button"
import { useHeadingDropdownMenu } from "@/components/tiptap-ui/heading-dropdown-menu"
import { LineSpacingDropdownMenu } from "@/components/tiptap-ui/line-spacing-dropdown-menu"
import { LinkPopover } from "@/components/tiptap-ui/link-popover"
import { ListButton } from "@/components/tiptap-ui/list-button"
import { MarkButton } from "@/components/tiptap-ui/mark-button"
import { TextAlignDropdownMenu } from "@/components/tiptap-ui/text-align-dropdown-menu"
import { TextButton } from "@/components/tiptap-ui/text-button"
import { DocxPreviewBar } from "@/components/tiptap-templates/page-docx/floating"
import { FontFamilyCombobox } from "@/components/tiptap-ui/font-family-combobox"
import { NumberingFormatDropdownMenu } from "@/components/tiptap-ui/numbering-format-dropdown-menu"
import { ThemeToggle } from "@/components/tiptap-templates/page-docx/theme-toggle"
import {
  type ZoomLevel,
  ZoomDropdownMenu,
} from "@/components/tiptap-ui/zoom-dropdown-menu"
import { usePageDocxInsertActions } from "@/components/tiptap-templates/page-docx/hooks/use-page-docx-insert-actions"
import { usePageEditorState } from "@/components/tiptap-templates/page-docx/hooks/use-page-editor-state"
import { resolvePageDocxExportColorValue } from "@/components/tiptap-templates/page-docx/lib/page-docx-export-colors"
import {
  documentDefaultFont,
  documentFontCategories,
  documentFonts,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-fonts"
import { SquareAsteriskIcon } from "@/components/tiptap-icons/square-asterisk-icon"
import { Card, CardBody } from "@/components/tiptap-ui-primitive/card"

export interface MainToolbarContentProps {
  mainEditor: Editor | null
  dynamicEditor: Editor | null
  zoom: ZoomLevel
  onZoomChange: (zoom: ZoomLevel) => void
  onFitToPage: () => void
  onExport: () => void
  mode: "edit" | "preview"
  onModeChange: (mode: "edit" | "preview") => void
  isPdfPreviewVisible: boolean
  onTogglePdfPreview: () => void
  isSidebarOpen: boolean
  onDocumentSettingsClick: () => void
}

function PageDocxTextStyleDropdownMenu({
  editor,
  levels = [1, 2, 3, 4],
  modal = false,
}: {
  editor: Editor | null
  levels?: Level[]
  modal?: boolean
}) {
  const [isOpen, setIsOpen] = useState(false)
  const { isVisible, activeLevel, canToggle } = useHeadingDropdownMenu({
    editor,
    levels,
    hideWhenUnavailable: false,
  })
  const selectedLabel = activeLevel ? `Heading ${activeLevel}` : "Text"

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!editor || !canToggle) return
      setIsOpen(open)
    },
    [canToggle, editor]
  )

  if (!isVisible) {
    return null
  }

  return (
    <DropdownMenu modal={modal} open={isOpen} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          data-active-state="off"
          data-text-trim="on"
          role="button"
          tabIndex={-1}
          disabled={!canToggle}
          data-disabled={!canToggle}
          aria-label={`Text style: ${selectedLabel}`}
          tooltip="Text style"
          style={
            {
              width: "7.25rem",
              "--tt-button-active-text-color":
                "var(--tt-button-default-text-color)",
              "--tt-button-active-dropdown-arrows-color":
                "var(--tt-button-default-dropdown-arrows-color)",
            } as React.CSSProperties
          }
        >
          <span className="tiptap-button-text">{selectedLabel}</span>
          <ChevronDownIcon className="tiptap-button-dropdown-small" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" collisionPadding={4}>
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <TextButton editor={editor} text="Text" showTooltip={false} />
          </DropdownMenuItem>
          {levels.map((level) => (
            <DropdownMenuItem key={`heading-${level}`} asChild>
              <HeadingButton
                editor={editor}
                level={level}
                text={`Heading ${level}`}
                showTooltip={false}
              />
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function MainToolbarContent({
  mainEditor,
  dynamicEditor,
  zoom,
  onZoomChange,
  onFitToPage,
  onExport,
  mode,
  onModeChange,
  isPdfPreviewVisible,
  onTogglePdfPreview,
  isSidebarOpen,
  onDocumentSettingsClick,
}: MainToolbarContentProps) {
  const isMobile = useIsBreakpoint()
  // Below 640px the overflow menu is disabled and the toolbar scrolls
  // horizontally instead (see page-docx-editor.scss).
  const isCompact = useIsBreakpoint("max", 640)
  const pageState = usePageEditorState(mainEditor)

  // Footnotes and page breaks live in the body, so they're disabled while a
  // header/footer/footnotes overlay is active.
  const isOverlayActive = pageState.activeEditorType != null
  const isFootnoteDisabled = isOverlayActive || !mainEditor?.isFocused
  const {
    insertFootnote: onInsertFootnote,
    insertPageBreak: onInsertPageBreak,
    addImage: onAddImage,
  } = usePageDocxInsertActions({
    mainEditor,
    dynamicEditor,
    activeEditorType: pageState.activeEditorType,
  })

  const toolbarItems = useMemo<ToolbarItem<React.ReactNode>[]>(
    () => [
      {
        key: "zoom",
        element: (
          <ToolbarGroup>
            <ZoomDropdownMenu
              currentZoom={zoom}
              onZoomChange={onZoomChange}
              onFitToPage={onFitToPage}
            />
          </ToolbarGroup>
        ),
      },
      { key: "sep-zoom", separator: true },
      {
        key: "text-style",
        element: (
          <ToolbarGroup>
            <PageDocxTextStyleDropdownMenu editor={mainEditor} />
            <FontFamilyCombobox
              editor={mainEditor}
              fonts={documentFonts}
              categories={documentFontCategories}
              defaultFont={documentDefaultFont}
            />
          </ToolbarGroup>
        ),
      },
      { key: "sep-text-style", separator: true },
      {
        key: "font-size",
        element: (
          <ToolbarGroup>
            <FontSizeDropdownMenu
              modal={false}
              hideWhenUnavailable={false}
              data-active-state="off"
            />
          </ToolbarGroup>
        ),
      },
      { key: "sep-font-size", separator: true },
      {
        key: "marks",
        element: (
          <ToolbarGroup>
            <MarkButton type="bold" hideWhenUnavailable={false} />
            <MarkButton type="italic" hideWhenUnavailable={false} />
            <MarkButton type="strike" hideWhenUnavailable={false} />
            <MarkButton type="code" hideWhenUnavailable={false} />
            <ColorTextPopover
              hideWhenUnavailable={false}
              resolveColorValue={resolvePageDocxExportColorValue}
            />
          </ToolbarGroup>
        ),
      },
      { key: "sep-marks", separator: true },
      {
        key: "insert",
        element: (
          <ToolbarGroup>
            <LinkPopover hideWhenUnavailable={false} />
            <Button
              data-style="ghost"
              onClick={onAddImage}
              aria-label="Insert image"
            >
              <ImagePlusIcon className="tiptap-button-icon" />
            </Button>
          </ToolbarGroup>
        ),
      },
      { key: "sep-insert", separator: true },
      {
        key: "lists",
        element: (
          <ToolbarGroup>
            <ListButton type="bulletList" hideWhenUnavailable={false} />
            <NumberingFormatDropdownMenu
              modal={false}
              hideWhenUnavailable={false}
            />
          </ToolbarGroup>
        ),
      },
      { key: "sep-lists", separator: true },
      {
        key: "paragraph",
        element: (
          <ToolbarGroup>
            <LineSpacingDropdownMenu
              hideWhenUnavailable={false}
              popoverClassName="page-docx-line-spacing-popover"
            />
            <TextAlignDropdownMenu modal={false} hideWhenUnavailable={false} />
          </ToolbarGroup>
        ),
      },
      { key: "sep-paragraph", separator: true },
      {
        key: "page-actions",
        element: (
          <ToolbarGroup>
            <Button
              data-style="ghost"
              onClick={onInsertPageBreak}
              disabled={isOverlayActive}
              data-disabled={isOverlayActive}
              tooltip="Insert page break"
              shortcutKeys="command + Enter"
              aria-label="Insert page break"
            >
              <PageBreakIcon className="tiptap-button-icon" />
            </Button>
            <Button
              data-style="ghost"
              onClick={onInsertFootnote}
              disabled={isFootnoteDisabled}
              data-disabled={isFootnoteDisabled}
              tooltip="Insert footnote"
              shortcutKeys="command + shift + F"
              aria-label="Insert footnote"
            >
              <SquareAsteriskIcon className="tiptap-button-icon" />
            </Button>
          </ToolbarGroup>
        ),
      },
    ],
    [
      isFootnoteDisabled,
      isOverlayActive,
      mainEditor,
      onAddImage,
      onFitToPage,
      onInsertFootnote,
      onInsertPageBreak,
      onZoomChange,
      zoom,
    ]
  )

  const {
    containerRef,
    itemsRef,
    overflowButtonRef,
    reservedRef,
    visibleItems,
    overflowItems,
    hasOverflow,
    measuringStyles,
    getItemProps,
    getSeparatorProps,
  } = useToolbarOverflow({
    items: toolbarItems,
    enabled: mode === "edit" && !isCompact,
    remeasureKey: `${mode}:${zoom}:${isCompact}`,
  })

  if (mode === "preview") {
    return (
      <>
        <ToolbarGroup>
          <Button data-style="ghost" onClick={() => onModeChange("edit")}>
            <ArrowLeftIcon className="tiptap-button-icon" />
            <span className="tiptap-button-text">Back to edit</span>
          </Button>
        </ToolbarGroup>

        <Spacer />

        <ToolbarGroup>
          <DocxPreviewBar label="Word DOCX preview" onDownload={onExport} />
        </ToolbarGroup>
      </>
    )
  }

  return (
    <div ref={containerRef} className="page-docx-toolbar-overflow">
      <div
        ref={itemsRef}
        className="page-docx-toolbar-overflow-items"
        style={measuringStyles}
      >
        {visibleItems.map((item) =>
          item.separator ? (
            <ToolbarSeparator key={item.key} {...getSeparatorProps()} />
          ) : (
            <div
              key={item.key}
              className="page-docx-toolbar-overflow-item"
              {...getItemProps()}
            >
              {item.element}
            </div>
          )
        )}

        {hasOverflow && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                ref={overflowButtonRef}
                data-style="ghost"
                className="page-docx-toolbar-overflow-trigger"
                tooltip="More options"
                aria-label="More options"
              >
                <EllipsisIcon className="tiptap-button-icon" />
              </Button>
            </PopoverTrigger>

            <PopoverContent align="end" sideOffset={2} collisionPadding={4}>
              <Card>
                <CardBody className="page-docx-toolbar-overflow-popover">
                  {overflowItems.map((item) =>
                    item.separator ? (
                      <ToolbarSeparator key={item.key} />
                    ) : (
                      <Fragment key={item.key}>{item.element}</Fragment>
                    )
                  )}
                </CardBody>
              </Card>
            </PopoverContent>
          </Popover>
        )}
      </div>

      <div ref={reservedRef} className="page-docx-toolbar-reserved">
        {isMobile && <ToolbarSeparator />}

        <ToolbarGroup>
          <Button
            data-style="ghost"
            data-active-state={isSidebarOpen ? "on" : "off"}
            onClick={onDocumentSettingsClick}
            tooltip="Document settings"
            aria-label="Document settings"
            aria-pressed={isSidebarOpen}
          >
            <PageSettingsIcon className="tiptap-button-icon" />
          </Button>
          <Button
            data-style="ghost"
            onClick={onExport}
            tooltip="Export DOCX"
            aria-label="Export DOCX"
          >
            <FileDownIcon className="tiptap-button-icon" />
          </Button>
          <Button
            data-style="ghost"
            data-active={isPdfPreviewVisible ? "true" : "false"}
            onClick={() => {
              if (isMobile) {
                if (!isPdfPreviewVisible) {
                  onTogglePdfPreview()
                }
                onModeChange("preview")
                return
              }

              onTogglePdfPreview()
            }}
            tooltip={
              isMobile
                ? "Open Word Preview"
                : isPdfPreviewVisible
                  ? "Hide Word Preview"
                  : "Show Word Preview"
            }
            aria-label={
              isMobile
                ? "Open PDF Preview"
                : isPdfPreviewVisible
                  ? "Hide PDF Preview"
                  : "Show PDF Preview"
            }
          >
            {isPdfPreviewVisible ? (
              <SquareSplitHorizontalFilledIcon className="tiptap-button-icon" />
            ) : (
              <SquareSplitHorizontalIcon className="tiptap-button-icon" />
            )}
          </Button>
        </ToolbarGroup>

        <ToolbarGroup>
          <ThemeToggle />
        </ToolbarGroup>
      </div>
    </div>
  )
}
