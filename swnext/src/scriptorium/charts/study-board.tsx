import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Connection, Edge, Node, NodeProps } from "@xyflow/react";

type FlowMod = typeof import("@xyflow/react");

const KEY = "scriptorium-flow-board-v1";

type NoteData = { text: string };

const SEED_NODES: Node<NoteData>[] = [
  { id: "gen", type: "note", position: { x: 40, y: 60 }, data: { text: "Genesis 1:1\nIn the beginning God created the heaven and the earth." } },
  { id: "john", type: "note", position: { x: 380, y: 40 }, data: { text: "John 1:1–3\nIn the beginning was the Word. All things were made by him." } },
  { id: "ask", type: "note", position: { x: 180, y: 280 }, data: { text: "Does John reopen Genesis, or start a new clock?" } },
  { id: "col", type: "note", position: { x: 520, y: 280 }, data: { text: "Colossians 1:16\nBy him were all things created, in heaven and in earth." } },
];

const SEED_EDGES: Edge[] = [
  { id: "gen-john", source: "gen", target: "john" },
  { id: "john-col", source: "john", target: "col" },
  { id: "gen-ask", source: "gen", target: "ask" },
];

export function StudyBoard() {
  const [mod, setMod] = useState<FlowMod | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        await import("@xyflow/react/dist/style.css");
        const loaded = await import("@xyflow/react");
        if (alive) setMod(loaded);
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "The board did not open.");
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <p className="p-4 text-sm text-oxblood">{error}</p>;
  return (
    <div className="bench-stage" aria-label="Study board">
      {mod ? <FlowCanvas mod={mod} /> : null}
    </div>
  );
}

function FlowCanvas({ mod }: { mod: FlowMod }) {
  const [nodes, setNodes, onNodesChange] = mod.useNodesState(SEED_NODES);
  const [edges, setEdges, onEdgesChange] = mod.useEdgesState(SEED_EDGES);
  const [ready, setReady] = useState(false);

  const nodeTypes = useMemo(() => ({ note: (props: NodeProps<Node<NoteData>>) => <NoteCard mod={mod} {...props} /> }), [mod]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { nodes?: Node<NoteData>[]; edges?: Edge[] };
        if (Array.isArray(saved.nodes) && saved.nodes.length) setNodes(saved.nodes);
        if (Array.isArray(saved.edges)) setEdges(saved.edges);
      }
    } catch {
      /* ignore a bad save */
    }
    setReady(true);
  }, [setEdges, setNodes]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify({ nodes, edges }));
  }, [edges, nodes, ready]);

  const onConnect = (connection: Connection) => setEdges((current) => mod.addEdge(connection, current));

  const addNote = () => {
    const id = `note-${Date.now()}`;
    setNodes((current) => [
      ...current,
      {
        id,
        type: "note",
        position: { x: 80 + (current.length % 4) * 40, y: 80 + (current.length % 5) * 36 },
        data: { text: "" },
      },
    ]);
  };

  return (
    <mod.ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      nodeTypes={nodeTypes}
      fitView
      proOptions={{ hideAttribution: false }}
      defaultEdgeOptions={{ style: { stroke: "#9a7340", strokeWidth: 1.5 } }}
    >
      <mod.Background gap={20} color="#e4d9c6" />
      <mod.Controls />
      <mod.MiniMap pannable zoomable maskColor="rgba(250,247,241,0.7)" />
      <mod.Panel position="top-left">
        <button type="button" onClick={addNote} className="min-h-11 rounded-full border border-line bg-paper px-4 text-sm text-ink">
          Add note
        </button>
      </mod.Panel>
    </mod.ReactFlow>
  );
}

function NoteCard({ mod, id, data }: { mod: FlowMod } & NodeProps<Node<NoteData>>): ReactNode {
  const { setNodes } = mod.useReactFlow();
  return (
    <div className="w-56 rounded-card border border-line bg-paper px-3 py-2 shadow-sm">
      <mod.Handle type="target" position={mod.Position.Left} />
      <textarea
        value={data.text}
        rows={4}
        onChange={(event) => {
          const text = event.target.value;
          setNodes((current) => current.map((node) => (node.id === id ? { ...node, data: { ...node.data, text } } : node)));
        }}
        className="nodrag nopan w-full resize-none bg-transparent font-display text-sm leading-snug text-ink outline-none"
      />
      <mod.Handle type="source" position={mod.Position.Right} />
    </div>
  );
}
