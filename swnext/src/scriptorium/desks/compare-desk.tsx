import { useMemo, useState } from "react";
import DiffMatchPatch from "diff-match-patch";

const KJV = `The LORD is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters. He restoreth my soul: he leadeth me in the paths of righteousness for his name's sake. Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.`;

const ASV = `Jehovah is my shepherd; I shall not want. He maketh me to lie down in green pastures; He leadeth me beside still waters. He restoreth my soul: He guideth me in the paths of righteousness for his name's sake. Yea, though I walk through the valley of the shadow of death, I will fear no evil; for thou art with me; Thy rod and thy staff, they comfort me.`;

export function CompareDesk() {
  const [left, setLeft] = useState(KJV);
  const [right, setRight] = useState(ASV);

  const diffs = useMemo(() => {
    const engine = new DiffMatchPatch();
    const parts = engine.diff_main(left, right);
    engine.diff_cleanupSemantic(parts);
    return parts;
  }, [left, right]);

  return (
    <div className="grid min-w-0 gap-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-sm">
          <span className="sr-only">Left text</span>
          <textarea
            value={left}
            onChange={(event) => setLeft(event.target.value)}
            className="h-36 w-full resize-y rounded-card border border-line bg-paper p-3 text-sm leading-relaxed text-ink"
          />
        </label>
        <label className="block text-sm">
          <span className="sr-only">Right text</span>
          <textarea
            value={right}
            onChange={(event) => setRight(event.target.value)}
            className="h-36 w-full resize-y rounded-card border border-line bg-paper p-3 text-sm leading-relaxed text-ink"
          />
        </label>
      </div>
      <div className="rounded-card border border-line bg-paper p-4 text-sm leading-relaxed">
        <p>
          {diffs.map(([op, text], index) => {
            if (op === -1) {
              return (
                <del key={index} className="bg-oxblood-soft text-oxblood no-underline">
                  {text}
                </del>
              );
            }
            if (op === 1) {
              return (
                <ins key={index} className="bg-olive-soft text-olive no-underline">
                  {text}
                </ins>
              );
            }
            return <span key={index}>{text}</span>;
          })}
        </p>
      </div>
    </div>
  );
}
