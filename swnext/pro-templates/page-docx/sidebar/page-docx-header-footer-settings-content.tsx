import { useEffect, useRef, useState } from "react"
import type { Editor } from "@tiptap/react"
import { cmToPixels } from "@tiptap-pro/extension-pages"

import { useDebouncedCallback } from "@/hooks/use-debounce-callback"

import { HashIcon } from "@/components/tiptap-icons/hash-icon"
import { HashDoubleIcon } from "@/components/tiptap-icons/hash-double-icon"

import {
  convertFromUnit,
  convertToUnit,
  DEFAULT_HEADER_FOOTER_MARGIN_PX,
  DPI,
  getDocumentSettings,
  MAX_HEADER_FOOTER_MARGIN_CM,
  pixelsToCm,
  savePageSettings,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-utils"
import type { Unit } from "@/components/tiptap-templates/page-docx/lib/page-docx-utils"
import { useSettingsStorage } from "@/components/tiptap-templates/page-docx/lib/settings-storage-context"
import { usePageEditorState } from "@/components/tiptap-templates/page-docx/hooks/use-page-editor-state"
import {
  preserveDistanceInputFocus,
  preserveWindowScroll,
} from "@/components/tiptap-templates/page-docx/workaround/header-footer"

import { Button } from "@/components/tiptap-ui-primitive/button"
import { Checkbox } from "@/components/tiptap-ui-primitive/checkbox"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/tiptap-ui-primitive/input-group"
import { Label } from "@/components/tiptap-ui-primitive/label"
import { ButtonGroup } from "@/components/tiptap-ui-primitive/button-group"

import { SettingsGroup, SettingsPanel } from "./settings-panel"

const PAGE_NUMBER_BUTTONS = [
  { type: "page" as const, Icon: HashIcon, label: "Insert page number" },
  {
    type: "pages" as const,
    Icon: HashDoubleIcon,
    label: "Insert total pages",
  },
]

/**
 * Page-level layout options. These map to Pages' combined header/footer flags;
 * Page DOCX does not expose separate footer-only toggles.
 */
function LayoutSection({
  differentFirstPage,
  differentOddEven,
  onFirstPageChange,
  onOddEvenChange,
}: {
  differentFirstPage: boolean
  differentOddEven: boolean
  onFirstPageChange: (checked: boolean) => void
  onOddEvenChange: (checked: boolean) => void
}) {
  return (
    <SettingsGroup label="Layout">
      <div className="tiptap-checkbox-row">
        <Checkbox
          id="differentFirstPage"
          name="differentFirstPage"
          checked={differentFirstPage}
          onCheckedChange={(checked) => onFirstPageChange(checked === true)}
        />
        <Label htmlFor="differentFirstPage">Different first page</Label>
      </div>
      <div className="tiptap-checkbox-row">
        <Checkbox
          id="differentOddEven"
          name="differentOddEven"
          checked={differentOddEven}
          onCheckedChange={(checked) => onOddEvenChange(checked === true)}
        />
        <Label htmlFor="differentOddEven">Different odd and even pages</Label>
      </div>
    </SettingsGroup>
  )
}

/**
 * Margin distance inputs for header and footer
 */
function DistanceSection({
  headerMargin,
  footerMargin,
  unit,
  onHeaderChange,
  onFooterChange,
}: {
  headerMargin: string
  footerMargin: string
  unit: Unit
  onHeaderChange: (value: string) => void
  onFooterChange: (value: string) => void
}) {
  const max = convertToUnit(MAX_HEADER_FOOTER_MARGIN_CM, unit)
  const step = getDistanceInputStep(unit)
  const rows = [
    {
      id: "header-distance-input",
      label: "Header distance from top",
      value: headerMargin,
      onChange: onHeaderChange,
    },
    {
      id: "footer-distance-input",
      label: "Footer distance from bottom",
      value: footerMargin,
      onChange: onFooterChange,
    },
  ]

  return (
    <SettingsGroup label="Distance to page edge">
      {rows.map(({ id, label, value, onChange }) => (
        <div key={id} className="tiptap-panel-input-row">
          <Label htmlFor={id}>{label}</Label>
          <InputGroup>
            <InputGroupInput
              id={id}
              name={id}
              type="number"
              min="0"
              max={max}
              step={step}
              placeholder="0"
              value={value}
              onChange={(e) => onChange(e.target.value)}
            />
            <InputGroupAddon align="inline-end">{unit}</InputGroupAddon>
          </InputGroup>
        </div>
      ))}
    </SettingsGroup>
  )
}

function getDistanceInputStep(unit: Unit): string {
  switch (unit) {
    case "px":
    case "mm":
      return "1"
    case "in":
      return "0.1"
    case "cm":
      return "0.25"
  }
}

function formatHeaderFooterDistanceInput(
  pixels: number | undefined,
  unit: Unit
): string {
  return typeof pixels === "number"
    ? String(convertToUnit(pixelsToCm(pixels, DPI), unit))
    : ""
}

/**
 * Manages the margin input state. Editor updates are immediate so the page
 * layout stays live, while local settings writes remain debounced.
 */
function useMarginInput({
  editor,
  initialValue,
  unit,
  updateCommand,
  storageKey,
}: {
  editor: Editor | null
  initialValue: number | undefined
  unit: Unit
  updateCommand: (editor: Editor, value: number | undefined) => void
  storageKey: string
}) {
  const settingsStorage = useSettingsStorage()
  const layoutMeasureFrameRef = useRef<number | null>(null)
  const sourceValue = formatHeaderFooterDistanceInput(initialValue, unit)
  const sourceKey = `${unit}:${initialValue ?? "unset"}`
  const [draftInput, setDraftInput] = useState<{
    sourceKey: string
    value: string
  } | null>(null)
  const inputValue =
    draftInput?.sourceKey === sourceKey ? draftInput.value : sourceValue

  const debouncedSave = useDebouncedCallback((value: number | undefined) => {
    savePageSettings(settingsStorage, { [storageKey]: value })
  }, 300)

  useEffect(() => {
    return () => debouncedSave.cancel()
  }, [debouncedSave])

  const applyMargin = (value: number | undefined) => {
    if (!editor) return

    // The margin command reopens any visible overlay editor (Pages 0.26.1),
    // which steals focus into the inner editor — keep the caret in this input.
    preserveDistanceInputFocus(() =>
      preserveWindowScroll(() => updateCommand(editor, value))
    )

    // Pages measures header/footer overflow during the command. With large edge
    // distances the DOM decoration needs one frame before that measurement is
    // reliable, otherwise the header can visually overlap body content.
    if (layoutMeasureFrameRef.current !== null) {
      window.cancelAnimationFrame(layoutMeasureFrameRef.current)
    }
    layoutMeasureFrameRef.current = window.requestAnimationFrame(() => {
      layoutMeasureFrameRef.current = null
      if (editor.isDestroyed) return

      preserveDistanceInputFocus(() =>
        preserveWindowScroll(() => updateCommand(editor, value))
      )
    })

    debouncedSave(value)
  }

  const handleChange = (value: string) => {
    setDraftInput({ sourceKey, value })

    // Empty input → reset to Word's 1.25cm default. A typed "0" is preserved as
    // an explicit zero.
    if (value === "") {
      setDraftInput(null)
      applyMargin(DEFAULT_HEADER_FOOTER_MARGIN_PX)
      return
    }

    const unitValue = parseFloat(value)
    if (isNaN(unitValue)) return

    const cmValue = convertFromUnit(unitValue, unit)
    const clampedCm = Math.min(
      Math.max(cmValue, 0),
      MAX_HEADER_FOOTER_MARGIN_CM
    )
    const pxValue = cmToPixels(clampedCm, DPI)
    applyMargin(pxValue)
  }

  return { inputValue, handleChange }
}

/**
 * Page number insertion buttons
 */
function PageNumbersSection({ editor }: { editor: Editor | null }) {
  const insertPageNumberMention = (type: "page" | "pages") => {
    if (!editor) return
    const { activeEditor } = editor.storage.pages

    // Force insert into the active header/footer editor whether it's focused or not.
    preserveWindowScroll(() => {
      activeEditor
        ?.chain()
        .focus()
        .insertContent({
          type: "pageNumberMention",
          attrs: { type },
        })
        .run()
    })
  }

  return (
    <SettingsGroup label="Page numbers">
      <ButtonGroup orientation="vertical">
        {PAGE_NUMBER_BUTTONS.map(({ type, Icon, label }) => (
          <ButtonGroup key={type}>
            <Button
              data-style="ghost"
              onClick={() => insertPageNumberMention(type)}
            >
              <Icon className="tiptap-button-icon" />
              <span className="tiptap-button-text">{label}</span>
            </Button>
          </ButtonGroup>
        ))}
      </ButtonGroup>
    </SettingsGroup>
  )
}

export function PageDocxHeaderFooterSettingsContent({
  editor,
}: {
  editor: Editor | null
}) {
  const settingsStorage = useSettingsStorage()
  const pageState = usePageEditorState(editor)
  const { unit } = getDocumentSettings(settingsStorage)
  const {
    differentFirstPage = false,
    differentOddEven = false,
    headerTopMargin,
    footerBottomMargin,
  } = pageState ?? {}

  const headerMargin = useMarginInput({
    editor,
    initialValue: headerTopMargin,
    unit,
    updateCommand: (ed, val) => {
      if (val === undefined) {
        ed.chain().resetHeaderTopMargin().run()
        return
      }

      ed.chain().setHeaderTopMargin(val).run()
    },
    storageKey: "headerTopMargin",
  })

  const footerMargin = useMarginInput({
    editor,
    initialValue: footerBottomMargin,
    unit,
    updateCommand: (ed, val) => {
      if (val === undefined) {
        ed.chain().resetFooterBottomMargin().run()
        return
      }

      ed.chain().setFooterBottomMargin(val).run()
    },
    storageKey: "footerBottomMargin",
  })

  const handleDifferentFirstPageChange = (checked: boolean) => {
    if (!editor) return
    preserveWindowScroll(() =>
      editor.chain().setDifferentFirstPage(checked).run()
    )
    savePageSettings(settingsStorage, {
      differentFirstPage: checked,
      differentFirstPageFooter: checked,
    })
  }

  const handleDifferentOddEvenChange = (checked: boolean) => {
    if (!editor) return
    preserveWindowScroll(() =>
      editor.chain().setDifferentOddEven(checked).run()
    )
    savePageSettings(settingsStorage, {
      differentOddEven: checked,
      differentOddEvenFooter: checked,
    })
  }

  return (
    <SettingsPanel>
      <LayoutSection
        differentFirstPage={differentFirstPage}
        differentOddEven={differentOddEven}
        onFirstPageChange={handleDifferentFirstPageChange}
        onOddEvenChange={handleDifferentOddEvenChange}
      />

      <DistanceSection
        headerMargin={headerMargin.inputValue}
        footerMargin={footerMargin.inputValue}
        unit={unit}
        onHeaderChange={headerMargin.handleChange}
        onFooterChange={footerMargin.handleChange}
      />

      <PageNumbersSection editor={editor} />
    </SettingsPanel>
  )
}
