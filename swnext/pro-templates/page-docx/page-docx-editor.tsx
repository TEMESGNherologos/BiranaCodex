"use client"

// ─── React ────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

// ─── Third-party ──────────────────────────────────────────────────────────────
import type * as Y from "yjs"
import { prosemirrorJSONToYXmlFragment } from "@tiptap/y-tiptap"
import { shift, type Middleware } from "@floating-ui/react"

// ─── Tiptap Core ──────────────────────────────────────────────────────────────
import type { Editor } from "@tiptap/react"
import { EditorContent, EditorContext, useEditor } from "@tiptap/react"
import {
  Extension,
  getSchema,
  type Extensions,
  type JSONContent,
} from "@tiptap/core"

// ─── Tiptap Extensions ────────────────────────────────────────────────────────
import { Collaboration } from "@tiptap/extension-collaboration"
import { CollaborationCaret } from "@tiptap/extension-collaboration-caret"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { Typography } from "@tiptap/extension-typography"
import { Selection } from "@tiptap/extensions"

// ─── Tiptap Pro Extensions ────────────────────────────────────────────────────
import type { TiptapCollabProvider } from "@tiptap-pro/provider"
import {
  cmToPixels,
  getCollaborationField,
  Pages,
  type FootnotesExtensionsContext,
  type HeaderFooterExtensionsContext,
} from "@tiptap-pro/extension-pages"
import { ConvertKit } from "@tiptap-pro/extension-convert-kit"
import {
  PageNumberMention,
  pageNumberMentionDocxAdapter,
  pageNumberMentionPdfAdapter,
} from "@/components/tiptap-templates/page-docx/extensions/extension-page-token-highlight"
import { ExportDocx } from "@tiptap-pro/extension-export-docx"
import { ExportPdf } from "@tiptap-pro/extension-export-pdf"

// ─── Internal: Contexts ───────────────────────────────────────────────────────
import { UserProvider, useUser } from "@/contexts/user-context"
import { CollabProvider, useCollab } from "@/contexts/collab-context"

// ─── Internal: Hooks ──────────────────────────────────────────────────────────
import { useFloatingElement } from "@/hooks/use-floating-element"
import { useIsBreakpoint } from "@/hooks/use-is-breakpoint"
import { useTiptapEditor } from "@/hooks/use-tiptap-editor"
import { useWindowSize } from "@/hooks/use-window-size"

// ─── Internal: Utils & Lib ────────────────────────────────────────────────────
import { cn } from "@/lib/tiptap-utils"

// ─── Internal: UI Primitives ──────────────────────────────────────────────────
import { Badge } from "@/components/tiptap-ui-primitive/badge"
import { Card, CardBody } from "@/components/tiptap-ui-primitive/card"
import {
  SidebarProvider,
  useSidebar,
} from "@/components/tiptap-ui-primitive/sidebar"
import { Toolbar } from "@/components/tiptap-ui-primitive/toolbar"

// ─── Internal: Tiptap Nodes ───────────────────────────────────────────────────
import { HorizontalRule } from "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension"

