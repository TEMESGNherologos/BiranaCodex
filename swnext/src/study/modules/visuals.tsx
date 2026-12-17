"use client"
import { useEffect, useMemo, useState } from "react"
import DiffMatchPatch from "diff-match-patch"
import { MermaidView } from "@/scriptorium/charts/mermaid-view"
import { OutlineMap } from "@/scriptorium/charts/outline-map"
import { TldrawDesk } from "@/scriptorium/charts/tldraw-desk"
import { MarkmapDesk } from "@/scriptorium/desks/markmap-desk"
import { KanbanDesk } from "@/scriptorium/desks/kanban-desk"
import { TRANSLATIONS, passageVerses } from "@/study/lib/text"
import type { BracketNode } from "@/study/lib/types"
import type { ModuleProps } from "./types"
import { Button } from "@/study/ui/button"
import { Card } from "@/study/ui/primitives"
import { DeskBoundary } from "@/study/ui/boundary"
import "@/scriptorium/studio.css"

const WINGS = ["A", "B", "C", "D", "E", "F", "G", "H", "X", "H'", "G'", "F'", "E'", "D'", "C'", "B'", "A'"]
type DeskId = "lines" | "outline" | "mind" | "board" | "tasks" | "compare"

function autoWings(n: number) {
  if (n <= 0) return []
  if (n === 1) return ["X"]
  const half = Math.floor(n / 2)
  const left = Array.from({ length: half }, (_, i) => String.fromCharCode(65 + (i % 26)) + (i >= 26 ? String(i) : ""))
  const right = [...left].reverse().map(letter => `${letter}'`)
  return [...left, ...(n % 2 ? ["X"] : []), ...right].slice(0, n)
}

function toMark(nodes: BracketNode[], depth = 0): string {
  return nodes.map(n => `${"    ".repeat(depth)}- ${(n.text || "Untitled").replace(/\n/g, " ")}${n.children?.length ? "\n" + toMark(n.children, depth + 1) : ""}`).join("\n")
}

function outlineSource(project: ModuleProps["project"], verses: ModuleProps["verses"]) {
  const title = (project.sermon?.title || project.title || "Study").replace(/\n/g, " ")
  const body = project.brackets.length
    ? toMark(project.brackets)
    : verses.map(v => `- ${v.v}. ${v.text.replace(/\n/g, " ")}`).join("\n")
  const idea = project.mainPoint ? `\n    - ${project.mainPoint.replace(/\n/g, " ")}` : ""
  return `${title}\n    - Passage${idea}\n${body.split("\n").map(line => (line ? `    ${line}` : line)).join("\n")}`
}

function mindSource(project: ModuleProps["project"], verses: ModuleProps["verses"]) {
  const lines = [`# ${project.title || "Study"}`, "", "## Passage"]
  for (const verse of verses.slice(0, 40)) lines.push(`- ${verse.v}. ${verse.text.replace(/\n/g, " ").slice(0, 180)}`)
  if (project.brackets.length) { lines.push("", "## Brackets", toMark(project.brackets)) }
  if (project.mainPoint) lines.push("", "## Main point", `- ${project.mainPoint.replace(/\n/g, " ")}`)
  return lines.join("\n")
}

