"use client"
import { useEffect, useMemo, useRef, useState } from "react"
import { EditorContent, EditorContext, useEditor } from "@tiptap/react"
import type { Editor } from "@tiptap/react"
import { StarterKit } from "@tiptap/starter-kit"
import { MermaidCodeBlock } from "@/editors/mermaid-code"
import { TextStyleKit } from "@tiptap/extension-text-style"
import { TextAlign } from "@tiptap/extension-text-align"
import { Highlight } from "@tiptap/extension-highlight"
import { Subscript } from "@tiptap/extension-subscript"
import { Superscript } from "@tiptap/extension-superscript"
import { TaskList, TaskItem } from "@tiptap/extension-list"
import { Image } from "@tiptap/extension-image"
import { noteMarkdown, TemplateButton } from "@/editors/templates"
import { Typography } from "@tiptap/extension-typography"
import { CharacterCount, Selection } from "@tiptap/extensions"
import { Download, FileText, History, ListTree, Minus, Printer, Quote, Settings2, SeparatorHorizontal, Table2, Trash2 } from "lucide-react"

import { HorizontalRule } from "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension"
import { ImageUploadNode } from "@/components/tiptap-node/image-upload-node/image-upload-node-extension"
import { TableKit } from "@/components/tiptap-node/table-node/extensions/table-node-extension"
import { Indent } from "@/components/tiptap-extension/indent-extension"
import { handleImageUpload, MAX_FILE_SIZE } from "@/lib/tiptap-utils"
import { Toolbar, ToolbarGroup, ToolbarSeparator } from "@/components/tiptap-ui-primitive/toolbar"
import { UndoRedoButton } from "@/components/tiptap-ui/undo-redo-button"
import { HeadingDropdownMenu } from "@/components/tiptap-ui/heading-dropdown-menu"
import { FontFamilyDropdownMenu } from "@/components/tiptap-ui/font-family-dropdown-menu"
import { FontSizeDropdownMenu } from "@/components/tiptap-ui/font-size-dropdown-menu"
import { ListDropdownMenu } from "@/components/tiptap-ui/list-dropdown-menu"
import { MarkButton } from "@/components/tiptap-ui/mark-button"
import { TextAlignButton } from "@/components/tiptap-ui/text-align-button"
import { ColorTextPopover } from "@/components/tiptap-ui/color-text-popover"
import { ColorHighlightPopover } from "@/components/tiptap-ui/color-highlight-popover"
import { LinkPopover } from "@/components/tiptap-ui/link-popover"
import { LineSpacingDropdownMenu } from "@/components/tiptap-ui/line-spacing-dropdown-menu"
import { IndentButton } from "@/components/tiptap-ui/indent-button"
import { ImageUploadButton } from "@/components/tiptap-ui/image-upload-button"
import { PopButton } from "@/components/common"
import { EXEGESIS_STYLES, scriptureCitation, workBibliography, workNote, type ExegesisStyle, type WorkCite } from "@/lib/cite"
import { fmtRef, parseRef } from "@/lib/data"
import { BIBLES } from "@/data/catalog"

import "@/components/tiptap-node/blockquote-node/blockquote-node.scss"
import "@/components/tiptap-node/code-block-node/code-block-node.scss"
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss"
import "@/components/tiptap-node/list-node/list-node.scss"
import "@/components/tiptap-node/image-node/image-node.scss"
import "@/components/tiptap-node/heading-node/heading-node.scss"
import "@/components/tiptap-node/paragraph-node/paragraph-node.scss"
import "@/components/tiptap-node/image-upload-node/image-upload-node.scss"
import "@/editors/editors.scss"

import { PageBreak } from "./PageBreak"
import { download, safeName, toDocxBlob, toHtmlFile, toMarkdown } from "./export"
import { PAGE_MM, type DocRecord, type DocSettings, type DocVersion } from "../storage/docs-store"
import { useSidebar } from "../sidebars"

