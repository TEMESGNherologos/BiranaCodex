import { useEffect, useRef, useState } from 'react';
import { LayoutDashboard, Library, Search, BookMarked, MessageCircleQuestion, BookCheck, Compass, NotebookPen, StickyNote, Wrench, Store, LayoutPanelLeft, XSquare, MoreVertical, HelpCircle, ChevronLeft, ChevronRight, Plus, Trash2, Star, Clock, Map, History, Settings, Keyboard, Info, Sparkles, BookOpen, Image, GraduationCap, Mic, Scissors, Spline, Languages, Share2, ListChecks, FileText } from 'lucide-react';
import { useStore, type Flyout } from '../store';
import { BRAND } from '../config';
import { LIBRARY } from '../data/catalog';
import { loadFactbook, parseRef, fmtRef, type Factbook } from '../lib/data';
import { openBible, openFactbook, openSearch, openAssistant, openPanel, openResource, openProjects, openPages, openDocuments, openComments, openSettings } from '../lib/open';
import { Menu, Cover } from './common';
import { EXTENSION_PANELS } from '../panels/extensions';

type Anchor = { y: number };
export default function Nav() {
  const s = useStore();
  const [anchor, setAnchor] = useState<Anchor>({ y: 80 });
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  const navW = narrow ? 0 : s.collapsed ? 56 : 210;
  const click = (e: React.MouseEvent, f?: Flyout) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); setAnchor({ y: r.top }); if (f) s.setFlyout(f); else s.setFlyout(null); };
  const Btn = ({ icon, label, onClick, on, badge, fly }: { icon: React.ReactNode; label: string; onClick?: () => void; on?: boolean; badge?: string; fly?: Flyout }) =>
    <button className={'nav-btn' + (on ? ' on' : '')} title={label} aria-label={label} aria-haspopup={fly ? 'menu' : undefined} onClick={e => { click(e, fly); onClick?.(); }}>{icon}<span>{label}</span>{badge && <i className="badge">{badge}</i>}</button>;
  const active = s.view === 'home' ? 'home' : s.tiles.find(t => t.id === s.activeTile)?.tabs.find(t => t.id === s.tiles.find(x => x.id === s.activeTile)?.active)?.kind;
  const I = 20;
  const commentaries = LIBRARY.filter(r => r.type === 'Bible Commentary'), dicts = LIBRARY.filter(r => r.type === 'Encyclopedia'), studyBibles = LIBRARY.filter(r => r.type === 'Study Bible');
  const resList = (list: typeof LIBRARY) => <>{list.map(r => <button key={r.id} onClick={() => { openResource(r.id); s.setFlyout(null); }} style={{ opacity: r.installed ? 1 : .55 }}><Cover r={r} /><span style={{ whiteSpace: 'normal', maxWidth: 240 }}>{r.title}</span></button>)}</>;
  const top = Math.max(8, Math.min(anchor.y, Math.max(8, window.innerHeight - 220)));
  const pos: React.CSSProperties = narrow
    ? { position: "fixed", left: 8, right: 8, top: 8, bottom: 108, maxHeight: "none", width: "auto" }
    : { position: "fixed", left: navW + 6, top, maxHeight: window.innerHeight - top - 8 };

  return <nav className="nav" aria-label="Main">
    <GoBox collapsed={s.collapsed} />
    <div className="nav-scroll">
    <div className="nav-list" role="menubar">
      <Btn icon={<LayoutDashboard size={I} />} label="Dashboard" on={active === 'home' && !s.flyout} onClick={() => s.setView('home')} />
      <Btn icon={<Library size={I} />} label="Library" on={s.flyout === 'library'} fly="library" />
      <Btn icon={<Search size={I} />} label="Search" on={active === 'search'} onClick={() => openSearch()} />
      <Btn icon={<BookMarked size={I} />} label="Bible" on={active === 'reader'} onClick={() => openBible(s.lastRef, BRAND.defaultBible)} />
      <Btn icon={<MessageCircleQuestion size={I} />} label="Study Assistant" on={active === 'assistant'} onClick={() => openAssistant()} />
      <Btn icon={<BookCheck size={I} />} label="Factbook" on={active === 'factbook'} onClick={() => openFactbook({ type: 'person', id: 'jesus_905' })} />
      <Btn icon={<Compass size={I} />} label="Guided study" on={s.flyout === 'guided'} fly="guided" />
      <Btn icon={<NotebookPen size={I} />} label="Notes" on={active === 'pages'} badge="Local" onClick={() => openPages()} />
      <Btn icon={<Wrench size={I} />} label="Tools" on={s.flyout === 'tools'} fly="tools" />
      <div className="qa-head">Quick Actions</div>
      <div className="qa">
      <Btn icon={<BookOpen size={I} />} label="Open a Commentary" fly="quick-commentary" />
      <Btn icon={<BookMarked size={I} />} label="Open a Study Bible" fly="quick-studybible" />
      <Btn icon={<LayoutPanelLeft size={I} />} label="Compare Bible Versions" onClick={() => openPanel('compare', 'Compare Bibles', { ref: s.lastRef })} />
      <Btn icon={<Library size={I} />} label="Open a Bible Dictionary" fly="quick-dictionary" />
      <Btn icon={<Sparkles size={I} />} label="Open Today's Devotional" onClick={() => openPanel('votd', 'Today')} />
      </div>
    </div>
    <div className="nav-sp" />
    <div className="nav-bottom">
      <Btn icon={<Settings size={I} />} label="Settings" on={active === 'settings'} onClick={() => openSettings()} />
      <Btn icon={<Store size={I} />} label="Store" onClick={() => { s.setFlyout('library'); }} />
      <Btn icon={<LayoutPanelLeft size={I} />} label="Layouts" fly="layouts" on={s.flyout === 'layouts'} />
      <Btn icon={<XSquare size={I} />} label="Close all tabs" onClick={() => s.closeAll()} />
    </div>
    <div className="foot">
      <button className="icon-btn" title="More options" aria-label="More options" onClick={e => click(e, 'more')}><MoreVertical size={18} /></button>
      <button className="icon-btn" title="Help Center" aria-label="Help Center" onClick={() => openPanel('help', 'Help')}><HelpCircle size={18} /></button>
      <button className="signin" onClick={() => s.setFlyout('signin')}>Sign in</button>
    </div>
    </div>
    <button className="collapse-toggle" aria-label={s.collapsed ? 'Expand toolbar' : 'Collapse toolbar'} onClick={() => s.toggleCollapsed()}>{s.collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}</button>

    {s.flyout === 'guided' && <Menu onClose={() => s.setFlyout(null)} style={pos}>
      <div className="mh">Study methods</div>
      <button onClick={() => openProjects()}><Spline size={16} />Study projects</button>
      <button onClick={() => openProjects(true)}><Plus size={16} />New study from passage…</button>
      <hr /><div className="mh">Guides</div>
      <button onClick={() => openPanel('passage', 'Passage Guide', { ref: s.lastRef })}><Compass size={16} />Passage Guide</button>
      <button onClick={() => openPanel('passage', 'Exegetical Guide', { ref: s.lastRef, exegetical: true })}><Compass size={16} />Exegetical Guide</button>
      <button onClick={() => openPanel('wordstudy', 'Bible Word Study', {})}><Search size={16} />Bible Word Study</button>
      <hr /><div className="mh">Coming from your backend</div>
      <button onClick={() => openPanel('placeholder', 'Sermon Starter Guide', { what: 'Sermon Starter Guide', api: 'guides/sermon-starter' })}><Mic size={16} />Sermon Starter Guide</button>
      <button onClick={() => openPanel('placeholder', 'Topic Guide', { what: 'Topic Guide', api: 'guides/topic' })}><Compass size={16} />Topic Guide</button>
    </Menu>}
    {s.flyout === 'tools' && <Menu onClose={() => s.setFlyout(null)} style={narrow ? pos : { position: 'fixed', left: navW + 6, top: 8, maxHeight: window.innerHeight - 16 }}>
      <div className="mh">Study</div>
      <button onClick={() => openPages()}><NotebookPen size={16} />Notes (Notion-style)</button>
      <button onClick={() => openComments()}><StickyNote size={16} />Passage comments</button>
      <button onClick={() => openDocuments()}><FileText size={16} />Exegesis (SBL, Chicago, Harvard)</button>
      <button onClick={() => openProjects()}><Spline size={16} />Study Projects</button>
      <button onClick={() => openPanel('favorites', 'Favorites')}><Star size={16} />Favorites</button>
      <button onClick={() => openFactbook({ type: 'person', id: 'jesus_905' })}><BookCheck size={16} />Factbook</button>
      <button onClick={() => openPanel('vocab', 'Vocabulary')}><Languages size={16} />Vocabulary & Flashcards</button>
      <button onClick={() => openPanel('graph', 'Knowledge graph')}><Share2 size={16} />Knowledge Graph</button>
      <button onClick={() => openPanel('lists', 'Lists & plans')}><ListChecks size={16} />Verse Lists & Reading Plans</button>
      <button onClick={() => openPanel('atlas', 'Atlas')}><Map size={16} />Atlas</button>
      <button onClick={() => openPanel('timeline', 'Timeline')}><Clock size={16} />Timeline</button>
      <button onClick={() => openPanel('compare', 'Compare Bibles', { ref: s.lastRef })}><LayoutPanelLeft size={16} />Text Comparison</button>
      <button onClick={() => openPanel('info', 'Resource Info')}><Info size={16} />Info</button>
      {Object.entries(EXTENSION_PANELS).filter(([, e]) => e.menu === 'tools').map(([k, e]) => <button key={k} onClick={() => openPanel(k, e.title)}>{e.title}</button>)}
      <hr /><div className="mh">Needs a backend</div>
      {[['Media', Image, 'media'], ['Courses', GraduationCap, 'courses'], ['Clippings', Scissors, 'clippings'], ['Sermon Editor', Mic, 'sermon-editor']].map(([n, Ic, api]: any) =>
        <button key={n} onClick={() => openPanel('placeholder', n, { what: n, api })}><Ic size={16} />{n}</button>)}
    </Menu>}
    {s.flyout === 'quick-commentary' && <Menu onClose={() => s.setFlyout(null)} style={pos}><div className="mh">Commentaries</div>{resList(commentaries)}</Menu>}
    {s.flyout === 'quick-dictionary' && <Menu onClose={() => s.setFlyout(null)} style={pos}><div className="mh">Dictionaries & encyclopedias</div>{resList(dicts)}</Menu>}
    {s.flyout === 'quick-studybible' && <Menu onClose={() => s.setFlyout(null)} style={pos}><div className="mh">Study Bibles</div>{resList(studyBibles)}<div className="empty" style={{ padding: 8, fontSize: 12 }}>Study Bibles are licensed; add yours through the backend adapter.</div></Menu>}
    {s.flyout === 'layouts' && <LayoutsMenu pos={pos} />}
    {s.flyout === 'more' && <Menu onClose={() => s.setFlyout(null)} style={narrow ? pos : { ...pos, top: undefined, bottom: 8 }}>
      <button onClick={() => { s.setSettings({ theme: s.settings.theme === 'dark' ? 'light' : 'dark' }); s.setFlyout(null); }}><Settings size={16} />Switch to {s.settings.theme === 'dark' ? 'light' : 'dark'} theme</button>
      <button onClick={() => openPanel('placeholder', 'Keyboard shortcuts', { what: 'Keyboard shortcuts', body: 'Enter in the Go box opens a passage, entity or search · Esc closes menus · Tab/Shift+Tab move through the toolbar.' })}><Keyboard size={16} />Keyboard shortcuts</button>
      <button onClick={() => openPanel('info', 'About & data sources', { about: true })}><Info size={16} />About & data sources</button>
      <button onClick={() => { s.say('Local data cleared'); localStorage.clear(); location.reload(); }}><Trash2 size={16} />Reset local data</button>
    </Menu>}
  </nav>;
}

