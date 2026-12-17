import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Star } from 'lucide-react';
import { useStore, type Tab } from '../store';
import { LIBRARY, BIBLES } from '../data/catalog';
import { loadBible, loadFactbook, loadXref, loadBooks, parseRef, fmtRef, fmtVid, fromVid, vid, plain, yearLabel, booksSync, bookById, type Ref } from '../lib/data';
import { useAsync, Spinner, Cover } from '../components/common';
import { openBible, openFactbook, openSearch, openPanel, openAssistant, startStudy } from '../lib/open';
import { SIDEBAR_DEFAULTS } from '../editors/sidebars';

import WordStudyPanel from '../orig/WordStudyPanel';
import AtlasPanel from '../study/panels/AtlasPanel';
import TimelinePanel from '../study/panels/TimelinePanel';

export default function Misc({ tab }: { tab: Tab }) {
  if (tab.kind === 'settings') return <SettingsPanel />;
  const ready = useAsync(loadBooks, []); if (!ready.data) return <Spinner />;
  switch (tab.kind) {
    case 'favorites': return <Favorites />;
    case 'passage': return <PassageGuide tab={tab} />;
    case 'wordstudy': return <WordStudyPanel tab={tab} />;
    case 'atlas': return <AtlasPanel />;
    case 'timeline': return <TimelinePanel />;
    case 'compare': return <Compare tab={tab} />;
    case 'votd': return <Votd />;
    case 'info': return <InfoPanel about={!!tab.props.about} />;
    case 'help': return <Help />;
    case 'settings': return <SettingsPanel />;
    default: return <Placeholder tab={tab} />;
  }
}
const Bar = ({ children }: { children: React.ReactNode }) => <div className="ptool">{children}</div>;
const dim: React.CSSProperties = { color: 'var(--muted)' };

function SettingsPanel() {
  const s = useStore();
  const set = s.setSettings;
  const side = { ...SIDEBAR_DEFAULTS, ...s.settings.sidebars };
  const row = (label: string, on: boolean, flip: (v: boolean) => void) => (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '1px solid var(--line)' }}>
      <input type="checkbox" checked={on} onChange={e => flip(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
  return <div className="pbody" style={{ maxWidth: 640 }}>
    <h2>Settings</h2>
    <p style={dim}>These apply across the app, not to one note.</p>
    <h3>Appearance</h3>
    <div style={{ display: 'flex', gap: 8 }}>
      <button className={'btn sm' + (s.settings.theme === 'light' ? '' : ' ghost')} onClick={() => set({ theme: 'light' })}>Light</button>
      <button className={'btn sm' + (s.settings.theme === 'dark' ? '' : ' ghost')} onClick={() => set({ theme: 'dark' })}>Dark</button>
    </div>
    <h3>Bible reading</h3>
    <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>Text size
      <input type="range" min={12} max={30} value={s.settings.fontSize} aria-label="Bible text size" onChange={e => set({ fontSize: Number(e.target.value) })} />
      <b>{s.settings.fontSize}px</b>
    </label>
    {row('Verse numbers', s.settings.verseNumbers, v => set({ verseNumbers: v }))}
    {row('One verse per line', s.settings.onePerLine, v => set({ onePerLine: v }))}
    {row('Factbook links in the text', s.settings.entityLinks, v => set({ entityLinks: v }))}
    {row('Morphology colours', s.settings.morphColors, v => set({ morphColors: v }))}
    {row('Interlinear glosses', s.settings.interlinear, v => set({ interlinear: v }))}
    <h3>Sidebars</h3>
    {row('Passage comment list', side.comments, v => set({ sidebars: { ...side, comments: v } }))}
    {row('Note list', side.notes, v => set({ sidebars: { ...side, notes: v } }))}
    {row('Exegesis document list', side.documents, v => set({ sidebars: { ...side, documents: v } }))}
    {row('Outline', side.outline, v => set({ sidebars: { ...side, outline: v } }))}
  </div>;
}

/* ------------------------------------------------------------ Favorites */
function Favorites() {
  const s = useStore(); const hls = s.highlights;
  return <div className="pbody"><h2>Favorites</h2>{hls.length > 0 && <><h3>Highlights</h3>{hls.map(h => <div key={h.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '4px 0' }}><span style={{ width: 14, height: 14, borderRadius: 7, background: h.color }} /><a style={{ flex: 1 }} onClick={() => openBible({ book: h.book, ch: h.ch, v: h.v1 }, 'kjv')}>{fmtRef({ book: h.book, ch: h.ch, v: h.v1, v2: h.v2 > h.v1 ? h.v2 : undefined })}</a><button className="icon-btn" aria-label="Remove highlight" onClick={() => s.clearHighlights(h.book, h.ch, h.v1, h.v2)}><Trash2 size={14} /></button></div>)}<h3>Starred</h3></>}{!s.favs.length && <p style={dim}>Star a passage in the reader (Tools → Favorite) or a Factbook entry to see it here.</p>}
    {s.favs.map(f => <div key={f.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--line)' }}><Star size={14} color="#e0a800" fill="#e0a800" />
      <a style={{ flex: 1 }} onClick={() => f.kind === 'ref' ? openBible(f.data, 'kjv') : openFactbook(f.data)}>{f.label}</a><span className="pill">{f.kind === 'ref' ? 'Passage' : 'Factbook'}</span><button className="icon-btn" aria-label="Remove" onClick={() => s.toggleFav(f)}><Trash2 size={14} /></button></div>)}</div>;
}