const MM = 3.7795
const FONTS = [["Georgia (serif)", "Georgia, 'Times New Roman', serif"], ["Times New Roman", "'Times New Roman', Times, serif"], ["Calibri / Sans", "Calibri, 'Segoe UI', Arial, sans-serif"], ["Arial", "Arial, Helvetica, sans-serif"], ["Courier", "'Courier New', monospace"]] as const
interface Heading { level: number; text: string; pos: number }
const headingsOf = (editor: Editor): Heading[] => { const out: Heading[] = []; editor.state.doc.descendants((n, pos) => { if (n.type.name === "heading" && n.textContent.trim()) out.push({ level: n.attrs.level, text: n.textContent, pos }) }); return out }
const cssStr = (s: string) => `"${s.replace(/["\\\n]/g, " ")}"`

export function DocumentEditor({ rec, onChange }: { rec: DocRecord; onChange: (patch: Partial<DocRecord>) => void }) {
  const [outline, setOutline] = useState<Heading[]>([]); const [versionsOn, setVersionsOn] = useState(false); const [words, setWords] = useState(rec.words); const [label, setLabel] = useState("")
  const outlineBar = useSidebar("outline")
  const side = versionsOn ? "versions" : outlineBar.open ? "outline" : null
  const s = rec.settings; const set = (p: Partial<DocSettings>) => onChange({ settings: { ...s, ...p } })
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const editor = useEditor({
    immediatelyRender: false,
    content: rec.json as any,
    editorProps: { attributes: { class: "sw-doc-content", "aria-label": "Document body" } },
    extensions: [
      StarterKit.configure({ codeBlock: false, horizontalRule: false, link: { openOnClick: false } }), MermaidCodeBlock, HorizontalRule, TextStyleKit, TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ multicolor: true }), Subscript, Superscript, TaskList, TaskItem.configure({ nested: true }), Image.configure({ allowBase64: true }), Typography, Selection, Indent,
      TableKit.configure({ table: { resizable: true, cellMinWidth: 80 } }), CharacterCount, PageBreak,
      ImageUploadNode.configure({ accept: "image/*", maxSize: MAX_FILE_SIZE, limit: 3, upload: handleImageUpload, onError: e => console.error("Upload failed:", e) }),
    ],
    onUpdate: ({ editor }) => {
      setOutline(headingsOf(editor)); const w = editor.storage.characterCount.words(); setWords(w)
      clearTimeout(timer.current); timer.current = setTimeout(() => onChange({ json: editor.getJSON(), words: w, markdown: noteMarkdown(rec.title, [], [], toMarkdown(editor.getJSON())) }), 600)
    },
  })
  useEffect(() => { if (editor) setOutline(headingsOf(editor)) }, [editor])
  useEffect(() => () => { clearTimeout(timer.current) }, [])
  // flush pending edits when the panel unmounts
  useEffect(() => () => { if (editor && !editor.isDestroyed) onChange({ json: editor.getJSON(), words: editor.storage.characterCount.words() }) }, [editor]) // eslint-disable-line

  const [bw, bh] = PAGE_MM[s.size]; const [pw, ph] = s.orientation === "landscape" ? [bh, bw] : [bw, bh]
  const sheetVars = { "--page-w": `${pw * MM}px`, "--page-h": `${ph * MM}px`, "--page-m": `${s.marginMm * MM}px` } as React.CSSProperties
  const printCss = useMemo(() => `@media print { @page { size: ${pw}mm ${ph}mm; margin: ${s.marginMm}mm; ${s.header ? `@top-center { content: ${cssStr(s.header)}; font: 9pt sans-serif; color: #666 }` : ""} @bottom-center { content: ${s.footer ? cssStr(s.footer + (s.pageNumbers ? "  ·  " : "")) : '""'}${s.pageNumbers ? " counter(page)" : ""}; font: 9pt sans-serif; color: #666 } } }`, [pw, ph, s.marginMm, s.header, s.footer, s.pageNumbers])
  const snapshot = (lbl: string) => { if (!editor) return; const v: DocVersion = { id: crypto.randomUUID(), at: Date.now(), label: lbl || "Snapshot", json: editor.getJSON(), words }; onChange({ versions: [v, ...rec.versions].slice(0, 40), json: editor.getJSON(), words }); setLabel("") }
  const restore = (v: DocVersion) => { if (!editor || !confirm(`Restore “${v.label}”? Your current text is saved as a version first.`)) return; const cur: DocVersion = { id: crypto.randomUUID(), at: Date.now(), label: "Before restore", json: editor.getJSON(), words }; editor.commands.setContent(v.json as any, { emitUpdate: true }); onChange({ versions: [cur, ...rec.versions].slice(0, 40), json: v.json, words: v.words }) }
  const exportAs = async (kind: "docx" | "md" | "html" | "txt") => {
    if (!editor) return; const base = safeName(rec.title); const json = editor.getJSON()
    if (kind === "docx") download(`${base}.docx`, await toDocxBlob(rec.title, json, s))
    else if (kind === "md") download(`${base}.md`, `# ${rec.title}\n\n${toMarkdown(json)}`, "text/markdown")
    else if (kind === "html") download(`${base}.html`, toHtmlFile(rec.title, editor.getHTML(), s), "text/html")
    else download(`${base}.txt`, editor.getText({ blockSeparator: "\n\n" }), "text/plain")
  }
  if (!editor) return <div className="empty">Loading editor…</div>
  const Btn = ({ title, onClick, children, on }: { title: string; onClick: () => void; children: React.ReactNode; on?: boolean }) => <button type="button" className={"sw-docbtn" + (on ? " on" : "")} title={title} aria-label={title} onClick={onClick}>{children}</button>

  return <EditorContext.Provider value={{ editor }}>
    <style>{printCss}</style>
    <div className="sw-doc-shell">
      <Toolbar className="sw-doc-toolbar">
        <ToolbarGroup><UndoRedoButton action="undo" /><UndoRedoButton action="redo" /></ToolbarGroup><ToolbarSeparator />
        <ToolbarGroup><HeadingDropdownMenu levels={[1, 2, 3, 4]} /><FontFamilyDropdownMenu /><FontSizeDropdownMenu /></ToolbarGroup><ToolbarSeparator />
        <ToolbarGroup><MarkButton type="bold" /><MarkButton type="italic" /><MarkButton type="underline" /><MarkButton type="strike" /><MarkButton type="superscript" /><MarkButton type="subscript" /><ColorTextPopover /><ColorHighlightPopover /><LinkPopover /></ToolbarGroup><ToolbarSeparator />
        <ToolbarGroup><TextAlignButton align="left" /><TextAlignButton align="center" /><TextAlignButton align="right" /><TextAlignButton align="justify" /><LineSpacingDropdownMenu /></ToolbarGroup><ToolbarSeparator />
        <ToolbarGroup><ListDropdownMenu types={["bulletList", "orderedList", "taskList"]} /><IndentButton action="outdent" /><IndentButton action="indent" /></ToolbarGroup><ToolbarSeparator />
        <ToolbarGroup><ImageUploadButton text="" /><TemplateButton />
          <Btn title="Insert table (3 × 3)" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><Table2 size={16} /></Btn>
          <Btn title="Horizontal rule" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus size={16} /></Btn>
          <Btn title="Page break (Ctrl/Cmd+Enter)" onClick={() => editor.chain().focus().setPageBreak().run()}><SeparatorHorizontal size={16} /></Btn>
          <CiteButton editor={editor} style={(s.citeStyle ?? "SBL") as ExegesisStyle} setStyle={citeStyle => set({ citeStyle })} /></ToolbarGroup>
        <span style={{ flex: 1 }} />
        <ToolbarGroup>
          <PopButton className="sw-docbtn" icon={<Settings2 size={16} />} label="Page" title="Page setup" items={() => <div style={{ padding: 8, width: 270, display: "grid", gap: 8, fontSize: 13 }}>
            <label>Paper <select className="sel" value={s.size} onChange={e => set({ size: e.target.value as DocSettings["size"] })}><option>A4</option><option>Letter</option><option>Legal</option></select> <select className="sel" value={s.orientation} onChange={e => set({ orientation: e.target.value as DocSettings["orientation"] })}><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label>
            <label>Margins (mm) <input className="field" type="number" min={5} max={60} style={{ width: 70 }} value={s.marginMm} onChange={e => set({ marginMm: Math.min(60, Math.max(5, +e.target.value || 25)) })} /></label>
            <label>Default font <select className="sel" value={s.font} onChange={e => set({ font: e.target.value })}>{FONTS.map(([n, v]) => <option key={n} value={v}>{n}</option>)}</select></label>
            <label>Header <input className="field" style={{ width: "100%" }} value={s.header} onChange={e => set({ header: e.target.value })} placeholder="Printed at the top of every page" /></label>
            <label>Footer <input className="field" style={{ width: "100%" }} value={s.footer} onChange={e => set({ footer: e.target.value })} /></label>
            <label><input type="checkbox" checked={s.pageNumbers} onChange={e => set({ pageNumbers: e.target.checked })} /> Page numbers</label>
            <label>Zoom <input type="range" min={60} max={160} step={10} value={s.zoom} onChange={e => set({ zoom: +e.target.value })} /> {s.zoom}%</label>
            <small style={{ color: "var(--muted)" }}>Header, footer and page numbers appear when printing / saving as PDF (Chromium-based browsers) and in DOCX export.</small></div>} />
          <Btn title={outlineBar.open ? "Hide outline" : "Show outline"} on={side === "outline"} onClick={() => { if (side === "outline") outlineBar.setOpen(false); else { setVersionsOn(false); outlineBar.setOpen(true) } }}><ListTree size={16} /></Btn>
          <Btn title="Version history" on={side === "versions"} onClick={() => setVersionsOn(v => !v)}><History size={16} /></Btn>
          <PopButton className="sw-docbtn" icon={<Download size={16} />} label="Export" title="Export" items={close => <>{([["docx", "Word document (.docx)"], ["md", "Markdown (.md)"], ["html", "Web page (.html)"], ["txt", "Plain text (.txt)"]] as const).map(([k, l]) => <button key={k} onClick={() => { close(); exportAs(k) }}><FileText size={14} />{l}</button>)}</>} />
          <Btn title="Print / save as PDF" onClick={() => window.print()}><Printer size={16} /></Btn></ToolbarGroup>
      </Toolbar>
      <div className="sw-doc-body">
        {side && <aside className="sw-doc-side" aria-label={side === "outline" ? "Outline" : "Version history"}>
          {side === "outline" ? <><h4>Outline</h4>{!outline.length && <p className="sw-muted">Headings you add appear here.</p>}{outline.map((h, i) => <button key={i} className="sw-outline-row" style={{ paddingLeft: 8 + (h.level - 1) * 12 }} onClick={() => { editor.commands.focus(h.pos + 1); const el = editor.view.nodeDOM(h.pos) as HTMLElement | null; el?.scrollIntoView({ block: "start", behavior: "smooth" }) }}>{h.text}</button>)}</>
            : <><h4>Versions</h4><form style={{ display: "flex", gap: 6 }} onSubmit={e => { e.preventDefault(); snapshot(label.trim()) }}><input className="field" style={{ flex: 1, minWidth: 0 }} placeholder="Label (optional)" aria-label="Version label" value={label} onChange={e => setLabel(e.target.value)} /><button className="btn sm">Save</button></form>
              {!rec.versions.length && <p className="sw-muted">No saved versions yet.</p>}
              {rec.versions.map(v => <div key={v.id} className="sw-version"><b>{v.label}</b><small>{new Date(v.at).toLocaleString()} · {v.words} words</small><span><button className="btn ghost sm" onClick={() => restore(v)}>Restore</button><button className="icon-btn" aria-label="Delete version" onClick={() => onChange({ versions: rec.versions.filter(x => x.id !== v.id) })}><Trash2 size={13} /></button></span></div>)}</>}
        </aside>}
        <div className="sw-doc-scroll">
          <div className="sw-doc-zoom" style={{ zoom: s.zoom / 100 }}>
            <div className="sw-doc-sheet" style={{ ...sheetVars, fontFamily: s.font }}>
              <div className="sw-doc-guides" aria-hidden="true" />
              {s.header && <div className="sw-doc-hf sw-doc-header" aria-hidden="true">{s.header}</div>}
              <EditorContent editor={editor} role="presentation" />
              {(s.footer || s.pageNumbers) && <div className="sw-doc-hf sw-doc-footer" aria-hidden="true">{s.footer}{s.footer && s.pageNumbers ? " · " : ""}{s.pageNumbers ? "page numbers on print" : ""}</div>}
            </div>
          </div>
        </div>
      </div>
      <div className="sw-doc-status"><span>{words.toLocaleString()} words</span><span>{s.citeStyle ?? "SBL"} citations</span><span>{s.size} · {s.orientation} · {s.marginMm} mm margins</span><span>≈ {Math.max(1, Math.ceil(words / 450))} page{words > 450 ? "s" : ""}</span><span style={{ flex: 1 }} /><span>Saved locally (IndexedDB)</span></div>
    </div>
  </EditorContext.Provider>
}

function CiteButton({ editor, style, setStyle }: { editor: Editor; style: ExegesisStyle; setStyle: (s: ExegesisStyle) => void }) {
  const [refText, setRefText] = useState("John 3:16"); const [version, setVersion] = useState("KJV")
  const [author, setAuthor] = useState(""); const [title, setTitle] = useState(""); const [year, setYear] = useState(""); const [pages, setPages] = useState("")
  const work = (): WorkCite => ({ author, title, year, pages })
  const scripture = () => { const parsed = parseRef(refText); return scriptureCitation(parsed ? fmtRef(parsed) : refText.trim(), version, style) }
  const insert = (text: string) => editor.chain().focus().insertContent(text).run()
  const addBiblio = () => {
    const entry = workBibliography(work(), style)
    let has = false
    editor.state.doc.descendants(n => { if (n.type.name === "heading" && /^bibliography|references$/i.test(n.textContent.trim())) has = true })
    const nodes: object[] = []
    if (!has) nodes.push({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: style === "Harvard" ? "References" : "Bibliography" }] })
    nodes.push({ type: "paragraph", content: [{ type: "text", text: entry }] })
    editor.chain().focus("end").insertContent(nodes).run()
  }
  const field = (label: string, value: string, set: (v: string) => void, placeholder?: string) => <label style={{ display: "grid", gap: 2 }}>{label}<input className="field" value={value} placeholder={placeholder} onChange={e => set(e.target.value)} /></label>
  return <PopButton className="sw-docbtn" icon={<Quote size={16} />} label="Cite" title="Insert a citation" items={() => <div style={{ padding: 10, width: 300, display: "grid", gap: 8, fontSize: 13 }} onMouseDown={e => e.stopPropagation()}>
    <label>Style <select className="sel" aria-label="Citation style" value={style} onChange={e => setStyle(e.target.value as ExegesisStyle)}>{EXEGESIS_STYLES.map(f => <option key={f}>{f}</option>)}</select></label>
    <div style={{ fontWeight: 700 }}>Scripture</div>
    {field("Reference", refText, setRefText, "John 3:16")}
    <label>Version <select className="sel" aria-label="Bible version" value={version} onChange={e => setVersion(e.target.value)}>{BIBLES.map(b => <option key={b.id} value={b.abbr ?? b.id}>{b.abbr}</option>)}</select></label>
    <div style={{ color: "var(--muted)", fontSize: 12 }}>{scripture()}</div>
    <button className="btn sm" onClick={() => insert(scripture() + " ")}>Insert in the paragraph</button>
    <div style={{ fontWeight: 700, marginTop: 4 }}>Secondary source</div>
    {field("Author", author, setAuthor, "Brown, David")}
    {field("Title", title, setTitle, "Commentary title")}
    <div style={{ display: "flex", gap: 6 }}>{field("Year", year, setYear, "1871")}{field("Pages", pages, setPages, "214")}</div>
    <div style={{ color: "var(--muted)", fontSize: 12 }}>{author || title ? workNote(work(), style) : "SBL and Chicago insert a note. Harvard inserts (Author year)."}</div>
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      <button className="btn sm" disabled={!author && !title} onClick={() => insert(workNote(work(), style) + " ")}>Insert citation</button>
      <button className="btn sm" disabled={!author && !title} onClick={addBiblio}>Add to bibliography</button>
    </div>
    <small style={{ color: "var(--muted)" }}>Check the result against the current SBL, Chicago, or Harvard guide. Biblical books are not italicised.</small>
  </div>} />
}
