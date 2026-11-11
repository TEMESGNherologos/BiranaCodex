import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Menu as MenuIcon, MoreVertical, Star, Search as SearchIcon, MessageSquarePlus } from 'lucide-react';
import { useStore, type Tab } from '../store';
import { loadFactbook, loadBooks, fmtVid, fromVid, yearLabel, eastonSegments, type Factbook, type Person, type Place, type Evt } from '../lib/data';
import { COUNSELING, type ThemeNode } from '../data/themes';
import { Spinner, PopButton, hue, initials } from '../components/common';
import { openFactbook, openBible, openSearch, openAssistant } from '../lib/open';
import { EastonText } from './ReaderPanel';
import { CommentDock, type CommentAnchor } from '../editors/CommentDock';

type Entry = { type: 'person' | 'place' | 'event' | 'term' | 'group'; id: string };
const SUBS = ['All', 'Biblical', 'Library', 'Theological', 'Counseling'] as const;
const ekey = (e: Entry) => `${e.type}:${e.id}`;

function nameOf(fb: Factbook, e: Entry) { return e.type === 'person' ? fb.P.get(e.id)?.n : e.type === 'place' ? fb.L.get(e.id)?.n : e.type === 'event' ? fb.E.get(e.id)?.n : e.type === 'term' ? fb.easton[e.id]?.t : e.id; }

