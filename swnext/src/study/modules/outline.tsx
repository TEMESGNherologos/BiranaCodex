import { Copy, Download, FileText, Plus, X } from 'lucide-react';
import type { BracketNode } from '../lib/types';
import type { ModuleProps } from './types';
import { Button } from '../ui/button';
import { Card, Input } from '../ui/primitives';
import { bracketsFromPhrasing, fromArcs } from './brackets';
import { useStore } from '@/store';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
const marker = (depth: number, i: number) => [() => `${ROMAN[i] ?? i + 1}.`, () => `${String.fromCharCode(65 + (i % 26))}.`, () => `${i + 1}.`, () => `${String.fromCharCode(97 + (i % 26))}.`, () => `(${i + 1})`, () => `(${String.fromCharCode(97 + (i % 26))})`][Math.min(depth, 5)]();
export function flatten(tree: BracketNode[], depth = 0): { depth: number; mark: string; text: string; role: string }[] { return tree.flatMap((n, i) => [{ depth, mark: marker(depth, i), text: n.text, role: n.role }, ...flatten(n.children, depth + 1)]); }

/** Teaching / sermon outline derived from the Brackets tree, plus application, illustration and discussion lists. */
export default function OutlineModule({ project, update }: ModuleProps) {
  const sm = project.sermon ?? { title: '', applications: [], illustrations: [], questions: [] }; const set = (p: Partial<typeof sm>) => update({ sermon: { ...sm, ...p } });
  const rows = flatten(project.brackets);
  const md = () => [`# ${sm.title || project.title}`, project.mainPoint && `**Big idea:** ${project.mainPoint}`, '## Outline', ...rows.map(r => `${'    '.repeat(r.depth)}${r.mark} ${r.text}${r.role !== 'none' ? ` _(${r.role})_` : ''}`),
    sm.applications.length ? '## Application\n' + sm.applications.map(a => `- ${a}`).join('\n') : '', sm.illustrations.length ? '## Illustrations\n' + sm.illustrations.map(a => `- ${a}`).join('\n') : '', sm.questions.length ? '## Discussion questions\n' + sm.questions.map((a, i) => `${i + 1}. ${a}`).join('\n') : ''].filter(Boolean).join('\n\n');
  const List = ({ title, items, k }: { title: string; items: string[]; k: 'applications' | 'illustrations' | 'questions' }) => <Card className="p-3"><h3 className="mb-2 text-sm font-semibold">{title}</h3>
    {items.map((t, i) => <div key={i} className="mb-1.5 flex gap-1.5"><Input value={t} aria-label={`${title} ${i + 1}`} onChange={e => set({ [k]: items.map((x, j) => j === i ? e.target.value : x) })} /><Button variant="ghost" size="icon" aria-label="Remove" onClick={() => set({ [k]: items.filter((_, j) => j !== i) })}><X size={14} /></Button></div>)}
    <Button size="sm" variant="outline" onClick={() => set({ [k]: [...items, ''] })}><Plus size={13} />Add</Button></Card>;
  return <div className="mx-auto max-w-3xl space-y-3">
    <Card className="space-y-2 p-3"><Input aria-label="Sermon or lesson title" placeholder="Sermon / lesson title" value={sm.title} onChange={e => set({ title: e.target.value })} className="font-semibold" />
      <p className="text-sm"><span className="text-muted-foreground">Big idea (from Arc): </span>{project.mainPoint || <i className="text-muted-foreground">not set yet — write it in the Arc tab</i>}</p></Card>
    <Card className="p-4"><div className="mb-2 flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold">Outline</h3><span className="text-xs text-muted-foreground">from the Brackets tab</span><span className="flex-1" />
      <Button size="sm" variant="outline" disabled={!project.arcs.rels.length} onClick={() => update({ brackets: fromArcs(project.arcs) })}>Build from arcs</Button><Button size="sm" variant="outline" disabled={!project.phrasing} onClick={() => update({ brackets: bracketsFromPhrasing(project.phrasing!) })}>Build from phrasing</Button></div>
      {!rows.length ? <p className="text-sm text-muted-foreground">No outline yet. Build one from your arcs or phrasing, then refine it in Brackets.</p> : <ol className="font-serif text-[1.02rem] leading-7">{rows.map((r, i) => <li key={i} style={{ marginLeft: r.depth * 22, listStyle: 'none' }}><span className="mr-2 inline-block w-7 font-sans text-sm font-semibold text-primary">{r.mark}</span>{r.text}{r.role !== 'none' && <span className="ml-2 font-sans text-xs text-muted-foreground">{r.role}</span>}</li>)}</ol>}</Card>
    <List title="Applications" items={sm.applications} k="applications" /><List title="Illustrations" items={sm.illustrations} k="illustrations" /><List title="Discussion questions" items={sm.questions} k="questions" />
    <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => { navigator.clipboard?.writeText(md()); useStore.getState().say('Outline copied as Markdown'); }}><Copy size={14} />Copy Markdown</Button>
      <Button variant="outline" onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([md()], { type: 'text/markdown' })); a.download = `${(sm.title || project.title).replace(/\W+/g, '-')}.md`; a.click(); }}><Download size={14} />Download .md</Button>
      <Button variant="outline" onClick={() => { const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); update({ notes: project.notes + `<h2>${esc(sm.title || project.title)}</h2><p>${esc(project.mainPoint)}</p><ul>${rows.map(r => `<li>${esc(r.mark + ' ' + r.text)}</li>`).join('')}</ul>` }); useStore.getState().say('Outline added to Notes'); }}><FileText size={14} />Add to Notes</Button></div></div>;
}
