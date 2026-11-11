#!/usr/bin/env python3
"""
Compiles raw open datasets into the compact JSON files the frontend loads
lazily from /public/data. Run `npm run data:fetch` first, then `npm run data:build`.

Outputs (public/data):
  books.json                  canonical book table (66 books)
  bibles/<id>.json            {books: {Gen: [[verse,...], ...chapters]}}
  factbook/people.json        people (compact)
  factbook/places.json        places (compact)
  factbook/events.json        events (compact)
  factbook/groups.json        people groups
  factbook/easton.json        Easton's Bible Dictionary
  xref.json                   top cross-references per verse (OpenBible.info)
"""
import json, os, re, sys, collections

SRC = os.environ.get("DATA_SRC", "data-src")
OUT = os.environ.get("DATA_OUT", "public/data")
THEO = os.path.join(SRC, "theo", "json")
SM = os.path.join(SRC, "sm", "formats")

def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    print(f"  wrote {path} ({os.path.getsize(path)//1024} KB)")

def load(name):
    with open(os.path.join(THEO, name), encoding="utf-8") as f:
        return json.load(f)

# ---------------------------------------------------------------- books
print("books")
tb = sorted(load("books.json"), key=lambda b: b["fields"]["bookOrder"])
BOOKS = []
for b in tb:
    f = b["fields"]
    BOOKS.append({
        "id": f["osisName"], "name": f["bookName"], "short": f["shortName"],
        "div": f["bookDiv"], "ot": f["testament"] == "Old Testament",
        "n": f["bookOrder"], "ch": len(f["chapters"]),
    })
assert len(BOOKS) == 66
BOOK_BY_REC = {b["id"]: BOOKS[i] for i, b in enumerate(tb)}
SM_NAMES = ["Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges","Ruth","I Samuel","II Samuel","I Kings","II Kings","I Chronicles","II Chronicles","Ezra","Nehemiah","Esther","Job","Psalms","Proverbs","Ecclesiastes","Song of Solomon","Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos","Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah","Haggai","Zechariah","Malachi","Matthew","Mark","Luke","John","Acts","Romans","I Corinthians","II Corinthians","Galatians","Ephesians","Philippians","Colossians","I Thessalonians","II Thessalonians","I Timothy","II Timothy","Titus","Philemon","Hebrews","James","I Peter","II Peter","I John","II John","III John","Jude","Revelation of John"]
SM_TO_OSIS = {n: BOOKS[i]["id"] for i, n in enumerate(SM_NAMES)}
dump(f"{OUT}/books.json", BOOKS)

def vid(book_n, ch, v):  # numeric verse id: BBCCCVVV
    return book_n * 1_000_000 + ch * 1000 + v

# ---------------------------------------------------------------- KJV (rich, entity-linked)
print("kjv (rich)")
verses = load("verses.json")
VERSE_BY_REC = {}
kjv = {b["id"]: [] for b in BOOKS}
by_book = collections.defaultdict(lambda: collections.defaultdict(dict))
for v in verses:
    f = v["fields"]
    osis = f["osisRef"].split(".")
    book = osis[0]
    ch, vn = int(osis[1]), int(osis[2])
    txt = f.get("richText") or f.get("verseText") or ""
    txt = txt.strip().replace("](/person/", "](p:").replace("](/place/", "](l:")
    by_book[book][ch][vn] = txt
    bn = next(b["n"] for b in BOOKS if b["id"] == book) if book in {b["id"] for b in BOOKS} else None
    if bn: VERSE_BY_REC[v["id"]] = vid(bn, ch, vn)
for b in BOOKS:
    chs = by_book[b["id"]]
    arr = []
    for c in range(1, max(chs) + 1 if chs else 1):
        vs = chs.get(c, {})
        arr.append([vs.get(i, "") for i in range(1, (max(vs) if vs else 0) + 1)])
    kjv[b["id"]] = arr
dump(f"{OUT}/bibles/kjv.json", {"id": "kjv", "books": kjv})

# ---------------------------------------------------------------- other translations
print("translations")
def convert(sm_file, tid):
    with open(os.path.join(SM, "json", sm_file), encoding="utf-8") as f:
        d = json.load(f)
    out = {}
    for b in d["books"]:
        osis = SM_TO_OSIS.get(b["name"])
        if not osis: continue
        chs = []
        for c in b["chapters"]:
            vs = c["verses"]
            mx = max((v["verse"] for v in vs), default=0)
            arr = [""] * mx
            for v in vs:
                t = re.sub(r"<[^>]+>", "", v["text"]).strip()
                t = re.sub(r"\s+", " ", t)
                arr[v["verse"] - 1] = t
            chs.append(arr)
        out[osis] = chs
    dump(f"{OUT}/bibles/{tid}.json", {"id": tid, "books": out})

for sm_file, tid in [("ASV.json","asv"),("NHEB.json","nheb"),("YLT.json","ylt"),("DRC.json","drc"),
                     ("VulgClementine.json","vulg"),("GerElb1905.json","gerelb1905"),("SpaRV.json","sparv"),
                     ("TR.json","tr"),("WLC.json","wlc")]:
    convert(sm_file, tid)

# ---------------------------------------------------------------- factbook entities
print("factbook")
PEOPLE = load("people.json"); PLACES = load("places.json")
EVENTS = load("events.json"); GROUPS = load("peopleGroups.json"); EASTON = load("easton.json")
p_slug = {p["id"]: p["fields"]["slug"] for p in PEOPLE}
l_slug = {p["id"]: p["fields"]["slug"] for p in PLACES}
g_name = {g["id"]: g["fields"]["groupName"] for g in GROUPS}
e_id = {e["id"]: e["fields"]["eventID"] for e in EVENTS}
easton_id = {e["id"]: e["fields"]["termID"] for e in EASTON}

