import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { BookOpen, Highlighter, AlignLeft, Brackets, Network, Spline, StickyNote, Pencil, ExternalLink, ListTree, Shapes } from 'lucide-react';
import { useStore, type Tab } from '@/store';
import { passageVerses, tokenize, refLabel, TRANSLATIONS } from '../lib/text';
import type { Passage } from '../lib/types';
import { Tabs, Input, Modal } from '../ui/primitives';
import { Button } from '../ui/button';
import PassagePicker from '../ui/PassagePicker';
import MarkupModule from '../modules/markup';
import PhrasingModule from '../modules/phrasing';
import BracketsModule from '../modules/brackets';
import ArcingModule from '../modules/arcing';
import NotesModule from '../modules/notes';
import OutlineModule from '../modules/outline';
import VisualsModule from '../modules/visuals';
import { openBible } from '@/lib/open';
import { normalizeProject } from '../lib/project';
import { DeskBoundary } from '../ui/boundary';
const DiagramModule = lazy(() => import('../modules/diagram'));

const TABS = [
  { id: 'read', label: <><BookOpen size={14} />Read</> }, { id: 'markup', label: <><Highlighter size={14} />Markup</> }, { id: 'phrasing', label: <><AlignLeft size={14} />Phrasing</> },
  { id: 'brackets', label: <><Brackets size={14} />Brackets</> }, { id: 'diagram', label: <><Network size={14} />Diagram</> }, { id: 'arc', label: <><Spline size={14} />Arc</> }, { id: 'outline', label: <><ListTree size={14} />Outline</> }, { id: 'visuals', label: <><Shapes size={14} />Visuals</> }, { id: 'notes', label: <><StickyNote size={14} />Notes</> },
] as const;
type TabId = (typeof TABS)[number]['id'];

export default function StudyPanel({ tab }: { tab: Tab }) {
  const stored = useStore(s => s.projects.find(p => p.id === tab.props.projectId)); const project = stored ? normalizeProject(stored) : null; const updateProject = useStore(s => s.updateProject); const updateTab = useStore(s => s.updateTab);
  const sub: TabId = tab.props.sub ?? 'read'; const [verses, setVerses] = useState<{ v: number; text: string }[] | null>(null); const [change, setChange] = useState<Passage | null>(null);
  const pa = project?.passage; const key = pa ? `${pa.translation}.${pa.book}.${pa.ch}.${pa.v1}.${pa.v2}` : '';
  useEffect(() => { if (pa) { setVerses(null); passageVerses(pa.translation, pa.book, pa.ch, pa.v1, pa.v2).then(setVerses); } }, [key]); // eslint-disable-line
  useEffect(() => { if (project && project.title !== tab.title) updateTab(tab.id, { title: project.title || 'Study' }); }, [project?.title]); // eslint-disable-line
  const tokens = useMemo(() => (verses ? tokenize(verses) : []), [verses]); const dir = TRANSLATIONS.find(t => t.id === pa?.translation)?.dir ?? 'ltr';
  if (!project || !pa) return <div className="sw-study grid flex-1 place-items-center p-10 text-center text-muted-foreground">This study is not in this browser. Open Study Projects from the Guided study menu.</div>;
  const up = (patch: any) => updateProject(project.id, patch);
  const common = { project, update: up, verses: verses ?? [], tokens, dir } as const;
  return <div className="sw-study flex min-h-0 flex-1 flex-col">
    <div className="flex flex-none flex-wrap items-center gap-3 border-b px-4 py-2">
      <div className="min-w-0 flex-1 basis-full sm:basis-auto sm:min-w-[200px]"><Input aria-label="Study title" value={project.title} onChange={e => up({ title: e.target.value })} className="h-8 border-transparent bg-transparent px-1 text-base font-semibold shadow-none hover:border-input" />
        <div className="flex flex-wrap items-center gap-1 px-1 text-xs text-muted-foreground">{refLabel(pa)} · {pa.translation.toUpperCase()}
          <Button variant="ghost" size="sm" className="h-6 px-1.5 text-xs" onClick={() => setChange(pa)}><Pencil size={11} />Change passage</Button>
          <Button variant="ghost" size="sm" className="h-6 px-1.5 text-xs" onClick={() => openBible({ book: pa.book, ch: pa.ch, v: pa.v1 }, pa.translation, { newTile: true })}><ExternalLink size={11} />Open in Bible</Button></div></div>
      <Tabs tabs={TABS as any} value={sub} onChange={(t: TabId) => updateTab(tab.id, x => ({ props: { ...x.props, sub: t } }))} /></div>
    <div className="min-h-0 flex-1 overflow-auto p-4">
      {!verses ? <div className="p-6 text-muted-foreground">Loading passage…</div> : !verses.length ? <div className="p-6 text-muted-foreground">No text for this passage in {pa.translation.toUpperCase()}. Use Change passage.</div> : <>
        {sub === 'read' && <div className="mx-auto max-w-2xl" dir={dir}><h2 className="mb-3 font-serif text-xl font-bold">{refLabel(pa)}</h2><p className={'font-serif leading-8 ' + (dir === 'rtl' ? 'text-xl' : 'text-[1.1rem]')}>{verses.map(v => <span key={v.v}><sup className="mr-1 font-sans text-[0.65rem] font-semibold text-primary">{v.v}</sup>{v.text} </span>)}</p>
          <p className="mt-6 text-sm text-muted-foreground">Continue with <b>Markup</b> to observe, then <b>Phrasing</b>, <b>Brackets</b>, <b>Diagram</b> and <b>Arc</b>. <b>Visuals</b> draws this passage, not a sample.</p></div>}
        <DeskBoundary key={sub} name="This step">{sub === 'markup' && <MarkupModule {...common} />}{sub === 'phrasing' && <PhrasingModule {...common} />}{sub === 'brackets' && <BracketsModule {...common} />}
        {sub === 'diagram' && <Suspense fallback={<div className="p-6 text-muted-foreground">Loading diagram…</div>}><DiagramModule {...common} /></Suspense>}
        {sub === 'arc' && <ArcingModule {...common} />}{sub === 'outline' && <OutlineModule {...common} />}{sub === 'visuals' && <VisualsModule {...common} />}{sub === 'notes' && <NotesModule {...common} />}</DeskBoundary></>}</div>
    <Modal open={!!change} onClose={() => setChange(null)} title="Change passage">{change && <div className="space-y-3"><PassagePicker value={change} onChange={setChange} />
      <p className="text-sm text-destructive">Changing the passage text resets markup, phrasing, brackets, arcs and the diagram. Notes are kept.</p>
      <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setChange(null)}>Cancel</Button><Button onClick={() => { up({ passage: change, lineation: {}, markup: { ...project.markup, marks: [] }, phrasing: null, brackets: [], arcs: { props: [], rels: [] }, diagram: { nodes: [], edges: [] } }); setChange(null); }}>Apply</Button></div></div>}</Modal>
  </div>;
}
