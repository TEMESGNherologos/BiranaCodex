"use client"
import { useState } from "react"
import { loadBible, plain } from "../../lib/data"
import { useStore, type Tab } from "../../store"
import { Spinner, useAsync } from "../../components/common"
import { refLabel } from "../lib/text"

export default function StudyPanel({ tab }: { tab: Tab }) {
  const s = useStore()
  const project = s.projects.find((p) => p.id === tab.props.projectId)
  const [sub, setSub] = useState<string>(tab.props.sub ?? "read")
  const [outlineLine, setOutlineLine] = useState("")
  const { data: kjv } = useAsync(() => loadBible("kjv"), [])

  if (!project) return <div className="empty">Study project not found.</div>

  const verses = kjv?.books[project.passage.book]?.[project.passage.ch - 1] ?? []
  const from = (project.passage.v1 ?? 1) - 1
  const to = project.passage.v2 ?? verses.length
  const slice = verses.slice(from, to)

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div className="ptool">
        <strong>{project.title}</strong>
        <span className="pill">{refLabel(project.passage)}</span>
        <div className="seg" style={{ marginLeft: "auto" }}>
          {(["read", "notes", "outline"] as const).map((k) => (
            <button key={k} className={sub === k ? "on" : ""} onClick={() => setSub(k)}>
              {k[0].toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: 18 }}>
        {sub === "read" && (
          <div style={{ fontFamily: "var(--font-serif)", fontSize: 17, lineHeight: 1.75 }}>
            {!kjv && <Spinner />}
            {slice.map((raw, i) => (
              <p key={i} style={{ margin: "0 0 10px" }}>
                <sup style={{ color: "var(--muted)", marginRight: 6, fontFamily: "var(--font-ui)" }}>
                  {from + i + 1}
                </sup>
                {plain(raw)}
              </p>
            ))}
          </div>
        )}

        {sub === "notes" && (
          <textarea
            className="field"
            style={{ width: "100%", minHeight: 280, lineHeight: 1.6 }}
            placeholder="Write observations, structure notes, and synthesis…"
            value={project.notes}
            onChange={(e) => s.updateProject(project.id, { notes: e.target.value })}
          />
        )}

        {sub === "outline" && (
          <div style={{ display: "grid", gap: 10, maxWidth: 620 }}>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!outlineLine.trim()) return
                s.updateProject(project.id, { outline: [...project.outline, outlineLine.trim()] })
                setOutlineLine("")
              }}
              style={{ display: "flex", gap: 8 }}
            >
              <input
                className="field"
                style={{ flex: 1 }}
                placeholder="Add outline point…"
                value={outlineLine}
                onChange={(e) => setOutlineLine(e.target.value)}
              />
              <button className="btn sm" type="submit">Add</button>
            </form>
            <ol style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 6 }}>
              {project.outline.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
