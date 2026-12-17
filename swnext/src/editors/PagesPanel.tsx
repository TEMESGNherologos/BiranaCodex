"use client"
import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronDown, ChevronRight, FolderPlus, ListTree, Plus, Star, Trash2, FileText } from "lucide-react"
import type { Tab } from "@/store"
import { NotionEditor, LoadingSpinner } from "@/components/tiptap-templates/notion-like/notion-like-editor"
import { usePages, usePageDoc, type PageMeta } from "./storage/pages-store"
import { HideList, ShowList, useSidebar } from "./sidebars"
import { PropertiesPanel } from "./vault"
import { MarkdownView } from "./markdown-view"
import { importMarkdownNotes } from "./import-md"
import { noteMarkdown, saveMarkdownFile } from "./templates"
import { toMarkdown } from "./doc/export"
import { ADVANCED_MARKDOWN, FLEXBOX_GUIDE, MERMAID_GUIDE, PLANTUML_GUIDE } from "./md-html"
import "@/components/tiptap-templates/notion-like/notion-like-editor.scss"
import "./editors.scss"

const ICONS = ["📄", "📖", "📝", "💡", "✝️", "📚", "🗺️", "⭐", "🕊️", "🔥", "🌿", "❓"]

function NoteSurface({ page }: { page: PageMeta }) {
  const update = usePages(s => s.update)
  const [reading, setReading] = useState(Boolean(page.markdown))
  if (page.kind === "folder") return <div className="empty" style={{ flex: 1 }}><FileText size={28} /><p>This is a folder. Drop Markdown files onto it, or add a note inside.</p></div>
  return <>
    <PropertiesPanel title={page.title} tags={page.tags ?? []} props={page.props ?? []} onTitle={title => update(page.id, { title })} onTags={tags => update(page.id, { tags })} onProps={props => update(page.id, { props })} />
    {page.markdown && reading ? <div className="sw-editor-host"><div className="ptool"><span style={{ fontSize: 12, color: "var(--muted)" }}>Reading the imported note</span><span style={{ flex: 1 }} /><button className="btn sm" onClick={() => setReading(false)}>Edit in blocks</button></div><div style={{ overflow: "auto" }}><MarkdownView source={page.markdown} /></div></div>
      : <div className="sw-editor-host">{page.markdown && <div className="ptool"><button className="btn sm" onClick={() => setReading(true)}>Reading view</button></div>}<PageBody page={page} /></div>}
  </>
}

function PageBody({ page }: { page: PageMeta }) {
  const { doc, ready } = usePageDoc(page.id); const update = usePages(s => s.update); const t = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(t.current), [])
  if (!doc || !ready) return <LoadingSpinner text="Opening page…" />
  return <NotionEditor ydoc={doc} onTextChange={(text, md) => { clearTimeout(t.current); t.current = setTimeout(() => update(page.id, { text: text.slice(0, 4000), markdown: noteMarkdown(page.title, page.tags ?? [], page.props ?? [], md) }), 700) }} />
}

