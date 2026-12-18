"use client"
import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Info, List, NotebookPen, PanelRight, Star } from "lucide-react"
import { BIBLES, resourceById } from "../data/catalog"
import {
  booksSync,
  fathersFor,
  fmtRef,
  fromVid,
  isTagged,
  loadBible,
  loadFactbook,
  loadFathers,
  loadGloss,
  loadJFB,
  loadOrig,
  loadXref,
  parseRef,
  plain,
  richSegments,
  stepRef,
  vid,
  type FatherEntry,
  type OrigData,
  type Ref,
} from "../lib/data"
import { createNote, openBible, openFactbook, openWordStudy } from "../lib/open"
import { useStore, type Tab } from "../store"
import { Spinner, useAsync } from "../components/common"

const HL_COLORS = ["#fef08a", "#bbf7d0", "#bfdbfe", "#fbcfe8"]

export default function ReaderPanel({ tab }: { tab: Tab }) {
  const s = useStore()
  const resId: string = tab.props.res ?? "kjv"
  const resource = resourceById(resId)
  const linkId: string | undefined = tab.props.link
  const linkedRef = linkId ? s.links[linkId] : undefined
  const ref: Ref = linkedRef ?? tab.props.ref ?? s.lastRef

  const [refInput, setRefInput] = useState(fmtRef(ref))
  const [selectedV, setSelectedV] = useState<number>(ref.v ?? 1)
  const [showToc, setShowToc] = useState<boolean>(Boolean(tab.props.contents))
  const [showInsights, setShowInsights] = useState<boolean>(
    tab.props.insights !== undefined ? Boolean(tab.props.insights) : resource?.kind === "bible"
  )
  const [showInfo, setShowInfo] = useState<boolean>(Boolean(tab.props.info))

  useEffect(() => {
    setRefInput(fmtRef(ref))
    if (ref.v) setSelectedV(ref.v)
  }, [ref.book, ref.ch, ref.v])

  const setRef = (next: Ref) => {
    if (linkId) s.setLink(linkId, next)
    s.updateTab(tab.id, { props: { ref: next } })
  }

  const tagged = isTagged(resId)
  const { data: bibleData, error: bibleErr } = useAsync(
    () => (resource?.kind === "bible" ? loadBible(resId) : Promise.resolve(null)),
    [resId, resource?.kind]
  )
  const { data: origData } = useAsync<OrigData | null>(
    () => (tagged ? loadOrig(resId as "sblgnt" | "oshb") : Promise.resolve(null)),
    [resId, tagged]
  )
  const { data: glossData } = useAsync(
    () => (tagged ? loadGloss(resId as "sblgnt" | "oshb") : Promise.resolve(null)),
    [resId, tagged]
  )
  const { data: fathersData } = useAsync<Record<string, FatherEntry[]> | null>(
    () => (resId === "fathers" ? loadFathers(ref.book) : Promise.resolve(null)),
    [resId, ref.book]
  )
  const { data: jfbData } = useAsync(
    () => (resId === "jfb" ? loadJFB() : Promise.resolve(null)),
    [resId]
  )
  const { data: fb } = useAsync(loadFactbook, [])
  const { data: xrefs } = useAsync(
    () => loadXref().catch(() => ({}) as Record<string, number[][]>),
    []
  )
  const { data: kjv } = useAsync(() => loadBible("kjv"), [])

  const verses = bibleData?.books[ref.book]?.[ref.ch - 1] ?? []
  const origChapter = origData?.books[ref.book]?.[ref.ch - 1] ?? []
  const glossCh = glossData?.[ref.book]?.[ref.ch - 1]

  const currentVid = vid({ book: ref.book, ch: ref.ch, v: selectedV })
  const verseXrefs = (xrefs?.[String(currentVid)] ?? []).slice(0, 10)
  const verseEntities = fb?.byVerse.get(currentVid)

  const bookMeta = booksSync().find((b) => b.id === ref.book)

  const goInput = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = parseRef(refInput)
    if (parsed) setRef(parsed)
    else s.say(`Couldn’t parse “${refInput}”`)
  }

  const isFav = s.favorites.some((f) => f.label === fmtRef(ref))

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div className="ptool">
        <button
          className="icon-btn"
          title="Table of contents"
          aria-pressed={showToc}
          onClick={() => setShowToc((v) => !v)}
        >
          <List size={16} />
        </button>

        <select
          className="sel"
          value={resId}
          aria-label="Resource"
          onChange={(e) => {
            const nextRes = e.target.value
            const nextMeta = resourceById(nextRes)
            s.updateTab(tab.id, {
              title: nextMeta?.abbr ?? nextRes.toUpperCase(),
              props: { res: nextRes },
            })
          }}
        >
          {BIBLES.map((b) => (
            <option key={b.id} value={b.id}>
              {b.abbr ?? b.title}
            </option>
          ))}
          <option value="fathers">Fathers</option>
          <option value="jfb">JFB</option>
        </select>

        <button className="icon-btn" aria-label="Previous chapter" onClick={() => setRef(stepRef(ref, -1))}>
          <ChevronLeft size={16} />
        </button>
        <form onSubmit={goInput}>
          <input
            className="field"
            style={{ width: 145 }}
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            aria-label="Reference"
          />
        </form>
        <button className="icon-btn" aria-label="Next chapter" onClick={() => setRef(stepRef(ref, 1))}>
          <ChevronRight size={16} />
        </button>

        <select
          className="sel"
          value={linkId ?? ""}
          aria-label="Link set"
          onChange={(e) => s.updateTab(tab.id, { props: { link: e.target.value || undefined } })}
        >
          <option value="">Unlinked</option>
          <option value="A">Link A</option>
          <option value="B">Link B</option>
        </select>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4 }}>
          <button
            className="icon-btn"
            title="Bookmark passage"
            onClick={() => s.toggleFavorite(fmtRef(ref), ref)}
            style={{ color: isFav ? "#eab308" : undefined }}
          >
            <Star size={16} fill={isFav ? "currentColor" : "none"} />
          </button>
          <button
            className="icon-btn"
            title="New note on selected verse"
            onClick={() => {
              const quote = verses[selectedV - 1] ? plain(verses[selectedV - 1]) : undefined
              createNote({
                title: fmtRef({ ...ref, v: selectedV }),
                ref: { ...ref, v: selectedV },
                quote,
              })
            }}
          >
            <NotebookPen size={16} />
          </button>
          <button
            className="icon-btn"
            title="Insights sidebar"
            aria-pressed={showInsights}
            onClick={() => setShowInsights((v) => !v)}
          >
            <PanelRight size={16} />
          </button>
          <button
            className="icon-btn"
            title="Resource info"
            aria-pressed={showInfo}
            onClick={() => setShowInfo((v) => !v)}
          >
            <Info size={16} />
          </button>
        </div>
      </div>

      {showInfo && resource && (
        <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--line)", background: "var(--surface-2)", fontSize: 12.5 }}>
          <strong>{resource.title}</strong>
          {resource.description && <div style={{ color: "var(--muted)", marginTop: 2 }}>{resource.description}</div>}
          {resource.license && <div style={{ color: "var(--muted)", marginTop: 2 }}>License: {resource.license}</div>}
        </div>
      )}

      <div className="reader">
        {showToc && (
          <aside
            style={{
              width: 210,
              flex: "none",
              borderRight: "1px solid var(--line)",
              overflow: "auto",
              padding: 8,
              background: "var(--surface)",
            }}
          >
            {booksSync().map((b) => (
              <div key={b.id} style={{ marginBottom: 4 }}>
                <button
                  className={"note-item" + (b.id === ref.book ? " on" : "")}
                  style={{ padding: "6px 8px", border: 0, borderRadius: 6 }}
                  onClick={() => setRef({ book: b.id, ch: 1 })}
                >
                  <b>{b.name}</b>
                </button>
                {b.id === ref.book && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4, padding: "6px 8px" }}>
                    {Array.from({ length: b.ch }, (_, idx) => idx + 1).map((c) => (
                      <button
                        key={c}
                        className={"tbtn"}
                        style={{
                          padding: "2px 6px",
                          background: c === ref.ch ? "var(--primary)" : undefined,
                          color: c === ref.ch ? "#fff" : undefined,
                        }}
                        onClick={() => setRef({ book: b.id, ch: c })}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </aside>
        )}

        <div
          style={{
            flex: 1,
            overflow: "auto",
            padding: "20px 26px",
            fontFamily: "var(--font-serif)",
            fontSize: `${17 * s.settings.fontScale}px`,
            lineHeight: 1.75,
          }}
          dir={resource?.dir ?? "ltr"}
        >
          <h2 style={{ marginTop: 0, fontFamily: "var(--font-ui)" }}>
            {bookMeta?.name ?? ref.book} {ref.ch}
          </h2>

          {bibleErr && <div className="empty">Error loading resource: {bibleErr}</div>}

          {resource?.kind === "bible" && !bibleData && !bibleErr && <Spinner />}

          {resource?.kind === "bible" && bibleData && verses.length === 0 && (
            <div className="empty">This resource does not include {bookMeta?.name ?? ref.book} {ref.ch}.</div>
          )}

          {resource?.kind === "bible" && tagged && origData && (
            <div style={{ display: "grid", gap: 10 }}>
              {origChapter.map((ws, vi) => {
                const vNum = vi + 1
                const hl = s.highlights.find((h) => h.key === `${ref.book}:${ref.ch}:${vNum}`)
                return (
                  <div
                    key={vNum}
                    onClick={() => setSelectedV(vNum)}
                    style={{
                      padding: "4px 6px",
                      borderRadius: 6,
                      background: hl ? hl.color : selectedV === vNum ? "var(--primary-soft)" : undefined,
                      cursor: "pointer",
                    }}
                  >
                    <sup style={{ color: "var(--muted)", marginInlineEnd: 6, fontFamily: "var(--font-ui)" }}>{vNum}</sup>
                    {ws.map((w, wi) => {
                      const lemma = origData.lemmas[w[1]]?.l ?? w[0]
                      const gloss = glossCh?.[vi]?.[wi] as string | undefined
                      return (
                        <span
                          key={wi}
                          title={gloss ? `${lemma} — ${gloss}` : lemma}
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedV(vNum)
                            openWordStudy(lemma, origData.lang)
                          }}
                          style={{
                            display: "inline-block",
                            marginInlineEnd: 6,
                            borderBottom: "1px dotted var(--line2)",
                          }}
                        >
                          {w[0]}
                        </span>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          )}

          {resource?.kind === "bible" && !tagged && bibleData && verses.length > 0 && (
            <div style={{ display: "grid", gap: 8 }}>
              {verses.map((raw, vi) => {
                const vNum = vi + 1
                const hl = s.highlights.find((h) => h.key === `${ref.book}:${ref.ch}:${vNum}`)
                return (
                  <div
                    key={vNum}
                    onClick={() => setSelectedV(vNum)}
                    style={{
                      padding: "3px 6px",
                      borderRadius: 6,
                      background: hl ? hl.color : selectedV === vNum ? "var(--primary-soft)" : undefined,
                      cursor: "pointer",
                    }}
                  >
                    <sup style={{ color: "var(--muted)", marginRight: 6, fontFamily: "var(--font-ui)" }}>{vNum}</sup>
                    {richSegments(raw).map((seg, si) =>
                      seg.kind && seg.slug ? (
                        <a
                          key={si}
                          style={{ fontStyle: seg.i ? "italic" : undefined }}
                          onClick={(e) => {
                            e.stopPropagation()
                            openFactbook({ type: seg.kind === "p" ? "person" : "place", id: seg.slug! })
                          }}
                        >
                          {seg.t}
                        </a>
                      ) : (
                        <span key={si} style={{ fontStyle: seg.i ? "italic" : undefined }}>
                          {seg.t}
                        </span>
                      )
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {resId === "fathers" && (
            <div style={{ fontFamily: "var(--font-ui)", fontSize: 14, display: "grid", gap: 12 }}>
              {!fathersData && <Spinner />}
              {fathersData &&
                fathersFor(fathersData, ref.ch).map((item, idx) => (
                  <div key={idx} style={{ padding: 12, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)" }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>
                      {ref.book} {item.key} · {item.e[1]}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>{item.e[2]}</div>
                    <div style={{ lineHeight: 1.55 }}>{item.e[3]}</div>
                  </div>
                ))}
            </div>
          )}

          {resId === "jfb" && (
            <div style={{ fontFamily: "var(--font-ui)", fontSize: 14, display: "grid", gap: 12 }}>
              {!jfbData && <Spinner />}
              {jfbData?.sections.map((sec, idx) => (
                <div key={idx} style={{ padding: 12, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)" }}>
                  <h3 style={{ margin: "0 0 8px" }}>
                    {sec.book} {sec.chapter}
                  </h3>
                  {sec.paras.map((p, pi) => (
                    <p key={pi} style={{ margin: "0 0 8px", lineHeight: 1.55 }}>
                      {p}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {showInsights && (
          <aside
            style={{
              width: 265,
              flex: "none",
              borderLeft: "1px solid var(--line)",
              overflow: "auto",
              padding: 12,
              background: "var(--surface)",
              display: "grid",
              gap: 14,
              alignContent: "start",
            }}
          >
            <div>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>
                {fmtRef({ ...ref, v: selectedV })}
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {HL_COLORS.map((c) => (
                  <button
                    key={c}
                    title="Highlight verse"
                    onClick={() => s.setHighlight({ book: ref.book, ch: ref.ch, v1: selectedV }, c)}
                    style={{ width: 20, height: 20, borderRadius: "50%", background: c, border: "1px solid var(--line2)" }}
                  />
                ))}
                <button
                  className="tbtn"
                  onClick={() => s.setHighlight({ book: ref.book, ch: ref.ch, v1: selectedV }, null)}
                >
                  Clear
                </button>
              </div>
            </div>

            {verseEntities && fb && (verseEntities.p.length > 0 || verseEntities.l.length > 0 || verseEntities.e.length > 0) && (
              <div>
                <h4 style={{ margin: "0 0 6px", fontSize: 12, textTransform: "uppercase", color: "var(--muted)" }}>
                  Factbook in Verse
                </h4>
                <div className="chips">
                  {verseEntities.p.map((id) => {
                    const p = fb.P.get(id)
                    return p ? (
                      <button key={id} className="chip" onClick={() => openFactbook({ type: "person", id })}>
                        {p.n}
                      </button>
                    ) : null
                  })}
                  {verseEntities.l.map((id) => {
                    const l = fb.L.get(id)
                    return l ? (
                      <button key={id} className="chip" onClick={() => openFactbook({ type: "place", id })}>
                        {l.n}
                      </button>
                    ) : null
                  })}
                  {verseEntities.e.map((id) => {
                    const ev = fb.E.get(id)
                    return ev ? (
                      <button key={id} className="chip" onClick={() => openFactbook({ type: "event", id })}>
                        {ev.n}
                      </button>
                    ) : null
                  })}
                </div>
              </div>
            )}

            <div>
              <h4 style={{ margin: "0 0 6px", fontSize: 12, textTransform: "uppercase", color: "var(--muted)" }}>
                Cross-References
              </h4>
              {verseXrefs.length === 0 ? (
                <div style={{ color: "var(--muted)", fontSize: 12.5 }}>None indexed for this verse.</div>
              ) : (
                <div style={{ display: "grid", gap: 6 }}>
                  {verseXrefs.map((row, idx) => {
                    const xr = fromVid(row[0])
                    const xtxt = kjv?.books[xr.book]?.[xr.ch - 1]?.[xr.v - 1]
                    return (
                      <div key={idx} style={{ fontSize: 12.5, paddingBottom: 6, borderBottom: "1px solid var(--line)" }}>
                        <a onClick={() => openBible(xr, "kjv")} style={{ fontWeight: 600 }}>
                          {fmtRef(xr)}
                        </a>
                        {xtxt && <div style={{ color: "var(--muted)", marginTop: 2 }}>{plain(xtxt)}</div>}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
