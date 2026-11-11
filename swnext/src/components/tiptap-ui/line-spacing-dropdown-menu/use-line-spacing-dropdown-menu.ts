"use client"

import { useCallback } from "react"
import type { Editor } from "@tiptap/react"
import { useEditorState } from "@tiptap/react"
import type { NodeWithPos } from "@tiptap/core"
import type { EditorState } from "@tiptap/pm/state"

// --- Hooks ---
import { useTiptapEditor } from "@/hooks/use-tiptap-editor"

// --- Lib ---
import {
  getSelectedNodesOfType,
  isExtensionAvailable,
  updateNodesAttr,
} from "@/lib/tiptap-utils"

// --- Icons ---
import { LineParagraphSpacingIcon } from "@/components/tiptap-icons/line-paragraph-spacing-icon"

export type SpacingUnit = "relative" | "px"

export interface LineSpacingPreset {
  /** Label shown in the preset list. */
  label: string
  /** Relative line-height multiplier (1 = single). */
  value: number
}

/** Quick line-spacing presets, mirroring Word / Google Docs. */
export const LINE_SPACING_PRESETS: LineSpacingPreset[] = [
  { label: "Single (1.0)", value: 1 },
  { label: "1.15", value: 1.15 },
  { label: "1.5", value: 1.5 },
  { label: "Double (2.0)", value: 2 },
]

/** Default amount (px) applied by "Add space before / after". */
export const DEFAULT_ADD_SPACING_PX = 12
/** Default value (px) seeded when switching line spacing to the "px" unit. */
export const DEFAULT_EXACT_LINE_HEIGHT_PX = 24
/** Default value seeded when switching line spacing to the "relative" unit. */
export const DEFAULT_RELATIVE_LINE_HEIGHT = 1

const SUPPORTED_TYPES = ["paragraph", "heading"]

/** Node types that support custom spacing — exposed for host configuration. */
export const LINE_SPACING_NODE_TYPES = SUPPORTED_TYPES

/** The extension that provides the spacing attributes this control reads/writes. */
const REQUIRED_EXTENSION = "convertKit"
const CSS_LINE_HEIGHT_RE = /^((?:\d+\.?\d*|\.\d+))(px|%)?$/i

/**
 * Blocks of a supported type that intersect the current selection. Handles a
 * collapsed cursor (the parent block) and a multi-block range alike.
 */
function getTargetBlocks(state: EditorState): NodeWithPos[] {
  const { selection } = state
  if (selection.empty) {
    return getSelectedNodesOfType(selection, SUPPORTED_TYPES)
  }
  const allowed = new Set(SUPPORTED_TYPES)
  const targets: NodeWithPos[] = []
  state.doc.nodesBetween(selection.from, selection.to, (node, pos) => {
    if (allowed.has(node.type.name)) targets.push({ node, pos })
  })
  return targets.length > 0
    ? targets
    : getSelectedNodesOfType(selection, SUPPORTED_TYPES)
}

interface ParsedLineHeight {
  unit: SpacingUnit
  value: number | null
}

/** Narrows an unknown node-attribute value to a string, or null otherwise. */
function toStringOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null
}

/** Narrows an unknown node-attribute value to a number, or null otherwise. */
function toNumberOrNull(value: unknown): number | null {
  return typeof value === "number" ? value : null
}

/** Narrows an unknown node-attribute value to a non-negative number. */
function toNonNegativeNumberOrNull(value: unknown): number | null {
  const number = toNumberOrNull(value)
  return number != null && number >= 0 ? number : null
}

/** Splits a stored CSS line-height ("1.5" / "24px") into unit + numeric value. */
export function parseLineHeightValue(
  raw: string | null | undefined
): ParsedLineHeight {
  if (!raw) return { unit: "relative", value: null }
  const trimmed = raw.trim()
  const match = CSS_LINE_HEIGHT_RE.exec(trimmed)
  if (!match) return { unit: "relative", value: null }

  const numeric = Number(match[1])
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return { unit: "relative", value: null }
  }

  const unit = match[2]?.toLowerCase()
  if (unit === "%") return { unit: "relative", value: numeric / 100 }
  return unit === "px"
    ? { unit: "px", value: numeric }
    : { unit: "relative", value: numeric }
}

/** Formats a numeric value + unit back into a CSS line-height string. */
export function formatLineHeightValue(
  value: number,
  unit: SpacingUnit
): string {
  return unit === "px" ? `${value}px` : `${value}`
}

/** Finds the preset whose value matches the current relative line height. */
export function getActivePreset(
  unit: SpacingUnit,
  value: number | null
): number | null {
  if (unit !== "relative" || value == null) return null
  const match = LINE_SPACING_PRESETS.find(
    (preset) => Math.abs(preset.value - value) < 0.001
  )
  return match?.value ?? null
}

