"use client"

import { useContext } from "react"
import { EditorContent, EditorContext, useEditor } from "@tiptap/react"
import type { Doc as YDoc } from "yjs"
import { createPortal } from "react-dom"

// --- Tiptap Core Extensions ---
import { StarterKit } from "@tiptap/starter-kit"
import { MermaidCodeBlock } from "@/editors/mermaid-code"
import { Mention } from "@tiptap/extension-mention"
import { TaskList, TaskItem } from "@tiptap/extension-list"
import { Color, TextStyle } from "@tiptap/extension-text-style"
import { Placeholder, Selection } from "@tiptap/extensions"
import { Collaboration, isChangeOrigin } from "@tiptap/extension-collaboration"
import { Typography } from "@tiptap/extension-typography"
import { Highlight } from "@tiptap/extension-highlight"
import { Superscript } from "@tiptap/extension-superscript"
import { Subscript } from "@tiptap/extension-subscript"
import { TextAlign } from "@tiptap/extension-text-align"
import { Mathematics } from "@tiptap/extension-mathematics"
import { UniqueID } from "@tiptap/extension-unique-id"
import { Emoji, gitHubEmojis } from "@tiptap/extension-emoji"
import {
  getHierarchicalIndexes,
  TableOfContents,
} from "@tiptap/extension-table-of-contents"

// --- Hooks ---
import { useUiEditorState } from "@/hooks/use-ui-editor-state"
import { useScrollToHash } from "@/components/tiptap-ui/copy-anchor-link-button/use-scroll-to-hash"

// --- Custom Extensions ---
import { HorizontalRule } from "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension"
import { UiState } from "@/components/tiptap-extension/ui-state-extension"
import { Image } from "@/components/tiptap-node/image-node/image-node-extension"
import { NodeBackground } from "@/components/tiptap-extension/node-background-extension"
import { NodeAlignment } from "@/components/tiptap-extension/node-alignment-extension"
import { TocNode } from "@/components/tiptap-node/toc-node/extensions/toc-node-extension"

// --- Tiptap Node ---
import { ImageUploadNode } from "@/components/tiptap-node/image-upload-node/image-upload-node-extension"

// --- Table Node ---
import { TableKit } from "@/components/tiptap-node/table-node/extensions/table-node-extension"
import { TableHandleExtension } from "@/components/tiptap-node/table-node/extensions/table-handle"
import { TableHandle } from "@/components/tiptap-node/table-node/ui/table-handle/table-handle"
import {
  TableSelectionOverlay,
  type TableSelectionOverlayProps,
} from "@/components/tiptap-node/table-node/ui/table-selection-overlay"
import { TableCellHandleMenu } from "@/components/tiptap-node/table-node/ui/table-cell-handle-menu"
import { TableExtendRowColumnButtons } from "@/components/tiptap-node/table-node/ui/table-extend-row-column-button"
import "@/components/tiptap-node/table-node/styles/prosemirror-table.scss"
import "@/components/tiptap-node/table-node/styles/table-node.scss"

import "@/components/tiptap-node/blockquote-node/blockquote-node.scss"
import "@/components/tiptap-node/code-block-node/code-block-node.scss"
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss"
import "@/components/tiptap-node/list-node/list-node.scss"
import "@/components/tiptap-node/image-node/image-node.scss"
import "@/components/tiptap-node/heading-node/heading-node.scss"
import "@/components/tiptap-node/paragraph-node/paragraph-node.scss"

// --- Tiptap UI ---
import { EmojiDropdownMenu } from "@/components/tiptap-ui/emoji-dropdown-menu"
import { MentionDropdownMenu } from "@/components/tiptap-ui/mention-dropdown-menu"
import { SlashDropdownMenu } from "@/components/tiptap-ui/slash-dropdown-menu"
import { DragContextMenu } from "@/components/tiptap-ui/drag-context-menu"

// --- Contexts ---

// --- Lib ---
import { handleImageUpload, MAX_FILE_SIZE } from "@/lib/tiptap-utils"
import { toMarkdown } from "@/editors/doc/export"

// --- Styles ---
import "@/components/tiptap-templates/notion-like/notion-like-editor.scss"

// --- Content ---
import { NotionEditorHeader } from "@/components/tiptap-templates/notion-like/notion-like-editor-header"
import { MobileToolbar } from "@/components/tiptap-templates/notion-like/notion-like-editor-mobile-toolbar"
import { NotionToolbarFloating } from "@/components/tiptap-templates/notion-like/notion-like-editor-toolbar-floating"
import { TocSidebar } from "@/components/tiptap-node/toc-node"
import { useSidebar } from "@/editors/sidebars"
import { VaultMenu } from "@/editors/vault"
import {
  TocProvider,
  useToc,
} from "@/components/tiptap-node/toc-node/context/toc-context"
import { ListNormalizationExtension } from "@/components/tiptap-extension/list-normalization-extension"
import { Indent } from "@/components/tiptap-extension/indent-extension"
import { TripleClickBlockSelection } from "@/components/tiptap-extension/triple-click-block-selection-extension"

