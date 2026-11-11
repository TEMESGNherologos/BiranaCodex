#!/usr/bin/env python3
"""Compiles Church Fathers / Reformers commentary excerpts (Historical Christian Faith Commentaries-Database, public domain)
into per-book JSON: public/data/fathers/<Book>.json  { "3:16": [[authorIdx, quote, title, url], ...], "3:16-18": [...] }
Quotes are trimmed to ~MAXQ characters at a sentence boundary; each entry keeps the source URL for the full text."""
import os, re, json, tomllib, collections
SRC = os.environ.get("DATA_SRC", "data-src"); OUT = os.environ.get("DATA_OUT", "public/data"); MAXQ = int(os.environ.get("MAXQ", "500")); PER_AUTHOR = 2
AUTHORS = ["Augustine of Hippo", "John Chrysostom", "Jerome", "Ambrose of Milan", "Origen of Alexandria", "Athanasius of Alexandria", "Basil of Caesarea", "Gregory of Nazianzus", "Gregory of Nyssa", "Cyril of Alexandria", "Theodoret of Cyrus", "Bede", "Irenaeus", "Tertullian", "Clement of Alexandria", "Cyprian", "Hilary of Poitiers", "Ephrem the Syrian", "John Calvin", "Martin Luther", "Thomas Aquinas"]
books = json.load(open(f"{OUT}/books.json")); by_name = {b["name"].lower(): b["id"] for b in books}
alias = {"psalm": "Ps", "psalms": "Ps", "song of songs": "Song", "revelation of john": "Rev", "song of solomon": "Song"}
for b in books: alias[b["name"].lower()] = b["id"]
def trim(q):
    q = re.sub(r"\s+", " ", q).strip()
    if len(q) <= MAXQ: return q
    cut = q[:MAXQ]; i = max(cut.rfind(". "), cut.rfind("? "), cut.rfind("! "))
    return (cut[:i + 1] if i > MAXQ * 0.5 else cut.rsplit(" ", 1)[0] + "…")
data = collections.defaultdict(lambda: collections.defaultdict(list)); present = []
for ai, a in enumerate(AUTHORS):
    d = f"{SRC}/hcf/{a}"
    if not os.path.isdir(d): print("missing", a); continue
    present.append(a); counts = collections.Counter()
    for fn in sorted(os.listdir(d)):
        m = re.match(r"^(.+?) (\d+)_(\d+)(?:-(\d+))?\.toml$", fn)
        if not m: continue
        bid = alias.get(m.group(1).lower())
        if not bid: continue
        key = f"{m.group(2)}:{m.group(3)}" + (f"-{m.group(4)}" if m.group(4) else "")
        try: entries = tomllib.load(open(f"{d}/{fn}", "rb")).get("commentary", [])
        except Exception: continue
        for e in entries[:PER_AUTHOR]:
            q = trim(e.get("quote", ""))
            if len(q) < 40: continue
            data[bid][key].append([ai, q, (e.get("source_title") or "")[:90], e.get("source_url") or ""])
os.makedirs(f"{OUT}/fathers", exist_ok=True); tot = 0
for bid, keys in data.items():
    p = f"{OUT}/fathers/{bid}.json"; json.dump(keys, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":")); tot += os.path.getsize(p)
json.dump({"authors": AUTHORS}, open(f"{OUT}/fathers/index.json", "w"), ensure_ascii=False)
print("books", len(data), "passages", sum(len(k) for k in data.values()), "entries", sum(len(v) for k in data.values() for v in k.values()), "MB", round(tot / 1e6, 1))
