import { useEffect, useMemo, useState } from "react";
import {
  SAMPLE_DRAFT,
  SHEET_HEADERS,
  bundleDraft,
  loadDraft,
  parseDraft,
  saveDraft,
  splitBundle,
  type SheetDraft,
  type SheetKey,
} from "@/scriptorium/data/user-sheet";
import { PICTURES, UserPicture, type PictureId } from "@/scriptorium/charts/user-pictures";

const SHEETS: { id: SheetKey; label: string; hint: string }[] = [
  {
    id: "items",
    label: "Items",
    hint: "name, group, value, note. Paste from a spreadsheet if you like.",
  },
  {
    id: "links",
    label: "Links",
    hint: "from, to, weight, kind. The heaviest link into a name becomes the lineage parent.",
  },
  {
    id: "lines",
    label: "Lines",
    hint: "mark, text. A pairs with A'. Put the turn at X, or in the middle.",
  },
];

export function DataDesk({ view, onView }: { view?: string; onView?: (view: string) => void }) {
  const initial = PICTURES.some((picture) => picture.id === view) ? (view as PictureId) : "arc";
  const [picture, setPicture] = useState<PictureId>(initial);
  const [sheetKey, setSheetKey] = useState<SheetKey>("items");
  const [draft, setDraft] = useState<SheetDraft>(SAMPLE_DRAFT);
  const [booted, setBooted] = useState(false);
  const [inspect, setInspect] = useState("Click a bar, arc, tile, or name.");

  useEffect(() => {
    const saved = loadDraft();
    if (saved) setDraft(saved);
    setBooted(true);
  }, []);

  useEffect(() => {
    if (!booted) return;
    saveDraft(draft);
  }, [draft, booted]);

  useEffect(() => {
    if (PICTURES.some((item) => item.id === view)) setPicture(view as PictureId);
  }, [view]);

  const parsed = useMemo(() => parseDraft(draft), [draft]);
  const activeError = parsed.errors[sheetKey] ?? null;
  const sheetMeta = SHEETS.find((item) => item.id === sheetKey) ?? SHEETS[0];

  const choose = (next: PictureId) => {
    setPicture(next);
    onView?.(next);
  };

  const replaceActive = (text: string) => {
    const bundle = splitBundle(text);
    if (bundle) {
      setDraft(bundle);
      return;
    }
    setDraft((current) => ({ ...current, [sheetKey]: text }));
  };

  return (
    <div className="grid min-w-0 gap-5">
      <section className="min-w-0 rounded-card border border-line bg-paper p-4">
        <div className="flex min-w-0 gap-2 overflow-x-auto">
          {SHEETS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={sheetKey === item.id}
              onClick={() => setSheetKey(item.id)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${
                sheetKey === item.id ? "border-ink bg-ink text-paper" : "border-line bg-parchment text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <label className="mt-3 block">
          <span className="sr-only">{sheetMeta.label} table</span>
          <textarea
            value={draft[sheetKey]}
            onChange={(event) => replaceActive(event.target.value)}
            spellCheck={false}
            aria-invalid={Boolean(activeError)}
            className={`h-52 w-full resize-y rounded-card border bg-parchment p-3 font-mono text-sm leading-relaxed text-ink ${
              activeError ? "border-oxblood" : "border-line"
            }`}
          />
        </label>
        <p className="mt-3 text-sm text-muted">
          {parsed.sheet.items.length} items · {parsed.sheet.links.length} links · {parsed.sheet.lines.length} lines
        </p>
        {activeError ? <p className="mt-1 text-sm text-oxblood">{activeError}</p> : null}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDraft(SAMPLE_DRAFT)}
            className="min-h-11 rounded-full border border-line bg-parchment px-4 text-sm"
          >
            Load the sample
          </button>
          <button
            type="button"
            onClick={() => setDraft((current) => ({ ...current, [sheetKey]: SHEET_HEADERS[sheetKey] }))}
            className="min-h-11 rounded-full border border-line bg-parchment px-4 text-sm"
          >
            Clear this sheet
          </button>
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-parchment px-4 text-sm">
            Open a file
            <input
              type="file"
              accept=".csv,.txt,.tsv,text/plain,text/tab-separated-values"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                void file.text().then((text) => replaceActive(text));
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => downloadSheet(draft)}
            className="min-h-11 rounded-full border border-line bg-parchment px-4 text-sm"
          >
            Download
          </button>
        </div>
      </section>

      <section className="min-w-0">
        <div className="flex min-w-0 gap-2 overflow-x-auto pb-1" aria-label="Pictures">
          {PICTURES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={picture === item.id}
              onClick={() => choose(item.id)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${
                picture === item.id ? "border-oxblood bg-oxblood text-paper" : "border-line bg-paper text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <UserPicture view={picture} sheet={parsed.sheet} onInspect={setInspect} />
        </div>
        <p className="mt-3 rounded-card border border-line bg-paper px-4 py-3 text-sm">{inspect}</p>
      </section>
    </div>
  );
}

function downloadSheet(draft: SheetDraft) {
  const blob = new Blob([bundleDraft(draft)], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "scriptorium-sheet.txt";
  link.click();
  URL.revokeObjectURL(url);
}
