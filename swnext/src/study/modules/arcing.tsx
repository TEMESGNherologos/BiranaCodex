import { useEffect, useMemo, useRef, useState } from 'react';
import { Undo2, Redo2, Link2, ArrowUpDown, Trash2, ArrowUp, ArrowDown, Plus, Download, Wand2 } from 'lucide-react';
import type { ArcState, ArcProp, ArcRel, RelType } from '@/study/lib/types';
import { REL_META } from '@/study/lib/types';
import type { ModuleProps } from './types';
import { propLabels, propsFromPhrasing, seedPhrasing } from '@/study/lib/text';
import { Button } from '@/study/ui/button';
import { Card, Select, Textarea } from '@/study/ui/primitives';
import { cn, uid } from '@/study/lib/utils';

const ROW = 66, X0 = 12, DEPTH = 64, TEXTW = 560;
type Sel = string[];

/** Geometry for every relation: row span, nesting depth, apex y, endpoints. */
export function layoutArcs(a: ArcState) {
  const rowOf = new Map(a.props.map((p, i) => [p.id, i])); const relById = new Map(a.rels.map(r => [r.id, r]));
  const depth = new Map<string, number>(); const ymid = new Map<string, number>(); const span = new Map<string, [number, number]>();
  const visit = (id: string, guard = 0): void => {
    if (depth.has(id) || guard > 50) return;
    if (rowOf.has(id)) { depth.set(id, 0); ymid.set(id, rowOf.get(id)! * ROW + ROW / 2); span.set(id, [rowOf.get(id)!, rowOf.get(id)!]); return; }
    const r = relById.get(id); if (!r) return; visit(r.from, guard + 1); visit(r.to, guard + 1);
    depth.set(id, 1 + Math.max(depth.get(r.from) ?? 0, depth.get(r.to) ?? 0)); ymid.set(id, ((ymid.get(r.from) ?? 0) + (ymid.get(r.to) ?? 0)) / 2);
    const [a1, a2] = span.get(r.from) ?? [0, 0], [b1, b2] = span.get(r.to) ?? [0, 0]; span.set(id, [Math.min(a1, b1), Math.max(a2, b2)]);
  };
  a.props.forEach(p => visit(p.id)); a.rels.forEach(r => visit(r.id));
  const parent = new Map<string, string>(); a.rels.forEach(r => { parent.set(r.from, r.id); parent.set(r.to, r.id); });
  const maxDepth = Math.max(0, ...a.rels.map(r => depth.get(r.id) ?? 0));
  return { depth, ymid, span, parent, maxDepth, rowOf };
}
/** Arcs sit just left of the proposition column and bulge further left as they nest. */
const apexX = (d: number, w: number) => w - X0 - d * DEPTH;
const pointX = (id: string, L: ReturnType<typeof layoutArcs>, w: number) => L.rowOf.has(id) ? w - X0 : apexX(L.depth.get(id) ?? 1, w);

export function arcPath(r: ArcRel, L: ReturnType<typeof layoutArcs>, w: number) {
  const xa = pointX(r.from, L, w), ya = L.ymid.get(r.from) ?? 0, xb = pointX(r.to, L, w), yb = L.ymid.get(r.to) ?? 0; const xr = apexX(L.depth.get(r.id) ?? 1, w), ym = (ya + yb) / 2;
  return { d: `M ${xa} ${ya} C ${xr} ${ya}, ${xr} ${ya}, ${xr} ${ym} C ${xr} ${yb}, ${xr} ${yb}, ${xb} ${yb}`, apex: [xr, ym] as [number, number] };
}

