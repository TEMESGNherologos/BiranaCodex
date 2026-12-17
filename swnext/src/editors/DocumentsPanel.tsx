"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import { FilePlus2, Trash2, FileText } from "lucide-react"
import type { Tab } from "@/store"
import { DocumentEditor } from "./doc/DocumentEditor"
import { useDocs, type DocRecord } from "./storage/docs-store"
import { HideList, ShowList, useSidebar } from "./sidebars"
import { noteMarkdown, saveMarkdownFile } from "./templates"
import "./editors.scss"

function DocBody({ id }: { id: string }) {
  const { read, save } = useDocs(); const [rec, setRec] = useState<DocRecord | null | undefined>(undefined); const latest = useRef<DocRecord | null>(null); const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => { let live = true; setRec(undefined); read(id).then(r => { if (live) { latest.current = r ?? null; setRec(r ?? null) } }); return () => { live = false } }, [id]) // eslint-disable-line
  const flush = useCallback(() => { clearTimeout(timer.current); if (latest.current) save({ ...latest.current, updated: Date.now() }) }, [save])
  useEffect(() => () => flush(), [id]) // eslint-disable-line
  const onChange = useCallback((patch: Partial<DocRecord>) => { if (!latest.current) return; latest.current = { ...latest.current, ...patch }; setRec(latest.current); clearTimeout(timer.current); timer.current = setTimeout(flush, 500) }, [flush])
  if (rec === undefined) return <div className="empty">Opening…</div>
  if (!rec) return <div className="empty">This document no longer exists.</div>
  return <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
    <div className="ptool"><FileText size={15} /><input className="field" style={{ flex: 1, fontWeight: 700, fontSize: 15 }} aria-label="Document title" value={rec.title} onChange={e => onChange({ title: e.target.value })} /><button className="btn sm" onClick={() => saveMarkdownFile(rec.title, rec.markdown || noteMarkdown(rec.title, [], [], ""))}>Save .md</button></div>
    <div className="sw-editor-host"><DocumentEditor key={id} rec={rec} onChange={onChange} /></div></div>
}

/** Editor #3 — Exegesis documents: page layout plus SBL, Chicago, and Harvard citations. Stored in IndexedDB database "sw-docs". */
export default function DocumentsPanel({ tab }: { tab: Tab }) {
  const { metas, loaded, load, create, remove } = useDocs(); const [cur, setCur] = useState<string | null>(tab.props.open ?? null)
  useEffect(() => { if (tab.props.open) setCur(tab.props.open) }, [tab.props.open])
  const listBar = useSidebar("documents")
  useEffect(() => { load() }, []) // eslint-disable-line
  const id = cur ?? metas[0]?.id ?? null
  return <div className="reader" style={{ minHeight: 0 }}>
    {listBar.open ? <aside className="note-list" style={{ width: 230 }}>
      <div style={{ padding: 8, display: "flex", gap: 6, alignItems: "center" }}><button className="btn sm" onClick={async () => setCur(await create("Untitled exegesis"))}><FilePlus2 size={13} style={{ verticalAlign: -2 }} /> New exegesis</button><span style={{ flex: 1 }} /><HideList onClick={listBar.toggle} label="document list" /><span className="pill" title="Stored in IndexedDB (sw-docs)">{metas.length}</span></div>
      {metas.map(m => <div key={m.id} style={{ display: "flex" }}><button className={"note-item" + (m.id === id ? " on" : "")} style={{ flex: 1 }} onClick={() => setCur(m.id)}><b>{m.title || "Untitled document"}</b><small>{m.words.toLocaleString()} words · {new Date(m.updated).toLocaleDateString()}</small></button>
        <button className="icon-btn" style={{ alignSelf: "center" }} aria-label={`Delete ${m.title}`} onClick={async () => { if (confirm(`Delete “${m.title}”?`)) { await remove(m.id); if (cur === m.id) setCur(null) } }}><Trash2 size={13} /></button></div>)}
      {loaded && !metas.length && <div className="empty">No exegesis documents yet.</div>}
    </aside> : <ShowList onClick={listBar.toggle} label="document list" />}
    {id ? <DocBody id={id} key={id} /> : <div className="empty" style={{ flex: 1 }}>{loaded ? "Start an exegesis. Cite with SBL, Chicago, or Harvard." : "Loading…"}</div>}
  </div>
}
