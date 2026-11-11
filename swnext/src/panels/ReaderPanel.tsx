import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Menu as MenuIcon, History, Lightbulb, Info, ChevronDown, ChevronUp, Copy, Star, Link2, Minus, Plus, Spline, MessageSquarePlus } from 'lucide-react';
import { useStore, type Tab } from '../store';
import { resourceById, BIBLES, type Resource } from '../data/catalog';
import { loadBible, loadFactbook, loadXref, loadJFB, loadBooks, parseRef, fmtRef, fmtVid, fromVid, vid, stepRef, richSegments, plain, eastonSegments, booksSync, bookById, yearLabel, type Ref, type Factbook } from '../lib/data';
import { useAsync, PopButton, Cover, Spinner } from '../components/common';
import { openBible, openFactbook, openSearch, openPanel, openResource, startStudy } from '../lib/open';
import { commentedVerses, commentsFor, useSimpleNotes } from '../editors/storage/simple-notes-store';
import { CommentDock, type CommentAnchor } from '../editors/CommentDock';
import { loadCtx, type Ctx } from '../orig/engine';
import { loadFathers, loadFatherAuthors, fathersFor, loadGloss, loadVariants } from '../lib/data';
import { citation, CITE_FORMATS } from '../lib/cite';
import { posKey } from '../orig/morph';
import WordCard from '../orig/WordCard';
import { shortGloss, lemmaEntry } from '../orig/engine';
import type { OWord } from '../lib/data';

export default function ReaderPanel({ tab }: { tab: Tab }) {
  const res = resourceById(tab.props.res)!;
  if (res.kind === 'dictionary') return <DictionaryReader tab={tab} res={res} />;
  return <TextReader tab={tab} res={res} />;
}

