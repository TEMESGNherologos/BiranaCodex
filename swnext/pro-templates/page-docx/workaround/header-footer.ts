import { useEffect, useRef } from "react"
import type { Editor } from "@tiptap/react"

import type { PageEditorState } from "@/components/tiptap-templates/page-docx/hooks/use-page-editor-state"

const ACTIVE_HEADER_FOOTER_DECORATION_ATTR =
  "data-page-docx-active-zone-decoration"
const HEADER_FOOTER_SCROLL_PADDING = 72
const PROGRAMMATIC_SCROLL_SUPPRESS_MS = 300

let originalScrollBy: typeof window.scrollBy | null = null
let originalScrollTo: typeof window.scrollTo | null = null
let originalScrollIntoView: typeof Element.prototype.scrollIntoView | null =
  null
let restoreProgrammaticScrollTimer: number | null = null

type SidebarInputFocusSnapshot = {
  id: string
  value: string
  selectionStart: number | null
  selectionEnd: number | null
}

function getScrollTargetForZone(
  editor: Editor,
  zone: "header" | "footer",
  pageNumber: number
): number | null {
  if (typeof window === "undefined") return null

  const selector =
    zone === "header"
      ? `.tiptap-page-header[data-header-page-number="${pageNumber}"]`
      : `.tiptap-page-footer[data-footer-page-number="${pageNumber}"]`
  const el = editor.view.dom.querySelector<HTMLElement>(selector)

  if (!el) return null

  const rect = el.getBoundingClientRect()
  const viewportHeight = window.innerHeight

  if (
    rect.top >= HEADER_FOOTER_SCROLL_PADDING &&
    rect.bottom <= viewportHeight - HEADER_FOOTER_SCROLL_PADDING
  ) {
    return null
  }

  if (zone === "header") {
    return Math.max(0, rect.top + window.scrollY - HEADER_FOOTER_SCROLL_PADDING)
  }

  return Math.max(
    0,
    rect.bottom + window.scrollY - viewportHeight + HEADER_FOOTER_SCROLL_PADDING
  )
}

function restoreProgrammaticScroll() {
  if (originalScrollBy !== null) {
    window.scrollBy = originalScrollBy
    originalScrollBy = null
  }
  if (originalScrollTo !== null) {
    window.scrollTo = originalScrollTo
    originalScrollTo = null
  }
  if (originalScrollIntoView !== null) {
    Element.prototype.scrollIntoView = originalScrollIntoView
    originalScrollIntoView = null
  }
  restoreProgrammaticScrollTimer = null
}

export function suppressProgrammaticScroll(
  duration = PROGRAMMATIC_SCROLL_SUPPRESS_MS
) {
  if (typeof window === "undefined") return

  if (originalScrollBy === null) {
    originalScrollBy = window.scrollBy.bind(window)
    window.scrollBy = (() => {}) as typeof window.scrollBy
  }
  if (originalScrollTo === null) {
    originalScrollTo = window.scrollTo.bind(window)
    window.scrollTo = (() => {}) as typeof window.scrollTo
  }
  if (originalScrollIntoView === null) {
    originalScrollIntoView = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = () => {}
  }

  if (restoreProgrammaticScrollTimer !== null) {
    window.clearTimeout(restoreProgrammaticScrollTimer)
  }

  restoreProgrammaticScrollTimer = window.setTimeout(
    restoreProgrammaticScroll,
    duration
  )
}

export function forceWindowScrollTo(left: number, top: number) {
  const scrollTo = originalScrollTo ?? window.scrollTo.bind(window)
  scrollTo(left, top)
}

function restoreCapturedWindowScroll(left: number, top: number) {
  if (window.scrollX === left && window.scrollY === top) return
  forceWindowScrollTo(left, top)
}

export function preserveWindowScroll(callback: () => void): void {
  if (typeof window === "undefined") {
    callback()
    return
  }

  const left = window.scrollX
  const top = window.scrollY
  suppressProgrammaticScroll(600)

  callback()

  restoreCapturedWindowScroll(left, top)

  let frameCount = 0
  const restoreOnFrame = () => {
    restoreCapturedWindowScroll(left, top)
    frameCount += 1
    if (frameCount < 4) window.requestAnimationFrame(restoreOnFrame)
  }
  window.requestAnimationFrame(restoreOnFrame)

  for (const delay of [0, 50, 150, 300]) {
    window.setTimeout(() => restoreCapturedWindowScroll(left, top), delay)
  }
}