export default function ArcingModule({ project, update, verses, dir }: ModuleProps) {
  const arcs = project.arcs; const [past, setPast] = useState<ArcState[]>([]); const [future, setFuture] = useState<ArcState[]>([]);
  const [sel, setSel] = useState<Sel>([]); const [type, setType] = useState<RelType>('ground'); const [editing, setEditing] = useState<string | null>(null); const [msg, setMsg] = useState('');
  const commit = (next: ArcState) => { setPast(p => [...p.slice(-49), arcs]); setFuture([]); update({ arcs: next }); };
  const undo = () => { if (!past.length) return; setFuture(f => [arcs, ...f]); update({ arcs: past[past.length - 1] }); setPast(p => p.slice(0, -1)); setSel([]); };
  const redo = () => { if (!future.length) return; setPast(p => [...p, arcs]); update({ arcs: future[0] }); setFuture(f => f.slice(1)); setSel([]); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).tagName === 'TEXTAREA') return; if (e.key === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); } else if (e.key === 'y') { e.preventDefault(); redo(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }); // eslint-disable-line

  const L = useMemo(() => layoutArcs(arcs), [arcs]); const labels = propLabels(arcs.props);
  const relById = new Map(arcs.rels.map(r => [r.id, r])); const height = Math.max(arcs.props.length * ROW, 120); const width = (L.maxDepth + 1) * DEPTH + 110;
  const nameOf = (id: string) => { const i = arcs.props.findIndex(p => p.id === id); if (i >= 0) return labels[i]; const r = relById.get(id); return r ? `${REL_META[r.type].label} arc` : '?'; };

  if (!arcs.props.length) return <Card className="mx-auto grid max-w-xl place-items-center gap-4 p-10 text-center">
    <h2 className="text-lg font-semibold">Arc the passage</h2><p className="text-sm text-muted-foreground">Arcing divides the text into propositions and shows how each supports another. Start from your phrasing, or one proposition per verse.</p>
    <div className="flex flex-wrap justify-center gap-2"><Button onClick={() => commit({ props: propsFromPhrasing(project.phrasing ?? seedPhrasing(verses)), rels: [] })}><Wand2 size={15} />From phrasing{project.phrasing ? '' : ' (auto-split)'}</Button><Button variant="outline" onClick={() => commit({ props: verses.map(v => ({ id: uid('p'), text: v.text, v: v.v })), rels: [] })}>One per verse</Button></div></Card>;

  const toggle = (id: string) => { setMsg(''); setSel(s => s.includes(id) ? s.filter(x => x !== id) : s.length >= 2 ? [s[1], id] : [...s, id]); };
  const selRel = sel.length === 1 ? relById.get(sel[0]) : undefined;
  const connect = () => {
    if (sel.length !== 2) return; const [from, to] = sel;
    if (L.parent.has(from) || L.parent.has(to)) return setMsg('Each item can join only one arc. Select the outermost arc of that group instead.');
    commit({ ...arcs, rels: [...arcs.rels, { id: uid('r'), type, from, to }] }); setSel([]); setMsg('');
  };
  const del = (id: string) => { // an arc that contains the deleted one can no longer stand, so remove the whole parent chain
    const kill = new Set<string>(); let cur: string | undefined = id; while (cur && !kill.has(cur)) { kill.add(cur); cur = L.parent.get(cur); }
    commit({ ...arcs, rels: arcs.rels.filter(r => !kill.has(r.id)) }); setSel([]);
  };
  const move = (i: number, d: -1 | 1) => { const j = i + d; if (j < 0 || j >= arcs.props.length) return; const p = [...arcs.props]; [p[i], p[j]] = [p[j], p[i]]; commit({ ...arcs, props: p }); };
  const setText = (id: string, text: string) => update({ arcs: { ...arcs, props: arcs.props.map(p => p.id === id ? { ...p, text } : p) } });
  const split = (i: number, at: number) => { const p = arcs.props[i]; const a = p.text.slice(0, at).trim(), b = p.text.slice(at).trim(); if (!a || !b) return; const props = [...arcs.props]; props.splice(i, 1, { ...p, text: a }, { id: uid('p'), text: b, v: p.v }); commit({ ...arcs, props }); setEditing(null); };
  const removeProp = (i: number) => { const id = arcs.props[i].id; if (L.parent.has(id)) return setMsg('Remove its arc first.'); commit({ ...arcs, props: arcs.props.filter((_, k) => k !== i) }); };
  const exportSvg = () => { const el = document.getElementById('arc-export'); if (!el) return; const lines = arcs.props.map((p, i) => `<text x="${width + 12}" y="${i * ROW + ROW / 2 + 4}" font-family="Georgia,serif" font-size="14" fill="#111">${labels[i]}  ${p.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 90)}</text>`).join(''); const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width + 12 + 760}" height="${height}" viewBox="0 0 ${width + 12 + 760} ${height}"><rect width="100%" height="100%" fill="#fff"/>${el.innerHTML}${lines}</svg>`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); a.download = `${project.title.replace(/\W+/g, '-')}-arc.svg`; a.click(); };

  return <div className="space-y-3">
    <Card className="flex flex-wrap items-center gap-2 p-3">
      <Button size="sm" variant="outline" onClick={undo} disabled={!past.length} aria-label="Undo"><Undo2 size={14} /></Button><Button size="sm" variant="outline" onClick={redo} disabled={!future.length} aria-label="Redo"><Redo2 size={14} /></Button>
      <span className="mx-1 h-5 w-px bg-border" />
      <Select aria-label="Relationship type" value={selRel?.type ?? type} onChange={e => { const t = e.target.value as RelType; if (selRel) commit({ ...arcs, rels: arcs.rels.map(r => r.id === selRel.id ? { ...r, type: t } : r) }); else setType(t); }}>{(Object.keys(REL_META) as RelType[]).map(t => <option key={t} value={t}>{REL_META[t].label} — {REL_META[t].connective}</option>)}</Select>
      <Button size="sm" onClick={connect} disabled={sel.length !== 2}><Link2 size={14} />Connect {sel.length === 2 ? `${nameOf(sel[0])} → ${nameOf(sel[1])}` : ''}</Button>
      <Button size="sm" variant="outline" disabled={sel.length !== 2} onClick={() => setSel([sel[1], sel[0]])} aria-label="Swap direction"><ArrowUpDown size={14} /></Button>
      <Button size="sm" variant="destructive" disabled={!selRel} onClick={() => selRel && del(selRel.id)}><Trash2 size={14} />Delete arc</Button>
      <Button size="sm" variant="outline" className="ml-auto" onClick={exportSvg}><Download size={14} />Export SVG</Button>
    </Card>
    <p className="text-xs text-muted-foreground">{msg ? <span className="text-destructive">{msg}</span> : 'Click a proposition (or an arc label) to select. Pick two — first the supporting one, then the one it supports — and press Connect. Arrows point to what is supported; Series/Contrast are two-way.'}</p>
    <Card className="overflow-auto p-4">
      <div className="relative flex" style={{ height }} dir="ltr">
        <svg id="arc-svg" width={width} height={height} className="flex-none" role="img" aria-label="Arc diagram">
          <defs>{(Object.keys(REL_META) as RelType[]).map(t => <marker key={t} id={`ah-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={REL_META[t].color} /></marker>)}</defs>
          <g id="arc-export">
            {[...arcs.rels].sort((a, b) => (L.depth.get(b.id) ?? 0) - (L.depth.get(a.id) ?? 0)).map(r => { const { d, apex } = arcPath(r, L, width); const m = REL_META[r.type]; const on = sel.includes(r.id); return <g key={r.id}>
              <path d={d} fill="none" stroke={m.color} strokeWidth={on ? 3.5 : 2} markerEnd={m.symmetric ? undefined : `url(#ah-${r.type})`} opacity={sel.length && !on ? .7 : 1} />
              <path d={d} fill="none" stroke="transparent" strokeWidth={12} className="cursor-pointer" onClick={() => toggle(r.id)} />
              <g className="cursor-pointer" onClick={() => toggle(r.id)} transform={`translate(${apex[0]}, ${apex[1]})`}><rect x={-(m.label.length * 3.2 + 6)} y={-9} width={m.label.length * 6.4 + 12} height={18} rx={9} fill={m.color} stroke={on ? 'hsl(var(--foreground))' : 'none'} strokeWidth={2} /><text textAnchor="middle" y={4} fontSize={11} fontWeight={600} fill="#fff" fontFamily="system-ui">{m.label}</text></g></g>; })}
          </g>
        </svg>
        <div style={{ width: TEXTW }} className="flex-none" dir={dir}>{arcs.props.map((p, i) => { const on = sel.includes(p.id); const used = L.parent.has(p.id); return <div key={p.id} style={{ height: ROW }} className="flex items-center gap-2">
          <div role="button" tabIndex={0} onClick={() => toggle(p.id)} onDoubleClick={() => setEditing(p.id)} onKeyDown={e => e.key === 'Enter' && toggle(p.id)} className={cn('group flex h-[58px] w-full cursor-pointer items-center gap-2 rounded-lg border px-2 transition-colors', on ? 'border-primary bg-primary/10' : 'hover:bg-accent/50', used && !on && 'border-dashed')}>
            <span className="w-9 flex-none rounded bg-muted px-1 text-center text-xs font-semibold text-primary">{labels[i]}</span>
            {editing === p.id ? <Textarea autoFocus rows={2} defaultValue={p.text} className="min-h-0 flex-1 py-1 font-serif" onClick={e => e.stopPropagation()} onBlur={e => { setText(p.id, e.target.value); setEditing(null); }} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const t = e.currentTarget; if (t.selectionStart > 0 && t.selectionStart < t.value.length) { setText(p.id, t.value); split(i, t.selectionStart); } else t.blur(); } if (e.key === 'Escape') setEditing(null); }} /> : <span className="line-clamp-2 flex-1 font-serif text-[0.95rem] leading-snug">{p.text}</span>}
            <span className="hidden flex-none gap-0.5 group-hover:flex" onClick={e => e.stopPropagation()}>
              <button aria-label="Move up" className="rounded p-1 hover:bg-accent" onClick={() => move(i, -1)}><ArrowUp size={13} /></button><button aria-label="Move down" className="rounded p-1 hover:bg-accent" onClick={() => move(i, 1)}><ArrowDown size={13} /></button>
              <button aria-label="Remove proposition" className="rounded p-1 hover:bg-accent" onClick={() => removeProp(i)}><Trash2 size={13} /></button></span></div></div>; })}
          <button className="mt-1 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground" onClick={() => commit({ ...arcs, props: [...arcs.props, { id: uid('p'), text: 'New proposition', v: arcs.props[arcs.props.length - 1]?.v ?? 1 }] })}><Plus size={12} />Add proposition</button></div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Double-click a proposition to edit it. While editing, press Enter in the middle of the text to split it into two propositions.</p>
    </Card>
    <Card className="p-3"><label className="mb-1 block text-sm font-medium" htmlFor="mainpoint">Main point of the passage</label><Textarea id="mainpoint" rows={2} placeholder="State the author’s main point in one sentence…" value={project.mainPoint} onChange={e => update({ mainPoint: e.target.value })} className="font-serif" /></Card>
  </div>;
}
