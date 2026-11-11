"use client"

import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useMergeRefs } from "@floating-ui/react"
import "./sidebar.scss"
import { Button } from "../button"
import { cn, clamp } from "@/lib/tiptap-utils"

const SIDEBAR_STORAGE_KEY = "sidebar"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 days
const SIDEBAR_KEYBOARD_SHORTCUT = "b"
const SIDEBAR_RESIZE_STEP = 16
const SIDEBAR_RESIZE_STEP_LARGE = 64

/** Selector for fields that own the keystroke before the sidebar does. */
const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"]'

/**
 * `useLayoutEffect` warns when it runs during server rendering. Persisted
 * state has to be applied before paint to avoid a visible flash, so use the
 * layout effect in the browser and fall back to `useEffect` on the server.
 */
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

function stateCookieName(storageKey: string) {
  return `${storageKey}:state`
}

function widthCookieName(storageKey: string) {
  return `${storageKey}:width`
}

function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(";").shift()
  return undefined
}

function setCookie(
  name: string,
  value: string,
  maxAge = SIDEBAR_COOKIE_MAX_AGE
) {
  if (typeof document === "undefined") return
  document.cookie = `${name}=${value}; max-age=${maxAge}; path=/; SameSite=Lax`
}

export type SidebarMode = "push" | "overlay"
export type SidebarSide = "left" | "right"
export type SidebarStyle = "plain" | "elevated"
export type SidebarAppearance = "default" | "subdued" | "emphasized"
export type SidebarBreakpoint = "sm" | "md" | "lg" | "xl" | "2xl"

/**
 * Shared sidebar state and configuration.
 *
 * The two groups behave differently on purpose:
 *
 * - **State** (`open`, `fullsize`, `width`, `isResizing`) is always owned by
 *   the provider. A `Sidebar` under a provider reads it and ignores its own
 *   `open`/`fullsize` props, which exist for standalone use only.
 * - **Configuration** (`mode`, `side`, `variant`, `appearance`, `resizable`,
 *   `breakpoint`, `minWidth`, `maxWidth`) is optional. The provider fills a
 *   key only when the consumer passed it, so an unset key falls through to the
 *   matching prop on `Sidebar`. Nearest explicit value wins.
 */
export interface SidebarContextValue {
  id: string
  open: boolean
  setOpen: (open: boolean) => void
  fullsize: boolean
  setFullsize: React.Dispatch<React.SetStateAction<boolean>>
  width: number
  setWidth: (width: number) => void
  isResizing: boolean
  setIsResizing: (isResizing: boolean) => void
  toggleSidebar: () => void
  /** Configuration the provider was given. Unset keys defer to Sidebar props. */
  mode?: SidebarMode
  side?: SidebarSide
  variant?: SidebarStyle
  appearance?: SidebarAppearance
  resizable?: boolean
  breakpoint?: SidebarBreakpoint
  minWidth: number
  maxWidth: number
}

const SidebarContext = createContext<SidebarContextValue | undefined>(undefined)

/**
 * Hook to access sidebar context.
 * @throws Error if used outside of SidebarProvider
 */
export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider")
  }
  return context
}

/**
 * Hook to optionally access sidebar context.
 * Returns undefined if used outside of SidebarProvider.
 */
export function useSidebarOptional(): SidebarContextValue | undefined {
  return useContext(SidebarContext)
}

interface UseResizableOptions {
  side: SidebarSide
  minWidth: number
  maxWidth: number
  initialWidth: number
  enabled: boolean
  onResize?: (width: number) => void
  onResizeEnd?: (width: number) => void
}

