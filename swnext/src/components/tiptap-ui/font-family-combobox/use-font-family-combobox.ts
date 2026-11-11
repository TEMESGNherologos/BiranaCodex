"use client"

import { useCallback, useEffect, useState } from "react"
import type { Editor } from "@tiptap/react"
import type { Mark } from "@tiptap/pm/model"
import { TextSelection } from "@tiptap/pm/state"

import { matchSorter } from "match-sorter"

// --- Hooks ---
import { useTiptapEditor } from "@/hooks/use-tiptap-editor"

// --- Shared editor helpers ---
import {
  canToggleFontFamily,
  getActiveFontFamily,
  shouldShowDropdown,
} from "@/components/tiptap-ui/font-family-dropdown-menu"

// --- Fonts ---
import type { FontFamilyOption } from "./font-family-combobox-fonts"
import {
  defaultFontFamilyOption,
  defaultFontFamilyOptions,
  getActiveFontOption,
} from "./font-family-combobox-fonts"

/** Sentinel option value representing "use the document default" (unset). */
export const DEFAULT_FONT_VALUE = "default"

export type FontFamilySelectionState =
  | { kind: "default"; fontFamily: "" }
  | { kind: "font"; fontFamily: string }
  | { kind: "mixed"; fontFamily: "" }

const defaultFontSelectionState: FontFamilySelectionState = {
  kind: "default",
  fontFamily: "",
}

export interface UseFontFamilyComboboxConfig {
  /**
   * The Tiptap editor instance.
   */
  editor?: Editor | null
  /**
   * Fonts to offer in the picker.
   * @default defaultFontFamilyOptions
   */
  fonts?: FontFamilyOption[]
  /**
   * The font the document falls back to when no inline font is applied.
   * @default defaultFontFamilyOption
   */
  defaultFont?: FontFamilyOption
  /**
   * Whether the picker should hide when font family is not available.
   * @default false
   */
  hideWhenUnavailable?: boolean
}

function getFontFamilyFromMarks(marks: readonly Mark[]): string {
  const fontFamily = marks.find((mark) => mark.type.name === "textStyle")?.attrs
    .fontFamily

  return typeof fontFamily === "string" && fontFamily.trim() !== ""
    ? fontFamily
    : ""
}

function selectionStateFromFontFamily(
  fontFamily: string
): FontFamilySelectionState {
  return fontFamily.trim() === ""
    ? defaultFontSelectionState
    : { kind: "font", fontFamily }
}

/**
 * Reads the selected text's explicit font-family states. The empty string is a
 * real state here: it means "no inline font", so document default and explicit
 * Carlito remain distinguishable even when Carlito is the default document font.
 */
export function getFontFamilySelectionState(
  editor: Editor | null
): FontFamilySelectionState {
  if (!editor || !editor.isEditable) return defaultFontSelectionState

  const { state } = editor
  const { selection } = state

  if (selection.empty) {
    return selectionStateFromFontFamily(getActiveFontFamily(editor))
  }

  const selectedFontFamilies = new Set<string>()

  for (const range of selection.ranges) {
    const { from, to } =
      range.$from.pos < range.$to.pos
        ? { from: range.$from.pos, to: range.$to.pos }
        : { from: range.$to.pos, to: range.$from.pos }

    state.doc.nodesBetween(from, to, (node, pos) => {
      if (!node.isText) return true

      const textFrom = Math.max(from, pos)
      const textTo = Math.min(to, pos + node.nodeSize)

      if (textFrom < textTo) {
        selectedFontFamilies.add(getFontFamilyFromMarks(node.marks))
      }

      return false
    })
  }

  if (selectedFontFamilies.size === 0) {
    return selectionStateFromFontFamily(getActiveFontFamily(editor))
  }

  if (selectedFontFamilies.size > 1) {
    return selection instanceof TextSelection
      ? { kind: "mixed", fontFamily: "" }
      : selectionStateFromFontFamily(getActiveFontFamily(editor))
  }

  return selectionStateFromFontFamily([...selectedFontFamilies][0] ?? "")
}

