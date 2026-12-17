/** Turns a Markdown body into HTML. Covers the syntax used in Obsidian notes. */
const esc = (s: string) => s.replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">")

function href(url: string) {
  const u = url.trim()
  return /^(https?:|mailto:|#|\/)/i.test(u) ? u : "#"
}

function inline(raw: string) {
  const kept: string[] = []
  let s = esc(raw).replace(/`([^`]+)`/g, (_, code) => {
    kept.push(`<code>${code}</code>`)
    return `\u0000${kept.length - 1}\u0000`
  })
  s = s.replace(/%%[\s\S]*?%%/g, "")
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => `<img alt="${alt}" src="${href(url)}" />`)
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => `<a href="${href(url)}" target="_blank" rel="noreferrer">${label}</a>`)
  s = s.replace(/!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, name, alias) => `<span class="md-embed">${alias || name}</span>`)
  s = s.replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g, (_, name, alias) => `<span class="wikilink">${alias || name}</span>`)
  s = s.replace(/\[\^([^\]]+)\]/g, (_, id) => `<sup class="fn"><a href="#fn-${id}">${id}</a></sup>`)
  s = s.replace(/==([^=]+)==/g, "<mark>$1</mark>")
  s = s.replace(/~~([^~]+)~~/g, "<s>$1</s>")
  s = s.replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (_, a, b) => `<strong>${a || b}</strong>`)
  s = s.replace(/(^|[^\w])\*([^*\n]+)\*(?!\w)|(^|[^\w])_([^_\n]+)_(?!\w)/g, (m, p1, a, p2, b) => `${p1 || p2 || ""}<em>${a || b}</em>`)
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => kept[Number(i)] ?? "")
}

const CALLOUT = /^\[!([A-Za-z]+)\][+-]?\s*(.*)$/

export function markdownToHtml(src: string) {
  const lines = src.replace(/\r/g, "").split("\n")
  const notes = new Map<string, string>()
  const body: string[] = []
  for (const line of lines) {
    const fn = /^\[\^([^\]]+)\]:\s*(.*)$/.exec(line.trim())
    if (fn) notes.set(fn[1], fn[2])
    else body.push(line)
  }
  const out: string[] = []
  let list: "ul" | "ol" | "tasks" | null = null
  const close = () => { if (list) { out.push(list === "tasks" ? "</ul>" : `</${list}>`); list = null } }
  let i = 0
  while (i < body.length) {
    const t = body[i].trim()
    if (!t) { close(); i++; continue }
    if (t.startsWith("```")) {
      close()
      const lang = t.slice(3).trim()
      const code: string[] = []
      i++
      while (i < body.length && !body[i].trim().startsWith("```")) { code.push(body[i]); i++ }
      i++
      out.push(`<pre class="md-fence"${lang ? ` data-lang="${esc(lang)}"` : ""}><code>${esc(code.join("\n"))}</code></pre>`)
      continue
    }
    if (/^(?:---|\*\*\*|___)$/.test(t)) { close(); out.push("<hr />"); i++; continue }
    if (t.startsWith(">")) {
      close()
      const quoted: string[] = []
      while (i < body.length && body[i].trim().startsWith(">")) { quoted.push(body[i].trim().replace(/^>\s?/, "")); i++ }
      const head = CALLOUT.exec(quoted[0] || "")
      const rest = (head ? quoted.slice(1) : quoted).map(inline).join("<br />")
      if (head) out.push(`<aside class="callout callout-${esc(head[1].toLowerCase())}"><b>${inline(head[2] || head[1])}</b><div>${rest}</div></aside>`)
      else out.push(`<blockquote>${quoted.map(inline).join("<br />")}</blockquote>`)
      continue
    }
    if (t.startsWith("|") && t.includes("|", 1)) {
      close()
      const rows: string[][] = []
      while (i < body.length && body[i].trim().startsWith("|")) {
        const cells = body[i].trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(c => c.trim())
        if (!cells.every(c => /^:?-+:?$/.test(c))) rows.push(cells)
        i++
      }
      if (rows.length) {
        const head = rows[0].map(c => `<th>${inline(c)}</th>`).join("")
        const rest = rows.slice(1).map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")
        out.push(`<table><thead><tr>${head}</tr></thead><tbody>${rest}</tbody></table>`)
      }
      continue
    }
    const task = /^[-*]\s+\[([ xX])\]\s+(.*)$/.exec(t)
    if (task) {
      if (list !== "tasks") { close(); out.push('<ul class="tasks">'); list = "tasks" }
      out.push(`<li><input type="checkbox" disabled ${task[1].toLowerCase() === "x" ? "checked" : ""} /> ${inline(task[2])}</li>`)
      i++; continue
    }
    const ul = /^[-*]\s+(.*)$/.exec(t)
    if (ul) { if (list !== "ul") { close(); out.push("<ul>"); list = "ul" } out.push(`<li>${inline(ul[1])}</li>`); i++; continue }
    const ol = /^\d+\.\s+(.*)$/.exec(t)
    if (ol) { if (list !== "ol") { close(); out.push("<ol>"); list = "ol" } out.push(`<li>${inline(ol[1])}</li>`); i++; continue }
    const h = /^(#{1,6})\s+(.*)$/.exec(t)
    if (h) { close(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue }
    close()
    out.push(`<p>${inline(t)}</p>`)
    i++
  }
  close()
  if (notes.size) {
    const items = [...notes].map(([id, text]) => `<li id="fn-${esc(id)}"><b>${esc(id)}.</b> ${inline(text)}</li>`).join("")
    out.push(`<section class="footnotes"><hr /><ol>${items}</ol></section>`)
  }
  return out.join("")
}

