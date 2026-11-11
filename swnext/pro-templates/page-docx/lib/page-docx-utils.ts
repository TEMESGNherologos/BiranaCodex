import {
  cmToPixels,
  PAGE_FORMATS,
  type PageFormat,
} from "@tiptap-pro/extension-pages"

import type { SettingsStorage } from "@/components/tiptap-templates/page-docx/lib/settings-storage"

// ============================================================================
// SHARED CONSTANTS
// ============================================================================

export const DPI = 96

/**
 * Maximum header/footer distance from page edge in cm.
 * Based on Google Docs / MS Word conventions.
 */
export const MAX_HEADER_FOOTER_MARGIN_CM = 7
export const DEFAULT_HEADER_FOOTER_MARGIN_CM = 1.25
export const DEFAULT_HEADER_FOOTER_MARGIN_PX = cmToPixels(
  DEFAULT_HEADER_FOOTER_MARGIN_CM,
  DPI
)

// ============================================================================
// PAGE SIZES
// ============================================================================

export const PAGE_SIZES = [
  { id: "a4", label: "A4", widthCm: 21.0, heightCm: 29.7 },
  { id: "a5", label: "A5", widthCm: 14.8, heightCm: 21.0 },
  { id: "a6", label: "A6", widthCm: 10.5, heightCm: 14.8 },
  { id: "jis-b5", label: "JIS B5", widthCm: 18.2, heightCm: 25.7 },
  {
    id: "postcard-double",
    label: "Postcard Double Long Edge",
    widthCm: 14.8,
    heightCm: 20.0,
  },
  {
    id: "envelope-10",
    label: "Envelope #10",
    widthCm: 10.48,
    heightCm: 24.13,
  },
  {
    id: "envelope-c5",
    label: "Envelope C5",
    widthCm: 16.2,
    heightCm: 22.9,
  },
  {
    id: "envelope-dl",
    label: "Envelope DL",
    widthCm: 11.0,
    heightCm: 22.0,
  },
  {
    id: "envelope-monarch",
    label: "Envelope Monarch",
    widthCm: 9.84,
    heightCm: 19.05,
  },
  { id: "executive", label: "Executive", widthCm: 18.42, heightCm: 26.67 },
  { id: "8.5x13", label: "8.5 × 13", widthCm: 21.59, heightCm: 33.02 },
  { id: "b5", label: "ISO B5", widthCm: 17.6, heightCm: 25.0 },
  { id: "us-legal", label: "US Legal", widthCm: 21.59, heightCm: 35.56 },
  { id: "us-letter", label: "US Letter", widthCm: 21.59, heightCm: 27.94 },
  { id: "oficio", label: "Oficio", widthCm: 21.6, heightCm: 34.0 },
  { id: "postcard", label: "Postcard", widthCm: 10.0, heightCm: 14.8 },
  {
    id: "184x260",
    label: "184 × 260 mm",
    widthCm: 18.4,
    heightCm: 26.0,
  },
  {
    id: "195x270",
    label: "195 × 270 mm",
    widthCm: 19.5,
    heightCm: 27.0,
  },
  { id: "roc-16k", label: "ROC 16K", widthCm: 19.69, heightCm: 27.31 },
  { id: "custom", label: "Custom", widthCm: 0, heightCm: 0 },
] as const

// ============================================================================
// UNITS
// ============================================================================

export type Unit = "cm" | "in" | "mm" | "px"

export const UNITS: { id: Unit; label: string }[] = [
  { id: "cm", label: "Centimeter" },
  { id: "in", label: "Inch" },
  { id: "mm", label: "Millimeter" },
  { id: "px", label: "Pixel" },
]

// ============================================================================
// BACKGROUND COLORS
// ============================================================================

export const PAGE_BACKGROUND_COLORS = [
  {
    label: "Default (transparent)",
    value: null,
  },
  {
    label: "Gray background",
    value: "#f8f8f7",
  },
  {
    label: "Brown background",
    value: "#f4eeee",
  },
  {
    label: "Orange background",
    value: "#fbecdd",
  },
  {
    label: "Yellow background",
    value: "#fef9c3",
  },
  {
    label: "Green background",
    value: "#dcfce7",
  },
  {
    label: "Blue background",
    value: "#e0f2fe",
  },
  {
    label: "Purple background",
    value: "#f3e8ff",
  },
  {
    label: "Pink background",
    value: "#fcf1f6",
  },
  {
    label: "Red background",
    value: "#ffe4e6",
  },
]

