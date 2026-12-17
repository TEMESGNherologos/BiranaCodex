"use client"
import { useEffect, useMemo, useState } from "react"
import { type Tab, useStore } from "@/store"
import { loadFactbook, loadXref, fmtRef, parseRef, vid, bookById, type Factbook, type Ref } from "@/lib/data"
import { openBible, openComments, openDocuments, openFactbook, openPages } from "@/lib/open"
import { usePages } from "@/editors/storage/pages-store"
import { useSimpleNotes } from "@/editors/storage/simple-notes-store"
import { useDocs, type DocRecord } from "@/editors/storage/docs-store"
import { Spinner } from "../components/common"
import { G6Canvas } from "./G6Canvas"
import { bibleGraph, exegesisGraph, notesGraph, parseSeed, passageGraph, studyGraph, type KG, type Lens } from "./model"

const LENSES: { id: Lens; label: string }[] = [
  { id: "bible", label: "Bible" },
  { id: "notes", label: "Notes" },
  { id: "passage", label: "Passage" },
  { id: "exegesis", label: "Exegesis" },
  { id: "study", label: "Your study" },
]

const KINDS = ["person", "place", "event", "term", "group", "page", "comment", "tag", "folder", "verse", "xref", "document", "heading", "list", "highlight", "favorite"]

