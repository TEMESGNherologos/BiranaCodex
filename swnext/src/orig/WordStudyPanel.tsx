import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { type Tab, useStore } from '@/store';
import { loadBible, plain, fmtRef, bookById } from '@/lib/data';
import { openBible } from '@/lib/open';
import { decode } from './morph';
import { loadCtx, findLemmas, lemmaEntry, lemmaStats, langOfText, shortGloss, origId, type Ctx, type Lang } from './engine';
import { HBar, bookItems, downloadCSV } from './ui';
import { Spinner } from '../components/common';
import ScriptKeyboard from './ScriptKeyboard';

export default function WordStudyPanel({ tab }: { tab: Tab }) {
  const s = useStore(); const p = tab.props; const patch = (x: Record<string, any>) => s.updateTab(tab.id, t => ({ props: { ...t.props, ...x } }));
  const [text, setText] = useState<string>(p.q ?? ''); const [mode, setMode] = useState<'lemma' | 'english'>(p.mode ?? 'lemma'); const [lang, setLang] = useState<Lang>(p.lang ?? 'grc');
  const [ctx, setCtx] = useState<Ctx | null>(null); const [cands, setCands] = useState<number[]>([]); const [sel, setSel] = useState<number | null>(null); const [book, setBook] = useState<string | null>(null); const [shown, setShown] = useState(40);
  useEffect(() => { setText(p.q ?? ''); if (p.lang) setLang(p.lang); }, [p.run]); // eslint-disable-line
  const q = p.q as string | undefined;
  useEffect(() => { let live = true; if (!q || mode !== 'lemma') return;
    const l: Lang = langOfText(q) ?? (/^h/i.test(q.trim()) ? 'heb' : /^g/i.test(q.trim()) ? 'grc' : (p.lang ?? lang)); setLang(l);
    loadCtx(l).then(c => { if (!live) return; setCtx(c); const f = findLemmas(c, q); setCands(f); setSel(f.length === 1 ? f[0] : f[0] ?? null); setBook(null); setShown(40); }); return () => { live = false; }; }, [q, p.run, mode]); // eslint-disable-line
  const st = useMemo(() => ctx && sel != null ? lemmaStats(ctx, sel) : null, [ctx, sel]);
  const parses = useMemo(() => { if (!ctx || !st) return []; const m = new Map<string, number>(); st.occ.forEach(o => { const t = decode(ctx.lang, o.words[o.i][2]).text; m.set(t, (m.get(t) ?? 0) + 1); }); return [...m].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => ({ key: k, label: k, value: v })); }, [ctx, st]);
  const occ = st ? (book ? st.occ.filter(o => o.book === book) : st.occ) : [];
  const info = ctx && sel != null ? lemmaEntry(ctx, sel) : null;
  const go = (text: string) => patch({ q: text, lang, mode: 'lemma', run: Math.random() });
  const kwic = (o: typeof occ[number]) => ({ left: o.words.slice(Math.max(0, o.i - 5), o.i).map(w => w[0]).join(' '), mid: o.words[o.i][0], right: o.words.slice(o.i + 1, o.i + 6).map(w => w[0]).join(' ') });
  const exportCsv = () => { if (!ctx || !st || !info) return; downloadCSV(`${info.lemma.s ?? info.lemma.l}-occurrences.csv`, [['Reference', 'Form', 'Parsing', 'Left', 'Match', 'Right'], ...occ.map(o => { const k = kwic(o); return [fmtRef({ book: o.book, ch: o.ch, v: o.v }), o.words[o.i][0], decode(ctx.lang, o.words[o.i][2]).text, k.left, k.mid, k.right]; })]); };

  return <>
    <div className="ptool">
      <div className="seg">{(['lemma', 'english'] as const).map(m => <button key={m} className={mode === m ? 'on' : ''} onClick={() => { setMode(m); patch({ mode: m }); }}>{m === 'lemma' ? 'Greek / Hebrew' : 'English word (KJV)'}</button>)}</div>
      <form style={{ display: 'flex', gap: 6, flex: 1 }} onSubmit={e => { e.preventDefault(); go(text.trim()); }}>
        <input className="field" style={{ flex: 1, maxWidth: 360 }} aria-label="Word to study" placeholder={mode === 'lemma' ? 'ἀγαπάω · אהב · G26 · H430 · agapē' : 'e.g. grace'} value={text} onChange={e => setText(e.target.value)} />
        {mode === 'lemma' && <ScriptKeyboard initial={lang} onInsert={c => setText(t => t + c)} />}
        {mode === 'lemma' && <select className="sel" aria-label="Language" value={lang} onChange={e => setLang(e.target.value as Lang)}><option value="grc">Greek NT</option><option value="heb">Hebrew OT</option></select>}
        <button className="btn sm">Study</button></form></div>
    <div className="pbody">
      {mode === 'english' ? <EnglishStudy word={q ?? ''} /> : !q ? <div className="empty" style={{ textAlign: 'left' }}><h3>Dynamic word study</h3><p>Type a Greek or Hebrew word, a Strong’s number (G26, H430) or a transliteration — or click any word in the SBLGNT / OSHB reader and choose <b>Word study</b>.</p></div> :
       !ctx ? <Spinner /> : !cands.length ? <div className="empty">No lemma found for “{q}”. Try the Strong’s number.</div> : info && st && <>
        {cands.length > 1 && <div className="chips" style={{ marginBottom: 10 }}>{cands.map(i => <button key={i} className={'chip' + (i === sel ? ' on' : '')} style={i === sel ? { background: 'var(--primary-soft)', color: 'var(--primary)' } : undefined} onClick={() => { setSel(i); setBook(null); }}>{ctx.data.lemmas[i].l} {ctx.data.lemmas[i].s}</button>)}</div>}
        <h2 style={{ margin: '0 0 2px', fontFamily: 'var(--font-read)' }} dir={ctx.lang === 'heb' ? 'rtl' : 'ltr'}>{info.lemma.l}</h2>
        <div style={{ color: 'var(--muted)' }}>{info.lex?.t} {info.lemma.s && <span className="pill">{info.lemma.s}</span>} · {st.occ.length.toLocaleString()} occurrences in {ctx.lang === 'grc' ? 'the New Testament' : 'the Hebrew Bible'}</div>
        {info.lex && <div style={{ margin: '10px 0', maxWidth: 760 }}><p style={{ margin: '4px 0' }}><b>{shortGloss(info.lex)}</b></p>{info.lex.d && <p style={{ margin: '4px 0' }}>{info.lex.d.replace(/[{}]/g, '')}</p>}{info.lex.v && <p style={{ margin: '4px 0', color: 'var(--muted)' }}>Derivation: {info.lex.v}</p>}{info.lex.k && <p style={{ margin: '4px 0', color: 'var(--muted)' }}>KJV: {info.lex.k}</p>}</div>}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, margin: '14px 0' }}>
          <div style={{ flex: '1 1 320px', minWidth: 280 }}><h3 style={{ margin: '0 0 6px' }}>By book <small style={{ color: 'var(--muted)', fontWeight: 400 }}>(click to filter)</small></h3><HBar items={bookItems(st.byBook)} active={book} onPick={k => { setBook(k || null); setShown(40); }} /></div>
          <div style={{ flex: '1 1 320px', minWidth: 280 }}><h3 style={{ margin: '0 0 6px' }}>Parsing distribution</h3><HBar items={parses} /></div></div>
        <h3 style={{ margin: '0 0 6px' }}>Forms</h3>
        <table className="cmp" style={{ maxWidth: 760 }}><thead><tr><th>Form</th><th>Parsing</th><th>Count</th></tr></thead><tbody>{st.forms.slice(0, 15).map((f, i) => <tr key={i}><td dir={ctx.lang === 'heb' ? 'rtl' : 'ltr'}>{f.form}</td><td style={{ fontFamily: 'var(--font-ui)', fontSize: 12 }}>{decode(ctx.lang, f.morph).text}</td><td>{f.n}</td></tr>)}</tbody></table>
        <h3 style={{ margin: '18px 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>Occurrences{book && <> in {bookById(book)?.name} <button className="tbtn" onClick={() => setBook(null)}>show all</button></>} <span className="pill">{occ.length}</span><span style={{ flex: 1 }} /><button className="btn ghost sm" onClick={exportCsv}><Download size={13} style={{ verticalAlign: -2 }} /> CSV</button></h3>
        <table className="cmp"><tbody>{occ.slice(0, shown).map((o, i) => { const k = kwic(o); const h = ctx.lang === 'heb'; return <tr key={i}><td style={{ whiteSpace: 'nowrap', fontFamily: 'var(--font-ui)' }}><a onClick={() => openBible({ book: o.book, ch: o.ch, v: o.v }, origId(ctx.lang))}>{fmtRef({ book: o.book, ch: o.ch, v: o.v })}</a></td>
          <td dir={h ? 'rtl' : 'ltr'} style={{ textAlign: h ? 'left' : 'right', color: 'var(--muted)' }}>{k.left}</td><td dir={h ? 'rtl' : 'ltr'} style={{ fontWeight: 700, color: 'var(--primary)', textAlign: 'center' }}>{k.mid}</td><td dir={h ? 'rtl' : 'ltr'} style={{ color: 'var(--muted)' }}>{k.right}</td></tr>; })}</tbody></table>
        {occ.length > shown && <p><button className="btn ghost sm" onClick={() => setShown(n => n + 100)}>Show more</button></p>}</>}
    </div></>;
}

