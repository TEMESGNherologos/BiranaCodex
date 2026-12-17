import { useEffect, useMemo, useRef, useState } from "react";
import { fetchPluginRelease, listMarketplace, type MarketPlugin } from "@/scriptorium/obsidian-host/market";
import { runMarketplacePlugin, type HostCommand } from "@/scriptorium/obsidian-host/shim";
import { Mark } from "@/scriptorium/studio/marks";

const FEATURED: MarketPlugin[] = [
  {
    id: "recent-files-obsidian",
    name: "Recent Files",
    author: "Tony Grosinger",
    description: "A list of notes you just opened. Starts on the three covenant notes in this vault.",
    repo: "tgrosinger/recent-files-obsidian",
  },
  {
    id: "verse-of-the-day",
    name: "Verse of the Day",
    author: "janisringli",
    description: "A command that asks for the day’s verse. If the source refuses the request, the notice says so.",
    repo: "janisringli/verse-of-the-day-for-obsidian",
  },
];

export function Marketplace() {
  const [query, setQuery] = useState("bible");
  const [catalog, setCatalog] = useState<MarketPlugin[] | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [hostError, setHostError] = useState<string | null>(null);
  const [installed, setInstalled] = useState<{ name: string; version: string; desktop: boolean } | null>(null);
  const [commands, setCommands] = useState<HostCommand[]>([]);
  const [note, setNote] = useState({ path: "", content: "" });
  const [notices, setNotices] = useState<string[]>([]);
  const viewRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let alive = true;
    listMarketplace()
      .then((rows) => {
        if (alive) setCatalog(rows);
      })
      .catch((err: unknown) => {
        if (alive) setCatalogError(err instanceof Error ? err.message : "The community list did not load.");
      });
    return () => {
      alive = false;
      stopRef.current?.();
    };
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = catalog ?? [];
    if (!q) return rows.slice(0, 12);
    return rows
      .filter((row) => `${row.name} ${row.id} ${row.author} ${row.description}`.toLowerCase().includes(q))
      .slice(0, 12);
  }, [catalog, query]);

  async function install(plugin: MarketPlugin) {
    const view = viewRef.current;
    const settings = settingsRef.current;
    if (!view || !settings) return;
    setBusy(plugin.id);
    setHostError(null);
    setNotices([]);
    try {
      stopRef.current?.();
      stopRef.current = null;
      view.replaceChildren();
      settings.replaceChildren();
      const bundle = await fetchPluginRelease({ data: { repo: plugin.repo } });
      const stop = await runMarketplacePlugin(bundle, {
        view,
        settings,
        onNote: (path, content) => setNote({ path, content }),
        onNotice: (message) => setNotices((current) => [message, ...current].slice(0, 4)),
        onCommands: setCommands,
      });
      stopRef.current = stop;
      setInstalled({
        name: bundle.manifest.name,
        version: bundle.manifest.version,
        desktop: Boolean(bundle.manifest.isDesktopOnly),
      });
    } catch (err) {
      setInstalled(null);
      setCommands([]);
      setHostError(err instanceof Error ? err.message : "That plugin did not start.");
    } finally {
      setBusy(null);
    }
  }

  async function runCommand(command: HostCommand) {
    setHostError(null);
    try {
      await command.run();
    } catch (err) {
      setHostError(err instanceof Error ? err.message : "That command failed.");
    }
  }

  return (
    <div className="grid gap-6">
      <section>
        <p className="text-xs tracking-wide text-brass">Try these first</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {FEATURED.map((plugin) => (
            <PluginCard key={plugin.id} plugin={plugin} busy={busy === plugin.id} onInstall={() => void install(plugin)} />
          ))}
        </ul>
      </section>
      <section>
        <label className="block text-xs tracking-wide text-brass" htmlFor="plugin-search">
          Community catalog
        </label>
        <input
          id="plugin-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, author, or description"
          className="mt-2 h-11 w-full rounded-card border border-line bg-paper px-3 text-sm text-ink"
        />
        {catalogError ? <p className="mt-2 text-sm text-oxblood">{catalogError}</p> : null}
        {!catalog && !catalogError ? <p className="mt-3 text-sm text-muted">Opening the official list…</p> : null}
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {results.map((plugin) => (
            <PluginCard key={plugin.id} plugin={plugin} busy={busy === plugin.id} onInstall={() => void install(plugin)} />
          ))}
        </ul>
        {catalog && results.length === 0 ? <p className="mt-3 text-sm text-muted">Nothing in the catalog matches that.</p> : null}
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-card border border-line bg-paper p-4">
          <p className="text-xs tracking-wide text-brass">Plugin view</p>
          <h3 className="font-display text-2xl leading-tight">{installed ? installed.name : "Nothing installed"}</h3>
          {installed ? (
            <p className="text-xs text-muted">
              {installed.version}
              {installed.desktop ? " · marked desktop-only" : ""}
            </p>
          ) : null}
          {hostError ? <p className="mt-2 text-sm text-oxblood">{hostError}</p> : null}
          {notices.length ? (
            <ul className="mt-2 grid gap-1">
              {notices.map((notice, index) => (
                <li key={`${notice}-${index}`} className="text-sm text-ink">
                  {notice}
                </li>
              ))}
            </ul>
          ) : null}
          {commands.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {commands.map((command) => (
                <button
                  key={command.id}
                  type="button"
                  onClick={() => void runCommand(command)}
                  className="min-h-11 rounded-full border border-oxblood px-4 text-sm text-oxblood"
                >
                  {command.name}
                </button>
              ))}
            </div>
          ) : null}
          <div ref={viewRef} className="obsidian-host mt-4 min-h-24" />
          {note.path ? (
            <label className="mt-4 block text-sm">
              <span className="text-xs text-brass">{note.path}</span>
              <textarea
                readOnly
                value={note.content}
                className="mt-1 h-28 w-full resize-y rounded-card border border-line bg-parchment p-3 text-sm leading-relaxed text-ink"
              />
            </label>
          ) : null}
        </div>
        <div className="rounded-card border border-line bg-paper p-4">
          <p className="text-xs tracking-wide text-brass">Settings</p>
          <div ref={settingsRef} className="obsidian-host mt-2" />
          {!installed ? <p className="text-sm text-muted">Settings for the installed plugin open in this column.</p> : null}
        </div>
      </section>
    </div>
  );
}

function PluginCard({ plugin, busy, onInstall }: { plugin: MarketPlugin; busy: boolean; onInstall: () => void }) {
  return (
    <li>
      <article className="flex h-full gap-3 rounded-card border border-line bg-paper p-3">
        <span className="app-seal text-oxblood">
          <Mark id="market" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg leading-tight">{plugin.name}</h3>
          <p className="text-xs text-muted">{plugin.author}</p>
          <p className="mt-1 line-clamp-2 text-sm leading-snug text-ink">{plugin.description}</p>
          <button
            type="button"
            disabled={busy}
            onClick={onInstall}
            className="mt-3 min-h-11 rounded-full border border-oxblood bg-oxblood px-4 text-sm text-paper disabled:opacity-60"
          >
            {busy ? "Installing…" : "Install"}
          </button>
        </div>
      </article>
    </li>
  );
}
