import { useEffect, useRef, useState } from "react";
import { BOOKS } from "@/scriptorium/data/canon";
import { mountEcharts } from "@/scriptorium/charts/mount-echarts";

export function SkylineChart({ onPick }: { onPick?: (sel: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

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
            grid: { left: 48, right: 12, top: 16, bottom: 72 },
            tooltip: { trigger: "axis" },
            dataZoom: [{ type: "inside" }, { type: "slider", height: 18, bottom: 8 }],
            xAxis: {
              type: "category",
              data: BOOKS.map((book) => book.abbr),
              axisLabel: { rotate: 70, fontSize: 10, color: "#1e1a16" },
            },
            yAxis: { type: "value", name: "Chapters", nameTextStyle: { color: "#6e655c" }, axisLabel: { color: "#6e655c" } },
            series: [
              {
                type: "bar",
                data: BOOKS.map((book) => ({
                  value: book.chapters,
                  bookId: book.id,
                  name: book.name,
                  itemStyle: { color: book.testament === "Old Testament" ? "#7a2e2a" : "#3e5344" },
                })),
              },
            ],
          },
          (chart) => {
            chart.on("click", (params) => {
              const bookId = (params.data as { bookId?: string } | undefined)?.bookId;
              if (bookId) pickRef.current?.(`book:${bookId}`);
            });
          },
        );
        if (!alive) dispose();
        else destroy = dispose;
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Skyline failed");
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
