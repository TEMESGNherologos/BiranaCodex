export type DocumentFontCategory =
  | "recommended"
  | "office-classics"
  | "modern-sans"
  | "serif"
  | "code"
  | "accessibility"
  | "playful"

export type DocumentFontType = "sans" | "serif" | "mono" | "display"

export interface DocumentFont {
  /** Display name shown in the picker. */
  label: string
  /** Stable kebab-case identifier used for option keys and lookups. */
  value: string
  /** CSS `font-family` applied to the document; matches the loaded webfont. */
  family: string
  /** Short descriptor shown beneath the label, e.g. "Calibri-like". */
  hint: string
  category: DocumentFontCategory
  type: DocumentFontType
  /** Marks the document default — the font used when no inline font is set. */
  default?: boolean
  /** System fonts this family stands in for when importing a document. */
  fallbackFor?: string[]
}

export interface DocumentFontCategoryMeta {
  id: DocumentFontCategory
  label: string
}

/**
 * Google Fonts stylesheet for all picker families that are not self-hosted.
 *
 * Loaded from the page component with a real <link rel="stylesheet"> instead
 * of a nested Sass @import so Next/Turbopack CSS chunking cannot reorder it
 * after style rules and make the browser ignore it.
 */
export const documentGoogleFontsHref =
  "https://fonts.googleapis.com/css2?family=Arimo:ital,wght@0,400;0,700;1,400;1,700&family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400;1,700&family=Comic+Neue:ital,wght@0,400;0,700;1,400;1,700&family=Cousine:ital,wght@0,400;0,700;1,400;1,700&family=Google+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Inter:ital,wght@0,400;0,700;1,400;1,700&family=JetBrains+Mono:ital,wght@0,400;0,700;1,400;1,700&family=Lora:ital,wght@0,400;0,700;1,400;1,700&family=Merriweather:ital,wght@0,400;0,700;1,400;1,700&family=Noto+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Open+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Roboto+Mono:ital,wght@0,400;0,700;1,400;1,700&family=Source+Code+Pro:ital,wght@0,400;0,700;1,400;1,700&family=Source+Sans+3:ital,wght@0,400;0,700;1,400;1,700&family=Source+Serif+4:ital,wght@0,400;0,700;1,400;1,700&family=Tinos:ital,wght@0,400;0,700;1,400;1,700&display=swap"

/** Group labels, in the order they appear in the picker. */
export const documentFontCategories: DocumentFontCategoryMeta[] = [
  { id: "recommended", label: "Recommended" },
  { id: "office-classics", label: "Office classics" },
  { id: "modern-sans", label: "Modern sans" },
  { id: "serif", label: "Serif" },
  { id: "code", label: "Code" },
  { id: "accessibility", label: "Accessibility" },
  { id: "playful", label: "Playful" },
]

export const documentFonts: DocumentFont[] = [
  {
    label: "Carlito",
    value: "carlito",
    family: "Carlito",
    hint: "Calibri-like",
    category: "recommended",
    type: "sans",
    default: true,
    fallbackFor: ["Calibri"],
  },
  {
    label: "Source Sans 3",
    value: "source-sans-3",
    family: '"Source Sans 3"',
    hint: "Aptos-like",
    category: "recommended",
    type: "sans",
    fallbackFor: ["Aptos"],
  },
  {
    label: "Noto Sans",
    value: "noto-sans",
    family: '"Noto Sans"',
    hint: "Helvetica-like",
    category: "recommended",
    type: "sans",
    fallbackFor: ["Helvetica"],
  },
  {
    label: "Arimo",
    value: "arimo",
    family: "Arimo",
    hint: "Arial-like",
    category: "office-classics",
    type: "sans",
    fallbackFor: ["Arial"],
  },
  {
    label: "Tinos",
    value: "tinos",
    family: "Tinos",
    hint: "Times-like",
    category: "office-classics",
    type: "serif",
    fallbackFor: ["Times New Roman", "Times"],
  },
  {
    label: "Cousine",
    value: "cousine",
    family: "Cousine",
    hint: "Courier New-like",
    category: "office-classics",
    type: "mono",
    fallbackFor: ["Courier New", "Courier"],
  },
  {
    label: "Google Sans",
    value: "google-sans",
    family: '"Google Sans"',
    hint: "Geometric sans",
    category: "modern-sans",
    type: "sans",
  },
  {
    label: "Inter",
    value: "inter",
    family: "Inter",
    hint: "UI sans",
    category: "modern-sans",
    type: "sans",
  },
  {
    label: "Open Sans",
    value: "open-sans",
    family: '"Open Sans"',
    hint: "Friendly sans",
    category: "modern-sans",
    type: "sans",
  },
  {
    label: "Source Serif 4",
    value: "source-serif-4",
    family: '"Source Serif 4"',
    hint: "Georgia-like",
    category: "serif",
    type: "serif",
    fallbackFor: ["Georgia"],
  },
  {
    label: "Merriweather",
    value: "merriweather",
    family: "Merriweather",
    hint: "Editorial serif",
    category: "serif",
    type: "serif",
  },
  {
    label: "Lora",
    value: "lora",
    family: "Lora",
    hint: "Literary serif",
    category: "serif",
    type: "serif",
  },
  {
    label: "JetBrains Mono",
    value: "jetbrains-mono",
    family: '"JetBrains Mono"',
    hint: "Code font",
    category: "code",
    type: "mono",
  },
  {
    label: "Roboto Mono",
    value: "roboto-mono",
    family: '"Roboto Mono"',
    hint: "Code font",
    category: "code",
    type: "mono",
  },
  {
    label: "Source Code Pro",
    value: "source-code-pro",
    family: '"Source Code Pro"',
    hint: "Code font",
    category: "code",
    type: "mono",
  },
  {
    label: "Atkinson Hyperlegible",
    value: "atkinson-hyperlegible",
    family: '"Atkinson Hyperlegible"',
    hint: "Verdana-like",
    category: "accessibility",
    type: "sans",
    fallbackFor: ["Verdana"],
  },
  {
    label: "Comic Neue",
    value: "comic-neue",
    family: '"Comic Neue"',
    hint: "Comic Sans-like",
    category: "playful",
    type: "display",
    fallbackFor: ["Comic Sans MS", "Comic Sans"],
  },
]

/** The font used when no inline font is applied. */
export const documentDefaultFont: DocumentFont = (() => {
  const fallback =
    documentFonts.find((font) => font.default) ?? documentFonts[0]
  if (!fallback) {
    throw new Error("page-docx-fonts: documentFonts must not be empty")
  }
  return fallback
})()
