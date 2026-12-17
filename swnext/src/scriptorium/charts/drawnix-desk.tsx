import { useEffect, useState, type ReactNode } from "react";

export function DrawnixDesk() {
  const [view, setView] = useState<ReactNode>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const open = async () => {
      try {
        await import("../vendor/plait-board.css");
        await import("../vendor/drawnix.css");
        const mod = await import("@drawnix/drawnix");
        if (!alive) return;
        const Editor = mod.Drawnix;
        setView(<Editor value={[]} tutorial={false} />);
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Drawnix did not open.");
      }
    };
    void open();
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <p className="p-4 text-sm text-oxblood">{error}</p>;
  return (
    <div className="bench-stage" aria-label="Drawnix board">
      {view ? <div className="absolute inset-0">{view}</div> : <p className="p-4 text-sm text-muted">Opening Drawnix…</p>}
    </div>
  );
}
