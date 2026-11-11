export type GuideStep = {
  id: string;
  title: string;
  ref: string;
  body: string;
};

export type Guide = {
  id: string;
  title: string;
  blurb: string;
  steps: GuideStep[];
};

export const GUIDES: Guide[] = [
  {
    id: "life-of-christ",
    title: "The life of Christ",
    blurb: "Eight readings from promise to commission. Each step opens the passage in the Bible and keeps your place.",
    steps: [
      {
        id: "promise",
        title: "The promised child",
        ref: "Isaiah 9:6",
        body: "Read the titles given to the child. Ask what kind of reign they describe, and which ones surprise you.",
      },
      {
        id: "birth",
        title: "The birth",
        ref: "Matthew 1:18",
        body: "Stay with Joseph’s decision. Note what the angel says the child’s name means.",
      },
      {
        id: "baptism",
        title: "The baptism",
        ref: "Matthew 3:13",
        body: "Why does Jesus stand in a line of people confessing sins? Listen for the voice from heaven.",
      },
      {
        id: "sermon",
        title: "The sermon",
        ref: "Matthew 5:3",
        body: "Read the beatitudes slowly. Who is called blessed, and what do they receive?",
      },
      {
        id: "shepherd",
        title: "The shepherd",
        ref: "John 10:11",
        body: "Contrast the shepherd and the hireling. What does Jesus say he does with his life?",
      },
      {
        id: "cross",
        title: "The cross",
        ref: "John 19:28",
        body: "Read to the cry “It is finished.” What does John think is being completed?",
      },
      {
        id: "risen",
        title: "The empty tomb",
        ref: "Matthew 28:1",
        body: "Who hears the news first? What are they told to do with it?",
      },
      {
        id: "send",
        title: "The commission",
        ref: "Matthew 28:18",
        body: "Authority, baptism, and teaching belong in one charge. The last promise is presence.",
      },
    ],
  },
  {
    id: "psalms-weary",
    title: "Psalms for weary days",
    blurb: "Seven psalms for trust, lament, and praise. They are prayers before they are lessons.",
    steps: [
      { id: "p1", title: "The two ways", ref: "Psalms 1:1", body: "Notice the delight of the blessed person. It is meditation, not performance." },
      { id: "p23", title: "The shepherd", ref: "Psalms 23:1", body: "Read it as a prayer you can say aloud. Where does the table get set?" },
      { id: "p22", title: "The forsaken", ref: "Psalms 22:1", body: "Do not skip to the praise too fast. Let the questions stand." },
      { id: "p42", title: "The thirst", ref: "Psalms 42:1", body: "The writer argues with his own soul. What does he tell it to do?" },
      { id: "p51", title: "The confession", ref: "Psalms 51:1", body: "Mercy is asked before a program of self-repair. Mark the verbs." },
      { id: "p103", title: "The benefits", ref: "Psalms 103:1", body: "Blessing the Lord is a way of remembering. List what he is said to do." },
      { id: "p121", title: "The keeper", ref: "Psalms 121:1", body: "Help does not come from the hills themselves. From whom does it come?" },
    ],
  },
  {
    id: "romans-gospel",
    title: "The gospel in Romans",
    blurb: "A short path through Paul’s argument: guilt, gift, peace, and a living sacrifice.",
    steps: [
      { id: "r1", title: "Not ashamed", ref: "Romans 1:16", body: "Paul defines the gospel as God’s power. For whom?" },
      { id: "r3", title: "All have sinned", ref: "Romans 3:21", body: "Read through verse 26. Righteousness is apart from the law, and yet the law is not discarded." },
      { id: "r5", title: "Peace with God", ref: "Romans 5:1", body: "Justification is linked to peace, and love is demonstrated while we were sinners." },
      { id: "r6", title: "Dead to sin", ref: "Romans 6:1", body: "Grace is not a reason to continue in sin. What union does baptism picture?" },
      { id: "r8", title: "No condemnation", ref: "Romans 8:1", body: "Stay through verse 11, then read 28–39 if you have time. The chapter refuses to end in fear." },
      { id: "r12", title: "A living sacrifice", ref: "Romans 12:1", body: "Doctrine turns into bodies offered. The mind is renewed, not merely informed." },
    ],
  },
];

export type Devotional = {
  ref: string;
  title: string;
  body: string;
};

const DAYS: Devotional[] = [
  { ref: "Psalms 23:1", title: "A shepherd, not a theory", body: "The day begins with a claim you can pray: the Lord is my shepherd. Read the psalm once without studying it, then once noting every verb the shepherd does." },
  { ref: "Isaiah 9:6", title: "Names for a child", body: "Say each title slowly. Which one do you most need to trust today: counsellor, mighty God, or prince of peace?" },
  { ref: "Matthew 5:3", title: "Blessed are the poor in spirit", body: "The kingdom is given, not seized. Sit with the first beatitude before moving on to the others." },
  { ref: "Matthew 6:9", title: "Our Father", body: "Pray the prayer Jesus gave, line by line. Let “forgive us” and “as we forgive” stay in the same breath." },
  { ref: "John 1:1", title: "Before the beginning you can see", body: "John starts where Genesis starts, and says the Word was already there. Read through verse 18." },
  { ref: "John 3:16", title: "Loved, and given", body: "Do not reduce the verse to a slogan. Read John 3:1–21 and watch how a night conversation becomes a word about the world." },
  { ref: "John 14:6", title: "The way is a person", body: "Thomas asks for a route. Jesus offers himself. Read the chapter far enough to hear the promise of the Spirit." },
  { ref: "Romans 5:8", title: "While we were yet sinners", body: "The love Paul points to is not a reward for improvement. Read Romans 5:1–11." },
  { ref: "Romans 8:28", title: "Worked together", body: "The promise is not that all things are good. Read on to verse 39 before you decide what “good” means here." },
  { ref: "Ephesians 2:8", title: "Gift, then workmanship", body: "Grace and works are ordered, not opposed forever. Read verses 1–10 and notice what we are saved from and what we are made for." },
  { ref: "Philippians 2:5", title: "This mind", body: "The hymn descends before it is exalted. Read Philippians 2:1–11 as a word to a church, not only a doctrine." },
  { ref: "Hebrews 4:14", title: "A priest who can be touched", body: "Hold fast, and draw near. Read Hebrews 4:14–16 aloud. The throne is called a throne of grace." },
  { ref: "1 John 4:7", title: "God is love", body: "John will not let love stay abstract. Read 4:7–12. Love is known because the Son was sent." },
  { ref: "Psalms 121:1", title: "From whence cometh my help", body: "The hills are not the helper. Read the whole short psalm. The keeper does not slumber." },
];

export function devotionalFor(date = new Date()): Devotional {
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start.getTime()) / 86400000);
  return DAYS[(day - 1 + DAYS.length) % DAYS.length] ?? DAYS[0];
}
