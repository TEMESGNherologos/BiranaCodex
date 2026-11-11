import { useEffect, useMemo, useState } from 'react';
import { Eraser, Plus, X } from 'lucide-react';
import type { Mark } from '@/study/lib/types';
import type { ModuleProps } from './types';
import { Button } from '@/study/ui/button';
import { Card, Input, Badge } from '@/study/ui/primitives';
import { cn, uid } from '@/study/lib/utils';

const STOP = new Set('the a an and of to in is it that for with as his her he she they them their you i we our us be was were are not by on at or but from this which who whom shall unto'.split(' '));

/** Remove [lo,hi] from every mark, splitting marks that straddle the range. */
export function eraseRange(marks: Mark[], lo: number, hi: number): Mark[] {
  const out: Mark[] = [];
  for (const m of marks) {
    if (m.to < lo || m.from > hi) { out.push(m); continue; }
    if (m.from < lo) out.push({ ...m, id: uid('m'), to: lo - 1 });
    if (m.to > hi) out.push({ ...m, id: uid('m'), from: hi + 1 });
  }
  return out;
}

export default function MarkupModule({ project, update, tokens, dir }: ModuleProps) {
  const { tags, marks } = project.markup;
  const [active, setActive] = useState<string | 'erase'>(tags[0]?.id ?? 'erase');
  const [drag, setDrag] = useState<{ a: number; b: number } | null>(null);
  const [repeats, setRepeats] = useState(true); const [newTag, setNewTag] = useState(''); const [color, setColor] = useState('#38bdf8');
  const setMarkup = (next: Partial<typeof project.markup>) => update(p => ({ markup: { ...p.markup, ...next } }));

  const apply = (lo: number, hi: number) => {
    if (active === 'erase') return setMarkup({ marks: eraseRange(marks, lo, hi) });
    setMarkup({ marks: [...eraseRange(marks, lo, hi), { id: uid('m'), tagId: active, from: lo, to: hi }] });
  };
  useEffect(() => {
    if (!drag) return;
    const up = () => { apply(Math.min(drag.a, drag.b), Math.max(drag.a, drag.b)); setDrag(null); };
    window.addEventListener('mouseup', up); return () => window.removeEventListener('mouseup', up);
  }); // eslint-disable-line

  const tokenTag = useMemo(() => { const m = new Map<number, string>(); marks.forEach(k => { for (let i = k.from; i <= k.to; i++) m.set(i, k.tagId); }); return m; }, [marks]);
  const color_ = (id?: string) => tags.find(t => t.id === id)?.color;
  const repeated = useMemo(() => { const c = new Map<string, number>(); tokens.forEach(t => t.key.length > 2 && !STOP.has(t.key) && c.set(t.key, (c.get(t.key) ?? 0) + 1)); return new Set([...c].filter(([, n]) => n >= 2).map(([k]) => k)); }, [tokens]);
  const text = (m: Mark) => tokens.slice(m.from, m.to + 1).map(t => t.text).join(' ');
  let lastV = -1;

  return <div className="flex flex-wrap items-start gap-4">
    <div className="min-w-[300px] flex-1 space-y-3">
      <Card className="flex flex-wrap items-center gap-2 p-3">
        {tags.map(t => <button key={t.id} onClick={() => setActive(t.id)} className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition', active === t.id ? 'ring-2 ring-ring' : 'opacity-80 hover:opacity-100')} style={{ background: t.color + '33', borderColor: t.color }}><span className="h-2 w-2 rounded-full" style={{ background: t.color }} />{t.label}</button>)}
        <button onClick={() => setActive('erase')} className={cn('flex items-center gap-1 rounded-full border px-3 py-1 text-xs', active === 'erase' && 'ring-2 ring-ring')}><Eraser size={12} />Eraser</button>
        <label className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground"><input type="checkbox" checked={repeats} onChange={e => setRepeats(e.target.checked)} />Underline repeated words</label>
      </Card>
      <Card className="select-none p-6" dir={dir}>
        <p className="font-serif text-[1.15rem] leading-[2.4]">
          {tokens.map(t => {
            const inDrag = drag && t.i >= Math.min(drag.a, drag.b) && t.i <= Math.max(drag.a, drag.b);
            const c = color_(tokenTag.get(t.i)); const showV = t.v !== lastV; lastV = t.v;
            return <span key={t.i}>{showV && <sup className="mr-1 font-sans text-[0.65rem] font-semibold text-primary">{t.v}</sup>}
              <span className={cn('tok', repeats && repeated.has(t.key) && 'underline decoration-dotted decoration-muted-foreground underline-offset-4')} style={{ background: inDrag ? (active === 'erase' ? 'hsl(var(--muted))' : (color_(active) ?? '#888') + '66') : c ? c + '55' : undefined, boxShadow: c && !inDrag ? `inset 0 -2px 0 ${c}` : undefined }}
                onMouseDown={e => { e.preventDefault(); setDrag({ a: t.i, b: t.i }); }} onMouseEnter={() => drag && setDrag({ a: drag.a, b: t.i })}>{t.text}</span>{' '}</span>;
          })}
        </p>
        <p className="mt-4 text-xs text-muted-foreground">Pick a tag, then click or drag across words. Choose Eraser to remove marks.</p>
      </Card>
      <Card className="flex flex-wrap items-center gap-2 p-3"><span className="text-sm font-medium">Custom tag</span>
        <Input className="w-44" placeholder="e.g. Contrast" value={newTag} onChange={e => setNewTag(e.target.value)} /><input type="color" aria-label="Tag colour" value={color} onChange={e => setColor(e.target.value)} className="h-9 w-10 cursor-pointer rounded border bg-transparent" />
        <Button size="sm" variant="secondary" disabled={!newTag.trim()} onClick={() => { const id = uid('t'); setMarkup({ tags: [...tags, { id, label: newTag.trim(), color }] }); setActive(id); setNewTag(''); }}><Plus size={14} />Add</Button></Card>
    </div>
    <Card className="h-fit w-full p-3 xl:w-[300px] xl:flex-none"><h3 className="mb-2 text-sm font-semibold">Observations <Badge className="ml-1">{marks.length}</Badge></h3>
      {!marks.length && <p className="text-sm text-muted-foreground">Marked words appear here. Add a note to each observation.</p>}
      <div className="max-h-[60vh] space-y-2 overflow-auto">{[...marks].sort((a, b) => a.from - b.from).map(m => <div key={m.id} className="rounded-md border p-2 text-sm" style={{ borderLeft: `4px solid ${color_(m.tagId)}` }}>
        <div className="flex items-start justify-between gap-2"><div><div className="text-xs font-medium text-muted-foreground">{tags.find(t => t.id === m.tagId)?.label}</div><div className="font-serif">“{text(m)}”</div></div>
          <button aria-label="Remove mark" className="text-muted-foreground hover:text-foreground" onClick={() => setMarkup({ marks: marks.filter(x => x.id !== m.id) })}><X size={14} /></button></div>
        <Input className="mt-1.5 h-7 text-xs" placeholder="Note…" value={m.note ?? ''} onChange={e => setMarkup({ marks: marks.map(x => x.id === m.id ? { ...x, note: e.target.value } : x) })} /></div>)}</div></Card>
  </div>;
}
