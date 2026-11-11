export interface FontFamilyOption {
  /** Display name shown in the picker. */
  label: string
  /** Stable identifier used for option keys and lookups. */
  value: string
  /** CSS `font-family` applied to the document; previewed in this typeface. */
  family: string
  /** Optional short descriptor shown beneath the label, e.g. "Calibri-like". */
  hint?: string
  /** Group this option belongs to; matched against a {@link FontFamilyCategory} id. */
  category: string
  /** Marks the default — the font used when no inline font is set. */
  default?: boolean
  /** System fonts this family stands in for when importing a document. */
  fallbackFor?: string[]
}

export interface FontFamilyCategory {
  id: string
  label: string
}

/** Group labels, in the order they appear in the picker. */
export const defaultFontFamilyCategories: FontFamilyCategory[] = [
  { id: "sans-serif", label: "Sans-serif" },
  { id: "serif", label: "Serif" },
  { id: "monospace", label: "Monospace" },
]

/** Web-safe fonts that render without loading any webfont. */
export const defaultFontFamilyOptions: FontFamilyOption[] = [
  {
    label: "Arial",
    value: "arial",
    family: "Arial, Helvetica, sans-serif",
    hint: "Sans-serif",
    category: "sans-serif",
    default: true,
  },
  {
    label: "Verdana",
    value: "verdana",
    family: "Verdana, Geneva, sans-serif",
    hint: "Sans-serif",
    category: "sans-serif",
  },
  {
    label: "Tahoma",
    value: "tahoma",
    family: "Tahoma, Geneva, sans-serif",
    hint: "Sans-serif",
    category: "sans-serif",
  },
  {
    label: "Times New Roman",
    value: "times-new-roman",
    family: '"Times New Roman", Times, serif',
    hint: "Serif",
    category: "serif",
  },
  {
    label: "Georgia",
    value: "georgia",
    family: "Georgia, serif",
    hint: "Serif",
    category: "serif",
  },
  {
    label: "Courier New",
    value: "courier-new",
    family: '"Courier New", Courier, monospace',
    hint: "Monospace",
    category: "monospace",
  },
]

/** The option used when no inline font is applied (first `default`, else first). */
export const defaultFontFamilyOption: FontFamilyOption = (() => {
  const fallback =
    defaultFontFamilyOptions.find((font) => font.default) ??
    defaultFontFamilyOptions[0]
  if (!fallback) {
    throw new Error("font-family-combobox: fonts must not be empty")
  }
  return fallback
})()

/** Strips a single matching pair of surrounding quotes from a family name. */
export function normalizeFontFamily(family: string): string {
  const trimmed = family.trim()
  const first = trimmed[0]
  const last = trimmed[trimmed.length - 1]

  if ((first === '"' || first === "'") && first === last) {
    return trimmed.slice(1, -1)
  }

  return trimmed
}

/** Finds the option whose `family` matches an applied `font-family`. */
export function findFontByFamily(
  fonts: FontFamilyOption[],
  family: string
): FontFamilyOption | undefined {
  const normalizedFamily = normalizeFontFamily(family)
  return fonts.find(
    (font) => normalizeFontFamily(font.family) === normalizedFamily
  )
}

/**
 * Maps a system font (e.g. an imported document's "Calibri") to the bundled
 * family that stands in for it, derived from each option's `fallbackFor`.
 */
export function buildFontFallbackMap(
  fonts: FontFamilyOption[]
): Record<string, string> {
  const map: Record<string, string> = {}
  for (const font of fonts) {
    for (const systemFont of font.fallbackFor ?? []) {
      map[systemFont] = font.family
    }
  }
  return map
}

const fontFallbackMapCache = new WeakMap<
  FontFamilyOption[],
  Record<string, string>
>()

function getFontFallbackMap(fonts: FontFamilyOption[]): Record<string, string> {
  const cachedMap = fontFallbackMapCache.get(fonts)
  if (cachedMap) return cachedMap

  const map = buildFontFallbackMap(fonts)
  fontFallbackMapCache.set(fonts, map)
  return map
}

/**
 * Resolves an applied `font-family` to a bundled family, mapping known system
 * fonts through each option's `fallbackFor`.
 */
export function resolveFontFamily(
  fonts: FontFamilyOption[],
  family: string
): string {
  const normalizedFamily = normalizeFontFamily(family)
  return getFontFallbackMap(fonts)[normalizedFamily] ?? family
}

/**
 * Resolves the applied `font-family` to one of the provided options, mapping
 * known system fonts through their `fallbackFor` first.
 */
export function getActiveFontOption(
  fonts: FontFamilyOption[],
  family: string
): FontFamilyOption | undefined {
  if (!family) return undefined
  return (
    findFontByFamily(fonts, family) ??
    findFontByFamily(fonts, resolveFontFamily(fonts, family))
  )
}