/**
 * Ranks fonts against a search query (by label and hint). Returns the list
 * unchanged when the query is blank, preserving the caller's curated order.
 */
export function filterFontsByQuery(
  fonts: FontFamilyOption[],
  query: string
): FontFamilyOption[] {
  return query.trim() === ""
    ? fonts
    : matchSorter(fonts, query, { keys: ["label", "hint"] })
}

export function getFontFamilyTriggerLabel(
  selectionState: FontFamilySelectionState,
  defaultFont: FontFamilyOption,
  fonts: FontFamilyOption[]
): string {
  if (selectionState.kind === "mixed") return "Mixed"
  if (selectionState.kind === "default") {
    return `Default · ${defaultFont.label}`
  }

  const activeFont = getActiveFontOption(fonts, selectionState.fontFamily)
  return activeFont?.label ?? selectionState.fontFamily
}

/**
 * Editor state and handlers for the document font combobox.
 *
 * Reuses the shared font-family helpers for schema/availability checks and adds
 * the document-font resolution and select/unset handlers the combobox needs.
 */
export function useFontFamilyCombobox(config?: UseFontFamilyComboboxConfig) {
  const {
    editor: providedEditor,
    fonts = defaultFontFamilyOptions,
    defaultFont = defaultFontFamilyOption,
    hideWhenUnavailable = false,
  } = config || {}

  const { editor } = useTiptapEditor(providedEditor)
  const [isVisible, setIsVisible] = useState(true)
  const [selectionState, setSelectionState] =
    useState<FontFamilySelectionState>(defaultFontSelectionState)

  const canToggle = canToggleFontFamily(editor)

  useEffect(() => {
    if (!editor) return

    const handleSelectionUpdate = () => {
      setIsVisible(shouldShowDropdown({ editor, hideWhenUnavailable }))
      setSelectionState(getFontFamilySelectionState(editor))
    }

    handleSelectionUpdate()

    editor.on("selectionUpdate", handleSelectionUpdate)
    editor.on("update", handleSelectionUpdate)

    return () => {
      editor.off("selectionUpdate", handleSelectionUpdate)
      editor.off("update", handleSelectionUpdate)
    }
  }, [editor, hideWhenUnavailable])

  const selectFont = useCallback(
    (font: FontFamilyOption) => {
      if (!editor || !canToggle) return
      editor.chain().focus().setFontFamily(font.family).run()
    },
    [editor, canToggle]
  )

  const selectDefault = useCallback(() => {
    if (!editor || !canToggle) return
    editor.chain().focus().unsetFontFamily().run()
  }, [editor, canToggle])

  const activeFontFamily =
    selectionState.kind === "font" ? selectionState.fontFamily : ""
  const activeFont = getActiveFontOption(fonts, activeFontFamily)

  // The trigger should stay highlighted for explicit or mixed inline font
  // states, but the "Default font" option is active only for the true unmarked
  // default state.
  const isActive = selectionState.kind !== "default"

  // Label shown on the trigger: the active font, or the default font the
  // document resolves to when nothing inline is applied.
  const triggerLabel = getFontFamilyTriggerLabel(
    selectionState,
    defaultFont,
    fonts
  )

  // Rank the configured fonts against a search query — so a custom picker can
  // offer search without reimplementing the matching.
  const filterFonts = useCallback(
    (query: string) => filterFontsByQuery(fonts, query),
    [fonts]
  )

  return {
    editor,
    isVisible,
    canToggle,
    isActive,
    fonts,
    defaultFont,
    selectionState,
    activeFontFamily,
    activeFont,
    triggerLabel,
    selectFont,
    selectDefault,
    /** Rank `fonts` against a search query (blank query → unchanged order). */
    filterFonts,
    label: "Font family",
  }
}