function label(text: string) {
  return text.replace(/["#\[\]{}()<>|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 72) || "…"
}

export default function VisualsModule({ project, update, verses }: ModuleProps) {
  const [desk, setDesk] = useState<DeskId>("lines")
  const [rev, setRev] = useState(0)
  const wings = verses.map(v => project.lineation?.[String(v.v)] || "")
  const setWing = (v: number, wing: string) => update({ lineation: { ...project.lineation, [String(v)]: wing } })
  const notes = useMemo(() => {
    const fromVerses = verses.slice(0, 6).map((v, i) => ({
      x: 40 + (i % 3) * 280, y: 40 + Math.floor(i / 3) * 200,
      color: (["yellow", "light-blue", "orange", "light-green"] as const)[i % 4],
      text: `${v.v}\n${v.text.slice(0, 180)}`,
    }))
    const extra = project.mainPoint ? [{ x: 40, y: 460, color: "red" as const, text: `Main point\n${project.mainPoint.slice(0, 180)}` }] : []
    return [...fromVerses, ...extra]
  }, [verses, project.mainPoint])
  const source = useMemo(() => {
    const shown = verses.slice(0, 40)
    if (!shown.length) return "flowchart TB\n  empty[No verses in this passage]"
    const ids = shown.map(v => `v${v.v}`)
    const lines = ["flowchart TB"]
    shown.forEach((v, i) => lines.push(`  ${ids[i]}["${label(`${wings[i] ? wings[i] + " · " : ""}${v.v} ${v.text}`)}"]`))
    for (let i = 0; i < ids.length - 1; i++) lines.push(`  ${ids[i]} --> ${ids[i + 1]}`)
    shown.forEach((_, i) => {
      const wing = wings[i]
      if (!wing || wing === "X" || wing.endsWith("'")) return
      const pair = shown.findIndex((__, j) => wings[j] === `${wing}'`)
      if (pair > i) lines.push(`  ${ids[i]} -.-> ${ids[pair]}`)
    })
    return lines.join("\n")
  }, [verses, wings.join("|")]) // eslint-disable-line
  const outline = useMemo(() => outlineSource(project, verses), [project, verses])
  const mind = useMemo(() => mindSource(project, verses), [project, verses])
  const tasks = useMemo(() => ({
    read: verses.slice(0, 12).map(v => ({ id: `v${v.v}`, ref: String(v.v), text: v.text.slice(0, 160) })),
    ask: project.markup.marks.filter(m => m.note).slice(0, 8).map(m => ({ id: m.id, ref: "Note", text: m.note || "" })),
    check: (project.arcs.rels || []).slice(0, 8).map(rel => ({ id: rel.id, ref: rel.type, text: `${rel.type}: ${rel.from} → ${rel.to}` })),
    teach: project.mainPoint ? [{ id: "point", ref: "Point", text: project.mainPoint.slice(0, 180) }] : [],
  }), [verses, project])
  const tabs: [DeskId, string][] = [["lines", "This passage"], ["outline", "Outline"], ["mind", "Mind map"], ["board", "Board"], ["tasks", "Tasks"], ["compare", "Compare"]]

  return <div className="scr-root space-y-3">
    <Card className="flex flex-wrap items-center gap-2 p-3">
      {tabs.map(([id, name]) => <Button key={id} size="sm" variant={desk === id ? "secondary" : "outline"} onClick={() => setDesk(id)}>{name}</Button>)}
      <span className="text-xs text-muted-foreground">Drawn from this study. A desk that fails stays in its own box.</span>
    </Card>
    <DeskBoundary key={desk} name={tabs.find(([id]) => id === desk)?.[1] || "Desk"}>
      {desk === "lines" && <div className="space-y-3">
        <Card className="flex flex-wrap items-center gap-2 p-3">
          <Button size="sm" disabled={!verses.length} onClick={() => update({ lineation: Object.fromEntries(verses.map((v, i) => [String(v.v), autoWings(verses.length)[i]])) })}>Pair as a chiasm</Button>
          {verses.slice(0, 24).map(v => <label key={v.v} className="flex items-center gap-1 text-xs">{v.v}
            <select className="h-8 rounded-md border bg-transparent px-1" aria-label={`Wing for verse ${v.v}`} value={project.lineation?.[String(v.v)] ?? ""} onChange={e => setWing(v.v, e.target.value)}>
              <option value="">—</option>
              {WINGS.map(w => <option key={w}>{w}</option>)}
            </select></label>)}
          {verses.length > 24 ? <span className="text-xs text-muted-foreground">Showing wings for the first 24 verses. The diagram still includes {Math.min(verses.length, 40)}.</span> : null}
        </Card>
        <div className="overflow-auto rounded-lg border bg-card p-3"><MermaidView source={source} /></div>
      </div>}
      {desk === "outline" && <div className="space-y-2">
        <Button size="sm" variant="outline" onClick={() => { try { localStorage.removeItem(`study-outline-${project.id}`) } catch { /* ignore */ } setRev(n => n + 1) }}>Rebuild from this study</Button>
        <OutlineMap key={`${project.id}-${rev}`} storageKey={`study-outline-${project.id}`} initial={outline} />
      </div>}
      {desk === "mind" && <div className="space-y-2">
        <Button size="sm" variant="outline" onClick={() => { try { localStorage.removeItem(`study-mind-${project.id}`) } catch { /* ignore */ } setRev(n => n + 1) }}>Rebuild from this study</Button>
        <MarkmapDesk key={`${project.id}-mind-${rev}`} storageKey={`study-mind-${project.id}`} initial={mind} />
      </div>}
      {desk === "board" && <div style={{ height: 560 }}>{verses.length ? <TldrawDesk persistenceKey={`study-tldraw-${project.id}`} notes={notes} /> : <p className="p-4 text-sm text-muted-foreground">No verses to pin on the board.</p>}</div>}
      {desk === "tasks" && <KanbanDesk key={project.id} storageKey={`study-kanban-${project.id}`} seed={tasks} />}
      {desk === "compare" && <PassageCompare project={project} verses={verses} />}
    </DeskBoundary>
  </div>
}

function PassageCompare({ project, verses }: Pick<ModuleProps, "project" | "verses">) {
  const otherId = TRANSLATIONS.find(t => t.id !== project.passage.translation && t.dir !== "rtl")?.id ?? "asv"
  const [other, setOther] = useState<{ v: number; text: string }[] | null>(null)
  const [error, setError] = useState("")
  useEffect(() => {
    let alive = true
    setOther(null)
    passageVerses(otherId, project.passage.book, project.passage.ch, project.passage.v1, project.passage.v2)
      .then(rows => { if (alive) setOther(rows) })
      .catch(() => { if (alive) setError("The second translation did not load.") })
    return () => { alive = false }
  }, [otherId, project.passage.book, project.passage.ch, project.passage.v1, project.passage.v2])
  const diffs = useMemo(() => {
    if (!other) return []
    const left = verses.map(v => v.text).join(" ")
    const right = other.map(v => v.text).join(" ")
    const engine = new DiffMatchPatch()
    const parts = engine.diff_main(left, right)
    engine.diff_cleanupSemantic(parts)
    return parts as [number, string][]
  }, [verses, other])
  if (error) return <p className="text-sm text-destructive">{error}</p>
  if (!other) return <p className="text-sm text-muted-foreground">Loading {otherId.toUpperCase()}…</p>
  return <div className="space-y-3">
    <p className="text-xs text-muted-foreground">{project.passage.translation.toUpperCase()} against {otherId.toUpperCase()}, for this passage only.</p>
    <div className="rounded-lg border bg-card p-4 text-sm leading-relaxed">{diffs.map(([kind, text], i) => <span key={i} className={kind === -1 ? "bg-red-100 line-through" : kind === 1 ? "bg-emerald-100" : ""}>{text}</span>)}</div>
  </div>
}
