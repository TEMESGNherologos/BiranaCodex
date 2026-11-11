import type { Resource } from '../data/catalog';
import { fmtRef, type Ref } from './data';

export const CITE_FORMATS = ['SBL', 'Chicago', 'Harvard', 'MLA', 'APA'] as const;
export type CiteFormat = (typeof CITE_FORMATS)[number];
/** The three styles built into the exegesis editor. */
export const EXEGESIS_STYLES = ['SBL', 'Chicago', 'Harvard'] as const;
export type ExegesisStyle = (typeof EXEGESIS_STYLES)[number];

/** Citation of a passage in a bundled resource. Always check against your style guide / edition. */
export function citation(res: Resource, ref: Ref, fmt: CiteFormat): string {
  const r = fmtRef(ref); const y = res.year ? ` ${res.year}` : ''; const src = res.source ? ` ${res.source}.` : '';
  switch (fmt) {
    case 'SBL': return `${r} (${res.abbr ?? res.title}).`;
    case 'Chicago': return `${r}, in ${res.title}${res.year ? ` (${res.year})` : ''}.`;
    case 'Harvard': return `(${r}, ${res.abbr ?? res.title}${res.year ? ` ${res.year}` : ''})`;
    case 'MLA': return `${res.title}.${y ? ` ${res.year}.` : ''} ${r}.${src}`.replace(/\s+/g, ' ').trim();
    case 'APA': return `${res.title}. (${res.year ?? 'n.d.'}). ${r}.${src}`.replace(/\s+/g, ' ').trim();
  }
}

export interface WorkCite { author: string; title: string; year?: string; pages?: string; publisher?: string; place?: string }

function splitAuthor(author: string) {
  const a = author.trim();
  if (!a) return { family: 'Unknown', given: '' };
  if (a.includes(',')) { const [family, given] = a.split(',').map(s => s.trim()); return { family: family || a, given: given || '' }; }
  const parts = a.split(/\s+/); return { family: parts.pop() || a, given: parts.join(' ') };
}
const initial = (given: string) => given ? given[0].toUpperCase() + '.' : '';

/** Scripture as it is inserted into an exegesis paragraph. Biblical books are not italicised. */
export function scriptureCitation(reference: string, version: string, fmt: ExegesisStyle): string {
  const ref = reference.trim(); const ver = version.trim();
  if (fmt === 'SBL') return ver ? `${ref} (${ver})` : ref;
  if (fmt === 'Chicago') return ver ? `${ref} (${ver}).` : `${ref}.`;
  return ver ? `(${ref}, ${ver})` : `(${ref})`;
}

/** A secondary source, as a footnote (SBL / Chicago) or an author-date citation (Harvard). */
export function workNote(w: WorkCite, fmt: ExegesisStyle): string {
  const { family, given } = splitAuthor(w.author);
  const year = (w.year || 'n.d.').trim(); const pages = w.pages?.trim();
  const title = w.title.trim() || 'Untitled';
  if (fmt === 'Harvard') return pages ? `(${family} ${year}, ${pages})` : `(${family} ${year})`;
  const who = [given, family].filter(Boolean).join(' ');
  const loc = [w.place, w.publisher].filter(Boolean).join(': ');
  const tail = [loc ? `(${loc}, ${year})` : `(${year})`, pages].filter(Boolean).join(', ');
  return `${who}, ${title} ${tail}.`;
}

/** Bibliography / reference-list entry for the same source. */
export function workBibliography(w: WorkCite, fmt: ExegesisStyle): string {
  const { family, given } = splitAuthor(w.author);
  const year = (w.year || 'n.d.').trim(); const title = w.title.trim() || 'Untitled';
  const pub = [w.place, w.publisher].filter(Boolean).join(': ');
  if (fmt === 'Harvard') return `${family}, ${initial(given)} (${year}) ${title}.${pub ? ` ${pub}.` : ''}`;
  return `${family}${given ? `, ${given}` : ''}. ${title}.${year === 'n.d.' ? '' : ` ${year}.`}${pub ? ` ${pub}.` : ''}`.replace(/\s+/g, ' ').trim();
}
