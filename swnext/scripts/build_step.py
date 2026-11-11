#!/usr/bin/env python3
"""
Contextual glosses and a Greek variant apparatus from STEPBible-Data (TAGNT / TAHOT, CC BY 4.0).
  public/data/orig/gloss-sblgnt.json   {Book: [[ [gloss|null per word] per verse ] per chapter]}   aligned word-for-word with sblgnt.json
  public/data/orig/gloss-oshb.json     same for oshb.json
  public/data/orig/variants-nt.json    {Book: {"3:16": [[greek, gloss, "editions that read it", "core editions that omit it"]]}}
A verse is only glossed when STEPBible's word count for the edition equals ours; otherwise it stays null (the app then falls back to lexical glosses).
"""
import re, json, glob, collections, os
SRC = os.environ.get("DATA_SRC", "data-src"); OUT = os.environ.get("DATA_OUT", "public/data")
base = f"{SRC}/step/Translators Amalgamated OT+NT/"
books = json.load(open(f"{OUT}/books.json"))
NT = ["Mat","Mrk","Luk","Jhn","Act","Rom","1Co","2Co","Gal","Eph","Php","Col","1Th","2Th","1Ti","2Ti","Tit","Phm","Heb","Jas","1Pe","2Pe","1Jn","2Jn","3Jn","Jud","Rev"]
OT = ["Gen","Exo","Lev","Num","Deu","Jos","Jdg","Rut","1Sa","2Sa","1Ki","2Ki","1Ch","2Ch","Ezr","Neh","Est","Job","Psa","Pro","Ecc","Sng","Isa","Jer","Lam","Ezk","Dan","Hos","Jol","Amo","Oba","Jon","Mic","Nam","Hab","Zep","Hag","Zec","Mal"]
nt_id = {a: books[39 + i]["id"] for i, a in enumerate(NT)}; ot_id = {a: books[i]["id"] for i, a in enumerate(OT)}
rx = re.compile(r"^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)(?:\([^)]*\))?#(\d+)=([^\t]*)\t")
def dump(name, obj):
    p = f"{OUT}/orig/{name}"; json.dump(obj, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":")); print("wrote", p, os.path.getsize(p) // 1024, "KB")
def clean(g): return re.sub(r"\s+", " ", g.replace("<", "").replace(">", "")).strip()

# ---------------- Greek
g = json.load(open(f"{OUT}/orig/sblgnt.json")); rows = collections.defaultdict(list)
for f in glob.glob(base + "TAGNT*.txt"):
    for line in open(f, encoding="utf-8-sig"):
        m = rx.match(line)
        if m and m.group(1) in nt_id: rows[(nt_id[m.group(1)], int(m.group(2)), int(m.group(3)))].append(line.rstrip("\n").split("\t"))
CORE = ["NA28", "SBL", "WH", "TR", "Byz"]; gloss = {}; variants = collections.defaultdict(dict); ok = bad = 0
for bk, chs in g["books"].items():
    out = []
    for ci, vs in enumerate(chs):
        cv = []
        for vi, ws in enumerate(vs):
            r = rows.get((bk, ci + 1, vi + 1), []); sbl = [p for p in r if "SBL" in (p[5] if len(p) > 5 else "")]
            if len(sbl) == len(ws): cv.append([clean(p[2]) for p in sbl]); ok += 1
            else: cv.append(None); bad += 1
            vlist = []
            for p in r:
                eds = {e.strip().split("»")[0].split("«")[0] for e in (p[5].split("+") if len(p) > 5 else [])}
                missing = [e for e in CORE if e not in eds]
                if missing and len(missing) < len(CORE): vlist.append([re.sub(r"\s*\(.*\)$", "", p[1]), clean(p[2]), " ".join(e for e in CORE if e in eds), " ".join(missing)])
            if vlist: variants[bk][f"{ci + 1}:{vi + 1}"] = vlist
        out.append(cv)
    gloss[bk] = out
dump("gloss-sblgnt.json", gloss); dump("variants-nt.json", variants)
print("greek verses glossed", ok, "fallback", bad, "variant verses", sum(len(v) for v in variants.values()))

# ---------------- Hebrew
h = json.load(open(f"{OUT}/orig/oshb.json")); rows = collections.defaultdict(list)
for f in glob.glob(base + "TAHOT*.txt"):
    for line in open(f, encoding="utf-8-sig"):
        m = rx.match(line)
        if m and m.group(1) in ot_id and m.group(5).startswith("L"): rows[(ot_id[m.group(1)], int(m.group(2)), int(m.group(3)))].append(line.rstrip("\n").split("\t"))
gloss = {}; ok = bad = 0
for bk, chs in h["books"].items():
    out = []
    for ci, vs in enumerate(chs):
        cv = []
        for vi, ws in enumerate(vs):
            r = rows.get((bk, ci + 1, vi + 1), [])
            if len(r) == len(ws): cv.append([clean(p[3]) for p in r]); ok += 1
            else: cv.append(None); bad += 1
        out.append(cv)
    gloss[bk] = out
dump("gloss-oshb.json", gloss); print("hebrew verses glossed", ok, "fallback", bad)
