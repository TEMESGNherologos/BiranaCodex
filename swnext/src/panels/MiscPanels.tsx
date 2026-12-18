"use client"
import { useState } from "react"
import { BIBLES, LIBRARY } from "../data/catalog"
import {
  fathersFor,
  fmtRef,
  fromVid,
  loadBible,
  loadFactbook,
  loadFathers,
  loadLexicon,
  loadOrig,
  loadXref,
  parseRef,
  plain,
  vid,
  yearLabel,
  type Ref,
} from "../lib/data"
import { openBible, openFactbook, openWordStudy } from "../lib/open"
import { useStore, type Tab } from "../store"
import { Spinner, useAsync } from "../components/common"

function ComparePanel({ tab }: { tab: Tab }) {
  const s = useStore()
  const initialRef: Ref = tab.props.ref ?? s.lastRef
  const [ref, setRef] = useState<Ref>(initialRef)
  const [input, setInput] = useState(fmtRef(initialRef))
  const [selected, setSelected] = useState<string[]>(["kjv", "asv", "nheb", "ylt", "drc", "sparv"])

  const { data } = useAsync(
    async () => Promise.all(selected.map(async (id) => ({ id, bible: await loadBible(id) }))),
    [selected.join(",")]
  )

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <form
        className="ptool"
        onSubmit={(e) => {
          e.preventDefault()
          const r = parseRef(input)
          if (r) setRef(r)
        }}
      >
        <input className="field" value={input} onChange={(e) => setInput(e.target.value)} aria-label="Reference" />
        <button className="btn sm" type="submit">Compare</button>
      </form>
      <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--line)", display: "flex", flexWrap: "wrap", gap: 6 }}>
        {BIBLES.map((b) => {
          const on = selected.includes(b.id)
          return (
            <button
              key={b.id}
              className="chip"
              style={{
                background: on ? "var(--primary-soft)" : undefined,
                color: on ? "var(--primary)" : undefined,
              }}
              onClick={() =>
                setSelected((prev) =>
                  prev.includes(b.id) ? prev.filter((x) => x !== b.id) : [...prev, b.id]
                )
              }
            >
              {b.abbr ?? b.title}
            </button>
          )
        })}
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: 14, display: "grid", gap: 10, alignContent: "start" }}>
        {!data && <Spinner />}
        {data?.map(({ id, bible }) => {
          const v = ref.v ?? 1
          const text = bible.books[ref.book]?.[ref.ch - 1]?.[v - 1]
          return (
            <div key={id} style={{ padding: 12, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)" }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>
                <a onClick={() => openBible(ref, id)}>{id.toUpperCase()}</a> · {fmtRef({ ...ref, v })}
              </div>
              <div>{text ? plain(text) : "Verse unavailable in this edition."}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PassageGuidePanel({ tab }: { tab: Tab }) {
  const s = useStore()
  const [ref, setRef] = useState<Ref>(tab.props.ref ?? s.lastRef)
  const [input, setInput] = useState(fmtRef(ref))
  const { data: fb } = useAsync(loadFactbook, [])
  const { data: xrefs } = useAsync(() => loadXref().catch(() => ({}) as Record<string, number[][]>), [])
  const { data: fathers } = useAsync(() => loadFathers(ref.book).catch(() => ({})), [ref.book])
  const { data: kjv } = useAsync(() => loadBible("kjv"), [])

  const v = ref.v ?? 1
  const keyVid = vid({ book: ref.book, ch: ref.ch, v })
  const xrList = (xrefs?.[String(keyVid)] ?? []).slice(0, 12)
  const ent = fb?.byVerse.get(keyVid)
  const fatherList = fathers ? fathersFor(fathers, ref.ch, ref.v).slice(0, 8) : []

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <form
        className="ptool"
        onSubmit={(e) => {
          e.preventDefault()
          const r = parseRef(input)
          if (r) setRef(r)
        }}
      >
        <strong>{tab.props.exegetical ? "Exegetical Guide" : "Passage Guide"}</strong>
        <input className="field" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn sm" type="submit">Go</button>
      </form>
      <div style={{ flex: 1, overflow: "auto", padding: 16, display: "grid", gap: 16, alignContent: "start" }}>
        <section>
          <h4 style={{ margin: "0 0 6px" }}>Text — {fmtRef(ref)}</h4>
          <p style={{ margin: 0 }}>{plain(kjv?.books[ref.book]?.[ref.ch - 1]?.[v - 1] ?? "")}</p>
        </section>
        {ent && fb && (
          <section>
            <h4 style={{ margin: "0 0 6px" }}>People, Places & Events</h4>
            <div className="chips">
              {ent.p.map((id) => fb.P.get(id) && <button key={id} className="chip" onClick={() => openFactbook({ type: "person", id })}>{fb.P.get(id)!.n}</button>)}
              {ent.l.map((id) => fb.L.get(id) && <button key={id} className="chip" onClick={() => openFactbook({ type: "place", id })}>{fb.L.get(id)!.n}</button>)}
              {ent.e.map((id) => fb.E.get(id) && <button key={id} className="chip" onClick={() => openFactbook({ type: "event", id })}>{fb.E.get(id)!.n}</button>)}
            </div>
          </section>
        )}
        <section>
          <h4 style={{ margin: "0 0 6px" }}>Cross-References ({xrList.length})</h4>
          <div style={{ display: "grid", gap: 6 }}>
            {xrList.map((row, i) => {
              const r = fromVid(row[0])
              return (
                <div key={i}>
                  <a onClick={() => openBible(r, "kjv")} style={{ fontWeight: 600 }}>{fmtRef(r)}</a>{" "}
                  <span style={{ color: "var(--muted)" }}>{plain(kjv?.books[r.book]?.[r.ch - 1]?.[r.v - 1] ?? "")}</span>
                </div>
              )
            })}
          </div>
        </section>
        <section>
          <h4 style={{ margin: "0 0 6px" }}>Church Fathers ({fatherList.length})</h4>
          <div style={{ display: "grid", gap: 8 }}>
            {fatherList.map((item, idx) => (
              <div key={idx} style={{ padding: 10, border: "1px solid var(--line)", borderRadius: 8 }}>
                <strong>{item.e[1]}</strong> <small style={{ color: "var(--muted)" }}>{item.e[2]}</small>
                <div style={{ marginTop: 4 }}>{item.e[3]}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

function WordStudyPanel({ tab }: { tab: Tab }) {
  const [q, setQ] = useState<string>(tab.props.q ?? "λόγος")
  const [lang, setLang] = useState<"grc" | "heb">(tab.props.lang ?? "grc")
  const { data: orig } = useAsync(() => loadOrig(lang === "grc" ? "sblgnt" : "oshb"), [lang])
  const { data: lex } = useAsync(() => loadLexicon(lang), [lang])

  const lemmaMatch = orig?.lemmas.find(
    (l) => l.l.toLowerCase() === q.toLowerCase() || (l.s && l.s.toLowerCase() === q.toLowerCase())
  )
  const lexEntry = lemmaMatch?.s ? lex?.[lemmaMatch.s] : lex?.[q]

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div className="ptool">
        <strong>Bible Word Study</strong>
        <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Lemma or Strong's (e.g. G3056)" />
        <select className="sel" value={lang} onChange={(e) => setLang(e.target.value as "grc" | "heb")}>
          <option value="grc">Greek (SBLGNT)</option>
          <option value="heb">Hebrew (OSHB)</option>
        </select>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: 16, display: "grid", gap: 12, alignContent: "start" }}>
        {!orig && <Spinner />}
        {lemmaMatch && (
          <div style={{ padding: 12, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)" }}>
            <h3 style={{ margin: "0 0 4px" }}>{lemmaMatch.l}</h3>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>
              Strong’s: {lemmaMatch.s ?? "—"} · Occurrences: {lemmaMatch.f}
            </div>
          </div>
        )}
        {lexEntry && (
          <div style={{ padding: 12, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)" }}>
            <dl className="kv" style={{ gridTemplateColumns: "110px 1fr" }}>
              {lexEntry.l && <><dt>Lemma</dt><dd>{lexEntry.l}</dd></>}
              {lexEntry.t && <><dt>Transliteration</dt><dd>{lexEntry.t}</dd></>}
              {lexEntry.k && <><dt>KJV Usage</dt><dd>{lexEntry.k}</dd></>}
              {lexEntry.d && <><dt>Definition</dt><dd>{lexEntry.d}</dd></>}
            </dl>
          </div>
        )}
        {orig && !lemmaMatch && (
          <div>
            <div style={{ color: "var(--muted)", marginBottom: 8 }}>Top lemmas in {orig.id.toUpperCase()}:</div>
            <div className="chips">
              {orig.lemmas.slice(0, 30).map((l, idx) => (
                <button key={idx} className="chip" onClick={() => { setQ(l.l); openWordStudy(l.l, lang) }}>
                  {l.l} ({l.f})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function FavoritesPanel() {
  const s = useStore()
  return (
    <div style={{ padding: 16, overflow: "auto", height: "100%" }}>
      <h3 style={{ marginTop: 0 }}>Favorites & Bookmarks</h3>
      {s.favorites.length === 0 ? (
        <div className="empty">No favorites yet. Click the star icon in a Bible reader to save one.</div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {s.favorites.map((f) => (
            <div key={f.id} style={{ display: "flex", alignItems: "center", padding: 10, border: "1px solid var(--line)", borderRadius: 8 }}>
              <a onClick={() => f.ref && openBible(f.ref)} style={{ fontWeight: 600 }}>{f.label}</a>
              <button className="btn ghost sm" style={{ marginLeft: "auto" }} onClick={() => s.toggleFavorite(f.label, f.ref)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function AtlasPanel() {
  const { data: fb } = useAsync(loadFactbook, [])
  const [q, setQ] = useState("")
  if (!fb) return <Spinner />
  const places = fb.places.filter((p) => p.lat != null && p.lon != null && (!q || p.n.toLowerCase().includes(q.toLowerCase())))
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div className="ptool">
        <strong>Biblical Atlas</strong>
        <input className="field" placeholder="Filter places…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="pill">{places.length} mapped places</span>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: 14, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 10, alignContent: "start" }}>
        {places.slice(0, 120).map((p) => (
          <div key={p.i} style={{ padding: 10, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)" }}>
            <a onClick={() => openFactbook({ type: "place", id: p.i })} style={{ fontWeight: 600 }}>{p.n}</a>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
              {p.lat!.toFixed(2)}°N, {p.lon!.toFixed(2)}°E
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function TimelinePanel() {
  const { data: fb } = useAsync(loadFactbook, [])
  if (!fb) return <Spinner />
  const events = [...fb.events].filter((e) => e.d != null).sort((a, b) => (a.d ?? 0) - (b.d ?? 0))
  return (
    <div style={{ overflow: "auto", height: "100%", padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>Biblical Timeline ({events.length} dated events)</h3>
      <div style={{ display: "grid", gap: 8 }}>
        {events.slice(0, 150).map((e) => (
          <div key={e.i} style={{ display: "flex", gap: 12, padding: 10, border: "1px solid var(--line)", borderRadius: 8 }}>
            <span className="pill" style={{ minWidth: 74, justifyContent: "center" }}>{yearLabel(e.d)}</span>
            <a onClick={() => openFactbook({ type: "event", id: e.i })} style={{ fontWeight: 600 }}>{e.n}</a>
          </div>
        ))}
      </div>
    </div>
  )
}

function SettingsPanel() {
  const s = useStore()
  return (
    <div style={{ padding: 18, overflow: "auto", height: "100%", maxWidth: 520 }}>
      <h3 style={{ marginTop: 0 }}>Workspace Settings</h3>
      <div style={{ display: "grid", gap: 14 }}>
        <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Theme</span>
          <select
            className="sel"
            value={s.settings.theme}
            onChange={(e) => s.setSettings({ theme: e.target.value as "light" | "dark" })}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Reader font scale ({Math.round(s.settings.fontScale * 100)}%)</span>
          <input
            type="range"
            min="0.8"
            max="1.5"
            step="0.05"
            value={s.settings.fontScale}
            onChange={(e) => s.setSettings({ fontScale: parseFloat(e.target.value) })}
          />
        </label>
      </div>
    </div>
  )
}

export default function MiscPanels({ tab }: { tab: Tab }) {
  if (tab.kind === "compare") return <ComparePanel tab={tab} />
  if (tab.kind === "passage") return <PassageGuidePanel tab={tab} />
  if (tab.kind === "wordstudy") return <WordStudyPanel tab={tab} />
  if (tab.kind === "favorites") return <FavoritesPanel />
  if (tab.kind === "atlas") return <AtlasPanel />
  if (tab.kind === "timeline") return <TimelinePanel />
  if (tab.kind === "settings") return <SettingsPanel />
  if (tab.kind === "votd") {
    return (
      <div style={{ padding: 24 }}>
        <h3 style={{ marginTop: 0 }}>Verse of the Day — John 3:16</h3>
        <p style={{ fontFamily: "var(--font-serif)", fontSize: 18, lineHeight: 1.6 }}>
          For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.
        </p>
        <button className="btn sm" onClick={() => openBible({ book: "John", ch: 3, v: 16 }, "kjv")}>
          Open in Bible
        </button>
      </div>
    )
  }
  if (tab.kind === "info") {
    return (
      <div style={{ padding: 20, overflow: "auto", height: "100%" }}>
        <h3 style={{ marginTop: 0 }}>Bundled Resources & Open Data</h3>
        <p style={{ color: "var(--muted)" }}>
          {LIBRARY.filter((r) => r.installed).length} public-domain and open-license resources bundled locally.
        </p>
        <ul>
          <li>Bible texts: scrollmapper/bible_databases &amp; Theographic Bible Metadata</li>
          <li>SBLGNT &amp; MorphGNT (CC BY 4.0 / CC BY-SA 3.0)</li>
          <li>OSHB Hebrew Bible &amp; morphology (CC BY 4.0)</li>
          <li>Factbook &amp; Easton’s Bible Dictionary: Theographic (CC BY-SA 4.0)</li>
          <li>Cross-references: OpenBible.info (CC BY)</li>
        </ul>
      </div>
    )
  }
  if (tab.kind === "help") {
    return (
      <div style={{ padding: 20, overflow: "auto", height: "100%" }}>
        <h3 style={{ marginTop: 0 }}>Help Center</h3>
        <ul>
          <li>Use the Go box in the left rail to jump to any Bible reference, Factbook entity, or keyword search.</li>
          <li>Drag tabs between panel groups or right-click a tab to split or close panels.</li>
          <li>Use Link sets (A/B) in Bible readers to keep parallel translations synchronized.</li>
        </ul>
      </div>
    )
  }
  return (
    <div style={{ padding: 24 }}>
      <h3 style={{ marginTop: 0 }}>{tab.props.what ?? tab.title}</h3>
      <p style={{ color: "var(--muted)" }}>
        {tab.props.body ??
          `This panel (${tab.props.api ?? tab.kind}) is a backend extension slot in the local edition.`}
      </p>
    </div>
  )
}