function useResizable({
  side,
  minWidth,
  maxWidth,
  initialWidth,
  enabled,
  onResize,
  onResizeEnd,
}: UseResizableOptions) {
  const elementRef = useRef<HTMLDivElement>(null)
  const [isResizing, setIsResizing] = useState(false)
  const [width, setWidth] = useState(initialWidth)

  const resizeState = useRef({
    startX: 0,
    startWidth: 0,
    currentWidth: initialWidth,
    rafId: null as number | null,
  })

  // Read the callbacks through refs so an inline arrow from a consumer cannot
  // resubscribe the drag listeners, which would drop the gesture and leave the
  // resize cursor stuck on the body.
  const callbacksRef = useRef({ onResize, onResizeEnd })
  callbacksRef.current = { onResize, onResizeEnd }

  // Keep current width in sync
  useEffect(() => {
    resizeState.current.currentWidth = width
  }, [width])

  // `initialWidth` seeds the state, so a later change from outside (the
  // provider restoring a persisted width, or another sidebar resizing) would
  // otherwise leave the next drag starting from a stale value.
  useEffect(() => {
    setWidth(initialWidth)
  }, [initialWidth])

  const handleResizeStart = useCallback(
    (e: React.MouseEvent) => {
      if (!enabled) return

      e.preventDefault()
      e.stopPropagation()

      const state = resizeState.current
      state.startX = e.clientX
      state.startWidth = state.currentWidth

      // Apply width directly to DOM to prevent flash
      if (elementRef.current) {
        elementRef.current.style.width = `${state.currentWidth}px`
      }

      document.body.style.cursor = "ew-resize"
      document.body.style.userSelect = "none"

      setIsResizing(true)
    },
    [enabled]
  )

  useEffect(() => {
    if (!isResizing) return

    const state = resizeState.current

    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault()

      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId)
      }

      state.rafId = requestAnimationFrame(() => {
        const deltaX =
          side === "left" ? e.clientX - state.startX : state.startX - e.clientX

        const newWidth = clamp(state.startWidth + deltaX, minWidth, maxWidth)
        state.currentWidth = newWidth

        if (elementRef.current) {
          elementRef.current.style.width = `${newWidth}px`
        }

        callbacksRef.current.onResize?.(newWidth)
      })
    }

    const handleMouseUp = () => {
      const finalWidth = state.currentWidth

      // Cleanup
      document.body.style.cursor = ""
      document.body.style.userSelect = ""

      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId)
        state.rafId = null
      }

      setIsResizing(false)
      setWidth(finalWidth)
      callbacksRef.current.onResizeEnd?.(finalWidth)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = ""
      document.body.style.userSelect = ""

      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId)
      }
    }
  }, [isResizing, side, minWidth, maxWidth])

  return {
    elementRef,
    isResizing,
    width,
    setWidth,
    handleResizeStart,
  }
}

export interface SidebarProviderProps extends React.ComponentProps<"div"> {
  /**
   * Sidebar mode: "push" moves content, "overlay" floats above.
   * Unset here, a `Sidebar` child may set it. @default "push"
   */
  mode?: SidebarMode
  /** Which side the sidebar appears on. @default "left" */
  side?: SidebarSide
  /** Visual style variant. @default "plain" */
  variant?: SidebarStyle
  /** Visual prominence. @default "default" */
  appearance?: SidebarAppearance
  /** Whether sidebar can be resized. @default false */
  resizable?: boolean
  /** Viewport below which the sidebar becomes a full-width drawer. @default "md" */
  breakpoint?: SidebarBreakpoint
  /** Uncontrolled open state, read once on mount. @default true */
  defaultOpen?: boolean
  /** Controlled open state. When set, the provider never diverges from it. */
  open?: boolean
  /** Callback when open state changes. Required to drive a controlled `open`. */
  onOpenChange?: (open: boolean) => void
  /** Default fullsize state. @default false */
  defaultFullsize?: boolean
  /** Default width in pixels. @default 320 */
  defaultWidth?: number
  /** Minimum width in pixels. @default 200 */
  minWidth?: number
  /** Maximum width in pixels. @default 600 */
  maxWidth?: number
  /**
   * Namespace for the persistence cookies, written as `<storageKey>:state`
   * and `<storageKey>:width`. Give each template its own key so one sidebar
   * does not overwrite another's state on the same origin. @default "sidebar"
   */
  storageKey?: string
  /**
   * Keyboard shortcut that toggles the sidebar, combined with Cmd/Ctrl.
   * Pass `false` to disable it. Editor templates should disable it or pick a
   * key the editor does not bind: "b" is Bold in a rich-text editor, and the
   * sidebar would toggle on the same keystroke. @default "b"
   */
  keyboardShortcut?: string | false
}

/**
 * Provides sidebar context with state management, keyboard shortcuts, and
 * persistence.
 *
 * Configuration passed here wins over the same prop on a `Sidebar` child.
 * Configuration left unset falls through to the child's prop, so either
 * component can own a given setting. State (`open`, `fullsize`, `width`) is
 * always owned by the provider.
 */
