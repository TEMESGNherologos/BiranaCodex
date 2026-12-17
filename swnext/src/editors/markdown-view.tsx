"use client"
import type { ReactNode } from "react"
import { fromYaml } from "./vault"
import type { NoteProp } from "./note-props"
import { MermaidView } from "./mermaid-view"
import { PlantUmlView } from "./plantuml-view"
import { FlexDemo } from "./flex-demo"
import { markdownToHtml } from "./md-html"

export function splitFrontmatter(src: string) {
  if (!src.startsWith("---")) return { yaml: "", body: src }
  const end = src.indexOf("\n---", 3)
  if (end < 0) return { yaml: "", body: src }
  return { yaml: src.slice(3, end).trim(), body: src.slice(end + 4).replace(/^\n/, "") }
}

export function parseNoteFile(text: string): { title: string; tags: string[]; props: NoteProp[]; body: string; diagram: string } {
  const { yaml, body } = splitFrontmatter(text.replace(/^\uFEFF/, ""))
  const parsed = yaml ? fromYaml(yaml) : null
  return { title: parsed?.title || "", tags: parsed?.tags ?? [], props: parsed?.props ?? [], body: body.trim(), diagram: "" }
}

/** Reading view for a Markdown note, including Mermaid and PlantUML fences. */
export function MarkdownView({ source }: { source: string }) {
  const { body } = splitFrontmatter(source.replace(/^\uFEFF/, ""))
  const blocks: ReactNode[] = []
  const re = /```(mermaid|plantuml|flex)[^\n]*\n([\s\S]*?)```/gi
  let last = 0
  let m: RegExpExecArray | null
  let n = 0
  while ((m = re.exec(body))) {
    if (m.index > last) blocks.push(<div key={`t${n}`} className="md-body" dangerouslySetInnerHTML={{ __html: markdownToHtml(body.slice(last, m.index)) }} />)
    const code = m[2]
    const kind = m[1].toLowerCase()
    blocks.push(kind === "plantuml" ? <PlantUmlView key={`p${n}`} source={code} /> : kind === "flex" ? <FlexDemo key={`f${n}`} source={code} /> : <MermaidView key={`m${n}`} source={code} />)
    last = m.index + m[0].length
    n++
  }
  if (last < body.length) blocks.push(<div key={`t${n}`} className="md-body" dangerouslySetInnerHTML={{ __html: markdownToHtml(body.slice(last)) }} />)
  return <article className="md-view">{blocks}</article>
}
