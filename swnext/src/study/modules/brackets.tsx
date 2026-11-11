import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, ArrowUp, ArrowDown, IndentIncrease, IndentDecrease, Trash2, Wand2, GitBranch } from 'lucide-react';
import type { BracketNode, BracketRole, ArcState } from '@/study/lib/types';
import { REL_META } from '@/study/lib/types';
import type { ModuleProps } from './types';
import { Button } from '@/study/ui/button';
import { Card, Input, Select } from '@/study/ui/primitives';
import { cn, uid } from '@/study/lib/utils';
import { layoutArcs } from './arcing';

const ROLE: Record<BracketRole, { label: string; cls: string }> = {
  main: { label: 'Main idea', cls: 'border-l-amber-400 bg-amber-400/10' }, support: { label: 'Supporting idea', cls: 'border-l-sky-400 bg-sky-400/10' },
  detail: { label: 'Detail', cls: 'border-l-emerald-400 bg-emerald-400/10' }, none: { label: '—', cls: 'border-l-border' },
};
type Tree = BracketNode[];
const mapTree = (t: Tree, id: string, fn: (n: BracketNode) => BracketNode): Tree => t.map(n => n.id === id ? fn(n) : { ...n, children: mapTree(n.children, id, fn) });
const removeNode = (t: Tree, id: string): Tree => t.filter(n => n.id !== id).map(n => ({ ...n, children: removeNode(n.children, id) }));
/** Move up/down among siblings. */
function moveSibling(t: Tree, id: string, d: -1 | 1): Tree { const i = t.findIndex(n => n.id === id); if (i >= 0) { const j = i + d; if (j < 0 || j >= t.length) return t; const c = [...t]; [c[i], c[j]] = [c[j], c[i]]; return c; } return t.map(n => ({ ...n, children: moveSibling(n.children, id, d) })); }
/** Indent: become last child of previous sibling. */
function indent(t: Tree, id: string): Tree { const i = t.findIndex(n => n.id === id); if (i > 0) { const node = t[i], prev = t[i - 1]; return [...t.slice(0, i - 1), { ...prev, collapsed: false, children: [...prev.children, node] }, ...t.slice(i + 1)]; } return t.map(n => ({ ...n, children: indent(n.children, id) })); }
/** Outdent: become next sibling of parent. */
function outdent(t: Tree, id: string): Tree { for (let i = 0; i < t.length; i++) { const k = t[i].children.findIndex(c => c.id === id); if (k >= 0) { const node = t[i].children[k]; const parent = { ...t[i], children: t[i].children.filter(c => c.id !== id) }; return [...t.slice(0, i), parent, node, ...t.slice(i + 1)]; } } return t.map(n => ({ ...n, children: outdent(n.children, id) })); }
const addChild = (t: Tree, id: string): Tree => mapTree(t, id, n => ({ ...n, collapsed: false, children: [...n.children, { id: uid('b'), text: 'New idea', role: 'support', children: [] }] }));

/** Convert arcing into an outline: a relation becomes a node whose children are its two members. */
export function bracketsFromPhrasing(lines: { text: string; indent: number }[]): Tree { const out: BracketNode[] = []; const stack: { indent: number; node: BracketNode }[] = []; lines.forEach(l => { const node: BracketNode = { id: uid('b'), text: l.text, role: 'none', children: [] }; while (stack.length && stack[stack.length - 1].indent >= l.indent) stack.pop(); (stack.length ? stack[stack.length - 1].node.children : out).push(node); stack.push({ indent: l.indent, node }); }); return out; }
export function fromArcs(a: ArcState): Tree {
  const L = layoutArcs(a); const prop = new Map(a.props.map(p => [p.id, p])); const rel = new Map(a.rels.map(r => [r.id, r]));
  const build = (id: string): BracketNode => { const p = prop.get(id); if (p) return { id: uid('b'), text: p.text, role: 'none', children: [] }; const r = rel.get(id)!; return { id: uid('b'), text: `${REL_META[r.type].label} (${REL_META[r.type].connective})`, role: 'support', children: [build(r.to), build(r.from)] }; };
  const roots = [...a.props.map(p => p.id), ...a.rels.map(r => r.id)].filter(id => !L.parent.has(id)); return roots.map(build);
}

