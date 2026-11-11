import { useState } from 'react';
import type { Passage } from '../lib/types';
import { TRANSLATIONS, parseRef, booksSync } from '../lib/text';
import { Input, Select } from './primitives';
import { Button } from './button';

/** Translation + book + chapter + verse range. */
export default function PassagePicker({ value, onChange }: { value: Passage; onChange: (p: Passage) => void }) {
  const books = booksSync(); const [q, setQ] = useState(''); const book = books.find(b => b.id === value.book);
  const set = (patch: Partial<Passage>) => onChange({ ...value, ...patch });
  return <div className="flex flex-wrap items-center gap-2">
    <Select aria-label="Translation" value={value.translation} onChange={e => set({ translation: e.target.value })}>{TRANSLATIONS.map(t => <option key={t.id} value={t.id}>{t.abbr}</option>)}</Select>
    <Select aria-label="Book" value={value.book} onChange={e => set({ book: e.target.value, ch: 1, v1: 1, v2: 1 })}>{books.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</Select>
    <Select aria-label="Chapter" value={value.ch} onChange={e => set({ ch: +e.target.value, v1: 1, v2: 1 })}>{Array.from({ length: book?.ch ?? 1 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</Select>
    <span className="text-sm text-muted-foreground">verses</span>
    <Input aria-label="From verse" type="number" min={1} className="w-16" value={value.v1} onChange={e => { const v = Math.max(1, +e.target.value || 1); set({ v1: v, v2: Math.max(v, value.v2) }); }} />
    <span>–</span>
    <Input aria-label="To verse" type="number" min={value.v1} className="w-16" value={value.v2} onChange={e => set({ v2: Math.max(value.v1, +e.target.value || value.v1) })} />
    <form className="flex gap-1" onSubmit={e => { e.preventDefault(); const r = parseRef(q); if (r) { onChange({ ...value, book: r.book, ch: r.ch, v1: r.v ?? 1, v2: r.v2 ?? r.v ?? 1 }); setQ(''); } }}>
      <Input aria-label="Type a reference" placeholder="Rom 1:16-17" className="w-32" value={q} onChange={e => setQ(e.target.value)} /><Button variant="secondary" size="sm">Go</Button></form>
  </div>;
}
