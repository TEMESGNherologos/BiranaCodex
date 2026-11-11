# Study Workspace — front-end clone

A front-end-only rebuild of the Bible-study web app captured in your `factbook_Study.zip` (five saved pages: Dashboard + Library flyout, Search, Study Assistant, Bible reader, Factbook).
It reproduces the **layout, panels, sidebars and behaviour** with original code, original icons and generated covers, and runs entirely in the browser against **public-domain / openly licensed data** that was fetched to fill what your saved pages could not contain.

* Stack: **Next.js 16 (App Router) · React 19 · TypeScript** · Zustand (state, persisted in `localStorage`) · Tiptap 3 editors · lucide-react. Panels use Tailwind 3 scoped to `.sw-study`; the editors use the Tiptap templates' SCSS. (Converted from Vite: there is no `vite.config`, `index.html` or `main.tsx`; `src/app/` holds the layout and page, and `NEXT_PUBLIC_*` replaces `VITE_*` variables.)
* No backend is required to run it. Section 7 documents how a backend plugs in; Section 6 documents how the original app's backend works.

> **What is *not* here, on purpose:** the original's JavaScript/CSS, logos, book covers, promotional copy, and the ESV text that appeared in your saved pages (licensed). Licensed titles from the Library list appear as *catalog-only* entries (metadata, no content).

---

