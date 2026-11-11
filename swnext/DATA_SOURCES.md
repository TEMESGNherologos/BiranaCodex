# Data sources

| File(s) in `public/data` | Source | License | Notes |
|---|---|---|---|
| `bibles/kjv.json`, `factbook/*`, `factbook/easton.json` | Theographic Bible Metadata — https://github.com/robertrouse/theographic-bible-metadata | CC BY-SA 4.0 | KJV text with person/place links; people, places, events, groups; Easton's Bible Dictionary (1897, public domain text). Share-alike applies to the compiled data. |
| `bibles/{asv,nheb,ylt,drc,vulg,gerelb1905,sparv,tr,wlc}.json` | scrollmapper/bible_databases — https://github.com/scrollmapper/bible_databases | Public domain texts (see that repo for per-translation notes) | Markup stripped; 66-book canon only. TR is unaccented. |
| `xref.json` | OpenBible.info cross-references via scrollmapper SQL extras | CC BY | Top 10 per verse by votes. |
| `commentary/jfb.json` | Jamieson-Fausset-Brown (1871) | Public domain | Sample only: Introduction to John, John 1–2, taken from the page you supplied. |
| `src/data/catalog-sample.json` | Titles/types/authors visible in your saved Library list | metadata only | No covers or content. Entries are shown as "not bundled". |

Everything above was collected on the build date by `scripts/fetch_sources.sh`; re-run it to refresh.

| (npm) `world-atlas` countries-50m | Natural Earth via the `world-atlas` package | Public domain | Offline coastlines for the Atlas panel; loaded lazily. |
| `orig/sblgnt.json` | MorphGNT — https://github.com/morphgnt/sblgnt | SBLGNT text CC BY 4.0 (SBL & Faithlife); morphology CC BY-SA 3.0 | 137,554 parsed, lemmatised Greek NT words. Lemma → Strong's links are matched by lemma spelling, so a few lemmas have no Strong's number. |
| `orig/oshb.json` | Open Scriptures Hebrew Bible — https://github.com/openscriptures/morphhb | WLC text public domain; morphology CC BY 4.0 | 305,506 tagged Hebrew/Aramaic words; cantillation marks removed for size. |
| `orig/strongs-greek.json`, `strongs-hebrew.json` | Open Scriptures Strong's dictionaries — https://github.com/openscriptures/strongs | Public domain (Strong's); JSON conversion CC BY-SA | Definitions, derivations, KJV renderings. Glosses shown in the app are lexical, not contextual. |
| `fathers/*.json` | HistoricalChristianFaith Commentaries-Database — https://github.com/HistoricalChristianFaith/Commentaries-Database | Public domain dedication (excerpts from public-domain translations) | 21 fathers and reformers; each excerpt trimmed to ≈500 characters and linked to its full source. |
| `orig/gloss-*.json`, `orig/variants-nt.json` | STEPBible-Data (TAGNT, TAHOT) — https://github.com/STEPBible/STEPBible-Data | CC BY 4.0 (STEPBible.org, Tyndale House) | Contextual English glosses aligned to SBLGNT/OSHB words (97% of Greek and 87% of Hebrew verses; others fall back to lexical glosses) and edition variants. |
| Tiptap editors | Tiptap templates supplied by the project owner (MIT, Tiptap UI components) | per Tiptap | Only public `@tiptap/*` packages are used in `src/`. |