// Defined at module scope so its identity is stable across every render of the
// editor. Passing an inline `(props) => ...` to `cellMenu` would give the menu
// a new component type on each render, remounting the whole menu subtree
// continuously and eventually throwing "Maximum update depth exceeded".
const NotionTableCellMenu: NonNullable<
  TableSelectionOverlayProps["cellMenu"]
> = (props) => (
  <TableCellHandleMenu
    editor={props.editor}
    onMouseDown={(e) => props.onResizeStart?.("br")(e)}
  />
)

export interface NotionEditorProps {
  /** Yjs document for this page (persisted by the caller, e.g. through y-indexeddb). */
  ydoc: YDoc
  placeholder?: string
  /** Called (not debounced) after every content change with the plain text of the page. */
  onTextChange?: (text: string, markdown: string) => void
}

/** Loading spinner shown while a page is read from IndexedDB. */
export function LoadingSpinner({ text = "Loading…" }: { text?: string }) {
  return (
    <div className="spinner-container">
      <div className="spinner-content">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <div className="spinner-loading-text">{text}</div>
      </div>
    </div>
  )
}

export function EditorContentArea() {
  const { editor } = useContext(EditorContext)!
  const { isDragging } = useUiEditorState(editor)
  useScrollToHash()
  if (!editor) return null
  return (
    <EditorContent editor={editor} role="presentation" className="notion-like-editor-content" style={{ cursor: isDragging ? "grabbing" : "auto" }}>
      <DragContextMenu />
      <EmojiDropdownMenu />
      <MentionDropdownMenu />
      <SlashDropdownMenu />
      <NotionToolbarFloating />
      {createPortal(<MobileToolbar />, document.body)}
    </EditorContent>
  )
}

export function EditorProvider({ ydoc, placeholder = "Type '/' for commands…", onTextChange }: NotionEditorProps) {
  const { setTocContent } = useToc()
  const outline = useSidebar("outline")
  const editor = useEditor({
    immediatelyRender: false,
    editorProps: { attributes: { class: "notion-like-editor" } },
    onUpdate: ({ editor }) => onTextChange?.(editor.getText(), toMarkdown(editor.getJSON())),
    extensions: [
      StarterKit.configure({ undoRedo: false, codeBlock: false, horizontalRule: false, dropcursor: { width: 2 }, link: { openOnClick: false } }),
      MermaidCodeBlock,
      HorizontalRule,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Collaboration.configure({ document: ydoc }),
      Placeholder.configure({ placeholder, emptyNodeClass: "is-empty with-slash" }),
      Mention,
      Emoji.configure({ emojis: gitHubEmojis.filter((emoji) => !emoji.name.includes("regional")), forceFallbackImages: true }),
      TableKit.configure({ table: { resizable: true, cellMinWidth: 120 } }),
      NodeBackground.configure({ types: ["paragraph", "heading", "blockquote", "taskList", "bulletList", "orderedList", "tableCell", "tableHeader", "tocNode"] }),
      NodeAlignment,
      TextStyle,
      Mathematics,
      Superscript,
      Subscript,
      Indent,
      Color,
      TaskList,
      TaskItem.configure({ nested: true }),
      Highlight.configure({ multicolor: true }),
      Selection,
      Image.configure({ allowBase64: true }),
      TableOfContents.configure({ getIndex: getHierarchicalIndexes, onUpdate(content) { setTocContent(content) } }),
      TableHandleExtension,
      ListNormalizationExtension,
      TripleClickBlockSelection,
      ImageUploadNode.configure({ accept: "image/*", maxSize: MAX_FILE_SIZE, limit: 3, upload: handleImageUpload, onError: (error) => console.error("Upload failed:", error) }),
      UniqueID.configure({ types: ["table", "paragraph", "bulletList", "orderedList", "taskList", "heading", "blockquote", "codeBlock", "tocNode"], filterTransaction: (transaction) => !isChangeOrigin(transaction) }),
      Typography,
      UiState,
      TocNode.configure({ topOffset: 48 }),
    ],
  })

  if (!editor) return <LoadingSpinner />
  return (
    <div className="notion-like-editor-wrapper">
      <EditorContext.Provider value={{ editor }}>
        <NotionEditorHeader />
        <div className="notion-like-editor-layout">
          <EditorContentArea />
          <VaultMenu />
          {outline.open && <TocSidebar topOffset={48} />}
        </div>
        <TableExtendRowColumnButtons />
        <TableHandle portalToBody />
        <TableSelectionOverlay showResizeHandles={true} cellMenu={NotionTableCellMenu} portalToBody />
      </EditorContext.Provider>
    </div>
  )
}

/** Notion-style block editor over a local Yjs document. Remount (key) when the page changes. */
export function NotionEditor(props: NotionEditorProps) {
  return (
    <TocProvider>
      <EditorProvider {...props} />
    </TocProvider>
  )
}
