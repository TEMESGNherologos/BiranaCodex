import { X, Play, BookOpen, Compass, MessageCircleQuestion, BookCheck } from 'lucide-react';
import { useStore } from '../store';
import { BRAND } from '../config';
import { LIBRARY } from '../data/catalog';
import { loadBible, loadFactbook, loadBooks, fmtRef, plain, eastonSegments, type Ref } from '../lib/data';
import { useAsync, hue, initials, Cover } from './common';
import { openBible, openFactbook, openAssistant, openSearch, openPanel, openResource, openProjects, openStudy } from '../lib/open';
import { refLabel } from '../study/lib/text';

const dayIndex = () => Math.floor(Date.now() / 86400000);

export default function Dashboard() {
  const s = useStore();
  const votd = useAsync(async () => {
    const [b, books] = await Promise.all([loadBible('kjv'), loadBooks()]);
    const d = dayIndex(); const bk = books[(d * 7) % 66]; const ch = (d % bk.ch) + 1; const vs = b.books[bk.id]?.[ch - 1] ?? [];
    const v = (d % Math.max(1, vs.length)) + 1; return { ref: { book: bk.id, ch, v } as Ref, text: plain(vs[v - 1] ?? '') };
  }, []);
  const fb = useAsync(loadFactbook, []);
  const person = fb.data ? (() => { const withEaston = fb.data.people.filter(p => p.e?.length && (p.v?.length ?? 0) > 20); return withEaston[(dayIndex() * 13) % withEaston.length]; })() : null;
  const personText = person && fb.data ? eastonSegments(fb.data.easton[person.e![0]]?.x ?? '').map(x => x.t).join('').slice(0, 260) : '';
  const continueTabs = s.history.filter((h, i, a) => a.findIndex(x => x.label === h.label) === i).slice(0, 4);
  const installed = LIBRARY.filter(r => r.installed);
  const feat = installed[(dayIndex() * 3) % installed.length];

  return <div className="home">
    <div className="home-top"><span className="brand">{BRAND.name}</span><span className="ed">{BRAND.edition}</span><span style={{ flex: 1 }} />
      <button className="btn sm" onClick={() => s.setFlyout('signin')}>Create account</button><button className="btn ghost sm" onClick={() => s.setFlyout('signin')}>Sign in</button></div>
    <div className="home-body">
      <h1>Dashboard</h1>
      {!s.dismissed.includes('welcome') && <div className="banner"><div style={{ flex: 1 }}><strong style={{ fontSize: 17 }}>Welcome to your local study workspace</strong><div style={{ opacity: .9, marginTop: 4 }}>Everything runs in your browser against bundled public-domain data. Connect a backend to unlock licensed libraries, sync and AI.</div></div>
        <button className="btn" onClick={() => openPanel('info', 'About & data sources', { about: true })}>See what’s included</button>
        <button className="x" aria-label="Dismiss" onClick={() => s.dismiss('welcome')}><X size={18} /></button></div>}
      <div className="masonry">
        <article className="card"><div className="pad"><div className="kicker"><BookOpen size={14} />Verse of the day · KJV</div>
          {votd.data ? <><p style={{ fontSize: 17 }}>{votd.data.text}</p><a onClick={() => openBible(votd.data!.ref, 'kjv')}><strong>{fmtRef(votd.data.ref)}</strong></a></> : <p>Loading…</p>}</div></article>

        <article className="card"><div className="hero" style={{ background: 'linear-gradient(135deg,#1e6afe,#7a4bff)' }}><MessageCircleQuestion size={46} /></div><div className="pad"><div className="kicker">Study Assistant</div><h3>Ask a question, get cited answers</h3><p>Questions are answered from your installed books. Plug in your own model to go beyond keyword retrieval.</p><button className="btn sm" onClick={() => openAssistant()}>Open assistant</button></div></article>

        {continueTabs.length > 0 && <article className="card"><div className="pad"><div className="kicker"><Play size={14} />Continue where you left off</div>
          {continueTabs.map((h, i) => <a key={i} className="ins row" style={{ color: 'inherit', display: 'block' }} onClick={() => s.openTab(h.tab)}><strong>{h.label}</strong><small style={{ color: 'var(--muted)' }}>{new Date(h.at).toLocaleString()}</small></a>)}</div></article>}

        {person && <article className="card"><div className="hero" style={{ background: hue(person.n) }}>{initials(person.n)}</div><div className="pad"><div className="kicker"><BookCheck size={14} />From the Factbook</div><h3>{person.n}</h3><p>{personText}…</p><button className="btn sm" onClick={() => openFactbook({ type: 'person', id: person.i })}>Open entry</button></div></article>}

        {feat && <article className="card"><div className="pad"><div className="kicker">From your library</div><div style={{ display: 'flex', gap: 12 }}><Cover r={feat} lg /><div><h3 style={{ fontSize: 17 }}>{feat.title}</h3><div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 8 }}>{feat.type} · {feat.language}</div><button className="btn sm" onClick={() => openResource(feat.id)}>Open</button></div></div></div></article>}

        <article className="card"><div className="pad"><div className="kicker"><Compass size={14} />Your studies</div>
          {s.projects.slice(0, 3).map(p => <a key={p.id} className="ins row" style={{ display: 'block' }} onClick={() => openStudy(p.id)}><strong>{p.title}</strong><small style={{ color: 'var(--muted)', display: 'block' }}>{refLabel(p.passage)} · {p.arcs.rels.length} arcs · {p.markup.marks.length} marks</small></a>)}
          {!s.projects.length && <p>Markup, phrasing, brackets, diagrams and arcs for any passage.</p>}
          <button className="btn sm" onClick={() => openProjects(!s.projects.length)}>{s.projects.length ? 'All studies' : 'Start a study'}</button></div></article>

        <article className="card"><div className="pad"><div className="kicker"><Compass size={14} />Try these</div>
          {[['Search for “love NEAR neighbour”', () => openSearch('love NEAR neighbour', 'Bible')], ['Look up Melchizedek', () => openSearch('Melchizedek')], ['Compare John 1:1 in six translations', () => openPanel('compare', 'Compare Bibles', { ref: { book: 'John', ch: 1, v: 1 } })], ['Browse the Atlas', () => openPanel('atlas', 'Atlas')]].map(([l, f]: any) => <a key={l} className="ins row" style={{ display: 'block' }} onClick={f}>{l}</a>)}</div></article>

        <article className="card"><div className="pad"><div className="kicker">Data</div><h3>Open data, clearly attributed</h3><p>Bible texts are public domain. People, places, events and entity links come from Theographic (CC BY-SA 4.0). Cross-references come from OpenBible.info (CC BY).</p><a onClick={() => openPanel('info', 'About & data sources', { about: true })}>Read the details</a></div></article>
      </div>
    </div>
  </div>;
}
