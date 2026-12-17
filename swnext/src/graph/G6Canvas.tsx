"use client"
import { useEffect, useRef, useState } from "react"
import type { KGEdge, KGNode } from "./model"

/** AntV G6 canvas. The same picture is used for every knowledge-graph lens. */
export function G6Canvas({ nodes, edges, showLabels, dark, onSelect }: { nodes: KGNode[]; edges: KGEdge[]; showLabels: boolean; dark: boolean; onSelect: (id: string) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const pick = useRef(onSelect)
  pick.current = onSelect
  const [error, setError] = useState<string | null>(null)
  const signature = nodes.map(n => n.id).join("|") + "#" + edges.length + (showLabels ? "L" : "") + (dark ? "D" : "")

  useEffect(() => {
    const el = host.current
    if (!el) return
    let alive = true
    let destroy: (() => void) | undefined
    const ink = dark ? "#f5f2eb" : "#1c1917"
    const line = dark ? "#6b645c" : "#a8a29e"
    const run = async () => {
      try {
        const { Graph, NodeEvent } = await import("@antv/g6")
        if (!alive || !host.current) return
        host.current.innerHTML = ""
        const graph = new Graph({
          container: host.current,
          autoFit: "view",
          padding: 32,
          animation: false,
          data: {
            nodes: nodes.map(n => ({ id: n.id, data: { ...n } })),
            edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target, data: { label: e.label } })),
          },
          node: {
            type: "circle",
            style: {
              size: (d: { id?: string }) => (d.id?.startsWith("verse:") || d.id?.startsWith("doc:") ? 36 : 26),
              fill: (d: { data?: { fill?: string } }) => d.data?.fill ?? "#444",
              stroke: ink,
              lineWidth: 1,
              labelText: (d: { data?: { label?: string } }) => d.data?.label ?? "",
              labelFill: ink,
              labelFontSize: 12,
              labelPlacement: "bottom",
              labelOffsetY: 4,
              cursor: "pointer",
            },
          },
          edge: {
            style: {
              stroke: line,
              lineWidth: 1.2,
              endArrow: true,
              labelText: (d: { data?: { label?: string } }) => (showLabels ? d.data?.label ?? "" : ""),
              labelFill: line,
              labelFontSize: 10,
            },
          },
          layout: { type: "d3-force", manyBody: { strength: -280 }, link: { distance: 120 }, collide: { radius: 36 } },
          behaviors: ["drag-canvas", "zoom-canvas", "drag-element"],
        })
        graph.on(NodeEvent.CLICK, (event: { target?: { id?: string } }) => { const id = event.target?.id; if (id) pick.current(id) })
        await graph.render()
        destroy = () => graph.destroy()
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "The graph could not be drawn.")
      }
    }
    void run()
    return () => { alive = false; destroy?.() }
  }, [signature, dark, showLabels, nodes, edges])

  if (error) return <p className="md-err" style={{ padding: 16 }}>{error}</p>
  return <div ref={host} style={{ position: "absolute", inset: 0 }} />
}
