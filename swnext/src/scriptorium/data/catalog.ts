export type DomainId =
  | "statistics"
  | "networks"
  | "kinship"
  | "discourse"
  | "outlines"
  | "illustration"
  | "spatial";

export type Tool = {
  id: string;
  name: string;
  pin: string;
  kind: string;
  method: string;
  techniques: string[];
  domains: DomainId[];
  biblical: string;
  hosts: string[];
  bench: string | null;
  found: boolean;
};

export const DOMAINS: { id: DomainId; label: string; blurb: string }[] = [
  {
    id: "statistics",
    label: "Canon statistics",
    blurb: "Chapter mass, genre, and reading shape of the sixty-six books.",
  },
  {
    id: "networks",
    label: "Intertext",
    blurb: "Cross-references, motifs, and quotation as links rather than a list.",
  },
  {
    id: "kinship",
    label: "Kinship",
    blurb: "Genealogies and covenant lines, which are graphs with a direction.",
  },
  {
    id: "discourse",
    label: "Discourse",
    blurb: "Chiasm, poetic lineation, and narrative sandwiches.",
  },
  {
    id: "outlines",
    label: "Outlines",
    blurb: "Inductive studies and sermon maps as trees.",
  },
  {
    id: "illustration",
    label: "Illustration",
    blurb: "Spaces and objects: tabernacle, journeys, parable scenes.",
  },
  {
    id: "spatial",
    label: "Study boards",
    blurb: "Passages, questions, and notes kept near each other on a canvas.",
  },
];