export const SidebarProvider = forwardRef<HTMLDivElement, SidebarProviderProps>(
  (
    {
      id: idProp,
      mode,
      side,
      variant,
      appearance,
      resizable,
      breakpoint,
      defaultOpen = true,
      open: controlledOpen,
      onOpenChange,
      defaultFullsize = false,
      defaultWidth = 320,
      minWidth = 200,
      maxWidth = 600,
      storageKey = SIDEBAR_STORAGE_KEY,
      keyboardShortcut = SIDEBAR_KEYBOARD_SHORTCUT,
      children,
      ...props
    },
    ref
  ) => {
    const generatedId = useId()
    const id = idProp ?? `sidebar-${generatedId}`
    const isControlled = controlledOpen !== undefined

    // Seed from the declared defaults so the server and the first client
    // render agree, then apply persisted values before paint below.
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
    const [fullsize, setFullsize] = useState(defaultFullsize)
    const [isResizing, setIsResizing] = useState(false)
    const [width, setWidthState] = useState(defaultWidth)

    // A controlled `open` is read through rather than mirrored, so internal
    // toggles can never leave the prop behind.
    const open = isControlled ? controlledOpen : uncontrolledOpen

    useIsomorphicLayoutEffect(() => {
      const storedOpen = getCookie(stateCookieName(storageKey))
      if (!isControlled && storedOpen) {
        setUncontrolledOpen(storedOpen === "true")
      }

      const storedWidth = getCookie(widthCookieName(storageKey))
      if (storedWidth) {
        const parsed = parseInt(storedWidth, 10)
        if (!isNaN(parsed)) setWidthState(clamp(parsed, minWidth, maxWidth))
      }
      // Persisted state is read once per provider, on mount.
    }, [storageKey])

    // Re-clamp when the allowed range narrows.
    useEffect(() => {
      setWidthState((current) => clamp(current, minWidth, maxWidth))
    }, [minWidth, maxWidth])

    const setOpen = useCallback(
      (newOpen: boolean) => {
        // A controlled parent owns both the value and its persistence, so
        // don't write a cookie the provider is not the source of truth for.
        if (!isControlled) {
          setUncontrolledOpen(newOpen)
          setCookie(stateCookieName(storageKey), String(newOpen))
        }
        onOpenChange?.(newOpen)
      },
      [isControlled, onOpenChange, storageKey]
    )

    const setWidth = useCallback(
      (newWidth: number) => {
        const clamped = clamp(newWidth, minWidth, maxWidth)
        setWidthState(clamped)
        setCookie(widthCookieName(storageKey), String(clamped))
      },
      [minWidth, maxWidth, storageKey]
    )

    const toggleSidebar = useCallback(() => {
      setOpen(!open)
    }, [open, setOpen])

    // Keyboard shortcut: Ctrl/Cmd + the configured key.
    useEffect(() => {
      if (keyboardShortcut === false) return

      const handleKeyDown = (e: KeyboardEvent) => {
        if (!(e.metaKey || e.ctrlKey)) return
        if (e.key.toLowerCase() !== keyboardShortcut.toLowerCase()) return

        // Leave the keystroke to whatever the user is typing into.
        const target = e.target as HTMLElement | null
        if (target?.closest?.(EDITABLE_SELECTOR)) return

        e.preventDefault()
        toggleSidebar()
      }

      document.addEventListener("keydown", handleKeyDown)
      return () => document.removeEventListener("keydown", handleKeyDown)
    }, [keyboardShortcut, toggleSidebar])

    const contextValue = useMemo<SidebarContextValue>(
      () => ({
        id,
        open,
        setOpen,
        fullsize,
        setFullsize,
        width,
        setWidth,
        isResizing,
        setIsResizing,
        toggleSidebar,
        mode,
        side,
        variant,
        appearance,
        resizable,
        breakpoint,
        minWidth,
        maxWidth,
      }),
      [
        id,
        open,
        setOpen,
        fullsize,
        width,
        setWidth,
        isResizing,
        toggleSidebar,
        mode,
        side,
        variant,
        appearance,
        resizable,
        breakpoint,
        minWidth,
        maxWidth,
      ]
    )

    return (
      <SidebarContext.Provider value={contextValue}>
        <div ref={ref} {...props}>
          {children}
        </div>
      </SidebarContext.Provider>
    )
  }
)

SidebarProvider.displayName = "SidebarProvider"

