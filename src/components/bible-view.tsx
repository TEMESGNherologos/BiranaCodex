import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  AlignLeft,
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Copy,
  Highlighter,
  History,
  List,
  StickyNote,
  Type,
  Sparkles,
  X,
} from "lucide-react";
import { BOOKS, bookById } from "@/data/books";
import { isWordsOfChrist } from "@/data/red-letter";
import { noteFor } from "@/data/commentary";
import { devotionalFor } from "@/data/guides";
import { topicsForPassage } from "@/data/factbook";
import { pericopeAt, pericopesInChapter } from "@/data/pericopes";
import { crossRefs } from "@/data/crossrefs";
import { formatRef, parseRef } from "@/lib/refs";
import { verseText } from "@/lib/bible";
import { useStudy } from "@/lib/study-store";
import { useBibleData } from "@/lib/use-bible";

export function BibleView() {
  const ref = useStudy((s) => s.ref);
  const goToRef = useStudy((s) => s.goToRef);
  const historyBack = useStudy((s) => s.historyBack);
  const historyForward = useStudy((s) => s.historyForward);
  const histIndex = useStudy((s) => s.histIndex);
  const history = useStudy((s) => s.history);
  const redLetters = useStudy((s) => s.redLetters);
  const flow = useStudy((s) => s.flow);
  const fontScale = useStudy((s) => s.fontScale);
  const patch = useStudy((s) => s.patch);
  const showTitle = useStudy((s) => s.showTitle);
  const devotional = useStudy((s) => s.devotional);
  const addNote = useStudy((s) => s.addNote);
  const marks = useStudy((s) => s.marks);
  const toggleMark = useStudy((s) => s.toggleMark);
  const openTopic = useStudy((s) => s.openTopic);
  const setAssistantSeed = useStudy((s) => s.setAssistantSeed);
  const { data, error } = useBibleData();
  const [picker, setPicker] = useState<"closed" | "book" | "chapter">("closed");
  const [formatOpen, setFormatOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [bookQuery, setBookQuery] = useState("");

  const book = bookById(ref.bookId);
  const chapterText = data?.books.find((b) => b.id === ref.bookId)?.chapters[ref.chapter - 1] ?? [];

  useEffect(() => {
    if (!ref.verse || !data) return;
    const el = document.getElementById(`verse-${ref.bookId}-${ref.chapter}-${ref.verse}`);
    const scroller = el?.closest(".scroll");
    if (!el || !(scroller instanceof HTMLElement)) return;
    const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    scroller.scrollTo({ top: Math.max(0, top - scroller.clientHeight * 0.28) });
  }, [ref.bookId, ref.chapter, ref.verse, data]);

  const related = useMemo(
    () => (ref.verse ? topicsForPassage(ref.bookId, ref.chapter, ref.verse) : []),
    [ref],
  );
  const note = ref.verse ? noteFor(ref.bookId, ref.chapter, ref.verse) : undefined;
  const day = devotionalFor();
  const sections = pericopesInChapter(ref.bookId, ref.chapter);
  const linked = useMemo(() => {
    if (!data || !ref.verse) return [];
    return crossRefs(ref.bookId, ref.chapter, ref.verse).flatMap((spec) => {
      const parsed = parseRef(spec);
      if (!parsed?.verseStart) return [];
      const text = verseText(data, parsed.bookId, parsed.chapter, parsed.verseStart);
      if (!text) return [];
      return [{ spec, bookId: parsed.bookId, chapter: parsed.chapter, verse: parsed.verseStart, text }];
    });
  }, [data, ref]);

  function select(verse: number) {
    goToRef(ref.bookId, ref.chapter, verse);
  }

  async function copyVerse() {
    const verse = ref.verse ?? 1;
    const text = chapterText[verse - 1];
    if (!text) return;
    const line = `${formatRef(ref.bookId, ref.chapter, verse)} (KJV) ${text}`;
    try {
      await navigator.clipboard.writeText(line);
      toast("Copied verse");
    } catch {
      toast("Could not copy");
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="toolbar">
        <button className="icon-btn" aria-label="Title page" onClick={() => patch({ showTitle: true })}>
          <BookOpen size={18} />
        </button>
        <button className="icon-btn" aria-label="Back" disabled={histIndex <= 0} onClick={historyBack}>
          <History size={18} />
        </button>
        <button className="icon-btn" aria-label="Forward" disabled={histIndex >= history.length - 1} onClick={historyForward}>
          <ChevronRight size={18} />
        </button>
        <button className="icon-btn" data-active={formatOpen} aria-label="Formatting" onClick={() => setFormatOpen((v) => !v)}>
          <Type size={18} />
        </button>
        <button className="icon-btn" data-active={flow === "verses"} aria-label="Verse layout" onClick={() => patch({ flow: flow === "verses" ? "paragraph" : "verses" })}>
          <AlignLeft size={18} />
        </button>
        <button className="icon-btn" data-active={redLetters} aria-label="Words of Christ" onClick={() => patch({ redLetters: !redLetters })}>
          <Highlighter size={18} />
        </button>
        <button
          className="icon-btn"
          data-active={ref.verse ? marks.includes(`${ref.bookId}:${ref.chapter}:${ref.verse}`) : false}
          aria-label="Mark verse"
          onClick={toggleMark}
        >
          <Bookmark size={18} />
        </button>
        <button className="icon-btn" aria-label="Contents" onClick={() => setPicker("book")}>
          <List size={18} />
        </button>
        <button className="icon-btn" aria-label="Copy verse" onClick={() => void copyVerse()}>
          <Copy size={18} />
        </button>
        <button className="icon-btn" data-active={noteOpen} aria-label="Note" onClick={() => setNoteOpen((v) => !v)}>
          <StickyNote size={18} />
        </button>
      </div>
      {formatOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
          <span className="text-xs font-bold tracking-wide text-muted uppercase">Text</span>
          {([0, 1, 2] as const).map((size) => (
            <button key={size} className="chip" data-active={fontScale === size} onClick={() => patch({ fontScale: size })}>
              {size === 0 ? "Small" : size === 1 ? "Reading" : "Large"}
            </button>
          ))}
          <button className="chip" data-active={redLetters} onClick={() => patch({ redLetters: !redLetters })}>
            Words of Christ
          </button>
        </div>
      )}
      <div className="flex items-center gap-1 border-b border-border px-1">
        <button className="icon-btn slim" aria-label="Previous chapter" disabled={ref.chapter <= 1} onClick={() => goToRef(ref.bookId, ref.chapter - 1, 1)}>
          <ChevronLeft size={16} />
        </button>
        <button className="min-h-8 flex-1 text-center text-sm font-semibold text-navy" onClick={() => setPicker("book")}>
          {book ? `${book.name} ${ref.chapter}${ref.verse ? `:${ref.verse}` : ""}` : "Choose a book"}
        </button>
        <button
          className="icon-btn slim"
          aria-label="Next chapter"
          disabled={!book || ref.chapter >= book.chapters}
          onClick={() => goToRef(ref.bookId, ref.chapter + 1, 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      {sections.length > 0 && (
        <div className="strip flex gap-1.5 overflow-x-auto border-b border-border px-2 py-1">
          {sections.map((head, index) => {
            const next = sections[index + 1]?.verse ?? 999;
            const active = (ref.verse ?? 1) >= head.verse && (ref.verse ?? 1) < next;
            return (
              <button key={head.verse} className="chip" data-active={active} onClick={() => goToRef(ref.bookId, ref.chapter, head.verse)}>
                {head.title}
              </button>
            );
          })}
        </div>
      )}
      {devotional && (
        <div className="border-b border-border bg-chip px-4 py-3 text-sm">
          <p className="font-semibold text-navy">{day.title}</p>
          <p className="mt-1 text-muted">{day.body}</p>
        </div>
      )}
      <div className="scroll flex-1 px-4 py-4 md:px-8">
        {showTitle ? (
          <TitlePage onRead={() => { patch({ showTitle: false }); goToRef("gn", 1, 1); }} />
        ) : error ? (
          <p className="text-sm text-christ">{error}</p>
        ) : !data ? (
          <p className="text-muted">Opening the King James Version…</p>
        ) : (
          <article className="scripture mx-auto max-w-2xl" data-scale={fontScale}>
            <p className="section-kicker">King James Version</p>
            <h1 className="mt-1 mb-4 font-serif text-3xl font-semibold text-navy">
              {book?.name} {ref.chapter}
            </h1>
            {flow === "verses" ? (
              <div className="flex flex-col gap-3">
                {chapterText.map((text, index) => {
                  const verse = index + 1;
                  return (
                    <VerseLine
                      key={index}
                      bookId={ref.bookId}
                      chapter={ref.chapter}
                      verse={verse}
                      text={text}
                      selected={ref.verse === verse}
                      marked={marks.includes(`${ref.bookId}:${ref.chapter}:${verse}`)}
                      heading={pericopeAt(ref.bookId, ref.chapter, verse)}
                      red={redLetters}
                      onSelect={select}
                    />
                  );
                })}
              </div>
            ) : (
              <p>
                {chapterText.map((text, index) => {
                  const verse = index + 1;
                  return (
                    <VerseLine
                      key={index}
                      bookId={ref.bookId}
                      chapter={ref.chapter}
                      verse={verse}
                      text={text}
                      selected={ref.verse === verse}
                      marked={marks.includes(`${ref.bookId}:${ref.chapter}:${verse}`)}
                      heading={pericopeAt(ref.bookId, ref.chapter, verse)}
                      red={redLetters}
                      onSelect={select}
                      inline
                    />
                  );
                })}
              </p>
            )}
          </article>
        )}
      </div>
      {ref.verse && !showTitle && (
        <div className="strip flex items-center gap-1.5 overflow-x-auto border-t border-border bg-surface-2 px-2 py-1">
          <span className="shrink-0 text-xs font-bold text-navy">{formatRef(ref.bookId, ref.chapter, ref.verse)}</span>
          {note ? <span className="max-w-48 shrink-0 truncate text-xs text-muted">{note.heading}</span> : null}
          <button
            className="chip shrink-0 gap-1"
            onClick={() => {
              const text = chapterText[(ref.verse ?? 1) - 1] ?? "";
              setAssistantSeed(
                `Explain ${formatRef(ref.bookId, ref.chapter, ref.verse)} in the King James Version. The verse says: “${text}”`,
              );
            }}
          >
            <Sparkles size={12} /> Ask
          </button>
          {linked.map((item) => (
            <button key={item.spec} className="chip shrink-0" onClick={() => goToRef(item.bookId, item.chapter, item.verse)}>
              {item.spec}
            </button>
          ))}
          {related.slice(0, 2).map((topic) => (
            <button key={topic.id} className="chip shrink-0" onClick={() => openTopic(topic.id)}>
              {topic.title}
            </button>
          ))}
        </div>
      )}
      {noteOpen && (
        <form
          className="border-t border-border p-3"
          onSubmit={(e) => {
            e.preventDefault();
            addNote(draft);
            setDraft("");
            setNoteOpen(false);
            toast("Note saved on this device");
          }}
        >
          <label className="text-sm font-semibold" htmlFor="verse-note">
            Note on {formatRef(ref.bookId, ref.chapter, ref.verse ?? 1)}
          </label>
          <textarea id="verse-note" className="field mt-2 min-h-24" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="What do you want to remember?" />
          <div className="mt-2 flex gap-2">
            <button className="icon-btn bg-navy text-white" type="submit">Save note</button>
            <button className="icon-btn" type="button" onClick={() => setNoteOpen(false)}>Cancel</button>
          </div>
        </form>
      )}
      {picker !== "closed" && (
        <div className="sheet" onClick={() => setPicker("closed")}>
          <div className="sheet-card" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-navy">{picker === "book" ? "Books" : book?.name}</h2>
              <button className="icon-btn" aria-label="Close" onClick={() => setPicker("closed")}><X size={18} /></button>
            </div>
            {picker === "book" ? (
              <>
                <input className="field mb-3" value={bookQuery} onChange={(e) => setBookQuery(e.target.value)} placeholder="Find a book" aria-label="Find a book" />
                {(["OT", "NT"] as const).map((testament) => (
                  <div key={testament} className="mb-4">
                    <p className="section-kicker mb-2">{testament === "OT" ? "Old Testament" : "New Testament"}</p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {BOOKS.filter((item) => item.testament === testament && `${item.name} ${item.abbr}`.toLowerCase().includes(bookQuery.toLowerCase())).map((item) => (
                        <button
                          key={item.id}
                          className="chip justify-center"
                          data-active={item.id === ref.bookId}
                          onClick={() => {
                            setPicker("chapter");
                            goToRef(item.id, 1, 1);
                          }}
                        >
                          {item.abbr}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
                {book && Array.from({ length: book.chapters }, (_, i) => (
                  <button
                    key={i}
                    className="chip justify-center"
                    data-active={i + 1 === ref.chapter}
                    onClick={() => {
                      goToRef(book.id, i + 1, 1);
                      setPicker("closed");
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function VerseLine({
  bookId,
  chapter,
  verse,
  text,
  selected,
  marked,
  heading,
  red,
  onSelect,
  inline,
}: {
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
  selected: boolean;
  marked: boolean;
  heading?: string;
  red: boolean;
  onSelect: (verse: number) => void;
  inline?: boolean;
}) {
  const christ = red && isWordsOfChrist(bookId, chapter, verse);
  const tone = [selected ? "verse-selected" : "", marked ? "verse-mark" : ""].filter(Boolean).join(" ");
  return (
    <span id={`verse-${bookId}-${chapter}-${verse}`} className={tone || undefined} style={inline ? undefined : { display: "block" }}>
      {heading ? <span className="pericope">{heading}</span> : null}
      <button className="verse-num" onClick={() => onSelect(verse)} aria-label={`Verse ${verse}`}>
        {verse}
      </button>
      <span className={christ ? "words-of-christ" : undefined} onClick={() => onSelect(verse)} role="presentation">
        {text}
      </span>
      {inline ? " " : null}
    </span>
  );
}

function TitlePage({ onRead }: { onRead: () => void }) {
  return (
    <article className="mx-auto max-w-xl py-6">
      <p className="section-kicker">Bible</p>
      <h1 className="mt-2 font-serif text-4xl text-navy">The Holy Bible</h1>
      <p className="mt-2 text-lg text-muted">King James Version</p>
      <p className="mt-4 leading-relaxed">
        This reader carries the public-domain King James text. Words of Christ in the Gospels can be set in red. Select a verse to see an abridged study note, save a note of your own, or jump into Factbook.
      </p>
      <button className="icon-btn mt-5 bg-navy text-white" onClick={onRead}>
        Begin at Genesis 1
      </button>
    </article>
  );
}