const DIMENSION_MATCH_TOLERANCE_CM = 0.05

// ============================================================================
// CONVERSION UTILITIES
// ============================================================================

export function pixelsToCm(pixels: number, dpi: number): number {
  return Number(((pixels * 2.54) / dpi).toFixed(2))
}

function nearlyEqual(a: number, b: number): boolean {
  return Math.abs(a - b) <= DIMENSION_MATCH_TOLERANCE_CM
}

export function formatDimension(cm: number, unit: Unit): string {
  switch (unit) {
    case "cm":
      return Number(cm.toFixed(1)).toString()
    case "in":
      return Number((cm / 2.54).toFixed(2)).toString()
    case "mm":
      return Math.round(cm * 10).toString()
    case "px":
      return Math.round((cm / 2.54) * DPI).toString()
  }
}

export function convertToUnit(cm: number, unit: Unit): number {
  switch (unit) {
    case "cm":
      return Number(cm.toFixed(2))
    case "in":
      return Number((cm / 2.54).toFixed(2))
    case "mm":
      return Number((cm * 10).toFixed(1))
    case "px":
      return Math.round((cm / 2.54) * DPI)
  }
}

export function convertFromUnit(value: number, unit: Unit): number {
  switch (unit) {
    case "cm":
      return value
    case "in":
      return value * 2.54
    case "mm":
      return value / 10
    case "px":
      return (value / DPI) * 2.54
  }
}

// ============================================================================
// DOCUMENT SETTINGS (page size, orientation, margins, color)
// ============================================================================

export const DOCUMENT_SETTINGS_KEY = "page-docx-document-settings"
export const PAGE_DOCX_SETTINGS_VERSION_KEY = "page-docx-settings-version"
export const PAGE_DOCX_SETTINGS_VERSION = 2
export const PAGE_DOCX_ROOM_STORAGE_PREFIX = "page-docx-room:"
export const PDF_PREVIEW_VISIBILITY_KEY = "page-docx-pdf-preview-visible"

export interface DocumentSettingsState {
  pageSize: string
  orientation: "portrait" | "landscape"
  margins: { top: number; bottom: number; left: number; right: number }
  pageColor: string
  unit: Unit
  marginsLinked: boolean
  customWidthCm: number
  customHeightCm: number
  /**
   * Gap between pages in pixels. Visual-only (doesn't affect the export).
   * `undefined` → use Pages extension's built-in default.
   */
  pageGap: number | undefined
  /**
   * Background color behind the gap between pages. Accepts any CSS color.
   * `undefined` → use Pages extension's built-in default.
   */
  pageGapBackground: string | undefined
}

export const DEFAULT_DOCUMENT_SETTINGS: DocumentSettingsState = {
  pageSize: "a4",
  orientation: "portrait",
  margins: {
    top: 2.54,
    right: 2.54,
    bottom: 2.54,
    left: 2.54,
  },
  pageColor: "transparent",
  unit: "cm",
  marginsLinked: true,
  customWidthCm: 21.0,
  customHeightCm: 29.7,
  pageGap: undefined,
  pageGapBackground: undefined,
}

export type ResolvedPageFormat = {
  id: string
  width: number
  height: number
  margins: { top: number; right: number; bottom: number; left: number }
}

export interface PagesStorageForSettings {
  pageFormat?: PageFormat
  pageGap?: number
  pageGapBackground?: string
  differentFirstPage?: boolean
  differentFirstPageFooter?: boolean
  differentOddEven?: boolean
  differentOddEvenFooter?: boolean
  headerTopMargin?: number
  footerBottomMargin?: number
  accentColor?: string
  headerAccentColor?: string
  footerAccentColor?: string
}

/**
 * Builds a typed `{ get, save }` pair backed by `SettingsStorage`. Reads
 * merge the stored partial onto `defaults`; saves merge the patch onto
 * the freshly-read current state so callers can pass a `Partial<T>`.
 */
function createSettingsStore<T>(key: string, defaults: T) {
  const get = (storage: SettingsStorage): T => {
    const stored = storage.get<Partial<T>>(key)
    if (!stored) return defaults
    return { ...defaults, ...stored }
  }
  const save = (storage: SettingsStorage, patch: Partial<T>): void => {
    storage.set(key, { ...get(storage), ...patch })
  }
  return { get, save }
}

