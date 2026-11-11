import { useState } from "react";
import {
  Bookmark,
  BookOpen,
  Columns2,
  Compass,
  LayoutDashboard,
  Library,
  NotebookPen,
  Search,
  Sparkles,
  Square,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { useStudy, type Section } from "@/lib/study-store";
import { devotionalFor } from "@/data/guides";
import { parseRef } from "@/lib/refs";

const ITEMS: { id: Section | "factbook"; label: string; icon: typeof Search }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "library", label: "Library", icon: Library },
  { id: "search", label: "Search", icon: Search },
  { id: "workspace", label: "Bible", icon: BookOpen },
  { id: "assistant", label: "Assistant", icon: Sparkles },
  { id: "factbook", label: "Factbook", icon: Bookmark },
  { id: "guided", label: "Guided", icon: Compass },
  { id: "notes", label: "Notes", icon: NotebookPen },
];

function useNav() {
  const nav = useStudy((s) => s.nav);
  const setSection = useStudy((s) => s.setSection);
  const openBible = useStudy((s) => s.openBible);
  const openTopic = useStudy((s) => s.openTopic);
  const topicId = useStudy((s) => s.topicId);

  function active(id: string) {
    return nav === id;
  }

  function go(id: string) {
    if (id === "factbook") {
      openTopic(topicId || "jesus-christ");
      return;
    }
    if (id === "workspace") {
      openBible();
      return;
    }
    setSection(id as Section);
  }

  return { active, go };
}

export function Rail() {
  const { active, go } = useNav();
  const readerName = useStudy((s) => s.readerName);
  const [tools, setTools] = useState(false);
  const [account, setAccount] = useState(false);

  return (
    <nav className="rail" aria-label="Study tools">
      <button className="icon-btn mx-auto mb-1 text-navy" aria-label="Dashboard" onClick={() => go("dashboard")}>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy text-white">
          <BookOpen size={16} />
        </span>
      </button>
      <div className="flex flex-col gap-0.5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className="rail-btn"
              data-active={active(item.id)}
              onClick={() => go(item.id)}
            >
              <Icon size={18} strokeWidth={1.75} />
              {item.label}
            </button>
          );
        })}
      </div>
      <div className="relative mt-auto flex flex-col gap-0.5">
        <button className="rail-btn" onClick={() => setTools((v) => !v)} aria-expanded={tools}>
          <Wrench size={18} />
          Tools
        </button>
        {tools && <ToolsMenu onClose={() => setTools(false)} />}
        <button className="rail-btn" onClick={() => setAccount(true)}>
          <UserRound size={18} />
          {readerName ? readerName.slice(0, 10) : "Sign in"}
        </button>
      </div>
      {account && <AccountDialog onClose={() => setAccount(false)} />}
    </nav>
  );
}

export function MobileNav() {
  const { active, go } = useNav();
  const [more, setMore] = useState(false);
  const primary = ["dashboard", "workspace", "factbook", "search"];
  return (
    <>
      <nav className="mobile-nav" aria-label="Study tools">
        {ITEMS.filter((item) => primary.includes(item.id)).map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.id} data-active={active(item.id)} onClick={() => go(item.id)}>
              <Icon size={18} />
              {item.id === "dashboard" ? "Home" : item.label}
            </button>
          );
        })}
        <button data-active={more} onClick={() => setMore(true)}>
          <Square size={18} />
          More
        </button>
      </nav>
      {more && (
        <div className="sheet" onClick={() => setMore(false)}>
          <div className="sheet-card" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-base font-semibold text-navy">More</h2>
              <button className="icon-btn" aria-label="Close" onClick={() => setMore(false)}>
                <X size={18} />
              </button>
            </div>
            {ITEMS.filter((item) => !primary.includes(item.id)).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className="menu button flex w-full"
                  onClick={() => {
                    go(item.id);
                    setMore(false);
                  }}
                >
                  <Icon size={18} /> {item.label === "Guided" ? "Guided study" : item.label === "assistant" ? "Study Assistant" : item.label}
                </button>
              );
            })}
            <ToolsList onDone={() => setMore(false)} />
          </div>
        </div>
      )}
    </>
  );
}

function ToolsMenu({ onClose }: { onClose: () => void }) {
  return (
    <div className="menu bottom-12 left-full ml-2">
      <ToolsList onDone={onClose} />
    </div>
  );
}

function ToolsList({ onDone }: { onDone: () => void }) {
  const openCommentary = useStudy((s) => s.openCommentary);
  const openBible = useStudy((s) => s.openBible);
  const openDictionary = useStudy((s) => s.openDictionary);
  const openTopic = useStudy((s) => s.openTopic);
  const setLayout = useStudy((s) => s.setLayout);
  const layout = useStudy((s) => s.layout);
  const goToRef = useStudy((s) => s.goToRef);
  const patch = useStudy((s) => s.patch);
  const closeAll = () => {
    patch({
      leftTabs: [{ id: "kjv", kind: "bible", title: "KJV" }],
      rightTabs: [],
      activeLeft: "kjv",
      activeRight: "",
      layout: "single",
      section: "workspace",
      mobilePane: "left",
    });
  };

  const actions = [
    { label: "Open a commentary", run: () => openCommentary() },
    { label: "Open a study Bible", run: () => openBible() },
    { label: "Open a Bible dictionary", run: () => openDictionary() },
    { label: "Open Factbook: Jesus Christ", run: () => openTopic("jesus-christ") },
    {
      label: "Open today’s devotional",
      run: () => {
        const day = devotionalFor();
        const ref = parseRef(day.ref);
        if (ref) goToRef(ref.bookId, ref.chapter, ref.verseStart);
        patch({ devotional: true });
      },
    },
    {
      label: layout === "split" ? "Single layout" : "Bible + Factbook",
      run: () => setLayout(layout === "split" ? "single" : "split"),
    },
    { label: "Close all tabs", run: closeAll },
  ];

  return (
    <div className="flex flex-col">
      <p className="px-2 py-1 text-xs font-bold tracking-wide text-muted uppercase">Quick actions</p>
      {actions.map((action) => (
        <button
          key={action.label}
          className="flex w-full min-h-11 items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-semibold"
          onClick={() => {
            action.run();
            onDone();
          }}
        >
          {action.label.includes("layout") || action.label.includes("Factbook") ? (
            action.label.includes("Single") || action.label.includes("Bible +") ? <Columns2 size={16} /> : <Bookmark size={16} />
          ) : (
            <Wrench size={16} />
          )}
          {action.label}
        </button>
      ))}
    </div>
  );
}

function AccountDialog({ onClose }: { onClose: () => void }) {
  const readerName = useStudy((s) => s.readerName);
  const setReaderName = useStudy((s) => s.setReaderName);
  const [name, setName] = useState(readerName);
  return (
    <div className="sheet" onClick={onClose}>
      <form
        className="sheet-card"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          setReaderName(name.trim());
          onClose();
        }}
      >
        <h2 className="text-lg font-semibold text-navy">Continue on this device</h2>
        <p className="mt-1 text-sm text-muted">
          Notes, reading progress, and your name stay in this browser. This is not an account.
        </p>
        <label className="mt-4 block text-sm font-semibold" htmlFor="reader-name">
          Name
        </label>
        <input
          id="reader-name"
          className="field mt-1"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          autoComplete="nickname"
        />
        <div className="mt-4 flex gap-2">
          <button className="icon-btn bg-navy text-white" type="submit">
            Save
          </button>
          <button className="icon-btn" type="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
