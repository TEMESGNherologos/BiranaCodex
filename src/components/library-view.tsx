import { useMemo, useState } from "react";
import { useStudy } from "@/lib/study-store";

const ITEMS = [
  { id: "kjv", type: "Bible", title: "King James Version", detail: "Public-domain English Bible. Paragraph or verse layout, with words of Christ marked.", spine: "KJV" },
  { id: "jfb", type: "Commentary", title: "Jamieson–Fausset–Brown, abridged", detail: "Short notes on key passages. Open a verse in the Bible and the note follows.", spine: "JFB" },
  { id: "easton", type: "Dictionary", title: "Easton’s Bible Dictionary", detail: "1897 dictionary articles, abridged inside Factbook entries.", spine: "EBD" },
  { id: "factbook", type: "Encyclopedia", title: "Factbook", detail: "People, doctrines, places, and themes linked to passages.", spine: "FB" },
  { id: "guides", type: "Study guide", title: "Guided readings", detail: "Life of Christ, psalms for weary days, and the gospel in Romans.", spine: "GS" },
];

export function LibraryView() {
  const [filter, setFilter] = useState("All");
  const [q, setQ] = useState("");
  const openBible = useStudy((s) => s.openBible);
  const openCommentary = useStudy((s) => s.openCommentary);
  const openDictionary = useStudy((s) => s.openDictionary);
  const openTopic = useStudy((s) => s.openTopic);
  const setSection = useStudy((s) => s.setSection);
  const types = ["All", "Bible", "Commentary", "Dictionary", "Encyclopedia", "Study guide"];
  const items = useMemo(
    () =>
      ITEMS.filter((item) => (filter === "All" || item.type === filter) && `${item.title} ${item.detail}`.toLowerCase().includes(q.toLowerCase())),
    [filter, q],
  );

  function open(id: string) {
    if (id === "kjv") openBible();
    else if (id === "jfb") openCommentary();
    else if (id === "easton") openDictionary();
    else if (id === "factbook") openTopic("jesus-christ");
    else setSection("guided");
  }

  return (
    <div className="scroll flex-1">
      <div className="mx-auto max-w-5xl px-4 py-6 md:px-8">
        <p className="section-kicker">Library</p>
        <h1 className="mt-1 text-3xl font-semibold text-navy">Your books</h1>
        <p className="mt-1 text-muted">Five resources are on this shelf. Open any of them in the workspace.</p>
        <input className="field mt-4 max-w-md" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title" aria-label="Filter library" />
        <div className="mt-3 flex flex-wrap gap-2">
          {types.map((type) => (
            <button key={type} className="chip" data-active={filter === type} onClick={() => setFilter(type)}>
              {type}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <button key={item.id} className="card flex gap-3 p-4 text-left" onClick={() => open(item.id)}>
              <span className="spine h-24">{item.spine}</span>
              <span>
                <span className="text-xs font-bold tracking-wide text-muted uppercase">{item.type}</span>
                <span className="mt-1 block text-lg font-semibold text-navy">{item.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{item.detail}</span>
              </span>
            </button>
          ))}
          {items.length === 0 && <p className="text-muted">Nothing in the library matches that filter.</p>}
        </div>
      </div>
    </div>
  );
}
