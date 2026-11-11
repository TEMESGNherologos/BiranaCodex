"use client"
import { useEffect, useMemo, useState } from "react"
import { Pin, PinOff, Plus, Trash2, BookOpen } from "lucide-react"
import { useStore, type Tab } from "@/store"
import { fmtRef, bookById } from "@/lib/data"
import { openBible } from "@/lib/open"
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor"
import { useSimpleNotes } from "./storage/simple-notes-store"
import "./editors.scss"

/** Editor #1 — Simple editor, used as the comment archive (Bible, ebooks, Factbook, dictionary). */
export default function SimpleNotesPanel({ tab }: { tab: Tab }) {
  const { notes, create, update, remove, importLegacy } = useSimpleNotes()
  const legacy = useStore(s => s.notes)
  const [cur, setCur] = useState<string | null>(tab.props.open ?? null); const [q, setQ] = useState(""); const [tag, setTag] = useState("")
  useEffect(() => { // one-time import of notes created before the Tiptap editors existed
    if (!useSimpleNotes.getState().migrated && legacy.length) importLegacy(legacy.map(n => ({ title: n.title, body: n.body, ref: n.ref ? { book: n.ref.book, ch: n.ref.ch, v: n.ref.v } : undefined, created: n.created, updated: n.updated })))
    else if (!useSimpleNotes.getState().migrated) useSimpleNotes.setState({ migrated: true })
  }, []) // eslint-disable-line
  useEffect(() => { if (tab.props.open) setCur(tab.props.open) }, [tab.props.open])
  const list = useMemo(() => notes.filter(n => (!q || (n.title + " " + n.text).toLowerCase().includes(q.toLowerCase())) && (!tag || n.tags.includes(tag))).sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated - a.updated), [notes, q, tag])
  const note = notes.find(n => n.id === (cur ?? list[0]?.id))
  const allTags = [...new Set(notes.flatMap(n => n.tags))]
  return <div className="reader" style={{ minHeight: 0 }}>
    <div className="note-list" style={{ width: 270, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: 8, display: "grid", gap: 6 }}><div style={{ display: "flex", gap: 6 }}><button className="btn sm" onClick={() => setCur(create({ where: "anywhere", title: "Comment" }))}><Plus size={13} style={{ verticalAlign: -2 }} /> New comment</button><span style={{ flex: 1 }} /><span className="pill" title="Stored in this browser (localStorage)">{notes.length}</span></div>
        <input className="field" placeholder="Search comments" aria-label="Search comments" value={q} onChange={e => setQ(e.target.value)} />
        {allTags.length > 0 && <select className="sel" aria-label="Filter by tag" value={tag} onChange={e => setTag(e.target.value)}><option value="">All tags</option>{allTags.map(t => <option key={t}>{t}</option>)}</select>}</div>
      <div style={{ overflow: "auto", flex: 1 }}>{list.map(n => <button key={n.id} className={"note-item" + (n.id === note?.id ? " on" : "")} onClick={() => setCur(n.id)}><b>{n.pinned && "📌 "}{n.title || "Untitled comment"}</b><small>{n.label || (n.ref ? fmtRef(n.ref) : "Anywhere")} · {new Date(n.updated).toLocaleDateString()}{n.text ? " · " + n.text.slice(0, 40) : ""}</small></button>)}{!list.length && <div className="empty">No comments yet. Add one from a verse, commentary, or Factbook entry.</div>}</div>
    </div>
    {note ? <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
      <div className="ptool"><input className="field" style={{ flex: 1, fontWeight: 700, minWidth: 120 }} aria-label="Note title" value={note.title} onChange={e => update(note.id, { title: e.target.value })} />
        {note.ref && <button className="tbtn" title="Open the passage" onClick={() => openBible({ book: note.ref!.book, ch: note.ref!.ch, v: note.ref!.v }, "kjv")}><BookOpen size={14} />{fmtRef(note.ref)}</button>}
        <input className="field" style={{ width: 150 }} aria-label="Tags (comma separated)" placeholder="tags, comma, separated" value={note.tags.join(", ")} onChange={e => update(note.id, { tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean) })} />
        <button className="icon-btn" aria-label={note.pinned ? "Unpin" : "Pin"} onClick={() => update(note.id, { pinned: !note.pinned })}>{note.pinned ? <PinOff size={15} /> : <Pin size={15} />}</button>
        <button className="icon-btn" aria-label="Delete comment" onClick={() => { if (confirm(`Delete “${note.title || "Untitled comment"}”?`)) { remove(note.id); setCur(null) } }}><Trash2 size={15} /></button></div>
      <div className="sw-editor-host" key={note.id}><SimpleEditor content={note.html} onChange={(html, text) => update(note.id, { html, text })} /></div>
    </div> : <div className="empty" style={{ flex: 1 }}>Select or create a comment.</div>}
  </div>
}
