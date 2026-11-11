"use client"

import type { Editor } from "@tiptap/react"

// Primitive UI Components
import { Button } from "@/components/tiptap-ui-primitive/button"
import { Spacer } from "@/components/tiptap-ui-primitive/spacer"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuGroup,
  MenuGroupLabel,
  MenuButton,
} from "@/components/tiptap-ui-primitive/menu"
import { ComboboxList } from "@/components/tiptap-ui-primitive/combobox"
import { Separator } from "@/components/tiptap-ui-primitive/separator"

// Tiptap UI
import {
  TEXT_COLORS,
  useColorText,
} from "@/components/tiptap-ui/color-text-button"
import {
  HIGHLIGHT_COLORS,
  canColorHighlight,
  useColorHighlight,
} from "@/components/tiptap-ui/color-highlight-button"
import type {
  ColorValueResolver,
  RecentColor,
} from "@/components/tiptap-ui/color-text-popover"
import {
  getColorByValue,
  useColorValueResolver,
  useRecentColors,
} from "@/components/tiptap-ui/color-text-popover"

// Icons
import { PaintBucketIcon } from "@/components/tiptap-icons/paint-bucket-icon"
import { ChevronRightIcon } from "@/components/tiptap-icons/chevron-right-icon"
import { TextColorSmallIcon } from "@/components/tiptap-icons/text-color-small-icon"
import { useTiptapEditor } from "@/hooks/use-tiptap-editor"
import { isMarkInSchema } from "@/lib/tiptap-utils"

interface ColorMenuItemProps {
  editor?: Editor | null
  color: { value: string; label: string }
  resolveColorValue?: ColorValueResolver
}

const TextColorMenuItem: React.FC<ColorMenuItemProps> = ({
  editor,
  color,
  resolveColorValue,
}) => {
  const { addRecentColor } = useRecentColors()
  const resolver = useColorValueResolver(resolveColorValue)
  const { isActive, handleColorText, label } = useColorText({
    editor,
    label: color.label,
    textColor:
      resolver?.({ type: "text", label: color.label, value: color.value }) ??
      color.value,
    // Recent colors keep the palette value, as the popover does.
    onApplied: ({ label }) =>
      addRecentColor({ type: "text", label, value: color.value }),
  })

  return (
    <MenuItem
      render={
        <Button variant="ghost" data-active-state={isActive ? "on" : "off"} />
      }
      onClick={handleColorText}
    >
      <span className="tiptap-button-color-text" style={{ color: color.value }}>
        <TextColorSmallIcon
          className="tiptap-button-icon"
          style={{ color: color.value, flexGrow: 1 }}
        />
      </span>
      <span className="tiptap-button-text">{label}</span>
    </MenuItem>
  )
}

const HighlightColorMenuItem: React.FC<ColorMenuItemProps> = ({
  editor,
  color,
  resolveColorValue,
}) => {
  const { addRecentColor } = useRecentColors()
  const resolver = useColorValueResolver(resolveColorValue)
  const { isActive, handleColorHighlight, label } = useColorHighlight({
    editor,
    label: color.label,
    highlightColor:
      resolver?.({
        type: "highlight",
        label: color.label,
        value: color.value,
      }) ?? color.value,
    mode: "node",
    onApplied: ({ label }) =>
      addRecentColor({ type: "highlight", label, value: color.value }),
  })

  return (
    <MenuItem
      render={
        <Button variant="ghost" data-active-state={isActive ? "on" : "off"} />
      }
      onClick={handleColorHighlight}
    >
      <span
        className="tiptap-button-highlight"
        style={{ "--highlight-color": color.value } as React.CSSProperties}
      />
      <span className="tiptap-button-text">{label}</span>
    </MenuItem>
  )
}