/* ================================================================ shared toolbar */
const TOOLS = ['Home', 'Search', 'Notes', 'Formatting', 'View', 'Tools', 'Share'] as const;
function Toolbar({ tab, res, children, row2, onRef }: { tab: Tab; res: Resource; children?: React.ReactNode; row2: React.ReactNode; onRef: (r: Ref) => void }) {
  const s = useStore(); const p = tab.props; const [text, setText] = useState(''); const [open, setOpen] = useState(true);
  const ref: Ref | undefined = p.ref;
  useEffect(() => { setText(ref ? fmtRef(ref) : ''); }, [ref?.book, ref?.ch, ref?.v]); // eslint-disable-line
  const tool = p.tool ?? 'Home';
  const hist: Ref[] = p.hist ?? []; const hi: number = p.hi ?? hist.length - 1;
  return <>
    <div className="ptool">
      <button className="tbtn" aria-label="Back" disabled={hi <= 0} onClick={() => { s.updateTab(tab.id, { props: { ...p, hi: hi - 1 } }); onRef(hist[hi - 1]); }}><ChevronLeft size={16} /></button>
      <PopButton className="tbtn" icon={<Cover r={res} />} label={<><b>{res.abbr}</b><ChevronDown size={13} /></>} title="Switch resource"
        items={close => <>{(res.kind === 'bible' ? BIBLES : [res]).map(b => <button key={b.id} onClick={() => { close(); openBible(ref ?? s.lastRef, b.id); }}><Cover r={b} />{b.title}<small>{b.language}</small></button>)}</>} />
      {children ?? <input className="field" style={{ width: 150 }} placeholder="Reference" aria-label="Reference" value={text} onChange={e => setText(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { const r = parseRef(text); if (r) onRef(r); else s.say('Not a recognised reference'); } }} />}
      <div className="ptabs" role="tablist">{open && TOOLS.map(t => <button key={t} role="tab" aria-selected={tool === t} className={tool === t ? 'on' : ''} onClick={() => s.updateTab(tab.id, { props: { ...p, tool: t } })}>{t}</button>)}
        <button aria-label={open ? 'Collapse toolbar' : 'Expand toolbar'} onClick={() => setOpen(o => !o)}>{open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</button></div>
    </div>
    {open && <div className="ptool second">{row2}</div>}
  </>;
}

/* ================================================================ Bible / original-language text */
function TextReader({ tab, res }: { tab: Tab; res: Resource }) {
  const s = useStore(); const p = tab.props; const isBible = res.kind === 'bible';
  const patch = useCallback((x: Record<string, any>) => s.updateTab(tab.id, t => ({ props: { ...t.props, ...x } })), [tab.id]); // eslint-disable-line
  const bible = useAsync(() => isBible ? loadBible(res.id) : Promise.resolve(null), [res.id]);
  const jfb = useAsync(() => res.kind === 'commentary' ? loadJFB() : Promise.resolve(null), [res.id]);
  const fb = useAsync(loadFactbook, []);
  const allComments = useSimpleNotes(n => n.notes);
  const chapterKey = `${res.id}:${(p.ref ?? s.lastRef).book}.${(p.ref ?? s.lastRef).ch}`;
  const chapterNotes = useMemo(() => commentsFor(allComments, chapterKey).length, [allComments, chapterKey]);
  const verseMarks = useMemo(() => commentedVerses(allComments, chapterKey), [allComments, chapterKey]);
  const orig = useAsync(() => res.tagged ? loadCtx(res.tagged) : Promise.resolve(null), [res.id]);
  const gl = useAsync(() => res.tagged ? loadGloss(res.id as 'sblgnt' | 'oshb').catch(() => null) : Promise.resolve(null), [res.id]);
  const [word, setWord] = useState<OWord | null>(null); const [wordGloss, setWordGloss] = useState<string | undefined>(); const [tip, setTip] = useState<{ x: number; y: number; w: OWord; g?: string } | null>(null);
  const ref: Ref = p.ref ?? s.lastRef;
  const scroller = useRef<HTMLDivElement>(null); const internal = useRef('');
  const [win, setWin] = useState({ start: { book: ref.book, ch: ref.ch }, count: 2 });
  const [sel, setSel] = useState<number[]>([]); const [findQ, setFindQ] = useState(''); const [dock, setDock] = useState<CommentAnchor | null>(null);
  const fontSize = p.fontSize ?? s.settings.fontSize;

  const go = useCallback((r: Ref, fromScroll = false) => {
    const key = `${r.book}.${r.ch}.${r.v ?? ''}`;
    if (fromScroll) internal.current = key;
    const hist: Ref[] = [...(p.hist ?? []).slice(0, (p.hi ?? (p.hist?.length ?? 1) - 1) + 1)];
    const last = hist[hist.length - 1];
    const newHist = !fromScroll && (!last || last.book !== r.book || last.ch !== r.ch || last.v !== r.v) ? [...hist, r] : hist;
    patch({ ref: r, hist: newHist, hi: newHist.length - 1 });
    if (p.link) s.setLink(p.link, r); else s.setLink('__', r);
  }, [p.hist, p.hi, p.link]); // eslint-disable-line

  // follow the link set when another panel moves
  const linked = p.link ? s.linkSets[p.link] : undefined;
  useEffect(() => { if (linked && (linked.book !== ref.book || linked.ch !== ref.ch || linked.v !== ref.v)) patch({ ref: linked }); }, [linked?.book, linked?.ch, linked?.v]); // eslint-disable-line
  // external navigation -> reset window & scroll
  useEffect(() => {
    const key = `${ref.book}.${ref.ch}.${ref.v ?? ''}`;
    if (internal.current === key) { internal.current = ''; return; }
    setWin({ start: { book: ref.book, ch: ref.ch }, count: 2 });
    setTimeout(() => { const el = scroller.current?.querySelector<HTMLElement>(ref.v ? `[data-v="${ref.book}.${ref.ch}.${ref.v}"]` : `[data-c="${ref.book}.${ref.ch}"]`); if (el && scroller.current) scroller.current.scrollTop = el.offsetTop - 16; else if (scroller.current) scroller.current.scrollTop = 0; }, 30);
  }, [ref.book, ref.ch, ref.v]); // eslint-disable-line

  const chapters = useMemo(() => { const out: { book: string; ch: number }[] = []; let c: Ref = win.start; for (let i = 0; i < win.count; i++) { out.push({ book: c.book, ch: c.ch }); const n = stepRef(c, 1); if (n.book === c.book && n.ch === c.ch) break; c = n; } return out; }, [win]);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = bottom.current; if (!el || !scroller.current) return; const io = new IntersectionObserver(e => e[0].isIntersecting && setWin(w => w.count < 12 ? { ...w, count: w.count + 1 } : w), { root: scroller.current, rootMargin: '300px' }); io.observe(el); return () => io.disconnect(); }, [chapters.length, bible.data]);
  const onScroll = () => { const sc = scroller.current; if (!sc) return; const heads = sc.querySelectorAll<HTMLElement>('[data-c]'); let cur: HTMLElement | null = null; heads.forEach(h => { if (h.offsetTop - 60 <= sc.scrollTop) cur = h; }); if (cur) { const [b, c] = (cur as HTMLElement).dataset.c!.split('.'); if (b !== ref.book || +c !== ref.ch) go({ book: b, ch: +c }, true); } };

  const toggleSel = (v: number) => setSel(x => x.includes(v) ? x.filter(i => i !== v) : [...x, v].sort((a, b) => a - b));
  const selRefText = sel.length ? `${fmtRef({ book: ref.book, ch: ref.ch, v: sel[0], v2: sel.length > 1 ? sel[sel.length - 1] : undefined })}` : '';
  const verseText = (b: string, c: number, v: number) => plain(bible.data?.books[b]?.[c - 1]?.[v - 1] ?? '');
  const copy = (withRef = true) => { const t = sel.map(v => verseText(ref.book, ref.ch, v)).join(' '); navigator.clipboard?.writeText(withRef ? `“${t}” — ${selRefText} (${res.abbr})` : t); s.say('Copied'); };
  const openComment = (verse?: number, verseEnd?: number, quote?: string) => setDock({
    anchorKey: `${res.id}:${ref.book}.${ref.ch}`, resId: res.id,
    label: verse ? fmtRef({ book: ref.book, ch: ref.ch, v: verse, v2: verseEnd && verseEnd !== verse ? verseEnd : undefined }) : (res.kind === 'bible' ? fmtRef(ref) : `${res.abbr} · ${fmtRef(ref)}`),
    where: res.kind === 'bible' ? 'bible' : 'ebook',
    ref: { book: ref.book, ch: ref.ch, v: verse }, v2: verseEnd, quote,
  });

  const showSide = p.contents, showIns = p.insights, showInfo = p.info;
  const tool = p.tool ?? 'Home';
  const row2 = <>
    {tool === 'Home' && <>
      <button className={'tbtn' + (showSide ? ' on' : '')} aria-pressed={!!showSide} onClick={() => patch({ contents: !showSide })}><MenuIcon size={16} />Contents</button>
      <PopButton icon={<History size={16} />} title="Panel history" items={close => <>{(p.hist ?? []).slice().reverse().slice(0, 15).map((h: Ref, i: number) => <button key={i} onClick={() => { close(); go(h); }}>{fmtRef(h)}</button>)}{!(p.hist ?? []).length && <div className="empty">No history yet</div>}</>} />
      <PopButton label={<>{p.unit ?? 'Chapter'}<ChevronDown size={13} /></>} title="Step unit" items={close => <>{['Chapter', 'Book'].map(u => <button key={u} onClick={() => { close(); patch({ unit: u }); }}>{u}</button>)}</>} />
      <button className="tbtn" aria-label="Previous" onClick={() => go(stepRef(ref, -1, (p.unit ?? 'Chapter') === 'Book' ? 'book' : 'chapter'))}><ChevronLeft size={16} /></button>
      <button className="tbtn" aria-label="Next" onClick={() => go(stepRef(ref, 1, (p.unit ?? 'Chapter') === 'Book' ? 'book' : 'chapter'))}><ChevronRight size={16} /></button>
      <label className="tbtn" title="Link set: panels in the same set follow each other">Link <select className="sel" value={p.link ?? ''} onChange={e => patch({ link: e.target.value || undefined })}><option value="">None</option><option>A</option><option>B</option><option>C</option></select></label>
      <span style={{ flex: 1 }} />
      {isBible && <button className={'tbtn' + (showIns ? ' on' : '')} aria-pressed={!!showIns} onClick={() => patch({ insights: !showIns })}><Lightbulb size={16} />Insights</button>}
      <button className="tbtn" onClick={() => openComment(sel[0] ?? ref.v, sel.length > 1 ? sel[sel.length - 1] : undefined, sel.length ? sel.map(v => verseText(ref.book, ref.ch, v)).join(' ') : undefined)}><MessageSquarePlus size={16} />Comment{chapterNotes ? ` (${chapterNotes})` : ''}</button>
      <button className={'tbtn' + (showInfo ? ' on' : '')} aria-pressed={!!showInfo} onClick={() => patch({ info: !showInfo })}><Info size={16} />Info</button></>}
    {tool === 'Search' && <><input className="field" style={{ flex: 1, maxWidth: 360 }} placeholder={`Search in ${res.abbr}`} aria-label="Search this resource" value={findQ} onChange={e => setFindQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && findQ && openSearch(findQ, 'Bible')} /><button className="btn sm" onClick={() => findQ && openSearch(findQ, 'Bible')}>Search</button></>}
    {tool === 'Notes' && <><button className="tbtn" onClick={() => openComment(sel[0] ?? ref.v, sel.length > 1 ? sel[sel.length - 1] : undefined, sel.length ? sel.map(v => verseText(ref.book, ref.ch, v)).join(' ') : undefined)}><MessageSquarePlus size={16} />Comment on {sel.length ? selRefText : fmtRef(ref)}</button><span style={{ color: 'var(--muted)' }}>{chapterNotes} comment(s) on this chapter</span></>}
    {tool === 'Formatting' && <>
      <button className="tbtn" aria-label="Smaller text" onClick={() => patch({ fontSize: Math.max(12, fontSize - 1) })}><Minus size={14} />A</button><span>{fontSize}px</span>
      <button className="tbtn" aria-label="Larger text" onClick={() => patch({ fontSize: Math.min(30, fontSize + 1) })}><Plus size={14} />A</button>
      <label className="tbtn"><input type="checkbox" checked={s.settings.verseNumbers} onChange={e => s.setSettings({ verseNumbers: e.target.checked })} />Verse numbers</label>
      <label className="tbtn"><input type="checkbox" checked={s.settings.onePerLine} onChange={e => s.setSettings({ onePerLine: e.target.checked })} />One verse per line</label>
      {res.tagged && <><label className="tbtn"><input type="checkbox" checked={s.settings.morphColors} onChange={e => s.setSettings({ morphColors: e.target.checked })} />Morphology colours</label><label className="tbtn"><input type="checkbox" checked={s.settings.interlinear} onChange={e => s.setSettings({ interlinear: e.target.checked })} />Interlinear glosses</label></>}
      {res.id === 'kjv' && <label className="tbtn"><input type="checkbox" checked={s.settings.entityLinks} onChange={e => s.setSettings({ entityLinks: e.target.checked })} />Factbook links</label>}</>}
    {tool === 'View' && <>
      <button className={'tbtn' + (showSide ? ' on' : '')} onClick={() => patch({ contents: !showSide })}>Contents</button>
      {isBible && <button className={'tbtn' + (showIns ? ' on' : '')} onClick={() => patch({ insights: !showIns })}>Insights</button>}
      <button className="tbtn" onClick={() => { const other = BIBLES.find(b => b.id !== res.id && b.language === 'English')!; openBible(ref, other.id, { newTile: true }); }}>Open parallel in new group</button>
      <button className="tbtn" onClick={() => openPanel('compare', 'Compare Bibles', { ref })}>Compare versions</button></>}
    {tool === 'Tools' && <><button className="tbtn" disabled={!sel.length} onClick={() => copy(true)}><Copy size={15} />Copy verse(s)</button>
      <button className="tbtn" onClick={() => openPanel('passage', 'Passage Guide', { ref })}>Passage Guide</button>{isBible && <button className="tbtn" onClick={() => startStudy({ translation: res.id, book: ref.book, ch: ref.ch, v1: ref.v ?? 1, v2: ref.v2 ?? ref.v ?? (bible.data?.books[ref.book]?.[ref.ch - 1]?.length ?? 1) })}><Spline size={15} />Start study on {fmtRef(ref)}</button>}<button className="tbtn" onClick={() => s.toggleFav({ kind: 'ref', label: fmtRef(ref), data: ref })}><Star size={15} />Favorite {fmtRef(ref)}</button></>}
    {tool === 'Share' && <><button className="tbtn" onClick={() => { const u = `${location.origin}${location.pathname}#/${res.id}/${ref.book}.${ref.ch}${ref.v ? '.' + ref.v : ''}`; navigator.clipboard?.writeText(u); s.say('Link copied'); }}><Link2 size={15} />Copy link</button>
      <PopButton label={<>Copy citation<ChevronDown size={13} /></>} items={close => <><div className="mh">Citation style</div>{CITE_FORMATS.map(f => <button key={f} onClick={() => { close(); navigator.clipboard?.writeText(citation(res, ref, f)); s.say(`${f} citation copied`); }}>{f}<small>{citation(res, ref, f).slice(0, 38)}…</small></button>)}</>} /></>}
  </>;

  return <>
    <Toolbar tab={tab} res={res} row2={row2} onRef={r => go(r)} />
    {sel.length > 0 && <div className="ptool selbar" role="toolbar" aria-label="Selection actions"><b style={{ padding: '0 8px' }}>{selRefText}</b>
          <button className="tbtn" onClick={() => copy(true)}><Copy size={14} />Copy</button>
          <button className="tbtn" onClick={() => openComment(sel[0], sel.length > 1 ? sel[sel.length - 1] : undefined, sel.map(v => verseText(ref.book, ref.ch, v)).join(' '))}><MessageSquarePlus size={14} />Comment</button>
          <button className="tbtn" onClick={() => { s.toggleFav({ kind: 'ref', label: selRefText, data: { ...ref, v: sel[0] } }); }}><Star size={14} />Favorite</button>
          {isBible && <button className="tbtn" onClick={() => startStudy({ translation: res.id, book: ref.book, ch: ref.ch, v1: sel[0], v2: sel[sel.length - 1] })}><Spline size={14} />Start study</button>}
          <button className="tbtn" onClick={() => { patch({ insights: true }); }}><Lightbulb size={14} />Insights</button>
          <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center', margin: '0 4px' }} role="group" aria-label="Highlight">{['#fde68a', '#bbf7d0', '#bfdbfe', '#fbcfe8'].map(c => <button key={c} aria-label={`Highlight ${c}`} title="Highlight" style={{ width: 18, height: 18, borderRadius: 9, background: c, border: '1px solid var(--line2)' }} onClick={() => s.addHighlight({ book: ref.book, ch: ref.ch, v1: sel[0], v2: sel[sel.length - 1], color: c })} />)}<button className="tbtn" title="Remove highlight" onClick={() => s.clearHighlights(ref.book, ref.ch, sel[0], sel[sel.length - 1])}>⌫</button></span>
          <button className="tbtn" onClick={() => setSel([])}>✕</button></div>}
    <div className="reader">
      {showSide && res.id !== 'fathers' && <ContentsSide res={res} bible={bible.data} ref0={ref} onGo={r => go(r)} jfb={jfb.data} />}
      <div className="rd-text" ref={scroller} onScroll={onScroll} style={{ fontSize }}>
        {isBible && !bible.data && !bible.error && <Spinner />}
        {bible.error && <div className="empty">Could not load {res.title}. Run <code>npm run data:build</code>.</div>}
        {isBible && bible.data && <div className={'rd-wrap' + (res.dir === 'rtl' ? ' rtl' : '')} role="feed">
          {chapters[0] && (chapters[0].ch > 1 || chapters[0].book !== 'Gen') && <button className="btn ghost sm" style={{ marginBottom: 8 }} onClick={() => setWin(w => ({ start: stepRef(w.start, -1), count: w.count + 1 }))}>↑ Previous chapter</button>}
          {chapters.map(c => { const verses = bible.data!.books[c.book]?.[c.ch - 1];
            return <article key={c.book + c.ch} aria-label={`${bookById(c.book)?.name} ${c.ch}`}>
              <h2 className="chap" data-c={`${c.book}.${c.ch}`}>{bookById(c.book)?.name} {c.ch}</h2>
              {!verses?.length && <div className="empty">This translation has no text for this chapter.</div>}
              <p style={{ margin: 0 }}>{verses?.map((t, i) => <VerseView key={i} id={`${c.book}.${c.ch}.${i + 1}`} n={i + 1} text={t} hl={s.highlights.find(h => h.book === c.book && h.ch === c.ch && i + 1 >= h.v1 && i + 1 <= h.v2)?.color} words={orig.data ? orig.data.data.books[c.book]?.[c.ch - 1]?.[i] : undefined} ctx={orig.data} glosses={gl.data?.[c.book]?.[c.ch - 1]?.[i] ?? null} colors={s.settings.morphColors} interlinear={s.settings.interlinear} onTip={setTip} onWord={(w, g) => { setWord(w); setWordGloss(g); patch({ insights: true }); }} selected={c.book === ref.book && c.ch === ref.ch && sel.includes(i + 1)} marked={c.book === ref.book && c.ch === ref.ch && ref.v === i + 1}
                rich={res.id === 'kjv' && s.settings.entityLinks} showNum={s.settings.verseNumbers} line={s.settings.onePerLine} commented={c.book === ref.book && c.ch === ref.ch && verseMarks.includes(i + 1)} onComment={() => openComment(i + 1, undefined, verseText(c.book, c.ch, i + 1))} onNum={() => { if (c.book !== ref.book || c.ch !== ref.ch) go({ book: c.book, ch: c.ch, v: i + 1 }, true); toggleSel(i + 1); }} />)}</p>
            </article>; })}
          <div ref={bottom} style={{ height: 1 }} />
        </div>}
        {res.id === 'fathers' ? <FathersText ref0={ref} /> : res.kind === 'commentary' && <CommentaryText jfb={jfb.data} ref0={ref} />}
        {showInfo && <InfoBlock res={res} />}
      </div>
      {isBible && showIns && <InsightsSide res={res} bible={bible.data} fb={fb.data} ref0={ref} sel={sel} onGo={(r, rid) => openBible(r, rid ?? res.id)} word={word} wordGloss={wordGloss} ctx={orig.data} onClearWord={() => setWord(null)} onClose={() => patch({ insights: false })} />}
    </div>
    {dock && <CommentDock anchor={dock} onClose={() => setDock(null)} />}
    {tip && orig.data && <div className="wtip" style={{ left: Math.max(8, Math.min(tip.x, window.innerWidth - 310)), top: Math.min(tip.y + 6, window.innerHeight - 190) }}><WordCard ctx={orig.data} w={tip.w} gloss={tip.g} compact /></div>}
  </>;
}

