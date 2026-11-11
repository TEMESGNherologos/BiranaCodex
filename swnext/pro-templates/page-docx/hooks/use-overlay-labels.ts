import { useEffect } from "react"
import type { Editor } from "@tiptap/react"

const HEADER_LABEL = "tiptap-header-edit-label"
const FOOTER_LABEL = "tiptap-footer-edit-label"
const LABEL_SELECTOR = `.${HEADER_LABEL}, .${FOOTER_LABEL}`

type Zone = "header" | "footer"
type Variant = "first" | "odd" | "even" | "default"

function resolveVariant(
  zone: Zone,
  pageNumber: number,
  flags: {
    differentFirstPage: boolean
    differentFirstPageFooter: boolean
    differentOddEven: boolean
    differentOddEvenFooter: boolean
  }
): Variant {
  const differentFirst =
    zone === "header"
      ? flags.differentFirstPage
      : flags.differentFirstPageFooter
  const differentOddEven =
    zone === "header" ? flags.differentOddEven : flags.differentOddEvenFooter

  if (differentFirst && pageNumber === 1) return "first"
  if (differentOddEven) return pageNumber % 2 === 0 ? "even" : "odd"
  return "default"
}

function labelFor(zone: Zone, variant: Variant): string {
  const noun = zone === "header" ? "header" : "footer"
  switch (variant) {
    case "first":
      return `First page ${noun}`
    case "odd":
      return `Odd page ${noun}`
    case "even":
      return `Even page ${noun}`
    default:
      return `Page ${noun}`
  }
}

/**
 * Rewrites the header/footer overlay toolbar labels with contextual variant
 * names. The Pages extension's built-in `getHeaderLabel`/`getFooterLabel` falls
 * through to "Nth page header" for the `default` variant; for this template we
 * always want "Page header" / "First page header" / "Odd page header" /
 * "Even page header" depending on which layout flags are active.
 *
 * Listens via MutationObserver because the overlay is a singleton appended to
 * `document.body` outside the React tree.
 */
export function usePageDocxOverlayLabels(editor: Editor | null) {
  useEffect(() => {
    if (!editor) return

    const fix = (el: Element) => {
      if (!(el instanceof HTMLElement)) return
      const isHeader = el.classList.contains(HEADER_LABEL)
      const isFooter = el.classList.contains(FOOTER_LABEL)
      if (!isHeader && !isFooter) return

      const zone: Zone = isHeader ? "header" : "footer"
      const pages = editor.storage.pages as
        | {
            activePageNumber: number | null
            differentFirstPage?: boolean
            differentFirstPageFooter?: boolean
            differentOddEven?: boolean
            differentOddEvenFooter?: boolean
          }
        | undefined

      const pageNumber = pages?.activePageNumber ?? null
      if (pageNumber == null) return

      const variant = resolveVariant(zone, pageNumber, {
        differentFirstPage: !!pages?.differentFirstPage,
        differentFirstPageFooter: !!pages?.differentFirstPageFooter,
        differentOddEven: !!pages?.differentOddEven,
        differentOddEvenFooter: !!pages?.differentOddEvenFooter,
      })
      const next = labelFor(zone, variant)

      if (el.textContent !== next) el.textContent = next
    }

    const fixWithin = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches(LABEL_SELECTOR)) {
        fix(root)
      }
      root.querySelectorAll?.(LABEL_SELECTOR).forEach(fix)
    }

    fixWithin(document.body)

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "childList") {
          m.addedNodes.forEach((n) => {
            if (n instanceof HTMLElement) fixWithin(n)
          })
        } else if (m.type === "characterData") {
          const parent = m.target.parentElement
          if (parent) fix(parent)
        }
      }
    })
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    })

    return () => observer.disconnect()
  }, [editor])
}
