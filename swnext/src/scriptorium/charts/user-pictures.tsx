import { useEffect, useId, useRef, useState, type RefObject } from "react";
import type { BaseType, Chord, ChordGroup, Selection } from "d3";
import type { LinkRow, UserSheet } from "@/scriptorium/data/user-sheet";
import { groupOf, itemNames } from "@/scriptorium/data/user-sheet";
import { SaveSvgButton } from "@/scriptorium/studio/save-svg";

export const PICTURES = [
  { id: "arc", label: "Arc", hint: "Each link is a curve. Thicker means a heavier weight." },
  { id: "chord", label: "Chord", hint: "The same links, set in a circle. Ribbon width is the weight." },
  { id: "skyline", label: "Skyline", hint: "One bar per item. Height is the value column." },
  { id: "treemap", label: "Treemap", hint: "Area is the value. Tiles sit inside their group." },
  { id: "genre", label: "Genre map", hint: "Each group is a region. Strips inside it are the items." },
  { id: "radial", label: "Radial", hint: "A wheel. The length of each bar is the value." },
  { id: "kinship", label: "Kinship", hint: "Every link is drawn. Names with nothing pointing at them sit on the top row." },
  {
    id: "lineage",
    label: "Lineage",
    hint: "The heaviest link into a name becomes the parent. Other links stay dashed. A wide family scrolls sideways.",
  },
  { id: "ideogram", label: "Ideogram", hint: "Repeated marks. One square stands for a unit of the value." },
  { id: "density", label: "Density", hint: "A smooth curve of how the values cluster, split by group." },
  { id: "lineation", label: "Lineation", hint: "Lines from the Lines sheet. A pairs with A′. The center is the turn." },
] as const;

export type PictureId = (typeof PICTURES)[number]["id"];

const INK = "#1e1a16";
const MUTED = "#6e655c";
const LINE = "#e3d9c8";
const PAPER = "#faf7f1";
const OXBLOOD = "#7a2e2a";
const BRASS = "#9a7340";
const PALETTE = ["#7a2e2a", "#9a7340", "#3e5344", "#a35d45", "#4f6a58", "#6e655c", "#8a6244", "#243028"];

type D3 = typeof import("d3");

export function UserPicture({
  view,
  sheet,
  onInspect,
}: {
  view: PictureId;
  sheet: UserSheet;
  onInspect: (text: string) => void;
}) {
  const empty = emptyReason(view, sheet);
  const host = useRef<HTMLDivElement>(null);

  if (empty) {
    return <p className="rounded-card border border-line bg-paper p-4 text-sm text-muted">{empty}</p>;
  }

  if (view === "lineation") return <LineationView sheet={sheet} onInspect={onInspect} />;
  if (view === "ideogram") return <IdeogramView sheet={sheet} onInspect={onInspect} />;

  return (
    <div className="min-w-0">
      <div ref={host} className="max-w-full overflow-x-auto rounded-card border border-line bg-paper" />
      <SvgStage host={host} view={view} sheet={sheet} onInspect={onInspect} />
      {view === "chord" ? <NameRow names={chordNames(sheet)} onInspect={onInspect} /> : null}
      {view === "genre" ? <GroupRow sheet={sheet} onInspect={onInspect} /> : null}
      <div className="mt-2 flex justify-end">
        <SaveSvgButton host={host} name={`scriptorium-${view}.svg`} />
      </div>
    </div>
  );
}

function SvgStage({
  host,
  view,
  sheet,
  onInspect,
}: {
  host: RefObject<HTMLDivElement | null>;
  view: PictureId;
  sheet: UserSheet;
  onInspect: (text: string) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const inspectRef = useRef(onInspect);
  inspectRef.current = onInspect;
  const label = useId();

  useEffect(() => {
    const frame = host.current;
    if (!frame) return;
    let alive = true;
    let timer = 0;

    const run = () => {
      const width = Math.max(frame.clientWidth, 320);
      void import("d3")
        .then((d3) => {
          if (!alive || !host.current) return;
          host.current.innerHTML = "";
          drawPicture(d3, host.current, view, sheet, width, label, (text) => inspectRef.current(text));
          setError(null);
        })
        .catch((err: unknown) => {
          if (alive) setError(err instanceof Error ? err.message : "The picture could not be drawn.");
        });
    };

    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 60);
    });
    observer.observe(frame);
    run();

    return () => {
      alive = false;
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [host, view, sheet, label]);

  if (error) return <p className="mt-2 text-sm text-oxblood">{error}</p>;
  return null;
}

function emptyReason(view: PictureId, sheet: UserSheet) {
  if (view === "lineation") {
    return sheet.lines.length === 0 ? "Add a line on the Lines sheet. A mark and the words are enough." : null;
  }
  if (view === "arc" || view === "chord" || view === "kinship" || view === "lineage") {
    return sheet.links.length === 0 ? "Add a link: who it starts from, who it points to, and a weight." : null;
  }
  if (view === "density" && sheet.items.length < 2) return "Density needs at least two values.";
  return sheet.items.length === 0 ? "Add an item: a name, a group, and a number." : null;
}

