export type ArcLink = {
  id: string;
  from: string;
  to: string;
  label: string;
  ref: string;
  text: string;
};

export type ArcTheme = {
  id: string;
  name: string;
  summary: string;
  links: ArcLink[];
};

export const ARC_THEMES: ArcTheme[] = [
  {
    id: "covenant",
    name: "Covenant",
    summary: "Promise, Sinai, throne, and the cup — one thread read across the canon.",
    links: [
      {
        id: "c1",
        from: "gen",
        to: "exod",
        label: "A people for the promise",
        ref: "Genesis 12:2 · Exodus 19:5",
        text: "I will make of thee a great nation… if ye will obey my voice indeed, and keep my covenant.",
      },
      {
        id: "c2",
        from: "gen",
        to: "2sam",
        label: "Seed and throne",
        ref: "Genesis 12:3 · 2 Samuel 7:16",
        text: "In thee shall all families of the earth be blessed… thine house and thy kingdom shall be established for ever.",
      },
      {
        id: "c3",
        from: "2sam",
        to: "jer",
        label: "Dynasty, then a new covenant",
        ref: "2 Samuel 7:16 · Jeremiah 31:31",
        text: "I will make a new covenant with the house of Israel, and with the house of Judah.",
      },
      {
        id: "c4",
        from: "jer",
        to: "luke",
        label: "The cup",
        ref: "Jeremiah 31:31 · Luke 22:20",
        text: "This cup is the new testament in my blood, which is shed for you.",
      },
      {
        id: "c5",
        from: "luke",
        to: "heb",
        label: "Mediator",
        ref: "Luke 22:20 · Hebrews 8:6",
        text: "He is the mediator of a better covenant, which was established upon better promises.",
      },
      {
        id: "c6",
        from: "exod",
        to: "heb",
        label: "Sanctuary and priesthood",
        ref: "Exodus 25:8 · Hebrews 8:5",
        text: "Let them make me a sanctuary… who serve unto the example and shadow of heavenly things.",
      },
    ],
  },
  {
    id: "exodus",
    name: "New exodus",
    summary: "The sea crossing is reread as a pattern, not only a past event.",
    links: [
      {
        id: "e1",
        from: "exod",
        to: "isa",
        label: "A way in the sea",
        ref: "Exodus 14:21 · Isaiah 43:16",
        text: "The Lord caused the sea to go back… which maketh a way in the sea, and a path in the mighty waters.",
      },
      {
        id: "e2",
        from: "hos",
        to: "matt",
        label: "Out of Egypt",
        ref: "Hosea 11:1 · Matthew 2:15",
        text: "When Israel was a child, then I loved him, and called my son out of Egypt.",
      },
      {
        id: "e3",
        from: "exod",
        to: "1cor",
        label: "Baptized into Moses",
        ref: "Exodus 14:22 · 1 Corinthians 10:1–2",
        text: "All our fathers were under the cloud, and all passed through the sea; and were all baptized unto Moses.",
      },
      {
        id: "e4",
        from: "isa",
        to: "1cor",
        label: "The pattern for the church",
        ref: "Isaiah 43:19 · 1 Corinthians 10:11",
        text: "I will even make a way in the wilderness… these things happened unto them for ensamples.",
      },
    ],
  },
  {
    id: "servant",
    name: "Servant",
    summary: "Isaiah’s servant, read beside the ransom saying and the Carmen Christi.",
    links: [
      {
        id: "s1",
        from: "isa",
        to: "mark",
        label: "Stripes and ransom",
        ref: "Isaiah 53:5 · Mark 10:45",
        text: "With his stripes we are healed… the Son of man came… to give his life a ransom for many.",
      },
      {
        id: "s2",
        from: "mark",
        to: "phil",
        label: "Form of a servant",
        ref: "Mark 10:45 · Philippians 2:7",
        text: "He made himself of no reputation, and took upon him the form of a servant.",
      },
      {
        id: "s3",
        from: "isa",
        to: "1pet",
        label: "By whose stripes",
        ref: "Isaiah 53:5 · 1 Peter 2:24",
        text: "Who his own self bare our sins in his own body on the tree… by whose stripes ye were healed.",
      },
      {
        id: "s4",
        from: "phil",
        to: "1pet",
        label: "Example and exaltation",
        ref: "Philippians 2:9 · 1 Peter 2:21",
        text: "Christ also suffered for us, leaving us an example… God also hath highly exalted him.",
      },
    ],
  },
  {
    id: "kingdom",
    name: "Kingdom",
    summary: "Throne oracle, royal psalm, son of man, and the gospel announcement.",
    links: [
      {
        id: "k1",
        from: "2sam",
        to: "ps",
        label: "My king",
        ref: "2 Samuel 7:12 · Psalm 2:6",
        text: "Yet have I set my king upon my holy hill of Zion.",
      },
      {
        id: "k2",
        from: "ps",
        to: "dan",
        label: "An everlasting dominion",
        ref: "Psalm 2:8 · Daniel 7:14",
        text: "There was given him dominion, and glory, and a kingdom… which shall not pass away.",
      },
      {
        id: "k3",
        from: "dan",
        to: "mark",
        label: "At hand",
        ref: "Daniel 7:13 · Mark 1:15",
        text: "The time is fulfilled, and the kingdom of God is at hand: repent ye, and believe the gospel.",
      },
      {
        id: "k4",
        from: "mark",
        to: "rev",
        label: "The kingdoms of this world",
        ref: "Mark 1:15 · Revelation 11:15",
        text: "The kingdoms of this world are become the kingdoms of our Lord, and of his Christ.",
      },
    ],
  },
];

