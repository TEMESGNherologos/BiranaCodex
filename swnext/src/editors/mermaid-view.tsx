"use client"
import { useEffect, useId, useState } from "react"

/** Renders a Mermaid source string. Loaded only in the browser. */
export function MermaidView({ source }: { source: string }) {
  const reactId = useId().replace(/:/g, "")
  const [svg, setSvg] = useState("")
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const text = source.trim()
    if (!text) { setSvg(""); setError(null); return }
    let alive = true
    const run = async () => {
      try {
        const mermaid = (await import("mermaid")).default
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral", fontFamily: "Georgia, serif" })
        const { svg: markup } = await mermaid.render(`mmd-${reactId}-${Date.now().toString(36)}`, text)
        if (alive) { setSvg(markup); setError(null) }
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message.split("\n")[0] : "Mermaid could not draw that diagram.")
      }
    }
    const t = setTimeout(run, 200)
    return () => { alive = false; clearTimeout(t) }
  }, [reactId, source])
  if (!source.trim()) return null
  if (error) return <p className="md-err">{error}</p>
  if (!svg) return <p className="md-err">Drawing the diagram…</p>
  return <div className="md-mermaid" dangerouslySetInnerHTML={{ __html: svg }} />
}

export function DiagramBox({ source, onChange }: { source: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(Boolean(source.trim()))
  return <div className="diagram-box">
    <button type="button" className="btn ghost sm" onClick={() => setOpen(v => !v)}>{open ? "Hide diagram" : "Mermaid diagram"}</button>
    {open && <>
      <textarea className="field obs-yaml" aria-label="Mermaid source" placeholder={"flowchart LR\n  Faith --> Love\n  Love --> Hope"} value={source} onChange={e => onChange(e.target.value)} spellCheck={false} />
      <MermaidView source={source} />
    </>}
  </div>
}