## 1. Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build (.next/)
npm start           # serve the build
```

The compiled data is already in `public/data/` (≈47 MB; it gzips to roughly a third). To regenerate it from the upstream sources:

```bash
npm run data:fetch   # sparse-clones Theographic + scrollmapper into ./data-src (needs git + internet)
npm run data:build   # python3 scripts/build_data.py  → public/data/*
npm run data:orig    # python3 scripts/build_orig.py  → public/data/orig/* (tagged Greek/Hebrew + Strong's)
```

### Study projects (added to this app)

Everything lives under `src/study/` and plugs into the existing app rather than running separately:
* **State:** `projects` and `customEvents` are part of the same persisted Zustand store (`src/store.ts`) as tabs, notes, favorites and layouts.
* **Styling:** the study panels use Tailwind scoped to `.sw-study` with **no global reset**, with colour tokens mapped to the app's own theme variables (`--c-*` in `styles.css`), so the Logos-style UI is untouched.
* **Data:** reuses the app's Bible loader, reference parser, Factbook data and translation list (including Greek and right-to-left Hebrew).
* **Arcing rules:** select two items (first the supporting one, then the one it supports), choose a relationship, Connect. Arcs nest (an arc can join another arc); each item belongs to one parent arc; deleting an arc removes arcs that contain it. Undo/redo with Ctrl/Cmd+Z / Y; export to SVG.
* **Helpers are rule-based, not AI:** the auto-split in Phrasing and the "from phrasing / from arcs" builders. The Diagram is a dependency-style tree editor (React Flow), not a strict Reed–Kellogg diagram.

Config lives in `src/config.ts` (brand name, default Bible) and optional env vars (`.env.example`):

| Variable | Effect |
|---|---|
| `NEXT_PUBLIC_API_BASE` | Prefix for data requests (default `""` = static files under `/data`). |
| `NEXT_PUBLIC_ASSISTANT_URL` | If set, the Study Assistant POSTs questions to your service instead of using local retrieval. |

---

## 2. What was replicated

| Original (from your pages) | This build | File |
|---|---|---|
| Left toolbar, 210 px, collapsible to an icon rail; Go box "Passage or topic"; Dashboard, Library, Search, Bible, Study Assistant, Factbook, Guided study, Notes, Tools; Quick Actions; Store, Layouts, Close all tabs; footer (More options, Help, Sign in) | Same items and order. Go box accepts passages (`Jn 3:16`), entity names, dictionary terms or free text, with suggestions. | `components/Nav.tsx` |
| Dashboard with dismissible banner and masonry cards | Verse of the day, Continue where you left off, Factbook card, library card, tips | `components/Dashboard.tsx` |
| Library flyout: Find + count, filter toggle, facets with counts, Library/Store tabs, sort, info sidebar, cover + title + "type · author" rows | Same, data-driven facets (Subject, Type, Author, Language). Facet component supports any field you add. | `components/LibraryFlyout.tsx` |
| Tiled workspace, tab strips, orange top border on the active panel group, draggable tabs, resizable groups | Same; right-click tab menu; drag tab between groups; drag the divider | `components/Workspace.tsx` |
| Reader toolbar (back, resource chip, Reference box, Home/Search/Notes/Formatting/View/Tools/Share), second row (Contents, history, step unit, prev/next), Contents sidebar, Insights sidebar ("Book info › reference"), Info | Same. Adds **link sets** (A/B/C) so panels follow each other. Infinite chapter scroll, verse selection bar, linked people/places in the KJV | `panels/ReaderPanel.tsx` |
| Search panel: All / Bible / Books / More, history, query bar, tips card, "Basic operators", "Search keywords", "Additional help" with clickable examples | Same help content; **working query engine** with `AND OR NOT BEFORE AFTER NEAR WITHIN n WORDS|CHARS`, quotes, `*`/`?`, `bible:"…"` | `panels/SearchPanel.tsx`, `lib/search.ts` |
| Study Assistant empty state with sample questions, AI notice, composer | Same UI. Local retrieval answers with citations, or your backend (§8) | `panels/AssistantPanel.tsx`, `api/assistant.ts` |
| Factbook: theme dropdown + tree, entry header (name, dates, labels, summary), All/Biblical/Library/Theological/Counseling, Discover, Questions to Ask, People/Places/Things, Interactions, Biblical Events (Featured/Outline) | Same structure over open data (people, places, events, groups, Easton) | `panels/FactbookPanel.tsx` |
| Notes, Favorites, Layouts (save/restore), Compare Bible Versions, Passage Guide, Word Study, Today's verse | Implemented against local data | `panels/MiscPanels.tsx`, `store.ts` |
| **Study projects (Biblearc-style)**: Read → Markup → Phrasing → Brackets → Diagram → Arc → Notes | New panel types `projects` and `study` that open as ordinary tabs in any panel group, so they tile, drag, link, save in Layouts and follow the light/dark theme. Start from **Start study** in the Bible reader's selection bar or Tools tab, from Passage Guide, Guided study → Study projects, or the Dashboard card. | `src/study/` |
| **Atlas** (Tools → Atlas) | Upgraded: offline D3 map with pan/zoom, place search and person journeys with a stop-range selector; links open the Factbook and Bible tabs. | `study/panels/AtlasPanel.tsx` |
| **Timeline** (Tools → Timeline) | Upgraded: D3 zoom/pan timeline of 400 dated events, person filter, your own events; links open Factbook/Bible tabs. | `study/panels/TimelinePanel.tsx` |
| Media, Courses, Clippings, Sermon Editor, Sermon Starter, Store | **Placeholders** that name the backend route they need | `panels/MiscPanels.tsx` |

Design tokens measured from the original stylesheet are in `src/styles.css`: page `#eee`, nav 210 px / labels 14 px bold `#333`, icons `#515d72`, tab radius 8 px, active-group accent `#ff6600`, primary `#1e6afe`, focus ring `#4797ff`, panel gutter 4 px.

### Known differences
* Red-letter (words of Christ), footnote letters and Strong's/morphology are **not** in the open text bundle, so those toggles/tools are absent.
* JFB commentary is a **sample** (Introduction to John, John 1–2) taken from your saved page; the rest needs a data source (§9).
* The Factbook's counseling taxonomy is a **starter** I authored (`src/data/themes.ts`); the original's taxonomy is proprietary.
* No hero images in the Factbook (original used licensed/archival images); initials avatars are used.
* The Atlas draws plotted points, not map tiles.
* Douay-Rheims is limited to the 66-book Protestant canon in this build; the German/Spanish/Latin Bibles are included to exercise RTL/language facets.