export default function GraphPanel({ tab }: { tab: Tab }) {
  const s = useStore()
  const pages = usePages(st => st.pages)
  const comments = useSimpleNotes(st => st.notes)
  const docs = useDocs()
  const [fb, setFb] = useState<Factbook | null>(null)
  const [xrefs, setXrefs] = useState<number[]>([])
  const [records, setRecords] = useState<DocRecord[]>([])
  const [lens, setLens] = useState<Lens>((tab.props.lens as Lens) || "bible")
  const [sel, setSel] = useState<string | null>(null)
  const [labels, setLabels] = useState(true)
  const [q, setQ] = useState("")
  const [extra, setExtra] = useState<{ type: "person" | "place" | "event" | "term" | "group"; ref: string }[]>([])
  const seed = parseSeed(tab.props.start?.type ?? "person", tab.props.start?.ref ?? "jesus_905")
  const ref: Ref = tab.props.ref ?? s.lastRef

  useEffect(() => { loadFactbook().then(setFb) }, [])
  useEffect(() => { docs.load() }, []) // eslint-disable-line
  useEffect(() => {
    if (lens !== "passage" || !ref.v) return
    loadXref().then(map => {
      if (!bookById(ref.book) || !ref.v) return
      setXrefs((map[String(vid({ book: ref.book, ch: ref.ch, v: ref.v }))] ?? []).map(x => x[0]).slice(0, 8))
    }).catch(() => setXrefs([]))
  }, [lens, ref.book, ref.ch, ref.v])
  useEffect(() => {
    if (lens !== "exegesis" || !docs.loaded) return
    let live = true
    Promise.all(docs.metas.slice(0, 8).map(m => docs.read(m.id))).then(rows => { if (live) setRecords(rows.filter((r): r is DocRecord => !!r)) })
    return () => { live = false }
  }, [lens, docs.loaded, docs.metas.length]) // eslint-disable-line

  const graph: KG | null = useMemo(() => {
    if (lens === "bible") return fb ? bibleGraph(fb, seed, extra) : null
    if (lens === "notes") return notesGraph(pages, comments)
    if (lens === "passage") return fb ? passageGraph(fb, ref, xrefs, comments) : null
    if (lens === "exegesis") return exegesisGraph(records)
    return studyGraph(s.favs, s.highlights, s.verseLists, ref)
  }, [lens, fb, seed.type, seed.ref, extra, pages, comments, ref.book, ref.ch, ref.v, xrefs, records, s.favs, s.highlights, s.verseLists]) // eslint-disable-line

  const selected = graph?.nodes.find(n => n.id === sel)
  const matches = useMemo(() => {
    if (!fb || q.trim().length < 2 || lens !== "bible") return []
    const k = q.toLowerCase()
    const out: { type: "person" | "place" | "event" | "term"; ref: string; label: string }[] = []
    fb.people.some(p => p.n.toLowerCase().startsWith(k) && out.push({ type: "person", ref: p.i, label: p.n }) > 6)
    fb.places.some(p => p.n.toLowerCase().startsWith(k) && out.push({ type: "place", ref: p.i, label: p.n }) > 10)
    fb.events.some(p => p.n.toLowerCase().includes(k) && out.push({ type: "event", ref: p.i, label: p.n }) > 14)
    return out.slice(0, 8)
  }, [fb, q, lens])

  const openNode = (id: string) => {
    const [kind, rest] = [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)]
    if (kind === "person" || kind === "place" || kind === "event" || kind === "term") openFactbook({ type: kind, id: rest })
    else if (kind === "page") openPages(rest)
    else if (kind === "comment") openComments(rest)
    else if (kind === "doc") openDocuments(rest)
    else if (kind === "verse" || kind === "xref" || kind === "highlight") {
      const parsed = kind === "highlight" ? null : parseRef(graph?.nodes.find(n => n.id === id)?.label ?? "")
      if (parsed) openBible(parsed)
    }
  }

  if ((lens === "bible" || lens === "passage") && !fb) return <Spinner />
  return <>
    <div className="ptool" style={{ position: "relative", flexWrap: "wrap" }}>
      {LENSES.map(l => <button key={l.id} className={"tbtn" + (lens === l.id ? " on" : "")} onClick={() => { setLens(l.id); setSel(null) }}>{l.label}</button>)}
      {lens === "bible" && <input className="field" style={{ width: 220 }} placeholder="Add a person, place, or event" aria-label="Add to the Bible graph" value={q} onChange={e => setQ(e.target.value)} />}
      {lens === "passage" && <form onSubmit={e => { e.preventDefault(); const r = parseRef(q); if (r) { s.updateTab(tab.id, t => ({ props: { ...t.props, ref: r } })); setQ("") } }}><input className="field" style={{ width: 160 }} placeholder={fmtRef(ref)} aria-label="Passage" value={q} onChange={e => setQ(e.target.value)} /></form>}
      {matches.length > 0 && <div className="go-suggest" style={{ top: 38, left: 280, width: 280 }}>{matches.map(m => <button key={m.ref} onMouseDown={() => { setExtra(xs => xs.some(x => x.ref === m.ref) ? xs : [...xs, m]); setQ("") }}>{m.label}<small>{m.type}</small></button>)}</div>}
      <label className="tbtn"><input type="checkbox" checked={labels} onChange={e => setLabels(e.target.checked)} />Labels</label>
      <span style={{ flex: 1 }} />
      <span style={{ color: "var(--muted)", fontSize: 12 }}>{graph ? `${graph.nodes.length} nodes · ${graph.edges.length} links` : ""} · drag, scroll to zoom</span>
    </div>
    <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
      <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
        {graph && <G6Canvas nodes={graph.nodes} edges={graph.edges} showLabels={labels} dark={s.settings.theme === "dark"} onSelect={setSel} />}
      </div>
      <aside style={{ width: 240, flex: "none", borderLeft: "1px solid var(--line)", padding: 12, overflow: "auto" }}>
        {selected ? <>
          <div className="pill">{selected.kind}</div>
          <h3 style={{ margin: "8px 0 4px" }}>{selected.label}</h3>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>{blurb(lens, selected.kind)}</p>
          <button className="btn sm" onClick={() => openNode(selected.id)}>Open</button>
        </> : <p style={{ color: "var(--muted)", fontSize: 13 }}>{intro(lens)}</p>}
        <div style={{ marginTop: 16, display: "grid", gap: 4 }}>{KINDS.filter(k => graph?.nodes.some(n => n.kind === k)).map(k => <span key={k} style={{ fontSize: 12, color: "var(--muted)" }}><i style={{ display: "inline-block", width: 8, height: 8, borderRadius: 4, background: graph!.nodes.find(n => n.kind === k)!.fill, marginRight: 6 }} />{k}</span>)}</div>
      </aside>
    </div>
  </>
}

function intro(lens: Lens) {
  if (lens === "bible") return "People, places, events, and dictionary articles. Search to add another centre."
  if (lens === "notes") return "Notes and comments joined by [[wikilinks]] and shared tags."
  if (lens === "passage") return "Who and what is in this verse, the cross references, and comments on the chapter."
  if (lens === "exegesis") return "Each exegesis document, its headings, and the passages it cites."
  return "Favourites, highlights, and verse lists around the passage you last read."
}
function blurb(lens: Lens, kind: string) {
  if (kind === "page" || kind === "comment") return "A note. Wikilinks and shared tags are the lines."
  if (kind === "verse" || kind === "xref") return lens === "exegesis" ? "Cited in the document." : "A passage. Open it in the Bible."
  if (kind === "document") return "An exegesis document."
  if (kind === "heading") return "A section of the document."
  return "Part of the Bible graph. Open it in the Factbook."
}
