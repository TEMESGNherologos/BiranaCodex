import { useEffect, useId, useRef, useState } from "react";
import { BOOK_BY_ID } from "@/scriptorium/data/canon";
import { SaveSvgButton } from "@/scriptorium/studio/save-svg";
import { ARC_THEMES, type ArcLink, type ArcTheme } from "@/scriptorium/data/study";

export function ArcChart({ onPick }: { onPick?: (sel: string) => void }) {
  const [themeId, setThemeId] = useState(ARC_THEMES[0].id);
  const [active, setActive] = useState<string | null>(null);
  const theme = ARC_THEMES.find((item) => item.id === themeId) ?? ARC_THEMES[0];
  const host = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const labelId = useId();
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;

    const draw = async () => {
      const d3 = await import("d3");
      if (!alive || !host.current) return;
      const width = Math.max(host.current.clientWidth, 320);
      const height = 340;
      host.current.innerHTML = "";
      const svg = d3
        .select(host.current)
        .append("svg")
        .attr("role", "img")
        .attr("aria-labelledby", labelId)
        .attr("width", "100%")
        .attr("height", height)
        .attr("viewBox", `0 0 ${width} ${height}`)
        .attr("xmlns", "http://www.w3.org/2000/svg");
      svgRef.current = svg.node();

      const ids = [...new Set(theme.links.flatMap((link) => [link.from, link.to]))].sort(
        (a, b) => (BOOK_BY_ID.get(a)?.order ?? 0) - (BOOK_BY_ID.get(b)?.order ?? 0),
      );
      const x = d3
        .scalePoint()
        .domain(ids)
        .range([36, width - 36])
        .padding(0.4);
      const base = height - 56;

      svg
        .append("line")
        .attr("x1", 24)
        .attr("x2", width - 24)
        .attr("y1", base)
        .attr("y2", base)
        .attr("stroke", "#e3d9c8")
        .attr("stroke-width", 1);

      const group = svg.append("g");
      group
        .selectAll("path")
        .data(theme.links)
        .join("path")
        .attr("d", (link) => {
          const x1 = x(link.from) ?? 0;
          const x2 = x(link.to) ?? 0;
          const span = Math.abs(x2 - x1);
          const lift = Math.min(220, 36 + span * 0.42);
          return `M ${x1} ${base} Q ${(x1 + x2) / 2} ${base - lift} ${x2} ${base}`;
        })
        .attr("fill", "none")
        .attr("stroke", (link) => (link.id === active ? "#7a2e2a" : "#9a7340"))
        .attr("stroke-width", (link) => (link.id === active ? 2.4 : 1.25))
        .attr("opacity", (link) => (!active || link.id === active ? 1 : 0.28))
        .style("cursor", "pointer")
        .on("click", (_event, link) => {
          setActive((current) => (current === link.id ? null : link.id));
          pickRef.current?.(`link:${link.id}`);
        });

      const nodes = svg
        .selectAll("g.book")
        .data(ids)
        .join("g")
        .attr("class", "book")
        .attr("transform", (id) => `translate(${x(id) ?? 0} ${base})`)
        .style("cursor", "pointer")
        .on("click", (_event, id) => {
          const hit = theme.links.find((link) => link.from === id || link.to === id);
          setActive(hit?.id ?? null);
          pickRef.current?.(hit ? `link:${hit.id}` : `book:${id}`);
        });

      nodes
        .append("circle")
        .attr("r", 5)
        .attr("fill", "#faf7f1")
        .attr("stroke", "#1e1a16")
        .attr("stroke-width", 1.4);

      nodes
        .append("text")
        .text((id) => BOOK_BY_ID.get(id)?.abbr ?? id)
        .attr("y", 20)
        .attr("text-anchor", "middle")
        .attr("fill", "#1e1a16")
        .attr("font-family", "Outfit, sans-serif")
        .attr("font-size", 12);
    };

    void draw();
    const observer = new ResizeObserver(() => {
      void draw();
    });
    observer.observe(el);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [theme, active, labelId]);

  const selected = theme.links.find((link) => link.id === active) ?? null;

  return (
    <div>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {ARC_THEMES.map((item) => (
          <ThemeButton
            key={item.id}
            theme={item}
            pressed={item.id === theme.id}
            onClick={() => {
              setThemeId(item.id);
              setActive(null);
            }}
          />
        ))}
      </div>
      <p id={labelId} className="sr-only">
        Arc diagram of {theme.name}. Books sit on a line. Curves connect quotations and motifs.
      </p>
      <div ref={host} className="w-full overflow-hidden" />
      <div className="mt-1 flex justify-end">
        <SaveSvgButton host={host} name="cross-reference-arcs.svg" />
      </div>
      <Reading link={selected} />
    </div>
  );
}

function ThemeButton({
  theme,
  pressed,
  onClick,
}: {
  theme: ArcTheme;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${
        pressed
          ? "border-oxblood bg-oxblood text-paper"
          : "border-line bg-paper text-ink hover:border-brass"
      }`}
    >
      {theme.name}
    </button>
  );
}

function Reading({ link }: { link: ArcLink | null }) {
  if (!link) return null;
  return (
    <div className="mt-4 rounded-card border border-line bg-paper px-4 py-3">
      <p className="font-display text-lg text-ink">{link.label}</p>
      <p className="mt-1 text-sm text-brass">{link.ref}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink">{link.text}</p>
    </div>
  );
}
