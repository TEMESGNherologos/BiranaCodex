import { useEffect, useRef, useState } from "react";
import { BOOK_BY_ID, RAMP, chaptersByGenre } from "@/scriptorium/data/canon";
import { PLAN_IDS } from "@/scriptorium/data/corpus";
import { mountEcharts } from "@/scriptorium/charts/mount-echarts";

const STORAGE = "scriptorium-survey-v1";

function loadRead(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, number>;
  } catch {
    return {};
  }
}

export function FormsChart({ onPick }: { onPick?: (sel: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"donut" | "bar" | "plan">("donut");
  const [error, setError] = useState<string | null>(null);
  const [read, setRead] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setRead(loadRead());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE, JSON.stringify(read));
  }, [read, ready]);

  const total = PLAN_IDS.reduce((sum, id) => sum + (BOOK_BY_ID.get(id)?.chapters ?? 0), 0);
  const done = PLAN_IDS.reduce((sum, id) => {
    const chapters = BOOK_BY_ID.get(id)?.chapters ?? 0;
    return sum + Math.min(read[id] ?? 0, chapters);
  }, 0);
  const percent = total ? Math.round((done / total) * 100) : 0;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let destroy: (() => void) | undefined;
    const rows = chaptersByGenre();

    void (async () => {
      try {
        const option =
          mode === "plan"
            ? {
                series: [
                  {
                    type: "gauge" as const,
                    min: 0,
                    max: 100,
                    progress: { show: true, width: 16 },
                    axisLine: { lineStyle: { width: 16, color: [[1, "#e6efe8"] as [number, string]] } },
                    axisTick: { show: false },
                    splitLine: { show: false },
                    axisLabel: { show: false },
                    pointer: { show: false },
                    detail: { formatter: "{value}%", fontSize: 32, color: "#1e1a16", offsetCenter: [0, 0] },
                    data: [{ value: percent }],
                    itemStyle: { color: "#3e5344" },
                  },
                ],
              }
            : mode === "donut"
              ? {
                  tooltip: { trigger: "item" as const },
                  series: [
                    {
                      type: "pie" as const,
                      radius: ["42%", "70%"],
                      data: rows.map((row, index) => ({
                        name: row.genre,
                        value: row.chapters,
                        itemStyle: { color: RAMP[index % RAMP.length] },
                      })),
                      label: { color: "#1e1a16" },
                    },
                  ],
                }
              : {
                  grid: { left: 48, right: 12, top: 16, bottom: 28 },
                  tooltip: { trigger: "axis" as const },
                  xAxis: { type: "category" as const, data: rows.map((row) => row.genre), axisLabel: { color: "#1e1a16" } },
                  yAxis: { type: "value" as const, axisLabel: { color: "#6e655c" } },
                  series: [
                    {
                      type: "bar" as const,
                      data: rows.map((row, index) => ({
                        value: row.chapters,
                        itemStyle: { color: RAMP[index % RAMP.length], borderRadius: [6, 6, 0, 0] },
                      })),
                    },
                  ],
                };
        const dispose = await mountEcharts(el, option);
        if (!alive) dispose();
        else destroy = dispose;
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Chart failed");
      }
    })();

    return () => {
      alive = false;
      destroy?.();
    };
  }, [mode, percent]);

  const mark = (id: string, delta: number) => {
    const chapters = BOOK_BY_ID.get(id)?.chapters ?? 0;
    setRead((current) => {
      const next = Math.min(chapters, Math.max(0, (current[id] ?? 0) + delta));
      return { ...current, [id]: next };
    });
  };

  return (
    <div>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ["donut", "Donut"],
            ["bar", "Bars"],
            ["plan", "Reading"],
          ] as const
        ).map(([item, label]) => (
          <button
            key={item}
            type="button"
            aria-pressed={mode === item}
            onClick={() => setMode(item)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${
              mode === item ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {error ? <p className="text-sm text-oxblood">{error}</p> : <div ref={host} className="h-80 w-full" />}
      {mode === "plan" ? (
        <div className="mt-3">
          <ul className="flex flex-col gap-2">
            {PLAN_IDS.map((id) => {
              const book = BOOK_BY_ID.get(id);
              if (!book) return null;
              const count = Math.min(read[id] ?? 0, book.chapters);
              return (
                <li key={id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPick?.(`book:${id}`)}
                    className="min-h-11 flex-1 rounded-full border border-line px-3 text-left text-sm"
                  >
                    {book.name}
                    <span className="ml-2 text-muted">
                      {count} / {book.chapters}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Unread a chapter of ${book.name}`}
                    onClick={() => mark(id, -1)}
                    className="min-h-11 min-w-11 rounded-full border border-line"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    aria-label={`Mark a chapter of ${book.name}`}
                    onClick={() => mark(id, 1)}
                    className="min-h-11 min-w-11 rounded-full border border-oxblood text-oxblood"
                  >
                    +
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