function VerseView({ glosses, hl, id, n, text, selected, marked, rich, showNum, line, onNum, commented, onComment, words, ctx, colors, interlinear, onTip, onWord }: { glosses?: string[] | null; hl?: string; id: string; n: number; text: string; selected: boolean; marked: boolean; rich: boolean; showNum: boolean; line: boolean; onNum: () => void; commented?: boolean; onComment?: () => void; words?: OWord[]; ctx?: Ctx | null; colors?: boolean; interlinear?: boolean; onTip?: (t: { x: number; y: number; w: OWord; g?: string } | null) => void; onWord?: (w: OWord, g?: string) => void }) {
  const segs = rich ? richSegments(text) : [{ t: text }];
  return <span className={'v' + (selected ? ' sel' : '') + (line ? ' vline' : '')} data-v={id} style={hl ? { background: hl, color: '#222', outline: selected ? '2px solid var(--primary)' : undefined } : marked && !selected ? { background: 'var(--primary-soft)' } : undefined}>
    {showNum && <sup className="vn" role="button" tabIndex={0} aria-label={`Verse ${n}`} onClick={onNum} onKeyDown={e => e.key === 'Enter' && onNum()}>{n}</sup>}
    {commented && <sup className="vn-c" role="button" tabIndex={0} title="Open comment" aria-label={`Comment on verse ${n}`} onClick={e => { e.stopPropagation(); onComment?.(); }}>✎</sup>}
    {words && ctx ? words.map((w, i) => <span key={i} className={'ow' + (colors ? ' pos-' + posKey(ctx.lang, w[2]) : '') + (interlinear ? ' ow-il' : '')} tabIndex={0}
      onMouseEnter={e => { const r = e.currentTarget.getBoundingClientRect(); onTip?.({ x: r.left, y: r.bottom, w, g: glosses?.[i] ?? undefined }); }} onMouseLeave={() => onTip?.(null)} onClick={() => onWord?.(w, glosses?.[i] ?? undefined)} onKeyDown={e => e.key === 'Enter' && onWord?.(w, glosses?.[i] ?? undefined)}>
      <span className="ow-t">{w[0]}</span>{interlinear && <span className="ow-g">{(glosses?.[i] ?? shortGloss(lemmaEntry(ctx, w[1]).lex).split(',')[0]).replace(/\/\s*/g, ' ')}</span>}{' '}</span>) : segs.map((g, i) => g.kind ? <a key={i} className="ent" title={g.kind === 'p' ? 'Person — open in Factbook' : 'Place — open in Factbook'} onClick={() => openFactbook({ type: g.kind === 'p' ? 'person' : 'place', id: g.slug! })}>{g.t}</a> : g.i ? <i key={i}>{g.t}</i> : <span key={i}>{g.t}</span>)}{' '}
  </span>;
}