export default function FactbookPanel({ tab }: { tab: Tab }) {
  const s = useStore(); const p = tab.props; const fb = useAsyncFb(); useAsyncBooks();
  const patch = (x: Record<string, any>) => s.updateTab(tab.id, t => ({ props: { ...t.props, ...x } }));
  const entry: Entry = p.entry ?? { type: 'person', id: 'jesus_905' }; const hist: Entry[] = p.hist ?? [entry]; const hi: number = p.hi ?? hist.length - 1;
  const [q, setQ] = useState(''); const [focus, setFocus] = useState(false); const [dock, setDock] = useState<CommentAnchor | null>(null);
  const label = fb ? nameOf(fb, entry) ?? '' : '';
  useEffect(() => { setQ(label); }, [label]);
  useEffect(() => { if (label) s.updateTab(tab.id, { title: label.length > 22 ? label.slice(0, 21) + '…' : label }); }, [label]); // eslint-disable-line
  const nav = (e: Entry) => { const h = [...hist.slice(0, hi + 1), e]; patch({ entry: e, hist: h, hi: h.length - 1 }); };
  const jump = (i: number) => patch({ entry: hist[i], hi: i });

  const matches = useMemo(() => { if (!fb || !q || q === label) return []; const k = q.toLowerCase(); const out: { e: Entry; n: string; sub: string }[] = [];
    for (const x of fb.people) { if (x.n.toLowerCase().startsWith(k)) out.push({ e: { type: 'person', id: x.i }, n: x.n, sub: 'Person' }); if (out.length > 5) break; }
    for (const x of fb.places) { if (x.n.toLowerCase().startsWith(k)) out.push({ e: { type: 'place', id: x.i }, n: x.n, sub: 'Place' }); if (out.length > 9) break; }
    for (const x of fb.events) { if (x.n.toLowerCase().includes(k)) out.push({ e: { type: 'event', id: x.i }, n: x.n, sub: 'Event' }); if (out.length > 12) break; }
    for (const [id, t] of Object.entries(fb.easton)) { if (t.t?.toLowerCase().startsWith(k)) out.push({ e: { type: 'term', id }, n: t.t, sub: 'Dictionary' }); if (out.length > 16) break; }
    return out; }, [fb, q, label]);

  const fav = s.favs.some(f => f.kind === 'entity' && f.data.id === entry.id && f.data.type === entry.type);
  return <>
    <div className="ptool">
      <button className={'tbtn' + (p.tree ? ' on' : '')} aria-label="Toggle theme tree" aria-pressed={!!p.tree} onClick={() => patch({ tree: !p.tree })}><MenuIcon size={16} /></button>
      <div style={{ position: 'relative' }}>
        <input className="field" style={{ width: 230 }} aria-label="Factbook entry" value={q} onChange={e => setQ(e.target.value)} onFocus={e => { setFocus(true); e.currentTarget.select(); }} onBlur={() => setTimeout(() => setFocus(false), 150)}
          onKeyDown={e => { if (e.key === 'Enter' && matches[0]) { nav(matches[0].e); (e.target as HTMLInputElement).blur(); } }} />
        {focus && matches.length > 0 && <div className="go-suggest" style={{ top: 32, left: 0, width: 280 }}>{matches.map((m, i) => <button key={i} onMouseDown={() => nav(m.e)}>{m.n}<small>{m.sub}</small></button>)}</div>}
      </div>
      <button className="tbtn" aria-label="Back" disabled={hi <= 0} onClick={() => jump(hi - 1)}><ChevronLeft size={16} /></button>
      <button className="tbtn" aria-label="Forward" disabled={hi >= hist.length - 1} onClick={() => jump(hi + 1)}><ChevronRight size={16} /></button>
      <PopButton icon={<ChevronDown size={13} />} title="History" items={close => <>{hist.map((h, i) => ({ h, i })).reverse().map(({ h, i }) => <button key={i} onClick={() => { close(); jump(i); }}>{fb ? nameOf(fb, h) : h.id}</button>)}</>} />
      <span style={{ flex: 1 }} />
      <button className="tbtn" aria-label="Comment on this entry" onClick={() => setDock({ anchorKey: `factbook:${entry.type}:${entry.id}`, resId: 'factbook', label: label || 'Factbook entry', where: 'anywhere' })}><MessageSquarePlus size={16} />Comment</button>
      <button className="tbtn" aria-label="Favorite" aria-pressed={fav} onClick={() => s.toggleFav({ kind: 'entity', label, data: entry })}><Star size={16} fill={fav ? 'currentColor' : 'none'} /></button>
      <PopButton icon={<MoreVertical size={16} />} title="Panel options" items={close => <><button onClick={() => { close(); openSearch(label); }}>Search for “{label}”</button><button onClick={() => { close(); openAssistant(`Tell me about ${label}`); }}>Ask the Study Assistant</button><button onClick={() => { close(); patch({ tree: !p.tree }); }}>Toggle tree</button></>} />
    </div>
    <div className="fb">
      {p.tree && fb && <Tree fb={fb} entry={entry} theme={p.theme ?? 'type'} setTheme={t => patch({ theme: t })} onPick={nav} />}
      <div className="fb-main">{!fb ? <Spinner /> : <EntryView fb={fb} entry={entry} sub={p.sub ?? 'All'} setSub={x => patch({ sub: x })} nav={nav} label={label} />}</div>
    </div>
    {dock && <CommentDock anchor={dock} onClose={() => setDock(null)} />}
  </>;
}
function useAsyncFb() { const [fb, set] = useState<Factbook | null>(null); useEffect(() => { loadFactbook().then(set); }, []); return fb; }
function useAsyncBooks() { const [, set] = useState(0); useEffect(() => { loadBooks().then(() => set(1)); }, []); }