## 2b. Features added from Libronix, BibleWorks, Biblearc and Accordance

Full status table: **`docs/FEATURE_MATRIX.md`** (every feature from the comparison you supplied: built, partial, needs data, or needs a backend).

| Idea from | Feature in this app |
|---|---|
| **BibleWorks** hover analysis | In the **SBLGNT** (Greek NT) and **OSHB** (Hebrew OT) readers, hovering any word shows lemma, Strong's number, gloss, parsing and corpus frequency with no click. Click for the full **Word analysis** in the Insights sidebar. |
| **BibleWorks 10** morphology colours | Formatting → *Morphology colours* (nouns, verbs, adjectives, pronouns…). |
| **Libronix / Logos** interlinear and word→lemma→occurrences linking | Formatting → *Interlinear glosses*; Word analysis → *Word study* / *All occurrences*. |
| **Accordance** dynamic word study | **Word Study** panel: lemma, definition, derivation, per-book frequency chart, parsing distribution, forms table, keyword-in-context occurrences, CSV export. |
| **BibleWorks / Accordance** morph, lemma and frequency search | Search → **Original** tab. `lemma:ἀγαπάω`, `strongs:G26`, `morph:V-?AAI*`, `pos:V`, `form:…`; keywords of one kind describe one word, a repeated kind starts another word in the same verse. Hits-per-book chart, **keyword-in-context** view, CSV export. Bible text search also gets the chart and CSV. |
| **Accordance** vocabulary / **learning engine** | **Vocabulary & Flashcards** (Tools): passage vocabulary filtered by frequency, a frequency list, and spaced-repetition flashcards (Leitner boxes) for Greek and Hebrew. |
| **Libronix** linked-data / Factbook graph | **Knowledge Graph** (Tools): interactive graph of people, places, events, groups and dictionary terms; click a node to expand its neighbours, double-click to open the Factbook entry. |
| **Libronix / Accordance** verse lists and reading plans | **Verse Lists & Reading Plans** (Tools): named passage collections with Markdown/CSV export; four generated plans with progress tracking. |
| **Libronix / Logos** patristic and reformation commentary | **Church Fathers & Reformers** reader (Library → open a Commentary) and an Insights section for every verse: ≈55,000 excerpts from 21 authors (Augustine, Chrysostom, Jerome, Calvin, Luther, Aquinas…) with links to the full source. Compiled by `npm run data:fathers`. |
| **Libronix** resource prioritisation and tagging | Library info panel: 1–5 star priority and your own tags; sort by priority and a *My tags* facet. |
| **Libronix / Accordance** citations | Share → Copy citation in SBL, Chicago, MLA or APA style (check against your style guide). |
| **Libronix / BibleWorks / Biblearc** highlights | Colour highlights on any verse range from the reader's selection bar; persisted and listed in Favorites. |
| **Accordance** Unicode input | On-screen Greek/Hebrew keyboard in Word Study and Original search; accents and vowel points are ignored; Latin transliteration works for Greek (`lemma:agapao`). |
| **Biblearc** outlining and sermon flow | Study → **Outline** tab: numbered outline from your Brackets, big idea, applications, illustrations, discussion questions; copy/download Markdown or add to Notes. Arc gains **Concession** and **Inference** relationships (now 12 types). |

Original-language data is compiled by `npm run data:orig` and Church Fathers data by `npm run data:fathers` (after `npm run data:fetch`). Hover/word tools work only on the two tagged texts; the plain TR/WLC texts remain for comparison.

**Not possible without more data or a server** (see the matrix): syntax trees and clause databases, semantic domains, root analysis, the NA28/UBS apparatus and manuscript images, a doctrine/theology graph, full commentary and journal libraries, real AI exegesis, and multi-user sync.

## 2c. The three Tiptap editors (each with its own storage)

