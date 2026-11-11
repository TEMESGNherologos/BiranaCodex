import { useCallback, useEffect, useRef, useState } from "react"
import type { Editor } from "@tiptap/react"
import { useDebouncedCallback } from "@/hooks/use-debounce-callback"

interface UseAutoExportOptions {
  autoExportEnabled?: boolean
  initialExportEnabled?: boolean
}

interface UseAutoExportReturn {
  triggerExport: () => void
  isExporting: boolean
  isDirty: boolean
}

export function useAutoExport(
  editor: Editor | null,
  performExport: (editor: Editor) => Promise<void>,
  options: UseAutoExportOptions = {}
): UseAutoExportReturn {
  const { autoExportEnabled = true, initialExportEnabled = true } = options

  const [isExporting, setIsExporting] = useState(false)
  const [isDirty, setIsDirty] = useState(false)

  // Use ref to track exporting state without causing re-renders in callbacks
  const isExportingRef = useRef(false)
  const pendingExportRef = useRef(false)

  const triggerExport = useCallback(() => {
    if (!editor) return

    if (isExportingRef.current) {
      pendingExportRef.current = true
      return
    }

    isExportingRef.current = true
    setIsExporting(true)

    performExport(editor)
      .then(() => setIsDirty(false))
      .finally(() => {
        isExportingRef.current = false
        setIsExporting(false)

        if (pendingExportRef.current) {
          pendingExportRef.current = false
          triggerExport()
        }
      })
  }, [editor, performExport])

  const debouncedExport = useDebouncedCallback(triggerExport, 1000, {
    leading: false,
    trailing: true,
  })

  // Track editor changes and optionally trigger auto-export
  useEffect(() => {
    if (!editor) return

    const markDirtyAndMaybeExport = () => {
      setIsDirty(true)
      if (autoExportEnabled) {
        debouncedExport()
      }
    }

    // Body edits: fires via the main editor's `update` event.
    const handleUpdate = ({
      transaction,
    }: {
      transaction: { docChanged: boolean }
    }) => {
      if (!transaction.docChanged) return
      markDirtyAndMaybeExport()
    }

    // Export-affecting changes that land as main-editor transactions carrying
    // Pages or template metas. These don't necessarily change the body doc, so
    // `update` skips them.
    const EXPORT_DIRTY_METAS = [
      "header-change",
      "footer-change",
      "header-top-margin-change",
      "footer-bottom-margin-change",
      "page-format-change",
      "page-gap-change",
      "page-gap-background-change",
      "config-sync",
      "page-color-change",
    ] as const
    const handleTransaction = ({
      transaction,
    }: {
      transaction: { getMeta: (key: string) => unknown }
    }) => {
      for (const key of EXPORT_DIRTY_METAS) {
        if (transaction.getMeta(key)) {
          markDirtyAndMaybeExport()
          return
        }
      }
    }

    // Keystroke-level dirty-flag while a header/footer overlay is open. The
    // inner editor lives on `storage.pages.activeEditor` and cycles in/out as
    // overlays open/close. Poll via Pages' own transaction stream (metaKey
    // `active-editor-change` is dispatched whenever activeEditor flips) and
    // (re)bind an `update` listener to it.
    let activeInnerEditor: Editor | null = null
    const bindActiveInner = () => {
      const next = (editor.storage.pages?.activeEditor ?? null) as Editor | null
      if (next === activeInnerEditor) return
      if (activeInnerEditor) {
        activeInnerEditor.off("update", handleInnerUpdate)
      }
      activeInnerEditor = next
      if (activeInnerEditor) {
        activeInnerEditor.on("update", handleInnerUpdate)
      }
    }
    const handleInnerUpdate = ({
      transaction,
    }: {
      transaction: { docChanged: boolean }
    }) => {
      if (!transaction.docChanged) return
      markDirtyAndMaybeExport()
    }

    editor.on("update", handleUpdate)
    editor.on("transaction", handleTransaction)
    // Each main-editor transaction is a natural rebind point — activeEditor
    // flips are always accompanied by one (open/close dispatches header-change
    // / footer-change metas).
    editor.on("transaction", bindActiveInner)
    bindActiveInner()

    return () => {
      editor.off("update", handleUpdate)
      editor.off("transaction", handleTransaction)
      editor.off("transaction", bindActiveInner)
      if (activeInnerEditor) {
        activeInnerEditor.off("update", handleInnerUpdate)
      }
      pendingExportRef.current = false
      debouncedExport.cancel()
    }
  }, [editor, debouncedExport, autoExportEnabled])

  // Initial export on mount (run only once)
  useEffect(() => {
    if (!editor || !initialExportEnabled) return

    const timer = setTimeout(() => {
      if (!isExportingRef.current) {
        triggerExport()
      }
    }, 100)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, initialExportEnabled])

  return {
    triggerExport,
    isExporting,
    isDirty,
  }
}