function EnglishStudy({ word }: { word: string }) {
  const [res, setRes] = useState<{ total: number; per: [string, number][]; samples: { ref: string; t: string }[] } | null>(null);
  useEffect(() => { if (!word) return setRes(null); loadBible('kjv').then(b => { const re = new RegExp(`(?<![\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'giu'); const per: [string, number][] = []; let total = 0; const samples: { ref: string; t: string }[] = [];
    for (const bk of Object.keys(b.books)) { let n = 0; b.books[bk].forEach((vs, c) => vs.forEach((raw, v) => { const t = plain(raw); const m = t.match(re); if (m) { n += m.length; if (samples.length < 12) samples.push({ ref: fmtRef({ book: bk, ch: c + 1, v: v + 1 }), t }); } })); if (n) per.push([bookById(bk)?.name ?? bk, n]); total += n; }
    setRes({ total, per, samples }); }); }, [word]);
  if (!word) return <p style={{ color: 'var(--muted)' }}>Type an English word such as “grace” to count its occurrences in the KJV.</p>;
  if (!res) return <Spinner />;
  return <><h2>“{word}” — {res.total.toLocaleString()} occurrences (KJV)</h2><HBar items={res.per.map(([k, v]) => ({ key: k, label: k, value: v }))} />{res.samples.map(x => <p key={x.ref}><b>{x.ref}</b> {x.t}</p>)}</>;
}