function LayoutsMenu({ pos }: { pos: React.CSSProperties }) {
  const s = useStore(); const [name, setName] = useState('');
  return <Menu onClose={() => s.setFlyout(null)} style={{ ...pos, minWidth: 260 }}>
    <div className="mh">Saved layouts</div>
    {!s.layouts.length && <div className="empty" style={{ padding: 8, fontSize: 12 }}>No layouts yet.</div>}
    {s.layouts.map(l => <div key={l.id} style={{ display: 'flex' }}><button onClick={() => s.applyLayout(l.id)}><LayoutPanelLeft size={16} />{l.name}<small>{l.tiles.reduce((n, t) => n + t.tabs.length, 0)} tabs</small></button><button style={{ width: 34 }} aria-label={`Delete ${l.name}`} onClick={() => s.deleteLayout(l.id)}><Trash2 size={14} /></button></div>)}
    <hr />
    <form onSubmit={e => { e.preventDefault(); if (name.trim() && s.tiles.length) { s.saveLayout(name.trim()); s.say(`Layout “${name.trim()}” saved`); setName(''); s.setFlyout(null); } }} style={{ display: 'flex', gap: 6, padding: 4 }}>
      <input className="field" style={{ flex: 1 }} placeholder="Save current layout as…" value={name} onChange={e => setName(e.target.value)} />
      <button className="btn sm" disabled={!s.tiles.length}><Plus size={14} /></button>
    </form>
  </Menu>;
}

