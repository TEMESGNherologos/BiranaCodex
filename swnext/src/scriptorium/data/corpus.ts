import { BOOK_BY_ID, BOOKS, type Book, type Genre } from "@/scriptorium/data/canon";
import { ARC_THEMES, KINSHIP } from "@/scriptorium/data/study";

export type FactLink = {
  label: string;
  sel?: string;
  bench?: string;
};

export type Fact = {
  kicker: string;
  title: string;
  ref?: string;
  body: string;
  quote?: string;
  links: FactLink[];
};

export type Lemma = {
  id: string;
  word: string;
  gloss: string;
  note: string;
};

export type WordHit = {
  id: string;
  lemma: string;
  book: string;
  chapter: number;
  ref: string;
  gloss: string;
};

export type Lane = "Patriarchs" | "Exodus" | "Judah" | "Israel" | "Gospel";

export type StudyEvent = {
  id: string;
  lane: Lane;
  label: string;
  start: number;
  end: number;
  ref: string;
  place: string;
  text: string;
};

export type Place = {
  id: string;
  name: string;
  note: string;
};

export const LEMMAS: Lemma[] = [
  {
    id: "hesed",
    word: "חֶסֶד",
    gloss: "hesed · steadfast love",
    note: "A curated sample of hesed, usually rendered mercy, kindness, or lovingkindness. Not a full concordance.",
  },
  {
    id: "logos",
    word: "λόγος",
    gloss: "logos · word",
    note: "A curated sample of logos where it names the divine Word or the preached message. John uses the noun in more than one sense.",
  },
  {
    id: "berit",
    word: "בְּרִית",
    gloss: "berit · covenant",
    note: "A curated sample of covenant passages. New Testament lines are diatheke, the Greek word the canon uses for the same thread.",
  },
];