const RecentColorMenuItem: React.FC<{
  editor?: Editor | null
  colorObj: RecentColor
  resolveColorValue?: ColorValueResolver
}> = ({ editor, colorObj, resolveColorValue }) => {
  const colorSet = colorObj.type === "text" ? TEXT_COLORS : HIGHLIGHT_COLORS
  const color = getColorByValue(colorObj.value, colorSet)

  const ColorComponent =
    colorObj.type === "text" ? TextColorMenuItem : HighlightColorMenuItem

  return (
    <ColorComponent
      editor={editor}
      color={color}
      resolveColorValue={resolveColorValue}
    />
  )
}

export interface ColorMenuProps {
  editor?: Editor | null
  /**
   * Maps a palette color to the value written into the document. Falls back
   * to the nearest `ColorValueResolverContext`, then to the palette value.
   */
  resolveColorValue?: ColorValueResolver
  /**
   * Custom trigger component. If not provided, uses default paint bucket button.
   */
  trigger?: React.ReactNode
  /**
   * Label for the color menu trigger
   * @default "Color"
   */
  label?: string
  /**
   * Menu placement relative to trigger
   * @default "right"
   */
  placement?: React.ComponentProps<typeof Menu>["placement"]
}

/**
 * Reusable color menu component that provides text and highlight color options.
 * Includes recent colors, text colors, and highlight colors sections.
 */
export const ColorMenu: React.FC<ColorMenuProps> = ({
  editor: providedEditor,
  resolveColorValue,
  trigger,
  label = "Color",
  placement = "right",
}) => {
  const { editor } = useTiptapEditor(providedEditor)
  const { recentColors, isInitialized } = useRecentColors()

  const hasColorActions: boolean =
    (isMarkInSchema("textStyle", editor) &&
      !!editor?.can().setMark("textStyle")) ||
    (isMarkInSchema("highlight", editor) &&
      !!editor?.can().setMark("highlight")) ||
    // Guarded helper: toggleNodeBackgroundColor is undefined (and throws when
    // called) if the nodeBackground extension isn't registered.
    canColorHighlight(editor, "node") ||
    false

  if (!editor || !hasColorActions) {
    return null
  }

  const defaultTrigger = (
    <MenuItem
      render={
        <MenuButton
          render={
            <Button variant="ghost">
              <PaintBucketIcon className="tiptap-button-icon" />
              <span className="tiptap-button-text">{label}</span>
              <Spacer />
              <ChevronRightIcon className="tiptap-button-icon" />
            </Button>
          }
        />
      }
    />
  )

  return (
    <Menu placement={placement} trigger={trigger || defaultTrigger}>
      <MenuContent portal>
        <ComboboxList>
          {/* Recent Colors */}
          {isInitialized && recentColors.length > 0 && (
            <MenuGroup>
              <MenuGroupLabel>Recent colors</MenuGroupLabel>
              {recentColors.map((colorObj) => (
                <RecentColorMenuItem
                  key={colorObj.value}
                  editor={editor}
                  colorObj={colorObj}
                  resolveColorValue={resolveColorValue}
                />
              ))}
              <Separator orientation="horizontal" />
            </MenuGroup>
          )}

          {/* Text Colors */}
          <MenuGroup>
            <MenuGroupLabel>Text color</MenuGroupLabel>
            {TEXT_COLORS.map((textColor) => (
              <TextColorMenuItem
                key={textColor.value}
                editor={editor}
                color={textColor}
                resolveColorValue={resolveColorValue}
              />
            ))}
          </MenuGroup>

          <Separator orientation="horizontal" />

          {/* Background Colors */}
          <MenuGroup>
            <MenuGroupLabel>Background color</MenuGroupLabel>
            {HIGHLIGHT_COLORS.map((highlightColor) => (
              <HighlightColorMenuItem
                key={highlightColor.value}
                editor={editor}
                color={highlightColor}
                resolveColorValue={resolveColorValue}
              />
            ))}
          </MenuGroup>
        </ComboboxList>
      </MenuContent>
    </Menu>
  )
}

export { TextColorMenuItem, HighlightColorMenuItem, RecentColorMenuItem }
