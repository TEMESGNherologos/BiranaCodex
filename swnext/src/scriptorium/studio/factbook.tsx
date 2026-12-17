import { lookupFact, type FactLink } from "@/scriptorium/data/corpus";

export function Factbook({
  sel,
  onPick,
  onOpen,
  onClose,
}: {
  sel: string;
  onPick: (sel: string) => void;
  onOpen: (bench: string, sel?: string) => void;
  onClose: () => void;
}) {
  const fact = lookupFact(sel);

  return (
    <aside className="rounded-card border border-line bg-paper p-4 lg:sticky lg:top-4 lg:self-start">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs tracking-wide text-brass">{fact?.kicker ?? "Factbook"}</p>
        <button type="button" onClick={onClose} className="min-h-11 shrink-0 px-2 text-sm text-muted">
          Close
        </button>
      </div>
      {fact ? (
        <>
          <h2 className="font-display text-2xl leading-tight">{fact.title}</h2>
          {fact.ref ? <p className="mt-1 text-sm text-brass">{fact.ref}</p> : null}
          <p className="mt-3 text-sm leading-relaxed">{fact.body}</p>
          {fact.quote ? (
            <blockquote className="mt-3 border-l-2 border-oxblood pl-3 text-sm leading-relaxed">{fact.quote}</blockquote>
          ) : null}
          {fact.links.length ? (
            <ul className="mt-4 flex flex-col gap-2">
              {fact.links.map((link) => (
                <li key={`${link.label}-${link.sel ?? ""}-${link.bench ?? ""}`}>
                  <FactButton link={link} onPick={onPick} onOpen={onOpen} />
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : (
        <p className="mt-2 text-sm text-muted">That mark is not in the desk.</p>
      )}
    </aside>
  );
}

function FactButton({
  link,
  onPick,
  onOpen,
}: {
  link: FactLink;
  onPick: (sel: string) => void;
  onOpen: (bench: string, sel?: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        if (link.bench) onOpen(link.bench, link.sel);
        else if (link.sel) onPick(link.sel);
      }}
      className="min-h-11 w-full rounded-full border border-line px-3 text-left text-sm hover:border-brass"
    >
      {link.label}
    </button>
  );
}
