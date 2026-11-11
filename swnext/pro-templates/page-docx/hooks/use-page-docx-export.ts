import { useCallback } from "react"
import type { Editor } from "@tiptap/react"
import type { NumberingFormatDefinition } from "@tiptap-pro/extension-export-docx"

import {
  pageNumberMentionDocxAdapter,
  pageNumberMentionPdfAdapter,
} from "@/components/tiptap-templates/page-docx/extensions/extension-page-token-highlight"
import { NUMBERING_FORMATS } from "@/components/tiptap-templates/page-docx/lib/page-docx-numbering-formats"
import {
  DEFAULT_FILE_NAME,
  EXPORT_FONT,
  createDocumentStyles,
  getExportPageLayout,
  loadCarlitoDocxFonts,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-export"
import { ensurePageDocxImageDimensions } from "@/components/tiptap-templates/page-docx/lib/page-docx-image-dimensions"
import { getDocumentSettings } from "@/components/tiptap-templates/page-docx/lib/page-docx-utils"
import { useSettingsStorage } from "@/components/tiptap-templates/page-docx/lib/settings-storage-context"

/**
 * Safety net for the PDF export. The hosted Convert API only calls back on
 * success (`onCompleteExport`) — it has no error callback — so an async failure
 * (network, token expiry, 5xx) would otherwise leave the export promise
 * unsettled forever, stuck `isConverting` on, and silently block every future
 * export. If completion hasn't fired by this deadline we settle and reset.
 */
const PDF_EXPORT_TIMEOUT_MS = 30_000

function getPageDocxNumberingFormats(
  editor: Editor
): readonly NumberingFormatDefinition[] {
  const formats = editor.storage.orderedListNumbering?.numberingFormats as
    unknown | undefined

  return Array.isArray(formats) && formats.length > 0
    ? (formats as readonly NumberingFormatDefinition[])
    : (NUMBERING_FORMATS as readonly NumberingFormatDefinition[])
}

export function usePageDocxExport(
  setPdfBlob: (blob: Blob | null) => void,
  setIsConverting: (converting: boolean) => void,
  pdfToken: string
) {
  const settingsStorage = useSettingsStorage()

  const performExport = useCallback(
    async (editor: Editor) => {
      if (!pdfToken) {
        setPdfBlob(null)
        return
      }

      await ensurePageDocxImageDimensions(editor)
      setIsConverting(true)

      const { pageSize, pageMargins } = getExportPageLayout(
        editor,
        settingsStorage
      )

      const { pageColor } = getDocumentSettings(settingsStorage)

      return new Promise<void>((resolve) => {
        // Resolve + reset exactly once, whether export completes, throws, or
        // times out — so the promise can never hang and `isConverting` can never
        // get stuck on.
        let settled = false
        const finish = () => {
          setIsConverting(false)
          resolve()
        }

        const timeoutId = setTimeout(() => {
          if (settled) return
          settled = true
          console.error("PDF export timed out")
          finish()
        }, PDF_EXPORT_TIMEOUT_MS)

        const settle = () => {
          if (settled) return
          settled = true
          clearTimeout(timeoutId)
          finish()
        }

        try {
          editor.chain().exportPdf({
            appId: process.env.NEXT_PUBLIC_TIPTAP_CONVERSION_APP_ID,
            token: pdfToken,
            pageSize,
            pageMargins,
            pageColor,
            customNodes: [pageNumberMentionPdfAdapter],
            styleOverrides: createDocumentStyles(EXPORT_FONT),
            // NOTE: do not pass `customFonts` here. The hosted Tiptap Convert
            // API rejects any custom font with 403 "CUSTOM_FONTS_NOT_AVAILABLE"
            // (it is an on-premises-only feature). The PDF preview still renders
            // and the convert service resolves the "Carlito" family itself; the
            // downloaded DOCX embeds Carlito via the separate download path.
            onCompleteExport(blob) {
              setPdfBlob(blob)
              settle()
            },
          })
        } catch (error) {
          console.error("Export failed:", error)
          settle()
        }
      })
    },
    [pdfToken, setIsConverting, setPdfBlob, settingsStorage]
  )

  const downloadExport = useCallback(
    async (editor: Editor) => {
      try {
        await ensurePageDocxImageDimensions(editor)

        const { pageSize, pageMargins } = getExportPageLayout(
          editor,
          settingsStorage
        )
        const { pageColor } = getDocumentSettings(settingsStorage)
        const fonts = await loadCarlitoDocxFonts()

        // The `exportDocx` command auto-assembles headers/footers from the Pages
        // extension storage and inherits the customNodes, numbering formats,
        // header/footer overrides, and default line height from
        // `ExportDocx.configure`. The download itself is performed by that config's
        // `onCompleteExport` callback. Per-export layout and the embedded font are
        // passed here.
        editor.commands.exportDocx({
          exportType: "blob",
          fonts,
          customNodes: [pageNumberMentionDocxAdapter],
          numberingFormats: getPageDocxNumberingFormats(editor),
          styleOverrides: createDocumentStyles(EXPORT_FONT),
          pageSize,
          pageMargins,
          pageColor,
          onCompleteExport: (result) => {
            // `exportType: "blob"` always yields a Blob; narrow at runtime
            // instead of asserting the type.
            if (!(result instanceof Blob)) return
            const url = URL.createObjectURL(result)
            const a = document.createElement("a")

            a.href = url
            a.download = DEFAULT_FILE_NAME
            a.click()
            URL.revokeObjectURL(url)
          },
        })
      } catch (error) {
        console.error("Download export failed:", error)
      }
    },
    [settingsStorage]
  )

  return { performExport, downloadExport }
}
