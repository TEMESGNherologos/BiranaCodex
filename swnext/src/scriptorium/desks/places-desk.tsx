import { useEffect, useRef, useState } from "react";

type Stop = { name: string; lat: number; lng: number; note: string };

const JOURNEYS: Record<string, { label: string; stops: Stop[] }> = {
  abraham: {
    label: "Abraham",
    stops: [
      { name: "Ur", lat: 30.96, lng: 46.1, note: "Genesis 11:31. He leaves his country." },
      { name: "Haran", lat: 36.86, lng: 39.03, note: "Genesis 12:4. The household sets out." },
      { name: "Shechem", lat: 32.21, lng: 35.28, note: "Genesis 12:6. The oak of Moreh." },
      { name: "Bethel", lat: 31.93, lng: 35.22, note: "Genesis 12:8. He builds an altar." },
      { name: "Egypt", lat: 30.6, lng: 31.2, note: "Genesis 12:10. A famine sends them down." },
      { name: "Hebron", lat: 31.53, lng: 35.1, note: "Genesis 13:18. The oaks of Mamre." },
    ],
  },
  paul: {
    label: "Paul",
    stops: [
      { name: "Antioch", lat: 36.2, lng: 36.16, note: "Acts 13:1. The church sends them." },
      { name: "Philippi", lat: 41.01, lng: 24.29, note: "Acts 16:12. Lydia and the jailer." },
      { name: "Thessalonica", lat: 40.64, lng: 22.94, note: "Acts 17:1. Three sabbaths in the synagogue." },
      { name: "Athens", lat: 37.97, lng: 23.73, note: "Acts 17:22. The Areopagus." },
      { name: "Corinth", lat: 37.91, lng: 22.88, note: "Acts 18:1. A year and six months." },
      { name: "Ephesus", lat: 37.94, lng: 27.34, note: "Acts 19:1. The hall of Tyrannus." },
      { name: "Jerusalem", lat: 31.78, lng: 35.23, note: "Acts 21:17. He goes up to the feast." },
    ],
  },
};

export function PlacesDesk() {
  const host = useRef<HTMLDivElement>(null);
  const [journey, setJourney] = useState<keyof typeof JOURNEYS>("abraham");
  const [picked, setPicked] = useState<Stop | null>(JOURNEYS.abraham.stops[0]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let map: { remove: () => void } | null = null;

    const open = async () => {
      const mod = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (!alive || !host.current) return;
      const L = mod.default && "map" in mod.default ? mod.default : mod;
      host.current.replaceChildren();
      const view = L.map(host.current, { scrollWheelZoom: false }).setView([32, 35], 5);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 12,
      }).addTo(view);
      const stops = JOURNEYS[journey].stops;
      const line = L.polyline(
        stops.map((stop) => [stop.lat, stop.lng]),
        { color: "#7a2e2a", weight: 3 },
      ).addTo(view);
      for (const stop of stops) {
        L.circleMarker([stop.lat, stop.lng], {
          radius: 7,
          color: "#7a2e2a",
          fillColor: "#faf7f1",
          fillOpacity: 1,
          weight: 2,
        })
          .addTo(view)
          .on("click", () => setPicked(stop));
      }
      view.fitBounds(line.getBounds(), { padding: [24, 24] });
      map = view;
    };

    void open().catch((err: unknown) => {
      if (alive) setError(err instanceof Error ? err.message : "The map did not open.");
    });

    return () => {
      alive = false;
      map?.remove();
    };
  }, [journey]);

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-[1fr_16rem]">
      <div>
        <div className="mb-3 flex gap-2">
          {(Object.keys(JOURNEYS) as (keyof typeof JOURNEYS)[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={journey === id}
              onClick={() => {
                setJourney(id);
                setPicked(JOURNEYS[id].stops[0]);
              }}
              className={`min-h-11 rounded-full border px-4 text-sm ${
                journey === id ? "border-oxblood bg-oxblood text-paper" : "border-line bg-paper text-ink"
              }`}
            >
              {JOURNEYS[id].label}
            </button>
          ))}
        </div>
        <div ref={host} className="places-map overflow-hidden rounded-card border border-line" />
        {error ? <p className="mt-2 text-sm text-oxblood">{error}</p> : null}
        <p className="mt-2 text-xs text-muted">© OpenStreetMap contributors</p>
      </div>
      <aside className="rounded-card border border-line bg-paper p-4">
        <p className="text-xs text-brass">{picked?.name}</p>
        <p className="mt-1 text-sm leading-relaxed">{picked?.note}</p>
        <ul className="mt-4 grid gap-1">
          {JOURNEYS[journey].stops.map((stop) => (
            <li key={stop.name}>
              <button
                type="button"
                onClick={() => setPicked(stop)}
                className={`min-h-11 w-full rounded-full px-3 text-left text-sm ${
                  picked?.name === stop.name ? "bg-oxblood-soft text-oxblood" : "text-ink"
                }`}
              >
                {stop.name}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
