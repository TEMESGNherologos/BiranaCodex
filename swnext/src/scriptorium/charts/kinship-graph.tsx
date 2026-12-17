import { useEffect, useRef, useState } from "react";
import { KINSHIP, type KinNode } from "@/scriptorium/data/study";

export function KinshipGraph({ onPick }: { onPick?: (sel: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<KinNode>(KINSHIP.nodes[0]);
  const [error, setError] = useState<string | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let destroy: (() => void) | undefined;

    const draw = async () => {
      try {
        const { Graph, NodeEvent } = await import("@antv/g6");
        if (!alive || !host.current) return;
        host.current.innerHTML = "";
        const graph = new Graph({
          container: host.current,
          autoFit: "view",
          padding: 28,
          animation: false,
          data: {
            nodes: KINSHIP.nodes.map((node) => ({
              id: node.id,
              style: { x: node.x, y: node.y },
              data: { ...node },
            })),
            edges: KINSHIP.edges.map((edge) => ({
              id: edge.id,
              source: edge.source,
              target: edge.target,
              data: { kind: edge.kind },
            })),
          },
          node: {
            type: "circle",
            style: {
              size: 34,
              fill: (datum) => String(datum.data?.fill ?? "#faf7f1"),
              stroke: "#1e1a16",
              lineWidth: 1.2,
              labelText: (datum) => String(datum.data?.label ?? ""),
              labelFill: "#1e1a16",
              labelFontSize: 13,
              labelFontFamily: "Outfit, sans-serif",
              labelPlacement: "right",
              labelOffsetX: 8,
              cursor: "pointer",
            },
          },
          edge: {
            type: "cubic-vertical",
            style: {
              stroke: (datum) => (datum.data?.kind === "covenant" ? "#9a7340" : "#7a2e2a"),
              lineWidth: 1.4,
              lineDash: (datum) => (datum.data?.kind === "birth" ? undefined : [5, 4]),
              endArrow: true,
              labelText: (datum) =>
                datum.data?.kind === "covenant" ? "covenant" : datum.data?.kind === "line" ? "line" : "",
              labelFill: "#6e655c",
              labelFontSize: 11,
              labelFontFamily: "Outfit, sans-serif",
            },
          },
          behaviors: ["drag-canvas", "zoom-canvas", "drag-element"],
        });
        graph.on(NodeEvent.CLICK, (event) => {
          const id = (event as { target?: { id?: string } }).target?.id;
          const node = KINSHIP.nodes.find((item) => item.id === id);
          if (node) {
            setPicked(node);
            pickRef.current?.(`person:${node.id}`);
          }
        });
        await graph.render();
        destroy = () => graph.destroy();
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Graph failed");
      }
    };

    void draw();
    return () => {
      alive = false;
      destroy?.();
    };
  }, []);

  if (error) return <p className="p-4 text-sm text-oxblood">{error}</p>;

  return (
    <div>
      <div ref={host} className="h-[calc(100vh-12rem)] min-h-[24rem] w-full" />
      <div className="mt-3 rounded-card border border-line bg-paper px-4 py-3">
        <p className="font-display text-lg">{picked.label}</p>
        <p className="text-sm text-brass">{picked.ref}</p>
        <p className="mt-1 text-sm leading-relaxed">{picked.note}</p>
      </div>
    </div>
  );
}
