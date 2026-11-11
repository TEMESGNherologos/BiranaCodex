import { useEffect, useRef, useState } from "react"
import { FloatingPortal, offset, shift, useFloating } from "@floating-ui/react"

import { PencilIcon } from "@/components/tiptap-icons/pencil-icon"

import { Button } from "@/components/tiptap-ui-primitive/button"

import { useBoundingRect } from "@/hooks/use-bounding-rect"

import "./page-docx-header-footer-overlay.scss"

export type PageZone = "header" | "footer"

const ZONE_SELECTOR: Record<PageZone, string> = {
  header: ".tiptap-page-header",
  footer: ".tiptap-page-footer",
}

function getPageNumber(el: HTMLElement): number | null {
  const raw =
    el.dataset.pageNumber ??
    el.dataset.headerPageNumber ??
    el.dataset.footerPageNumber ??
    ""
  const n = parseInt(raw, 10)
  return isNaN(n) ? null : n
}

function isActivePage(el: HTMLElement, activePage: number | null): boolean {
  return activePage !== null && getPageNumber(el) === activePage
}

/**
 * Tracks which element matching `selector` inside `root` is hovered.
 * Applies `data-hovered` directly on the element for CSS targeting.
 * Active-page elements are excluded from hover tracking.
 */
export function useHoveredElement(
  root: HTMLElement | null,
  activePageNumber: number | null,
  selector: string
) {
  const [hovered, setHovered] = useState<HTMLElement | null>(null)
  const currentRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!root) return

    const set = (next: HTMLElement | null) => {
      if (next && isActivePage(next, activePageNumber)) next = null
      if (currentRef.current === next) return

      currentRef.current?.removeAttribute("data-hovered")
      currentRef.current = next
      currentRef.current?.setAttribute("data-hovered", "true")
      setHovered(next)
    }

    const onMouseOver = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        selector
      )
      if (el) set(el)
    }

    const onMouseOut = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        selector
      )
      if (!el) return

      const related = e.relatedTarget as HTMLElement | null
      if (related?.closest("[data-page-overlay]")) return
      if (related && el.contains(related)) return

      set(null)
    }

    root.addEventListener("mouseover", onMouseOver)
    root.addEventListener("mouseout", onMouseOut)

    // Pages re-renders header/footer decorations on overlay close, which can
    // detach the element the hover state currently points to. Without this,
    // floating UI stays pinned to a zombie ref and renders at 0,0.
    const mo = new MutationObserver(() => {
      if (currentRef.current && !currentRef.current.isConnected) {
        set(null)
      }
    })
    mo.observe(root, { childList: true, subtree: true })

    return () => {
      root.removeEventListener("mouseover", onMouseOver)
      root.removeEventListener("mouseout", onMouseOut)
      mo.disconnect()
      currentRef.current?.removeAttribute("data-hovered")
      currentRef.current = null
    }
  }, [root, activePageNumber, selector])

  useEffect(() => {
    if (!currentRef.current) return
    if (!isActivePage(currentRef.current, activePageNumber)) return

    currentRef.current.removeAttribute("data-hovered")
    currentRef.current = null
  }, [activePageNumber])

  return hovered &&
    currentRef.current === hovered &&
    !isActivePage(hovered, activePageNumber)
    ? hovered
    : null
}

/**
 * Floating "edit" button pinned to the top-right corner of a page header or footer.
 * The wrapper is non-interactive (`pointer-events: none`); only the button itself captures events.
 */
export function PageDocxHeaderFooterOverlay({
  zone,
  el,
  rect,
  onEdit,
  activePageNumber,
}: {
  zone: PageZone
  el: HTMLElement | null
  rect: DOMRect | null
  onEdit: (el: HTMLElement, zone: PageZone) => void
  activePageNumber: number | null
}) {
  const { refs, floatingStyles, update } = useFloating({
    placement: "top-end",
    middleware: [offset({ mainAxis: -36, crossAxis: -8 }), shift()],
  })

  useEffect(() => {
    if (!rect) return
    refs.setPositionReference({ getBoundingClientRect: () => rect })
    update()
  }, [rect, refs, update])

  if (!el || !rect || isActivePage(el, activePageNumber)) return null

  return (
    <FloatingPortal>
      <div
        ref={refs.setFloating}
        data-page-overlay={zone}
        style={{ ...floatingStyles, zIndex: 49, pointerEvents: "none" }}
        className="tiptap-page-zone-edit-overlay"
      >
        <Button
          variant="ghost"
          style={{ pointerEvents: "auto" }}
          size="small"
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.stopPropagation()
            onEdit(el, zone)
          }}
          tooltip={
            <div className="tiptap-page-zone-edit-tooltip">
              <span className="tiptap-page-zone-edit-tooltip-title">
                Edit {zone.charAt(0).toUpperCase() + zone.slice(1)}
              </span>
              <span className="tiptap-page-zone-edit-tooltip-shortcut">
                Or double-click in place
              </span>
            </div>
          }
        >
          <PencilIcon className="tiptap-button-icon" />
        </Button>
      </div>
    </FloatingPortal>
  )
}

/**
 * Drop-in component that renders edit overlays for both header and footer.
 * Just mount this once with your editor root element.
 */
export function PageDocxHeaderFooterOverlays({
  root,
  activePageNumber,
  onEdit,
}: {
  root: HTMLElement | null
  activePageNumber: number | null
  onEdit: (el: HTMLElement, zone: PageZone) => void
}) {
  const hoveredHeader = useHoveredElement(
    root,
    activePageNumber,
    ZONE_SELECTOR.header
  )
  const hoveredFooter = useHoveredElement(
    root,
    activePageNumber,
    ZONE_SELECTOR.footer
  )

  const headerRect = useBoundingRect(hoveredHeader)
  const footerRect = useBoundingRect(hoveredFooter)

  return (
    <>
      <PageDocxHeaderFooterOverlay
        zone="header"
        el={hoveredHeader}
        rect={headerRect}
        onEdit={onEdit}
        activePageNumber={activePageNumber}
      />
      <PageDocxHeaderFooterOverlay
        zone="footer"
        el={hoveredFooter}
        rect={footerRect}
        onEdit={onEdit}
        activePageNumber={activePageNumber}
      />
    </>
  )
}
