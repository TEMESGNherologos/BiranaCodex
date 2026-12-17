// Storage #2 — Notion-style pages. Page tree/metadata in localStorage; every page body is its own
// Yjs document persisted in its own IndexedDB database ("sw-page-<id>") through y-indexeddb.
import { useEffect, useState } from "react"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import * as Y from "yjs"
import { IndexeddbPersistence } from "y-indexeddb"

import type { NoteProp } from "../note-props"

export interface PageMeta { id: string; title: string; icon: string; parentId: string | null; order: number; favorite: boolean; text: string; created: number; updated: number; kind?: "note" | "folder"; tags?: string[]; props?: NoteProp[]; markdown?: string; diagram?: string }
interface State {
  pages: PageMeta[]
  vaultReady: boolean
  create: (parentId?: string | null, init?: Partial<PageMeta>) => string
  update: (id: string, patch: Partial<PageMeta>) => void
  remove: (id: string) => void
  move: (id: string, parentId: string | null) => void
  ensureVault: () => void
}
export const pageDbName = (id: string) => `sw-page-${id}`
export const descendantsOf = (pages: PageMeta[], id: string): string[] => pages.filter(p => p.parentId === id).flatMap(p => [p.id, ...descendantsOf(pages, p.id)])

export const usePages = create<State>()(persist((set, get) => ({
  pages: [], vaultReady: false,
  create: (parentId = null, init = {}) => { const now = Date.now(); const order = Math.max(0, ...get().pages.filter(p => p.parentId === parentId).map(p => p.order + 1)); const p: PageMeta = { id: crypto.randomUUID(), title: "Untitled", icon: "📄", parentId, order, favorite: false, text: "", created: now, updated: now, kind: "note", tags: [], props: [], ...init }; set(s => ({ pages: [...s.pages, p] })); return p.id },
  update: (id, patch) => set(s => ({ pages: s.pages.map(p => p.id === id ? { ...p, ...patch, updated: Date.now() } : p) })),
  remove: id => { const gone = new Set([id, ...descendantsOf(get().pages, id)]); gone.forEach(g => { try { indexedDB.deleteDatabase(pageDbName(g)) } catch { /* ignore */ } }); set(s => ({ pages: s.pages.filter(p => !gone.has(p.id)) })) },
  move: (id, parentId) => { if (parentId === id || (parentId && descendantsOf(get().pages, id).includes(parentId))) return; set(s => ({ pages: s.pages.map(p => p.id === id ? { ...p, parentId } : p) })) },
  ensureVault: () => { if (get().vaultReady) return; if (!get().pages.length) { const names = ["Inbox", "Bible Studies", "Theology", "Sermons & Teaching", "Templates", "Church History"]; names.forEach((title, order) => { const now = Date.now(); const p: PageMeta = { id: crypto.randomUUID(), title, icon: "📁", parentId: null, order, favorite: false, text: "", created: now, updated: now, kind: "folder", tags: [], props: [] }; set(s => ({ pages: [...s.pages, p] })) }) }; set({ vaultReady: true }) },
}), { name: "sw-pages-meta-v1" }))

/** A page's Yjs document, hydrated from (and continuously saved to) its own IndexedDB database. */
export function usePageDoc(id: string): { doc: Y.Doc | null; ready: boolean } {
  const [state, setState] = useState<{ doc: Y.Doc | null; ready: boolean }>({ doc: null, ready: false })
  useEffect(() => {
    const doc = new Y.Doc(); const persistence = new IndexeddbPersistence(pageDbName(id), doc); let live = true
    setState({ doc, ready: false })
    persistence.whenSynced.then(() => { if (live) setState({ doc, ready: true }) })
    return () => { live = false; persistence.destroy(); doc.destroy() }
  }, [id])
  return state
}