// ─── Internal: Template Components ───────────────────────────────────────────
import {
  DocxPreviewBar,
  NoteBanner,
} from "@/components/tiptap-templates/page-docx/floating"
import { MainToolbarContent } from "@/components/tiptap-templates/page-docx/page-docx-main-toolbar"
import { NUMBERING_FORMATS } from "@/components/tiptap-templates/page-docx/lib/page-docx-numbering-formats"
import { PageDocxHeaderFooterOverlays } from "@/components/tiptap-templates/page-docx/page-docx-header-footer-overlay"
import {
  PageDocxSidebar,
  type SidebarTabType,
} from "@/components/tiptap-templates/page-docx/sidebar/page-docx-sidebar"
import { usePageEditorState } from "@/components/tiptap-templates/page-docx/hooks/use-page-editor-state"
import { usePageDocxExport } from "@/components/tiptap-templates/page-docx/hooks/use-page-docx-export"
import {
  DPI,
  PDF_PREVIEW_VISIBILITY_KEY,
  createPageDocxRoomSettingsStorage,
  getDocumentSettings,
  getEffectiveDimensions,
  getPageSettings,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-utils"
import {
  type SettingsStorage,
  localStorageAdapter,
} from "@/components/tiptap-templates/page-docx/lib/settings-storage"
import {
  HEADER_FOOTER_OVERRIDES,
  normalizePageDocxEditorExportColors,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-export"
import {
  IMMEDIATE_PREVIEW_EXPORT_METAS,
  PAGES_DOCUMENT_SETTING_METAS,
  PAGES_PAGE_SETTING_METAS,
  getPreviewDimensions,
  hasTransactionMeta,
  syncStoredSettingsFromPages,
} from "@/components/tiptap-templates/page-docx/lib/page-docx-pages"
import {
  SettingsStorageProvider,
  useSettingsStorage,
} from "@/components/tiptap-templates/page-docx/lib/settings-storage-context"
import { useZoom } from "@/components/tiptap-templates/page-docx/hooks/use-zoom"
import { LoadingOverlay } from "@/components/tiptap-templates/page-docx/page-docx-loading-overlay"
import { useAutoExport } from "@/components/tiptap-templates/page-docx/hooks/use-auto-export"
import { usePageDocxOverlayLabels } from "@/components/tiptap-templates/page-docx/hooks/use-overlay-labels"
import { usePageDocxOverlayFocus } from "@/components/tiptap-templates/page-docx/hooks/use-overlay-focus"
import {
  openHeaderAndFooterEditors,
  usePageDocxHeaderFooterWorkarounds,
} from "@/components/tiptap-templates/page-docx/workaround/header-footer"
import {
  insertFootnoteAndOpenEditor,
  usePageDocxFootnoteWorkarounds,
} from "@/components/tiptap-templates/page-docx/workaround/footnote"
import {
  PageBreakBackspaceWorkaround,
  PageBreakPagesScroll,
} from "@/components/tiptap-templates/page-docx/workaround/page-break"
import { PageBreak } from "@tiptap-pro/extension-pagebreak"

import { PdfPreview } from "@/components/tiptap-templates/page-docx/page-docx-pdf-preview"

// ─── Styles ───────────────────────────────────────────────────────────────────
import "@/components/tiptap-node/blockquote-node/blockquote-node.scss"
import "@/components/tiptap-node/code-block-node/code-block-node.scss"
import "@/components/tiptap-node/heading-node/heading-node.scss"
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss"
import "@/components/tiptap-node/image-node/image-node.scss"
import "@/components/tiptap-node/list-node/list-node.scss"
import "@/components/tiptap-node/paragraph-node/paragraph-node.scss"
import "@/components/tiptap-templates/page-docx/page-docx-editor.scss"
import "@/components/tiptap-ui-primitive/sidebar/sidebar.scss"

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Header/footer placeholder tokens. The `Pages` extension substitutes these
 * in the editor preview, and the DOCX exporter turns them into Word fields.
 */
const PAGE_TOKEN = "page"
const TOTAL_PAGES_TOKEN = "pages"

// ============================================================================
// TYPES
// ============================================================================

interface PageDocxEditorMainProps {
  provider: TiptapCollabProvider
  ydoc: Y.Doc
  initialContent?: JSONContent
  invertMenu: boolean
  mode: "edit" | "preview"
  setMode: (mode: "edit" | "preview") => void
}

export interface PageDocxEditorProps {
  initialContent?: JSONContent
  room?: string
  invertMenu?: boolean
  /**
   * Persistence backend for sidebar UI settings (document settings, page
   * settings, PDF preview toggle). Defaults to a localStorage-backed adapter.
   * Pass `noopStorage` to disable persistence, or your own implementation of
   * {@link SettingsStorage}.
   */
  settingsStorage?: SettingsStorage
}

function createDefaultRoom() {
  return `docx/${globalThis.crypto?.randomUUID?.() ?? Date.now()}`
}

function shouldInvertMenuFromQuery(defaultValue: boolean): boolean {
  if (defaultValue || typeof window === "undefined") return defaultValue

  const searchParams = new URLSearchParams(window.location.search)
  return searchParams.get("menu") === "invert"
}

// ============================================================================
// EDITOR EXTENSIONS CONFIG
// ============================================================================

/**
 * Default header content. Under collaboration this is seeded into the header's
 * per-subtype `Y.XmlFragment` (see {@link seedHeaderFooterDefaults}) instead of
 * being passed to `Pages.configure({ header })`: the collaborative inner editors
 * own header/footer content, so a config default would be overwritten by their
 * empty Y state on load.
 */
const DEFAULT_HEADER_DOC: JSONContent = {
  type: "doc",
  content: [
    {
      type: "table",
      content: [
        {
          type: "tableRow",
          content: [
            {
              type: "tableCell",
              content: [
                {
                  type: "paragraph",
                  content: [
                    {
                      type: "text",
                      text: "Non-disclosure agreement",
                    },
                  ],
                },
              ],
            },
            {
              type: "tableCell",
              content: [
                {
                  attrs: { textAlign: "right" },
                  type: "paragraph",
                  content: [
                    {
                      type: "image",
                      attrs: {
                        src: "/images/tiptap-docx-editor.png",
                        alt: "Tiptap DOCX Editor",
                        title: "Tiptap DOCX Editor",
                        width: 83,
                        height: 24,
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

/** Default footer content. Seeded like {@link DEFAULT_HEADER_DOC}. */
const DEFAULT_FOOTER_DOC: JSONContent = {
  type: "doc",
  content: [
    {
      type: "table",
      content: [
        {
          type: "tableRow",
          content: [
            {
              type: "tableCell",
              content: [
                {
                  attrs: { textAlign: "left" },
                  type: "paragraph",
                  content: [
                    {
                      type: "text",
                      text: "Tiptap @2026",
                    },
                  ],
                },
              ],
            },
            {
              type: "tableCell",
              content: [
                {
                  attrs: { textAlign: "center" },
                  type: "paragraph",
                  content: [
                    {
                      type: "text",
                      text: "Confidential",
                    },
                  ],
                },
              ],
            },
            {
              type: "tableCell",
              content: [
                {
                  attrs: { textAlign: "right" },
                  type: "paragraph",
                  content: [
                    {
                      type: "pageNumberMention",
                      attrs: { type: "page" },
                    },
                    {
                      type: "text",
                      text: " of ",
                    },
                    {
                      type: "pageNumberMention",
                      attrs: { type: "pages" },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

/**
 * Extensions for the Pages header/footer inner editors. Shared by the
 * `headerFooterExtensions` resolver and by the schema used to seed default
 * content, so both produce identical document structure. Collaboration is added
 * per-subtype by the resolver, not here.
 */
function createHeaderFooterExtensions(): Extensions {
  return [
    ConvertKit.configure({
      undoRedo: false,
      horizontalRule: false,
      pageBreak: false,
      orderedList: false,
      link: { openOnClick: false, enableClickSelection: true },
      // docx conversion currently only allows images inside a paragraph
      image: {
        inline: true,
        resize: { enabled: true, alwaysPreserveAspectRatio: true },
      },
      table: { table: { resizable: false } },
    }),
    Selection,
    Typography,
    PageNumberMention.configure({
      pageToken: PAGE_TOKEN,
      totalToken: TOTAL_PAGES_TOKEN,
    }),
  ]
}

/**
 * Extensions for the Pages footnotes "story" inner editor — the single rich-text
 * document holding every footnote's content. Mirrors the header/footer set
 * (ConvertKit body marks/nodes + Selection + Typography) but drops the page-token
 * mention and a11y label, which only make sense in headers/footers. The Pages
 * extension always adds its internal `FootnoteItem` node on top of these.
 */
function createFootnotesExtensions(): Extensions {
  return [
    ConvertKit.configure({
      undoRedo: false,
      horizontalRule: false,
      pageBreak: false,
      orderedList: false,
      link: { openOnClick: false, enableClickSelection: true },
      // docx conversion currently only allows images inside a paragraph
      image: {
        inline: true,
        resize: { enabled: true, alwaysPreserveAspectRatio: true },
      },
      table: { table: { resizable: false } },
    }),
    Selection,
    Typography,
  ]
}

/**
 * Field of the main editor's Collaboration binding. `Collaboration.configure` is
 * called without a `field`, so Yjs uses its default; Pages derives each
 * header/footer Y field from it via `getCollaborationField`.
 */
const MAIN_COLLABORATION_FIELD = "default"

/**
 * Y.Map (and key) holding page-docx document metadata. The flag records that a
 * document's default header/footer have been seeded.
 */
const PAGE_DOCX_META_MAP = "__page_docx_meta__"
const INITIAL_CONTENT_SEEDED_FLAG = "initialContentSeeded"
const HEADER_FOOTER_SEEDED_FLAG = "headerFooterSeeded"

function seedInitialContent(
  ydoc: Y.Doc,
  schema: Editor["schema"],
  initialContent: JSONContent
): void {
  const meta = ydoc.getMap(PAGE_DOCX_META_MAP)

  if (meta.get(INITIAL_CONTENT_SEEDED_FLAG)) {
    return
  }

  const fragment = ydoc.getXmlFragment(MAIN_COLLABORATION_FIELD)

  ydoc.transact(() => {
    if (fragment.length === 0) {
      prosemirrorJSONToYXmlFragment(schema, initialContent, fragment)
    }

    meta.set(INITIAL_CONTENT_SEEDED_FLAG, true)
  })
}

/**
 * Seed the default header/footer into their collaborative Y fields the first
 * time a document is opened. Pages binds each header/footer subtype to its own
 * `Y.XmlFragment`, so the NDA chrome has to live in Yjs (not
 * `Pages.configure({ header })`) to both persist and sync.
 *
 * The guard is a flag persisted in the Y.Doc, NOT fragment emptiness: a fixed
 * `room` is a persisted, shared CRDT, so a local emptiness check can pass before
 * the server's content has merged (e.g. on Fast Refresh, which mints a fresh
 * `ydoc`) and append a duplicate copy every open. The caller runs this only
 * after `provider.synced`, so the flag reflects the server.
 *
 * When the flag is absent we reset each default field to exactly one copy
 * (clearing any stragglers left by older builds), then set the flag — so a
 * document duplicated by an earlier version self-heals on next open and is never
 * touched again, leaving later collaborative edits intact.
 */
function seedHeaderFooterDefaults(ydoc: Y.Doc): void {
  const meta = ydoc.getMap(PAGE_DOCX_META_MAP)
  if (meta.get(HEADER_FOOTER_SEEDED_FLAG)) {
    return
  }

  const schema = getSchema(createHeaderFooterExtensions())
  const seeds: Array<{ field: string; doc: JSONContent }> = [
    {
      field: getCollaborationField(
        MAIN_COLLABORATION_FIELD,
        "header",
        "default"
      ),
      doc: DEFAULT_HEADER_DOC,
    },
    {
      field: getCollaborationField(
        MAIN_COLLABORATION_FIELD,
        "footer",
        "default"
      ),
      doc: DEFAULT_FOOTER_DOC,
    },
  ]

  // One atomic transaction: reset each default field to a single copy of the
  // default content, then mark the document seeded so no client re-seeds it.
  ydoc.transact(() => {
    for (const { field, doc } of seeds) {
      const fragment = ydoc.getXmlFragment(field)
      if (fragment.length > 0) {
        fragment.delete(0, fragment.length)
      }
      prosemirrorJSONToYXmlFragment(schema, doc, fragment)
    }
    meta.set(HEADER_FOOTER_SEEDED_FLAG, true)
  })
}

/**
 * Adds the footnote shortcut — Cmd+Shift+F on macOS, Ctrl+Shift+F on
 * Windows/Linux (`Mod-Shift-f`) — to the main editor. `insertFootnote` is
 * provided by the Pages footnotes feature.
 *
 * Shift is used instead of Alt/Option on purpose: Option+letter produces a
 * special character on many macOS keyboard layouts (e.g. ⌥F → "ƒ"), which makes
 * Alt-based bindings unreliable in the browser, and some browsers reserve
 * ⌘+⌥+F for their own search box. The shortcut only fires while the body editor
 * is focused, so it never interferes with the header/footer or footnotes
 * overlay editors, which use their own extension sets.
 */
const FootnoteShortcut = Extension.create({
  name: "footnoteShortcut",
  addKeyboardShortcuts() {
    return {
      "Mod-Shift-f": () => insertFootnoteAndOpenEditor(this.editor),
    }
  },
})

function createEditorExtensions(
  ydoc: Y.Doc,
  provider: TiptapCollabProvider,
  user: { id: string; name: string; color: string },
  storage: SettingsStorage
) {
  const pageSettings = getPageSettings(storage)
  const documentSettings = getDocumentSettings(storage)
  const { widthCm: pageWidthCm, heightCm: pageHeightCm } =
    getEffectiveDimensions(documentSettings)

  return [
    ConvertKit.configure({
      undoRedo: false, // Collaboration provides history
      horizontalRule: false, // page-docx ships its own HorizontalRule node
      // The outermost <ol> carries a `numberingFormat` id; passing `formats`
      // lets ConvertKit generate and inject the editor-preview CSS from the same
      // registry ExportDocx uses (content-keyed and reference-counted), so the
      // on-screen markers match the export with no hand-rolled <style> element.
      // `defaultFormat` gives every newly created ordered list the decimal
      // format so plain lists (toolbar / markdown) start consistent with the picker.
      orderedListNumbering: {
        formats: NUMBERING_FORMATS,
        defaultFormat: "decimal",
      },
      link: { openOnClick: false, enableClickSelection: true },
      image: { resize: { enabled: true, alwaysPreserveAspectRatio: true } },
      pageBreak: false,
    }),
    PageBreak,
    PageBreakPagesScroll,
    Pages.configure({
      // Token names are driven by the shared constants so renaming once at
      // the top of the file flows through editor preview and DOCX export.
      placeholders: { page: PAGE_TOKEN, total: TOTAL_PAGES_TOKEN },
      differentFirstPage: pageSettings.differentFirstPage,
      differentFirstPageFooter: pageSettings.differentFirstPage,
      differentOddEven: pageSettings.differentOddEven,
      differentOddEvenFooter: pageSettings.differentOddEven,
      headerTopMargin: pageSettings.headerTopMargin,
      footerBottomMargin: pageSettings.footerBottomMargin,
      onDblClickHeaderFooterPreventClose: (event) => {
        const target = event.target as Node
        const sidebar = document.querySelector(".tiptap-sidebar")
        if (sidebar?.contains(target)) return true

        const headerEditor = document.querySelector(
          ".tiptap-header-editor-overlay"
        )
        if (headerEditor?.contains(target)) return true

        const footerEditor = document.querySelector(
          ".tiptap-footer-editor-overlay"
        )
        if (footerEditor?.contains(target)) return true

        return false
      },
      // Keep the footnotes overlay open when a double-click lands inside it (or
      // in the settings sidebar), matching the header/footer behaviour above.
      onDblClickFootnotesPreventClose: (event) => {
        const target = event.target as Node
        const sidebar = document.querySelector(".tiptap-sidebar")
        if (sidebar?.contains(target)) return true

        const footnotesEditor = document.querySelector(
          ".tiptap-footnotes-editor-overlay"
        )
        if (footnotesEditor?.contains(target)) return true

        return false
      },
      footnotes: {
        // Word-like footnotes: references in the body, content in a per-page
        // area above the footer, with an automatically-numbered double-click
        // overlay editor. The export-docx extension auto-extracts these into
        // real Word footnotes on export.
        enabled: true,
        accentColor: "var(--tt-brand-color-500)",
        extensions: (ctx: FootnotesExtensionsContext) => {
          const base = createFootnotesExtensions()
          // Sync the footnotes story through its own Y field
          // (`<field>_default_footnotes`) so every client edits the same
          // content. As with headers/footers we forward Collaboration only —
          // CollaborationCaret stays on the main editor to avoid duplicate
          // awareness carets across the shared provider.
          if (!ctx.isCollaborative) {
            return base
          }
          return [
            ...base,
            Collaboration.configure({ document: ydoc, field: ctx.field }),
          ]
        },
      },
      headerFooterExtensions: (ctx: HeaderFooterExtensionsContext) => {
        const base = createHeaderFooterExtensions()
        // Forward Collaboration so each header/footer subtype syncs through its
        // own Y field, but NOT CollaborationCaret: y-prosemirror awareness has a
        // single cursor slot per client, and the main editor + sub-editors share
        // one provider, so multiple caret plugins would paint full-row selection
        // bars across the chrome instead of thin carets.
        if (!ctx.isCollaborative) {
          return base
        }
        return [
          ...base,
          Collaboration.configure({ document: ydoc, field: ctx.field }),
        ]
      },
      accentColor: "var(--tt-brand-color-500)",
      pageFormat: {
        id: `${documentSettings.pageSize}-${documentSettings.orientation}`,
        width: cmToPixels(pageWidthCm, DPI),
        height: cmToPixels(pageHeightCm, DPI),
        margins: {
          top: cmToPixels(documentSettings.margins.top, DPI),
          right: cmToPixels(documentSettings.margins.right, DPI),
          bottom: cmToPixels(documentSettings.margins.bottom, DPI),
          left: cmToPixels(documentSettings.margins.left, DPI),
        },
      },
      pageGap: documentSettings.pageGap ?? 16,
      pageGapBackground:
        documentSettings.pageGapBackground ?? "var(--page-docx-bg-body)",
    }),
    ExportDocx.configure({
      customNodes: [pageNumberMentionDocxAdapter],
      numberingFormats: NUMBERING_FORMATS,
      headerFooterOverrides: HEADER_FOOTER_OVERRIDES,
    }),
    ExportPdf.configure({
      appId: process.env.NEXT_PUBLIC_TIPTAP_CONVERSION_APP_ID,
      token: "",
      customNodes: [pageNumberMentionPdfAdapter],
    }),
    HorizontalRule,
    TaskList,
    TaskItem.configure({ nested: true }),
    Typography,
    Selection,
    FootnoteShortcut,
    PageBreakBackspaceWorkaround,
    Collaboration.configure({ document: ydoc }),
    CollaborationCaret.configure({
      provider,
      user: { id: user.id, name: user.name, color: user.color },
    }),
  ]
}

// ============================================================================
// MAIN EDITOR COMPONENT
// ============================================================================

interface PageDocxEditorContentProps {
  invertMenu: boolean
  mode: "edit" | "preview"
  setMode: (mode: "edit" | "preview") => void
  mainEditor: Editor | null
  isEditorReady: boolean
  isCollaborationSynced: boolean
}

function PageDocxEditorContent({
  invertMenu,
  mode,
  setMode,
  mainEditor,
  isEditorReady,
  isCollaborationSynced,
}: PageDocxEditorContentProps) {
  const settingsStorage = useSettingsStorage()
  const isMobile = useIsBreakpoint()
  const { width: viewportWidth } = useWindowSize()
  const sidebar = useSidebar()
  const sidebarRef = useRef(sidebar)
  sidebarRef.current = sidebar
  const editorContainerRef = useRef<HTMLDivElement>(null)
  const sidebarRightRef = useRef<HTMLDivElement>(null)
  const pdfPreviewCardRef = useRef<HTMLDivElement>(null)
  const [hasMounted, setHasMounted] = useState(false)
  const [isPdfLoaded, setIsPdfLoaded] = useState(false)
  const [isPdfPreviewVisible, setIsPdfPreviewVisible] = useState(() => {
    const stored = settingsStorage.get<boolean>(PDF_PREVIEW_VISIBILITY_KEY)
    return stored === null ? false : stored
  })
  const [pdfToken, setPdfToken] = useState("")

  useEffect(() => {
    setHasMounted(true)

    // Apply persisted page color on mount
    const { pageColor } = getDocumentSettings(settingsStorage)
    if (pageColor && pageColor !== "transparent") {
      document.documentElement.style.setProperty(
        "--page-docx-bg-editor",
        pageColor
      )
    }
  }, [settingsStorage])

  const { editor: dynamicEditor } = useTiptapEditor(mainEditor)

  useEffect(() => {
    if (!mainEditor || !isEditorReady || !isCollaborationSynced) return

    normalizePageDocxEditorExportColors(mainEditor)
  }, [isCollaborationSynced, isEditorReady, mainEditor])

  useEffect(() => {
    if (!dynamicEditor) return

    normalizePageDocxEditorExportColors(dynamicEditor)
  }, [dynamicEditor])

  useEffect(() => {
    if (!mainEditor) return

    const markOffscreenHeaderFooterEditors = () => {
      document
        .querySelectorAll<HTMLElement>(
          ".tiptap-header-editor-offscreen, .tiptap-footer-editor-offscreen"
        )
        .forEach((container) => {
          container.setAttribute("aria-hidden", "true")
          container.setAttribute("inert", "")

          container
            .querySelectorAll<HTMLElement>(".tiptap.ProseMirror")
            .forEach((editor) => {
              editor.setAttribute("aria-hidden", "true")
              editor.setAttribute(
                "aria-label",
                "Offscreen header/footer editor"
              )
              editor.setAttribute("tabindex", "-1")
            })
        })
    }

    markOffscreenHeaderFooterEditors()

    const observer = new MutationObserver(markOffscreenHeaderFooterEditors)
    observer.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
    }
  }, [mainEditor])

  // Footnotes also set `activeEditorType` (to `"footnotes"`), but their overlay
  // is self-contained — no sidebar, no header/footer reopen. Scope the
  // header/footer flows to the header/footer overlays only, so opening a
  // footnote never yanks the header/footer editors open underneath it.
  const activeOverlayType = mainEditor?.storage.pages.activeEditorType
  const isEditingHeaderFooter =
    activeOverlayType === "header" || activeOverlayType === "footer"

  const [sidebarTab, setSidebarTab] =
    useState<SidebarTabType>("headers-footers")
  const [isDocSettingsOpen, setIsDocSettingsOpen] = useState(false)

  // ── Track page dimensions for PDF preview & zoom ────────────────────────
  const [pageWidth, setPageWidth] = useState(() => {
    const settings = getDocumentSettings(settingsStorage)
    const { widthCm } = getEffectiveDimensions(settings)
    return cmToPixels(widthCm, DPI)
  })
  const [pageHeight, setPageHeight] = useState(() => {
    const settings = getDocumentSettings(settingsStorage)
    const { heightCm } = getEffectiveDimensions(settings)
    return cmToPixels(heightCm, DPI)
  })

  const [isMenuInverted] = useState(() => shouldInvertMenuFromQuery(invertMenu))
  const { zoom, setZoom, handleFitToPage, isOverflowing } = useZoom(
    editorContainerRef,
    pageWidth
  )
  const pageState = usePageEditorState(mainEditor)
  usePageDocxHeaderFooterWorkarounds(mainEditor, pageState)
  usePageDocxFootnoteWorkarounds(mainEditor, pageState)

  const pdfPreviewPageWidth = useMemo(() => {
    if (!isMobile || viewportWidth <= 0) {
      return pageWidth
    }

    const scale = zoom / 100
    const maxDisplayWidth = Math.max(0, viewportWidth - 16)
    const displayWidth = pageWidth * scale

    return displayWidth > maxDisplayWidth ? maxDisplayWidth / scale : pageWidth
  }, [isMobile, pageWidth, viewportWidth, zoom])

  // Propagate --zoom to :root so portalled overlays (header/footer editor) can access it
  useEffect(() => {
    if (mainEditor) {
      mainEditor.commands.setZoom(zoom / 100)
    }

    document.documentElement.style.setProperty("--zoom", String(zoom / 100))
    return () => {
      document.documentElement.style.removeProperty("--zoom")
    }
  }, [mainEditor, zoom])

  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null)
  const [isConverting, setIsConverting] = useState(false)
  const { performExport, downloadExport } = usePageDocxExport(
    setPdfBlob,
    setIsConverting,
    pdfToken
  )
  const closeHeaderFooterEditors = useCallback(() => {
    mainEditor?.commands.closeHeaderEditor()
    mainEditor?.commands.closeFooterEditor()
  }, [mainEditor])

  const closeSidebar = useCallback(() => {
    const activeElement = document.activeElement

    if (
      activeElement instanceof HTMLElement &&
      activeElement.closest(".page-docx-sidebar")
    ) {
      activeElement.blur()
    }

    sidebarRef.current.setOpen(false)
  }, [])

  useEffect(() => {
    if (!isPdfPreviewVisible || pdfToken) return

    fetch("/api/convert/token")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load conversion token")
        return res.json()
      })
      .then((data) => setPdfToken(data.token ?? ""))
      .catch(() => setPdfToken(""))
  }, [isPdfPreviewVisible, pdfToken])

  const handleDocumentSettingsClick = useCallback(() => {
    if (sidebarRef.current.open) {
      setIsDocSettingsOpen(false)
      closeHeaderFooterEditors()
      closeSidebar()
    } else {
      setSidebarTab("document")
      setIsDocSettingsOpen(true)
      sidebarRef.current.setOpen(true)
    }
  }, [closeHeaderFooterEditors, closeSidebar])

  const handleSidebarClose = useCallback(() => {
    setIsDocSettingsOpen(false)
    closeHeaderFooterEditors()
    closeSidebar()
  }, [closeHeaderFooterEditors, closeSidebar])

  const showHeaderFooterSidebar = useCallback(() => {
    if (isMobile) return

    setIsDocSettingsOpen(false)
    setSidebarTab("headers-footers")
    sidebarRef.current.setOpen(true)
  }, [isMobile])
  const showHeaderFooterSidebarRef = useRef(showHeaderFooterSidebar)
  showHeaderFooterSidebarRef.current = showHeaderFooterSidebar

  const handleSidebarTabChange = useCallback(
    (tab: SidebarTabType) => {
      setSidebarTab(tab)

      if (tab === "document") {
        setIsDocSettingsOpen(true)
        closeHeaderFooterEditors()
        sidebarRef.current.setOpen(true)
        return
      }

      if (tab === "headers-footers" && !isEditingHeaderFooter && mainEditor) {
        openHeaderAndFooterEditors(mainEditor, "header", 1)
      }

      showHeaderFooterSidebar()
    },
    [
      closeHeaderFooterEditors,
      isEditingHeaderFooter,
      mainEditor,
      showHeaderFooterSidebar,
    ]
  )

  useEffect(() => {
    if (isMobile) {
      closeHeaderFooterEditors()
      closeSidebar()
    }
  }, [closeHeaderFooterEditors, closeSidebar, isMobile])

  useEffect(() => {
    if (!mainEditor) return

    const handleHeaderFooterDoubleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const zoneEl = target?.closest<HTMLElement>(
        ".tiptap-page-header, .tiptap-page-footer"
      )
      if (!zoneEl) return

      showHeaderFooterSidebarRef.current()

      const zone = zoneEl.classList.contains("tiptap-page-header")
        ? "header"
        : "footer"
      const pageNumber = Number(
        zone === "header"
          ? zoneEl.dataset.headerPageNumber
          : zoneEl.dataset.footerPageNumber
      )

      if (Number.isFinite(pageNumber)) {
        openHeaderAndFooterEditors(mainEditor, zone, pageNumber, {
          focus: true,
          scrollIntoView: false,
        })
      }
    }

    const handleOverlayEditClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (!target?.closest("[data-page-overlay]")) return

      showHeaderFooterSidebarRef.current()
    }

    mainEditor.view.dom.addEventListener(
      "dblclick",
      handleHeaderFooterDoubleClick,
      true
    )
    document.addEventListener("click", handleOverlayEditClick, true)

    return () => {
      mainEditor.view.dom.removeEventListener(
        "dblclick",
        handleHeaderFooterDoubleClick,
        true
      )
      document.removeEventListener("click", handleOverlayEditClick, true)
    }
  }, [mainEditor])

  // Automatically open/close sidebar when header/footer editing becomes active/inactive
  // Skip when document settings is open to avoid setPageFormat re-layout
  // briefly activating a header/footer editor and switching the tab.
  // Note: sidebar is accessed via ref to avoid the effect re-running on every render
  // (the sidebar context value is not memoized, so it changes every render).
  useEffect(() => {
    if (isDocSettingsOpen) return

    if (isEditingHeaderFooter) {
      sidebarRef.current.setOpen(true)

      // Open both header and footer editors so the user can navigate between
      // them, keeping focus on whichever editor was originally activated.
      const { activeEditorType, activePageNumber } =
        mainEditor?.storage.pages ?? {}
      if (mainEditor && activeEditorType && activePageNumber != null) {
        openHeaderAndFooterEditors(
          mainEditor,
          activeEditorType === "header" ? "header" : "footer",
          activePageNumber
        )
      }
    } else {
      closeSidebar()
      closeHeaderFooterEditors()
    }
  }, [
    closeHeaderFooterEditors,
    closeSidebar,
    isEditingHeaderFooter,
    isDocSettingsOpen,
    mainEditor,
  ])

  const stickyTop: Middleware = useMemo(
    () => ({
      name: "stickyTop",
      fn({ rects }) {
        if (!sidebarRightRef.current) return {}

        const sidebar = sidebarRightRef.current.getBoundingClientRect()
        const x = sidebar.left + sidebar.width / 2 - rects.floating.width / 2

        return {
          x,
          y: sidebar.top >= 80 ? 88 : 48,
        }
      },
    }),
    []
  )

  const floatingPreviewBar = useFloatingElement(
    !isMobile && isPdfPreviewVisible,
    sidebarRightRef.current,
    10,
    {
      placement: "top",
      strategy: "fixed",
      middleware: [stickyTop, shift({ padding: 8 })],
    }
  )

  const { triggerExport, isExporting, isDirty } = useAutoExport(
    mainEditor,
    performExport,
    {
      autoExportEnabled: false,
      initialExportEnabled: false,
    }
  )

  useEffect(() => {
    if (!isPdfPreviewVisible || !pdfToken || pdfBlob) return
    if (!isEditorReady || !isCollaborationSynced) return
    if (isExporting || isConverting) return
    triggerExport()
  }, [
    isCollaborationSynced,
    isConverting,
    isEditorReady,
    isExporting,
    isPdfPreviewVisible,
    pdfToken,
    pdfBlob,
    triggerExport,
  ])

  // Keep persisted UI settings and preview dimensions aligned with the live
  // Pages storage. This catches both local commands and remote Yjs config sync.
  useEffect(() => {
    if (!mainEditor) return

    const syncPreviewDimensions = () => {
      const dimensions = getPreviewDimensions(mainEditor, settingsStorage)
      setPageWidth(dimensions.width)
      setPageHeight(dimensions.height)
    }

    syncStoredSettingsFromPages(mainEditor, settingsStorage)
    syncPreviewDimensions()

    const handleTransaction = ({
      transaction,
    }: {
      transaction: { getMeta: (key: string) => unknown }
    }) => {
      const documentSettingsChanged = hasTransactionMeta(
        transaction,
        PAGES_DOCUMENT_SETTING_METAS
      )
      const pageSettingsChanged = hasTransactionMeta(
        transaction,
        PAGES_PAGE_SETTING_METAS
      )

      if (documentSettingsChanged || pageSettingsChanged) {
        syncStoredSettingsFromPages(mainEditor, settingsStorage)
      }

      if (documentSettingsChanged) {
        syncPreviewDimensions()
      }

      if (hasTransactionMeta(transaction, IMMEDIATE_PREVIEW_EXPORT_METAS)) {
        triggerExport()
      }
    }

    mainEditor.on("transaction", handleTransaction)
    return () => {
      mainEditor.off("transaction", handleTransaction)
    }
  }, [mainEditor, triggerExport, settingsStorage])

  const handlePdfLoadError = useCallback((error: Error) => {
    console.error("Failed to load PDF preview:", error)
  }, [])

  const handlePdfLoadSuccess = useCallback(() => {
    if (isPdfLoaded) return
    setIsPdfLoaded(true)
  }, [isPdfLoaded])

  const handleExport = useCallback(() => {
    if (!mainEditor) return
    downloadExport(mainEditor)
  }, [mainEditor, downloadExport])

  const isZoomed = isOverflowing
  const isPdfPreviewLoading =
    isPdfPreviewVisible && (!pdfBlob || isExporting || isConverting)
  const pdfPreviewLoadingLabel = !isCollaborationSynced
    ? "Waiting for document to sync"
    : "Almost ready"

  const onModeChange = useCallback(
    (newMode: "edit" | "preview") => {
      if (newMode === "preview" && isMobile) {
        setIsDocSettingsOpen(false)
        closeHeaderFooterEditors()
        closeSidebar()
      }

      setMode(newMode)

      if (newMode === "preview" && isDirty) {
        triggerExport()
      }
    },
    [
      closeHeaderFooterEditors,
      closeSidebar,
      isDirty,
      isMobile,
      setMode,
      triggerExport,
    ]
  )

  const handleTogglePdfPreview = useCallback(() => {
    setIsPdfPreviewVisible((prev) => {
      const newValue = !prev
      settingsStorage.set(PDF_PREVIEW_VISIBILITY_KEY, newValue)

      // Re-export when showing preview if content changed while hidden
      if (newValue && isDirty && pdfToken) {
        triggerExport()
      }
      return newValue
    })
  }, [isDirty, pdfToken, triggerExport, settingsStorage])

  useEffect(() => {
    if (!isMobile && mode === "preview") {
      setMode("edit")
    }
  }, [isMobile, mode, setMode])

  const editorContextValue = useMemo(
    () => ({ editor: mainEditor }),
    [mainEditor]
  )
  const activeSidebarTab =
    !isDocSettingsOpen && isEditingHeaderFooter ? "headers-footers" : sidebarTab

  return (
    <EditorContext.Provider value={editorContextValue}>
      <div className="page-docx__wrapper">
        <div
          className="page-docx__xl-hidden"
          data-zoomed={isZoomed ? "true" : "false"}
        />

        <Toolbar
          className="page-docx__toolbar"
          data-position={isMenuInverted ? "bottom" : "top"}
          data-variant="fixed"
          data-zoomed={isZoomed ? "true" : "false"}
        >
          <MainToolbarContent
            zoom={zoom}
            mainEditor={mainEditor}
            dynamicEditor={dynamicEditor}
            onZoomChange={setZoom}
            onFitToPage={handleFitToPage}
            onExport={handleExport}
            mode={mode}
            onModeChange={onModeChange}
            isPdfPreviewVisible={isPdfPreviewVisible}
            onTogglePdfPreview={handleTogglePdfPreview}
            isSidebarOpen={sidebar.open}
            onDocumentSettingsClick={handleDocumentSettingsClick}
          />
        </Toolbar>

        <div
          className={cn(
            "page-docx__grid-container",
            isPdfPreviewLoading && "is-loading"
          )}
          data-zoomed={isZoomed ? "true" : "false"}
          data-pdf-loaded={isPdfLoaded}
          data-pdf-visible={isPdfPreviewVisible ? "true" : "false"}
          style={
            {
              "--zoom": zoom / 100,
              "--page-docx-page-gap": `${pageState.pageGap}px`,
            } as React.CSSProperties
          }
        >
          {/* Hide the editor pane while mobile preview mode owns the viewport. */}
          {mode === "edit" && (
            <div
              className="page-docx__sidebar-left"
              data-zoomed={isZoomed ? "true" : "false"}
              ref={editorContainerRef}
            >
              {isPdfPreviewVisible && (
                <div
                  style={{
                    position: "absolute",
                    top: "-28px",
                    left: "50%",
                    transform: "translateX(-50%)",
                  }}
                >
                  <Badge variant="ghost">Tiptap editor</Badge>
                </div>
              )}
              <EditorContent
                editor={mainEditor}
                className="page-docx__editor"
                style={{
                  visibility: isEditorReady ? "visible" : "hidden",
                }}
              />
            </div>
          )}

          {/* Desktop: always render wrapper for transition; Mobile: only in preview mode */}
          {(!isMobile || (isMobile && mode === "preview")) && (
            <div
              ref={sidebarRightRef}
              className="page-docx__sidebar-right"
              data-zoomed={isZoomed ? "true" : "false"}
              style={
                isZoomed && isPdfPreviewVisible
                  ? { minWidth: pdfPreviewPageWidth * (zoom / 100) }
                  : undefined
              }
            >
              {isPdfPreviewVisible && (
                <>
                  <div
                    style={{
                      position: "absolute",
                      top: "-28px",
                      left: "50%",
                      transform: "translateX(-50%)",
                    }}
                  >
                    <Badge variant="ghost">Word preview</Badge>
                  </div>

                  {!isMobile && floatingPreviewBar.isMounted && (
                    <div
                      ref={floatingPreviewBar.ref}
                      style={{
                        ...floatingPreviewBar.style,
                        transitionProperty: "top, transform",
                        transitionDuration: "0.2s",
                        transitionTimingFunction: "ease-out",
                      }}
                      {...floatingPreviewBar.getFloatingProps()}
                    >
                      <Card style={{ borderRadius: "var(--tt-radius-lg)" }}>
                        <CardBody
                          style={{
                            display: "inline-flex",
                            padding: "0.25rem",
                          }}
                        >
                          <DocxPreviewBar
                            floating={false}
                            onDownload={handleExport}
                            onDownloadLabel="Export DOCX"
                            canDownload={
                              !!pdfBlob && !isExporting && !isConverting
                            }
                            {...(isDirty &&
                              isPdfLoaded && {
                                onRefreshLabel: "Update preview",
                                onRefresh: triggerExport,
                                onRefreshLoading: isExporting || isConverting,
                              })}
                          />
                        </CardBody>
                      </Card>
                    </div>
                  )}

                  <div
                    className="pdf-preview-container"
                    ref={pdfPreviewCardRef}
                  >
                    <div className="pdf-preview-document">
                      <PdfPreview
                        pdfBlob={pdfBlob}
                        onLoadError={handlePdfLoadError}
                        onLoadSuccess={handlePdfLoadSuccess}
                        zoom={zoom}
                        pageWidth={pdfPreviewPageWidth}
                        pageHeight={pageHeight}
                      />
                    </div>
                    {isPdfPreviewLoading && (
                      <LoadingOverlay
                        targetRef={pdfPreviewCardRef}
                        hasMounted={hasMounted}
                        label={pdfPreviewLoadingLabel}
                      />
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <PageDocxSidebar
          mainEditor={mainEditor}
          activeTab={activeSidebarTab}
          onActiveTabChange={handleSidebarTabChange}
          onClose={handleSidebarClose}
        />
      </div>
    </EditorContext.Provider>
  )
}

function PageDocxEditorMain({
  provider,
  ydoc,
  initialContent,
  invertMenu,
  mode,
  setMode,
}: PageDocxEditorMainProps) {
  const { user } = useUser()
  const settingsStorage = useSettingsStorage()
  const [isEditorReady, setIsEditorReady] = useState(false)
  const [isCollaborationSynced, setIsCollaborationSynced] = useState(
    () => provider.isSynced
  )
  const hasSeededInitialContentRef = useRef(false)

  useEffect(() => {
    if (provider.isSynced) {
      setIsCollaborationSynced(true)

      // For whatever reason we have attached a `-webkit-text-size-adjust: auto` to the editor
      // after the collaboration provider has synced. This is a workaround to fix safari issue
      // which causes some words not being scale correctly when zooming in/out.
      const editorEl = document.querySelector(
        ".page-docx__editor .tiptap.ProseMirror"
      ) as HTMLElement
      if (editorEl) {
        editorEl.style.webkitTextSizeAdjust = "auto"
        document.body.style.webkitTextSizeAdjust = "auto"
      }
      return
    }

    const handleSynced = () => setIsCollaborationSynced(true)

    provider.on("synced", handleSynced)
    return () => {
      provider.off("synced", handleSynced)
    }
  }, [provider])

  const mainEditor = useEditor({
    immediatelyRender: false,
    editorProps: {
      attributes: {
        autocomplete: "off",
        autocorrect: "off",
        autocapitalize: "off",
        spellcheck: "false",
        "aria-label": "Main content area, start typing to enter text.",
      },
    },
    extensions: createEditorExtensions(ydoc, provider, user, settingsStorage),
    // Pages extension injects its layout stylesheet (page width, paper bg,
    // border, centered margin) from its own onCreate. Hide EditorContent
    // until that has run to avoid the unstyled-flash on first render.
    onCreate: () => setIsEditorReady(true),
  })

  const pageState = usePageEditorState(mainEditor)
  usePageDocxOverlayLabels(mainEditor)
  usePageDocxOverlayFocus(mainEditor)

  useEffect(() => {
    if (
      !mainEditor ||
      !initialContent ||
      !isCollaborationSynced ||
      hasSeededInitialContentRef.current
    ) {
      return
    }

    hasSeededInitialContentRef.current = true
    seedInitialContent(ydoc, mainEditor.schema, initialContent)
  }, [initialContent, isCollaborationSynced, mainEditor, ydoc])

  if (!mainEditor) {
    return null
  }

  const activeHeaderFooterPageNumber =
    pageState.activeEditorType === "header" ||
    pageState.activeEditorType === "footer"
      ? pageState.activePageNumber
      : null

  return (
    <SidebarProvider
      side="right"
      variant="elevated"
      mode="overlay"
      appearance="subdued"
      resizable={true}
      defaultOpen={false}
      storageKey="page-docx-sidebar"
      defaultWidth={299}
      minWidth={299}
      maxWidth={600}
    >
      <PageDocxEditorContent
        invertMenu={invertMenu}
        mode={mode}
        setMode={setMode}
        mainEditor={mainEditor}
        isEditorReady={isEditorReady}
        isCollaborationSynced={isCollaborationSynced}
      />

      <PageDocxHeaderFooterOverlays
        root={mainEditor.view.root as unknown as HTMLElement}
        activePageNumber={activeHeaderFooterPageNumber}
        onEdit={(el, zone) => {
          if (!mainEditor) return

          const pageNumber =
            zone === "header"
              ? Number(el.dataset.headerPageNumber)
              : zone === "footer"
                ? Number(el.dataset.footerPageNumber)
                : null

          if (pageNumber == null) return

          openHeaderAndFooterEditors(
            mainEditor,
            zone === "header" ? "header" : "footer",
            pageNumber,
            { focus: true }
          )
        }}
      />
    </SidebarProvider>
  )
}

function PageDocxCollabSetupError() {
  return (
    <div className="page-docx__setup-error" role="alert">
      <strong>Tiptap Collaboration is not configured.</strong>
      <span>
        Set NEXT_PUBLIC_TIPTAP_COLLAB_APP_ID and
        NEXT_PUBLIC_TIPTAP_COLLAB_TOKEN, or provide an API endpoint via
        NEXT_PUBLIC_USE_JWT_TOKEN_API_ENDPOINT.
      </span>
    </div>
  )
}

function PageDocxEditorWithCollaboration({
  initialContent,
  invertMenu,
}: {
  initialContent?: JSONContent
  invertMenu: boolean
}) {
  const { provider, ydoc, setupError } = useCollab()
  const [mode, setMode] = useState<"edit" | "preview">("edit")
  const isMobile = useIsBreakpoint()

  // Seed the default header/footer into their collaborative Y fields once the
  // provider has synced. Gating on sync makes emptiness reflect the server: a
  // fresh room gets the NDA chrome, a returning room keeps whatever was edited.
  // It writes at the Y level, so it works regardless of whether the inner
  // editors (created later by Pages) have bound to their fragments yet.
  const hasSeededHeaderFooterRef = useRef(false)
  useEffect(() => {
    if (!provider) {
      return
    }

    const seed = () => {
      if (hasSeededHeaderFooterRef.current) {
        return
      }
      hasSeededHeaderFooterRef.current = true
      seedHeaderFooterDefaults(ydoc)
    }

    if (provider.isSynced) {
      seed()
      return
    }

    provider.on("synced", seed)
    return () => {
      provider.off("synced", seed)
    }
  }, [provider, ydoc])

  if (setupError) {
    return <PageDocxCollabSetupError />
  }

  if (!provider) {
    return null
  }

  return (
    <>
      <PageDocxEditorMain
        provider={provider}
        ydoc={ydoc}
        initialContent={initialContent}
        invertMenu={invertMenu}
        mode={mode}
        setMode={setMode}
      />
      {isMobile && mode === "preview" && (
        <NoteBanner
          message="Note: DOCX preview works best on desktop due to the split layout."
          style={{
            top: "3.25rem",
            width: "100%",
          }}
        />
      )}
    </>
  )
}

// ============================================================================
// EXPORTED COMPONENT
// ============================================================================

export function PageDocxEditor({
  initialContent,
  room,
  invertMenu = false,
  settingsStorage = localStorageAdapter,
}: PageDocxEditorProps) {
  const [defaultRoom] = useState(createDefaultRoom)
  const effectiveRoom = room ?? defaultRoom
  const roomSettingsStorage = useMemo(
    () =>
      createPageDocxRoomSettingsStorage(settingsStorage, effectiveRoom, {
        cleanupLocalStorage: settingsStorage === localStorageAdapter,
      }),
    [effectiveRoom, settingsStorage]
  )

  return (
    <SettingsStorageProvider storage={roomSettingsStorage}>
      <UserProvider>
        <CollabProvider room={effectiveRoom}>
          <PageDocxEditorWithCollaboration
            initialContent={initialContent}
            invertMenu={invertMenu}
          />
        </CollabProvider>
      </UserProvider>
    </SettingsStorageProvider>
  )
}
