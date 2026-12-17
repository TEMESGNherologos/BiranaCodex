"use client"
import { useEffect, useState, type ReactNode } from "react";

type NoteSeed = { x: number; y: number; color: string; text: string };

const NOTES: NoteSeed[] = [
  {
    x: 80,
    y: 80,
    color: "yellow",
    text: "Genesis 1:1\nIn the beginning God created the heaven and the earth.",
  },
  {
    x: 380,
    y: 60,
    color: "light-blue",
    text: "John 1:1–3\nIn the beginning was the Word. All things were made by him.",
  },
  {
    x: 220,
    y: 320,
    color: "orange",
    text: "Question\nDoes John reopen Genesis, or start a new clock?",
  },
  {
    x: 520,
    y: 300,
    color: "light-green",
    text: "Colossians 1:16\nBy him were all things created, in heaven and in earth.",
  },
];

export function TldrawDesk({ persistenceKey = "scriptorium-tldraw-v1", notes = NOTES }: { persistenceKey?: string; notes?: NoteSeed[] } = {}) {
  const [view, setView] = useState<ReactNode>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const open = async () => {
      try {
        await import("tldraw/tldraw.css");
        const { Tldraw, toRichText } = await import("tldraw");
        if (!alive) return;
        const Editor = Tldraw;
        setView(
          <Editor
            persistenceKey={persistenceKey}
            onMount={(editor) => {
              if (editor.getCurrentPageShapes().length > 0) return;
              editor.createShapes(
                notes.map((note) => ({
                  type: "note" as const,
                  x: note.x,
                  y: note.y,
                  props: {
                    color: note.color as "yellow",
                    labelColor: "black" as const,
                    size: "m" as const,
                    font: "draw" as const,
                    fontSizeAdjustment: 1,
                    align: "start" as const,
                    verticalAlign: "start" as const,
                    growY: 24,
                    url: "",
                    scale: 1,
                    textLastEditedBy: null,
                    richText: toRichText(note.text),
                  },
                })),
              );
              editor.zoomToFit({ animation: { duration: 0 } });
            }}
          />,
        );
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "tldraw did not open.");
      }
    };
    void open();
    return () => {
      alive = false;
    };
  }, [persistenceKey, notes]);

  if (error) return <p className="p-4 text-sm text-oxblood">{error}</p>;
  return (
    <div className="bench-stage" aria-label="tldraw study board">
      {view ? <div className="absolute inset-0">{view}</div> : <p className="p-4 text-sm text-muted">Opening tldraw…</p>}
    </div>
  );
}
