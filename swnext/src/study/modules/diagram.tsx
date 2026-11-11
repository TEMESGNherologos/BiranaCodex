import '@xyflow/react/dist/style.css';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { ReactFlow, ReactFlowProvider, Background, Controls, MiniMap, Handle, Position, MarkerType, addEdge, useNodesState, useEdgesState, useReactFlow, type Node, type Edge, type NodeProps, type Connection } from '@xyflow/react';
import { hierarchy, tree as d3tree } from 'd3-hierarchy';
import { LayoutTemplate, Plus, Wand2, Trash2 } from 'lucide-react';
import type { DiagramRole, DiagramState } from '@/study/lib/types';
import type { ModuleProps } from './types';
import { Button } from '@/study/ui/button';
import { Card, Input, Select } from '@/study/ui/primitives';
import { uid } from '@/study/lib/utils';

const ROLES: Record<DiagramRole, { label: string; color: string }> = {
  subject: { label: 'Subject', color: '#60a5fa' }, verb: { label: 'Verb', color: '#f472b6' }, object: { label: 'Object', color: '#34d399' }, complement: { label: 'Complement', color: '#a78bfa' },
  modifier: { label: 'Modifier', color: '#fbbf24' }, prep: { label: 'Prep. phrase', color: '#fb923c' }, clause: { label: 'Clause', color: '#94a3b8' }, conjunction: { label: 'Conjunction', color: '#2dd4bf' },
};
type NData = { text: string; role: DiagramRole };
type RFNode = Node<NData, 'sentence'>;

function SentenceNode({ id, data, selected }: NodeProps<RFNode>) {
  const { updateNodeData } = useReactFlow(); const c = ROLES[data.role].color;
  return <div className="min-w-[110px] max-w-[220px] rounded-lg border-2 bg-card px-2.5 py-1.5 shadow-sm" style={{ borderColor: c, boxShadow: selected ? `0 0 0 3px ${c}55` : undefined }}>
    <Handle type="target" position={Position.Top} /><div className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: c }}>{ROLES[data.role].label}</div>
    <input className="nodrag w-full bg-transparent font-serif text-sm outline-none" value={data.text} aria-label="Node text" onChange={e => updateNodeData(id, { text: e.target.value })} /><Handle type="source" position={Position.Bottom} /></div>;
}
const nodeTypes = { sentence: SentenceNode };
const edgeDefaults = { type: 'smoothstep' as const, markerEnd: { type: MarkerType.ArrowClosed } };
const toRF = (d: DiagramState): { nodes: RFNode[]; edges: Edge[] } => ({ nodes: d.nodes.map(n => ({ id: n.id, type: 'sentence', position: { x: n.x, y: n.y }, data: { text: n.text, role: n.role } })), edges: d.edges.map(e => ({ id: e.id, source: e.source, target: e.target, label: e.label, ...edgeDefaults })) });
const fromRF = (nodes: RFNode[], edges: Edge[]): DiagramState => ({ nodes: nodes.map(n => ({ id: n.id, x: Math.round(n.position.x), y: Math.round(n.position.y), text: n.data.text, role: n.data.role })), edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target, label: typeof e.label === 'string' ? e.label : undefined })) });

