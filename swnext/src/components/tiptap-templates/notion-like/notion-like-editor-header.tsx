"use client"

// --- Tiptap UI ---
import { UndoRedoButton } from "@/components/tiptap-ui/undo-redo-button"
import { TemplateButton } from "@/editors/templates"

// --- UI Primitives ---
import { Spacer } from "@/components/tiptap-ui-primitive/spacer"
import { ButtonGroup } from "@/components/tiptap-ui-primitive/button-group"

// --- Styles ---
import "@/components/tiptap-templates/notion-like/notion-like-editor-header.scss"

/** Local-first header: undo/redo only (theme is owned by the workspace; no collaboration users). */
export function NotionEditorHeader() {
  return (
    <header className="notion-like-editor-header">
      <Spacer />
      <div className="notion-like-editor-header-actions">
        <ButtonGroup>
          <ButtonGroup>
            <UndoRedoButton action="undo" />
          </ButtonGroup>
          <ButtonGroup>
            <UndoRedoButton action="redo" />
            <TemplateButton />
          </ButtonGroup>
        </ButtonGroup>
      </div>
    </header>
  )
}
