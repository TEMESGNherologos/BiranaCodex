import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, MoreVertical, Keyboard, Search as SearchIcon } from 'lucide-react';
import { useStore, type Tab } from '../store';
import { LIBRARY, BIBLES } from '../data/catalog';
import { loadBible, loadFactbook, loadJFB, parseRef, fmtRef, plain, booksSync, type Ref, type Factbook } from '../lib/data';
import { parseQuery, evalNode, highlight, type Span } from '../lib/search';
import { PopButton, Spinner, Cover } from '../components/common';
import { HBar, bookItems, downloadCSV } from '../orig/ui';
import { openBible, openFactbook, openResource } from '../lib/open';
import OrigResults from '../orig/OrigResults';
import ScriptKeyboard from '../orig/ScriptKeyboard';
import { ORIG_KEYS } from '../orig/engine';

const OPS: [string, string[]][] = [
  ['Either one word or another:', ['Christ OR Jesus']], ['Both words:', ['Christ AND Jesus', 'Christ Jesus']], ['One word, but not the other:', ['Christ NOT Jesus']],
  ['One word before another:', ['Christ BEFORE Jesus']], ['One word after another:', ['Christ AFTER Jesus']],
  ['One word near to another:', ['Christ NEAR Jesus', 'Christ WITHIN 2 WORDS Jesus', 'Christ WITHIN 10 CHARS Jesus']] ];
const KEYS: [string, string[]][] = [['Bible references:', ['bible:"John 3:16"', 'evangelism NEAR bible:"John 3"']], ['Find any reference to verses within John 3, or the chapter as a whole:', ['bible:"John 3"']], ['Find an exact reference to John chapter 3:', ['bible:="John 3"']]];

interface BibleHit { ref: Ref & { v: number }; text: string; spans: Span[] }
async function searchBible(q: string, bibleId: string): Promise<{ hits: BibleHit[]; total: number; ref?: Ref; error?: string; byBook?: Map<string, number> }> {
  const parsed = parseQuery(q); const data = await loadBible(bibleId); const books = booksSync(); const hits: BibleHit[] = []; let total = 0; const byBook = new Map<string, number>();
  if (parsed.error) return { hits, total, error: parsed.error };
  const refQ = parsed.bibleRef ? parseRef(parsed.bibleRef) : null;
  if (!parsed.ast && refQ) return { hits, total, ref: refQ };
  if (!parsed.ast) return { hits, total };
  for (const b of books) {
    if (refQ && b.id !== refQ.book) continue;
    const chs = data.books[b.id]; if (!chs) continue;
    for (let c = 0; c < chs.length; c++) { if (refQ && refQ.ch && c + 1 !== refQ.ch) continue;
      const vs = chs[c];
      for (let v = 0; v < vs.length; v++) { const text = plain(vs[v]); const m = evalNode(parsed.ast, text); if (m) { total++; byBook.set(b.id, (byBook.get(b.id) ?? 0) + 1); if (hits.length < 400) hits.push({ ref: { book: b.id, ch: c + 1, v: v + 1 }, text, spans: m }); } } }
  }
  return { hits, total, byBook };
}