/* ------------------------------------------------------------ Passage Guide */
function PassageGuide({ tab }: { tab: Tab }) {
  const [ref, setRef] = useState<Ref>(tab.props.ref ?? { book: 'John', ch: 3, v: 16 }); const [text, setText] = useState(fmtRef(ref));
  const bible = useAsync(() => loadBible('kjv'), []); const fb = useAsync(loadFactbook, []); const xr = useAsync(loadXref, []);
  const verses = bible.data?.books[ref.book]?.[ref.ch - 1] ?? []; const from = ref.v ?? 1, to = ref.v2 ?? (ref.v ?? Math.min(verses.length, 12));
  const ids: number[] = []; for (let v = from; v <= to; v++) ids.push(vid({ book: ref.book, ch: ref.ch, v }));
  const ents = useMemo(() => { if (!fb.data) return null; const p = new Set<string>(), l = new Set<string>(), e = new Set<string>(); ids.forEach(i => { const x = fb.data!.byVerse.get(i); x?.p.forEach(k => p.add(k)); x?.l.forEach(k => l.add(k)); x?.e.forEach(k => e.add(k)); }); return { p: [...p], l: [...l], e: [...e] }; }, [fb.data, ref]); // eslint-disable-line
  const xrefs = useMemo(() => { if (!xr.data) return []; const m = new Map<number, number>(); ids.forEach(i => (xr.data![String(i)] ?? []).forEach(x => m.set(x[0], (m.get(x[0]) ?? 0) + x[2]))); return [...m].sort((a, b) => b[1] - a[1]).slice(0, 14); }, [xr.data, ref]); // eslint-disable-line
  const terms = useMemo(() => { if (!fb.data || !ents) return []; const o = new Map<string, string>(); [...ents.p.map(k => fb.data!.P.get(k)?.e), ...ents.l.map(k => fb.data!.L.get(k)?.e)].forEach(es => es?.forEach(id => fb.data!.easton[id] && o.set(id, fb.data!.easton[id].t))); return [...o].slice(0, 16); }, [fb.data, ents]);
  const H = ({ t }: { t: string }) => <h3 style={{ margin: '18px 0 6px' }}>{t}</h3>;
  return <><Bar><input className="field" aria-label="Passage" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { const r = parseRef(text); r && setRef(r); } }} /><button className="btn sm" onClick={() => { const r = parseRef(text); r && setRef(r); }}>Go</button><button className="btn ghost sm" onClick={() => startStudy({ translation: 'kjv', book: ref.book, ch: ref.ch, v1: from, v2: to })}>Start study</button>
    {tab.props.exegetical && <span className="pill">Exegetical view: original-language texts are in your Bible list (TR / WLC)</span>}</Bar>
    <div className="pbody"><h2>{fmtRef({ ...ref, v: from, v2: to > from ? to : undefined })}</h2>
      {!bible.data ? <Spinner /> : <p style={{ fontFamily: 'var(--font-read)', fontSize: 17, lineHeight: 1.6 }}>{verses.slice(from - 1, to).map((t, i) => <span key={i}><sup className="vn">{from + i}</sup>{plain(t)} </span>)}</p>}
      {tab.props.exegetical && <><H t="Original language" />{['tr', 'wlc'].map(id => <OrigRow key={id} id={id} r={ref} from={from} to={to} />)}</>}
      <H t="Cross references" />{xrefs.length ? <div className="chips">{xrefs.map(([id]) => <button key={id} className="chip" onClick={() => openBible(fromVid(id), 'kjv')}>{fmtVid(id)}</button>)}</div> : <span style={dim}>None found.</span>}
      <H t="People, places and events" />{ents && <div className="chips">{ents.p.map(k => <button key={k} className="chip" onClick={() => openFactbook({ type: 'person', id: k })}>{fb.data!.P.get(k)?.n}</button>)}{ents.l.map(k => <button key={k} className="chip" onClick={() => openFactbook({ type: 'place', id: k })}>📍 {fb.data!.L.get(k)?.n}</button>)}{ents.e.map(k => <button key={k} className="chip" onClick={() => openFactbook({ type: 'event', id: k })}>⏱ {fb.data!.E.get(k)?.n}</button>)}</div>}
      <H t="Dictionary" /><div className="chips">{terms.map(([id, t]) => <button key={id} className="chip" onClick={() => openFactbook({ type: 'term', id })}>{t}</button>)}</div>
      <H t="Commentary" />{ref.book === 'John' ? <a onClick={() => openBible(ref, 'jfb')}>Open JFB on John</a> : <span style={dim}>The bundled JFB sample covers John only.</span>}
    </div></>;
}
function OrigRow({ id, r, from, to }: { id: string; r: Ref; from: number; to: number }) {
  const b = useAsync(() => loadBible(id), []); const t = b.data?.books[r.book]?.[r.ch - 1]?.slice(from - 1, to).join(' ');
  return t ? <p dir={id === 'wlc' ? 'rtl' : 'ltr'} style={{ fontSize: 20, lineHeight: 1.7 }}>{t}</p> : null;
}