function ContentsSide({ res, bible, ref0, onGo, jfb }: { res: Resource; bible?: { books: Record<string, string[][]> } | null; ref0: Ref; onGo: (r: Ref) => void; jfb?: any }) {
  const [open, setOpen] = useState<string | null>(ref0.book); const books = booksSync();
  if (res.kind === 'commentary') return <aside className="rd-side" aria-label="Contents">{(jfb?.sections ?? []).map((x: any, i: number) => <button key={i} className="tree-row" onClick={() => onGo({ book: 'John', ch: parseInt(x.chapter) || 1 })}>{x.book} {x.chapter}</button>)}</aside>;
  return <aside className="rd-side" aria-label="Contents">{books.filter(b => !bible || bible.books[b.id]).map(b => <div key={b.id}>
    <button className={'tree-row' + (b.id === ref0.book ? ' on' : '')} aria-expanded={open === b.id} onClick={() => setOpen(open === b.id ? null : b.id)}>{open === b.id ? <ChevronDown size={13} /> : <ChevronRight size={13} />}{b.name}</button>
    {open === b.id && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, padding: '2px 8px 8px 24px' }}>{Array.from({ length: b.ch }, (_, i) => i + 1).map(c => <button key={c} className={'tbtn' + (b.id === ref0.book && c === ref0.ch ? ' on' : '')} style={{ minWidth: 28, padding: '2px 4px', justifyContent: 'center' }} onClick={() => onGo({ book: b.id, ch: c })}>{c}</button>)}</div>}
  </div>)}</aside>;
}

