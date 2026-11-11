"use client"

import React from "react"

import { useBoundingRect } from "@/hooks/use-bounding-rect"

import "./page-docx-loading-overlay.scss"

export function LoadingOverlay({
  targetRef,
  hasMounted = true,
  label = "Loading",
}: {
  targetRef: React.RefObject<HTMLElement> | React.RefObject<HTMLElement | null>
  hasMounted?: boolean
  label?: string
}) {
  const target = targetRef.current
  const rect = useBoundingRect(target)

  if (!rect) return null

  const width = Math.max(rect.width, target?.scrollWidth ?? 0)
  const height = Math.max(rect.height, target?.scrollHeight ?? 0)
  const viewportWidth =
    typeof window === "undefined" ? rect.left + rect.width : window.innerWidth
  const viewportHeight =
    typeof window === "undefined" ? rect.top + rect.height : window.innerHeight
  const visibleLeft = Math.max(rect.left, 0)
  const visibleRight = Math.min(rect.left + width, viewportWidth)
  const visibleTop = Math.max(rect.top, 0)
  const visibleBottom = Math.min(rect.top + height, viewportHeight)
  const spinnerViewportLeft =
    visibleRight > visibleLeft
      ? visibleLeft + (visibleRight - visibleLeft) / 2
      : rect.left + rect.width / 2
  const spinnerViewportTop =
    visibleBottom > visibleTop
      ? visibleTop + (visibleBottom - visibleTop) / 2
      : rect.top + rect.height / 2
  const spinnerLeft = spinnerViewportLeft - rect.left
  const spinnerTop = spinnerViewportTop - rect.top

  return (
    <div
      className="pdf-preview-loading-overlay"
      data-hasmounted={hasMounted}
      style={{
        left: rect.left,
        top: rect.top,
        width,
        height,
      }}
    >
      <div
        className="tiptap-spinner-alt"
        style={{
          left: spinnerLeft,
          top: spinnerTop,
        }}
      >
        <span>{label}</span>
        <div className="dots-container">
          <div className="dot" />
          <div className="dot" />
          <div className="dot" />
        </div>
      </div>
    </div>
  )
}