export interface SidebarProps extends React.ComponentProps<"div"> {
  /**
   * Unique identifier. Defaults to the provider's id so `SidebarTrigger`'s
   * `aria-controls` resolves. Give each sidebar its own id when more than one
   * shares a provider, otherwise they collide.
   */
  id?: string
  /** Sidebar mode. Ignored when the provider sets `mode`. @default "push" */
  mode?: SidebarMode
  /** Which side the sidebar appears on. Ignored when the provider sets `side`. @default "left" */
  side?: SidebarSide
  /** Visual style variant. Ignored when the provider sets `variant`. @default "plain" */
  variant?: SidebarStyle
  /** Visual prominence. Ignored when the provider sets `appearance`. @default "default" */
  appearance?: SidebarAppearance
  /** Whether sidebar can be resized. Ignored when the provider sets `resizable`. @default false */
  resizable?: boolean
  /** Viewport below which the sidebar becomes a full-width drawer. @default "md" */
  breakpoint?: SidebarBreakpoint
  /** Open state. Standalone only: under a provider, the provider owns this. @default false */
  open?: boolean
  /** Fullsize state. Standalone only: under a provider, the provider owns this. @default false */
  fullsize?: boolean
  /** Callback fired for each frame of a resize drag. */
  onSidebarResize?: (width: number) => void
  /** Default width in pixels. @default 320 */
  defaultWidth?: number
  /** Minimum width in pixels. @default 200 */
  minWidth?: number
  /** Maximum width in pixels. @default 600 */
  maxWidth?: number
}

/**
 * Push mode makes the sidebar a flex item. If its parent is not a flex or grid
 * container the sidebar drops below the content at full width instead of
 * sitting beside it, and `side` stops having any effect. Nothing about that
 * looks like a missing wrapper, so say so directly.
 */
function useLayoutParentWarning(
  elementRef: React.RefObject<HTMLDivElement | null>,
  mode: SidebarMode,
  open: boolean
) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    if (mode !== "push" || !open) return

    const el = elementRef.current
    const parent = el?.parentElement
    if (!el || !parent) return

    // Out of flow (overlay mode, or the responsive drawer) needs no wrapper.
    const position = getComputedStyle(el).position
    if (position === "fixed" || position === "absolute") return

    const display = getComputedStyle(parent).display
    if (/flex|grid/.test(display)) return

    console.warn(
      "Sidebar: a push-mode sidebar needs a flex parent, but its parent " +
        `computes to display: ${display}. It will stack below the content ` +
        "instead of beside it, and `side` will have no effect. Wrap " +
        "<SidebarInset> and <Sidebar> in <SidebarLayout>, or give the parent " +
        "display: flex yourself."
    )
  }, [elementRef, mode, open])
}

/** The provider prop that replaces each state prop on `Sidebar`. */
const PROVIDER_STATE_PROP = {
  open: "defaultOpen (or open + onOpenChange)",
  fullsize: "defaultFullsize",
} as const

/**
 * Warn in development when a state prop is passed to a `Sidebar` that sits
 * under a provider, where the provider owns that state and the prop is inert.
 */
function useProviderShadowWarning(
  hasContext: boolean,
  open: boolean | undefined,
  fullsize: boolean | undefined
) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !hasContext) return

    const passed = { open, fullsize }
    for (const name of ["open", "fullsize"] as const) {
      if (passed[name] === undefined) continue
      console.warn(
        `Sidebar: the \`${name}\` prop is ignored inside a SidebarProvider, ` +
          `which owns that state. Set \`${PROVIDER_STATE_PROP[name]}\` on ` +
          `SidebarProvider instead.`
      )
    }
  }, [hasContext, open, fullsize])
}

/**
 * A flexible sidebar panel, usable standalone or with `SidebarProvider`.
 *
 * Configuration resolves nearest-explicit-value-first: a setting the provider
 * was given wins, otherwise the prop here applies, otherwise the default.
 * `open` and `fullsize` are the exception — under a provider that state is
 * always the provider's.
 *
 * Standalone, every prop applies, but the parent must own open state:
 * `SidebarTrigger` requires a provider and there is no self-toggle path.
 */
