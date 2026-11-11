#!/usr/bin/env python3
"""
Builds the tagged original-language data used by the word tools:
  public/data/orig/sblgnt.json     Greek NT  (MorphGNT, CC BY-SA 3.0) words = [text, lemmaIdx, "POS+parse"]
  public/data/orig/oshb.json       Hebrew OT (OSHB morphology CC BY 4.0) words = [text, lemmaIdx, morph]
  public/data/orig/strongs-greek.json / strongs-hebrew.json   Strong's lexicons (public domain; JSON CC BY-SA, Open Scriptures)
Sources are cloned by scripts/fetch_sources.sh into data-src/{sblgnt,morphhb,strongs}.
"""
import json, os, re, glob, unicodedata, collections
SRC = os.environ.get("DATA_SRC", "data-src"); OUT = os.environ.get("DATA_OUT", "public/data")
os.makedirs(f"{OUT}/orig", exist_ok=True)
books = json.load(open(f"{OUT}/books.json"))
ids = [b["id"] for b in books]
def dump(name, obj):
    p = f"{OUT}/orig/{name}"; json.dump(obj, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":")); print("wrote", p, os.path.getsize(p)//1024, "KB")
def load_js(path):
    t = open(path, encoding="utf-8").read(); i = t.index("{", t.index("var ")); return json.loads(t[i:t.rindex("}")+1])
def strip(s): return "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c)).lower()

# ---------------- lexicons
G = load_js(f"{SRC}/strongs/greek/strongs-greek-dictionary.js"); H = load_js(f"{SRC}/strongs/hebrew/strongs-hebrew-dictionary.js")
dump("strongs-greek.json", {k: {"l": v.get("lemma"), "t": v.get("translit"), "d": (v.get("strongs_def") or "").strip(), "k": v.get("kjv_def"), "v": v.get("derivation")} for k, v in G.items()})
dump("strongs-hebrew.json", {k: {"l": v.get("lemma"), "t": v.get("xlit"), "d": (v.get("strongs_def") or "").strip(), "k": v.get("kjv_def"), "v": v.get("derivation")} for k, v in H.items()})
by_lemma = collections.defaultdict(list)
for k, v in G.items(): by_lemma[unicodedata.normalize("NFC", v["lemma"])].append(k); by_lemma["~" + strip(v["lemma"])].append(k)
num = lambda k: int(k[1:])

# ---------------- Greek NT
lem_idx = {}; lemmas = []
def lemma_id(lemma, s=None):
    if lemma not in lem_idx: lem_idx[lemma] = len(lemmas); lemmas.append({"l": lemma, "s": s, "f": 0})
    lemmas[lem_idx[lemma]]["f"] += 1; return lem_idx[lemma]
nt = {}
for f in sorted(glob.glob(f"{SRC}/sblgnt/*-morphgnt.txt")):
    no = int(os.path.basename(f).split("-")[0]); bid = books[no - 22]["id"]; chs = {}
    for line in open(f, encoding="utf-8"):
        p = line.split()
        if len(p) < 7: continue
        ref, pos, parse, text, _word, _norm, lemma = p[:7]; c, v = int(ref[2:4]), int(ref[4:6])
        lemma = unicodedata.normalize("NFC", lemma)
        if lemma not in lem_idx:
            cand = by_lemma.get(lemma) or by_lemma.get("~" + strip(lemma)) or []
            s = sorted(cand, key=num)[0] if cand else None
        else: s = None
        chs.setdefault(c, {}).setdefault(v, []).append([text, lemma_id(lemma, s), pos + parse])
    nt[bid] = [[chs[c].get(v, []) for v in range(1, max(chs[c]) + 1)] for c in range(1, max(chs) + 1)]
dump("sblgnt.json", {"id": "sblgnt", "lang": "grc", "books": nt, "lemmas": lemmas})
print("greek lemmas", len(lemmas), "with Strong's", sum(1 for l in lemmas if l["s"]))

# ---------------- Hebrew OT
lem_idx = {}; lemmas = []
def hl(key):
    if key not in lem_idx: lem_idx[key] = len(lemmas); lemmas.append({"l": (H.get(key) or {}).get("lemma", key), "s": key, "f": 0})
    lemmas[lem_idx[key]]["f"] += 1; return lem_idx[key]
ot = {}; bad = []
for f in sorted(glob.glob(f"{SRC}/morphhb/wlc/*.xml")):
    stem = os.path.basename(f)[:-4]
    if stem == "VerseMap" or stem not in ids: bad.append(stem); continue
    t = open(f, encoding="utf-8").read(); chs = {}
    for vm in re.finditer(r'<verse osisID="[^.]+\.(\d+)\.(\d+)">(.*?)</verse>', t, re.S):
        c, v, body = int(vm.group(1)), int(vm.group(2)), vm.group(3); words = []
        for m in re.finditer(r'<w lemma="([^"]*)"[^>]*?morph="([^"]*)"[^>]*>([^<]*)</w>|<seg[^>]*>([^<]*)</seg>', body):
            if m.group(4) is not None:
                if words: words[-1][0] += m.group(4)
                continue
            lemma, morph, text = m.group(1), m.group(2), re.sub("[\u0591-\u05AF]", "", m.group(3).replace("/", ""))
            main = re.match(r"(\d+)", lemma.split("/")[-1]); key = "H" + main.group(1) if main else None
            words.append([text, hl(key) if key else -1, morph])
        chs.setdefault(c, {})[v] = words
    ot[stem] = [[chs[c].get(v, []) for v in range(1, max(chs[c]) + 1)] for c in range(1, max(chs) + 1)]
dump("oshb.json", {"id": "oshb", "lang": "heb", "books": ot, "lemmas": lemmas})
print("hebrew books", len(ot), "skipped", bad, "lemmas", len(lemmas))
