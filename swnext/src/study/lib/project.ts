import { DEFAULT_TAGS, type Project } from "./types"

function isReady(p: Partial<Project>): p is Project {
  return !!p.passage && typeof p.passage.book === "string" && Array.isArray(p.markup?.marks) && Array.isArray(p.markup?.tags)
    && Array.isArray(p.brackets) && Array.isArray(p.arcs?.props) && Array.isArray(p.arcs?.rels)
    && Array.isArray(p.diagram?.nodes) && Array.isArray(p.diagram?.edges) && typeof p.notes === "string" && typeof p.mainPoint === "string"
}

/** Fill missing fields so an older or partial export still opens. Returns the same object when it is already complete. */
export function normalizeProject(raw: unknown): Project | null {
  if (!raw || typeof raw !== "object") return null
  const p = raw as Partial<Project>
  if (!p.passage || typeof p.passage.book !== "string") return null
  if (isReady(p)) return p
  const now = Date.now()
  return {
    id: typeof p.id === "string" ? p.id : crypto.randomUUID(),
    title: typeof p.title === "string" && p.title.trim() ? p.title : "Study",
    passage: {
      book: p.passage.book,
      ch: Number(p.passage.ch) || 1,
      v1: Number(p.passage.v1) || 1,
      v2: Number(p.passage.v2) || Number(p.passage.v1) || 1,
      translation: typeof p.passage.translation === "string" ? p.passage.translation : "kjv",
    },
    createdAt: Number(p.createdAt) || now,
    updatedAt: Number(p.updatedAt) || now,
    markup: {
      tags: Array.isArray(p.markup?.tags) && p.markup.tags.length ? p.markup.tags : DEFAULT_TAGS.map(tag => ({ ...tag })),
      marks: Array.isArray(p.markup?.marks) ? p.markup.marks : [],
    },
    phrasing: Array.isArray(p.phrasing) ? p.phrasing : null,
    brackets: Array.isArray(p.brackets) ? p.brackets : [],
    arcs: { props: Array.isArray(p.arcs?.props) ? p.arcs.props : [], rels: Array.isArray(p.arcs?.rels) ? p.arcs.rels : [] },
    diagram: { nodes: Array.isArray(p.diagram?.nodes) ? p.diagram.nodes : [], edges: Array.isArray(p.diagram?.edges) ? p.diagram.edges : [] },
    notes: typeof p.notes === "string" ? p.notes : "",
    mainPoint: typeof p.mainPoint === "string" ? p.mainPoint : "",
    sermon: p.sermon,
    lineation: p.lineation && typeof p.lineation === "object" ? p.lineation : undefined,
  }
}