function Inner({ project, update }: ModuleProps) {
  const init = useMemo(() => toRF(project.diagram), []); // eslint-disable-line
  const [nodes, setNodes, onNodesChange] = useNodesState<RFNode>(init.nodes); const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(init.edges);
  const { fitView, screenToFlowPosition } = useReactFlow(); const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } const t = setTimeout(() => update({ diagram: fromRF(nodes, edges) }), 350); return () => clearTimeout(t); }, [nodes, edges]); // eslint-disable-line
  const onConnect = useCallback((c: Connection) => setEdges(es => addEdge({ ...c, id: uid('e'), label: 'modifies', ...edgeDefaults }, es)), [setEdges]);
  const selNode = nodes.find(n => n.selected); const selEdge = edges.find(e => e.selected);
  const add = (role: DiagramRole, text = ROLES[role].label, pos?: { x: number; y: number }) => { const p = pos ?? screenToFlowPosition({ x: window.innerWidth / 2 + Math.random() * 80 - 40, y: window.innerHeight / 2 + Math.random() * 80 - 40 }); const n: RFNode = { id: uid('n'), type: 'sentence', position: p, data: { text, role } }; setNodes(ns => [...ns.map(x => ({ ...x, selected: false })), { ...n, selected: true }]); return n.id; };

  const skeleton = () => { const s = uid('n'), v = uid('n'), o = uid('n'); setNodes(ns => [...ns, { id: s, type: 'sentence', position: { x: 0, y: 0 }, data: { text: 'Subject', role: 'subject' } }, { id: v, type: 'sentence', position: { x: 220, y: 0 }, data: { text: 'Verb', role: 'verb' } }, { id: o, type: 'sentence', position: { x: 440, y: 0 }, data: { text: 'Object', role: 'object' } }]); setEdges(es => [...es, { id: uid('e'), source: s, target: v, label: 'does', ...edgeDefaults }, { id: uid('e'), source: v, target: o, label: 'acts on', ...edgeDefaults }]); setTimeout(() => fitView({ padding: .3 }), 50); };
  const fromPhrasing = () => {
    const lines = project.phrasing; if (!lines?.length) return; const ns: RFNode[] = []; const es: Edge[] = []; const stack: { indent: number; id: string }[] = [];
    lines.forEach(l => { const id = uid('n'); ns.push({ id, type: 'sentence', position: { x: 0, y: 0 }, data: { text: l.text, role: l.indent === 0 ? (/^(and|but|or|for)\b/i.test(l.text) ? 'conjunction' : 'clause') : /^(and|but|or)\b/i.test(l.text) ? 'conjunction' : /^(of|in|to|by|through|unto|with|from|into|upon)\b/i.test(l.text) ? 'prep' : 'modifier' } }); while (stack.length && stack[stack.length - 1].indent >= l.indent) stack.pop(); if (stack.length) es.push({ id: uid('e'), source: stack[stack.length - 1].id, target: id, label: 'modifies', ...edgeDefaults }); stack.push({ indent: l.indent, id }); });
    setNodes(ns); setEdges(es); setTimeout(() => layout(ns, es), 30);
  };
  const layout = (ns: RFNode[] = nodes, es: Edge[] = edges) => {
    if (!ns.length) return; const kids = new Map<string, string[]>(); const hasParent = new Set<string>(); es.forEach(e => { if (!hasParent.has(e.target)) { kids.set(e.source, [...(kids.get(e.source) ?? []), e.target]); hasParent.add(e.target); } });
    const roots = ns.filter(n => !hasParent.has(n.id)).map(n => n.id); const build = (id: string, seen = new Set<string>()): any => ({ id, children: seen.has(id) ? [] : (kids.get(id) ?? []).map(c => build(c, new Set([...seen, id]))) });
    const root = hierarchy<any>({ id: '__root', children: roots.map(r => build(r)) }); d3tree<any>().nodeSize([250, 120])(root); const pos = new Map<string, { x: number; y: number }>(); root.descendants().forEach(d => d.data.id !== '__root' && pos.set(d.data.id, { x: d.x ?? 0, y: (d.y ?? 0) - 120 }));
    setNodes(cur => cur.map(n => ({ ...n, position: pos.get(n.id) ?? n.position }))); setTimeout(() => fitView({ padding: .25, duration: 300 }), 50);
  };

  return <div className="space-y-3">
    <Card className="flex flex-wrap items-center gap-2 p-3">
      {(Object.keys(ROLES) as DiagramRole[]).map(r => <Button key={r} size="sm" variant="outline" onClick={() => add(r)} style={{ borderColor: ROLES[r].color }}><Plus size={12} />{ROLES[r].label}</Button>)}
      <span className="mx-1 h-5 w-px bg-border" />
      <Button size="sm" variant="secondary" onClick={skeleton}>S–V–O skeleton</Button><Button size="sm" variant="secondary" disabled={!project.phrasing?.length} onClick={fromPhrasing}><Wand2 size={13} />From phrasing</Button><Button size="sm" variant="secondary" onClick={() => layout()}><LayoutTemplate size={13} />Auto-layout</Button>
    </Card>
    <Card className="flex min-h-[44px] flex-wrap items-center gap-2 p-2 text-sm">
      {selNode ? <><span className="text-muted-foreground">Selected node:</span><Select aria-label="Role" value={selNode.data.role} onChange={e => setNodes(ns => ns.map(n => n.id === selNode.id ? { ...n, data: { ...n.data, role: e.target.value as DiagramRole } } : n))}>{(Object.keys(ROLES) as DiagramRole[]).map(r => <option key={r} value={r}>{ROLES[r].label}</option>)}</Select>
        <Button size="sm" variant="ghost" onClick={() => { setNodes(ns => ns.filter(n => n.id !== selNode.id)); setEdges(es => es.filter(e => e.source !== selNode.id && e.target !== selNode.id)); }}><Trash2 size={13} />Delete</Button></> :
        selEdge ? <><span className="text-muted-foreground">Relationship label:</span><Input className="w-48" value={typeof selEdge.label === 'string' ? selEdge.label : ''} onChange={e => setEdges(es => es.map(x => x.id === selEdge.id ? { ...x, label: e.target.value } : x))} /><Button size="sm" variant="ghost" onClick={() => setEdges(es => es.filter(e => e.id !== selEdge.id))}><Trash2 size={13} />Delete</Button></> :
        <span className="text-muted-foreground">Drag from a node’s bottom handle to another node’s top handle to connect. Select a node or line to edit it. Delete/Backspace removes the selection.</span>}</Card>
    <div className="h-[520px] overflow-hidden rounded-lg border bg-card"><ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} nodeTypes={nodeTypes} colorMode={document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'} fitView minZoom={0.2} defaultEdgeOptions={edgeDefaults}>
      <Background gap={20} /><Controls /><MiniMap pannable zoomable className="!bg-card" /></ReactFlow></div></div>;
}
export default function DiagramModule(p: ModuleProps) { return <ReactFlowProvider><Inner {...p} /></ReactFlowProvider>; }