function InfoBlock({ res }: { res: Resource }) {
  return <div className="rd-wrap" style={{ fontFamily: 'var(--font-ui)', fontSize: 14, borderTop: '1px solid var(--line)', marginTop: 20, paddingTop: 16 }}>
    <h3>{res.title}</h3><dl className="kv"><dt>Abbreviation</dt><dd>{res.abbr}</dd><dt>Language</dt><dd>{res.language}</dd>{res.year && <><dt>Year</dt><dd>{res.year}</dd></>}<dt>License</dt><dd>{res.license}</dd><dt>Source</dt><dd>{res.source}</dd></dl>{res.description && <p>{res.description}</p>}</div>;
}

/* ================================================================ Insights sidebar */
function InsightsSide({ res, bible, fb, ref0, sel, onGo, onClose, word, wordGloss, ctx, onClearWord }: { wordGloss?: string; word?: OWord | null; ctx?: Ctx | null; onClearWord?: () => void; res: Resource; bible?: { books: Record<string, string[][]> } | null; fb?: Factbook; ref0: Ref; sel: number[]; onGo: (r: Ref, res?: string) => void; onClose: () => void }) {
  const [crumb, setCrumb] = useState<'book' | 'ref'>('ref'); const xref = useAsync(loadXref, []);
  const v = sel[0] ?? ref0.v; const b = bookById(ref0.book)!;
  const ids = v ? [vid({ book: ref0.book, ch: ref0.ch, v })] : (bible?.books[ref0.book]?.[ref0.ch - 1] ?? []).map((_, i) => vid({ book: ref0.book, ch: ref0.ch, v: i + 1 }));
  const ents = useMemo(() => { if (!fb) return null; const p = new Map<string, number>(), l = new Map<string, number>(), e = new Map<string, number>(); ids.forEach(i => { const x = fb.byVerse.get(i); x?.p.forEach(k => p.set(k, (p.get(k) ?? 0) + 1)); x?.l.forEach(k => l.set(k, (l.get(k) ?? 0) + 1)); x?.e.forEach(k => e.set(k, (e.get(k) ?? 0) + 1)); }); return { p: [...p.keys()].slice(0, 12), l: [...l.keys()].slice(0, 10), e: [...e.keys()].slice(0, 6) }; }, [fb, ref0.book, ref0.ch, v, bible]); // eslint-disable-line
  const xrefs = v && xref.data ? (xref.data[String(ids[0])] ?? []).slice(0, 8) : [];
  const fa = useAsync(() => loadFathers(ref0.book).catch(() => ({} as Record<string, any>)), [ref0.book]); const authors = useAsync(loadFatherAuthors, []); const [moreF, setMoreF] = useState(false);
  const va = useAsync(() => bookById(ref0.book)?.ot === false ? loadVariants().catch(() => null) : Promise.resolve(null), [ref0.book]);
  const vRows = useMemo(() => { const m = va.data?.[ref0.book]; if (!m) return []; return Object.entries(m).filter(([k]) => { const [c, vv] = k.split(':').map(Number); return c === ref0.ch && (!v || vv === v); }).flatMap(([k, rows]) => rows.map(r => ({ k, r }))); }, [va.data, ref0.book, ref0.ch, v]);
  const fEntries = useMemo(() => fa.data ? fathersFor(fa.data, ref0.ch, v) : [], [fa.data, ref0.ch, v]);
  const terms = useMemo(() => { if (!fb || !ents) return []; const out: { id: string; t: string }[] = []; ents.p.slice(0, 8).forEach(k => fb.P.get(k)?.e?.forEach(id => fb.easton[id] && out.push({ id, t: fb.easton[id].t }))); ents.l.slice(0, 6).forEach(k => fb.L.get(k)?.e?.forEach(id => fb.easton[id] && out.push({ id, t: fb.easton[id].t }))); return out.filter((x, i, a) => a.findIndex(y => y.id === x.id) === i).slice(0, 8); }, [fb, ents]);
  return <aside className="rd-side right" aria-label="Insights"><div style={{ display: 'flex', alignItems: 'center', padding: '6px 10px', fontWeight: 700 }}>Insights<span style={{ flex: 1 }} /><button className="icon-btn" aria-label="Close insights" onClick={onClose}>✕</button></div>
    <div className="crumbs" role="tablist"><button className={crumb === 'book' ? 'on' : ''} onClick={() => setCrumb('book')}>Book info</button><ChevronRight size={12} color="var(--faint)" /><button className={crumb === 'ref' ? 'on' : ''} onClick={() => setCrumb('ref')}>{v ? fmtRef({ ...ref0, v }) : fmtRef(ref0)}</button></div>
    {crumb === 'book' ? <div className="ins"><h4 style={{ marginTop: 0 }}>{b.name}</h4><dl className="kv" style={{ gridTemplateColumns: '90px 1fr' }}><dt>Testament</dt><dd>{b.ot ? 'Old' : 'New'}</dd><dt>Division</dt><dd>{b.div}</dd><dt>Chapters</dt><dd>{b.ch}</dd><dt>Order</dt><dd>{b.n} of 66</dd></dl></div> :
    <div className="ins">
      {word && ctx && <><h4 style={{ marginTop: 0, display: 'flex' }}>Word analysis<span style={{ flex: 1 }} /><button className="icon-btn" aria-label="Close word analysis" onClick={onClearWord}>✕</button></h4><WordCard ctx={ctx} w={word} gloss={wordGloss} /></>}
      {!v && <div style={{ color: 'var(--muted)' }}>Showing the whole chapter. Click a verse number to focus on one verse.</div>}
      {!ents && <div className="empty">Loading…</div>}
      {ents && ents.p.length > 0 && <><h4>People</h4><div className="chips">{ents.p.map(k => <button key={k} className="chip" onClick={() => openFactbook({ type: 'person', id: k })}>{fb!.P.get(k)?.n}</button>)}</div></>}
      {ents && ents.l.length > 0 && <><h4>Places</h4><div className="chips">{ents.l.map(k => <button key={k} className="chip" onClick={() => openFactbook({ type: 'place', id: k })}>{fb!.L.get(k)?.n}</button>)}</div></>}
      {ents && ents.e.length > 0 && <><h4>Events</h4>{ents.e.map(k => <button key={k} className="row" onClick={() => openFactbook({ type: 'event', id: k })}>{fb!.E.get(k)?.n}<small>{yearLabel(fb!.E.get(k)?.d)}</small></button>)}</>}
      {xrefs.length > 0 && <><h4>Cross references</h4>{xrefs.map((x, i) => { const r = fromVid(x[0]); return <button key={i} className="row" onClick={() => onGo(r)}><b>{fmtVid(x[0])}{x[1] ? '–' + (x[1] % 1000) : ''}</b><small>{plain(bible?.books[r.book]?.[r.ch - 1]?.[r.v - 1] ?? '').slice(0, 110)}</small></button>; })}</>}
      {vRows.length > 0 && <><h4>Textual variants <span className="pill">{vRows.length}</span></h4><div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 4 }}>Words where the major editions differ (STEPBible: NA28, SBL, WH, TR, Byz).</div>
        {vRows.slice(0, 8).map((x, i) => <div key={i} className="row" style={{ cursor: 'default' }}><b style={{ fontFamily: 'var(--font-read)', fontSize: 15 }}>{x.r[0]}</b> <span style={{ color: 'var(--muted)' }}>“{x.r[1]}”</span>{!v && <small style={{ display: 'inline', marginLeft: 6 }}>{ref0.ch}:{x.k.split(':')[1]}</small>}<small>Read by: {x.r[2] || '—'}</small><small style={{ color: 'var(--danger)' }}>Not in: {x.r[3]}</small></div>)}</>}
      {fEntries.length > 0 && <><h4>Church Fathers & Reformers <span className="pill">{fEntries.length}</span></h4>{fEntries.slice(0, moreF ? 40 : 3).map((f, i) => <div key={i} className="row" style={{ cursor: 'default' }}><b>{authors.data?.authors[f.e[0]] ?? 'Father'}</b>{!v && <small style={{ display: 'inline', marginLeft: 6 }}>{ref0.ch}:{f.key.split(':')[1]}</small>}<small style={{ fontStyle: 'italic' }}>{f.e[2]}</small><div style={{ fontFamily: 'var(--font-read)', fontSize: 13, margin: '2px 0' }}>{f.e[1]}</div>{f.e[3] && <a href={decodeURIComponent(f.e[3]).startsWith('http') ? f.e[3] : undefined} target="_blank" rel="noreferrer">Full source ↗</a>}</div>)}
        <button className="row" onClick={() => setMoreF(m => !m)}>{moreF ? 'Show fewer' : `Show more (${Math.max(0, fEntries.length - 3)})`}</button><button className="row" onClick={() => onGo(ref0, 'fathers')}>Open all in the Fathers reader</button></>}
      {terms.length > 0 && <><h4>Dictionary (Easton)</h4>{terms.map(t => <button key={t.id} className="row" onClick={() => openFactbook({ type: 'term', id: t.id })}>{t.t}</button>)}</>}
      <h4>More</h4>
      {ref0.book === 'John' && <button className="row" onClick={() => onGo(ref0, 'jfb')}>Commentary: JFB on John</button>}
      <button className="row" onClick={() => openPanel('passage', 'Passage Guide', { ref: v ? { ...ref0, v } : ref0 })}>Open Passage Guide</button>
      <button className="row" onClick={() => openPanel('compare', 'Compare Bibles', { ref: v ? { ...ref0, v } : ref0 })}>Compare translations</button>
    </div>}
  </aside>;
}

