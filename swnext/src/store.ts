import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ref } from './lib/data';
import { BRAND } from './config';
import type { Project, Passage, CustomEvent } from './study/lib/types';
import { DEFAULT_TAGS } from './study/lib/types';
import { normalizeProject } from './study/lib/project';

export type PanelKind = 'search' | 'reader' | 'assistant' | 'factbook' | 'notes' | 'favorites' | 'passage' | 'wordstudy' | 'atlas' | 'timeline' | 'compare' | 'projects' | 'study' | 'vocab' | 'graph' | 'lists' | 'pages' | 'documents' | (string & {}) | 'votd' | 'info' | 'help' | 'placeholder';
export interface Tab { id: string; kind: PanelKind; title: string; icon?: string; props: Record<string, any> }
export interface Tile { id: string; tabs: Tab[]; active: string; w: number }
export interface Note { id: string; title: string; body: string; ref?: Ref; created: number; updated: number }
export interface Fav { id: string; kind: 'ref' | 'entity' | 'term'; label: string; data: any; created: number }
export interface Layout { id: string; name: string; tiles: Tile[] }
export interface VerseList { id: string; name: string; refs: string[]; translation: string }
export interface Highlight { id: string; book: string; ch: number; v1: number; v2: number; color: string }
export type Flyout = null | 'library' | 'quick-commentary' | 'quick-dictionary' | 'quick-studybible' | 'guided' | 'tools' | 'layouts' | 'more' | 'signin' | 'bible';

let seq = 0;
export const uid = (p = 'id') => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

interface State {
  view: 'home' | 'workspace';
  tiles: Tile[]; activeTile: string;
  collapsed: boolean; flyout: Flyout;
  dismissed: string[];
  notes: Note[]; favs: Fav[]; layouts: Layout[]; history: { label: string; at: number; tab: Omit<Tab, 'id'> }[];
  settings: { fontSize: number; theme: 'light' | 'dark'; verseNumbers: boolean; entityLinks: boolean; onePerLine: boolean; morphColors: boolean; interlinear: boolean; sidebars?: { comments: boolean; notes: boolean; documents: boolean; outline: boolean } };
  highlights: Highlight[]; resMeta: Record<string, { tags: string[]; priority: number }>;
  verseLists: VerseList[]; plans: Record<string, { start: number; done: number[] }>; vocab: Record<string, { box: number; due: number }>;
  lastRef: Ref;
  projects: Project[]; customEvents: CustomEvent[];
  linkSets: Record<string, Ref>;               // 'A' | 'B' | 'C' -> shared reference
  toast: string | null;
  // actions
  setFlyout: (f: Flyout) => void; setView: (v: 'home' | 'workspace') => void; toggleCollapsed: () => void;
  openTab: (t: Omit<Tab, 'id'>, opts?: { tile?: string; newTile?: boolean; reuse?: (t: Tab) => boolean }) => string;
  updateTab: (id: string, patch: Partial<Tab> | ((t: Tab) => Partial<Tab>)) => void;
  closeTab: (id: string) => void; closeOthers: (id: string) => void; closeAll: () => void;
  selectTab: (tile: string, id: string) => void; moveTab: (id: string, toTile: string, index?: number) => void;
  setTileW: (id: string, w: number) => void; setActiveTile: (id: string) => void;
  setLink: (key: string, ref: Ref) => void;
  createProject: (p: Passage, title: string) => string; updateProject: (id: string, patch: Partial<Project> | ((p: Project) => Partial<Project>)) => void;
  removeProject: (id: string) => void; duplicateProject: (id: string) => string | undefined; importProject: (p: Project) => string;
  addEvent: (e: Omit<CustomEvent, 'id'>) => void; removeEvent: (id: string) => void;
  addHighlight: (h: Omit<Highlight, 'id'>) => void; clearHighlights: (book: string, ch: number, v1: number, v2: number) => void; setResMeta: (id: string, m: { tags: string[]; priority: number }) => void;
  setLists: (fn: (l: VerseList[]) => VerseList[]) => void; setPlan: (id: string, p: { start: number; done: number[] } | null) => void; setVocab: (k: string, v: { box: number; due: number } | null) => void;
  addNote: (n?: Partial<Note>) => string; updateNote: (id: string, p: Partial<Note>) => void; deleteNote: (id: string) => void;
  toggleFav: (f: Omit<Fav, 'id' | 'created'>) => void;
  saveLayout: (name: string) => void; applyLayout: (id: string) => void; deleteLayout: (id: string) => void;
  dismiss: (k: string) => void; setSettings: (p: Partial<State['settings']>) => void; say: (m: string | null) => void;
}

const equalTab = (a: Omit<Tab, 'id'>, b: Tab) => a.kind === b.kind && JSON.stringify(a.props.key ?? a.props) === JSON.stringify(b.props.key ?? b.props);

