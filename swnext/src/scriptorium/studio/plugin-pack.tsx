import { useState } from "react";
import { TOOLS } from "@/scriptorium/data/catalog";

const NEXT_PAGE = `// app/scriptorium/page.tsx  — Next.js App Router
"use client";

import dynamic from "next/dynamic";

const load = (importer) => dynamic(importer, { ssr: false });

const desks = {
  d3: load(() => import("@/components/charts/arc-chart").then((m) => m.ArcChart)),
  time: load(() => import("@/components/charts/timeline-chart").then((m) => m.TimelineChart)),
  vega: load(() => import("@/components/charts/skyline-chart").then((m) => m.SkylineChart)),
  words: load(() => import("@/components/charts/word-barcode").then((m) => m.WordBarcode)),
  g2: load(() => import("@/components/charts/genre-chart").then((m) => m.GenreChart)),
  tree: load(() => import("@/components/charts/canon-tree").then((m) => m.CanonTree)),
  chord: load(() => import("@/components/charts/chord-chart").then((m) => m.ChordChart)),
  billboard: load(() => import("@/components/charts/forms-chart").then((m) => m.FormsChart)),
  g6: load(() => import("@/components/charts/kinship-graph").then((m) => m.KinshipGraph)),
  markxmind: load(() => import("@/components/charts/outline-map").then((m) => m.OutlineMap)),
  mermaid: load(() => import("@/components/charts/lineation").then((m) => m.Lineation)),
  stikhoi: load(() => import("@/components/charts/lineation").then((m) => m.Lineation)),
  excalidraw: load(() => import("@/components/charts/sketch-board").then((m) => m.SketchBoard)),
  boards: load(() => import("@/components/charts/study-board").then((m) => m.StudyBoard)),
};

export default function ScriptoriumPage({ searchParams }) {
  const id = typeof searchParams.desk === "string" ? searchParams.desk : "excalidraw";
  const Desk = desks[id] ?? desks.excalidraw;
  return (
    <main style={{ minHeight: "100vh", background: "#f3efe6", padding: 24 }}>
      <Desk />
    </main>
  );
}

// Install into that Next.js app:
// d3 vega vega-lite vega-embed @antv/g2@5.4.8 @antv/g6 billboard.js
// mermaid @excalidraw/excalidraw@0.18.1 @xyflow/react echarts
// @drawnix/drawnix@0.4.0-2 @markxmind/markxmind-core roughjs
// plus the Plait peers Drawnix imports: @plait/core @plait/draw @plait/mind
// @plait-board/react-board slate slate-react
// @hello-pangea/dnd leaflet diff-match-patch markmap-lib markmap-view
// rough-notation d3-sankey d3-cloud cal-heatmap
`;

const OBSIDIAN_SNIPPET = `// Same mount as obsidian-markxmind, pointed at a desk id
this.registerMarkdownCodeBlockProcessor("scriptorium", (source, el) => {
  const desk = source.trim() || "markxmind";
  el.addClass("scriptorium-host");
  mountPlugin(el, { pluginId: desk });
});`;

const WORDPRESS_SNIPPET = `// [scriptorium desk="g6"]
add_shortcode("scriptorium", function ($atts) {
  $atts = shortcode_atts(["desk" => "d3"], $atts);
  wp_enqueue_script("scriptorium-desks");
  return '<div class="scriptorium-host" data-desk="' . esc_attr($atts["desk"]) . '"></div>';
});`;

export function PluginPack() {
  const [copied, setCopied] = useState<string | null>(null);
  const manifest = {
    name: "scriptorium-plugins",
    version: "1.2.0",
    description: "Biblical-studies desks. One React surface, mounted in Next.js with ssr:false.",
    next: {
      router: "app",
      directive: "use client",
      loader: "next/dynamic with ssr: false",
      reason: "D3, Vega, G2, G6, ECharts, Mermaid, Drawnix, and React Flow all read window.",
    },
    plugins: TOOLS.map((tool) => ({
      id: tool.id,
      name: tool.name,
      pin: tool.pin,
      domains: tool.domains,
      bench: tool.bench,
      techniques: tool.techniques,
      hosts: tool.hosts,
      resolved: tool.found,
    })),
  };

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
    } catch {
      setCopied("failed");
    }
  };

  const download = (filename: string, text: string, type: string) => {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-6">
      <p className="max-w-3xl text-sm leading-relaxed">
        The desks above are the plugins. A Next.js App Router page loads each one with{" "}
        <span className="font-medium">next/dynamic</span> and{" "}
        <span className="font-medium">ssr: false</span>, because these libraries draw in the browser. Copy the page,
        copy the chart components, install the pins. Obsidian and WordPress use the same desk id.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => download("scriptorium-plugins.json", JSON.stringify(manifest, null, 2), "application/json")}
          className="min-h-11 rounded-full bg-oxblood px-4 text-sm text-paper"
        >
          Download manifest
        </button>
        <button
          type="button"
          onClick={() => download("app-scriptorium-page.tsx", NEXT_PAGE, "text/plain")}
          className="min-h-11 rounded-full border border-oxblood px-4 text-sm text-oxblood"
        >
          Download Next.js page
        </button>
      </div>
      <Snippet id="next" title="Next.js App Router page" code={NEXT_PAGE} copied={copied} onCopy={copy} />
      <Snippet id="obsidian" title="Obsidian code block" code={OBSIDIAN_SNIPPET} copied={copied} onCopy={copy} />
      <Snippet id="wp" title="WordPress shortcode" code={WORDPRESS_SNIPPET} copied={copied} onCopy={copy} />
      <div className="overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-paper text-muted">
            <tr>
              <th className="px-3 py-3 font-medium">Plugin</th>
              <th className="px-3 py-3 font-medium">Domain</th>
              <th className="px-3 py-3 font-medium">Bench</th>
              <th className="px-3 py-3 font-medium">In this studio</th>
            </tr>
          </thead>
          <tbody>
            {TOOLS.map((tool) => (
              <tr key={tool.id} className="border-t border-line">
                <td className="px-3 py-3">
                  <span className="font-medium">{tool.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">{tool.pin}</span>
                </td>
                <td className="px-3 py-3">{tool.domains.join(", ")}</td>
                <td className="px-3 py-3">{tool.bench ?? "—"}</td>
                <td className="px-3 py-3">{tool.found ? "Library" : "Method only"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Snippet({
  id,
  title,
  code,
  copied,
  onCopy,
}: {
  id: string;
  title: string;
  code: string;
  copied: string | null;
  onCopy: (id: string, text: string) => void;
}) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="font-display text-xl">{title}</h3>
        <button
          type="button"
          onClick={() => onCopy(id, code)}
          className="min-h-11 rounded-full border border-line bg-paper px-3 text-sm"
        >
          {copied === id ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-auto rounded-card border border-line bg-ink p-4 text-xs leading-relaxed text-paper">
        {code}
      </pre>
    </section>
  );
}
