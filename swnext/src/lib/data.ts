import { API_BASE } from '../config';

export interface Book { id: string; name: string; short: string; div: string; ot: boolean; n: number; ch: number }
export type BibleData = { id: string; books: Record<string, string[][]> };
export interface Person { i: string; n: string; s: string; ac?: string[]; b?: number; d?: number; bp?: string; dp?: string; g?: string[]; f?: string; m?: string; sib?: string[]; pt?: string[]; ch?: string[]; e?: string[]; evt?: string[]; v?: number[]; tl?: string[] }
export interface Place { i: string; n: string; t?: string; lat?: number; lon?: number; c?: string; e?: string[]; v?: number[] }
export interface Evt { i: string; n: string; d?: number | null; du?: string; p?: string[]; l?: string[]; po?: string[]; pr?: string[]; v?: number[] }
export interface Term { t: string; x: string }
export interface Factbook { people: Person[]; places: Place[]; events: Evt[]; groups: { n: string; m: string[] }[]; easton: Record<string, Term>;
  P: Map<string, Person>; L: Map<string, Place>; E: Map<string, Evt>; byVerse: Map<number, { p: string[]; l: string[]; e: string[] }> }

const cache = new Map<string, Promise<any>>();
function getJSON<T>(path: string): Promise<T> {
  const url = `${API_BASE}/data/${path}`.replace(/^\/\//, '/');
  if (!cache.has(url)) cache.set(url, fetch(url).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); }));
  return cache.get(url)!;
}

export const loadBooks = () => getJSON<Book[]>('books.json');
export type OWord = [string, number, string];
export interface OrigData { id: string; lang: 'grc' | 'heb'; books: Record<string, OWord[][][]>; lemmas: { l: string; s: string | null; f: number }[] }
export interface LexEntry { l?: string; t?: string; d?: string; k?: string; v?: string }
export const loadOrig = (id: 'sblgnt' | 'oshb') => getJSON<OrigData>(`orig/${id}.json`);
export const loadLexicon = (lang: 'grc' | 'heb') => getJSON<Record<string, LexEntry>>(lang === 'grc' ? 'orig/strongs-greek.json' : 'orig/strongs-hebrew.json');
export type VariantRow = [string, string, string, string];
export const loadGloss = (id: 'sblgnt' | 'oshb') => getJSON<Record<string, (string[] | null)[][]>>(`orig/gloss-${id}.json`);
export const loadVariants = () => getJSON<Record<string, Record<string, VariantRow[]>>>('orig/variants-nt.json');
export const isTagged = (id: string): id is 'sblgnt' | 'oshb' => id === 'sblgnt' || id === 'oshb';
const plainCache = new Map<string, Promise<BibleData>>();
/** Tagged texts (SBLGNT/OSHB) are also exposed as plain verse strings so search, compare and the study modules work on them unchanged. */
export const loadBible = (id: string): Promise<BibleData> => {
  if (!isTagged(id)) return getJSON<BibleData>(`bibles/${id}.json`);
  if (!plainCache.has(id)) plainCache.set(id, loadOrig(id).then(o => ({ id, books: Object.fromEntries(Object.entries(o.books).map(([b, chs]) => [b, chs.map(ch => ch.map(ws => ws.map(w => w[0]).join(' ')))])) })));
  return plainCache.get(id)!;
};
export const loadXref = () => getJSON<Record<string, number[][]>>('xref.json');
export type FatherEntry = [number, string, string, string];
export const loadFathers = (book: string) => getJSON<Record<string, FatherEntry[]>>(`fathers/${book}.json`);
export const loadFatherAuthors = () => getJSON<{ authors: string[] }>('fathers/index.json');
/** Entries from a { 'ch:v' | 'ch:v1-v2' } map that cover chapter `ch` (and verse `v` when given). */
export function fathersFor(map: Record<string, FatherEntry[]>, ch: number, v?: number): { key: string; v1: number; e: FatherEntry }[] {
  const out: { key: string; v1: number; e: FatherEntry }[] = [];
  for (const [k, es] of Object.entries(map)) { const m = k.match(/^(\d+):(\d+)(?:-(\d+))?$/); if (!m || +m[1] !== ch) continue; const a = +m[2], b = m[3] ? +m[3] : a; if (v && (v < a || v > b)) continue; es.forEach(e => out.push({ key: k, v1: a, e })); }
  return out.sort((x, y) => x.v1 - y.v1);
}
export const loadJFB = () => getJSON<{ sections: { book: string; chapter: string; paras: string[] }[] }>('commentary/jfb.json');

