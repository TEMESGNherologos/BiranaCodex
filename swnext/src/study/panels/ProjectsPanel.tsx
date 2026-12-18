"use client"
import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { parseRef } from "../../lib/data"
import { openStudy } from "../../lib/open"
import { useStore, type Tab } from "../../store"
import { refLabel } from "../lib/text"

export default function ProjectsPanel({ tab }: { tab: Tab }) {
  const s = useStore()
  const [title, setTitle] = useState("")
  const [passageInput, setPassageInput] = useState("Romans 8:1-11")

  const create = (e: React.FormEvent) => {
    e.preventDefault()
    const r = parseRef(passageInput) ?? { book: "Rom", ch: 8, v: 1, v2: 11 }
    const p = { book: r.book, ch: r.ch, v1: r.v ?? 1, v2: r.v2 ?? r.v ?? 11 }
    const id = s.createProject(p, title.trim() || refLabel(p))
    setTitle("")
    openStudy(id)
  }

  return (
    <div style={{ padding: 18, overflow: "auto", height: "100%" }} data-new={tab.props.new}>
      <h3 style={{ marginTop: 0 }}>Study Projects</h3>
      <form onSubmit={create} style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
        <input
          className="field"
          placeholder="Project title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="field"
          placeholder="Passage (e.g. Romans 8:1-11)"
          value={passageInput}
          onChange={(e) => setPassageInput(e.target.value)}
        />
        <button className="btn sm" type="submit">
          <Plus size={14} /> New Study
        </button>
      </form>

      {s.projects.length === 0 ? (
        <div className="empty">No study projects yet. Create one above to begin passage arcing, markup, and outlining.</div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {s.projects.map((p) => (
            <div
              key={p.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: 12,
                border: "1px solid var(--line)",
                borderRadius: 8,
                background: "var(--surface)",
              }}
            >
              <div style={{ flex: 1 }}>
                <a onClick={() => openStudy(p.id)} style={{ fontWeight: 700 }}>{p.title}</a>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{refLabel(p.passage)}</div>
              </div>
              <button className="icon-btn" aria-label={`Delete ${p.title}`} onClick={() => s.deleteProject(p.id)}>
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
