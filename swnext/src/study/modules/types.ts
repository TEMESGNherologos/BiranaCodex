import type { Project, Token } from '@/study/lib/types';
export interface ModuleProps {
  project: Project;
  update: (patch: Partial<Project> | ((p: Project) => Partial<Project>)) => void;
  verses: { v: number; text: string }[];
  tokens: Token[];
  dir: 'ltr' | 'rtl';
}
