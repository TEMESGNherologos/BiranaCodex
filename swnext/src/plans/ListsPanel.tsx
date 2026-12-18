"use client"
import { useState } from "react"
import { fmtRef, parseRef } from "../lib/data"
import { openBible } from "../lib/open"
import { useStore, type Tab } from "../store"

const PLANS = [
  { name: "Gospel of John (21 chapters)", refs: Array.from({ length: 21 }, (_, i) => ({ book: "John", ch: i + 1 })) },
  { name: "Psalms of Ascent (Ps 120–134)", refs: Array.from({ length: 15 }, (_, i) => ({ book: "Ps", ch: 120 + i })) },
  { name: "Romans (16 chapters)", refs: Array.from({ length: 16 }, (_, i) => ({ book: "Rom", ch: i + 1 })) },
]

export default function ListsPanel({ tab }: { tab: Tab }) {
  const s = useStore()
  const [customRef, setCustomRef] = useState("John 3:16")
  const [done, setDone] = useState<Record<string, boolean>>({})

  return (
    <div style={{ padding: 18, overflow: "auto", height: "100%", display: "grid", gap: 18, alignContent: "start" }} data-tab={tab.id}>
      <section>
        <h3 style={{ marginTop: 0 }}>Reading Plans</h3>
        <div style={{ display: "grid", gap: 12 }}>
          {PLANS.map((plan) => (
            <div key={plan.name} style={{ padding: 12, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)" }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>{plan.name}</div>
              <div className="chips">
                {plan.refs.map((r) => {
                  const key = `${plan.name}:${r.book}:${r.ch}`
                  return (
                    <button
                      key={key}
                      className="chip"
                      style={{
                        background: done[key] ? "var(--primary-soft)" : undefined,
                        textDecoration: done[key] ? "line-through" : undefined,
                      }}
                      onClick={() => {
                        setDone((d) => ({ ...d, [key]: !d[key] }))
                        openBible(r, "kjv")
                      }}
                    >
                      {fmtRef(r, true)}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 style={{ marginTop: 0 }}>Quick Verse Bookmark</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const r = parseRef(customRef)
            if (r) s.toggleFavorite(fmtRef(r), r)
          }}
          style={{ display: "flex", gap: 8 }}
        >
          <input className="field" value={customRef} onChange={(e) => setCustomRef(e.target.value)} />
          <button className="btn sm" type="submit">Toggle Favorite</button>
        </form>
      </section>
    </div>
  )
}
