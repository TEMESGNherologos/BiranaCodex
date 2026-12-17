export type Testament = "Old Testament" | "New Testament";

export type Genre =
  | "Torah"
  | "History"
  | "Wisdom"
  | "Prophets"
  | "Gospels"
  | "Narrative"
  | "Epistles"
  | "Apocalypse";

export type Book = {
  id: string;
  name: string;
  abbr: string;
  testament: Testament;
  genre: Genre;
  chapters: number;
  order: number;
};

const RAW: Array<Omit<Book, "order">> = [
  { id: "gen", name: "Genesis", abbr: "Gn", testament: "Old Testament", genre: "Torah", chapters: 50 },
  { id: "exod", name: "Exodus", abbr: "Ex", testament: "Old Testament", genre: "Torah", chapters: 40 },
  { id: "lev", name: "Leviticus", abbr: "Lv", testament: "Old Testament", genre: "Torah", chapters: 27 },
  { id: "num", name: "Numbers", abbr: "Nu", testament: "Old Testament", genre: "Torah", chapters: 36 },
  { id: "deut", name: "Deuteronomy", abbr: "Dt", testament: "Old Testament", genre: "Torah", chapters: 34 },
  { id: "josh", name: "Joshua", abbr: "Jos", testament: "Old Testament", genre: "History", chapters: 24 },
  { id: "judg", name: "Judges", abbr: "Jdg", testament: "Old Testament", genre: "History", chapters: 21 },
  { id: "ruth", name: "Ruth", abbr: "Ru", testament: "Old Testament", genre: "History", chapters: 4 },
  { id: "1sam", name: "1 Samuel", abbr: "1Sa", testament: "Old Testament", genre: "History", chapters: 31 },
  { id: "2sam", name: "2 Samuel", abbr: "2Sa", testament: "Old Testament", genre: "History", chapters: 24 },
  { id: "1kgs", name: "1 Kings", abbr: "1Ki", testament: "Old Testament", genre: "History", chapters: 22 },
  { id: "2kgs", name: "2 Kings", abbr: "2Ki", testament: "Old Testament", genre: "History", chapters: 25 },
  { id: "1chr", name: "1 Chronicles", abbr: "1Ch", testament: "Old Testament", genre: "History", chapters: 29 },
  { id: "2chr", name: "2 Chronicles", abbr: "2Ch", testament: "Old Testament", genre: "History", chapters: 36 },
  { id: "ezra", name: "Ezra", abbr: "Ezr", testament: "Old Testament", genre: "History", chapters: 10 },
  { id: "neh", name: "Nehemiah", abbr: "Ne", testament: "Old Testament", genre: "History", chapters: 13 },
  { id: "esth", name: "Esther", abbr: "Est", testament: "Old Testament", genre: "History", chapters: 10 },
  { id: "job", name: "Job", abbr: "Job", testament: "Old Testament", genre: "Wisdom", chapters: 42 },
  { id: "ps", name: "Psalms", abbr: "Ps", testament: "Old Testament", genre: "Wisdom", chapters: 150 },
  { id: "prov", name: "Proverbs", abbr: "Pr", testament: "Old Testament", genre: "Wisdom", chapters: 31 },
  { id: "eccl", name: "Ecclesiastes", abbr: "Ec", testament: "Old Testament", genre: "Wisdom", chapters: 12 },
  { id: "song", name: "Song of Songs", abbr: "So", testament: "Old Testament", genre: "Wisdom", chapters: 8 },
  { id: "isa", name: "Isaiah", abbr: "Is", testament: "Old Testament", genre: "Prophets", chapters: 66 },
  { id: "jer", name: "Jeremiah", abbr: "Je", testament: "Old Testament", genre: "Prophets", chapters: 52 },
  { id: "lam", name: "Lamentations", abbr: "La", testament: "Old Testament", genre: "Prophets", chapters: 5 },
  { id: "ezek", name: "Ezekiel", abbr: "Ezk", testament: "Old Testament", genre: "Prophets", chapters: 48 },
  { id: "dan", name: "Daniel", abbr: "Dn", testament: "Old Testament", genre: "Prophets", chapters: 12 },
  { id: "hos", name: "Hosea", abbr: "Ho", testament: "Old Testament", genre: "Prophets", chapters: 14 },
  { id: "joel", name: "Joel", abbr: "Jl", testament: "Old Testament", genre: "Prophets", chapters: 3 },
  { id: "amos", name: "Amos", abbr: "Am", testament: "Old Testament", genre: "Prophets", chapters: 9 },
  { id: "obad", name: "Obadiah", abbr: "Ob", testament: "Old Testament", genre: "Prophets", chapters: 1 },
  { id: "jonah", name: "Jonah", abbr: "Jnh", testament: "Old Testament", genre: "Prophets", chapters: 4 },
  { id: "mic", name: "Micah", abbr: "Mi", testament: "Old Testament", genre: "Prophets", chapters: 7 },
  { id: "nah", name: "Nahum", abbr: "Na", testament: "Old Testament", genre: "Prophets", chapters: 3 },
  { id: "hab", name: "Habakkuk", abbr: "Hab", testament: "Old Testament", genre: "Prophets", chapters: 3 },
  { id: "zeph", name: "Zephaniah", abbr: "Zep", testament: "Old Testament", genre: "Prophets", chapters: 3 },
  { id: "hag", name: "Haggai", abbr: "Hg", testament: "Old Testament", genre: "Prophets", chapters: 2 },
  { id: "zech", name: "Zechariah", abbr: "Zec", testament: "Old Testament", genre: "Prophets", chapters: 14 },
  { id: "mal", name: "Malachi", abbr: "Mal", testament: "Old Testament", genre: "Prophets", chapters: 4 },
  { id: "matt", name: "Matthew", abbr: "Mt", testament: "New Testament", genre: "Gospels", chapters: 28 },
  { id: "mark", name: "Mark", abbr: "Mk", testament: "New Testament", genre: "Gospels", chapters: 16 },
  { id: "luke", name: "Luke", abbr: "Lk", testament: "New Testament", genre: "Gospels", chapters: 24 },
  { id: "john", name: "John", abbr: "Jn", testament: "New Testament", genre: "Gospels", chapters: 21 },
  { id: "acts", name: "Acts", abbr: "Ac", testament: "New Testament", genre: "Narrative", chapters: 28 },
  { id: "rom", name: "Romans", abbr: "Ro", testament: "New Testament", genre: "Epistles", chapters: 16 },
  { id: "1cor", name: "1 Corinthians", abbr: "1Co", testament: "New Testament", genre: "Epistles", chapters: 16 },
  { id: "2cor", name: "2 Corinthians", abbr: "2Co", testament: "New Testament", genre: "Epistles", chapters: 13 },
  { id: "gal", name: "Galatians", abbr: "Ga", testament: "New Testament", genre: "Epistles", chapters: 6 },
  { id: "eph", name: "Ephesians", abbr: "Eph", testament: "New Testament", genre: "Epistles", chapters: 6 },
  { id: "phil", name: "Philippians", abbr: "Php", testament: "New Testament", genre: "Epistles", chapters: 4 },
  { id: "col", name: "Colossians", abbr: "Col", testament: "New Testament", genre: "Epistles", chapters: 4 },
  { id: "1thess", name: "1 Thessalonians", abbr: "1Th", testament: "New Testament", genre: "Epistles", chapters: 5 },
  { id: "2thess", name: "2 Thessalonians", abbr: "2Th", testament: "New Testament", genre: "Epistles", chapters: 3 },
  { id: "1tim", name: "1 Timothy", abbr: "1Ti", testament: "New Testament", genre: "Epistles", chapters: 6 },
  { id: "2tim", name: "2 Timothy", abbr: "2Ti", testament: "New Testament", genre: "Epistles", chapters: 4 },
  { id: "titus", name: "Titus", abbr: "Tt", testament: "New Testament", genre: "Epistles", chapters: 3 },
  { id: "phlm", name: "Philemon", abbr: "Phm", testament: "New Testament", genre: "Epistles", chapters: 1 },
  { id: "heb", name: "Hebrews", abbr: "Heb", testament: "New Testament", genre: "Epistles", chapters: 13 },
  { id: "jas", name: "James", abbr: "Jas", testament: "New Testament", genre: "Epistles", chapters: 5 },
  { id: "1pet", name: "1 Peter", abbr: "1Pe", testament: "New Testament", genre: "Epistles", chapters: 5 },
  { id: "2pet", name: "2 Peter", abbr: "2Pe", testament: "New Testament", genre: "Epistles", chapters: 3 },
  { id: "1jn", name: "1 John", abbr: "1Jn", testament: "New Testament", genre: "Epistles", chapters: 5 },
  { id: "2jn", name: "2 John", abbr: "2Jn", testament: "New Testament", genre: "Epistles", chapters: 1 },
  { id: "3jn", name: "3 John", abbr: "3Jn", testament: "New Testament", genre: "Epistles", chapters: 1 },
  { id: "jude", name: "Jude", abbr: "Jud", testament: "New Testament", genre: "Epistles", chapters: 1 },
  { id: "rev", name: "Revelation", abbr: "Re", testament: "New Testament", genre: "Apocalypse", chapters: 22 },
];

export const BOOKS: Book[] = RAW.map((book, order) => ({ ...book, order }));

export const BOOK_BY_ID = new Map(BOOKS.map((book) => [book.id, book]));

export const RAMP = ["#7a2e2a", "#9a7340", "#3e5344", "#1e1a16", "#a35d45", "#6e655c", "#8a6244", "#4f6a58"];

export function chaptersByGenre() {
  const totals = new Map<Genre, number>();
  for (const book of BOOKS) {
    totals.set(book.genre, (totals.get(book.genre) ?? 0) + book.chapters);
  }
  return [...totals.entries()].map(([genre, chapters]) => ({ genre, chapters }));
}
