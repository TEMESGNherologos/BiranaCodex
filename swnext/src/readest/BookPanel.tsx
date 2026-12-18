"use client"
import { BookOpen } from "lucide-react"
import { LIBRARY } from "../data/catalog"
import { openResource } from "../lib/open"
import type { Tab } from "../store"

export function Shelf({ onOpen }: { onOpen: (id: string) => void }) {
  const bundled = LIBRARY.filter((r) => r.installed)
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, overflow: "auto", padding: 10 }}>
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--muted)", marginBottom: 8 }}>
        Local Shelf
      </div>
      <div style={{ display: "grid", gap: 4 }}>
        {bundled.map((r) => (
          <button
            key={r.id}
            className="note-item"
            style={{ border: 0, borderRadius: 6, padding: "7px 8px" }}
            onClick={() => onOpen(r.id)}
          >
            <b>{r.abbr ?? r.title}</b>
            <small>{r.type} · {r.language}</small>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function BookPanel({ tab }: { tab: Tab }) {
  const bookId: string | undefined = tab.props.bookId
  if (!bookId) {
    return (
      <div style={{ height: "100%", overflow: "auto", padding: 14 }}>
        <Shelf onOpen={(id) => openResource(id)} />
      </div>
    )
  }
  const res = LIBRARY.find((r) => r.id === bookId)
  return (
    <div style={{ padding: 20, overflow: "auto", height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <BookOpen size={20} />
        <h3 style={{ margin: 0 }}>{res?.title ?? bookId}</h3>
      </div>
      <p style={{ color: "var(--muted)" }}>
        {res?.description ?? "Open a bundled text from the Library shelf to read it in the workspace."}
      </p>
      {res?.installed && (
        <button className="btn sm" onClick={() => openResource(res.id)}>
          Open Resource
        </button>
      )}
    </div>
  )
}
