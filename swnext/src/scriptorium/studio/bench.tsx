import { BENCHES } from "@/scriptorium/data/catalog";
import { ArcChart } from "@/scriptorium/charts/arc-chart";
import { CanonTree } from "@/scriptorium/charts/canon-tree";
import { ChordChart } from "@/scriptorium/charts/chord-chart";
import { FormsChart } from "@/scriptorium/charts/forms-chart";
import { GenreChart } from "@/scriptorium/charts/genre-chart";
import { KinshipGraph } from "@/scriptorium/charts/kinship-graph";
import { Lineation } from "@/scriptorium/charts/lineation";
import { OutlineMap } from "@/scriptorium/charts/outline-map";
import { SketchBoard } from "@/scriptorium/charts/sketch-board";
import { SkylineChart } from "@/scriptorium/charts/skyline-chart";
import { StudyBoard } from "@/scriptorium/charts/study-board";
import { TimelineChart } from "@/scriptorium/charts/timeline-chart";
import { WordBarcode } from "@/scriptorium/charts/word-barcode";
import { BenchGuard } from "@/scriptorium/studio/bench-guard";
import { PluginPack } from "@/scriptorium/studio/plugin-pack";
import { DataDesk } from "@/scriptorium/studio/data-desk";
import { KanbanDesk } from "@/scriptorium/desks/kanban-desk";
import { PlacesDesk } from "@/scriptorium/desks/places-desk";
import { CompareDesk } from "@/scriptorium/desks/compare-desk";
import { MarkmapDesk } from "@/scriptorium/desks/markmap-desk";
import { NotationDesk } from "@/scriptorium/desks/notation-desk";
import { SankeyDesk } from "@/scriptorium/desks/sankey-desk";
import { CloudDesk } from "@/scriptorium/desks/cloud-desk";
import { YearDesk } from "@/scriptorium/desks/year-desk";
import { Marketplace } from "@/scriptorium/studio/marketplace";

export function Bench({
  id,
  toolId,
  sel,
  onPick,
  onTool,
}: {
  id: string;
  toolId?: string;
  sel?: string;
  onPick: (sel: string) => void;
  onTool?: (tool: string) => void;
}) {
  const meta = BENCHES[id];
  if (!meta) {
    return <p className="text-sm text-muted">That bench is not in the catalog.</p>;
  }
  const eventId = sel?.startsWith("event:") ? sel.slice("event:".length) : null;

  return (
    <div className={id === "sketch" || id === "board" ? "desk-fill min-w-0" : "desk-fill min-w-0 px-4 py-4"}>
      <BenchGuard key={id}>
        {id === "arc" ? <ArcChart onPick={onPick} /> : null}
        {id === "time" ? <TimelineChart activeId={eventId} onPick={onPick} /> : null}
        {id === "skyline" ? <SkylineChart onPick={onPick} /> : null}
        {id === "words" ? <WordBarcode onPick={onPick} /> : null}
        {id === "genres" ? <GenreChart /> : null}
        {id === "tree" ? <CanonTree onPick={onPick} /> : null}
        {id === "chord" ? <ChordChart onPick={onPick} /> : null}
        {id === "forms" ? <FormsChart onPick={onPick} /> : null}
        {id === "kinship" ? <KinshipGraph onPick={onPick} /> : null}
        {id === "outline" ? <OutlineMap /> : null}
        {id === "lineation" ? <Lineation /> : null}
        {id === "sketch" ? <SketchBoard /> : null}
        {id === "board" ? <StudyBoard /> : null}
        {id === "data" ? <DataDesk view={toolId} onView={onTool} /> : null}
        {id === "kanban" ? <KanbanDesk /> : null}
        {id === "places" ? <PlacesDesk /> : null}
        {id === "compare" ? <CompareDesk /> : null}
        {id === "mind" ? <MarkmapDesk /> : null}
        {id === "markup" ? <NotationDesk /> : null}
        {id === "flow" ? <SankeyDesk /> : null}
        {id === "cloud" ? <CloudDesk /> : null}
        {id === "year" ? <YearDesk /> : null}
        {id === "market" ? <Marketplace /> : null}
        {id === "pack" ? <PluginPack /> : null}
      </BenchGuard>
    </div>
  );
}