/* ================================================================ Commentary */
function CommentaryText({ jfb, ref0 }: { jfb?: { sections: { book: string; chapter: string; paras: string[] }[] } | null; ref0: Ref }) {
  if (!jfb) return <Spinner />;
  const secs = jfb.sections.filter(x => x.book === ref0.book && (x.chapter === String(ref0.ch) || (ref0.ch === 1 && x.chapter === 'Introduction')));
  if (!secs.length) return <div className="empty">This build bundles only the JFB introduction to John and John 1–2.<br />Navigate to John 1 or 2, or see README → “Adding more commentary”.</div>;
  return <div className="commentary" role="feed">{secs.map((x, i) => <article key={i} aria-label={`${x.book} ${x.chapter}`}>{x.chapter === 'Introduction' && <h2>Introduction to {x.book}</h2>}{x.paras.map((t, j) => <p key={j} style={/^(CHAPTER|INTRODUCTION)/.test(t) || /^Jn \d+:\d+.*\.$/.test(t) && t.length < 90 ? { fontWeight: 700 } : undefined}>{t}</p>)}</article>)}</div>;
}

/* ================================================================ Dictionary (Easton) */
function DictionaryReader({ tab, res }: { tab: Tab; res: Resource }) {
  const s = useStore(); const fb = useAsync(loadFactbook, []); const [q, setQ] = useState(''); const [letter, setLetter] = useState('A'); const [dock, setDock] = useState<CommentAnchor | null>(null);
  const cur: string | undefined = tab.props.term; const side = tab.props.contents ?? true;
  const terms = useMemo(() => fb.data ? Object.entries(fb.data.easton).map(([id, t]) => ({ id, t: t.t ?? id })).sort((a, b) => a.t.localeCompare(b.t)) : [], [fb.data]);
  const filtered = useMemo(() => q ? terms.filter(t => t.t.toLowerCase().includes(q.toLowerCase())).slice(0, 300) : terms.filter(t => t.t.toUpperCase().startsWith(letter)).slice(0, 600), [terms, q, letter]);
  const entry = cur && fb.data?.easton[cur];
  const set = (term: string) => s.updateTab(tab.id, t => ({ props: { ...t.props, term } }));
  return <>
    <div className="ptool"><Cover r={res} /><b>{res.abbr}</b><input className="field" style={{ width: 220 }} placeholder="Find a term" aria-label="Find a term" value={q} onChange={e => setQ(e.target.value)} />
      <span style={{ flex: 1 }} /><button className={'tbtn' + (side ? ' on' : '')} onClick={() => s.updateTab(tab.id, t => ({ props: { ...t.props, contents: !side } }))}><MenuIcon size={16} />Contents</button></div>
    <div className="reader">
      {side && <aside className="rd-side" style={{ width: 240 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', padding: 6, gap: 2 }}>{'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => <button key={l} className={'tbtn' + (letter === l && !q ? ' on' : '')} style={{ padding: '1px 5px' }} onClick={() => { setQ(''); setLetter(l); }}>{l}</button>)}</div>
        {filtered.map(t => <button key={t.id} className={'tree-row' + (cur === t.id ? ' on' : '')} onClick={() => set(t.id)}>{t.t}</button>)}</aside>}
      <div className="rd-text"><div className="commentary">
        {!fb.data && <Spinner />}
        {fb.data && !entry && <div className="empty">Choose a term from the list or search above. {terms.length.toLocaleString()} entries.</div>}
        {entry && <article><h2>{entry.t}</h2><p><button className="tbtn" onClick={() => setDock({ anchorKey: `${res.id}:${cur}`, resId: res.id, label: entry.t, where: 'anywhere' })}><MessageSquarePlus size={14} />Comment</button></p><p><EastonText text={entry.x} /></p><p><a onClick={() => openFactbook({ type: 'term', id: cur! })}>Open in Factbook</a></p></article>}
      </div></div>
    </div>
    {dock && <CommentDock anchor={dock} onClose={() => setDock(null)} />}
  </>;
}
export function EastonText({ text }: { text: string }) {
  return <>{eastonSegments(text).map((g, i) => g.ref ? <a key={i} onClick={() => { const r = parseRef(g.ref!.replace(/^(\d?)\s*/, '$1 ').trim()); r ? openBible(r, 'kjv') : openSearch(g.ref!); }}>{g.t}</a> : <span key={i}>{g.t}</span>)}</>;
}

