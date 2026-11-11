"use client"

import { useCallback, useId, useState } from "react"

// --- Hooks ---
import { useRovingFocus } from "@/hooks/use-roving-focus"
import { useTiptapEditor } from "@/hooks/use-tiptap-editor"
import { cn } from "@/lib/tiptap-utils"

// --- Icons ---
import { ChevronDownIcon } from "@/components/tiptap-icons/chevron-down-icon"
import { CheckIcon } from "@/components/tiptap-icons/check-icon"

// --- UI Primitives ---
import type { ButtonProps } from "@/components/tiptap-ui-primitive/button"
import { Button } from "@/components/tiptap-ui-primitive/button"
import { Badge } from "@/components/tiptap-ui-primitive/badge"
import { ButtonGroup } from "@/components/tiptap-ui-primitive/button-group"
import { Card, CardBody } from "@/components/tiptap-ui-primitive/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/tiptap-ui-primitive/input-group"
import { Label } from "@/components/tiptap-ui-primitive/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/tiptap-ui-primitive/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/tiptap-ui-primitive/dropdown-menu"
import { Separator } from "@/components/tiptap-ui-primitive/separator"
import { Switch } from "@/components/tiptap-ui-primitive/switch"

// --- Hook & Types ---
import type {
  LineSpacingPreset,
  SpacingUnit,
} from "./use-line-spacing-dropdown-menu"
import {
  DEFAULT_ADD_SPACING_PX,
  DEFAULT_EXACT_LINE_HEIGHT_PX,
  DEFAULT_RELATIVE_LINE_HEIGHT,
  useLineSpacingDropdownMenu,
  type UseLineSpacingDropdownMenuConfig,
} from "./use-line-spacing-dropdown-menu"

// --- Styles ---
import "./line-spacing-dropdown-menu.scss"

export interface LineSpacingDropdownMenuProps
  extends Omit<ButtonProps, "type">, UseLineSpacingDropdownMenuConfig {
  /** Callback fired when the popover opens or closes. */
  onOpenChange?: (isOpen: boolean) => void
  /** Forwarded to the popover content. */
  popoverClassName?: string
  /**
   * Units available in the custom line-height picker.
   * @default ["relative", "px"]
   */
  allowedUnits?: readonly SpacingUnit[]
  /** Forwarded to the trigger button. */
  ref?: React.Ref<HTMLButtonElement>
}

const DEFAULT_ALLOWED_UNITS: readonly SpacingUnit[] = ["relative", "px"]

/** Line-spacing unit options for the unit picker, in display order. */
const UNIT_OPTIONS: { unit: SpacingUnit; label: string }[] = [
  { unit: "relative", label: "relative (1 = single)" },
  { unit: "px", label: "px (exact)" },
]

const UNIT_SHORT_LABELS: Record<SpacingUnit, string> = {
  relative: "x",
  px: "px",
}

/** Keeps caller-provided units valid, unique, and in the component's display order. */
function normalizeAllowedUnits(
  allowedUnits?: readonly SpacingUnit[]
): readonly SpacingUnit[] {
  if (!allowedUnits) return DEFAULT_ALLOWED_UNITS

  const units = DEFAULT_ALLOWED_UNITS.filter((unit) =>
    allowedUnits.includes(unit)
  )
  return units.length > 0 ? units : DEFAULT_ALLOWED_UNITS
}

function getVisibleUnitOptions(unitOptions: readonly SpacingUnit[]) {
  const unitOptionSet = new Set(unitOptions)
  const visibleOptions: typeof UNIT_OPTIONS = []

  for (const option of UNIT_OPTIONS) {
    if (unitOptionSet.has(option.unit)) {
      visibleOptions.push(option)
    }
  }

  return visibleOptions
}

function commitOnEnter(
  event: React.KeyboardEvent<HTMLInputElement>,
  commit: () => void
) {
  if (event.key !== "Enter") return
  event.preventDefault()
  commit()
}

