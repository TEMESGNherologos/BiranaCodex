import { useEffect, useRef, useState } from "react";
import { mountEcharts } from "@/scriptorium/charts/mount-echarts";

function chapters(day: Date) {
  const date = day.getDate();
  const weekday = day.getDay();
  if (weekday === 0) return 4;
  if (date % 9 === 0) return 0;
  return 1 + (date % 3);
}

function readings() {
  const rows: [string, number][] = [];
  const cursor = new Date(2026, 0, 1);
  const end = new Date(2026, 5, 30);
  while (cursor <= end) {
    rows.push([cursor.toISOString().slice(0, 10), chapters(cursor)]);
    cursor.setDate(cursor.getDate() + 1);
  }
  return rows;
}

export function YearDesk() {
  const host = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState("");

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
            tooltip: { formatter: (params) => {
              const value = (params as { value?: [string, number] }).value;
              if (!value) return "";
              return `${value[0]} · ${value[1]}`;
            } },
            visualMap: {
              show: false,
              min: 0,
              max: 4,
              inRange: { color: ["#f6efe4", "#e6efe8", "#9a7340", "#3e5344", "#7a2e2a"] },
            },
            calendar: {
              top: 48,
              left: 48,
              right: 16,
              cellSize: ["auto", 16],
              range: ["2026-01-01", "2026-06-30"],
              itemStyle: { color: "#f6efe4", borderWidth: 3, borderColor: "#faf7f1" },
              splitLine: { show: false },
              yearLabel: { show: false },
              dayLabel: { color: "#6e655c", fontFamily: "Outfit, sans-serif" },
              monthLabel: { color: "#1e1a16", fontFamily: "Outfit, sans-serif" },
            },
            series: [{ type: "heatmap", coordinateSystem: "calendar", data: readings() }],
          },
          (chart) => {
            chart.on("click", (params) => {
              const value = (params.value as [string, number] | undefined)?.[1] ?? 0;
              setNote(value ? `${value} chapter${value === 1 ? "" : "s"}` : "Rest");
            });
          },
        );
        if (!alive) dispose();
        else destroy = dispose;
      } catch (err) {
        if (alive) setNote(err instanceof Error ? err.message : "Year failed");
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
      {note ? <p className="mt-3 text-sm">{note}</p> : null}
    </div>
  );
}