export type KinNode = {
  id: string;
  label: string;
  ref: string;
  note: string;
  x: number;
  y: number;
  fill: string;
};

export type KinEdge = {
  id: string;
  source: string;
  target: string;
  kind: "birth" | "line" | "covenant";
};

export const KINSHIP: { nodes: KinNode[]; edges: KinEdge[] } = {
  nodes: [
    {
      id: "abraham",
      label: "Abraham",
      ref: "Genesis 12:1–3",
      note: "Called out; promised a nation, a land, and a blessing for all families.",
      x: 280,
      y: 36,
      fill: "#f6e7e2",
    },
    {
      id: "isaac",
      label: "Isaac",
      ref: "Genesis 21:3",
      note: "The child of promise. The line is not every son of Abraham — Ishmael is not this branch.",
      x: 280,
      y: 120,
      fill: "#f6e7e2",
    },
    {
      id: "jacob",
      label: "Jacob",
      ref: "Genesis 35:10–12",
      note: "Named Israel. Father of the twelve; two sons matter for this diagram.",
      x: 280,
      y: 204,
      fill: "#f6efe2",
    },
    {
      id: "judah",
      label: "Judah",
      ref: "Genesis 49:10",
      note: "The scepter saying. David and, in Matthew’s genealogy, Jesus come through Judah — not through Joseph the patriarch.",
      x: 120,
      y: 300,
      fill: "#e6efe8",
    },
    {
      id: "joseph",
      label: "Joseph",
      ref: "Genesis 37:3",
      note: "A side branch on this chart. Important in the story; not the messianic line.",
      x: 430,
      y: 300,
      fill: "#faf7f1",
    },
    {
      id: "david",
      label: "David",
      ref: "Ruth 4:18–22 · 2 Samuel 7",
      note: "The compressed Judah-to-David line hides many generations on purpose. The covenant is the point.",
      x: 120,
      y: 390,
      fill: "#e6efe8",
    },
    {
      id: "jesus",
      label: "Jesus",
      ref: "Matthew 1:1 · Luke 1:32",
      note: "Called son of David and son of Abraham. Legal and covenantal claim, not a full family tree.",
      x: 120,
      y: 480,
      fill: "#7a2e2a",
    },
  ],
  edges: [
    { id: "e1", source: "abraham", target: "isaac", kind: "birth" },
    { id: "e2", source: "isaac", target: "jacob", kind: "birth" },
    { id: "e3", source: "jacob", target: "judah", kind: "birth" },
    { id: "e4", source: "jacob", target: "joseph", kind: "birth" },
    { id: "e5", source: "judah", target: "david", kind: "line" },
    { id: "e6", source: "david", target: "jesus", kind: "covenant" },
  ],
};

