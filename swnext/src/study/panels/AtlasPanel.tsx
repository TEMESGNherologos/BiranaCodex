import { useEffect, useMemo, useRef, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { select } from 'd3-selection';
import { zoom as d3zoom, zoomIdentity, type ZoomTransform } from 'd3-zoom';
import { feature } from 'topojson-client';
import { loadFactbook, fmtVid, fromVid, yearLabel, type Factbook, type Place, type Evt } from '@/lib/data';
import { openBible, openFactbook } from '@/lib/open';
import { Card, Input, Select } from '../ui/primitives';

const W = 960, H = 620;
export default function AtlasPanel() {
  const [fb, setFb] = useState<Factbook | null>(null); const [land, setLand] = useState<any>(null);
  const [who, setWho] = useState('paul_2479'); const [all, setAll] = useState(false); const [q, setQ] = useState(''); const [focus, setFocus] = useState<string | null>(null);
  const [range, setRange] = useState<[number, number]>([1, 25]); const [tf, setTf] = useState<ZoomTransform>(zoomIdentity); const svg = useRef<SVGSVGElement>(null); const zb = useRef<any>(null);
  useEffect(() => { loadFactbook().then(setFb); import('world-atlas/countries-50m.json').then((m: any) => { const t = m.default ?? m; setLand(feature(t, t.objects.countries)); }); }, []);
  const proj = useMemo(() => geoMercator().fitExtent([[20, 20], [W - 20, H - 20]], { type: 'Feature', properties: {}, geometry: { type: 'MultiPoint', coordinates: [[8, 28], [46, 43]] } } as any), []);
  const path = useMemo(() => geoPath(proj), [proj]); const landPaths = useMemo(() => land ? (land.features as any[]).map((f, i) => ({ id: i, d: path(f) ?? '' })).filter(p => p.d) : [], [land, path]);
  useEffect(() => { if (!svg.current) return; const z = d3zoom<SVGSVGElement, unknown>().scaleExtent([1, 60]).translateExtent([[-200, -200], [W + 200, H + 200]]).on('zoom', e => setTf(e.transform)); zb.current = z; select(svg.current).call(z); }, []);
  const candidates = useMemo(() => fb ? fb.people.filter(p => (p.tl?.length ?? 0) >= 5).map(p => ({ p, stops: (p.tl ?? []).flatMap(t => fb.E.get(t)?.l ?? []).filter(l => fb.L.get(l)?.lat != null).length })).filter(x => x.stops >= 6).sort((a, b) => b.stops - a.stops).slice(0, 60) : [], [fb]);
  const journey = useMemo(() => { if (!fb) return []; const person = fb.P.get(who); if (!person) return []; const out: { n: number; place: Place; ev: Evt }[] = []; let last = ''; (person.tl ?? []).forEach(tid => { const ev = fb.E.get(tid); ev?.l?.forEach(l => { const pl = fb.L.get(l); if (pl?.lat != null && l !== last) { out.push({ n: out.length + 1, place: pl, ev }); last = l; } }); }); return out; }, [who, fb]);
  useEffect(() => { setRange([1, Math.min(25, Math.max(1, journey.length))]); }, [who, journey.length]);
  const shown = journey.slice(range[0] - 1, range[1]);
  const xy = (p: Place) => proj([p.lon!, p.lat!]) as [number, number];
  const zoomTo = (p: Place, k = 8) => { const [x, y] = xy(p); if (svg.current && zb.current) select(svg.current).transition().duration(500).call(zb.current.transform, zoomIdentity.translate(W / 2 - k * x, H / 2 - k * y).scale(k)); setFocus(p.i); };
  const matches = fb && q ? fb.places.filter(p => p.lat != null && p.n.toLowerCase().includes(q.toLowerCase())).slice(0, 8) : [];
  const k = tf.k; const route = shown.map(j => xy(j.place)).map(([x, y]) => `${x},${y}`).join(' '); const fp = focus ? fb?.L.get(focus) : undefined;
  if (!fb) return <div className="sw-study p-6 text-muted-foreground">Loading atlas…</div>;
  return <div className="sw-study flex min-h-0 flex-1 flex-wrap content-start gap-4 overflow-auto p-4">
    <Card className="min-w-[320px] flex-[2] overflow-hidden self-start"><svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full cursor-grab touch-none bg-sky-500/10 active:cursor-grabbing" role="img" aria-label="Map of the biblical world">
      <g transform={tf.toString()}>
        {landPaths.map(p => <path key={p.id} d={p.d} className="fill-secondary stroke-muted-foreground/40" strokeWidth={0.5} vectorEffect="non-scaling-stroke" />)}
        {all && fb.places.filter(p => p.lat != null).map(p => { const [x, y] = xy(p); return <circle key={p.i} cx={x} cy={y} r={2 / k} className="fill-primary/60" onClick={() => setFocus(p.i)}><title>{p.n}</title></circle>; })}
        {route && <polyline points={route} fill="none" stroke="#f59e0b" strokeWidth={2.2} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
        {shown.map(j => { const [x, y] = xy(j.place); return <g key={j.n} transform={`translate(${x},${y}) scale(${1 / k})`} className="cursor-pointer" onClick={() => setFocus(j.place.i)}><circle r={9} fill="#f59e0b" stroke="#111" strokeWidth={1} /><text textAnchor="middle" y={3.5} fontSize={9} fontWeight={700} fill="#111">{j.n}</text><title>{j.n}. {j.place.n} — {j.ev.n}</title></g>; })}
        {fp?.lat != null && (() => { const [x, y] = xy(fp); return <g transform={`translate(${x},${y}) scale(${1 / k})`}><circle r={12} fill="none" stroke="var(--primary)" strokeWidth={2.5} /><text y={-16} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--text)" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">{fp.n}</text></g>; })()}
      </g></svg>
      <div className="flex items-center justify-between border-t px-3 py-1.5 text-xs text-muted-foreground"><span>Scroll to zoom, drag to pan. Coastlines: Natural Earth (public domain). Coordinates approximate.</span><button className="underline" onClick={() => svg.current && zb.current && select(svg.current).transition().call(zb.current.transform, zoomIdentity)}>Reset view</button></div></Card>
    <div className="min-w-[260px] flex-1 space-y-3">
      <Card className="space-y-2 p-3"><label className="text-sm font-medium" htmlFor="atlas-who">Follow a person’s journey</label>
        <Select id="atlas-who" className="w-full" value={who} onChange={e => setWho(e.target.value)}>{candidates.map(c => <option key={c.p.i} value={c.p.i}>{c.p.n} ({c.stops} stops)</option>)}</Select>
        <div className="flex items-center gap-2 text-sm"><span className="text-muted-foreground">Stops</span><Input type="number" aria-label="From stop" className="w-16" min={1} max={journey.length} value={range[0]} onChange={e => setRange([Math.max(1, +e.target.value || 1), Math.max(range[1], +e.target.value || 1)])} /><span>–</span><Input type="number" aria-label="To stop" className="w-16" min={range[0]} max={journey.length} value={range[1]} onChange={e => setRange([range[0], Math.max(range[0], +e.target.value || range[0])])} /><button className="text-xs text-primary underline" onClick={() => setRange([1, journey.length])}>All</button></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} />Show all located places</label>
        <div className="relative"><Input placeholder="Find a place…" aria-label="Find a place" value={q} onChange={e => setQ(e.target.value)} />{matches.length > 0 && <div className="absolute z-10 mt-1 w-full rounded-md border bg-card shadow-lg">{matches.map(m => <button key={m.i} className="block w-full px-3 py-1.5 text-left text-sm hover:bg-accent" onClick={() => { zoomTo(m); setQ(''); }}>{m.n}<span className="ml-2 text-xs text-muted-foreground">{m.t}</span></button>)}</div>}</div></Card>
      {fp && <Card className="p-3 text-sm"><div className="font-semibold">{fp.n}</div><div className="text-xs text-muted-foreground">{fp.t}</div>{fp.c && <p className="mt-1">{fp.c}</p>}<button className="mt-1 text-primary underline" onClick={() => openFactbook({ type: 'place', id: fp.i })}>Open in Factbook</button></Card>}
      <Card className="max-h-[50vh] overflow-auto p-3"><h3 className="mb-2 text-sm font-semibold">Stops {range[0]}–{Math.min(range[1], journey.length)} of {journey.length}</h3>
        <ol className="space-y-1.5">{shown.map(j => <li key={j.n} className="flex gap-2 text-sm"><span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-amber-500 text-[10px] font-bold text-black">{j.n}</span>
          <div><button className="font-medium hover:text-primary" onClick={() => zoomTo(j.place, 6)}>{j.place.n}</button><div className="text-xs text-muted-foreground">{j.ev.n}{j.ev.v?.[0] ? <> · <button className="text-primary underline" onClick={() => openBible(fromVid(j.ev.v![0]), 'kjv')}>{fmtVid(j.ev.v[0])}</button></> : null}</div></div></li>)}</ol></Card></div></div>;
}
