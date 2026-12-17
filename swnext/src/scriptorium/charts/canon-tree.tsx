import { useEffect, useRef, useState } from "react";
import { BOOKS, RAMP } from "@/scriptorium/data/canon";
import { canonTree } from "@/scriptorium/data/corpus";
import { mountEcharts } from "@/scriptorium/charts/mount-echarts";

const GENRES = ["Torah", "History", "Wisdom", "Prophets", "Gospels", "Narrative", "Epistles", "Apocalypse"] as const;
const COLOR = Object.fromEntries(GENRES.map((genre, index) => [genre, RAMP[index % RAMP.length]]));

type TreeNode = {
  name: string;
  value?: number;
  bookId?: string;
  children?: TreeNode[];
};

function paint(node: TreeNode, genre?: string): TreeNode & { itemStyle?: { color: string } } {
  const nextGenre = genre ?? (node.name in COLOR ? node.name : undefined);
  if (!node.children?.length) {
    return {
      name: node.name,
      value: node.value,
      bookId: node.bookId,
      itemStyle: nextGenre ? { color: COLOR[nextGenre] } : undefined,
    };
  }
  return { name: node.name, children: node.children.map((child) => paint(child, nextGenre)) };
}

export function CanonTree({ onPick }: { onPick?: (sel: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let destroy: (() => void) | undefined;
    const data = (canonTree().children as TreeNode[]).map((node) => paint(node));

    void (async () => {
      try {
        const dispose = await mountEcharts(
          el,
          {
            tooltip: { formatter: (params) => (params as { name?: string }).name ?? "" },
            series: [
              {
                type: "treemap",
                roam: false,
                nodeClick: "zoomToNode",
                breadcrumb: { show: true, itemStyle: { color: "#7a2e2a", textStyle: { color: "#faf7f1" } } },
                label: { color: "#1e1a16", fontFamily: "Outfit, sans-serif" },
                itemStyle: { borderColor: "#faf7f1", borderWidth: 2, gapWidth: 2 },
                data,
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
        if (alive) setError(err instanceof Error ? err.message : "Treemap failed");
      }
    })();

    return () => {
      alive = false;
      destroy?.();
    };
  }, []);

  if (error) return <p className="p-4 text-sm text-oxblood">{error}</p>;
  return (
    <div>
      <label className="mb-3 block">
        <span className="sr-only">Open a book</span>
        <select
          className="min-h-11 rounded-full border border-line bg-paper px-3"
          defaultValue=""
          onChange={(event) => {
            if (event.target.value) onPick?.(`book:${event.target.value}`);
          }}
        >
          <option value="">Choose a book</option>
          {BOOKS.map((book) => (
            <option key={book.id} value={book.id}>
              {book.name}
            </option>
          ))}
        </select>
      </label>
      <div ref={host} className="h-[calc(100vh-9rem)] min-h-[24rem] w-full" />
    </div>
  );
}
