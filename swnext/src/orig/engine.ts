import { loadOrig, loadLexicon, booksSync, type OrigData, type OWord, type LexEntry } from '@/lib/data';
import { decode, posKey } from './morph';

export type Lang = 'grc' | 'heb';
export const origId = (l: Lang) => (l === 'grc' ? 'sblgnt' : 'oshb') as 'sblgnt' | 'oshb';
export const langOfText = (s: string): Lang | null => (/[\u0370-\u03FF\u1F00-\u1FFF]/.test(s) ? 'grc' : /[\u0590-\u05FF]/.test(s) ? 'heb' : null);
/** Strip accents, breathings, niqqud and cantillation; lower-case. Used for lemma/form matching. */
export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036F\u0591-\u05C7]/g, '').toLowerCase().replace(/ς/g, 'σ');

export interface Ctx { data: OrigData; lex: Record<string, LexEntry>; lang: Lang }
const ctxCache = new Map<Lang, Promise<Ctx>>();
export function loadCtx(lang: Lang): Promise<Ctx> {
  if (!ctxCache.has(lang)) ctxCache.set(lang, Promise.all([loadOrig(origId(lang)), loadLexicon(lang)]).then(([data, lex]) => ({ data, lex, lang })));
  return ctxCache.get(lang)!;
}
export const bookOrder = () => booksSync().filter(b => b.n >= 1);

/** Short gloss from the KJV renderings in Strong's. */
export function shortGloss(e?: LexEntry): string {
  if (!e) return '';
  const k = (e.k ?? '').replace(/\[[^\]]*\]/g, '').replace(/\(-?|\)/g, '').replace(/\s+/g, ' ').trim();
  const parts = k.split(/[,;]/).map(x => x.trim().replace(/^[-–]\s*/, '')).filter(Boolean).slice(0, 3);
  return parts.length ? parts.join(', ') : (e.d ?? '').replace(/[{}]/g, '').slice(0, 48);
}
export const lemmaEntry = (c: Ctx, idx: number) => { const l = c.data.lemmas[idx]; return { lemma: l, lex: l?.s ? c.lex[l.s] : undefined }; };

export interface Occ { book: string; ch: number; v: number; i: number; words: OWord[] }
export function occurrences(c: Ctx, lemmaIdx: number): Occ[] {
  const out: Occ[] = [];
  for (const b of bookOrder()) { const chs = c.data.books[b.id]; if (!chs) continue;
    chs.forEach((vs, ci) => vs.forEach((ws, vi) => ws.forEach((w, i) => { if (w[1] === lemmaIdx) out.push({ book: b.id, ch: ci + 1, v: vi + 1, i, words: ws }); }))); }
  return out;
}
export function lemmaStats(c: Ctx, lemmaIdx: number) {
  const occ = occurrences(c, lemmaIdx); const byBook = new Map<string, number>(); const forms = new Map<string, { n: number; morph: string }>(); const feat = new Map<string, Map<string, number>>();
  for (const o of occ) { byBook.set(o.book, (byBook.get(o.book) ?? 0) + 1); const w = o.words[o.i]; const k = w[0].replace(/[·,.;:·׃]+$/g, ''); const f = forms.get(k + '|' + w[2]); forms.set(k + '|' + w[2], { n: (f?.n ?? 0) + 1, morph: w[2] });
    const d = decode(c.lang, w[2]); for (const [fk, fv] of Object.entries(d.features)) { const m = feat.get(fk) ?? new Map(); m.set(fv, (m.get(fv) ?? 0) + 1); feat.set(fk, m); } }
  return { occ, byBook, forms: [...forms].map(([k, v]) => ({ form: k.split('|')[0], ...v })).sort((a, b) => b.n - a.n), feat };
}
/** Find lemma indices from a Greek/Hebrew word, a Strong's number (G25 / H430) or a transliteration. */
export function findLemmas(c: Ctx, q: string): number[] {
  const t = q.trim(); if (!t) return []; const out: number[] = [];
  const sm = t.match(/^([GH])?\s*0*(\d+)$/i);
  if (sm) { const key = (sm[1]?.toUpperCase() ?? (c.lang === 'grc' ? 'G' : 'H')) + sm[2]; c.data.lemmas.forEach((l, i) => l.s === key && out.push(i)); return out; }
  const n = norm(t);
  c.data.lemmas.forEach((l, i) => { if (norm(l.l) === n || norm(l.l).replace(/\(.*\)/, '') === n) out.push(i); });
  if (!out.length) c.data.lemmas.forEach((l, i) => { const e = l.s ? c.lex[l.s] : undefined; if (e?.t && norm(e.t).replace(/[^a-z]/g, '') === n.replace(/[^a-z]/g, '')) out.push(i); });
  return out;
}