export default function SearchPanel({ tab }: { tab: Tab }) {
  const s = useStore(); const p = tab.props;
  const patch = (x: Record<string, any>) => s.updateTab(tab.id, t => ({ props: { ...t.props, ...x } }));
  const [text, setText] = useState<string>(p.q ?? ''); useEffect(() => { setText(p.q ?? ''); }, [p.q]);
  const mode: 'All' | 'Bible' | 'Books' | 'Original' = p.mode ?? 'All'; const run: string = p.run ?? ''; const hist: string[] = p.hist ?? []; const hi: number = p.hi ?? hist.length - 1;
  const submit = (q: string) => { const h = [...hist.slice(0, hi + 1), q].filter((x, i, a) => x && a[i - 1] !== x); patch({ q, run: q, hist: h, hi: h.length - 1 }); };
  const [shown, setShown] = useState(40);
  useEffect(() => setShown(40), [run, mode]);

  return <>
    <div className="ptool" style={{ padding: 0 }}>
      <div className="seg" role="tablist" style={{ padding: '0 4px' }}>{(['All', 'Bible', 'Books', 'Original'] as const).map(m => <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? 'on' : ''} onClick={() => patch({ mode: m })}>{m}</button>)}
        <PopButton className="tbtn" label={<>More<ChevronDown size={12} /></>} items={close => <><button onClick={() => { close(); patch({ mode: 'Books' }); }}>Dictionary & commentary</button><button onClick={() => { close(); s.say('Factbook results are included under “All”.'); }}>Factbook</button></>} /></div>
      <span style={{ flex: 1 }} />
      <button className="tbtn" aria-label="Back" disabled={hi <= 0} onClick={() => { patch({ hi: hi - 1, q: hist[hi - 1], run: hist[hi - 1] }); }}><ChevronLeft size={16} /></button>
      <PopButton icon={<ChevronRight size={16} />} title="Search history" items={close => <>{hist.slice().reverse().map((h, i) => <button key={i} onClick={() => { close(); submit(h); }}>{h}</button>)}{!hist.length && <div className="empty">No history</div>}</>} />
      <PopButton icon={<MoreVertical size={16} />} title="Panel options" items={close => <><div className="mh">Search Bible text in</div>{BIBLES.map(b => <button key={b.id} onClick={() => { close(); patch({ bible: b.id }); }}>{p.bible === b.id ? '✓ ' : '   '}{b.abbr}<small>{b.language}</small></button>)}<hr /><button onClick={() => { close(); patch({ hist: [], hi: -1 }); }}>Clear history</button></>} />
    </div>
    <form className="qbar" role="search" onSubmit={e => { e.preventDefault(); if (text.trim()) submit(text.trim()); }}>
      <SearchIcon size={15} color="var(--faint)" /><input aria-label="Search query" autoFocus placeholder={mode === 'Original' ? 'lemma:ἀγαπάω  strongs:G26  morph:V-?AAI*' : `Search ${mode === 'All' ? 'everything' : mode === 'Bible' ? p.bible?.toUpperCase() : 'your books'}`} value={text} onChange={e => setText(e.target.value)} />
      {text && <button type="button" className="icon-btn" aria-label="Clear" onClick={() => { setText(''); patch({ q: '', run: '' }); }}>✕</button>}{mode === 'Original' ? <ScriptKeyboard onInsert={c => setText(t => t + c)} /> : <Keyboard size={15} color="var(--faint)" />}</form>
    <div className="search-body">{!run ? <Help onPick={q => { setText(q); submit(q); }} /> : (mode === 'Original' || ORIG_KEYS.test(run)) ? <OrigResults q={run} shown={shown} more={() => setShown(n => n + 60)} /> : <Results q={run} mode={mode} bible={p.bible ?? 'kjv'} shown={shown} more={() => setShown(n => n + 60)} toBible={() => patch({ mode: 'Bible' })} />}</div>
  </>;
}

