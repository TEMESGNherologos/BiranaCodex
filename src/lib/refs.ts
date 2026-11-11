import { BOOKS, bookById, type BookMeta } from "@/data/books";

export type ParsedRef = {
  bookId: string;
  chapter: number;
  verseStart: number | null;
  verseEnd: number | null;
};

type Alias = { book: BookMeta; alias: string };

const ALIASES: Alias[] = BOOKS.flatMap((book) =>
  [book.name, book.abbr, book.id, ...book.aliases].map((alias) => ({
    book,
    alias: alias.toLowerCase(),
  })),
).sort((a, b) => b.alias.length - a.alias.length);

function matchPrefix(text: string, alias: string): string | null {
  if (!text.startsWith(alias)) return null;
  const next = text[alias.length];
  if (next && /[a-z]/i.test(next)) return null;
  return text.slice(alias.length);
}

export function parseRef(input: string): ParsedRef | null {
  let s = input
    .trim()
    .replace(/[–—]/g, "-")
    .replace(/\./g, " ")
    .replace(/^bible:\s*/i, "")
    .replace(/^["']+|["']+$/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
  if (!s) return null;
  for (const { book, alias } of ALIASES) {
    const rest = matchPrefix(s, alias);
    if (rest == null) continue;
    const m = rest.match(/^\s*(\d+)(?::(\d+))?(?:\s*-\s*(\d+))?/);
    if (!m) {
      if (rest.trim() === "") return null;
      continue;
    }
    const chapter = Number(m[1]);
    if (!chapter || chapter > book.chapters) continue;
    const verseStart = m[2] ? Number(m[2]) : null;
    let verseEnd = m[3] ? Number(m[3]) : verseStart;
    if (verseStart && verseEnd && verseEnd < verseStart) verseEnd = verseStart;
    return { bookId: book.id, chapter, verseStart, verseEnd };
  }
  return null;
}

export function formatRef(
  bookId: string,
  chapter: number,
  verse?: number | null,
  end?: number | null,
) {
  const name = bookById(bookId)?.name ?? bookId;
  if (!verse) return `${name} ${chapter}`;
  if (end && end !== verse) return `${name} ${chapter}:${verse}–${end}`;
  return `${name} ${chapter}:${verse}`;
}

export function refCovers(
  spec: string,
  bookId: string,
  chapter: number,
  verse: number | null,
) {
  const ref = parseRef(spec);
  if (!ref || ref.bookId !== bookId || ref.chapter !== chapter) return false;
  if (verse == null || ref.verseStart == null) return true;
  const end = ref.verseEnd ?? ref.verseStart;
  return verse >= ref.verseStart && verse <= end;
}

export function refKey(bookId: string, chapter: number, verse: number) {
  return `${bookId}:${chapter}:${verse}`;
}
