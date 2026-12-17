import { useEffect, useId, useState } from "react";

export function MermaidView({ source }: { source: string }) {
  const reactId = useId().replace(/:/g, "");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          themeVariables: {
            fontFamily: "Outfit, sans-serif",
            primaryColor: "#f6efe2",
            primaryTextColor: "#1e1a16",
            primaryBorderColor: "#7a2e2a",
            lineColor: "#9a7340",
            secondaryColor: "#e6efe8",
            tertiaryColor: "#faf7f1",
          },
        });
        const { svg: markup } = await mermaid.render(`mmd-${reactId}`, source);
        if (alive) {
          setSvg(markup);
          setError(null);
        }
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Mermaid could not draw that source.");
      }
    };
    void run();
    return () => {
      alive = false;
    };
  }, [reactId, source]);

  if (error) {
    return <p className="text-sm text-oxblood">{error}</p>;
  }
  if (!svg) {
    return <p className="text-sm text-muted">Drawing the diagram…</p>;
  }
  return (
    <div
      className="overflow-auto rounded-card border border-line bg-paper p-3"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
