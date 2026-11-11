import { useCallback } from "react"
import type { Editor } from "@tiptap/react"

import { openHeaderAndFooterEditors } from "@/components/tiptap-templates/page-docx/workaround/header-footer"
import { usePageEditorState } from "@/components/tiptap-templates/page-docx/hooks/use-page-editor-state"

import { ChevronLeftIcon } from "@/components/tiptap-icons/chevron-left-icon"
import { ChevronRightIcon } from "@/components/tiptap-icons/chevron-right-icon"

import { Button } from "@/components/tiptap-ui-primitive/button"
import { ButtonGroup } from "@/components/tiptap-ui-primitive/button-group"

type EditorType = "header" | "footer" | null
type HeaderFooterVariant = "first" | "even" | "odd" | "default"

/**
 * Variants enabled by current layout settings.
 *
 * - `differentFirstPage` adds "first"
 * - `differentOddEven` replaces "default" with "odd" + "even"
 * - With both off, only "default" is reachable
 */
function getEnabledVariants(
  differentFirstPage: boolean,
  differentOddEven: boolean
): HeaderFooterVariant[] {
  const variants: HeaderFooterVariant[] = []
  if (differentFirstPage) variants.push("first")
  if (differentOddEven) {
    variants.push("even", "odd")
  } else {
    variants.push("default")
  }
  return variants
}

/**
 * Returns the smallest page number that renders the given variant under the
 * current layout settings, mirroring the extension's `getHeaderType` rules.
 *
 * Only `differentFirstPage` affects the answer — `differentOddEven` is
 * implicit in the variant choice itself (callers only ask for "odd"/"even"
 * when the flag is on, and only ask for "default" when it's off).
 */
function getPageForVariant(
  variant: HeaderFooterVariant,
  differentFirstPage: boolean
): number {
  switch (variant) {
    case "first":
      return 1
    case "even":
      return 2
    case "odd":
      return differentFirstPage ? 3 : 1
    case "default":
      return differentFirstPage ? 2 : 1
  }
}

/**
 * Derives the current variant from the active page number, matching the
 * extension's `getHeaderType` / `getFooterType` priority rules.
 */
function getVariantFromPage(
  pageNumber: number,
  differentFirstPage: boolean,
  differentOddEven: boolean
): HeaderFooterVariant {
  if (pageNumber === 1 && differentFirstPage) return "first"
  if (differentOddEven) return pageNumber % 2 === 1 ? "odd" : "even"
  return "default"
}

/**
 * Returns a human-readable label for the given header/footer variant.
 */
function getVariantLabel(
  variant: HeaderFooterVariant,
  editorType: "header" | "footer"
): string {
  const typeLabel = editorType === "header" ? "header" : "footer"
  const defaultLabel = editorType === "header" ? "Header" : "Footer"

  switch (variant) {
    case "first":
      return `First page ${typeLabel}`
    case "even":
      return `Even page ${typeLabel}`
    case "odd":
      return `Odd page ${typeLabel}`
    case "default":
      return defaultLabel
  }
}

/**
 * Provides prev/next navigation across enabled header/footer variants.
 * Skips variants that are disabled by layout settings, and disables
 * navigation to a variant whose representative page doesn't exist yet.
 */
function useVariantNavigation({
  editor,
  editorType,
  activePageNumber,
  differentFirstPage,
  differentOddEven,
  pageCount,
}: {
  editor: Editor | null
  editorType: EditorType
  activePageNumber: number | null
  differentFirstPage: boolean
  differentOddEven: boolean
  pageCount: number
}) {
  const enabledVariants = getEnabledVariants(
    differentFirstPage,
    differentOddEven
  )

  const currentVariant =
    activePageNumber !== null
      ? getVariantFromPage(
          activePageNumber,
          differentFirstPage,
          differentOddEven
        )
      : null

  const currentIndex =
    currentVariant !== null ? enabledVariants.indexOf(currentVariant) : -1

  const isReachable = (variant: HeaderFooterVariant) =>
    getPageForVariant(variant, differentFirstPage) <= pageCount

  const canGoPrev =
    currentIndex > 0 && isReachable(enabledVariants[currentIndex - 1]!)
  const canGoNext =
    currentIndex >= 0 &&
    currentIndex < enabledVariants.length - 1 &&
    isReachable(enabledVariants[currentIndex + 1]!)

  const openVariant = useCallback(
    (variant: HeaderFooterVariant) => {
      if (!editor || !editorType) return
      const pageNumber = getPageForVariant(variant, differentFirstPage)
      if (pageNumber > pageCount) return
      openHeaderAndFooterEditors(editor, editorType, pageNumber)
    },
    [editor, editorType, differentFirstPage, pageCount]
  )

  const goToPrev = useCallback(() => {
    if (canGoPrev) openVariant(enabledVariants[currentIndex - 1]!)
  }, [canGoPrev, currentIndex, enabledVariants, openVariant])

  const goToNext = useCallback(() => {
    if (canGoNext) openVariant(enabledVariants[currentIndex + 1]!)
  }, [canGoNext, currentIndex, enabledVariants, openVariant])

  return {
    canGoPrev,
    canGoNext,
    goToPrev,
    goToNext,
    currentVariant,
    hasMultipleVariants: enabledVariants.length > 1,
  }
}