export default function BracketsModule({ project, update }: ModuleProps) {
  const tree = project.brackets; const set = (t: Tree) => update({ brackets: t });
  if (!tree.length) return <Card className="mx-auto grid max-w-xl place-items-center gap-4 p-10 text-center"><h2 className="text-lg font-semibold">Bracket the thought structure</h2>
    <p className="text-sm text-muted-foreground">Group ideas hierarchically: which thought is central and which ones support it. Build from your phrasing or arcs, or start empty.</p>
    <div className="flex flex-wrap justify-center gap-2">
      <Button disabled={!project.phrasing} onClick={() => { const out: BracketNode[] = []; const stack: { indent: number; node: BracketNode }[] = []; project.phrasing!.forEach(l => { const node: BracketNode = { id: uid('b'), text: l.text, role: 'none', children: [] }; while (stack.length && stack[stack.length - 1].indent >= l.indent) stack.pop(); (stack.length ? stack[stack.length - 1].node.children : out).push(node); stack.push({ indent: l.indent, node }); }); set(out); }}><Wand2 size={15} />From phrasing</Button>
      <Button disabled={!project.arcs.props.length} variant="secondary" onClick={() => set(fromArcs(project.arcs))}><GitBranch size={15} />From arcs</Button>
      <Button variant="outline" onClick={() => set([{ id: uid('b'), text: 'Main idea', role: 'main', children: [] }])}>Start empty</Button></div></Card>;
  const Node = ({ n, depth }: { n: BracketNode; depth: number }) => <div className="mt-1.5">
    <div className={cn('group flex items-start gap-2 rounded-md border-l-4 px-2 py-1.5', ROLE[n.role].cls)}>
      <button aria-label={n.collapsed ? 'Expand' : 'Collapse'} className={cn('mt-1.5 text-muted-foreground', !n.children.length && 'invisible')} onClick={() => set(mapTree(tree, n.id, x => ({ ...x, collapsed: !x.collapsed })))}>{n.collapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}</button>
      <Input value={n.text} onChange={e => set(mapTree(tree, n.id, x => ({ ...x, text: e.target.value })))} className="h-8 flex-1 border-transparent bg-transparent font-serif text-[0.95rem] shadow-none hover:border-input" aria-label="Idea text" />
      <Select aria-label="Role" value={n.role} onChange={e => set(mapTree(tree, n.id, x => ({ ...x, role: e.target.value as BracketRole })))} className="h-8 w-36 flex-none text-xs">{(Object.keys(ROLE) as BracketRole[]).map(r => <option key={r} value={r}>{ROLE[r].label}</option>)}</Select>
      <span className="flex flex-none opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
        <Button variant="ghost" size="icon" aria-label="Add sub-idea" onClick={() => set(addChild(tree, n.id))}><Plus size={14} /></Button><Button variant="ghost" size="icon" aria-label="Indent" onClick={() => set(indent(tree, n.id))}><IndentIncrease size={14} /></Button>
        <Button variant="ghost" size="icon" aria-label="Outdent" onClick={() => set(outdent(tree, n.id))}><IndentDecrease size={14} /></Button><Button variant="ghost" size="icon" aria-label="Move up" onClick={() => set(moveSibling(tree, n.id, -1))}><ArrowUp size={14} /></Button>
        <Button variant="ghost" size="icon" aria-label="Move down" onClick={() => set(moveSibling(tree, n.id, 1))}><ArrowDown size={14} /></Button><Button variant="ghost" size="icon" aria-label="Delete" onClick={() => set(removeNode(tree, n.id))}><Trash2 size={14} /></Button></span></div>
    {!n.collapsed && n.children.length > 0 && <div className="ml-5 border-l-2 border-dashed border-border pl-3">{n.children.map(c => <Node key={c.id} n={c} depth={depth + 1} />)}</div>}</div>;
  return <div className="mx-auto max-w-4xl space-y-3"><Card className="flex flex-wrap items-center gap-2 p-3 text-xs text-muted-foreground">Hover a row for controls. Indent makes an idea a child of the one above it.
    <Button className="ml-auto" size="sm" variant="outline" onClick={() => set([...tree, { id: uid('b'), text: 'New idea', role: 'main', children: [] }])}><Plus size={13} />Add top-level idea</Button>
    <Button size="sm" variant="outline" onClick={() => confirm('Discard this outline?') && set([])}>Start over</Button></Card>
    <Card className="p-4">{tree.map(n => <Node key={n.id} n={n} depth={0} />)}</Card></div>;
}
