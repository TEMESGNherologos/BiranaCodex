import { useEffect, useRef, useState, type ReactNode } from 'react';
import { type Resource } from '../data/catalog';

export function Cover({ r, lg }: { r: Pick<Resource, 'abbr' | 'title' | 'color'> & { installed?: boolean }; lg?: boolean }) {
  const label = r.abbr ?? r.title.split(/\s+/).slice(0, 3).join(' ');
  return <div className={'cover' + (lg ? ' lg' : '')} style={{ background: r.color ?? '#555', opacity: r.installed === false ? .75 : 1 }}>{label}</div>;
}
/** Dismiss-on-outside-click wrapper for menus and flyouts. */
export function useOutside(cb: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) cb(); };
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') cb(); };
    const t = setTimeout(() => document.addEventListener('mousedown', h), 0);
    document.addEventListener('keydown', k);
    return () => { clearTimeout(t); document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, [cb]);
  return ref;
}
export function Menu({ onClose, style, children }: { onClose: () => void; style?: React.CSSProperties; children: ReactNode }) {
  const ref = useOutside(onClose);
  return <div className="menu" ref={ref} style={style}>{children}</div>;
}
export function PopButton({ label, icon, items, className = 'tbtn', title }: { label?: ReactNode; icon?: ReactNode; className?: string; title?: string; items: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return <span style={{ position: 'relative', display: 'inline-block' }}>
    <button className={className} title={title} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(o => !o)}>{icon}{label}</button>
    {open && <Menu onClose={() => setOpen(false)} style={{ top: '100%', left: 0 }}>{items(() => setOpen(false))}</Menu>}
  </span>;
}
/** Opening-book mark used while the workspace or a panel is still coming in. */
export function LoadingMark({ text = "Loading", fill = false }: { text?: string; fill?: boolean }) {
  return <div className={"boot" + (fill ? " boot-fill" : "")} role="status" aria-live="polite">
    <div className="boot-mark" aria-hidden="true"><span className="boot-cover" /><span className="boot-leaf" /></div>
    <p className="boot-label">{text}<span className="boot-dots"><i /><i /><i /></span></p>
  </div>;
}
export const Spinner = () => <LoadingMark />;
export function useAsync<T>(fn: () => Promise<T>, deps: any[]): { data?: T; error?: string } {
  const [s, set] = useState<{ data?: T; error?: string }>({});
  useEffect(() => { let live = true; set({}); fn().then(d => live && set({ data: d })).catch(e => live && set({ error: String(e) })); return () => { live = false; }; }, deps); // eslint-disable-line
  return s;
}
export const initials = (s: string) => s.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
export const hue = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 38% 38%)`; };