export const DEFAULT_OUTLINE = `Sermon on the Mount
- Beatitudes (Matthew 5:3–12)
    - Poor in spirit
    - They that mourn
    - The meek
- Salt and light (5:13–16)
- The law fulfilled (5:17–48)
    - Anger
    - Lust
    - Oaths
    - Love of enemies
- Prayer (6:5–15)
    - The Lord's Prayer
- Kingdom priorities (6:19–34)
    - Treasure
    - The eye
    - Do not worry
- Two ways (7:13–27)
    - Gates
    - Builders`;

export type LinePair = {
  id: string;
  wing: string;
  ref: string;
  text: string;
};

export const FLOOD_CHIASM: LinePair[] = [
  { id: "A", wing: "A", ref: "Genesis 6:11", text: "The earth is filled with violence." },
  { id: "B", wing: "B", ref: "Genesis 6:14", text: "Make thee an ark." },
  { id: "C", wing: "C", ref: "Genesis 7:1", text: "Come thou and all thy house into the ark." },
  { id: "D", wing: "D", ref: "Genesis 7:18", text: "The waters prevailed, and were increased greatly." },
  { id: "X", wing: "X", ref: "Genesis 8:1", text: "God remembered Noah." },
  { id: "Dp", wing: "D'", ref: "Genesis 8:3", text: "The waters returned from off the earth continually." },
  { id: "Cp", wing: "C'", ref: "Genesis 8:16", text: "Go forth of the ark." },
  { id: "Bp", wing: "B'", ref: "Genesis 8:20", text: "Noah builded an altar." },
  { id: "Ap", wing: "A'", ref: "Genesis 9:11", text: "Neither shall there any more be a flood to destroy the earth." },
];

export const SANDWICH = {
  mermaid: `flowchart TB
  A["A · Jairus begs for his daughter\\nMark 5:22–24"] --> B["B · The woman with the issue of blood\\nMark 5:25–34"]
  B --> C["A' · The daughter is raised\\nMark 5:35–43"]`,
  parts: [
    {
      mark: "A",
      ref: "Mark 5:22–24",
      text: "Jairus falls at Jesus’ feet. The crowd moves toward a dying girl.",
    },
    {
      mark: "B",
      ref: "Mark 5:25–34",
      text: "A woman who has bled twelve years touches his garment and is healed. The outer story waits.",
    },
    {
      mark: "A'",
      ref: "Mark 5:35–43",
      text: "Word comes that the girl is dead. Jesus raises her. Twelve years, again.",
    },
  ],
};

export type StudyCard = {
  id: string;
  kind: "passage" | "question" | "note";
  title: string;
  body: string;
  x: number;
  y: number;
};

export const SEED_CARDS: StudyCard[] = [
  {
    id: "c-gen",
    kind: "passage",
    title: "Genesis 1:1",
    body: "In the beginning God created the heaven and the earth.",
    x: 36,
    y: 48,
  },
  {
    id: "c-jn",
    kind: "passage",
    title: "John 1:1–3",
    body: "In the beginning was the Word… All things were made by him.",
    x: 320,
    y: 36,
  },
  {
    id: "c-q",
    kind: "question",
    title: "Question",
    body: "Does John reuse “beginning” to reopen Genesis, or to start a new clock?",
    x: 180,
    y: 200,
  },
  {
    id: "c-col",
    kind: "passage",
    title: "Colossians 1:16",
    body: "For by him were all things created, that are in heaven, and that are in earth.",
    x: 400,
    y: 250,
  },
  {
    id: "c-note",
    kind: "note",
    title: "Note",
    body: "Keep Wisdom in Proverbs 8 beside this cluster before deciding what John is doing.",
    x: 48,
    y: 320,
  },
];
