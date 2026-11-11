import type { Editor } from "@tiptap/react"

import {
  getDocumentSettings,
  getDocumentSettingsFromPagesStorage,
  getPageSettings,
  resolvePageFormat,
  saveDocumentSettings,
  savePageSettings,
  type PagesStorageForSettings,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-utils"
import type { SettingsStorage } from "@/components/tiptap-templates/page-docx/lib/settings-storage"

export type PagesStorageForExportLayout = PagesStorageForSettings & {
  headerContentHeight?: number
  headerFirstPageContentHeight?: number
  headerOddContentHeight?: number
  headerEvenContentHeight?: number
  footerContentHeight?: number
  footerFirstPageContentHeight?: number
  footerOddContentHeight?: number
  footerEvenContentHeight?: number
}

export const PAGES_DOCUMENT_SETTING_METAS = [
  "page-format-change",
  "page-gap-change",
  "page-gap-background-change",
  "config-sync",
] as const

export const PAGES_PAGE_SETTING_METAS = [
  "header-change",
  "footer-change",
  "header-top-margin-change",
  "footer-bottom-margin-change",
  "config-sync",
] as const

export const IMMEDIATE_PREVIEW_EXPORT_METAS = [
  "page-format-change",
  "config-sync",
  "page-color-change",
] as const

export function hasTransactionMeta(
  transaction: { getMeta: (key: string) => unknown },
  keys: readonly string[]
): boolean {
  return keys.some((key) => transaction.getMeta(key))
}

export function getPagesStorageForLayout(
  editor: Editor | null
): PagesStorageForExportLayout | undefined {
  return editor?.storage.pages as PagesStorageForExportLayout | undefined
}

export function getActiveHeaderExpansionPx(
  pages: PagesStorageForExportLayout | undefined
): number {
  if (!pages) return 0

  const keys: Array<keyof PagesStorageForExportLayout> = pages.differentOddEven
    ? ["headerOddContentHeight", "headerEvenContentHeight"]
    : ["headerContentHeight"]

  if (pages.differentFirstPage) {
    keys.push("headerFirstPageContentHeight")
  }

  return Math.max(0, ...keys.map((key) => Number(pages[key]) || 0))
}

export function getActiveFooterExpansionPx(
  pages: PagesStorageForExportLayout | undefined
): number {
  if (!pages) return 0

  const keys: Array<keyof PagesStorageForExportLayout> =
    pages.differentOddEvenFooter
      ? ["footerOddContentHeight", "footerEvenContentHeight"]
      : ["footerContentHeight"]

  if (pages.differentFirstPageFooter) {
    keys.push("footerFirstPageContentHeight")
  }

  return Math.max(0, ...keys.map((key) => Number(pages[key]) || 0))
}

export function getPreviewDimensions(
  editor: Editor | null,
  storage: SettingsStorage
): { width: number; height: number } {
  const settings = getDocumentSettings(storage)
  const pages = getPagesStorageForLayout(editor)
  const format = resolvePageFormat(pages?.pageFormat, settings)

  return { width: format.width, height: format.height }
}

export function syncStoredSettingsFromPages(
  editor: Editor,
  storage: SettingsStorage
): void {
  const pages = getPagesStorageForLayout(editor)
  if (!pages) return

  const currentDocumentSettings = getDocumentSettings(storage)
  const nextDocumentSettings = getDocumentSettingsFromPagesStorage(
    currentDocumentSettings,
    pages
  )

  if (
    JSON.stringify(nextDocumentSettings) !==
    JSON.stringify(currentDocumentSettings)
  ) {
    saveDocumentSettings(storage, nextDocumentSettings)
  }

  const currentPageSettings = getPageSettings(storage)
  const differentFirstPage = pages.differentFirstPage ?? false
  const differentOddEven = pages.differentOddEven ?? false
  const nextPageSettings = {
    ...currentPageSettings,
    differentFirstPage,
    differentFirstPageFooter: differentFirstPage,
    differentOddEven,
    differentOddEvenFooter: differentOddEven,
    headerTopMargin: pages.headerTopMargin,
    footerBottomMargin: pages.footerBottomMargin,
  }

  if (
    JSON.stringify(nextPageSettings) !== JSON.stringify(currentPageSettings)
  ) {
    savePageSettings(storage, nextPageSettings)
  }
}