export const TOOLS: Tool[] = [
  {
    id: "d3",
    name: "D3",
    pin: "d3 7",
    kind: "Low-level visualization",
    method: "Data-join. You bind scripture data to SVG or canvas and draw exactly the mark you need.",
    techniques: ["data-join", "scales", "arc", "chord", "force", "geo"],
    domains: ["networks", "statistics", "kinship"],
    biblical:
      "Cross-reference arcs, book-to-book chords, manuscript stemmata, and travel maps (Abraham, the exodus, Paul’s journeys).",
    hosts: ["Web", "Next.js", "Obsidian", "VS Code"],
    bench: "arc",
    found: true,
  },
  {
    id: "vega",
    name: "Vega / Vega-Lite",
    pin: "vega 6 / vega-lite 6",
    kind: "Grammar of graphics",
    method: "A JSON spec declares data, marks, and encodings. The runtime draws the chart. Wilkinson’s grammar, made portable.",
    techniques: ["declarative spec", "encodings", "layers", "facets"],
    domains: ["statistics"],
    biblical:
      "Canon skylines, lexical frequency, manuscript-witness counts, and side-by-side translation length.",
    hosts: ["Web", "Next.js", "Observable", "Jupyter"],
    bench: "skyline",
    found: true,
  },
  {
    id: "g2",
    name: "G2",
    pin: "G2 5.4.8",
    kind: "Grammar of graphics",
    method: "AntV’s mark / encode / scale API. Same idea as Vega, written as a chart object instead of a JSON spec.",
    techniques: ["interval", "encode", "scale", "tooltip"],
    domains: ["statistics"],
    biblical: "Genre totals, pericope length, and classroom dashboards that should stay in code.",
    hosts: ["Web", "Next.js", "Ant Design"],
    bench: "genres",
    found: true,
  },
  {
    id: "billboard",
    name: "billboard.js",
    pin: "billboard.js 4",
    kind: "Reusable charts",
    method: "A C3-style chart on top of D3. You name a type — donut, bar, spline — and hand it columns.",
    techniques: ["generate()", "donut", "spline", "data columns"],
    domains: ["statistics"],
    biblical: "Reading-plan progress, genre share, and simple sermon dashboards.",
    hosts: ["Web", "Next.js", "WordPress"],
    bench: "forms",
    found: true,
  },
  {
    id: "g6",
    name: "G6",
    pin: "G6 5",
    kind: "Graph engine",
    method: "Nodes, edges, layouts, and behaviors. Built for relationship data, with plugins for minimap, hulls, and fisheye.",
    techniques: ["graph data", "layouts", "behaviors", "plugins"],
    domains: ["kinship", "networks"],
    biblical:
      "Genealogies, character interaction, covenant graphs, and quotation networks too large for a hand-drawn family tree.",
    hosts: ["Web", "Next.js", "internal tools"],
    bench: "kinship",
    found: true,
  },
  {
    id: "mermaid",
    name: "Mermaid",
    pin: "mermaid",
    kind: "Text to diagram",
    method: "A short markdown-like source becomes a flowchart, sequence, or state diagram. The picture is generated, not drawn.",
    techniques: ["flowchart", "sequence", "state"],
    domains: ["discourse", "outlines"],
    biblical:
      "Argument flow in Romans, narrative sandwiches in Mark, and the order of a parable.",
    hosts: ["Obsidian", "GitHub", "Next.js", "Notion"],
    bench: "lineation",
    found: true,
  },
  {
    id: "markxmind",
    name: "MarkXMind",
    pin: "@markxmind/markxmind-core",
    kind: "Markdown mind map",
    method: "XMindMark text is parsed into a sheet, drawn as a tree, and exported as a .xmind file.",
    techniques: ["outline parse", "tree layout", "plugin host"],
    domains: ["outlines"],
    biblical: "Inductive outlines, book studies, and sermon maps kept as plain text.",
    hosts: ["Web", "Obsidian", "XMind"],
    bench: "outline",
    found: true,
  },
  {
    id: "excalidraw",
    name: "Excalidraw",
    pin: "0.18.1",
    kind: "Hand-drawn whiteboard",
    method: "The Excalidraw editor itself. A seeded scene of the tabernacle uses rough strokes; you keep drawing on that scene.",
    techniques: ["scene graph", "rough strokes", "shape libraries", ".excalidraw JSON"],
    domains: ["illustration"],
    biblical:
      "Tabernacle and temple plates, parable scenes, and maps a teacher sketches while talking.",
    hosts: ["Web", "Obsidian", "VS Code", "Next.js"],
    bench: "sketch",
    found: true,
  },
  {
    id: "xyflow",
    name: "React Flow",
    pin: "@xyflow/react 13",
    kind: "Node canvas",
    method: "MIT node canvas. Passage notes, edges, and a minimap. No production license key.",
    techniques: ["nodes", "edges", "minimap", "local persistence"],
    domains: ["spatial"],
    biblical: "A shared study board: passage cards, questions, and arrows between them.",
    hosts: ["Next.js", "Web", "desktop"],
    bench: "board",
    found: true,
  },
  {
    id: "drawnix",
    name: "Drawnix",
    pin: "0.4.0-2",
    kind: "All-in-one whiteboard",
    method: "The Drawnix board (npm 0.4.0-2, the published build of the 0.4 line). Mind map, flowchart, and freehand share one plugin surface.",
    techniques: ["plugins", "mind map", "freehand", "mermaid in"],
    domains: ["spatial", "outlines", "illustration"],
    biblical: "One classroom board that can hold a sermon map, a flow of an argument, and a sketch.",
    hosts: ["Web", "plugin hosts"],
    bench: "board",
    found: true,
  },
  {
    id: "ideon",
    name: "Ideon",
    pin: "0.9.6",
    kind: "Spatial project canvas",
    method: "A Next.js app. Blocks (notes, links, tasks, repos) sit on a React Flow canvas and sync with Yjs. Version on the main branch is 0.9.8, just past 0.9.6.",
    techniques: ["infinite canvas", "blocks", "CRDT", "Next.js"],
    domains: ["spatial"],
    biblical:
      "A research desk: passage cards, commentary links, and open questions kept in space instead of folders.",
    hosts: ["Next.js", "self-hosted"],
    bench: "board",
    found: true,
  },
  {
    id: "stikhoi",
    name: "STIKHOI",
    pin: "denmch/stikhoi",
    kind: "Verse lineation",
    method:
      "Den McHenry’s standard for laying verse flat on the web. An ordered list carries the lines, the start attribute keeps the count when the quotation does not begin at line 1, and CSS indents the second colon.",
    techniques: ["ordered list", "CSS counter", "colon indent"],
    domains: ["discourse"],
    biblical: "Psalm cola set one under another, so the parallel is visible without a chart library.",
    hosts: ["Web", "print"],
    bench: "lineation",
    found: true,
  },
  {
    id: "kanban",
    name: "hello-pangea/dnd",
    pin: "hello-pangea/dnd",
    kind: "Study kanban",
    method: "Drag a card between columns. The board remembers the order in this browser. It is a workflow, not a chart.",
    techniques: ["drag and drop", "columns", "local order"],
    domains: ["spatial"],
    biblical: "Move a covenant passage from first reading, to a question, to a cross-check, to what you will teach.",
    hosts: ["Web", "Next.js"],
    bench: "kanban",
    found: true,
  },
  {
    id: "leaflet",
    name: "Leaflet",
    pin: "Leaflet/Leaflet",
    kind: "Place map",
    method: "A slippy map. Stops are circle markers, and the journey is a line you can refit.",
    techniques: ["tiles", "markers", "polyline", "bounds"],
    domains: ["illustration"],
    biblical: "Abraham from Ur to Hebron, and Paul from Antioch to Jerusalem. The places are approximate.",
    hosts: ["Web", "Next.js"],
    bench: "places",
    found: true,
  },
  {
    id: "diff",
    name: "diff-match-patch",
    pin: "google/diff-match-patch",
    kind: "Text comparison",
    method: "Myers diff on two strings. Shared words stay plain. Words only on one side are marked.",
    techniques: ["diff", "semantic cleanup"],
    domains: ["discourse"],
    biblical: "Psalm 23 in the King James beside the American Standard Version. Both are public domain.",
    hosts: ["Web", "Next.js"],
    bench: "compare",
    found: true,
  },
  {
    id: "markmap",
    name: "markmap",
    pin: "markmap/markmap",
    kind: "Markdown mind map",
    method: "A Markdown outline is parsed into a tree and drawn as a mind map. Edit the text and the map follows.",
    techniques: ["markdown", "tree", "pan and zoom"],
    domains: ["outlines"],
    biblical: "A Ruth sermon: loyalty, redemption, and the line to David, written as headings.",
    hosts: ["Web", "Next.js", "VS Code"],
    bench: "mind",
    found: true,
  },
  {
    id: "notation",
    name: "Rough Notation",
    pin: "rough-stuff/rough-notation",
    kind: "Passage markup",
    method: "Hand-drawn underline, circle, box, and bracket, attached to words that are already in the sentence.",
    techniques: ["underline", "circle", "box", "bracket"],
    domains: ["discourse"],
    biblical: "John 1:1–5, marking Word, God, light, or the whole clause, without leaving the sentence.",
    hosts: ["Web", "Next.js"],
    bench: "markup",
    found: true,
  },
  {
    id: "sankey",
    name: "d3-sankey",
    pin: "d3/d3-sankey",
    kind: "Flow diagram",
    method: "A Sankey layout. Ribbon width is the weight of the link. Nodes are stages, not books of equal size.",
    techniques: ["sankey", "weighted flow"],
    domains: ["networks"],
    biblical: "A teaching sample of covenant language moving from Law and Prophets toward the Gospels and the Letters.",
    hosts: ["Web", "Next.js"],
    bench: "flow",
    found: true,
  },
  {
    id: "cloud",
    name: "d3-cloud",
    pin: "jasondavies/d3-cloud",
    kind: "Word cloud",
    method: "Words are packed by size. Size is how often the word occurs after a short stop-list. Click a word for the count.",
    techniques: ["word cloud", "frequency"],
    domains: ["statistics"],
    biblical: "Ruth’s vow in Ruth 1:16–17. Repeated words grow. The verse is still the source.",
    hosts: ["Web", "Next.js"],
    bench: "cloud",
    found: true,
  },
  {
    id: "cal",
    name: "Cal-Heatmap",
    pin: "wa0x6e/cal-heatmap",
    kind: "Reading calendar",
    method: "A calendar heatmap, the same idea as a contribution graph. Each cell is a day. Color is how many chapters the plan assigns.",
    techniques: ["calendar", "heatmap", "day cells"],
    domains: ["statistics"],
    biblical: "A sample reading plan for the first half of 2026. Sundays carry more. Some days rest.",
    hosts: ["Web", "Next.js"],
    bench: "year",
    found: true,
  },
  {
    id: "obsidian",
    name: "Obsidian community",
    pin: "obsidianmd/obsidian-releases",
    kind: "Plugin host",
    method:
      "Search the official community catalog and install a published GitHub release. The plugin runs in a three-note vault. If it needs an API this host does not have, it says so instead of pretending.",
    techniques: ["community catalog", "release install", "vault"],
    domains: ["spatial"],
    biblical: "Recent Files on three covenant notes, or a verse-of-the-day command, from the same list Obsidian ships.",
    hosts: ["Web"],
    bench: "market",
    found: true,
  },
];