function GoBox({ collapsed }: { collapsed: boolean }) {
  const [q, setQ] = useState(''); const [fb, setFb] = useState<Factbook | null>(null); const [idx, setIdx] = useState(0); const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null); const s = useStore();
  useEffect(() => { if (q.length >= 2 && !fb) loadFactbook().then(setFb); }, [q, fb]);
  type Sug = { label: string; sub: string; run: () => void };
  const sugs: Sug[] = [];
  const ref = parseRef(q);
  if (ref) sugs.push({ label: fmtRef(ref), sub: 'Passage', run: () => openBible(ref, BRAND.defaultBible) });
  if (fb && q.length >= 2) {
    const k = q.toLowerCase();
    let n = 0;
    for (const p of fb.people) { if (p.n.toLowerCase().startsWith(k) && n++ < 4) sugs.push({ label: p.n, sub: 'Person', run: () => openFactbook({ type: 'person', id: p.i }) }); }
    n = 0; for (const p of fb.places) { if (p.n.toLowerCase().startsWith(k) && n++ < 3) sugs.push({ label: p.n, sub: 'Place', run: () => openFactbook({ type: 'place', id: p.i }) }); }
    n = 0; for (const [id, t] of Object.entries(fb.easton)) { if (t.t?.toLowerCase().startsWith(k) && n++ < 3) sugs.push({ label: t.t, sub: 'Dictionary', run: () => openFactbook({ type: 'term', id }) }); }
  }
  if (q.trim()) sugs.push({ label: `Search for “${q}”`, sub: 'Search', run: () => openSearch(q) });
  const go = (i: number) => { sugs[i]?.run(); setQ(''); setOpen(false); input.current?.blur(); };
  return <div className="gobox">
    <button className="logo-btn" aria-label="Go" title="Go" onClick={() => input.current ? (collapsed ? s.toggleCollapsed() : input.current.focus()) : null}><Search size={15} /></button>
    <input ref={input} placeholder="Passage or topic" aria-label="Passage or topic" value={q}
      onChange={e => { setQ(e.target.value); setOpen(true); setIdx(0); }} onFocus={() => setOpen(true)}
      onKeyDown={e => { if (e.key === 'ArrowDown') { setIdx(i => Math.min(sugs.length - 1, i + 1)); e.preventDefault(); } else if (e.key === 'ArrowUp') { setIdx(i => Math.max(0, i - 1)); e.preventDefault(); } else if (e.key === 'Enter') go(idx); else if (e.key === 'Escape') setOpen(false); }} />
    {open && q && sugs.length > 0 && <div className="go-suggest" role="listbox">{sugs.slice(0, 9).map((g, i) => <button key={i} className={i === idx ? 'on' : ''} role="option" aria-selected={i === idx} onMouseDown={e => { e.preventDefault(); go(i); }}>{g.label}<small>{g.sub}</small></button>)}</div>}
  </div>;
}
