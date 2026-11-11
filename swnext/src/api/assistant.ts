import { ASSISTANT_URL } from '../config';
import { loadBible, loadFactbook, loadXref, vid, fromVid, parseRef, fmtRef, plain, eastonSegments, booksSync, type Ref } from '../lib/data';

export type CiteAction = { t: 'ref'; ref: Ref; res: string } | { t: 'person' | 'place' | 'term'; id: string };
export interface Cite { label: string; action: CiteAction }
export interface Answer { paras: string[]; cites: Cite[]; mode: 'local' | 'remote' }
export interface Msg { role: 'user' | 'assistant'; text?: string; answer?: Answer; error?: string }

/** Contract for plugging in a real model. See README → “Study Assistant backend”. */
export async function askRemote(question: string, history: Msg[]): Promise<Answer> {
  const r = await fetch(ASSISTANT_URL!, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, history: history.slice(-8).map(m => ({ role: m.role, text: m.text ?? m.answer?.paras.join('\n') })) }) });
  if (!r.ok) throw new Error(`Assistant backend returned ${r.status}`);
  const d = await r.json(); // { answer: string, sources?: [{label, book?, chapter?, verse?, resource?, entity?: {type,id}}] }
  return { mode: 'remote', paras: String(d.answer).split(/\n{2,}/), cites: (d.sources ?? []).map((s: any) => ({ label: s.label, action: s.entity ? { t: s.entity.type, id: s.entity.id } : { t: 'ref', ref: { book: s.book, ch: s.chapter, v: s.verse }, res: s.resource ?? 'kjv' } })) };
}

const STOP = new Set('explain tell show mean means meaning verse verses chapter passage about please a an and are as at be by can did do does for from has have how i in is it its me my of on or our so that the their them there these they this to was we were what when where which who whom why will with you your about into than then also any all not'.split(' '));
const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, '');

/** Retrieval-only “assistant”: finds relevant verses, Factbook entries and dictionary text locally. No generative model. */
export async function askLocal(question: string): Promise<Answer> {
  const [kjv, fb] = await Promise.all([loadBible('kjv'), loadFactbook()]);
  const paras: string[] = []; const cites: Cite[] = [];
  const refMatch = question.match(/((?:[1-3]\s*)?[A-Za-z]+\.?\s+\d+(?::\d+(?:\s*[-–]\s*\d+)?)?)/);
  const ref = refMatch ? parseRef(refMatch[1]) : null;
  const rest = ref && refMatch ? question.replace(refMatch[1], ' ') : question;
  if (ref) {
    const vs = kjv.books[ref.book]?.[ref.ch - 1] ?? []; const from = ref.v ?? 1, to = ref.v2 ?? (ref.v ? ref.v : Math.min(vs.length, 8));
    paras.push(`${fmtRef({ ...ref, v: from, v2: to > from ? to : undefined })} (KJV): ${vs.slice(from - 1, to).map(plain).join(' ')}`); cites.push({ label: fmtRef(ref), action: { t: 'ref', ref, res: 'kjv' } });
    if (ref.v) {
      const x = (await loadXref())[String(vid({ book: ref.book, ch: ref.ch, v: ref.v }))]?.slice(0, 4) ?? [];
      if (x.length) { paras.push('Related passages (cross-references):\n' + x.map(r => { const f = fromVid(r[0]); return `• ${fmtRef(f)} — ${plain(kjv.books[f.book]?.[f.ch - 1]?.[f.v - 1] ?? '')}`; }).join('\n')); x.forEach(r => cites.push({ label: fmtRef(fromVid(r[0])), action: { t: 'ref', ref: fromVid(r[0]), res: 'kjv' } })); }
    }
  }
  // entities named in the question
  const q = ' ' + rest.toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, ' ') + ' ';
  const named = fb.people.filter(p => p.n.length >= 4 && q.includes(' ' + p.n.toLowerCase() + ' ') && (p.v?.length ?? 0) > 3).sort((a, b) => (b.v?.length ?? 0) - (a.v?.length ?? 0)).slice(0, 2);
  for (const p of named) {
    const e = p.e?.[0] ? eastonSegments(fb.easton[p.e[0]]?.x ?? '').map(x => x.t).join('') : '';
    paras.push(`${p.n}${p.b != null || p.d != null ? ` (${p.b ?? '?'}${p.d != null ? ' – ' + p.d : ''})` : ''}: ${e.slice(0, 420) || 'Appears in ' + (p.v?.length ?? 0) + ' verses.'}${e.length > 420 ? '…' : ''}`);
    cites.push({ label: `${p.n} · Factbook`, action: { t: 'person', id: p.i } });
  }
  // keyword retrieval over KJV
  const toks = [...new Set(rest.toLowerCase().match(/[a-z']+/g)?.filter(w => !STOP.has(w) && w.length > 2).map(stem) ?? [])];
  if (toks.length) {
    const scored: { s: number; ref: Ref; text: string }[] = [];
    for (const b of booksSync()) { const chs = kjv.books[b.id]; if (!chs) continue; chs.forEach((vs, c) => vs.forEach((raw, v) => { const t = plain(raw).toLowerCase(); let s = 0; for (const k of toks) if (t.includes(k)) s++; if (s && (s >= Math.min(2, toks.length))) scored.push({ s: s + (toks.length > 1 ? 0 : 0), ref: { book: b.id, ch: c + 1, v: v + 1 }, text: plain(raw) }); })); }
    scored.sort((a, b) => b.s - a.s || a.text.length - b.text.length);
    const top = scored.slice(0, 5);
    if (top.length) { paras.push('Passages that match your question most closely (KJV):\n' + top.map(t => `• ${fmtRef(t.ref)} — ${t.text}`).join('\n')); top.forEach(t => cites.push({ label: fmtRef(t.ref), action: { t: 'ref', ref: t.ref, res: 'kjv' } })); }
    const terms = Object.entries(fb.easton).filter(([, t]) => toks.some(k => t.t?.toLowerCase().startsWith(k))).slice(0, 3);
    for (const [id, t] of terms) { const txt = eastonSegments(t.x).map(x => x.t).join(''); paras.push(`Easton’s Bible Dictionary, “${t.t}”: ${txt.slice(0, 380)}${txt.length > 380 ? '…' : ''}`); cites.push({ label: `Easton: ${t.t}`, action: { t: 'term', id } }); }
  }
  if (!paras.length) paras.push('I couldn’t find anything in the installed books for that. Try naming a person, place or passage, or use fewer words.');
  paras.push('Local retrieval mode: these results are matched from your installed texts, not written by an AI model. Connect a backend (README → Study Assistant) for synthesized answers.');
  return { paras, cites, mode: 'local' };
}
export const ask = (q: string, hist: Msg[]) => ASSISTANT_URL ? askRemote(q, hist) : askLocal(q);
