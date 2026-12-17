import { useEffect, useId, useRef } from "react";
import { EVENTS, LANES, formatYear, type StudyEvent } from "@/scriptorium/data/corpus";
import { SaveSvgButton } from "@/scriptorium/studio/save-svg";

const LANE_COLOR: Record<StudyEvent["lane"], string> = {
  Patriarchs: "#7a2e2a",
  Exodus: "#9a7340",
  Judah: "#3e5344",
  Israel: "#a35d45",
  Gospel: "#1e1a16",
};

export function TimelineChart({
  activeId,
  onPick,
}: {
  activeId?: string | null;
  onPick?: (sel: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  const activeRef = useRef(activeId);
  activeRef.current = activeId;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;

    const draw = async () => {
      const d3 = await import("d3");
      if (!alive || !host.current) return;
      const width = Math.max(host.current.clientWidth, 320);
      const laneH = 52;
      const height = 36 + LANES.length * laneH + 28;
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

      const x = d3.scaleLinear().domain([-2100, 120]).range([16, width - 16]);
      const axis = d3
        .axisBottom(x)
        .tickValues([-2000, -1500, -1000, -500, 1, 70])
        .tickFormat((value) => formatYear(Number(value)));

      svg
        .append("g")
        .attr("transform", `translate(0 ${height - 22})`)
        .call(axis)
        .call((g) => g.selectAll("text").attr("fill", "#6e655c").attr("font-family", "Outfit, sans-serif").attr("font-size", 11))
        .call((g) => g.selectAll("line, path").attr("stroke", "#e3d9c8"));

      LANES.forEach((lane, index) => {
        const y = 16 + index * laneH;
        svg
          .append("text")
          .attr("x", 16)
          .attr("y", y + 12)
          .attr("fill", "#6e655c")
          .attr("font-family", "Outfit, sans-serif")
          .attr("font-size", 11)
          .text(lane);
      });

      svg
        .selectAll("rect.event")
        .data(EVENTS)
        .join("rect")
        .attr("class", "event")
        .attr("x", (event) => x(event.start))
        .attr("y", (event) => 20 + LANES.indexOf(event.lane) * laneH)
        .attr("width", (event) => Math.max(8, x(event.end) - x(event.start)))
        .attr("height", 22)
        .attr("rx", 6)
        .attr("fill", (event) => LANE_COLOR[event.lane])
        .attr("opacity", (event) => (!activeRef.current || activeRef.current === event.id ? 1 : 0.35))
        .style("cursor", "pointer")
        .append("title")
        .text((event) => `${event.label}. ${event.ref}`);

      svg.selectAll("rect.event").on("click", (_event, datum) => {
        const event = datum as StudyEvent;
        pickRef.current?.(`event:${event.id}`);
      });

      svg
        .selectAll("text.event-label")
        .data(EVENTS.filter((event) => x(event.end) - x(event.start) > 72))
        .join("text")
        .attr("class", "event-label")
        .attr("x", (event) => x(event.start) + 8)
        .attr("y", (event) => 35 + LANES.indexOf(event.lane) * laneH)
        .attr("fill", "#faf7f1")
        .attr("font-family", "Outfit, sans-serif")
        .attr("font-size", 11)
        .attr("pointer-events", "none")
        .text((event) => event.label);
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
  }, [labelId, activeId]);

  return (
    <div>
      <p id={labelId} className="sr-only">
        Timeline of biblical periods on five lanes, from Abraham to the apostles. Dates are illustrative.
      </p>
      <div ref={host} className="w-full overflow-hidden" />
      <div className="mt-2 flex justify-end">
        <SaveSvgButton host={host} name="biblical-timeline.svg" />
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {EVENTS.map((event) => (
          <li key={event.id}>
            <button
              type="button"
              aria-pressed={activeId === event.id}
              onClick={() => onPick?.(`event:${event.id}`)}
              className={`min-h-11 w-full rounded-card border px-3 text-left text-sm ${
                activeId === event.id ? "border-oxblood bg-oxblood-soft" : "border-line bg-paper"
              }`}
            >
              <span className="text-ink">{event.label}</span>
              <span className="mt-0.5 block text-xs text-muted">
                {event.lane} · {formatYear(event.start)} – {formatYear(event.end)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
