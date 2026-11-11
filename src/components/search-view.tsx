import { useEffect, useState } from "react";
import { isPreciseQuery, searchTopics, searchVerses, type VerseHit } from "@/lib/search";
import { useBibleData } from "@/lib/use-bible";
import { useStudy, type Note } from "@/lib/study-store";
import { formatRef } from "@/lib/refs";

const TIPS = [
  { title: "Both words", body: "Type love neighbor to find verses that contain both." },
  { title: "Either word", body: "love OR neighbor" },
  { title: "A phrase", body: "Put exact words in quotes: \"son of man\"." },
  { title: "Not", body: "Christ NOT Jesus keeps the first word and drops the second." },
  { title: "Order", body: "Christ BEFORE Jesus requires that order inside the verse." },
  { title: "Near", body: "grace NEAR faith keeps verses where both words appear." },
  { title: "Wildcard", body: "Christ* matches Christ and Christian." },
  { title: "A reference", body: "John 3:16 or bible:\"John 3\" opens that passage." },
];

export function SearchView() {
  const query = useStudy((s) => s.searchQuery);
  const setSearchQuery = useStudy((s) => s.setSearchQuery);
  const goToRef = useStudy((s) => s.goToRef);
  const openTopic = useStudy((s) => s.openTopic);
  const notes = useStudy((s) => s.notes);
  const { data, error } = useBibleData();
  const [scope, setScope] = useState<"All" | "Bible" | "Factbook" | "Notes">("All");
  const [draft, setDraft] = useState(query);
  const [hits, setHits] = useState<VerseHit[]>([]);

  useEffect(() => {
    setDraft(query);
  }, [query]);

  useEffect(() => {
    if (!data || !query.trim() || (scope !== "All" && scope !== "Bible")) {
      setHits([]);
      return;
    }
    const handle = window.setTimeout(() => setHits(searchVerses(data, query, 40)), 80);
    return () => window.clearTimeout(handle);
  }, [data, query, scope]);

  const topics = query.trim() && (scope === "All" || scope === "Factbook") ? searchTopics(query) : [];
  const noteHits = query.trim() && (scope === "All" || scope === "Notes") ? filterNotes(notes, query) : [];
  const precise = isPreciseQuery(query);
  const empty = !query.trim();

  return (
    <div className="scroll flex-1">
      <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
        <p className="section-kicker">Search</p>
        <h1 className="mt-1 text-3xl font-semibold text-navy">Search</h1>
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            setSearchQuery(draft);
          }}
        >
          <input
            className="field text-lg"
            value={draft}
            onChange={(e) => {
              const next = e.target.value;
              setDraft(next);
              setSearchQuery(next);
            }}
            placeholder="Words, a phrase, or a reference"
            aria-label="Search"
            autoFocus
          />
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["All", "Bible", "Factbook", "Notes"] as const).map((item) => (
            <button key={item} className="chip" data-active={scope === item} onClick={() => setScope(item)}>
              {item}
            </button>
          ))}
        </div>
        {error && <p className="mt-3 text-sm text-christ">{error}</p>}
        {precise && query && (
          <p className="mt-3 text-sm text-muted">Using precise search because the query uses operators or a Bible reference.</p>
        )}
        {empty ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {TIPS.map((tip) => (
              <button key={tip.title} className="card p-4 text-left" onClick={() => { setDraft(example(tip.title)); setSearchQuery(example(tip.title)); }}>
                <p className="font-semibold">{tip.title}</p>
                <p className="mt-1 text-sm text-muted">{tip.body}</p>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-4">
            {!data && (scope === "All" || scope === "Bible") && <p className="text-sm text-muted">Opening the Bible index…</p>}
            {topics.length > 0 && (
              <section>
                <h2 className="section-kicker">Factbook</h2>
                <ul className="mt-2 flex flex-col gap-2">
                  {topics.map((topic) => (
                    <li key={topic.id}>
                      <button className="card w-full p-3 text-left" onClick={() => openTopic(topic.id)}>
                        <span className="text-xs font-bold tracking-wide text-muted uppercase">{topic.kind}</span>
                        <span className="mt-1 block font-semibold text-navy">{topic.title}</span>
                        <span className="mt-1 block text-sm text-muted">{topic.summary}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {hits.length > 0 && (
              <section>
                <h2 className="section-kicker">Bible · {hits.length} verses</h2>
                <ul className="mt-2 flex flex-col gap-2">
                  {hits.map((hit) => (
                    <li key={`${hit.bookId}-${hit.chapter}-${hit.verse}`}>
                      <button className="card w-full p-3 text-left" onClick={() => goToRef(hit.bookId, hit.chapter, hit.verse)}>
                        <span className="text-sm font-bold text-primary-deep">{hit.ref}</span>
                        <span className="scripture mt-1 block" data-scale="0">
                          <Mark text={hit.text} query={query} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {noteHits.length > 0 && (
              <section>
                <h2 className="section-kicker">Notes</h2>
                <ul className="mt-2 flex flex-col gap-2">
                  {noteHits.map((note) => (
                    <li key={note.id}>
                      <button className="card w-full p-3 text-left" onClick={() => goToRef(note.bookId, note.chapter, note.verse)}>
                        <span className="text-sm font-bold text-primary-deep">{formatRef(note.bookId, note.chapter, note.verse)}</span>
                        <span className="mt-1 block text-sm">{note.body}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {data && hits.length === 0 && topics.length === 0 && noteHits.length === 0 && (
              <p className="text-muted">No matches. Try a reference like John 14:6, or fewer words.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function example(title: string) {
  if (title === "Either word") return "love OR neighbor";
  if (title === "A phrase") return "\"son of man\"";
  if (title === "Not") return "Christ NOT Jesus";
  if (title === "Order") return "grace BEFORE faith";
  if (title === "Near") return "grace NEAR faith";
  if (title === "Wildcard") return "Christ*";
  if (title === "A reference") return "John 3:16";
  return "love neighbor";
}

function filterNotes(notes: Note[], query: string) {
  const q = query.toLowerCase();
  return notes.filter((note) => note.body.toLowerCase().includes(q) || formatRef(note.bookId, note.chapter, note.verse).toLowerCase().includes(q)).slice(0, 20);
}

function Mark({ text, query }: { text: string; query: string }) {
  const terms = query
    .replace(/bible:\s*"?[^"]+"?/gi, " ")
    .replace(/["*]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !/^(or|and|not|before|after|near|within)$/i.test(word));
  if (!terms.length) return <>{text}</>;
  const re = new RegExp(`(${terms.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "ig");
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, index) =>
        terms.some((word) => word.toLowerCase() === part.toLowerCase()) ? <mark key={index}>{part}</mark> : <span key={index}>{part}</span>,
      )}
    </>
  );
}
