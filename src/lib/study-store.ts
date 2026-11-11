import { create } from "zustand";
import { bookById } from "@/data/books";
import { topicById } from "@/data/factbook";

export type Section =
  | "dashboard"
  | "library"
  | "search"
  | "workspace"
  | "assistant"
  | "guided"
  | "notes";

export type TabKind = "bible" | "commentary" | "factbook" | "dictionary";

export type Tab = {
  id: string;
  kind: TabKind;
  title: string;
};

export type ScriptureRef = {
  bookId: string;
  chapter: number;
  verse: number | null;
};

export type Note = {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  body: string;
  created: number;
};

const SAVE_KEY = "logos-bible-study-v1";

const defaultRef: ScriptureRef = { bookId: "jo", chapter: 3, verse: 16 };

type Persisted = {
  section: Section;
  layout: "single" | "split";
  mobilePane: "left" | "right";
  ref: ScriptureRef;
  topicId: string;
  topicStack: string[];
  redLetters: boolean;
  flow: "paragraph" | "verses";
  fontScale: 0 | 1 | 2;
  readerName: string;
  notes: Note[];
  guideDone: Record<string, string[]>;
  history: ScriptureRef[];
  histIndex: number;
  searchQuery: string;
  assistantSeed: string;
  showTitle: boolean;
  devotional: boolean;
  nav: string;
  marks: string[];
  leftTabs: Tab[];
  rightTabs: Tab[];
  activeLeft: string;
  activeRight: string;
};

const defaultTabs = {
  leftTabs: [
    { id: "kjv", kind: "bible" as const, title: "KJV" },
    { id: "jfb", kind: "commentary" as const, title: "JFB" },
  ],
  rightTabs: [{ id: "factbook", kind: "factbook" as const, title: "Jesus Christ" }],
  activeLeft: "kjv",
  activeRight: "factbook",
};

const initial: Persisted = {
  section: "workspace",
  layout: "split",
  mobilePane: "right",
  ref: defaultRef,
  topicId: "jesus-christ",
  topicStack: [],
  redLetters: true,
  flow: "paragraph",
  fontScale: 1,
  readerName: "",
  notes: [],
  guideDone: {},
  history: [defaultRef],
  histIndex: 0,
  searchQuery: "",
  assistantSeed: "",
  showTitle: false,
  devotional: false,
  nav: "factbook",
  marks: [],
  ...defaultTabs,
};

type Actions = {
  hydrated: boolean;
  hydrate: () => void;
  setSection: (section: Section) => void;
  setLayout: (layout: "single" | "split") => void;
  setMobilePane: (pane: "left" | "right") => void;
  goToRef: (bookId: string, chapter: number, verse: number | null, source?: "user" | "history") => void;
  historyBack: () => void;
  historyForward: () => void;
  openBible: () => void;
  openCommentary: () => void;
  openDictionary: () => void;
  openTopic: (id: string) => void;
  topicBack: () => void;
  focusPane: (side: "left" | "right", id: string) => void;
  closeTab: (side: "left" | "right", id: string) => void;
  addTab: (side: "left" | "right", tab: Tab) => void;
  setReaderName: (name: string) => void;
  addNote: (body: string) => void;
  deleteNote: (id: string) => void;
  toggleMark: () => void;
  toggleGuide: (guideId: string, stepId: string) => void;
  setSearchQuery: (q: string) => void;
  setAssistantSeed: (q: string) => void;
  patch: (partial: Partial<Persisted>) => void;
};

function sameRef(a: ScriptureRef, b: ScriptureRef) {
  return a.bookId === b.bookId && a.chapter === b.chapter && a.verse === b.verse;
}