/* ------------------------------------------------------------ Word study */
function WordStudy() {
  const [w, setW] = useState(''); const [run, setRun] = useState(''); const bible = useAsync(() => loadBible('kjv'), []); const fb = useAsync(loadFactbook, []);
  const res = useMemo(() => { if (!run || !bible.data) return null; const re = new RegExp(`(?<![\\p{L}])${run.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'giu'); const per: [string, number][] = []; let total = 0; const samples: { ref: Ref; t: string }[] = [];
    for (const b of booksSync()) { let n = 0; bible.data.books[b.id]?.forEach((vs, c) => vs.forEach((raw, v) => { const t = plain(raw); const m = t.match(re); if (m) { n += m.length; if (samples.length < 12) samples.push({ ref: { book: b.id, ch: c + 1, v: v + 1 }, t }); } })); if (n) per.push([b.name, n]); total += n; }
    const dict = fb.data ? Object.entries(fb.data.easton).filter(([, t]) => t.t?.toLowerCase() === run.toLowerCase()).map(([id, t]) => ({ id, ...t })) : []; return { per, total, samples, dict }; }, [run, bible.data, fb.data]);
  const max = Math.max(1, ...(res?.per.map(p => p[1]) ?? [1]));
  return <><Bar><input className="field" placeholder="Enter an English word (KJV)" aria-label="Word" value={w} onChange={e => setW(e.target.value)} onKeyDown={e => e.key === 'Enter' && setRun(w.trim())} /><button className="btn sm" onClick={() => setRun(w.trim())}>Study</button><span style={dim}>Counts occurrences in the KJV. Lemma/Strong’s study needs tagged data — see README.</span></Bar>
    <div className="pbody">{!res ? <p style={dim}>Type a word such as “grace”, “covenant” or “righteousness”.</p> : <><h2>“{run}” — {res.total.toLocaleString()} occurrences</h2>
      {res.dict.map(d => <p key={d.id}><b>Easton:</b> {plain(d.x).slice(0, 400)}… <a onClick={() => openFactbook({ type: 'term', id: d.id })}>Open</a></p>)}
      <h3>By book</h3>{res.per.map(([n, c]) => <div key={n} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}><span style={{ width: 130 }}>{n}</span><div style={{ height: 10, width: `${(c / max) * 60}%`, background: 'var(--primary)', borderRadius: 3 }} /><span style={dim}>{c}</span></div>)}
      <h3>First occurrences</h3>{res.samples.map(x => <p key={fmtRef(x.ref)}><a onClick={() => openBible(x.ref, 'kjv')}><b>{fmtRef(x.ref)}</b></a> {x.t}</p>)}</>}</div></>;
}

/* ------------------------------------------------------------ Compare */
function Compare({ tab }: { tab: Tab }) {
  const [ref, setRef] = useState<Ref>(tab.props.ref ?? { book: 'John', ch: 1, v: 1 }); const [text, setText] = useState(fmtRef(ref)); const [ids, setIds] = useState(['kjv', 'asv', 'nheb', 'ylt', 'drc']);
  return <><Bar><input className="field" aria-label="Passage" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { const r = parseRef(text); r && setRef(r); } }} /><button className="btn sm" onClick={() => { const r = parseRef(text); r && setRef(r); }}>Go</button>
    <span style={dim}>Versions:</span>{BIBLES.map(b => <label key={b.id} className="tbtn"><input type="checkbox" checked={ids.includes(b.id)} onChange={e => setIds(x => e.target.checked ? [...x, b.id] : x.filter(i => i !== b.id))} />{b.abbr}</label>)}</Bar>
    <div className="pbody"><CompareTable ref0={ref} ids={ids} /></div></>;
}
function CompareTable({ ref0, ids }: { ref0: Ref; ids: string[] }) {
  const data = useAsync(() => Promise.all(ids.map(loadBible)), [ids.join()]); if (!data.data) return <Spinner />;
  const n = data.data[0]?.books[ref0.book]?.[ref0.ch - 1]?.length ?? 0; const from = ref0.v ?? 1, to = ref0.v2 ?? (ref0.v ?? Math.min(n, 10));
  const rows = []; for (let v = from; v <= Math.min(to, n); v++) rows.push(v);
  return <table className="cmp"><thead><tr><th>{fmtRef({ book: ref0.book, ch: ref0.ch })}</th>{ids.map(i => <th key={i}>{BIBLES.find(b => b.id === i)?.abbr}</th>)}</tr></thead>
    <tbody>{rows.map(v => <tr key={v}><th>{v}</th>{data.data!.map((d, i) => <td key={i} dir={BIBLES.find(b => b.id === ids[i])?.dir}>{plain(d.books[ref0.book]?.[ref0.ch - 1]?.[v - 1] ?? '—')}</td>)}</tr>)}</tbody></table>;
}

/* ------------------------------------------------------------ Verse of the day */
function Votd() {
  const [res, setRes] = useState('kjv'); const d = Math.floor(Date.now() / 86400000);
  const data = useAsync(async () => { const b = await loadBible(res); const bk = booksSync()[(d * 7) % 66]; const ch = (d % bk.ch) + 1; const vs = b.books[bk.id]?.[ch - 1] ?? []; const v = (d % Math.max(1, vs.length)) + 1; return { ref: { book: bk.id, ch, v } as Ref, t: plain(vs[v - 1] ?? '') }; }, [res]);
  return <div className="pbody" style={{ maxWidth: 680, margin: '0 auto' }}><h2>Today’s verse</h2><p style={dim}>{new Date().toDateString()} · devotional books are licensed and not bundled, so this panel offers a daily passage instead.</p>
    {data.data ? <><p style={{ font: '22px/1.5 var(--font-read)' }}>{data.data.t}</p><p><a onClick={() => openBible(data.data!.ref, res)}><b>{fmtRef(data.data.ref)}</b></a></p></> : <Spinner />}
    <select className="sel" value={res} onChange={e => setRes(e.target.value)} aria-label="Translation">{BIBLES.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}</select>
    <p><button className="btn ghost sm" onClick={() => data.data && openAssistant(`Explain ${fmtRef(data.data.ref)}`)}>Ask the assistant about this verse</button></p></div>;
}

/* ------------------------------------------------------------ Info / About */
function InfoPanel({ about }: { about: boolean }) {
  return <div className="pbody" style={{ maxWidth: 820 }}><h2>{about ? 'About & data sources' : 'Resource info'}</h2>
    {about && <p>This is a front-end-only workspace. Everything below is bundled as static JSON in <code>public/data</code>. Licensed titles shown in the Library are catalog metadata only.</p>}
    <table className="cmp"><thead><tr><th>Resource</th><th>Language</th><th>License</th><th>Source</th></tr></thead><tbody>{LIBRARY.filter(r => r.installed).map(r => <tr key={r.id}><td style={{ fontFamily: 'var(--font-ui)' }}><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Cover r={r} />{r.title}</div></td><td>{r.language}</td><td>{r.license}</td><td>{r.source}</td></tr>)}</tbody></table>
    <h3>Attribution</h3><ul><li>Theographic Bible Metadata — Robert Rouse and contributors — CC BY-SA 4.0 (people, places, events, linked KJV text, Easton’s dictionary).</li><li>scrollmapper/bible_databases — public-domain translations.</li><li>OpenBible.info — cross-references, CC BY.</li><li>Jamieson-Fausset-Brown commentary — public domain (John introduction, John 1–2 sample).</li></ul>
    <p style={dim}>Because the Factbook data is CC BY-SA 4.0, redistributing derived data files must keep that license.</p></div>;
}
function Help() {
  const items: [string, string][] = [['Go box', 'Type a passage (“Rom 8:28”), a person/place/term (“Melchizedek”), or any words to search.'], ['Tabs & panel groups', 'Open as many tabs as you like. Drag a tab onto another group, right-click for “Move to new panel group”, drag the divider to resize.'], ['Link sets', 'Readers share a reference when they use the same link set (A, B, C). Set it under Home → Link.'], ['Search', 'Operators AND, OR, NOT, BEFORE, AFTER, NEAR and WITHIN n WORDS|CHARS; quotes for phrases; * and ? wildcards; bible:"John 3:16".'], ['Insights', 'The lightbulb in the reader shows people, places, events, cross-references and dictionary entries for the verse you select.'], ['Factbook', 'Open any highlighted name in the KJV. Use the left tree to browse by type or by the starter counseling taxonomy.'], ['Layouts', 'Save the current arrangement of tabs and restore it later from Layouts.'], ['Study projects', 'Start from a selection in any Bible tab (Start study) or from Guided study → Study projects. Each study has Read, Markup, Phrasing, Brackets, Diagram, Arc and Notes; Arc lets you connect propositions with Ground, Purpose, Result, Contrast and more, and arcs can nest.'], ['Atlas & Timeline', 'Tools → Atlas follows a person’s journey on a map; Tools → Timeline plots dated events and your own.'], ['Backend', 'See README.md → “How the backend works”.']];
  return <div className="pbody" style={{ maxWidth: 760 }}><h2>Help</h2>{items.map(([h, t]) => <div key={h}><h3 style={{ marginBottom: 2 }}>{h}</h3><p style={{ marginTop: 0 }}>{t}</p></div>)}</div>;
}
function Placeholder({ tab }: { tab: Tab }) {
  return <div className="pbody" style={{ maxWidth: 640 }}><h2>{tab.props.what ?? tab.title}</h2>{tab.props.body ? <p>{tab.props.body}</p> : <><p>This tool is part of the original app’s layout but needs server-side data or processing that a front-end-only build can’t provide.</p>
    <p>Implement the backend route <code>{tab.props.api ?? 'tools/…'}</code> (see README → “Backend contract”) and replace this placeholder in <code>src/panels/MiscPanels.tsx</code>.</p></>}</div>;
}
