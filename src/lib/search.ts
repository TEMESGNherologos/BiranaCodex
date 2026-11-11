import type { BibleData } from "@/lib/bible";
import { parseRef, formatRef } from "@/lib/refs";
import { TOPICS } from "@/data/factbook";

export type VerseHit = {
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
  ref: string;
  score: number;
};

const STOP = new Set(
  "the a an of and or to in on for with that this is are was were be by as at from it its his her their how what where when who why does do did can could would should like into about your you we our not but which whom whose than then them these those have has had will just into over after before also very more most some any all".split(
    " ",
  ),
);

type Row = { bookId: string; chapter: number; verse: number; text: string; low: string };

let rows: Row[] | null = null;
let indexedFor: BibleData | null = null;

function ensure(data: BibleData) {
  if (indexedFor === data && rows) return rows;
  const next: Row[] = [];
  for (const book of data.books) {
    book.chapters.forEach((chapter, ci) => {
      chapter.forEach((text, vi) => {
        next.push({
          bookId: book.id,
          chapter: ci + 1,
          verse: vi + 1,
          text,
          low: text.toLowerCase(),
        });
      });
    });
  }
  rows = next;
  indexedFor = data;
  return next;
}

function tokensOf(query: string) {
  return query
    .toLowerCase()
    .replace(/['’]s\b/g, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

export function isPreciseQuery(query: string) {
  return /\b(OR|AND|NOT|BEFORE|AFTER|NEAR|WITHIN)\b/i.test(query) || query.includes('"') || query.includes("*") || /bible:/i.test(query);
}

function hit(row: Row, score: number): VerseHit {
  return {
    bookId: row.bookId,
    chapter: row.chapter,
    verse: row.verse,
    text: row.text,
    ref: formatRef(row.bookId, row.chapter, row.verse),
    score,
  };
}

function wordOk(low: string, word: string) {
  if (word.endsWith("*")) {
    const stem = word.slice(0, -1);
    if (!stem) return true;
    return new RegExp(`\\b${stem}[a-z]*`, "i").test(low);
  }
  return new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(low);
}

function branchMatches(low: string, branch: string) {
  const phrases = [...branch.matchAll(/"([^"]+)"/g)].map((m) => m[1].toLowerCase());
  let rest = branch.replace(/"[^"]+"/g, " ");
  const nots = [...rest.matchAll(/\bNOT\s+([a-z*][+a-z]*)/gi)].map((m) => m[1].toLowerCase());
  rest = rest.replace(/\bNOT\s+[a-z*]+\b/gi, " ");
  const befores = [...rest.matchAll(/\b([a-z*]+)\s+BEFORE\s+([a-z*]+)\b/gi)];
  const afters = [...rest.matchAll(/\b([a-z*]+)\s+AFTER\s+([a-z*]+)\b/gi)];
  const nears = [...rest.matchAll(/\b([a-z*]+)\s+(?:NEAR|WITHIN)\s+([a-z*]+)\b/gi)];
  rest = rest
    .replace(/\b[a-z*]+\s+BEFORE\s+[a-z*]+\b/gi, " ")
    .replace(/\b[a-z*]+\s+AFTER\s+[a-z*]+\b/gi, " ")
    .replace(/\b[a-z*]+\s+(?:NEAR|WITHIN)\s+[a-z*]+\b/gi, " ")
    .replace(/\bAND\b/gi, " ");
  const words = rest
    .toLowerCase()
    .split(/[^a-z*]+/)
    .filter((w) => w && !STOP.has(w) && w !== "and" && w !== "or");
  if (phrases.some((p) => !low.includes(p))) return false;
  if (words.some((w) => !wordOk(low, w))) return false;
  if (nots.some((w) => wordOk(low, w))) return false;
  const indexOf = (w: string) => low.search(new RegExp(`\\b${w.replace("*", "[a-z]*")}\\b`, "i"));
  for (const m of befores) {
    const a = indexOf(m[1].toLowerCase());
    const b = indexOf(m[2].toLowerCase());
    if (a < 0 || b < 0 || a > b) return false;
  }
  for (const m of afters) {
    const a = indexOf(m[1].toLowerCase());
    const b = indexOf(m[2].toLowerCase());
    if (a < 0 || b < 0 || a < b) return false;
  }
  for (const m of nears) {
    if (!wordOk(low, m[1].toLowerCase()) || !wordOk(low, m[2].toLowerCase())) return false;
  }
  return phrases.length + words.length + befores.length + afters.length + nears.length > 0;
}

export function searchVerses(data: BibleData, query: string, limit = 40): VerseHit[] {
  const q = query.trim();
  if (!q) return [];
  const all = ensure(data);
  let pool = all;

  const bibleMatch = q.match(/bible:\s*"([^"]+)"/i) || q.match(/bible:\s*(\S+)/i);
  let free = q;
  if (bibleMatch) {
    const ref = parseRef(bibleMatch[1]);
    free = q.replace(bibleMatch[0], " ").trim();
    if (ref) {
      pool = all.filter((row) => {
        if (row.bookId !== ref.bookId || row.chapter !== ref.chapter) return false;
        if (ref.verseStart == null) return true;
        const end = ref.verseEnd ?? ref.verseStart;
        return row.verse >= ref.verseStart && row.verse <= end;
      });
    }
  }

  const direct = parseRef(q);
  if (direct && !isPreciseQuery(q)) {
    const exact = pool.filter((row) => {
      if (row.bookId !== direct.bookId || row.chapter !== direct.chapter) return false;
      if (direct.verseStart == null) return true;
      const end = direct.verseEnd ?? direct.verseStart;
      return row.verse >= direct.verseStart && row.verse <= end;
    });
    if (exact.length) return exact.slice(0, limit).map((row, i) => hit(row, 100 - i));
  }

  if (!free) return pool.slice(0, limit).map((row, i) => hit(row, 50 - i));

  if (isPreciseQuery(free) || bibleMatch) {
    const branches = free.split(/\s+OR\s+/i).map((b) => b.trim()).filter(Boolean);
    const out: VerseHit[] = [];
    for (const row of pool) {
      if (branches.some((b) => branchMatches(row.low, b))) out.push(hit(row, 10));
      if (out.length >= limit) break;
    }
    return out;
  }

  const tokens = tokensOf(free);
  if (!tokens.length) return [];
  const phrase = free.toLowerCase().replace(/\s+/g, " ").trim();
  const scored: VerseHit[] = [];
  for (const row of pool) {
    let score = 0;
    let hits = 0;
    for (const token of tokens) {
      if (row.low.includes(token)) {
        hits += 1;
        score += 2;
      }
    }
    if (!hits) continue;
    if (hits === tokens.length) score += 5;
    if (phrase.length > 8 && row.low.includes(phrase)) score += 30;
    scored.push(hit(row, score));
  }
  scored.sort((a, b) => b.score - a.score || a.bookId.localeCompare(b.bookId) || a.chapter - b.chapter || a.verse - b.verse);
  return scored.slice(0, limit);
}

export type TopicHit = { id: string; title: string; summary: string; kind: string };

export function searchTopics(query: string): TopicHit[] {
  const tokens = tokensOf(query);
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return TOPICS.filter((topic) => {
    const hay = `${topic.title} ${topic.summary} ${topic.aliases.join(" ")} ${topic.kind}`.toLowerCase();
    if (hay.includes(q)) return true;
    return tokens.some((t) => hay.includes(t));
  })
    .slice(0, 20)
    .map((topic) => ({ id: topic.id, title: topic.title, summary: topic.summary, kind: topic.kind }));
}
