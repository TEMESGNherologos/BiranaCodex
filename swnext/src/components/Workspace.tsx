import { useRef, useState, Suspense, lazy } from 'react';
import { X, Search, BookOpen, MessageCircleQuestion, BookCheck, NotebookPen, Star, Compass, Map, Clock, LayoutPanelLeft, Info, HelpCircle, Sparkles, Wrench, Spline, FolderOpen, Languages, Share2, ListChecks, FileStack, FileText as FileTextIcon, Settings } from 'lucide-react';
import { useStore, type Tab, type Tile } from '../store';
import { Menu, Spinner } from './common';
import { EXTENSION_PANELS } from '../panels/extensions';

const SearchPanel = lazy(() => import('../panels/SearchPanel'));
const ReaderPanel = lazy(() => import('../panels/ReaderPanel'));
const AssistantPanel = lazy(() => import('../panels/AssistantPanel'));
const FactbookPanel = lazy(() => import('../panels/FactbookPanel'));
const Misc = lazy(() => import('../panels/MiscPanels'));
const StudyPanel = lazy(() => import('../study/panels/StudyPanel'));
const ProjectsPanel = lazy(() => import('../study/panels/ProjectsPanel'));
const VocabPanel = lazy(() => import('../orig/VocabPanel'));
const GraphPanel = lazy(() => import('../graph/GraphPanel'));
const ListsPanel = lazy(() => import('../plans/ListsPanel'));
const SimpleNotesPanel = lazy(() => import('../editors/SimpleNotesPanel'));
const PagesPanel = lazy(() => import('../editors/PagesPanel'));
const DocumentsPanel = lazy(() => import('../editors/DocumentsPanel'));
const BookPanel = lazy(() => import('../readest/BookPanel'));

const ICONS: Record<string, any> = { search: Search, assistant: MessageCircleQuestion, factbook: BookCheck, notes: NotebookPen, favorites: Star, passage: Compass, atlas: Map, timeline: Clock, compare: LayoutPanelLeft, info: Info, help: HelpCircle, votd: Sparkles, placeholder: Wrench, wordstudy: Search, study: Spline, projects: FolderOpen, vocab: Languages, graph: Share2, lists: ListChecks, pages: NotebookPen, documents: FileTextIcon, settings: Settings, tools: Wrench };
function TabIcon({ t }: { t: Tab }) {
  if (t.icon === 'res') return <span className="tab-ic resic"><BookOpen size={11} /></span>;
  const I = ICONS[t.icon ?? t.kind] ?? BookOpen; return <span className="tab-ic"><I size={15} /></span>;
}

function PanelView({ tab }: { tab: Tab }) {
  return <Suspense fallback={<Spinner />}>
    {tab.kind === 'search' && <SearchPanel tab={tab} />}
    {tab.kind === 'reader' && <ReaderPanel tab={tab} />}
    {tab.kind === 'assistant' && <AssistantPanel tab={tab} />}
    {tab.kind === 'factbook' && <FactbookPanel tab={tab} />}
    {tab.kind === 'study' && <StudyPanel tab={tab} />}
    {tab.kind === 'projects' && <ProjectsPanel tab={tab} />}
    {tab.kind === 'vocab' && <VocabPanel tab={tab} />}
    {tab.kind === 'graph' && <GraphPanel tab={tab} />}
    {tab.kind === 'lists' && <ListsPanel tab={tab} />}
    {tab.kind === 'notes' && <SimpleNotesPanel tab={tab} />}
    {tab.kind === 'pages' && <PagesPanel tab={tab} />}
    {tab.kind === 'documents' && <DocumentsPanel tab={tab} />}
    {tab.kind === 'ebook' && <BookPanel tab={tab} />}
    {EXTENSION_PANELS[tab.kind] && (() => { const Ext = EXTENSION_PANELS[tab.kind].component; return <Ext tab={tab} /> })()}
    {!['search', 'reader', 'assistant', 'factbook', 'study', 'projects', 'vocab', 'graph', 'lists', 'notes', 'pages', 'documents', 'ebook'].includes(tab.kind) && !EXTENSION_PANELS[tab.kind] && <Misc tab={tab} />}
  </Suspense>;
}

