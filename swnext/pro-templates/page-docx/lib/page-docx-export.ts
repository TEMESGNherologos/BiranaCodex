import { BorderStyle, LineRuleType, type IStylesOptions } from "docx"
import type { Editor } from "@tiptap/react"
import {
  pointsToHalfPoints,
  pointsToTwips,
  type Docx,
  type DocxFontDefinition,
} from "@tiptap-pro/extension-export-docx"
import type { ExportPdfOptions } from "@tiptap-pro/extension-export-pdf"

import { resolvePageDocxExportColor } from "@/components/tiptap-templates/page-docx/lib/page-docx-export-colors"
import {
  DEFAULT_HEADER_FOOTER_MARGIN_PX,
  DPI,
  getDocumentSettings,
  pixelsToCm,
  resolvePageFormat,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-utils"
import {
  getActiveFooterExpansionPx,
  getActiveHeaderExpansionPx,
  getPagesStorageForLayout,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-pages"
import type { SettingsStorage } from "@/components/tiptap-templates/page-docx/lib/settings-storage"

export const DEFAULT_FILE_NAME = "NDA_Agreement.docx"

// The document font for both exports. Carlito is metric-compatible with
// Calibri and OFL-licensed, so it can be embedded (DOCX) and self-hosted (PDF +
// editor) — the file then renders identically on machines without Calibri.
export const EXPORT_FONT = "Carlito"
const EXPORT_BODY_COLOR = "222325"
const EXPORT_PAGE_NUMBER_COLOR = "7D7F82"
// Match the editor's link color (--tt-brand-color-500 = #6229FF)
const EXPORT_LINK_COLOR = "6229FF"

// Self-hosted Carlito regular outline (see `public/fonts/carlito/`, OFL-licensed).
// The DOCX export embeds these raw bytes and the PDF export points the Convert
// service at this path; the editor loads the same file via `@font-face`.
const CARLITO_REGULAR_PATH = "/fonts/carlito/Carlito-Regular.ttf"

export function getExportPageLayout(
  editor: Editor | null,
  storage: SettingsStorage
) {
  const settings = getDocumentSettings(storage)
  const pages = getPagesStorageForLayout(editor)
  const pageFormat = resolvePageFormat(pages?.pageFormat, settings)
  const widthCm = pixelsToCm(pageFormat.width, DPI)
  const heightCm = pixelsToCm(pageFormat.height, DPI)

  // The editor subtracts measured header/footer content heights from the
  // body area so content wraps at the same place where the header/footer
  // visually ends. Word/PDF export uses fixed pageMargins.top/bottom instead.
  // Add the largest active header/footer expansion into the body margins. Only
  // active variants count, so stale first/odd/even measurements do not shrink
  // the exported body after those variants are disabled.
  const headerExpansionPx = getActiveHeaderExpansionPx(pages)
  const footerExpansionPx = getActiveFooterExpansionPx(pages)
  const topCm = pixelsToCm(pageFormat.margins.top + headerExpansionPx, DPI)
  const bottomCm = pixelsToCm(
    pageFormat.margins.bottom + footerExpansionPx,
    DPI
  )
  const headerDistancePx =
    pages?.headerTopMargin ?? DEFAULT_HEADER_FOOTER_MARGIN_PX
  const footerDistancePx =
    pages?.footerBottomMargin ?? DEFAULT_HEADER_FOOTER_MARGIN_PX

  return {
    pageSize: {
      width: `${widthCm}cm` as const,
      height: `${heightCm}cm` as const,
    },
    pageMargins: {
      top: `${topCm}cm` as const,
      right: `${pixelsToCm(pageFormat.margins.right, DPI)}cm` as const,
      bottom: `${bottomCm}cm` as const,
      left: `${pixelsToCm(pageFormat.margins.left, DPI)}cm` as const,
      header: `${pixelsToCm(headerDistancePx, DPI)}cm` as const,
      footer: `${pixelsToCm(footerDistancePx, DPI)}cm` as const,
    },
  }
}

// All-NONE border set used to hide body-table borders in the exported DOCX/PDF.
// The dashed editor contour is purely an editing aid; the export must look
// borderless to match what the user sees in preview mode.
const BODY_TABLE_BORDERS_NONE = {
  top: { style: BorderStyle.NONE },
  bottom: { style: BorderStyle.NONE },
  left: { style: BorderStyle.NONE },
  right: { style: BorderStyle.NONE },
  insideHorizontal: { style: BorderStyle.NONE },
  insideVertical: { style: BorderStyle.NONE },
} as const

// Header/footer export overrides shared by the `ExportDocx` extension config
// and the standalone DOCX download path (`exportDocxWithSpacing`).
export const HEADER_FOOTER_OVERRIDES = {
  // by default ms word does not apply before and after spacing
  paragraphOverrides: {
    spacing: { before: 0, after: 0 },
  },
  tableOverrides: {
    borders: BODY_TABLE_BORDERS_NONE,
  },
  tableCellOverrides: {
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
  },
} as const

// Body default line height (1.25). Applied to the DOCX paragraph styles via
// createDocumentStyles — the exporter respects a style's line height for
// paragraphs that carry no explicit one — so the editor CSS and the exported
// document agree on the default for untouched paragraphs and headings.
const BODY_LINE_HEIGHT = 1.25

/**
 * Absolute line height in twips that reproduces the editor's CSS
 * `line-height: BODY_LINE_HEIGHT` (1.25 × font size). DOCX `lineRule: "auto"`
 * multiplies the font's *natural single-line height* (~1.2× for Carlito), which
 * renders noticeably looser than CSS line-height. Using an explicit per-size
 * value with `lineRule: "atLeast"` matches the editor exactly and still grows
 * for tall content (images, large inline runs) instead of clipping.
 */
const lineHeightTwips = (sizePt: number): number =>
  Math.round(pointsToTwips(sizePt * BODY_LINE_HEIGHT))

/**
 * Builds the shared DOCX/PDF style catalog so both the downloaded `.docx`
 * and the PDF preview render with identical paragraph spacing, headings,
 * page-number footer text, and link color.
 */
// export-docx (since 0.33) and export-pdf (since 0.7) each type
// `styleOverrides` with their own bundled copy of the docx declarations.
// Those copies and the docx package's `IStylesOptions` are not assignable to
// each other, so the styles are typed to satisfy all three.
export function createDocumentStyles(
  font: string
): Docx.IStylesOptions &
  IStylesOptions &
  NonNullable<ExportPdfOptions["styleOverrides"]> {
  const style = (
    size: number,
    bold = false,
    spacing?: { before?: number; after?: number }
  ) => ({
    run: {
      font,
      size: pointsToHalfPoints(size),
      bold,
      color: EXPORT_BODY_COLOR,
    },
    paragraph: {
      spacing: {
        line: lineHeightTwips(size),
        lineRule: LineRuleType.AT_LEAST,
        ...spacing,
      },
    },
  })

  return {
    paragraphStyles: [
      {
        id: "PageNumber",
        name: "Page Number",
        basedOn: "Normal",
        run: {
          font,
          size: pointsToHalfPoints(12),
          color: EXPORT_PAGE_NUMBER_COLOR,
        },
        paragraph: {
          spacing: {
            line: lineHeightTwips(12),
            lineRule: LineRuleType.AT_LEAST,
          },
        },
      },
      {
        id: "Normal",
        name: "Normal",
        // `after: 0` matches browser margin-collapsing behavior so Word and
        // the editor render the same 15pt gap between consecutive paragraphs
        // (not additive 15+15=30pt).
        ...style(12, false, {
          before: pointsToTwips(15),
          after: 0,
        }),
      },
      {
        id: "ListParagraph",
        name: "List Paragraph",
        basedOn: "Normal",
        quickFormat: true,
        run: { font, size: pointsToHalfPoints(12) },
        paragraph: {
          spacing: {
            line: lineHeightTwips(12),
            lineRule: LineRuleType.AT_LEAST,
            before: 0,
            after: 0,
          },
        },
      },
      {
        id: "Heading1",
        name: "Heading 1",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        ...style(18, true, { before: 0, after: 0 }),
      },
      {
        id: "Heading2",
        name: "Heading 2",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        ...style(15, true, { before: pointsToTwips(37.5), after: 0 }),
      },
      {
        id: "Heading3",
        name: "Heading 3",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        ...style(13.5, true, { before: pointsToTwips(27), after: 0 }),
      },
    ],
    characterStyles: [
      {
        id: "Hyperlink",
        name: "Hyperlink",
        run: {
          color: EXPORT_LINK_COLOR,
          underline: { type: "single" },
        },
      },
    ],
  }
}

/**
 * Loads the Carlito regular outline as a DOCX font definition, fetched once and
 * memoized. The exporter embeds these raw bytes into the `.docx` (Word
 * synthesizes bold and italic from the regular outline), so the document renders
 * with the intended metrics even where the font is not installed.
 *
 * Best-effort: if the fetch fails the document still exports — Word falls back to
 * its own substitution for the declared font — and a later export may retry.
 */
let carlitoDocxFontsPromise: Promise<DocxFontDefinition[]> | null = null

export function loadCarlitoDocxFonts(): Promise<DocxFontDefinition[]> {
  if (carlitoDocxFontsPromise) return carlitoDocxFontsPromise

  carlitoDocxFontsPromise = fetch(CARLITO_REGULAR_PATH)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Carlito font request failed: ${response.status}`)
      }
      return response.arrayBuffer()
    })
    .then((data): DocxFontDefinition[] => [{ name: EXPORT_FONT, data }])
    .catch((error: unknown) => {
      carlitoDocxFontsPromise = null
      console.warn(
        "Carlito font could not be loaded; exporting without an embedded font.",
        error
      )
      const empty: DocxFontDefinition[] = []
      return empty
    })

  return carlitoDocxFontsPromise
}

function normalizePageDocxColorAttribute(value: unknown): unknown {
  return typeof value === "string" ? resolvePageDocxExportColor(value) : value
}

export function normalizePageDocxEditorExportColors(editor: Editor): void {
  const { state, view } = editor
  let tr = state.tr
  let changed = false

  state.doc.descendants((node, pos) => {
    const attrs = node.attrs as Record<string, unknown>

    if (
      !node.isText &&
      Object.prototype.hasOwnProperty.call(attrs, "backgroundColor")
    ) {
      const nextBackgroundColor = normalizePageDocxColorAttribute(
        attrs.backgroundColor
      )

      if (nextBackgroundColor !== attrs.backgroundColor) {
        tr = tr.setNodeMarkup(
          pos,
          undefined,
          { ...attrs, backgroundColor: nextBackgroundColor },
          node.marks
        )
        changed = true
      }
    }

    if (!node.isText) return

    for (const mark of node.marks) {
      if (mark.type.name !== "textStyle" && mark.type.name !== "highlight") {
        continue
      }

      const nextColor = normalizePageDocxColorAttribute(mark.attrs.color)
      if (nextColor === mark.attrs.color) continue

      const from = pos
      const to = pos + node.nodeSize

      tr = tr.removeMark(from, to, mark.type)
      tr = tr.addMark(
        from,
        to,
        mark.type.create({ ...mark.attrs, color: nextColor })
      )
      changed = true
    }
  })

  if (changed) {
    view.dispatch(tr.setMeta("addToHistory", false))
  }
}
