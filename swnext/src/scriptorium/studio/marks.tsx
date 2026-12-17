export function Wordmark() {
  return (
    <svg viewBox="0 0 40 40" className="size-11 shrink-0" aria-hidden>
      <rect width="40" height="40" rx="12" className="fill-ink" />
      <path className="fill-paper" d="M7 11.5c3.4 1.6 6.4 2.1 9.6 2.1v14.2c-3.2-.1-6.2.4-9.6 1.9V11.5z" />
      <path className="fill-paper" d="M33 11.5c-3.4 1.6-6.4 2.1-9.6 2.1v14.2c3.2-.1 6.2.4 9.6 1.9V11.5z" />
      <path className="fill-brass" d="M18.4 13.2h3.2v14.6h-3.2z" />
      <path className="fill-oxblood" d="M24.6 14.2h2.5v6.2l-1.25-1-1.25 1v-6.2z" />
    </svg>
  );
}

export function Mark({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
      {paths(id)}
    </svg>
  );
}

function stroke() {
  return { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
}

function paths(id: string) {
  const s = stroke();
  switch (id) {
    case "data":
      return (
        <>
          <rect x="6" y="7" width="20" height="18" rx="2" {...s} />
          <path d="M6 13h20M6 19h20M13 7v18" {...s} />
        </>
      );
    case "arc":
      return (
        <>
          <path d="M5 23c6-12 16-12 22 0" {...s} />
          <path d="M8 23c4.5-8 11.5-8 16 0" {...s} opacity="0.55" />
          <circle cx="5" cy="23" r="1.5" fill="currentColor" />
          <circle cx="27" cy="23" r="1.5" fill="currentColor" />
        </>
      );
    case "time":
      return (
        <>
          <path d="M6 10h12M10 16h14M8 22h10" {...s} />
          <circle cx="6" cy="10" r="1.4" fill="currentColor" />
          <circle cx="10" cy="16" r="1.4" fill="currentColor" />
          <circle cx="8" cy="22" r="1.4" fill="currentColor" />
        </>
      );
    case "words":
      return (
        <>
          <path d="M8 8v16M13 11v10M18 7v18M23 12v8" {...s} />
        </>
      );
    case "skyline":
      return (
        <>
          <path d="M5 25h22" {...s} />
          <path d="M7 25V16h3v9M12 25V11h3v14M17 25V14h3v11M22 25V8h3v17" {...s} />
        </>
      );
    case "chord":
      return (
        <>
          <circle cx="16" cy="16" r="10" {...s} />
          <path d="M9 11c6 2 8 8 6 12M22 10c-2 6-8 8-12 6" {...s} />
        </>
      );
    case "tree":
      return (
        <>
          <rect x="6" y="6" width="20" height="20" rx="1.5" {...s} />
          <path d="M16 6v20M6 16h10M16 14h10" {...s} />
        </>
      );
    case "genres":
      return (
        <>
          <circle cx="16" cy="16" r="9" {...s} />
          <circle cx="16" cy="16" r="4" {...s} />
          <path d="M16 7v5M23.5 20.5l-3.4-2" {...s} />
        </>
      );
    case "forms":
      return (
        <>
          <path d="M7 22a9 9 0 1 1 18 0" {...s} />
          <path d="M16 22l5-6" {...s} />
          <circle cx="16" cy="22" r="1.5" fill="currentColor" />
        </>
      );
    case "kinship":
      return (
        <>
          <circle cx="16" cy="7" r="2.2" {...s} />
          <circle cx="8" cy="24" r="2.2" {...s} />
          <circle cx="24" cy="24" r="2.2" {...s} />
          <path d="M16 9.2v5.2M16 14.4L8 21.8M16 14.4L24 21.8" {...s} />
        </>
      );
    case "outline":
      return (
        <>
          <circle cx="8" cy="8" r="2" {...s} />
          <circle cx="20" cy="8" r="2" {...s} />
          <circle cx="20" cy="18" r="2" {...s} />
          <circle cx="20" cy="26" r="2" {...s} />
          <path d="M10 8h8M8 10v8c0 4 4 6 10 6M18 18v0M18 20v4" {...s} />
        </>
      );
    case "lineation":
      return (
        <>
          <path d="M8 9h16M8 16h16M12 23h12" {...s} />
          <path d="M6 9h.01M6 16h.01M6 23h.01" {...s} />
        </>
      );
    case "sketch":
      return (
        <>
          <rect x="5" y="6" width="22" height="20" rx="1" {...s} />
          <rect x="12" y="10" width="12" height="12" {...s} />
          <rect x="17" y="13" width="5" height="6" {...s} />
        </>
      );
    case "board":
      return (
        <>
          <rect x="5" y="8" width="12" height="9" rx="1.5" {...s} />
          <rect x="14" y="15" width="13" height="9" rx="1.5" {...s} />
        </>
      );
    case "kanban":
      return (
        <>
          <rect x="5" y="6" width="6" height="20" rx="1.5" {...s} />
          <rect x="13" y="6" width="6" height="14" rx="1.5" {...s} />
          <rect x="21" y="6" width="6" height="17" rx="1.5" {...s} />
        </>
      );
    case "places":
      return (
        <>
          <path d="M16 27s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12z" {...s} />
          <circle cx="16" cy="15" r="2.2" {...s} />
        </>
      );
    case "compare":
      return (
        <>
          <path d="M8 8h6M8 13h7M8 18h5M18 12h6M18 17h7M18 22h5" {...s} />
          <path d="M16 7v18" {...s} opacity="0.45" />
        </>
      );
    case "mind":
      return (
        <>
          <circle cx="16" cy="16" r="3" {...s} />
          <circle cx="7" cy="8" r="2" {...s} />
          <circle cx="25" cy="9" r="2" {...s} />
          <circle cx="8" cy="24" r="2" {...s} />
          <circle cx="25" cy="23" r="2" {...s} />
          <path d="M13.4 14.2L9 9.6M18.6 14.2L23 10.6M13.6 18L10 22.2M18.4 18L23 21.4" {...s} />
        </>
      );
    case "markup":
      return (
        <>
          <path d="M7 12h18M7 18h12" {...s} />
          <path d="M8 22c3 2 6 2 9 0s6-2 8 0" {...s} />
        </>
      );
    case "flow":
      return (
        <>
          <path d="M5 10c6 0 6 6 12 6s6 6 10 6" {...s} />
          <path d="M5 20c6 0 6-4 12-4" {...s} opacity="0.55" />
        </>
      );
    case "cloud":
      return (
        <>
          <path d="M10 22h12a5 5 0 0 0 .6-10 6 6 0 0 0-11.4-1A4 4 0 0 0 10 22z" {...s} />
        </>
      );
    case "year":
      return (
        <>
          <rect x="6" y="7" width="20" height="18" rx="2" {...s} />
          <path d="M6 12h20M11 7v3M21 7v3" {...s} />
          <rect x="9" y="15" width="3" height="3" fill="currentColor" />
          <rect x="14.5" y="15" width="3" height="3" fill="currentColor" opacity="0.45" />
          <rect x="20" y="19" width="3" height="3" fill="currentColor" />
        </>
      );
    case "market":
      return (
        <>
          <path d="M16 5l8 4.5v9L16 27l-8-8.5v-9L16 5z" {...s} />
          <path d="M16 12v8M12 16h8" {...s} />
        </>
      );
    case "pack":
      return (
        <>
          <path d="M6 12l10-5 10 5-10 5-10-5z" {...s} />
          <path d="M6 17l10 5 10-5M6 22l10 5 10-5" {...s} />
        </>
      );
    default:
      return <path d="M8 10h16M8 16h16M8 22h10" {...s} />;
  }
}
