import { i as __toESM } from "../_runtime.mjs";
import { J as require_react, W as isRedirect, b as useRouter, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { C as Bookmark, S as Check, T as AlignLeft, _ as Copy, b as ChevronRight, c as Sparkles, d as NotebookPen, f as List, g as Highlighter, h as History, i as Type, l as Search, m as LayoutDashboard, n as Wrench, o as StickyNote, p as Library, r as UserRound, s as Square, t as X, u as Plus, v as Compass, w as BookOpen, x as ChevronLeft, y as Columns2 } from "../_libs/lucide-react.mjs";
import { n as previewPathPrefix } from "./router-Cnl7Cwzd.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-Cg2zdbog.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useServerFn(serverFn) {
	const router = useRouter();
	return import_react.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
var BOOKS = [
	{
		id: "gn",
		name: "Genesis",
		abbr: "Gen",
		testament: "OT",
		chapters: 50,
		aliases: ["ge", "gen"]
	},
	{
		id: "ex",
		name: "Exodus",
		abbr: "Exod",
		testament: "OT",
		chapters: 40,
		aliases: ["exo", "ex"]
	},
	{
		id: "lv",
		name: "Leviticus",
		abbr: "Lev",
		testament: "OT",
		chapters: 27,
		aliases: ["le", "lev"]
	},
	{
		id: "nm",
		name: "Numbers",
		abbr: "Num",
		testament: "OT",
		chapters: 36,
		aliases: [
			"nu",
			"num",
			"nm"
		]
	},
	{
		id: "dt",
		name: "Deuteronomy",
		abbr: "Deut",
		testament: "OT",
		chapters: 34,
		aliases: [
			"de",
			"deut",
			"dt"
		]
	},
	{
		id: "js",
		name: "Joshua",
		abbr: "Josh",
		testament: "OT",
		chapters: 24,
		aliases: ["jos", "josh"]
	},
	{
		id: "jz",
		name: "Judges",
		abbr: "Judg",
		testament: "OT",
		chapters: 21,
		aliases: ["jdg", "judg"]
	},
	{
		id: "rt",
		name: "Ruth",
		abbr: "Ruth",
		testament: "OT",
		chapters: 4,
		aliases: ["ru"]
	},
	{
		id: "1sm",
		name: "1 Samuel",
		abbr: "1 Sam",
		testament: "OT",
		chapters: 31,
		aliases: [
			"1 sa",
			"1sam",
			"1 sam"
		]
	},
	{
		id: "2sm",
		name: "2 Samuel",
		abbr: "2 Sam",
		testament: "OT",
		chapters: 24,
		aliases: [
			"2 sa",
			"2sam",
			"2 sam"
		]
	},
	{
		id: "1rs",
		name: "1 Kings",
		abbr: "1 Kgs",
		testament: "OT",
		chapters: 22,
		aliases: [
			"1 ki",
			"1kg",
			"1 kgs"
		]
	},
	{
		id: "2rs",
		name: "2 Kings",
		abbr: "2 Kgs",
		testament: "OT",
		chapters: 25,
		aliases: [
			"2 ki",
			"2kg",
			"2 kgs"
		]
	},
	{
		id: "1cr",
		name: "1 Chronicles",
		abbr: "1 Chr",
		testament: "OT",
		chapters: 29,
		aliases: [
			"1 ch",
			"1chr",
			"1 chr"
		]
	},
	{
		id: "2cr",
		name: "2 Chronicles",
		abbr: "2 Chr",
		testament: "OT",
		chapters: 36,
		aliases: [
			"2 ch",
			"2chr",
			"2 chr"
		]
	},
	{
		id: "ed",
		name: "Ezra",
		abbr: "Ezra",
		testament: "OT",
		chapters: 10,
		aliases: ["ezr"]
	},
	{
		id: "ne",
		name: "Nehemiah",
		abbr: "Neh",
		testament: "OT",
		chapters: 13,
		aliases: ["neh"]
	},
	{
		id: "et",
		name: "Esther",
		abbr: "Esth",
		testament: "OT",
		chapters: 10,
		aliases: ["es", "esth"]
	},
	{
		id: "job",
		name: "Job",
		abbr: "Job",
		testament: "OT",
		chapters: 42,
		aliases: []
	},
	{
		id: "sl",
		name: "Psalms",
		abbr: "Ps",
		testament: "OT",
		chapters: 150,
		aliases: [
			"ps",
			"psa",
			"psalm",
			"psalms",
			"pss"
		]
	},
	{
		id: "pv",
		name: "Proverbs",
		abbr: "Prov",
		testament: "OT",
		chapters: 31,
		aliases: [
			"pr",
			"prov",
			"pro"
		]
	},
	{
		id: "ec",
		name: "Ecclesiastes",
		abbr: "Eccl",
		testament: "OT",
		chapters: 12,
		aliases: [
			"ecc",
			"eccl",
			"qohelet"
		]
	},
	{
		id: "ct",
		name: "Song of Solomon",
		abbr: "Song",
		testament: "OT",
		chapters: 8,
		aliases: [
			"song",
			"song of songs",
			"canticles",
			"cant",
			"sos"
		]
	},
	{
		id: "is",
		name: "Isaiah",
		abbr: "Isa",
		testament: "OT",
		chapters: 66,
		aliases: ["isa", "is"]
	},
	{
		id: "jr",
		name: "Jeremiah",
		abbr: "Jer",
		testament: "OT",
		chapters: 52,
		aliases: ["jer", "je"]
	},
	{
		id: "lm",
		name: "Lamentations",
		abbr: "Lam",
		testament: "OT",
		chapters: 5,
		aliases: ["la", "lam"]
	},
	{
		id: "ez",
		name: "Ezekiel",
		abbr: "Ezek",
		testament: "OT",
		chapters: 48,
		aliases: ["eze", "ezek"]
	},
	{
		id: "dn",
		name: "Daniel",
		abbr: "Dan",
		testament: "OT",
		chapters: 12,
		aliases: ["da", "dan"]
	},
	{
		id: "os",
		name: "Hosea",
		abbr: "Hos",
		testament: "OT",
		chapters: 14,
		aliases: ["ho", "hos"]
	},
	{
		id: "jl",
		name: "Joel",
		abbr: "Joel",
		testament: "OT",
		chapters: 3,
		aliases: ["joe"]
	},
	{
		id: "am",
		name: "Amos",
		abbr: "Amos",
		testament: "OT",
		chapters: 9,
		aliases: []
	},
	{
		id: "ob",
		name: "Obadiah",
		abbr: "Obad",
		testament: "OT",
		chapters: 1,
		aliases: ["obad"]
	},
	{
		id: "jn",
		name: "Jonah",
		abbr: "Jonah",
		testament: "OT",
		chapters: 4,
		aliases: ["jon"]
	},
	{
		id: "mq",
		name: "Micah",
		abbr: "Mic",
		testament: "OT",
		chapters: 7,
		aliases: ["mic"]
	},
	{
		id: "na",
		name: "Nahum",
		abbr: "Nah",
		testament: "OT",
		chapters: 3,
		aliases: ["nah"]
	},
	{
		id: "hc",
		name: "Habakkuk",
		abbr: "Hab",
		testament: "OT",
		chapters: 3,
		aliases: ["hab"]
	},
	{
		id: "sf",
		name: "Zephaniah",
		abbr: "Zeph",
		testament: "OT",
		chapters: 3,
		aliases: ["zep", "zeph"]
	},
	{
		id: "ag",
		name: "Haggai",
		abbr: "Hag",
		testament: "OT",
		chapters: 2,
		aliases: ["hag"]
	},
	{
		id: "zc",
		name: "Zechariah",
		abbr: "Zech",
		testament: "OT",
		chapters: 14,
		aliases: ["zec", "zech"]
	},
	{
		id: "ml",
		name: "Malachi",
		abbr: "Mal",
		testament: "OT",
		chapters: 4,
		aliases: ["mal"]
	},
	{
		id: "mt",
		name: "Matthew",
		abbr: "Matt",
		testament: "NT",
		chapters: 28,
		aliases: [
			"mt",
			"matt",
			"mat"
		]
	},
	{
		id: "mc",
		name: "Mark",
		abbr: "Mark",
		testament: "NT",
		chapters: 16,
		aliases: [
			"mk",
			"mr",
			"mrk"
		]
	},
	{
		id: "lc",
		name: "Luke",
		abbr: "Luke",
		testament: "NT",
		chapters: 24,
		aliases: ["lk", "lu"]
	},
	{
		id: "jo",
		name: "John",
		abbr: "John",
		testament: "NT",
		chapters: 21,
		aliases: [
			"jn",
			"jhn",
			"joh"
		]
	},
	{
		id: "ac",
		name: "Acts",
		abbr: "Acts",
		testament: "NT",
		chapters: 28,
		aliases: ["act"]
	},
	{
		id: "rm",
		name: "Romans",
		abbr: "Rom",
		testament: "NT",
		chapters: 16,
		aliases: ["ro", "rom"]
	},
	{
		id: "1co",
		name: "1 Corinthians",
		abbr: "1 Cor",
		testament: "NT",
		chapters: 16,
		aliases: [
			"1 co",
			"1cor",
			"1 cor"
		]
	},
	{
		id: "2co",
		name: "2 Corinthians",
		abbr: "2 Cor",
		testament: "NT",
		chapters: 13,
		aliases: [
			"2 co",
			"2cor",
			"2 cor"
		]
	},
	{
		id: "gl",
		name: "Galatians",
		abbr: "Gal",
		testament: "NT",
		chapters: 6,
		aliases: ["ga", "gal"]
	},
	{
		id: "ef",
		name: "Ephesians",
		abbr: "Eph",
		testament: "NT",
		chapters: 6,
		aliases: ["ep", "eph"]
	},
	{
		id: "fp",
		name: "Philippians",
		abbr: "Phil",
		testament: "NT",
		chapters: 4,
		aliases: [
			"php",
			"phil",
			"pp"
		]
	},
	{
		id: "cl",
		name: "Colossians",
		abbr: "Col",
		testament: "NT",
		chapters: 4,
		aliases: ["col"]
	},
	{
		id: "1ts",
		name: "1 Thessalonians",
		abbr: "1 Thess",
		testament: "NT",
		chapters: 5,
		aliases: [
			"1 th",
			"1thess",
			"1 thess"
		]
	},
	{
		id: "2ts",
		name: "2 Thessalonians",
		abbr: "2 Thess",
		testament: "NT",
		chapters: 3,
		aliases: [
			"2 th",
			"2thess",
			"2 thess"
		]
	},
	{
		id: "1tm",
		name: "1 Timothy",
		abbr: "1 Tim",
		testament: "NT",
		chapters: 6,
		aliases: [
			"1 ti",
			"1tim",
			"1 tim"
		]
	},
	{
		id: "2tm",
		name: "2 Timothy",
		abbr: "2 Tim",
		testament: "NT",
		chapters: 4,
		aliases: [
			"2 ti",
			"2tim",
			"2 tim"
		]
	},
	{
		id: "tt",
		name: "Titus",
		abbr: "Titus",
		testament: "NT",
		chapters: 3,
		aliases: ["tit"]
	},
	{
		id: "fm",
		name: "Philemon",
		abbr: "Phlm",
		testament: "NT",
		chapters: 1,
		aliases: ["phm", "philem"]
	},
	{
		id: "hb",
		name: "Hebrews",
		abbr: "Heb",
		testament: "NT",
		chapters: 13,
		aliases: ["heb"]
	},
	{
		id: "tg",
		name: "James",
		abbr: "Jas",
		testament: "NT",
		chapters: 5,
		aliases: ["jas", "jam"]
	},
	{
		id: "1pe",
		name: "1 Peter",
		abbr: "1 Pet",
		testament: "NT",
		chapters: 5,
		aliases: [
			"1 pe",
			"1pet",
			"1 pet"
		]
	},
	{
		id: "2pe",
		name: "2 Peter",
		abbr: "2 Pet",
		testament: "NT",
		chapters: 3,
		aliases: [
			"2 pe",
			"2pet",
			"2 pet"
		]
	},
	{
		id: "1jo",
		name: "1 John",
		abbr: "1 John",
		testament: "NT",
		chapters: 5,
		aliases: [
			"1 jn",
			"1jn",
			"1 jo"
		]
	},
	{
		id: "2jo",
		name: "2 John",
		abbr: "2 John",
		testament: "NT",
		chapters: 1,
		aliases: [
			"2 jn",
			"2jn",
			"2 jo"
		]
	},
	{
		id: "3jo",
		name: "3 John",
		abbr: "3 John",
		testament: "NT",
		chapters: 1,
		aliases: [
			"3 jn",
			"3jn",
			"3 jo"
		]
	},
	{
		id: "jd",
		name: "Jude",
		abbr: "Jude",
		testament: "NT",
		chapters: 1,
		aliases: []
	},
	{
		id: "ap",
		name: "Revelation",
		abbr: "Rev",
		testament: "NT",
		chapters: 22,
		aliases: [
			"re",
			"rev",
			"apocalypse"
		]
	}
];
var byId$1 = new Map(BOOKS.map((b) => [b.id, b]));
function bookById(id) {
	return byId$1.get(id);
}
var ALIASES = BOOKS.flatMap((book) => [
	book.name,
	book.abbr,
	book.id,
	...book.aliases
].map((alias) => ({
	book,
	alias: alias.toLowerCase()
}))).sort((a, b) => b.alias.length - a.alias.length);
function matchPrefix(text, alias) {
	if (!text.startsWith(alias)) return null;
	const next = text[alias.length];
	if (next && /[a-z]/i.test(next)) return null;
	return text.slice(alias.length);
}
function parseRef(input) {
	let s = input.trim().replace(/[–—]/g, "-").replace(/\./g, " ").replace(/^bible:\s*/i, "").replace(/^["']+|["']+$/g, "").replace(/\s+/g, " ").toLowerCase();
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
		return {
			bookId: book.id,
			chapter,
			verseStart,
			verseEnd
		};
	}
	return null;
}
function formatRef(bookId, chapter, verse, end) {
	const name = bookById(bookId)?.name ?? bookId;
	if (!verse) return `${name} ${chapter}`;
	if (end && end !== verse) return `${name} ${chapter}:${verse}–${end}`;
	return `${name} ${chapter}:${verse}`;
}
function refCovers(spec, bookId, chapter, verse) {
	const ref = parseRef(spec);
	if (!ref || ref.bookId !== bookId || ref.chapter !== chapter) return false;
	if (verse == null || ref.verseStart == null) return true;
	const end = ref.verseEnd ?? ref.verseStart;
	return verse >= ref.verseStart && verse <= end;
}
var study = (headword, body, cite = "Study summary, after Easton (1897)") => ({
	source: "Easton’s Bible Dictionary",
	headword,
	cite,
	body
});
var TOPICS = [
	{
		id: "jesus-christ",
		title: "Jesus Christ",
		kind: "Person",
		group: "People",
		summary: "Jesus of Nazareth, confessed by the church as the Christ, the Son of God. The Gospels tell his birth, ministry, death, and resurrection; the rest of the New Testament preaches what that story means.",
		aliases: [
			"jesus",
			"christ",
			"messiah",
			"son of god",
			"immanuel",
			"the word"
		],
		questions: [
			{
				q: "How does the life of Jesus provide comfort in our suffering?",
				a: "The Gospels do not hide his hunger, grief, betrayal, or the cross. Hebrews says we have a high priest who can be touched with the feeling of our infirmities, tempted as we are, yet without sin (Hebrews 4:15). Comfort here is not distance from pain. It is a Lord who has gone through death and who intercedes."
			},
			{
				q: "How do Christians explain the doctrine of the hypostatic union?",
				a: "The Council of Chalcedon (451) said Jesus is one person in two natures, divine and human, without confusion, change, division, or separation. John 1:14 is the narrative root: the Word became flesh. The natures are not blended into a third thing, and the person is not split into two sons."
			},
			{
				q: "What are the key prophecies concerning the birth of Jesus Christ?",
				a: "Matthew and Luke present the birth as promised: a child called Immanuel (Isaiah 7:14), a ruler from Bethlehem whose origins are from of old (Micah 5:2), and a son given with titles of divine rule (Isaiah 9:6). The genealogies tie him to Abraham and David."
			},
			{
				q: "How do the Gospel accounts describe the resurrection of Jesus Christ?",
				a: "All four Gospels report an empty tomb and women as the first witnesses. Appearances follow: to the women, to the eleven, on the Emmaus road, by the sea. Details differ — how many angels, where the meetings happen — while the claim is shared: he is risen. Paul lists appearances as things he received (1 Corinthians 15:3–8)."
			},
			{
				q: "What is the theological significance of the sinless nature of Jesus?",
				a: "The New Testament says he was tempted and did not sin (Hebrews 4:15; 1 Peter 2:22). His death can be “for our sins” because it is not required as payment for his own (2 Corinthians 5:21). Sinlessness is not cold distance. It is what makes the offering, and the sympathy, trustworthy."
			}
		],
		people: [
			{
				title: "Mary (mother of Jesus)",
				note: "Mother",
				topicId: "mary"
			},
			{
				title: "Joseph (husband of Mary)",
				note: "Father in the home, carpenter",
				topicId: "joseph"
			},
			{
				title: "James (brother of Jesus)",
				note: "Brother, later a leader in Jerusalem",
				topicId: "james-brother"
			},
			{
				title: "John the Baptist",
				note: "Forerunner",
				topicId: "john-baptist"
			},
			{
				title: "Peter",
				note: "Apostle, confessor",
				topicId: "peter"
			},
			{
				title: "The Twelve",
				note: "Sent out to preach and heal",
				ref: "Matthew 10:1"
			}
		],
		places: [
			{
				title: "Bethlehem",
				note: "Birth",
				topicId: "bethlehem",
				ref: "Matthew 2:1"
			},
			{
				title: "Nazareth",
				note: "Hometown",
				topicId: "nazareth",
				ref: "Luke 4:16"
			},
			{
				title: "Galilee",
				note: "Ministry",
				topicId: "galilee"
			},
			{
				title: "Jordan",
				note: "Baptism",
				ref: "Matthew 3:13"
			},
			{
				title: "Jerusalem",
				note: "Passion",
				topicId: "jerusalem"
			},
			{
				title: "Golgotha",
				note: "Crucifixion",
				ref: "John 19:17"
			}
		],
		things: [
			{
				title: "Cross",
				note: "Instrument of death, and the church’s boast",
				topicId: "cross",
				ref: "Mark 10:45"
			},
			{
				title: "Crown of thorns",
				note: "Mock coronation",
				ref: "Matthew 27:29"
			},
			{
				title: "Thirty pieces of silver",
				note: "Price of betrayal",
				ref: "Matthew 26:15"
			},
			{
				title: "Alabaster box",
				note: "Anointing at Bethany",
				ref: "Mark 14:3"
			}
		],
		events: [
			{
				title: "Jesus’ virgin birth",
				kind: "Miracle",
				ref: "Matthew 1:18",
				body: "Matthew 1:18–25 and Luke 2 tell a conception by the Holy Spirit and a birth in Bethlehem. The sign is given to Joseph in a dream and to shepherds in the fields."
			},
			{
				title: "Baptism",
				kind: "Turning point",
				ref: "Matthew 3:13",
				body: "Jesus is baptized by John. The Spirit descends and the Father’s voice names him the beloved Son. The public ministry begins."
			},
			{
				title: "Sermon on the Mount",
				kind: "Teaching",
				ref: "Matthew 5:1",
				body: "On a mountain in Galilee Jesus teaches disciples the life of the kingdom: beatitudes, prayer, treasure, and a house built on his words."
			},
			{
				title: "Transfiguration",
				kind: "Revelation",
				ref: "Matthew 17:1",
				body: "Peter, James, and John see his glory, with Moses and Elijah. A voice again says, “Hear ye him.”"
			},
			{
				title: "Crucifixion",
				kind: "Passion",
				ref: "John 19:17",
				body: "Jesus is condemned under Pilate, crucified at Golgotha, and buried. The Gospels treat the death as both injustice and a deliberate giving of his life."
			},
			{
				title: "Resurrection",
				kind: "Miracle",
				ref: "Matthew 28:1",
				body: "The tomb is empty on the first day of the week. Angels announce that he is risen, and he meets his disciples."
			},
			{
				title: "Ascension",
				kind: "Turning point",
				ref: "Acts 1:9",
				body: "Luke ends and Acts begins with Jesus taken up. The disciples are told to wait for the Spirit and to witness outward from Jerusalem."
			}
		],
		speech: [
			{
				title: "Sermon on the Mount",
				kind: "Discourse",
				ref: "Matthew 5:3",
				body: "Blessings, the fulfillment of the law, prayer, and the two houses. Matthew 5–7 is the first great block of Jesus’ teaching."
			},
			{
				title: "Oath at the mount",
				kind: "Oath",
				ref: "Matthew 5:17",
				body: "“Think not that I am come to destroy the law.” Jesus says not one jot will pass until all is fulfilled, then presses the law inward."
			},
			{
				title: "Parables of the kingdom",
				kind: "Parables",
				ref: "Matthew 13:3",
				body: "Sower, weeds, mustard seed, pearl. The kingdom is hidden, opposed, and worth everything."
			},
			{
				title: "Farewell discourse",
				kind: "Discourse",
				ref: "John 14:1",
				body: "In the upper room Jesus speaks of the way, the Spirit, abiding, and prayer in his name (John 14–16), then prays (John 17)."
			}
		],
		passages: [
			"Isaiah 7:14",
			"Isaiah 9:6",
			"Isaiah 53:5",
			"Micah 5:2",
			"Matthew 1:18",
			"Matthew 3:13",
			"Matthew 16:15",
			"Matthew 28:18",
			"Mark 10:45",
			"Luke 2:10",
			"John 1:1",
			"John 1:14",
			"John 3:16",
			"John 14:6",
			"John 19:30",
			"John 20:28",
			"Philippians 2:5",
			"Hebrews 4:14"
		],
		seeAlso: [
			"Isaiah 9:1–7",
			"Isaiah 52:13–53:12",
			"Matthew 1:18–25",
			"John 1:1–18",
			"Philippians 2:5–11",
			"Hebrews 4:14–16"
		],
		related: [
			"messiah",
			"word",
			"cross",
			"resurrection",
			"mary",
			"joseph",
			"salvation",
			"kingdom"
		],
		dictionary: [
			study("Jesus", "The personal name given by the angel, the Greek form of Joshua, “Jehovah is salvation.” Matthew 1:21 explains it: he shall save his people from their sins. The Gospels use the name for the man from Nazareth; the sermons in Acts preach the name as the place of salvation."),
			study("Christ", "“Anointed,” translating the Hebrew Messiah. It is a title before it is a surname: the king and servant God promised. Peter’s confession joins the title to Jesus (Matthew 16:16). In Paul’s letters “Christ” often carries the whole saving office."),
			{
				source: "Easton’s Bible Dictionary",
				headword: "Word, The",
				cite: "Easton, M. G. (1897)",
				body: "Word, The — (Gr. Logos), one of the titles of our Lord, found only in the writings of John (John 1:1–14; 1 John 1:1; Rev. 19:13). As such, Christ is the revealer of God. John says the Word was with God, was God, and became flesh."
			}
		],
		theology: [
			{
				tradition: "Chalcedonian",
				work: "Definition of Chalcedon",
				author: "Council of Chalcedon",
				year: "451",
				heading: "One person, two natures",
				body: "The definition says Christ is acknowledged in two natures, without confusion, change, division, or separation. The difference of the natures is not abolished by the union. This is what later writers call the hypostatic union: the person of the Son subsists in both natures."
			},
			{
				tradition: "Baptist",
				work: "Systematic Theology",
				author: "Strong, Augustus Hopkins",
				year: "1907",
				heading: "The effect of the union",
				body: "Strong argues that the union is personal, not a mixing of natures into one hybrid. The human nature is not omnipresent; the divine is. What can be said of either nature can be said of the one person, which is why Scripture can say the Lord of glory was crucified."
			},
			{
				tradition: "Reformed",
				work: "Abstract of Systematic Theology",
				author: "Boyce, James Petigru",
				year: "1887",
				heading: "The God-man",
				body: "Boyce treats the incarnation as the Son taking a true human nature, body and soul, without ceasing to be God. Redemption depends on both: a man who can stand with us, and God whose giving has weight enough to save."
			}
		],
		sermons: [
			{
				title: "Christ Our Shepherd",
				preacher: "Alford, Henry",
				year: "1857",
				ref: "John 10:11",
				body: "Alford preaches the good shepherd who lays down his life, and presses the church to care for souls with that pattern rather than with hired interest. Text: John 10:11."
			},
			{
				title: "Christ the Creator",
				preacher: "Alford, Henry",
				year: "1856",
				ref: "John 1:3",
				body: "From “all things were made by him,” Alford treats creation as the Word’s work, so that the one who redeems is not a stranger to the world he enters. Text: John 1:3."
			},
			{
				title: "Christ the Judge",
				preacher: "Alford, Henry",
				year: "1856",
				ref: "Acts 10:42",
				body: "Peter’s sermon says Jesus is ordained to be the judge of quick and dead. Alford uses the text to hold mercy and judgment in one person. Text: Acts 10:42."
			},
			{
				title: "Christ the Saviour of All Men",
				preacher: "Alford, Henry",
				year: "1857",
				ref: "1 Timothy 4:10",
				body: "Alford opens Paul’s line that the living God is the Saviour of all men, specially of those that believe, and asks what kind of universal hope the verse will bear. Text: 1 Timothy 4:10."
			}
		],
		roles: [
			"Messiah",
			"Prophet",
			"Teacher",
			"Rabbi",
			"Carpenter",
			"High priest",
			"Shepherd",
			"Judge"
		]
	},
	{
		id: "mary",
		title: "Mary (mother of Jesus)",
		kind: "Person",
		group: "People",
		summary: "A woman of Nazareth, betrothed to Joseph, who consents to bear Jesus. Luke gives her song; John places her at the cross and in the upper room.",
		aliases: [
			"mary",
			"virgin mary",
			"mother of jesus"
		],
		questions: [{
			q: "What does Mary’s yes actually commit her to?",
			a: "Luke 1:38 is consent under a social risk. She will be pregnant before she lives with Joseph. The song in Luke 1:46–55 then reads her story as God lifting the lowly, not as a private honor."
		}],
		people: [
			{
				title: "Jesus Christ",
				note: "Son",
				topicId: "jesus-christ"
			},
			{
				title: "Joseph (husband of Mary)",
				note: "Betrothed",
				topicId: "joseph"
			},
			{
				title: "James (brother of Jesus)",
				note: "Named among Jesus’ brothers",
				topicId: "james-brother"
			}
		],
		places: [{
			title: "Nazareth",
			note: "Home",
			topicId: "nazareth"
		}, {
			title: "Bethlehem",
			note: "Birth of Jesus",
			topicId: "bethlehem"
		}],
		things: [],
		events: [{
			title: "Annunciation",
			kind: "Revelation",
			ref: "Luke 1:26",
			body: "Gabriel tells Mary she will conceive by the Holy Spirit and names the child Jesus. She answers, “Be it unto me according to thy word.”"
		}],
		speech: [{
			title: "Magnificat",
			kind: "Song",
			ref: "Luke 1:46",
			body: "Mary magnifies the Lord who scatters the proud and fills the hungry. The song is full of Hannah’s language from 1 Samuel 2."
		}],
		passages: [
			"Luke 1:26",
			"Luke 1:46",
			"Luke 2:6",
			"John 2:1",
			"John 19:25",
			"Acts 1:14"
		],
		seeAlso: ["Luke 1:26–56", "John 19:25–27"],
		related: [
			"jesus-christ",
			"joseph",
			"bethlehem"
		],
		dictionary: [study("Mary", "The mother of Jesus, of the house of David through the story Luke tells. She is present at the birth, at Cana, at the cross, and with the disciples after the ascension. Scripture honors her faith; it also shows her, with Jesus’ brothers, once standing outside (Mark 3:31).")],
		theology: [],
		sermons: [],
		roles: ["Mother", "Disciple"]
	},
	{
		id: "joseph",
		title: "Joseph (husband of Mary)",
		kind: "Person",
		group: "People",
		summary: "A just man of David’s line, a carpenter, who takes Mary as his wife after a dream and guards the child through Egypt.",
		aliases: ["joseph", "husband of mary"],
		questions: [{
			q: "Why does Matthew call Joseph just when he plans to put Mary away?",
			a: "Matthew 1:19 holds two things: he will not expose her publicly, and he will not pretend the pregnancy is ordinary. The dream redefines justice as obedience. He takes her, names the child, and later flees to Egypt."
		}],
		people: [{
			title: "Mary (mother of Jesus)",
			note: "Wife",
			topicId: "mary"
		}, {
			title: "Jesus Christ",
			note: "The child he names",
			topicId: "jesus-christ"
		}],
		places: [{
			title: "Nazareth",
			note: "Trade and home",
			topicId: "nazareth"
		}, {
			title: "Bethlehem",
			note: "Registration and birth",
			topicId: "bethlehem"
		}],
		things: [],
		events: [{
			title: "Flight into Egypt",
			kind: "Journey",
			ref: "Matthew 2:13",
			body: "An angel tells Joseph to take the child and his mother and flee Herod. He stays until those who sought the child’s life are dead."
		}],
		speech: [],
		passages: [
			"Matthew 1:18",
			"Matthew 1:21",
			"Matthew 2:13",
			"Luke 2:4"
		],
		seeAlso: ["Matthew 1:18–25", "Matthew 2:13–23"],
		related: ["mary", "jesus-christ"],
		dictionary: [study("Joseph", "Husband of Mary, a carpenter (Matthew 13:55), of David’s line. He is last seen when Jesus is twelve. The Gospels do not record his words; they record his obedience.")],
		theology: [],
		sermons: [],
		roles: ["Carpenter", "Husband"]
	},
	{
		id: "james-brother",
		title: "James (brother of Jesus)",
		kind: "Person",
		group: "People",
		summary: "Named among Jesus’ brothers. He does not believe during the ministry (John 7:5). After the resurrection he is a pillar in Jerusalem and the traditional voice of the letter of James.",
		aliases: [
			"james",
			"brother of jesus",
			"james the just"
		],
		questions: [],
		people: [{
			title: "Jesus Christ",
			note: "Brother",
			topicId: "jesus-christ"
		}],
		places: [{
			title: "Jerusalem",
			note: "Leadership",
			topicId: "jerusalem"
		}],
		things: [],
		events: [],
		speech: [],
		passages: [
			"Mark 6:3",
			"John 7:5",
			"1 Corinthians 15:7",
			"Galatians 1:19",
			"James 1:1"
		],
		seeAlso: ["Acts 15:13–21"],
		related: ["jesus-christ", "family"],
		dictionary: [],
		theology: [],
		sermons: [],
		roles: ["Brother", "Elder"]
	},
	{
		id: "john-baptist",
		title: "John the Baptist",
		kind: "Person",
		group: "People",
		summary: "Prophet in the wilderness who prepares the way, baptizes Jesus, and points to him as the Lamb of God. Executed by Herod Antipas.",
		aliases: [
			"john the baptist",
			"baptist",
			"forerunner"
		],
		questions: [{
			q: "Why does John baptize the one he says is greater?",
			a: "John expects the stronger one to baptize with Spirit and fire (Matthew 3:11). Jesus still enters the water. John later says, “He must increase, but I must decrease” (John 3:30)."
		}],
		people: [{
			title: "Jesus Christ",
			note: "The one who comes after",
			topicId: "jesus-christ"
		}],
		places: [{
			title: "Jordan",
			note: "Baptism",
			ref: "Matthew 3:6"
		}],
		things: [],
		events: [{
			title: "Baptism of Jesus",
			kind: "Turning point",
			ref: "Matthew 3:13",
			body: "John consents and baptizes Jesus. He will later send disciples to ask whether Jesus is the one who should come (Matthew 11:2)."
		}],
		speech: [{
			title: "Behold the Lamb",
			kind: "Witness",
			ref: "John 1:29",
			body: "John identifies Jesus as the Lamb of God who takes away the sin of the world, and says he saw the Spirit remain on him."
		}],
		passages: [
			"Isaiah 40:3",
			"Matthew 3:1",
			"Matthew 11:11",
			"Mark 6:17",
			"John 1:29",
			"John 3:30"
		],
		seeAlso: ["Matthew 3", "John 1:19–34"],
		related: ["jesus-christ", "baptism"],
		dictionary: [study("John the Baptist", "Son of Zacharias and Elisabeth, a Nazarite-like figure in the wilderness. He preaches repentance, baptizes in the Jordan, and is imprisoned and beheaded for rebuking Herod’s marriage (Mark 6).")],
		theology: [],
		sermons: [],
		roles: ["Prophet", "Forerunner"]
	},
	{
		id: "peter",
		title: "Peter",
		kind: "Person",
		group: "People",
		summary: "Simon, renamed Peter. A fisherman, the first to confess Jesus as Christ, the one who denies him, and a leading witness of the resurrection in Acts.",
		aliases: [
			"peter",
			"simon peter",
			"cephas"
		],
		questions: [],
		people: [{
			title: "Jesus Christ",
			note: "Lord",
			topicId: "jesus-christ"
		}],
		places: [{
			title: "Galilee",
			note: "Call",
			topicId: "galilee"
		}, {
			title: "Jerusalem",
			note: "Pentecost",
			topicId: "jerusalem"
		}],
		things: [],
		events: [{
			title: "Confession at Caesarea Philippi",
			kind: "Turning point",
			ref: "Matthew 16:15",
			body: "Peter says, “Thou art the Christ, the Son of the living God.” Jesus speaks of the rock and, immediately, of the cross."
		}, {
			title: "Denial and restoration",
			kind: "Turning point",
			ref: "Luke 22:54",
			body: "Peter denies Jesus three times. John 21 tells a breakfast by the sea and a threefold “lovest thou me?”"
		}],
		speech: [],
		passages: [
			"Matthew 4:18",
			"Matthew 16:16",
			"Luke 22:54",
			"John 21:15",
			"Acts 2:14",
			"Acts 4:11"
		],
		seeAlso: ["Matthew 16:13–23", "John 21"],
		related: [
			"jesus-christ",
			"church",
			"cornerstone"
		],
		dictionary: [],
		theology: [],
		sermons: [],
		roles: ["Apostle", "Fisherman"]
	},
	{
		id: "paul",
		title: "Paul the Apostle",
		kind: "Person",
		group: "People",
		summary: "A Pharisee who persecuted the church, met the risen Jesus on the Damascus road, and carried the gospel through the Gentile world. His letters are the largest voice in the New Testament after the Gospels.",
		aliases: [
			"paul",
			"saul",
			"apostle paul"
		],
		questions: [{
			q: "Does Paul preach a different gospel from Jesus?",
			a: "Paul says he received what he also delivered: that Christ died for our sins, was buried, and rose (1 Corinthians 15:3). He argues fiercely that adding the law as a second ground of acceptance nullifies grace (Galatians 1–2). The shape matches Jesus’ own word of a ransom and a new covenant, pressed out to the nations."
		}],
		people: [],
		places: [{
			title: "Jerusalem",
			note: "Dispute and collection",
			topicId: "jerusalem"
		}],
		things: [],
		events: [{
			title: "Damascus road",
			kind: "Calling",
			ref: "Acts 9:1",
			body: "Saul, breathing threats, is confronted by Jesus. He is blinded, baptized, and begins to proclaim that Jesus is the Son of God."
		}],
		speech: [],
		passages: [
			"Acts 9:1",
			"Acts 13:38",
			"Romans 1:16",
			"Romans 3:23",
			"Galatians 2:16",
			"Philippians 3:7"
		],
		seeAlso: ["Acts 9", "Romans 1:1–17"],
		related: [
			"grace",
			"faith",
			"church",
			"salvation"
		],
		dictionary: [study("Paul", "Also called Saul, of Tarsus, a Benjamite and Pharisee, a Roman citizen. Acts and his letters agree on the turn: persecutor, then apostle to the Gentiles.")],
		theology: [],
		sermons: [],
		roles: ["Apostle", "Letter writer"]
	},
	{
		id: "moses",
		title: "Moses",
		kind: "Person",
		group: "People",
		summary: "The prophet who leads Israel out of Egypt, receives the law at Sinai, and mediates the covenant. The Gospels set Jesus beside him, not as a rival storyteller but as the one of whom the law spoke.",
		aliases: ["moses", "lawgiver"],
		questions: [],
		people: [],
		places: [],
		things: [],
		events: [{
			title: "The bush and the name",
			kind: "Calling",
			ref: "Exodus 3:1",
			body: "God calls Moses from the bush and gives the name I AM. The exodus that follows is the great Old Testament pattern of redemption."
		}],
		speech: [],
		passages: [
			"Exodus 3:14",
			"Exodus 20:1",
			"Deuteronomy 18:15",
			"John 1:17",
			"Hebrews 3:1"
		],
		seeAlso: ["Exodus 3", "Deuteronomy 34"],
		related: ["covenant", "jesus-christ"],
		dictionary: [study("Moses", "Son of Amram, raised in Pharaoh’s house, fugitive in Midian, sent to bring Israel out. The law, the tabernacle instructions, and Deuteronomy’s sermons are attached to his name.")],
		theology: [],
		sermons: [],
		roles: ["Prophet", "Mediator"]
	},
	{
		id: "david",
		title: "David",
		kind: "Person",
		group: "People",
		summary: "Shepherd, king, psalmist, and the name most often used when the prophets speak of a coming ruler. Jesus is called Son of David in the Gospels.",
		aliases: ["david", "son of david"],
		questions: [],
		people: [],
		places: [{
			title: "Bethlehem",
			note: "His town, and Jesus’ birthplace",
			topicId: "bethlehem"
		}, {
			title: "Jerusalem",
			note: "His city",
			topicId: "jerusalem"
		}],
		things: [],
		events: [],
		speech: [],
		passages: [
			"1 Samuel 16:1",
			"2 Samuel 7:12",
			"Psalms 23:1",
			"Psalms 110:1",
			"Matthew 22:41",
			"Romans 1:3"
		],
		seeAlso: ["2 Samuel 7", "Psalms 110"],
		related: [
			"messiah",
			"jesus-christ",
			"bethlehem"
		],
		dictionary: [],
		theology: [],
		sermons: [],
		roles: ["King", "Psalmist"]
	},
	{
		id: "abraham",
		title: "Abraham",
		kind: "Person",
		group: "People",
		summary: "Called out of Ur. Promised a land, a people, and a blessing for all families of the earth. Paul reads the promise as the gospel announced beforehand.",
		aliases: ["abraham", "abram"],
		questions: [],
		people: [],
		places: [],
		things: [],
		events: [{
			title: "The call",
			kind: "Calling",
			ref: "Genesis 12:1",
			body: "Leave country and kindred. The blessing aimed through him reaches “all families of the earth.”"
		}],
		speech: [],
		passages: [
			"Genesis 12:1",
			"Genesis 15:6",
			"Genesis 22:1",
			"Romans 4:3",
			"Galatians 3:8",
			"Hebrews 11:8"
		],
		seeAlso: [
			"Genesis 12",
			"Genesis 15",
			"Romans 4"
		],
		related: [
			"faith",
			"covenant",
			"grace"
		],
		dictionary: [study("Abraham", "Father of a multitude. Genesis 15:6 says he believed God, and it was counted to him for righteousness — the sentence Paul will build on.")],
		theology: [],
		sermons: [],
		roles: ["Patriarch"]
	},
	{
		id: "rahab",
		title: "Rahab",
		kind: "Person",
		group: "People",
		summary: "A woman of Jericho who hides the Israelite spies, confesses that the Lord has given them the land, and is spared. She appears in Matthew’s genealogy and in the roll of faith.",
		aliases: ["rahab"],
		questions: [{
			q: "Does God forgive past sins like Rahab’s?",
			a: "Joshua 2 does not tidy Rahab’s past; it records her protection of the spies and her confession. She and her house are brought out (Joshua 6:25). Hebrews 11:31 and James 2:25 remember her by faith and by the act that fit the faith. Matthew 1 places her in the line that leads to Jesus. The Bible’s answer is not that the past was small. It is that mercy received her."
		}],
		people: [],
		places: [],
		things: [],
		events: [{
			title: "The spies in Jericho",
			kind: "Turning point",
			ref: "Joshua 2:1",
			body: "Rahab hides the spies, ties their safety to the scarlet line, and asks that her family be saved. Joshua 6 says she dwelt in Israel."
		}],
		speech: [],
		passages: [
			"Joshua 2:1",
			"Joshua 6:25",
			"Matthew 1:5",
			"Hebrews 11:31",
			"James 2:25"
		],
		seeAlso: ["Joshua 2", "Hebrews 11:31"],
		related: [
			"faith",
			"forgiveness",
			"salvation"
		],
		dictionary: [study("Rahab", "An inhabitant of Jericho who received the spies. The New Testament cites her as an instance of faith that acted, and Matthew includes her among the mothers in Jesus’ genealogy.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "holy-spirit",
		title: "Holy Spirit",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "The Spirit of God who hovers over creation, rests on the servant, descends on Jesus, and is poured out on the church. A person who teaches, grieves, and gives gifts — not a force the church owns.",
		aliases: [
			"holy ghost",
			"spirit",
			"comforter",
			"paraclete"
		],
		questions: [{
			q: "Is the Spirit a power or a person?",
			a: "Scripture can speak of being filled with the Spirit as with power. It also says the Spirit speaks, can be grieved (Ephesians 4:30), and, in John 14–16, teaches and witnesses. Jesus uses personal language for the Comforter. Power is what the person gives."
		}],
		people: [],
		places: [],
		things: [],
		events: [{
			title: "Pentecost",
			kind: "Turning point",
			ref: "Acts 2:1",
			body: "The Spirit comes on the waiting disciples with wind and fire. They speak the mighty works of God, and Peter preaches Jesus risen."
		}],
		speech: [],
		passages: [
			"Genesis 1:2",
			"Isaiah 61:1",
			"Matthew 3:16",
			"John 14:16",
			"Acts 1:8",
			"Acts 2:1",
			"Romans 8:26",
			"Galatians 5:22"
		],
		seeAlso: [
			"John 14:15–26",
			"Acts 2",
			"Romans 8"
		],
		related: [
			"jesus-christ",
			"church",
			"baptism"
		],
		dictionary: [study("Holy Spirit", "Called also the Holy Ghost in the King James Version. He is present at creation, inspires prophets, anoints Jesus, and indwells believers. The Nicene confession calls him Lord and giver of life, worshipped with the Father and the Son.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "faith",
		title: "Faith",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "Trust that takes God at his word. In Paul it is the hand that receives righteousness as a gift. In Hebrews it is endurance that acts on what it does not yet see. In James it is dead if it never moves.",
		aliases: [
			"belief",
			"believe",
			"trust"
		],
		questions: [{
			q: "Do Paul and James contradict each other on faith?",
			a: "Paul denies that works of the law are the ground of being justified (Romans 3:28). James denies that a bare claim, with no deeds, is living faith (James 2:14–26). Both cite Abraham. Read together: faith alone receives, and the faith that receives is never finally alone."
		}],
		people: [{
			title: "Abraham",
			note: "Believed God",
			topicId: "abraham"
		}, {
			title: "Rahab",
			note: "Received the spies",
			topicId: "rahab"
		}],
		places: [],
		things: [],
		events: [],
		speech: [],
		passages: [
			"Genesis 15:6",
			"Habakkuk 2:4",
			"Romans 1:17",
			"Romans 4:3",
			"Ephesians 2:8",
			"Hebrews 11:1",
			"James 2:17"
		],
		seeAlso: [
			"Romans 4",
			"Hebrews 11",
			"James 2:14–26"
		],
		related: [
			"grace",
			"salvation",
			"abraham",
			"rahab"
		],
		dictionary: [study("Faith", "In general, the persuasion that a word is true, and the trust that acts on it. Its primary idea in Scripture is not bare opinion. Abraham believed God. Hebrews 11 calls faith the substance of things hoped for.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "grace",
		title: "Grace",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "God’s favor given freely, not paid for. John says the Word is full of grace and truth. Paul says salvation is by grace through faith, and that grace trains a new life rather than licensing sin.",
		aliases: [
			"favour",
			"favor",
			"gift"
		],
		questions: [],
		people: [],
		places: [],
		things: [],
		events: [],
		speech: [],
		passages: [
			"John 1:14",
			"John 1:17",
			"Romans 3:24",
			"Romans 5:8",
			"Romans 6:1",
			"Ephesians 2:8",
			"Titus 2:11"
		],
		seeAlso: ["Ephesians 2:1–10", "Romans 5"],
		related: [
			"faith",
			"salvation",
			"paul"
		],
		dictionary: [study("Grace", "The free and undeserved favour of God. It is not a substance stored up, and it is not a wage. In the New Testament it is God’s saving kindness in Christ, received by faith.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "prayer",
		title: "Prayer",
		kind: "Theme",
		group: "Themes",
		summary: "Speech to God: praise, confession, asking, and silence. Jesus both prays and teaches a form. Paul says the Spirit helps when we do not know what to ask.",
		aliases: [
			"pray",
			"lords prayer",
			"intercession"
		],
		questions: [{
			q: "What is the prayer of Jabez asking for?",
			a: "1 Chronicles 4:10 is a short request: bless me, enlarge my coast, keep thy hand with me, keep me from evil. It sits in a genealogy, not a treatise. It is honest asking. It is not a mechanism that obligates God, and the chronicler simply says God granted what he requested."
		}],
		people: [],
		places: [],
		things: [],
		events: [],
		speech: [{
			title: "The Lord’s prayer",
			kind: "Prayer",
			ref: "Matthew 6:9",
			body: "Our Father, hallowed name, kingdom, bread, forgiveness, deliverance. Luke 11 gives a shorter form after the disciples ask to be taught."
		}],
		passages: [
			"1 Chronicles 4:10",
			"Psalms 51:1",
			"Matthew 6:9",
			"Luke 11:1",
			"John 17:1",
			"Romans 8:26",
			"James 1:5"
		],
		seeAlso: ["Matthew 6:5–15", "John 17"],
		related: [
			"faith",
			"jesus-christ",
			"holy-spirit"
		],
		dictionary: [study("Prayer", "Asking of God, and also adoration, confession, and thanksgiving. Jesus criticizes prayer performed for an audience and prayer that multiplies words as if God were reluctant (Matthew 6).")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "church",
		title: "Church",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "The assembly of those called in Christ. In the Gospels the word is rare; in Acts and the letters it is the people, local and worldwide, built on the apostles’ witness with Christ as cornerstone.",
		aliases: [
			"assembly",
			"body of christ",
			"house of god"
		],
		questions: [{
			q: "Is the church the new house of Israel?",
			a: "Paul says Gentiles who were far off are made near, and that the two are one new man, built into a holy temple (Ephesians 2:11–22). He also says God has not cast away his people (Romans 11:1) and pictures Gentiles as branches grafted into an older olive. “Replacement” is too crude. The New Testament’s picture is inclusion in Israel’s promises through Israel’s Messiah, with a warning against Gentile pride."
		}],
		people: [{
			title: "Peter",
			note: "Early witness",
			topicId: "peter"
		}, {
			title: "Paul the Apostle",
			note: "Apostle to the Gentiles",
			topicId: "paul"
		}],
		places: [{
			title: "Jerusalem",
			note: "The first congregation",
			topicId: "jerusalem"
		}],
		things: [],
		events: [{
			title: "Pentecost",
			kind: "Birth of the public witness",
			ref: "Acts 2:1",
			body: "About three thousand are baptized. They continue in the apostles’ doctrine, fellowship, breaking of bread, and prayers."
		}],
		speech: [],
		passages: [
			"Matthew 16:18",
			"Acts 2:42",
			"1 Corinthians 12:12",
			"Ephesians 2:19",
			"Ephesians 4:4",
			"1 Peter 2:9"
		],
		seeAlso: [
			"Ephesians 2:11–22",
			"Romans 11",
			"Acts 2"
		],
		related: [
			"holy-spirit",
			"cornerstone",
			"baptism",
			"paul"
		],
		dictionary: [study("Church", "From the Greek ekklesia, an assembly called out. It can mean a local gathering or the whole people of Christ. It is not a building in the New Testament’s ordinary use.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "resurrection",
		title: "Resurrection",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "God raises the dead. The claim at the center of the New Testament is that he has raised Jesus, bodily, as the firstfruits of a resurrection still to come.",
		aliases: [
			"risen",
			"raised",
			"empty tomb"
		],
		questions: [{
			q: "How do the accounts describe the resurrection?",
			a: "They describe an empty tomb, grave clothes, fear, and meetings with Jesus who eats, speaks, and shows his wounds. They do not describe the moment the body is quickened. Paul argues that if Christ is not raised, faith is vain (1 Corinthians 15:14)."
		}],
		people: [{
			title: "Jesus Christ",
			note: "The firstfruits",
			topicId: "jesus-christ"
		}],
		places: [{
			title: "Jerusalem",
			note: "Tomb and appearances",
			topicId: "jerusalem"
		}],
		things: [],
		events: [{
			title: "The first day",
			kind: "Miracle",
			ref: "Matthew 28:1",
			body: "Women come to the tomb. An angel says he is not here, for he is risen. Later meetings are told in Luke 24 and John 20–21."
		}],
		speech: [],
		passages: [
			"Matthew 28:6",
			"Luke 24:1",
			"John 20:19",
			"Acts 2:24",
			"1 Corinthians 15:3",
			"Revelation 21:4"
		],
		seeAlso: [
			"Matthew 28",
			"John 20",
			"1 Corinthians 15"
		],
		related: [
			"jesus-christ",
			"cross",
			"salvation"
		],
		dictionary: [],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "covenant",
		title: "Covenant",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "A pledged bond. God makes covenants with Noah, Abraham, Israel at Sinai, and David. The prophets speak of a new covenant written on the heart. Jesus calls the cup the new covenant in his blood.",
		aliases: ["testament", "new covenant"],
		questions: [],
		people: [
			{
				title: "Abraham",
				note: "Promise",
				topicId: "abraham"
			},
			{
				title: "Moses",
				note: "Sinai",
				topicId: "moses"
			},
			{
				title: "David",
				note: "A house forever",
				topicId: "david"
			}
		],
		places: [],
		things: [],
		events: [],
		speech: [],
		passages: [
			"Genesis 12:1",
			"Genesis 15:18",
			"Exodus 19:5",
			"Jeremiah 31:31",
			"Luke 22:20",
			"Hebrews 8:6"
		],
		seeAlso: [
			"Jeremiah 31:31–34",
			"Hebrews 8",
			"Luke 22:14–20"
		],
		related: [
			"abraham",
			"moses",
			"grace",
			"jesus-christ"
		],
		dictionary: [study("Covenant", "A binding promise, often sealed with a sign: rainbow, circumcision, sabbath, the cup. The King James “testament” in several places translates the same idea. Hebrews argues the new covenant has a better priest and a better sacrifice.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "sin",
		title: "Sin",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "Missing the mark, rebellion, and a power that enslaves. Genesis 3 tells a first disobedience. Paul says all have sinned. The gospel’s answer is not denial of the diagnosis but a death and a gift.",
		aliases: [
			"transgression",
			"iniquity",
			"sinners"
		],
		questions: [{
			q: "Are unholy desires themselves sin?",
			a: "Scripture treats desire that conceives and bears sin as already crooked (James 1:14–15), and Jesus presses the law to anger and lust (Matthew 5:21–28). It also distinguishes temptation from sin: he was tempted without sinning (Hebrews 4:15). A desire resisted is not the same as a desire embraced, but Christians have not called the inner bend “neutral.”"
		}],
		people: [],
		places: [],
		things: [],
		events: [],
		speech: [],
		passages: [
			"Genesis 3:1",
			"Psalms 51:1",
			"Isaiah 53:5",
			"Matthew 5:21",
			"Romans 3:23",
			"Romans 6:23",
			"James 1:14",
			"1 John 1:8"
		],
		seeAlso: [
			"Genesis 3",
			"Romans 3",
			"Romans 6"
		],
		related: [
			"salvation",
			"grace",
			"cross",
			"forgiveness"
		],
		dictionary: [study("Sin", "Any want of conformity to, or transgression of, the law of God. The Bible uses several words: missing the mark, twisting, rebellion. It is both act and condition.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "kingdom",
		title: "Kingdom of God",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "God’s reign. Jesus announces that it has come near, tells parables of its hidden growth, and teaches his disciples to pray for it. It is present in his works and still awaited in fullness.",
		aliases: ["kingdom of heaven", "reign of god"],
		questions: [],
		people: [{
			title: "Jesus Christ",
			note: "The king who serves",
			topicId: "jesus-christ"
		}],
		places: [{
			title: "Galilee",
			note: "First preaching",
			topicId: "galilee"
		}],
		things: [],
		events: [],
		speech: [{
			title: "Parables",
			kind: "Parables",
			ref: "Matthew 13:3",
			body: "Seed, leaven, treasure, net. The kingdom does not arrive like a parade. It arrives like seed, and it judges like a net."
		}],
		passages: [
			"Daniel 7:14",
			"Matthew 4:17",
			"Matthew 5:3",
			"Matthew 6:10",
			"Matthew 13:3",
			"Mark 1:15",
			"Luke 17:20"
		],
		seeAlso: ["Matthew 13", "Mark 1:14–15"],
		related: [
			"jesus-christ",
			"church",
			"prayer"
		],
		dictionary: [study("Kingdom of God", "The rule of God. Matthew often says “kingdom of heaven,” a reverent turn of phrase with the same meaning in most of his parables. It is God’s reign breaking in, not a map of private feelings.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "salvation",
		title: "Salvation",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "Rescue. In the exodus it is deliverance from slavery. In the Gospels it is forgiveness, healing, and the life Jesus gives. Paul ties it to grace, faith, and the cross, and says it will be finished when the body is redeemed.",
		aliases: [
			"saved",
			"save",
			"redemption"
		],
		questions: [],
		people: [{
			title: "Jesus Christ",
			note: "Named for saving",
			topicId: "jesus-christ"
		}],
		places: [],
		things: [{
			title: "Cross",
			note: "The place of the ransom",
			topicId: "cross"
		}],
		events: [],
		speech: [],
		passages: [
			"Exodus 14:13",
			"Matthew 1:21",
			"Mark 10:45",
			"John 3:16",
			"Acts 4:12",
			"Romans 1:16",
			"Ephesians 2:8"
		],
		seeAlso: ["Romans 3:21–26", "Ephesians 2:1–10"],
		related: [
			"grace",
			"faith",
			"cross",
			"jesus-christ"
		],
		dictionary: [study("Salvation", "Deliverance, whether from enemies, sickness, or sin and death. The New Testament’s great use is rescue from guilt and from the power of sin, accomplished by Christ and received by faith.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "love",
		title: "Love",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "Not first a feeling. In Scripture love is God’s giving and the church’s debt. Jesus names the great commands. John says God is love because he sent the Son. Paul describes love’s manners.",
		aliases: ["charity", "loved"],
		questions: [],
		people: [],
		places: [],
		things: [],
		events: [],
		speech: [],
		passages: [
			"Deuteronomy 6:5",
			"Matthew 22:37",
			"John 3:16",
			"John 13:34",
			"1 Corinthians 13:4",
			"1 John 4:8"
		],
		seeAlso: [
			"1 Corinthians 13",
			"1 John 4",
			"Matthew 22:34–40"
		],
		related: [
			"jesus-christ",
			"grace",
			"church"
		],
		dictionary: [study("Love", "The King James often uses “charity” in Paul for the love that suffers long. Jesus ties love of God to love of neighbor and calls both the hanging-point of the law.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "messiah",
		title: "Messiah",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "The anointed king Israel hoped for. The Greek “Christ” translates it. The surprise of the Gospels is a Messiah who suffers, rises, and only then reigns openly.",
		aliases: ["christ", "anointed"],
		questions: [],
		people: [{
			title: "David",
			note: "The pattern of the king",
			topicId: "david"
		}, {
			title: "Jesus Christ",
			note: "Confessed as Messiah",
			topicId: "jesus-christ"
		}],
		places: [{
			title: "Bethlehem",
			note: "Micah’s town",
			topicId: "bethlehem"
		}],
		things: [],
		events: [],
		speech: [],
		passages: [
			"2 Samuel 7:12",
			"Psalms 2:7",
			"Isaiah 9:6",
			"Isaiah 53:5",
			"Micah 5:2",
			"Matthew 16:16",
			"John 4:25"
		],
		seeAlso: [
			"Isaiah 9",
			"Isaiah 53",
			"Matthew 16"
		],
		related: [
			"jesus-christ",
			"david",
			"kingdom"
		],
		dictionary: [study("Messiah", "Anointed one. Priests and kings were anointed; the hope narrowed onto a son of David who would judge justly and gather the people. “Christ” is not Jesus’ family name.")],
		theology: [],
		sermons: [],
		roles: ["King"]
	},
	{
		id: "word",
		title: "Word (Logos)",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "John’s title for the Son. The Word was with God and was God, the agent of creation, and the one who became flesh and dwelt among us.",
		aliases: ["logos", "the word"],
		questions: [],
		people: [{
			title: "Jesus Christ",
			note: "The Word made flesh",
			topicId: "jesus-christ"
		}],
		places: [],
		things: [],
		events: [],
		speech: [],
		passages: [
			"John 1:1",
			"John 1:14",
			"1 John 1:1",
			"Revelation 19:13",
			"Hebrews 1:1"
		],
		seeAlso: ["John 1:1–18"],
		related: ["jesus-christ", "holy-spirit"],
		dictionary: [{
			source: "Easton’s Bible Dictionary",
			headword: "Word, The",
			cite: "Easton, M. G. (1897), p. 695 in many printings",
			body: "Word, The — (Gr. Logos), one of the titles of our Lord, found only in the writings of John (John 1:1–14; 1 John 1:1; Rev. 19:13). As such, Christ is the revealer of God."
		}],
		theology: [],
		sermons: [{
			title: "Christ the Creator",
			preacher: "Alford, Henry",
			year: "1856",
			ref: "John 1:3",
			body: "Alford preaches creation as the work of the Word, so the redeemer is the world’s maker. Text: John 1:3."
		}],
		roles: []
	},
	{
		id: "cornerstone",
		title: "Cornerstone",
		kind: "Theme",
		group: "Themes",
		summary: "A building stone the builders rejected, which God makes the head of the corner. Psalm 118, Isaiah 28, Jesus’ parable, Peter, and Paul all use the image for the Messiah.",
		aliases: [
			"corner stone",
			"head of the corner",
			"chief corner stone"
		],
		questions: [{
			q: "Where is Jesus called the cornerstone in Scripture?",
			a: "Psalm 118:22 says the stone the builders refused is become the head of the corner. Jesus applies the psalm to himself (Matthew 21:42; Mark 12:10; Luke 20:17). Peter repeats it to the council (Acts 4:11) and in 1 Peter 2:6–7, joining it to Isaiah 28:16. Paul says Jesus Christ himself is the chief corner stone of the household of God (Ephesians 2:20)."
		}],
		people: [{
			title: "Jesus Christ",
			note: "The stone",
			topicId: "jesus-christ"
		}, {
			title: "Peter",
			note: "Preaches the stone",
			topicId: "peter"
		}],
		places: [],
		things: [],
		events: [],
		speech: [],
		passages: [
			"Psalms 118:22",
			"Isaiah 28:16",
			"Matthew 21:42",
			"Acts 4:11",
			"Ephesians 2:20",
			"1 Peter 2:6"
		],
		seeAlso: [
			"Psalm 118:22–23",
			"1 Peter 2:4–8",
			"Ephesians 2:19–22"
		],
		related: [
			"jesus-christ",
			"church",
			"messiah"
		],
		dictionary: [study("Cornerstone", "The stone that sets the line of a building. Scripture uses it for the one on whom God’s house depends. The scandal is that the qualified builders throw it out.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "baptism",
		title: "Baptism",
		kind: "Doctrine",
		group: "Doctrines",
		summary: "Washing with water tied to repentance in John, and, after the resurrection, to the name of the Father, Son, and Holy Spirit. It marks entrance and pictures death and rising with Christ.",
		aliases: ["baptize", "baptized"],
		questions: [],
		people: [{
			title: "John the Baptist",
			note: "Baptism of repentance",
			topicId: "john-baptist"
		}],
		places: [],
		things: [],
		events: [{
			title: "Jesus’ baptism",
			kind: "Turning point",
			ref: "Matthew 3:13",
			body: "Jesus is baptized to “fulfil all righteousness.” The Spirit and the voice mark the beloved Son."
		}],
		speech: [],
		passages: [
			"Matthew 3:13",
			"Matthew 28:19",
			"Acts 2:38",
			"Romans 6:3",
			"Galatians 3:27"
		],
		seeAlso: ["Matthew 28:18–20", "Romans 6:1–11"],
		related: [
			"john-baptist",
			"church",
			"holy-spirit"
		],
		dictionary: [study("Baptism", "The application of water as a sign. John’s baptism prepared Israel. Christian baptism is into Christ’s death and into the triune name. The New Testament connects it with faith, not with magic.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "cross",
		title: "Cross",
		kind: "Thing",
		group: "Things",
		summary: "A Roman instrument of shameful death. The New Testament will not treat it as an accident: Jesus speaks of it ahead of time, and Paul calls the message of the cross the power of God.",
		aliases: [
			"crucifixion",
			"calvary",
			"golgotha"
		],
		questions: [],
		people: [{
			title: "Jesus Christ",
			note: "Crucified and risen",
			topicId: "jesus-christ"
		}],
		places: [{
			title: "Jerusalem",
			note: "Outside the gate",
			topicId: "jerusalem"
		}],
		things: [],
		events: [{
			title: "The crucifixion",
			kind: "Passion",
			ref: "Mark 15:22",
			body: "Jesus is crucified at Golgotha between two thieves, mocked, and dead by evening. Joseph of Arimathea buries him."
		}],
		speech: [],
		passages: [
			"Mark 10:45",
			"Mark 15:22",
			"John 19:17",
			"John 19:30",
			"1 Corinthians 1:18",
			"Philippians 2:8",
			"Hebrews 12:2"
		],
		seeAlso: [
			"Mark 15",
			"John 19",
			"Isaiah 53"
		],
		related: [
			"jesus-christ",
			"resurrection",
			"salvation",
			"sin"
		],
		dictionary: [study("Cross", "The stake on which Jesus was put to death. Christians did not choose it as a symbol because it was attractive. Paul says it is foolishness to those who are perishing and the power of God to those being saved.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "bethlehem",
		title: "Bethlehem",
		kind: "Place",
		group: "Places",
		summary: "A small town in Judah, David’s city, named by Micah as the place of a ruler, and by Matthew and Luke as Jesus’ birthplace.",
		aliases: ["bethlehem ephratah", "city of david"],
		questions: [],
		people: [{
			title: "David",
			note: "Anointed here",
			topicId: "david"
		}, {
			title: "Jesus Christ",
			note: "Born here",
			topicId: "jesus-christ"
		}],
		places: [],
		things: [],
		events: [{
			title: "The birth",
			kind: "Fulfillment",
			ref: "Luke 2:4",
			body: "Joseph goes up from Nazareth to Bethlehem for the registration, because he is of David’s house. Mary lays the child in a manger."
		}],
		speech: [],
		passages: [
			"Ruth 1:1",
			"1 Samuel 16:1",
			"Micah 5:2",
			"Matthew 2:1",
			"Luke 2:4"
		],
		seeAlso: [
			"Micah 5:2",
			"Luke 2:1–20",
			"Matthew 2"
		],
		related: [
			"jesus-christ",
			"david",
			"messiah"
		],
		dictionary: [],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "nazareth",
		title: "Nazareth",
		kind: "Place",
		group: "Places",
		summary: "A town in Galilee where Jesus grows up. Nathaniel’s “can any good thing come out of Nazareth?” shows its modest reputation. Jesus is rejected in its synagogue.",
		aliases: ["nazarene"],
		questions: [],
		people: [
			{
				title: "Jesus Christ",
				note: "Called a Nazarene",
				topicId: "jesus-christ"
			},
			{
				title: "Mary (mother of Jesus)",
				note: "Home",
				topicId: "mary"
			},
			{
				title: "Joseph (husband of Mary)",
				note: "Carpenter",
				topicId: "joseph"
			}
		],
		places: [{
			title: "Galilee",
			note: "Region",
			topicId: "galilee"
		}],
		things: [],
		events: [{
			title: "Synagogue rejection",
			kind: "Turning point",
			ref: "Luke 4:16",
			body: "Jesus reads Isaiah 61 and says the scripture is fulfilled. The town that knew him tries to throw him off a hill."
		}],
		speech: [],
		passages: [
			"Matthew 2:23",
			"Luke 4:16",
			"John 1:46"
		],
		seeAlso: ["Luke 4:16–30"],
		related: ["jesus-christ", "galilee"],
		dictionary: [],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "jerusalem",
		title: "Jerusalem",
		kind: "Place",
		group: "Places",
		summary: "The city of David, the temple, the cross, the resurrection appearances, and Pentecost. Jesus weeps over it. The prophets both judge it and promise its peace.",
		aliases: ["zion", "salem"],
		questions: [],
		people: [{
			title: "Jesus Christ",
			note: "Crucified outside the city",
			topicId: "jesus-christ"
		}],
		places: [],
		things: [{
			title: "Cross",
			note: "Outside the gate",
			topicId: "cross"
		}],
		events: [{
			title: "Entry and passion",
			kind: "Passion",
			ref: "Luke 19:41",
			body: "Jesus weeps over the city, cleanses the temple courts in the other Gospels, and within the week is crucified nearby."
		}],
		speech: [],
		passages: [
			"Psalms 122:1",
			"Isaiah 2:3",
			"Luke 19:41",
			"John 19:17",
			"Acts 1:8",
			"Acts 2:1"
		],
		seeAlso: ["Luke 19:41–44", "Acts 2"],
		related: [
			"jesus-christ",
			"cross",
			"church",
			"david"
		],
		dictionary: [],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "galilee",
		title: "Galilee",
		kind: "Place",
		group: "Places",
		summary: "The northern region of Jesus’ upbringing and most of his ministry: calls by the sea, sermons, healings, and the prediction that he would go to Jerusalem to suffer.",
		aliases: ["sea of galilee"],
		questions: [],
		people: [{
			title: "Jesus Christ",
			note: "Galilean ministry",
			topicId: "jesus-christ"
		}],
		places: [{
			title: "Nazareth",
			note: "Town",
			topicId: "nazareth"
		}],
		things: [],
		events: [],
		speech: [{
			title: "Sermon on the mount",
			kind: "Discourse",
			ref: "Matthew 5:1",
			body: "A Galilean hillside becomes the setting for the kingdom’s charter in Matthew."
		}],
		passages: [
			"Isaiah 9:1",
			"Matthew 4:12",
			"Matthew 5:1",
			"Mark 1:14",
			"John 7:41"
		],
		seeAlso: ["Matthew 4:12–25", "Isaiah 9:1–2"],
		related: [
			"jesus-christ",
			"nazareth",
			"kingdom"
		],
		dictionary: [],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "suffering",
		title: "Suffering",
		kind: "Theme",
		group: "Themes",
		summary: "Scripture does not explain every sorrow. It does refuse to call God absent from it. Job protests. The psalms lament. The servant suffers for others. Jesus weeps, and the church is told not to be surprised by a fiery trial.",
		aliases: [
			"pain",
			"affliction",
			"lament",
			"grief"
		],
		questions: [{
			q: "How does the life of Jesus meet suffering?",
			a: "He feeds hungry crowds, weeps at a tomb, sweats in a garden, and dies a real death. Hebrews 4:15–16 says approach the throne of grace because the priest has felt weakness. Romans 8 says the whole creation groans, and that nothing in suffering separates from God’s love."
		}],
		people: [{
			title: "Jesus Christ",
			note: "A sufferer who saves",
			topicId: "jesus-christ"
		}],
		places: [],
		things: [{
			title: "Cross",
			note: "The central suffering",
			topicId: "cross"
		}],
		events: [],
		speech: [],
		passages: [
			"Job 1:20",
			"Psalms 22:1",
			"Isaiah 53:5",
			"John 11:35",
			"Romans 8:18",
			"Hebrews 4:15",
			"1 Peter 4:12"
		],
		seeAlso: [
			"Psalm 22",
			"Romans 8:18–39",
			"Hebrews 4:14–16"
		],
		related: [
			"jesus-christ",
			"prayer",
			"cross"
		],
		dictionary: [],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "forgiveness",
		title: "Forgiveness",
		kind: "Theme",
		group: "Themes",
		summary: "God releasing a debt, and the church commanded to release one another. Jesus ties the two together in the prayer he taught, and tells Peter there is no small arithmetic of pardon.",
		aliases: [
			"forgive",
			"pardon",
			"mercy"
		],
		questions: [{
			q: "Does God forgive past sins like Rahab’s?",
			a: "Rahab’s story is one exhibit: a compromised past, a real confession, a real mercy (Joshua 2; 6:25). The wider answer is the gospel itself. Psalm 51 asks for a clean heart. 1 John 1:9 ties confession to forgiveness. Forgiveness is not amnesia about harm; it is God not counting the sin against the one who comes (Psalm 32:1; Romans 4:7)."
		}],
		people: [{
			title: "Rahab",
			note: "Spared and remembered",
			topicId: "rahab"
		}],
		places: [],
		things: [],
		events: [],
		speech: [],
		passages: [
			"Psalms 32:1",
			"Psalms 51:1",
			"Matthew 6:12",
			"Matthew 18:21",
			"Luke 23:34",
			"Ephesians 4:32",
			"1 John 1:9"
		],
		seeAlso: ["Matthew 18:21–35", "Psalm 51"],
		related: [
			"sin",
			"salvation",
			"rahab",
			"grace"
		],
		dictionary: [study("Forgiveness", "The putting away of an offense. In the Lord’s prayer it is asked of God and required among disciples. Jesus’ parable of the unforgiving servant makes the received mercy the pattern of the mercy we owe.")],
		theology: [],
		sermons: [],
		roles: []
	},
	{
		id: "family",
		title: "Family",
		kind: "Theme",
		group: "Themes",
		summary: "Household is a major biblical setting: Abraham’s tent, the commandments about parents, the church as a household of God. Jesus both honors father and mother and warns that loyalty to him will divide houses.",
		aliases: [
			"household",
			"parents",
			"children",
			"kin"
		],
		questions: [],
		people: [
			{
				title: "Mary (mother of Jesus)",
				note: "Mother",
				topicId: "mary"
			},
			{
				title: "Joseph (husband of Mary)",
				note: "Guardian",
				topicId: "joseph"
			},
			{
				title: "James (brother of Jesus)",
				note: "Brother",
				topicId: "james-brother"
			}
		],
		places: [],
		things: [],
		events: [],
		speech: [],
		passages: [
			"Exodus 20:12",
			"Joshua 24:15",
			"Mark 3:33",
			"Luke 2:51",
			"Ephesians 5:21",
			"Ephesians 6:1"
		],
		seeAlso: ["Ephesians 5:21–6:4", "Mark 3:31–35"],
		related: [
			"mary",
			"joseph",
			"church"
		],
		dictionary: [],
		theology: [],
		sermons: [],
		roles: []
	}
];
var byId = new Map(TOPICS.map((t) => [t.id, t]));
function topicById(id) {
	return byId.get(id);
}
function topicsForPassage(bookId, chapter, verse) {
	return TOPICS.filter((topic) => topic.passages.some((spec) => refCovers(spec, bookId, chapter, verse)));
}
var TOPIC_GROUPS = [
	"People",
	"Doctrines",
	"Themes",
	"Places",
	"Things"
];
var SAVE_KEY = "logos-bible-study-v1";
var defaultRef = {
	bookId: "jo",
	chapter: 3,
	verse: 16
};
var initial = {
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
	leftTabs: [{
		id: "kjv",
		kind: "bible",
		title: "KJV"
	}, {
		id: "jfb",
		kind: "commentary",
		title: "JFB"
	}],
	rightTabs: [{
		id: "factbook",
		kind: "factbook",
		title: "Jesus Christ"
	}],
	activeLeft: "kjv",
	activeRight: "factbook"
};
function sameRef(a, b) {
	return a.bookId === b.bookId && a.chapter === b.chapter && a.verse === b.verse;
}
function persist(state) {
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
		nav: state.nav
	};
	localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}
var useStudy = create((set, get) => ({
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
			const data = JSON.parse(raw);
			const topic = data.topicId && topicById(data.topicId) ? data.topicId : initial.topicId;
			const title = topicById(topic)?.title ?? "Factbook";
			set({
				...data,
				topicId: topic,
				marks: Array.isArray(data.marks) ? data.marks.filter((item) => typeof item === "string").slice(0, 80) : [],
				rightTabs: [{
					id: "factbook",
					kind: "factbook",
					title
				}],
				hydrated: true
			});
		} catch {
			set({ hydrated: true });
		}
	},
	patch: (partial) => {
		set(partial);
		persist({
			...get(),
			...partial
		});
	},
	setSection: (section) => {
		set({
			section,
			nav: section
		});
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
		const next = {
			bookId,
			chapter: Math.min(Math.max(1, chapter), book.chapters),
			verse
		};
		const state = get();
		let history = state.history;
		let histIndex = state.histIndex;
		if (source === "user" && !sameRef(history[histIndex] ?? next, next)) {
			history = [...history.slice(0, histIndex + 1), next].slice(-40);
			histIndex = history.length - 1;
		}
		const leftTabs = state.leftTabs.some((t) => t.id === "kjv") ? state.leftTabs : [{
			id: "kjv",
			kind: "bible",
			title: "KJV"
		}, ...state.leftTabs];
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
			nav: "workspace"
		});
		persist(get());
	},
	historyBack: () => {
		const { histIndex, history } = get();
		if (histIndex <= 0) return;
		set({
			histIndex: histIndex - 1,
			ref: history[histIndex - 1],
			showTitle: false,
			section: "workspace"
		});
	},
	historyForward: () => {
		const { histIndex, history } = get();
		if (histIndex >= history.length - 1) return;
		set({
			histIndex: histIndex + 1,
			ref: history[histIndex + 1],
			showTitle: false,
			section: "workspace"
		});
	},
	openBible: () => {
		const state = get();
		set({
			section: "workspace",
			mobilePane: "left",
			activeLeft: "kjv",
			leftTabs: state.leftTabs.some((t) => t.id === "kjv") ? state.leftTabs : [{
				id: "kjv",
				kind: "bible",
				title: "KJV"
			}, ...state.leftTabs],
			showTitle: false,
			nav: "workspace"
		});
	},
	openCommentary: () => {
		const state = get();
		set({
			section: "workspace",
			mobilePane: "left",
			activeLeft: "jfb",
			leftTabs: state.leftTabs.some((t) => t.id === "jfb") ? state.leftTabs : [...state.leftTabs, {
				id: "jfb",
				kind: "commentary",
				title: "JFB"
			}],
			nav: "workspace"
		});
	},
	openDictionary: () => {
		const state = get();
		set({
			section: "workspace",
			mobilePane: "right",
			activeRight: "dictionary",
			rightTabs: state.rightTabs.some((t) => t.id === "dictionary") ? state.rightTabs : [...state.rightTabs, {
				id: "dictionary",
				kind: "dictionary",
				title: "Dictionary"
			}],
			nav: "library"
		});
	},
	openTopic: (id) => {
		const topic = topicById(id);
		if (!topic) return;
		const state = get();
		const topicStack = state.topicId === id ? state.topicStack : [...state.topicStack, state.topicId].slice(-20);
		const rightTabs = state.rightTabs.map((tab) => tab.id === "factbook" ? {
			...tab,
			title: topic.title
		} : tab);
		const has = rightTabs.some((t) => t.id === "factbook");
		set({
			topicId: id,
			topicStack: state.topicId === id ? state.topicStack : topicStack,
			section: "workspace",
			mobilePane: "right",
			activeRight: "factbook",
			nav: "factbook",
			rightTabs: has ? rightTabs : [{
				id: "factbook",
				kind: "factbook",
				title: topic.title
			}, ...rightTabs]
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
			rightTabs: get().rightTabs.map((tab) => tab.id === "factbook" ? {
				...tab,
				title: topic?.title ?? "Factbook"
			} : tab)
		});
		persist(get());
	},
	focusPane: (side, id) => {
		if (side === "left") set({
			activeLeft: id,
			mobilePane: "left",
			section: "workspace"
		});
		else set({
			activeRight: id,
			mobilePane: "right",
			section: "workspace"
		});
	},
	closeTab: (side, id) => {
		const key = side === "left" ? "leftTabs" : "rightTabs";
		const activeKey = side === "left" ? "activeLeft" : "activeRight";
		const tabs = get()[key].filter((tab) => tab.id !== id);
		set({
			[key]: tabs,
			[activeKey]: tabs[0]?.id ?? ""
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
			mobilePane: side
		});
	},
	setReaderName: (readerName) => {
		set({ readerName });
		persist(get());
	},
	addNote: (body) => {
		const { ref, notes } = get();
		const verse = ref.verse ?? 1;
		const note = {
			id: crypto.randomUUID(),
			bookId: ref.bookId,
			chapter: ref.chapter,
			verse,
			body: body.trim(),
			created: Date.now()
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
		set({ marks: marks.includes(key) ? marks.filter((item) => item !== key) : [key, ...marks].slice(0, 80) });
		persist(get());
	},
	toggleGuide: (guideId, stepId) => {
		const done = new Set(get().guideDone[guideId] ?? []);
		if (done.has(stepId)) done.delete(stepId);
		else done.add(stepId);
		set({ guideDone: {
			...get().guideDone,
			[guideId]: [...done]
		} });
		persist(get());
	},
	setSearchQuery: (searchQuery) => set({ searchQuery }),
	setAssistantSeed: (assistantSeed) => set({
		assistantSeed,
		section: "assistant",
		nav: "assistant"
	})
}));
var GUIDES = [
	{
		id: "life-of-christ",
		title: "The life of Christ",
		blurb: "Eight readings from promise to commission. Each step opens the passage in the Bible and keeps your place.",
		steps: [
			{
				id: "promise",
				title: "The promised child",
				ref: "Isaiah 9:6",
				body: "Read the titles given to the child. Ask what kind of reign they describe, and which ones surprise you."
			},
			{
				id: "birth",
				title: "The birth",
				ref: "Matthew 1:18",
				body: "Stay with Joseph’s decision. Note what the angel says the child’s name means."
			},
			{
				id: "baptism",
				title: "The baptism",
				ref: "Matthew 3:13",
				body: "Why does Jesus stand in a line of people confessing sins? Listen for the voice from heaven."
			},
			{
				id: "sermon",
				title: "The sermon",
				ref: "Matthew 5:3",
				body: "Read the beatitudes slowly. Who is called blessed, and what do they receive?"
			},
			{
				id: "shepherd",
				title: "The shepherd",
				ref: "John 10:11",
				body: "Contrast the shepherd and the hireling. What does Jesus say he does with his life?"
			},
			{
				id: "cross",
				title: "The cross",
				ref: "John 19:28",
				body: "Read to the cry “It is finished.” What does John think is being completed?"
			},
			{
				id: "risen",
				title: "The empty tomb",
				ref: "Matthew 28:1",
				body: "Who hears the news first? What are they told to do with it?"
			},
			{
				id: "send",
				title: "The commission",
				ref: "Matthew 28:18",
				body: "Authority, baptism, and teaching belong in one charge. The last promise is presence."
			}
		]
	},
	{
		id: "psalms-weary",
		title: "Psalms for weary days",
		blurb: "Seven psalms for trust, lament, and praise. They are prayers before they are lessons.",
		steps: [
			{
				id: "p1",
				title: "The two ways",
				ref: "Psalms 1:1",
				body: "Notice the delight of the blessed person. It is meditation, not performance."
			},
			{
				id: "p23",
				title: "The shepherd",
				ref: "Psalms 23:1",
				body: "Read it as a prayer you can say aloud. Where does the table get set?"
			},
			{
				id: "p22",
				title: "The forsaken",
				ref: "Psalms 22:1",
				body: "Do not skip to the praise too fast. Let the questions stand."
			},
			{
				id: "p42",
				title: "The thirst",
				ref: "Psalms 42:1",
				body: "The writer argues with his own soul. What does he tell it to do?"
			},
			{
				id: "p51",
				title: "The confession",
				ref: "Psalms 51:1",
				body: "Mercy is asked before a program of self-repair. Mark the verbs."
			},
			{
				id: "p103",
				title: "The benefits",
				ref: "Psalms 103:1",
				body: "Blessing the Lord is a way of remembering. List what he is said to do."
			},
			{
				id: "p121",
				title: "The keeper",
				ref: "Psalms 121:1",
				body: "Help does not come from the hills themselves. From whom does it come?"
			}
		]
	},
	{
		id: "romans-gospel",
		title: "The gospel in Romans",
		blurb: "A short path through Paul’s argument: guilt, gift, peace, and a living sacrifice.",
		steps: [
			{
				id: "r1",
				title: "Not ashamed",
				ref: "Romans 1:16",
				body: "Paul defines the gospel as God’s power. For whom?"
			},
			{
				id: "r3",
				title: "All have sinned",
				ref: "Romans 3:21",
				body: "Read through verse 26. Righteousness is apart from the law, and yet the law is not discarded."
			},
			{
				id: "r5",
				title: "Peace with God",
				ref: "Romans 5:1",
				body: "Justification is linked to peace, and love is demonstrated while we were sinners."
			},
			{
				id: "r6",
				title: "Dead to sin",
				ref: "Romans 6:1",
				body: "Grace is not a reason to continue in sin. What union does baptism picture?"
			},
			{
				id: "r8",
				title: "No condemnation",
				ref: "Romans 8:1",
				body: "Stay through verse 11, then read 28–39 if you have time. The chapter refuses to end in fear."
			},
			{
				id: "r12",
				title: "A living sacrifice",
				ref: "Romans 12:1",
				body: "Doctrine turns into bodies offered. The mind is renewed, not merely informed."
			}
		]
	}
];
var DAYS = [
	{
		ref: "Psalms 23:1",
		title: "A shepherd, not a theory",
		body: "The day begins with a claim you can pray: the Lord is my shepherd. Read the psalm once without studying it, then once noting every verb the shepherd does."
	},
	{
		ref: "Isaiah 9:6",
		title: "Names for a child",
		body: "Say each title slowly. Which one do you most need to trust today: counsellor, mighty God, or prince of peace?"
	},
	{
		ref: "Matthew 5:3",
		title: "Blessed are the poor in spirit",
		body: "The kingdom is given, not seized. Sit with the first beatitude before moving on to the others."
	},
	{
		ref: "Matthew 6:9",
		title: "Our Father",
		body: "Pray the prayer Jesus gave, line by line. Let “forgive us” and “as we forgive” stay in the same breath."
	},
	{
		ref: "John 1:1",
		title: "Before the beginning you can see",
		body: "John starts where Genesis starts, and says the Word was already there. Read through verse 18."
	},
	{
		ref: "John 3:16",
		title: "Loved, and given",
		body: "Do not reduce the verse to a slogan. Read John 3:1–21 and watch how a night conversation becomes a word about the world."
	},
	{
		ref: "John 14:6",
		title: "The way is a person",
		body: "Thomas asks for a route. Jesus offers himself. Read the chapter far enough to hear the promise of the Spirit."
	},
	{
		ref: "Romans 5:8",
		title: "While we were yet sinners",
		body: "The love Paul points to is not a reward for improvement. Read Romans 5:1–11."
	},
	{
		ref: "Romans 8:28",
		title: "Worked together",
		body: "The promise is not that all things are good. Read on to verse 39 before you decide what “good” means here."
	},
	{
		ref: "Ephesians 2:8",
		title: "Gift, then workmanship",
		body: "Grace and works are ordered, not opposed forever. Read verses 1–10 and notice what we are saved from and what we are made for."
	},
	{
		ref: "Philippians 2:5",
		title: "This mind",
		body: "The hymn descends before it is exalted. Read Philippians 2:1–11 as a word to a church, not only a doctrine."
	},
	{
		ref: "Hebrews 4:14",
		title: "A priest who can be touched",
		body: "Hold fast, and draw near. Read Hebrews 4:14–16 aloud. The throne is called a throne of grace."
	},
	{
		ref: "1 John 4:7",
		title: "God is love",
		body: "John will not let love stay abstract. Read 4:7–12. Love is known because the Son was sent."
	},
	{
		ref: "Psalms 121:1",
		title: "From whence cometh my help",
		body: "The hills are not the helper. Read the whole short psalm. The keeper does not slumber."
	}
];
function devotionalFor(date = /* @__PURE__ */ new Date()) {
	const start = new Date(date.getFullYear(), 0, 0);
	return DAYS[(Math.floor((date.getTime() - start.getTime()) / 864e5) - 1 + DAYS.length) % DAYS.length] ?? DAYS[0];
}
var ITEMS$1 = [
	{
		id: "dashboard",
		label: "Dashboard",
		icon: LayoutDashboard
	},
	{
		id: "library",
		label: "Library",
		icon: Library
	},
	{
		id: "search",
		label: "Search",
		icon: Search
	},
	{
		id: "workspace",
		label: "Bible",
		icon: BookOpen
	},
	{
		id: "assistant",
		label: "Assistant",
		icon: Sparkles
	},
	{
		id: "factbook",
		label: "Factbook",
		icon: Bookmark
	},
	{
		id: "guided",
		label: "Guided",
		icon: Compass
	},
	{
		id: "notes",
		label: "Notes",
		icon: NotebookPen
	}
];
function useNav() {
	const nav = useStudy((s) => s.nav);
	const setSection = useStudy((s) => s.setSection);
	const openBible = useStudy((s) => s.openBible);
	const openTopic = useStudy((s) => s.openTopic);
	const topicId = useStudy((s) => s.topicId);
	function active(id) {
		return nav === id;
	}
	function go(id) {
		if (id === "factbook") {
			openTopic(topicId || "jesus-christ");
			return;
		}
		if (id === "workspace") {
			openBible();
			return;
		}
		setSection(id);
	}
	return {
		active,
		go
	};
}
function Rail() {
	const { active, go } = useNav();
	const readerName = useStudy((s) => s.readerName);
	const [tools, setTools] = (0, import_react.useState)(false);
	const [account, setAccount] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
		className: "rail",
		"aria-label": "Study tools",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "icon-btn mx-auto mb-1 text-navy",
				"aria-label": "Dashboard",
				onClick: () => go("dashboard"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid h-8 w-8 place-items-center rounded-lg bg-navy text-white",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { size: 16 })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-0.5",
				children: ITEMS$1.map((item) => {
					const Icon = item.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "rail-btn",
						"data-active": active(item.id),
						onClick: () => go(item.id),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							size: 18,
							strokeWidth: 1.75
						}), item.label]
					}, item.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mt-auto flex flex-col gap-0.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "rail-btn",
						onClick: () => setTools((v) => !v),
						"aria-expanded": tools,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { size: 18 }), "Tools"]
					}),
					tools && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolsMenu, { onClose: () => setTools(false) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "rail-btn",
						onClick: () => setAccount(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { size: 18 }), readerName ? readerName.slice(0, 10) : "Sign in"]
					})
				]
			}),
			account && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountDialog, { onClose: () => setAccount(false) })
		]
	});
}
function MobileNav() {
	const { active, go } = useNav();
	const [more, setMore] = (0, import_react.useState)(false);
	const primary = [
		"dashboard",
		"workspace",
		"factbook",
		"search"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
		className: "mobile-nav",
		"aria-label": "Study tools",
		children: [ITEMS$1.filter((item) => primary.includes(item.id)).map((item) => {
			const Icon = item.icon;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				"data-active": active(item.id),
				onClick: () => go(item.id),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { size: 18 }), item.id === "dashboard" ? "Home" : item.label]
			}, item.id);
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			"data-active": more,
			onClick: () => setMore(true),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { size: 18 }), "More"]
		})]
	}), more && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "sheet",
		onClick: () => setMore(false),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sheet-card",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold text-navy",
						children: "More"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"aria-label": "Close",
						onClick: () => setMore(false),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 18 })
					})]
				}),
				ITEMS$1.filter((item) => !primary.includes(item.id)).map((item) => {
					const Icon = item.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "menu button flex w-full",
						onClick: () => {
							go(item.id);
							setMore(false);
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { size: 18 }),
							" ",
							item.label === "Guided" ? "Guided study" : item.label === "assistant" ? "Study Assistant" : item.label
						]
					}, item.id);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolsList, { onDone: () => setMore(false) })
			]
		})
	})] });
}
function ToolsMenu({ onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "menu bottom-12 left-full ml-2",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolsList, { onDone: onClose })
	});
}
function ToolsList({ onDone }) {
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
			leftTabs: [{
				id: "kjv",
				kind: "bible",
				title: "KJV"
			}],
			rightTabs: [],
			activeLeft: "kjv",
			activeRight: "",
			layout: "single",
			section: "workspace",
			mobilePane: "left"
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "px-2 py-1 text-xs font-bold tracking-wide text-muted uppercase",
			children: "Quick actions"
		}), [
			{
				label: "Open a commentary",
				run: () => openCommentary()
			},
			{
				label: "Open a study Bible",
				run: () => openBible()
			},
			{
				label: "Open a Bible dictionary",
				run: () => openDictionary()
			},
			{
				label: "Open Factbook: Jesus Christ",
				run: () => openTopic("jesus-christ")
			},
			{
				label: "Open today’s devotional",
				run: () => {
					const ref = parseRef(devotionalFor().ref);
					if (ref) goToRef(ref.bookId, ref.chapter, ref.verseStart);
					patch({ devotional: true });
				}
			},
			{
				label: layout === "split" ? "Single layout" : "Bible + Factbook",
				run: () => setLayout(layout === "split" ? "single" : "split")
			},
			{
				label: "Close all tabs",
				run: closeAll
			}
		].map((action) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			className: "flex w-full min-h-11 items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-semibold",
			onClick: () => {
				action.run();
				onDone();
			},
			children: [action.label.includes("layout") || action.label.includes("Factbook") ? action.label.includes("Single") || action.label.includes("Bible +") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Columns2, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { size: 16 }), action.label]
		}, action.label))]
	});
}
function AccountDialog({ onClose }) {
	const readerName = useStudy((s) => s.readerName);
	const setReaderName = useStudy((s) => s.setReaderName);
	const [name, setName] = (0, import_react.useState)(readerName);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "sheet",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "sheet-card",
			onClick: (e) => e.stopPropagation(),
			onSubmit: (e) => {
				e.preventDefault();
				setReaderName(name.trim());
				onClose();
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold text-navy",
					children: "Continue on this device"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Notes, reading progress, and your name stay in this browser. This is not an account."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mt-4 block text-sm font-semibold",
					htmlFor: "reader-name",
					children: "Name"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "reader-name",
					className: "field mt-1",
					value: name,
					onChange: (e) => setName(e.target.value),
					placeholder: "Your name",
					autoComplete: "nickname"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn bg-navy text-white",
						type: "submit",
						children: "Save"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						type: "button",
						onClick: onClose,
						children: "Cancel"
					})]
				})
			]
		})
	});
}
var cache = null;
function asset(path) {
	if (typeof window === "undefined") return path;
	return `${previewPathPrefix(window.location.hostname, window.location.pathname) ?? ""}${path}`;
}
function loadBible() {
	if (!cache) cache = fetch(asset("/bible/kjv.json")).then((res) => {
		if (!res.ok) throw new Error("Could not open the King James text.");
		return res.json();
	});
	return cache;
}
function verseText(data, bookId, chapter, verse) {
	return data.books.find((b) => b.id === bookId)?.chapters[chapter - 1]?.[verse - 1] ?? "";
}
function useBibleData() {
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let live = true;
		loadBible().then((next) => {
			if (live) setData(next);
		}).catch((err) => {
			if (live) setError(err instanceof Error ? err.message : "Could not open the Bible.");
		});
		return () => {
			live = false;
		};
	}, []);
	return {
		data,
		error,
		retry: () => {
			setError("");
			setData(null);
			loadBible().then(setData).catch((err) => setError(err instanceof Error ? err.message : "Could not open the Bible."));
		}
	};
}
function Dashboard() {
	const readerName = useStudy((s) => s.readerName);
	const ref = useStudy((s) => s.ref);
	const goToRef = useStudy((s) => s.goToRef);
	const openTopic = useStudy((s) => s.openTopic);
	const setSection = useStudy((s) => s.setSection);
	const guideDone = useStudy((s) => s.guideDone);
	const marks = useStudy((s) => s.marks);
	const patch = useStudy((s) => s.patch);
	const { data } = useBibleData();
	const [hello, setHello] = (0, import_react.useState)("Welcome");
	const [day, setDay] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const hour = (/* @__PURE__ */ new Date()).getHours();
		setHello(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");
		setDay(devotionalFor());
	}, []);
	const book = bookById(ref.bookId);
	const verse = data?.books.find((b) => b.id === ref.bookId)?.chapters[ref.chapter - 1]?.[(ref.verse ?? 1) - 1];
	const jesus = topicById("jesus-christ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "scroll flex-1",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 md:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "section-kicker",
						children: "Logos Bible Study"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "mt-1 text-3xl font-semibold tracking-tight text-navy",
						children: [hello, readerName ? `, ${readerName}` : ""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-xl text-muted",
						children: "King James text, Factbook, and notes in one workspace. Pick up the passage you left, or open the article on Jesus Christ."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 lg:grid-cols-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "card p-5 lg:col-span-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "section-kicker",
								children: "Continue reading"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 font-serif text-2xl text-navy",
								children: book ? formatRef(ref.bookId, ref.chapter, ref.verse) : "Matthew 1:18"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "scripture mt-3",
								"data-scale": "0",
								children: verse || "The King James text is opening…"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "icon-btn mt-3 bg-navy text-white",
								onClick: () => goToRef(ref.bookId, ref.chapter, ref.verse),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { size: 16 }), " Open Bible"]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "card flex flex-col p-5 lg:col-span-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "section-kicker",
								children: "Today"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 text-xl font-semibold text-navy",
								children: day?.title ?? "Today’s reading"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 flex-1 text-sm leading-relaxed text-muted",
								children: day?.body ?? "A short reading from the King James text."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "ref-link mt-3",
								onClick: () => {
									if (!day) return;
									const parsed = parseRef(day.ref);
									if (!parsed) return;
									goToRef(parsed.bookId, parsed.chapter, parsed.verseStart);
									patch({ devotional: true });
								},
								children: day?.ref ?? "Open"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-3 md:grid-cols-4",
					children: [
						{
							label: "Search",
							icon: Search,
							run: () => setSection("search")
						},
						{
							label: "Factbook",
							icon: Bookmark,
							run: () => openTopic("jesus-christ")
						},
						{
							label: "Assistant",
							icon: Sparkles,
							run: () => setSection("assistant")
						},
						{
							label: "Guided study",
							icon: Compass,
							run: () => setSection("guided")
						}
					].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "card flex items-center gap-3 px-3 py-3 text-left font-semibold",
						onClick: item.run,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-10 w-10 place-items-center rounded-lg bg-chip text-primary-deep",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { size: 18 })
						}), item.label]
					}, item.label))
				}),
				jesus && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "card p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "section-kicker",
							children: "Factbook"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap items-end justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-2xl font-semibold text-navy",
								children: jesus.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 max-w-3xl text-sm leading-relaxed text-muted",
								children: jesus.summary
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "icon-btn bg-primary-deep text-white",
								onClick: () => openTopic(jesus.id),
								children: "Open article"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 grid gap-2 md:grid-cols-2",
							children: jesus.questions.slice(0, 4).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "rounded-lg bg-surface-2 px-3 py-2 text-sm",
								children: item.q
							}, item.q))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold text-navy",
					children: "Marked verses"
				}), marks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Open the Bible and use the bookmark on a verse. Marks stay on this device."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: marks.slice(0, 12).map((key) => {
						const [bookId, chapter, verse] = key.split(":");
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "chip",
							onClick: () => goToRef(bookId, Number(chapter), Number(verse)),
							children: formatRef(bookId, Number(chapter), Number(verse))
						}, key);
					})
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold text-navy",
					children: "From your library"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid gap-3 md:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resource, {
							title: "King James Version",
							kind: "Bible",
							spine: "KJV",
							body: "The 1611 translation in public domain, with words of Christ set apart.",
							onOpen: () => goToRef("mt", 1, 1)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resource, {
							title: "Factbook",
							kind: "Encyclopedia",
							spine: "FB",
							body: "People, events, key passages, and public-domain notes, starting with Jesus Christ.",
							onOpen: () => openTopic("jesus-christ")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resource, {
							title: "JFB, abridged",
							kind: "Commentary",
							spine: "JFB",
							body: "Short study notes on key passages, in the vein of Jamieson, Fausset, and Brown.",
							onOpen: () => useStudy.getState().openCommentary()
						})
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold text-navy",
					children: "Guided study"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 grid gap-3 md:grid-cols-3",
					children: GUIDES.map((guide) => {
						const done = guideDone[guide.id]?.length ?? 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "card p-4 text-left",
							onClick: () => setSection("guided"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: guide.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted",
									children: guide.blurb
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 text-sm font-semibold text-primary-deep",
									children: [
										done,
										" of ",
										guide.steps.length,
										" readings"
									]
								})
							]
						}, guide.id);
					})
				})] })
			]
		})
	});
}
function Resource({ title, kind, spine, body, onOpen }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		className: "card flex gap-3 p-4 text-left",
		onClick: onOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "spine h-20",
			children: spine
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs font-bold tracking-wide text-muted uppercase",
				children: kind
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block font-semibold text-navy",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-sm leading-snug text-muted",
				children: body
			})
		] })]
	});
}
var ITEMS = [
	{
		id: "kjv",
		type: "Bible",
		title: "King James Version",
		detail: "Public-domain English Bible. Paragraph or verse layout, with words of Christ marked.",
		spine: "KJV"
	},
	{
		id: "jfb",
		type: "Commentary",
		title: "Jamieson–Fausset–Brown, abridged",
		detail: "Short notes on key passages. Open a verse in the Bible and the note follows.",
		spine: "JFB"
	},
	{
		id: "easton",
		type: "Dictionary",
		title: "Easton’s Bible Dictionary",
		detail: "1897 dictionary articles, abridged inside Factbook entries.",
		spine: "EBD"
	},
	{
		id: "factbook",
		type: "Encyclopedia",
		title: "Factbook",
		detail: "People, doctrines, places, and themes linked to passages.",
		spine: "FB"
	},
	{
		id: "guides",
		type: "Study guide",
		title: "Guided readings",
		detail: "Life of Christ, psalms for weary days, and the gospel in Romans.",
		spine: "GS"
	}
];
function LibraryView() {
	const [filter, setFilter] = (0, import_react.useState)("All");
	const [q, setQ] = (0, import_react.useState)("");
	const openBible = useStudy((s) => s.openBible);
	const openCommentary = useStudy((s) => s.openCommentary);
	const openDictionary = useStudy((s) => s.openDictionary);
	const openTopic = useStudy((s) => s.openTopic);
	const setSection = useStudy((s) => s.setSection);
	const types = [
		"All",
		"Bible",
		"Commentary",
		"Dictionary",
		"Encyclopedia",
		"Study guide"
	];
	const items = (0, import_react.useMemo)(() => ITEMS.filter((item) => (filter === "All" || item.type === filter) && `${item.title} ${item.detail}`.toLowerCase().includes(q.toLowerCase())), [filter, q]);
	function open(id) {
		if (id === "kjv") openBible();
		else if (id === "jfb") openCommentary();
		else if (id === "easton") openDictionary();
		else if (id === "factbook") openTopic("jesus-christ");
		else setSection("guided");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "scroll flex-1",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl px-4 py-6 md:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "section-kicker",
					children: "Library"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-3xl font-semibold text-navy",
					children: "Your books"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-muted",
					children: "Five resources are on this shelf. Open any of them in the workspace."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-4 max-w-md",
					value: q,
					onChange: (e) => setQ(e.target.value),
					placeholder: "Filter by title",
					"aria-label": "Filter library"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: types.map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "chip",
						"data-active": filter === type,
						onClick: () => setFilter(type),
						children: type
					}, type))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 grid gap-3 md:grid-cols-2",
					children: [items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "card flex gap-3 p-4 text-left",
						onClick: () => open(item.id),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "spine h-24",
							children: item.spine
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold tracking-wide text-muted uppercase",
								children: item.type
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block text-lg font-semibold text-navy",
								children: item.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block text-sm leading-relaxed text-muted",
								children: item.detail
							})
						] })]
					}, item.id)), items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted",
						children: "Nothing in the library matches that filter."
					})]
				})
			]
		})
	});
}
var STOP = new Set("the a an of and or to in on for with that this is are was were be by as at from it its his her their how what where when who why does do did can could would should like into about your you we our not but which whom whose than then them these those have has had will just into over after before also very more most some any all".split(" "));
var rows = null;
var indexedFor = null;
function ensure(data) {
	if (indexedFor === data && rows) return rows;
	const next = [];
	for (const book of data.books) book.chapters.forEach((chapter, ci) => {
		chapter.forEach((text, vi) => {
			next.push({
				bookId: book.id,
				chapter: ci + 1,
				verse: vi + 1,
				text,
				low: text.toLowerCase()
			});
		});
	});
	rows = next;
	indexedFor = data;
	return next;
}
function tokensOf(query) {
	return query.toLowerCase().replace(/['’]s\b/g, "").split(/[^a-z0-9]+/).filter((t) => t.length > 2 && !STOP.has(t));
}
function isPreciseQuery(query) {
	return /\b(OR|AND|NOT|BEFORE|AFTER|NEAR|WITHIN)\b/i.test(query) || query.includes("\"") || query.includes("*") || /bible:/i.test(query);
}
function hit(row, score) {
	return {
		bookId: row.bookId,
		chapter: row.chapter,
		verse: row.verse,
		text: row.text,
		ref: formatRef(row.bookId, row.chapter, row.verse),
		score
	};
}
function wordOk(low, word) {
	if (word.endsWith("*")) {
		const stem = word.slice(0, -1);
		if (!stem) return true;
		return new RegExp(`\\b${stem}[a-z]*`, "i").test(low);
	}
	return new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(low);
}
function branchMatches(low, branch) {
	const phrases = [...branch.matchAll(/"([^"]+)"/g)].map((m) => m[1].toLowerCase());
	let rest = branch.replace(/"[^"]+"/g, " ");
	const nots = [...rest.matchAll(/\bNOT\s+([a-z*][+a-z]*)/gi)].map((m) => m[1].toLowerCase());
	rest = rest.replace(/\bNOT\s+[a-z*]+\b/gi, " ");
	const befores = [...rest.matchAll(/\b([a-z*]+)\s+BEFORE\s+([a-z*]+)\b/gi)];
	const afters = [...rest.matchAll(/\b([a-z*]+)\s+AFTER\s+([a-z*]+)\b/gi)];
	const nears = [...rest.matchAll(/\b([a-z*]+)\s+(?:NEAR|WITHIN)\s+([a-z*]+)\b/gi)];
	rest = rest.replace(/\b[a-z*]+\s+BEFORE\s+[a-z*]+\b/gi, " ").replace(/\b[a-z*]+\s+AFTER\s+[a-z*]+\b/gi, " ").replace(/\b[a-z*]+\s+(?:NEAR|WITHIN)\s+[a-z*]+\b/gi, " ").replace(/\bAND\b/gi, " ");
	const words = rest.toLowerCase().split(/[^a-z*]+/).filter((w) => w && !STOP.has(w) && w !== "and" && w !== "or");
	if (phrases.some((p) => !low.includes(p))) return false;
	if (words.some((w) => !wordOk(low, w))) return false;
	if (nots.some((w) => wordOk(low, w))) return false;
	const indexOf = (w) => low.search(new RegExp(`\\b${w.replace("*", "[a-z]*")}\\b`, "i"));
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
	for (const m of nears) if (!wordOk(low, m[1].toLowerCase()) || !wordOk(low, m[2].toLowerCase())) return false;
	return phrases.length + words.length + befores.length + afters.length + nears.length > 0;
}
function searchVerses(data, query, limit = 40) {
	const q = query.trim();
	if (!q) return [];
	const all = ensure(data);
	let pool = all;
	const bibleMatch = q.match(/bible:\s*"([^"]+)"/i) || q.match(/bible:\s*(\S+)/i);
	let free = q;
	if (bibleMatch) {
		const ref = parseRef(bibleMatch[1]);
		free = q.replace(bibleMatch[0], " ").trim();
		if (ref) pool = all.filter((row) => {
			if (row.bookId !== ref.bookId || row.chapter !== ref.chapter) return false;
			if (ref.verseStart == null) return true;
			const end = ref.verseEnd ?? ref.verseStart;
			return row.verse >= ref.verseStart && row.verse <= end;
		});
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
		const out = [];
		for (const row of pool) {
			if (branches.some((b) => branchMatches(row.low, b))) out.push(hit(row, 10));
			if (out.length >= limit) break;
		}
		return out;
	}
	const tokens = tokensOf(free);
	if (!tokens.length) return [];
	const phrase = free.toLowerCase().replace(/\s+/g, " ").trim();
	const scored = [];
	for (const row of pool) {
		let score = 0;
		let hits = 0;
		for (const token of tokens) if (row.low.includes(token)) {
			hits += 1;
			score += 2;
		}
		if (!hits) continue;
		if (hits === tokens.length) score += 5;
		if (phrase.length > 8 && row.low.includes(phrase)) score += 30;
		scored.push(hit(row, score));
	}
	scored.sort((a, b) => b.score - a.score || a.bookId.localeCompare(b.bookId) || a.chapter - b.chapter || a.verse - b.verse);
	return scored.slice(0, limit);
}
function searchTopics(query) {
	const tokens = tokensOf(query);
	const q = query.toLowerCase().trim();
	if (!q) return [];
	return TOPICS.filter((topic) => {
		const hay = `${topic.title} ${topic.summary} ${topic.aliases.join(" ")} ${topic.kind}`.toLowerCase();
		if (hay.includes(q)) return true;
		return tokens.some((t) => hay.includes(t));
	}).slice(0, 20).map((topic) => ({
		id: topic.id,
		title: topic.title,
		summary: topic.summary,
		kind: topic.kind
	}));
}
var TIPS = [
	{
		title: "Both words",
		body: "Type love neighbor to find verses that contain both."
	},
	{
		title: "Either word",
		body: "love OR neighbor"
	},
	{
		title: "A phrase",
		body: "Put exact words in quotes: \"son of man\"."
	},
	{
		title: "Not",
		body: "Christ NOT Jesus keeps the first word and drops the second."
	},
	{
		title: "Order",
		body: "Christ BEFORE Jesus requires that order inside the verse."
	},
	{
		title: "Near",
		body: "grace NEAR faith keeps verses where both words appear."
	},
	{
		title: "Wildcard",
		body: "Christ* matches Christ and Christian."
	},
	{
		title: "A reference",
		body: "John 3:16 or bible:\"John 3\" opens that passage."
	}
];
function SearchView() {
	const query = useStudy((s) => s.searchQuery);
	const setSearchQuery = useStudy((s) => s.setSearchQuery);
	const goToRef = useStudy((s) => s.goToRef);
	const openTopic = useStudy((s) => s.openTopic);
	const notes = useStudy((s) => s.notes);
	const { data, error } = useBibleData();
	const [scope, setScope] = (0, import_react.useState)("All");
	const [draft, setDraft] = (0, import_react.useState)(query);
	const [hits, setHits] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		setDraft(query);
	}, [query]);
	(0, import_react.useEffect)(() => {
		if (!data || !query.trim() || scope !== "All" && scope !== "Bible") {
			setHits([]);
			return;
		}
		const handle = window.setTimeout(() => setHits(searchVerses(data, query, 40)), 80);
		return () => window.clearTimeout(handle);
	}, [
		data,
		query,
		scope
	]);
	const topics = query.trim() && (scope === "All" || scope === "Factbook") ? searchTopics(query) : [];
	const noteHits = query.trim() && (scope === "All" || scope === "Notes") ? filterNotes(notes, query) : [];
	const precise = isPreciseQuery(query);
	const empty = !query.trim();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "scroll flex-1",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-6 md:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "section-kicker",
					children: "Search"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-3xl font-semibold text-navy",
					children: "Search"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
					className: "mt-4",
					onSubmit: (e) => {
						e.preventDefault();
						setSearchQuery(draft);
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field text-lg",
						value: draft,
						onChange: (e) => {
							const next = e.target.value;
							setDraft(next);
							setSearchQuery(next);
						},
						placeholder: "Words, a phrase, or a reference",
						"aria-label": "Search",
						autoFocus: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [
						"All",
						"Bible",
						"Factbook",
						"Notes"
					].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "chip",
						"data-active": scope === item,
						onClick: () => setScope(item),
						children: item
					}, item))
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-christ",
					children: error
				}),
				precise && query && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: "Using precise search because the query uses operators or a Bible reference."
				}),
				empty ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 grid gap-3 sm:grid-cols-2",
					children: TIPS.map((tip) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "card p-4 text-left",
						onClick: () => {
							setDraft(example(tip.title));
							setSearchQuery(example(tip.title));
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: tip.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: tip.body
						})]
					}, tip.title))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex flex-col gap-4",
					children: [
						!data && (scope === "All" || scope === "Bible") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Opening the Bible index…"
						}),
						topics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "section-kicker",
							children: "Factbook"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 flex flex-col gap-2",
							children: topics.map((topic) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "card w-full p-3 text-left",
								onClick: () => openTopic(topic.id),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold tracking-wide text-muted uppercase",
										children: topic.kind
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block font-semibold text-navy",
										children: topic.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block text-sm text-muted",
										children: topic.summary
									})
								]
							}) }, topic.id))
						})] }),
						hits.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "section-kicker",
							children: [
								"Bible · ",
								hits.length,
								" verses"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 flex flex-col gap-2",
							children: hits.map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "card w-full p-3 text-left",
								onClick: () => goToRef(hit.bookId, hit.chapter, hit.verse),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-bold text-primary-deep",
									children: hit.ref
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "scripture mt-1 block",
									"data-scale": "0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, {
										text: hit.text,
										query
									})
								})]
							}) }, `${hit.bookId}-${hit.chapter}-${hit.verse}`))
						})] }),
						noteHits.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "section-kicker",
							children: "Notes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 flex flex-col gap-2",
							children: noteHits.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "card w-full p-3 text-left",
								onClick: () => goToRef(note.bookId, note.chapter, note.verse),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-bold text-primary-deep",
									children: formatRef(note.bookId, note.chapter, note.verse)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-sm",
									children: note.body
								})]
							}) }, note.id))
						})] }),
						data && hits.length === 0 && topics.length === 0 && noteHits.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted",
							children: "No matches. Try a reference like John 14:6, or fewer words."
						})
					]
				})
			]
		})
	});
}
function example(title) {
	if (title === "Either word") return "love OR neighbor";
	if (title === "A phrase") return "\"son of man\"";
	if (title === "Not") return "Christ NOT Jesus";
	if (title === "Order") return "grace BEFORE faith";
	if (title === "Near") return "grace NEAR faith";
	if (title === "Wildcard") return "Christ*";
	if (title === "A reference") return "John 3:16";
	return "love neighbor";
}
function filterNotes(notes, query) {
	const q = query.toLowerCase();
	return notes.filter((note) => note.body.toLowerCase().includes(q) || formatRef(note.bookId, note.chapter, note.verse).toLowerCase().includes(q)).slice(0, 20);
}
function Mark({ text, query }) {
	const terms = query.replace(/bible:\s*"?[^"]+"?/gi, " ").replace(/["*]/g, " ").split(/\s+/).filter((word) => word.length > 2 && !/^(or|and|not|before|after|near|within)$/i.test(word));
	if (!terms.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: text });
	const re = new RegExp(`(${terms.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "ig");
	const parts = text.split(re);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: parts.map((part, index) => terms.some((word) => word.toLowerCase() === part.toLowerCase()) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", { children: part }, index) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: part }, index)) });
}
var SPEC = `
mt 3:15 4:4 4:7 4:10 4:17 4:19 5:3-48 6:1-34 7:1-27
mt 8:3-4 8:7 8:10-13 8:20 8:22 8:26 8:32
mt 9:2 9:4-6 9:9 9:12-13 9:15-17 9:22 9:24 9:28-30 9:37-38
mt 10:5-42 11:4-19 11:21-30 12:3-8 12:11-13 12:25-37 12:39-45 12:48-50
mt 13:3-9 13:11-33 13:37-52 13:57 14:16 14:18 14:27 14:29 14:31
mt 15:3-11 15:13-14 15:16-20 15:24 15:26 15:28 15:32 15:34
mt 16:2-4 16:6 16:8-11 16:15 16:17-19 16:23-28
mt 17:7 17:9 17:11-12 17:17 17:20-23 17:25-27
mt 18:3-20 18:22-35 19:4-9 19:11-12 19:14 19:17-24 19:26 19:28-30
mt 20:1-16 20:18-23 20:25-28 20:32
mt 21:2-3 21:13 21:16 21:19 21:21-22 21:24-25 21:28-32 21:33-44
mt 22:2-14 22:18-21 22:29-32 22:37-40 22:42-45 23:2-39 24:2 24:4-51 25:1-46
mt 26:2 26:10-13 26:18 26:21 26:23-29 26:31-32 26:34 26:36-42 26:45-46 26:50 26:52-55 26:64
mt 27:46 28:9-10 28:18-20
mc 1:15 1:17 1:25 1:38 1:41 1:44 2:5 2:8-11 2:14 2:17 2:19-22 2:25-28
mc 3:3-5 3:23-29 3:33-35 4:3-9 4:11-32 4:35 4:39-40
mc 5:8 5:19 5:34 5:36 5:39 5:41 6:4 6:10-11 6:31 6:37-38 6:50
mc 7:6-23 7:27 7:29 8:2-3 8:5 8:12 8:15 8:17-21 8:26 8:33-38 9:1
mc 9:12 9:16 9:19 9:21 9:23 9:25 9:29 9:31 9:35-37 9:39-50
mc 10:3 10:5-9 10:11-12 10:14-15 10:18-21 10:23-25 10:27 10:29-31 10:33-34 10:36 10:38-40 10:42-45 10:51-52
mc 11:2-3 11:14 11:17 11:22-26 11:29-30 11:33 12:1-11 12:15-17 12:24-27 12:29-31 12:34-36 12:38-40 12:43-44
mc 13:2 13:5-37 14:6-9 14:13-15 14:18 14:20-25 14:27-28 14:30 14:32-42 14:48-49 14:62 15:34 16:15-18
lc 2:49 4:4 4:8 4:12 4:18-21 4:23-27 4:35 4:43
lc 5:4 5:10 5:13-14 5:20 5:22-24 5:27 5:31-32 5:34-39
lc 6:3-5 6:8-10 6:20-49 7:9 7:13-14 7:22-28 7:31-35 7:40-48
lc 8:5-8 8:10-18 8:21-22 8:25 8:30 8:39 8:45-46 8:48 8:50 8:52 8:54
lc 9:3-5 9:13-14 9:22-27 9:41 9:44 9:48 9:50 9:58-60 9:62
lc 10:2-16 10:18-24 10:26 10:28 10:30-37 10:41-42
lc 11:2-13 11:17-26 11:28-36 11:39-52
lc 12:1-12 12:14-59 13:2-9 13:12 13:15-16 13:18-21 13:24-35
lc 14:3 14:5 14:12-35 15:3-32 16:1-13 16:15-31
lc 17:1-10 17:14 17:17-18 17:20-37 18:2-8 18:10-14 18:16-17 18:19-22 18:24-27 18:29-33
lc 19:5 19:9-10 19:12-27 19:30-31 19:40 19:42-46
lc 20:3-4 20:8 20:9-18 20:23-25 20:34-38 20:41-44 21:3-4 21:6 21:8-36
lc 22:10-12 22:15-22 22:25-32 22:35-38 22:40 22:42 22:46 22:48 22:51-53 22:67-70
lc 23:28-31 23:34 23:43 23:46 24:17 24:25-26 24:36 24:38-39 24:44 24:46-49
jo 1:38-39 1:42-43 1:47-48 1:50-51 2:4 2:7-8 2:16 2:19
jo 3:3 3:5-8 3:10-21 4:7 4:10 4:13-14 4:16-18 4:21-24 4:26 4:32 4:34-38 4:48 4:50
jo 5:6 5:8 5:14 5:17 5:19-47 6:5 6:10 6:12 6:20 6:26-27 6:29 6:32-58 6:61-65 6:67 6:70
jo 7:6-8 7:16-19 7:21-24 7:28-29 7:33-34 7:37-38
jo 8:7 8:10-12 8:14-19 8:21-29 8:31-47 8:49-58
jo 9:3-5 9:7 9:35 9:37 9:39-41 10:1-18 10:25-30 10:32 10:34-38
jo 11:4 11:7 11:9-11 11:14-15 11:23 11:25-26 11:34 11:39 11:41-44
jo 12:7-8 12:23-28 12:30-36 12:44-50
jo 13:7-10 13:12-20 13:21 13:26 13:31-38
jo 14:1-4 14:6-7 14:9-21 14:23-31 15:1-27
jo 16:1-16 16:19-28 16:31-33 17:1-26
jo 18:4-8 18:11 18:20-21 18:23 18:34 18:36-37 19:11 19:26-28 19:30
jo 20:15-17 20:19 20:21-23 20:27 20:29 21:5-6 21:10 21:12 21:15-19 21:22
`;
var RED = /* @__PURE__ */ new Set();
for (const line of SPEC.split("\n")) {
	const parts = line.trim().split(/\s+/);
	const book = parts[0];
	if (!book) continue;
	for (const tok of parts.slice(1)) {
		const m = /^(\d+):(\d+)(?:-(\d+))?$/.exec(tok);
		if (!m) continue;
		const chapter = Number(m[1]);
		const start = Number(m[2]);
		const end = m[3] ? Number(m[3]) : start;
		for (let verse = start; verse <= end; verse += 1) RED.add(`${book}:${chapter}:${verse}`);
	}
}
function isWordsOfChrist(bookId, chapter, verse) {
	return RED.has(`${bookId}:${chapter}:${verse}`);
}
/** Abridged notes in the vein of Jamieson–Fausset–Brown, keyed book:chapter:verse. */
var COMMENTARY = {
	"gn:1:1": {
		heading: "In the beginning",
		body: "The opening line does not argue for God; it names him as the one who brings heaven and earth into being. “Beginning” is the start of created time, not a moment inside a prior story. Creation is personal, ordered, and good before it is explained."
	},
	"gn:3:15": {
		heading: "The promise in the curse",
		body: "Enmity is set between the serpent and the woman, and between their seeds. The blow to the serpent’s head and the wound to the heel became, in Christian reading, the first hint that evil would be defeated through a suffering offspring."
	},
	"gn:12:1": {
		heading: "Leave, and I will bless",
		body: "Abraham’s call is a break with land, kindred, and inherited gods. The blessing is not private success: through him all families of the earth are to be blessed. Faith here is obedience before the map is filled in."
	},
	"ex:3:14": {
		heading: "I AM",
		body: "The name given at the bush is not a label Moses can manage. “I AM THAT I AM” ties Israel’s rescue to the God who is, who remains, and who sends. Later Christian reading hears this name behind Jesus’ “I am” sayings in John."
	},
	"ps:22:1": {
		heading: "Why hast thou forsaken me?",
		body: "The psalm begins in abandonment and ends in praise that reaches the nations. It is a prayer of a righteous sufferer, and the Gospels place its opening line on the lips of Jesus at the cross. Lament and hope are one poem, not two moods."
	},
	"ps:23:1": {
		heading: "The shepherd",
		body: "“The LORD is my shepherd” is covenant language, not a rural mood. Want is refused because the shepherd leads, restores, and sets a table even in the presence of enemies. The last line stays in the house of the Lord, not merely in a safe field."
	},
	"ps:118:22": {
		heading: "The stone refused",
		body: "A stone the builders rejected becomes the head of the corner. The psalm celebrates a reversal. The New Testament applies the line to Jesus: the rejected one is the one on whom the house stands."
	},
	"pv:3:5": {
		heading: "Trust with all thine heart",
		body: "Trust is set against leaning on one’s own understanding. The next verse tells the reader to acknowledge the Lord in all ways. Wisdom here is not a technique; it is a posture toward God that then straightens the path."
	},
	"is:7:14": {
		heading: "A sign: a virgin shall conceive",
		body: "Isaiah offers Ahaz a sign he refused to ask for. A child is named Immanuel, “God with us.” Matthew reads the birth of Jesus as the fulfillment of this sign, carrying the name into the story of Mary and Joseph."
	},
	"is:9:6": {
		heading: "Unto us a child is born",
		body: "The government rests on a child’s shoulder. The titles pile up: Wonderful, Counsellor, mighty God, everlasting Father, Prince of Peace. The hope is Davidic and more than Davidic — a reign that does not end."
	},
	"is:53:5": {
		heading: "Wounded for our transgressions",
		body: "The servant is pierced, bruised, and silent, and the poem says the wound is ours. Peace and healing are tied to his stripes. Christian reading has long heard the cross in this chapter, not as an afterthought but as the servant’s appointed path."
	},
	"mq:5:2": {
		heading: "Bethlehem Ephratah",
		body: "The ruler of Israel comes from little Bethlehem, and his goings forth are from of old. Matthew cites this when the chief priests answer Herod. The birthplace is small; the origin claimed for the ruler is not."
	},
	"mt:1:18": {
		heading: "The birth of Jesus Christ",
		body: "Matthew begins the birth story after the genealogy. Mary is betrothed, not yet married, and the child is “of the Holy Ghost.” The scandal is named before the angel explains it. The title “Jesus Christ” joins the personal name to the anointed office."
	},
	"mt:1:21": {
		heading: "Thou shalt call his name JESUS",
		body: "The name is given for a reason: he shall save his people from their sins. Salvation in this sentence is not first from Rome but from sin. Joseph is told to take Mary as his wife; obedience makes a home for the child."
	},
	"mt:3:13": {
		heading: "Baptized of John",
		body: "Jesus comes to the Jordan and stands with those confessing sins, though John protests. The voice from heaven and the Spirit as a dove mark him as the beloved Son. The public ministry begins in solidarity, not in distance."
	},
	"mt:5:3": {
		heading: "Poor in spirit",
		body: "The sermon opens with blessing, not with a threat. The poor in spirit are given the kingdom. Each beatitude overturns what the world counts as advantage. Jesus is teaching disciples on the mountain, with the crowds still in earshot."
	},
	"mt:6:9": {
		heading: "After this manner pray",
		body: "The prayer begins with “our Father,” not with the petitioner’s needs. Hallowing the name, the coming kingdom, and daily bread sit in one short form. Forgiveness asked is tied to forgiveness given."
	},
	"mt:16:16": {
		heading: "Thou art the Christ",
		body: "Peter’s confession names Jesus as the Christ, the Son of the living God. Matthew says flesh and blood did not reveal it. The confession is immediately followed by the first plain prediction of suffering. Messiah and cross arrive together."
	},
	"mt:28:6": {
		heading: "He is risen",
		body: "The angel does not smuggle the body away in secret. The tomb is empty and the women are sent to tell the disciples. Resurrection in Matthew is a message with witnesses, not a private symbol."
	},
	"mt:28:18": {
		heading: "All power is given unto me",
		body: "The risen Jesus claims authority in heaven and on earth, then sends the eleven to make disciples of all nations. Baptism is in the triune name. The last sentence is presence: “I am with you alway.”"
	},
	"mc:10:45": {
		heading: "A ransom for many",
		body: "Greatness in this saying is service. The Son of man came not to be waited on but to give his life a ransom for many. Mark sets the cross as the shape of both the Messiah’s work and the disciples’ life."
	},
	"lc:2:10": {
		heading: "Good tidings of great joy",
		body: "The angel’s audience is shepherds, not the court. The joy is “to all people,” and the sign is a child in a manger. Luke’s birth story keeps putting the holy thing in an ordinary place."
	},
	"lc:15:11": {
		heading: "A certain man had two sons",
		body: "The story Jesus tells has a leaving son, a waiting father, and an older brother who will not come in. The point, in Luke’s setting, is heaven’s joy over the lost. Both sons need the father’s table."
	},
	"jo:1:1": {
		heading: "The Word was God",
		body: "John begins before Bethlehem. The Word was in the beginning, was with God, and was God. He is the agent of creation. The prologue will say this Word became flesh. Deity and nearness are both asserted, not traded off."
	},
	"jo:1:14": {
		heading: "The Word was made flesh",
		body: "The eternal Word dwells among us — literally tabernacles — and the disciples say they beheld his glory. Grace and truth are set beside the law given by Moses. The incarnation is the center of the paragraph, not a footnote."
	},
	"jo:3:1": {
		heading: "A man of the Pharisees",
		body: "Nicodemus comes at night, a ruler who has seen the signs and still speaks cautiously. John sets a teacher of Israel in front of the one who has just cleansed the temple. The conversation will not stay at the level of signs."
	},
	"jo:3:3": {
		heading: "Born again",
		body: "Jesus answers a compliment with a condition: unless a man is born again, he cannot see the kingdom. The word can mean “again” or “from above.” Nicodemus hears the first. The rest of the chapter presses the second."
	},
	"jo:3:5": {
		heading: "Water and the Spirit",
		body: "Entrance into the kingdom is tied to a birth of water and the Spirit, not to Abraham’s pedigree. The next sentences compare the Spirit to wind: heard, not managed. New life is given, not achieved."
	},
	"jo:3:8": {
		heading: "The wind bloweth",
		body: "The same word means wind and Spirit. You hear it; you do not map its start or end. So is everyone born of the Spirit. The saying refuses a technique. It asks for trust in a work you cannot diagram."
	},
	"jo:3:14": {
		heading: "As Moses lifted up the serpent",
		body: "Numbers 21 is the picture: a bronze serpent lifted so the dying could look and live. The Son of man must be lifted up — on the cross, and in John’s language also in glory. Looking, not climbing, is the way of life."
	},
	"jo:3:16": {
		heading: "God so loved the world",
		body: "The verse ties love, the giving of the Son, belief, and life. “World” is the same world the prologue says did not know him. Perishing and everlasting life are the two ends of the sentence. It is offer, not a riddle reserved for insiders."
	},
	"jo:3:17": {
		heading: "Not to condemn the world",
		body: "The purpose of the sending is salvation, and John states the negative so it cannot be missed. Condemnation is real in the next verses, but it is not why the Son was sent. Judgment falls on the refusal of light, not on the mission itself."
	},
	"jo:3:19": {
		heading: "Men loved darkness",
		body: "The verdict is already at work: light has come, and people loved darkness because their deeds were evil. Unbelief is not a lack of information. It is a love. The chapter turns from gift to the moral refusal of the gift."
	},
	"jo:3:30": {
		heading: "He must increase",
		body: "John the Baptist’s disciples are worried that Jesus is drawing the crowds. John’s answer is joy, not rivalry. The friend of the bridegroom stands and hears him. “He must increase, but I must decrease” is the shape of a true witness."
	},
	"jo:3:36": {
		heading: "He that believeth",
		body: "The chapter ends with a divide, not a shrug. The one who believes on the Son has everlasting life. The one who does not believe shall not see life, and the wrath of God abides on him. John sets the offer and the warning in one sentence."
	},
	"jo:10:11": {
		heading: "The good shepherd",
		body: "The good shepherd lays down his life for the sheep, unlike the hireling. Jesus is not only guiding; he is giving himself. The discourse will say he lays his life down of himself and takes it again."
	},
	"jo:14:6": {
		heading: "The way, the truth, and the life",
		body: "Thomas has asked for the route. Jesus answers with himself. The way to the Father is not a map detached from the Son. The saying is exclusive and personal at once."
	},
	"jo:19:30": {
		heading: "It is finished",
		body: "The cry is a completion, not a collapse of purpose. John has tracked Scripture being fulfilled in the details of the death. The work the Father gave him, in this Gospel’s telling, reaches its end on the cross."
	},
	"jo:20:28": {
		heading: "My Lord and my God",
		body: "Thomas, who asked to see, answers the wounds with a confession. John places the highest title of the Gospel in a disciple’s mouth after the resurrection. The next verse blesses those who have not seen and yet believe."
	},
	"ac:1:8": {
		heading: "Witnesses",
		body: "The Spirit’s coming is tied to witness, from Jerusalem outward to the end of the earth. Acts will follow that geography. Power here is for testimony, not for a private experience that stays indoors."
	},
	"ac:2:38": {
		heading: "Repent, and be baptized",
		body: "Peter’s Pentecost answer names repentance, baptism in Jesus’ name, and the gift of the Holy Ghost. The promise is said to reach those who are far off. The church’s first public sermon ends in a call, not only an explanation."
	},
	"ac:4:11": {
		heading: "The stone set at nought",
		body: "Peter tells the council that Jesus, whom they crucified and whom God raised, is the stone the builders refused. Salvation is located in his name. The cornerstone text from the psalm is now a charge in a courtroom."
	},
	"rm:3:23": {
		heading: "All have sinned",
		body: "Paul has argued that neither Gentile nor Jew stands clear. Coming short of the glory of God is universal. The next verses turn immediately to justification as a gift, through the redemption in Christ Jesus. The diagnosis is not the last word."
	},
	"rm:5:8": {
		heading: "While we were yet sinners",
		body: "God’s love is demonstrated by the timing of Christ’s death: not after we improved, but while we were sinners. Paul is building a case that reconciliation is God’s act. The cross is the proof he points to."
	},
	"rm:8:28": {
		heading: "All things work together",
		body: "The promise is not that every event is pleasant. It is that, for those who love God and are called, God works all things toward good. The following verses define that good as conformity to the Son, not as ease."
	},
	"1co:13:4": {
		heading: "Charity suffereth long",
		body: "Paul has ranked love above gifts that will pass. The description is behavioral: patient, kind, not envious, not proud, not keeping a ledger of wrongs. Without this, the more impressive gifts are noise."
	},
	"1co:15:3": {
		heading: "First of all",
		body: "Paul passes on what he received: Christ died for our sins, was buried, and rose, according to the scriptures. The chapter will argue that if this is denied, preaching and faith are empty. The gospel is narrated before it is explained."
	},
	"ef:2:8": {
		heading: "By grace through faith",
		body: "Salvation is called a gift, not of works, so that no one may boast. Faith is the hand, not the wage. The next verse says we are his workmanship, created for good works — grace does not end in idleness."
	},
	"ef:2:20": {
		heading: "Built on the foundation",
		body: "The household of God is built on apostles and prophets, Jesus Christ himself being the chief corner stone. Gentiles and Israel are no longer two distant walls in this paragraph. The building grows into a temple for God’s dwelling."
	},
	"fp:2:5": {
		heading: "Let this mind be in you",
		body: "The hymn Paul quotes moves from the form of God to the form of a servant, to the death of the cross, and then to the name above every name. The ethical point is unity and humility in the church. The Christology is not optional decoration."
	},
	"cl:1:15": {
		heading: "The image of the invisible God",
		body: "The Son is firstborn over creation, and by him all things hold together. Firstborn here is rank, not “first creature,” because the same lines say all things were created by him. The passage then moves to reconciliation through the blood of the cross."
	},
	"hb:1:1": {
		heading: "God hath spoken",
		body: "Earlier speech came in many portions through prophets. The last of these days, the writer says, God has spoken by his Son. The Son is heir, agent of creation, and the brightness of God’s glory. Hebrews begins with revelation, then with a better priest."
	},
	"hb:4:14": {
		heading: "A great high priest",
		body: "Jesus the Son of God has passed into the heavens. The reader is told to hold fast the profession. The next verse says he can be touched by our weaknesses, having been tempted, yet without sin. Priesthood and sympathy belong together."
	},
	"hb:11:1": {
		heading: "Faith is the substance",
		body: "Faith is described as substance of things hoped for and evidence of things not seen. The chapter then walks through Abel, Abraham, Moses, and others who acted on a promise they did not yet hold. Faith in Hebrews is endurance with a future."
	},
	"tg:1:5": {
		heading: "If any lack wisdom",
		body: "James ties trials to maturity, then invites the reader to ask for wisdom. God gives liberally and does not scold the asker. The warning that follows is against a double mind that does not really want the gift."
	},
	"1pe:2:6": {
		heading: "A chief corner stone",
		body: "Peter gathers the stone texts: a chosen corner stone in Zion, and the stone the builders refused. Those who believe are not ashamed. He is writing to scattered Christians and telling them they are living stones in the same house."
	},
	"1jo:4:8": {
		heading: "God is love",
		body: "John argues from God’s nature to the church’s life. The one who does not love does not know God, because God is love. The next verses ground that love in the sending of the Son, not in a mood."
	},
	"ap:21:4": {
		heading: "No more death",
		body: "The new heaven and new earth include the end of death, sorrow, and pain. The voice from the throne says former things are passed away. Revelation’s hope is not escape from the world forever, but the world made new."
	}
};
function noteFor(bookId, chapter, verse) {
	return COMMENTARY[`${bookId}:${chapter}:${verse}`];
}
function notesInChapter(bookId, chapter) {
	const prefix = `${bookId}:${chapter}:`;
	return Object.entries(COMMENTARY).filter(([key]) => key.startsWith(prefix)).map(([key, note]) => ({
		verse: Number(key.split(":")[2]),
		note
	})).sort((a, b) => a.verse - b.verse);
}
/** Section headings placed before a verse, in the manner of a study Bible. */
var HEADS = [
	[
		"gn",
		1,
		1,
		"The creation"
	],
	[
		"gn",
		1,
		26,
		"Humankind"
	],
	[
		"gn",
		2,
		4,
		"The garden"
	],
	[
		"gn",
		3,
		1,
		"The fall"
	],
	[
		"gn",
		3,
		14,
		"The curse and a promise"
	],
	[
		"gn",
		12,
		1,
		"The call of Abram"
	],
	[
		"ex",
		3,
		1,
		"The burning bush"
	],
	[
		"ps",
		22,
		1,
		"The forsaken king"
	],
	[
		"ps",
		23,
		1,
		"The shepherd psalm"
	],
	[
		"is",
		7,
		10,
		"The sign of Immanuel"
	],
	[
		"is",
		9,
		1,
		"A child is born"
	],
	[
		"is",
		53,
		1,
		"The suffering servant"
	],
	[
		"mt",
		1,
		1,
		"The genealogy"
	],
	[
		"mt",
		1,
		18,
		"The birth of Jesus Christ"
	],
	[
		"mt",
		2,
		1,
		"The wise men"
	],
	[
		"mt",
		2,
		13,
		"The flight into Egypt"
	],
	[
		"mt",
		3,
		1,
		"John the Baptist"
	],
	[
		"mt",
		3,
		13,
		"The baptism of Jesus"
	],
	[
		"mt",
		5,
		1,
		"The sermon on the mount"
	],
	[
		"mt",
		5,
		3,
		"The beatitudes"
	],
	[
		"mt",
		5,
		13,
		"Salt and light"
	],
	[
		"mt",
		5,
		17,
		"The law fulfilled"
	],
	[
		"mt",
		5,
		21,
		"Anger"
	],
	[
		"mt",
		5,
		38,
		"Turning the other cheek"
	],
	[
		"mt",
		5,
		43,
		"Love your enemies"
	],
	[
		"mt",
		6,
		1,
		"Secret righteousness"
	],
	[
		"mt",
		6,
		5,
		"How to pray"
	],
	[
		"mt",
		6,
		19,
		"Treasures"
	],
	[
		"mt",
		7,
		1,
		"Judging"
	],
	[
		"mt",
		7,
		24,
		"The two houses"
	],
	[
		"mt",
		16,
		13,
		"Peter’s confession"
	],
	[
		"mt",
		26,
		17,
		"The last supper"
	],
	[
		"mt",
		27,
		32,
		"The crucifixion"
	],
	[
		"mt",
		28,
		1,
		"The resurrection"
	],
	[
		"mt",
		28,
		16,
		"The great commission"
	],
	[
		"mc",
		10,
		32,
		"A ransom for many"
	],
	[
		"lc",
		1,
		26,
		"The annunciation"
	],
	[
		"lc",
		1,
		46,
		"Mary’s song"
	],
	[
		"lc",
		2,
		1,
		"The birth at Bethlehem"
	],
	[
		"lc",
		2,
		8,
		"The shepherds"
	],
	[
		"lc",
		15,
		1,
		"Lost and found"
	],
	[
		"lc",
		15,
		11,
		"The two sons"
	],
	[
		"lc",
		24,
		1,
		"The empty tomb"
	],
	[
		"lc",
		24,
		13,
		"The Emmaus road"
	],
	[
		"jo",
		1,
		1,
		"The Word"
	],
	[
		"jo",
		1,
		6,
		"John’s witness"
	],
	[
		"jo",
		1,
		14,
		"The Word made flesh"
	],
	[
		"jo",
		1,
		19,
		"Who are you?"
	],
	[
		"jo",
		1,
		29,
		"Behold the Lamb"
	],
	[
		"jo",
		1,
		35,
		"The first disciples"
	],
	[
		"jo",
		2,
		1,
		"The wedding at Cana"
	],
	[
		"jo",
		3,
		1,
		"Nicodemus comes by night"
	],
	[
		"jo",
		3,
		14,
		"The Son of man lifted up"
	],
	[
		"jo",
		3,
		16,
		"God so loved the world"
	],
	[
		"jo",
		3,
		22,
		"John and Jesus"
	],
	[
		"jo",
		3,
		31,
		"He that cometh from above"
	],
	[
		"jo",
		4,
		1,
		"The woman of Samaria"
	],
	[
		"jo",
		6,
		1,
		"Bread in the wilderness"
	],
	[
		"jo",
		6,
		22,
		"The bread of life"
	],
	[
		"jo",
		10,
		1,
		"The good shepherd"
	],
	[
		"jo",
		11,
		1,
		"Lazarus"
	],
	[
		"jo",
		13,
		1,
		"Washing the disciples’ feet"
	],
	[
		"jo",
		14,
		1,
		"The farewell"
	],
	[
		"jo",
		17,
		1,
		"The prayer of the Son"
	],
	[
		"jo",
		18,
		1,
		"The arrest"
	],
	[
		"jo",
		19,
		16,
		"The crucifixion"
	],
	[
		"jo",
		20,
		1,
		"The resurrection"
	],
	[
		"jo",
		20,
		24,
		"Thomas"
	],
	[
		"jo",
		21,
		1,
		"Breakfast by the sea"
	],
	[
		"ac",
		1,
		1,
		"Waiting for the Spirit"
	],
	[
		"ac",
		2,
		1,
		"Pentecost"
	],
	[
		"rm",
		3,
		21,
		"Righteousness apart from the law"
	],
	[
		"rm",
		5,
		1,
		"Peace with God"
	],
	[
		"rm",
		8,
		1,
		"No condemnation"
	],
	[
		"1co",
		13,
		1,
		"The more excellent way"
	],
	[
		"1co",
		15,
		1,
		"The resurrection"
	],
	[
		"ef",
		2,
		1,
		"By grace"
	],
	[
		"fp",
		2,
		1,
		"The mind of Christ"
	],
	[
		"hb",
		4,
		14,
		"The great high priest"
	],
	[
		"hb",
		11,
		1,
		"By faith"
	],
	[
		"1jo",
		4,
		7,
		"God is love"
	],
	[
		"ap",
		21,
		1,
		"A new heaven and a new earth"
	]
];
var INDEX = new Map(HEADS.map(([book, chapter, verse, title]) => [`${book}:${chapter}:${verse}`, title]));
function pericopeAt(bookId, chapter, verse) {
	return INDEX.get(`${bookId}:${chapter}:${verse}`);
}
function pericopesInChapter(bookId, chapter) {
	return HEADS.filter((item) => item[0] === bookId && item[1] === chapter).map((item) => ({
		verse: item[2],
		title: item[3]
	}));
}
/** Related passages for study. Public-domain references only — no copyrighted notes. */
var LINKS = {
	"gn:1:1": [
		"John 1:1",
		"Hebrews 11:3",
		"Psalm 33:6"
	],
	"gn:3:15": [
		"Romans 16:20",
		"Galatians 4:4",
		"Revelation 12:9"
	],
	"gn:12:1": [
		"Galatians 3:8",
		"Hebrews 11:8",
		"Genesis 15:6"
	],
	"ex:3:14": [
		"John 8:58",
		"Exodus 6:3",
		"Revelation 1:8"
	],
	"ps:22:1": [
		"Matthew 27:46",
		"John 19:24",
		"Hebrews 2:12"
	],
	"ps:23:1": [
		"John 10:11",
		"Ezekiel 34:11",
		"Revelation 7:17"
	],
	"ps:118:22": [
		"Matthew 21:42",
		"Acts 4:11",
		"1 Peter 2:6"
	],
	"is:7:14": [
		"Matthew 1:23",
		"Isaiah 8:8",
		"Luke 1:31"
	],
	"is:9:6": [
		"Luke 2:11",
		"John 14:27",
		"Micah 5:2"
	],
	"is:53:5": [
		"1 Peter 2:24",
		"Matthew 8:17",
		"Romans 4:25"
	],
	"mq:5:2": [
		"Matthew 2:6",
		"John 7:42",
		"Luke 2:4"
	],
	"mt:1:18": [
		"Luke 1:35",
		"Isaiah 7:14",
		"Matthew 1:21"
	],
	"mt:1:21": [
		"Luke 2:21",
		"Acts 4:12",
		"John 1:29"
	],
	"mt:3:13": [
		"Mark 1:9",
		"Luke 3:21",
		"John 1:32"
	],
	"mt:5:3": [
		"Luke 6:20",
		"Isaiah 61:1",
		"Matthew 11:5"
	],
	"mt:6:9": [
		"Luke 11:2",
		"John 17:1",
		"Matthew 6:33"
	],
	"mt:16:16": [
		"John 6:69",
		"Mark 8:29",
		"Matthew 16:21"
	],
	"mt:28:6": [
		"Mark 16:6",
		"Luke 24:6",
		"1 Corinthians 15:4"
	],
	"mt:28:18": [
		"John 17:2",
		"Acts 1:8",
		"Philippians 2:9"
	],
	"mc:10:45": [
		"Matthew 20:28",
		"John 10:11",
		"1 Timothy 2:6"
	],
	"lc:2:10": [
		"Matthew 1:21",
		"John 3:16",
		"Isaiah 9:6"
	],
	"lc:15:11": [
		"Luke 15:7",
		"John 10:11",
		"Ephesians 2:4"
	],
	"jo:1:1": [
		"Genesis 1:1",
		"John 1:14",
		"Colossians 1:16",
		"Hebrews 1:2"
	],
	"jo:1:14": [
		"John 1:1",
		"Philippians 2:7",
		"Hebrews 2:14",
		"1 John 1:1"
	],
	"jo:1:29": [
		"Isaiah 53:7",
		"1 Peter 1:19",
		"Revelation 5:6",
		"John 3:16"
	],
	"jo:3:3": [
		"John 1:13",
		"1 Peter 1:23",
		"2 Corinthians 5:17"
	],
	"jo:3:5": [
		"Titus 3:5",
		"Ezekiel 36:25",
		"John 3:3"
	],
	"jo:3:14": [
		"Numbers 21:9",
		"John 12:32",
		"John 3:16"
	],
	"jo:3:16": [
		"Romans 5:8",
		"1 John 4:9",
		"John 1:12",
		"Ephesians 2:4",
		"John 3:36"
	],
	"jo:3:17": [
		"John 12:47",
		"Luke 19:10",
		"1 Timothy 1:15"
	],
	"jo:3:36": [
		"John 3:16",
		"1 John 5:12",
		"Romans 1:18"
	],
	"jo:10:11": [
		"Psalm 23:1",
		"Isaiah 53:6",
		"John 15:13"
	],
	"jo:14:6": [
		"John 1:17",
		"Acts 4:12",
		"Hebrews 10:20"
	],
	"jo:19:30": [
		"John 17:4",
		"Hebrews 10:12",
		"Isaiah 53:5"
	],
	"jo:20:28": [
		"John 1:1",
		"John 20:31",
		"Revelation 5:12"
	],
	"ac:1:8": [
		"Luke 24:49",
		"Matthew 28:19",
		"Acts 2:4"
	],
	"ac:2:38": [
		"Acts 3:19",
		"Mark 16:16",
		"Joel 2:28"
	],
	"rm:3:23": [
		"Romans 6:23",
		"Isaiah 53:6",
		"Romans 5:8"
	],
	"rm:5:8": [
		"John 3:16",
		"1 John 4:10",
		"Isaiah 53:5"
	],
	"rm:8:28": [
		"Romans 8:32",
		"Genesis 50:20",
		"Jeremiah 29:11"
	],
	"ef:2:8": [
		"Romans 3:24",
		"Titus 3:5",
		"John 1:12"
	],
	"fp:2:5": [
		"John 1:14",
		"Hebrews 2:9",
		"Isaiah 53:5"
	],
	"hb:4:14": [
		"Hebrews 4:15",
		"John 1:14",
		"Hebrews 7:25"
	],
	"hb:11:1": [
		"Romans 10:17",
		"2 Corinthians 5:7",
		"Hebrews 11:6"
	],
	"1jo:4:8": [
		"John 3:16",
		"1 John 4:16",
		"Romans 5:8"
	],
	"ap:21:4": [
		"Isaiah 25:8",
		"Revelation 7:17",
		"1 Corinthians 15:54"
	]
};
function crossRefs(bookId, chapter, verse) {
	return LINKS[`${bookId}:${chapter}:${verse}`] ?? [];
}
function BibleView() {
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
	const [picker, setPicker] = (0, import_react.useState)("closed");
	const [formatOpen, setFormatOpen] = (0, import_react.useState)(false);
	const [noteOpen, setNoteOpen] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [bookQuery, setBookQuery] = (0, import_react.useState)("");
	const book = bookById(ref.bookId);
	const chapterText = data?.books.find((b) => b.id === ref.bookId)?.chapters[ref.chapter - 1] ?? [];
	(0, import_react.useEffect)(() => {
		if (!ref.verse || !data) return;
		const el = document.getElementById(`verse-${ref.bookId}-${ref.chapter}-${ref.verse}`);
		const scroller = el?.closest(".scroll");
		if (!el || !(scroller instanceof HTMLElement)) return;
		const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
		scroller.scrollTo({ top: Math.max(0, top - scroller.clientHeight * .28) });
	}, [
		ref.bookId,
		ref.chapter,
		ref.verse,
		data
	]);
	const related = (0, import_react.useMemo)(() => ref.verse ? topicsForPassage(ref.bookId, ref.chapter, ref.verse) : [], [ref]);
	const note = ref.verse ? noteFor(ref.bookId, ref.chapter, ref.verse) : void 0;
	const day = devotionalFor();
	const sections = pericopesInChapter(ref.bookId, ref.chapter);
	const linked = (0, import_react.useMemo)(() => {
		if (!data || !ref.verse) return [];
		return crossRefs(ref.bookId, ref.chapter, ref.verse).flatMap((spec) => {
			const parsed = parseRef(spec);
			if (!parsed?.verseStart) return [];
			const text = verseText(data, parsed.bookId, parsed.chapter, parsed.verseStart);
			if (!text) return [];
			return [{
				spec,
				bookId: parsed.bookId,
				chapter: parsed.chapter,
				verse: parsed.verseStart,
				text
			}];
		});
	}, [data, ref]);
	function select(verse) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "toolbar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"aria-label": "Title page",
						onClick: () => patch({ showTitle: true }),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { size: 18 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"aria-label": "Back",
						disabled: histIndex <= 0,
						onClick: historyBack,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { size: 18 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"aria-label": "Forward",
						disabled: histIndex >= history.length - 1,
						onClick: historyForward,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { size: 18 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"data-active": formatOpen,
						"aria-label": "Formatting",
						onClick: () => setFormatOpen((v) => !v),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Type, { size: 18 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"data-active": flow === "verses",
						"aria-label": "Verse layout",
						onClick: () => patch({ flow: flow === "verses" ? "paragraph" : "verses" }),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlignLeft, { size: 18 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"data-active": redLetters,
						"aria-label": "Words of Christ",
						onClick: () => patch({ redLetters: !redLetters }),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, { size: 18 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"data-active": ref.verse ? marks.includes(`${ref.bookId}:${ref.chapter}:${ref.verse}`) : false,
						"aria-label": "Mark verse",
						onClick: toggleMark,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { size: 18 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"aria-label": "Contents",
						onClick: () => setPicker("book"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { size: 18 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"aria-label": "Copy verse",
						onClick: () => void copyVerse(),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { size: 18 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn",
						"data-active": noteOpen,
						"aria-label": "Note",
						onClick: () => setNoteOpen((v) => !v),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, { size: 18 })
					})
				]
			}),
			formatOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 border-b border-border px-3 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-bold tracking-wide text-muted uppercase",
						children: "Text"
					}),
					[
						0,
						1,
						2
					].map((size) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "chip",
						"data-active": fontScale === size,
						onClick: () => patch({ fontScale: size }),
						children: size === 0 ? "Small" : size === 1 ? "Reading" : "Large"
					}, size)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "chip",
						"data-active": redLetters,
						onClick: () => patch({ redLetters: !redLetters }),
						children: "Words of Christ"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1 border-b border-border px-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn slim",
						"aria-label": "Previous chapter",
						disabled: ref.chapter <= 1,
						onClick: () => goToRef(ref.bookId, ref.chapter - 1, 1),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { size: 16 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "min-h-8 flex-1 text-center text-sm font-semibold text-navy",
						onClick: () => setPicker("book"),
						children: book ? `${book.name} ${ref.chapter}${ref.verse ? `:${ref.verse}` : ""}` : "Choose a book"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "icon-btn slim",
						"aria-label": "Next chapter",
						disabled: !book || ref.chapter >= book.chapters,
						onClick: () => goToRef(ref.bookId, ref.chapter + 1, 1),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { size: 16 })
					})
				]
			}),
			sections.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "strip flex gap-1.5 overflow-x-auto border-b border-border px-2 py-1",
				children: sections.map((head, index) => {
					const next = sections[index + 1]?.verse ?? 999;
					const active = (ref.verse ?? 1) >= head.verse && (ref.verse ?? 1) < next;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "chip",
						"data-active": active,
						onClick: () => goToRef(ref.bookId, ref.chapter, head.verse),
						children: head.title
					}, head.verse);
				})
			}),
			devotional && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-border bg-chip px-4 py-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold text-navy",
					children: day.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-muted",
					children: day.body
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "scroll flex-1 px-4 py-4 md:px-8",
				children: showTitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TitlePage, { onRead: () => {
					patch({ showTitle: false });
					goToRef("gn", 1, 1);
				} }) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-christ",
					children: error
				}) : !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted",
					children: "Opening the King James Version…"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "scripture mx-auto max-w-2xl",
					"data-scale": fontScale,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "section-kicker",
							children: "King James Version"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "mt-1 mb-4 font-serif text-3xl font-semibold text-navy",
							children: [
								book?.name,
								" ",
								ref.chapter
							]
						}),
						flow === "verses" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col gap-3",
							children: chapterText.map((text, index) => {
								const verse = index + 1;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerseLine, {
									bookId: ref.bookId,
									chapter: ref.chapter,
									verse,
									text,
									selected: ref.verse === verse,
									marked: marks.includes(`${ref.bookId}:${ref.chapter}:${verse}`),
									heading: pericopeAt(ref.bookId, ref.chapter, verse),
									red: redLetters,
									onSelect: select
								}, index);
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: chapterText.map((text, index) => {
							const verse = index + 1;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerseLine, {
								bookId: ref.bookId,
								chapter: ref.chapter,
								verse,
								text,
								selected: ref.verse === verse,
								marked: marks.includes(`${ref.bookId}:${ref.chapter}:${verse}`),
								heading: pericopeAt(ref.bookId, ref.chapter, verse),
								red: redLetters,
								onSelect: select,
								inline: true
							}, index);
						}) })
					]
				})
			}),
			ref.verse && !showTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "strip flex items-center gap-1.5 overflow-x-auto border-t border-border bg-surface-2 px-2 py-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "shrink-0 text-xs font-bold text-navy",
						children: formatRef(ref.bookId, ref.chapter, ref.verse)
					}),
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "max-w-48 shrink-0 truncate text-xs text-muted",
						children: note.heading
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "chip shrink-0 gap-1",
						onClick: () => {
							const text = chapterText[(ref.verse ?? 1) - 1] ?? "";
							setAssistantSeed(`Explain ${formatRef(ref.bookId, ref.chapter, ref.verse)} in the King James Version. The verse says: “${text}”`);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { size: 12 }), " Ask"]
					}),
					linked.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "chip shrink-0",
						onClick: () => goToRef(item.bookId, item.chapter, item.verse),
						children: item.spec
					}, item.spec)),
					related.slice(0, 2).map((topic) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "chip shrink-0",
						onClick: () => openTopic(topic.id),
						children: topic.title
					}, topic.id))
				]
			}),
			noteOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "border-t border-border p-3",
				onSubmit: (e) => {
					e.preventDefault();
					addNote(draft);
					setDraft("");
					setNoteOpen(false);
					toast("Note saved on this device");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-semibold",
						htmlFor: "verse-note",
						children: ["Note on ", formatRef(ref.bookId, ref.chapter, ref.verse ?? 1)]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						id: "verse-note",
						className: "field mt-2 min-h-24",
						value: draft,
						onChange: (e) => setDraft(e.target.value),
						placeholder: "What do you want to remember?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "icon-btn bg-navy text-white",
							type: "submit",
							children: "Save note"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "icon-btn",
							type: "button",
							onClick: () => setNoteOpen(false),
							children: "Cancel"
						})]
					})
				]
			}),
			picker !== "closed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sheet",
				onClick: () => setPicker("closed"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sheet-card",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold text-navy",
							children: picker === "book" ? "Books" : book?.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "icon-btn",
							"aria-label": "Close",
							onClick: () => setPicker("closed"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 18 })
						})]
					}), picker === "book" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field mb-3",
						value: bookQuery,
						onChange: (e) => setBookQuery(e.target.value),
						placeholder: "Find a book",
						"aria-label": "Find a book"
					}), ["OT", "NT"].map((testament) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "section-kicker mb-2",
							children: testament === "OT" ? "Old Testament" : "New Testament"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-3 gap-2 sm:grid-cols-4",
							children: BOOKS.filter((item) => item.testament === testament && `${item.name} ${item.abbr}`.toLowerCase().includes(bookQuery.toLowerCase())).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "chip justify-center",
								"data-active": item.id === ref.bookId,
								onClick: () => {
									setPicker("chapter");
									goToRef(item.id, 1, 1);
								},
								children: item.abbr
							}, item.id))
						})]
					}, testament))] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-5 gap-2 sm:grid-cols-8",
						children: book && Array.from({ length: book.chapters }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "chip justify-center",
							"data-active": i + 1 === ref.chapter,
							onClick: () => {
								goToRef(book.id, i + 1, 1);
								setPicker("closed");
							},
							children: i + 1
						}, i))
					})]
				})
			})
		]
	});
}
function VerseLine({ bookId, chapter, verse, text, selected, marked, heading, red, onSelect, inline }) {
	const christ = red && isWordsOfChrist(bookId, chapter, verse);
	const tone = [selected ? "verse-selected" : "", marked ? "verse-mark" : ""].filter(Boolean).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		id: `verse-${bookId}-${chapter}-${verse}`,
		className: tone || void 0,
		style: inline ? void 0 : { display: "block" },
		children: [
			heading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pericope",
				children: heading
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "verse-num",
				onClick: () => onSelect(verse),
				"aria-label": `Verse ${verse}`,
				children: verse
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: christ ? "words-of-christ" : void 0,
				onClick: () => onSelect(verse),
				role: "presentation",
				children: text
			}),
			inline ? " " : null
		]
	});
}
function TitlePage({ onRead }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "mx-auto max-w-xl py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "section-kicker",
				children: "Bible"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-4xl text-navy",
				children: "The Holy Bible"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-lg text-muted",
				children: "King James Version"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 leading-relaxed",
				children: "This reader carries the public-domain King James text. Words of Christ in the Gospels can be set in red. Select a verse to see an abridged study note, save a note of your own, or jump into Factbook."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "icon-btn mt-5 bg-navy text-white",
				onClick: onRead,
				children: "Begin at Genesis 1"
			})
		]
	});
}
function FactbookView() {
	const topicId = useStudy((s) => s.topicId);
	const openTopic = useStudy((s) => s.openTopic);
	const topicBack = useStudy((s) => s.topicBack);
	const stack = useStudy((s) => s.topicStack);
	const goToRef = useStudy((s) => s.goToRef);
	const setAssistantSeed = useStudy((s) => s.setAssistantSeed);
	const { data } = useBibleData();
	const [q, setQ] = (0, import_react.useState)("");
	const [indexOpen, setIndexOpen] = (0, import_react.useState)(false);
	const [bucket, setBucket] = (0, import_react.useState)("People");
	const topic = topicById(topicId) ?? TOPICS[0];
	const filtered = (0, import_react.useMemo)(() => {
		const needle = q.trim().toLowerCase();
		if (!needle) return TOPICS;
		return TOPICS.filter((item) => `${item.title} ${item.kind} ${item.aliases.join(" ")} ${item.summary}`.toLowerCase().includes(needle));
	}, [q]);
	function openRef(spec) {
		const ref = parseRef(spec);
		if (!ref) return;
		goToRef(ref.bookId, ref.chapter, ref.verseStart);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "toolbar",
			children: [
				stack.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "icon-btn",
					onClick: topicBack,
					"aria-label": "Back",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { size: 18 })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "icon-btn",
					onClick: () => setIndexOpen((v) => !v),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { size: 16 }), " Topics"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "truncate px-1 text-sm font-semibold text-navy",
					children: topic.title
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fact-layout min-h-0 flex-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "fact-index",
				"data-open": indexOpen ? "true" : "false",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Search Factbook",
						"aria-label": "Search Factbook"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "scroll flex-1 px-2 pb-4",
					children: TOPIC_GROUPS.map((group) => {
						const items = filtered.filter((item) => item.group === group);
						if (!items.length) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "px-2 py-1 text-xs font-bold tracking-wide text-muted uppercase",
								children: group
							}), items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "flex w-full flex-col rounded-md px-2 py-2 text-left",
								"data-active": item.id === topic.id,
								onClick: () => {
									openTopic(item.id);
									setIndexOpen(false);
								},
								style: { background: item.id === topic.id ? "var(--color-chip)" : "transparent" },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold",
									children: item.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted",
									children: item.kind
								})]
							}, item.id))]
						}, group);
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "scroll min-w-0 flex-1 px-4 py-5 md:px-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "section-kicker",
						children: topic.kind
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 font-serif text-4xl text-navy",
						id: "fact-top",
						children: topic.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-2xl text-base leading-relaxed",
						children: topic.summary
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Contents, { topic }),
					topic.roles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: topic.roles.map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "chip",
							children: role
						}, role))
					}),
					topic.questions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "Questions to ask",
						id: "fact-questions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col gap-2",
							children: topic.questions.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
								className: "card px-3 py-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
										className: "cursor-pointer font-semibold",
										children: item.q
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm leading-relaxed text-muted",
										children: item.a
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "ref-link mt-2 text-sm",
										onClick: () => setAssistantSeed(item.q),
										children: "Ask Study Assistant"
									})
								]
							}, item.q))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-faint",
							children: "Answers are study notes. Check them against the passages."
						})]
					}),
					(topic.people.length > 0 || topic.places.length > 0 || topic.things.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "People, places, and things",
						id: "fact-people",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-3 flex gap-2",
							children: [
								"People",
								"Places",
								"Things"
							].map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "chip",
								"data-active": bucket === name,
								onClick: () => setBucket(name),
								children: name
							}, name))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkList, {
							items: bucket === "People" ? topic.people : bucket === "Places" ? topic.places : topic.things,
							onTopic: openTopic,
							onRef: openRef
						})]
					}),
					topic.events.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Biblical events",
						id: "fact-events",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventList, {
							items: topic.events,
							onRef: openRef
						})
					}),
					topic.speech.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Reported speech",
						id: "fact-speech",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventList, {
							items: topic.speech,
							onRef: openRef
						})
					}),
					topic.passages.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "Key passages",
						id: "fact-passages",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col gap-2",
							children: topic.passages.map((spec) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Passage, {
								spec,
								data,
								onOpen: () => openRef(spec)
							}, spec))
						}), topic.seeAlso.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm text-muted",
							children: [
								"See also",
								" ",
								topic.seeAlso.map((spec, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [i > 0 ? "; " : "", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "ref-link",
									onClick: () => openRef(spec),
									children: spec
								})] }, spec))
							]
						})]
					}),
					topic.related.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Related topics",
						id: "fact-related",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: topic.related.map((id) => {
								const item = topicById(id);
								if (!item) return null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "chip",
									onClick: () => openTopic(id),
									children: item.title
								}, id);
							})
						})
					}),
					topic.dictionary.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Dictionaries",
						id: "fact-dictionary",
						children: topic.dictionary.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "card mb-3 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold tracking-wide text-muted uppercase",
									children: entry.source
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-1 text-lg font-semibold",
									children: entry.headword
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-faint",
									children: entry.cite
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed",
									children: entry.body
								})
							]
						}, entry.headword))
					}),
					topic.theology.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Theologies",
						id: "fact-theology",
						children: topic.theology.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "card mb-3 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold tracking-wide text-muted uppercase",
									children: entry.tradition
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-1 font-semibold",
									children: entry.heading
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted",
									children: [
										entry.work,
										" — ",
										entry.author,
										" (",
										entry.year,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed",
									children: entry.body
								})
							]
						}, entry.heading))
					}),
					topic.sermons.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Sermons",
						id: "fact-sermons",
						children: topic.sermons.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "card mb-3 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold",
									children: entry.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted",
									children: [
										entry.preacher,
										" (",
										entry.year,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed",
									children: entry.body
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "ref-link mt-2 text-sm",
									onClick: () => openRef(entry.ref),
									children: entry.ref
								})
							]
						}, entry.title))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 text-xs text-faint",
						children: "In this library: King James Version, Easton (1897) abridged, and short notes after Jamieson–Fausset–Brown."
					})
				]
			})]
		})]
	});
}
function Contents({ topic }) {
	const links = [
		topic.questions.length ? ["Questions", "fact-questions"] : null,
		topic.people.length || topic.places.length || topic.things.length ? ["People", "fact-people"] : null,
		topic.events.length ? ["Events", "fact-events"] : null,
		topic.speech.length ? ["Speech", "fact-speech"] : null,
		topic.passages.length ? ["Passages", "fact-passages"] : null,
		topic.dictionary.length ? ["Dictionary", "fact-dictionary"] : null,
		topic.theology.length ? ["Theology", "fact-theology"] : null,
		topic.sermons.length ? ["Sermons", "fact-sermons"] : null
	].filter((item) => Boolean(item));
	if (!links.length) return null;
	function jump(id) {
		const el = document.getElementById(id);
		const scroller = el?.closest(".scroll");
		if (!el || !(scroller instanceof HTMLElement)) return;
		const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 12;
		scroller.scrollTo({
			top: Math.max(0, top),
			behavior: "smooth"
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "strip mt-3 flex gap-1.5 overflow-x-auto",
		"aria-label": "Article contents",
		children: links.map(([label, id]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "chip",
			onClick: () => jump(id),
			children: label
		}, id))
	});
}
function Section({ title, id, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-8",
		id,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-3 text-lg font-semibold text-navy",
			children: title
		}), children]
	});
}
function LinkList({ items, onTopic, onRef }) {
	if (!items.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "Nothing filed under this heading."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "flex flex-col gap-2",
		children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "card flex items-center justify-between gap-3 px-3 py-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [item.topicId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "ref-link",
				onClick: () => onTopic(item.topicId),
				children: item.title
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold",
				children: item.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: item.note
			})] }), item.ref && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "chip",
				onClick: () => onRef(item.ref),
				children: item.ref
			})]
		}, item.title))
	});
}
function EventList({ items, onRef }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-col gap-3",
		children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "card p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-baseline justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: item.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-bold tracking-wide text-primary-deep uppercase",
						children: item.kind
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm leading-relaxed",
					children: item.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "ref-link mt-2 text-sm",
					onClick: () => onRef(item.ref),
					children: item.ref
				})
			]
		}, item.title))
	});
}
function Passage({ spec, data, onOpen }) {
	const ref = parseRef(spec);
	let excerpt = "";
	if (ref && data) {
		const chapter = data.books.find((b) => b.id === ref.bookId)?.chapters[ref.chapter - 1] ?? [];
		const start = (ref.verseStart ?? 1) - 1;
		const end = ref.verseEnd ?? ref.verseStart ?? start + 1;
		excerpt = chapter.slice(start, Math.min(chapter.length, end)).join(" ");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		className: "card p-3 text-left",
		onClick: onOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm font-bold text-primary-deep",
			children: ref ? formatRef(ref.bookId, ref.chapter, ref.verseStart, ref.verseEnd) : spec
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "scripture mt-1 block text-sm",
			"data-scale": "0",
			children: excerpt || "Open this passage in the Bible."
		})]
	});
}
function Workspace() {
	const layout = useStudy((s) => s.layout);
	const mobilePane = useStudy((s) => s.mobilePane);
	const setMobilePane = useStudy((s) => s.setMobilePane);
	const leftTitle = useStudy((s) => s.leftTabs.find((tab) => tab.id === s.activeLeft)?.title ?? "Bible");
	const rightTitle = useStudy((s) => s.rightTabs.find((tab) => tab.id === s.activeRight)?.title ?? "Factbook");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col",
		children: [layout === "split" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2 border-b border-border bg-surface px-3 py-2 lg:hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "chip",
				"data-active": mobilePane === "left",
				onClick: () => setMobilePane("left"),
				children: leftTitle
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "chip",
				"data-active": mobilePane === "right",
				onClick: () => setMobilePane("right"),
				children: rightTitle
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: layout === "split" ? "grid min-h-0 flex-1 grid-cols-1 gap-px bg-border lg:grid-cols-2" : "grid min-h-0 flex-1 grid-cols-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `min-h-0 ${layout === "split" && mobilePane !== "left" ? "hidden lg:block" : ""}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pane, { side: "left" })
			}), layout === "split" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `min-h-0 ${mobilePane !== "right" ? "hidden lg:block" : ""}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pane, { side: "right" })
			})]
		})]
	});
}
function Pane({ side }) {
	const tabs = useStudy((s) => side === "left" ? s.leftTabs : s.rightTabs);
	const active = useStudy((s) => side === "left" ? s.activeLeft : s.activeRight);
	const focusPane = useStudy((s) => s.focusPane);
	const closeTab = useStudy((s) => s.closeTab);
	const addTab = useStudy((s) => s.addTab);
	const [menu, setMenu] = (0, import_react.useState)(false);
	const tab = tabs.find((item) => item.id === active) ?? tabs[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel h-full",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-end gap-0.5 overflow-x-auto border-b border-border bg-bg px-1",
				children: [tabs.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tab",
					"data-active": item.id === tab?.id,
					role: "tab",
					"aria-selected": item.id === tab?.id,
					onClick: () => focusPane(side, item.id),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate",
						children: item.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "grid h-5 w-5 place-items-center rounded text-muted",
						"aria-label": `Close ${item.title}`,
						onClick: (e) => {
							e.stopPropagation();
							closeTab(side, item.id);
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 12 })
					})]
				}, item.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "tab px-2",
						"aria-label": "Open a resource",
						onClick: () => setMenu((v) => !v),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 14 })
					}), menu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "menu top-full left-0 mt-1",
						children: RESOURCES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								addTab(side, item);
								setMenu(false);
							},
							children: item.title
						}, item.id))
					})]
				})]
			}),
			!tab && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "p-6 text-sm text-muted",
				children: "Open a resource from the library, or use the plus button."
			}),
			tab?.kind === "bible" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BibleView, {}),
			tab?.kind === "commentary" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommentaryView, {}),
			tab?.kind === "factbook" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FactbookView, {}),
			tab?.kind === "dictionary" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DictionaryView, {})
		]
	});
}
var RESOURCES = [
	{
		id: "kjv",
		kind: "bible",
		title: "KJV"
	},
	{
		id: "jfb",
		kind: "commentary",
		title: "JFB"
	},
	{
		id: "factbook",
		kind: "factbook",
		title: "Factbook"
	},
	{
		id: "dictionary",
		kind: "dictionary",
		title: "Dictionary"
	}
];
function CommentaryView() {
	const ref = useStudy((s) => s.ref);
	const goToRef = useStudy((s) => s.goToRef);
	const book = bookById(ref.bookId);
	const exact = ref.verse ? noteFor(ref.bookId, ref.chapter, ref.verse) : void 0;
	const chapterNotes = notesInChapter(ref.bookId, ref.chapter);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "scroll flex-1 px-4 py-5 md:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "section-kicker",
				children: "Commentary"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 font-serif text-3xl text-navy",
				children: "JFB, abridged"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Short notes after Jamieson, Fausset, and Brown. They follow the verse you select in the Bible."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 font-semibold",
				children: book ? formatRef(ref.bookId, ref.chapter, ref.verse) : "No reference"
			}),
			exact ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "mt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: exact.heading
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-2xl leading-relaxed",
					children: exact.body
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-xl text-sm text-muted",
				children: "Move to a reference with a note, or pick one of the passages in this chapter."
			}),
			chapterNotes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 flex flex-col gap-2",
				children: chapterNotes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "card w-full p-3 text-left",
					onClick: () => goToRef(ref.bookId, ref.chapter, item.verse),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-bold text-primary-deep",
						children: formatRef(ref.bookId, ref.chapter, item.verse)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 block font-semibold",
						children: item.note.heading
					})]
				}) }, item.verse))
			})
		]
	});
}
function DictionaryView() {
	const openTopic = useStudy((s) => s.openTopic);
	const entries = TOPICS.flatMap((topic) => topic.dictionary.map((entry) => ({
		...entry,
		topicId: topic.id,
		topic: topic.title
	})));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "scroll flex-1 px-4 py-5 md:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "section-kicker",
				children: "Dictionary"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 font-serif text-3xl text-navy",
				children: "Easton, abridged"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-xl text-sm text-muted",
				children: "Articles attached to Factbook topics. Open the topic for passages and related people."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 flex flex-col gap-3",
				children: entries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold tracking-wide text-muted uppercase",
							children: entry.source
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 text-lg font-semibold",
							children: entry.headword
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-relaxed",
							children: entry.body
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "ref-link mt-2 text-sm",
							onClick: () => openTopic(entry.topicId),
							children: entry.topic
						})
					]
				}, `${entry.topicId}-${entry.headword}`))
			})
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var askStudy = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const raw = input;
	const question = String(raw.question ?? "").trim();
	const context = String(raw.context ?? "").trim().slice(0, 7e3);
	if (question.length < 3 || question.length > 500) throw new Error("Ask a question in a sentence or two.");
	return {
		question,
		context
	};
}).handler(createSsrRpc("8526069ae7edeeef7585df012d82e723961ead6dffded9116d3455429b9bf11f"));
var STARTERS = [
	"Does God forgive past sins like Rahab’s?",
	"Where is Jesus called the cornerstone in Scripture?",
	"Is the church the new house of Israel?"
];
var LIMIT = 15;
function creditsLeft() {
	if (typeof localStorage === "undefined") return LIMIT;
	try {
		const raw = JSON.parse(localStorage.getItem("logos-ai-uses") || "{}");
		const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		return LIMIT - (raw.day === today ? raw.count || 0 : 0);
	} catch {
		return LIMIT;
	}
}
function spendCredit() {
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const raw = JSON.parse(localStorage.getItem("logos-ai-uses") || "{}");
	const count = raw.day === today ? raw.count || 0 : 0;
	localStorage.setItem("logos-ai-uses", JSON.stringify({
		day: today,
		count: count + 1
	}));
}
function AssistantView() {
	const ask = useServerFn(askStudy);
	const { data } = useBibleData();
	const seed = useStudy((s) => s.assistantSeed);
	const setAssistantSeed = useStudy((s) => s.setAssistantSeed);
	const goToRef = useStudy((s) => s.goToRef);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [turns, setTurns] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [left, setLeft] = (0, import_react.useState)(LIMIT);
	(0, import_react.useEffect)(() => {
		setLeft(creditsLeft());
	}, []);
	(0, import_react.useEffect)(() => {
		if (!seed) return;
		setDraft(seed);
		setAssistantSeed("");
	}, [seed, setAssistantSeed]);
	async function submit(question) {
		const q = question.trim();
		if (!q || busy) return;
		if (!data) return;
		setDraft("");
		const hits = searchVerses(data, q, 8);
		const topics = searchTopics(q).slice(0, 1);
		const context = [topics[0] ? `Factbook — ${topics[0].title}: ${topics[0].summary}` : "", ...hits.map((hit) => `${hit.ref} — ${hit.text}`)].filter(Boolean).join("\n");
		setTurns((current) => [...current, {
			role: "user",
			text: q
		}]);
		if (creditsLeft() <= 0) {
			setTurns((current) => [...current, {
				role: "assistant",
				text: "Today’s study limit is used up. These are the closest King James verses — read them directly.",
				hits
			}]);
			return;
		}
		setBusy(true);
		try {
			spendCredit();
			setLeft(creditsLeft());
			const result = await ask({ data: {
				question: q,
				context
			} });
			setTurns((current) => [...current, {
				role: "assistant",
				text: result.ok ? result.text : result.error,
				hits
			}]);
		} catch {
			setTurns((current) => [...current, {
				role: "assistant",
				text: "The assistant could not answer. The passages below are from the King James text.",
				hits
			}]);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "scroll flex-1",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 md:px-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "section-kicker",
							children: "Study Assistant"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-1 text-3xl font-semibold text-navy",
							children: "Just ask."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-muted",
							children: "Answers use the King James text in this library. Always double-check them."
						})
					] }),
					turns.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold",
							children: "I’ll use your books to answer questions like…"
						}), STARTERS.map((prompt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "card px-4 py-3 text-left font-medium",
							onClick: () => void submit(prompt),
							children: prompt
						}, prompt))]
					}),
					turns.map((turn, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: turn.role === "user" ? "ml-8 rounded-xl bg-navy px-4 py-3 text-white" : "card px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-wrap text-sm leading-relaxed",
							children: turn.text
						}), turn.hits && turn.hits.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-col gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `text-xs font-bold tracking-wide uppercase ${turn.role === "user" ? "text-white" : "text-muted"}`,
								children: "Passages consulted"
							}), turn.hits.map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "text-left text-sm",
								onClick: () => goToRef(hit.bookId, hit.chapter, hit.verse),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-primary-deep",
									children: hit.ref
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 block text-muted",
									children: hit.text
								})]
							}, hit.ref + hit.verse))]
						})]
					}, index)),
					busy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2 text-sm text-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { size: 16 }), " Looking through the King James text…"]
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "border-t border-border bg-surface px-4 py-3",
			onSubmit: (e) => {
				e.preventDefault();
				submit(draft);
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-3xl gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: draft,
					onChange: (e) => setDraft(e.target.value),
					placeholder: "Ask about a passage, a person, or a doctrine",
					"aria-label": "Question",
					disabled: !data || busy
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "icon-btn bg-navy text-white",
					type: "submit",
					disabled: !data || busy || draft.trim().length < 3,
					children: "Ask"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mx-auto mt-2 max-w-3xl text-xs text-faint",
				children: [
					"This feature uses AI. Always double-check results. ",
					left,
					" questions left today."
				]
			})]
		})]
	});
}
function GuidedView() {
	const done = useStudy((s) => s.guideDone);
	const toggle = useStudy((s) => s.toggleGuide);
	const goToRef = useStudy((s) => s.goToRef);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "scroll flex-1",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-6 md:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "section-kicker",
					children: "Guided study"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-3xl font-semibold text-navy",
					children: "Reading paths"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-muted",
					children: "Short sequences. Open a step in the Bible, then mark it when you have sat with it."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 flex flex-col gap-6",
					children: GUIDES.map((guide) => {
						const finished = done[guide.id] ?? [];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "card p-4 md:p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-baseline justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-xl font-semibold text-navy",
										children: guide.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-semibold text-primary-deep",
										children: [
											finished.length,
											" / ",
											guide.steps.length
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted",
									children: guide.blurb
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
									className: "mt-4 flex flex-col",
									children: guide.steps.map((step, index) => {
										const on = finished.includes(step.id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex gap-3 border-t border-border py-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												className: "grid h-8 w-8 flex-none place-items-center rounded-full border border-border",
												"aria-pressed": on,
												"aria-label": on ? `Mark ${step.title} unread` : `Mark ${step.title} read`,
												onClick: () => toggle(guide.id, step.id),
												"data-active": on,
												style: {
													background: on ? "var(--color-navy)" : "transparent",
													color: on ? "white" : "var(--color-muted)"
												},
												children: on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { size: 16 }) : index + 1
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-semibold",
														children: step.title
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "mt-1 text-sm leading-relaxed text-muted",
														children: step.body
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														className: "ref-link mt-1 text-sm",
														onClick: () => {
															const ref = parseRef(step.ref);
															if (ref) goToRef(ref.bookId, ref.chapter, ref.verseStart);
														},
														children: step.ref
													})
												]
											})]
										}, step.id);
									})
								})
							]
						}, guide.id);
					})
				})
			]
		})
	});
}
function NotesView() {
	const notes = useStudy((s) => s.notes);
	const deleteNote = useStudy((s) => s.deleteNote);
	const goToRef = useStudy((s) => s.goToRef);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "scroll flex-1",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-6 md:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "section-kicker",
					children: "Notes"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-3xl font-semibold text-navy",
					children: "Your notes"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-muted",
					children: "Saved on this device, tied to a verse. Select a verse in the Bible and choose Note."
				}),
				notes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "card mt-6 p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: "No notes yet."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: "Open the Bible, tap a verse number, and write what you want to remember."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "icon-btn mt-3 bg-navy text-white",
							onClick: () => goToRef("jo", 3, 16),
							children: "Open John 3"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-5 flex flex-col gap-3",
					children: notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "ref-link",
								onClick: () => goToRef(note.bookId, note.chapter, note.verse),
								children: formatRef(note.bookId, note.chapter, note.verse)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 whitespace-pre-wrap text-sm leading-relaxed",
								children: note.body
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex items-center justify-between text-xs text-faint",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", { children: new Date(note.created).toLocaleDateString() }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "ref-link text-xs",
									onClick: () => deleteNote(note.id),
									children: "Delete"
								})]
							})
						]
					}, note.id))
				})
			]
		})
	});
}
function App() {
	const section = useStudy((s) => s.section);
	const hydrate = useStudy((s) => s.hydrate);
	(0, import_react.useEffect)(() => {
		hydrate();
	}, [hydrate]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "app-shell",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "skip",
				href: "#workspace",
				children: "Skip to workspace"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rail, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "main-col",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					id: "workspace",
					className: "flex min-h-0 flex-1 flex-col",
					children: [
						section === "dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dashboard, {}),
						section === "library" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LibraryView, {}),
						section === "search" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchView, {}),
						section === "workspace" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Workspace, {}),
						section === "assistant" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssistantView, {}),
						section === "guided" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuidedView, {}),
						section === "notes" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotesView, {})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileNav, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, { position: "bottom-center" })
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, {});
}
//#endregion
export { Home as component };