// ------------------------------------------------------------------ query language: lemma: strongs: morph: pos: form:
export type Kind = 'lemma' | 'strongs' | 'morph' | 'pos' | 'form';
export interface Constraint { kind: Kind; value: string }
export const ORIG_KEYS = /(?:^|\s)(lemma|strongs|morph|pos|form):/i;
export function parseOrig(q: string): { patterns: Constraint[][]; lang: Lang | null } {
  const cs: Constraint[] = []; for (const m of q.matchAll(/(lemma|strongs|morph|pos|form):("[^"]+"|\S+)/gi)) cs.push({ kind: m[1].toLowerCase() as Kind, value: m[2].replace(/"/g, '') });
  const patterns: Constraint[][] = []; let cur: Constraint[] = [];
  for (const c of cs) { if (cur.some(x => x.kind === c.kind)) { patterns.push(cur); cur = []; } cur.push(c); }
  if (cur.length) patterns.push(cur);
  let lang: Lang | null = null;
  for (const c of cs) { const l = c.kind === 'strongs' ? (c.value[0].toUpperCase() === 'G' ? 'grc' : c.value[0].toUpperCase() === 'H' ? 'heb' : null) : c.kind === 'morph' ? (/^([A-Z]-|R[ADIPR])/.test(c.value) ? 'grc' : /^[ACDNPRSTV][a-z]/.test(c.value) ? 'heb' : null) : langOfText(c.value); if (l) lang = l; }
  return { patterns, lang };
}
const wild = (p: string) => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
function wordMatches(c: Ctx, w: OWord, k: Constraint, rx?: RegExp): boolean {
  const l = c.data.lemmas[w[1]];
  switch (k.kind) {
    case 'lemma': { const v = norm(k.value); const nl = norm(l?.l ?? ''); if (/^[a-z]/.test(v)) { const t = norm(l?.s ? c.lex[l.s]?.t ?? '' : '').replace(/[^a-z]/g, ''); return !!t && t === v.replace(/[^a-z]/g, ''); } return v.includes('*') || v.includes('?') ? wild(v).test(nl) : nl === v || nl.replace(/\(.*\)/, '') === v; }
    case 'strongs': return !!l?.s && l.s.toUpperCase() === (/^[GH]/i.test(k.value) ? k.value.toUpperCase() : (c.lang === 'grc' ? 'G' : 'H') + k.value);
    case 'morph': { const re = rx ?? wild(k.value); if (c.lang === 'grc') return re.test(w[2]); const body = w[2].slice(1); return re.test(k.value.includes('/') ? body : body.split('/').pop()!); }
    case 'pos': return posKey(c.lang, w[2]).toUpperCase() === k.value.toUpperCase();
    case 'form': return norm(w[0]).replace(/[·,.;:׃]/g, '').includes(norm(k.value));
  }
}
export interface OHit { book: string; ch: number; v: number; words: OWord[]; hl: number[] }
export async function searchOrig(q: string, langOverride?: Lang): Promise<{ hits: OHit[]; total: number; byBook: Map<string, number>; lang: Lang; error?: string }> {
  const { patterns, lang } = parseOrig(q); const L = langOverride ?? lang ?? 'grc';
  if (!patterns.length) return { hits: [], total: 0, byBook: new Map(), lang: L, error: 'Use lemma:, strongs:, morph:, pos: or form:' };
  const c = await loadCtx(L); const hits: OHit[] = []; const byBook = new Map<string, number>(); let total = 0;
  const rx = new Map<Constraint, RegExp>(); patterns.flat().filter(k => k.kind === 'morph').forEach(k => rx.set(k, wild(k.value)));
  for (const b of bookOrder()) { const chs = c.data.books[b.id]; if (!chs) continue;
    chs.forEach((vs, ci) => vs.forEach((ws, vi) => { const hl = new Set<number>(); let ok = true;
      for (const pat of patterns) { let any = false; ws.forEach((w, i) => { if (pat.every(k => wordMatches(c, w, k, rx.get(k)))) { any = true; hl.add(i); } }); if (!any) { ok = false; break; } }
      if (ok) { total++; byBook.set(b.id, (byBook.get(b.id) ?? 0) + 1); if (hits.length < 1500) hits.push({ book: b.id, ch: ci + 1, v: vi + 1, words: ws, hl: [...hl] }); } })); }
  return { hits, total, byBook, lang: L };
}
/** Lemma vocabulary of a passage: [{lemmaIdx, count, firstForm}] */
export function passageVocab(c: Ctx, book: string, ch: number, v1: number, v2: number) {
  const m = new Map<number, { idx: number; n: number; form: string }>(); const vs = c.data.books[book]?.[ch - 1] ?? [];
  for (let v = v1; v <= Math.min(v2, vs.length); v++) for (const w of vs[v - 1] ?? []) { const e = m.get(w[1]); if (e) e.n++; else m.set(w[1], { idx: w[1], n: 1, form: w[0] }); }
  return [...m.values()];
}
