"use client"
import { useEffect, useMemo, useState } from "react"
import { useCurrentEditor, type Editor } from "@tiptap/react"
import { AlertTriangle, Calendar, CheckSquare, ChevronDown, ChevronRight, Hash, Link2, List, Plus, Type } from "lucide-react"
import { usePages } from "./storage/pages-store"
import { useSimpleNotes } from "./storage/simple-notes-store"
import type { NoteProp, PropType } from "./note-props"

export type { NoteProp, PropType }

const TYPES: { type: PropType; label: string }[] = [
  { type: "text", label: "Text" },
  { type: "list", label: "List" },
  { type: "tags", label: "Tags" },
  { type: "date", label: "Date" },
  { type: "number", label: "Number" },
  { type: "checkbox", label: "Checkbox" },
]
const scalar = (v: string) => /[:#\n]/.test(v) || v === "" ? JSON.stringify(v) : v

export function toYaml(title: string, tags: string[], props: NoteProp[]) {
  const lines = [`title: ${scalar(title)}`, "tags:"]
  if (!tags.length) lines.push("  []")
  else tags.forEach(t => lines.push(`  - ${scalar(t)}`))
  for (const p of props) {
    if (p.type === "list" || p.type === "tags") {
      const items = p.value.split(",").map(s => s.trim()).filter(Boolean)
      lines.push(`${p.key}:`)
      if (!items.length) lines.push("  []")
      else items.forEach(i => lines.push(`  - ${scalar(i)}`))
    } else if (p.type === "checkbox") lines.push(`${p.key}: ${p.value === "true" ? "true" : "false"}`)
    else lines.push(`${p.key}: ${scalar(p.value)}`)
  }
  return lines.join("\n")
}

export function fromYaml(src: string): { title: string; tags: string[]; props: NoteProp[] } | null {
  try {
    const lines = src.replace(/\r/g, "").split("\n")
    let title = ""
    const tags: string[] = []
    const props: NoteProp[] = []
    let listKey: string | null = null
    let listItems: string[] = []
    const flush = () => { if (listKey) { props.push({ id: crypto.randomUUID(), key: listKey, type: listKey === "tags" ? "tags" : "list", value: listItems.join(", ") }); listKey = null; listItems = [] } }
    for (const raw of lines) {
      if (!raw.trim()) continue
      const item = raw.match(/^\s+-\s*(.*)$/)
      if (item && listKey) { listItems.push(unquote(item[1])); continue }
      flush()
      const m = raw.match(/^([A-Za-z0-9_ -]+):\s*(.*)$/)
      if (!m) return null
      const key = m[1].trim(); const value = m[2].trim()
      if (value === "" || value === "[]") { if (key === "tags") continue; listKey = key; continue }
      if (key === "title") title = unquote(value)
      else if (key === "tags") tags.push(...value.replace(/^\[|\]$/g, "").split(",").map(s => unquote(s.trim())).filter(Boolean))
      else props.push({ id: crypto.randomUUID(), key, type: value === "true" || value === "false" ? "checkbox" : /^\d{4}-\d{2}-\d{2}$/.test(value) ? "date" : /^-?\d+(\.\d+)?$/.test(value) ? "number" : "text", value: value === "true" ? "true" : value === "false" ? "false" : unquote(value) })
    }
    flush()
    const tagProp = props.find(p => p.key === "tags" && p.type === "tags")
    if (tagProp) tags.push(...tagProp.value.split(",").map(s => s.trim()).filter(Boolean))
    return { title, tags: [...new Set(tags)], props: props.filter(p => p.key !== "tags") }
  } catch { return null }
}
const unquote = (v: string) => { const t = v.trim(); if (t.startsWith('"') && t.endsWith('"')) { try { return JSON.parse(t) } catch { return t.slice(1, -1) } } return t }

function TypeIcon({ type }: { type: PropType }) {
  const s = 14
  if (type === "date") return <Calendar size={s} />
  if (type === "tags") return <Hash size={s} />
  if (type === "list") return <List size={s} />
  if (type === "checkbox") return <CheckSquare size={s} />
  if (type === "number") return <Hash size={s} />
  return <Type size={s} />
}

/** Obsidian-style properties. Hidden until opened, so the note itself has the space. */
export function PropertiesPanel({ title, tags, props, onTitle, onTags, onProps }: { title: string; tags: string[]; props: NoteProp[]; onTitle: (v: string) => void; onTags: (v: string[]) => void; onProps: (v: NoteProp[]) => void }) {
  const [open, setOpen] = useState(false)
  const [yamlOn, setYamlOn] = useState(false)
  const [yaml, setYaml] = useState("")
  const [bad, setBad] = useState(false)
  const [adding, setAdding] = useState(false)
  const text = useMemo(() => toYaml(title, tags, props), [title, tags, props])
  useEffect(() => { if (!yamlOn) setYaml(text) }, [text, yamlOn])
  const setProp = (id: string, patch: Partial<NoteProp>) => onProps(props.map(p => p.id === id ? { ...p, ...patch } : p))
  const applyYaml = (src: string) => { const parsed = fromYaml(src); setBad(!parsed); if (!parsed) return; onTitle(parsed.title); onTags(parsed.tags); onProps(parsed.props) }
  const summary = [tags.length ? tags.join(", ") : "", props.length ? `${props.length} more` : ""].filter(Boolean).join(" · ")
  return <div className={"obs-props" + (open ? " open" : "")}>
    <button type="button" className="obs-props-h" aria-expanded={open} onClick={() => setOpen(v => !v)}>
      {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}<b>Properties</b>
      {!open && summary && <span className="obs-sum">{summary}</span>}
    </button>
    {open && <>
      <div className="obs-props-h" style={{ marginTop: 4 }}><span style={{ flex: 1 }} />{bad && <AlertTriangle size={14} color="var(--danger, #c2410c)" aria-label="YAML could not be read" />}<button type="button" className="btn ghost sm" onClick={e => { e.stopPropagation(); setYamlOn(v => !v) }}>{yamlOn ? "Fields" : "YAML"}</button></div>
      {yamlOn ? <textarea className="field obs-yaml" aria-label="YAML properties" rows={Math.min(8, Math.max(2, yaml.split("\n").length))} value={yaml} onChange={e => { setYaml(e.target.value); applyYaml(e.target.value) }} spellCheck={false} /> : <div className="obs-rows">
        <div className="obs-row"><Type size={14} /><span className="obs-key">title</span><input className="field" aria-label="Property title" value={title} placeholder="Untitled" onChange={e => onTitle(e.target.value)} /></div>
        <div className="obs-row"><Hash size={14} /><span className="obs-key">tags</span><input className="field" aria-label="Tags" placeholder="apologetics, sermon" value={tags.join(", ")} onChange={e => onTags(e.target.value.split(",").map(t => t.trim()).filter(Boolean))} /></div>
        {props.map(p => <div className="obs-row" key={p.id}><TypeIcon type={p.type} />
          <input className="obs-key-in" aria-label="Property name" value={p.key} onChange={e => setProp(p.id, { key: e.target.value.replace(/\s+/g, "_") })} />
          {p.type === "checkbox" ? <input type="checkbox" aria-label={p.key} checked={p.value === "true"} onChange={e => setProp(p.id, { value: e.target.checked ? "true" : "false" })} />
            : p.type === "date" ? <input className="field" type="date" aria-label={p.key} value={p.value} onChange={e => setProp(p.id, { value: e.target.value })} />
            : <input className="field" aria-label={p.key} placeholder={p.type === "list" || p.type === "tags" ? "item, item" : ""} value={p.value} onChange={e => setProp(p.id, { value: e.target.value })} />}
          <button className="icon-btn" aria-label={`Remove ${p.key || "property"}`} onClick={() => onProps(props.filter(x => x.id !== p.id))}>×</button>
        </div>)}
        {adding ? <div className="obs-types">{TYPES.map(t => <button key={t.type} className="btn ghost sm" onClick={() => { onProps([...props, { id: crypto.randomUUID(), key: "property", type: t.type, value: "" }]); setAdding(false) }}>{t.label}</button>)}</div>
          : <button className="obs-add" onClick={() => setAdding(true)}><Plus size={13} /> Add property</button>}
      </div>}
    </>}
  </div>
}

/** Right-click menu: Obsidian format and paragraph commands, plus wikilinks on notes. */
export function VaultMenu({ mode = "obsidian" }: { mode?: "obsidian" | "word" }) {
  const { editor } = useCurrentEditor()
  const pages = usePages(s => s.pages)
  const notes = useSimpleNotes(s => s.notes)
  const [at, setAt] = useState<{ x: number; y: number } | null>(null)
  const [sub, setSub] = useState<"" | "format" | "paragraph" | "link">("")
  const [q, setQ] = useState("")
  useEffect(() => {
    const dom = editor?.view.dom
    if (!dom) return
    const open = (e: MouseEvent) => { e.preventDefault(); setSub(""); setQ(""); setAt({ x: Math.min(e.clientX, window.innerWidth - 280), y: Math.min(e.clientY, window.innerHeight - 360) }) }
    dom.addEventListener("contextmenu", open)
    return () => dom.removeEventListener("contextmenu", open)
  }, [editor])
  useEffect(() => { if (!at) return; const close = () => setAt(null); window.addEventListener("mousedown", close); return () => window.removeEventListener("mousedown", close) }, [at])
  if (!at || !editor) return null
  const run = (fn: (e: Editor) => void) => { fn(editor); setAt(null) }
  const targets = [...pages.filter(p => p.kind !== "folder"), ...notes].map(n => n.title || "Untitled")
  const headings: { text: string; pos: number }[] = []
  editor.state.doc.descendants((n, pos) => { if (n.type.name === "heading" && n.textContent.trim()) headings.push({ text: n.textContent, pos }) })
  const found = targets.filter(t => t.toLowerCase().includes(q.toLowerCase())).slice(0, 8)
  return <div className="obs-menu" style={{ left: at.x, top: at.y }} onMouseDown={e => e.stopPropagation()} role="menu">
    {mode === "obsidian" && <><button onClick={() => setSub(sub === "link" ? "" : "link")}><Link2 size={14} /> Add link</button>
      <button onClick={() => { const href = prompt("External link"); if (href) run(e => e.chain().focus().extendMarkRange("link").setLink({ href }).run()) }}>Add external link</button>
      {sub === "link" && <div className="obs-sub"><input className="field" autoFocus placeholder="Search a note" aria-label="Search notes" value={q} onChange={e => setQ(e.target.value)} />{found.map(t => <button key={t} onClick={() => run(e => e.chain().focus().insertContent(`[[${t}]]`).run())}>[[{t}]]</button>)}{!found.length && <div className="empty">No notes match.</div>}</div>}
      <button onClick={() => { const h = headings.find(x => editor.isActive("heading") ? true : false) ?? headings[0]; const name = prompt("Search headings", h?.text ?? ""); if (!name) return; const hit = headings.find(x => x.text.toLowerCase().includes(name.toLowerCase())); if (hit) run(e => { e.commands.focus(hit.pos + 1) }) }}>Search headings</button>
      <hr /></>}
    <button onMouseEnter={() => setSub("format")} onClick={() => setSub(sub === "format" ? "" : "format")}>Format</button>
    {sub === "format" && <div className="obs-sub">
      <button onClick={() => run(e => e.chain().focus().toggleBold().run())}>Bold</button>
      <button onClick={() => run(e => e.chain().focus().toggleItalic().run())}>Italic</button>
      <button onClick={() => run(e => e.chain().focus().toggleStrike().run())}>Strikethrough</button>
      <button onClick={() => run(e => e.chain().focus().toggleHighlight().run())}>Highlight</button>
      <button onClick={() => run(e => e.chain().focus().toggleCode().run())}>Code</button>
      <button onClick={() => run(e => e.chain().focus().unsetAllMarks().clearNodes().run())}>Clear formatting</button>
    </div>}
    <button onMouseEnter={() => setSub("paragraph")} onClick={() => setSub(sub === "paragraph" ? "" : "paragraph")}>Paragraph</button>
    {sub === "paragraph" && <div className="obs-sub">
      <button onClick={() => run(e => e.chain().focus().toggleBulletList().run())}>Bullet list</button>
      <button onClick={() => run(e => e.chain().focus().toggleOrderedList().run())}>Numbered list</button>
      <button onClick={() => run(e => e.chain().focus().toggleTaskList().run())}>Task list</button>
      {[1, 2, 3, 4, 5, 6].map(level => <button key={level} onClick={() => run(e => e.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 | 4 | 5 | 6 }).run())}>Heading {level}</button>)}
      <button onClick={() => run(e => e.chain().focus().setParagraph().run())}>Body</button>
      <button onClick={() => run(e => e.chain().focus().toggleBlockquote().run())}>Quote</button>
    </div>}
    <hr />
    <button onClick={() => { document.execCommand("cut"); setAt(null) }}>Cut</button>
    <button onClick={() => { document.execCommand("copy"); setAt(null) }}>Copy</button>
    <button onClick={() => { document.execCommand("paste"); setAt(null) }}>Paste</button>
    <button onClick={() => run(e => e.chain().focus().selectAll().run())}>Select all</button>
  </div>
}