Built from the Tiptap templates you supplied (Tiptap 3, public packages only).

| Editor | Where | Best for | Storage (separate) |
|---|---|---|---|
| **Simple** — your `simple` template | Tools → *Notes (simple editor)*; also *Note* on any selected verse | Quick notes anchored to a passage; tags, pinning, search | `localStorage`, key `sw-simple-notes-v1` (`src/editors/storage/simple-notes-store.ts`). Existing plain notes are imported once. |
| **Notion-style** — your `notion-like` template | Tools → *Pages (Notion-style)* | Nested pages: slash commands, drag handles, tables, task lists, math, emoji, mentions, TOC | Page tree in `localStorage` (`sw-pages-meta-v1`); **each page is its own Yjs document in its own IndexedDB database** `sw-page-<id>` (`pages-store.ts`, via `y-indexeddb`). Local-first: no Tiptap Cloud needed. |
| **Document-style** — replaces the `page-docx` template | Tools → *Documents (page layout)* | Long-form writing: paper size/margins/orientation, fonts, headings outline, header/footer, page breaks, version history | IndexedDB database `sw-docs` (`docs-store.ts`): content, settings and up to 40 versions per document. Export **.docx**, Markdown, HTML, text; print/PDF with page numbers (Chromium). |

Why the document editor differs from your template: `page-docx` depends on Tiptap Pro (Pages, DOCX/PDF export) and Cloud
collaboration, which could not be installed or tested here. The free version approximates pages with a sheet and page guides
(real pagination only happens when printing). Your original files are kept, untouched, in `pro-templates/`.
The AI features of the Notion-like template (Pro) are not included in the local-first version.

Standalone use: the editors are ordinary components (`SimpleEditor`, `NotionEditor`, `DocumentEditor`) and can be mounted on their own routes.

---

## 3. Project layout

```
public/data/            compiled JSON loaded lazily
  books.json            66-book table
  bibles/<id>.json      { books: { Gen: [ [verse, …] per chapter ] } }   (kjv is entity-linked: [God](p:god_1324))
  factbook/*.json       people, places, events, groups, easton
  xref.json             verseId → [[toStart, toEnd|0, votes], …]
  commentary/jfb.json   sample commentary
scripts/                fetch_sources.sh, build_data.py
src/
  app/                  layout.tsx, page.tsx (Next.js entry)
  editors/              Tiptap editors, panels and their three storage layers
  panels/extensions.ts  extension point for new libraries (docs/ADDING_LIBRARIES.md)
  config.ts   store.ts  App.tsx  styles.css
  api/assistant.ts      local retrieval + remote adapter
  data/catalog*.ts      installed resources + catalog-only entries
  lib/data.ts           loaders, reference parser, rich-text parser
  lib/search.ts         query language
  lib/open.ts           "open this thing in the workspace" helpers
  components/           Nav, Dashboard, LibraryFlyout, Workspace, common
  panels/               Reader, Search, Assistant, Factbook, Misc
```

Verse IDs are integers `BBCCCVVV` (book order × 1,000,000 + chapter × 1,000 + verse), e.g. John 3:16 = `43003016`. They are used everywhere (cross-references, Factbook ↔ verse links).

---

## 4. Workspace model (front-end logic)

`src/store.ts` holds everything the UI needs:

* `tiles[]` → `tabs[]`; each tab is `{ id, kind, title, props }`. `kind` selects the panel component. Props carry panel state (reference, scroll window, history, search query…) so reload restores the workspace.
* `openTab(tab, { newTile, tile, reuse })` de-duplicates (e.g. one Search tab, one Factbook tab that navigates internally).
* `linkSets` `{A,B,C → Ref}`: a reader with `link: 'A'` writes its reference to the set and follows changes from other panels. This replaces the original's cross-panel "link" behaviour.
* Persisted: tiles, notes, favorites, layouts, history, settings, dismissed cards. Key: `<brand>-state-v1`.
* Layouts are snapshots of `tiles`.