function Help({ onPick }: { onPick: (q: string) => void }) {
  const [open, setOpen] = useState<Record<string, boolean>>({ a: true, b: true, o: true, c: true });
  const Sec = ({ k, title, children }: { k: string; title: string; children: React.ReactNode }) => <section className="sec"><button className="h" aria-expanded={open[k]} onClick={() => setOpen(o => ({ ...o, [k]: !o[k] }))}>{open[k] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}{title}</button>{open[k] && children}</section>;
  const Chips = ({ list }: { list: string[] }) => <>{list.map(c => <button key={c} className="code" onClick={() => onPick(c)}>{c}</button>)}</>;
  return <>
    <div className="help-card"><p>If you type two words (e.g. <b>love neighbor</b>), the search will find articles that contain both of these words.</p><p>To search for either word, use <b>love OR neighbor</b>.</p><p>Put exact phrases in quotes: <b>"son of man"</b>.</p>
      <p>An asterisk represents any number of characters in a word, e.g. <b>Christ*</b> matches Christ, Christian, Christlike</p><p>A question-mark represents a single character in a word, e.g. <b>s?n</b> matches sin, son and sun</p><p>Search for Bible references like this: <b>bible:"Jn 3:16"</b>.</p></div>
    <Sec k="a" title="Basic operators">{OPS.map(([l, c]) => <div key={l} className="line"><span>{l}</span><Chips list={c} /></div>)}</Sec>
    <Sec k="b" title="Search keywords">{KEYS.map(([l, c]) => <div key={l} className="line"><span>{l}</span><Chips list={c} /></div>)}</Sec>
    <Sec k="o" title="Original-language search (Greek NT & Hebrew OT)">
      <div className="line"><span>By lemma or Strong’s number:</span><Chips list={['lemma:ἀγαπάω', 'lemma:agapao', 'strongs:G26', 'strongs:H430', 'lemma:אלהים']} /></div>
      <div className="line"><span>By parsing (<code>?</code> = any character, <code>*</code> = any run):</span><Chips list={['morph:V-?AAI*', 'morph:N-----GSM-', 'morph:Vqp3ms', 'pos:V']} /></div>
      <div className="line"><span>Combined on one word, or several words in one verse:</span><Chips list={['lemma:λέγω morph:V-?AAI*', 'lemma:θεός lemma:ἀγαπάω', 'strongs:H430 strongs:H1254 morph:Vqp3ms']} /></div>
      <div className="line" style={{ color: 'var(--muted)' }}>Keywords of different kinds describe the <i>same word</i>; repeating a kind starts a <i>new word</i> that must appear in the same verse.</div></Sec>
    <Sec k="c" title="Additional help"><div className="line" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><a onClick={() => useStore.getState().openTab({ kind: 'help', title: 'Help', props: { key: 'help' } })}>Help Manual</a><span style={{ color: 'var(--muted)' }}>Operators are evaluated left to right; <code>WITHIN n WORDS|CHARS</code> measures the gap between matches.</span></div></Sec>
  </>;
}

function Hl({ text, spans }: { text: string; spans: Span[] }) { return <>{highlight(text, spans).map((x, i) => x.hit ? <mark key={i}>{x.t}</mark> : <span key={i}>{x.t}</span>)}</>; }