function drawPicture(
  d3: D3,
  host: HTMLDivElement,
  view: PictureId,
  sheet: UserSheet,
  width: number,
  labelId: string,
  onInspect: (text: string) => void,
) {
  if (view === "arc") drawArc(d3, host, sheet, width, labelId, onInspect);
  else if (view === "chord") drawChord(d3, host, sheet, width, labelId, onInspect);
  else if (view === "skyline") drawSkyline(d3, host, sheet, width, labelId, onInspect);
  else if (view === "treemap") drawTreemap(d3, host, sheet, width, labelId, onInspect);
  else if (view === "genre") drawGenre(d3, host, sheet, width, labelId, onInspect);
  else if (view === "radial") drawRadial(d3, host, sheet, width, labelId, onInspect);
  else if (view === "kinship") drawKinship(d3, host, sheet, width, labelId, onInspect);
  else if (view === "lineage") drawLineage(d3, host, sheet, width, labelId, onInspect);
  else if (view === "density") drawDensity(d3, host, sheet, width, labelId, onInspect);
}

function colorFor(groups: string[], group: string) {
  const index = Math.max(0, groups.indexOf(group));
  return PALETTE[index % PALETTE.length];
}

function groupsOf(sheet: UserSheet) {
  const groups: string[] = [];
  for (const item of sheet.items) {
    if (!groups.includes(item.group)) groups.push(item.group);
  }
  return groups.length > 0 ? groups : ["Ungrouped"];
}

function short(text: string, max = 18) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function makeSvg(d3: D3, host: HTMLDivElement, width: number, height: number, labelId: string, title: string) {
  const svg = d3
    .select(host)
    .append("svg")
    .attr("role", "img")
    .attr("aria-labelledby", labelId)
    .attr("width", width)
    .attr("height", height)
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("xmlns", "http://www.w3.org/2000/svg")
    .attr("class", "block max-w-none");
  svg.append("title").attr("id", labelId).text(title);
  return svg;
}

function halo<Datum, P extends BaseType>(selection: Selection<SVGTextElement, Datum, P, unknown>) {
  selection
    .attr("fill", INK)
    .attr("stroke", PAPER)
    .attr("stroke-width", 3)
    .attr("paint-order", "stroke")
    .attr("font-family", "Outfit, sans-serif");
}

function drawArc(
  d3: D3,
  host: HTMLDivElement,
  sheet: UserSheet,
  width: number,
  labelId: string,
  onInspect: (text: string) => void,
) {
  const names = itemNames(sheet).slice(0, 48);
  const allow = new Set(names);
  const links = sheet.links.filter((link) => allow.has(link.from) && allow.has(link.to) && link.from !== link.to);
  const height = 420;
  const drawnWidth = Math.max(width, names.length * 58);
  const svg = makeSvg(d3, host, drawnWidth, height, labelId, "Arc diagram of your links");
  const x = d3.scalePoint().domain(names).range([36, drawnWidth - 36]).padding(0.45);
  const base = height - 120;

  svg.append("line").attr("x1", 16).attr("x2", drawnWidth - 16).attr("y1", base).attr("y2", base).attr("stroke", LINE);

  const paths = svg
    .append("g")
    .selectAll("path")
    .data(links)
    .join("path")
    .attr("d", (link) => {
      const x1 = x(link.from) ?? 0;
      const x2 = x(link.to) ?? 0;
      const lift = Math.min(230, 28 + Math.abs(x2 - x1) * 0.45);
      return `M ${x1} ${base} Q ${(x1 + x2) / 2} ${base - lift} ${x2} ${base}`;
    })
    .attr("fill", "none")
    .attr("stroke", BRASS)
    .attr("stroke-width", (link) => 0.8 + Math.min(link.weight, 8) * 0.45)
    .style("cursor", "pointer");

  let active: LinkRow | null = null;
  const paint = () => {
    paths.attr("stroke", (link) => (link === active ? OXBLOOD : BRASS)).attr("opacity", (link) => (!active || link === active ? 1 : 0.25));
  };
  paths.on("click", (_event, link) => {
    active = active === link ? null : link;
    paint();
    onInspect(`${link.from} → ${link.to} · ${link.kind} · weight ${link.weight}`);
  });

  const nodes = svg
    .append("g")
    .selectAll("g")
    .data(names)
    .join("g")
    .attr("transform", (name) => `translate(${x(name) ?? 0} ${base})`)
    .style("cursor", "pointer")
    .on("click", (_event, name) => {
      const item = sheet.items.find((row) => row.name === name);
      onInspect(item ? `${item.name} · ${item.group} · ${item.value}` : name);
    });
  nodes.append("circle").attr("r", 4).attr("fill", OXBLOOD);
  nodes
    .append("text")
    .attr("y", 16)
    .attr("text-anchor", "end")
    .attr("transform", "rotate(-50)")
    .attr("fill", INK)
    .attr("font-size", 12)
    .attr("font-family", "Outfit, sans-serif")
    .text((name) => short(name, 18));
}