/**
 * Opens both inner editors at `pageNumber`, opening `focusZone` last so Pages
 * leaves focus there. Page DOCX uses this to keep header/footer switching live.
 *
 * When requested, scrolls before opening so Pages captures overlay geometry
 * after the header/footer zone is fully visible.
 */
export function openHeaderAndFooterEditors(
  editor: Editor,
  focusZone: "header" | "footer",
  pageNumber: number,
  options: { focus?: boolean; scrollIntoView?: boolean } = {}
): void {
  const target =
    options.scrollIntoView === false
      ? null
      : getScrollTargetForZone(editor, focusZone, pageNumber)

  if (options.scrollIntoView !== false) {
    if (target !== null) {
      forceWindowScrollTo(window.scrollX, target)
    }
    suppressProgrammaticScroll()
  }

  editor.commands.closeFootnoteEditor()

  const chain = options.focus ? editor.chain().focus() : editor.chain()

  if (focusZone === "header") {
    chain.openFooterEditor({ pageNumber }).openHeaderEditor({ pageNumber })
  } else {
    chain.openHeaderEditor({ pageNumber }).openFooterEditor({ pageNumber })
  }

  chain.run()
}

function getActiveDistanceInputSnapshot(): SidebarInputFocusSnapshot | null {
  const activeElement = document.activeElement

  if (
    !(activeElement instanceof HTMLInputElement) ||
    (activeElement.id !== "header-distance-input" &&
      activeElement.id !== "footer-distance-input")
  ) {
    return null
  }

  let selectionStart: number | null = null
  let selectionEnd: number | null = null

  try {
    selectionStart = activeElement.selectionStart
    selectionEnd = activeElement.selectionEnd
  } catch {
    // Number inputs do not expose text selection in every browser.
  }

  return {
    id: activeElement.id,
    value: activeElement.value,
    selectionStart,
    selectionEnd,
  }
}

function restoreDistanceInputFocus(
  snapshot: SidebarInputFocusSnapshot | null
): void {
  if (!snapshot) return

  const input = document.getElementById(snapshot.id)
  if (!(input instanceof HTMLInputElement)) return

  input.focus({ preventScroll: true })

  const selectionStart =
    input.value === snapshot.value && snapshot.selectionStart !== null
      ? snapshot.selectionStart
      : input.value.length
  const selectionEnd =
    input.value === snapshot.value && snapshot.selectionEnd !== null
      ? snapshot.selectionEnd
      : input.value.length

  try {
    input.setSelectionRange(
      Math.min(selectionStart, input.value.length),
      Math.min(selectionEnd, input.value.length)
    )
  } catch {
    // Some input types do not expose text selection consistently.
  }
}

/**
 * Run a margin command while keeping the caret in the focused sidebar
 * distance input.
 *
 * Since Pages 0.26.1 the margin commands close and reopen any visible
 * header/footer overlay themselves (refreshing the overlay height context),
 * and every reopen focuses the inner editor from a 0ms timeout. Restores are
 * scheduled after the command so they always land after that focus steal; the
 * second delay also covers the sidebar's frame-delayed re-run of the same
 * command.
 */
export function preserveDistanceInputFocus(callback: () => void): void {
  const snapshot = getActiveDistanceInputSnapshot()

  callback()

  if (!snapshot) return

  for (const delay of [0, 50]) {
    window.setTimeout(() => restoreDistanceInputFocus(snapshot), delay)
  }
}

/**
 * Template-side compatibility layer for the current Pages package:
 *
 * - active header/footer decorations are hidden the moment an overlay opens.
 *   Pages (0.26.1) only marks decorations rebuilt *while* an overlay is open
 *   (`data-editing`), so the open moment itself still needs covering here.
 * - margin changes that arrive without a local command — a collaborator moved
 *   the distance through the shared config map — reopen the active overlays
 *   so the stale height context is recomputed. Local margin commands do this
 *   themselves since Pages 0.26.1.
 */
