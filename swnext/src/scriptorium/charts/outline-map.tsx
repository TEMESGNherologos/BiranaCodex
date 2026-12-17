import { useEffect, useMemo, useState } from "react";
import {
  createMapByXMindMark,
  parseXMindMarkToXMindFile,
  type TopicModel,
} from "@markxmind/markxmind-core";
import { DEFAULT_OUTLINE } from "@/scriptorium/data/study";

type OutlineNode = { text: string; children: OutlineNode[] };

const KEY = "scriptorium-outline-v2";

function fromTopic(topic: TopicModel): OutlineNode {
  const attached = topic.children?.attached ?? [];
  return { text: topic.title, children: attached.map(fromTopic) };
}

function legacyParse(src: string): OutlineNode {
  const root: OutlineNode = { text: "Study", children: [] };
  const stack: { depth: number; node: OutlineNode }[] = [{ depth: -1, node: root }];
  for (const line of src.replace(/\t/g, "    ").split("\n")) {
    if (!line.trim()) continue;
    const bullet = /^(\s*)[-*]\s+(.*)$/.exec(line);
    if (!bullet) {
      if (root.text === "Study" && root.children.length === 0) root.text = line.trim();
      continue;
    }
    const depth = Math.floor(bullet[1].length / 2);
    const node: OutlineNode = { text: bullet[2].trim(), children: [] };
    while (stack.length > 1 && stack[stack.length - 1].depth >= depth) stack.pop();
    stack[stack.length - 1].node.children.push(node);
    stack.push({ depth, node });
  }
  return root;
}

function parseOutline(src: string): { tree: OutlineNode; engine: "markxmind" | "fallback" } {
  try {
    const sheet = createMapByXMindMark(src);
    if (!sheet.rootTopic?.title) throw new Error("empty");
    return { tree: fromTopic(sheet.rootTopic), engine: "markxmind" };
  } catch {
    return { tree: legacyParse(src), engine: "fallback" };
  }
}

function weight(node: OutlineNode): number {
  if (!node.children.length) return 1;
  return node.children.reduce((sum, child) => sum + weight(child), 0);
}

type Placed = { id: string; text: string; x: number; y: number; depth: number };
type Link = { x1: number; y1: number; x2: number; y2: number };

function layout(root: OutlineNode) {
  const nodes: Placed[] = [];
  const links: Link[] = [];
  const row = 40;
  const col = 176;
  let seq = 0;

  const walk = (node: OutlineNode, depth: number, top: number): { y: number } => {
    const span = weight(node) * row;
    const y = top + span / 2;
    const x = 12 + depth * col;
    const id = `n${seq++}`;
    nodes.push({ id, text: node.text, x, y, depth });
    let cursor = top;
    for (const child of node.children) {
      const childSpan = weight(child) * row;
      const placed = walk(child, depth + 1, cursor);
      links.push({ x1: x + 148, y1: y, x2: 12 + (depth + 1) * col, y2: placed.y });
      cursor += childSpan;
    }
    return { y };
  };

  walk(root, 0, 8);
  const height = Math.max(160, weight(root) * row + 24);
  const width = 12 + (Math.max(...nodes.map((node) => node.depth)) + 1) * col + 20;
  return { nodes, links, height, width };
}

export function OutlineMap({ storageKey = KEY, initial = DEFAULT_OUTLINE }: { storageKey?: string; initial?: string } = {}) {
  const [text, setText] = useState(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setText(saved || initial);
    } catch {
      setText(initial);
    }
    setReady(true);
  }, [storageKey]); // eslint-disable-line

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(storageKey, text);
  }, [ready, text, storageKey]);

  const parsed = useMemo(() => parseOutline(text), [text]);
  const tree = useMemo(() => layout(parsed.tree), [parsed]);

  const download = async () => {
    const buffer = await parseXMindMarkToXMindFile(text);
    const blob = new Blob([buffer], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sermon-outline.xmind";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,280px)_1fr]">
      <div>
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={() => void download()}
            className="min-h-11 rounded-full border border-line bg-paper px-3 text-sm"
          >
            Download .xmind
          </button>
        </div>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          className="h-72 w-full resize-y rounded-card border border-line bg-paper p-3 font-sans text-sm leading-relaxed text-ink focus:border-brass focus:outline-none"
        />
      </div>
      <div className="overflow-auto rounded-card border border-line bg-paper">
        <svg
          role="img"
          aria-label="Mind map of the outline"
          width={tree.width}
          height={tree.height}
          xmlns="http://www.w3.org/2000/svg"
        >
          {tree.links.map((link, index) => (
            <path
              key={index}
              d={`M ${link.x1} ${link.y1} H ${(link.x1 + link.x2) / 2} V ${link.y2} H ${link.x2}`}
              fill="none"
              stroke="#9a7340"
              strokeWidth={1.2}
            />
          ))}
          {tree.nodes.map((node) => (
            <g key={node.id} transform={`translate(${node.x} ${node.y - 14})`}>
              <rect
                width={148}
                height={28}
                rx={8}
                fill={node.depth === 0 ? "#7a2e2a" : "#faf7f1"}
                stroke={node.depth === 0 ? "#7a2e2a" : "#e3d9c8"}
              />
              <text
                x={10}
                y={18}
                fill={node.depth === 0 ? "#faf7f1" : "#1e1a16"}
                fontFamily="Outfit, sans-serif"
                fontSize={12}
              >
                {node.text.length > 22 ? `${node.text.slice(0, 21)}…` : node.text}
                <title>{node.text}</title>
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
