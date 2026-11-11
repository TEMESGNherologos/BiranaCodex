import { useDeferredValue, useMemo } from "react"

import type { Editor } from "@tiptap/react"
import { useStoreState } from "@ariakit/react"
import { matchSorter } from "match-sorter"

import { CheckIcon } from "@/components/tiptap-icons/check-icon"
import { LinkIcon } from "@/components/tiptap-icons/link-icon"
import { OrientationLandscapeIcon } from "@/components/tiptap-icons/orientation-landscape-icon"
import { OrientationPortraitIcon } from "@/components/tiptap-icons/orientation-portrait-icon"

import {
  formatDimension,
  PAGE_BACKGROUND_COLORS,
  PAGE_SIZES,
  UNITS,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-utils"

import { Button } from "@/components/tiptap-ui-primitive/button"
import {
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxPopover,
  ComboboxProvider,
} from "@/components/tiptap-ui-primitive/combobox"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/tiptap-ui-primitive/input-group"
import { Label } from "@/components/tiptap-ui-primitive/label"
import { Separator } from "@/components/tiptap-ui-primitive/separator"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/tiptap-ui-primitive/select"
import { useDocumentSettings } from "./use-document-settings"
import { SettingsGroup, SettingsPanel } from "./settings-panel"
import type { ComboboxStore } from "@ariakit/react"
import { ButtonGroup } from "@/components/tiptap-ui-primitive/button-group"

// ─── Combobox with active-item pinning ──────────────────────────────────────

interface PinnedComboboxProps<T extends { id: string; label: string }> {
  store: ComboboxStore
  placeholder: string
  label: string
  name: string
  items: readonly T[]
  activeId: string | undefined
  onSelect: (id: T["id"]) => void
  renderSubtitle?: (item: T) => React.ReactNode
  isDisabled?: (item: T) => boolean
}

function PinnedCombobox<T extends { id: string; label: string }>({
  store,
  placeholder,
  label,
  name,
  items,
  activeId,
  onSelect,
  renderSubtitle,
  isDisabled,
}: PinnedComboboxProps<T>) {
  const search = useStoreState(store, "value")
  const deferred = useDeferredValue(search)
  const filtered = useMemo(
    () => matchSorter(items, deferred, { keys: ["label"] }),
    [items, deferred]
  )

  const activeItem = items.find((i) => i.id === activeId)
  const pinnedVisible = activeItem && filtered.some((i) => i.id === activeId)
  const rest = filtered.filter((i) => i.id !== activeId)

  return (
    <ComboboxProvider store={store} resetValueOnHide={false}>
      <ComboboxLabel
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          padding: 0,
          margin: "-1px",
          overflow: "hidden",
          clip: "rect(0, 0, 0, 0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        {label}
      </ComboboxLabel>
      <ComboboxInput aria-label={label} name={name} placeholder={placeholder} />
      <ComboboxPopover>
        <ComboboxList>
          {filtered.length === 0 ? (
            <div className="tiptap-document-size-no-results">
              No results found
            </div>
          ) : (
            <>
              {pinnedVisible && activeItem && (
                <>
                  <ComboboxItem
                    value={activeItem.label}
                    data-active-state="on"
                    onClick={() => onSelect(activeItem.id)}
                    focusOnHover
                    className="tiptap-document-size-item"
                  >
                    <div className="tiptap-document-size-item-content">
                      <span className="tiptap-document-size-item-title">
                        {activeItem.label}
                      </span>
                      {renderSubtitle?.(activeItem)}
                    </div>
                    <CheckIcon className="tiptap-document-size-item-check" />
                  </ComboboxItem>
                  {rest.length > 0 && <Separator orientation="horizontal" />}
                </>
              )}
              {rest.map((item) => (
                <ComboboxItem
                  key={item.id}
                  value={item.label}
                  onClick={() => onSelect(item.id)}
                  disabled={isDisabled?.(item)}
                  focusOnHover
                  className="tiptap-document-size-item"
                >
                  <div className="tiptap-document-size-item-content">
                    <span className="tiptap-document-size-item-title">
                      {item.label}
                    </span>
                    {renderSubtitle?.(item)}
                  </div>
                </ComboboxItem>
              ))}
            </>
          )}
        </ComboboxList>
      </ComboboxPopover>
    </ComboboxProvider>
  )
}

// ─── Main component ──────────────────────────────────────────────────────────

const MARGIN_KEYS = ["top", "bottom", "left", "right"] as const

export function PageDocxDocumentSettingsContent({
  editor,
}: {
  editor: Editor | null
}) {
  const {
    settings,
    dimensionInputs,
    marginInputs,
    pageGapInput,
    currentSize,
    currentUnit,
    pageSizeStore,
    unitStore,
    handlers: {
      handlePageSizeChange,
      handleUnitChange,
      handleOrientationChange,
      handleDimensionChange,
      handleMarginChange,
      handleToggleMarginsLinked,
      handlePageColorChange,
      handlePageGapChange,
    },
  } = useDocumentSettings(editor)

  return (
    <SettingsPanel>
      {/* ── Page format ────────────────────────────────────────────────── */}
      <SettingsGroup label="Page format">
        <div className="tiptap-document-field-grid">
          <div className="tiptap-document-field">
            <PinnedCombobox
              store={pageSizeStore}
              label="Paper size"
              name="paper-size"
              placeholder={currentSize?.label ?? "Select page size"}
              items={PAGE_SIZES}
              activeId={settings.pageSize}
              onSelect={handlePageSizeChange}
              renderSubtitle={(size) =>
                size.id !== "custom" ? (
                  <span className="tiptap-document-size-item-subtitle">
                    ({formatDimension(size.widthCm, settings.unit)}{" "}
                    {settings.unit} x{" "}
                    {formatDimension(size.heightCm, settings.unit)}{" "}
                    {settings.unit})
                  </span>
                ) : null
              }
              isDisabled={(size) =>
                size.id !== "custom" &&
                settings.orientation === "landscape" &&
                size.heightCm > size.widthCm
              }
            />
          </div>

          <div className="tiptap-document-field">
            <PinnedCombobox
              store={unitStore}
              label="Unit"
              name="unit"
              placeholder={currentUnit?.label ?? "Unit"}
              items={UNITS}
              activeId={settings.unit}
              onSelect={handleUnitChange}
            />
          </div>
        </div>

        <div className="tiptap-document-field-grid">
          {(["width", "height"] as const).map((dim) => (
            <div key={dim} className="tiptap-document-field">
              <Label htmlFor={`page-${dim}`}>
                {dim.charAt(0).toUpperCase() + dim.slice(1)}
              </Label>
              <InputGroup>
                <InputGroupInput
                  id={`page-${dim}`}
                  name={`page-${dim}`}
                  type="number"
                  min="1"
                  step="0.1"
                  value={dimensionInputs[dim]}
                  onChange={(e) => handleDimensionChange(dim, e.target.value)}
                />
                <InputGroupAddon align="inline-end">
                  {settings.unit}
                </InputGroupAddon>
              </InputGroup>
            </div>
          ))}
        </div>

        <div className="tiptap-document-field">
          <Label>Orientation</Label>
          <ButtonGroup>
            {(
              [
                { value: "portrait", Icon: OrientationPortraitIcon },
                { value: "landscape", Icon: OrientationLandscapeIcon },
              ] as const
            ).map(({ value, Icon }) => (
              <ButtonGroup key={value}>
                <Button
                  variant="ghost"
                  data-active-state={
                    settings.orientation === value ? "on" : "off"
                  }
                  onClick={() => handleOrientationChange(value)}
                  aria-label={value.charAt(0).toUpperCase() + value.slice(1)}
                  tooltip={value.charAt(0).toUpperCase() + value.slice(1)}
                >
                  <Icon className="tiptap-button-icon" />
                </Button>
              </ButtonGroup>
            ))}
          </ButtonGroup>
        </div>
      </SettingsGroup>

      {/* ── Page margins ──────────────────────────────────────────────── */}
      <SettingsGroup label="Page margins">
        <div className="tiptap-document-field-grid">
          {MARGIN_KEYS.map((key) => (
            <div key={key} className="tiptap-document-field">
              <Label htmlFor={`margin-${key}`}>
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </Label>
              <InputGroup>
                <InputGroupInput
                  id={`margin-${key}`}
                  name={`margin-${key}`}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={marginInputs[key]}
                  onChange={(e) => handleMarginChange(key, e.target.value)}
                />
                <InputGroupAddon align="inline-end">
                  {settings.unit}
                </InputGroupAddon>
              </InputGroup>
            </div>
          ))}
        </div>

        <div className="tiptap-document-field">
          <ButtonGroup>
            <Button
              variant="ghost"
              onClick={handleToggleMarginsLinked}
              data-active-state={settings.marginsLinked ? "on" : "off"}
              aria-label={
                settings.marginsLinked
                  ? "Detach margin sync"
                  : "Link margins together"
              }
              tooltip={
                settings.marginsLinked
                  ? "Detach margin sync"
                  : "Link margins together"
              }
            >
              <LinkIcon className="tiptap-button-icon" />
            </Button>
          </ButtonGroup>
        </div>
      </SettingsGroup>

      {/* ── Page styling ──────────────────────────────────────────────── */}
      <SettingsGroup label="Page styling">
        <div className="tiptap-document-field">
          <Label htmlFor="page-gap">Page gap</Label>
          <InputGroup>
            <InputGroupInput
              id="page-gap"
              name="page-gap"
              type="number"
              min="1"
              step="1"
              value={pageGapInput}
              onChange={(e) => handlePageGapChange(e.target.value)}
            />
            <InputGroupAddon align="inline-end">px</InputGroupAddon>
          </InputGroup>
        </div>

        <div className="tiptap-document-field">
          <Label htmlFor="page-color">Background color</Label>
          <Select
            modal={false}
            name="page-color"
            items={PAGE_BACKGROUND_COLORS}
            value={
              settings.pageColor === "transparent" ? null : settings.pageColor
            }
            onValueChange={(value) =>
              handlePageColorChange((value ?? "transparent") as string)
            }
          >
            <SelectTrigger id="page-color" style={{ width: "100%" }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {PAGE_BACKGROUND_COLORS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    <span
                      className="page-docx-document-bg-color-indicator"
                      style={
                        {
                          "--page-docx-document-bg-color-indicator":
                            item.value === null ? "transparent" : item.value,
                        } as React.CSSProperties
                      }
                    />
                    <span>{item.label}</span>
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </SettingsGroup>
    </SettingsPanel>
  )
}