const documentSettingsStore = createSettingsStore<DocumentSettingsState>(
  DOCUMENT_SETTINGS_KEY,
  DEFAULT_DOCUMENT_SETTINGS
)

export const getDocumentSettings = documentSettingsStore.get

export function getEffectiveDimensions(settings: DocumentSettingsState): {
  widthCm: number
  heightCm: number
} {
  if (settings.pageSize === "custom") {
    return {
      widthCm: settings.customWidthCm,
      heightCm: settings.customHeightCm,
    }
  }

  const size =
    PAGE_SIZES.find((s) => s.id === settings.pageSize) || PAGE_SIZES[0]
  const isLandscape = settings.orientation === "landscape"

  return {
    widthCm: isLandscape ? size.heightCm : size.widthCm,
    heightCm: isLandscape ? size.widthCm : size.heightCm,
  }
}

export const saveDocumentSettings = documentSettingsStore.save

function getFallbackPageFormat(
  settings: DocumentSettingsState
): ResolvedPageFormat {
  const { widthCm, heightCm } = getEffectiveDimensions(settings)

  return {
    id: `${settings.pageSize}-${settings.orientation}`,
    width: cmToPixels(widthCm, DPI),
    height: cmToPixels(heightCm, DPI),
    margins: {
      top: cmToPixels(settings.margins.top, DPI),
      right: cmToPixels(settings.margins.right, DPI),
      bottom: cmToPixels(settings.margins.bottom, DPI),
      left: cmToPixels(settings.margins.left, DPI),
    },
  }
}

export function resolvePageFormat(
  pageFormat: PageFormat | undefined,
  fallbackSettings: DocumentSettingsState
): ResolvedPageFormat {
  if (typeof pageFormat === "string") {
    const preset = PAGE_FORMATS[pageFormat]

    if (preset) {
      return {
        id: preset.id,
        width: preset.width,
        height: preset.height,
        margins: { ...preset.margins },
      }
    }
  }

  if (pageFormat && typeof pageFormat === "object") {
    return {
      id: pageFormat.id,
      width: pageFormat.width,
      height: pageFormat.height,
      margins: { ...pageFormat.margins },
    }
  }

  return getFallbackPageFormat(fallbackSettings)
}

function findMatchingPageSize(
  widthCm: number,
  heightCm: number
): {
  pageSize: string
  orientation: DocumentSettingsState["orientation"]
} | null {
  for (const size of PAGE_SIZES) {
    if (size.id === "custom") continue

    if (
      nearlyEqual(widthCm, size.widthCm) &&
      nearlyEqual(heightCm, size.heightCm)
    ) {
      return { pageSize: size.id, orientation: "portrait" }
    }

    if (
      nearlyEqual(widthCm, size.heightCm) &&
      nearlyEqual(heightCm, size.widthCm)
    ) {
      return { pageSize: size.id, orientation: "landscape" }
    }
  }

  return null
}

function marginsAreLinked(margins: DocumentSettingsState["margins"]): boolean {
  return (
    nearlyEqual(margins.top, margins.right) &&
    nearlyEqual(margins.top, margins.bottom) &&
    nearlyEqual(margins.top, margins.left)
  )
}

export function getDocumentSettingsFromPagesStorage(
  current: DocumentSettingsState,
  pages: PagesStorageForSettings | undefined
): DocumentSettingsState {
  if (!pages?.pageFormat) return current

  const format = resolvePageFormat(pages.pageFormat, current)
  const widthCm = pixelsToCm(format.width, DPI)
  const heightCm = pixelsToCm(format.height, DPI)
  const matchedSize = findMatchingPageSize(widthCm, heightCm)
  const margins = {
    top: pixelsToCm(format.margins.top, DPI),
    right: pixelsToCm(format.margins.right, DPI),
    bottom: pixelsToCm(format.margins.bottom, DPI),
    left: pixelsToCm(format.margins.left, DPI),
  }

  return {
    ...current,
    pageSize: matchedSize?.pageSize ?? "custom",
    orientation:
      matchedSize?.orientation ??
      (widthCm > heightCm ? "landscape" : "portrait"),
    margins,
    marginsLinked: marginsAreLinked(margins),
    customWidthCm: widthCm,
    customHeightCm: heightCm,
    pageGap:
      typeof pages.pageGap === "number" && pages.pageGap > 0
        ? pages.pageGap
        : current.pageGap,
    pageGapBackground:
      typeof pages.pageGapBackground === "string"
        ? pages.pageGapBackground
        : current.pageGapBackground,
  }
}

