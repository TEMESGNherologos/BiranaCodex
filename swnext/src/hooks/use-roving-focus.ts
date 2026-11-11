"use client"

import { useCallback, useState } from "react"

type Orientation = "horizontal" | "vertical" | "both"

export interface UseRovingFocusOptions {
  /**
   * Which arrow keys move the active item.
   * @default "vertical"
   */
  orientation?: Orientation
  /**
   * CSS selector for the navigable items, queried from the element the returned
   * `onKeyDown` is attached to.
   * @default '[role="menuitem"]'
   */
  itemSelector?: string
  /**
   * Whether navigation is active. When false, `onKeyDown` is a no-op — useful
   * when the same container temporarily shows non-navigable content (e.g. a
   * form), so typing and Tab behave normally.
   * @default true
   */
  enabled?: boolean
  /**
   * Whether moving past either end wraps around to the other end.
   * @default true
   */
  loop?: boolean
}

export interface UseRovingFocusResult {
  /** Index of the active (highlighted) item, or -1 when none. */
  activeIndex: number
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>
  /**
   * Key handler to attach to the focus-trapped boundary that contains the items
   * (e.g. a popover's content element). Handling keys there — rather than on the
   * items themselves — means the very first key is caught no matter where focus
   * landed when the container opened.
   */
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void
  /** Clear the active item (e.g. when the container opens or its content swaps). */
  reset: () => void
}

/**
 * Roving-focus keyboard navigation for a list of items inside a focus-trapped
 * container (popover, dialog). Arrow / Home / End move **real DOM focus** to the
 * matching item, so Enter and Space activate it natively and focus is visible.
 *
 * This complements {@link useMenuNavigation}, which targets editor-anchored
 * suggestion menus where focus must stay in the editor and the selection is
 * virtual. Reach for `useRovingFocus` when the items themselves should be
 * focused (toolbar popovers, menus rendered in a portal, etc.).
 *
 * @example
 * ```tsx
 * const { activeIndex, onKeyDown, reset } = useRovingFocus({ enabled: !isForm })
 * // <PopoverContent onKeyDown={onKeyDown}>
 * //   {items.map((item, i) => (
 * //     <Button
 * //       key={item.id}
 * //       role="menuitem"
 * //       tabIndex={i === activeIndex ? 0 : -1}
 * //       data-highlighted={i === activeIndex}
 * //     />
 * //   ))}
 * ```
 */
export function useRovingFocus({
  orientation = "vertical",
  itemSelector = '[role="menuitem"]',
  enabled = true,
  loop = true,
}: UseRovingFocusOptions = {}): UseRovingFocusResult {
  const [activeIndex, setActiveIndex] = useState(-1)

  const reset = useCallback(() => setActiveIndex(-1), [])

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (!enabled) return

    const forward =
      (orientation !== "horizontal" && event.key === "ArrowDown") ||
      (orientation !== "vertical" && event.key === "ArrowRight")
    const backward =
      (orientation !== "horizontal" && event.key === "ArrowUp") ||
      (orientation !== "vertical" && event.key === "ArrowLeft")
    const home = event.key === "Home"
    const end = event.key === "End"
    if (!forward && !backward && !home && !end) return

    const items =
      event.currentTarget.querySelectorAll<HTMLElement>(itemSelector)
    if (items.length === 0) return
    const count = items.length

    let next: number
    if (home) {
      next = 0
    } else if (end) {
      next = count - 1
    } else if (forward) {
      if (activeIndex < 0) next = 0
      else if (loop) next = (activeIndex + 1) % count
      else next = Math.min(activeIndex + 1, count - 1)
    } else {
      if (activeIndex <= 0) next = loop ? count - 1 : 0
      else next = activeIndex - 1
    }

    event.preventDefault()
    setActiveIndex(next)
    items[next]?.focus()
  }

  return { activeIndex, setActiveIndex, onKeyDown, reset }
}