export const WORD_HITS: WordHit[] = [
  { id: "hesed-gen-24", lemma: "hesed", book: "gen", chapter: 24, ref: "Genesis 24:12", gloss: "Show kindness to Abraham’s servant." },
  { id: "hesed-gen-32", lemma: "hesed", book: "gen", chapter: 32, ref: "Genesis 32:10", gloss: "Jacob: I am not worthy of the least of all the mercies." },
  { id: "hesed-exod-34", lemma: "hesed", book: "exod", chapter: 34, ref: "Exodus 34:6", gloss: "Abundant in goodness and truth." },
  { id: "hesed-deut-7", lemma: "hesed", book: "deut", chapter: 7, ref: "Deuteronomy 7:9", gloss: "He keepeth covenant and mercy." },
  { id: "hesed-ruth-1", lemma: "hesed", book: "ruth", chapter: 1, ref: "Ruth 1:8", gloss: "The Lord deal kindly with you." },
  { id: "hesed-ruth-2", lemma: "hesed", book: "ruth", chapter: 2, ref: "Ruth 2:20", gloss: "Who hath not left off his kindness." },
  { id: "hesed-2sam-9", lemma: "hesed", book: "2sam", chapter: 9, ref: "2 Samuel 9:1", gloss: "Kindness for Jonathan’s sake." },
  { id: "hesed-ps-23", lemma: "hesed", book: "ps", chapter: 23, ref: "Psalm 23:6", gloss: "Surely goodness and mercy shall follow me." },
  { id: "hesed-ps-136", lemma: "hesed", book: "ps", chapter: 136, ref: "Psalm 136:1", gloss: "His mercy endureth for ever — the line of the psalm." },
  { id: "hesed-lam-3", lemma: "hesed", book: "lam", chapter: 3, ref: "Lamentations 3:22", gloss: "It is of the Lord’s mercies that we are not consumed." },
  { id: "hesed-hos-6", lemma: "hesed", book: "hos", chapter: 6, ref: "Hosea 6:6", gloss: "I desired mercy, and not sacrifice." },
  { id: "hesed-mic-6", lemma: "hesed", book: "mic", chapter: 6, ref: "Micah 6:8", gloss: "To love mercy, and to walk humbly." },
  { id: "hesed-jon-4", lemma: "hesed", book: "jonah", chapter: 4, ref: "Jonah 4:2", gloss: "Of great kindness, and repentest thee of the evil." },
  { id: "logos-luke-8", lemma: "logos", book: "luke", chapter: 8, ref: "Luke 8:11", gloss: "The seed is the word of God." },
  { id: "logos-john-1", lemma: "logos", book: "john", chapter: 1, ref: "John 1:1", gloss: "In the beginning was the Word." },
  { id: "logos-john-14", lemma: "logos", book: "john", chapter: 1, ref: "John 1:14", gloss: "The Word was made flesh." },
  { id: "logos-acts-6", lemma: "logos", book: "acts", chapter: 6, ref: "Acts 6:4", gloss: "Prayer, and the ministry of the word." },
  { id: "logos-rom-9", lemma: "logos", book: "rom", chapter: 9, ref: "Romans 9:6", gloss: "Not as though the word of God hath taken none effect." },
  { id: "logos-col-3", lemma: "logos", book: "col", chapter: 3, ref: "Colossians 3:16", gloss: "Let the word of Christ dwell in you richly." },
  { id: "logos-heb-4", lemma: "logos", book: "heb", chapter: 4, ref: "Hebrews 4:12", gloss: "The word of God is quick, and powerful." },
  { id: "logos-jas-1", lemma: "logos", book: "jas", chapter: 1, ref: "James 1:22", gloss: "Be ye doers of the word, and not hearers only." },
  { id: "logos-1jn-1", lemma: "logos", book: "1jn", chapter: 1, ref: "1 John 1:1", gloss: "The Word of life." },
  { id: "logos-rev-19", lemma: "logos", book: "rev", chapter: 19, ref: "Revelation 19:13", gloss: "His name is called The Word of God." },
  { id: "berit-gen-15", lemma: "berit", book: "gen", chapter: 15, ref: "Genesis 15:18", gloss: "The Lord made a covenant with Abram." },
  { id: "berit-gen-17", lemma: "berit", book: "gen", chapter: 17, ref: "Genesis 17:7", gloss: "I will establish my covenant." },
  { id: "berit-exod-24", lemma: "berit", book: "exod", chapter: 24, ref: "Exodus 24:8", gloss: "The blood of the covenant." },
  { id: "berit-deut-29", lemma: "berit", book: "deut", chapter: 29, ref: "Deuteronomy 29:1", gloss: "These are the words of the covenant." },
  { id: "berit-2sam-23", lemma: "berit", book: "2sam", chapter: 23, ref: "2 Samuel 23:5", gloss: "An everlasting covenant, ordered in all things." },
  { id: "berit-jer-31", lemma: "berit", book: "jer", chapter: 31, ref: "Jeremiah 31:31", gloss: "I will make a new covenant." },
  { id: "berit-luke-22", lemma: "berit", book: "luke", chapter: 22, ref: "Luke 22:20", gloss: "This cup is the new testament in my blood." },
  { id: "berit-gal-3", lemma: "berit", book: "gal", chapter: 3, ref: "Galatians 3:17", gloss: "The covenant, confirmed before of God in Christ." },
  { id: "berit-heb-8", lemma: "berit", book: "heb", chapter: 8, ref: "Hebrews 8:6", gloss: "The mediator of a better covenant." },
];

const LINES: Record<string, { ref: string; quote: string }> = {
  gen: { ref: "Genesis 1:1", quote: "In the beginning God created the heaven and the earth." },
  exod: { ref: "Exodus 20:2", quote: "I am the Lord thy God, which have brought thee out of the land of Egypt." },
  lev: { ref: "Leviticus 19:18", quote: "Thou shalt love thy neighbour as thyself." },
  deut: { ref: "Deuteronomy 6:4", quote: "Hear, O Israel: The Lord our God is one Lord." },
  ruth: { ref: "Ruth 1:16", quote: "Whither thou goest, I will go." },
  "2sam": { ref: "2 Samuel 7:16", quote: "Thine house and thy kingdom shall be established for ever." },
  ps: { ref: "Psalm 23:1", quote: "The Lord is my shepherd; I shall not want." },
  prov: { ref: "Proverbs 1:7", quote: "The fear of the Lord is the beginning of knowledge." },
  isa: { ref: "Isaiah 53:5", quote: "He was wounded for our transgressions." },
  jer: { ref: "Jeremiah 31:31", quote: "I will make a new covenant with the house of Israel." },
  lam: { ref: "Lamentations 3:22", quote: "It is of the Lord’s mercies that we are not consumed." },
  hos: { ref: "Hosea 6:6", quote: "I desired mercy, and not sacrifice." },
  mic: { ref: "Micah 6:8", quote: "What doth the Lord require of thee, but to do justly, and to love mercy." },
  hab: { ref: "Habakkuk 2:4", quote: "The just shall live by his faith." },
  matt: { ref: "Matthew 1:1", quote: "The book of the generation of Jesus Christ, the son of David, the son of Abraham." },
  mark: { ref: "Mark 1:1", quote: "The beginning of the gospel of Jesus Christ, the Son of God." },
  luke: { ref: "Luke 2:10", quote: "Fear not: for, behold, I bring you good tidings of great joy." },
  john: { ref: "John 1:1", quote: "In the beginning was the Word, and the Word was with God, and the Word was God." },
  acts: { ref: "Acts 1:8", quote: "Ye shall be witnesses unto me." },
  rom: { ref: "Romans 1:16", quote: "I am not ashamed of the gospel of Christ." },
  "1cor": { ref: "1 Corinthians 13:13", quote: "The greatest of these is charity." },
  gal: { ref: "Galatians 2:20", quote: "I am crucified with Christ." },
  eph: { ref: "Ephesians 2:8", quote: "For by grace are ye saved through faith." },
  heb: { ref: "Hebrews 11:1", quote: "Faith is the substance of things hoped for." },
  "1jn": { ref: "1 John 4:8", quote: "God is love." },
  rev: { ref: "Revelation 21:5", quote: "Behold, I make all things new." },
};

