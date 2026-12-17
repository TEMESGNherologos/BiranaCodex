import type { DomainId } from "@/scriptorium/data/catalog";

export type AppTile = {
  bench: string;
  tool: string;
  mark: string;
  title: string;
  line: string;
  domain: DomainId;
  wide?: boolean;
};

export const APPS: AppTile[] = [
  {
    bench: "data",
    tool: "d3",
    mark: "data",
    title: "Your data",
    line: "Paste a table. The same rows become an arc, a tree, a line, or a cloud.",
    domain: "statistics",
    wide: true,
  },
  { bench: "arc", tool: "d3", mark: "arc", title: "Arcs", line: "Motif links drawn as curves between books.", domain: "networks" },
  { bench: "time", tool: "d3", mark: "time", title: "Time", line: "Reigns as overlapping lanes, not a single line.", domain: "statistics" },
  { bench: "words", tool: "vega", mark: "words", title: "Words", line: "Where a word sits inside the canon.", domain: "statistics" },
  { bench: "skyline", tool: "vega", mark: "skyline", title: "Skyline", line: "Book order and chapter mass as a skyline.", domain: "statistics" },
  { bench: "chord", tool: "g2", mark: "chord", title: "Chord", line: "The same motif sample, read as a circle.", domain: "networks" },
  { bench: "tree", tool: "g2", mark: "tree", title: "Treemap", line: "Every book sized by its chapters.", domain: "statistics" },
  { bench: "genres", tool: "g2", mark: "genres", title: "Genres", line: "How much of the canon is law, poetry, or letter.", domain: "statistics" },
  { bench: "forms", tool: "billboard", mark: "forms", title: "Reading", line: "A share of genres, and a gauge for a short plan.", domain: "statistics" },
  { bench: "kinship", tool: "g6", mark: "kinship", title: "Kinship", line: "Birth and covenant as different kinds of line.", domain: "kinship" },
  { bench: "outline", tool: "markxmind", mark: "outline", title: "Outline", line: "A plain-text study becomes a tree.", domain: "outlines" },
  { bench: "lineation", tool: "stikhoi", mark: "lineation", title: "Lineation", line: "Psalm cola laid flat, numbered, the second line indented.", domain: "discourse" },
  { bench: "sketch", tool: "excalidraw", mark: "sketch", title: "Sketch", line: "The tabernacle, drawn and kept open.", domain: "illustration" },
  { bench: "board", tool: "xyflow", mark: "board", title: "Boards", line: "Passage cards on a canvas. Nearness is the argument.", domain: "spatial" },
  { bench: "kanban", tool: "kanban", mark: "kanban", title: "Kanban", line: "Read, question, cross-check, then teach.", domain: "spatial" },
  { bench: "places", tool: "leaflet", mark: "places", title: "Map", line: "Abraham’s route and Paul’s, as stops on a map.", domain: "illustration" },
  { bench: "compare", tool: "diff", mark: "compare", title: "Compare", line: "Two public-domain wordings. Only the change is marked.", domain: "discourse" },
  { bench: "mind", tool: "markmap", mark: "mind", title: "Mind map", line: "Markdown headings unfold into a map.", domain: "outlines" },
  { bench: "markup", tool: "notation", mark: "markup", title: "Markup", line: "Underline, circle, or box a word inside the sentence.", domain: "discourse" },
  { bench: "flow", tool: "sankey", mark: "flow", title: "Flow", line: "Covenant language moving from stage to stage.", domain: "networks" },
  { bench: "cloud", tool: "cloud", mark: "cloud", title: "Cloud", line: "Words Ruth repeats, sized by the count.", domain: "statistics" },
  { bench: "year", tool: "cal", mark: "year", title: "Year", line: "A reading plan painted as days.", domain: "statistics" },
  { bench: "market", tool: "obsidian", mark: "market", title: "Marketplace", line: "Install a plugin from the Obsidian community list.", domain: "spatial" },
  { bench: "pack", tool: "d3", mark: "pack", title: "Plugin pack", line: "The same desks, packaged for Next.js, Obsidian, or WordPress.", domain: "outlines" },
];
