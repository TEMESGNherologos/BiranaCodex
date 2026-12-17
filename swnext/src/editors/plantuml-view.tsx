"use client"
import { useEffect, useState } from "react"

function plantUrl(source: string) {
  const hex = [...new TextEncoder().encode(source)].map(b => b.toString(16).padStart(2, "0")).join("")
  return `https://www.plantuml.com/plantuml/svg/~h${hex}`
}

/** Draws a PlantUML diagram. The picture comes from the public PlantUML server. */
export function PlantUmlView({ source }: { source: string }) {
  const [svg, setSvg] = useState("")
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const text = source.trim()
    if (!text) { setSvg(""); setError(null); return }
    let alive = true
    fetch(plantUrl(text))
      .then(r => { if (!r.ok) throw new Error("PlantUML could not draw that diagram.") ; return r.text() })
      .then(markup => { if (alive) { setSvg(markup.replace(/<script[\s\S]*?<\/script>/gi, "")); setError(null) } })
      .catch(() => { if (alive) setError("PlantUML needs a network connection to draw this diagram.") })
    return () => { alive = false }
  }, [source])
  if (!source.trim()) return null
  if (error) return <p className="md-err">{error}</p>
  if (!svg) return <p className="md-err">Drawing the diagram…</p>
  return <div className="md-mermaid" dangerouslySetInnerHTML={{ __html: svg }} />
}
