import type { ColorValueResolver } from "@/components/tiptap-ui/color-text-popover"

export const PAGE_DOCX_EXPORT_COLOR_VALUES: Record<string, string> = {
  "var(--tt-color-text)": "#222325",
  "var(--tt-color-text-gray)": "#787673",
  "var(--tt-color-text-brown)": "#9D6A53",
  "var(--tt-color-text-orange)": "#D9730D",
  "var(--tt-color-text-yellow)": "#CA922F",
  "var(--tt-color-text-green)": "#448361",
  "var(--tt-color-text-blue)": "#327DA9",
  "var(--tt-color-text-purple)": "#8F64AF",
  "var(--tt-color-text-pink)": "#C24C8B",
  "var(--tt-color-text-red)": "#D34A45",
  "var(--tt-bg-color)": "#FFFFFF",
  "var(--tt-color-highlight-gray)": "#F8F8F7",
  "var(--tt-color-highlight-brown)": "#F4EEEE",
  "var(--tt-color-highlight-orange)": "#FBECDD",
  "var(--tt-color-highlight-yellow)": "#FEF9C3",
  "var(--tt-color-highlight-green)": "#DCFCE7",
  "var(--tt-color-highlight-blue)": "#E0F2FE",
  "var(--tt-color-highlight-purple)": "#F3E8FF",
  "var(--tt-color-highlight-pink)": "#FCF1F6",
  "var(--tt-color-highlight-red)": "#FFE4E6",
}

export function resolvePageDocxExportColor(value: string): string {
  return PAGE_DOCX_EXPORT_COLOR_VALUES[value] ?? value
}

export const resolvePageDocxExportColorValue: ColorValueResolver = ({
  value,
}) => resolvePageDocxExportColor(value)
