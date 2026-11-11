import { useEffect, useRef, useState } from 'react';
import { Sparkles, Send, Trash2 } from 'lucide-react';
import { useStore, type Tab } from '../store';
import { ask, type Msg, type Cite } from '../api/assistant';
import { openBible, openFactbook } from '../lib/open';
import { ASSISTANT_URL } from '../config';

const SAMPLES = ['Who was Rahab and why does she matter in Matthew 1?', 'Where is Jesus called the cornerstone in Scripture?', 'What does Easton say about faith?', 'Explain John 3:16'];

function Illustration() {
  return <svg width="150" height="110" viewBox="0 0 150 110" fill="none" aria-hidden="true">
    <defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8b5cf6" /><stop offset="1" stopColor="#22d3ee" /></linearGradient></defs>
    <rect x="8" y="18" width="70" height="46" rx="10" stroke="url(#ag)" strokeWidth="2" /><circle cx="36" cy="40" r="11" stroke="#1e6afe" strokeWidth="2" /><path d="M44 48l8 8" stroke="#1e6afe" strokeWidth="2" strokeLinecap="round" />
    <rect x="62" y="40" width="64" height="40" rx="10" stroke="url(#ag)" strokeWidth="2" fill="var(--surface)" /><text x="90" y="68" fontSize="22" fill="#1e6afe" textAnchor="middle" fontFamily="system-ui">?</text>
    <path d="M30 100l45-10 45 10M75 90v-0" stroke="url(#ag)" strokeWidth="2" /><path d="M118 8l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" stroke="#1e6afe" strokeWidth="1.5" /></svg>;
}

export default function AssistantPanel({ tab }: { tab: Tab }) {
  const s = useStore(); const p = tab.props; const msgs: Msg[] = p.msgs ?? [];
  const [text, setText] = useState(''); const [busy, setBusy] = useState(false); const end = useRef<HTMLDivElement>(null);
  const patch = (x: Record<string, any>) => s.updateTab(tab.id, t => ({ props: { ...t.props, ...x } }));
  const send = async (q: string) => {
    if (!q.trim() || busy) return; setBusy(true); setText('');
    const next: Msg[] = [...msgs, { role: 'user', text: q }]; patch({ msgs: next, pending: undefined });
    try { const a = await ask(q, next); patch({ msgs: [...next, { role: 'assistant', answer: a }] }); }
    catch (e: any) { patch({ msgs: [...next, { role: 'assistant', error: e?.message ?? 'Something went wrong.' }] }); }
    setBusy(false);
  };
  useEffect(() => { if (p.pending) send(p.pending); }, [p.pending]); // eslint-disable-line
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs.length, busy]);
  const open = (c: Cite) => { const a = c.action; if (a.t === 'ref') openBible(a.ref, a.res); else openFactbook({ type: a.t, id: a.id }); };

  return <div className="asst">
    <div className="asst-scroll" aria-live="polite">
      {!msgs.length && <div className="asst-hero"><Illustration /><h2 style={{ margin: '6px 0 10px' }}>Just ask. I’ll use your books to answer questions like…</h2>
        {SAMPLES.map(q => <button key={q} className="q-chip" onClick={() => send(q)}>{q}</button>)}
        <div className="ai-note"><Sparkles size={12} />{ASSISTANT_URL ? 'This feature uses AI. Always double-check results.' : 'Local retrieval mode — answers are matched from installed texts, no AI model attached.'}</div></div>}
      {msgs.map((m, i) => m.role === 'user' ? <div key={i} className="msg u">{m.text}</div> :
        <div key={i} className="msg a">{m.error ? <p style={{ color: 'var(--danger)' }}>{m.error}</p> : m.answer!.paras.map((t, j) => <p key={j} style={{ whiteSpace: 'pre-wrap', color: j === m.answer!.paras.length - 1 && m.answer!.mode === 'local' ? 'var(--muted)' : undefined, fontSize: j === m.answer!.paras.length - 1 && m.answer!.mode === 'local' ? 12 : undefined }}>{t}</p>)}
          {m.answer && m.answer.cites.length > 0 && <div>{m.answer.cites.map((c, k) => <button key={k} className="cite" onClick={() => open(c)}>{c.label}</button>)}</div>}</div>)}
      {busy && <div className="msg a" style={{ color: 'var(--muted)' }}>Searching your books…</div>}
      <div ref={end} />
    </div>
    <form className="compose" onSubmit={e => { e.preventDefault(); send(text); }}>
      <textarea aria-label="Ask a question" placeholder="Ask a question about the Bible…" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text); } }} />
      <button className="btn" disabled={busy || !text.trim()} aria-label="Send"><Send size={16} /></button>
      {msgs.length > 0 && <button type="button" className="icon-btn" aria-label="Clear conversation" title="Clear conversation" onClick={() => patch({ msgs: [] })}><Trash2 size={16} /></button>}
    </form>
  </div>;
}
