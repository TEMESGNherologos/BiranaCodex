"use client"
import type { Editor } from "@tiptap/react"
import { useCurrentEditor } from "@tiptap/react"
import { LayoutTemplate } from "lucide-react"
import { PopButton } from "@/components/common"
import { toYaml } from "./vault"
import { download, safeName } from "./doc/export"
import type { NoteProp } from "./note-props"

/** The Markdown file for a note: YAML properties, then the body. Images stay inside the file. */
export function noteMarkdown(title: string, tags: string[], props: NoteProp[], body: string) {
  return `---\n${toYaml(title, tags, props)}\n---\n\n${body.trim()}\n`
}

export function saveMarkdownFile(title: string, markdown: string) {
  download(`${safeName(title)}.md`, markdown, "text/markdown;charset=utf-8")
}

const TEMPLATES: { id: string; name: string; hint: string; html: string }[] = [
  { id: "passage", name: "Passage study", hint: "Observe, interpret, apply", html: "<h2>Passage</h2><p></p><h2>Observation</h2><ul><li><p>What does the text say?</p></li></ul><h2>Interpretation</h2><ul><li><p>What does it mean?</p></li></ul><h2>Application</h2><ul><li><p></p></li></ul><h2>Cross references</h2><p></p>" },
  { id: "sermon", name: "Sermon", hint: "Big idea, points, landing", html: "<h2>Text</h2><p></p><h2>Big idea</h2><p></p><h2>Introduction</h2><p></p><h2>Point 1</h2><p></p><h2>Point 2</h2><p></p><h2>Point 3</h2><p></p><h2>Landing</h2><p></p>" },
  { id: "word", name: "Word study", hint: "Lemma, range, uses", html: "<h2>Word</h2><p></p><h2>Gloss</h2><p></p><h2>Range of meaning</h2><ul><li><p></p></li></ul><h2>Use in this passage</h2><p></p><h2>Use elsewhere</h2><p></p>" },
  { id: "exegesis", name: "Exegesis", hint: "Text, structure, argument", html: "<h2>Text and translation</h2><p></p><h2>Structure</h2><p></p><h2>Key words</h2><p></p><h2>Argument</h2><p></p><h2>Theology</h2><p></p><h2>Bibliography</h2><p></p>" },
  { id: "prayer", name: "Prayer", hint: "Adore, confess, thank, ask", html: "<h2>Adoration</h2><p></p><h2>Confession</h2><p></p><h2>Thanksgiving</h2><p></p><h2>Supplication</h2><p></p>" },
  { id: "meeting", name: "Meeting", hint: "Agenda and decisions", html: "<h2>Date</h2><p></p><h2>Present</h2><ul><li><p></p></li></ul><h2>Agenda</h2><ul data-type=\"taskList\"><li data-type=\"taskItem\" data-checked=\"false\"><p></p></li></ul><h2>Decisions</h2><p></p><h2>Next</h2><p></p>" },
  { id: "daily", name: "Daily note", hint: "Reading and one line", html: "<h2>Reading</h2><p></p><h2>One thing to keep</h2><p></p><h2>Prayer</h2><p></p>" },
  { id: "note", name: "Callout", hint: "A labelled note", html: "<blockquote><p><strong>Note.</strong> </p></blockquote>" },
  { id: "quote", name: "Quote", hint: "A cited quotation", html: "<blockquote><p></p><p>— </p></blockquote>" },
  { id: "diagram", name: "Diagram", hint: "A Mermaid flowchart", html: "<pre><code class=\"language-mermaid\">flowchart TD\n  A[Passage] --> B[Observation]\n  B --> C[Meaning]\n  C --> D[Application]</code></pre>" },
  { id: "plantuml", name: "PlantUML", hint: "A sequence of speakers", html: "<pre><code class=\"language-plantuml\">@startuml\nPhilip -> Nathanael: Come and see\nNathanael -> Jesus: How do you know me?\n@enduml</code></pre>" },
]

export function insertTemplate(editor: Editor | null, id: string) {
  const template = TEMPLATES.find(t => t.id === id)
  if (!editor || !template) return
  editor.chain().focus().insertContent(template.html).run()
}

/** Same template list in the comment editor, the Notion notes, and the exegesis document. */
export function TemplateButton() {
  const { editor } = useCurrentEditor()
  return <PopButton className="tbtn" title="Insert a template" label="Template" icon={<LayoutTemplate size={15} />} items={close => <>
    {TEMPLATES.map(t => <button key={t.id} onClick={() => { insertTemplate(editor, t.id); close() }}>{t.name}<small>{t.hint}</small></button>)}
  </>} />
}