/* ---------------------------------------------------------------- left tree */
function Tree({ fb, entry, theme, setTheme, onPick }: { fb: Factbook; entry: Entry; theme: string; setTheme: (t: string) => void; onPick: (e: Entry) => void }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const tog = (k: string) => setOpen(o => ({ ...o, [k]: !o[k] }));
  const cat = (k: string, name: string, kids: React.ReactNode, depth = 0) => <div key={k}><button className="cat" style={{ paddingLeft: 8 + depth * 14 }} aria-expanded={!!open[k]} onClick={() => tog(k)}>{open[k] ? <ChevronDown size={12} /> : <ChevronRight size={12} />}{name}</button>{open[k] && kids}</div>;
  const leaf = (e: Entry, name: string, depth = 1) => <button key={ekey(e)} className={'leaf' + (ekey(e) === ekey(entry) ? ' on' : '')} style={{ paddingLeft: 12 + depth * 14 }} onClick={() => onPick(e)}>{name}</button>;
  const byLetter = <T,>(items: T[], name: (x: T) => string) => { const m = new Map<string, T[]>(); items.forEach(i => { const l = (name(i)[0] ?? '#').toUpperCase(); m.set(l, [...(m.get(l) ?? []), i]); }); return [...m].sort((a, b) => a[0].localeCompare(b[0])); };
  const typeTree = useMemo(() => ({
    People: byLetter(fb.people, x => x.n), Places: byLetter(fb.places, x => x.n), Events: byLetter(fb.events, x => x.n), 'Dictionary terms': byLetter(Object.entries(fb.easton), x => x[1].t ?? x[0]),
  }), [fb]);
  const termByLabel = useMemo(() => { const m = new Map<string, string>(); Object.entries(fb.easton).forEach(([id, t]) => t.t && m.set(t.t.toLowerCase(), id)); return m; }, [fb]);
  const renderNode = (n: ThemeNode, path: string, depth: number): React.ReactNode => cat(path, n.name, <>{n.children?.map(c => renderNode(c, path + '/' + c.name, depth + 1))}
    {n.terms?.flatMap(t => [...termByLabel].filter(([l]) => l.startsWith(t.toLowerCase())).slice(0, 3).map(([, id]) => id)).filter((v, i, a) => a.indexOf(v) === i).map(id => leaf({ type: 'term', id }, fb.easton[id].t, depth + 1))}</>, depth);
  return <aside className="fb-tree" aria-label="Factbook themes">
    <div style={{ padding: 6 }}><select className="sel" aria-label="Theme" value={theme} onChange={e => setTheme(e.target.value)}><option value="type">Entry Type</option><option value="counseling">Counseling Theme</option></select></div>
    {theme === 'counseling' ? COUNSELING.map(n => renderNode(n, n.name, 0)) :
      (Object.entries(typeTree) as [string, [string, any[]][]][]).map(([name, buckets]) => cat(name, name, buckets.map(([l, items]) => cat(name + l, l, items.slice(0, 400).map((it: any) =>
        name === 'People' ? leaf({ type: 'person', id: it.i }, it.n, 2) : name === 'Places' ? leaf({ type: 'place', id: it.i }, it.n, 2) : name === 'Events' ? leaf({ type: 'event', id: it.i }, it.n, 2) : leaf({ type: 'term', id: it[0] }, it[1].t, 2)), 1)), 0))}
  </aside>;
}

/* ---------------------------------------------------------------- entry */
function Section({ title, children, count }: { title: string; children: React.ReactNode; count?: number }) {
  return <section className="fb-sec"><h2>{title}{count != null && <span className="pill">{count}</span>}</h2>{children}</section>;
}
const chips = (items: { label: string; e: Entry }[], nav: (e: Entry) => void) => <div className="chips">{items.map(i => <button key={ekey(i.e) + i.label} className="chip" onClick={() => nav(i.e)}>{i.label}</button>)}</div>;