export const Sidebar = forwardRef<HTMLDivElement, SidebarProps>(
  (
    {
      id: idProp,
      mode: modeProp,
      side: sideProp,
      variant: variantProp,
      appearance: appearanceProp,
      resizable: resizableProp,
      breakpoint: breakpointProp,
      open: openProp,
      fullsize: fullsizeProp,
      onSidebarResize,
      defaultWidth = 320,
      minWidth: minWidthProp = 200,
      maxWidth: maxWidthProp = 600,
      className,
      children,
      style,
      role,
      onKeyDown: onKeyDownProp,
      ...props
    },
    ref
  ) => {
    const context = useSidebarOptional()
    const generatedId = useId()

    // An explicit id always wins so multiple sidebars can coexist; otherwise
    // fall back to the provider's id, which is what SidebarTrigger targets.
    const id = idProp ?? context?.id ?? `sidebar-${generatedId}`
    const mode = context?.mode ?? modeProp ?? "push"
    const side = context?.side ?? sideProp ?? "left"
    const variant = context?.variant ?? variantProp ?? "plain"
    const appearance = context?.appearance ?? appearanceProp ?? "default"
    const resizable = context?.resizable ?? resizableProp ?? false
    const breakpoint = context?.breakpoint ?? breakpointProp ?? "md"
    const minWidth = context?.minWidth ?? minWidthProp
    const maxWidth = context?.maxWidth ?? maxWidthProp

    useProviderShadowWarning(!!context, openProp, fullsizeProp)

    // State (from context or local)
    const [localOpen, setLocalOpen] = useState(openProp ?? false)
    const [localFullsize, setLocalFullsize] = useState(fullsizeProp ?? false)

    const open = context?.open ?? localOpen
    const fullsize = context?.fullsize ?? localFullsize

    // Sync controlled props when not using context
    useEffect(() => {
      if (!context && openProp !== undefined) setLocalOpen(openProp)
    }, [openProp, context])

    useEffect(() => {
      if (!context && fullsizeProp !== undefined) setLocalFullsize(fullsizeProp)
    }, [fullsizeProp, context])

    // Resize handling
    const {
      elementRef: resizeRef,
      isResizing: localIsResizing,
      width: localWidth,
      setWidth: setLocalWidth,
      handleResizeStart,
    } = useResizable({
      side,
      minWidth,
      maxWidth,
      initialWidth: context?.width ?? defaultWidth,
      enabled: resizable,
      onResize: onSidebarResize,
      onResizeEnd: context?.setWidth,
    })

    const isResizing = context?.isResizing ?? localIsResizing
    const width = context?.width ?? localWidth

    useEffect(() => {
      context?.setIsResizing(localIsResizing)
    }, [localIsResizing, context])

    const commitWidth = context?.setWidth ?? setLocalWidth

    // Escape closes the panel, but only while focus is inside it. Scoping it
    // this way keeps the key available to whatever else is on the page.
    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDownProp?.(e)
        if (e.key !== "Escape" || e.defaultPrevented || !context) return
        e.preventDefault()
        context.setOpen(false)
      },
      [context, onKeyDownProp]
    )

    // Return focus where it came from when the panel closes: `inert` blurs the
    // focused descendant, which otherwise drops focus to <body> and sends the
    // next Tab back to the top of the document.
    const restoreFocusRef = useRef<HTMLElement | null>(null)
    const wasOpenRef = useRef(open)

    // Keyboard equivalent of the drag, so the handle is not a dead tab stop.
    const handleResizeKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        const step = e.shiftKey
          ? SIDEBAR_RESIZE_STEP_LARGE
          : SIDEBAR_RESIZE_STEP
        const grow = side === "left" ? "ArrowRight" : "ArrowLeft"
        const shrink = side === "left" ? "ArrowLeft" : "ArrowRight"

        let next: number | null = null
        if (e.key === grow) next = width + step
        else if (e.key === shrink) next = width - step
        else if (e.key === "Home") next = minWidth
        else if (e.key === "End") next = maxWidth

        if (next === null) return
        e.preventDefault()

        const clamped = clamp(next, minWidth, maxWidth)
        commitWidth(clamped)
        onSidebarResize?.(clamped)
        if (resizeRef.current) resizeRef.current.style.width = `${clamped}px`
      },
      [side, width, minWidth, maxWidth, commitWidth, onSidebarResize, resizeRef]
    )

    useEffect(() => {
      const el = resizeRef.current
      if (open && !wasOpenRef.current) {
        const active = document.activeElement as HTMLElement | null
        restoreFocusRef.current =
          active && !el?.contains(active) ? active : null
      } else if (!open && wasOpenRef.current) {
        const active = document.activeElement
        const target = restoreFocusRef.current
        if ((!active || active === document.body) && target?.isConnected) {
          target.focus()
        }
        restoreFocusRef.current = null
      }
      wasOpenRef.current = open
    }, [open, resizeRef])

    useLayoutParentWarning(resizeRef, mode, open)

    const mergedRef = useMergeRefs([ref, resizeRef])

    // The width drives a custom property so a non-resizable sidebar is sized
    // too; the stylesheet reads it and the drag overwrites `width` directly.
    const sidebarStyle = {
      ...style,
      "--tt-sidebar-width": `${width}px`,
    } as React.CSSProperties

    return (
      <div
        ref={mergedRef}
        id={id}
        className={cn("tiptap-sidebar", className)}
        role={role ?? "complementary"}
        data-mode={mode}
        data-side={side}
        data-style={variant}
        data-appearance={appearance}
        data-open={open}
        data-fullsize={fullsize}
        data-resizable={resizable}
        data-breakpoint={breakpoint}
        data-resizing={isResizing}
        aria-hidden={!open}
        inert={!open}
        style={sidebarStyle}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {children}
        {resizable && open && (
          <div
            className="tiptap-sidebar-resize-handle"
            onMouseDown={handleResizeStart}
            onKeyDown={handleResizeKeyDown}
            data-resizing={isResizing}
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sidebar"
            aria-valuenow={width}
            aria-valuemin={minWidth}
            aria-valuemax={maxWidth}
            tabIndex={0}
          />
        )}
      </div>
    )
  }
)

