import { useEffect, useMemo, useRef, useState } from 'react';
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide, type Simulation } from 'd3-force';
import { type Tab, useStore } from '@/store';
import { loadFactbook, eastonSegments, type Factbook } from '@/lib/data';
import { openFactbook } from '@/lib/open';
import { Spinner } from '../components/common';

type NType = 'person' | 'place' | 'event' | 'term' | 'group';
interface GNode { id: string; type: NType; ref: string; label: string; x?: number; y?: number; fx?: number | null; fy?: number | null; expanded?: boolean }
interface GLink { source: string | GNode; target: string | GNode; label: string }
const COLOR: Record<NType, string> = { person: '#2563eb', place: '#16a34a', event: '#ea580c', term: '#7c3aed', group: '#6b7280' };
const nid = (t: NType, id: string) => `${t}:${id}`;

/** Neighbours of an entity in the Theographic graph. */
function neighbours(fb: Factbook, n: GNode): { nodes: GNode[]; links: { to: string; label: string; from?: string }[] } {
  const nodes: GNode[] = []; const links: { to: string; label: string; from?: string }[] = []; const me = nid(n.type, n.ref);
  const P = (slug?: string, label?: string, rel = 'related') => { const p = slug && fb.P.get(slug); if (p) { nodes.push({ id: nid('person', p.i), type: 'person', ref: p.i, label: p.n }); links.push({ to: nid('person', p.i), label: rel }); } void label; };
  const L = (slug?: string, rel = 'at') => { const p = slug && fb.L.get(slug); if (p) { nodes.push({ id: nid('place', p.i), type: 'place', ref: p.i, label: p.n }); links.push({ to: nid('place', p.i), label: rel }); } };
  const E = (id: string, rel: string) => { const e = fb.E.get(id); if (e) { nodes.push({ id: nid('event', e.i), type: 'event', ref: e.i, label: e.n }); links.push({ to: nid('event', e.i), label: rel }); } };
  const T = (id: string, rel: string) => { const t = fb.easton[id]; if (t) { nodes.push({ id: nid('term', id), type: 'term', ref: id, label: t.t }); links.push({ to: nid('term', id), label: rel }); } };
  if (n.type === 'person') { const p = fb.P.get(n.ref)!; P(p.f, '', 'father'); P(p.m, '', 'mother'); p.sib?.slice(0, 6).forEach(x => P(x, '', 'sibling')); p.pt?.slice(0, 4).forEach(x => P(x, '', 'partner')); p.ch?.slice(0, 8).forEach(x => P(x, '', 'child')); L(p.bp, 'born in'); L(p.dp, 'died in'); p.tl?.slice(0, 8).forEach(x => E(x, 'participated in')); p.e?.slice(0, 2).forEach(x => T(x, 'described in')); p.g?.slice(0, 3).forEach(g => { nodes.push({ id: nid('group', g), type: 'group', ref: g, label: g }); links.push({ to: nid('group', g), label: 'member of' }); }); }
  else if (n.type === 'place') { const p = fb.L.get(n.ref)!; fb.events.filter(e => e.l?.includes(p.i)).slice(0, 8).forEach(e => E(e.i, 'site of')); fb.people.filter(x => x.bp === p.i).slice(0, 5).forEach(x => P(x.i, '', 'birthplace of')); fb.people.filter(x => x.dp === p.i).slice(0, 4).forEach(x => P(x.i, '', 'death place of')); p.e?.slice(0, 2).forEach(x => T(x, 'described in')); }
  else if (n.type === 'event') { const e = fb.E.get(n.ref)!; e.p?.slice(0, 10).forEach(x => P(x, '', 'involves')); e.l?.slice(0, 4).forEach(x => L(x, 'took place at')); e.po?.slice(0, 2).forEach(x => E(x, 'part of')); e.pr?.slice(0, 2).forEach(x => E(x, 'follows')); }
  else if (n.type === 'term') { fb.people.filter(x => x.e?.includes(n.ref)).slice(0, 8).forEach(x => P(x.i, '', 'describes')); fb.places.filter(x => x.e?.includes(n.ref)).slice(0, 8).forEach(x => L(x.i, 'describes')); }
  else { fb.groups.find(g => g.n === n.ref)?.m.slice(0, 14).forEach(x => P(x, '', 'member')); }
  void me; return { nodes, links };
}

