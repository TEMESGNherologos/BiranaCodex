import { useMemo, useState, type ReactNode } from "react";
import { ChevronLeft, Search } from "lucide-react";
import { TOPIC_GROUPS, TOPICS, topicById, type Topic } from "@/data/factbook";
import { parseRef, formatRef } from "@/lib/refs";
import { useStudy } from "@/lib/study-store";
import { useBibleData } from "@/lib/use-bible";
import type { BibleData } from "@/lib/bible";

export function FactbookView() {
  const topicId = useStudy((s) => s.topicId);
  const openTopic = useStudy((s) => s.openTopic);
  const topicBack = useStudy((s) => s.topicBack);
  const stack = useStudy((s) => s.topicStack);
  const goToRef = useStudy((s) => s.goToRef);
  const setAssistantSeed = useStudy((s) => s.setAssistantSeed);
  const { data } = useBibleData();
  const [q, setQ] = useState("");
  const [indexOpen, setIndexOpen] = useState(false);
  const [bucket, setBucket] = useState<"People" | "Places" | "Things">("People");
  const topic = topicById(topicId) ?? TOPICS[0];

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return TOPICS;
    return TOPICS.filter((item) =>
      `${item.title} ${item.kind} ${item.aliases.join(" ")} ${item.summary}`.toLowerCase().includes(needle),
    );
  }, [q]);

  function openRef(spec: string) {
    const ref = parseRef(spec);
    if (!ref) return;
    goToRef(ref.bookId, ref.chapter, ref.verseStart);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="toolbar">
        {stack.length > 0 && (
          <button className="icon-btn" onClick={topicBack} aria-label="Back">
            <ChevronLeft size={18} />
          </button>
        )}
        <button className="icon-btn" onClick={() => setIndexOpen((v) => !v)}>
          <Search size={16} /> Topics
        </button>
        <p className="truncate px-1 text-sm font-semibold text-navy">{topic.title}</p>
      </div>
      <div className="fact-layout min-h-0 flex-1">
        <aside className="fact-index" data-open={indexOpen ? "true" : "false"}>
          <div className="p-3">
            <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Factbook" aria-label="Search Factbook" />
          </div>
          <div className="scroll flex-1 px-2 pb-4">
            {TOPIC_GROUPS.map((group) => {
              const items = filtered.filter((item) => item.group === group);
              if (!items.length) return null;
              return (
                <div key={group} className="mb-3">
                  <p className="px-2 py-1 text-xs font-bold tracking-wide text-muted uppercase">{group}</p>
                  {items.map((item) => (
                    <button
                      key={item.id}
                      className="flex w-full flex-col rounded-md px-2 py-2 text-left"
                      data-active={item.id === topic.id}
                      onClick={() => {
                        openTopic(item.id);
                        setIndexOpen(false);
                      }}
                      style={{ background: item.id === topic.id ? "var(--color-chip)" : "transparent" }}
                    >
                      <span className="text-sm font-semibold">{item.title}</span>
                      <span className="text-xs text-muted">{item.kind}</span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </aside>
        <article className="scroll min-w-0 flex-1 px-4 py-5 md:px-8">
          <p className="section-kicker">{topic.kind}</p>
          <h1 className="mt-1 font-serif text-4xl text-navy" id="fact-top">{topic.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed">{topic.summary}</p>
          <Contents topic={topic} />
          {topic.roles.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {topic.roles.map((role) => (
                <span key={role} className="chip">{role}</span>
              ))}
            </div>
          )}

          {topic.questions.length > 0 && (
            <Section title="Questions to ask" id="fact-questions">
              <div className="flex flex-col gap-2">
                {topic.questions.map((item) => (
                  <details key={item.q} className="card px-3 py-2">
                    <summary className="cursor-pointer font-semibold">{item.q}</summary>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{item.a}</p>
                    <button className="ref-link mt-2 text-sm" onClick={() => setAssistantSeed(item.q)}>
                      Ask Study Assistant
                    </button>
                  </details>
                ))}
              </div>
              <p className="mt-2 text-xs text-faint">Answers are study notes. Check them against the passages.</p>
            </Section>
          )}

          {(topic.people.length > 0 || topic.places.length > 0 || topic.things.length > 0) && (
            <Section title="People, places, and things" id="fact-people">
              <div className="mb-3 flex gap-2">
                {(["People", "Places", "Things"] as const).map((name) => (
                  <button key={name} className="chip" data-active={bucket === name} onClick={() => setBucket(name)}>
                    {name}
                  </button>
                ))}
              </div>
              <LinkList
                items={bucket === "People" ? topic.people : bucket === "Places" ? topic.places : topic.things}
                onTopic={openTopic}
                onRef={openRef}
              />
            </Section>
          )}

          {topic.events.length > 0 && (
            <Section title="Biblical events" id="fact-events">
              <EventList items={topic.events} onRef={openRef} />
            </Section>
          )}
          {topic.speech.length > 0 && (
            <Section title="Reported speech" id="fact-speech">
              <EventList items={topic.speech} onRef={openRef} />
            </Section>
          )}
          {topic.passages.length > 0 && (
            <Section title="Key passages" id="fact-passages">
              <div className="flex flex-col gap-2">
                {topic.passages.map((spec) => (
                  <Passage key={spec} spec={spec} data={data} onOpen={() => openRef(spec)} />
                ))}
              </div>
              {topic.seeAlso.length > 0 && (
                <p className="mt-3 text-sm text-muted">
                  See also{" "}
                  {topic.seeAlso.map((spec, i) => (
                    <span key={spec}>
                      {i > 0 ? "; " : ""}
                      <button className="ref-link" onClick={() => openRef(spec)}>{spec}</button>
                    </span>
                  ))}
                </p>
              )}
            </Section>
          )}
          {topic.related.length > 0 && (
            <Section title="Related topics" id="fact-related">
              <div className="flex flex-wrap gap-2">
                {topic.related.map((id) => {
                  const item = topicById(id);
                  if (!item) return null;
                  return (
                    <button key={id} className="chip" onClick={() => openTopic(id)}>
                      {item.title}
                    </button>
                  );
                })}
              </div>
            </Section>
          )}
          {topic.dictionary.length > 0 && (
            <Section title="Dictionaries" id="fact-dictionary">
              {topic.dictionary.map((entry) => (
                <article key={entry.headword} className="card mb-3 p-4">
                  <p className="text-xs font-bold tracking-wide text-muted uppercase">{entry.source}</p>
                  <h3 className="mt-1 text-lg font-semibold">{entry.headword}</h3>
                  <p className="text-xs text-faint">{entry.cite}</p>
                  <p className="mt-2 text-sm leading-relaxed">{entry.body}</p>
                </article>
              ))}
            </Section>
          )}
          {topic.theology.length > 0 && (
            <Section title="Theologies" id="fact-theology">
              {topic.theology.map((entry) => (
                <article key={entry.heading} className="card mb-3 p-4">
                  <p className="text-xs font-bold tracking-wide text-muted uppercase">{entry.tradition}</p>
                  <h3 className="mt-1 font-semibold">{entry.heading}</h3>
                  <p className="text-sm text-muted">{entry.work} — {entry.author} ({entry.year})</p>
                  <p className="mt-2 text-sm leading-relaxed">{entry.body}</p>
                </article>
              ))}
            </Section>
          )}
          {topic.sermons.length > 0 && (
            <Section title="Sermons" id="fact-sermons">
              {topic.sermons.map((entry) => (
                <article key={entry.title} className="card mb-3 p-4">
                  <h3 className="font-semibold">{entry.title}</h3>
                  <p className="text-sm text-muted">{entry.preacher} ({entry.year})</p>
                  <p className="mt-2 text-sm leading-relaxed">{entry.body}</p>
                  <button className="ref-link mt-2 text-sm" onClick={() => openRef(entry.ref)}>{entry.ref}</button>
                </article>
              ))}
            </Section>
          )}
          <p className="mt-8 text-xs text-faint">
            In this library: King James Version, Easton (1897) abridged, and short notes after Jamieson–Fausset–Brown.
          </p>
        </article>
      </div>
    </div>
  );
}

function Contents({ topic }: { topic: Topic }) {
  const links = [
    topic.questions.length ? ["Questions", "fact-questions"] : null,
    topic.people.length || topic.places.length || topic.things.length ? ["People", "fact-people"] : null,
    topic.events.length ? ["Events", "fact-events"] : null,
    topic.speech.length ? ["Speech", "fact-speech"] : null,
    topic.passages.length ? ["Passages", "fact-passages"] : null,
    topic.dictionary.length ? ["Dictionary", "fact-dictionary"] : null,
    topic.theology.length ? ["Theology", "fact-theology"] : null,
    topic.sermons.length ? ["Sermons", "fact-sermons"] : null,
  ].filter((item): item is [string, string] => Boolean(item));
  if (!links.length) return null;

  function jump(id: string) {
    const el = document.getElementById(id);
    const scroller = el?.closest(".scroll");
    if (!el || !(scroller instanceof HTMLElement)) return;
    const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 12;
    scroller.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  return (
    <nav className="strip mt-3 flex gap-1.5 overflow-x-auto" aria-label="Article contents">
      {links.map(([label, id]) => (
        <button key={id} type="button" className="chip" onClick={() => jump(id)}>
          {label}
        </button>
      ))}
    </nav>
  );
}

function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section className="mt-8" id={id}>
      <h2 className="mb-3 text-lg font-semibold text-navy">{title}</h2>
      {children}
    </section>
  );
}

function LinkList({
  items,
  onTopic,
  onRef,
}: {
  items: Topic["people"];
  onTopic: (id: string) => void;
  onRef: (spec: string) => void;
}) {
  if (!items.length) return <p className="text-sm text-muted">Nothing filed under this heading.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item.title} className="card flex items-center justify-between gap-3 px-3 py-2">
          <div>
            {item.topicId ? (
              <button className="ref-link" onClick={() => onTopic(item.topicId!)}>{item.title}</button>
            ) : (
              <p className="font-semibold">{item.title}</p>
            )}
            <p className="text-sm text-muted">{item.note}</p>
          </div>
          {item.ref && (
            <button className="chip" onClick={() => onRef(item.ref!)}>{item.ref}</button>
          )}
        </li>
      ))}
    </ul>
  );
}