function drawChord(
  d3: D3,
  host: HTMLDivElement,
  sheet: UserSheet,
  width: number,
  labelId: string,
  onInspect: (text: string) => void,
) {
  const names = chordNames(sheet);
  const matrix = names.map(() => names.map(() => 0));
  for (const link of sheet.links) {
    const source = names.indexOf(link.from);
    const target = names.indexOf(link.to);
    if (source < 0 || target < 0 || source === target) continue;
    matrix[source][target] += Math.max(link.weight, 0.25);
  }
  if (names.length < 2 || matrix.every((row) => row.every((value) => value === 0))) {
    const note = document.createElement("p");
    note.className = "p-4 text-sm text-muted";
    note.textContent = "A chord needs at least two different names joined by a link.";
    host.append(note);
    return;
  }

  const size = Math.min(Math.max(width, 320), 680);
  const svg = makeSvg(d3, host, width, size, labelId, "Chord diagram of your links");
  const outer = size / 2 - 92;
  const inner = Math.max(24, outer - 18);
  const root = svg.append("g").attr("transform", `translate(${width / 2} ${size / 2})`);
  const chords = d3.chord().padAngle(0.045).sortSubgroups(d3.descending)(matrix);
  const arc = d3.arc<ChordGroup>().innerRadius(inner).outerRadius(Math.max(inner + 8, outer));
  const ribbon = d3.ribbon<Chord, Chord>().radius(inner - 1);
  const groups = groupsOf(sheet);

  root
    .append("g")
    .selectAll("path")
    .data(chords)
    .join("path")
    .attr("d", ribbon)
    .attr("fill", (chord) => colorFor(groups, groupOf(sheet, names[chord.source.index])))
    .attr("opacity", 0.72)
    .attr("stroke", PAPER)
    .attr("stroke-width", 0.6)
    .style("cursor", "pointer")
    .on("click", (_event, chord) => {
      const source = names[chord.source.index];
      const target = names[chord.target.index];
      const link = sheet.links.find((row) => row.from === source && row.to === target);
      onInspect(`${source} → ${target}${link ? ` · ${link.kind}` : ""}`);
    });

  root
    .append("g")
    .selectAll("path")
    .data(chords.groups)
    .join("path")
    .attr("d", arc)
    .attr("fill", (group) => colorFor(groups, groupOf(sheet, names[group.index])))
    .style("cursor", "pointer")
    .on("click", (_event, group) => onInspect(names[group.index]));

  if (outer >= 130) {
    root
      .append("g")
      .selectAll("text")
      .data(chords.groups)
      .join("text")
      .each((group) => {
        (group as ChordGroup & { angle: number }).angle = (group.startAngle + group.endAngle) / 2;
      })
      .attr("dy", "0.35em")
      .attr("transform", (group) => {
        const angle = (group as ChordGroup & { angle: number }).angle;
        return `rotate(${(angle * 180) / Math.PI - 90}) translate(${outer + 10}) ${angle > Math.PI ? "rotate(180)" : ""}`;
      })
      .attr("text-anchor", (group) => ((group as ChordGroup & { angle: number }).angle > Math.PI ? "end" : "start"))
      .attr("fill", INK)
      .attr("font-size", 11)
      .attr("font-family", "Outfit, sans-serif")
      .text((group) => short(names[group.index], 12));
  }
}

function drawSkyline(
  d3: D3,
  host: HTMLDivElement,
  sheet: UserSheet,
  width: number,
  labelId: string,
  onInspect: (text: string) => void,
) {
  const rows = sheet.items.slice(0, 80);
  const drawnWidth = Math.max(width, rows.length * 48);
  const height = 340;
  const svg = makeSvg(d3, host, drawnWidth, height, labelId, "Skyline of your values");
  const margin = { top: 16, right: 12, bottom: 92, left: 36 };
  const values = rows.map((row) => row.value);
  const y = d3
    .scaleLinear()
    .domain([Math.min(0, d3.min(values) ?? 0), Math.max(1, d3.max(values) ?? 1)])
    .nice()
    .range([height - margin.bottom, margin.top]);
  const x = d3
    .scaleBand()
    .domain(rows.map((row, index) => `${index}:${row.name}`))
    .range([margin.left, drawnWidth - margin.right])
    .padding(0.22);
  const groups = groupsOf(sheet);

  svg
    .append("g")
    .attr("transform", `translate(0 ${height - margin.bottom})`)
    .call(d3.axisBottom(x).tickFormat((key) => short(String(key).split(":").slice(1).join(":"), 14)))
    .call((group) =>
      group
        .selectAll("text")
        .attr("fill", MUTED)
        .attr("font-family", "Outfit, sans-serif")
        .attr("font-size", 11)
        .attr("text-anchor", "end")
        .attr("transform", "rotate(-50)")
        .attr("dx", "-0.4em")
        .attr("dy", "0.2em"),
    )
    .call((group) => group.selectAll("line, path").attr("stroke", LINE));
  svg
    .append("g")
    .attr("transform", `translate(${margin.left} 0)`)
    .call(d3.axisLeft(y).ticks(5))
    .call((group) => group.selectAll("text").attr("fill", MUTED).attr("font-family", "Outfit, sans-serif"))
    .call((group) => group.selectAll("line, path").attr("stroke", LINE));

  svg
    .append("g")
    .selectAll("rect")
    .data(rows)
    .join("rect")
    .attr("x", (_row, index) => x(`${index}:${rows[index].name}`) ?? 0)
    .attr("y", (row) => (row.value >= 0 ? y(row.value) : y(0)))
    .attr("width", x.bandwidth())
    .attr("height", (row) => Math.max(1, Math.abs(y(row.value) - y(0))))
    .attr("fill", (row) => colorFor(groups, row.group))
    .attr("rx", 2)
    .style("cursor", "pointer")
    .on("click", (_event, row) => onInspect(`${row.name} · ${row.group} · ${row.value}${row.note ? ` · ${row.note}` : ""}`));
}

