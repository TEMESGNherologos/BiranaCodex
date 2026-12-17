import { useMemo, useState } from 'react';
import { Menu as MenuIcon, Info } from 'lucide-react';
import { LIBRARY, type Resource } from '../data/catalog';
import { useStore } from '../store';
import { useOutside, Cover } from './common';
import { openResource } from '../lib/open';
import { Shelf } from '../readest/BookPanel';
import { openBook } from '../lib/open';

type FacetKey = 'subject' | 'type' | 'author' | 'language' | 'tag';
let META: Record<string, { tags: string[]; priority: number }> = {};
const FACETS: { key: FacetKey; label: string }[] = [{ key: 'subject', label: 'Subject' }, { key: 'type', label: 'Type' }, { key: 'author', label: 'Author' }, { key: 'language', label: 'Language' }, { key: 'tag', label: 'My tags' }];
const vals = (r: Resource, k: FacetKey) => k === 'author' ? r.authors : k === 'tag' ? (META[r.id]?.tags ?? []) : [r[k] as string];

export default function LibraryFlyout() {
  const s = useStore(); const ref = useOutside(() => s.setFlyout(null)); META = s.resMeta;
  const [q, setQ] = useState(''); const [tab, setTab] = useState<'Library' | 'Store'>('Library'); const [sort, setSort] = useState<'title' | 'type' | 'language' | 'priority'>('title');
  const [facets, setFacets] = useState(false); const [info, setInfo] = useState(true); const [sel, setSel] = useState<Record<string, Set<string>>>({}); const [more, setMore] = useState<Record<string, boolean>>({});
  const [focus, setFocus] = useState<Resource | null>(null);

  const matches = (r: Resource, ignore?: FacetKey) => (!q || (r.title + ' ' + r.authors.join(' ') + ' ' + r.type).toLowerCase().includes(q.toLowerCase()))
    && FACETS.every(f => f.key === ignore || !sel[f.key]?.size || vals(r, f.key).some(v => sel[f.key].has(v)));
  const list = useMemo(() => LIBRARY.filter(r => matches(r)).sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) : sort === 'priority' ? (META[b.id]?.priority ?? 0) - (META[a.id]?.priority ?? 0) || a.title.localeCompare(b.title) : (a[sort] as string).localeCompare(b[sort] as string) || a.title.localeCompare(b.title)), [q, sel, sort]); // eslint-disable-line
  const counts = (k: FacetKey) => { const m = new Map<string, number>(); LIBRARY.filter(r => matches(r, k)).forEach(r => vals(r, k).forEach(v => m.set(v, (m.get(v) ?? 0) + 1))); return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
  const toggle = (k: string, v: string) => setSel(p => { const n = new Set(p[k] ?? []); n.has(v) ? n.delete(v) : n.add(v); return { ...p, [k]: n }; });

  return <div className="flyout lib" ref={ref} role="dialog" aria-label="Library">
    <div className="lib-top">
      <button className="icon-btn" aria-label="Toggle filters" aria-pressed={facets} onClick={() => setFacets(f => !f)}><MenuIcon size={18} /></button>
      <label className="find"><input placeholder="Find" aria-label="Find in library" autoFocus value={q} onChange={e => setQ(e.target.value)} /><b>{list.length}</b></label>
      <div className="seg" role="tablist">{(['Library', 'Store'] as const).map(t => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      <select className="sel" aria-label="Sort" value={sort} onChange={e => setSort(e.target.value as any)}><option value="title">by Title</option><option value="type">by Type</option><option value="language">by Language</option><option value="priority">by Priority</option></select>
      <button className="icon-btn" aria-label="Toggle details" aria-pressed={info} onClick={() => setInfo(i => !i)} style={{ color: 'var(--primary)' }}><Info size={18} /></button>
    </div>
    {tab === 'Store' ? <div className="empty" style={{ flex: 1, padding: 50 }}><h3>Store</h3><p>This local build has no store. Books you add stay on the device shelf, in the same formats Readest reads.</p></div> :
    <div className="lib-body" style={{ display: 'flex', minHeight: 0 }}>
      <div style={{ width: 280, flex: 'none', display: 'flex', borderRight: '1px solid var(--line)', minHeight: 0 }}><Shelf onOpen={id => { openBook(id); s.setFlyout(null) }} /></div>
      <div style={{ display: 'flex', flex: 1, minWidth: 0 }}>
      {facets && <aside className="facets" aria-label="Filters"><strong>Filter</strong>
        {FACETS.map(f => { const c = counts(f.key); const shown = more[f.key] ? c : c.slice(0, 8); return <div key={f.key}><h5>{f.label}</h5>
          {shown.map(([v, n]) => <label key={v}><input type="checkbox" checked={!!sel[f.key]?.has(v)} onChange={() => toggle(f.key, v)} />{v}<span>{n}</span></label>)}
          {c.length > 8 && <a onClick={() => setMore(m => ({ ...m, [f.key]: !m[f.key] }))}>{more[f.key] ? '« Less' : 'More »'}</a>}</div>; })}
      </aside>}
      <ul className="lib-list">{list.map(r => <li key={r.id}><button className={'lib-item' + (r.installed ? '' : ' off')} onMouseEnter={() => setFocus(r)} onFocus={() => setFocus(r)} onClick={() => openResource(r.id)}>
        <Cover r={r} /><div><div className="t">{r.title}</div><div className="m">{r.type}{r.authors.length ? ' · ' + r.authors.join('; ') : ''}{!r.installed && ' · not bundled'}</div></div></button></li>)}
        {!list.length && <li className="empty">No resources match.</li>}</ul>
      {info && <aside className="lib-info">{focus ? <>
        <Cover r={focus} lg /><h3 style={{ marginTop: 10 }}>{focus.title}</h3><div style={{ color: 'var(--muted)' }}>{focus.authors.join('; ') || '—'}</div>
        <dl className="kv" style={{ gridTemplateColumns: '80px 1fr' }}><dt>Type</dt><dd>{focus.type}</dd><dt>Language</dt><dd>{focus.language}</dd><dt>Status</dt><dd>{focus.installed ? 'Installed' : 'Catalog only'}</dd>{focus.license && <><dt>License</dt><dd>{focus.license}</dd></>}{focus.source && <><dt>Source</dt><dd>{focus.source}</dd></>}</dl>
        {focus.description && <p>{focus.description}</p>}
        <button className="btn sm" onClick={() => openResource(focus.id)}>{focus.installed ? 'Open' : 'Details'}</button><MetaEditor id={focus.id} /></> : <>
        <h3>Your library</h3><ul><li>{LIBRARY.filter(r => r.installed).length} bundled public-domain / open resources.</li><li>{LIBRARY.filter(r => !r.installed).length} catalog entries mirror the metadata from the page you supplied; content is not included.</li><li>Use the filter button to browse by subject, type, author or language.</li></ul></>}
      </aside>}
      </div>
      </div>}
  </div>;
}

/** Libronix-style resource prioritisation and tagging. */
function MetaEditor({ id }: { id: string }) {
  const meta = useStore(s => s.resMeta[id]) ?? { tags: [], priority: 0 }; const setMeta = useStore(s => s.setResMeta); const [t, setT] = useState('');
  return <div style={{ marginTop: 12, borderTop: '1px solid var(--line)', paddingTop: 8 }}>
    <div style={{ fontWeight: 600, marginBottom: 4 }}>Priority</div>
    <div role="group" aria-label="Priority">{[1, 2, 3, 4, 5].map(n => <button key={n} aria-label={`Priority ${n}`} aria-pressed={meta.priority >= n} style={{ fontSize: 18, color: meta.priority >= n ? '#e0a800' : 'var(--line2)' }} onClick={() => setMeta(id, { ...meta, priority: meta.priority === n ? 0 : n })}>★</button>)}</div>
    <div style={{ fontWeight: 600, margin: '8px 0 4px' }}>My tags</div>
    <div className="chips">{meta.tags.map(x => <button key={x} className="chip" title="Remove tag" onClick={() => setMeta(id, { ...meta, tags: meta.tags.filter(y => y !== x) })}>{x} ✕</button>)}</div>
    <form onSubmit={e => { e.preventDefault(); const v = t.trim(); if (v && !meta.tags.includes(v)) setMeta(id, { ...meta, tags: [...meta.tags, v] }); setT(''); }}><input className="field" style={{ width: '100%', marginTop: 6 }} placeholder="Add a tag and press Enter" aria-label="Add tag" value={t} onChange={e => setT(e.target.value)} /></form></div>;
}