export const ADVANCED_MARKDOWN = `# Advanced Markdown

A note can use the syntax below. Open **Reading view** to see it drawn.

## Emphasis

This is **bold**, *italic*, ~~struck~~, and ==highlighted==. A \`code span\` stays literal. Hidden %%comments%% do not show.

## Links and notes

An external link: [Open Bible](https://www.openbible.info).
A wikilink to another note: [[Sermon on the mount|the sermon]].
An embed of a note: ![[John 3]].

## Tasks

- [x] Read the passage
- [ ] Write the observation
- [ ] Note one cross reference

## Callouts

> [!note] Observation
> The word is repeated three times.

> [!warning] Watch the tense
> The verb is aorist, not present.

> [!tip] Application
> One concrete step is enough.

## Table

| Word | Gloss | Count |
| --- | --- | --- |
| ἀγάπη | love | 116 |
| πίστις | faith | 243 |

## Quote

> Faith comes by hearing.

## Footnote

Paul quotes Habakkuk.[^1]

[^1]: Habakkuk 2:4, also cited in Romans 1:17.

## Diagram

\`\`\`mermaid
flowchart LR
  Faith --> Love
  Love --> Hope
\`\`\`

## Code

\`\`\`
John 3:16
\`\`\`
`

/** A short course in the diagrams a study note can draw. Each fence renders in Reading view. */
export const MERMAID_GUIDE = `# Mermaid diagrams

Put a diagram in a note as a fenced block whose first line is the word mermaid. In the block editor, set the code block language to **mermaid**. Click the diagram to edit the source.

## Flowchart

An argument, a passage outline, or a decision.

\`\`\`mermaid
flowchart TD
  A[John 1:1] --> B{Was the Word God?}
  B -->|Yes| C[The Word was with God]
  B -->|And| D[The Word was God]
  C --> E[John 1:14 The Word became flesh]
  D --> E
\`\`\`

Direction: \`TD\` top to bottom, \`LR\` left to right. Shapes: \`[box]\`, \`([round])\`, \`{diamond}\`, \`[(cylinder)]\`. Arrows: \`-->\`, \`---\`, \`-->|label|\`.

## Sequence

Who speaks, and in what order.

\`\`\`mermaid
sequenceDiagram
  participant N as Nathanael
  participant P as Philip
  participant J as Jesus
  P->>N: Come and see
  N->>J: How do you know me?
  J->>N: I saw you under the fig tree
\`\`\`

\`->>\` is a solid message. \`-->>\` is a reply. \`Note over J: I saw you\` adds a note.

## Mind map

A topic and its branches.

\`\`\`mermaid
mindmap
  root((Love))
    God
      John 3:16
      1 John 4:8
    Neighbour
      Luke 10
    Enemy
      Matthew 5:44
\`\`\`

Indent with two spaces. \`root((text))\` is the centre.

## Timeline

People, reigns, or a book's story.

\`\`\`mermaid
timeline
  title The kings after Solomon
  930 BC : The kingdom divides
  722 BC : Samaria falls
  586 BC : Jerusalem falls
  538 BC : The return
\`\`\`

Each line is a date, then \`:\`, then the event. A second \`:\` on the same line adds another event.

## State

How a person or a plot changes.

\`\`\`mermaid
stateDiagram-v2
  [*] --> Blind
  Blind --> Sees: John 9
  Sees --> Believes: He said Lord I believe
  Believes --> [*]
\`\`\`

\`[*]\` is the start or the end. \`A --> B: label\` is the change.

## Relationships

Kinship or a cast of people.

\`\`\`mermaid
erDiagram
  ABRAHAM ||--o{ ISAAC : father
  ISAAC ||--o{ JACOB : father
  JACOB ||--o{ JOSEPH : father
\`\`\`

\`||--o{\` means one to many. The word after the colon is the label.

## Pie

A count you already made, such as uses of a word.

\`\`\`mermaid
pie showData
  title Love in 1 John
  "God loves" : 8
  "We love" : 12
  "Love one another" : 6
\`\`\`

The title is one line. Each slice is \`"name" : number\`.
`

