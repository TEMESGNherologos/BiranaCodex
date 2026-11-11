import { useCallback, useEffect, useRef, useState } from "react"

import { cmToPixels } from "@tiptap-pro/extension-pages"
import type { Editor } from "@tiptap/react"
import { useComboboxStore, useStoreState } from "@ariakit/react"
import type { ComboboxStore } from "@ariakit/react"

import { useDebouncedCallback } from "@/hooks/use-debounce-callback"
import {
  convertFromUnit,
  convertToUnit,
  DEFAULT_DOCUMENT_SETTINGS,
  DPI,
  getDocumentSettings,
  getDocumentSettingsFromPagesStorage,
  getEffectiveDimensions,
  PAGE_SIZES,
  saveDocumentSettings,
  UNITS,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-utils"
import type {
  DocumentSettingsState,
  PagesStorageForSettings,
  Unit,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-utils"
import { useSettingsStorage } from "@/components/tiptap-templates/page-docx/lib/settings-storage-context"

export function useDocumentSettings(editor: Editor | null): {
  settings: DocumentSettingsState
  dimensionInputs: { width: string; height: string }
  marginInputs: { top: string; bottom: string; left: string; right: string }
  pageGapInput: string
  currentSize: (typeof PAGE_SIZES)[number] | undefined
  currentUnit: (typeof UNITS)[number]
  pageSizeStore: ComboboxStore
  unitStore: ComboboxStore
  handlers: {
    handlePageSizeChange: (id: string) => void
    handleUnitChange: (unit: Unit) => void
    handleOrientationChange: (orient: "portrait" | "landscape") => void
    handleDimensionChange: (
      dimension: "width" | "height",
      value: string
    ) => void
    handleMarginChange: (
      key: "top" | "bottom" | "left" | "right",
      value: string
    ) => void
    handleToggleMarginsLinked: () => void
    handlePageColorChange: (color: string) => void
    handlePageGapChange: (value: string) => void
  }
} {
  const settingsStorage = useSettingsStorage()
  const [settings, setSettings] = useState<DocumentSettingsState>(() =>
    getDocumentSettings(settingsStorage)
  )

  const { widthCm: effectiveWidth, heightCm: effectiveHeight } =
    getEffectiveDimensions(settings)

  const [dimensionInputs, setDimensionInputs] = useState(() => ({
    width: String(convertToUnit(effectiveWidth, settings.unit)),
    height: String(convertToUnit(effectiveHeight, settings.unit)),
  }))

  const [marginInputs, setMarginInputs] = useState(() => ({
    top: String(convertToUnit(settings.margins.top, settings.unit)),
    bottom: String(convertToUnit(settings.margins.bottom, settings.unit)),
    left: String(convertToUnit(settings.margins.left, settings.unit)),
    right: String(convertToUnit(settings.margins.right, settings.unit)),
  }))
  const [pageGapInput, setPageGapInput] = useState(() =>
    String(settings.pageGap ?? 16)
  )

  // ── Combobox stores ─────────────────────────────────────────────────────
  const currentSize = PAGE_SIZES.find((s) => s.id === settings.pageSize)
  const currentUnit = UNITS.find((u) => u.id === settings.unit) ?? UNITS[0]!

  const pageSizeStore = useComboboxStore({
    defaultValue: currentSize?.label ?? "",
  })
  const unitStore = useComboboxStore({ defaultValue: currentUnit?.label ?? "" })

  const pageSizeOpen = useStoreState(pageSizeStore, "open")
  const unitOpen = useStoreState(unitStore, "open")

  useEffect(() => {
    if (pageSizeOpen) {
      pageSizeStore.setValue("")
    } else {
      pageSizeStore.setValue(currentSize?.label ?? "")
    }
  }, [pageSizeOpen, pageSizeStore, currentSize])

  useEffect(() => {
    if (unitOpen) {
      unitStore.setValue("")
    } else {
      unitStore.setValue(currentUnit?.label ?? "")
    }
  }, [unitOpen, unitStore, currentUnit])

  // ── Stable refs ─────────────────────────────────────────────────────────
  const settingsRef = useRef(settings)
  useEffect(() => {
    settingsRef.current = settings
  }, [settings])

  const editorRef = useRef(editor)
  useEffect(() => {
    editorRef.current = editor
  }, [editor])

  const syncInputsFromSettings = useCallback((next: DocumentSettingsState) => {
    const { widthCm, heightCm } = getEffectiveDimensions(next)

    setDimensionInputs({
      width: String(convertToUnit(widthCm, next.unit)),
      height: String(convertToUnit(heightCm, next.unit)),
    })
    setMarginInputs({
      top: String(convertToUnit(next.margins.top, next.unit)),
      bottom: String(convertToUnit(next.margins.bottom, next.unit)),
      left: String(convertToUnit(next.margins.left, next.unit)),
      right: String(convertToUnit(next.margins.right, next.unit)),
    })
    setPageGapInput(String(next.pageGap ?? 16))
  }, [])

  useEffect(() => {
    if (!editor) return

    const pagesLayoutMetas = [
      "page-format-change",
      "page-gap-change",
      "page-gap-background-change",
      "config-sync",
    ] as const

    const syncFromPages = () => {
      const pages = editor.storage.pages as PagesStorageForSettings | undefined
      const next = getDocumentSettingsFromPagesStorage(
        settingsRef.current,
        pages
      )

      if (JSON.stringify(next) === JSON.stringify(settingsRef.current)) {
        return
      }

      saveDocumentSettings(settingsStorage, next)
      setSettings(next)
      syncInputsFromSettings(next)
    }

    const handleTransaction = ({
      transaction,
    }: {
      transaction: { getMeta: (key: string) => unknown }
    }) => {
      if (!pagesLayoutMetas.some((key) => transaction.getMeta(key))) return
      syncFromPages()
    }

    syncFromPages()
    editor.on("transaction", handleTransaction)

    return () => {
      editor.off("transaction", handleTransaction)
    }
  }, [editor, settingsStorage, syncInputsFromSettings])

  // Apply persisted page color on mount
  useEffect(() => {
    const { pageColor } = getDocumentSettings(settingsStorage)
    if (pageColor && pageColor !== "transparent") {
      document.documentElement.style.setProperty(
        "--page-docx-bg-editor",
        pageColor
      )
    }
  }, [settingsStorage])

  // ── Core helpers ────────────────────────────────────────────────────────
  const applyPageDimensions = useCallback(
    (
      widthCm: number,
      heightCm: number,
      margins: { top: number; bottom: number; left: number; right: number },
      formatId = "custom"
    ) => {
      editorRef.current?.commands.setPageFormat({
        id: formatId,
        width: cmToPixels(widthCm, DPI),
        height: cmToPixels(heightCm, DPI),
        margins: {
          top: cmToPixels(margins.top, DPI),
          right: cmToPixels(margins.right, DPI),
          bottom: cmToPixels(margins.bottom, DPI),
          left: cmToPixels(margins.left, DPI),
        },
      })
    },
    []
  )

  const debouncedApplyDimensions = useDebouncedCallback(
    applyPageDimensions,
    300
  )

  const saveAndSet = useCallback(
    (next: DocumentSettingsState) => {
      saveDocumentSettings(settingsStorage, next)
      setSettings(next)
    },
    [settingsStorage]
  )

  // ── Handlers ────────────────────────────────────────────────────────────
  const handlePageSizeChange = useCallback(
    (id: string) => {
      const prev = settingsRef.current
      const selectedSize = PAGE_SIZES.find((s) => s.id === id)

      if (id === "custom") {
        const { widthCm, heightCm } = getEffectiveDimensions(prev)
        saveAndSet({
          ...prev,
          pageSize: id,
          customWidthCm: widthCm,
          customHeightCm: heightCm,
        })
        pageSizeStore.setValue(selectedSize?.label ?? "Custom")
        return
      }

      const size = selectedSize ?? PAGE_SIZES[0]
      const orientation = DEFAULT_DOCUMENT_SETTINGS.orientation
      const margins = DEFAULT_DOCUMENT_SETTINGS.margins
      const marginsLinked = DEFAULT_DOCUMENT_SETTINGS.marginsLinked
      const w = size.widthCm
      const h = size.heightCm

      saveAndSet({
        ...prev,
        pageSize: id,
        orientation,
        margins,
        marginsLinked,
        customWidthCm: w,
        customHeightCm: h,
      })
      pageSizeStore.setValue(size.label)
      setDimensionInputs({
        width: String(convertToUnit(w, prev.unit)),
        height: String(convertToUnit(h, prev.unit)),
      })
      setMarginInputs({
        top: String(convertToUnit(margins.top, prev.unit)),
        bottom: String(convertToUnit(margins.bottom, prev.unit)),
        left: String(convertToUnit(margins.left, prev.unit)),
        right: String(convertToUnit(margins.right, prev.unit)),
      })
      applyPageDimensions(w, h, margins, `${id}-${orientation}`)
    },
    [applyPageDimensions, pageSizeStore, saveAndSet]
  )

  const handleUnitChange = useCallback(
    (unit: Unit) => {
      const prev = settingsRef.current
      const { widthCm, heightCm } = getEffectiveDimensions(prev)

      saveAndSet({ ...prev, unit })
      unitStore.setValue(UNITS.find((u) => u.id === unit)?.label ?? "")
      setDimensionInputs({
        width: String(convertToUnit(widthCm, unit)),
        height: String(convertToUnit(heightCm, unit)),
      })
      setMarginInputs({
        top: String(convertToUnit(prev.margins.top, unit)),
        bottom: String(convertToUnit(prev.margins.bottom, unit)),
        left: String(convertToUnit(prev.margins.left, unit)),
        right: String(convertToUnit(prev.margins.right, unit)),
      })
    },
    [unitStore, saveAndSet]
  )

  const handleOrientationChange = useCallback(
    (orient: "portrait" | "landscape") => {
      const prev = settingsRef.current
      if (orient === prev.orientation) return

      let w: number, h: number, formatId: string

      if (prev.pageSize === "custom") {
        w = prev.customHeightCm
        h = prev.customWidthCm
        formatId = "custom"
      } else {
        const size =
          PAGE_SIZES.find((s) => s.id === prev.pageSize) ?? PAGE_SIZES[0]
        const isLandscape = orient === "landscape"
        w = isLandscape ? size.heightCm : size.widthCm
        h = isLandscape ? size.widthCm : size.heightCm
        formatId = `${prev.pageSize}-${orient}`
      }

      saveAndSet({
        ...prev,
        orientation: orient,
        customWidthCm: w,
        customHeightCm: h,
      })
      setDimensionInputs({
        width: String(convertToUnit(w, prev.unit)),
        height: String(convertToUnit(h, prev.unit)),
      })
      applyPageDimensions(w, h, prev.margins, formatId)
    },
    [applyPageDimensions, saveAndSet]
  )

  const handleDimensionChange = useCallback(
    (dimension: "width" | "height", value: string) => {
      setDimensionInputs((prev) => ({ ...prev, [dimension]: value }))

      const numValue = parseFloat(value)
      if (!value || isNaN(numValue) || numValue <= 0) return

      const prev = settingsRef.current
      const cmValue = convertFromUnit(numValue, prev.unit)
      const newWidth = dimension === "width" ? cmValue : prev.customWidthCm
      const newHeight = dimension === "height" ? cmValue : prev.customHeightCm

      if (prev.pageSize !== "custom") pageSizeStore.setValue("Custom")
      saveAndSet({
        ...prev,
        pageSize: "custom",
        customWidthCm: newWidth,
        customHeightCm: newHeight,
      })
      debouncedApplyDimensions(newWidth, newHeight, prev.margins, "custom")
    },
    [debouncedApplyDimensions, pageSizeStore, saveAndSet]
  )

  const handleMarginChange = useCallback(
    (key: "top" | "bottom" | "left" | "right", value: string) => {
      const numValue = parseFloat(value)
      const isInvalid = !value || isNaN(numValue) || numValue < 0

      if (isInvalid) {
        setMarginInputs((prev) => {
          const allEqual = Object.values(prev).every((v) => v === prev.top)
          return allEqual
            ? { top: value, bottom: value, left: value, right: value }
            : { ...prev, [key]: value }
        })
        return
      }

      const prev = settingsRef.current
      const cmValue = convertFromUnit(numValue, prev.unit)
      const newMargins = prev.marginsLinked
        ? { top: cmValue, bottom: cmValue, left: cmValue, right: cmValue }
        : { ...prev.margins, [key]: cmValue }

      setMarginInputs(
        prev.marginsLinked
          ? { top: value, bottom: value, left: value, right: value }
          : (m) => ({ ...m, [key]: value })
      )

      const next = { ...prev, margins: newMargins }
      saveAndSet(next)
      const { widthCm, heightCm } = getEffectiveDimensions(next)
      debouncedApplyDimensions(widthCm, heightCm, newMargins)
    },
    [debouncedApplyDimensions, saveAndSet]
  )

  const handleToggleMarginsLinked = useCallback(() => {
    const prev = settingsRef.current
    const nextLinked = !prev.marginsLinked

    // Turning link on should snap all four margins together immediately — both
    // the visible inputs and the page — rather than waiting for the next
    // keystroke. Collapse to the current `top` value. Turning it off leaves the
    // existing per-side margins untouched.
    if (!nextLinked) {
      saveAndSet({ ...prev, marginsLinked: false })
      return
    }

    const shared = prev.margins.top
    const newMargins = {
      top: shared,
      bottom: shared,
      left: shared,
      right: shared,
    }
    const next = { ...prev, marginsLinked: true, margins: newMargins }
    saveAndSet(next)

    const sharedInput = String(convertToUnit(shared, prev.unit))
    setMarginInputs({
      top: sharedInput,
      bottom: sharedInput,
      left: sharedInput,
      right: sharedInput,
    })
    const { widthCm, heightCm } = getEffectiveDimensions(next)
    debouncedApplyDimensions(widthCm, heightCm, newMargins)
  }, [debouncedApplyDimensions, saveAndSet])

  const handlePageColorChange = useCallback(
    (color: string) => {
      setSettings((prev) => {
        const next = { ...prev, pageColor: color }
        saveDocumentSettings(settingsStorage, next)
        return next
      })
      if (color === "transparent") {
        document.documentElement.style.removeProperty("--page-docx-bg-editor")
      } else {
        document.documentElement.style.setProperty(
          "--page-docx-bg-editor",
          color
        )
      }

      // Dispatch a no-op transaction carrying the new color so listeners on
      // the main editor (e.g. the PDF re-export watcher) can react. Page
      // color isn't part of the doc, so without this nothing else fires.
      const ed = editorRef.current
      if (ed) {
        ed.view.dispatch(ed.state.tr.setMeta("page-color-change", color))
      }
    },
    [settingsStorage]
  )

  const handlePageGapChange = useCallback(
    (value: string) => {
      setPageGapInput(value)

      const parsed = Number.parseFloat(value)
      if (!value || Number.isNaN(parsed) || parsed <= 0) return

      const nextGap = Math.round(parsed)
      const prev = settingsRef.current
      const next = { ...prev, pageGap: nextGap }

      saveAndSet(next)
      editorRef.current?.commands.setPageGap(nextGap)
    },
    [saveAndSet]
  )

  return {
    settings,
    dimensionInputs,
    marginInputs,
    pageGapInput,
    currentSize,
    currentUnit,
    pageSizeStore,
    unitStore,
    handlers: {
      handlePageSizeChange,
      handleUnitChange,
      handleOrientationChange,
      handleDimensionChange,
      handleMarginChange,
      handleToggleMarginsLinked,
      handlePageColorChange,
      handlePageGapChange,
    },
  }
}
