"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Document, Page, pdfjs } from "react-pdf"
import type { PDFDocumentProxy } from "pdfjs-dist"
import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"
import "./page-docx-pdf-preview.scss"

import type { ZoomLevel } from "@/components/tiptap-ui/zoom-dropdown-menu"

// ─── PDF Worker Initialization ───────────────────────────────────────────────

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString()

const PDF_PREVIEW_OPTIONS = {
  cMapUrl: "/cmaps/",
  standardFontDataUrl: "/standard_fonts/",
  wasmUrl: "/wasm/",
}

// ─── Component ───────────────────────────────────────────────────────────────

export function PdfPreview({
  pdfBlob,
  onLoadError,
  onLoadSuccess,
  zoom,
  pageWidth,
  pageHeight,
}: {
  pdfBlob: Blob | null
  onLoadError: (error: Error) => void
  onLoadSuccess?: (info: { numPages: number }) => void
  zoom: ZoomLevel
  pageWidth: number
  pageHeight: number
}) {
  const [pdfSource, setPdfSource] = useState<{
    blob: Blob
    data: Uint8Array
    numPages: number
  } | null>(null)
  const documentOptionsRef = useRef(PDF_PREVIEW_OPTIONS)
  const currentPdfData = pdfSource?.blob === pdfBlob ? pdfSource.data : null
  const documentFile = useMemo(
    () => (currentPdfData ? { data: currentPdfData } : null),
    [currentPdfData]
  )

  useEffect(() => {
    let cancelled = false

    if (!pdfBlob) return

    pdfBlob
      .arrayBuffer()
      .then((buffer) => {
        if (cancelled) return

        setPdfSource({
          blob: pdfBlob,
          data: new Uint8Array(buffer),
          numPages: 0,
        })
      })
      .catch((error: unknown) => {
        if (cancelled) return

        onLoadError(
          error instanceof Error
            ? error
            : new Error("Failed to read PDF preview data")
        )
      })

    return () => {
      cancelled = true
    }
  }, [onLoadError, pdfBlob])

  const handleLoadSuccess = useCallback(
    async (pdf: PDFDocumentProxy) => {
      setPdfSource((currentSource) => {
        if (!currentSource || currentSource.blob !== pdfBlob) {
          return currentSource
        }

        return {
          ...currentSource,
          numPages: pdf.numPages,
        }
      })
      onLoadSuccess?.({ numPages: pdf.numPages })
    },
    [onLoadSuccess, pdfBlob]
  )

  const handleLoadError = useCallback(
    (error: Error) => {
      console.error("PDF load error:", error)
      onLoadError(error)
    },
    [onLoadError]
  )

  const scale = zoom / 100
  const numPages = documentFile ? (pdfSource?.numPages ?? 0) : 0

  if (!documentFile) return null

  return (
    <Document
      file={documentFile}
      onLoadSuccess={handleLoadSuccess}
      onLoadError={handleLoadError}
      loading={" "}
      options={documentOptionsRef.current}
    >
      {Array.from({ length: numPages }, (_, index) => (
        <Page
          key={`page_${index + 1}`}
          pageNumber={index + 1}
          className="pdf-preview-page"
          width={pageWidth}
          height={pageHeight}
          scale={scale}
        />
      ))}
    </Document>
  )
}
