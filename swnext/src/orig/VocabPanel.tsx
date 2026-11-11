import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useStore, type Tab } from '@/store';
import { parseRef, fmtRef } from '@/lib/data';
import { openWordStudy } from '@/lib/open';
import { loadCtx, passageVocab, shortGloss, norm, type Ctx, type Lang } from './engine';
import { downloadCSV } from './ui';
import { Spinner } from '../components/common';

const DAY = 86400000, STEPS = [0, 1, 3, 7, 14, 30, 90];
const key = (lang: Lang, l: { s: string | null; l: string }) => `${lang}:${l.s ?? l.l}`;

export default function VocabPanel({ tab }: { tab: Tab }) {
  const s = useStore(); const patch = (x: Record<string, any>) => s.updateTab(tab.id, t => ({ props: { ...t.props, ...x } }));
  const mode: 'passage' | 'cards' | 'freq' = tab.props.mode ?? 'passage'; const lang: Lang = tab.props.lang ?? 'grc';
  const [ctx, setCtx] = useState<Ctx | null>(null); useEffect(() => { setCtx(null); loadCtx(lang).then(setCtx); }, [lang]);
  return <>
    <div className="ptool"><div className="seg">{([['passage', 'Passage vocabulary'], ['cards', 'Flashcards'], ['freq', 'Frequency list']] as const).map(([m, l]) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => patch({ mode: m })}>{l}</button>)}</div>
      <select className="sel" aria-label="Language" value={lang} onChange={e => patch({ lang: e.target.value })}><option value="grc">Greek NT</option><option value="heb">Hebrew OT</option></select></div>
    <div className="pbody">{!ctx ? <Spinner /> : mode === 'passage' ? <PassageVocab ctx={ctx} /> : mode === 'cards' ? <Cards ctx={ctx} /> : <Freq ctx={ctx} />}</div></>;
}

function PassageVocab({ ctx }: { ctx: Ctx }) {
  const setVocab = useStore(s => s.setVocab); const deck = useStore(s => s.vocab);
  const [q, setQ] = useState(ctx.lang === 'grc' ? 'John 1:1-18' : 'Genesis 1:1-5'); const [max, setMax] = useState(100); useEffect(() => setQ(ctx.lang === 'grc' ? 'John 1:1-18' : 'Genesis 1:1-5'), [ctx.lang]);
  const r = parseRef(q); const rows = useMemo(() => r ? passageVocab(ctx, r.book, r.ch, r.v ?? 1, r.v2 ?? r.v ?? 999).map(e => { const l = ctx.data.lemmas[e.idx]; return { ...e, l, gloss: shortGloss(l.s ? ctx.lex[l.s] : undefined) }; }).filter(e => e.l.f <= max).sort((a, b) => a.l.f - b.l.f) : [], [ctx, q, max]); // eslint-disable-line
  const add = (l: { s: string | null; l: string }) => setVocab(key(ctx.lang, l), { box: 0, due: Date.now() });
  return <><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
    <input className="field" aria-label="Passage" value={q} onChange={e => setQ(e.target.value)} style={{ width: 200 }} /><label>Show words occurring ≤ <input className="field" type="number" min={1} style={{ width: 70 }} value={max} onChange={e => setMax(Math.max(1, +e.target.value || 1))} /> times</label>
    <button className="btn sm" disabled={!rows.length} onClick={() => rows.forEach(e => add(e.l))}>Add all {rows.length} to flashcards</button>
    <button className="btn ghost sm" disabled={!rows.length} onClick={() => downloadCSV('passage-vocabulary.csv', [['Lemma', 'Strong’s', 'Gloss', 'In passage', 'In corpus'], ...rows.map(e => [e.l.l, e.l.s ?? '', e.gloss, e.n, e.l.f])])}><Download size={13} style={{ verticalAlign: -2 }} /> CSV</button></div>
    {!r ? <p style={{ color: 'var(--muted)' }}>Enter a reference like “Rom 8:1-4”.</p> : <table className="cmp"><thead><tr><th>Lemma</th><th>Gloss</th><th>In passage</th><th>In corpus</th><th /></tr></thead><tbody>{rows.map(e => <tr key={e.idx}>
      <td dir={ctx.lang === 'heb' ? 'rtl' : 'ltr'}><a onClick={() => openWordStudy(e.l.s ?? e.l.l, ctx.lang)}>{e.l.l}</a> <small style={{ color: 'var(--muted)' }}>{e.l.s}</small></td><td style={{ fontFamily: 'var(--font-ui)' }}>{e.gloss}</td><td>{e.n}</td><td>{e.l.f}</td>
      <td>{deck[key(ctx.lang, e.l)] ? <span className="pill">in deck</span> : <button className="btn ghost sm" onClick={() => add(e.l)}>+ deck</button>}</td></tr>)}</tbody></table>}
    {r && !rows.length && <p style={{ color: 'var(--muted)' }}>No words match the frequency filter.</p>}<p style={{ color: 'var(--muted)', fontSize: 12 }}>Reference: {r ? fmtRef(r) : '—'}. Glosses are Strong’s KJV renderings, not contextual translations.</p></>;
}