---

## 5. Search language

Parsed in `lib/search.ts` into a left-associative expression, evaluated per verse (or per dictionary entry / commentary paragraph):

| Syntax | Meaning |
|---|---|
| `a b` | both words (implicit AND) |
| `a OR b`, `a AND b`, `a NOT b` | boolean |
| `a BEFORE b`, `a AFTER b` | ordering within the verse |
| `a NEAR b` | within 10 words |
| `a WITHIN n WORDS` / `n CHARS` | explicit distance |
| `"son of man"` | phrase |
| `Christ*`, `s?n` | wildcards |
| `bible:"John 3"` / `bible:="John 3"` | reference filter |

Note: the KJV spells *neighbour*; pick another translation in the panel menu (⋮ → Search Bible text in) to search modern spellings.

---

## 6. How the original app's backend works (observed)

Everything in this section was **read from your saved pages** (HTML, CSS and the shipped JavaScript bundles). Names are what the client calls; payload shapes are inferred and the service is not publicly documented, so treat this as an architectural map, not a spec. I did not call any live service.

### 6.1 Shape of the system

```
Browser (React SPA, code-split: logos / commons / vendor / resource / factbook chunks)
   │  same-origin REST+JSON, base path  /api/app/   (header  x-api-app-version: <client build>)
   ▼
App API (BFF)  ── auth/session cookies, user + account, library, search, guides, factbook, notes, store
   │
   ├── Library service     resource metadata, ownership/licensing, faceted listing
   ├── Text service        resource content addressed by resource id + offset ("text position")
   ├── Search service      query → hits across Bible/books, plus "suggestions/*" for typeahead
   ├── Guides              passage / word / exegetical guide builders
   ├── Factbook            entity graph (people, places, things, topics) + ontology "themes"
   ├── Assistant (LLM)     retrieval over the user's licensed books → cited answer
   ├── Notes/Sermon editor documents, templates, preferences (sync)
   └── CDN                 cover art + media on a separate files host
```

### 6.2 Identifiers and addressing
* **Resources** have ids like `LLS:1.0.710` / `LLS:29.1.27` (namespace `LLS`, then a product-style number).
* **Text positions** address a place inside a resource: `res/<resourceId>/<timestamp>/<offset>`, used in deep links such as `/books/<resourceId>?textPosition=…` and in text-range endpoints (`…/offsets/<n>/textranges/…`).
* **Passage links** use short links (`ref.ly/Jn3.16`) that resolve to the reader.
* **Factbook links** are `tools/factbook?title=<Name>` style URLs; entries are keyed by title/type.
* Articles inside a reader are rendered as a `role="feed"` of `article[aria-label="<ref>"]` chunks that are fetched as you scroll — the model this build copies (`ReaderPanel`).

### 6.3 Client routes seen in the bundle
`/auth/signin`, `/auth/register`, `/library`, `/search`, `/tools/factbook`, `/tools/notes`, `/tools/favorites`, `/tools/info`, `/tools/media`, `/tools/courses`, `/tools/atlas`, `/guides/passage`, `/guides/word`, `/guides/exegetical`, `/canvas`, `/documents`, `/documents/sermon`, `/citations/formats`, `/settings`, `/groups/new`, `/pricing`.

