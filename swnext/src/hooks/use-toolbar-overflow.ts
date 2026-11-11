"use client"

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  useLayoutEffect,
  type CSSProperties,
  type RefObject,
} from "react"

export interface ToolbarItem<T = unknown> {
  key: string
  element?: T
  separator?: boolean
}

export interface UseToolbarOverflowOptions<
  TItem = ToolbarItem,
  TContainerElement extends HTMLElement = HTMLDivElement,
> {
  items: readonly TItem[]
  containerRef?: RefObject<TContainerElement | null>
  enabled?: boolean
  /**
   * Fallback width used before the overflow button is mounted and measurable.
   * Keep this close to your overflow button's rendered width.
   * @default 40
   */
  overflowButtonWidth?: number
  isSeparator?: (item: TItem, index: number) => boolean
  /**
   * Change this value when item widths may have changed without changing
   * `items.length`, such as translated labels or a mode switch.
   */
  remeasureKey?: unknown
}

export interface UseToolbarOverflowReturn<
  TItem = ToolbarItem,
  TContainerElement extends HTMLElement = HTMLDivElement,
  TItemsElement extends HTMLElement = HTMLDivElement,
  TOverflowButtonElement extends HTMLElement = HTMLButtonElement,
  TReservedElement extends HTMLElement = HTMLDivElement,
> {
  containerRef: RefObject<TContainerElement | null>
  itemsRef: RefObject<TItemsElement | null>
  overflowButtonRef: RefObject<TOverflowButtonElement | null>
  reservedRef: RefObject<TReservedElement | null>
  visibleItems: TItem[]
  overflowItems: TItem[]
  hasOverflow: boolean
  isMeasuring: boolean
  visibleCount: number
  measuringStyles: CSSProperties | undefined
  getItemProps: () => Record<string, string>
  getSeparatorProps: () => Record<string, string>
  recalculate: () => void
}

const ITEM_ATTR = "data-toolbar-overflow-item"
const SEPARATOR_ATTR = "data-toolbar-overflow-separator"
const ITEM_SELECTOR = `[${ITEM_ATTR}]`
const SEPARATOR_SELECTOR = `[${SEPARATOR_ATTR}]`
const DEFAULT_OVERFLOW_BUTTON_WIDTH = 40
const OVERFLOW_TOLERANCE = 1

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

const isDevelopment = () => {
  const maybeProcess = (
    globalThis as {
      process?: { env?: { NODE_ENV?: string } }
    }
  ).process

  return maybeProcess?.env?.NODE_ENV !== "production"
}

const parsePx = (value: string) => parseFloat(value) || 0

const measureOuterWidth = (element: HTMLElement | null): number => {
  if (!element) return 0

  const rect = element.getBoundingClientRect()
  if (rect.width <= 0) return 0

  const style = getComputedStyle(element)
  return rect.width + parsePx(style.marginLeft) + parsePx(style.marginRight)
}

const MEASURING_STYLES: CSSProperties = {
  visibility: "hidden",
  position: "absolute",
  width: "100%",
  top: 0,
  left: 0,
  pointerEvents: "none",
}

export function useToolbarOverflow<
  TItem = ToolbarItem,
  TContainerElement extends HTMLElement = HTMLDivElement,
  TItemsElement extends HTMLElement = HTMLDivElement,
  TOverflowButtonElement extends HTMLElement = HTMLButtonElement,
  TReservedElement extends HTMLElement = HTMLDivElement,
>({
  items,
  containerRef: externalContainerRef,
  enabled = true,
  overflowButtonWidth = DEFAULT_OVERFLOW_BUTTON_WIDTH,
  isSeparator,
  remeasureKey,
}: UseToolbarOverflowOptions<
  TItem,
  TContainerElement
>): UseToolbarOverflowReturn<
  TItem,
  TContainerElement,
  TItemsElement,
  TOverflowButtonElement,
  TReservedElement