def vlist(recs):
    return sorted({VERSE_BY_REC[r] for r in recs if r in VERSE_BY_REC})

def num(x):
    try: return int(x)
    except Exception: return None

people_out = []
for p in PEOPLE:
    f = p["fields"]
    o = {"i": f["slug"], "n": f["displayTitle"], "s": (f.get("gender") or "")[:1]}
    if f.get("alsoCalled"): o["ac"] = f["alsoCalled"].split(",")[:30]
    if num(f.get("birthYear")) is not None: o["b"] = num(f["birthYear"])
    if num(f.get("deathYear")) is not None: o["d"] = num(f["deathYear"])
    if f.get("birthPlace"): o["bp"] = l_slug.get(f["birthPlace"][0])
    if f.get("deathPlace"): o["dp"] = l_slug.get(f["deathPlace"][0])
    if f.get("memberOf"): o["g"] = [g_name[x] for x in f["memberOf"] if x in g_name]
    for k, key in (("father","f"),("mother","m")):
        if f.get(k): o[key] = p_slug.get(f[k][0])
    for k, key in (("siblings","sib"),("partners","pt"),("children","ch")):
        if f.get(k): o[key] = [p_slug[x] for x in f[k] if x in p_slug]
    if f.get("eastons"): o["e"] = [easton_id[x] for x in f["eastons"] if x in easton_id]
    if f.get("events"): o["evt"] = f["events"]
    vs = vlist(f.get("verses", []))
    if vs: o["v"] = vs
    if f.get("timeline"): o["tl"] = [e_id[x] for x in f["timeline"] if x in e_id]
    people_out.append(o)
dump(f"{OUT}/factbook/people.json", people_out)

places_out = []
for p in PLACES:
    f = p["fields"]
    o = {"i": f["slug"], "n": f["displayTitle"], "t": f.get("featureType")}
    try:
        o["lat"] = round(float(f.get("latitude") or f.get("openBibleLat")), 5)
        o["lon"] = round(float(f.get("longitude") or f.get("openBibleLong")), 5)
    except Exception: pass
    if f.get("comment"): o["c"] = f["comment"]
    if f.get("eastons"): o["e"] = [easton_id[x] for x in f["eastons"] if x in easton_id]
    vs = vlist(f.get("verses", []))
    if vs: o["v"] = vs
    places_out.append(o)
dump(f"{OUT}/factbook/places.json", places_out)

events_out = []
for e in EVENTS:
    f = e["fields"]
    o = {"i": f["eventID"], "n": f["title"], "d": num(f.get("startDate")), "du": f.get("duration")}
    if f.get("participants"): o["p"] = [p_slug[x] for x in f["participants"] if x in p_slug]
    if f.get("locations"): o["l"] = [l_slug[x] for x in f["locations"] if x in l_slug]
    if f.get("partOf"): o["po"] = [e_id[x] for x in f["partOf"] if x in e_id]
    if f.get("predecessor"): o["pr"] = [e_id[x] for x in f["predecessor"] if x in e_id]
    vs = vlist(f.get("verses", []))
    if vs: o["v"] = vs
    events_out.append(o)
dump(f"{OUT}/factbook/events.json", events_out)

dump(f"{OUT}/factbook/groups.json", [
    {"n": g["fields"]["groupName"], "m": [p_slug[x] for x in g["fields"].get("members", []) if x in p_slug]}
    for g in GROUPS])

easton_out = {}
for e in EASTON:
    f = e["fields"]
    easton_out[f["termID"]] = {"t": f.get("termLabel") or f.get("dictLookup"), "x": f.get("dictText", "")}
dump(f"{OUT}/factbook/easton.json", easton_out)

# ---------------------------------------------------------------- cross references
print("cross references")
NAME_TO_N = {}
for b in BOOKS:
    NAME_TO_N[re.sub(r"[^a-z0-9]", "", b["name"].lower())] = b["n"]
for i, n in enumerate(SM_NAMES):
    NAME_TO_N[re.sub(r"[^a-z0-9]", "", n.lower())] = i + 1
def norm(n):
    k = n.lower().replace("iii ", "3").replace("ii ", "2").replace("i ", "1")
    return NAME_TO_N.get(re.sub(r"[^a-z0-9]", "", k)) or NAME_TO_N.get(re.sub(r"[^a-z0-9]", "", n.lower()))
row = re.compile(r"\('([^']+)',\s*(\d+),\s*(\d+),\s*'([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(-?\d+)\)")
xr = collections.defaultdict(list)
extras = os.path.join(SM, "sql", "extras")
for fn in sorted(os.listdir(extras)):
    if not fn.startswith("cross_references_"): continue
    with open(os.path.join(extras, fn), encoding="utf-8") as f:
        for m in row.finditer(f.read()):
            fb, fc, fv, tb_, tc, ts, te, votes = m.groups()
            a, b_ = norm(fb), norm(tb_)
            votes = int(votes)
            if not a or not b_ or votes < 1: continue
            xr[vid(a, int(fc), int(fv))].append([vid(b_, int(tc), int(ts)), vid(b_, int(tc), int(te)), votes])
xref = {}
for k, lst in xr.items():
    lst.sort(key=lambda x: -x[2])
    xref[k] = [[a, b if b != a else 0, v] for a, b, v in lst[:10]]
dump(f"{OUT}/xref.json", xref)
print("done")
