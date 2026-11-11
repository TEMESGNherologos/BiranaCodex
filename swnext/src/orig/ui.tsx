import { booksSync } from '@/lib/data';
export function downloadCSV(name: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => { const s = String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click();
}
/** Horizontal bar chart; bars are buttons when onPick is given. */
export function HBar({ items, onPick, active, max }: { items: { key: string; label: string; value: number }[]; onPick?: (k: string) => void; active?: string | null; max?: number }) {
  const m = max ?? Math.max(1, ...items.map(i => i.value));
  return <div role="list" style={{ display: 'grid', gap: 2 }}>{items.map(i => <div role="listitem" key={i.key} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
    <button style={{ width: 110, textAlign: 'left', fontWeight: active === i.key ? 700 : 400, color: onPick ? 'var(--primary)' : 'inherit' }} disabled={!onPick} onClick={() => onPick?.(active === i.key ? '' : i.key)}>{i.label}</button>
    <div style={{ flex: 1, background: 'var(--chip)', borderRadius: 3, height: 10 }}><div style={{ width: `${(i.value / m) * 100}%`, height: 10, borderRadius: 3, background: active === i.key ? 'var(--accent)' : 'var(--primary)' }} /></div>
    <span style={{ width: 36, textAlign: 'right', color: 'var(--muted)' }}>{i.value}</span></div>)}</div>;
}
export const bookItems = (counts: Map<string, number>) => booksSync().filter(b => counts.has(b.id)).map(b => ({ key: b.id, label: b.name, value: counts.get(b.id)! }));
