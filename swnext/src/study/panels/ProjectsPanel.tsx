import { useEffect, useRef, useState } from 'react';
import { Plus, Upload, Copy, Trash2, Download } from 'lucide-react';
import { useStore, type Tab } from '@/store';
import { Button } from '../ui/button';
import { Card, Input, Modal, Badge } from '../ui/primitives';
import PassagePicker from '../ui/PassagePicker';
import { refLabel } from '../lib/text';
import { openStudy, startStudy } from '@/lib/open';
import type { Passage, Project } from '../lib/types';

export default function ProjectsPanel({ tab }: { tab: Tab }) {
  const { projects, removeProject, duplicateProject, importProject } = useStore();
  const [open, setOpen] = useState(!!tab.props.new); const [title, setTitle] = useState(''); const [q, setQ] = useState(''); const [importError, setImportError] = useState(''); const file = useRef<HTMLInputElement>(null);
  const [passage, setPassage] = useState<Passage>({ book: 'Rom', ch: 1, v1: 16, v2: 17, translation: 'kjv' });
  useEffect(() => { if (tab.props.new) setOpen(true); }, [tab.props.new]);
  const list = projects.filter(p => !q || (p.title + refLabel(p.passage)).toLowerCase().includes(q.toLowerCase()));
  const exportP = (p: Project) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' })); a.download = `${p.title.replace(/\W+/g, '-')}.study.json`; a.click(); };
  return <div className="sw-study min-h-0 flex-1 overflow-auto p-5">
    <div className="mb-4 flex flex-wrap items-end gap-3">
      <div><h1 className="text-xl font-bold">Study projects</h1><p className="text-sm text-muted-foreground">Read, mark up, and phrase the passage. Visuals draws that same text — outline, mind map, board, tasks, and a second translation.</p></div>
      <div className="ml-auto flex gap-2"><Input placeholder="Search studies" className="w-44" value={q} onChange={e => setQ(e.target.value)} />
        <input ref={file} type="file" accept="application/json" hidden onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { const id = importProject(JSON.parse(await f.text())); if (!id) { setImportError("That file has no passage, so it was not imported."); return; } setImportError(""); openStudy(id); } catch { setImportError("That file is not a study export."); } }} />
        <Button variant="outline" onClick={() => file.current?.click()}><Upload size={15} />Import</Button><Button onClick={() => setOpen(true)}><Plus size={15} />New study</Button></div></div>
    {importError ? <p className="mb-3 text-sm text-destructive">{importError}</p> : null}
    {!projects.length ? <Card className="grid place-items-center gap-3 p-10 text-center"><h2 className="text-lg font-semibold">Start your first study</h2><p className="max-w-md text-sm text-muted-foreground">Pick a passage such as Romans 1:16–17, or select verses in any Bible tab and choose <em>Start study</em>.</p><Button onClick={() => setOpen(true)}><Plus size={15} />New study</Button></Card> :
      <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))' }}>{list.map(p => <Card key={p.id} className="group flex flex-col gap-2 p-4 transition-shadow hover:shadow-md">
        <button className="block text-left" onClick={() => openStudy(p.id)}><h3 className="truncate font-semibold group-hover:text-primary">{p.title}</h3><div className="text-sm text-muted-foreground">{refLabel(p.passage)} · {p.passage.translation.toUpperCase()}</div></button>
        <div className="flex flex-wrap gap-1 text-xs"><Badge>{p.markup.marks.length} marks</Badge><Badge>{p.phrasing?.length ?? 0} phrases</Badge><Badge>{p.arcs.rels.length} arcs</Badge><Badge>{p.diagram.nodes.length} nodes</Badge></div>
        {p.mainPoint && <p className="line-clamp-2 font-serif text-sm italic text-muted-foreground">“{p.mainPoint}”</p>}
        <div className="mt-auto flex items-center justify-between pt-2 text-xs text-muted-foreground"><span>Updated {new Date(p.updatedAt).toLocaleDateString()}</span>
          <span className="flex gap-0.5"><Button variant="ghost" size="icon" aria-label="Duplicate" onClick={() => duplicateProject(p.id)}><Copy size={14} /></Button><Button variant="ghost" size="icon" aria-label="Export" onClick={() => exportP(p)}><Download size={14} /></Button><Button variant="ghost" size="icon" aria-label="Delete" onClick={() => confirm(`Delete “${p.title}”?`) && removeProject(p.id)}><Trash2 size={14} /></Button></span></div></Card>)}</div>}
    <Modal open={open} onClose={() => setOpen(false)} title="New study"><div className="space-y-3"><Input autoFocus placeholder="Title (optional)" value={title} onChange={e => setTitle(e.target.value)} /><PassagePicker value={passage} onChange={setPassage} />
      <div className="flex justify-end gap-2 pt-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => { setOpen(false); startStudy(passage, title.trim() || undefined); setTitle(''); }}>Create</Button></div></div></Modal>
  </div>;
}
