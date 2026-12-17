import { useEffect, useMemo, useRef, useState } from "react";
import { chordEdges } from "@/scriptorium/data/corpus";

export function ChordChart({ onPick }: { onPick?: (sel: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const edges = useMemo(() => chordEdges(), []);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let destroy: (() => void) | undefined;

    const draw = async () => {
      try {
        const { Chart } = await import("@antv/g2");
        if (!alive || !host.current) return;
        host.current.innerHTML = "";
        const chart = new Chart({ container: host.current, autoFit: true, height: 440 });
        chart.options({
          type: "chord",
          data: edges.map(({ source, target, value }) => ({ source, target, value })),
          scale: { color: { range: ["#7a2e2a", "#9a7340", "#3e5344", "#a35d45", "#1e1a16", "#6e655c", "#8a6244", "#4f6a58"] } },
          style: {
            labelFontSize: 11,
            labelFontFamily: "Outfit, sans-serif",
            labelFill: "#1e1a16",
          },
          layout: { nodePaddingRatio: 0.04 },
        });
        chart.on(
          "element:click",
          (event: { data?: { data?: { source?: string; target?: string; key?: string } } }) => {
            const datum = event.data?.data;
            if (!datum) return;
            const edge = edges.find(
              (item) =>
                (item.source === datum.source && item.target === datum.target) ||
                item.source === datum.key ||
                item.target === datum.key,
            );
            if (edge && datum.source && datum.target) pickRef.current?.(`pair:${edge.from}>${edge.to}`);
            else if (edge && datum.key) {
              const end = datum.key === edge.source ? edge.from : edge.to;
              pickRef.current?.(`book:${end}`);
            }
          },
        );
        await chart.render();
        destroy = () => chart.destroy();
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Chord failed");
      }
    };

    void draw();
    return () => {
      alive = false;
      destroy?.();
    };
  }, [edges]);

  if (error) return <p className="p-4 text-sm text-oxblood">{error}</p>;

  return (
    <div>
      <div ref={host} className="h-[440px] w-full" />
      <ul className="mt-3 flex flex-wrap gap-2">
        {edges.map((edge) => (
          <li key={`${edge.from}-${edge.to}`}>
            <button
              type="button"
              onClick={() => onPick?.(`pair:${edge.from}>${edge.to}`)}
              className="min-h-11 rounded-full border border-line bg-paper px-3 text-sm"
            >
              {edge.source} → {edge.target}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
