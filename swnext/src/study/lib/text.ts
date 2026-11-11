// Adapters between the study modules and the app's existing data layer (src/lib/data.ts, src/data/catalog.ts).
import { loadBible, plain, fmtRef, booksSync, parseRef as parseAppRef } from '@/lib/data';
import { BIBLES } from '@/data/catalog';
import type { PhraseLine, Token, ArcProp } from './types';
import { uid } from './utils';

export { plain };
export const TRANSLATIONS = BIBLES.map(b => ({ id: b.id, name: b.title, abbr: b.abbr ?? b.id.toUpperCase(), dir: (b.dir ?? 'ltr') as 'ltr' | 'rtl' }));
export const parseRef = (q: string) => parseAppRef(q);
export const refLabel = (p: { book: string; ch: number; v1: number; v2: number }) => fmtRef({ book: p.book, ch: p.ch, v: p.v1, v2: p.v2 > p.v1 ? p.v2 : undefined });

export async function passageVerses(translation: string, book: string, ch: number, v1: number, v2: number): Promise<{ v: number; text: string }[]> {
  const b = await loadBible(translation); const vs = b.books[book]?.[ch - 1] ?? []; const out: { v: number; text: string }[] = [];
  for (let v = v1; v <= Math.min(v2, vs.length); v++) out.push({ v, text: plain(vs[v - 1] ?? '') });
  return out;
}
export function tokenize(verses: { v: number; text: string }[]): Token[] {
  const out: Token[] = []; let i = 0;
  for (const { v, text } of verses) for (const w of text.split(/\s+/).filter(Boolean)) out.push({ i: i++, v, text: w, key: w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') });
  return out;
}
/** Rule-based (not AI) first pass at phrasing: breaks at punctuation and before common conjunctions/prepositions. */
const BREAK = new Set('for because that who whom whose which but and if when whereby wherefore therefore so by through unto to in with from'.split(' '));
const SUBORD = new Set('for because that who whom whose which if when whereby so'.split(' '));
export function seedPhrasing(verses: { v: number; text: string }[]): PhraseLine[] {
  const lines: PhraseLine[] = [];
  for (const { v, text } of verses) {
    for (const seg of text.split(/(?<=[,;:.!?—])\s+/).filter(Boolean)) {
      let cur: string[] = [];
      const flush = () => { if (cur.length) { const first = cur[0].toLowerCase().replace(/[^a-z]/g, ''); lines.push({ id: uid('ph'), text: cur.join(' '), indent: SUBORD.has(first) ? 1 : 0, v }); cur = []; } };
      for (const w of seg.split(/\s+/)) { if (BREAK.has(w.toLowerCase().replace(/[^a-z]/g, '')) && cur.length >= 3) flush(); cur.push(w); }
      flush();
    }
  }
  return lines;
}
export const propsFromPhrasing = (lines: PhraseLine[]): ArcProp[] => lines.map(l => ({ id: uid('p'), text: l.text, v: l.v }));
/** "16a", "16b" … labels per verse. */
export function propLabels(props: { v: number }[]): string[] { const n = new Map<number, number>(); return props.map(p => { const k = n.get(p.v) ?? 0; n.set(p.v, k + 1); return `${p.v}${String.fromCharCode(97 + (k % 26))}`; }); }
export { booksSync };