/** Returns the current unit when allowed, otherwise the first allowed unit. */
function getEffectiveUnit(
  unit: SpacingUnit,
  allowedUnits: readonly SpacingUnit[]
): SpacingUnit {
  return allowedUnits.includes(unit) ? unit : (allowedUnits[0] ?? "relative")
}

/** The sensible default line-height value for a given unit. */
function defaultForUnit(unit: SpacingUnit): number {
  return unit === "px"
    ? DEFAULT_EXACT_LINE_HEIGHT_PX
    : DEFAULT_RELATIVE_LINE_HEIGHT
}

/** Formats a numeric value for display in a text input ("" for null). */
function toInput(value: number | null): string {
  return value == null ? "" : String(value)
}

/** Parses empty input as a reset, finite numeric input as a value, and rejects invalid text. */
function parseNumericInput(
  text: string,
  options: { min?: number; minExclusive?: boolean } = {}
): number | null | undefined {
  const trimmed = text.trim()
  if (!trimmed) return null

  const value = Number(trimmed)
  if (!Number.isFinite(value)) return undefined

  const { min, minExclusive = false } = options
  if (min != null && (minExclusive ? value <= min : value < min)) {
    return undefined
  }

  return value
}

/**
 * Mirrors a committed editor value into local, editable text state. The text
 * tracks the user's edits, but resets to the committed value whenever that
 * value changes underneath (e.g. the selection moves to a differently-spaced
 * block). This adjusts state during render rather than syncing via an Effect.
 * @see https://react.dev/learn/you-might-not-need-an-effect
 */
function useMirroredText(
  committed: number | null
): [string, React.Dispatch<React.SetStateAction<string>>] {
  const [text, setText] = useState(() => toInput(committed))
  const [prevCommitted, setPrevCommitted] = useState(committed)

  if (committed !== prevCommitted) {
    setPrevCommitted(committed)
    setText(toInput(committed))
  }

  return [text, setText]
}

/**
 * A standalone "Line & paragraph spacing" control for a Tiptap editor whose
 * paragraph/heading nodes carry line-spacing attributes (e.g. ConvertKit).
 * Presets and add/remove-space act
 * on the current selection; the "Custom spacing" toggle reveals exact line
 * spacing (relative or px) and paragraph spacing before/after.
 *
 * For custom UIs, use the `useLineSpacingDropdownMenu` hook directly.
 */