/* ================================================================ Church Fathers & Reformers reader */
function FathersText({ ref0 }: { ref0: Ref }) {
  const fa = useAsync(() => loadFathers(ref0.book).catch(() => ({} as Record<string, FatherEntryT[]>)), [ref0.book]); const authors = useAsync(loadFatherAuthors, []); const [who, setWho] = useState(-1);
  const list = useMemo(() => (fa.data ? fathersFor(fa.data, ref0.ch) : []).filter(f => who < 0 || f.e[0] === who), [fa.data, ref0.ch, who]);
  const groups = useMemo(() => { const m = new Map<string, typeof list>(); list.forEach(f => m.set(f.key, [...(m.get(f.key) ?? []), f])); return [...m]; }, [list]);
  if (!fa.data || !authors.data) return <Spinner />;
  return <div className="commentary" role="feed"><div style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '0 0 12px', fontFamily: 'var(--font-ui)', flexWrap: 'wrap' }}><b>{fmtRef({ book: ref0.book, ch: ref0.ch })}</b><select className="sel" aria-label="Author" value={who} onChange={e => setWho(+e.target.value)}><option value={-1}>All authors</option>{authors.data.authors.map((a, i) => <option key={a} value={i}>{a}</option>)}</select><span className="pill">{list.length} excerpts</span></div>
    {!groups.length && <div className="empty">No excerpts for this chapter.</div>}
    {groups.map(([k, es]) => <section key={k} style={{ marginBottom: 18 }}><h3 style={{ fontFamily: 'var(--font-ui)', margin: '0 0 6px' }}><a onClick={() => { const [c, v] = k.split(':'); openBible({ book: ref0.book, ch: +c, v: parseInt(v) }, 'kjv'); }}>{ref0.book && fmtRef({ book: ref0.book, ch: ref0.ch, v: parseInt(k.split(':')[1]) })}{k.includes('-') ? '–' + k.split('-')[1] : ''}</a></h3>
      {es.map((f, i) => <div key={i} style={{ marginBottom: 10 }}><div style={{ fontFamily: 'var(--font-ui)', fontSize: 13 }}><b>{authors.data!.authors[f.e[0]]}</b> <span style={{ color: 'var(--muted)', fontStyle: 'italic' }}>{f.e[2]}</span></div><p style={{ margin: '2px 0' }}>{f.e[1]}</p>{f.e[3] && <a style={{ fontFamily: 'var(--font-ui)', fontSize: 12 }} href={f.e[3]} target="_blank" rel="noreferrer">Full source ↗</a>}</div>)}</section>)}</div>;
}
type FatherEntryT = [number, string, string, string];
