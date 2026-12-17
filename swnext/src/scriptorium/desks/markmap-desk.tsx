import { useEffect, useRef, useState } from "react";

const SEED = `# Ruth
## Loyalty
- Ruth 1:16, whither thou goest
- Naomi's people and Naomi's God
## Redemption
- Boaz, a near kinsman
- Leviticus 25, the field
## The line
- Obed
- Jesse
- David
`;

export function MarkmapDesk({ initial = SEED, storageKey }: { initial?: string; storageKey?: string } = {}) {
  const host = useRef<SVGSVGElement>(null);
  const [source, setSource] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(!storageKey);

  useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setSource(saved);
    } catch {
      /* keep the passage outline */
    }
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!storageKey || !ready) return;
    localStorage.setItem(storageKey, source);
  }, [storageKey, source, ready]);

  useEffect(() => {
    const svg = host.current;
    if (!svg) return;
    let alive = true;
    let map: { destroy: () => void } | null = null;

    const draw = async () => {
      const [{ Transformer }, { Markmap }] = await Promise.all([
        import("markmap-lib"),
        import("markmap-view"),
      ]);
      if (!alive || !host.current) return;
      const { root } = new Transformer().transform(source);
      host.current.replaceChildren();
      map = Markmap.create(host.current, { autoFit: true, duration: 200 }, root);
    };

    void draw().catch((err: unknown) => {
      if (alive) setError(err instanceof Error ? err.message : "The map did not open.");
    });

    return () => {
      alive = false;
      map?.destroy();
    };
  }, [source]);

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-[18rem_1fr]">
      <label className="block text-sm">
        <span className="sr-only">Markdown outline</span>
        <textarea
          value={source}
          onChange={(event) => setSource(event.target.value)}
          spellCheck={false}
          className="h-80 w-full resize-y rounded-card border border-line bg-paper p-3 font-sans text-sm leading-relaxed text-ink"
        />
      </label>
      <div className="min-w-0 rounded-card border border-line bg-paper p-2">
        <svg ref={host} className="h-[28rem] w-full" role="img" aria-label="Mind map of the outline" />
        {error ? <p className="p-2 text-sm text-oxblood">{error}</p> : null}
      </div>
    </div>
  );
}
