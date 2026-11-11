import { useState } from 'react';
import { Keyboard } from 'lucide-react';
import { Menu } from '../components/common';

const GREEK = 'αβγδεζηθικλμνξοπρσςτυφχψω'.split(''); const HEBREW = 'אבגדהוזחטיכךלמםנןסעפףצץקרשת'.split('');
/** On-screen Greek / Hebrew letters for inputs. Accents and vowel points are ignored when matching. */
export default function ScriptKeyboard({ onInsert, initial = 'grc' }: { onInsert: (c: string) => void; initial?: 'grc' | 'heb' }) {
  const [open, setOpen] = useState(false); const [lang, setLang] = useState<'grc' | 'heb'>(initial);
  return <span style={{ position: 'relative', display: 'inline-block' }}>
    <button type="button" className="tbtn" aria-label="On-screen Greek and Hebrew keyboard" aria-expanded={open} title="Greek / Hebrew keyboard" onClick={() => setOpen(o => !o)}><Keyboard size={16} /></button>
    {open && <Menu onClose={() => setOpen(false)} style={{ top: '100%', right: 0, minWidth: 300 }}>
      <div className="seg" style={{ marginBottom: 6 }}>{(['grc', 'heb'] as const).map(l => <button key={l} type="button" className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>{l === 'grc' ? 'Greek' : 'Hebrew'}</button>)}</div>
      <div dir={lang === 'heb' ? 'rtl' : 'ltr'} style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{(lang === 'grc' ? GREEK : HEBREW).map(c => <button key={c} type="button" className="tbtn" style={{ width: 32, height: 32, justifyContent: 'center', fontSize: 18, fontFamily: 'var(--font-read)', border: '1px solid var(--line)' }} onMouseDown={e => e.preventDefault()} onClick={() => onInsert(c)}>{c}</button>)}</div>
      <p style={{ color: 'var(--muted)', fontSize: 11, margin: '6px 4px 0' }}>Accents, breathings and vowel points are ignored. Latin transliteration also works for Greek (e.g. agapao).</p></Menu>}</span>;
}
