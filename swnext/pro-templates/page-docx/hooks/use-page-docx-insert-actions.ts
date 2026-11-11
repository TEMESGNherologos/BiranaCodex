"use client"

import { useCallback } from "react"
import type { Editor } from "@tiptap/react"

import { createPageDocxBodyImageAttributes } from "@/components/tiptap-templates/page-docx/lib/page-docx-image-dimensions"
import { insertFootnoteAndOpenEditor } from "@/components/tiptap-templates/page-docx/workaround/footnote"

// Placeholder images seeded by the toolbar. Header/footer overlays get a compact
// inline logo; the body gets a full-width placeholder.
const OVERLAY_IMAGE = {
  src: "/images/tiptap-docx-editor.png",
  alt: "Tiptap DOCX Editor",
  title: "Tiptap DOCX Editor",
  width: 83,
  height: 24,
}
export interface UsePageDocxInsertActionsConfig {
  /** Body editor — footnotes and page breaks always target this. */
  mainEditor: Editor | null
  /** The currently focused editor (body, or an active overlay editor). */
  dynamicEditor: Editor | null
  /** Active overlay type from page state; `null` when editing the body. */
  activeEditorType: string | null
}

/**
 * Editor-command actions for the page-docx toolbar — insert a footnote, a page
 * break, or an image — kept out of the toolbar UI so the component stays a thin
 * renderer.
 *
 * Footnotes and page breaks live in the document body, so they always target
 * `mainEditor`. Images go into whichever editor is focused (`dynamicEditor`),
 * using the compact inline logo inside a header/footer overlay and the
 * full-width placeholder in the body.
 */
export function usePageDocxInsertActions({
  mainEditor,
  dynamicEditor,
  activeEditorType,
}: UsePageDocxInsertActionsConfig) {
  const insertFootnote = useCallback(() => {
    if (!mainEditor) return
    insertFootnoteAndOpenEditor(mainEditor)
  }, [mainEditor])

  const insertPageBreak = useCallback(() => {
    mainEditor?.chain().focus().insertPageBreak().run()
  }, [mainEditor])

  const addImage = useCallback(() => {
    if (!dynamicEditor) return

    const image = activeEditorType
      ? OVERLAY_IMAGE
      : createPageDocxBodyImageAttributes(dynamicEditor)
    dynamicEditor.chain().focus().setImage(image).run()
  }, [dynamicEditor, activeEditorType])

  return { insertFootnote, insertPageBreak, addImage }
}
