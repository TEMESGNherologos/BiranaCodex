import { previewPathPrefix } from "@/lib/preview-path-prefix";

export type BibleBook = {
  id: string;
  name: string;
  abbr: string;
  testament: "OT" | "NT";
  chapters: string[][];
};

export type BibleData = {
  translation: string;
  books: BibleBook[];
};

let cache: Promise<BibleData> | null = null;

function asset(path: string) {
  if (typeof window === "undefined") return path;
  const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
  return `${prefix ?? ""}${path}`;
}

export function loadBible() {
  if (!cache) {
    cache = fetch(asset("/bible/kjv.json")).then((res) => {
      if (!res.ok) throw new Error("Could not open the King James text.");
      return res.json() as Promise<BibleData>;
    });
  }
  return cache;
}

export function resetBibleCache() {
  cache = null;
}

export function verseText(data: BibleData, bookId: string, chapter: number, verse: number) {
  const book = data.books.find((b) => b.id === bookId);
  return book?.chapters[chapter - 1]?.[verse - 1] ?? "";
}