export default function Workspace() {
  const s = useStore(); const ref = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<{ tab: Tab; x: number; y: number } | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const total = s.tiles.reduce((n, t) => n + t.w, 0) || 1;

  const startSplit = (i: number, e: React.MouseEvent) => {
    e.preventDefault(); const a = s.tiles[i], b = s.tiles[i + 1]; const width = ref.current!.clientWidth; const x0 = e.clientX; const wa = a.w, wb = b.w;
    const mv = (ev: MouseEvent) => { const d = ((ev.clientX - x0) / width) * total; const na = Math.max(.25, wa + d), nb = Math.max(.25, wb - d); s.setTileW(a.id, na); s.setTileW(b.id, nb); };
    const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); };
    document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
  };
  const dropOn = (tile: Tile, idx: number) => { if (dragId) s.moveTab(dragId, tile.id, idx); setDragId(null); };

  return <div className="workspace" ref={ref}>
    {s.tiles.map((tile, i) => {
      const cur = tile.tabs.find(t => t.id === tile.active) ?? tile.tabs[0];
      return <div key={tile.id} style={{ display: 'contents' }}>
        <section className={'tile' + (tile.id === s.activeTile ? ' active' : '')} style={{ flex: `${tile.w} 1 0`, minWidth: 0 }} onMouseDown={() => s.setActiveTile(tile.id)} aria-label={`Panel group ${i + 1}`}
          onDragOver={e => dragId && e.preventDefault()} onDrop={() => dropOn(tile, tile.tabs.length)}>
          <div className="tabstrip" role="tablist">
            {tile.tabs.map((t, ti) => <div key={t.id} role="tab" aria-selected={t.id === tile.active} tabIndex={0} draggable className={'tab' + (t.id === tile.active ? ' on' : '')}
              onClick={() => s.selectTab(tile.id, t.id)} onKeyDown={e => e.key === 'Enter' && s.selectTab(tile.id, t.id)} onAuxClick={e => e.button === 1 && s.closeTab(t.id)}
              onContextMenu={e => { e.preventDefault(); setMenu({ tab: t, x: e.clientX, y: e.clientY }); }}
              onDragStart={() => setDragId(t.id)} onDragEnd={() => setDragId(null)} onDragOver={e => dragId && e.preventDefault()} onDrop={e => { e.stopPropagation(); dropOn(tile, ti); }}>
              <TabIcon t={t} /><span className="tt">{t.title}</span>
              {t.kind === 'reader' && t.props.link && <span className="linkbadge" title={`Link set ${t.props.link}`}>{t.props.link}</span>}
              <button className="x" aria-label={`Close ${t.title}`} onClick={e => { e.stopPropagation(); s.closeTab(t.id); }}><X size={12} /></button>
            </div>)}
          </div>
          {cur && <div className="panel" role="tabpanel" key={cur.id}><PanelView tab={cur} /></div>}
        </section>
        {i < s.tiles.length - 1 && <div className="splitter" role="separator" aria-orientation="vertical" onMouseDown={e => startSplit(i, e)} />}
      </div>;
    })}
    {menu && <Menu onClose={() => setMenu(null)} style={{ position: 'fixed', left: menu.x, top: menu.y }}>
      <button onClick={() => { s.closeTab(menu.tab.id); setMenu(null); }}>Close</button>
      <button onClick={() => { s.closeOthers(menu.tab.id); setMenu(null); }}>Close other tabs</button>
      <button onClick={() => { s.moveTab(menu.tab.id, '__new__'); setMenu(null); }}>Move to new panel group</button>
      <button onClick={() => { s.closeAll(); setMenu(null); }}>Close all tabs</button>
    </Menu>}
  </div>;
}
