import { useEffect } from "react"
import type { Editor } from "@tiptap/react"
import type { PagesStorage } from "@tiptap-pro/extension-pages"

// CSS selectors to find the header/footer overlay boxes in the page.
const HEADER_OVERLAY_SELECTOR = ".tiptap-header-editor-overlay"
const FOOTER_OVERLAY_SELECTOR = ".tiptap-footer-editor-overlay"

// This attribute is added to an overlay so the SCSS knows whether to show it
// as the focused zone or to dim it as the unfocused zone.
const ZONE_STATE_ATTRIBUTE = "data-zone-state"

type FocusedZone = "header" | "footer" | null

/** Returns true only when the element exists and is actually shown on screen. */
function isElementVisible(element: HTMLElement | null): boolean {
  if (!element) return false
  const style = window.getComputedStyle(element)
  return style.display !== "none" && style.visibility !== "hidden"
}

/** Reads the `editor.storage.pages` object in a type-safe way (it may not exist yet). */
function getPagesStorage(editor: Editor): Partial<PagesStorage> | undefined {
  return editor.storage.pages as Partial<PagesStorage> | undefined
}

/**
 * When both the header and footer overlays are open at the same time, marks
 * each overlay's root element with `data-zone-state="focused" | "unfocused"`.
 * The template's SCSS uses those attributes to dim the inactive zone so users
 * can tell at a glance which one their cursor is in.
 *
 * The attribute is cleared when only one, or neither, overlay is visible:
 * solo zones never look dimmed.
 *
 * How it works: we listen to `focusin` / `focusout` on the whole document and
 * check which overlay currently contains the focused element. We do NOT
 * subscribe to the inner header/footer editors directly, because the Pages
 * extension keeps a SEPARATE editor instance for each variant (default page,
 * different first page, different odd/even page). Subscribing to one variant
 * would silently stop working as soon as the user switched to another variant,
 * so reading focus from the DOM is the reliable approach.
 *
 * If focus is currently outside both overlays (for example, the user clicked a
 * toolbar button), we fall back to `editor.storage.pages.activeEditorType` so
 * the focused zone stays "sticky" instead of flickering off.
 */
export function usePageDocxOverlayFocus(editor: Editor | null) {
  useEffect(() => {
    if (!editor) return

    // Work out which zone is focused right now: "header", "footer", or null.
    const getFocusedZone = (
      headerEl: HTMLElement | null,
      footerEl: HTMLElement | null
    ): FocusedZone => {
      // The element the user is currently typing in / interacting with.
      const focusedEl = document.activeElement

      // Most reliable signal: which overlay physically contains that element.
      if (headerEl && focusedEl && headerEl.contains(focusedEl)) return "header"
      if (footerEl && focusedEl && footerEl.contains(focusedEl)) return "footer"

      // Focus is outside both overlays (e.g. on a toolbar button). Keep the
      // last known zone from the Pages extension so the dimming stays steady.
      const activeZone = getPagesStorage(editor)?.activeEditorType ?? null
      if (activeZone === "header" || activeZone === "footer") return activeZone

      return null
    }

    // Look at the current state and set/clear `data-zone-state` on each overlay.
    const updateZoneStates = () => {
      const headerEl = document.querySelector<HTMLElement>(
        HEADER_OVERLAY_SELECTOR
      )
      const footerEl = document.querySelector<HTMLElement>(
        FOOTER_OVERLAY_SELECTOR
      )

      const bothOverlaysVisible =
        isElementVisible(headerEl) && isElementVisible(footerEl)

      const focusedZone = bothOverlaysVisible
        ? getFocusedZone(headerEl, footerEl)
        : null

      // Only one overlay (or none) is open, or neither is focused → no zone
      // should look dimmed, so clear the attribute everywhere.
      if (!focusedZone) {
        headerEl?.removeAttribute(ZONE_STATE_ATTRIBUTE)
        footerEl?.removeAttribute(ZONE_STATE_ATTRIBUTE)
        return
      }

      // Both open and one is focused → mark the focused one and dim the other.
      headerEl?.setAttribute(
        ZONE_STATE_ATTRIBUTE,
        focusedZone === "header" ? "focused" : "unfocused"
      )
      footerEl?.setAttribute(
        ZONE_STATE_ATTRIBUTE,
        focusedZone === "footer" ? "focused" : "unfocused"
      )
    }

    // When focus moves from one element to another, the browser fires
    // `focusout` on the old element BEFORE `document.activeElement` points at
    // the new one. So instead of reading focus immediately, we wait one tick
    // (setTimeout 0) and let it settle, then update once. The `pending` flag
    // makes sure several focus events in the same tick run the update only once.
    let pending = false
    const scheduleUpdate = () => {
      if (pending) return
      pending = true
      window.setTimeout(() => {
        pending = false
        updateZoneStates()
      }, 0)
    }

    // `focusin` / `focusout` bubble up to the document, so a single pair of
    // listeners here catches focus changes inside ANY header/footer variant.
    document.addEventListener("focusin", scheduleUpdate, true)
    document.addEventListener("focusout", scheduleUpdate, true)

    // Run once immediately to set the correct initial state.
    updateZoneStates()

    // Cleanup: stop listening and remove any attributes we added.
    return () => {
      document.removeEventListener("focusin", scheduleUpdate, true)
      document.removeEventListener("focusout", scheduleUpdate, true)
      document
        .querySelector(HEADER_OVERLAY_SELECTOR)
        ?.removeAttribute(ZONE_STATE_ATTRIBUTE)
      document
        .querySelector(FOOTER_OVERLAY_SELECTOR)
        ?.removeAttribute(ZONE_STATE_ATTRIBUTE)
    }
  }, [editor])
}
