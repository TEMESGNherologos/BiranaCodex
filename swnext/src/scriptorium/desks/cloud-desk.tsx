import { useEffect, useRef, useState } from "react";
import type { EChartsOption } from "echarts";
import { mountEcharts } from "@/scriptorium/charts/mount-echarts";

const VERSE =
  "And Ruth said, Intreat me not to leave thee, or to return from following after thee: for whither thou goest, I will go; and where thou lodgest, I will lodge: thy people shall be my people, and thy God my God: Where thou diest, will I die, and there will I be buried: the LORD do so to me, and more also, if ought but death part thee and me.";

const STOP = new Set(["and", "the", "to", "a", "of", "me", "my", "i", "will", "from", "or", "for", "where", "there", "so", "if", "but", "not", "after", "do"]);

function counts(text: string) {
  const bag = new Map<string, number>();
  for (const raw of text.toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/)) {
    if (!raw || STOP.has(raw)) continue;
    bag.set(raw, (bag.get(raw) ?? 0) + 1);
  }
  return [...bag.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 40)
    .map(([name, value]) => ({ name, value }));
}

export function CloudDesk() {
  const host = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState("");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let destroy: (() => void) | undefined;
    const words = counts(VERSE);

    void (async () => {
      try {
        await import("echarts-wordcloud");
        const dispose = await mountEcharts(
          el,
          {
            tooltip: { show: true },
            series: [
              {
                type: "wordCloud",
                shape: "circle",
                sizeRange: [16, 72],
                rotationRange: [0, 0],
                gridSize: 8,
                textStyle: {
                  color: (params: { value: number }) => (params.value > 1 ? "#7a2e2a" : "#3e5344"),
                },
                data: words,
              },
            ],
          } as EChartsOption,
          (chart) => {
            chart.on("click", (params) => {
              const count = typeof params.value === "number" ? params.value : 0;
              if (params.name) setPicked(`“${params.name}” × ${count}`);
            });
          },
        );
        if (!alive) dispose();
        else destroy = dispose;
      } catch (err) {
        if (alive) setPicked(err instanceof Error ? err.message : "Cloud failed");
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