let fbPromise: Promise<Factbook> | null = null;
export function loadFactbook(): Promise<Factbook> {
  if (!fbPromise) fbPromise = Promise.all([
    getJSON<Person[]>('factbook/people.json'), getJSON<Place[]>('factbook/places.json'), getJSON<Evt[]>('factbook/events.json'),
    getJSON<{ n: string; m: string[] }[]>('factbook/groups.json'), getJSON<Record<string, Term>>('factbook/easton.json'),
  ]).then(([people, places, events, groups, easton]) => {
    const P = new Map(people.map(p => [p.i, p])), L = new Map(places.map(p => [p.i, p])), E = new Map(events.map(p => [p.i, p]));
    const byVerse = new Map<number, { p: string[]; l: string[]; e: string[] }>();
    const slot = (v: number) => { let s = byVerse.get(v); if (!s) { s = { p: [], l: [], e: [] }; byVerse.set(v, s); } return s; };
    people.forEach(p => p.v?.forEach(v => slot(v).p.push(p.i)));
    places.forEach(p => p.v?.forEach(v => slot(v).l.push(p.i)));
    events.forEach(p => p.v?.forEach(v => slot(v).e.push(p.i)));
    return { people, places, events, groups, easton, P, L, E, byVerse };
  });
  return fbPromise;
}

