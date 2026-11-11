// Decoders for MorphGNT (Greek) and OSHB (Hebrew/Aramaic) morphology codes.
const pick = (m: Record<string, string>, c: string) => (c && c !== '-' ? m[c] : undefined);
const G_POS: Record<string, string> = { 'A-': 'Adjective', 'C-': 'Conjunction', 'D-': 'Adverb', 'I-': 'Interjection', 'N-': 'Noun', 'P-': 'Preposition', RA: 'Article', RD: 'Demonstrative pronoun', RI: 'Interrogative/indefinite pronoun', RP: 'Personal pronoun', RR: 'Relative pronoun', 'V-': 'Verb', 'X-': 'Particle' };
const G_PERSON: Record<string, string> = { '1': '1st person', '2': '2nd person', '3': '3rd person' };
const G_TENSE: Record<string, string> = { P: 'present', I: 'imperfect', F: 'future', A: 'aorist', X: 'perfect', Y: 'pluperfect' };
const G_VOICE: Record<string, string> = { A: 'active', M: 'middle', P: 'passive' };
const G_MOOD: Record<string, string> = { I: 'indicative', D: 'imperative', S: 'subjunctive', O: 'optative', N: 'infinitive', P: 'participle' };
const G_CASE: Record<string, string> = { N: 'nominative', G: 'genitive', D: 'dative', A: 'accusative', V: 'vocative' };
const G_NUM: Record<string, string> = { S: 'singular', P: 'plural' };
const G_GEN: Record<string, string> = { M: 'masculine', F: 'feminine', N: 'neuter' };
const G_DEG: Record<string, string> = { C: 'comparative', S: 'superlative' };

export interface Decoded { pos: string; posKey: string; features: Record<string, string>; text: string }
export function decodeGreek(code: string): Decoded {
  const pos = G_POS[code.slice(0, 2)] ?? 'Word'; const p = code.slice(2);
  const f: Record<string, string> = {}; const set = (k: string, v?: string) => { if (v) f[k] = v; };
  set('person', pick(G_PERSON, p[0])); set('tense', pick(G_TENSE, p[1])); set('voice', pick(G_VOICE, p[2])); set('mood', pick(G_MOOD, p[3]));
  set('case', pick(G_CASE, p[4])); set('number', pick(G_NUM, p[5])); set('gender', pick(G_GEN, p[6])); set('degree', pick(G_DEG, p[7]));
  const order = pos === 'Verb' ? ['person', 'tense', 'voice', 'mood', 'case', 'gender', 'number'] : ['case', 'gender', 'number', 'degree'];
  const text = [pos, ...order.map(k => f[k]).filter(Boolean)].join(' · ');
  return { pos, posKey: code[0], features: f, text };
}

const H_POS: Record<string, string> = { A: 'Adjective', C: 'Conjunction', D: 'Adverb', N: 'Noun', P: 'Pronoun', R: 'Preposition', S: 'Suffix', T: 'Particle', V: 'Verb' };
const H_STEM: Record<string, string> = { q: 'Qal', N: 'Niphal', p: 'Piel', P: 'Pual', h: 'Hiphil', H: 'Hophal', t: 'Hithpael', o: 'Polel', O: 'Polal', r: 'Hithpolel', m: 'Poel', M: 'Poal', k: 'Palel', K: 'Pulal', Q: 'Qal passive', l: 'Pilpel', L: 'Polpal', f: 'Polpel', D: 'Nithpael', j: 'Pealal', i: 'Pilel', u: 'Hothpaal', c: 'Tiphil', v: 'Hishtaphel', w: 'Nithpalel', y: 'Nithpoel', z: 'Hithpoel' };
const H_ASPECT: Record<string, string> = { p: 'perfect', q: 'sequential perfect', i: 'imperfect', w: 'sequential imperfect', h: 'cohortative', j: 'jussive', v: 'imperative', r: 'active participle', s: 'passive participle', a: 'infinitive absolute', c: 'infinitive construct' };
const H_GEN: Record<string, string> = { b: 'masc./fem.', c: 'common', f: 'feminine', m: 'masculine' };
const H_NUM: Record<string, string> = { d: 'dual', p: 'plural', s: 'singular' };
const H_STATE: Record<string, string> = { a: 'absolute', c: 'construct', d: 'determined' };
const H_NTYPE: Record<string, string> = { c: 'common', g: 'gentilic', p: 'proper' };
const H_PART: Record<string, string> = { a: 'affirmation', d: 'definite article', e: 'exhortation', i: 'interrogative', j: 'interjection', m: 'demonstrative', n: 'negative', o: 'direct object marker', r: 'relative' };
const H_RTYPE: Record<string, string> = { d: 'definite article' };

function decodeHebPart(p: string): { pos: string; text: string } {
  const pos = H_POS[p[0]] ?? p[0]; const rest = p.slice(1);
  if (p[0] === 'V') { const [stem, asp, ...r] = rest.split(''); const parts: (string | undefined)[] = [H_STEM[stem], H_ASPECT[asp]]; if (asp === 'r' || asp === 's') parts.push(H_GEN[r[0]], H_NUM[r[1]], H_STATE[r[2]]); else if (asp === 'a' || asp === 'c') parts.push(); else parts.push(r[0] && r[0] !== '-' ? `${r[0]}${['', 'st', 'nd', 'rd'][+r[0]] ?? ''} person` : undefined, H_GEN[r[1]], H_NUM[r[2]]); return { pos, text: ['Verb', ...parts.filter(Boolean)].join(' · ') }; }
  if (p[0] === 'N') return { pos, text: ['Noun', H_NTYPE[rest[0]], H_GEN[rest[1]], H_NUM[rest[2]], H_STATE[rest[3]]].filter(Boolean).join(' · ') };
  if (p[0] === 'A') return { pos, text: ['Adjective', H_GEN[rest[1]], H_NUM[rest[2]], H_STATE[rest[3]]].filter(Boolean).join(' · ') };
  if (p[0] === 'T') return { pos, text: `Particle (${H_PART[rest[0]] ?? rest})` };
  if (p[0] === 'R') return { pos, text: rest ? `Preposition (${H_RTYPE[rest[0]] ?? rest})` : 'Preposition' };
  if (p[0] === 'S') return { pos, text: 'Suffix' + (rest ? ` (${rest})` : '') };
  return { pos, text: pos + (rest ? ` · ${rest}` : '') };
}
export function decodeHebrew(code: string): Decoded {
  const lang = code[0] === 'A' ? 'Aramaic' : 'Hebrew'; const parts = code.slice(1).split('/'); const main = decodeHebPart(parts[parts.length - 1]);
  const prefixes = parts.slice(0, -1).map(decodeHebPart).map(p => p.text);
  return { pos: main.pos, posKey: parts[parts.length - 1][0], features: {}, text: (prefixes.length ? `Prefix: ${prefixes.join(' + ')} — ` : '') + main.text + (lang === 'Aramaic' ? ' (Aramaic)' : '') };
}
export const decode = (lang: 'grc' | 'heb', code: string) => (lang === 'grc' ? decodeGreek(code) : decodeHebrew(code));
export const posKey = (lang: 'grc' | 'heb', code: string) => (lang === 'grc' ? code[0] : code.slice(1).split('/').pop()![0]);
export const POS_LABEL = (lang: 'grc' | 'heb', k: string) => (lang === 'grc' ? Object.entries(G_POS).find(([c]) => c[0] === k)?.[1].split(' ')[0] : H_POS[k]) ?? k;