function EntryView({ fb, entry, sub, setSub, nav, label }: { fb: Factbook; entry: Entry; sub: string; setSub: (s: string) => void; nav: (e: Entry) => void; label: string }) {
  const person = entry.type === 'person' ? fb.P.get(entry.id) : undefined; const place = entry.type === 'place' ? fb.L.get(entry.id) : undefined; const evt = entry.type === 'event' ? fb.E.get(entry.id) : undefined;
  const term = entry.type === 'term' ? fb.easton[entry.id] : undefined; const group = entry.type === 'group' ? fb.groups.find(g => g.n === entry.id) : undefined;
  const termIds = person?.e ?? place?.e ?? (term ? [entry.id] : []); const verses: number[] = person?.v ?? place?.v ?? evt?.v ?? [];
  if (!person && !place && !evt && !term && !group) return <div className="empty">Entry not found.</div>;
  const show = (area: 'biblical' | 'library' | 'theo' | 'counsel') => sub === 'All' || (sub === 'Biblical' && area === 'biblical') || (sub === 'Library' && area === 'library') || (sub === 'Theological' && (area === 'theo' || area === 'library')) || (sub === 'Counseling' && area === 'counsel');
  const dates = person ? [person.b != null ? `b. ${yearLabel(person.b)}` : '', person.d != null ? `d. ${yearLabel(person.d)}` : ''].filter(Boolean).join(' – ') : evt?.d != null ? yearLabel(evt.d) + (evt.du ? ` · ${evt.du}` : '') : '';
  const kind = person ? 'Person' : place ? (place.t ?? 'Place') : evt ? 'Event' : term ? 'Dictionary term' : 'Group';
  const labels = [person && (person.s === 'M' ? 'Male' : person.s === 'F' ? 'Female' : ''), ...(person?.g ?? [])].filter(Boolean) as string[];
  const summary = termIds[0] ? fb.easton[termIds[0]]?.x : term?.x ?? place?.c ?? '';
  const [more, setMore] = useState(false);

  return <>
    <header className="fb-head">
      <div className="avatar" style={{ background: hue(label) }} aria-hidden="true">{initials(label)}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ color: 'var(--muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '.05em' }}>{kind}</div>
        <h1>{label}</h1>
        <div className="dots">{[dates, ...labels].filter(Boolean).map((l, i) => <span key={i}>{i > 0 && <i>•</i>}{l}</span>)}</div>
        {person?.ac && person.ac.length > 0 && <div className="dots">Also called: {person.ac.slice(0, 6).join(', ')}</div>}
        {place?.lat != null && <div className="dots">{place.lat.toFixed(3)}°, {place.lon!.toFixed(3)}° · <a href={`https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=9/${place.lat}/${place.lon}`} target="_blank" rel="noreferrer">View on map ↗</a></div>}
        {summary && <div className={'entry-text' + (more ? '' : ' clamp')} style={{ marginTop: 8 }}><EastonText text={summary} /></div>}
        {summary.length > 400 && <button className="btn ghost sm" style={{ marginTop: 6 }} onClick={() => setMore(m => !m)}>{more ? 'Show less' : 'Show more'}</button>}
      </div>
    </header>
    <div className="fb-tabs" role="tablist">{SUBS.map(t => <button key={t} role="tab" aria-selected={sub === t} className={sub === t ? 'on' : ''} onClick={() => setSub(t)}>{t}</button>)}</div>

    {show('library') && termIds.length > 0 && <Section title="Discover" count={termIds.length}>{termIds.slice(0, 4).map(id => <div key={id} style={{ marginBottom: 14 }}><div style={{ color: 'var(--muted)', fontSize: 12 }}>Easton’s Bible Dictionary</div><h3 style={{ margin: '2px 0 4px' }}>{fb.easton[id]?.t}</h3><div className="entry-text"><EastonText text={(fb.easton[id]?.x ?? '').slice(0, 900)} />{(fb.easton[id]?.x.length ?? 0) > 900 && <> … <a onClick={() => nav({ type: 'term', id })}>Read full entry</a></>}</div></div>)}</Section>}
    {term && <Section title="Entry"><div className="entry-text"><EastonText text={term.x} /></div></Section>}
    {show('theo') && <Questions label={label} kind={kind} />}
    {show('biblical') && person && <PersonRelations fb={fb} p={person} nav={nav} />}
    {show('biblical') && place && <PlaceBlock fb={fb} p={place} nav={nav} />}
    {show('biblical') && evt && <EventBlock fb={fb} e={evt} nav={nav} />}
    {show('biblical') && group && <Section title="Members" count={group.m.length}>{chips(group.m.map(m => ({ label: fb.P.get(m)?.n ?? m, e: { type: 'person', id: m } })), nav)}</Section>}
    {show('biblical') && person && <Events fb={fb} p={person} nav={nav} />}
    {show('biblical') && (person || place || term) && <Related fb={fb} entry={entry} nav={nav} />}
    {show('biblical') && verses.length > 0 && <Appearances verses={verses} />}
    {show('counsel') && <Counseling label={label} termIds={termIds} nav={nav} fb={fb} />}
    {show('library') && <Section title="In your library"><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="btn ghost sm" onClick={() => openSearch(label, 'Books')}>Search your books for “{label}”</button><button className="btn ghost sm" onClick={() => openSearch(`"${label}"`, 'Bible')}>Search the Bible</button></div></Section>}
    <div style={{ padding: '20px 22px', color: 'var(--muted)', fontSize: 12 }}>Data: Theographic Bible Metadata (CC BY-SA 4.0) · Easton’s Bible Dictionary (public domain)</div>
  </>;
}

