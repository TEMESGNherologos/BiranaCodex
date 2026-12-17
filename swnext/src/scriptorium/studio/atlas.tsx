import { APPS } from "@/scriptorium/data/apps";
import type { DomainId } from "@/scriptorium/data/catalog";
import { Mark } from "@/scriptorium/studio/marks";

const SEAL: Record<DomainId, string> = {
  statistics: "text-brass",
  networks: "text-oxblood",
  kinship: "text-olive",
  discourse: "text-ink",
  outlines: "text-oxblood",
  illustration: "text-olive",
  spatial: "text-brass",
};

export function Atlas({ onOpen }: { onOpen: (bench: string, tool: string) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {APPS.map((app) => (
        <li key={app.bench}>
          <button type="button" onClick={() => onOpen(app.bench, app.tool)} className="app-card">
            <span className={`app-seal ${SEAL[app.domain]}`}>
              <Mark id={app.mark} />
            </span>
            <span className="block font-display text-xl leading-tight text-ink">{app.title}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
