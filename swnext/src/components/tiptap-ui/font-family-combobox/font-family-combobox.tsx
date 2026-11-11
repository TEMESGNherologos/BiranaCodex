"use client"

import {
  forwardRef,
  Fragment,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

// --- Hooks ---
import { useComposedRef } from "@/hooks/use-composed-ref"

// --- Icons ---
import { CheckIcon } from "@/components/tiptap-icons/check-icon"
import { ChevronDownIcon } from "@/components/tiptap-icons/chevron-down-icon"

// --- UI Primitives ---
import type { ButtonProps } from "@/components/tiptap-ui-primitive/button"
import { Button } from "@/components/tiptap-ui-primitive/button"
import {
  Combobox,
  ComboboxItem,
  ComboboxList,
} from "@/components/tiptap-ui-primitive/combobox"
import {
  Menu,
  MenuButton,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
} from "@/components/tiptap-ui-primitive/menu"

// --- Fonts ---
import type {
  FontFamilyCategory,
  FontFamilyOption,
} from "./font-family-combobox-fonts"
import { defaultFontFamilyCategories } from "./font-family-combobox-fonts"

// --- Hook ---
import type { UseFontFamilyComboboxConfig } from "./use-font-family-combobox"
import { useFontFamilyCombobox } from "./use-font-family-combobox"

// --- Styles ---
import "./font-family-combobox.scss"
import { Input } from "@/components/tiptap-ui-primitive/input"

export interface FontFamilyComboboxProps
  extends Omit<ButtonProps, "type">, UseFontFamilyComboboxConfig {
  /**
   * Category groups to render, in order. Each font's `category` is matched
   * against a category `id`.
   * @default defaultFontFamilyCategories
   */
  categories?: FontFamilyCategory[]
  /**
   * Callback for when the picker opens or closes.
   */
  onOpenChange?: (isOpen: boolean) => void
}

interface FontComboboxItemProps {
  /** Font previewed; omit for the "use document default" option. */
  font?: FontFamilyOption
  title: string
  hint?: string
  isActive: boolean
  onSelect: () => void
}

function FontComboboxItem({
  font,
  title,
  hint,
  isActive,
  onSelect,
}: FontComboboxItemProps) {
  return (
    <MenuItem
      className="tiptap-font-combobox-item"
      focusOnHover
      // The menu owns selection; don't let the click fill the search input.
      setValueOnClick={false}
      // Expose the applied font to assistive tech. Ariakit only manages
      // aria-selected for multi-select comboboxes, so this won't conflict.
      aria-selected={isActive}
      onClick={onSelect}
      render={
        <Button variant="ghost" data-active-state={isActive ? "on" : "off"} />
      }
    >
      <span className="tiptap-font-combobox-item-content">
        <span
          className="tiptap-font-combobox-item-title"
          style={font ? { fontFamily: font.family } : undefined}
        >
          {title}
        </span>
        <span className="tiptap-font-combobox-item-hint">{hint}</span>
      </span>
      <CheckIcon className="tiptap-font-combobox-item-check" />
    </MenuItem>
  )
}

/**
 * Searchable, grouped font-family picker for a Tiptap editor toolbar.
 *
 * Built on Ariakit's menu-with-combobox composite (via the shared `Menu`
 * primitive): a `MenuButton` trigger, a `Combobox` search field, and fonts
 * grouped by category — each previewed in its own typeface and rendered as a
 * `MenuItem`/`ComboboxItem`. The portal + `placement="bottom-start"` anchor it
 * below the trigger; a controlled `open` plus an outside-pointerdown listener
 * make it dismiss when another (Radix) toolbar menu opens — Ariakit's
 * `hideOnInteractOutside` alone misses those, since Radix preventDefaults the
 * pointerdown. "Default font" unsets any inline font (see
 * `useFontFamilyCombobox`).
 */
export const FontFamilyCombobox = forwardRef<
  HTMLButtonElement,
  FontFamilyComboboxProps
>(
  (
    {
      editor: providedEditor,
      fonts: providedFonts,
      defaultFont: providedDefaultFont,
      categories = defaultFontFamilyCategories,
      hideWhenUnavailable = false,
      onOpenChange,
      ...buttonProps
    },
    ref
  ) => {
    const {
      isVisible,
      canToggle,
      isActive,
      defaultFont,
      activeFont,
      triggerLabel,
      selectFont,
      selectDefault,
      filterFonts,
    } = useFontFamilyCombobox({
      editor: providedEditor,
      fonts: providedFonts,
      defaultFont: providedDefaultFont,
      hideWhenUnavailable,
    })

    const [isOpen, setIsOpen] = useState<boolean>(false)
    const [search, setSearch] = useState<string>("")
    const deferredSearch = useDeferredValue(search)

    // Element refs (not class/attribute lookups) back the outside-dismiss check
    // below, so it stays correct even if class names or markup change.
    const triggerElementRef = useRef<HTMLButtonElement | null>(null)
    const composedTriggerRef = useComposedRef(triggerElementRef, ref)
    const contentRef = useRef<HTMLDivElement | null>(null)

    const handleOpenChange = useCallback(
      (open: boolean) => {
        setIsOpen(open)
        if (!open) setSearch("")
        onOpenChange?.(open)
      },
      [onOpenChange]
    )

    // Ariakit's hide-on-interact-outside doesn't fire for the sibling toolbar
    // dropdowns (they're Radix, which preventDefaults the pointerdown). Bridge
    // it: while open, close on any pointerdown outside the menu and its trigger
    // so opening another toolbar menu dismisses this one, like the others do.
    useEffect(() => {
      if (!isOpen) return
      const handlePointerDown = (event: PointerEvent) => {
        const target = event.target
        if (!(target instanceof Node)) return
        // Ignore interactions inside the (portaled) menu content or on the
        // trigger; anything else outside dismisses it.
        if (contentRef.current?.contains(target)) return
        if (triggerElementRef.current?.contains(target)) return
        handleOpenChange(false)
      }
      document.addEventListener("pointerdown", handlePointerDown, true)
      return () =>
        document.removeEventListener("pointerdown", handlePointerDown, true)
    }, [isOpen, handleOpenChange])

    const handleSelectFont = useCallback(
      (font: FontFamilyOption) => {
        selectFont(font)
        handleOpenChange(false)
      },
      [selectFont, handleOpenChange]
    )

    const handleSelectDefault = useCallback(() => {
      selectDefault()
      handleOpenChange(false)
    }, [selectDefault, handleOpenChange])

    // Keep the curated per-category order when browsing; only rank by
    // relevance once the user actually searches (logic lives in the hook).
    const filteredFonts = useMemo(
      () => filterFonts(deferredSearch),
      [filterFonts, deferredSearch]
    )

    const groups = useMemo(
      () =>
        categories
          .map((category) => ({
            category,
            fonts: filteredFonts.filter(
              (font) => font.category === category.id
            ),
          }))
          .filter((group) => group.fonts.length > 0),
      [categories, filteredFonts]
    )

    const query = deferredSearch.trim().toLowerCase()
    const showDefault =
      query === "" ||
      "default font".includes(query) ||
      defaultFont.label.toLowerCase().includes(query)

    const hasResults = showDefault || groups.length > 0

    if (!isVisible) {
      return null
    }

    return (
      <Menu
        open={isOpen}
        placement="bottom-start"
        value={search}
        onValueChange={setSearch}
        onOpenChange={handleOpenChange}
        trigger={
          <MenuButton
            render={
              <Button
                type="button"
                data-style="ghost"
                data-state={isOpen ? "open" : "closed"}
                // Disabled the data-active-state as its design intended
                // data-active-state={isActive ? "on" : "off"}
                disabled={!canToggle}
                data-disabled={!canToggle}
                aria-label="Select font family"
                tooltip="Font family"
                {...buttonProps}
                ref={composedTriggerRef}
                style={{ ...buttonProps.style, width: "7.25rem" }}
              >
                <span
                  className="tiptap-button-text"
                  style={{
                    textOverflow: "ellipsis",
                    width: "100%",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                >
                  {triggerLabel}
                </span>
                <ChevronDownIcon className="tiptap-button-dropdown-small" />
              </Button>
            }
          />
        }
      >
        <MenuContent
          ref={contentRef}
          portal
          aria-label="Fonts"
          className="tiptap-font-combobox-content"
          gutter={0}
        >
          <Combobox
            autoSelect
            placeholder="Search fonts"
            aria-label="Search fonts"
            render={<Input />}
            style={{ marginBottom: "0.375rem" }}
            className="tiptap-font-combobox-search"
          />

          <ComboboxList className="tiptap-font-combobox-list">
            {showDefault && (
              <MenuGroup>
                <MenuGroupLabel>Default</MenuGroupLabel>
                <FontComboboxItem
                  title="Default font"
                  hint={`Use document default (${defaultFont.label})`}
                  isActive={!isActive}
                  onSelect={handleSelectDefault}
                />
              </MenuGroup>
            )}

            {/* Divider only when both the default option and category
                groups are present — never dangling or leading. */}
            {showDefault && groups.length > 0 && <MenuSeparator />}

            {groups.map(({ category, fonts: categoryFonts }, index) => (
              <Fragment key={category.id}>
                <MenuGroup>
                  <MenuGroupLabel>{category.label}</MenuGroupLabel>
                  {categoryFonts.map((font) => (
                    <FontComboboxItem
                      key={font.value}
                      font={font}
                      title={font.label}
                      hint={font.hint}
                      isActive={isActive && activeFont?.value === font.value}
                      onSelect={() => handleSelectFont(font)}
                    />
                  ))}
                </MenuGroup>
                {/* Divider between groups, but not after the last one. */}
                {index < groups.length - 1 && <MenuSeparator />}
              </Fragment>
            ))}

            {/* Keep one inert item in the list when nothing matches. An empty
                Ariakit combobox list has no element to hold virtual focus, so it
                drops focus to <body> and the popover dismisses mid-typing. This
                placeholder anchors focus (autoSelect lands on it) and serves as
                the "no results" message; it selects nothing and never closes. */}
            {!hasResults && (
              <ComboboxItem
                className="tiptap-font-combobox-empty"
                hideOnClick={false}
                setValueOnClick={false}
              >
                No fonts found
              </ComboboxItem>
            )}
          </ComboboxList>
        </MenuContent>
      </Menu>
    )
  }
)

FontFamilyCombobox.displayName = "FontFamilyCombobox"

export default FontFamilyCombobox