export function LineSpacingDropdownMenu({
  editor: providedEditor,
  hideWhenUnavailable = false,
  onOpenChange,
  popoverClassName,
  allowedUnits,
  ref,
  ...buttonProps
}: LineSpacingDropdownMenuProps) {
  const { editor } = useTiptapEditor(providedEditor)
  const {
    isVisible,
    canApply,
    isActive,
    unit,
    lineHeight,
    spacingBefore,
    spacingAfter,
    activePreset,
    presets,
    setLineSpacing,
    setSpacingBefore,
    setSpacingAfter,
    Icon,
  } = useLineSpacingDropdownMenu({ editor, hideWhenUnavailable })

  const unitOptions = normalizeAllowedUnits(allowedUnits)
  const effectiveUnit = getEffectiveUnit(unit, unitOptions)
  const activeLineHeightPreset =
    activePreset ??
    (effectiveUnit === "relative" && lineHeight == null
      ? DEFAULT_RELATIVE_LINE_HEIGHT
      : null)

  const [open, setOpen] = useState(false)
  const [customMode, setCustomMode] = useState(false)

  // Local input mirrors of the committed editor values; they reset when the
  // committed value changes (see useMirroredText above).
  const [lineHeightText, setLineHeightText] = useMirroredText(lineHeight)
  const [beforeText, setBeforeText] = useMirroredText(spacingBefore)
  const [afterText, setAfterText] = useMirroredText(spacingAfter)

  const customSpacingId = useId()
  const beforeId = useId()
  const afterId = useId()

  // Roving-focus arrow-key navigation over the preset rows; Enter/Space then
  // activate the focused row natively. Disabled in custom mode, where the inputs
  // are reached with Tab. `activeIndex` (-1 = none) drives the visible highlight.
  const {
    activeIndex,
    onKeyDown: handleContentKeyDown,
    reset: resetActiveIndex,
  } = useRovingFocus({ enabled: !customMode })

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!editor || !canApply) return
      if (next) {
        resetActiveIndex()
        // Open in whichever mode reflects the current block's spacing.
        const hasCustomLineHeight =
          effectiveUnit === "px" || (lineHeight != null && activePreset == null)
        setCustomMode(
          hasCustomLineHeight || spacingBefore != null || spacingAfter != null
        )
      }
      setOpen(next)
      onOpenChange?.(next)
    },
    [
      editor,
      canApply,
      effectiveUnit,
      lineHeight,
      activePreset,
      spacingBefore,
      spacingAfter,
      onOpenChange,
      resetActiveIndex,
    ]
  )

  const handleUnitChange = useCallback(
    (next: SpacingUnit) => {
      if (!unitOptions.includes(next) || next === effectiveUnit) return
      // A relative multiplier and a pixel length aren't comparable, so seed
      // the new unit's sensible default rather than reinterpreting the old
      // number (e.g. avoid turning "1.5" relative into "1.5px").
      const seeded = defaultForUnit(next)
      setLineHeightText(String(seeded))
      setLineSpacing(seeded, next)
    },
    [effectiveUnit, setLineSpacing, setLineHeightText, unitOptions]
  )

  const commitLineHeight = useCallback(
    (text: string) => {
      const value = parseNumericInput(text, { min: 0, minExclusive: true })
      if (value === undefined) {
        setLineHeightText(toInput(lineHeight))
        return
      }

      setLineHeightText(toInput(value))
      setLineSpacing(value, effectiveUnit)
    },
    [effectiveUnit, lineHeight, setLineHeightText, setLineSpacing]
  )

  const commitSpacingBefore = useCallback(
    (text: string) => {
      const value = parseNumericInput(text, { min: 0 })
      if (value === undefined) {
        setBeforeText(toInput(spacingBefore))
        return
      }

      setBeforeText(toInput(value))
      setSpacingBefore(value)
    },
    [setBeforeText, setSpacingBefore, spacingBefore]
  )

  const commitSpacingAfter = useCallback(
    (text: string) => {
      const value = parseNumericInput(text, { min: 0 })
      if (value === undefined) {
        setAfterText(toInput(spacingAfter))
        return
      }

      setAfterText(toInput(value))
      setSpacingAfter(value)
    },
    [setAfterText, setSpacingAfter, spacingAfter]
  )

  if (!isVisible) return null

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          data-style="ghost"
          data-active-state={isActive ? "on" : "off"}
          role="button"
          tabIndex={-1}
          disabled={!canApply}
          data-disabled={!canApply}
          aria-label="Line and paragraph spacing"
          tooltip="Line spacing"
          {...buttonProps}
          ref={ref}
        >
          <Icon className="tiptap-button-icon" />
          <ChevronDownIcon className="tiptap-button-dropdown-small" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className={cn("line-spacing-popover", popoverClassName)}
        onKeyDown={handleContentKeyDown}
        collisionPadding={4}
      >
        <Card tabIndex={0}>
          <CardBody>
            <div className="line-spacing__header">
              <Label htmlFor={customSpacingId}>Custom spacing</Label>
              <Switch
                checked={customMode}
                onCheckedChange={(checked) => {
                  setCustomMode(checked)
                  resetActiveIndex()
                }}
                aria-label="Toggle custom spacing"
                id={customSpacingId}
              />
            </div>

            <Separator orientation="horizontal" />

            {customMode ? (
              <CustomSpacingPanel
                unit={effectiveUnit}
                unitOptions={unitOptions}
                lineHeightText={lineHeightText}
                beforeText={beforeText}
                afterText={afterText}
                beforeId={beforeId}
                afterId={afterId}
                onLineHeightChange={setLineHeightText}
                onBeforeChange={setBeforeText}
                onAfterChange={setAfterText}
                onLineHeightCommit={commitLineHeight}
                onBeforeCommit={commitSpacingBefore}
                onAfterCommit={commitSpacingAfter}
                onUnitChange={handleUnitChange}
              />
            ) : (
              <PresetsPanel
                presets={presets}
                activePreset={activeLineHeightPreset}
                spacingBefore={spacingBefore}
                spacingAfter={spacingAfter}
                selectedIndex={activeIndex}
                onSelectPreset={(value) => setLineSpacing(value, "relative")}
                onSetBefore={setSpacingBefore}
                onSetAfter={setSpacingAfter}
              />
            )}
          </CardBody>
        </Card>
      </PopoverContent>
    </Popover>
  )
}