export const LANES: Lane[] = ["Patriarchs", "Exodus", "Judah", "Israel", "Gospel"];

export const PLACES: Place[] = [
  { id: "canaan", name: "Canaan", note: "The land promised to Abraham’s family. Later the setting of the judges and the early monarchy." },
  { id: "egypt", name: "Egypt", note: "Joseph’s refuge, then the house of bondage. Hosea and Matthew reread the departure as a pattern." },
  { id: "sinai", name: "Sinai", note: "The mountain of Exodus 19–24. Covenant, law, and the tabernacle instructions belong here." },
  { id: "jerusalem", name: "Jerusalem", note: "David’s city and the temple mount. The gospel passion and Pentecost are set here." },
  { id: "babylon", name: "Babylon", note: "Judah’s exile after 586 BCE in this chart. The return begins under Cyrus." },
  { id: "bethlehem", name: "Bethlehem", note: "David’s town. Matthew and Luke place Jesus’ birth here." },
  { id: "rome", name: "Rome", note: "The destination of Acts, and the church addressed in Romans." },
];

export const EVENTS: StudyEvent[] = [
  {
    id: "abraham",
    lane: "Patriarchs",
    label: "Abraham",
    start: -2000,
    end: -1825,
    ref: "Genesis 12–25",
    place: "canaan",
    text: "Illustrative centuries, not a solved chronology. Called out; promised a land, a nation, and a blessing for all families.",
  },
  {
    id: "joseph",
    lane: "Patriarchs",
    label: "Joseph in Egypt",
    start: -1750,
    end: -1600,
    ref: "Genesis 37–50",
    place: "egypt",
    text: "The family survives a famine by going down to Egypt. The next lane treats that stay as bondage.",
  },
  {
    id: "exodus",
    lane: "Exodus",
    label: "Exodus (early date)",
    start: -1446,
    end: -1406,
    ref: "Exodus 12 · 1 Kings 6:1",
    place: "sinai",
    text: "One reading puts the departure 480 years before Solomon’s fourth year. A later date, near 1260 BCE, is also widely taught. The bar is the early one.",
  },
  {
    id: "judges",
    lane: "Exodus",
    label: "Judges",
    start: -1375,
    end: -1050,
    ref: "Judges 2:16",
    place: "canaan",
    text: "Cycles of unfaithfulness and deliverers, until the demand for a king.",
  },
  {
    id: "david",
    lane: "Judah",
    label: "David",
    start: -1010,
    end: -970,
    ref: "2 Samuel 5–7",
    place: "jerusalem",
    text: "Jerusalem becomes the city. The throne promise in 2 Samuel 7 is the covenant this chart cares about.",
  },
  {
    id: "solomon",
    lane: "Judah",
    label: "Solomon",
    start: -970,
    end: -931,
    ref: "1 Kings 6",
    place: "jerusalem",
    text: "The temple is built. The kingdom divides after him.",
  },
  {
    id: "judah",
    lane: "Judah",
    label: "Kingdom of Judah",
    start: -931,
    end: -586,
    ref: "1 Kings 12 · 2 Kings 25",
    place: "jerusalem",
    text: "The southern throne, David’s line, until Nebuchadnezzar takes the city.",
  },
  {
    id: "israel",
    lane: "Israel",
    label: "Kingdom of Israel",
    start: -931,
    end: -722,
    ref: "1 Kings 12 · 2 Kings 17",
    place: "canaan",
    text: "The northern tribes. Samaria falls to Assyria in 722 BCE. This lane ends while Judah continues.",
  },
  {
    id: "exile",
    lane: "Judah",
    label: "Exile",
    start: -586,
    end: -538,
    ref: "2 Kings 25 · Jeremiah 29",
    place: "babylon",
    text: "Temple and city are gone. Ezekiel and much of Daniel sit in this gap.",
  },
  {
    id: "return",
    lane: "Judah",
    label: "Return",
    start: -538,
    end: -430,
    ref: "Ezra 1 · Nehemiah 8",
    place: "jerusalem",
    text: "Cyrus’s decree, a second temple, and the walls. The bar compresses several generations.",
  },
  {
    id: "jesus",
    lane: "Gospel",
    label: "Jesus",
    start: -5,
    end: 30,
    ref: "Luke 2 · Luke 23",
    place: "bethlehem",
    text: "Birth near the end of Herod’s reign; crucifixion under Pilate. Dates here are the usual textbook window.",
  },
  {
    id: "mission",
    lane: "Gospel",
    label: "Apostles",
    start: 30,
    end: 95,
    ref: "Acts 1 · Revelation 1",
    place: "rome",
    text: "From Pentecost to the churches of Revelation. Paul’s letter to Rome is the westward reach of this bar.",
  },
];