export const BENCHES: Record<
  string,
  { title: string; lede: string; toolIds: string[] }
> = {
  arc: {
    title: "Cross-reference arc",
    lede: "D3 binds a handful of real motif links to arcs. Click a curve and the factbook opens the two passages. A full Treasury of Scripture Knowledge graph is hundreds of thousands of edges — this sample stays readable.",
    toolIds: ["d3"],
  },
  time: {
    title: "Lanes of time",
    lede: "D3 draws overlapping reigns as lanes. The years are illustrative study-Bible dates, including the early exodus, so the picture can show overlap without pretending the chronology is settled.",
    toolIds: ["d3"],
  },
  skyline: {
    title: "Canon skyline",
    lede: "Vega-Lite encodes book order and chapter count. Click a bar to open that book. The grammar is the method: change the encoding, not the painter.",
    toolIds: ["vega"],
  },
  words: {
    title: "Word barcode",
    lede: "Vega-Lite places a curated sample of hesed, logos, and berit inside each book. A real desk would read your tagged text; this sample shows the method.",
    toolIds: ["vega"],
  },
  genres: {
    title: "Genre mass",
    lede: "G2 5.4.8 draws the same canon as intervals. Statistical charts answer “how much,” not “what it means.”",
    toolIds: ["g2"],
  },
  tree: {
    title: "Canon treemap",
    lede: "G2 sizes every book by its chapters, grouped as testament and genre. Click a tile to open the book.",
    toolIds: ["g2"],
  },
  chord: {
    title: "Book-to-book chord",
    lede: "The same motif sample as the arcs, read as a circle. Ribbons show which books point at which. Click a pair for the wording.",
    toolIds: ["g2"],
  },
  forms: {
    title: "Share, and a reading gauge",
    lede: "billboard.js draws the genre donut, and a gauge for a short reading survey stored in this browser.",
    toolIds: ["billboard"],
  },
  kinship: {
    title: "Covenant line",
    lede: "G6 lays out a directed graph. Birth edges and the Davidic covenant are different kinds of relation — the picture should say so.",
    toolIds: ["g6"],
  },
  outline: {
    title: "Outline map",
    lede: "The MarkXMind method: a plain-text outline becomes a tree. Edit the text; the map follows.",
    toolIds: ["markxmind"],
  },
  lineation: {
    title: "Lineation",
    lede: "STIKHOI lays the psalm flat: one colon per line, the second colon indented, every line numbered. Mermaid still draws the Markan sandwich.",
    toolIds: ["stikhoi", "mermaid"],
  },
  sketch: {
    title: "Tabernacle sketch",
    lede: "Excalidraw’s look comes from rough strokes on a scene of shapes. This plate uses that technique for Exodus 25–30, not the full editor.",
    toolIds: ["excalidraw"],
  },
  board: {
    title: "Study board",
    lede: "Passage notes on a node canvas. Drag them, connect them, add another.",
    toolIds: ["xyflow", "drawnix", "ideon"],
  },
  data: {
    title: "Your own table",
    lede: "Paste items, links, and lines. One sheet becomes an arc, a chord, a skyline, a treemap, a genre map, a reading wheel, a kinship graph, a lineage, an ideogram, a density curve, or a lineation.",
    toolIds: ["d3"],
  },
  kanban: {
    title: "Study kanban",
    lede: "A passage moves. Read it, ask something, check another text, then decide what you will teach.",
    toolIds: ["kanban"],
  },
  places: {
    title: "Journeys",
    lede: "Leaflet draws the stops. Abraham’s route and Paul’s route are different lines on the same kind of map.",
    toolIds: ["leaflet"],
  },
  compare: {
    title: "Two wordings",
    lede: "diff-match-patch lays the King James beside the American Standard. What changed is the only thing colored.",
    toolIds: ["diff"],
  },
  mind: {
    title: "Markdown map",
    lede: "markmap turns headings into a mind map. This is a different tool from the MarkXMind outline: you write Markdown.",
    toolIds: ["markmap"],
  },
  markup: {
    title: "Mark the verse",
    lede: "Rough Notation draws on the words themselves. The sentence stays the picture.",
    toolIds: ["notation"],
  },
  flow: {
    title: "Covenant flow",
    lede: "d3-sankey sizes the ribbons. The weights are a teaching sample, so the picture can show direction without pretending to be a census.",
    toolIds: ["sankey"],
  },
  cloud: {
    title: "Word cloud",
    lede: "d3-cloud packs Ruth’s vow. Bigger words are the ones she repeats.",
    toolIds: ["cloud"],
  },
  year: {
    title: "Reading year",
    lede: "Cal-Heatmap paints a day for each cell. Darker days are heavier reading in this sample plan.",
    toolIds: ["cal"],
  },
  market: {
    title: "Community plugins",
    lede: "The official Obsidian catalog. Install a published release and it runs here, against three covenant notes.",
    toolIds: ["obsidian"],
  },
  pack: {
    title: "Plugin pack",
    lede: "One manifest, several hosts. The same mount contract can sit inside Next.js, Obsidian, or a WordPress shortcode.",
    toolIds: [],
  },
};

export function toolsForBench(benchId: string) {
  const ids = BENCHES[benchId]?.toolIds ?? [];
  return ids.map((id) => TOOLS.find((tool) => tool.id === id)).filter((tool): tool is Tool => Boolean(tool));
}
