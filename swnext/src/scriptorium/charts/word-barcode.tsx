import { useEffect, useRef, useState } from "react";
import { BOOKS } from "@/scriptorium/data/canon";
import { LEMMAS, WORD_HITS } from "@/scriptorium/data/corpus";
import { SaveSvgButton } from "@/scriptorium/studio/save-svg";

export function WordBarcode({ onPick }: { onPick?: (sel: string) => void }) {
  const [lemmaId, setLemmaId] = useState(LEMMAS[0].id);
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const lemma = LEMMAS.find((item) => item.id === lemmaId) ?? LEMMAS[0];
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let finalize: (() => void) | undefined;

    const draw = async () => {
      try {
        const { default: embed } = await import("vega-embed");
        if (!alive || !host.current) return;
        host.current.innerHTML = "";
        const hits = WORD_HITS.filter((hit) => hit.lemma === lemma.id).map((hit) => {
          const book = BOOKS.find((item) => item.id === hit.book);
          return {
            ...hit,
            abbr: book?.abbr ?? hit.book,
            order: book?.order ?? 0,
            pos: book ? hit.chapter / book.chapters : 0,
          };
        });
        const result = await embed(
          host.current,
          {
            $schema: "https://vega.github.io/schema/vega-lite/v6.json",
            width: "container",
            height: 280,
            background: "transparent",
            data: { values: hits },
            mark: { type: "tick", thickness: 2, size: 22, color: "#7a2e2a" },
            encoding: {
              x: {
                field: "abbr",
                type: "ordinal",
                sort: { field: "order" },
                axis: { labelAngle: -60, title: null },
              },
              y: {
                field: "pos",
                type: "quantitative",
                title: "Place in the book",
                scale: { domain: [0, 1] },
                axis: { format: ".0%" },
              },
              tooltip: [
                { field: "ref", title: "Passage" },
                { field: "gloss", title: "Line" },
              ],
            },
            config: {
              font: "Outfit, sans-serif",
              axis: { labelColor: "#1e1a16", titleColor: "#6e655c", gridColor: "#e3d9c8", domainColor: "#e3d9c8" },
              view: { stroke: undefined },
            },
          },
          { actions: false, renderer: "svg" },
        );
        result.view.addEventListener("click", (_event, item) => {
          const datum = item?.datum as { id?: string } | undefined;
          if (datum?.id) pickRef.current?.(`hit:${datum.id}`);
        });
        finalize = () => result.finalize();
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Chart failed");
      }
    };

    void draw();
    return () => {
      alive = false;
      finalize?.();
    };
  }, [lemma.id]);

  return (
    <div>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {LEMMAS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === lemma.id}
            onClick={() => setLemmaId(item.id)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${
              item.id === lemma.id ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"
            }`}
          >
            {item.gloss}
          </button>
        ))}
      </div>
      {error ? <p className="mt-3 text-sm text-oxblood">{error}</p> : <div ref={host} className="mt-3 w-full" />}
      <div className="mt-2 flex justify-end">
        <SaveSvgButton host={host} name={`${lemma.id}-barcode.svg`} />
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {WORD_HITS.filter((hit) => hit.lemma === lemma.id).map((hit) => (
          <li key={hit.id}>
            <button
              type="button"
              onClick={() => onPick?.(`hit:${hit.id}`)}
              className="min-h-11 rounded-full border border-line bg-paper px-3 text-sm"
            >
              {hit.ref}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
