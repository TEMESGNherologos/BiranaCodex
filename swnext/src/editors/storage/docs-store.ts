// Storage #3 — Document-style editor. Full documents (ProseMirror JSON + settings + version history)
// live in IndexedDB database "sw-docs"; a lightweight index is kept alongside so the list loads fast.
import { create } from "zustand"
import { createStore, get as idbGet, set as idbSet, del as idbDel, entries as idbEntries, type UseStore } from "idb-keyval"

export interface DocSettings { size: "A4" | "Letter" | "Legal"; orientation: "portrait" | "landscape"; marginMm: number; font: string; header: string; footer: string; pageNumbers: boolean; zoom: number; citeStyle?: "SBL" | "Chicago" | "Harvard" }
export interface DocVersion { id: string; at: number; label: string; json: unknown; words: number }
export interface DocRecord { id: string; title: string; json: unknown; settings: DocSettings; versions: DocVersion[]; created: number; updated: number; words: number; markdown?: string }
export type DocMeta = Pick<DocRecord, "id" | "title" | "created" | "updated" | "words">
export const DEFAULT_SETTINGS: DocSettings = { size: "A4", orientation: "portrait", marginMm: 25, font: "Georgia, 'Times New Roman', serif", header: "", footer: "", pageNumbers: true, zoom: 100, citeStyle: "SBL" }
export const PAGE_MM: Record<DocSettings["size"], [number, number]> = { A4: [210, 297], Letter: [215.9, 279.4], Legal: [215.9, 355.6] }

let db: UseStore | null = null
const store = () => (db ??= createStore("sw-docs", "documents"))
const EMPTY = { type: "doc", content: [{ type: "paragraph" }] }

interface State {
  metas: DocMeta[]; loaded: boolean
  load: () => Promise<void>
  create: (title?: string) => Promise<string>
  read: (id: string) => Promise<DocRecord | undefined>
  save: (rec: DocRecord) => Promise<void>
  remove: (id: string) => Promise<void>
}
export const useDocs = create<State>((set, get) => ({
  metas: [], loaded: false,
  load: async () => { const all = await idbEntries(store()); const metas = all.filter(([k]) => String(k).startsWith("meta:")).map(([, v]) => v as DocMeta).sort((a, b) => b.updated - a.updated); set({ metas, loaded: true }) },
  create: async (title = "Untitled document") => { const now = Date.now(); const rec: DocRecord = { id: crypto.randomUUID(), title, json: EMPTY, settings: { ...DEFAULT_SETTINGS }, versions: [], created: now, updated: now, words: 0 }; await get().save(rec); return rec.id },
  read: async id => (await idbGet(`doc:${id}`, store())) as DocRecord | undefined,
  save: async rec => { await idbSet(`doc:${rec.id}`, rec, store()); const meta: DocMeta = { id: rec.id, title: rec.title, created: rec.created, updated: rec.updated, words: rec.words }; await idbSet(`meta:${rec.id}`, meta, store()); set(s => ({ metas: [meta, ...s.metas.filter(m => m.id !== rec.id)].sort((a, b) => b.updated - a.updated) })) },
  remove: async id => { await idbDel(`doc:${id}`, store()); await idbDel(`meta:${id}`, store()); set(s => ({ metas: s.metas.filter(m => m.id !== id) })) },
}))