// ---------------------------------------------------------------- references
export interface Ref { book: string; ch: number; v?: number; v2?: number }
let BOOKS_SYNC: Book[] = [];
export const setBooks = (b: Book[]) => { BOOKS_SYNC = b; };
export const booksSync = () => BOOKS_SYNC;
export const bookById = (id: string) => BOOKS_SYNC.find(b => b.id === id);
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ALIASES: Record<string, string> = { jn: 'John', mt: 'Matt', mk: 'Mark', lk: 'Luke', ps: 'Ps', psalm: 'Ps', rom: 'Rom', rev: 'Rev', php: 'Phil', phm: 'Phlm', gen: 'Gen', ex: 'Exod', lev: 'Lev', dt: 'Deut', song: 'Song', sos: 'Song', jas: 'Jas', hab: 'Hab', heb: 'Heb', is: 'Isa', jer: 'Jer', eze: 'Ezek', dan: 'Dan', ac: 'Acts' };
export function findBook(q: string): Book | undefined {
  const k = norm(q); if (!k) return;
  if (ALIASES[k]) return BOOKS_SYNC.find(b => b.id === ALIASES[k]);
  return BOOKS_SYNC.find(b => norm(b.name) === k || norm(b.id) === k || norm(b.short) === k)
    ?? BOOKS_SYNC.find(b => norm(b.name).startsWith(k) && k.length >= 2)
    ?? BOOKS_SYNC.find(b => norm(b.short).startsWith(k) && k.length >= 2);
}
/** Parses "Jn 3:16", "1 John 2", "Psalm 23:1-4", "Genesis". */
export function parseRef(input: string): Ref | null {
  const m = input.trim().match(/^((?:[1-3]|i{1,3})?\s*[a-zA-Z][a-zA-Z .]*?)\s*(?:(\d+)(?:\s*[:.]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?)?$/);
  if (!m) return null;
  const b = findBook(m[1].replace(/^iii\s*/i, '3').replace(/^ii\s*/i, '2').replace(/^i\s+/i, '1')); if (!b) return null;
  const ch = m[2] ? Math.min(parseInt(m[2]), b.ch) : 1;
  return { book: b.id, ch, v: m[3] ? parseInt(m[3]) : undefined, v2: m[4] ? parseInt(m[4]) : undefined };
}
export const fmtRef = (r: Ref, short = false) => {
  const b = bookById(r.book); const name = b ? (short ? b.short : b.name) : r.book;
  return `${name} ${r.ch}${r.v ? ':' + r.v : ''}${r.v2 ? '–' + r.v2 : ''}`;
};
export const vid = (r: { book: string; ch: number; v: number }) => (bookById(r.book)?.n ?? 0) * 1_000_000 + r.ch * 1000 + r.v;
export function fromVid(id: number): Ref & { v: number } {
  const n = Math.floor(id / 1_000_000), ch = Math.floor((id % 1_000_000) / 1000), v = id % 1000;
  return { book: BOOKS_SYNC.find(b => b.n === n)?.id ?? 'Gen', ch, v };
}
export const fmtVid = (id: number) => fmtRef(fromVid(id));
export const stepRef = (r: Ref, dir: 1 | -1, unit: 'chapter' | 'book' | 'verse' = 'chapter'): Ref => {
  const b = bookById(r.book)!; const i = BOOKS_SYNC.findIndex(x => x.id === r.book);
  if (unit === 'book') { const nb = BOOKS_SYNC[Math.min(BOOKS_SYNC.length - 1, Math.max(0, i + dir))]; return { book: nb.id, ch: 1 }; }
  const ch = r.ch + dir;
  if (ch < 1) { const pb = BOOKS_SYNC[Math.max(0, i - 1)]; return { book: pb.id, ch: i === 0 ? 1 : pb.ch }; }
  if (ch > b.ch) { const nb = BOOKS_SYNC[Math.min(BOOKS_SYNC.length - 1, i + 1)]; return { book: nb.id, ch: i === BOOKS_SYNC.length - 1 ? b.ch : 1 }; }
  return { book: r.book, ch };
};

// ---------------------------------------------------------------- rich text ([text](p:slug) / (l:slug))
export type Seg = { t: string; kind?: 'p' | 'l'; slug?: string; i?: boolean };
const italics = (t: string): Seg[] => t.split(/(_[^_]+_)/).filter(Boolean).map(x => /^_[^_]+_$/.test(x) ? { t: x.slice(1, -1), i: true } : { t: x });
export function richSegments(s: string): Seg[] {
  const out: Seg[] = []; const re = /\[([^\]]+)\]\(([pl]):([^)]+)\)/g; let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(s))) { if (m.index > last) out.push(...italics(s.slice(last, m.index))); out.push({ t: m[1], kind: m[2] as 'p' | 'l', slug: m[3] }); last = m.index + m[0].length; }
  if (last < s.length) out.push(...italics(s.slice(last)));
  return out;
}
export const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/(^|[^\w])_([^_]+)_(?=$|[^\w])/g, '$1$2');
/** Easton text uses [Rev. 1:8](/rev#Rev.1.8)-style links; reduce to plain text + scripture-ref segments. */
export function eastonSegments(s: string): { t: string; ref?: string }[] {
  const out: { t: string; ref?: string }[] = []; const re = /\[([^\]]+)\]\(([^)]*)\)/g; let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(s))) { if (m.index > last) out.push({ t: s.slice(last, m.index) }); out.push({ t: m[1], ref: m[2].startsWith('/') && /#/.test(m[2]) ? m[1] : undefined }); last = m.index + m[0].length; }
  if (last < s.length) out.push({ t: s.slice(last) });
  return out;
}

export const yearLabel = (y?: number | null) => y == null ? '' : y < 0 ? `${-y} BC` : `AD ${y}`;
