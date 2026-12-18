"use client"
import { useMemo, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { COUNSELING, type ThemeNode } from "../data/themes"
import {
  eastonSegments,
  fmtRef,
  fromVid,
  loadBible,
  loadFactbook,
  plain,
  richSegments,
  yearLabel,
} from "../lib/data"
import { openBible, openFactbook } from "../lib/open"
import { useStore, type Tab } from "../store"
import { Spinner, useAsync } from "../components/common"

type EntryRef = { type: "person" | "place" | "event" | "term" | "group"; id: string }

function ThemeBranch({
  node,
  onSelect,
}: {
  node: ThemeNode
  onSelect: (termPrefix: string) => void
}) {
  return (
    <div style={{ marginLeft: 8, marginTop: 4 }}>
      <div style={{ fontWeight: 600, fontSize: 12.5 }}>{node.name}</div>
      {node.terms && (
        <div className="chips" style={{ marginTop: 4, marginBottom: 6 }}>
          {node.terms.map((t) => (
            <button key={t} className="chip" onClick={() => onSelect(t)}>
              {t}
            </button>
          ))}
        </div>
      )}
      {node.children?.map((ch) => (
        <ThemeBranch key={ch.name} node={ch} onSelect={onSelect} />
      ))}
    </div>
  )
}

export default function FactbookPanel({ tab }: { tab: Tab }) {
  const updateTab = useStore((s) => s.updateTab)
  const { data: fb, error } = useAsync(loadFactbook, [])
  const { data: kjv } = useAsync(() => loadBible("kjv"), [])
  const [filter, setFilter] = useState("")

  const hist: EntryRef[] = tab.props.hist ?? (tab.props.entry ? [tab.props.entry] : [{ type: "person", id: "jesus_905" }])
  const hi: number = tab.props.hi ?? hist.length - 1
  const entry: EntryRef = tab.props.entry ?? hist[hi] ?? { type: "person", id: "jesus_905" }

  const go = (next: EntryRef) => {
    const nextHist = [...hist.slice(0, hi + 1), next]
    updateTab(tab.id, { props: { entry: next, hist: nextHist, hi: nextHist.length - 1 } })
  }

  const back = () => {
    if (hi > 0) updateTab(tab.id, { props: { entry: hist[hi - 1], hi: hi - 1 } })
  }

  const fwd = () => {
    if (hi < hist.length - 1) updateTab(tab.id, { props: { entry: hist[hi + 1], hi: hi + 1 } })
  }

  const quickResults = useMemo(() => {
    if (!fb || !filter.trim()) return []
    const q = filter.toLowerCase()
    const out: { label: string; sub: string; e: EntryRef }[] = []
    for (const p of fb.people) {
      if (p.n.toLowerCase().includes(q)) out.push({ label: p.n, sub: "Person", e: { type: "person", id: p.i } })
      if (out.length >= 12) break
    }
    for (const l of fb.places) {
      if (l.n.toLowerCase().includes(q)) out.push({ label: l.n, sub: "Place", e: { type: "place", id: l.i } })
      if (out.length >= 20) break
    }
    for (const ev of fb.events) {
      if (ev.n.toLowerCase().includes(q)) out.push({ label: ev.n, sub: "Event", e: { type: "event", id: ev.i } })
      if (out.length >= 28) break
    }
    for (const [id, t] of Object.entries(fb.easton)) {
      if (t.t?.toLowerCase().includes(q)) out.push({ label: t.t, sub: "Term", e: { type: "term", id } })
      if (out.length >= 36) break
    }
    return out
  }, [fb, filter])

  if (error) return <div className="empty">Failed to load Factbook: {error}</div>
  if (!fb) return <Spinner />

  const person = entry.type === "person" ? fb.P.get(entry.id) : undefined
  const place = entry.type === "place" ? fb.L.get(entry.id) : undefined
  const event = entry.type === "event" ? fb.E.get(entry.id) : undefined
  const term = entry.type === "term" ? fb.easton[entry.id] : undefined

  const eastonIds = person?.e ?? place?.e ?? []
  const verseIds = person?.v ?? place?.v ?? event?.v ?? []

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div className="ptool">
        <button className="icon-btn" onClick={back} disabled={hi <= 0} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <button className="icon-btn" onClick={fwd} disabled={hi >= hist.length - 1} aria-label="Forward">
          <ArrowRight size={16} />
        </button>
        <input
          className="field"
          style={{ flex: 1, minWidth: 160 }}
          placeholder="Jump to person, place, event, or term…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        <aside
          style={{
            width: 240,
            flex: "none",
            borderRight: "1px solid var(--line)",
            overflow: "auto",
            padding: 10,
            background: "var(--surface)",
          }}
        >
          {filter.trim() ? (
            <div style={{ display: "grid", gap: 4 }}>
              {quickResults.map((r) => (
                <button
                  key={`${r.e.type}:${r.e.id}`}
                  className="note-item"
                  onClick={() => {
                    go(r.e)
                    setFilter("")
                  }}
                >
                  <b>{r.label}</b>
                  <small>{r.sub}</small>
                </button>
              ))}
              {quickResults.length === 0 && <div className="empty">No matches</div>}
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--muted)", marginBottom: 8 }}>
                Counseling Themes
              </div>
              {COUNSELING.map((n) => (
                <ThemeBranch
                  key={n.name}
                  node={n}
                  onSelect={(prefix) => {
                    const hit = Object.entries(fb.easton).find(([, t]) =>
                      t.t?.toLowerCase().startsWith(prefix.toLowerCase())
                    )
                    if (hit) go({ type: "term", id: hit[0] })
                    else setFilter(prefix)
                  }}
                />
              ))}
            </div>
          )}
        </aside>

        <div style={{ flex: 1, overflow: "auto", padding: 18 }}>
          {person && (
            <div style={{ maxWidth: 720, display: "grid", gap: 14 }}>
              <div>
                <span className="pill">Person</span>
                <h2 style={{ margin: "6px 0 4px" }}>{person.n}</h2>
                {person.ac && person.ac.length > 0 && (
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>Also called: {person.ac.join(", ")}</div>
                )}
              </div>

              <dl className="kv" style={{ gridTemplateColumns: "110px 1fr" }}>
                {(person.b != null || person.d != null) && (
                  <>
                    <dt>Dates</dt>
                    <dd>
                      {yearLabel(person.b)}
                      {person.d != null ? ` – ${yearLabel(person.d)}` : ""}
                    </dd>
                  </>
                )}
                {person.g && person.g.length > 0 && (
                  <>
                    <dt>Gender</dt>
                    <dd>{person.g.join(", ")}</dd>
                  </>
                )}
                {person.f && fb.P.get(person.f) && (
                  <>
                    <dt>Father</dt>
                    <dd>
                      <a onClick={() => go({ type: "person", id: person.f! })}>{fb.P.get(person.f)!.n}</a>
                    </dd>
                  </>
                )}
                {person.m && fb.P.get(person.m) && (
                  <>
                    <dt>Mother</dt>
                    <dd>
                      <a onClick={() => go({ type: "person", id: person.m! })}>{fb.P.get(person.m)!.n}</a>
                    </dd>
                  </>
                )}
              </dl>

              {person.ch && person.ch.length > 0 && (
                <div>
                  <h4 style={{ margin: "0 0 6px" }}>Children</h4>
                  <div className="chips">
                    {person.ch.map((cid) => {
                      const c = fb.P.get(cid)
                      return c ? (
                        <button key={cid} className="chip" onClick={() => go({ type: "person", id: cid })}>
                          {c.n}
                        </button>
                      ) : null
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {place && (
            <div style={{ maxWidth: 720, display: "grid", gap: 12 }}>
              <div>
                <span className="pill">Place</span>
                <h2 style={{ margin: "6px 0 4px" }}>{place.n}</h2>
                {place.lat != null && place.lon != null && (
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>
                    Coordinates: {place.lat.toFixed(3)}, {place.lon.toFixed(3)}
                  </div>
                )}
              </div>
              {place.c && (
                <p style={{ margin: 0, lineHeight: 1.55 }}>
                  {richSegments(place.c).map((seg, i) =>
                    seg.kind && seg.slug ? (
                      <a
                        key={i}
                        onClick={() =>
                          openFactbook({ type: seg.kind === "p" ? "person" : "place", id: seg.slug! })
                        }
                      >
                        {seg.t}
                      </a>
                    ) : (
                      <span key={i}>{seg.t}</span>
                    )
                  )}
                </p>
              )}
            </div>
          )}

          {event && (
            <div style={{ maxWidth: 720, display: "grid", gap: 12 }}>
              <div>
                <span className="pill">Event</span>
                <h2 style={{ margin: "6px 0 4px" }}>{event.n}</h2>
                {event.d != null && (
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>{yearLabel(event.d)}</div>
                )}
              </div>
              {event.p && event.p.length > 0 && (
                <div>
                  <h4 style={{ margin: "0 0 6px" }}>Participants</h4>
                  <div className="chips">
                    {event.p.map((pid) => {
                      const p = fb.P.get(pid)
                      return p ? (
                        <button key={pid} className="chip" onClick={() => go({ type: "person", id: pid })}>
                          {p.n}
                        </button>
                      ) : null
                    })}
                  </div>
                </div>
              )}
              {event.l && event.l.length > 0 && (
                <div>
                  <h4 style={{ margin: "0 0 6px" }}>Locations</h4>
                  <div className="chips">
                    {event.l.map((lid) => {
                      const l = fb.L.get(lid)
                      return l ? (
                        <button key={lid} className="chip" onClick={() => go({ type: "place", id: lid })}>
                          {l.n}
                        </button>
                      ) : null
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {term && (
            <div style={{ maxWidth: 720, display: "grid", gap: 10 }}>
              <div>
                <span className="pill">Easton’s Bible Dictionary</span>
                <h2 style={{ margin: "6px 0 4px" }}>{term.t}</h2>
              </div>
              <p style={{ margin: 0, lineHeight: 1.6 }}>
                {eastonSegments(term.x).map((seg, i) =>
                  seg.ref ? (
                    <a
                      key={i}
                      onClick={() => {
                        openBible({ book: "John", ch: 1 }, "kjv")
                      }}
                    >
                      {seg.t}
                    </a>
                  ) : (
                    <span key={i}>{seg.t}</span>
                  )
                )}
              </p>
            </div>
          )}

          {eastonIds.length > 0 && (
            <div style={{ maxWidth: 720, marginTop: 18 }}>
              <h4 style={{ margin: "0 0 8px" }}>Dictionary Entries</h4>
              {eastonIds.map((eid) => {
                const t = fb.easton[eid]
                if (!t) return null
                return (
                  <div key={eid} style={{ marginBottom: 12 }}>
                    <strong>{t.t}</strong>
                    <p style={{ margin: "4px 0 0", lineHeight: 1.55 }}>
                      {eastonSegments(t.x).map((s) => s.t).join("")}
                    </p>
                  </div>
                )
              })}
            </div>
          )}

          {verseIds.length > 0 && (
            <div style={{ maxWidth: 720, marginTop: 18 }}>
              <h4 style={{ margin: "0 0 8px" }}>Key Verses ({verseIds.length})</h4>
              <div style={{ display: "grid", gap: 8 }}>
                {verseIds.slice(0, 25).map((vId) => {
                  const r = fromVid(vId)
                  const txt = kjv?.books[r.book]?.[r.ch - 1]?.[r.v - 1]
                  return (
                    <div
                      key={vId}
                      style={{
                        padding: "8px 10px",
                        border: "1px solid var(--line)",
                        borderRadius: 8,
                        background: "var(--surface)",
                      }}
                    >
                      <a onClick={() => openBible(r, "kjv")} style={{ fontWeight: 600 }}>
                        {fmtRef(r)}
                      </a>
                      {txt && <div style={{ marginTop: 4 }}>{plain(txt)}</div>}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