export const PLAN_IDS = ["gen", "exod", "ps", "isa", "matt", "john", "rom", "rev"] as const;

export function chordEdges() {
  const counts = new Map<string, { source: string; target: string; value: number; from: string; to: string }>();
  for (const theme of ARC_THEMES) {
    for (const link of theme.links) {
      const from = BOOK_BY_ID.get(link.from);
      const to = BOOK_BY_ID.get(link.to);
      if (!from || !to) continue;
      const key = `${link.from}>${link.to}`;
      const row = counts.get(key) ?? { source: from.abbr, target: to.abbr, value: 0, from: link.from, to: link.to };
      row.value += 1;
      counts.set(key, row);
    }
  }
  return [...counts.values()];
}

export function canonTree() {
  const testaments = new Map<string, Map<Genre, Book[]>>();
  for (const book of BOOKS) {
    const genres = testaments.get(book.testament) ?? new Map<Genre, Book[]>();
    const list = genres.get(book.genre) ?? [];
    list.push(book);
    genres.set(book.genre, list);
    testaments.set(book.testament, genres);
  }
  return {
    name: "Canon",
    children: [...testaments.entries()].map(([testament, genres]) => ({
      name: testament,
      children: [...genres.entries()].map(([genre, books]) => ({
        name: genre,
        children: books.map((book) => ({
          name: book.abbr,
          value: book.chapters,
          bookId: book.id,
        })),
      })),
    })),
  };
}

function bookFact(book: Book): Fact {
  const line = LINES[book.id];
  const hits = WORD_HITS.filter((hit) => hit.book === book.id);
  const arcs = ARC_THEMES.flatMap((theme) => theme.links).filter((link) => link.from === book.id || link.to === book.id);
  return {
    kicker: `${book.testament} · ${book.genre}`,
    title: book.name,
    ref: line?.ref ?? `${book.chapters} chapters`,
    body: line
      ? `${book.chapters} chapters. The line below is a way in, not a summary of the book.`
      : `${book.chapters} chapters in the ${book.genre.toLowerCase()} of the ${book.testament}.`,
    quote: line?.quote,
    links: [
      { label: "On the skyline", bench: "skyline", sel: `book:${book.id}` },
      { label: "In the treemap", bench: "tree", sel: `book:${book.id}` },
      hits[0] ? { label: `Word sample · ${hits[0].ref}`, bench: "words", sel: `hit:${hits[0].id}` } : { label: "Word barcode", bench: "words" },
      arcs[0] ? { label: arcs[0].label, bench: "arc", sel: `link:${arcs[0].id}` } : { label: "Cross-reference arcs", bench: "arc" },
    ],
  };
}