function Questions({ label, kind }: { label: string; kind: string }) {
  const qs = kind === 'Person' ? [`Who was ${label}?`, `What is ${label} known for in Scripture?`, `Where does ${label} first appear?`] : kind === 'Event' ? [`What happened at ${label}?`, `Who was involved in ${label}?`] : [`What does Scripture say about ${label}?`, `Where is ${label} mentioned?`];
  return <Section title="Questions to Ask">{qs.map(q => <button key={q} className="q-chip" onClick={() => openAssistant(q)}>{q}</button>)}</Section>;
}

function PersonRelations({ fb, p, nav }: { fb: Factbook; p: Person; nav: (e: Entry) => void }) {
  const [tab, setTab] = useState<'People' | 'Places' | 'Things'>('People');
  const rel: { label: string; id: string; role: string }[] = [];
  const add = (ids: string[] | string | undefined, role: string) => (Array.isArray(ids) ? ids : ids ? [ids] : []).forEach(id => fb.P.get(id) && rel.push({ label: fb.P.get(id)!.n, id, role }));
  add(p.f, 'Father'); add(p.m, 'Mother'); add(p.sib, 'Sibling'); add(p.pt, 'Partner'); add(p.ch, 'Child');
  const places = [['Born', p.bp], ['Died', p.dp]].filter(x => x[1] && fb.L.get(x[1] as string)) as [string, string][];
  const evPlaces = new Set<string>(); (p.tl ?? []).forEach(id => fb.E.get(id)?.l?.forEach(l => evPlaces.add(l)));
  return <Section title="People, Places, and Things">
    <div className="sub-tabs" role="tablist">{(['People', 'Places', 'Things'] as const).map(t => <button key={t} className={tab === t ? 'on' : ''} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'People' && (rel.length ? <><div style={{ color: 'var(--muted)', marginBottom: 6 }}>Relatives</div>{chips(rel.map(r => ({ label: `${r.label} (${r.role.toLowerCase()})`, e: { type: 'person', id: r.id } })), nav)}</> : <div className="empty" style={{ textAlign: 'left', padding: 0 }}>No recorded relatives.</div>)}
    {tab === 'Places' && <>{places.map(([role, id]) => <div key={id}><span style={{ color: 'var(--muted)' }}>{role}:</span> <a onClick={() => nav({ type: 'place', id })}>{fb.L.get(id)!.n}</a></div>)}{evPlaces.size > 0 && <><div style={{ color: 'var(--muted)', margin: '8px 0 6px' }}>Places in events</div>{chips([...evPlaces].slice(0, 24).filter(id => fb.L.get(id)).map(id => ({ label: fb.L.get(id)!.n, e: { type: 'place', id } })), nav)}</>}{!places.length && !evPlaces.size && <div className="empty" style={{ textAlign: 'left', padding: 0 }}>No places recorded.</div>}</>}
    {tab === 'Things' && (p.e?.length ? chips(p.e.map(id => ({ label: fb.easton[id]?.t ?? id, e: { type: 'term', id } })), nav) : <div className="empty" style={{ textAlign: 'left', padding: 0 }}>No dictionary terms.</div>)}
    {p.g && p.g.length > 0 && <div style={{ marginTop: 10, color: 'var(--muted)' }}>Groups: {p.g.map((g, i) => <span key={g}>{i > 0 && ', '}<a onClick={() => nav({ type: 'group', id: g })}>{g}</a></span>)}</div>}
  </Section>;
}
function PlaceBlock({ fb, p, nav }: { fb: Factbook; p: Place; nav: (e: Entry) => void }) {
  const ev = fb.events.filter(e => e.l?.includes(p.i)).slice(0, 12); const born = fb.people.filter(x => x.bp === p.i).slice(0, 12); const died = fb.people.filter(x => x.dp === p.i).slice(0, 12);
  const near = p.lat != null ? fb.places.filter(x => x.i !== p.i && x.lat != null && Math.abs(x.lat - p.lat!) < 1.2 && Math.abs(x.lon! - p.lon!) < 1.2).slice(0, 14) : [];
  return <Section title="Around this place">
    {ev.length > 0 && <><div style={{ color: 'var(--muted)', margin: '4px 0' }}>Events here</div>{chips(ev.map(e => ({ label: e.n, e: { type: 'event', id: e.i } })), nav)}</>}
    {born.length > 0 && <><div style={{ color: 'var(--muted)', margin: '10px 0 4px' }}>Born here</div>{chips(born.map(x => ({ label: x.n, e: { type: 'person', id: x.i } })), nav)}</>}
    {died.length > 0 && <><div style={{ color: 'var(--muted)', margin: '10px 0 4px' }}>Died here</div>{chips(died.map(x => ({ label: x.n, e: { type: 'person', id: x.i } })), nav)}</>}
    {near.length > 0 && <><div style={{ color: 'var(--muted)', margin: '10px 0 4px' }}>Nearby</div>{chips(near.map(x => ({ label: x.n, e: { type: 'place', id: x.i } })), nav)}</>}
    {!ev.length && !born.length && !died.length && !near.length && <div className="empty" style={{ textAlign: 'left', padding: 0 }}>No linked events or people.</div>}</Section>;
}
function EventBlock({ fb, e, nav }: { fb: Factbook; e: Evt; nav: (e: Entry) => void }) {
  return <Section title="Event details">
    {e.p?.length ? <><div style={{ color: 'var(--muted)', margin: '4px 0' }}>Participants</div>{chips(e.p.filter(id => fb.P.has(id)).map(id => ({ label: fb.P.get(id)!.n, e: { type: 'person', id } })), nav)}</> : null}
    {e.l?.length ? <><div style={{ color: 'var(--muted)', margin: '10px 0 4px' }}>Places</div>{chips(e.l.filter(id => fb.L.has(id)).map(id => ({ label: fb.L.get(id)!.n, e: { type: 'place', id } })), nav)}</> : null}
    {e.po?.length ? <><div style={{ color: 'var(--muted)', margin: '10px 0 4px' }}>Part of</div>{chips(e.po.filter(id => fb.E.has(id)).map(id => ({ label: fb.E.get(id)!.n, e: { type: 'event', id } })), nav)}</> : null}
    {e.pr?.length ? <><div style={{ color: 'var(--muted)', margin: '10px 0 4px' }}>Follows</div>{chips(e.pr.filter(id => fb.E.has(id)).map(id => ({ label: fb.E.get(id)!.n, e: { type: 'event', id } })), nav)}</> : null}</Section>;
}
function Events({ fb, p, nav }: { fb: Factbook; p: Person; nav: (e: Entry) => void }) {
  const [mode, setMode] = useState<'Featured' | 'Outline'>('Featured');
  const list = (p.tl ?? []).map(id => fb.E.get(id)).filter(Boolean) as Evt[];
  const sorted = useMemo(() => [...list].sort((a, b) => mode === 'Outline' ? (a.d ?? 1e9) - (b.d ?? 1e9) : (b.v?.length ?? 0) - (a.v?.length ?? 0)), [list.length, mode]); // eslint-disable-line
  if (!list.length) return null;
  return <Section title="Biblical Events" count={list.length}>
    <div className="sub-tabs">{(['Featured', 'Outline'] as const).map(m => <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m}</button>)}</div>
    {sorted.slice(0, 20).map(e => <button key={e.i} className="ins row" style={{ padding: '6px 4px', width: '100%', textAlign: 'left' }} onClick={() => nav({ type: 'event', id: e.i })}><b>{e.n}</b><small style={{ color: 'var(--muted)', display: 'block' }}>{[yearLabel(e.d), e.v?.length ? fmtVid(e.v[0]) : ''].filter(Boolean).join(' · ')}</small></button>)}</Section>;
}
function Related({ fb, entry, nav }: { fb: Factbook; entry: Entry; nav: (e: Entry) => void }) {
  const list = useMemo(() => { if (entry.type === 'term') { const out: { label: string; e: Entry }[] = []; fb.people.forEach(p => p.e?.includes(entry.id) && out.push({ label: p.n, e: { type: 'person', id: p.i } })); fb.places.forEach(p => p.e?.includes(entry.id) && out.push({ label: p.n, e: { type: 'place', id: p.i } })); return { title: 'Linked people and places', items: out }; }
    if (entry.type !== 'person') return null; const me = fb.P.get(entry.id)!; const counts = new Map<string, number>(); (me.tl ?? []).forEach(id => fb.E.get(id)?.p?.forEach(x => x !== me.i && counts.set(x, (counts.get(x) ?? 0) + 1)));
    return { title: 'Interactions', items: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([id, n]) => ({ label: `${fb.P.get(id)?.n ?? id} · ${n}`, e: { type: 'person' as const, id } })) }; }, [fb, entry]);
  if (!list || !list.items.length) return null;
  return <Section title={list.title}>{chips(list.items, nav)}{entry.type === 'person' && <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 6 }}>People who share the most events with this person.</div>}</Section>;
}
function Appearances({ verses }: { verses: number[] }) {
  const [openB, setOpenB] = useState<string | null>(null);
  const groups = useMemo(() => { const m = new Map<string, number[]>(); verses.forEach(v => { const b = fromVid(v).book; m.set(b, [...(m.get(b) ?? []), v]); }); return [...m]; }, [verses]);
  return <Section title="Appearances in the Bible" count={verses.length}>
    {groups.map(([b, vs]) => <div key={b}><button className="tree-row" onClick={() => setOpenB(openB === b ? null : b)}>{openB === b ? <ChevronDown size={13} /> : <ChevronRight size={13} />}{fmtVid(vs[0]).replace(/ \d+:\d+$/, '')}<span className="pill" style={{ marginLeft: 6 }}>{vs.length}</span></button>
      {openB === b && <div className="chips" style={{ padding: '4px 0 10px 24px' }}>{vs.slice(0, 60).map(v => <button key={v} className="chip" onClick={() => openBible(fromVid(v), 'kjv')}>{fmtVid(v).replace(/^.* (\d+:\d+)$/, '$1')}</button>)}{vs.length > 60 && <span className="pill">+{vs.length - 60}</span>}</div>}</div>)}</Section>;
}
function Counseling({ label, termIds, nav, fb }: { label: string; termIds: string[]; nav: (e: Entry) => void; fb: Factbook }) {
  const paths: string[] = []; const walk = (n: ThemeNode, trail: string[]) => { const here = [...trail, n.name]; n.terms?.forEach(t => termIds.some(id => fb.easton[id]?.t?.toLowerCase().startsWith(t.toLowerCase())) && paths.push(here.join(' › '))); n.children?.forEach(c => walk(c, here)); };
  COUNSELING.forEach(n => walk(n, []));
  return <Section title="Counseling themes">{paths.length ? <ul style={{ margin: 0, paddingLeft: 18 }}>{[...new Set(paths)].map(x => <li key={x}>{x}</li>)}</ul> : <div className="empty" style={{ textAlign: 'left', padding: 0 }}>“{label}” isn’t placed in the starter Counseling taxonomy. Edit <code>src/data/themes.ts</code> or serve themes from your backend.</div>}</Section>;
}
