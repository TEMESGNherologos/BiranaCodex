import { useEffect, useRef, useState } from "react";
import { RAMP, chaptersByGenre } from "@/scriptorium/data/canon";
import { mountEcharts } from "@/scriptorium/charts/mount-echarts";

export function GenreChart() {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let destroy: (() => void) | undefined;
    const rows = chaptersByGenre();

    void (async () => {
      try {
        const dispose = await mountEcharts(el, {
          grid: { left: 48, right: 16, top: 16, bottom: 28 },
          tooltip: { trigger: "axis" },
          xAxis: { type: "category", data: rows.map((row) => row.genre), axisLabel: { color: "#1e1a16" } },
          yAxis: { type: "value", name: "Chapters", nameTextStyle: { color: "#6e655c" }, axisLabel: { color: "#6e655c" } },
          series: [
            {
              type: "bar",
              data: rows.map((row, index) => ({
                value: row.chapters,
                itemStyle: { color: RAMP[index % RAMP.length], borderRadius: [6, 6, 0, 0] },
              })),
            },
          ],
        });
        if (!alive) dispose();
        else destroy = dispose;
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Genre chart failed");
      }
    })();

    return () => {
      alive = false;
      destroy?.();
    };
  }, []);

  if (error) return <p className="p-4 text-sm text-oxblood">{error}</p>;
  return <div ref={host} className="h-[calc(100vh-8.5rem)] min-h-[22rem] w-full" />;
}
