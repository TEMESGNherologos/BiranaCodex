"use client"

import { useEffect, useState } from "react"

/**
 * Returns a live `DOMRect` for `el`, updated on scroll, resize, and
 * element-level size changes via `ResizeObserver`.
 *
 * Returns `null` when `el` is absent, detached from the DOM, or collapsed to a
 * zero-size box — so callers that pin floating UI to the rect don't anchor it to
 * the document origin (0,0) while the element is gone or being re-rendered.
 */
export function useBoundingRect(el: HTMLElement | null) {
  const [rect, setRect] = useState<DOMRect | null>(null)

  useEffect(() => {
    if (!el) {
      setRect(null)
      return
    }

    const update = () => {
      if (!el.isConnected) {
        setRect(null)
        return
      }
      const next = el.getBoundingClientRect()
      if (next.width === 0 && next.height === 0) {
        setRect(null)
        return
      }
      setRect(next)
    }
    update()

    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener("scroll", update, { capture: true, passive: true })
    window.addEventListener("resize", update, { passive: true })

    return () => {
      ro.disconnect()
      window.removeEventListener("scroll", update, true)
      window.removeEventListener("resize", update)
    }
  }, [el])

  return rect
}
