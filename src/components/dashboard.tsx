import { useEffect, useState } from "react";
import { BookOpen, Bookmark, Compass, Search, Sparkles } from "lucide-react";
import { devotionalFor, type Devotional } from "@/data/guides";
import { GUIDES } from "@/data/guides";
import { topicById } from "@/data/factbook";
import { parseRef, formatRef } from "@/lib/refs";
import { bookById } from "@/data/books";
import { useStudy } from "@/lib/study-store";
import { useBibleData } from "@/lib/use-bible";

export function Dashboard() {
  const readerName = useStudy((s) => s.readerName);
  const ref = useStudy((s) => s.ref);
  const goToRef = useStudy((s) => s.goToRef);
  const openTopic = useStudy((s) => s.openTopic);
  const setSection = useStudy((s) => s.setSection);
  const guideDone = useStudy((s) => s.guideDone);
  const marks = useStudy((s) => s.marks);
  const patch = useStudy((s) => s.patch);
  const { data } = useBibleData();
  const [hello, setHello] = useState("Welcome");
  const [day, setDay] = useState<Devotional | null>(null);
  useEffect(() => {
    const hour = new Date().getHours();
    setHello(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");
    setDay(devotionalFor());
  }, []);

  const book = bookById(ref.bookId);
  const verse = data?.books.find((b) => b.id === ref.bookId)?.chapters[ref.chapter - 1]?.[(ref.verse ?? 1) - 1];
  const jesus = topicById("jesus-christ");

  return (
    <div className="scroll flex-1">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 md:px-8">
        <header>
          <p className="section-kicker">Logos Bible Study</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-navy">
            {hello}
            {readerName ? `, ${readerName}` : ""}
          </h1>
          <p className="mt-1 max-w-xl text-muted">
            King James text, Factbook, and notes in one workspace. Pick up the passage you left, or open the article on Jesus Christ.
          </p>
        </header>

        <div className="grid gap-4 lg:grid-cols-5">
          <article className="card p-5 lg:col-span-3">
            <p className="section-kicker">Continue reading</p>
            <h2 className="mt-2 font-serif text-2xl text-navy">
              {book ? formatRef(ref.bookId, ref.chapter, ref.verse) : "Matthew 1:18"}
            </h2>
            <p className="scripture mt-3" data-scale="0">
              {verse || "The King James text is opening…"}
            </p>
            <button className="icon-btn mt-3 bg-navy text-white" onClick={() => goToRef(ref.bookId, ref.chapter, ref.verse)}>
              <BookOpen size={16} /> Open Bible
            </button>
          </article>
          <article className="card flex flex-col p-5 lg:col-span-2">
            <p className="section-kicker">Today</p>
            <h2 className="mt-2 text-xl font-semibold text-navy">{day?.title ?? "Today’s reading"}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{day?.body ?? "A short reading from the King James text."}</p>
            <button
              className="ref-link mt-3"
              onClick={() => {
                if (!day) return;
                const parsed = parseRef(day.ref);
                if (!parsed) return;
                goToRef(parsed.bookId, parsed.chapter, parsed.verseStart);
                patch({ devotional: true });
              }}
            >
              {day?.ref ?? "Open"}
            </button>
          </article>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Search", icon: Search, run: () => setSection("search") },
            { label: "Factbook", icon: Bookmark, run: () => openTopic("jesus-christ") },
            { label: "Assistant", icon: Sparkles, run: () => setSection("assistant") },
            { label: "Guided study", icon: Compass, run: () => setSection("guided") },
          ].map((item) => (
            <button key={item.label} className="card flex items-center gap-3 px-3 py-3 text-left font-semibold" onClick={item.run}>
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-chip text-primary-deep">
                <item.icon size={18} />
              </span>
              {item.label}
            </button>
          ))}
        </div>

        {jesus && (
          <article className="card p-5">
            <p className="section-kicker">Factbook</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-navy">{jesus.title}</h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{jesus.summary}</p>
              </div>
              <button className="icon-btn bg-primary-deep text-white" onClick={() => openTopic(jesus.id)}>
                Open article
              </button>
            </div>
            <ul className="mt-4 grid gap-2 md:grid-cols-2">
              {jesus.questions.slice(0, 4).map((item) => (
                <li key={item.q} className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
                  {item.q}
                </li>
              ))}
            </ul>
          </article>
        )}

        <section>
          <h2 className="text-lg font-semibold text-navy">Marked verses</h2>
          {marks.length === 0 ? (
            <p className="mt-2 text-sm text-muted">Open the Bible and use the bookmark on a verse. Marks stay on this device.</p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {marks.slice(0, 12).map((key) => {
                const [bookId, chapter, verse] = key.split(":");
                return (
                  <button key={key} className="chip" onClick={() => goToRef(bookId, Number(chapter), Number(verse))}>
                    {formatRef(bookId, Number(chapter), Number(verse))}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold text-navy">From your library</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <Resource title="King James Version" kind="Bible" spine="KJV" body="The 1611 translation in public domain, with words of Christ set apart." onOpen={() => goToRef("mt", 1, 1)} />
            <Resource title="Factbook" kind="Encyclopedia" spine="FB" body="People, events, key passages, and public-domain notes, starting with Jesus Christ." onOpen={() => openTopic("jesus-christ")} />
            <Resource title="JFB, abridged" kind="Commentary" spine="JFB" body="Short study notes on key passages, in the vein of Jamieson, Fausset, and Brown." onOpen={() => useStudy.getState().openCommentary()} />
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-navy">Guided study</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {GUIDES.map((guide) => {
              const done = guideDone[guide.id]?.length ?? 0;
              return (
                <button key={guide.id} className="card p-4 text-left" onClick={() => setSection("guided")}>
                  <p className="font-semibold">{guide.title}</p>
                  <p className="mt-1 text-sm text-muted">{guide.blurb}</p>
                  <p className="mt-3 text-sm font-semibold text-primary-deep">
                    {done} of {guide.steps.length} readings
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function Resource({ title, kind, spine, body, onOpen }: { title: string; kind: string; spine: string; body: string; onOpen: () => void }) {
  return (
    <button className="card flex gap-3 p-4 text-left" onClick={onOpen}>
      <span className="spine h-20">{spine}</span>
      <span>
        <span className="text-xs font-bold tracking-wide text-muted uppercase">{kind}</span>
        <span className="mt-1 block font-semibold text-navy">{title}</span>
        <span className="mt-1 block text-sm leading-snug text-muted">{body}</span>
      </span>
    </button>
  );
}
