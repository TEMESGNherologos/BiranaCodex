import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef } from 'react';
import { Bold, Italic, Heading2, List, ListOrdered, Quote, Undo2, Redo2, BookOpen } from 'lucide-react';
import type { ModuleProps } from './types';
import { Card } from '@/study/ui/primitives';
import { Button } from '@/study/ui/button';

export default function NotesModule({ project, update, verses }: ModuleProps) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const editor = useEditor({
    extensions: [StarterKit], content: project.notes || '<p></p>', immediatelyRender: false,
    editorProps: { attributes: { class: 'prose-sm max-w-none font-serif text-[1.02rem] leading-7' } },
    onUpdate: ({ editor }) => { clearTimeout(timer.current); const html = editor.getHTML(); timer.current = setTimeout(() => update({ notes: html }), 400); },
  });
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!editor) return null;
  const B = ({ on, active, label, children }: { on: () => void; active?: boolean; label: string; children: React.ReactNode }) => <Button type="button" variant={active ? 'secondary' : 'ghost'} size="icon" aria-label={label} title={label} onClick={on}>{children}</Button>;
  return <div className="mx-auto max-w-3xl"><Card className="overflow-hidden">
    <div className="flex flex-wrap gap-1 border-b bg-muted/40 p-2">
      <B label="Bold" active={editor.isActive('bold')} on={() => editor.chain().focus().toggleBold().run()}><Bold size={15} /></B><B label="Italic" active={editor.isActive('italic')} on={() => editor.chain().focus().toggleItalic().run()}><Italic size={15} /></B>
      <B label="Heading" active={editor.isActive('heading')} on={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={15} /></B><B label="Bullet list" active={editor.isActive('bulletList')} on={() => editor.chain().focus().toggleBulletList().run()}><List size={15} /></B>
      <B label="Numbered list" active={editor.isActive('orderedList')} on={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered size={15} /></B><B label="Quote" active={editor.isActive('blockquote')} on={() => editor.chain().focus().toggleBlockquote().run()}><Quote size={15} /></B>
      <B label="Undo" on={() => editor.chain().focus().undo().run()}><Undo2 size={15} /></B><B label="Redo" on={() => editor.chain().focus().redo().run()}><Redo2 size={15} /></B>
      <Button type="button" variant="outline" size="sm" className="ml-auto" onClick={() => editor.chain().focus().insertContent(`<blockquote><p>${verses.map(v => `<strong>${v.v}</strong> ${v.text.replace(/</g, '&lt;')}`).join(' ')}</p></blockquote><p></p>`).run()}><BookOpen size={14} />Insert passage</Button></div>
    <div className="p-5"><EditorContent editor={editor} /></div></Card><p className="mt-2 text-xs text-muted-foreground">Autosaves as you type.</p></div>;
}
