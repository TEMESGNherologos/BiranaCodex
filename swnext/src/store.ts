"use client"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import { BRAND } from "./config"
import type { Ref } from "./lib/data"
import type { Passage, StudyProject } from "./study/lib/types"
import type { SidebarKey } from "./editors/sidebars"

export type Flyout =
  | null
  | "library"
  | "guided"
  | "tools"
  | "quick-commentary"
  | "quick-studybible"
  | "quick-dictionary"
  | "layouts"
  | "more"
  | "signin"

export interface Tab {
  id: string
  kind: string
  title: string
  icon?: string
  props: Record<string, any>
}

export interface Tile {
  id: string
  w: number
  tabs: Tab[]
  active: string
}

export interface SavedLayout {
  id: string
  name: string
  tiles: Tile[]
}

export interface HistoryItem {
  label: string
  tab: Omit<Tab, "id">
  at: number
}

export interface Note {
  id: string
  title: string
  body: string
  ref?: Ref
  created: number
  updated: number
}

export interface Fav {
  id: string
  label: string
  kind?: "ref" | "term" | "resource" | "note"
  ref?: Ref
  at: number
}

export interface Highlight {
  id: string
  key: string
  book: string
  ch: number
  v1: number
  v2: number
  color: string
  note?: string
}

export interface VerseList {
  id: string
  name: string
  refs: Ref[]
}

export interface WorkspaceSettings {
  theme: "light" | "dark"
  fontScale: number
  showRedLetter: boolean
  showNotes: boolean
  sidebars?: Partial<Record<SidebarKey, boolean>>
}

interface WorkspaceState {
  view: "home" | "workspace"
  collapsed: boolean
  flyout: Flyout
  toast: string | null
  dismissed: string[]
  lastRef: Ref
  links: Record<string, Ref>
  tiles: Tile[]
  activeTile: string
  layouts: SavedLayout[]
  history: HistoryItem[]
  notes: Note[]
  favorites: Fav[]
  favs: Fav[]
  highlights: Highlight[]
  verseLists: VerseList[]
  projects: StudyProject[]
  resMeta: Record<string, { tags: string[]; priority: number }>
  settings: WorkspaceSettings

  setView: (v: "home" | "workspace") => void
  toggleCollapsed: () => void
  setFlyout: (f: Flyout) => void
  say: (msg: string) => void
  dismiss: (id: string) => void
  setLink: (link: string, ref: Ref) => void
  setActiveTile: (id: string) => void
  setTileW: (id: string, w: number) => void
  openTab: (
    tab: Omit<Tab, "id">,
    opts?: {
      newTile?: boolean
      tile?: string
      reuse?: (t: Tab) => boolean
    }
  ) => string
  selectTab: (tileId: string, tabId: string) => void
  updateTab: (
    tabId: string,
    patch: Partial<Tab> | ((prev: Tab) => Partial<Tab>)
  ) => void
  closeTab: (tabId: string) => void
  closeOthers: (tabId: string) => void
  closeAll: () => void
  moveTab: (tabId: string, targetTileId: string, idx?: number) => void
  saveLayout: (name: string) => void
  applyLayout: (id: string) => void
  deleteLayout: (id: string) => void
  createProject: (passage: Passage, title?: string) => string
  updateProject: (id: string, patch: Partial<StudyProject>) => void
  deleteProject: (id: string) => void
  addNote: (n: Omit<Note, "id" | "created" | "updated">) => string
  updateNote: (id: string, patch: Partial<Note>) => void
  deleteNote: (id: string) => void
  toggleFavorite: (label: string, ref?: Ref) => void
  setHighlight: (
    ref: { book: string; ch: number; v1: number; v2?: number },
    color: string | null,
    note?: string
  ) => void
  setResMeta: (id: string, meta: { tags: string[]; priority: number }) => void
  setSettings: (patch: Partial<WorkspaceSettings>) => void
}

const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

const defaultRef: Ref = { book: "John", ch: 3, v: 16 }