function drawTreemap(
  d3: D3,
  host: HTMLDivElement,
  sheet: UserSheet,
  width: number,
  labelId: string,
  onInspect: (text: string) => void,
) {
  const height = 440;
  const svg = makeSvg(d3, host, width, height, labelId, "Treemap of your items");
  type Node = { name: string; group?: string; value?: number; note?: string; children?: Node[] };
  const grouped = new Map<string, Node>();
  for (const item of sheet.items.slice(0, 80)) {
    const node = grouped.get(item.group) ?? { name: item.group, children: [] };
    node.children?.push({ name: item.name, group: item.group, value: Math.max(item.value, 0), note: item.note });
    grouped.set(item.group, node);
  }
  const root = d3.treemap<Node>().size([width, height]).paddingInner(3).paddingOuter(2).paddingTop(24)(
    d3
      .hierarchy<Node>({ name: "sheet", children: [...grouped.values()] })
      .sum((node) => node.value ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
  );
  const groups = groupsOf(sheet);
  const leaves = svg
    .append("g")
    .selectAll("g")
    .data(root.leaves())
    .join("g")
    .attr("transform", (node) => `translate(${node.x0} ${node.y0})`)
    .style("cursor", "pointer")
    .on("click", (_event, node) => onInspect(`${node.data.name} · ${node.data.group ?? ""} · ${node.data.value ?? 0}`));
  leaves
    .append("rect")
    .attr("width", (node) => Math.max(0, node.x1 - node.x0))
    .attr("height", (node) => Math.max(0, node.y1 - node.y0))
    .attr("fill", (node) => colorFor(groups, node.data.group ?? node.parent?.data.name ?? ""))
    .attr("rx", 4);
  leaves
    .filter((node) => node.x1 - node.x0 > 46 && node.y1 - node.y0 > 28)
    .append("text")
    .attr("x", 6)
    .attr("y", 16)
    .attr("font-size", 12)
    .text((node) => short(node.data.name, Math.floor((node.x1 - node.x0) / 8)))
    .call(halo);

  const headers = svg.append("g");
  headers
    .selectAll("rect")
    .data(root.children ?? [])
    .join("rect")
    .attr("x", (node) => node.x0)
    .attr("y", (node) => node.y0)
    .attr("width", (node) => Math.max(0, node.x1 - node.x0))
    .attr("height", 22)
    .attr("fill", PAPER);
  headers
    .selectAll("text")
    .data(root.children ?? [])
    .join("text")
    .attr("x", (node) => node.x0 + 6)
    .attr("y", (node) => node.y0 + 15)
    .attr("fill", MUTED)
    .attr("font-size", 12)
    .attr("font-family", "Outfit, sans-serif")
    .text((node) => short(node.data.name, Math.max(4, Math.floor((node.x1 - node.x0) / 8))));
}

function drawGenre(
  d3: D3,
  host: HTMLDivElement,
  sheet: UserSheet,
  width: number,
  labelId: string,
  onInspect: (text: string) => void,
) {
  const height = 380;
  const svg = makeSvg(d3, host, width, height, labelId, "Genre map of your groups");
  const groups = groupsOf(sheet);
  const buckets = groups.map((group) => ({
    group,
    items: sheet.items.filter((item) => item.group === group),
    total: sheet.items.filter((item) => item.group === group).reduce((sum, item) => sum + Math.max(item.value, 0), 0),
  }));
  const total = buckets.reduce((sum, bucket) => sum + bucket.total, 0) || 1;
  const gap = buckets.length > 1 ? 6 : 0;
  const inner = Math.max(80, width - 16 - gap * (buckets.length - 1));
  let cursor = 8;
  const top = 16;
  const bottom = height - 28;

  for (const bucket of buckets) {
    const band = (Math.max(bucket.total, 0) / total) * inner;
    if (band < 1) continue;
    let y = top;
    const usable = bottom - top;
    const bucketTotal = bucket.total || 1;
    bucket.items.forEach((item) => {
      const h = Math.max(2, (Math.max(item.value, 0) / bucketTotal) * usable);
      svg
        .append("rect")
        .attr("x", cursor)
        .attr("y", y)
        .attr("width", band)
        .attr("height", Math.max(0, h - 1))
        .attr("fill", colorFor(groups, bucket.group))
        .attr("opacity", 0.55 + (0.45 * Math.max(item.value, 0)) / bucketTotal)
        .attr("rx", 3)
        .style("cursor", "pointer")
        .on("click", () => onInspect(`${item.name} · ${item.group} · ${item.value}${item.note ? ` · ${item.note}` : ""}`));
      if (h > 22 && band > 56) {
        svg
          .append("text")
          .attr("x", cursor + 6)
          .attr("y", y + 15)
          .attr("font-size", 11)
          .text(short(item.name, Math.floor(band / 7)))
          .call(halo);
      }
      y += h;
    });
    if (band > 40) {
      svg
        .append("text")
        .attr("x", cursor)
        .attr("y", height - 10)
        .attr("fill", INK)
        .attr("font-size", 12)
        .attr("font-family", "Outfit, sans-serif")
        .text(band > 88 ? bucket.group : short(bucket.group, Math.max(4, Math.floor(band / 8))));
    }
    cursor += band + gap;
  }
}

function drawRadial(
  d3: D3,
  host: HTMLDivElement,
  sheet: UserSheet,
  width: number,
  labelId: string,
  onInspect: (text: string) => void,
) {
  const rows = sheet.items.slice(0, 36);
  const size = Math.min(Math.max(width, 320), 640);
  const svg = makeSvg(d3, host, width, size, labelId, "Radial bars of your values");
  const radius = size / 2 - 88;
  const root = svg.append("g").attr("transform", `translate(${width / 2} ${size / 2})`);
  const keys = rows.map((row, index) => `${index}:${row.name}`);
  const angle = d3.scaleBand().domain(keys).range([0, 2 * Math.PI]).padding(0.18);
  const max = Math.max(1, d3.max(rows, (row) => row.value) ?? 1);
  const radial = d3.scaleLinear().domain([0, max]).range([36, Math.max(48, radius)]);
  const groups = groupsOf(sheet);
  type ItemKey = { key: string; item: (typeof rows)[number] };
  const arc = d3
    .arc<ItemKey>()
    .innerRadius(36)
    .outerRadius((row) => radial(Math.max(row.item.value, 0)))
    .startAngle((row) => angle(row.key) ?? 0)
    .endAngle((row) => (angle(row.key) ?? 0) + angle.bandwidth())
    .padAngle(0.01)
    .cornerRadius(3);
  const data: ItemKey[] = rows.map((item, index) => ({ key: keys[index], item }));

  root
    .append("g")
    .selectAll("path")
    .data(data)
    .join("path")
    .attr("d", arc)
    .attr("fill", (row) => colorFor(groups, row.item.group))
    .style("cursor", "pointer")
    .on("click", (_event, row) => onInspect(`${row.item.name} · ${row.item.group} · ${row.item.value}`));

  if (radius > 70) {
    root
      .append("g")
      .selectAll("text")
      .data(data)
      .join("text")
      .attr("transform", (row) => {
        const mid = (angle(row.key) ?? 0) + angle.bandwidth() / 2;
        const turn = (mid * 180) / Math.PI - 90;
        const flip = mid > Math.PI;
        return `rotate(${turn}) translate(${radius + 8}) ${flip ? "rotate(180)" : ""}`;
      })
      .attr("dy", "0.35em")
      .attr("text-anchor", (row) => {
        const mid = (angle(row.key) ?? 0) + angle.bandwidth() / 2;
        return mid > Math.PI ? "end" : "start";
      })
      .attr("fill", INK)
      .attr("font-size", 11)
      .attr("font-family", "Outfit, sans-serif")
      .text((row) => short(row.item.name, 12));
  }

  root
    .append("text")
    .attr("text-anchor", "middle")
    .attr("dy", "0.35em")
    .attr("fill", MUTED)
    .attr("font-size", 12)
    .attr("font-family", "Outfit, sans-serif")
    .text(String(max));
}

function drawKinship(
  d3: D3,
  host: HTMLDivElement,
  sheet: UserSheet,
  width: number,
  labelId: string,
  onInspect: (text: string) => void,
) {
  const names = itemNames(sheet).slice(0, 40);
  const allow = new Set(names);
  const links = sheet.links.filter((link) => allow.has(link.from) && allow.has(link.to) && link.from !== link.to);
  const depth = new Map<string, number>();
  const pointed = new Set(links.map((link) => link.to));
  const roots = names.filter((name) => !pointed.has(name));
  for (const name of roots.length > 0 ? roots : names.slice(0, 1)) depth.set(name, 0);
  for (let pass = 0; pass < names.length; pass++) {
    let changed = false;
    for (const link of links) {
      if (!depth.has(link.from)) continue;
      const next = (depth.get(link.from) ?? 0) + 1;
      if (next < names.length && (depth.get(link.to) ?? -1) < next) {
        depth.set(link.to, next);
        changed = true;
      }
    }
    if (!changed) break;
  }
  for (const name of names) if (!depth.has(name)) depth.set(name, 0);
  const maxDepth = Math.max(0, ...depth.values());
  const rows: string[][] = Array.from({ length: maxDepth + 1 }, () => []);
  for (const name of names) rows[depth.get(name) ?? 0].push(name);
  const widest = Math.max(...rows.map((row) => row.length), 1);
  const col = 118;
  const rowH = 78;
  const drawnWidth = Math.max(width, widest * col + 40);
  const height = 36 + rows.length * rowH;
  const svg = makeSvg(d3, host, drawnWidth, height, labelId, "Kinship graph of your links");
  const at = new Map<string, { x: number; y: number }>();
  rows.forEach((row, rowIndex) => {
    const span = row.length * col;
    const start = (drawnWidth - span) / 2 + col / 2;
    row.forEach((name, index) => at.set(name, { x: start + index * col, y: 28 + rowIndex * rowH }));
  });
  const groups = groupsOf(sheet);

  svg
    .append("g")
    .selectAll("path")
    .data(links)
    .join("path")
    .attr("d", (link) => {
      const source = at.get(link.from);
      const target = at.get(link.to);
      if (!source || !target) return "";
      const mid = (source.y + target.y) / 2;
      return `M ${source.x} ${source.y + 16} C ${source.x} ${mid} ${target.x} ${mid} ${target.x} ${target.y - 16}`;
    })
    .attr("fill", "none")
    .attr("stroke", (link) => (link.kind === "covenant" ? BRASS : OXBLOOD))
    .attr("stroke-dasharray", (link) => (link.kind === "birth" ? null : "5 4"))
    .attr("stroke-width", 1.3)
    .style("cursor", "pointer")
    .on("click", (_event, link) => onInspect(`${link.from} → ${link.to} · ${link.kind} · weight ${link.weight}`));

  const nodes = svg
    .append("g")
    .selectAll("g")
    .data(names)
    .join("g")
    .attr("transform", (name) => {
      const point = at.get(name) ?? { x: 0, y: 0 };
      return `translate(${point.x} ${point.y})`;
    })
    .style("cursor", "pointer")
    .on("click", (_event, name) => {
      const item = sheet.items.find((row) => row.name === name);
      onInspect(item ? `${item.name} · ${item.group}${item.note ? ` · ${item.note}` : ""}` : name);
    });
  nodes
    .append("circle")
    .attr("r", 15)
    .attr("fill", (name) => colorFor(groups, groupOf(sheet, name)))
    .attr("stroke", PAPER)
    .attr("stroke-width", 2);
  nodes
    .append("text")
    .attr("y", 28)
    .attr("text-anchor", "middle")
    .attr("fill", INK)
    .attr("font-size", 11)
    .attr("font-family", "Outfit, sans-serif")
    .text((name) => short(name, 16));
}

type TreeNode = { name: string; children: TreeNode[] };

function lineageForest(sheet: UserSheet): TreeNode {
  const names = itemNames(sheet).slice(0, 40);
  const allow = new Set(names);
  const parent = new Map<string, string>();
  const ranked = [...sheet.links]
    .filter((link) => allow.has(link.from) && allow.has(link.to) && link.from !== link.to)
    .sort((a, b) => b.weight - a.weight);
  for (const link of ranked) {
    if (!parent.has(link.to)) parent.set(link.to, link.from);
  }
  for (const name of names) {
    const seen = new Set<string>();
    let current = parent.get(name);
    while (current) {
      if (current === name || seen.has(current)) {
        parent.delete(name);
        break;
      }
      seen.add(current);
      current = parent.get(current);
    }
  }
  const nodes = new Map<string, TreeNode>(names.map((name) => [name, { name, children: [] }]));
  const roots: TreeNode[] = [];
  for (const name of names) {
    const node = nodes.get(name);
    if (!node) continue;
    const above = parent.get(name);
    const parentNode = above ? nodes.get(above) : undefined;
    if (parentNode) parentNode.children.push(node);
    else roots.push(node);
  }
  return { name: "", children: roots };
}

function drawLineage(
  d3: D3,
  host: HTMLDivElement,
  sheet: UserSheet,
  width: number,
  labelId: string,
  onInspect: (text: string) => void,
) {
  const root = d3.tree<TreeNode>().nodeSize([120, 84])(d3.hierarchy(lineageForest(sheet)));
  const real = root.descendants().filter((node) => node.data.name);
  if (real.length === 0) return;
  let minX = Infinity;
  let maxX = -Infinity;
  for (const node of real) {
    minX = Math.min(minX, node.x);
    maxX = Math.max(maxX, node.x);
  }
  const drawnWidth = Math.max(width, maxX - minX + 160);
  const height = (root.height + 1) * 84 + 28;
  const svg = makeSvg(d3, host, drawnWidth, height, labelId, "Lineage of your strongest links");
  const plot = svg.append("g").attr("transform", `translate(${80 - minX} 24)`);
  const primary = new Set(real.map((node) => `${node.parent?.data.name ?? ""}>${node.data.name}`));
  const names = new Set(real.map((node) => node.data.name));
  const extras = sheet.links.filter(
    (link) => names.has(link.from) && names.has(link.to) && !primary.has(`${link.from}>${link.to}`) && link.from !== link.to,
  );
  const at = new Map(real.map((node) => [node.data.name, node]));

  plot
    .append("g")
    .selectAll("path")
    .data(root.links().filter((link) => link.source.data.name && link.target.data.name))
    .join("path")
    .attr("d", (link) => {
      const mid = (link.source.y + link.target.y) / 2;
      return `M ${link.source.x} ${link.source.y + 14} C ${link.source.x} ${mid} ${link.target.x} ${mid} ${link.target.x} ${link.target.y - 18}`;
    })
    .attr("fill", "none")
    .attr("stroke", OXBLOOD)
    .attr("stroke-width", 1.4);

  plot
    .append("g")
    .selectAll("path")
    .data(extras)
    .join("path")
    .attr("d", (link) => {
      const source = at.get(link.from);
      const target = at.get(link.to);
      if (!source || !target) return "";
      const bend = 28 + Math.abs(source.x - target.x) * 0.08;
      return `M ${source.x} ${source.y} Q ${(source.x + target.x) / 2 + bend} ${(source.y + target.y) / 2} ${target.x} ${target.y}`;
    })
    .attr("fill", "none")
    .attr("stroke", BRASS)
    .attr("stroke-dasharray", "4 3")
    .attr("stroke-width", 1);

  const groups = groupsOf(sheet);
  const nodes = plot
    .append("g")
    .selectAll("g")
    .data(real)
    .join("g")
    .attr("transform", (node) => `translate(${node.x} ${node.y})`)
    .style("cursor", "pointer")
    .on("click", (_event, node) => {
      const item = sheet.items.find((row) => row.name === node.data.name);
      onInspect(item ? `${item.name} · ${item.group}${item.note ? ` · ${item.note}` : ""}` : node.data.name);
    });
  nodes
    .append("rect")
    .attr("x", -48)
    .attr("y", -16)
    .attr("width", 96)
    .attr("height", 30)
    .attr("rx", 15)
    .attr("fill", (node) => colorFor(groups, groupOf(sheet, node.data.name)));
  nodes
    .append("text")
    .attr("text-anchor", "middle")
    .attr("dy", "0.35em")
    .attr("fill", PAPER)
    .attr("font-size", 11)
    .attr("font-family", "Outfit, sans-serif")
    .text((node) => short(node.data.name, 14));
}

function drawDensity(
  d3: D3,
  host: HTMLDivElement,
  sheet: UserSheet,
  width: number,
  labelId: string,
  onInspect: (text: string) => void,
) {
  const height = 320;
  const svg = makeSvg(d3, host, width, height, labelId, "Density curves of your values");
  const margin = { top: 36, right: 16, bottom: 36, left: 16 };
  const groups = groupsOf(sheet).slice(0, 6);
  const extent = d3.extent(sheet.items, (item) => item.value) as [number, number];
  const span = Math.max(1, (extent[1] ?? 1) - (extent[0] ?? 0));
  const pad = span * 0.25;
  const x = d3
    .scaleLinear()
    .domain([(extent[0] ?? 0) - pad, (extent[1] ?? 1) + pad])
    .range([margin.left, width - margin.right]);
  const xs = d3.range(x.domain()[0], x.domain()[1], (x.domain()[1] - x.domain()[0]) / 80);
  const series = groups
    .map((group) => {
      const values = sheet.items.filter((item) => item.group === group).map((item) => item.value);
      return { group, values, curve: kernel(values, xs) };
    })
    .filter((seriesRow) => seriesRow.values.length > 0);
  const peak = d3.max(series.flatMap((seriesRow) => seriesRow.curve.map((point) => point[1]))) ?? 1;
  const y = d3.scaleLinear().domain([0, peak]).nice().range([height - margin.bottom, margin.top]);
  const line = d3
    .line<[number, number]>()
    .x((point) => x(point[0]))
    .y((point) => y(point[1]))
    .curve(d3.curveBasis);
  const area = d3
    .area<[number, number]>()
    .x((point) => x(point[0]))
    .y0(y(0))
    .y1((point) => y(point[1]))
    .curve(d3.curveBasis);

  svg
    .append("g")
    .attr("transform", `translate(0 ${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(6))
    .call((group) => group.selectAll("text").attr("fill", MUTED).attr("font-family", "Outfit, sans-serif"))
    .call((group) => group.selectAll("line, path").attr("stroke", LINE));

  for (const seriesRow of series) {
    svg
      .append("path")
      .attr("d", area(seriesRow.curve) ?? "")
      .attr("fill", colorFor(groups, seriesRow.group))
      .attr("opacity", 0.16)
      .style("cursor", "pointer")
      .on("click", () => onInspect(`${seriesRow.group} · ${seriesRow.values.length} values`));
    svg
      .append("path")
      .attr("d", line(seriesRow.curve) ?? "")
      .attr("fill", "none")
      .attr("stroke", colorFor(groups, seriesRow.group))
      .attr("stroke-width", 2);
  }

  svg
    .append("g")
    .attr("transform", `translate(${margin.left} 18)`)
    .selectAll("text")
    .data(series)
    .join("text")
    .attr("x", (_row, index) => index * 100)
    .attr("fill", (row) => colorFor(groups, row.group))
    .attr("font-size", 12)
    .attr("font-family", "Outfit, sans-serif")
    .style("cursor", "pointer")
    .text((row) => short(row.group, 14))
    .on("click", (_event, row) => onInspect(`${row.group} · ${row.values.length} values`));
}

function kernel(values: number[], xs: number[]): [number, number][] {
  if (values.length === 0) return xs.map((x) => [x, 0]);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / Math.max(1, values.length - 1);
  const sd = Math.sqrt(variance) || 1;
  const bandwidth = Math.max(0.4, 1.06 * sd * values.length ** -0.2);
  const factor = values.length * bandwidth * Math.sqrt(2 * Math.PI);
  return xs.map((x) => {
    let sum = 0;
    for (const value of values) {
      const z = (x - value) / bandwidth;
      sum += Math.exp(-0.5 * z * z);
    }
    return [x, sum / factor];
  });
}

function IdeogramView({ sheet, onInspect }: { sheet: UserSheet; onInspect: (text: string) => void }) {
  const rows = sheet.items.slice(0, 40);
  const max = Math.max(1, ...rows.map((row) => Math.abs(row.value)));
  const unit = max > 40 ? Math.ceil(max / 20) : 1;
  const groups = groupsOf(sheet);

  return (
    <div className="rounded-card border border-line bg-paper p-4">
      <p className="text-sm text-muted">Each square is {unit === 1 ? "1" : unit}.</p>
      <ul className="mt-3 grid gap-3">
        {rows.map((row, index) => {
          const marks = Math.max(1, Math.round(Math.abs(row.value) / unit));
          return (
            <li key={`${row.name}-${index}`}>
              <button
                type="button"
                onClick={() => onInspect(`${row.name} · ${row.group} · ${row.value}${row.note ? ` · ${row.note}` : ""}`)}
                className="w-full rounded-card px-1 py-1 text-left"
              >
                <span className="flex items-baseline justify-between gap-3 text-sm">
                  <span>{row.name}</span>
                  <span className="text-muted">
                    {row.group} · {row.value}
                  </span>
                </span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {Array.from({ length: Math.min(marks, 40) }, (_, mark) => (
                    <span key={mark} className="inline-block size-3 rounded-sm" style={{ background: colorFor(groups, row.group) }} />
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function LineationView({ sheet, onInspect }: { sheet: UserSheet; onInspect: (text: string) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const mid = (sheet.lines.length - 1) / 2;
  const maxDepth = mid || 1;

  return (
    <ol className="grid gap-2">
      {sheet.lines.map((line, index) => {
        const inward = maxDepth - Math.abs(index - mid);
        const mate = partner(line.mark);
        const mateIndex = mate ? sheet.lines.findIndex((row) => row.mark.toLowerCase() === mate.toLowerCase()) : -1;
        const on = picked === index || picked === mateIndex;
        return (
          <li key={`${line.mark}-${index}`} style={{ marginLeft: `${Math.max(0, inward) * 1.25}rem` }}>
            <button
              type="button"
              onClick={() => {
                setPicked(index);
                onInspect(`${line.mark} · ${line.text}`);
              }}
              className={`flex min-h-11 w-full items-start gap-3 rounded-card border px-3 py-2 text-left ${
                on ? "border-oxblood bg-oxblood-soft" : "border-line bg-paper"
              }`}
            >
              <span className="mt-0.5 w-8 shrink-0 font-display text-brass">{line.mark}</span>
              <span className="text-sm leading-relaxed">{line.text}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function partner(mark: string) {
  const trimmed = mark.trim();
  if (trimmed.endsWith("'") || trimmed.endsWith("′") || trimmed.endsWith("’")) return trimmed.slice(0, -1);
  if (/^[A-Za-z]$/.test(trimmed)) return `${trimmed}'`;
  return null;
}

function chordNames(sheet: UserSheet) {
  const score = new Map<string, number>();
  for (const link of sheet.links) {
    if (link.from === link.to) continue;
    score.set(link.from, (score.get(link.from) ?? 0) + Math.max(link.weight, 0));
    score.set(link.to, (score.get(link.to) ?? 0) + Math.max(link.weight, 0));
  }
  return [...score.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 16)
    .map(([name]) => name);
}

function NameRow({ names, onInspect }: { names: string[]; onInspect: (text: string) => void }) {
  if (names.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {names.map((name) => (
        <li key={name}>
          <button type="button" onClick={() => onInspect(name)} className="min-h-11 rounded-full border border-line bg-paper px-3 text-sm">
            {name}
          </button>
        </li>
      ))}
    </ul>
  );
}

function GroupRow({ sheet, onInspect }: { sheet: UserSheet; onInspect: (text: string) => void }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {groupsOf(sheet).map((group) => {
        const total = sheet.items.filter((item) => item.group === group).reduce((sum, item) => sum + item.value, 0);
        return (
          <li key={group}>
            <button
              type="button"
              onClick={() => onInspect(`${group} · ${total}`)}
              className="min-h-11 rounded-full border border-line bg-paper px-3 text-sm"
            >
              {group} · {total}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
