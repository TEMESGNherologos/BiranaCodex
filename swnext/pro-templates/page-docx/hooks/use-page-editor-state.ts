import type { Editor } from "@tiptap/react"
import { useEditorState } from "@tiptap/react"

export interface PageEditorState {
  differentFirstPage: boolean
  differentFirstPageFooter: boolean
  differentOddEven: boolean
  differentOddEvenFooter: boolean
  headerTopMargin: number | undefined
  footerBottomMargin: number | undefined
  pageGap: number
  activeEditorType: "header" | "footer" | "footnotes" | "endnotes" | null
  activePageNumber: number | null
  pageCount: number
}

/** Snapshot returned when no editor (or no Pages storage) is available. */
const EMPTY_PAGE_EDITOR_STATE: PageEditorState = {
  differentFirstPage: false,
  differentFirstPageFooter: false,
  differentOddEven: false,
  differentOddEvenFooter: false,
  headerTopMargin: undefined,
  footerBottomMargin: undefined,
  pageGap: 16,
  activeEditorType: null,
  activePageNumber: null,
  pageCount: 1,
}

export function usePageEditorState(editor: Editor | null): PageEditorState {
  return (
    useEditorState({
      editor,
      selector: ({ editor }): PageEditorState => {
        if (!editor) return EMPTY_PAGE_EDITOR_STATE

        const state = editor.storage.pages
        return {
          differentFirstPage: state?.differentFirstPage ?? false,
          differentFirstPageFooter: state?.differentFirstPageFooter ?? false,
          differentOddEven: state?.differentOddEven ?? false,
          differentOddEvenFooter: state?.differentOddEvenFooter ?? false,
          headerTopMargin: state?.headerTopMargin,
          footerBottomMargin: state?.footerBottomMargin,
          pageGap: state?.pageGap ?? 16,
          activeEditorType: state?.activeEditorType ?? null,
          activePageNumber: state?.activePageNumber ?? null,
          pageCount: state?.getPageCount?.() ?? 1,
        }
      },
    }) ?? EMPTY_PAGE_EDITOR_STATE
  )
}