export const useStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      view: "home",
      collapsed: false,
      flyout: null,
      toast: null,
      dismissed: [],
      lastRef: defaultRef,
      links: { A: defaultRef },
      tiles: [],
      activeTile: "",
      layouts: [],
      history: [],
      notes: [],
      favorites: [],
      favs: [],
      highlights: [],
      verseLists: [],
      projects: [],
      resMeta: {},
      settings: {
        theme: "light",
        fontScale: 1,
        showRedLetter: true,
        showNotes: true,
        sidebars: { comments: true, notes: true, documents: true, outline: false },
      },

      setView: (view) => set({ view }),
      toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
      setFlyout: (flyout) => set({ flyout }),
      say: (toast) => {
        set({ toast })
        if (typeof window !== "undefined") {
          window.setTimeout(() => {
            if (get().toast === toast) set({ toast: null })
          }, 3200)
        }
      },
      dismiss: (id) =>
        set((s) => ({
          dismissed: s.dismissed.includes(id) ? s.dismissed : [...s.dismissed, id],
        })),
      setLink: (link, ref) =>
        set((s) => ({
          lastRef: ref,
          links: { ...s.links, [link]: ref },
        })),
      setActiveTile: (activeTile) => set({ activeTile }),
      setTileW: (id, w) =>
        set((s) => ({
          tiles: s.tiles.map((t) => (t.id === id ? { ...t, w } : t)),
        })),

      openTab: (tabInput, opts = {}) => {
        const s = get()
        if (opts.reuse) {
          for (const tile of s.tiles) {
            const match = tile.tabs.find(opts.reuse)
            if (match) {
              const merged = { ...match, ...tabInput, id: match.id }
              set({
                view: "workspace",
                activeTile: tile.id,
                tiles: s.tiles.map((t) =>
                  t.id === tile.id
                    ? {
                        ...t,
                        active: match.id,
                        tabs: t.tabs.map((x) => (x.id === match.id ? merged : x)),
                      }
                    : t
                ),
              })
              return match.id
            }
          }
        }

        const id = uid()
        const tab: Tab = { ...tabInput, id }
        const historyItem: HistoryItem = {
          label: `${tab.title}${tab.props?.ref?.book ? ` · ${tab.props.ref.book} ${tab.props.ref.ch}` : ""}`,
          tab: { ...tabInput },
          at: Date.now(),
        }

        let tiles = [...s.tiles]
        let activeTile = s.activeTile

        if (opts.newTile || tiles.length === 0) {
          const tileId = uid()
          tiles.push({ id: tileId, w: 1, tabs: [tab], active: id })
          activeTile = tileId
        } else {
          const targetId =
            (opts.tile && tiles.some((t) => t.id === opts.tile)
              ? opts.tile
              : activeTile) || tiles[0].id
          tiles = tiles.map((t) =>
            t.id === targetId
              ? { ...t, tabs: [...t.tabs, tab], active: id }
              : t
          )
          activeTile = targetId
        }

        set({
          view: "workspace",
          tiles,
          activeTile,
          history: [historyItem, ...s.history].slice(0, 20),
        })
        return id
      },

      selectTab: (tileId, tabId) =>
        set((s) => ({
          activeTile: tileId,
          tiles: s.tiles.map((t) =>
            t.id === tileId ? { ...t, active: tabId } : t
          ),
        })),

      updateTab: (tabId, patchOrFn) =>
        set((s) => ({
          tiles: s.tiles.map((t) => ({
            ...t,
            tabs: t.tabs.map((x) => {
              if (x.id !== tabId) return x
              const patch =
                typeof patchOrFn === "function" ? patchOrFn(x) : patchOrFn
              return {
                ...x,
                ...patch,
                props: patch.props ? { ...x.props, ...patch.props } : x.props,
              }
            }),
          })),
        })),

      closeTab: (tabId) =>
        set((s) => {
          const tiles = s.tiles
            .map((t) => {
              const tabs = t.tabs.filter((x) => x.id !== tabId)
              const active =
                t.active === tabId ? tabs[tabs.length - 1]?.id ?? "" : t.active
              return { ...t, tabs, active }
            })
            .filter((t) => t.tabs.length > 0)
          const activeTile = tiles.some((t) => t.id === s.activeTile)
            ? s.activeTile
            : tiles[0]?.id ?? ""
          return {
            tiles,
            activeTile,
            view: tiles.length === 0 ? "home" : s.view,
          }
        }),

      closeOthers: (tabId) =>
        set((s) => ({
          tiles: s.tiles
            .map((t) => {
              const has = t.tabs.find((x) => x.id === tabId)
              return has ? { ...t, tabs: [has], active: has.id } : t
            })
            .filter((t) => t.tabs.length > 0),
        })),

      closeAll: () => set({ tiles: [], activeTile: "", view: "home" }),

      moveTab: (tabId, targetTileId, idx) =>
        set((s) => {
          let moving: Tab | null = null
          let tiles = s.tiles
            .map((t) => {
              const hit = t.tabs.find((x) => x.id === tabId)
              if (!hit) return t
              moving = hit
              const tabs = t.tabs.filter((x) => x.id !== tabId)
              return {
                ...t,
                tabs,
                active: t.active === tabId ? tabs[0]?.id ?? "" : t.active,
              }
            })
            .filter((t) => t.tabs.length > 0)

          if (!moving) return s
          if (targetTileId === "__new__") {
            const tileId = uid()
            tiles = [...tiles, { id: tileId, w: 1, tabs: [moving], active: tabId }]
            return { tiles, activeTile: tileId }
          }
          tiles = tiles.map((t) => {
            if (t.id !== targetTileId) return t
            const next = [...t.tabs]
            const pos =
              idx === undefined
                ? next.length
                : Math.max(0, Math.min(idx, next.length))
            next.splice(pos, 0, moving!)
            return { ...t, tabs: next, active: tabId }
          })
          return { tiles, activeTile: targetTileId }
        }),

      saveLayout: (name) =>
        set((s) => ({
          layouts: [
            {
              id: uid(),
              name,
              tiles: JSON.parse(JSON.stringify(s.tiles)),
            },
            ...s.layouts,
          ],
        })),

      applyLayout: (id) =>
        set((s) => {
          const hit = s.layouts.find((l) => l.id === id)
          if (!hit) return s
          const tiles: Tile[] = JSON.parse(JSON.stringify(hit.tiles))
          return {
            tiles,
            activeTile: tiles[0]?.id ?? "",
            view: tiles.length ? "workspace" : "home",
            flyout: null,
          }
        }),

      deleteLayout: (id) =>
        set((s) => ({
          layouts: s.layouts.filter((l) => l.id !== id),
        })),

      createProject: (passage, title) => {
        const id = uid()
        const now = Date.now()
        const project: StudyProject = {
          id,
          title: title || `${passage.book} ${passage.ch}`,
          passage,
          created: now,
          updated: now,
          arcs: { rels: [] },
          markup: { marks: [] },
          notes: "",
          outline: [],
        }
        set((s) => ({ projects: [project, ...s.projects] }))
        return id
      },

      updateProject: (id, patch) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...patch, updated: Date.now() } : p
          ),
        })),

      deleteProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
        })),

      addNote: (n) => {
        const id = uid()
        const now = Date.now()
        set((s) => ({
          notes: [{ ...n, id, created: now, updated: now }, ...s.notes],
        }))
        return id
      },

      updateNote: (id, patch) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, ...patch, updated: Date.now() } : n
          ),
        })),

      deleteNote: (id) =>
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      toggleFavorite: (label, ref) =>
        set((s) => {
          const exists = s.favorites.some((f) => f.label === label)
          const next = exists
            ? s.favorites.filter((f) => f.label !== label)
            : [
                {
                  id: uid(),
                  label,
                  kind: ref ? ("ref" as const) : undefined,
                  ref,
                  at: Date.now(),
                },
                ...s.favorites,
              ]
          return { favorites: next, favs: next }
        }),

      setHighlight: (ref, color, note) =>
        set((s) => {
          const v2 = ref.v2 ?? ref.v1
          const key = `${ref.book}:${ref.ch}:${ref.v1}`
          const rest = s.highlights.filter((h) => h.key !== key)
          if (!color) return { highlights: rest }
          return {
            highlights: [
              ...rest,
              {
                id: key,
                key,
                book: ref.book,
                ch: ref.ch,
                v1: ref.v1,
                v2,
                color,
                note,
              },
            ],
          }
        }),

      setResMeta: (id, meta) =>
        set((s) => ({
          resMeta: { ...s.resMeta, [id]: meta },
        })),

      setSettings: (patch) =>
        set((s) => ({
          settings: { ...s.settings, ...patch },
        })),
    }),
    {
      name: `study-workspace-${BRAND.defaultBible}-v1`,
      partialize: (s) => ({
        collapsed: s.collapsed,
        dismissed: s.dismissed,
        lastRef: s.lastRef,
        links: s.links,
        layouts: s.layouts,
        history: s.history,
        notes: s.notes,
        favorites: s.favorites,
        favs: s.favs,
        highlights: s.highlights,
        verseLists: s.verseLists,
        projects: s.projects,
        resMeta: s.resMeta,
        settings: s.settings,
      }),
    }
  )
)