/** PlantUML diagrams for study notes. Each fence renders in Reading view. */
export const PLANTUML_GUIDE = `# PlantUML

A PlantUML diagram starts with \`@startuml\` and ends with \`@enduml\`. Put it in a fenced block whose first line is the word plantuml. These pictures are drawn online, so the note needs a network connection.

## Sequence

Who speaks, and in what order. \`->\` is a message. \`-->\` is a dashed reply.

\`\`\`plantuml
@startuml
actor Nathanael
participant Philip
participant Jesus
Philip -> Nathanael: Come and see
Nathanael -> Jesus: How do you know me?
Jesus --> Nathanael: I saw you under the fig tree
@enduml
\`\`\`

\`actor\` draws a person. \`participant\` draws a box. A colon after the arrow is the words spoken.

## Activity

The steps of a study, with a choice.

\`\`\`plantuml
@startuml
start
:Read the passage;
if (Is the sense clear?) then (yes)
  :Write the point;
else (no)
  :Check a lexicon;
endif
:Note one application;
stop
@enduml
\`\`\`

\`start\` and \`stop\` are the ends. A step is \`:text;\`. \`if (question?) then (yes)\` opens a branch, and \`else (no)\` is the other one. \`endif\` closes it.

## Class

People, books, or ideas, and how they relate.

\`\`\`plantuml
@startuml
class Abraham
class Isaac
class Jacob
class Joseph
Abraham --> Isaac : father of
Isaac --> Jacob : father of
Jacob --> Joseph : father of
@enduml
\`\`\`

A line is \`A --> B : label\`. Use \`<|--\` when one thing is a kind of another.

## State

How someone changes.

\`\`\`plantuml
@startuml
[*] --> Blind
Blind --> Sees : John 9
Sees --> Believes : Lord, I believe
Believes --> [*]
@enduml
\`\`\`

\`[*]\` is the start or the end. \`A --> B : reason\` is the change.

## Mind map

A topic and its branches. This one starts with \`@startmindmap\`.

\`\`\`plantuml
@startmindmap
* Love
** God
*** John 3:16
*** 1 John 4:8
** Neighbour
*** Luke 10
** Enemy
*** Matthew 5:44
@endmindmap
\`\`\`

One star is the centre. Each extra star is a deeper branch.

## Note on a diagram

A floating note, attached to a step.

\`\`\`plantuml
@startuml
(Hear the word) --> (Believe)
(Believe) --> (Confess)
note right of (Believe)
  Romans 10:9
end note
@enduml
\`\`\`

Parentheses make a use-case bubble. \`note right of (Name)\` then the text, then \`end note\`.
`

/** Live Flexbox alignment. Each fence renders a box you can read in the note. */
export const FLEXBOX_GUIDE = `# Flexbox alignment

A flex container lays its children out in a row or a column. Two lines do almost all of the centering:

- \`justify-content\` moves items along the row (or down the column).
- \`align-items\` moves items across that line.

Put a demo in a fenced block whose first line is the word \`flex\`. The lines \`direction\`, \`justify\`, \`align\`, and \`height\` set the container. Every other line is a box.

## Center both ways

This is how the loading book sits in the middle of the screen. \`justify: center\` centers along the row. \`align: center\` centers across it.

\`\`\`flex
direction: row
justify: center
align: center
height: 140
Book
Loading
\`\`\`

## The main axis

\`justify\` has six useful values. The boxes below are pushed apart.

\`\`\`flex
direction: row
justify: space-between
align: center
height: 100
Read
Mark
Teach
\`\`\`

\`flex-start\` packs them at the start. \`flex-end\` packs them at the end. \`center\` gathers them in the middle. \`space-between\` puts the first and last on the edges. \`space-around\` gives each box equal space on both sides. \`space-evenly\` makes every gap the same, including the edges.

## The cross axis

\`align\` moves boxes up and down when the direction is a row.

\`\`\`flex
direction: row
justify: space-evenly
align: flex-end
height: 140
Faith
Hope
Love
\`\`\`

\`stretch\` is the default: a box with no set height fills the container. \`flex-start\` sits on the top. \`center\` sits in the middle. \`flex-end\` sits on the bottom.

## A column

\`direction: column\` turns the axes. \`justify\` now moves boxes up and down. \`align\` moves them left and right.

\`\`\`flex
direction: column
justify: center
align: center
height: 180
Passage
Observation
Meaning
\`\`\`

\`row-reverse\` and \`column-reverse\` keep the same rules and flip the start.

## One box that grows

\`grow: 1\` lets that box take the free space. The others stay their own width.

\`\`\`flex
direction: row
justify: flex-start
align: center
height: 100
Notes
Text grow: 1
Done
\`\`\`

## One box on its own line

\`self\` overrides \`align\` for a single box.

\`\`\`flex
direction: row
justify: space-around
align: center
height: 140
A
B self: flex-start
C
\`\`\`

\`self\` can be \`flex-start\`, \`center\`, \`flex-end\`, or \`stretch\`.
`



