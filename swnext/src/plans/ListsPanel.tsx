import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useStore, uid, type Tab } from '@/store';
import { loadBible, parseRef, fmtRef, plain, booksSync, type Ref } from '@/lib/data';
import { BIBLES } from '@/data/catalog';
import { openBible } from '@/lib/open';
import { downloadCSV } from '../orig/ui';

/* ------------------------------------------------------------------ reading plans (generated from the book table; no copyrighted content) */
interface Plan { id: string; name: string; desc: string; days: number; chapters: () => { book: string; ch: number }[]; perDay?: (day: number) => { book: string; ch: number }[] }
const allChapters = (filter: (b: { n: number; div: string; id: string }) => boolean) => booksSync().filter(filter).flatMap(b => Array.from({ length: b.ch }, (_, i) => ({ book: b.id, ch: i + 1 })));
export const PLANS: Plan[] = [
  { id: 'bible-365', name: 'Whole Bible in a year', desc: 'All 1,189 chapters in canonical order, about 3 a day.', days: 365, chapters: () => allChapters(() => true) },
  { id: 'nt-90', name: 'New Testament in 90 days', desc: '260 chapters, about 3 a day.', days: 90, chapters: () => allChapters(b => b.n >= 40) },
  { id: 'gospels-30', name: 'The Gospels in 30 days', desc: 'Matthew, Mark, Luke and John.', days: 30, chapters: () => allChapters(b => b.n >= 40 && b.n <= 43) },
  { id: 'wisdom-31', name: 'Psalms & Proverbs in a month', desc: 'One chapter of Proverbs and about five Psalms each day.', days: 31, chapters: () => [], perDay: d => [{ book: 'Prov', ch: d }, ...Array.from({ length: 5 }, (_, i) => (d - 1) * 5 + i + 1).filter(c => c <= 150).map(c => ({ book: 'Ps', ch: c }))] },
];
export const planDay = (p: Plan, day: number) => { if (p.perDay) return p.perDay(day); const ch = p.chapters(); const per = ch.length / p.days; return ch.slice(Math.round((day - 1) * per), Math.round(day * per)); };
const dayStart = (t: number) => Math.floor(t / 86400000) * 86400000;
const label = (c: { book: string; ch: number }) => fmtRef({ book: c.book, ch: c.ch });

export default function ListsPanel({ tab }: { tab: Tab }) {
  const s = useStore(); const mode: 'lists' | 'plans' = tab.props.mode ?? 'lists';
  return <><div className="ptool"><div className="seg">{([['lists', 'Verse lists'], ['plans', 'Reading plans']] as const).map(([m, l]) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => s.updateTab(tab.id, t => ({ props: { ...t.props, mode: m } }))}>{l}</button>)}</div></div>
    <div className="reader">{mode === 'lists' ? <Lists /> : <Plans />}</div></>;
}