function Cards({ ctx }: { ctx: Ctx }) {
  const deck = useStore(s => s.vocab); const setVocab = useStore(s => s.setVocab); const [reveal, setReveal] = useState(false); const [now] = useState(Date.now());
  const byKey = useMemo(() => new Map(ctx.data.lemmas.map(l => [key(ctx.lang, l), l])), [ctx]);
  const mine = Object.entries(deck).filter(([k]) => k.startsWith(ctx.lang + ':') && byKey.has(k));
  const due = mine.filter(([, v]) => v.due <= Date.now()).sort((a, b) => a[1].due - b[1].due);
  const cur = due[0]; const l = cur && byKey.get(cur[0]); const lex = l?.s ? ctx.lex[l.s] : undefined;
  const addTop = (n: number) => { [...ctx.data.lemmas].filter(x => x.s).sort((a, b) => b.f - a.f).slice(0, n).forEach(x => !deck[key(ctx.lang, x)] && setVocab(key(ctx.lang, x), { box: 0, due: Date.now() })); };
  const grade = (ok: boolean) => { if (!cur) return; const box = ok ? Math.min(STEPS.length - 1, cur[1].box + 1) : 0; setVocab(cur[0], { box, due: Date.now() + (ok ? STEPS[box] * DAY : 60_000) }); setReveal(false); };
  const boxes = STEPS.map((_, b) => mine.filter(([, v]) => v.box === b).length);
  return <div style={{ maxWidth: 560, margin: '0 auto' }}>
    <p style={{ color: 'var(--muted)' }}>{mine.length} cards · {due.length} due now · spaced repetition (Leitner boxes: {boxes.join(' / ')}).</p>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>{[25, 50, 100, 200].map(n => <button key={n} className="btn ghost sm" onClick={() => addTop(n)}>+ top {n} most frequent</button>)}{!!mine.length && <button className="btn ghost sm" onClick={() => confirm('Remove all cards for this language?') && mine.forEach(([k]) => setVocab(k, null))}>Clear deck</button>}</div>
    {!mine.length ? <div className="empty">Your deck is empty. Add the most frequent words above, or add words from Passage vocabulary.</div> : !cur ? <div className="empty">All caught up. Next card due {new Date(Math.min(...mine.map(([, v]) => v.due))).toLocaleString()}.</div> :
      <div style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 24, textAlign: 'center', boxShadow: '0 2px 10px rgba(0,0,0,.08)' }}>
        <div style={{ font: '44px var(--font-read)' }} dir={ctx.lang === 'heb' ? 'rtl' : 'ltr'}>{l!.l}</div><div style={{ color: 'var(--muted)' }}>{lex?.t} {l!.s && <span className="pill">{l!.s}</span>} · {l!.f}×</div>
        {!reveal ? <p><button className="btn" onClick={() => setReveal(true)}>Show meaning</button></p> : <><p style={{ fontSize: 20, fontWeight: 600, margin: '14px 0 4px' }}>{shortGloss(lex)}</p><p style={{ color: 'var(--muted)', maxWidth: 440, margin: '0 auto' }}>{(lex?.d ?? '').replace(/[{}]/g, '')}</p>
          <p style={{ display: 'flex', gap: 10, justifyContent: 'center' }}><button className="btn ghost" onClick={() => grade(false)}>Missed it</button><button className="btn" onClick={() => grade(true)}>Got it</button></p></>}</div>}
    <span className="sr">{now}</span></div>;
}

function Freq({ ctx }: { ctx: Ctx }) {
  const [n, setN] = useState(150); const [f, setF] = useState('');
  const rows = useMemo(() => [...ctx.data.lemmas].sort((a, b) => b.f - a.f).filter(l => !f || norm(l.l).includes(norm(f)) || (l.s ?? '').toLowerCase() === f.toLowerCase()).slice(0, n), [ctx, n, f]);
  return <><div style={{ display: 'flex', gap: 8, marginBottom: 10 }}><input className="field" placeholder="Filter lemma or Strong’s" aria-label="Filter" value={f} onChange={e => setF(e.target.value)} />
    <button className="btn ghost sm" onClick={() => downloadCSV('frequency-list.csv', [['Rank', 'Lemma', 'Strong’s', 'Gloss', 'Count'], ...rows.map((l, i) => [i + 1, l.l, l.s ?? '', shortGloss(l.s ? ctx.lex[l.s] : undefined), l.f])])}><Download size={13} style={{ verticalAlign: -2 }} /> CSV</button></div>
    <table className="cmp"><thead><tr><th>#</th><th>Lemma</th><th>Gloss</th><th>Count</th></tr></thead><tbody>{rows.map((l, i) => <tr key={l.l + l.s}><td>{i + 1}</td><td dir={ctx.lang === 'heb' ? 'rtl' : 'ltr'}><a onClick={() => openWordStudy(l.s ?? l.l, ctx.lang)}>{l.l}</a> <small style={{ color: 'var(--muted)' }}>{l.s}</small></td><td style={{ fontFamily: 'var(--font-ui)' }}>{shortGloss(l.s ? ctx.lex[l.s] : undefined)}</td><td>{l.f}</td></tr>)}</tbody></table>
    {n < ctx.data.lemmas.length && <p><button className="btn ghost sm" onClick={() => setN(x => x + 200)}>Show more</button></p>}</>;
}
