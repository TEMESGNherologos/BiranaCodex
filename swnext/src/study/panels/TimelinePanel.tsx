import { useEffect, useMemo, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { scaleLinear } from 'd3-scale';
import { select } from 'd3-selection';
import { zoom as d3zoom, zoomIdentity, type ZoomTransform } from 'd3-zoom';
import { loadFactbook, fmtVid, fromVid, yearLabel, type Factbook, type Evt } from '@/lib/data';
import { openBible, openFactbook } from '@/lib/open';
import { useStore } from '@/store';
import { Button } from '../ui/button';
import { Card, Input, Select, Textarea } from '../ui/primitives';

const W = 1100, H = 440, M = { l: 20, r: 20, t: 20, b: 36 }, LANES = 9, LANE_H = 38;
type Item = { id: string; title: string; year: number; custom?: boolean; ev?: Evt; note?: string };
export default function TimelinePanel() {
  const custom = useStore(s => s.customEvents); const addEvent = useStore(s => s.addEvent); const removeEvent = useStore(s => s.removeEvent);
  const [fb, setFb] = useState<Factbook | null>(null); const [who, setWho] = useState(''); const [q, setQ] = useState(''); const [sel, setSel] = useState<Item | null>(null); const [tf, setTf] = useState<ZoomTransform>(zoomIdentity); const svg = useRef<SVGSVGElement>(null);
  const [form, setForm] = useState({ title: '', year: '', note: '' });
  useEffect(() => { loadFactbook().then(setFb); }, []);
  useEffect(() => { if (!svg.current) return; select(svg.current).call(d3zoom<SVGSVGElement, unknown>().scaleExtent([1, 80]).translateExtent([[0, 0], [W, H]]).extent([[0, 0], [W, H]]).on('zoom', e => setTf(e.transform))); }, [fb]);
  const items = useMemo<Item[]>(() => {
    if (!fb) return []; const pe = who ? new Set(fb.P.get(who)?.tl ?? []) : null;
    const base = fb.events.filter(e => e.d != null && (!pe || pe.has(e.i)) && (!q || e.n.toLowerCase().includes(q.toLowerCase()))).map(e => ({ id: e.i, title: e.n, year: e.d as number, ev: e }));
    const mine = custom.filter(c => !q || c.title.toLowerCase().includes(q.toLowerCase())).map(c => ({ id: c.id, title: c.title, year: c.year, custom: true, note: c.note }));
    return [...base, ...mine].sort((a, b) => a.year - b.year);
  }, [fb, who, q, custom]);
  const lo = Math.min(-4100, ...items.map(i => i.year)) - 20, hi = Math.max(100, ...items.map(i => i.year)) + 20;
  const base = useMemo(() => scaleLinear().domain([lo, hi]).range([M.l, W - M.r]), [lo, hi]); const x = tf.rescaleX(base);
  const placed = useMemo(() => { const ends: number[] = Array(LANES).fill(-1e9); return items.map(it => { const px = x(it.year); const w = it.title.length * 6.4 + 16; let lane = ends.findIndex(e => px > e + 6); const hidden = lane < 0; if (hidden) lane = 0; else ends[lane] = px + w; return { it, px, lane, hidden }; }).filter(p => !p.hidden && p.px > -200 && p.px < W + 50); }, [items, tf, lo, hi]); // eslint-disable-line
  if (!fb) return <div className="sw-study p-6 text-muted-foreground">Loading timeline…</div>;
  const ticks = x.ticks(10).filter(t => t !== 0);
  return <div className="sw-study min-h-0 flex-1 space-y-4 overflow-auto p-4">
    <Card className="flex flex-wrap items-center gap-2 p-3"><Input className="w-48" placeholder="Filter events…" aria-label="Filter events" value={q} onChange={e => setQ(e.target.value)} />
      <Select aria-label="Person" value={who} onChange={e => setWho(e.target.value)}><option value="">All events</option>{fb.people.filter(p => (p.tl?.length ?? 0) >= 6).sort((a, b) => (b.tl?.length ?? 0) - (a.tl?.length ?? 0)).slice(0, 50).map(p => <option key={p.i} value={p.i}>{p.n} ({p.tl!.length})</option>)}</Select>
      <span className="text-sm text-muted-foreground">{items.length} events · scroll to zoom, drag to pan</span><Button variant="ghost" size="sm" className="ml-auto" onClick={() => svg.current && select(svg.current).call(d3zoom<SVGSVGElement, unknown>().transform, zoomIdentity)}>Reset</Button></Card>
    <Card className="overflow-hidden"><svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full cursor-grab touch-none active:cursor-grabbing" role="img" aria-label="Timeline of biblical events">
      <line x1={M.l} x2={W - M.r} y1={H - M.b} y2={H - M.b} stroke="var(--line)" />
      {ticks.map(t => <g key={t} transform={`translate(${x(t)},0)`}><line y1={M.t} y2={H - M.b} stroke="var(--line)" strokeDasharray="2 4" /><text y={H - M.b + 16} textAnchor="middle" fontSize={11} fill="var(--muted)">{yearLabel(t)}</text></g>)}
      {placed.map(({ it, px, lane }) => { const y = M.t + lane * LANE_H + 14; const on = sel?.id === it.id; const c = it.custom ? '#f59e0b' : 'var(--primary)'; return <g key={it.id} className="cursor-pointer" onClick={e => { e.stopPropagation(); setSel(it); }}>
        <line x1={px} x2={px} y1={y} y2={H - M.b} stroke={c} strokeOpacity={on ? .9 : .25} /><circle cx={px} cy={y} r={on ? 6 : 4} fill={c} />
        <text x={px + 8} y={y + 4} fontSize={11} fill="var(--text)" fontWeight={on ? 700 : 400}>{it.title}</text></g>; })}
    </svg></Card>
    <div className="flex flex-wrap gap-4">
      <Card className="min-w-[280px] flex-1 p-4">{sel ? <div className="space-y-1.5 text-sm"><h3 className="text-lg font-semibold">{sel.title}</h3><div className="text-muted-foreground">{yearLabel(sel.year)}{sel.ev?.du ? ` · ${sel.ev.du}` : ''}{sel.custom ? ' · your event' : ''}</div>
        {sel.note && <p>{sel.note}</p>}
        {sel.ev?.p?.length ? <p><span className="text-muted-foreground">People: </span>{sel.ev.p.slice(0, 12).map((s, i) => <span key={s}>{i > 0 && ', '}<button className="text-primary underline" onClick={() => openFactbook({ type: 'person', id: s })}>{fb.P.get(s)?.n ?? s}</button></span>)}</p> : null}
        {sel.ev && <p><button className="text-primary underline" onClick={() => openFactbook({ type: 'event', id: sel.ev!.i })}>Open in Factbook</button></p>}
        {sel.ev?.v?.length ? <p className="flex flex-wrap gap-x-3"><span className="text-muted-foreground">Passages: </span>{sel.ev.v.slice(0, 8).map(v => <button key={v} className="text-primary underline" onClick={() => openBible(fromVid(v), 'kjv')}>{fmtVid(v)}</button>)}</p> : null}
        {sel.custom && <Button size="sm" variant="ghost" onClick={() => { removeEvent(sel.id); setSel(null); }}><Trash2 size={13} />Delete</Button>}</div> : <p className="text-sm text-muted-foreground">Select an event to see its people and passages. Dates come from the open Theographic dataset (approximate, scholar-dependent).</p>}</Card>
      <Card className="min-w-[280px] flex-1 space-y-2 p-4"><h3 className="font-semibold">Add your own event</h3>
        <form className="space-y-2" onSubmit={e => { e.preventDefault(); const y = parseInt(form.year); if (!form.title.trim() || isNaN(y)) return; addEvent({ title: form.title.trim(), year: y, note: form.note }); setForm({ title: '', year: '', note: '' }); }}>
          <div className="flex gap-2"><Input placeholder="Title" aria-label="Event title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /><Input className="w-28" placeholder="Year (−586)" aria-label="Event year" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} /></div>
          <Textarea rows={2} placeholder="Note (optional)" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} /><Button size="sm">Add to timeline</Button><p className="text-xs text-muted-foreground">Negative numbers for BC. Saved in this browser.</p></form></Card></div></div>;
}