export function lookupFact(sel: string | undefined): Fact | null {
  if (!sel) return null;
  const colon = sel.indexOf(":");
  if (colon < 0) return null;
  const kind = sel.slice(0, colon);
  const id = sel.slice(colon + 1);

  if (kind === "book") {
    const book = BOOK_BY_ID.get(id);
    return book ? bookFact(book) : null;
  }

  if (kind === "link") {
    for (const theme of ARC_THEMES) {
      const link = theme.links.find((item) => item.id === id);
      if (!link) continue;
      const from = BOOK_BY_ID.get(link.from);
      const to = BOOK_BY_ID.get(link.to);
      return {
        kicker: theme.name,
        title: link.label,
        ref: link.ref,
        body: link.text,
        links: [
          from ? { label: from.name, sel: `book:${from.id}` } : { label: "Books", bench: "skyline" },
          to ? { label: to.name, sel: `book:${to.id}` } : { label: "Canon tree", bench: "tree" },
          { label: "All arcs", bench: "arc", sel },
          { label: "As a chord", bench: "chord", sel: `pair:${link.from}>${link.to}` },
        ],
      };
    }
    return null;
  }

  if (kind === "person") {
    const node = KINSHIP.nodes.find((item) => item.id === id);
    if (!node) return null;
    const event = EVENTS.find((item) => item.id === id);
    return {
      kicker: "Covenant line",
      title: node.label,
      ref: node.ref,
      body: node.note,
      links: [
        { label: "On the graph", bench: "kinship", sel },
        event ? { label: "On the timeline", bench: "time", sel: `event:${event.id}` } : { label: "Timeline", bench: "time" },
      ],
    };
  }

  if (kind === "hit") {
    const hit = WORD_HITS.find((item) => item.id === id);
    if (!hit) return null;
    const lemma = LEMMAS.find((item) => item.id === hit.lemma);
    const book = BOOK_BY_ID.get(hit.book);
    return {
      kicker: lemma?.gloss ?? "Word",
      title: hit.ref,
      ref: lemma ? `${lemma.word} · ${lemma.gloss}` : undefined,
      body: `${hit.gloss} ${lemma?.note ?? ""}`.trim(),
      links: [
        book ? { label: book.name, sel: `book:${book.id}` } : { label: "Canon", bench: "skyline" },
        { label: "Barcode", bench: "words", sel },
      ],
    };
  }

  if (kind === "event") {
    const event = EVENTS.find((item) => item.id === id);
    if (!event) return null;
    const place = PLACES.find((item) => item.id === event.place);
    const person = KINSHIP.nodes.find((item) => item.id === id);
    return {
      kicker: event.lane,
      title: event.label,
      ref: event.ref,
      body: event.text,
      links: [
        place ? { label: place.name, sel: `place:${place.id}` } : { label: "Places", bench: "time" },
        { label: "Timeline", bench: "time", sel },
        person ? { label: `${person.label} on the covenant line`, bench: "kinship", sel: `person:${person.id}` } : { label: "Covenant line", bench: "kinship" },
      ],
    };
  }

  if (kind === "place") {
    const place = PLACES.find((item) => item.id === id);
    if (!place) return null;
    const events = EVENTS.filter((item) => item.place === place.id);
    return {
      kicker: "Place",
      title: place.name,
      body: place.note,
      links: events.slice(0, 3).map((event) => ({ label: event.label, sel: `event:${event.id}`, bench: "time" })),
    };
  }

  if (kind === "pair") {
    const [fromId, toId] = id.split(">");
    const from = BOOK_BY_ID.get(fromId ?? "");
    const to = BOOK_BY_ID.get(toId ?? "");
    if (!from || !to) return null;
    const links = ARC_THEMES.flatMap((theme) =>
      theme.links.filter((link) => link.from === from.id && link.to === to.id).map((link) => ({ theme: theme.name, link })),
    );
    const first = links[0];
    return {
      kicker: "Book to book",
      title: `${from.name} → ${to.name}`,
      ref: first?.link.ref,
      body: first
        ? links.map((item) => `${item.theme}: ${item.link.label}`).join(" ")
        : "These books meet in the sample cross-reference set.",
      quote: first?.link.text,
      links: [
        { label: from.name, sel: `book:${from.id}` },
        { label: to.name, sel: `book:${to.id}` },
        first ? { label: "Open the arc", bench: "arc", sel: `link:${first.link.id}` } : { label: "Arcs", bench: "arc" },
        { label: "Chord", bench: "chord", sel },
      ],
    };
  }

  return null;
}

export function formatYear(year: number) {
  if (year < 0) return `${Math.abs(year)} BCE`;
  if (year === 0) return "1 BCE / 1 CE";
  return `${year} CE`;
}
