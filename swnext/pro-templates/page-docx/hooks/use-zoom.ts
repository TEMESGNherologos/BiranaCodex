import { useCallback, useEffect, useMemo, useState } from "react"
import { useIsBreakpoint } from "@/hooks/use-is-breakpoint"
import {
  type ZoomLevel,
  ZOOM_DEFAULT,
  clampZoom,
} from "@/components/tiptap-ui/zoom-dropdown-menu"

const MOBILE_FIT_SAFETY_PX = 4

function fitToWholePercent(value: number): number {
  const capped = Math.min(value, ZOOM_DEFAULT)
  return capped >= ZOOM_DEFAULT ? ZOOM_DEFAULT : Math.floor(capped)
}

/**
 * Computes the expected column width from a stable parent (wrapper),
 * independent of the `data-zoomed` layout that toggles `width: max-content`
 * on the grid container — avoiding a ResizeObserver ↔ layout feedback loop.
 */
function computeStableColumnWidth(sidebar: HTMLElement): number | null {
  const gridContainer = sidebar.parentElement
  if (!gridContainer) return null
  const wrapper = gridContainer.parentElement
  if (!wrapper) return null

  const wrapperWidth = wrapper.clientWidth

  const gridStyle = getComputedStyle(gridContainer)
  const pl = parseFloat(gridStyle.paddingLeft) || 0
  const pr = parseFloat(gridStyle.paddingRight) || 0
  const cGap = parseFloat(gridStyle.columnGap) || 0

  const isPdfVisible = gridContainer.getAttribute("data-pdf-visible") === "true"

  let width: number
  const available = wrapperWidth - pl - pr

  if (isPdfVisible && wrapperWidth >= 768) {
    // 2-column grid layout
    width = (available - cGap) / 2
  } else {
    // Single-column layout
    width = available
    // Respect max-width when PDF preview is hidden (870px in CSS)
    const mw = parseFloat(gridStyle.maxWidth)
    if (!isNaN(mw) && mw > 0) {
      width = Math.min(width, mw - pl - pr)
    }
  }

  if (width >= 1500) width = 1000
  return width
}

/**
 * Hook that manages zoom with responsive auto-scaling.
 *
 * - Tracks the container width via the stable wrapper element and computes
 *   a `fitZoom` (the zoom at which the page's natural width fills the column).
 * - By default (auto mode), the displayed zoom = min(fitZoom, 100%).
 *   When the viewport grows, the zoom scales back up to 100% automatically.
 * - When the user manually sets a zoom, that exact value is used.
 *   `isOverflowing` indicates whether horizontal scrolling is needed.
 * - "Fit to page" resets to auto mode.
 */
export function useZoom(
  editorContainerRef: React.RefObject<HTMLDivElement | null>,
  pageWidth?: number
) {
  const [userZoom, setUserZoom] = useState<ZoomLevel>(ZOOM_DEFAULT)
  const [isManualZoom, setIsManualZoom] = useState(false)
  const [containerWidth, setContainerWidth] = useState<number | null>(null)
  const isMobile = useIsBreakpoint()

  // Track container width via the stable wrapper element
  useEffect(() => {
    const sidebar = editorContainerRef.current
    if (!sidebar) return
    const gridContainer = sidebar.parentElement
    if (!gridContainer) return
    const wrapper = gridContainer.parentElement
    if (!wrapper) return

    const update = () => {
      const sidebar = editorContainerRef.current
      if (!sidebar) return
      const width = computeStableColumnWidth(sidebar)
      if (width != null) setContainerWidth(width)
    }

    update()

    // Observe the wrapper (stable, not affected by data-zoomed)
    const ro = new ResizeObserver(update)
    ro.observe(wrapper)

    // Re-compute when PDF visibility toggles (changes column count)
    const mo = new MutationObserver(update)
    mo.observe(gridContainer, {
      attributes: true,
      attributeFilter: ["data-pdf-visible"],
    })

    window.addEventListener("resize", update)

    return () => {
      ro.disconnect()
      mo.disconnect()
      window.removeEventListener("resize", update)
    }
  }, [editorContainerRef])

  // fitZoom: the zoom percentage at which the page exactly fills the column
  const fitZoom = useMemo(() => {
    if (!containerWidth || !pageWidth) return ZOOM_DEFAULT
    return (containerWidth / pageWidth) * 100
  }, [containerWidth, pageWidth])

  // Effective zoom: what the toolbar displays and what's applied visually
  const effectiveZoom = useMemo(() => {
    if (isMobile) return userZoom

    if (!isManualZoom) {
      // Auto mode: scale to fit, capped at 100%
      return fitToWholePercent(fitZoom)
    }

    // Manual mode: use the user's exact value
    return userZoom
  }, [userZoom, fitZoom, isMobile, isManualZoom])

  const zoom = clampZoom(effectiveZoom)

  // Whether the content overflows the container (needs horizontal scrolling)
  const isOverflowing = zoom > fitZoom

  // User-facing zoom setter (marks as manual)
  const setZoom = useCallback((z: ZoomLevel) => {
    setUserZoom(z)
    setIsManualZoom(true)
  }, [])

  // Fit-to-page resets to auto mode
  const handleFitToPage = useCallback(() => {
    if (!editorContainerRef.current) return

    if (isMobile) {
      const gridContainer = editorContainerRef.current.parentElement
      const gridStyle = gridContainer ? getComputedStyle(gridContainer) : null
      const horizontalPadding =
        (parseFloat(gridStyle?.paddingLeft ?? "0") || 0) +
        (parseFloat(gridStyle?.paddingRight ?? "0") || 0)

      const editorElement = editorContainerRef.current.querySelector(
        ".page-docx__editor > .tiptap.ProseMirror"
      ) as HTMLElement | null
      const fixedWidth =
        pageWidth ??
        (editorElement
          ? parseFloat(window.getComputedStyle(editorElement).width)
          : 0)

      if (!fixedWidth) return

      const viewportWidth =
        document.documentElement.clientWidth ??
        window.visualViewport?.width ??
        window.innerWidth
      const availableWidth = Math.max(
        1,
        viewportWidth - horizontalPadding - MOBILE_FIT_SAFETY_PX
      )
      const calculatedZoom = (availableWidth / fixedWidth) * 100
      setUserZoom(clampZoom(calculatedZoom))
      setIsManualZoom(true)
    } else {
      // Reset to auto mode — zoom will auto-scale to min(fitZoom, 100)
      setUserZoom(ZOOM_DEFAULT)
      setIsManualZoom(false)
    }
  }, [editorContainerRef, isMobile, pageWidth])

  // On mobile/desktop switch, reset appropriately
  useEffect(() => {
    if (isMobile) {
      handleFitToPage()
    } else {
      setUserZoom(ZOOM_DEFAULT)
      setIsManualZoom(false)
    }
  }, [handleFitToPage, isMobile])

  return { zoom, setZoom, handleFitToPage, isOverflowing }
}