function Lists() {
  const lists = useStore(s => s.verseLists); const setLists = useStore(s => s.setLists); const [cur, setCur] = useState<string | null>(lists[0]?.id ?? null); const [add, setAdd] = useState('');
  const list = lists.find(l => l.id === cur); const [texts, setTexts] = useState<Record<string, string>>({});
  const patch = (p: Partial<NonNullable<typeof list>>) => setLists(ls => ls.map(l => l.id === cur ? { ...l, ...p } : l));
  useEffect(() => { if (!list) return; loadBible(list.translation).then(b => { const o: Record<string, string> = {}; for (const r of list.refs) { const ref = parseRef(r); if (!ref) continue; const vs = b.books[ref.book]?.[ref.ch - 1] ?? []; const from = ref.v ?? 1, to = ref.v2 ?? ref.v ?? Math.min(vs.length, 5); o[r] = vs.slice(from - 1, to).map(plain).join(' '); } setTexts(o); }); }, [list?.translation, list?.refs.join('|')]); // eslint-disable-line
  const addRefs = () => { const parts = add.split(/[;\n]+/).map(x => x.trim()).filter(Boolean); const good = parts.map(parseRef).filter((r): r is Ref => !!r).map(r => fmtRef(r)); if (good.length) { patch({ refs: [...(list?.refs ?? []), ...good] }); setAdd(''); } };
  const md = () => `# ${list!.name}\n\n` + list!.refs.map(r => `**${r}** (${list!.translation.toUpperCase()}) — ${texts[r] ?? ''}`).join('\n\n');
  return <><div className="note-list"><div style={{ padding: 8 }}><button className="btn sm" onClick={() => { const id = uid('list'); setLists(ls => [...ls, { id, name: 'New list', refs: [], translation: 'kjv' }]); setCur(id); }}><Plus size={13} style={{ verticalAlign: -2 }} /> New list</button></div>
    {lists.map(l => <button key={l.id} className={'note-item' + (l.id === cur ? ' on' : '')} onClick={() => setCur(l.id)}><b>{l.name}</b><small>{l.refs.length} passages</small></button>)}{!lists.length && <div className="empty">No lists yet. Collect passages for a topic, sermon or memory set.</div>}</div>
    {list ? <div className="note-ed" style={{ overflow: 'auto' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><input className="field" style={{ flex: 1, fontWeight: 700 }} aria-label="List name" value={list.name} onChange={e => patch({ name: e.target.value })} />
        <select className="sel" aria-label="Translation" value={list.translation} onChange={e => patch({ translation: e.target.value })}>{BIBLES.map(b => <option key={b.id} value={b.id}>{b.abbr}</option>)}</select>
        <button className="btn ghost sm" onClick={() => { navigator.clipboard?.writeText(md()); useStore.getState().say('Copied as Markdown'); }}>Copy</button>
        <button className="btn ghost sm" onClick={() => downloadCSV(`${list.name}.csv`, [['Reference', 'Text'], ...list.refs.map(r => [r, texts[r] ?? ''])])}>CSV</button>
        <button className="icon-btn" aria-label="Delete list" onClick={() => { if (confirm(`Delete “${list.name}”?`)) { setLists(ls => ls.filter(l => l.id !== list.id)); setCur(null); } }}><Trash2 size={16} /></button></div>
      <form style={{ display: 'flex', gap: 6 }} onSubmit={e => { e.preventDefault(); addRefs(); }}><input className="field" style={{ flex: 1 }} aria-label="Add passages" placeholder="Add passages: Rom 8:28; Phil 4:6-7; Ps 23" value={add} onChange={e => setAdd(e.target.value)} /><button className="btn sm">Add</button></form>
      {list.refs.map((r, i) => <div key={r + i} style={{ borderBottom: '1px solid var(--line)', padding: '8px 0', display: 'flex', gap: 8 }}><div style={{ flex: 1 }}><a onClick={() => { const ref = parseRef(r); ref && openBible(ref, list.translation); }}><b>{r}</b></a><div style={{ fontFamily: 'var(--font-read)', fontSize: 15 }}>{texts[r]}</div></div><button className="icon-btn" aria-label={`Remove ${r}`} onClick={() => patch({ refs: list.refs.filter((_, k) => k !== i) })}><Trash2 size={14} /></button></div>)}
    </div> : <div className="empty" style={{ flex: 1 }}>Select or create a list.</div>}</>;
}

function Plans() {
  const plans = useStore(s => s.plans); const setPlan = useStore(s => s.setPlan); const today = dayStart(Date.now());
  const [open, setOpen] = useState<string | null>(Object.keys(plans)[0] ?? null);
  return <div className="pbody" style={{ maxWidth: 820 }}><p style={{ color: 'var(--muted)', marginTop: 0 }}>Plans are generated from the canonical book order. Progress is saved in this browser.</p>
    {PLANS.map(p => { const st = plans[p.id]; const day = st ? Math.min(p.days, Math.floor((today - dayStart(st.start)) / 86400000) + 1) : 0; const done = st?.done.length ?? 0; const todays = st ? planDay(p, day) : [];
      return <div key={p.id} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: 12, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><b style={{ fontSize: 16 }}>{p.name}</b><span className="pill">{p.days} days</span><span style={{ flex: 1 }} />
          {st ? <><button className="btn ghost sm" onClick={() => setOpen(open === p.id ? null : p.id)}>{open === p.id ? 'Hide days' : 'All days'}</button><button className="btn ghost sm" onClick={() => confirm('Reset this plan?') && setPlan(p.id, null)}>Reset</button></> : <button className="btn sm" onClick={() => setPlan(p.id, { start: today, done: [] })}>Start today</button>}</div>
        <div style={{ color: 'var(--muted)' }}>{p.desc}</div>
        {st && <><div style={{ background: 'var(--chip)', height: 8, borderRadius: 4, margin: '10px 0' }}><div style={{ width: `${(done / p.days) * 100}%`, height: 8, borderRadius: 4, background: 'var(--primary)' }} /></div>
          <div>Day <b>{day}</b> of {p.days} · {done} done {todays.length > 0 && <>· Today: {todays.map((c, i) => <span key={i}>{i > 0 && ', '}<a onClick={() => openBible({ book: c.book, ch: c.ch }, 'kjv')}>{label(c)}</a></span>)}</>}
            <button className="btn ghost sm" style={{ marginLeft: 8 }} onClick={() => setPlan(p.id, { ...st, done: st.done.includes(day) ? st.done.filter(d => d !== day) : [...st.done, day] })}>{st.done.includes(day) ? 'Unmark today' : 'Mark today done'}</button></div>
          {open === p.id && <div style={{ maxHeight: 260, overflow: 'auto', marginTop: 8 }}>{Array.from({ length: p.days }, (_, i) => i + 1).map(d => <label key={d} style={{ display: 'flex', gap: 8, padding: '2px 0', color: d === day ? 'var(--primary)' : undefined }}><input type="checkbox" checked={st.done.includes(d)} onChange={() => setPlan(p.id, { ...st, done: st.done.includes(d) ? st.done.filter(x => x !== d) : [...st.done, d] })} />Day {d}: {planDay(p, d).map(label).join(', ')}</label>)}</div>}</>}
      </div>; })}</div>;
}