export const useStore = create<State>()(persist((set, get) => ({
  view: 'home', tiles: [], activeTile: '', collapsed: false, flyout: null, dismissed: [],
  notes: [], favs: [], layouts: [], history: [],
  settings: { fontSize: 17, theme: 'light', verseNumbers: true, entityLinks: true, onePerLine: false, morphColors: false, interlinear: false, sidebars: { comments: true, notes: true, documents: true, outline: false } },
  highlights: [], resMeta: {}, verseLists: [], plans: {}, vocab: {},
  projects: [], customEvents: [], lastRef: { book: 'John', ch: 3, v: 16 }, linkSets: { A: { book: 'John', ch: 3, v: 16 } }, toast: null,

  setFlyout: f => set({ flyout: get().flyout === f ? null : f }),
  setView: v => set({ view: v, flyout: null }),
  toggleCollapsed: () => set(s => ({ collapsed: !s.collapsed })),
  say: m => { set({ toast: m }); if (m) setTimeout(() => get().toast === m && set({ toast: null }), 3500); },

  openTab: (t, opts = {}) => {
    const s = get();
    // re-use an identical tab if requested
    for (const tile of s.tiles) {
      const hit = tile.tabs.find(x => opts.reuse ? opts.reuse(x) : (x.kind !== 'search' && x.kind !== 'reader' ? equalTab(t, x) : false));
      if (hit) { set({ tiles: s.tiles.map(ti => ti.id === tile.id ? { ...ti, active: hit.id } : ti), activeTile: tile.id, view: 'workspace', flyout: null }); return hit.id; }
    }
    const tab: Tab = { ...t, id: uid('tab') };
    let tiles = s.tiles; let target = opts.tile ?? s.activeTile;
    if (!tiles.length || opts.newTile && tiles.length < 4) {
      const tl: Tile = { id: uid('tile'), tabs: [tab], active: tab.id, w: 1 };
      tiles = [...tiles, tl]; target = tl.id;
    } else {
      if (!tiles.find(x => x.id === target)) target = tiles[0].id;
      tiles = tiles.map(x => x.id === target ? { ...x, tabs: [...x.tabs, tab], active: tab.id } : x);
    }
    set({ tiles, activeTile: target, view: 'workspace', flyout: null, history: [{ label: t.title, at: Date.now(), tab: t }, ...s.history].slice(0, 60) });
    return tab.id;
  },
  updateTab: (id, patch) => set(s => ({ tiles: s.tiles.map(ti => ({ ...ti, tabs: ti.tabs.map(t => t.id === id ? { ...t, ...(typeof patch === 'function' ? patch(t) : patch) } : t) })) })),
  closeTab: id => set(s => {
    const tiles = s.tiles.map(ti => {
      if (!ti.tabs.some(t => t.id === id)) return ti;
      const idx = ti.tabs.findIndex(t => t.id === id); const tabs = ti.tabs.filter(t => t.id !== id);
      return { ...ti, tabs, active: ti.active === id ? (tabs[Math.max(0, idx - 1)]?.id ?? '') : ti.active };
    }).filter(ti => ti.tabs.length);
    return { tiles, activeTile: tiles.find(t => t.id === s.activeTile)?.id ?? tiles[0]?.id ?? '', view: tiles.length ? s.view : 'home' };
  }),
  closeOthers: id => set(s => ({ tiles: s.tiles.map(ti => ti.tabs.some(t => t.id === id) ? { ...ti, tabs: ti.tabs.filter(t => t.id === id), active: id } : ti) })),
  closeAll: () => set({ tiles: [], activeTile: '', view: 'home', flyout: null }),
  selectTab: (tile, id) => set(s => ({ tiles: s.tiles.map(ti => ti.id === tile ? { ...ti, active: id } : ti), activeTile: tile })),
  moveTab: (id, toTile, index) => set(s => {
    let moving: Tab | undefined; let tiles = s.tiles.map(ti => { const f = ti.tabs.find(t => t.id === id); if (f) moving = f; return { ...ti, tabs: ti.tabs.filter(t => t.id !== id) }; });
    if (!moving) return s;
    if (toTile === '__new__') { const nt: Tile = { id: uid('tile'), tabs: [moving], active: id, w: 1 }; tiles = [...tiles, nt]; toTile = nt.id; }
    else tiles = tiles.map(ti => { if (ti.id !== toTile) return ti; const tabs = [...ti.tabs]; tabs.splice(index ?? tabs.length, 0, moving!); return { ...ti, tabs, active: id }; });
    tiles = tiles.filter(ti => ti.tabs.length).map(ti => ti.tabs.some(t => t.id === ti.active) ? ti : { ...ti, active: ti.tabs[0].id });
    return { tiles, activeTile: toTile };
  }),
  setTileW: (id, w) => set(s => ({ tiles: s.tiles.map(t => t.id === id ? { ...t, w } : t) })),
  setActiveTile: id => set({ activeTile: id }),
  setLink: (key, ref) => set(s => ({ linkSets: { ...s.linkSets, [key]: ref }, lastRef: ref })),
  createProject: (passage, title) => { const now = Date.now(); const p: Project = { id: crypto.randomUUID(), title, passage, createdAt: now, updatedAt: now, markup: { tags: DEFAULT_TAGS.map(t => ({ ...t })), marks: [] }, phrasing: null, brackets: [], arcs: { props: [], rels: [] }, diagram: { nodes: [], edges: [] }, notes: '', mainPoint: '' }; set(s => ({ projects: [p, ...s.projects] })); return p.id; },
  updateProject: (id, patch) => set(s => ({ projects: s.projects.map(p => p.id === id ? { ...p, ...(typeof patch === 'function' ? patch(p) : patch), updatedAt: Date.now() } : p) })),
  removeProject: id => set(s => ({ projects: s.projects.filter(p => p.id !== id) })),
  duplicateProject: id => { const p = get().projects.find(x => x.id === id); if (!p) return; const c = JSON.parse(JSON.stringify(p)) as Project; c.id = crypto.randomUUID(); c.title += ' (copy)'; c.createdAt = c.updatedAt = Date.now(); set(s => ({ projects: [c, ...s.projects] })); return c.id; },
  importProject: p => { const clean = normalizeProject(p); if (!clean) return ''; const id = crypto.randomUUID(); set(s => ({ projects: [{ ...clean, id, updatedAt: Date.now() }, ...s.projects] })); return id; },
  addHighlight: h => set(s => ({ highlights: [...s.highlights.filter(x => !(x.book === h.book && x.ch === h.ch && x.v1 === h.v1 && x.v2 === h.v2)), { ...h, id: uid('hl') }] })),
  clearHighlights: (book, ch, v1, v2) => set(s => ({ highlights: s.highlights.filter(x => !(x.book === book && x.ch === ch && x.v1 <= v2 && x.v2 >= v1)) })),
  setResMeta: (id, m) => set(s => ({ resMeta: { ...s.resMeta, [id]: m } })),
  setLists: fn => set(s => ({ verseLists: fn(s.verseLists) })),
  setPlan: (id, p) => set(s => { const plans = { ...s.plans }; if (p) plans[id] = p; else delete plans[id]; return { plans }; }),
  setVocab: (k, v) => set(s => { const vocab = { ...s.vocab }; if (v) vocab[k] = v; else delete vocab[k]; return { vocab }; }),
  addEvent: e => set(s => ({ customEvents: [...s.customEvents, { ...e, id: crypto.randomUUID() }] })),
  removeEvent: id => set(s => ({ customEvents: s.customEvents.filter(e => e.id !== id) })),

  addNote: n => { const id = uid('note'); const now = Date.now(); set(s => ({ notes: [{ id, title: 'Untitled note', body: '', created: now, updated: now, ...n }, ...s.notes] })); return id; },
  updateNote: (id, p) => set(s => ({ notes: s.notes.map(n => n.id === id ? { ...n, ...p, updated: Date.now() } : n) })),
  deleteNote: id => set(s => ({ notes: s.notes.filter(n => n.id !== id) })),
  toggleFav: f => set(s => { const key = JSON.stringify(f.data); const ex = s.favs.find(x => JSON.stringify(x.data) === key && x.kind === f.kind); return { favs: ex ? s.favs.filter(x => x !== ex) : [{ ...f, id: uid('fav'), created: Date.now() }, ...s.favs] }; }),
  saveLayout: name => set(s => ({ layouts: [...s.layouts.filter(l => l.name !== name), { id: uid('layout'), name, tiles: JSON.parse(JSON.stringify(s.tiles)) }] })),
  applyLayout: id => set(s => { const l = s.layouts.find(x => x.id === id); if (!l) return s; const tiles: Tile[] = JSON.parse(JSON.stringify(l.tiles)); return { tiles, activeTile: tiles[0]?.id ?? '', view: 'workspace', flyout: null }; }),
  deleteLayout: id => set(s => ({ layouts: s.layouts.filter(l => l.id !== id) })),
  dismiss: k => set(s => ({ dismissed: [...s.dismissed, k] })),
  setSettings: p => set(s => ({ settings: { ...s.settings, ...p } })),
}), { name: `${BRAND.name}-state-v1`, partialize: s => ({ tiles: s.tiles, activeTile: s.activeTile, view: s.view, collapsed: s.collapsed, dismissed: s.dismissed, notes: s.notes, favs: s.favs, layouts: s.layouts, history: s.history, settings: s.settings, lastRef: s.lastRef, linkSets: s.linkSets, projects: s.projects, customEvents: s.customEvents, highlights: s.highlights, resMeta: s.resMeta, verseLists: s.verseLists, plans: s.plans, vocab: s.vocab }) }));
