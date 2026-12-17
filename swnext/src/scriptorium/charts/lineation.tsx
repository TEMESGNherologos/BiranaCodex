import { useState, type CSSProperties } from "react";

const PSALM_COLA: { verse: number; indent: 0 | 1; text: string }[] = [
  { verse: 1, indent: 0, text: "Blessed is the man that walketh not in the counsel of the ungodly," },
  { verse: 1, indent: 1, text: "nor standeth in the way of sinners," },
  { verse: 1, indent: 1, text: "nor sitteth in the seat of the scornful." },
  { verse: 2, indent: 0, text: "But his delight is in the law of the Lord;" },
  { verse: 2, indent: 1, text: "and in his law doth he meditate day and night." },
  { verse: 3, indent: 0, text: "And he shall be like a tree planted by the rivers of water," },
  { verse: 3, indent: 1, text: "that bringeth forth his fruit in his season;" },
  { verse: 3, indent: 1, text: "his leaf also shall not wither;" },
  { verse: 3, indent: 1, text: "and whatsoever he doeth shall prosper." },
  { verse: 4, indent: 0, text: "The ungodly are not so:" },
  { verse: 4, indent: 1, text: "but are like the chaff which the wind driveth away." },
  { verse: 5, indent: 0, text: "Therefore the ungodly shall not stand in the judgment," },
  { verse: 5, indent: 1, text: "nor sinners in the congregation of the righteous." },
  { verse: 6, indent: 0, text: "For the Lord knoweth the way of the righteous:" },
  { verse: 6, indent: 1, text: "but the way of the ungodly shall perish." },
];

export function Lineation() {
  return <StikhoiVerse />;
}

function StikhoiVerse() {
  const [start, setStart] = useState(1);
  const style = { "--stikhoi-start": String(start - 1) } as CSSProperties;

  return (
    <div className="rounded-card border border-line bg-paper p-4">
      <label className="flex min-h-11 items-center gap-3 text-sm">
        Start at line
        <input
          type="number"
          min={1}
          max={99}
          value={start}
          onChange={(event) => setStart(Math.max(1, Math.min(99, Number(event.target.value) || 1)))}
          className="h-11 w-20 rounded-card border border-line bg-parchment px-3 text-ink"
        />
      </label>
      <ol className="stikhoi mt-4" start={start} style={style}>
        {PSALM_COLA.map((line, index) => (
          <li key={`${line.verse}-${index}`} className={line.indent ? "is-b" : undefined}>
            <span className="verse">{line.indent === 0 ? line.verse : ""}</span>
            <span>{line.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