function Results({ q, mode, bible, shown, more, toBible }: { q: string; mode: string; bible: string; shown: number; more: () => void; toBible: () => void }) {
  const [state, setState] = useState<{ bible?: Awaited<ReturnType<typeof searchBible>>; books?: any; fb?: any; busy: boolean }>({ busy: true });
  useEffect(() => { let live = true; setState({ busy: true }); (async () => {
    const out: any = { busy: false };
    if (mode !== 'Books') out.bible = await searchBible(q, bible);
    if (mode !== 'Bible') {
      const k = q.toLowerCase().replace(/bible:\s*=?\s*"[^"]*"/g, '').trim(); const parsed = parseQuery(q);
      const fb = await loadFactbook(); const jfb = await loadJFB();
      const lib = LIBRARY.filter(r => k && (r.title + ' ' + r.authors.join(' ')).toLowerCase().includes(k)).slice(0, 12);
      const dict: { id: string; t: string; snip: string; spans: Span[] }[] = [];
      if (parsed.ast) for (const [id, t] of Object.entries(fb.easton)) { const body = plain(t.x ?? ''); const inTitle = t.t?.toLowerCase().includes(k); const m = evalNode(parsed.ast, body); if (inTitle || m) { dict.push({ id, t: t.t, snip: body.slice(0, 200), spans: m ? m.filter(x => x.e < 200) : [] }); if (dict.length >= 120) break; } }
      const people = fb.people.filter(x => x.n.toLowerCase().includes(k) || x.ac?.some(a => a.toLowerCase().includes(k))).slice(0, 12);
      const places = fb.places.filter(x => x.n.toLowerCase().includes(k)).slice(0, 10);
      const comm: { ch: string; text: string; spans: Span[] }[] = []; if (parsed.ast) for (const sec of jfb.sections) for (const para of sec.paras) { const m = evalNode(parsed.ast, para); if (m) comm.push({ ch: `${sec.book} ${sec.chapter}`, text: para.slice(0, 260), spans: m.filter(x => x.e < 260) }); }
      out.books = { lib, dict, comm: comm.slice(0, 40) }; out.fb = { people, places };
    }
    if (live) setState(out);
  })().catch(e => live && setState({ busy: false, bible: { hits: [], total: 0, error: String(e) } })); return () => { live = false; }; }, [q, mode, bible]);
  if (state.busy) return <Spinner />;
  const b = state.bible; const bk = state.books; const fb = state.fb;
  const BibleBlock = ({ limit }: { limit: number }) => b ? <>
    <div className="res-head"><Cover r={{ abbr: bible.toUpperCase(), title: bible, color: '#7a4b1f' }} />{b.total.toLocaleString()} verse{b.total === 1 ? '' : 's'} in {bible.toUpperCase()}{b.error && <span style={{ color: 'var(--danger)' }}>{b.error}</span>}</div>
    {b.total > 0 && b.byBook && mode !== 'All' && <div style={{ padding: '8px 14px', maxHeight: 200, overflow: 'auto', borderBottom: '1px solid var(--line)' }}><HBar items={bookItems(b.byBook)} />
      <button className="tbtn" onClick={() => downloadCSV('bible-search.csv', [['Reference', 'Text'], ...b.hits.map(h => [fmtRef(h.ref), h.text])])}>Export CSV</button></div>}
    {b.ref && <button className="res" onClick={() => openBible(b.ref!, bible)}><span className="rf">{fmtRef(b.ref)}</span> Open passage</button>}
    {b.hits.slice(0, limit).map((h, i) => <button key={i} className="res" onClick={() => openBible(h.ref, bible)}><span className="rf">{fmtRef(h.ref)}</span><span className="tx"><Hl text={h.text} spans={h.spans} /></span></button>)}
    {b.hits.length > limit && <div style={{ padding: 10 }}>{mode === 'All' ? <button className="btn ghost sm" onClick={toBible}>See all {b.total.toLocaleString()} verses</button> : <button className="btn ghost sm" onClick={more}>Show more</button>}</div>}
    {!b.total && !b.ref && !b.error && <div className="empty">No Bible verses match.</div>}</> : null;
  const BooksBlock = ({ limit }: { limit: number }) => bk ? <>
    {bk.lib.length > 0 && <><div className="res-head">Library ({bk.lib.length})</div>{bk.lib.map((r: any) => <button key={r.id} className="res" onClick={() => openResource(r.id)} style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Cover r={r} /><span><b>{r.title}</b><br /><small style={{ color: 'var(--muted)' }}>{r.type}</small></span></button>)}</>}
    {bk.dict.length > 0 && <><div className="res-head">Easton’s Bible Dictionary ({bk.dict.length}{bk.dict.length >= 120 ? '+' : ''})</div>{bk.dict.slice(0, limit).map((d: any) => <button key={d.id} className="res" onClick={() => openFactbook({ type: 'term', id: d.id })}><span className="rf">{d.t}</span><span className="tx"><Hl text={d.snip} spans={d.spans} />…</span></button>)}</>}
    {bk.comm.length > 0 && <><div className="res-head">Commentary (JFB sample)</div>{bk.comm.slice(0, limit).map((c: any, i: number) => <button key={i} className="res" onClick={() => openBible({ book: 'John', ch: parseInt(c.ch.split(' ')[1]) || 1 }, 'jfb')}><span className="rf">{c.ch}</span><span className="tx"><Hl text={c.text} spans={c.spans} />…</span></button>)}</>}
    {!bk.lib.length && !bk.dict.length && !bk.comm.length && <div className="empty">Nothing in your books matches.</div>}</> : null;
  return <>
    {mode === 'Bible' && <BibleBlock limit={shown} />}
    {mode === 'Books' && <BooksBlock limit={shown} />}
    {mode === 'All' && <>
      {fb && (fb.people.length > 0 || fb.places.length > 0) && <><div className="res-head">Factbook</div><div className="chips" style={{ padding: '8px 14px' }}>{fb.people.map((x: any) => <button key={x.i} className="chip" onClick={() => openFactbook({ type: 'person', id: x.i })}>{x.n}</button>)}{fb.places.map((x: any) => <button key={x.i} className="chip" onClick={() => openFactbook({ type: 'place', id: x.i })}>📍 {x.n}</button>)}</div></>}
      <BibleBlock limit={Math.min(shown, 8)} /><BooksBlock limit={6} /></>}
  </>;
}
