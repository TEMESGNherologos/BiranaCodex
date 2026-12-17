"use client"
import { useEffect, useMemo, useState } from "react"
import { MessageSquarePlus, Trash2, X } from "lucide-react"
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor"
import { commentsFor, textToHtml, useSimpleNotes, type CommentWhere, type NoteRef } from "./storage/simple-notes-store"
import { HideList, ShowList, useSidebar } from "./sidebars"
import { noteMarkdown } from "./templates"
import { toMarkdown } from "./doc/export"
import "./editors.scss"

export interface CommentAnchor {
  /** Chapter or entry key. Verse range lives on ref / v2. */
  anchorKey: string
  resId: string
  label: string
  where: CommentWhere
  ref?: NoteRef
  v2?: number
  quote?: string
}

/** Simple editor, docked on a Bible verse, an ebook passage, or any other entry. */
export function CommentDock({ anchor, onClose }: { anchor: CommentAnchor; onClose: () => void }) {
  const { notes, create, update, remove } = useSimpleNotes()
  const list = useMemo(() => commentsFor(notes, anchor.anchorKey, anchor.ref?.v).sort((a, b) => b.updated - a.updated), [notes, anchor.anchorKey, anchor.ref?.v])
  const [cur, setCur] = useState<string | null>(null)
  useEffect(() => { setCur(c => (c && list.some(n => n.id === c) ? c : list[0]?.id ?? null)) }, [anchor.anchorKey, anchor.ref?.v, list])
  const note = notes.find(n => n.id === cur)
  const listBar = useSidebar("comments")
  const add = () => {
    const id = create({
      title: anchor.label, label: anchor.label, anchorKey: anchor.anchorKey, resId: anchor.resId, where: anchor.where,
      ref: anchor.ref, v2: anchor.v2, quote: anchor.quote,
      html: anchor.quote ? textToHtml(`“${anchor.quote}”\n\n`) : "<p></p>",
      text: anchor.quote ? `“${anchor.quote}”` : "",
    })
    setCur(id)
  }
  return <div className="comment-dock" role="region" aria-label={`Comments on ${anchor.label}`}>
    <div className="ptool">
      <MessageSquarePlus size={15} /><b style={{ fontSize: 13 }}>Comment</b>
      <span style={{ color: "var(--muted)", fontSize: 13 }}>{anchor.label}</span>
      <span style={{ flex: 1 }} />
      <button className="btn sm" onClick={add}>New comment</button>
      <button className="icon-btn" aria-label="Close comments" onClick={onClose}><X size={15} /></button>
    </div>
    <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
      {listBar.open ? <div className="note-list" style={{ width: 200 }}>
        <div style={{ display: "flex", justifyContent: "flex-end", padding: "4px 4px 0" }}><HideList onClick={listBar.toggle} label="comment list" /></div>
        {list.map(n => <button key={n.id} className={"note-item" + (n.id === note?.id ? " on" : "")} onClick={() => setCur(n.id)}><b>{n.title || "Comment"}</b><small>{n.text.slice(0, 60) || "Empty"}</small></button>)}
        {!list.length && <div className="empty">No comment on this yet.</div>}
      </div> : <ShowList onClick={listBar.toggle} label="comment list" />}
      {note ? <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <div className="ptool">
          <input className="field" style={{ flex: 1, fontWeight: 650 }} aria-label="Comment title" value={note.title} onChange={e => update(note.id, { title: e.target.value })} />
          <button className="icon-btn" aria-label="Delete comment" onClick={() => { if (confirm("Delete this comment?")) { remove(note.id); setCur(null) } }}><Trash2 size={14} /></button>
        </div>
        <div className="sw-editor-host" key={note.id}><SimpleEditor content={note.html} onChange={(html, text, json) => update(note.id, { html, text, markdown: noteMarkdown(note.title, note.tags, note.props ?? [], toMarkdown(json)) })} /></div>
      </div> : <div className="empty" style={{ flex: 1 }}>Write a comment with the simple editor. It stays on this passage.</div>}
    </div>
  </div>
}
