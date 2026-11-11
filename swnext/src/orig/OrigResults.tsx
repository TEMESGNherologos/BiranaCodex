import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { fmtRef, bookById } from '@/lib/data';
import { openBible } from '@/lib/open';
import { searchOrig, origId, loadCtx, type OHit, type Lang } from './engine';
import { decode } from './morph';
import { HBar, bookItems, downloadCSV } from './ui';
import { Spinner } from '../components/common';

export default function OrigResults({ q, shown, more }: { q: string; shown: number; more: () => void }) {
  const [r, setR] = useState<Awaited<ReturnType<typeof searchOrig>> | null>(null); const [book, setBook] = useState<string | null>(null); const [kwic, setKwic] = useState(false);
  useEffect(() => { setR(null); setBook(null); searchOrig(q).then(setR); }, [q]);
  if (!r) return <Spinner />;
  if (r.error) return <div className="empty">{r.error}</div>;
  const rows = book ? r.hits.filter(h => h.book === book) : r.hits; const heb = r.lang === 'heb';
  const exportCsv = async () => { const c = await loadCtx(r.lang); downloadCSV('original-language-search.csv', [['Reference', 'Matched words', 'Parsing', 'Verse'], ...rows.map(h => [fmtRef({ book: h.book, ch: h.ch, v: h.v }), h.hl.map(i => h.words[i][0]).join(' '), h.hl.map(i => decode(c.lang, h.words[i][2]).text).join(' | '), h.words.map(w => w[0]).join(' ')])]); };
  const Row = ({ h }: { h: OHit }) => { const open = () => openBible({ book: h.book, ch: h.ch, v: h.v }, origId(r.lang)); const hl = new Set(h.hl);
    if (!kwic) return <button className="res" onClick={open}><span className="rf">{fmtRef({ book: h.book, ch: h.ch, v: h.v })}</span><span className="tx" dir={heb ? 'rtl' : 'ltr'}>{h.words.map((w, i) => hl.has(i) ? <mark key={i}>{w[0]} </mark> : <span key={i}>{w[0]} </span>)}</span></button>;
    return <>{h.hl.map(i => <button key={h.book + h.ch + h.v + i} className="res" onClick={open} style={{ display: 'grid', gridTemplateColumns: '120px 1fr auto 1fr', gap: 8, alignItems: 'baseline' }}><span className="rf">{fmtRef({ book: h.book, ch: h.ch, v: h.v })}</span>
      <span dir={heb ? 'rtl' : 'ltr'} style={{ textAlign: heb ? 'left' : 'right', color: 'var(--muted)' }}>{h.words.slice(Math.max(0, i - 5), i).map(w => w[0]).join(' ')}</span><b dir={heb ? 'rtl' : 'ltr'} style={{ color: 'var(--primary)' }}>{h.words[i][0]}</b><span dir={heb ? 'rtl' : 'ltr'} style={{ color: 'var(--muted)' }}>{h.words.slice(i + 1, i + 6).map(w => w[0]).join(' ')}</span></button>)}</>; };
  return <>
    <div className="res-head">{r.total.toLocaleString()} verse{r.total === 1 ? '' : 's'} in {heb ? 'Hebrew Bible (OSHB)' : 'Greek NT (SBLGNT)'}<span style={{ flex: 1 }} />
      <button className={'tbtn' + (kwic ? ' on' : '')} onClick={() => setKwic(k => !k)}>Keyword in context</button><button className="tbtn" onClick={exportCsv}><Download size={13} />CSV</button></div>
    {r.total > 0 && <div style={{ padding: '8px 14px', maxHeight: 220, overflow: 'auto', borderBottom: '1px solid var(--line)' }}><HBar items={bookItems(r.byBook)} active={book} onPick={k => setBook(k || null)} /></div>}
    {book && <div style={{ padding: '4px 14px' }}>Filtered to {bookById(book)?.name} · <a onClick={() => setBook(null)}>show all</a></div>}
    {rows.slice(0, shown).map((h, i) => <Row key={i} h={h} />)}
    {rows.length > shown && <div style={{ padding: 10 }}><button className="btn ghost sm" onClick={more}>Show more</button></div>}
    {!r.total && <div className="empty">No verses match. Words in different groups may match different words of a verse; keywords of one kind start a new group.</div>}
  </>;
}