### 6.4 API calls seen in the client (`baseUrl: "/api/app/"`)
| Client method | Path (relative to `/api/app/`) | Purpose |
|---|---|---|
| `getCurrentUser` | `me` | session/user bootstrap (drives the "Sign in" state) |
| `getUser`, `getAccount` | `user/{id}`, `account/{id}` | profiles |
| `getMyGroups`, `getCommonGroups` | `groups/me?start&count`, `account/{id}/groups/common` | groups |
| `submitHistoryItem` | `history/submit` | panel/navigation history sync |
| `convertUserCommandToAppCommand` | `userCommand` | resolves what the Go box text means |
| `getCommandBarSuggestions` | `suggestions/command-bar` | Go-box typeahead |
| `getTextComparisonSuggestions`, `getMediaToolSuggestions` | `suggestions/text-comparison`, `suggestions/media-tool` | tool pickers |
| `getOffsetsForTextRanges` | `books/savedTextRanges` | text-range → offsets |
| `getWordShapeDataForReferences`, `…ForTextRanges` | `canvas/wordshapedata/references`, `…/textranges` | word-shape visualisation |
| `getProductsForResourceId`, `getMainProductForResources`, `quickBuyProduct` | `bookstore/product`, `bookstore/main-products`, `bookstore/quickbuy` | store |
| sermon editor | `sermon-editor/templates`, `…/template-blocks/`, `…/notes/find`, `…/proclaim-presentations`, `…/preferences/*`, `…/preferred-bible-data-type` | sermon tooling |
| library listing | `library/…` incl. a `facetedResults` call | the Library flyout's list + facet counts |
| guides | `guides/passage`, `guides/word` | Passage Guide / Word Study |

The client also refreshes itself when the server's version header changes (the `versionChangedCallback` pattern), which is how the SPA and API are deployed in lock-step.

### 6.5 Behaviour worth copying
* **Entitlements decide content.** The same UI renders full text for owned resources and a blank/"Limited View" state otherwise (your Factbook capture shows a "Limited View mode" banner and an empty ESV pane). In this build that role is played by `Resource.installed`.
* **Anonymous mode** is a first-class state: Notes shows a sign-up badge, the Assistant shows "Sign in … to start a conversation", the Factbook shows "Unlock N more with a subscription".
* **Everything is a panel with props**, so layouts can be saved as JSON — copied in `store.ts`.

---

## 7. Backend contract for *this* front-end

Today every read is a static file fetched by `src/lib/data.ts` (`getJSON('<path>')` → `${NEXT_PUBLIC_API_BASE}/data/<path>`). To go live, keep the response **shapes** below and either serve them from routes with the same names, or change the URL building in `getJSON`. Suggested routes (all `GET` unless noted):

| Route | Replaces | Response |
|---|---|---|
| `/data/books.json` → `/books` | book table | `[{id,name,short,div,ot,n,ch}]` |
| `/bibles/{id}` | `bibles/{id}.json` | `{id, books:{OSIS:[[verse,…]…]}}` — or better, `/bibles/{id}/{book}/{chapter}` returning `string[]` (the reader already windows by chapter) |
| `/words/{resource}/{book}/{chapter}` | `orig/sblgnt.json`, `orig/oshb.json` | `[[ [text, lemmaId, morph], … ] per verse]` |
| `/lemma/{strongs}` and `/lemma/{strongs}/occurrences?book=` | in-browser scan | lemma, lexicon entry, per-book counts, occurrences with context |
| `/search/original?q=lemma:…` | `lib/../orig/engine.ts` | `{total, byBook, hits:[{ref, words, highlight}]}` (maps to OpenSearch/Postgres word-level index) |
| `/graph/neighbours?type=person&id=…` | `graph/GraphPanel.tsx` | `{nodes, links}` (maps to Neo4j `MATCH (n)-[r]-(m)`) |
| `/xref?verse=43003016` | `xref.json` | `[[toStart,toEnd|0,votes]…]` |
| `/factbook/entry?type=person&id=jesus_905` | people/places/events/groups | one entry + its related ids |
| `/factbook/search?q=` | in-memory prefix match | `[{type,id,name}]` |
| `/factbook/tree?theme=counseling` | `data/themes.ts` | `ThemeNode[]` |
| `/dictionary/{id}/{term}` | `easton.json` | `{t, x}` |
| `/commentary/{id}/{book}/{chapter}` | `commentary/jfb.json` | `{paras:string[]}[]` |
| `/search?q=&scope=bible|books|all&bible=kjv&offset=` | `lib/search.ts` scan | `{total, hits:[{ref,text,spans}]}` |
| `/library` + `/library/facets` | `data/catalog.ts` | resources + facet counts |
| `/me`, `POST /auth/signin` | local-only | user/session |
| `/notes`, `/favorites`, `/layouts` (CRUD) | `localStorage` | arrays shaped like `Note`, `Fav`, `Layout` in `store.ts` |
| `/projects` (CRUD, one JSON document per study) | `projects` in `localStorage` | `Project` in `src/study/lib/types.ts`; keep `updatedAt` for last-write-wins merging |
| `POST /assistant` | `api/assistant.ts` | see §8 |

