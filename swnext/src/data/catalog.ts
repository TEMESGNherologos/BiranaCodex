import sample from './catalog-sample.json';

export type ResKind = 'bible' | 'commentary' | 'dictionary' | 'factbook' | 'other';
export interface Resource {
  id: string; title: string; abbr?: string; type: string; subject: string; authors: string[];
  language: string; installed: boolean; kind: ResKind; dir?: 'rtl'; year?: string;
  license?: string; source?: string; description?: string; color?: string; tagged?: 'grc' | 'heb';
}

const B = (id: string, title: string, abbr: string, language: string, color: string, extra: Partial<Resource> = {}): Resource => ({
  id, title, abbr, type: 'Bible', subject: 'Bible', authors: [], language, installed: true, kind: 'bible',
  license: 'Public domain', source: 'scrollmapper/bible_databases', color, ...extra,
});

/** Resources whose content is bundled in /public/data (all public domain / open license). */
const INSTALLED: Resource[] = [
  B('kjv', 'King James Version', 'KJV', 'English', '#7a4b1f', { year: '1769', license: 'Public domain (text); entity links CC BY-SA 4.0', source: 'Theographic Bible Metadata', description: 'The 1769 Oxford standard text with people and places linked to the Factbook.' }),
  B('asv', 'American Standard Version', 'ASV', 'English', '#f28b1e', { year: '1901' }),
  B('nheb', 'New Heart English Bible', 'NHEB', 'English', '#2f7d6d', { description: 'A public-domain edition derived from the World English Bible.' }),
  B('ylt', "Young's Literal Translation", 'YLT', 'English', '#5b4b8a', { year: '1898', authors: ['Young, Robert'] }),
  B('drc', 'Douay-Rheims Bible', 'DRC', 'English', '#8a2f3b', { description: 'Protestant-canon books only in this build.' }),
  B('vulg', 'Clementine Vulgate', 'Vulg', 'Latin', '#3b3b3b'),
  B('gerelb1905', 'Elberfelder 1905', 'Elb1905', 'German', '#24527a', { year: '1905', authors: ['Darby, John Nelson'] }),
  B('sparv', 'Reina-Valera 1909', 'RVR09', 'Spanish', '#a8461f', { year: '1909' }),
  B('tr', 'Greek New Testament: Textus Receptus', 'TR', 'Greek', '#1f5f5b', { type: 'Greek Bible', subject: 'Bible N.T.', license: 'Public domain (unaccented text)' }),
  B('wlc', 'Westminster Leningrad Codex', 'WLC', 'Hebrew', '#4a3f8f', { type: 'Hebrew Bible', subject: 'Bible O.T.', dir: 'rtl' }),
  B('sblgnt', 'Greek New Testament: SBL Edition (morphology: MorphGNT)', 'SBLGNT', 'Greek', '#0f4c5c', { type: 'Greek Bible', subject: 'Bible N.T.', tagged: 'grc', year: '2010', license: 'SBLGNT text CC BY 4.0; MorphGNT morphology CC BY-SA 3.0', source: 'morphgnt/sblgnt', description: 'Every word parsed and lemmatised. Hover a word for analysis; click for a word study.' }),
  B('oshb', 'Hebrew Bible: Open Scriptures Hebrew Bible (morphology)', 'OSHB', 'Hebrew', '#3d2c8d', { type: 'Hebrew Bible', subject: 'Bible O.T.', tagged: 'heb', dir: 'rtl', license: 'WLC text public domain; OSHB morphology CC BY 4.0', source: 'openscriptures/morphhb', description: 'Westminster Leningrad Codex, every word parsed and tagged with Strong’s numbers (cantillation marks omitted).' }),
  { id: 'easton', title: 'Easton’s Bible Dictionary', abbr: 'Easton', type: 'Encyclopedia', subject: 'Bible dictionaries & encyclopedias', authors: ['Easton, M. G.'], language: 'English', installed: true, kind: 'dictionary', year: '1897', license: 'Public domain', source: 'Theographic Bible Metadata', color: '#1d3a8a' },
  { id: 'jfb', title: 'Commentary Critical and Explanatory on the Whole Bible', abbr: 'JFB', type: 'Bible Commentary', subject: 'Bible commentaries', authors: ['Brown, David', 'Fausset, A. R.', 'Jamieson, Robert'], language: 'English', installed: true, kind: 'commentary', year: '1871', license: 'Public domain', source: 'Sample: Introduction to John and John 1–2', color: '#d2691e', description: 'Only the John introduction and chapters 1–2 are bundled. See README → “Adding more commentary”.' },
  { id: 'fathers', title: 'Church Fathers & Reformers: Commentary Excerpts', abbr: 'Fathers', type: 'Bible Commentary', subject: 'Bible commentaries', authors: ['Augustine', 'Chrysostom', 'Jerome', 'Calvin', 'Luther', 'Aquinas', '…'], language: 'English', installed: true, kind: 'commentary', license: 'Public domain', source: 'HistoricalChristianFaith/Commentaries-Database', color: '#6b3e1d', description: '≈55,000 excerpts from 21 fathers and reformers, keyed to verses. Excerpts are trimmed; each links to the full source.' },
  { id: 'factbook', title: 'Open Factbook (Theographic)', abbr: 'Factbook', type: 'Factbook', subject: 'Reference', authors: ['Rouse, Robert'], language: 'English', installed: true, kind: 'factbook', license: 'CC BY-SA 4.0', source: 'Theographic Bible Metadata', color: '#0f766e', description: '3,067 people, 1,298 places and 450 events with verse links.' },
];

const bundled = new Set(INSTALLED.map(r => r.id));
const bundledTitles = new Set(['King James Version', 'The Holy Bible: King James Version', 'American Standard Version', 'Douay-Rheims Bible', 'Clementine Vulgate', 'Elberfelder 1905', 'Easton’s Bible Dictionary', 'Commentary Critical and Explanatory on the Whole Bible']);
const COLORS: Record<string, string> = { Bible: '#444', 'Bible Commentary': '#b0592b', Encyclopedia: '#244c9a', 'Study Bible': '#1c1c4a', Monograph: '#5a4a3a' };
const catalogOnly: Resource[] = (sample as any[])
  .filter(s => !bundled.has(s.id) && !bundledTitles.has(s.title))
  .map(s => ({ ...s, installed: false, kind: 'other' as ResKind, color: COLORS[s.type] ?? '#666' }));

/** Installed resources first, then catalog-only entries (licensed titles whose content is NOT bundled). */
export const LIBRARY: Resource[] = [...INSTALLED, ...catalogOnly];
export const resourceById = (id: string) => LIBRARY.find(r => r.id === id);
export const BIBLES = INSTALLED.filter(r => r.kind === 'bible');
