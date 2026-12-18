"use client"
import { useState } from "react"
import { loadLexicon, loadOrig } from "../lib/data"
import { openWordStudy } from "../lib/open"
import { Spinner, useAsync } from "../components/common"
import type { Tab } from "../store"

export default function VocabPanel({ tab }: { tab: Tab }) {
  const [lang, setLang] = useState<"grc" | "heb">(tab.props.lang ?? "grc")
  const [minFreq, setMinFreq] = useState(50)
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const { data: orig } = useAsync(() => loadOrig(lang === "grc" ? "sblgnt" : "oshb"), [lang])
  const { data: lex } = useAsync(() => loadLexicon(lang), [lang])

  if (!orig || !lex) return <Spinner />

  const cards = orig.lemmas.filter((l) => l.f >= minFreq)
  const card = cards[idx % Math.max(1, cards.length)]
  const entry = card?.s ? lex[card.s] : undefined

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div className="ptool">
        <strong>Vocabulary & Flashcards</strong>
        <select className="sel" value={lang} onChange={(e) => { setLang(e.target.value as "grc" | "heb"); setIdx(0); setFlipped(false) }}>
          <option value="grc">Greek (SBLGNT)</option>
          <option value="heb">Hebrew (OSHB)</option>
        </select>
        <label style={{ fontSize: 12.5, display: "flex", alignItems: "center", gap: 6 }}>
          Min freq:
          <input
            type="number"
            className="field"
            style={{ width: 70 }}
            value={minFreq}
            onChange={(e) => { setMinFreq(Math.max(1, Number(e.target.value) || 1)); setIdx(0) }}
          />
        </label>
        <span className="pill" style={{ marginLeft: "auto" }}>{cards.length} words</span>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        {card ? (
          <div
            onClick={() => setFlipped((f) => !f)}
            style={{
              width: "100%",
              maxWidth: 420,
              minHeight: 190,
              border: "1px solid var(--line)",
              borderRadius: 12,
              background: "var(--surface)",
              padding: 24,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              cursor: "pointer",
            }}
          >
            <div style={{ fontSize: 32, fontWeight: 700 }}>{card.l}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 6 }}>
              {card.s ?? ""} · {card.f}×
            </div>
            {flipped ? (
              <div style={{ marginTop: 14, color: "var(--text)" }}>
                <div><strong>{entry?.k ?? entry?.d ?? "Click Word Study for lexicon"}</strong></div>
              </div>
            ) : (
              <div style={{ marginTop: 14, color: "var(--muted)", fontSize: 12 }}>Click card to reveal gloss</div>
            )}
          </div>
        ) : (
          <div className="empty">No lemmas match that frequency threshold.</div>
        )}

        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn ghost sm" onClick={() => { setIdx((i) => Math.max(0, i - 1)); setFlipped(false) }}>Previous</button>
          <button className="btn sm" onClick={() => { setIdx((i) => i + 1); setFlipped(false) }}>Next card</button>
          {card && <button className="btn ghost sm" onClick={() => openWordStudy(card.l, lang)}>Word Study</button>}
        </div>
      </div>
    </div>
  )
}
