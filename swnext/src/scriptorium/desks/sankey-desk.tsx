import { useEffect, useRef, useState } from "react";
import { mountEcharts } from "@/scriptorium/charts/mount-echarts";

const NAMES = ["Law", "Prophets", "Writings", "Gospels", "Letters"];
const INK = ["#7a2e2a", "#9a7340", "#3e5344", "#1e1a16", "#6e6256"];

const LINKS = [
  { source: 0, target: 1, value: 8 },
  { source: 0, target: 2, value: 5 },
  { source: 0, target: 3, value: 6 },
  { source: 1, target: 3, value: 7 },
  { source: 1, target: 4, value: 4 },
  { source: 2, target: 3, value: 3 },
  { source: 3, target: 4, value: 9 },
];

export function SankeyDesk() {
  const host = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState("");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let destroy: (() => void) | undefined;

    void (async () => {
      try {
        const dispose = await mountEcharts(
          el,
          {
            tooltip: { trigger: "item" },
            series: [
              {
                type: "sankey",
                left: 16,
                right: 88,
                top: 16,
                bottom: 16,
                nodeWidth: 18,
                nodeGap: 16,
                lineStyle: { color: "gradient", opacity: 0.35 },
                label: { color: "#1e1a16", fontFamily: "Outfit, sans-serif" },
                data: NAMES.map((name, index) => ({ name, itemStyle: { color: INK[index] } })),
                links: LINKS.map((link) => ({
                  source: NAMES[link.source],
                  target: NAMES[link.target],
                  value: link.value,
                })),
              },
            ],
          },
          (chart) => {
            chart.on("click", (params) => {
              const datum = params.data as { source?: string; target?: string; value?: number; name?: string };
              if (datum.source && datum.target) setPicked(`${datum.source} → ${datum.target}: ${datum.value}`);
              else if (datum.name) setPicked(datum.name);
            });
          },
        );
        if (!alive) dispose();
        else destroy = dispose;
      } catch (err) {
        if (alive) setPicked(err instanceof Error ? err.message : "Flow failed");
      }
    })();

    return () => {
      alive = false;
      destroy?.();
    };
  }, []);

  return (
    <div>
      <div ref={host} className="h-[calc(100vh-8.5rem)] min-h-[22rem] w-full" />
      {picked ? <p className="mt-3 text-sm">{picked}</p> : null}
    </div>
  );
}
