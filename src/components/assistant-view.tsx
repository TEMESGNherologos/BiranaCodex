import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { askStudy } from "@/lib/assistant.functions";
import { searchTopics, searchVerses, type VerseHit } from "@/lib/search";
import { useBibleData } from "@/lib/use-bible";
import { useStudy } from "@/lib/study-store";

const STARTERS = [
  "Does God forgive past sins like Rahab’s?",
  "Where is Jesus called the cornerstone in Scripture?",
  "Is the church the new house of Israel?",
];

type Turn = { role: "user" | "assistant"; text: string; hits?: VerseHit[] };

const LIMIT = 15;

function creditsLeft() {
  if (typeof localStorage === "undefined") return LIMIT;
  try {
    const raw = JSON.parse(localStorage.getItem("logos-ai-uses") || "{}") as { day?: string; count?: number };
    const today = new Date().toISOString().slice(0, 10);
    return LIMIT - (raw.day === today ? raw.count || 0 : 0);
  } catch {
    return LIMIT;
  }
}

function spendCredit() {
  const today = new Date().toISOString().slice(0, 10);
  const raw = JSON.parse(localStorage.getItem("logos-ai-uses") || "{}") as { day?: string; count?: number };
  const count = raw.day === today ? raw.count || 0 : 0;
  localStorage.setItem("logos-ai-uses", JSON.stringify({ day: today, count: count + 1 }));
}

export function AssistantView() {
  const ask = useServerFn(askStudy);
  const { data } = useBibleData();
  const seed = useStudy((s) => s.assistantSeed);
  const setAssistantSeed = useStudy((s) => s.setAssistantSeed);
  const goToRef = useStudy((s) => s.goToRef);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(LIMIT);

  useEffect(() => {
    setLeft(creditsLeft());
  }, []);

  useEffect(() => {
    if (!seed) return;
    setDraft(seed);
    setAssistantSeed("");
  }, [seed, setAssistantSeed]);

  async function submit(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    if (!data) return;
    setDraft("");
    const hits = searchVerses(data, q, 8);
    const topics = searchTopics(q).slice(0, 1);
    const context = [
      topics[0] ? `Factbook — ${topics[0].title}: ${topics[0].summary}` : "",
      ...hits.map((hit) => `${hit.ref} — ${hit.text}`),
    ]
      .filter(Boolean)
      .join("\n");
    setTurns((current) => [...current, { role: "user", text: q }]);
    if (creditsLeft() <= 0) {
      setTurns((current) => [
        ...current,
        {
          role: "assistant",
          text: "Today’s study limit is used up. These are the closest King James verses — read them directly.",
          hits,
        },
      ]);
      return;
    }
    setBusy(true);
    try {
      spendCredit();
      setLeft(creditsLeft());
      const result = await ask({ data: { question: q, context } });
      setTurns((current) => [
        ...current,
        {
          role: "assistant",
          text: result.ok ? result.text : result.error,
          hits,
        },
      ]);
    } catch {
      setTurns((current) => [
        ...current,
        { role: "assistant", text: "The assistant could not answer. The passages below are from the King James text.", hits },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="scroll flex-1">
        <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 md:px-8">
          <div>
            <p className="section-kicker">Study Assistant</p>
            <h1 className="mt-1 text-3xl font-semibold text-navy">Just ask.</h1>
            <p className="mt-1 text-muted">Answers use the King James text in this library. Always double-check them.</p>
          </div>
          {turns.length === 0 && (
            <div className="grid gap-2">
              <p className="text-sm font-semibold">I’ll use your books to answer questions like…</p>
              {STARTERS.map((prompt) => (
                <button key={prompt} className="card px-4 py-3 text-left font-medium" onClick={() => void submit(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          )}
          {turns.map((turn, index) => (
            <div key={index} className={turn.role === "user" ? "ml-8 rounded-xl bg-navy px-4 py-3 text-white" : "card px-4 py-3"}>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{turn.text}</p>
              {turn.hits && turn.hits.length > 0 && (
                <div className="mt-3 flex flex-col gap-2">
                  <p className={`text-xs font-bold tracking-wide uppercase ${turn.role === "user" ? "text-white" : "text-muted"}`}>
                    Passages consulted
                  </p>
                  {turn.hits.map((hit) => (
                    <button key={hit.ref + hit.verse} className="text-left text-sm" onClick={() => goToRef(hit.bookId, hit.chapter, hit.verse)}>
                      <span className="font-bold text-primary-deep">{hit.ref}</span>
                      <span className="mt-0.5 block text-muted">{hit.text}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {busy && (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Sparkles size={16} /> Looking through the King James text…
            </p>
          )}
        </div>
      </div>
      <form
        className="border-t border-border bg-surface px-4 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(draft);
        }}
      >
        <div className="mx-auto flex max-w-3xl gap-2">
          <input
            className="field"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about a passage, a person, or a doctrine"
            aria-label="Question"
            disabled={!data || busy}
          />
          <button className="icon-btn bg-navy text-white" type="submit" disabled={!data || busy || draft.trim().length < 3}>
            Ask
          </button>
        </div>
        <p className="mx-auto mt-2 max-w-3xl text-xs text-faint">
          This feature uses AI. Always double-check results. {left} questions left today.
        </p>
      </form>
    </div>
  );
}
