// Logos-style query language: AND, OR, NOT, BEFORE, AFTER, NEAR, WITHIN n WORDS|CHARS, "phrases", * and ? wildcards, bible:"ref".
export interface Span { s: number; e: number }
interface Node { op: string; re?: RegExp; label?: string; l?: Node; r?: Node; n?: number; unit?: 'words' | 'chars' }

const esc = (s: string) => s.replace(/[.+^${}()|[\]\\]/g, '\\$&');
function termRe(raw: string): RegExp {
  const body = raw.replace(/"/g, '').trim().split(/\s+/).map(w => esc(w).replace(/\*/g, '\\p{L}*').replace(/\?/g, '\\p{L}')).join('\\s+');
  return new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, 'giu');
}
export interface Parsed { ast: Node | null; terms: RegExp[]; bibleRef?: string; error?: string }
export function parseQuery(q: string): Parsed {
  const refM = q.match(/bible:\s*=?\s*"([^"]+)"/i);
  const rest = q.replace(/bible:\s*=?\s*"[^"]+"/gi, ' ').trim();
  if (!rest) return { ast: null, terms: [], bibleRef: refM?.[1] };
  const toks = rest.match(/"[^"]*"|\S+/g) ?? [];
  const terms: RegExp[] = [];
  let i = 0;
  const opSet = new Set(['AND', 'OR', 'NOT', 'BEFORE', 'AFTER', 'NEAR', 'WITHIN']);
  const readTerm = (): Node | null => {
    const parts: string[] = [];
    while (i < toks.length && !opSet.has(toks[i]) ) { parts.push(toks[i]); i++; if (parts[parts.length - 1].startsWith('"')) break; }
    if (!parts.length) return null;
    const label = parts.join(' '); const re = termRe(label); terms.push(re);
    // implicit AND between consecutive bare words: chain
    if (parts.length > 1 && !label.startsWith('"')) {
      let node: Node = { op: 'term', re: termRe(parts[0]), label: parts[0] };
      for (const p of parts.slice(1)) node = { op: 'AND', l: node, r: { op: 'term', re: termRe(p), label: p } };
      terms.pop(); parts.forEach(p => terms.push(termRe(p))); return node;
    }
    return { op: 'term', re, label };
  };
  let left = readTerm();
  if (!left) return { ast: null, terms, bibleRef: refM?.[1], error: 'Empty query' };
  while (i < toks.length) {
    const op = toks[i++]; let n: number | undefined; let unit: 'words' | 'chars' | undefined;
    if (op === 'WITHIN') { n = parseInt(toks[i++]); const u = (toks[i++] ?? 'WORDS').toUpperCase(); unit = u.startsWith('CHAR') ? 'chars' : 'words'; if (isNaN(n!)) return { ast: null, terms, error: 'WITHIN needs a number' }; }
    const right = readTerm(); if (!right) return { ast: left, terms };
    left = { op, l: left, r: right, n, unit };
  }
  return { ast: left, terms, bibleRef: refM?.[1] };
}

function spans(re: RegExp, text: string): Span[] { const out: Span[] = []; re.lastIndex = 0; let m; while ((m = re.exec(text))) { out.push({ s: m.index, e: m.index + m[0].length }); if (m.index === re.lastIndex) re.lastIndex++; } return out; }
const wordsBetween = (text: string, a: number, b: number) => (text.slice(a, b).match(/[\p{L}\p{N}]+/gu) ?? []).length;
export function evalNode(n: Node, text: string): Span[] | null {
  if (n.op === 'term') { const s = spans(n.re!, text); return s.length ? s : null; }
  const L = evalNode(n.l!, text), R = evalNode(n.r!, text);
  switch (n.op) {
    case 'AND': return L && R ? [...L, ...R] : null;
    case 'OR': return L || R ? [...(L ?? []), ...(R ?? [])] : null;
    case 'NOT': return L && !R ? L : null;
    case 'BEFORE': return L && R && L.some(a => R.some(b => a.e <= b.s)) ? [...L, ...R] : null;
    case 'AFTER': return L && R && L.some(a => R.some(b => b.e <= a.s)) ? [...L, ...R] : null;
    case 'NEAR': case 'WITHIN': {
      if (!L || !R) return null; const max = n.n ?? 10, unit = n.unit ?? 'words';
      const ok = L.some(a => R.some(b => { const [x, y] = a.s <= b.s ? [a, b] : [b, a]; const gap = y.s - x.e; if (gap < 0) return false; return unit === 'chars' ? gap <= max : wordsBetween(text, x.e, y.s) <= max; }));
      return ok ? [...L, ...R] : null;
    }
  }
  return null;
}
export function highlight(text: string, spansIn: Span[]): { t: string; hit: boolean }[] {
  const sp = [...spansIn].sort((a, b) => a.s - b.s); const out: { t: string; hit: boolean }[] = []; let pos = 0;
  for (const s of sp) { if (s.s < pos) continue; if (s.s > pos) out.push({ t: text.slice(pos, s.s), hit: false }); out.push({ t: text.slice(s.s, s.e), hit: true }); pos = s.e; }
  if (pos < text.length) out.push({ t: text.slice(pos), hit: false });
  return out;
}
