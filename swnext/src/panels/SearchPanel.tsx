"use client"
import { useEffect, useState } from "react"
import { Search } from "lucide-react"
import { BIBLES } from "../data/catalog"
import {
  booksSync,
  fmtRef,
  loadBible,
  loadFactbook,
  loadOrig,
  parseRef,
  plain,
  type Ref,
} from "../lib/data"
import { openBible, openFactbook, openWordStudy } from "../lib/open"
import { evalNode, highlight, parseQuery, type Span } from "../lib/search"
import { useStore, type Tab } from "../store"

type Mode = "All" | "Bible" | "Books" | "Original"

interface VerseHit {
  ref: Ref
  text: string
  spans: Span[]
}

interface EntityHit {
  type: "person" | "place" | "event" | "term"
  id: string
  label: string
  sub: string
}

interface OrigHit {
  res: "sblgnt" | "oshb"
  ref: Ref
  word: string
  lemma: string
  verseText: string
}

export default function SearchPanel({ tab }: { tab: Tab }) {
  const updateTab = useStore((s) => s.updateTab)
  const [q, setQ] = useState<string>(tab.props.q ?? "")
  const [mode, setMode] = useState<Mode>(tab.props.mode ?? "All")
  const [bible, setBible] = useState<string>(tab.props.bible ?? "kjv")
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [verseHits, setVerseHits] = useState<VerseHit[]>([])
  const [entityHits, setEntityHits] = useState<EntityHit[]>([])
  const [origHits, setOrigHits] = useState<OrigHit[]>([])

  const runSearch = async (rawQ: string, nextMode: Mode = mode, nextBible: string = bible) => {
    const query = rawQ.trim()
    if (!query) {
      setVerseHits([])
      setEntityHits([])
      setOrigHits([])
      setErr(null)
      return
    }
    setBusy(true)
    setErr(null)
    try {
      const parsed = parseQuery(query)
      if (parsed.error) setErr(parsed.error)

      const nextVerses: VerseHit[] = []
      const nextEntities: EntityHit[] = []
      const nextOrig: OrigHit[] = []

      if (nextMode === "All" || nextMode === "Bible") {
        const data = await loadBible(nextBible)
        const filterRef = parsed.bibleRef ? parseRef(parsed.bibleRef) : null
        for (const b of booksSync()) {
          if (filterRef && b.id !== filterRef.book) continue
          const chs = data.books[b.id]
          if (!chs) continue
          chs.forEach((vs, ci) => {
            if (filterRef && filterRef.ch && ci + 1 !== filterRef.ch) return
            vs.forEach((raw, vi) => {
              if (nextVerses.length >= 120) return
              const txt = plain(raw)
              if (parsed.ast) {
                const sp = evalNode(parsed.ast, txt)
                if (sp) nextVerses.push({ ref: { book: b.id, ch: ci + 1, v: vi + 1 }, text: txt, spans: sp })
              } else if (filterRef) {
                nextVerses.push({ ref: { book: b.id, ch: ci + 1, v: vi + 1 }, text: txt, spans: [] })
              }
            })
          })
        }
      }

      if (nextMode === "All" || nextMode === "Books") {
        const fb = await loadFactbook()
        const k = query.toLowerCase()
        for (const p of fb.people) {
          if (p.n.toLowerCase().includes(k)) nextEntities.push({ type: "person", id: p.i, label: p.n, sub: "Person" })
          if (nextEntities.length >= 40) break
        }
        for (const l of fb.places) {
          if (l.n.toLowerCase().includes(k)) nextEntities.push({ type: "place", id: l.i, label: l.n, sub: "Place" })
          if (nextEntities.length >= 60) break
        }
        for (const e of fb.events) {
          if (e.n.toLowerCase().includes(k)) nextEntities.push({ type: "event", id: e.i, label: e.n, sub: "Event" })
          if (nextEntities.length >= 80) break
        }
        for (const [id, t] of Object.entries(fb.easton)) {
          if (t.t?.toLowerCase().includes(k)) nextEntities.push({ type: "term", id, label: t.t, sub: "Easton Dictionary" })
          if (nextEntities.length >= 100) break
        }
      }

      if (nextMode === "Original") {
        const k = query.toLowerCase()
        for (const res of ["sblgnt", "oshb"] as const) {
          const orig = await loadOrig(res)
          for (const b of booksSync()) {
            const chs = orig.books[b.id]
            if (!chs) continue
            chs.forEach((vs, ci) => {
              vs.forEach((ws, vi) => {
                if (nextOrig.length >= 100) return
                const hit = ws.find((w) => {
                  const lemma = orig.lemmas[w[1]]?.l ?? ""
                  const strong = orig.lemmas[w[1]]?.s ?? ""
                  return (
                    w[0].toLowerCase().includes(k) ||
                    lemma.toLowerCase().includes(k) ||
                    strong.toLowerCase() === k
                  )
                })
                if (hit) {
                  nextOrig.push({
                    res,
                    ref: { book: b.id, ch: ci + 1, v: vi + 1 },
                    word: hit[0],
                    lemma: orig.lemmas[hit[1]]?.l ?? hit[0],
                    verseText: ws.map((w) => w[0]).join(" "),
                  })
                }
              })
            })
          }
        }
      }

      setVerseHits(nextVerses)
      setEntityHits(nextEntities)
      setOrigHits(nextOrig)
    } catch (e: any) {
      setErr(e?.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (typeof tab.props.q === "string") setQ(tab.props.q)
    if (tab.props.mode) setMode(tab.props.mode)
    if (tab.props.run) {
      void runSearch(tab.props.run, tab.props.mode ?? mode, tab.props.bible ?? bible)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab.props.run, tab.props.mode])

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <form
        className="ptool"
        onSubmit={(e) => {
          e.preventDefault()
          updateTab(tab.id, { props: { q, mode, bible, run: q } })
          void runSearch(q, mode, bible)
        }}
      >
        <input
          className="field"
          style={{ flex: 1, minWidth: 180 }}
          placeholder='Search (supports AND, OR, NOT, NEAR, "phrase", * wildcard)'
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className="sel"
          value={bible}
          onChange={(e) => {
            setBible(e.target.value)
            if (q.trim()) void runSearch(q, mode, e.target.value)
          }}
          aria-label="Bible version"
        >
          {BIBLES.map((b) => (
            <option key={b.id} value={b.id}>
              {b.abbr ?? b.title}
            </option>
          ))}
        </select>
        <div className="seg" role="tablist">
          {(["All", "Bible", "Books", "Original"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              className={mode === m ? "on" : ""}
              onClick={() => {
                setMode(m)
                if (q.trim()) void runSearch(q, m, bible)
              }}
            >
              {m}
            </button>
          ))}
        </div>
        <button className="btn sm" type="submit" disabled={busy}>
          <Search size={14} /> Search
        </button>
      </form>

      <div style={{ flex: 1, overflow: "auto", padding: 14, display: "grid", gap: 14, alignContent: "start" }}>
        {err && <div style={{ color: "#dc2626", fontSize: 13 }}>{err}</div>}
        {busy && <div style={{ color: "var(--muted)" }}>Searching…</div>}

        {!busy && !verseHits.length && !entityHits.length && !origHits.length && (
          <div className="empty">
            Try <code>love NEAR neighbour</code>, <code>grace AND faith</code>, <code>Melchizedek</code>, or switch to Original for Greek/Hebrew lemmas.
          </div>
        )}

        {entityHits.length > 0 && (
          <section>
            <h4 style={{ margin: "0 0 8px", fontSize: 12.5, textTransform: "uppercase", color: "var(--muted)" }}>
              Factbook & Dictionary ({entityHits.length})
            </h4>
            <div className="chips">
              {entityHits.map((h) => (
                <button
                  key={`${h.type}:${h.id}`}
                  className="chip"
                  onClick={() => openFactbook({ type: h.type, id: h.id })}
                >
                  <strong>{h.label}</strong>
                  <span style={{ color: "var(--muted)" }}>· {h.sub}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {verseHits.length > 0 && (
          <section>
            <h4 style={{ margin: "0 0 8px", fontSize: 12.5, textTransform: "uppercase", color: "var(--muted)" }}>
              Verses ({verseHits.length}
              {verseHits.length >= 120 ? "+" : ""})
            </h4>
            <div style={{ display: "grid", gap: 8 }}>
              {verseHits.map((h, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "10px 12px",
                    border: "1px solid var(--line)",
                    borderRadius: 8,
                    background: "var(--surface)",
                  }}
                >
                  <div style={{ marginBottom: 4 }}>
                    <a onClick={() => openBible(h.ref, bible)} style={{ fontWeight: 600 }}>
                      {fmtRef(h.ref)}
                    </a>
                  </div>
                  <div style={{ lineHeight: 1.55 }}>
                    {h.spans.length
                      ? highlight(h.text, h.spans).map((seg, si) =>
                          seg.hit ? (
                            <mark key={si} style={{ background: "#fef08a", color: "#111", padding: "0 2px", borderRadius: 3 }}>
                              {seg.t}
                            </mark>
                          ) : (
                            <span key={si}>{seg.t}</span>
                          )
                        )
                      : h.text}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {origHits.length > 0 && (
          <section>
            <h4 style={{ margin: "0 0 8px", fontSize: 12.5, textTransform: "uppercase", color: "var(--muted)" }}>
              Original Languages ({origHits.length})
            </h4>
            <div style={{ display: "grid", gap: 8 }}>
              {origHits.map((h, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "10px 12px",
                    border: "1px solid var(--line)",
                    borderRadius: 8,
                    background: "var(--surface)",
                  }}
                >
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                    <a onClick={() => openBible(h.ref, h.res)} style={{ fontWeight: 600 }}>
                      {fmtRef(h.ref)} ({h.res.toUpperCase()})
                    </a>
                    <button
                      className="chip"
                      onClick={() => openWordStudy(h.lemma, h.res === "sblgnt" ? "grc" : "heb")}
                    >
                      {h.lemma}
                    </button>
                  </div>
                  <div dir={h.res === "oshb" ? "rtl" : "ltr"} style={{ fontSize: 16 }}>
                    {h.verseText}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
