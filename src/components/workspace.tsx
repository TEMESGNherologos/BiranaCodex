import { Plus, X } from "lucide-react";
import { useState } from "react";
import { BibleView } from "@/components/bible-view";
import { FactbookView } from "@/components/factbook-view";
import { notesInChapter, noteFor } from "@/data/commentary";
import { TOPICS } from "@/data/factbook";
import { formatRef } from "@/lib/refs";
import { useStudy, type Tab } from "@/lib/study-store";
import { bookById } from "@/data/books";

export function Workspace() {
  const layout = useStudy((s) => s.layout);
  const mobilePane = useStudy((s) => s.mobilePane);
  const setMobilePane = useStudy((s) => s.setMobilePane);
  const leftTitle = useStudy((s) => s.leftTabs.find((tab) => tab.id === s.activeLeft)?.title ?? "Bible");
  const rightTitle = useStudy((s) => s.rightTabs.find((tab) => tab.id === s.activeRight)?.title ?? "Factbook");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {layout === "split" && (
        <div className="flex gap-2 border-b border-border bg-surface px-3 py-2 lg:hidden">
          <button className="chip" data-active={mobilePane === "left"} onClick={() => setMobilePane("left")}>
            {leftTitle}
          </button>
          <button className="chip" data-active={mobilePane === "right"} onClick={() => setMobilePane("right")}>
            {rightTitle}
          </button>
        </div>
      )}
      <div className={layout === "split" ? "grid min-h-0 flex-1 grid-cols-1 gap-px bg-border lg:grid-cols-2" : "grid min-h-0 flex-1 grid-cols-1"}>
        <div className={`min-h-0 ${layout === "split" && mobilePane !== "left" ? "hidden lg:block" : ""}`}>
          <Pane side="left" />
        </div>
        {layout === "split" && (
          <div className={`min-h-0 ${mobilePane !== "right" ? "hidden lg:block" : ""}`}>
            <Pane side="right" />
          </div>
        )}
      </div>
    </div>
  );
}

function Pane({ side }: { side: "left" | "right" }) {
  const tabs = useStudy((s) => (side === "left" ? s.leftTabs : s.rightTabs));
  const active = useStudy((s) => (side === "left" ? s.activeLeft : s.activeRight));
  const focusPane = useStudy((s) => s.focusPane);
  const closeTab = useStudy((s) => s.closeTab);
  const addTab = useStudy((s) => s.addTab);
  const [menu, setMenu] = useState(false);
  const tab = tabs.find((item) => item.id === active) ?? tabs[0];

  return (
    <section className="panel h-full">
      <div className="flex items-end gap-0.5 overflow-x-auto border-b border-border bg-bg px-1">
        {tabs.map((item) => (
          <div key={item.id} className="tab" data-active={item.id === tab?.id} role="tab" aria-selected={item.id === tab?.id} onClick={() => focusPane(side, item.id)}>
            <span className="truncate">{item.title}</span>
            <button
              className="grid h-5 w-5 place-items-center rounded text-muted"
              aria-label={`Close ${item.title}`}
              onClick={(e) => {
                e.stopPropagation();
                closeTab(side, item.id);
              }}
            >
              <X size={12} />
            </button>
          </div>
        ))}
        <div className="relative">
          <button className="tab px-2" aria-label="Open a resource" onClick={() => setMenu((v) => !v)}>
            <Plus size={14} />
          </button>
          {menu && (
            <div className="menu top-full left-0 mt-1">
              {RESOURCES.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    addTab(side, item);
                    setMenu(false);
                  }}
                >
                  {item.title}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {!tab && <p className="p-6 text-sm text-muted">Open a resource from the library, or use the plus button.</p>}
      {tab?.kind === "bible" && <BibleView />}
      {tab?.kind === "commentary" && <CommentaryView />}
      {tab?.kind === "factbook" && <FactbookView />}
      {tab?.kind === "dictionary" && <DictionaryView />}
    </section>
  );
}

const RESOURCES: Tab[] = [
  { id: "kjv", kind: "bible", title: "KJV" },
  { id: "jfb", kind: "commentary", title: "JFB" },
  { id: "factbook", kind: "factbook", title: "Factbook" },
  { id: "dictionary", kind: "dictionary", title: "Dictionary" },
];

function CommentaryView() {
  const ref = useStudy((s) => s.ref);
  const goToRef = useStudy((s) => s.goToRef);
  const book = bookById(ref.bookId);
  const exact = ref.verse ? noteFor(ref.bookId, ref.chapter, ref.verse) : undefined;
  const chapterNotes = notesInChapter(ref.bookId, ref.chapter);
  return (
    <div className="scroll flex-1 px-4 py-5 md:px-6">
      <p className="section-kicker">Commentary</p>
      <h1 className="mt-1 font-serif text-3xl text-navy">JFB, abridged</h1>
      <p className="mt-1 text-sm text-muted">
        Short notes after Jamieson, Fausset, and Brown. They follow the verse you select in the Bible.
      </p>
      <p className="mt-4 font-semibold">{book ? formatRef(ref.bookId, ref.chapter, ref.verse) : "No reference"}</p>
      {exact ? (
        <article className="mt-3">
          <h2 className="text-lg font-semibold">{exact.heading}</h2>
          <p className="mt-2 max-w-2xl leading-relaxed">{exact.body}</p>
        </article>
      ) : (
        <p className="mt-3 max-w-xl text-sm text-muted">
          Move to a reference with a note, or pick one of the passages in this chapter.
        </p>
      )}
      {chapterNotes.length > 0 && (
        <ul className="mt-6 flex flex-col gap-2">
          {chapterNotes.map((item) => (
            <li key={item.verse}>
              <button className="card w-full p-3 text-left" onClick={() => goToRef(ref.bookId, ref.chapter, item.verse)}>
                <span className="text-sm font-bold text-primary-deep">{formatRef(ref.bookId, ref.chapter, item.verse)}</span>
                <span className="mt-1 block font-semibold">{item.note.heading}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DictionaryView() {
  const openTopic = useStudy((s) => s.openTopic);
  const entries = TOPICS.flatMap((topic) => topic.dictionary.map((entry) => ({ ...entry, topicId: topic.id, topic: topic.title })));
  return (
    <div className="scroll flex-1 px-4 py-5 md:px-6">
      <p className="section-kicker">Dictionary</p>
      <h1 className="mt-1 font-serif text-3xl text-navy">Easton, abridged</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">Articles attached to Factbook topics. Open the topic for passages and related people.</p>
      <div className="mt-4 flex flex-col gap-3">
        {entries.map((entry) => (
          <article key={`${entry.topicId}-${entry.headword}`} className="card p-4">
            <p className="text-xs font-bold tracking-wide text-muted uppercase">{entry.source}</p>
            <h2 className="mt-1 text-lg font-semibold">{entry.headword}</h2>
            <p className="mt-2 text-sm leading-relaxed">{entry.body}</p>
            <button className="ref-link mt-2 text-sm" onClick={() => openTopic(entry.topicId)}>
              {entry.topic}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
