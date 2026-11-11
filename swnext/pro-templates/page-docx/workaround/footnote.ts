import { useEffect } from "react"
import type { Editor } from "@tiptap/react"

import type { PageEditorState } from "@/components/tiptap-templates/page-docx/hooks/use-page-editor-state"
import {
  forceWindowScrollTo,
  preserveWindowScroll,
  suppressProgrammaticScroll,
} from "@/components/tiptap-templates/page-docx/workaround/header-footer"

const FOOTNOTE_SCROLL_PADDING = 72
const FOOTNOTE_SCROLL_RETRY_FRAMES = 6
const FOOTNOTE_TOOLTIP_MAX_LENGTH = 160
const FOOTNOTE_TOOLTIP_ATTR = "data-page-docx-footnote-preview"

type FootnoteUpdateListener = () => void

interface PageDocxFootnoteStorage {
  footnotesHTML?: Record<string, string>
  footnoteNumbers?: Record<string, number>
  footnotesEditorOn?:
    ((event: "update", listener: FootnoteUpdateListener) => void) | null
  footnotesEditorOff?:
    ((event: "update", listener: FootnoteUpdateListener) => void) | null
}

function getFootnoteAreaElement(
  editor: Editor,
  pageNumber: number
): HTMLElement | null {
  const root = editor.view.dom

  return (
    root.querySelector<HTMLElement>(
      `.tiptap-page-footnotes[data-footnotes-page-number="${pageNumber}"]`
    ) ??
    root.querySelector<HTMLElement>(
      `.tiptap-page-footer[data-footer-page-number="${pageNumber}"]`
    )
  )
}

function getScrollTargetForFootnotes(
  editor: Editor,
  pageNumber: number
): { found: boolean; top: number | null } {
  if (typeof window === "undefined") return { found: false, top: null }

  const el = getFootnoteAreaElement(editor, pageNumber)
  if (!el) return { found: false, top: null }

  const rect = el.getBoundingClientRect()
  const viewportHeight = window.innerHeight

  if (
    rect.top >= FOOTNOTE_SCROLL_PADDING &&
    rect.bottom <= viewportHeight - FOOTNOTE_SCROLL_PADDING
  ) {
    return { found: true, top: null }
  }

  return {
    found: true,
    top: Math.max(
      0,
      rect.bottom + window.scrollY - viewportHeight + FOOTNOTE_SCROLL_PADDING
    ),
  }
}

function getPageNumberForPosition(editor: Editor, pos: number): number {
  const pages = editor.storage.pages ?? {}
  const pageNumber =
    pages.getPageForPosition?.(pos) ??
    pages.getCurrentPage?.() ??
    pages.activePageNumber

  return typeof pageNumber === "number" && Number.isFinite(pageNumber)
    ? pageNumber
    : 1
}

function getFootnoteStorage(editor: Editor): PageDocxFootnoteStorage {
  return (editor.storage.pages ?? {}) as PageDocxFootnoteStorage
}

function getFootnotePreviewText(html: string | undefined): string {
  if (!html || typeof document === "undefined") return ""

  const container = document.createElement("div")
  container.innerHTML = html

  const text = (container.textContent ?? "").replace(/\s+/g, " ").trim()
  if (text.length <= FOOTNOTE_TOOLTIP_MAX_LENGTH) return text

  return `${text.slice(0, FOOTNOTE_TOOLTIP_MAX_LENGTH).trimEnd()}...`
}

function annotateFootnoteReferences(editor: Editor): void {
  if (typeof document === "undefined") return

  const footnotes = getFootnoteStorage(editor)
  const references = editor.view.dom.querySelectorAll<HTMLElement>(
    ".tiptap-footnote-ref[data-note-id]"
  )

  references.forEach((reference) => {
    const noteId = reference.dataset.noteId
    const preview = noteId
      ? getFootnotePreviewText(footnotes.footnotesHTML?.[noteId])
      : ""

    if (!noteId || !preview) {
      reference.removeAttribute(FOOTNOTE_TOOLTIP_ATTR)
      reference.removeAttribute("aria-label")
      reference.removeAttribute("tabindex")
      return
    }

    const number = footnotes.footnoteNumbers?.[noteId]
    reference.setAttribute(FOOTNOTE_TOOLTIP_ATTR, preview)
    reference.setAttribute(
      "aria-label",
      number ? `Footnote ${number}: ${preview}` : `Footnote: ${preview}`
    )
    reference.setAttribute("tabindex", "0")
  })
}

