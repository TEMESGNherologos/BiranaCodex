import type { Factbook, Ref } from "@/lib/data"
import { bookById, fmtRef, fromVid, parseRef, vid } from "@/lib/data"
import type { PageMeta } from "@/editors/storage/pages-store"
import type { SimpleNote } from "@/editors/storage/simple-notes-store"
import type { DocRecord } from "@/editors/storage/docs-store"
import type { Fav, Highlight, VerseList } from "@/store"

export type Lens = "bible" | "notes" | "passage" | "exegesis" | "study"
export interface KGNode { id: string; label: string; kind: string; fill: string }
export interface KGEdge { id: string; source: string; target: string; label: string }
export interface KG { nodes: KGNode[]; edges: KGEdge[] }

const FILL: Record<string, string> = {
  person: "#2563eb", place: "#16a34a", event: "#ea580c", term: "#7c3aed", group: "#6b7280",
  page: "#0f766e", comment: "#b45309", tag: "#7c3aed", folder: "#64748b",
  verse: "#1d4ed8", xref: "#0369a1", document: "#7c2d12", heading: "#57534e",
  list: "#0e7490", highlight: "#ca8a04", favorite: "#b45309",
}

const node = (id: string, label: string, kind: string): KGNode => ({ id, label: label.slice(0, 42), kind, fill: FILL[kind] ?? "#444" })
const edge = (a: string, b: string, label: string, i: number): KGEdge => ({ id: `e${i}-${a}-${b}`, source: a, target: b, label })

function pack(nodes: KGNode[], edges: KGEdge[], cap = 70): KG {
  const keep = new Set(nodes.slice(0, cap).map(n => n.id))
  return { nodes: nodes.filter(n => keep.has(n.id)), edges: edges.filter(e => keep.has(e.source) && keep.has(e.target)) }
}

type NType = "person" | "place" | "event" | "term" | "group"
const nid = (t: NType, id: string) => `${t}:${id}`

function neighbours(fb: Factbook, type: NType, ref: string): { id: string; type: NType; label: string; rel: string }[] {
  const out: { id: string; type: NType; label: string; rel: string }[] = []
  const P = (slug: string | undefined, rel: string) => { const p = slug && fb.P.get(slug); if (p) out.push({ id: nid("person", p.i), type: "person", label: p.n, rel }) }
  const L = (slug: string | undefined, rel: string) => { const p = slug && fb.L.get(slug); if (p) out.push({ id: nid("place", p.i), type: "place", label: p.n, rel }) }
  const E = (id: string, rel: string) => { const e = fb.E.get(id); if (e) out.push({ id: nid("event", e.i), type: "event", label: e.n, rel }) }
  const T = (id: string, rel: string) => { const t = fb.easton[id]; if (t) out.push({ id: nid("term", id), type: "term", label: t.t, rel }) }
  if (type === "person") { const p = fb.P.get(ref); if (!p) return out; P(p.f, "father"); P(p.m, "mother"); p.sib?.slice(0, 4).forEach(x => P(x, "sibling")); p.pt?.slice(0, 3).forEach(x => P(x, "partner")); p.ch?.slice(0, 6).forEach(x => P(x, "child")); L(p.bp, "born"); L(p.dp, "died"); p.tl?.slice(0, 5).forEach(x => E(x, "in")); p.e?.slice(0, 1).forEach(x => T(x, "article")); p.g?.slice(0, 2).forEach(g => out.push({ id: nid("group", g), type: "group", label: g, rel: "member" })) }
  else if (type === "place") { const p = fb.L.get(ref); if (!p) return out; fb.events.filter(e => e.l?.includes(p.i)).slice(0, 6).forEach(e => E(e.i, "site")); fb.people.filter(x => x.bp === p.i).slice(0, 4).forEach(x => P(x.i, "born")); p.e?.slice(0, 1).forEach(x => T(x, "article")) }
  else if (type === "event") { const e = fb.E.get(ref); if (!e) return out; e.p?.slice(0, 8).forEach(x => P(x, "involves")); e.l?.slice(0, 3).forEach(x => L(x, "at")); e.pr?.slice(0, 2).forEach(x => E(x, "after")) }
  else if (type === "term") { fb.people.filter(x => x.e?.includes(ref)).slice(0, 6).forEach(x => P(x.i, "describes")); fb.places.filter(x => x.e?.includes(ref)).slice(0, 4).forEach(x => L(x.i, "describes")) }
  else fb.groups.find(g => g.n === ref)?.m.slice(0, 12).forEach(x => P(x, "member"))
  return out
}

