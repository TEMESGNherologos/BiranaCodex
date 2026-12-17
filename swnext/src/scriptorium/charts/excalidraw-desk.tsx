import { useEffect, useState, type ReactNode } from "react";

const TABERNACLE = [
  {
    type: "rectangle" as const,
    x: 40,
    y: 24,
    width: 680,
    height: 430,
    strokeColor: "#7a2e2a",
    backgroundColor: "#f6efe4",
    fillStyle: "hachure" as const,
    roughness: 1,
    strokeWidth: 2,
    label: { text: "Court  ·  Exodus 27", fontSize: 18 },
  },
  {
    type: "rectangle" as const,
    x: 270,
    y: 64,
    width: 410,
    height: 350,
    strokeColor: "#9a7340",
    backgroundColor: "#faf7f1",
    fillStyle: "solid" as const,
    roughness: 1,
    label: { text: "Holy place", fontSize: 16 },
  },
  {
    type: "rectangle" as const,
    x: 470,
    y: 120,
    width: 180,
    height: 230,
    strokeColor: "#3e5344",
    backgroundColor: "#e6efe8",
    fillStyle: "solid" as const,
    roughness: 1,
    label: { text: "Most holy place\nExodus 26:33", fontSize: 16 },
  },
  {
    type: "rectangle" as const,
    x: 78,
    y: 250,
    width: 100,
    height: 72,
    strokeColor: "#7a2e2a",
    backgroundColor: "#f6e7e2",
    fillStyle: "solid" as const,
    roughness: 1,
    label: { text: "Altar", fontSize: 14 },
  },
  {
    type: "ellipse" as const,
    x: 90,
    y: 150,
    width: 76,
    height: 76,
    strokeColor: "#9a7340",
    backgroundColor: "transparent",
    roughness: 1,
    label: { text: "Laver", fontSize: 14 },
  },
  {
    type: "rectangle" as const,
    x: 300,
    y: 200,
    width: 48,
    height: 100,
    strokeColor: "#1e1a16",
    backgroundColor: "#faf7f1",
    fillStyle: "solid" as const,
    roughness: 1,
    label: { text: "Lamp", fontSize: 12 },
  },
  {
    type: "rectangle" as const,
    x: 370,
    y: 220,
    width: 70,
    height: 48,
    strokeColor: "#1e1a16",
    backgroundColor: "#faf7f1",
    fillStyle: "solid" as const,
    roughness: 1,
    label: { text: "Table", fontSize: 12 },
  },
  {
    type: "ellipse" as const,
    x: 520,
    y: 200,
    width: 64,
    height: 64,
    strokeColor: "#7a2e2a",
    backgroundColor: "#f6e7e2",
    fillStyle: "solid" as const,
    roughness: 1,
    label: { text: "Ark", fontSize: 14 },
  },
];

export function ExcalidrawDesk() {
  const [view, setView] = useState<ReactNode>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const open = async () => {
      try {
        await import("@excalidraw/excalidraw/index.css");
        const mod = await import("@excalidraw/excalidraw");
        if (!alive) return;
        const elements = mod.convertToExcalidrawElements(TABERNACLE, { regenerateIds: true });
        const Editor = mod.Excalidraw;
        setView(
          <Editor
            initialData={{
              elements,
              appState: {
                viewBackgroundColor: "#faf7f1",
                currentItemRoughness: 1,
              },
            }}
          />,
        );
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Excalidraw did not open.");
      }
    };
    void open();
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <p className="p-4 text-sm text-oxblood">{error}</p>;
  return (
    <div className="bench-stage" aria-label="Excalidraw tabernacle">
      {view ? <div className="absolute inset-0">{view}</div> : <p className="p-4 text-sm text-muted">Opening Excalidraw…</p>}
    </div>
  );
}
