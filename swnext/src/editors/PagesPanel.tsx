"use client"
import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronDown, ChevronRight, Plus, Star, Trash2, FileText } from "lucide-react"
import type { Tab } from "@/store"
import { NotionEditor, LoadingSpinner } from "@/components/tiptap-templates/notion-like/notion-like-editor"
import { usePages, usePageDoc, type PageMeta } from "./storage/pages-store"
import "@/components/tiptap-templates/notion-like/notion-like-editor.scss"
import "./editors.scss"

const ICONS = ["📄", "📖", "📝", "💡", "✝️", "📚", "🗺️", "⭐", "🕊️", "🔥", "🌿", "❓"]

function PageBody({ page }: { page: PageMeta }) {
  const { doc, ready } = usePageDoc(page.id); const update = usePages(s => s.update); const t = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(t.current), [])
  if (!doc || !ready) return <LoadingSpinner text="Opening page…" />
  return <NotionEditor ydoc={doc} onTextChange={text => { clearTimeout(t.current); t.current = setTimeout(() => update(page.id, { text: text.slice(0, 4000) }), 700) }} />
}

/** Editor #2 — Notion-style pages: a page tree, block editor with slash commands, drag handles, tables, TOC. Each page is its own IndexedDB database. */
export default function PagesPanel({ tab }: { tab: Tab }) {
  const { pages, create, update, remove, move } = usePages()
  const [cur, setCur] = useState<string | null>(tab.props.open ?? null); const [q, setQ] = useState(""); const [open, setOpen] = useState<Record<string, boolean>>({}); const [drag, setDrag] = useState<string | null>(null)
  const page = pages.find(p => p.id === (cur ?? pages.filter(x => !x.parentId)[0]?.id))
  const kids = (pid: string | null) => pages.filter(p => p.parentId === pid).sort((a, b) => a.order - b.order)
  const crumbs = useMemo(() => { const out: PageMeta[] = []; let c = page; while (c) { out.unshift(c); c = pages.find(p => p.id === c!.parentId) } return out }, [page, pages])
  const hits = q ? pages.filter(p => (p.title + " " + p.text).toLowerCase().includes(q.toLowerCase())) : []
  const Row = ({ p, depth }: { p: PageMeta; depth: number }) => { const ch = kids(p.id); const isOpen = open[p.id] ?? true
    return <div><div className={"tree-row" + (p.id === page?.id ? " on" : "")} style={{ paddingLeft: 6 + depth * 14 }} draggable onDragStart={() => setDrag(p.id)} onDragOver={e => drag && e.preventDefault()} onDrop={e => { e.stopPropagation(); if (drag) move(drag, p.id); setDrag(null) }}>
      <button aria-label={isOpen ? "Collapse" : "Expand"} style={{ visibility: ch.length ? "visible" : "hidden" }} onClick={() => setOpen(o => ({ ...o, [p.id]: !isOpen }))}>{isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}</button>
      <button style={{ flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} onClick={() => setCur(p.id)}>{p.icon} {p.title || "Untitled"}</button>
      <button className="icon-btn" aria-label={`Add sub-page to ${p.title || "Untitled"}`} title="Add sub-page" onClick={() => { const id = create(p.id); setOpen(o => ({ ...o, [p.id]: true })); setCur(id) }}><Plus size={13} /></button></div>
      {isOpen && ch.map(c => <Row key={c.id} p={c} depth={depth + 1} />)}</div> }
  return <div className="reader" style={{ minHeight: 0 }}>
    <aside className="note-list" style={{ width: 250, display: "flex", flexDirection: "column" }} onDragOver={e => drag && e.preventDefault()} onDrop={() => { if (drag) move(drag, null); setDrag(null) }}>
      <div style={{ padding: 8, display: "grid", gap: 6 }}><div style={{ display: "flex", gap: 6, alignItems: "center" }}><button className="btn sm" onClick={() => setCur(create(null))}><Plus size={13} style={{ verticalAlign: -2 }} /> New note</button><span style={{ flex: 1 }} /><span className="pill" title="Each note is a separate IndexedDB database">{pages.length}</span></div>
        <input className="field" placeholder="Search notes" aria-label="Search notes" value={q} onChange={e => setQ(e.target.value)} /></div>
      <div style={{ overflow: "auto", flex: 1 }}>
        {q ? hits.map(p => <button key={p.id} className="note-item" onClick={() => { setCur(p.id); setQ("") }}><b>{p.icon} {p.title || "Untitled"}</b><small>{p.text.slice(0, 80)}</small></button>) : <>
          {pages.some(p => p.favorite) && <><div className="mh" style={{ padding: "6px 10px", fontSize: 11, color: "var(--faint)", fontWeight: 700 }}>FAVORITES</div>{pages.filter(p => p.favorite).map(p => <button key={p.id} className="tree-row" style={{ width: "100%" }} onClick={() => setCur(p.id)}>{p.icon} {p.title || "Untitled"}</button>)}</>}
          <div className="mh" style={{ padding: "6px 10px", fontSize: 11, color: "var(--faint)", fontWeight: 700 }}>NOTES</div>{kids(null).map(p => <Row key={p.id} p={p} depth={0} />)}
          {!pages.length && <div className="empty">Create your first note. Drag notes onto each other to nest them.</div>}</>}
      </div></aside>
    {page ? <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }} key={page.id}>
      <div className="ptool"><span style={{ color: "var(--muted)", fontSize: 12 }}>{crumbs.slice(0, -1).map(c => c.title || "Untitled").join(" / ")}{crumbs.length > 1 ? " /" : ""}</span>
        <select className="sel" aria-label="Page icon" value={page.icon} onChange={e => update(page.id, { icon: e.target.value })}>{ICONS.map(i => <option key={i}>{i}</option>)}</select>
        <input className="field" style={{ flex: 1, fontWeight: 700, fontSize: 16, minWidth: 120 }} placeholder="Untitled" aria-label="Page title" value={page.title} onChange={e => update(page.id, { title: e.target.value })} />
        <button className="icon-btn" aria-label={page.favorite ? "Remove from favorites" : "Add to favorites"} onClick={() => update(page.id, { favorite: !page.favorite })}><Star size={15} fill={page.favorite ? "currentColor" : "none"} /></button>
        <button className="icon-btn" aria-label="Delete page" onClick={() => { if (confirm(`Delete “${page.title || "Untitled"}” and its sub-pages?`)) { remove(page.id); setCur(null) } }}><Trash2 size={15} /></button></div>
      <div className="sw-editor-host"><PageBody page={page} /></div>
    </div> : <div className="empty" style={{ flex: 1 }}><FileText size={28} /><p>Select or create a page.</p></div>}
  </div>
}