/**
 * The "Custom spacing" panel: exact line spacing (relative or px) plus
 * paragraph spacing before/after. Inputs are controlled mirrors of the
 * committed editor values.
 */
function CustomSpacingPanel({
  unit,
  unitOptions,
  lineHeightText,
  beforeText,
  afterText,
  beforeId,
  afterId,
  onLineHeightChange,
  onBeforeChange,
  onAfterChange,
  onLineHeightCommit,
  onBeforeCommit,
  onAfterCommit,
  onUnitChange,
}: {
  unit: SpacingUnit
  unitOptions: readonly SpacingUnit[]
  lineHeightText: string
  beforeText: string
  afterText: string
  beforeId: string
  afterId: string
  onLineHeightChange: (value: string) => void
  onBeforeChange: (value: string) => void
  onAfterChange: (value: string) => void
  onLineHeightCommit: (value: string) => void
  onBeforeCommit: (value: string) => void
  onAfterCommit: (value: string) => void
  onUnitChange: (unit: SpacingUnit) => void
}) {
  const visibleUnitOptions = getVisibleUnitOptions(unitOptions)

  return (
    <div className="tiptap-control-panel">
      <div className="tiptap-control-panel-group">
        <div className="tiptap-control-panel-group-label">Line spacing</div>
        <div className="tiptap-control-panel-group-content">
          <InputGroup>
            <InputGroupInput
              aria-label="Line spacing value"
              inputMode="decimal"
              value={lineHeightText}
              placeholder={String(defaultForUnit(unit))}
              onChange={(e) => onLineHeightChange(e.target.value)}
              onBlur={() => onLineHeightCommit(lineHeightText)}
              onKeyDown={(e) =>
                commitOnEnter(e, () => onLineHeightCommit(lineHeightText))
              }
            />
            <InputGroupAddon align="inline-end">
              {unitOptions.length > 1 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <InputGroupButton
                      data-style="ghost"
                      aria-label="Line spacing unit"
                    >
                      <span className="tiptap-button-text">
                        {unit === "px" ? "px" : "relative"}
                      </span>
                      <ChevronDownIcon className="tiptap-button-dropdown-small" />
                    </InputGroupButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="line-spacing-unit-menu"
                  >
                    <DropdownMenuGroup>
                      {visibleUnitOptions.map((option) => {
                        const isActive = option.unit === unit

                        return (
                          <DropdownMenuItem key={option.unit} asChild>
                            <Button
                              variant="ghost"
                              data-active-state={isActive ? "on" : "off"}
                              onClick={() => onUnitChange(option.unit)}
                            >
                              <span className="tiptap-button-text">
                                {option.label}
                              </span>
                              {isActive && (
                                <CheckIcon className="tiptap-button-icon tiptap-item-check" />
                              )}
                            </Button>
                          </DropdownMenuItem>
                        )
                      })}
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                UNIT_SHORT_LABELS[unit]
              )}
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>

      <div className="tiptap-control-panel-group">
        <div className="tiptap-control-panel-group-label">
          Paragraph spacing
        </div>
        <div className="tiptap-control-panel-group-content">
          <div className="tiptap-field-grid">
            <div className="tiptap-field">
              <Label htmlFor={beforeId}>Before</Label>
              <InputGroup>
                <InputGroupInput
                  id={beforeId}
                  inputMode="numeric"
                  value={beforeText}
                  placeholder="0"
                  onChange={(e) => onBeforeChange(e.target.value)}
                  onBlur={() => onBeforeCommit(beforeText)}
                  onKeyDown={(e) =>
                    commitOnEnter(e, () => onBeforeCommit(beforeText))
                  }
                />
                <InputGroupAddon align="inline-end">px</InputGroupAddon>
              </InputGroup>
            </div>

            <div className="tiptap-field">
              <Label htmlFor={afterId}>After</Label>
              <InputGroup>
                <InputGroupInput
                  id={afterId}
                  inputMode="numeric"
                  value={afterText}
                  placeholder="0"
                  onChange={(e) => onAfterChange(e.target.value)}
                  onBlur={() => onAfterCommit(afterText)}
                  onKeyDown={(e) =>
                    commitOnEnter(e, () => onAfterCommit(afterText))
                  }
                />
                <InputGroupAddon align="inline-end">px</InputGroupAddon>
              </InputGroup>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/** The preset list plus the add/remove paragraph-spacing rows. */
function PresetsPanel({
  presets,
  activePreset,
  spacingBefore,
  spacingAfter,
  selectedIndex,
  onSelectPreset,
  onSetBefore,
  onSetAfter,
}: {
  presets: LineSpacingPreset[]
  activePreset: number | null
  spacingBefore: number | null
  spacingAfter: number | null
  selectedIndex: number | undefined
  onSelectPreset: (value: number) => void
  onSetBefore: (value: number | null) => void
  onSetAfter: (value: number | null) => void
}) {
  return (
    <>
      <ButtonGroup orientation="vertical">
        {presets.map((preset, index) => {
          const isActive = activePreset === preset.value

          return (
            <ButtonGroup key={preset.value}>
              <Button
                data-style="ghost"
                data-active-state={isActive ? "on" : "off"}
                role="menuitem"
                tabIndex={index === selectedIndex ? 0 : -1}
                data-highlighted={index === selectedIndex}
                onClick={() => onSelectPreset(preset.value)}
              >
                <span className="tiptap-button-text">{preset.label}</span>
                {isActive && (
                  <CheckIcon className="tiptap-button-icon tiptap-item-check" />
                )}
              </Button>
            </ButtonGroup>
          )
        })}
      </ButtonGroup>

      <Separator orientation="horizontal" />

      <SpacingToggleButton
        side="before"
        value={spacingBefore}
        index={presets.length}
        selectedIndex={selectedIndex}
        onAdd={() => onSetBefore(DEFAULT_ADD_SPACING_PX)}
        onRemove={() => onSetBefore(null)}
      />
      <SpacingToggleButton
        side="after"
        value={spacingAfter}
        index={presets.length + 1}
        selectedIndex={selectedIndex}
        onAdd={() => onSetAfter(DEFAULT_ADD_SPACING_PX)}
        onRemove={() => onSetAfter(null)}
      />
    </>
  )
}

/** A single "Add / Remove space before|after" row in preset mode. */
function SpacingToggleButton({
  side,
  value,
  index,
  selectedIndex,
  onAdd,
  onRemove,
}: {
  side: "before" | "after"
  value: number | null
  index: number
  selectedIndex: number | undefined
  onAdd: () => void
  onRemove: () => void
}) {
  const hasSpacing = value != null
  return (
    <Button
      data-style="ghost"
      role="menuitem"
      tabIndex={index === selectedIndex ? 0 : -1}
      data-highlighted={index === selectedIndex}
      onClick={hasSpacing ? onRemove : onAdd}
    >
      <span className="tiptap-button-text">
        {hasSpacing ? `Remove spacing ${side}` : `Add spacing ${side}`}
      </span>
      {hasSpacing && <Badge variant="gray">{value}px</Badge>}
    </Button>
  )
}

export default LineSpacingDropdownMenu
