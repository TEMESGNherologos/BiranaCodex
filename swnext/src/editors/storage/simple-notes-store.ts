// Storage #1 — Simple editor: passage comments (Bible, ebooks, or any other place), kept in localStorage.
import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { NoteProp } from "../note-props"

export interface NoteRef { book: string; ch: number; v?: number }
export type CommentWhere = "bible" | "ebook" | "anywhere"
export interface SimpleNote {
  id: string; title: string; html: string; text: string; tags: string[]
  ref?: NoteRef; v2?: number; quote?: string; label?: string
  /** Place this comment is attached to, e.g. "kjv:John.3" or "factbook:person:jesus_905". */
  anchorKey?: string; resId?: string; where?: CommentWhere
  folder?: string; props?: NoteProp[]; markdown?: string; diagram?: string
  pinned: boolean; created: number; updated: number
}

interface State {
  notes: SimpleNote[]
  folders: string[]
  migrated: boolean
  create: (init?: Partial<SimpleNote>) => string
  update: (id: string, patch: Partial<SimpleNote>) => void
  remove: (id: string) => void
  addFolder: (name: string) => void
  importLegacy: (list: { title: string; body: string; ref?: NoteRef; created: number; updated: number }[]) => void
}
const esc = (s: string) => s.replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">")
export const textToHtml = (t: string) => t.split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("") || "<p></p>"

/** Comments attached to a place. A chapter key also matches older notes saved with only a reference. */
export function commentsFor(notes: SimpleNote[], anchorKey: string, verse?: number) {
  return notes.filter(n => {
    const key = n.anchorKey ?? (n.ref ? `kjv:${n.ref.book}.${n.ref.ch}` : "")
    if (key !== anchorKey) return false
    if (verse == null) return true
    if (n.ref?.v == null) return true
    return verse >= n.ref.v && verse <= (n.v2 ?? n.ref.v)
  })
}
export function commentedVerses(notes: SimpleNote[], anchorKey: string): number[] {
  const out = new Set<number>()
  for (const n of notes) {
    const key = n.anchorKey ?? (n.ref ? `kjv:${n.ref.book}.${n.ref.ch}` : "")
    if (key !== anchorKey || n.ref?.v == null) continue
    for (let v = n.ref.v; v <= (n.v2 ?? n.ref.v); v++) out.add(v)
  }
  return [...out]
}

export const useSimpleNotes = create<State>()(persist((set, get) => ({
  notes: [], folders: [], migrated: false,
  create: init => { const now = Date.now(); const n: SimpleNote = { id: crypto.randomUUID(), title: "Untitled", html: "<p></p>", text: "", tags: [], props: [], pinned: false, created: now, updated: now, ...init }; set(s => ({ notes: [n, ...s.notes] })); return n.id },
  update: (id, patch) => set(s => ({ notes: s.notes.map(n => n.id === id ? { ...n, ...patch, updated: Date.now() } : n) })),
  remove: id => set(s => ({ notes: s.notes.filter(n => n.id !== id) })),
  addFolder: name => set(s => { const folders = s.folders ?? []; return { folders: folders.includes(name) ? folders : [...folders, name] } }),
  importLegacy: list => { if (get().migrated) return; set(s => ({ migrated: true, notes: [...list.map(l => ({ id: crypto.randomUUID(), title: l.title || "Untitled", html: textToHtml(l.body), text: l.body, tags: [], props: [], ref: l.ref, anchorKey: l.ref ? `kjv:${l.ref.book}.${l.ref.ch}` : undefined, where: l.ref ? "bible" as const : "anywhere" as const, pinned: false, created: l.created, updated: l.updated })), ...s.notes] })) },
}), { name: "sw-simple-notes-v1" }))
