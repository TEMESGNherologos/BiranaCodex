export type Testament = "OT" | "NT";

export type BookMeta = {
  id: string;
  name: string;
  abbr: string;
  testament: Testament;
  chapters: number;
  aliases: string[];
};

export const BOOKS: BookMeta[] = [
  { id: "gn", name: "Genesis", abbr: "Gen", testament: "OT", chapters: 50, aliases: ["ge", "gen"] },
  { id: "ex", name: "Exodus", abbr: "Exod", testament: "OT", chapters: 40, aliases: ["exo", "ex"] },
  { id: "lv", name: "Leviticus", abbr: "Lev", testament: "OT", chapters: 27, aliases: ["le", "lev"] },
  { id: "nm", name: "Numbers", abbr: "Num", testament: "OT", chapters: 36, aliases: ["nu", "num", "nm"] },
  { id: "dt", name: "Deuteronomy", abbr: "Deut", testament: "OT", chapters: 34, aliases: ["de", "deut", "dt"] },
  { id: "js", name: "Joshua", abbr: "Josh", testament: "OT", chapters: 24, aliases: ["jos", "josh"] },
  { id: "jz", name: "Judges", abbr: "Judg", testament: "OT", chapters: 21, aliases: ["jdg", "judg"] },
  { id: "rt", name: "Ruth", abbr: "Ruth", testament: "OT", chapters: 4, aliases: ["ru"] },
  { id: "1sm", name: "1 Samuel", abbr: "1 Sam", testament: "OT", chapters: 31, aliases: ["1 sa", "1sam", "1 sam"] },
  { id: "2sm", name: "2 Samuel", abbr: "2 Sam", testament: "OT", chapters: 24, aliases: ["2 sa", "2sam", "2 sam"] },
  { id: "1rs", name: "1 Kings", abbr: "1 Kgs", testament: "OT", chapters: 22, aliases: ["1 ki", "1kg", "1 kgs"] },
  { id: "2rs", name: "2 Kings", abbr: "2 Kgs", testament: "OT", chapters: 25, aliases: ["2 ki", "2kg", "2 kgs"] },
  { id: "1cr", name: "1 Chronicles", abbr: "1 Chr", testament: "OT", chapters: 29, aliases: ["1 ch", "1chr", "1 chr"] },
  { id: "2cr", name: "2 Chronicles", abbr: "2 Chr", testament: "OT", chapters: 36, aliases: ["2 ch", "2chr", "2 chr"] },
  { id: "ed", name: "Ezra", abbr: "Ezra", testament: "OT", chapters: 10, aliases: ["ezr"] },
  { id: "ne", name: "Nehemiah", abbr: "Neh", testament: "OT", chapters: 13, aliases: ["neh"] },
  { id: "et", name: "Esther", abbr: "Esth", testament: "OT", chapters: 10, aliases: ["es", "esth"] },
  { id: "job", name: "Job", abbr: "Job", testament: "OT", chapters: 42, aliases: [] },
  { id: "sl", name: "Psalms", abbr: "Ps", testament: "OT", chapters: 150, aliases: ["ps", "psa", "psalm", "psalms", "pss"] },
  { id: "pv", name: "Proverbs", abbr: "Prov", testament: "OT", chapters: 31, aliases: ["pr", "prov", "pro"] },
  { id: "ec", name: "Ecclesiastes", abbr: "Eccl", testament: "OT", chapters: 12, aliases: ["ecc", "eccl", "qohelet"] },
  { id: "ct", name: "Song of Solomon", abbr: "Song", testament: "OT", chapters: 8, aliases: ["song", "song of songs", "canticles", "cant", "sos"] },
  { id: "is", name: "Isaiah", abbr: "Isa", testament: "OT", chapters: 66, aliases: ["isa", "is"] },
  { id: "jr", name: "Jeremiah", abbr: "Jer", testament: "OT", chapters: 52, aliases: ["jer", "je"] },
  { id: "lm", name: "Lamentations", abbr: "Lam", testament: "OT", chapters: 5, aliases: ["la", "lam"] },
  { id: "ez", name: "Ezekiel", abbr: "Ezek", testament: "OT", chapters: 48, aliases: ["eze", "ezek"] },
  { id: "dn", name: "Daniel", abbr: "Dan", testament: "OT", chapters: 12, aliases: ["da", "dan"] },
  { id: "os", name: "Hosea", abbr: "Hos", testament: "OT", chapters: 14, aliases: ["ho", "hos"] },
  { id: "jl", name: "Joel", abbr: "Joel", testament: "OT", chapters: 3, aliases: ["joe"] },
  { id: "am", name: "Amos", abbr: "Amos", testament: "OT", chapters: 9, aliases: [] },
  { id: "ob", name: "Obadiah", abbr: "Obad", testament: "OT", chapters: 1, aliases: ["obad"] },
  { id: "jn", name: "Jonah", abbr: "Jonah", testament: "OT", chapters: 4, aliases: ["jon"] },
  { id: "mq", name: "Micah", abbr: "Mic", testament: "OT", chapters: 7, aliases: ["mic"] },
  { id: "na", name: "Nahum", abbr: "Nah", testament: "OT", chapters: 3, aliases: ["nah"] },
  { id: "hc", name: "Habakkuk", abbr: "Hab", testament: "OT", chapters: 3, aliases: ["hab"] },
  { id: "sf", name: "Zephaniah", abbr: "Zeph", testament: "OT", chapters: 3, aliases: ["zep", "zeph"] },
  { id: "ag", name: "Haggai", abbr: "Hag", testament: "OT", chapters: 2, aliases: ["hag"] },
  { id: "zc", name: "Zechariah", abbr: "Zech", testament: "OT", chapters: 14, aliases: ["zec", "zech"] },
  { id: "ml", name: "Malachi", abbr: "Mal", testament: "OT", chapters: 4, aliases: ["mal"] },
  { id: "mt", name: "Matthew", abbr: "Matt", testament: "NT", chapters: 28, aliases: ["mt", "matt", "mat"] },
  { id: "mc", name: "Mark", abbr: "Mark", testament: "NT", chapters: 16, aliases: ["mk", "mr", "mrk"] },
  { id: "lc", name: "Luke", abbr: "Luke", testament: "NT", chapters: 24, aliases: ["lk", "lu"] },
  { id: "jo", name: "John", abbr: "John", testament: "NT", chapters: 21, aliases: ["jn", "jhn", "joh"] },
  { id: "ac", name: "Acts", abbr: "Acts", testament: "NT", chapters: 28, aliases: ["act"] },
  { id: "rm", name: "Romans", abbr: "Rom", testament: "NT", chapters: 16, aliases: ["ro", "rom"] },
  { id: "1co", name: "1 Corinthians", abbr: "1 Cor", testament: "NT", chapters: 16, aliases: ["1 co", "1cor", "1 cor"] },
  { id: "2co", name: "2 Corinthians", abbr: "2 Cor", testament: "NT", chapters: 13, aliases: ["2 co", "2cor", "2 cor"] },
  { id: "gl", name: "Galatians", abbr: "Gal", testament: "NT", chapters: 6, aliases: ["ga", "gal"] },
  { id: "ef", name: "Ephesians", abbr: "Eph", testament: "NT", chapters: 6, aliases: ["ep", "eph"] },
  { id: "fp", name: "Philippians", abbr: "Phil", testament: "NT", chapters: 4, aliases: ["php", "phil", "pp"] },
  { id: "cl", name: "Colossians", abbr: "Col", testament: "NT", chapters: 4, aliases: ["col"] },
  { id: "1ts", name: "1 Thessalonians", abbr: "1 Thess", testament: "NT", chapters: 5, aliases: ["1 th", "1thess", "1 thess"] },
  { id: "2ts", name: "2 Thessalonians", abbr: "2 Thess", testament: "NT", chapters: 3, aliases: ["2 th", "2thess", "2 thess"] },
  { id: "1tm", name: "1 Timothy", abbr: "1 Tim", testament: "NT", chapters: 6, aliases: ["1 ti", "1tim", "1 tim"] },
  { id: "2tm", name: "2 Timothy", abbr: "2 Tim", testament: "NT", chapters: 4, aliases: ["2 ti", "2tim", "2 tim"] },
  { id: "tt", name: "Titus", abbr: "Titus", testament: "NT", chapters: 3, aliases: ["tit"] },
  { id: "fm", name: "Philemon", abbr: "Phlm", testament: "NT", chapters: 1, aliases: ["phm", "philem"] },
  { id: "hb", name: "Hebrews", abbr: "Heb", testament: "NT", chapters: 13, aliases: ["heb"] },
  { id: "tg", name: "James", abbr: "Jas", testament: "NT", chapters: 5, aliases: ["jas", "jam"] },
  { id: "1pe", name: "1 Peter", abbr: "1 Pet", testament: "NT", chapters: 5, aliases: ["1 pe", "1pet", "1 pet"] },
  { id: "2pe", name: "2 Peter", abbr: "2 Pet", testament: "NT", chapters: 3, aliases: ["2 pe", "2pet", "2 pet"] },
  { id: "1jo", name: "1 John", abbr: "1 John", testament: "NT", chapters: 5, aliases: ["1 jn", "1jn", "1 jo"] },
  { id: "2jo", name: "2 John", abbr: "2 John", testament: "NT", chapters: 1, aliases: ["2 jn", "2jn", "2 jo"] },
  { id: "3jo", name: "3 John", abbr: "3 John", testament: "NT", chapters: 1, aliases: ["3 jn", "3jn", "3 jo"] },
  { id: "jd", name: "Jude", abbr: "Jude", testament: "NT", chapters: 1, aliases: [] },
  { id: "ap", name: "Revelation", abbr: "Rev", testament: "NT", chapters: 22, aliases: ["re", "rev", "apocalypse"] },
];

const byId = new Map(BOOKS.map((b) => [b.id, b]));

export function bookById(id: string) {
  return byId.get(id);
}
