import { useEffect, useRef, useState } from "react";

const MARKS = [
  { id: "word", type: "underline" as const, color: "#7a2e2a", label: "Underline Word" },
  { id: "god", type: "circle" as const, color: "#9a7340", label: "Circle God" },
  { id: "light", type: "box" as const, color: "#3e5344", label: "Box light" },
  { id: "clause", type: "bracket" as const, color: "#1e1a16", label: "Bracket the clause" },
];

export function NotationDesk() {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<string[]>(["word", "light"]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let alive = true;
    const notes: { remove: () => void }[] = [];

    const mark = async () => {
      const { annotate } = await import("rough-notation");
      if (!alive) return;
      for (const item of MARKS) {
        if (!on.includes(item.id)) continue;
        const target = el.querySelector(`[data-mark="${item.id}"]`);
        if (!(target instanceof HTMLElement)) continue;
        const drawn = annotate(target, { type: item.type, color: item.color, animate: false, padding: 4 });
        drawn.show();
        notes.push(drawn);
      }
    };

    void mark();
    return () => {
      alive = false;
      for (const note of notes) note.remove();
    };
  }, [on]);

  const toggle = (id: string) => {
    setOn((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {MARKS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={on.includes(item.id)}
            onClick={() => toggle(item.id)}
            className={`min-h-11 rounded-full border px-4 text-sm ${
              on.includes(item.id) ? "border-oxblood bg-oxblood text-paper" : "border-line bg-paper text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div ref={root} className="rounded-card border border-line bg-paper p-6">
        <p data-mark="clause" className="max-w-2xl font-display text-2xl leading-relaxed">
          In the beginning was the <span data-mark="word">Word</span>, and the Word was with{" "}
          <span data-mark="god">God</span>, and the Word was God. The same was in the beginning with God. All
          things were made by him. In him was life; and the life was the <span data-mark="light">light</span> of
          men. And the light shineth in darkness.
        </p>
      </div>
    </div>
  );
}