export function bibleGraph(fb: Factbook, seed: { type: NType; ref: string }, extra: { type: NType; ref: string }[] = []): KG {
  const seen = new Map<string, KGNode>()
  const edges: KGEdge[] = []
  let i = 0
  const addSeed = (type: NType, ref: string) => {
    const label = type === "person" ? fb.P.get(ref)?.n : type === "place" ? fb.L.get(ref)?.n : type === "event" ? fb.E.get(ref)?.n : type === "term" ? fb.easton[ref]?.t : ref
    const id = nid(type, ref)
    if (!seen.has(id)) seen.set(id, node(id, label || ref, type))
    for (const nb of neighbours(fb, type, ref)) {
      if (!seen.has(nb.id)) seen.set(nb.id, node(nb.id, nb.label, nb.type))
      edges.push(edge(id, nb.id, nb.rel, i++))
    }
  }
  addSeed(seed.type, seed.ref)
  extra.forEach(s => addSeed(s.type, s.ref))
  return pack([...seen.values()], edges)
}

function linksOf(text: string) {
  return [...text.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]+)?\]\]/g)].map(m => m[1].trim()).filter(Boolean)
}

export function notesGraph(pages: PageMeta[], comments: SimpleNote[]): KG {
  const notes = pages.filter(p => p.kind !== "folder")
  const nodes: KGNode[] = []
  const edges: KGEdge[] = []
  let i = 0
  const byTitle = new Map<string, string>()
  for (const p of notes) { const id = `page:${p.id}`; nodes.push(node(id, p.title || "Untitled", "page")); byTitle.set((p.title || "").toLowerCase(), id) }
  for (const c of comments) { const id = `comment:${c.id}`; nodes.push(node(id, c.title || "Comment", "comment")); byTitle.set((c.title || "").toLowerCase(), id) }
  for (const p of pages.filter(p => p.kind === "folder")) {
    const id = `folder:${p.id}`
    nodes.push(node(id, p.title || "Folder", "folder"))
    pages.filter(c => c.parentId === p.id && c.kind !== "folder").forEach(c => edges.push(edge(id, `page:${c.id}`, "in", i++)))
  }
  const tagUse = new Map<string, string[]>()
  const attach = (id: string, text: string, tags: string[] = []) => {
    for (const title of linksOf(text)) { const to = byTitle.get(title.toLowerCase()); if (to && to !== id) edges.push(edge(id, to, "link", i++)) }
    tags.forEach(t => { const k = t.toLowerCase(); tagUse.set(k, [...(tagUse.get(k) ?? []), id]) })
  }
  notes.forEach(p => attach(`page:${p.id}`, `${p.text}\n${p.markdown ?? ""}`, p.tags))
  comments.forEach(c => attach(`comment:${c.id}`, `${c.text}\n${c.markdown ?? ""}`, c.tags))
  for (const [tag, ids] of tagUse) {
    if (ids.length < 2) continue
    const id = `tag:${tag}`
    nodes.push(node(id, tag, "tag"))
    ids.forEach(n => edges.push(edge(id, n, "tag", i++)))
  }
  if (!nodes.length) nodes.push(node("empty", "No notes yet", "page"))
  return pack(nodes, edges, 80)
}

export function passageGraph(fb: Factbook, ref: Ref, xrefs: number[], comments: SimpleNote[]): KG {
  const v = ref.v ?? 1
  const center = `verse:${ref.book}.${ref.ch}.${v}`
  const nodes = [node(center, fmtRef({ ...ref, v }), "verse")]
  const edges: KGEdge[] = []
  let i = 0
  const id = bookById(ref.book) ? vid({ book: ref.book, ch: ref.ch, v }) : 0
  const hit = fb.byVerse.get(id)
  const add = (kind: NType, slug: string, rel: string) => {
    const label = kind === "person" ? fb.P.get(slug)?.n : kind === "place" ? fb.L.get(slug)?.n : fb.E.get(slug)?.n
    if (!label) return
    const nid_ = `${kind}:${slug}`
    if (!nodes.some(n => n.id === nid_)) nodes.push(node(nid_, label, kind))
    edges.push(edge(center, nid_, rel, i++))
  }
  hit?.p.slice(0, 10).forEach(s => add("person", s, "in the verse"))
  hit?.l.slice(0, 6).forEach(s => add("place", s, "in the verse"))
  hit?.e.slice(0, 4).forEach(s => add("event", s, "in the verse"))
  xrefs.slice(0, 8).forEach(x => {
    const r = fromVid(x)
    const id2 = `xref:${x}`
    nodes.push(node(id2, fmtRef(r), "xref"))
    edges.push(edge(center, id2, "see also", i++))
  })
  comments.filter(c => c.ref?.book === ref.book && c.ref.ch === ref.ch).slice(0, 8).forEach(c => {
    const id2 = `comment:${c.id}`
    nodes.push(node(id2, c.title || "Comment", "comment"))
    edges.push(edge(center, id2, "comment", i++))
  })
  return { nodes, edges }
}