export default function GraphPanel({ tab }: { tab: Tab }) {
  const s = useStore(); const patch = (x: Record<string, any>) => s.updateTab(tab.id, t => ({ props: { ...t.props, ...x } }));
  const [fb, setFb] = useState<Factbook | null>(null); useEffect(() => { loadFactbook().then(setFb); }, []);
  const [nodes, setNodes] = useState<GNode[]>([]); const [links, setLinks] = useState<GLink[]>([]); const [sel, setSel] = useState<string | null>(null); const [, tick] = useState(0);
  const [hidden, setHidden] = useState<Set<NType>>(new Set()); const [edgeLabels, setEdgeLabels] = useState(true); const [q, setQ] = useState('');
  const sim = useRef<Simulation<GNode, undefined> | null>(null); const box = useRef<HTMLDivElement>(null); const [size, setSize] = useState({ w: 800, h: 560 }); const drag = useRef<{ id: string; moved: boolean } | null>(null);
  useEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: Math.max(240, el.clientHeight) })); ro.observe(el); return () => ro.disconnect(); }, []);

  const start = (n: GNode) => { setNodes([{ ...n, expanded: false }]); setLinks([]); setSel(n.id); setTimeout(() => expand(n, [{ ...n, expanded: false }], []), 0); patch({ start: { type: n.type, ref: n.ref } }); };
  useEffect(() => { if (fb && !nodes.length) { const st = tab.props.start ?? { type: 'person', ref: 'jesus_905' }; const label = st.type === 'person' ? fb.P.get(st.ref)?.n : st.type === 'place' ? fb.L.get(st.ref)?.n : st.type === 'event' ? fb.E.get(st.ref)?.n : fb.easton[st.ref]?.t ?? st.ref; start({ id: nid(st.type, st.ref), type: st.type, ref: st.ref, label: label ?? st.ref }); } }, [fb]); // eslint-disable-line
  const expand = (n: GNode, curNodes = nodes, curLinks: GLink[] = links) => { if (!fb) return; const nb = neighbours(fb, n); const have = new Set(curNodes.map(x => x.id)); const add = nb.nodes.filter((x, i, a) => !have.has(x.id) && a.findIndex(y => y.id === x.id) === i).map(x => ({ ...x, x: (n.x ?? size.w / 2) + (Math.random() - .5) * 60, y: (n.y ?? size.h / 2) + (Math.random() - .5) * 60 }));
    const lk = [...curLinks]; nb.links.forEach(l => { const a = n.id, b = l.to; if (!lk.some(e => (idOf(e.source) === a && idOf(e.target) === b) || (idOf(e.source) === b && idOf(e.target) === a))) lk.push({ source: a, target: b, label: l.label }); });
    const nn = [...curNodes.map(x => x.id === n.id ? { ...x, expanded: true } : x), ...add]; setNodes(nn); setLinks(lk); };
  const idOf = (x: string | GNode) => (typeof x === 'string' ? x : x.id);

  useEffect(() => { // (re)start the force simulation whenever the graph changes
    sim.current?.stop(); if (!nodes.length) return;
    const s2 = forceSimulation<GNode>(nodes).force('link', forceLink<GNode, any>(links.map(l => ({ ...l }))).id(d => d.id).distance(95).strength(.6)).force('charge', forceManyBody().strength(-280)).force('center', forceCenter(size.w / 2, size.h / 2)).force('collide', forceCollide(34)).alphaDecay(.04);
    s2.on('tick', () => tick(t => t + 1)); sim.current = s2; return () => { s2.stop(); };
  }, [nodes.length, links.length, size.w, size.h]); // eslint-disable-line

  const byId = useMemo(() => new Map(nodes.map(n => [n.id, n])), [nodes, links]); // eslint-disable-line
  const selNode = sel ? byId.get(sel) : undefined; const visible = (n: GNode) => !hidden.has(n.type);
  const info = useMemo(() => { if (!fb || !selNode) return null; if (selNode.type === 'person') { const p = fb.P.get(selNode.ref)!; return { sub: [p.b != null ? `b. ${p.b < 0 ? -p.b + ' BC' : 'AD ' + p.b}` : '', p.d != null ? `d. ${p.d < 0 ? -p.d + ' BC' : 'AD ' + p.d}` : ''].filter(Boolean).join(' – '), text: p.e?.[0] ? eastonSegments(fb.easton[p.e[0]]?.x ?? '').map(x => x.t).join('') : '', verses: p.v?.length ?? 0 }; }
    if (selNode.type === 'place') { const p = fb.L.get(selNode.ref)!; return { sub: p.t ?? '', text: p.c ?? '', verses: p.v?.length ?? 0 }; } if (selNode.type === 'term') return { sub: 'Easton’s Bible Dictionary', text: eastonSegments(fb.easton[selNode.ref]?.x ?? '').map(x => x.t).join(''), verses: 0 };
    if (selNode.type === 'event') { const e = fb.E.get(selNode.ref)!; return { sub: e.d != null ? (e.d < 0 ? -e.d + ' BC' : 'AD ' + e.d) : '', text: e.du ? `Duration: ${e.du}` : '', verses: e.v?.length ?? 0 }; } return { sub: 'People group', text: '', verses: 0 }; }, [fb, selNode]);
  const matches = useMemo(() => { if (!fb || q.length < 2) return []; const k = q.toLowerCase(); const out: GNode[] = []; fb.people.some(p => p.n.toLowerCase().startsWith(k) && out.push({ id: nid('person', p.i), type: 'person', ref: p.i, label: p.n }) > 5); fb.places.some(p => p.n.toLowerCase().startsWith(k) && out.push({ id: nid('place', p.i), type: 'place', ref: p.i, label: p.n }) > 8); fb.events.some(p => p.n.toLowerCase().includes(k) && out.push({ id: nid('event', p.i), type: 'event', ref: p.i, label: p.n }) > 11); Object.entries(fb.easton).some(([id, t]) => t.t?.toLowerCase().startsWith(k) && out.push({ id: nid('term', id), type: 'term', ref: id, label: t.t }) > 14); return out; }, [fb, q]);

  const ptr = (e: React.PointerEvent, id: string, kind: 'down' | 'move' | 'up') => { const n = byId.get(id); if (!n) return; const r = box.current!.getBoundingClientRect();
    if (kind === 'down') { (e.target as Element).setPointerCapture(e.pointerId); drag.current = { id, moved: false }; n.fx = n.x; n.fy = n.y; sim.current?.alphaTarget(.3).restart(); }
    else if (kind === 'move' && drag.current?.id === id) { drag.current.moved = true; n.fx = e.clientX - r.left; n.fy = e.clientY - r.top; }
    else if (kind === 'up' && drag.current?.id === id) { const moved = drag.current.moved; n.fx = n.fy = null; sim.current?.alphaTarget(0); drag.current = null; if (!moved) { setSel(id); if (!n.expanded) expand(n); } } };
  if (!fb) return <Spinner />;
  const shownNodes = nodes.filter(visible); const shownLinks = links.filter(l => { const a = byId.get(idOf(l.source)), b = byId.get(idOf(l.target)); return a && b && visible(a) && visible(b); });
  return <>
    <div className="ptool" style={{ position: 'relative' }}>
      <input className="field" style={{ width: 240 }} placeholder="Start from a person, place, event or term…" aria-label="Start entity" value={q} onChange={e => setQ(e.target.value)} />
      {matches.length > 0 && <div className="go-suggest" style={{ top: 38, left: 8, width: 300 }}>{matches.map(m => <button key={m.id} onMouseDown={() => { start(m); setQ(''); }}>{m.label}<small>{m.type}</small></button>)}</div>}
      {(Object.keys(COLOR) as NType[]).map(t => <button key={t} className={'tbtn' + (hidden.has(t) ? '' : ' on')} aria-pressed={!hidden.has(t)} onClick={() => setHidden(h => { const n = new Set(h); n.has(t) ? n.delete(t) : n.add(t); return n; })}><span style={{ width: 10, height: 10, borderRadius: 5, background: COLOR[t], display: 'inline-block' }} />{t}</button>)}
      <label className="tbtn"><input type="checkbox" checked={edgeLabels} onChange={e => setEdgeLabels(e.target.checked)} />Edge labels</label><span style={{ flex: 1 }} /><span style={{ color: 'var(--muted)', fontSize: 12 }}>{shownNodes.length} nodes · click to expand · drag to move · double-click opens Factbook</span></div>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}><div ref={box} style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden' }}>
      <svg width="100%" height="100%" role="img" aria-label="Knowledge graph" style={{ position: 'absolute', inset: 0 }}>
        {shownLinks.map((l, i) => { const a = byId.get(idOf(l.source))!, b = byId.get(idOf(l.target))!; return <g key={i}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--line2)" strokeWidth={1.4} />{edgeLabels && <text x={((a.x ?? 0) + (b.x ?? 0)) / 2} y={((a.y ?? 0) + (b.y ?? 0)) / 2} fontSize={9.5} textAnchor="middle" fill="var(--faint)">{l.label}</text>}</g>; })}
        {shownNodes.map(n => <g key={n.id} transform={`translate(${n.x ?? 0},${n.y ?? 0})`} style={{ cursor: 'grab' }} onPointerDown={e => ptr(e, n.id, 'down')} onPointerMove={e => ptr(e, n.id, 'move')} onPointerUp={e => ptr(e, n.id, 'up')} onDoubleClick={() => n.type !== 'group' && openFactbook({ type: n.type, id: n.ref })}>
          <circle r={n.id === sel ? 15 : 11} fill={COLOR[n.type]} stroke={n.id === sel ? 'var(--text)' : 'var(--surface)'} strokeWidth={2.5} opacity={n.expanded ? 1 : .85} /><text y={-17} textAnchor="middle" fontSize={12} fontWeight={n.id === sel ? 700 : 500} fill="var(--text)" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">{n.label}</text></g>)}</svg></div>
      <aside style={{ padding: 10, borderTop: '1px solid var(--line)', maxHeight: 170, overflow: 'auto', flex: 'none' }}>{selNode && info ? <><div className="pill" style={{ background: COLOR[selNode.type], color: '#fff' }}>{selNode.type}</div><h3 style={{ margin: '6px 0 2px' }}>{selNode.label}</h3><div style={{ color: 'var(--muted)' }}>{info.sub}</div>{info.text && <p style={{ fontSize: 13 }}>{info.text.slice(0, 380)}{info.text.length > 380 ? '…' : ''}</p>}{info.verses > 0 && <div style={{ color: 'var(--muted)', fontSize: 12 }}>{info.verses} passages</div>}
        <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}><button className="btn sm" onClick={() => expand(selNode)}>Expand</button>{selNode.type !== 'group' && <button className="btn ghost sm" onClick={() => openFactbook({ type: selNode.type, id: selNode.ref })}>Open in Factbook</button>}<button className="btn ghost sm" onClick={() => start(selNode)}>Re-centre</button></div></> : <span style={{ color: 'var(--muted)' }}>Select a node.</span>}</aside></div></>;
}
