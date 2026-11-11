import type { OWord } from '@/lib/data';
import { decode } from './morph';
import { lemmaEntry, shortGloss, type Ctx } from './engine';
import { openWordStudy, openSearch } from '@/lib/open';

const fmtN = (n: number) => n.toLocaleString();
/** Parsing / lemma / lexicon / frequency for one tagged word. `compact` is used by the hover tip. */
export default function WordCard({ ctx, w, compact, gloss }: { ctx: Ctx; w: OWord; compact?: boolean; gloss?: string }) {
  const { lemma, lex } = lemmaEntry(ctx, w[1]); const d = decode(ctx.lang, w[2]); const heb = ctx.lang === 'heb';
  const corpus = heb ? 'the Hebrew Bible' : 'the New Testament';
  return <div className="wcard" dir="ltr">
    <div className="wc-form" dir={heb ? 'rtl' : 'ltr'}>{w[0]}</div>
    <div className="wc-row"><b dir={heb ? 'rtl' : 'ltr'}>{lemma?.l}</b>{lex?.t && <i> {lex.t}</i>}{lemma?.s && <span className="pill" style={{ marginLeft: 6 }}>{lemma.s}</span>}</div>
    {gloss && <div className="wc-gloss" title="Contextual gloss (STEPBible)">In this verse: “{gloss.replace(/\/\s*/g, ' ')}”</div>}
    {lex && <div className={gloss ? 'wc-parse' : 'wc-gloss'}>{gloss ? 'Lexical: ' : ''}{shortGloss(lex)}</div>}
    <div className="wc-parse">{d.text}</div>
    <div className="wc-freq">{lemma ? <>Occurs <b>{fmtN(lemma.f)}</b>× in {corpus}</> : null}</div>
    {!compact && lex && <>
      {lex.d && <p className="wc-def">{lex.d.replace(/[{}]/g, '')}</p>}
      {lex.v && <p className="wc-der">Derivation: {lex.v}</p>}
      {lex.k && <p className="wc-der">KJV renderings: {lex.k.replace(/\s+/g, ' ')}</p>}</>}
    {!compact && lemma && <div className="wc-actions">
      <button className="btn sm" onClick={() => openWordStudy(lemma.s ?? lemma.l, ctx.lang)}>Word study</button>
      <button className="btn ghost sm" onClick={() => openSearch(lemma.s ? `strongs:${lemma.s}` : `lemma:${lemma.l}`, 'Original')}>All occurrences</button>
    </div>}
  </div>;
}