/**
 * Footer controls for navigating between header/footer types and variants.
 */
export function PageDocxFooterPagination({
  editor,
}: {
  editor: Editor | null
}) {
  const pageState = usePageEditorState(editor)
  const {
    differentFirstPage = false,
    differentFirstPageFooter = false,
    differentOddEven = false,
    differentOddEvenFooter = false,
    activeEditorType = null,
    activePageNumber = null,
    pageCount = 1,
  } = pageState ?? {}

  // This pagination UI only drives header/footer variants; the footnotes
  // overlay is navigated separately, so collapse it to null here.
  const headerFooterType =
    activeEditorType === "header" || activeEditorType === "footer"
      ? activeEditorType
      : null

  const effectiveDifferentFirstPage =
    headerFooterType === "footer"
      ? differentFirstPageFooter
      : differentFirstPage
  const effectiveDifferentOddEven =
    headerFooterType === "footer" ? differentOddEvenFooter : differentOddEven

  const {
    canGoPrev,
    canGoNext,
    goToPrev,
    goToNext,
    currentVariant,
    hasMultipleVariants,
  } = useVariantNavigation({
    editor,
    editorType: headerFooterType,
    activePageNumber,
    differentFirstPage: effectiveDifferentFirstPage,
    differentOddEven: effectiveDifferentOddEven,
    pageCount,
  })

  const variantLabel =
    currentVariant && headerFooterType
      ? getVariantLabel(currentVariant, headerFooterType)
      : "Header/Footer"

  const openEditorType = useCallback(
    (type: "header" | "footer") => {
      if (!editor || type === activeEditorType || activePageNumber === null)
        return
      openHeaderAndFooterEditors(editor, type, activePageNumber)
    },
    [editor, activeEditorType, activePageNumber]
  )

  return (
    <>
      <div className="tiptap-panel-footer-row">
        <ButtonGroup
          orientation="horizontal"
          className="tiptap-panel-tabs tiptap-panel-tabs--fill"
        >
          <ButtonGroup>
            <Button
              data-size="small"
              data-active={activeEditorType === "header"}
              onClick={() => openEditorType("header")}
              aria-label="Switch to header"
            >
              <span className="tiptap-button-text">Header</span>
            </Button>
          </ButtonGroup>

          <ButtonGroup>
            <Button
              data-size="small"
              data-active={activeEditorType === "footer"}
              onClick={() => openEditorType("footer")}
              aria-label="Switch to footer"
            >
              <span className="tiptap-button-text">Footer</span>
            </Button>
          </ButtonGroup>
        </ButtonGroup>
      </div>

      {hasMultipleVariants && (
        <div className="tiptap-panel-footer-row">
          <div className="tiptap-panel-group-label">{variantLabel}</div>

          <ButtonGroup>
            <ButtonGroup>
              <Button
                data-style="ghost"
                onClick={goToPrev}
                disabled={!canGoPrev}
                aria-label="Previous variant"
              >
                <ChevronLeftIcon className="tiptap-button-icon" />
              </Button>
            </ButtonGroup>
            <ButtonGroup>
              <Button
                data-style="ghost"
                onClick={goToNext}
                disabled={!canGoNext}
                aria-label="Next variant"
              >
                <ChevronRightIcon className="tiptap-button-icon" />
              </Button>
            </ButtonGroup>
          </ButtonGroup>
        </div>
      )}
    </>
  )
}
