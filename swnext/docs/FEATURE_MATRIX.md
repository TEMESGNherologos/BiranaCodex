# Feature matrix — what this app takes from Libronix, BibleWorks 10, Biblearc and Accordance

Legend: ✅ built · ◐ partial · 📦 needs data not bundled · 🖥 needs a backend or AI · — not built

## Library & research workflow
| Feature | Status | Notes |
|---|---|---|
| Library with facets, find, sort | ✅ | Logos-style flyout; licensed titles are catalog-only |
| Cross-resource linking | ✅ | Insights, Factbook, cross-references, word → lemma → occurrences |
| Collections | ◐ | Verse Lists; no resource collections |
| Resource prioritisation, book tagging | ✅ | star priority, custom tags, tag facet |
| Citation management | ◐ | SBL, Chicago, MLA, APA citations for a passage; no bibliography manager |
| User notes | ✅ | Notes panel and per-study rich-text notes |
| Highlights | ✅ | persisted colour highlights in the reader; Markup in studies |
| Reading plans | ✅ | 4 generated plans with progress |
| Cloud sync | 🖥 | `/projects`, `/notes`, `/layouts` contract in README |
| Workspace saving / session recovery | ✅ | Tabs, panel groups and Layouts persist |
| Export reports | ✅ | CSV (searches, word studies, vocabulary, lists), Markdown (outlines, lists), SVG (arcs) |

## Bible text
| Parallel Bibles, version comparison | ✅ | 12 texts incl. Greek and Hebrew |
| Verse lists | ✅ | |
| Cross references | ✅ | OpenBible.info |
| Passage Guide | ◐ | Text, cross-references, people/places/events, dictionary |
| Harmony tools, pericope comparison | 📦 | needs harmony/pericope data |

## Search
| Basic, Boolean, phrase, wildcard, proximity | ✅ | AND OR NOT BEFORE AFTER NEAR WITHIN |
| Lemma, Strong's, morphology, part-of-speech search | ✅ | Greek NT and Hebrew OT |
| Keyword in context | ✅ | |
| Frequency statistics | ✅ | per-book charts, word study, frequency list |
| Custom query language | ✅ | documented in the Search help |
| Syntax / construct search | 📦 | needs a syntax or clause database |
| Semantic and graph search | 🖥 | needs embeddings and a graph store |

## Original languages
| Greek, Hebrew parsing; lemmatisation; morphological analysis | ✅ | MorphGNT, OSHB |
| Aramaic | ◐ | tagged inside OSHB; no separate tools |
| Lexicon integration, word studies | ✅ | Strong's (public domain) |
| Hover analysis, morphology colours, interlinear glosses | ✅ | glosses are lexical, not contextual |
| Parsing charts | ✅ | forms table and parsing distribution |
| Root studies, semantic domains | 📦 | |
| Grammar references | 📦 | licensed |
| Reverse interlinear (English ↔ Greek alignment) | 📦 | needs an aligned dataset |

## Argument analysis (Biblearc)
| Markup, phrasing, bracketing, diagramming, arcing | ✅ | studies; 12 arc relationships |
| Proposition analysis, argument flow, main point | ✅ | |
| Sermon flow, teaching outlines, application tracking | ✅ | Outline tab |
| Sentence diagrams | ◐ | dependency-style editor, not strict Reed–Kellogg |
| Auto-generated arcs/phrasing | 🖥 | rule-based helpers only; AI generation needs a model |

## Visualisation
| Charts, frequency graphs | ✅ | |
| Maps, journeys, atlas | ◐ | no archaeology layers or boundaries |
| Timelines | ✅ | plus your own events |

## Knowledge
| Dictionaries | ✅ | Easton |
| Commentaries | ◐ | JFB sample; ≈55,000 Church Fathers & Reformers excerpts |
| Encyclopaedias, journals, theological works | 📦 | |
| Factbook-style knowledge graph | ✅ | people, places, events, groups, terms |
| Patristics | ◐ | excerpt layer (21 authors), no author graph |
| Doctrine / theology graph | 📦🖥 | |

## Manuscripts and text criticism
| Variant readings between NA28, SBL, WH, TR and Byz | ✅ | STEPBible edition data, shown in Insights |
| UBS/NA critical apparatus notes, LXX, DSS, manuscript images | 📦 | licensed or large image data |

## SIP layers
| Layer | Front-end coverage |
|---|---|
| Scripture | ✅ |
| Language | ◐ (no syntax, roots, semantic domains) |
| Argument | ✅ |
| Knowledge | ◐ (entities, not doctrines) |
| Research | ◐ |
| AI | 🖥 — the Study Assistant has a documented adapter (`NEXT_PUBLIC_ASSISTANT_URL`); local mode is retrieval only |

## Editors
| Feature | Status | Notes |
|---|---|---|
| Simple rich-text notes | ✅ | Tiptap simple template, localStorage |
| Notion-style block pages | ✅ | slash menu, tables, tasks, TOC; per-page IndexedDB |
| Document-style editor with DOCX export | ◐ | free-extension version; true pagination, Tiptap Pro export and Cloud collaboration are in `pro-templates/` (untested) |
| AI writing assistant (Tiptap) | 🖥 | needs Tiptap Pro AI |
| Real-time collaboration | 🖥 | needs a Yjs/Hocuspocus server or Tiptap Cloud |
