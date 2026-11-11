import { formatRef } from "@/lib/refs";
import { useStudy } from "@/lib/study-store";

export function NotesView() {
  const notes = useStudy((s) => s.notes);
  const deleteNote = useStudy((s) => s.deleteNote);
  const goToRef = useStudy((s) => s.goToRef);
  return (
    <div className="scroll flex-1">
      <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
        <p className="section-kicker">Notes</p>
        <h1 className="mt-1 text-3xl font-semibold text-navy">Your notes</h1>
        <p className="mt-1 text-muted">Saved on this device, tied to a verse. Select a verse in the Bible and choose Note.</p>
        {notes.length === 0 ? (
          <div className="card mt-6 p-6">
            <p className="font-semibold">No notes yet.</p>
            <p className="mt-1 text-sm text-muted">Open the Bible, tap a verse number, and write what you want to remember.</p>
            <button className="icon-btn mt-3 bg-navy text-white" onClick={() => goToRef("jo", 3, 16)}>
              Open John 3
            </button>
          </div>
        ) : (
          <ul className="mt-5 flex flex-col gap-3">
            {notes.map((note) => (
              <li key={note.id} className="card p-4">
                <button className="ref-link" onClick={() => goToRef(note.bookId, note.chapter, note.verse)}>
                  {formatRef(note.bookId, note.chapter, note.verse)}
                </button>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{note.body}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-faint">
                  <time>{new Date(note.created).toLocaleDateString()}</time>
                  <button className="ref-link text-xs" onClick={() => deleteNote(note.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
