import { useEffect, useRef, useState } from 'react';
import { Wand2, IndentIncrease, IndentDecrease, Trash2, RotateCcw } from 'lucide-react';
import type { PhraseLine } from '@/study/lib/types';
import type { ModuleProps } from './types';
import { seedPhrasing } from '@/study/lib/text';
import { Button } from '@/study/ui/button';
import { Card } from '@/study/ui/primitives';
import { uid } from '@/study/lib/utils';

export default function PhrasingModule({ project, update, verses, dir }: ModuleProps) {
  const lines = project.phrasing; const refs = useRef(new Map<string, HTMLTextAreaElement>()); const [focus, setFocus] = useState<{ id: string; pos: number } | null>(null);
  const set = (next: PhraseLine[]) => update({ phrasing: next });
  useEffect(() => { if (!focus) return; const el = refs.current.get(focus.id); if (el) { el.focus(); el.setSelectionRange(focus.pos, focus.pos); setFocus(null); } });
  const grow = (el: HTMLTextAreaElement | null) => { if (el) { el.style.height = '0px'; el.style.height = el.scrollHeight + 'px'; } };

  if (!lines) return <Card className="mx-auto grid max-w-xl place-items-center gap-4 p-10 text-center">
    <h2 className="text-lg font-semibold">Phrase the passage</h2>
    <p className="text-sm text-muted-foreground">Break the text into phrases and indent each phrase under the one it modifies. Start from an automatic first pass or one line per verse.</p>
    <div className="flex gap-2"><Button onClick={() => set(seedPhrasing(verses))}><Wand2 size={15} />Auto-split (heuristic)</Button><Button variant="outline" onClick={() => set(verses.map(v => ({ id: uid('ph'), text: v.text, indent: 0, v: v.v })))}>One line per verse</Button></div>
    <p className="text-xs text-muted-foreground">The auto-split is rule-based (punctuation and conjunctions), not AI. Expect to adjust it.</p></Card>;

  const idx = (id: string) => lines.findIndex(l => l.id === id);
  const key = (e: React.KeyboardEvent<HTMLTextAreaElement>, l: PhraseLine) => {
    const el = e.currentTarget; const i = idx(l.id); const s = el.selectionStart, end = el.selectionEnd;
    if (e.key === 'Enter') { e.preventDefault(); const a = el.value.slice(0, s).trimEnd(), b = el.value.slice(end).trimStart(); const nl = { id: uid('ph'), text: b, indent: l.indent, v: l.v }; const next = [...lines]; next.splice(i, 1, { ...l, text: a }, nl); set(next); setFocus({ id: nl.id, pos: 0 }); }
    else if (e.key === 'Backspace' && s === 0 && end === 0 && i > 0) { e.preventDefault(); const prev = lines[i - 1]; const next = [...lines]; next.splice(i - 1, 2, { ...prev, text: (prev.text + ' ' + l.text).trim() }); set(next); setFocus({ id: prev.id, pos: prev.text.length + 1 }); }
    else if (e.key === 'Tab') { e.preventDefault(); set(lines.map(x => x.id === l.id ? { ...x, indent: Math.max(0, Math.min(8, x.indent + (e.shiftKey ? -1 : 1))) } : x)); }
    else if (e.key === 'ArrowUp' && s === 0 && i > 0) { e.preventDefault(); setFocus({ id: lines[i - 1].id, pos: lines[i - 1].text.length }); }
    else if (e.key === 'ArrowDown' && s === el.value.length && i < lines.length - 1) { e.preventDefault(); setFocus({ id: lines[i + 1].id, pos: 0 }); }
  };
  let lastV = -1;
  return <div className="mx-auto max-w-4xl space-y-3">
    <Card className="flex flex-wrap items-center gap-2 p-3 text-xs text-muted-foreground"><span><kbd className="rounded border px-1">Enter</kbd> split</span><span><kbd className="rounded border px-1">Backspace</kbd> at start merges</span><span><kbd className="rounded border px-1">Tab</kbd>/<kbd className="rounded border px-1">Shift+Tab</kbd> indent</span>
      <Button className="ml-auto" size="sm" variant="outline" onClick={() => confirm('Discard your phrasing and start over?') && update({ phrasing: null })}><RotateCcw size={13} />Start over</Button></Card>
    <Card className="p-5" dir={dir}>{lines.map(l => { const showV = l.v !== lastV; lastV = l.v; return <div key={l.id} className="group flex items-start gap-2">
      <span className="w-6 flex-none pt-1.5 text-right font-sans text-[0.7rem] font-semibold text-primary">{showV ? l.v : ''}</span>
      <div className="flex-1 border-l-2 border-primary/20 pl-3" style={{ marginLeft: l.indent * 28 }}>
        <textarea ref={el => { if (el) { refs.current.set(l.id, el); grow(el); } else refs.current.delete(l.id); }} rows={1} value={l.text} onInput={e => grow(e.currentTarget)} onKeyDown={e => key(e, l)} onChange={e => set(lines.map(x => x.id === l.id ? { ...x, text: e.target.value } : x))} aria-label={`Phrase ${l.v}`} className="w-full resize-none overflow-hidden bg-transparent py-1 font-serif text-[1.1rem] leading-7 outline-none focus:bg-accent/40" /></div>
      <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
        <Button variant="ghost" size="icon" aria-label="Outdent" onClick={() => set(lines.map(x => x.id === l.id ? { ...x, indent: Math.max(0, x.indent - 1) } : x))}><IndentDecrease size={14} /></Button>
        <Button variant="ghost" size="icon" aria-label="Indent" onClick={() => set(lines.map(x => x.id === l.id ? { ...x, indent: Math.min(8, x.indent + 1) } : x))}><IndentIncrease size={14} /></Button>
        <Button variant="ghost" size="icon" aria-label="Delete phrase" onClick={() => lines.length > 1 && set(lines.filter(x => x.id !== l.id))}><Trash2 size={14} /></Button></div></div>; })}</Card>
  </div>;
}
