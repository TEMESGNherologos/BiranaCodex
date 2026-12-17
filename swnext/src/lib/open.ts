import { useStore } from '../store';
import { resourceById } from '../data/catalog';
import { fmtRef, type Ref } from './data';
import type { Passage } from '../study/lib/types';
import { useSimpleNotes, textToHtml } from '../editors/storage/simple-notes-store';
import { refLabel as passageLabel } from '../study/lib/text';

const S = () => useStore.getState();

export function openBible(ref: Ref, res = 'kjv', opts: { newTile?: boolean; tile?: string } = {}) {
  const r = resourceById(res);
  if (r && !r.installed) { S().say(`“${r.title}” is a catalog entry only — its licensed content isn’t bundled.`); return; }
  const kind = r?.kind ?? 'bible';
  const panel = kind === 'bible' ? 'reader' : 'reader';
  S().setLink('A', ref);
  return S().openTab({ kind: panel, title: r?.abbr ?? res.toUpperCase(), icon: 'res', props: { key: ['reader', res, opts.newTile ? Math.random() : 0], res, ref, link: 'A', contents: false, insights: kind === 'bible', info: false, tool: 'Home' } },
    { newTile: opts.newTile ?? (kind === 'commentary' && S().tiles.length < 2), tile: opts.tile, reuse: t => t.kind === 'reader' && t.props.res === res && !opts.newTile });
}
export function openBook(id: string) {
  const tab = S().tiles.flatMap(t => t.tabs).find(t => t.kind === "ebook" && t.props.bookId === id)
  if (tab) { const tile = S().tiles.find(x => x.tabs.some(y => y.id === tab.id))!; S().selectTab(tile.id, tab.id); S().setView("workspace"); return tab.id }
  return S().openTab({ kind: "ebook", title: "Book", icon: "ebook", props: { key: "ebook:" + id, bookId: id } })
}
export function openShelf() {
  return S().openTab({ kind: "ebook", title: "Shelf", icon: "ebook", props: { key: "shelf" } })
}
export function openResource(id: string, opts: { newTile?: boolean } = {}) {
  const r = resourceById(id); if (!r) return;
  if (!r.installed) { S().say(`“${r.title}” is a catalog entry only — its licensed content isn’t bundled.`); return; }
  if (r.kind === 'factbook') return openFactbook({ type: 'person', id: 'jesus_905' });
  return openBible(S().lastRef, id, opts);
}
export function openFactbook(entry: { type: 'person' | 'place' | 'event' | 'term' | 'group'; id: string }, opts: { newTile?: boolean } = {}) {
  // reuse the existing Factbook tab and navigate inside it
  const tabs = S().tiles.flatMap(t => t.tabs).filter(t => t.kind === 'factbook');
  if (tabs.length && !opts.newTile) {
    const t = tabs[0]; const hist = [...(t.props.hist ?? []).slice(0, (t.props.hi ?? 0) + 1), entry];
    S().updateTab(t.id, { props: { ...t.props, entry, hist, hi: hist.length - 1 } });
    const tile = S().tiles.find(x => x.tabs.some(y => y.id === t.id))!; S().selectTab(tile.id, t.id); S().setView('workspace'); return t.id;
  }
  return S().openTab({ kind: 'factbook', title: 'Factbook', icon: 'factbook', props: { key: 'factbook', entry, hist: [entry], hi: 0, theme: 'type', tree: true, sub: 'All' } }, { newTile: opts.newTile ?? S().tiles.length < 2 });
}
export function openSearch(q = '', mode: 'All' | 'Bible' | 'Books' | 'Original' = 'All') {
  const tabs = S().tiles.flatMap(t => t.tabs).filter(t => t.kind === 'search');
  if (tabs.length) {
    const t = tabs[0]; S().updateTab(t.id, { props: { ...t.props, q, mode, run: q, hist: [...(t.props.hist ?? []), q].filter(Boolean) } });
    const tile = S().tiles.find(x => x.tabs.some(y => y.id === t.id))!; S().selectTab(tile.id, t.id); S().setView('workspace'); return;
  }
  S().openTab({ kind: 'search', title: 'Search', icon: 'search', props: { key: 'search', q, run: q, mode, hist: q ? [q] : [], bible: 'kjv' } }, { tile: S().tiles[0]?.id });
}
export function openAssistant(q?: string) {
  const ex = S().tiles.flatMap(t => t.tabs).find(t => t.kind === 'assistant');
  if (ex) { S().updateTab(ex.id, { props: { ...ex.props, pending: q } }); const tile = S().tiles.find(x => x.tabs.some(y => y.id === ex.id))!; S().selectTab(tile.id, ex.id); S().setView('workspace'); return; }
  S().openTab({ kind: 'assistant', title: 'Study Assistant', icon: 'assistant', props: { key: 'assistant', msgs: [], pending: q } }, { tile: S().tiles[0]?.id });
}
export function openSettings() {
  const ex = S().tiles.flatMap(t => t.tabs).find(t => t.kind === 'settings');
  if (ex) { const tile = S().tiles.find(x => x.tabs.some(y => y.id === ex.id))!; S().selectTab(tile.id, ex.id); S().setView('workspace'); return ex.id; }
  return S().openTab({ kind: 'settings', title: 'Settings', icon: 'settings', props: { key: 'settings' } });
}
export function openPanel(kind: any, title: string, props: Record<string, any> = {}, icon?: string) {
  S().openTab({ kind, title, icon: icon ?? kind, props: { key: kind + JSON.stringify(props), ...props } });
}
export const refLabel = (r: Ref) => fmtRef(r);