/** Editor #2 — Notion-style pages: a page tree, block editor with slash commands, drag handles, tables, TOC. Each page is its own IndexedDB database. */
export default function PagesPanel({ tab }: { tab: Tab }) {
  const { pages, create, update, remove, move, ensureVault } = usePages()
  const listBar = useSidebar("notes"); const outline = useSidebar("outline")
  const [cur, setCur] = useState<string | null>(tab.props.open ?? null); const [q, setQ] = useState(""); const [open, setOpen] = useState<Record<string, boolean>>({}); const [drag, setDrag] = useState<string | null>(null)
  useEffect(() => { if (tab.props.open) setCur(tab.props.open) }, [tab.props.open])
  useEffect(() => { ensureVault() }, [ensureVault])
  const page = pages.find(p => p.id === (cur ?? pages.filter(x => !x.parentId)[0]?.id))
  const kids = (pid: string | null) => pages.filter(p => p.parentId === pid).sort((a, b) => a.order - b.order)
  const crumbs = useMemo(() => { const out: PageMeta[] = []; let c = page; while (c) { out.unshift(c); c = pages.find(p => p.id === c!.parentId) } return out }, [page, pages])
  const hits = q ? pages.filter(p => (p.title + " " + p.text).toLowerCase().includes(q.toLowerCase())) : []
  const Row = ({ p, depth }: { p: PageMeta; depth: number }) => { const ch = kids(p.id); const isOpen = open[p.id] ?? true
    return <div><div className={"tree-row" + (p.id === page?.id ? " on" : "")} style={{ paddingLeft: 6 + depth * 14 }} draggable onDragStart={() => setDrag(p.id)} onDragOver={e => e.preventDefault()} onDrop={e => { e.stopPropagation(); e.preventDefault(); const file = e.dataTransfer.files.length || [...e.dataTransfer.items].some(i => i.kind === "file"); if (file) { void importMarkdownNotes(e.dataTransfer, p.kind === "folder" ? p.id : p.parentId); return } if (drag) move(drag, p.id); setDrag(null) }}>
      <button aria-label={isOpen ? "Collapse" : "Expand"} style={{ visibility: ch.length ? "visible" : "hidden" }} onClick={() => setOpen(o => ({ ...o, [p.id]: !isOpen }))}>{isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}</button>
      <button style={{ flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} onClick={() => setCur(p.id)}>{p.icon} {p.title || "Untitled"}</button>
      <button className="icon-btn" aria-label={`Add inside ${p.title || "Untitled"}`} title="Add a note inside" onClick={() => { const id = create(p.id); setOpen(o => ({ ...o, [p.id]: true })); setCur(id) }}><Plus size={13} /></button></div>
      {isOpen && ch.map(c => <Row key={c.id} p={c} depth={depth + 1} />)}</div> }
  return <div className="reader" style={{ minHeight: 0 }}>
    {listBar.open ? <aside className="note-list" style={{ width: 250, display: "flex", flexDirection: "column" }} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const files = e.dataTransfer.files.length || [...e.dataTransfer.items].some(i => i.kind === "file"); if (files) { const parent = page?.kind === "folder" ? page.id : null; void importMarkdownNotes(e.dataTransfer, parent); return } if (drag) move(drag, null); setDrag(null) }}>
      <div style={{ padding: 8, display: "grid", gap: 6 }}><div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}><button className="btn sm" onClick={() => setCur(create(page?.kind === "folder" ? page.id : null))}><Plus size={13} style={{ verticalAlign: -2 }} /> New note</button><button className="btn sm" onClick={() => setCur(create(null, { kind: "folder", title: "New folder", icon: "📁" }))}><FolderPlus size={13} style={{ verticalAlign: -2 }} /> Folder</button><button className="btn ghost sm" onClick={() => setCur(create(null, { title: "Advanced Markdown", icon: "📘", tags: ["syntax"], markdown: ADVANCED_MARKDOWN, text: ADVANCED_MARKDOWN.slice(0, 4000) }))}>Syntax</button><button className="btn ghost sm" onClick={() => setCur(create(null, { title: "Mermaid diagrams", icon: "🗺️", tags: ["mermaid"], markdown: MERMAID_GUIDE, text: MERMAID_GUIDE.slice(0, 4000) }))}>Diagrams</button><button className="btn ghost sm" onClick={() => setCur(create(null, { title: "PlantUML", icon: "🌿", tags: ["plantuml"], markdown: PLANTUML_GUIDE, text: PLANTUML_GUIDE.slice(0, 4000) }))}>PlantUML</button><button className="btn ghost sm" onClick={() => setCur(create(null, { title: "Flexbox alignment", icon: "↔️", tags: ["flexbox"], markdown: FLEXBOX_GUIDE, text: FLEXBOX_GUIDE.slice(0, 4000) }))}>Flexbox</button><span style={{ flex: 1 }} /><HideList onClick={listBar.toggle} label="note list" /><span className="pill" title="Drag Markdown files or a folder of them onto this list">{pages.length}</span></div>
        <input className="field" placeholder="Search notes" aria-label="Search notes" value={q} onChange={e => setQ(e.target.value)} /></div>
      <div style={{ overflow: "auto", flex: 1 }}>
        {q ? hits.map(p => <button key={p.id} className="note-item" onClick={() => { setCur(p.id); setQ("") }}><b>{p.icon} {p.title || "Untitled"}</b><small>{p.text.slice(0, 80)}</small></button>) : <>
          {pages.some(p => p.favorite) && <><div className="mh" style={{ padding: "6px 10px", fontSize: 11, color: "var(--faint)", fontWeight: 700 }}>FAVORITES</div>{pages.filter(p => p.favorite).map(p => <button key={p.id} className="tree-row" style={{ width: "100%" }} onClick={() => setCur(p.id)}>{p.icon} {p.title || "Untitled"}</button>)}</>}
          <div className="mh" style={{ padding: "6px 10px", fontSize: 11, color: "var(--faint)", fontWeight: 700 }}>NOTES</div>{kids(null).map(p => <Row key={p.id} p={p} depth={0} />)}
          {!pages.length && <div className="empty">Drop a Markdown file or folder here, or create a note.</div>}</>}
      </div></aside> : <ShowList onClick={listBar.toggle} label="note list" />}
    {page ? <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }} key={page.id}>
      <div className="ptool">{!listBar.open && <button className="btn sm" onClick={() => setCur(create(null))}><Plus size={13} style={{ verticalAlign: -2 }} /> New</button>}<span style={{ color: "var(--muted)", fontSize: 12 }}>{crumbs.slice(0, -1).map(c => c.title || "Untitled").join(" / ")}{crumbs.length > 1 ? " /" : ""}</span>
        <select className="sel" aria-label="Page icon" value={page.icon} onChange={e => update(page.id, { icon: e.target.value })}>{ICONS.map(i => <option key={i}>{i}</option>)}</select>
        <input className="field" style={{ flex: 1, fontWeight: 700, fontSize: 16, minWidth: 120 }} placeholder="Untitled" aria-label="Page title" value={page.title} onChange={e => update(page.id, { title: e.target.value })} />
        <button className="icon-btn" aria-label={page.favorite ? "Remove from favorites" : "Add to favorites"} onClick={() => update(page.id, { favorite: !page.favorite })}><Star size={15} fill={page.favorite ? "currentColor" : "none"} /></button>
        <button className={"icon-btn" + (outline.open ? " on" : "")} aria-pressed={outline.open} aria-label={outline.open ? "Hide outline" : "Show outline"} title={outline.open ? "Hide outline" : "Show outline"} onClick={outline.toggle}><ListTree size={15} /></button>
        <button className="icon-btn" aria-label="Delete page" onClick={() => { if (confirm(`Delete “${page.title || "Untitled"}” and its sub-pages?`)) { remove(page.id); setCur(null) } }}><Trash2 size={15} /></button>
        <button className="btn sm" onClick={() => saveMarkdownFile(page.title, page.markdown || noteMarkdown(page.title, page.tags ?? [], page.props ?? [], page.text))}>Save .md</button></div>
      <NoteSurface key={page.id} page={page} />
    </div> : <div className="empty" style={{ flex: 1 }}><FileText size={28} /><p>Select or create a page.</p></div>}
  </div>
}