// ============================================================================
// PAGE SETTINGS (headers, footers, layout)
// ============================================================================

export const PAGE_SETTINGS_KEY = "page-docx-page-settings"

export interface PageSettings {
  differentFirstPage: boolean
  differentFirstPageFooter: boolean
  differentOddEven: boolean
  differentOddEvenFooter: boolean
  headerTopMargin: number | undefined
  footerBottomMargin: number | undefined
}

export const DEFAULT_PAGE_SETTINGS: PageSettings = {
  differentFirstPage: false,
  differentFirstPageFooter: false,
  differentOddEven: false,
  differentOddEvenFooter: false,
  headerTopMargin: DEFAULT_HEADER_FOOTER_MARGIN_PX,
  footerBottomMargin: DEFAULT_HEADER_FOOTER_MARGIN_PX,
}

const pageSettingsStore = createSettingsStore<PageSettings>(
  PAGE_SETTINGS_KEY,
  DEFAULT_PAGE_SETTINGS
)

export const getPageSettings = pageSettingsStore.get
export const savePageSettings = pageSettingsStore.save

const RESET_ON_SETTINGS_VERSION_CHANGE_KEYS = [
  DOCUMENT_SETTINGS_KEY,
  PAGE_SETTINGS_KEY,
  PDF_PREVIEW_VISIBILITY_KEY,
] as const

const LEGACY_PAGE_DOCX_STORAGE_KEYS = [
  ...RESET_ON_SETTINGS_VERSION_CHANGE_KEYS,
  PAGE_DOCX_SETTINGS_VERSION_KEY,
] as const

interface PageDocxLocalStorageLike {
  readonly length: number
  key(index: number): string | null
  removeItem(key: string): void
}

export function getPageDocxRoomStoragePrefix(room: string): string {
  return `${PAGE_DOCX_ROOM_STORAGE_PREFIX}${encodeURIComponent(room)}:`
}

export function getPageDocxRoomStorageKey(room: string, key: string): string {
  return `${getPageDocxRoomStoragePrefix(room)}${key}`
}

export function removeUnusedPageDocxRoomLocalStorageKeys(
  currentRoom: string,
  storage: PageDocxLocalStorageLike | undefined = typeof window === "undefined"
    ? undefined
    : window.localStorage
): void {
  if (!storage) return

  const currentPrefix = getPageDocxRoomStoragePrefix(currentRoom)

  try {
    for (let index = storage.length - 1; index >= 0; index -= 1) {
      const key = storage.key(index)

      if (
        key?.startsWith(PAGE_DOCX_ROOM_STORAGE_PREFIX) &&
        !key.startsWith(currentPrefix)
      ) {
        storage.removeItem(key)
      }
    }
  } catch {
    // Storage can be unavailable in private browsing or embedded previews.
  }
}

export function createPageDocxRoomSettingsStorage(
  storage: SettingsStorage,
  room: string,
  options: { cleanupLocalStorage?: boolean } = {}
): SettingsStorage {
  let hasMigrated = false
  const mapKey = (key: string) => getPageDocxRoomStorageKey(room, key)

  const migrate = () => {
    if (hasMigrated) return
    hasMigrated = true

    LEGACY_PAGE_DOCX_STORAGE_KEYS.forEach((key) => {
      storage.remove(key)
    })

    if (options.cleanupLocalStorage) {
      removeUnusedPageDocxRoomLocalStorageKeys(room)
    }

    const version = storage.get<number>(mapKey(PAGE_DOCX_SETTINGS_VERSION_KEY))
    if (version === PAGE_DOCX_SETTINGS_VERSION) return

    RESET_ON_SETTINGS_VERSION_CHANGE_KEYS.forEach((key) => {
      storage.remove(mapKey(key))
    })
    storage.set(mapKey(PDF_PREVIEW_VISIBILITY_KEY), false)
    storage.set(
      mapKey(PAGE_DOCX_SETTINGS_VERSION_KEY),
      PAGE_DOCX_SETTINGS_VERSION
    )
  }

  return {
    get<T = unknown>(key: string): T | null {
      migrate()
      return storage.get<T>(mapKey(key))
    },
    set<T = unknown>(key: string, value: T): void {
      migrate()
      storage.set(mapKey(key), value)
    },
    remove(key: string): void {
      migrate()
      storage.remove(mapKey(key))
    },
  }
}
