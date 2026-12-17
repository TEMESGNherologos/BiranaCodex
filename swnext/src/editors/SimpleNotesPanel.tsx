"use client"
import { useEffect, useMemo, useState } from "react"
import { Pin, PinOff, Plus, Trash2, BookOpen } from "lucide-react"
import { useStore, type Tab } from "@/store"
import { fmtRef, bookById } from "@/lib/data"
import { openBible } from "@/lib/open"
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor"
import { useSimpleNotes } from "./storage/simple-notes-store"
import { HideList, ShowList, useSidebar } from "./sidebars"
import { PropertiesPanel } from "./vault"
import { MarkdownView } from "./markdown-view"
import { importMarkdownComments } from "./import-md"
import { noteMarkdown, saveMarkdownFile } from "./templates"
import { toMarkdown } from "./doc/export"
import { ADVANCED_MARKDOWN, FLEXBOX_GUIDE, MERMAID_GUIDE, PLANTUML_GUIDE } from "./md-html"
import "./editors.scss"

/** Editor #1 — Simple editor, used as the comment archive (Bible, ebooks, Factbook, dictionary). */
export default function SimpleNotesPanel({ tab }: { tab: Tab }) {
  const { notes, create, update, remove, importLegacy, folders, addFolder } = useSimpleNotes()
  const legacy = useStore(s => s.notes)
  const [cur, setCur] = useState<string | null>(tab.props.open ?? null); const [q, setQ] = useState(""); const [tag, setTag] = useState("")
  useEffect(() => { if (tab.props.open) setCur(tab.props.open) }, [tab.props.open])
  const listBar = useSidebar("comments")
  useEffect(() => { // one-time import of notes created before the Tiptap editors existed
    if (!useSimpleNotes.getState().migrated && legacy.length) importLegacy(legacy.map(n => ({ title: n.title, body: n.body, ref: n.ref ? { book: n.ref.book, ch: n.ref.ch, v: n.ref.v } : undefined, created: n.created, updated: n.updated })))
    else if (!useSimpleNotes.getState().migrated) useSimpleNotes.setState({ migrated: true })
  }, []) // eslint-disable-line
  useEffect(() => { if (tab.props.open) setCur(tab.props.open) }, [tab.props.open])
  const list = useMemo(() => notes.filter(n => (!q || (n.title + " " + n.text).toLowerCase().includes(q.toLowerCase())) && (!tag || n.tags.includes(tag))).sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated - a.updated), [notes, q, tag])
  const note = notes.find(n => n.id === (cur ?? list[0]?.id))
  const allTags = [...new Set(notes.flatMap(n => n.tags))]
  const [reading, setReading] = useState(false)
  useEffect(() => { if (note) setReading(Boolean(note.markdown && (!note.html || note.html === "<p></p>"))) }, [note?.id]) // eslint-disable-line
  return <div className="reader" style={{ minHeight: 0 }}>
    {listBar.open ? <div className="note-list" style={{ width: 270, display: "flex", flexDirection: "column" }} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void importMarkdownComments(e.dataTransfer) }}>
      <div style={{ padding: 8, display: "grid", gap: 6 }}><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><button className="btn sm" onClick={() => setCur(create({ where: "anywhere", title: "Untitled" }))}><Plus size={13} style={{ verticalAlign: -2 }} /> New comment</button><button className="btn ghost sm" onClick={() => setCur(create({ where: "anywhere", title: "Advanced Markdown", tags: ["syntax"], markdown: ADVANCED_MARKDOWN, text: ADVANCED_MARKDOWN.slice(0, 4000), html: "<p></p>" }))}>Syntax</button><button className="btn ghost sm" onClick={() => setCur(create({ where: "anywhere", title: "Mermaid diagrams", tags: ["mermaid"], markdown: MERMAID_GUIDE, text: MERMAID_GUIDE.slice(0, 4000), html: "<p></p>" }))}>Diagrams</button><button className="btn ghost sm" onClick={() => setCur(create({ where: "anywhere", title: "PlantUML", tags: ["plantuml"], markdown: PLANTUML_GUIDE, text: PLANTUML_GUIDE.slice(0, 4000), html: "<p></p>" }))}>PlantUML</button><button className="btn ghost sm" onClick={() => setCur(create({ where: "anywhere", title: "Flexbox alignment", tags: ["flexbox"], markdown: FLEXBOX_GUIDE, text: FLEXBOX_GUIDE.slice(0, 4000), html: "<p></p>" }))}>Flexbox</button><span style={{ flex: 1 }} /><HideList onClick={listBar.toggle} label="comment list" /><span className="pill" title="Drop Markdown files here">{notes.length}</span></div>
        <input className="field" placeholder="Search comments" aria-label="Search comments" value={q} onChange={e => setQ(e.target.value)} />
        {allTags.length > 0 && <select className="sel" aria-label="Filter by tag" value={tag} onChange={e => setTag(e.target.value)}><option value="">All tags</option>{allTags.map(t => <option key={t}>{t}</option>)}</select>}</div>
      <div style={{ overflow: "auto", flex: 1 }}>{list.map(n => <button key={n.id} className={"note-item" + (n.id === note?.id ? " on" : "")} onClick={() => setCur(n.id)}><b>{n.pinned && "📌 "}{n.title || "Untitled comment"}</b><small>{n.label || (n.ref ? fmtRef(n.ref) : "Anywhere")} · {new Date(n.updated).toLocaleDateString()}{n.text ? " · " + n.text.slice(0, 40) : ""}</small></button>)}{!list.length && <div className="empty">No comments yet. Add one from a verse, commentary, or Factbook entry.</div>}</div>
    </div> : <ShowList onClick={listBar.toggle} label="comment list" />}
    {note ? <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
      <div className="ptool"><input className="field" style={{ flex: 1, fontWeight: 700, minWidth: 120 }} aria-label="Note title" value={note.title} onChange={e => update(note.id, { title: e.target.value })} />
        {note.ref && <button className="tbtn" title="Open the passage" onClick={() => openBible({ book: note.ref!.book, ch: note.ref!.ch, v: note.ref!.v }, "kjv")}><BookOpen size={14} />{fmtRef(note.ref)}</button>}
        <input className="field" style={{ width: 150 }} aria-label="Tags (comma separated)" placeholder="tags, comma, separated" value={note.tags.join(", ")} onChange={e => update(note.id, { tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean) })} />
        <button className="icon-btn" aria-label={note.pinned ? "Unpin" : "Pin"} onClick={() => update(note.id, { pinned: !note.pinned })}>{note.pinned ? <PinOff size={15} /> : <Pin size={15} />}</button>
        <button className="icon-btn" aria-label="Delete comment" onClick={() => { if (confirm(`Delete “${note.title || "Untitled comment"}”?`)) { remove(note.id); setCur(null) } }}><Trash2 size={15} /></button>
        <button className="btn sm" onClick={() => saveMarkdownFile(note.title, note.markdown || noteMarkdown(note.title, note.tags, note.props ?? [], note.text))}>Save .md</button></div>
      <PropertiesPanel title={note.title} tags={note.tags} props={note.props ?? []} onTitle={title => update(note.id, { title })} onTags={tags => update(note.id, { tags })} onProps={props => update(note.id, { props })} />
      <div className="obs-row" style={{ padding: "0 12px 6px" }}><span className="obs-key">folder</span><input className="field" aria-label="Folder" list="comment-folders" placeholder="Inbox" value={note.folder ?? ""} onChange={e => { update(note.id, { folder: e.target.value }); if (e.target.value) addFolder(e.target.value) }} /><datalist id="comment-folders">{folders.map(f => <option key={f} value={f} />)}</datalist></div>
      {note.markdown ? <div className="ptool"><button className="btn sm" onClick={() => setReading(v => !v)}>{reading ? "Edit" : "Reading view"}</button></div> : null}
      {note.markdown && reading ? <div className="sw-editor-host" style={{ overflow: "auto" }}><MarkdownView source={note.markdown} /></div> : <div className="sw-editor-host" key={note.id}><SimpleEditor content={note.html} onChange={(html, text, json) => update(note.id, { html, text, markdown: noteMarkdown(note.title, note.tags, note.props ?? [], toMarkdown(json)) })} /></div>}
    </div> : <div className="empty" style={{ flex: 1 }}>Select or create a comment.</div>}
  </div>
}