function persist(state: Persisted) {
  if (typeof localStorage === "undefined") return;
  const data = {
    v: 1,
    section: state.section,
    layout: state.layout,
    ref: state.ref,
    topicId: state.topicId,
    topicStack: state.topicStack,
    redLetters: state.redLetters,
    flow: state.flow,
    fontScale: state.fontScale,
    readerName: state.readerName,
    notes: state.notes,
    marks: state.marks,
    guideDone: state.guideDone,
    searchQuery: state.searchQuery,
    nav: state.nav,
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

export const useStudy = create<Persisted & Actions>((set, get) => ({
  ...initial,
  hydrated: false,
  hydrate: () => {
    if (get().hydrated || typeof localStorage === "undefined") {
      set({ hydrated: true });
      return;
    }
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        set({ hydrated: true });
        return;
      }
      const data = JSON.parse(raw) as Partial<Persisted> & { v?: number };
      const topic = data.topicId && topicById(data.topicId) ? data.topicId : initial.topicId;
      const title = topicById(topic)?.title ?? "Factbook";
      set({
        ...data,
        topicId: topic,
        marks: Array.isArray(data.marks) ? data.marks.filter((item) => typeof item === "string").slice(0, 80) : [],
        rightTabs: [{ id: "factbook", kind: "factbook", title }],
        hydrated: true,
      });
    } catch {
      set({ hydrated: true });
    }
  },
  patch: (partial) => {
    set(partial);
    persist({ ...get(), ...partial });
  },
  setSection: (section) => {
    set({ section, nav: section });
    persist(get());
  },
  setLayout: (layout) => {
    set({ layout });
    persist(get());
  },
  setMobilePane: (mobilePane) => set({ mobilePane }),
  goToRef: (bookId, chapter, verse, source = "user") => {
    const book = bookById(bookId);
    if (!book) return;
    const next: ScriptureRef = {
      bookId,
      chapter: Math.min(Math.max(1, chapter), book.chapters),
      verse,
    };
    const state = get();
    let history = state.history;
    let histIndex = state.histIndex;
    if (source === "user" && !sameRef(history[histIndex] ?? next, next)) {
      history = [...history.slice(0, histIndex + 1), next].slice(-40);
      histIndex = history.length - 1;
    }
    const leftTabs = state.leftTabs.some((t) => t.id === "kjv")
      ? state.leftTabs
      : [{ id: "kjv", kind: "bible" as const, title: "KJV" }, ...state.leftTabs];
    set({
      ref: next,
      history,
      histIndex,
      section: "workspace",
      mobilePane: "left",
      showTitle: false,
      devotional: false,
      leftTabs,
      activeLeft: "kjv",
      nav: "workspace",
    });
    persist(get());
  },
  historyBack: () => {
    const { histIndex, history } = get();
    if (histIndex <= 0) return;
    set({ histIndex: histIndex - 1, ref: history[histIndex - 1], showTitle: false, section: "workspace" });
  },
  historyForward: () => {
    const { histIndex, history } = get();
    if (histIndex >= history.length - 1) return;
    set({ histIndex: histIndex + 1, ref: history[histIndex + 1], showTitle: false, section: "workspace" });
  },
  openBible: () => {
    const state = get();
    const leftTabs = state.leftTabs.some((t) => t.id === "kjv")
      ? state.leftTabs
      : [{ id: "kjv", kind: "bible" as const, title: "KJV" }, ...state.leftTabs];
    set({ section: "workspace", mobilePane: "left", activeLeft: "kjv", leftTabs, showTitle: false, nav: "workspace" });
  },
  openCommentary: () => {
    const state = get();
    const leftTabs = state.leftTabs.some((t) => t.id === "jfb")
      ? state.leftTabs
      : [...state.leftTabs, { id: "jfb", kind: "commentary" as const, title: "JFB" }];
    set({ section: "workspace", mobilePane: "left", activeLeft: "jfb", leftTabs, nav: "workspace" });
  },
  openDictionary: () => {
    const state = get();
    const rightTabs = state.rightTabs.some((t) => t.id === "dictionary")
      ? state.rightTabs
      : [...state.rightTabs, { id: "dictionary", kind: "dictionary" as const, title: "Dictionary" }];
    set({ section: "workspace", mobilePane: "right", activeRight: "dictionary", rightTabs, nav: "library" });
  },
  openTopic: (id) => {
    const topic = topicById(id);
    if (!topic) return;
    const state = get();
    const topicStack = state.topicId === id ? state.topicStack : [...state.topicStack, state.topicId].slice(-20);
    const rightTabs = state.rightTabs.map((tab) =>
      tab.id === "factbook" ? { ...tab, title: topic.title } : tab,
    );
    const has = rightTabs.some((t) => t.id === "factbook");
    set({
      topicId: id,
      topicStack: state.topicId === id ? state.topicStack : topicStack,
      section: "workspace",
      mobilePane: "right",
      activeRight: "factbook",
      nav: "factbook",
      rightTabs: has ? rightTabs : [{ id: "factbook", kind: "factbook", title: topic.title }, ...rightTabs],
    });
    persist(get());
  },
  topicBack: () => {
    const stack = [...get().topicStack];
    const id = stack.pop();
    if (!id) return;
    const topic = topicById(id);
    set({
      topicStack: stack,
      topicId: id,
      rightTabs: get().rightTabs.map((tab) =>
        tab.id === "factbook" ? { ...tab, title: topic?.title ?? "Factbook" } : tab,
      ),
    });
    persist(get());
  },
  focusPane: (side, id) => {
    if (side === "left") set({ activeLeft: id, mobilePane: "left", section: "workspace" });
    else set({ activeRight: id, mobilePane: "right", section: "workspace" });
  },
  closeTab: (side, id) => {
    const key = side === "left" ? "leftTabs" : "rightTabs";
    const activeKey = side === "left" ? "activeLeft" : "activeRight";
    const tabs = get()[key].filter((tab) => tab.id !== id);
    set({
      [key]: tabs,
      [activeKey]: tabs[0]?.id ?? "",
    });
  },
  addTab: (side, tab) => {
    const key = side === "left" ? "leftTabs" : "rightTabs";
    const activeKey = side === "left" ? "activeLeft" : "activeRight";
    const tabs = get()[key];
    const next = tabs.some((item) => item.id === tab.id) ? tabs : [...tabs, tab];
    set({
      [key]: next,
      [activeKey]: tab.id,
      section: "workspace",
      mobilePane: side,
    });
  },
  setReaderName: (readerName) => {
    set({ readerName });
    persist(get());
  },
  addNote: (body) => {
    const { ref, notes } = get();
    const verse = ref.verse ?? 1;
    const note: Note = {
      id: crypto.randomUUID(),
      bookId: ref.bookId,
      chapter: ref.chapter,
      verse,
      body: body.trim(),
      created: Date.now(),
    };
    if (!note.body) return;
    set({ notes: [note, ...notes] });
    persist(get());
  },
  deleteNote: (id) => {
    set({ notes: get().notes.filter((note) => note.id !== id) });
    persist(get());
  },
  toggleMark: () => {
    const { ref, marks } = get();
    if (!ref.verse) return;
    const key = `${ref.bookId}:${ref.chapter}:${ref.verse}`;
    const next = marks.includes(key) ? marks.filter((item) => item !== key) : [key, ...marks].slice(0, 80);
    set({ marks: next });
    persist(get());
  },
  toggleGuide: (guideId, stepId) => {
    const done = new Set(get().guideDone[guideId] ?? []);
    if (done.has(stepId)) done.delete(stepId);
    else done.add(stepId);
    set({ guideDone: { ...get().guideDone, [guideId]: [...done] } });
    persist(get());
  },
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setAssistantSeed: (assistantSeed) => set({ assistantSeed, section: "assistant", nav: "assistant" }),
}));
