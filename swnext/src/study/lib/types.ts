export interface Passage {
  book: string
  ch: number
  v1?: number
  v2?: number
}

export interface StudyRel {
  id: string
  from: number
  to: number
  label: string
  color?: string
}

export interface StudyMark {
  id: string
  start: number
  end: number
  kind: string
  color?: string
  note?: string
}

export interface StudyProject {
  id: string
  title: string
  passage: Passage
  created: number
  updated: number
  arcs: { rels: StudyRel[] }
  markup: { marks: StudyMark[] }
  notes: string
  outline: string[]
}