/** Study projects (Biblearc-style workspace) */
export function openStudy(id: string, sub?: string) {
  const p = S().projects.find(x => x.id === id); if (!p) return;
  return S().openTab({ kind: 'study', title: p.title || 'Study', icon: 'study', props: { key: 'study:' + id, projectId: id, sub: sub ?? 'read' } });
}
export function startStudy(passage: Passage, title?: string) {
  const id = S().createProject(passage, title ?? passageLabel(passage)); openStudy(id); return id;
}
export function openProjects(create = false) {
  const ex = S().tiles.flatMap(t => t.tabs).find(t => t.kind === 'projects');
  if (ex && create) S().updateTab(ex.id, { props: { ...ex.props, new: Math.random() } });
  return S().openTab({ kind: 'projects', title: 'Studies', icon: 'projects', props: { key: 'projects', new: create ? Math.random() : 0 } });
}

/** Original-language word study (lemma, Strong's number, or a Greek/Hebrew word) */
export function openWordStudy(q: string, lang?: 'grc' | 'heb') {
  const ex = S().tiles.flatMap(t => t.tabs).find(t => t.kind === 'wordstudy');
  if (ex) { S().updateTab(ex.id, { props: { ...ex.props, q, lang, run: Math.random() } }); const tile = S().tiles.find(x => x.tabs.some(y => y.id === ex.id))!; S().selectTab(tile.id, ex.id); S().setView('workspace'); return; }
  S().openTab({ kind: 'wordstudy', title: 'Word study', icon: 'wordstudy', props: { key: 'wordstudy', q, lang, run: 1 } }, { newTile: S().tiles.length < 2 });
}

/** Creates a note in the Simple editor's store (optionally anchored to a passage) and opens it. */
export function createNote(opts: { title?: string; ref?: { book: string; ch: number; v?: number }; quote?: string; open?: boolean } = {}) {
  const html = opts.quote ? textToHtml(`“${opts.quote}”\n\n`) : '<p></p>';
  const id = useSimpleNotes.getState().create({ title: opts.title ?? 'Untitled note', ref: opts.ref, html, text: opts.quote ? `“${opts.quote}”` : '' });
  if (opts.open !== false) { const ex = S().tiles.flatMap(t => t.tabs).find(t => t.kind === 'notes'); if (ex) { S().updateTab(ex.id, { props: { ...ex.props, open: id } }); const tile = S().tiles.find(x => x.tabs.some(y => y.id === ex.id))!; S().selectTab(tile.id, ex.id); S().setView('workspace'); } else S().openTab({ kind: 'notes', title: 'Notes', icon: 'notes', props: { key: 'notes', open: id } }); }
  return id;
}
export function openPages(id?: string) {
  const ex = S().tiles.flatMap(t => t.tabs).find(t => t.kind === 'pages');
  if (ex) { if (id) S().updateTab(ex.id, { props: { ...ex.props, open: id } }); const tile = S().tiles.find(x => x.tabs.some(y => y.id === ex.id))!; S().selectTab(tile.id, ex.id); S().setView('workspace'); return; }
  S().openTab({ kind: 'pages', title: 'Notes', icon: 'notes', props: { key: 'pages', open: id } });
}
export function openDocuments(id?: string) {
  const ex = S().tiles.flatMap(t => t.tabs).find(t => t.kind === 'documents');
  if (ex) { if (id) S().updateTab(ex.id, { props: { ...ex.props, open: id } }); const tile = S().tiles.find(x => x.tabs.some(y => y.id === ex.id))!; S().selectTab(tile.id, ex.id); S().setView('workspace'); return; }
  S().openTab({ kind: 'documents', title: 'Exegesis', icon: 'documents', props: { key: 'documents', open: id } });
}
export function openComments(id?: string) {
  const ex = S().tiles.flatMap(t => t.tabs).find(t => t.kind === 'notes');
  if (ex) { if (id) S().updateTab(ex.id, { props: { ...ex.props, open: id } }); const tile = S().tiles.find(x => x.tabs.some(y => y.id === ex.id))!; S().selectTab(tile.id, ex.id); S().setView('workspace'); return; }
  S().openTab({ kind: 'notes', title: 'Comments', icon: 'notes', props: { key: 'comments', open: id } });
}