function EventList({ items, onRef }: { items: Topic["events"]; onRef: (spec: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <article key={item.title} className="card p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-semibold">{item.title}</h3>
            <span className="text-xs font-bold tracking-wide text-primary-deep uppercase">{item.kind}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed">{item.body}</p>
          <button className="ref-link mt-2 text-sm" onClick={() => onRef(item.ref)}>{item.ref}</button>
        </article>
      ))}
    </div>
  );
}

function Passage({ spec, data, onOpen }: { spec: string; data: BibleData | null; onOpen: () => void }) {
  const ref = parseRef(spec);
  let excerpt = "";
  if (ref && data) {
    const chapter = data.books.find((b) => b.id === ref.bookId)?.chapters[ref.chapter - 1] ?? [];
    const start = (ref.verseStart ?? 1) - 1;
    const end = ref.verseEnd ?? ref.verseStart ?? start + 1;
    excerpt = chapter.slice(start, Math.min(chapter.length, end)).join(" ");
  }
  return (
    <button className="card p-3 text-left" onClick={onOpen}>
      <span className="text-sm font-bold text-primary-deep">{ref ? formatRef(ref.bookId, ref.chapter, ref.verseStart, ref.verseEnd) : spec}</span>
      <span className="scripture mt-1 block text-sm" data-scale="0">
        {excerpt || "Open this passage in the Bible."}
      </span>
    </button>
  );
}