export interface UseLineSpacingDropdownMenuConfig {
  /** The Tiptap editor instance. */
  editor?: Editor | null
  /**
   * Whether the control should hide when no block supports spacing.
   * @default false
   */
  hideWhenUnavailable?: boolean
}

interface LineSpacingState {
  canApply: boolean
  unit: SpacingUnit
  lineHeight: number | null
  spacingBefore: number | null
  spacingAfter: number | null
}

const EMPTY_STATE: LineSpacingState = {
  canApply: false,
  unit: "relative",
  lineHeight: null,
  spacingBefore: null,
  spacingAfter: null,
}

/**
 * Provides the state and actions for a line- and paragraph-spacing control.
 * Line spacing is stored as a CSS line-height on the block node; paragraph
 * spacing as margin-top / margin-bottom — all via ConvertKit's paragraph and
 * heading attributes.
 */
export function useLineSpacingDropdownMenu(
  config?: UseLineSpacingDropdownMenuConfig
) {
  const { editor: providedEditor, hideWhenUnavailable = false } = config || {}
  const { editor } = useTiptapEditor(providedEditor)

  const state =
    useEditorState<LineSpacingState>({
      editor,
      selector: ({ editor }) => {
        if (!editor || !editor.isEditable) return EMPTY_STATE

        const { $from } = editor.state.selection
        let attrs: Record<string, unknown> | null = null
        for (let depth = $from.depth; depth >= 0; depth--) {
          const node = $from.node(depth)
          if (SUPPORTED_TYPES.includes(node.type.name)) {
            attrs = node.attrs
            break
          }
        }

        if (!attrs) return EMPTY_STATE

        const parsed = parseLineHeightValue(toStringOrNull(attrs.lineHeight))
        return {
          canApply: true,
          unit: parsed.unit,
          lineHeight: parsed.value,
          spacingBefore: toNonNegativeNumberOrNull(attrs.spacingBefore),
          spacingAfter: toNonNegativeNumberOrNull(attrs.spacingAfter),
        }
      },
    }) ?? EMPTY_STATE

  // ConvertKit defines the lineHeight / spacingBefore / spacingAfter attributes
  // on paragraph + heading; these write them directly (no custom commands).
  const setBlockAttr = useCallback(
    (attr: string, value: string | number | null) => {
      if (!editor) return
      editor
        .chain()
        .command(({ state, tr, dispatch }) => {
          const targets = getTargetBlocks(state)
          if (targets.length === 0) return false
          if (dispatch) updateNodesAttr(tr, targets, attr, value ?? undefined)
          return true
        })
        .run()
    },
    [editor]
  )

  const setLineSpacing = useCallback(
    (value: number | null, unit: SpacingUnit) => {
      setBlockAttr(
        "lineHeight",
        value == null ? null : formatLineHeightValue(value, unit)
      )
    },
    [setBlockAttr]
  )

  const setSpacingBefore = useCallback(
    (value: number | null) => setBlockAttr("spacingBefore", value),
    [setBlockAttr]
  )

  const setSpacingAfter = useCallback(
    (value: number | null) => setBlockAttr("spacingAfter", value),
    [setBlockAttr]
  )

  const reset = useCallback(() => {
    if (!editor) return
    editor
      .chain()
      .command(({ state, tr, dispatch }) => {
        const targets = getTargetBlocks(state).filter(
          ({ node }) =>
            node.attrs.lineHeight != null ||
            node.attrs.spacingBefore != null ||
            node.attrs.spacingAfter != null
        )
        if (targets.length === 0) return false
        if (dispatch) {
          for (const { pos } of targets) {
            const node = tr.doc.nodeAt(pos)
            if (!node) continue
            const nextAttrs = { ...node.attrs }
            delete nextAttrs.lineHeight
            delete nextAttrs.spacingBefore
            delete nextAttrs.spacingAfter
            tr.setNodeMarkup(pos, undefined, nextAttrs)
          }
        }
        return true
      })
      .run()
  }, [editor])

  // The spacing attributes only exist when ConvertKit is registered, so being a
  // supported block type isn't sufficient on its own.
  const canApply =
    state.canApply && isExtensionAvailable(editor, REQUIRED_EXTENSION)

  const isActive =
    state.lineHeight != null ||
    state.spacingBefore != null ||
    state.spacingAfter != null

  const isVisible = hideWhenUnavailable ? canApply : !!editor

  return {
    isVisible,
    canApply,
    isActive,
    unit: state.unit,
    lineHeight: state.lineHeight,
    spacingBefore: state.spacingBefore,
    spacingAfter: state.spacingAfter,
    activePreset: getActivePreset(state.unit, state.lineHeight),
    presets: LINE_SPACING_PRESETS,
    setLineSpacing,
    setSpacingBefore,
    setSpacingAfter,
    reset,
    label: "Line spacing",
    Icon: LineParagraphSpacingIcon,
  }
}
