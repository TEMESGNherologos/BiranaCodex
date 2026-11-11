import { GUIDES } from "@/data/guides";
import { parseRef } from "@/lib/refs";
import { useStudy } from "@/lib/study-store";
import { Check } from "lucide-react";

export function GuidedView() {
  const done = useStudy((s) => s.guideDone);
  const toggle = useStudy((s) => s.toggleGuide);
  const goToRef = useStudy((s) => s.goToRef);

  return (
    <div className="scroll flex-1">
      <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
        <p className="section-kicker">Guided study</p>
        <h1 className="mt-1 text-3xl font-semibold text-navy">Reading paths</h1>
        <p className="mt-1 text-muted">Short sequences. Open a step in the Bible, then mark it when you have sat with it.</p>
        <div className="mt-6 flex flex-col gap-6">
          {GUIDES.map((guide) => {
            const finished = done[guide.id] ?? [];
            return (
              <section key={guide.id} className="card p-4 md:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-xl font-semibold text-navy">{guide.title}</h2>
                  <p className="text-sm font-semibold text-primary-deep">
                    {finished.length} / {guide.steps.length}
                  </p>
                </div>
                <p className="mt-1 text-sm text-muted">{guide.blurb}</p>
                <ol className="mt-4 flex flex-col">
                  {guide.steps.map((step, index) => {
                    const on = finished.includes(step.id);
                    return (
                      <li key={step.id} className="flex gap-3 border-t border-border py-3">
                        <button
                          className="grid h-8 w-8 flex-none place-items-center rounded-full border border-border"
                          aria-pressed={on}
                          aria-label={on ? `Mark ${step.title} unread` : `Mark ${step.title} read`}
                          onClick={() => toggle(guide.id, step.id)}
                          data-active={on}
                          style={{ background: on ? "var(--color-navy)" : "transparent", color: on ? "white" : "var(--color-muted)" }}
                        >
                          {on ? <Check size={16} /> : index + 1}
                        </button>
                        <div className="min-w-0">
                          <p className="font-semibold">{step.title}</p>
                          <p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p>
                          <button
                            className="ref-link mt-1 text-sm"
                            onClick={() => {
                              const ref = parseRef(step.ref);
                              if (ref) goToRef(ref.bookId, ref.chapter, ref.verseStart);
                            }}
                          >
                            {step.ref}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