function scrollFootnotesIntoView(editor: Editor, pageNumber: number): boolean {
  const target = getScrollTargetForFootnotes(editor, pageNumber)

  if (!target.found) return false

  if (target.top !== null) {
    forceWindowScrollTo(window.scrollX, target.top)
  }

  suppressProgrammaticScroll()
  return true
}

function scheduleFootnoteScroll(editor: Editor, pageNumber: number): void {
  if (typeof window === "undefined") return

  let frame = 0

  const tryScroll = () => {
    if (editor.isDestroyed) return

    const didFindArea = scrollFootnotesIntoView(editor, pageNumber)

    frame += 1
    if (!didFindArea && frame < FOOTNOTE_SCROLL_RETRY_FRAMES) {
      window.requestAnimationFrame(tryScroll)
    }
  }

  window.requestAnimationFrame(tryScroll)
}

export function insertFootnoteAndOpenEditor(editor: Editor): boolean {
  const pageNumber = getPageNumberForPosition(editor, editor.state.selection.to)
  const inserted = editor.chain().focus().insertFootnote().run()

  if (inserted) {
    scheduleFootnoteScroll(editor, pageNumber)
  }

  return inserted
}

function isVisibleFootnotesOverlay(el: Element | null): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false
  return window.getComputedStyle(el).display !== "none"
}

function isInsideVisibleFootnotesOverlay(target: EventTarget | null): boolean {
  if (!(target instanceof Node)) return false

  const overlay = document.querySelector(".tiptap-footnotes-editor-overlay")
  return isVisibleFootnotesOverlay(overlay) && overlay.contains(target)
}

export function usePageDocxFootnoteWorkarounds(
  editor: Editor | null,
  pageState: PageEditorState
) {
  const { activeEditorType, activePageNumber } = pageState

  useEffect(() => {
    if (!editor || activeEditorType !== "footnotes" || activePageNumber == null)
      return

    scheduleFootnoteScroll(editor, activePageNumber)
  }, [activeEditorType, activePageNumber, editor])

  useEffect(() => {
    if (!editor) return

    const preserveFootnoteScrollOnEnter = (event: KeyboardEvent) => {
      if (event.key !== "Enter") return
      if (!isInsideVisibleFootnotesOverlay(event.target)) return

      preserveWindowScroll(() => {})
    }

    document.addEventListener("keydown", preserveFootnoteScrollOnEnter, true)

    return () => {
      document.removeEventListener(
        "keydown",
        preserveFootnoteScrollOnEnter,
        true
      )
    }
  }, [editor])

  useEffect(() => {
    if (!editor || typeof window === "undefined") return

    let frame: number | null = null

    const scheduleAnnotation = () => {
      if (frame !== null) {
        window.cancelAnimationFrame(frame)
      }

      frame = window.requestAnimationFrame(() => {
        frame = null
        if (!editor.isDestroyed) {
          annotateFootnoteReferences(editor)
        }
      })
    }

    const footnoteStorage = getFootnoteStorage(editor)

    scheduleAnnotation()
    editor.on("transaction", scheduleAnnotation)
    footnoteStorage.footnotesEditorOn?.("update", scheduleAnnotation)

    return () => {
      if (frame !== null) {
        window.cancelAnimationFrame(frame)
      }
      editor.off("transaction", scheduleAnnotation)
      footnoteStorage.footnotesEditorOff?.("update", scheduleAnnotation)
    }
  }, [editor])
}