Sidebar.displayName = "Sidebar"

export const SidebarHeader = forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("tiptap-sidebar-header", className)}
    {...props}
  />
))
SidebarHeader.displayName = "SidebarHeader"

export const SidebarContent = forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("tiptap-sidebar-content", className)}
    {...props}
  />
))
SidebarContent.displayName = "SidebarContent"

export const SidebarFooter = forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("tiptap-sidebar-footer", className)}
    {...props}
  />
))
SidebarFooter.displayName = "SidebarFooter"
export interface SidebarTriggerProps extends React.ComponentProps<
  typeof Button
> {
  onToggle?: () => void
}

export const SidebarTrigger = forwardRef<
  HTMLButtonElement,
  SidebarTriggerProps
>(({ className, children, onClick, onToggle, ...props }, ref) => {
  const context = useSidebar()

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    onToggle?.()
    context.toggleSidebar()
  }

  return (
    <Button
      ref={ref}
      className={className}
      onClick={handleClick}
      aria-expanded={context.open}
      aria-controls={context.id}
      {...props}
    >
      {children}
    </Button>
  )
})

SidebarTrigger.displayName = "SidebarTrigger"

/**
 * The row a push-mode sidebar and its content sit in.
 *
 * Push mode makes the sidebar a flex item, so it needs a flex parent. Put this
 * around `SidebarInset` and `Sidebar`:
 *
 * ```tsx
 * <SidebarProvider side="right">
 *   <SidebarLayout>
 *     <SidebarInset>{content}</SidebarInset>
 *     <Sidebar>{panel}</Sidebar>
 *   </SidebarLayout>
 * </SidebarProvider>
 * ```
 *
 * `SidebarProvider` deliberately does not do this itself: it is often mounted
 * higher than the row, above overlays or a toolbar, and forcing a flex context
 * there would move things that are not part of the row.
 *
 * Overlay mode takes the sidebar out of flow, so the wrapper is optional there.
 */
export const SidebarLayout = forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("tiptap-layout-with-sidebar", className)}
    {...props}
  />
))

SidebarLayout.displayName = "SidebarLayout"

/** The content region beside the sidebar. Pair with `SidebarLayout`. */
export const SidebarInset = forwardRef<
  HTMLElement,
  React.ComponentProps<"main">
>(({ className, ...props }, ref) => (
  <main ref={ref} className={cn("tiptap-main-content", className)} {...props} />
))

SidebarInset.displayName = "SidebarInset"

export interface SidebarBackdropProps extends React.ComponentProps<"div"> {
  /** Whether the backdrop is visible. */
  visible?: boolean
  /** Called when backdrop is clicked. */
  onClose?: () => void
}

export const SidebarBackdrop = forwardRef<HTMLDivElement, SidebarBackdropProps>(
  ({ className, visible, onClose, onClick, ...props }, ref) => {
    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
      onClick?.(e)
      onClose?.()
    }

    return (
      <div
        ref={ref}
        className={cn("tiptap-sidebar-backdrop", className)}
        data-visible={visible}
        onClick={handleClick}
        aria-hidden="true"
        {...props}
      />
    )
  }
)

SidebarBackdrop.displayName = "SidebarBackdrop"