Implementation hints that fit a Python stack:

* **FastAPI** for the routes above; serve the same JSON the build script emits so the front-end does not change.
* **Search:** the in-browser scan is fine for one translation (~31k verses). For many resources use SQLite FTS5 or Tantivy; implement the operator grammar in §5 server-side (the AST in `lib/search.ts` maps 1:1 to FTS `NEAR`/`AND`/`OR`/`NOT`).
* **Factbook as a graph:** people/places/events/groups and their verse links are naturally nodes+edges (e.g. Kùzu). The front-end only needs `entry` and `related` lists.
* **Semantic retrieval for the Assistant:** embed verses/dictionary/commentary paragraphs into a vector store (e.g. LanceDB) and return the top-k with ids.
* **Entitlements:** add `installed`/`licensed` per resource and per user; return 403 or a `{limited:true}` flag and let `Resource.installed` drive the UI.

---

## 8. Study Assistant backend

Without `NEXT_PUBLIC_ASSISTANT_URL` the panel runs **local retrieval** (no model): it parses a reference, finds named people, scores KJV verses by keyword overlap, and quotes Easton entries, then says so in the answer.

With `NEXT_PUBLIC_ASSISTANT_URL=https://your.host/assistant` the panel sends:

```json
POST /assistant
{ "question": "Where is Jesus called the cornerstone?", "history": [ {"role":"user","text":"…"}, {"role":"assistant","text":"…"} ] }
```
and expects:
```json
{ "answer": "Paragraph one.\n\nParagraph two.",
  "sources": [
    { "label": "Eph 2:20", "book": "Eph", "chapter": 2, "verse": 20, "resource": "kjv" },
    { "label": "Peter · Factbook", "entity": { "type": "person", "id": "peter_2745" } }
  ] }
```
Recommended pipeline: retrieve passages from the user's installed resources → prompt the model with only those passages → require citations → return them as `sources` so the UI can open each in the workspace. Keep the "always double-check" notice.

---

## 9. Extending the data

* **More commentary:** produce `public/data/commentary/<id>.json` shaped `{ id, title, sections: [{ book, chapter, paras: [] }] }`, add a `Resource` in `src/data/catalog.ts` (`kind: 'commentary'`), and generalise `CommentaryText`/`loadJFB` to take the id (currently hard-wired to JFB). Public-domain candidates: JFB, Matthew Henry, Clarke, Gill, Keil-Delitzsch (check each source's terms).
* **More Bibles:** add the scrollmapper filename to the list in `scripts/build_data.py` and a `B(...)` line in `catalog.ts`.
* **Original-language tagging (Strong's/morphology):** needs a tagged source (e.g. OpenScriptures MorphGNT/OSHB); add per-word tokens to the Bible JSON and extend `VerseView`.
* **Counseling/theological themes:** edit `src/data/themes.ts` or serve `/factbook/tree`.
* **Licensed content:** never commit it to `public/data`; serve it from a backend that checks entitlement.

---

## 10. Licenses and attribution

See `DATA_SOURCES.md`. In short: Bible texts are public domain; the Theographic-derived files (linked KJV, people, places, events, Easton) are **CC BY-SA 4.0** and must keep attribution and share-alike if redistributed; cross-references are from OpenBible.info (**CC BY**). The application code in `src/` is original to this project.
