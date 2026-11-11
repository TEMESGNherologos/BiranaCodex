import type { NumberingLevelDefinition } from "@tiptap-pro/extension-export-docx"

// --- Types ---
import type { NumberingFormat } from "@/components/tiptap-ui/numbering-format-dropdown-menu/numbering-formats"

// =============================================================================
// Registry
// =============================================================================

/** A level's base counter glyph, expressed in the exporter's `LevelFormat` values. */
type NumberingBaseStyle = NumberingLevelDefinition["baseStyle"]

/**
 * The fields of a numbering level this registry sets. Restricted to the subset
 * both the DOCX exporter and ConvertKit's CSS generator accept, so one registry
 * value satisfies `ExportDocx.configure({ numberingFormats })` and
 * `generateNumberingFormatCss()` without per-package casts (their fuller
 * `NumberingFormatDefinition` types diverge on optional fields like `markerFont`).
 */
interface NumberingLevel {
  baseStyle: NumberingBaseStyle
  textTemplate: string
}

/** A numbering format: an id plus one level definition per nesting depth. */
interface NumberingFormatDef {
  id: NumberingFormat
  levels: NumberingLevel[]
}

/** Word resolves multilevel lists up to nine levels. */
const MAX_LEVELS = 9

/**
 * Builds a format whose every level shows only its own counter (`1.` → `a.` →
 * `i.` …), cycling `baseStyles` by depth. All nine levels are defined explicitly
 * so a deeply nested list never falls back to an ancestor's counter (a level's
 * `%n` template references the counter at depth `n`, which is absolute).
 */
function cascadingFormat(
  id: NumberingFormat,
  baseStyles: NumberingBaseStyle[],
  suffix: string
): NumberingFormatDef {
  const levels: NumberingLevel[] = Array.from(
    { length: MAX_LEVELS },
    (_value, depth) => ({
      baseStyle: baseStyles[depth % baseStyles.length] ?? "decimal",
      textTemplate: `%${depth + 1}${suffix}`,
    })
  )
  return { id, levels }
}

/**
 * Builds a compound decimal format (`1.` → `1.1.` → `1.1.1.` …) where each level
 * concatenates every ancestor counter.
 */
function compoundDecimalFormat(id: NumberingFormat): NumberingFormatDef {
  const levels: NumberingLevel[] = Array.from(
    { length: MAX_LEVELS },
    (_value, depth) => ({
      baseStyle: "decimal",
      textTemplate:
        Array.from(
          { length: depth + 1 },
          (_part, index) => `%${index + 1}`
        ).join(".") + ".",
    })
  )
  return { id, levels }
}

/**
 * Numbering registry shared by the editor preview and the DOCX export. Each
 * entry's `id` is the value written to `data-numbering-format` and selected in
 * the numbering dropdown — kept in sync with the UI ids in
 * `@/registry/tiptap-ui/numbering-format-dropdown-menu`.
 */
export const NUMBERING_FORMATS: NumberingFormatDef[] = [
  cascadingFormat("decimal", ["decimal", "lowerLetter", "lowerRoman"], "."),
  cascadingFormat(
    "decimal-paren",
    ["decimal", "lowerLetter", "lowerRoman"],
    ")"
  ),
  compoundDecimalFormat("decimal-nested"),
  cascadingFormat(
    "upper-alpha",
    ["upperLetter", "decimal", "lowerLetter"],
    "."
  ),
  cascadingFormat("lower-alpha", ["lowerLetter", "decimal", "lowerRoman"], "."),
  cascadingFormat("upper-roman", ["upperRoman", "upperLetter", "decimal"], "."),
  cascadingFormat("lower-roman", ["lowerRoman", "decimal", "lowerLetter"], "."),
  cascadingFormat(
    "decimal-zero",
    ["decimalZero", "lowerLetter", "lowerRoman"],
    "."
  ),
]