export function usePageDocxHeaderFooterWorkarounds(
  editor: Editor | null,
  pageState: PageEditorState
) {
  const { activeEditorType, activePageNumber } = pageState
  const previousMarginsRef = useRef({
    headerTopMargin: pageState.headerTopMargin,
    footerBottomMargin: pageState.footerBottomMargin,
  })

  useEffect(() => {
    const previous = previousMarginsRef.current
    const next = {
      headerTopMargin: pageState.headerTopMargin,
      footerBottomMargin: pageState.footerBottomMargin,
    }
    previousMarginsRef.current = next

    // Footnotes also report through `activeEditorType`; this margin workaround is
    // header/footer-only, so reopening overlays for it while the footnotes
    // overlay is open would wrongly tear the footnotes editor down.
    if (
      !editor ||
      (activeEditorType !== "header" && activeEditorType !== "footer") ||
      activePageNumber == null
    )
      return

    const marginChanged =
      previous.headerTopMargin !== next.headerTopMargin ||
      previous.footerBottomMargin !== next.footerBottomMargin

    if (!marginChanged) return

    // A focused distance input means the change came from a local margin
    // command: Pages (0.26.1) already reopened the overlays inside the
    // command, and the sidebar wrapped it with `preserveDistanceInputFocus`.
    // Reopening again here would only add churn.
    if (getActiveDistanceInputSnapshot()) return

    let firstFrame: number | null = null
    let secondFrame: number | null = null
    let thirdFrame: number | null = null
    let cancelled = false

    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        thirdFrame = window.requestAnimationFrame(() => {
          if (cancelled || editor.isDestroyed) return

          const {
            activeEditorType: currentEditorType,
            activePageNumber: currentPageNumber,
          } = editor.storage.pages ?? {}

          if (
            (currentEditorType !== "header" &&
              currentEditorType !== "footer") ||
            currentPageNumber == null
          )
            return

          openHeaderAndFooterEditors(
            editor,
            currentEditorType === "header" ? "header" : "footer",
            currentPageNumber
          )
        })
      })
    })

    return () => {
      cancelled = true
      for (const frame of [firstFrame, secondFrame, thirdFrame]) {
        if (frame !== null) window.cancelAnimationFrame(frame)
      }
    }
  }, [
    activeEditorType,
    activePageNumber,
    editor,
    pageState.footerBottomMargin,
    pageState.headerTopMargin,
  ])

  useEffect(() => {
    const root = editor?.view.dom

    // Header/footer-only: marking the active zone hides its static preview under
    // the overlay. The footnotes overlay must not hide a page's header/footer.
    if (
      !root ||
      (activeEditorType !== "header" && activeEditorType !== "footer") ||
      activePageNumber == null
    )
      return

    const clearActiveDecorations = () => {
      root
        .querySelectorAll<HTMLElement>(
          `[${ACTIVE_HEADER_FOOTER_DECORATION_ATTR}]`
        )
        .forEach((el) =>
          el.removeAttribute(ACTIVE_HEADER_FOOTER_DECORATION_ATTR)
        )
    }

    // Mark the active zone the moment the overlay opens. Decorations rebuilt
    // while the overlay stays open are marked by Pages itself (`data-editing`,
    // 0.26.1), so no MutationObserver is needed for rebuilds anymore.
    clearActiveDecorations()

    root
      .querySelectorAll<HTMLElement>(
        `.tiptap-page-header[data-header-page-number="${activePageNumber}"]`
      )
      .forEach((el) =>
        el.setAttribute(ACTIVE_HEADER_FOOTER_DECORATION_ATTR, "true")
      )

    root
      .querySelectorAll<HTMLElement>(
        `.tiptap-page-footer[data-footer-page-number="${activePageNumber}"]`
      )
      .forEach((el) =>
        el.setAttribute(ACTIVE_HEADER_FOOTER_DECORATION_ATTR, "true")
      )

    return () => {
      clearActiveDecorations()
    }
  }, [activeEditorType, activePageNumber, editor])
}