> {
  const internalContainerRef = useRef<TContainerElement>(null)
  const containerRef = externalContainerRef ?? internalContainerRef
  const itemsRef = useRef<TItemsElement>(null)
  const overflowButtonRef = useRef<TOverflowButtonElement>(null)
  const reservedRef = useRef<TReservedElement>(null)

  const totalItems = items.length
  const [visibleCount, setVisibleCount] = useState(totalItems)
  const [isMeasuring, setIsMeasuring] = useState(enabled && totalItems > 0)

  const itemWidthsRef = useRef<number[]>([])
  const itemGapRef = useRef(0)
  const containerInsetRef = useRef(0)
  const containerGapRef = useRef(0)
  const previousWidthRef = useRef(0)
  const needsMeasurementRef = useRef(false)
  const separatorIndicesRef = useRef<Set<number>>(new Set())
  const warningKeysRef = useRef<Set<string>>(new Set())
  const measurementFailureRef = useRef<"none" | "not-ready" | "invalid">("none")
  const latestItemsRef = useRef(items)
  latestItemsRef.current = items

  const warnOnce = useCallback((key: string, message: string) => {
    if (!isDevelopment() || warningKeysRef.current.has(key)) return

    warningKeysRef.current.add(key)
    console.warn(`[useToolbarOverflow] ${message}`)
  }, [])

  const isItemSeparator = useCallback(
    (item: TItem, index: number) => {
      if (isSeparator) return isSeparator(item, index)

      return Boolean((item as { separator?: boolean }).separator)
    },
    [isSeparator]
  )

  const getReservedWidth = useCallback(() => {
    const width = measureOuterWidth(reservedRef.current)
    return width > 0 ? width + containerGapRef.current : 0
  }, [])

  const getOverflowButtonWidth = useCallback(() => {
    return measureOuterWidth(overflowButtonRef.current) || overflowButtonWidth
  }, [overflowButtonWidth])

  const calculateVisibleCount = useCallback(
    (containerWidth: number) => {
      const widths = itemWidthsRef.current
      if (!widths.length || containerWidth <= 0) return totalItems

      const itemGap = itemGapRef.current
      const available = Math.max(
        0,
        containerWidth - containerInsetRef.current - getReservedWidth()
      )

      let totalWidth = 0
      for (let index = 0; index < widths.length; index++) {
        const width = widths[index]
        if (width === undefined) break
        totalWidth += width + (index > 0 ? itemGap : 0)
      }

      if (totalWidth <= available) return totalItems

      const availableWithButton = Math.max(
        0,
        available - getOverflowButtonWidth() - itemGap
      )

      let used = 0
      let count = 0
      for (let index = 0; index < widths.length; index++) {
        const width = widths[index]
        if (width === undefined) break

        const nextWidth = width + (index > 0 ? itemGap : 0)
        if (used + nextWidth > availableWithButton) break

        used += nextWidth
        count++
      }

      while (count > 0 && separatorIndicesRef.current.has(count - 1)) {
        count--
      }

      return Math.max(0, count)
    },
    [getOverflowButtonWidth, getReservedWidth, totalItems]
  )

  const measureItems = useCallback(() => {
    measurementFailureRef.current = "not-ready"

    const itemsElement = itemsRef.current
    const containerElement = containerRef.current
    if (!itemsElement || !containerElement) return false

    const containerWidth = containerElement.getBoundingClientRect().width
    if (containerWidth <= 0) return false

    const itemElements =
      itemsElement.querySelectorAll<HTMLElement>(ITEM_SELECTOR)

    if (!itemElements.length) {
      measurementFailureRef.current = "invalid"
      warnOnce(
        "missing-items",
        "No measurable toolbar items found. Spread getItemProps() on each item wrapper."
      )
      return false
    }

    if (itemElements.length !== totalItems) {
      warnOnce(
        "item-count-mismatch",
        `Expected ${totalItems} measurable item(s), but found ${itemElements.length}. Each item should render exactly one wrapper with getItemProps().`
      )
    }

    const elements = Array.from(itemElements)
    const rects = elements.map((element) => element.getBoundingClientRect())
    if (!rects.some((rect) => rect.width > 0 && rect.height > 0)) {
      measurementFailureRef.current = "invalid"
      warnOnce(
        "zero-size-items",
        "Toolbar item wrappers have no measurable size. Make sure they are rendered and visible during measurement."
      )
      return false
    }

    itemWidthsRef.current = rects.map((rect) => rect.width)
    separatorIndicesRef.current = new Set()

    elements.forEach((element, index) => {
      const item = latestItemsRef.current[index]
      if (
        element.matches(SEPARATOR_SELECTOR) ||
        (item !== undefined && isItemSeparator(item, index))
      ) {
        separatorIndicesRef.current.add(index)
      }
    })

    const itemsStyle = getComputedStyle(itemsElement)
    itemGapRef.current = parsePx(itemsStyle.columnGap)

    const containerStyle = getComputedStyle(containerElement)
    containerGapRef.current = parsePx(containerStyle.columnGap)
    containerInsetRef.current =
      parsePx(containerStyle.paddingLeft) +
      parsePx(containerStyle.paddingRight) +
      parsePx(containerStyle.borderLeftWidth) +
      parsePx(containerStyle.borderRightWidth)

    measurementFailureRef.current = "none"
    return true
  }, [containerRef, isItemSeparator, totalItems, warnOnce])

  const finishMeasurement = useCallback(
    (containerWidth?: number) => {
      if (!measureItems()) {
        needsMeasurementRef.current = true

        if (measurementFailureRef.current === "invalid") {
          setVisibleCount(totalItems)
          setIsMeasuring(false)
        }

        return false
      }

      const containerElement = containerRef.current
      if (!containerElement) return false

      const width =
        containerWidth ?? containerElement.getBoundingClientRect().width
      if (width <= 0) {
        needsMeasurementRef.current = true
        return false
      }

      previousWidthRef.current = width
      needsMeasurementRef.current = false
      setVisibleCount(calculateVisibleCount(width))
      setIsMeasuring(false)

      return true
    },
    [calculateVisibleCount, containerRef, measureItems, totalItems]
  )

  const recalculate = useCallback(() => {
    if (!enabled) return

    if (totalItems === 0) {
      setVisibleCount(0)
      setIsMeasuring(false)
      return
    }

    const containerElement = containerRef.current
    if (!containerElement) return

    const width = containerElement.getBoundingClientRect().width
    if (width <= 0) {
      needsMeasurementRef.current = true
      setIsMeasuring(true)
      return
    }

    if (isMeasuring || !itemWidthsRef.current.length) {
      finishMeasurement(width)
      return
    }

    previousWidthRef.current = width
    needsMeasurementRef.current = false
    setVisibleCount(calculateVisibleCount(width))
  }, [
    calculateVisibleCount,
    containerRef,
    enabled,
    finishMeasurement,
    isMeasuring,
    totalItems,
  ])

  useIsomorphicLayoutEffect(() => {
    if (!enabled || !isMeasuring || totalItems === 0) return

    finishMeasurement()
  }, [enabled, finishMeasurement, isMeasuring, totalItems])

  useEffect(() => {
    if (!enabled) {
      setVisibleCount(totalItems)
      setIsMeasuring(false)
      return
    }

    if (totalItems === 0) {
      itemWidthsRef.current = []
      separatorIndicesRef.current = new Set()
      setVisibleCount(0)
      setIsMeasuring(false)
      return
    }

    const containerElement = containerRef.current
    if (!containerElement) return

    if (typeof ResizeObserver === "undefined") {
      recalculate()
      return
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return

      const width = entry.contentRect.width + containerInsetRef.current
      if (width === previousWidthRef.current && !needsMeasurementRef.current) {
        return
      }

      if (
        !containerElement.offsetParent &&
        containerElement.offsetWidth === 0
      ) {
        needsMeasurementRef.current = true
        setIsMeasuring(true)
        return
      }

      if (isMeasuring) {
        finishMeasurement(width)
        return
      }

      previousWidthRef.current = width
      setVisibleCount(calculateVisibleCount(width))
    })

    observer.observe(containerElement)

    return () => observer.disconnect()
  }, [
    calculateVisibleCount,
    containerRef,
    enabled,
    finishMeasurement,
    isMeasuring,
    recalculate,
    totalItems,
  ])

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return

    let frame = 0
    const queueRecalculate = () => {
      if (frame) window.cancelAnimationFrame(frame)

      frame = window.requestAnimationFrame(() => {
        frame = 0
        recalculate()
      })
    }

    window.addEventListener("resize", queueRecalculate)
    window.visualViewport?.addEventListener("resize", queueRecalculate)

    return () => {
      window.removeEventListener("resize", queueRecalculate)
      window.visualViewport?.removeEventListener("resize", queueRecalculate)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [enabled, recalculate])

  useEffect(() => {
    if (!enabled || typeof ResizeObserver === "undefined") return

    const elements: HTMLElement[] = []
    if (overflowButtonRef.current) elements.push(overflowButtonRef.current)
    if (reservedRef.current) elements.push(reservedRef.current)
    if (!elements.length) return

    const observer = new ResizeObserver(() => recalculate())
    elements.forEach((element) => observer.observe(element))

    return () => observer.disconnect()
  }, [enabled, recalculate, visibleCount])

  useEffect(() => {
    if (!enabled) return

    if (totalItems === 0) {
      itemWidthsRef.current = []
      separatorIndicesRef.current = new Set()
      setVisibleCount(0)
      setIsMeasuring(false)
      return
    }

    setVisibleCount(totalItems)
    setIsMeasuring(true)
  }, [enabled, totalItems, remeasureKey])

  useEffect(() => {
    if (!enabled || typeof document === "undefined" || !document.fonts) return

    let cancelled = false
    document.fonts.ready
      .then(() => {
        if (cancelled || totalItems === 0) return
        setVisibleCount(totalItems)
        setIsMeasuring(true)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [enabled, totalItems])

  const { visibleItems, overflowItems, hasOverflow } = useMemo(() => {
    if (!enabled || isMeasuring) {
      return {
        visibleItems: items.slice(),
        overflowItems: [] as TItem[],
        hasOverflow: false,
      }
    }

    let nextVisibleCount = visibleCount
    while (nextVisibleCount > 0) {
      const item = items[nextVisibleCount - 1]
      if (item === undefined || !isItemSeparator(item, nextVisibleCount - 1)) {
        break
      }

      nextVisibleCount--
    }

    let overflowStart = nextVisibleCount
    while (overflowStart < totalItems) {
      const item = items[overflowStart]
      if (item === undefined || !isItemSeparator(item, overflowStart)) break

      overflowStart++
    }

    return {
      visibleItems: items.slice(0, nextVisibleCount),
      overflowItems: items.slice(overflowStart),
      hasOverflow: overflowStart < totalItems,
    }
  }, [enabled, isItemSeparator, isMeasuring, items, totalItems, visibleCount])

  useIsomorphicLayoutEffect(() => {
    if (!enabled || isMeasuring || totalItems === 0) return

    recalculate()
  }, [enabled, hasOverflow, isMeasuring, recalculate, totalItems])

  useIsomorphicLayoutEffect(() => {
    if (!enabled || isMeasuring || visibleCount <= 0) return

    const itemsElement = itemsRef.current
    if (!itemsElement) return

    if (
      itemsElement.scrollWidth <=
      itemsElement.clientWidth + OVERFLOW_TOLERANCE
    ) {
      return
    }

    setVisibleCount((current) => {
      let next = Math.max(0, current - 1)
      while (next > 0 && separatorIndicesRef.current.has(next - 1)) {
        next--
      }

      return next
    })
  }, [enabled, isMeasuring, visibleCount, visibleItems.length])

  const getItemProps = useCallback(
    (): Record<string, string> => ({ [ITEM_ATTR]: "" }),
    []
  )

  const getSeparatorProps = useCallback(
    (): Record<string, string> => ({
      [ITEM_ATTR]: "",
      [SEPARATOR_ATTR]: "",
    }),
    []
  )

  return {
    containerRef,
    itemsRef,
    overflowButtonRef,
    reservedRef,
    visibleItems,
    overflowItems,
    hasOverflow,
    isMeasuring,
    visibleCount,
    measuringStyles: isMeasuring ? MEASURING_STYLES : undefined,
    getItemProps,
    getSeparatorProps,
    recalculate,
  }
}
