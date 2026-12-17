import { useEffect, useState } from "react";
import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";

type ColumnId = "read" | "ask" | "check" | "teach";

type Card = { id: string; ref: string; text: string };

const COLUMNS: { id: ColumnId; label: string }[] = [
  { id: "read", label: "Read" },
  { id: "ask", label: "Question" },
  { id: "check", label: "Cross-check" },
  { id: "teach", label: "Teach" },
];

const SEED: Record<ColumnId, Card[]> = {
  read: [
    { id: "c1", ref: "Genesis 15:18", text: "The land promise is spoken to Abram’s seed." },
    { id: "c2", ref: "Exodus 24:8", text: "Moses sprinkles the blood of the covenant." },
  ],
  ask: [{ id: "c3", ref: "Jeremiah 31:31", text: "A new covenant, not like the one they broke." }],
  check: [{ id: "c4", ref: "Luke 22:20", text: "The cup is the new covenant in Jesus’ blood." }],
  teach: [{ id: "c5", ref: "Hebrews 8:6", text: "A better covenant, enacted on better promises." }],
};

const KEY = "scriptorium-kanban-v1";

export function KanbanDesk({ storageKey = KEY, seed = SEED }: { storageKey?: string; seed?: Record<ColumnId, Card[]> } = {}) {
  const [board, setBoard] = useState(seed);
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<ColumnId, Card[]>;
        if (parsed.read && parsed.ask && parsed.check && parsed.teach) setBoard(parsed);
      }
    } catch {
      /* keep the seed */
    }
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (ready) localStorage.setItem(storageKey, JSON.stringify(board));
  }, [board, ready, storageKey]);

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;
    const from = source.droppableId as ColumnId;
    const to = destination.droppableId as ColumnId;
    if (from === to && source.index === destination.index) return;
    setBoard((current) => {
      const next: Record<ColumnId, Card[]> = {
        read: [...current.read],
        ask: [...current.ask],
        check: [...current.check],
        teach: [...current.teach],
      };
      const [moved] = next[from].splice(source.index, 1);
      next[to].splice(destination.index, 0, moved);
      return next;
    });
  };

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    setBoard((current) => ({
      ...current,
      read: [...current.read, { id: crypto.randomUUID(), ref: "Note", text }],
    }));
    setDraft("");
  };

  return (
    <div>
      <form
        className="mb-4 flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add a passage or a question"
          className="h-11 min-w-0 flex-1 rounded-card border border-line bg-paper px-3 text-sm text-ink"
        />
        <button type="submit" className="min-h-11 rounded-full border border-oxblood bg-oxblood px-4 text-sm text-paper">
          Add to Read
        </button>
      </form>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid min-w-0 gap-3 md:grid-cols-4">
          {COLUMNS.map((column) => (
            <Droppable droppableId={column.id} key={column.id}>
              {(provided) => (
                <section className="min-w-0 rounded-card border border-line bg-parchment p-2">
                  <h3 className="px-1 font-display text-lg text-oxblood">{column.label}</h3>
                  <ul ref={provided.innerRef} {...provided.droppableProps} className="mt-2 grid min-h-24 gap-2">
                    {board[column.id].map((card, index) => (
                      <Draggable draggableId={card.id} index={index} key={card.id}>
                        {(drag) => (
                          <li
                            ref={drag.innerRef}
                            {...drag.draggableProps}
                            {...drag.dragHandleProps}
                            className="rounded-card border border-line bg-paper px-3 py-2"
                          >
                            <p className="text-xs text-brass">{card.ref}</p>
                            <p className="text-sm leading-snug">{card.text}</p>
                          </li>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </ul>
                </section>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