function docText(json: unknown): { headings: string[]; refs: Ref[] } {
  const headings: string[] = []
  const blob: string[] = []
  const walk = (n: any) => {
    if (!n || typeof n !== "object") return
    if (n.type === "heading") headings.push((n.content ?? []).map((c: any) => c.text ?? "").join("").trim())
    if (n.text) blob.push(n.text)
    ;(n.content ?? []).forEach(walk)
  }
  walk(json)
  const refs: Ref[] = []
  const seen = new Set<string>()
  for (const m of blob.join("\n").matchAll(/\b((?:[1-3]\s)?[A-Za-z][A-Za-z.]+(?:\s[A-Za-z][a-z.]+){0,2})\s+\d+:\d+(?:[-–]\d+)?/g)) {
    const r = parseRef(m[1].includes(":") ? m[0] : m[0])
    if (!r?.v) continue
    const k = `${r.book}.${r.ch}.${r.v}`
    if (seen.has(k)) continue
    seen.add(k)
    refs.push(r)
    if (refs.length >= 10) break
  }
  return { headings: headings.filter(Boolean).slice(0, 6), refs }
}

export function exegesisGraph(docs: DocRecord[]): KG {
  const nodes: KGNode[] = []
  const edges: KGEdge[] = []
  let i = 0
  if (!docs.length) return { nodes: [node("empty", "No exegesis yet", "document")], edges }
  for (const d of docs.slice(0, 8)) {
    const id = `doc:${d.id}`
    nodes.push(node(id, d.title || "Exegesis", "document"))
    const { headings, refs } = docText(d.json)
    headings.forEach((h, n) => {
      const hid = `h:${d.id}:${n}`
      nodes.push(node(hid, h, "heading"))
      edges.push(edge(id, hid, "section", i++))
    })
    refs.forEach(r => {
      const vid_ = `verse:${r.book}.${r.ch}.${r.v}`
      if (!nodes.some(n => n.id === vid_)) nodes.push(node(vid_, fmtRef(r), "verse"))
      edges.push(edge(id, vid_, "cites", i++))
    })
  }
  return pack(nodes, edges, 80)
}

export function studyGraph(favs: Fav[], highlights: Highlight[], lists: VerseList[], ref: Ref): KG {
  const center = `verse:${ref.book}.${ref.ch}.${ref.v ?? 1}`
  const nodes = [node(center, fmtRef({ ...ref, v: ref.v ?? 1 }), "verse")]
  const edges: KGEdge[] = []
  let i = 0
  favs.slice(0, 16).forEach(f => {
    const id = `fav:${f.id}`
    nodes.push(node(id, f.label, f.kind === "ref" ? "verse" : f.kind === "term" ? "term" : "favorite"))
    edges.push(edge(center, id, "saved", i++))
  })
  highlights.slice(0, 12).forEach(h => {
    const id = `hl:${h.id}`
    nodes.push(node(id, fmtRef({ book: h.book, ch: h.ch, v: h.v1, v2: h.v2 !== h.v1 ? h.v2 : undefined }), "highlight"))
    edges.push(edge(center, id, "highlight", i++))
  })
  lists.slice(0, 8).forEach(list => {
    const id = `list:${list.id}`
    nodes.push(node(id, list.name, "list"))
    edges.push(edge(center, id, "list", i++))
  })
  return pack(nodes, edges)
}

export function parseSeed(type: string, ref: string): { type: NType; ref: string } {
  const t = (["person", "place", "event", "term", "group"] as NType[]).includes(type as NType) ? type as NType : "person"
  return { type: t, ref }
}
