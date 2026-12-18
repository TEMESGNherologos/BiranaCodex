"use client"
import { useEffect, useRef, useState } from "react"
import { Send } from "lucide-react"
import { ask, type CiteAction, type Msg } from "../api/assistant"
import { openBible, openFactbook } from "../lib/open"
import { useStore, type Tab } from "../store"

const SAMPLES = [
  "What does John 3:16 mean?",
  "Tell me about Melchizedek",
  "Where does Scripture talk about grace and faith?",
  "Explain Psalm 23",
]

export default function AssistantPanel({ tab }: { tab: Tab }) {
  const updateTab = useStore((s) => s.updateTab)
  const msgs: Msg[] = tab.props.msgs ?? []
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  const submit = async (question: string) => {
    const q = question.trim()
    if (!q || busy) return
    const nextMsgs: Msg[] = [...msgs, { role: "user", text: q }]
    updateTab(tab.id, { props: { msgs: nextMsgs, pending: undefined } })
    setInput("")
    setBusy(true)
    try {
      const answer = await ask(q, nextMsgs)
      updateTab(tab.id, (prev) => ({
        props: {
          msgs: [...(prev.props.msgs ?? nextMsgs), { role: "assistant", answer }],
          pending: undefined,
        },
      }))
    } catch (e: any) {
      updateTab(tab.id, (prev) => ({
        props: {
          msgs: [
            ...(prev.props.msgs ?? nextMsgs),
            { role: "assistant", error: e?.message || String(e) },
          ],
          pending: undefined,
        },
      }))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    const pending = tab.props.pending
    if (typeof pending === "string" && pending.trim()) {
      void submit(pending)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab.props.pending])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [msgs.length, busy])

  const followCite = (action: CiteAction) => {
    if (action.t === "ref") openBible(action.ref, action.res)
    else openFactbook({ type: action.t, id: action.id })
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div className="ptool">
        <strong style={{ fontSize: 13 }}>Study Assistant</strong>
        <span className="pill" style={{ marginLeft: "auto" }}>
          Local retrieval
        </span>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        {msgs.length === 0 && (
          <div style={{ maxWidth: 620, margin: "24px auto", textAlign: "center" }}>
            <h3 style={{ margin: "0 0 8px" }}>Ask a passage, person, or topic</h3>
            <p style={{ color: "var(--muted)", margin: "0 0 16px" }}>
              Retrieves matching KJV verses, cross-references, Factbook profiles, and Easton dictionary entries.
            </p>
            <div className="chips" style={{ justifyContent: "center" }}>
              {SAMPLES.map((q) => (
                <button key={q} className="chip" onClick={() => void submit(q)}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {msgs.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "stretch",
              maxWidth: m.role === "user" ? "82%" : 740,
              background: m.role === "user" ? "var(--primary)" : "var(--surface)",
              color: m.role === "user" ? "#fff" : "var(--text)",
              border: m.role === "user" ? "none" : "1px solid var(--line)",
              borderRadius: 10,
              padding: "10px 14px",
            }}
          >
            {m.text && <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>}
            {m.error && <div style={{ color: "#dc2626" }}>{m.error}</div>}
            {m.answer && (
              <div style={{ display: "grid", gap: 8 }}>
                {m.answer.paras.map((p, pi) => (
                  <p key={pi} style={{ margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.55 }}>
                    {p}
                  </p>
                ))}
                {m.answer.cites.length > 0 && (
                  <div className="chips" style={{ marginTop: 4 }}>
                    {m.answer.cites.map((c, ci) => (
                      <button key={ci} className="chip" onClick={() => followCite(c.action)}>
                        {c.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {busy && <div style={{ color: "var(--muted)", fontSize: 13 }}>Searching installed texts…</div>}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submit(input)
        }}
        style={{
          display: "flex",
          gap: 8,
          padding: 10,
          borderTop: "1px solid var(--line)",
          background: "var(--surface)",
        }}
      >
        <input
          className="field"
          style={{ flex: 1 }}
          placeholder="Ask about a verse, person, place, or doctrine…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn sm" disabled={busy || !input.trim()}>
          <Send size={14} /> Ask
        </button>
      </form>
    </div>
  )
}
