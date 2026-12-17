export interface Passage { book: string; ch: number; v1: number; v2: number; translation: string }
export interface Tag { id: string; label: string; color: string }
export interface Mark { id: string; tagId: string; from: number; to: number; note?: string }          // token indexes, inclusive
export interface PhraseLine { id: string; text: string; indent: number; v: number }
export type BracketRole = 'main' | 'support' | 'detail' | 'none';
export interface BracketNode { id: string; text: string; role: BracketRole; collapsed?: boolean; children: BracketNode[] }
export type RelType = 'ground' | 'support' | 'purpose' | 'result' | 'condition' | 'explanation' | 'contrast' | 'series' | 'means' | 'temporal' | 'concession' | 'inference';
export interface ArcProp { id: string; text: string; v: number }
export interface ArcRel { id: string; type: RelType; from: string; to: string }          // from/to = ArcProp.id or ArcRel.id
export interface ArcState { props: ArcProp[]; rels: ArcRel[] }
export type DiagramRole = 'subject' | 'verb' | 'object' | 'complement' | 'modifier' | 'prep' | 'clause' | 'conjunction';
export interface DiagramState { nodes: { id: string; x: number; y: number; text: string; role: DiagramRole }[]; edges: { id: string; source: string; target: string; label?: string }[] }
export interface Project {
  id: string; title: string; passage: Passage; createdAt: number; updatedAt: number;
  markup: { tags: Tag[]; marks: Mark[] }; phrasing: PhraseLine[] | null; brackets: BracketNode[];
  arcs: ArcState; diagram: DiagramState; notes: string; mainPoint: string;
  sermon?: { title: string; applications: string[]; illustrations: string[]; questions: string[] };
  /** Verse number → chiasm wing (A, B, X, B′). Saved with the study, not a sample text. */
  lineation?: Record<string, string>;
}
export interface Book { id: string; name: string; short: string; div: string; ot: boolean; n: number; ch: number }
export interface Token { i: number; v: number; text: string; key: string }
export interface CustomEvent { id: string; title: string; year: number; note: string }

export const REL_META: Record<RelType, { label: string; connective: string; color: string; symmetric?: boolean }> = {
  ground: { label: 'Ground', connective: 'because / for', color: '#f59e0b' },
  support: { label: 'Support', connective: 'supports', color: '#10b981' },
  purpose: { label: 'Purpose', connective: 'so that', color: '#8b5cf6' },
  result: { label: 'Result', connective: 'therefore', color: '#ef4444' },
  condition: { label: 'Condition', connective: 'if', color: '#06b6d4' },
  explanation: { label: 'Explanation', connective: 'that is', color: '#64748b' },
  contrast: { label: 'Contrast', connective: 'but', color: '#ec4899', symmetric: true },
  series: { label: 'Series', connective: 'and', color: '#3b82f6', symmetric: true },
  means: { label: 'Means', connective: 'by', color: '#84cc16' },
  temporal: { label: 'Temporal', connective: 'when / after', color: '#f97316' },
  concession: { label: 'Concession', connective: 'although', color: '#0ea5e9' },
  inference: { label: 'Inference', connective: 'therefore (drawn from)', color: '#be123c' },
};
export const DEFAULT_TAGS: Tag[] = [
  { id: 't_main', label: 'Main idea', color: '#facc15' }, { id: 't_reason', label: 'Reason', color: '#fb923c' },
  { id: 't_theme', label: 'Repeated theme', color: '#34d399' }, { id: 't_subject', label: 'Key subject', color: '#60a5fa' },
  { id: 't_action', label: 'Key action', color: '#f472b6' }, { id: 't_command', label: 'Command', color: '#f87171' },
  { id: 't_promise', label: 'Promise', color: '#a78bfa' }, { id: 't_warning', label: 'Warning', color: '#fbbf24' },
  { id: 't_question', label: 'Question', color: '#2dd4bf' },
];
