export type ItemRow = {
  name: string;
  group: string;
  value: number;
  note: string;
};

export type LinkRow = {
  from: string;
  to: string;
  weight: number;
  kind: string;
};

export type LineRow = {
  mark: string;
  text: string;
};

export type UserSheet = {
  items: ItemRow[];
  links: LinkRow[];
  lines: LineRow[];
};

export type SheetKey = "items" | "links" | "lines";

export type SheetDraft = Record<SheetKey, string>;

export const SHEET_HEADERS: Record<SheetKey, string> = {
  items: "name,group,value,note",
  links: "from,to,weight,kind",
  lines: "mark,text",
};

const STORAGE_KEY = "scriptorium-sheet-v1";

export const SAMPLE_DRAFT: SheetDraft = {
  items: `name,group,value,note
Abraham,Patriarchs,24,Called from Ur
Sarah,Patriarchs,11,Promise of a son
Hagar,Patriarchs,6,Mother of Ishmael
Isaac,Patriarchs,14,The son of the promise
Ishmael,Patriarchs,5,Son of Hagar
Rebekah,Patriarchs,9,Wife of Isaac
Jacob,Patriarchs,21,Named Israel
Esau,Patriarchs,7,Brother of Jacob
Leah,Patriarchs,8,Mother of Judah
Rachel,Patriarchs,10,Mother of Joseph
Joseph,Egypt,18,Sold then raised
Benjamin,Egypt,4,Youngest son
Moses,Exodus,30,The departure
Aaron,Exodus,12,Brother of Moses
Miriam,Exodus,5,The song at the sea
Joshua,Conquest,16,Successor of Moses
Rahab,Conquest,3,Jericho
Ruth,Kingdom,8,Moab to Bethlehem
Boaz,Kingdom,6,Kinsman
Obed,Kingdom,2,Son of Ruth
Jesse,Kingdom,3,Father of David
David,Kingdom,27,The throne in Jerusalem
Bathsheba,Kingdom,4,Mother of Solomon
Solomon,Kingdom,15,The temple
Mary,Gospel,9,Mother of Jesus
Joseph of Nazareth,Gospel,3,Guardian
Jesus,Gospel,22,Son of David`,
  links: `from,to,weight,kind
Abraham,Isaac,5,birth
Sarah,Isaac,4,birth
Abraham,Ishmael,5,birth
Hagar,Ishmael,4,birth
Isaac,Jacob,5,birth
Rebekah,Jacob,4,birth
Isaac,Esau,5,birth
Rebekah,Esau,4,birth
Jacob,Joseph,5,birth
Rachel,Joseph,4,birth
Jacob,Benjamin,5,birth
Rachel,Benjamin,4,birth
Jacob,Leah,1,marriage
Abraham,Sarah,1,marriage
Moses,Aaron,3,kin
Moses,Miriam,3,kin
Moses,Joshua,4,successor
Boaz,Ruth,1,marriage
Ruth,Obed,5,birth
Boaz,Obed,5,birth
Obed,Jesse,5,birth
Jesse,David,5,birth
David,Solomon,5,birth
Bathsheba,Solomon,4,birth
Abraham,David,1,covenant
David,Jesus,1,covenant
Mary,Jesus,5,birth
Joseph of Nazareth,Jesus,4,guardian`,
  lines: `mark,text
A,The earth was without form and void
B,Darkness was upon the face of the deep
C,The Spirit of God moved upon the waters
X,Let there be light
C',And there was light
B',God divided the light from the darkness
A',God saw that the light was good`,
};

export function parseCsv(text: string): string[][] {
  const src = normalizeDelimiters(text.replace(/^\uFEFF/, ""));
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < src.length; i++) {
    const char = src[i];
    if (quoted) {
      if (char === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (char === "\n") {
      row.push(cell.trim());
      cell = "";
      if (row.some((part) => part.length > 0)) rows.push(row);
      row = [];
    } else if (char !== "\r") {
      cell += char;
    }
  }

  row.push(cell.trim());
  if (row.some((part) => part.length > 0)) rows.push(row);
  return rows;
}

function normalizeDelimiters(text: string) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
  const commas = lines.filter((line) => line.includes(",")).length;
  const tabs = lines.filter((line) => line.includes("\t")).length;
  const semis = lines.filter((line) => line.includes(";")).length;
  if (tabs > commas && tabs >= semis) return text.replaceAll("\t", ",");
  if (semis > commas && semis > tabs) return text.replaceAll(";", ",");
  return text;
}

function asNumber(raw: string, fallback: number) {
  if (!raw) return fallback;
  const value = Number(raw.replace(/,/g, ""));
  return Number.isFinite(value) ? value : fallback;
}

function headerIndex(header: string[], aliases: string[]) {
  return header.findIndex((cell) => aliases.includes(cell.toLowerCase()));
}

function hasHeader(row: string[], aliases: string[]) {
  const cells = row.map((cell) => cell.toLowerCase());
  return aliases.some((alias) => cells.includes(alias));
}

export function parseItems(text: string): { rows: ItemRow[]; error: string | null } {
  const table = parseCsv(text);
  if (table.length === 0) return { rows: [], error: null };
  const headed = hasHeader(table[0], ["name", "item", "label", "title"]);
  if (headed && headerIndex(table[0], ["name", "item", "label", "title"]) < 0) {
    return { rows: [], error: "Items need a name column." };
  }
  const header = headed ? table[0].map((cell) => cell.toLowerCase()) : null;
  const body = headed ? table.slice(1) : table;
  const rows: ItemRow[] = [];

  for (const cells of body) {
    const name = readCell(cells, header, ["name", "item", "label", "title"], 0);
    if (!name) continue;
    const guessed = guessItem(cells, header);
    rows.push({
      name,
      group: guessed.group || "Ungrouped",
      value: guessed.value,
      note: guessed.note,
    });
  }

  return { rows, error: null };
}

function readCell(cells: string[], header: string[] | null, aliases: string[], fallback: number) {
  if (!header) return cells[fallback]?.trim() ?? "";
  const index = headerIndex(header, aliases);
  if (index < 0) return "";
  return cells[index]?.trim() ?? "";
}

function guessItem(cells: string[], header: string[] | null) {
  if (header) {
    return {
      group: readCell(cells, header, ["group", "genre", "category", "set", "kind"], -1),
      value: asNumber(readCell(cells, header, ["value", "size", "count", "chapters", "weight", "n"], -1), 1),
      note: readCell(cells, header, ["note", "notes", "ref", "reference", "text"], -1),
    };
  }
  const second = cells[1]?.trim() ?? "";
  const third = cells[2]?.trim() ?? "";
  const fourth = cells[3]?.trim() ?? "";
  if (cells.length <= 1) return { group: "", value: 1, note: "" };
  if (cells.length === 2) {
    return isNumeric(second)
      ? { group: "", value: asNumber(second, 1), note: "" }
      : { group: second, value: 1, note: "" };
  }
  if (isNumeric(third)) return { group: second, value: asNumber(third, 1), note: fourth };
  if (isNumeric(second)) return { group: "", value: asNumber(second, 1), note: third };
  return { group: second, value: 1, note: third };
}

function isNumeric(raw: string) {
  if (!raw) return false;
  return Number.isFinite(Number(raw.replace(/,/g, "")));
}

export function parseLinks(text: string): { rows: LinkRow[]; error: string | null } {
  const table = parseCsv(text);
  if (table.length === 0) return { rows: [], error: null };
  const headed = hasHeader(table[0], ["from", "source", "parent", "start"]);
  const header = headed ? table[0].map((cell) => cell.toLowerCase()) : null;
  if (header && (headerIndex(header, ["from", "source", "parent", "start"]) < 0 || headerIndex(header, ["to", "target", "child", "end"]) < 0)) {
    return { rows: [], error: "Links need a from column and a to column." };
  }
  const body = headed ? table.slice(1) : table;
  const rows: LinkRow[] = [];

  for (const cells of body) {
    const from = readCell(cells, header, ["from", "source", "parent", "start"], 0);
    const to = readCell(cells, header, ["to", "target", "child", "end"], 1);
    if (!from || !to) continue;
    const weightCell = readCell(cells, header, ["weight", "value", "count", "w"], header ? -1 : 2);
    const kindCell = readCell(cells, header, ["kind", "type", "relation", "rel"], header ? -1 : 3);
    rows.push({
      from,
      to,
      weight: asNumber(weightCell, 1),
      kind: kindCell || "link",
    });
  }

  return { rows, error: null };
}

export function parseLines(text: string): { rows: LineRow[]; error: string | null } {
  const table = parseCsv(text);
  if (table.length === 0) return { rows: [], error: null };
  const headed = hasHeader(table[0], ["mark", "wing", "letter", "text", "line", "verse"]);
  const header = headed ? table[0].map((cell) => cell.toLowerCase()) : null;
  const body = headed ? table.slice(1) : table;
  const rows: LineRow[] = [];

  body.forEach((cells, index) => {
    if (header) {
      const mark = readCell(cells, header, ["mark", "wing", "letter", "label"], -1);
      const line = readCell(cells, header, ["text", "line", "verse", "words"], -1);
      const textValue = line || cells.filter(Boolean).join(" ");
      if (!textValue) return;
      rows.push({ mark: mark || autoMark(index), text: textValue });
      return;
    }
    if (cells.length >= 2 && looksLikeMark(cells[0])) {
      rows.push({ mark: cells[0], text: cells.slice(1).join(", ") || cells[0] });
      return;
    }
    const textValue = cells.join(", ").trim();
    if (!textValue) return;
    rows.push({ mark: autoMark(index), text: textValue });
  });

  return { rows, error: null };
}

function looksLikeMark(raw: string) {
  return /^[A-Za-z]{1,3}['′’]?$/.test(raw.trim());
}

function autoMark(index: number) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return alphabet[index] ?? String(index + 1);
}

export function parseDraft(draft: SheetDraft): { sheet: UserSheet; errors: Partial<Record<SheetKey, string>> } {
  const items = parseItems(draft.items);
  const links = parseLinks(draft.links);
  const lines = parseLines(draft.lines);
  const errors: Partial<Record<SheetKey, string>> = {};
  if (items.error) errors.items = items.error;
  if (links.error) errors.links = links.error;
  if (lines.error) errors.lines = lines.error;
  return { sheet: { items: items.rows, links: links.rows, lines: lines.rows }, errors };
}

export function splitBundle(raw: string): SheetDraft | null {
  if (!/^#\s*(items|links|lines)\b/im.test(raw)) return null;
  const parts: SheetDraft = { items: "", links: "", lines: "" };
  let current: SheetKey | null = null;
  const buffer: string[] = [];

  const flush = () => {
    if (!current) return;
    parts[current] = buffer.join("\n").trim();
    buffer.length = 0;
  };

  for (const line of raw.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const match = line.match(/^#\s*(items|links|lines)\b/i);
    if (match) {
      flush();
      current = match[1].toLowerCase() as SheetKey;
    } else if (current) {
      buffer.push(line);
    }
  }
  flush();
  return parts;
}

export function bundleDraft(draft: SheetDraft) {
  return `# items\n${draft.items.trim()}\n\n# links\n${draft.links.trim()}\n\n# lines\n${draft.lines.trim()}\n`;
}

export function loadDraft(): SheetDraft | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SheetDraft>;
    if (typeof parsed.items !== "string" || typeof parsed.links !== "string" || typeof parsed.lines !== "string") {
      return null;
    }
    return { items: parsed.items, links: parsed.links, lines: parsed.lines };
  } catch {
    return null;
  }
}

export function saveDraft(draft: SheetDraft) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    /* The picture still works for this visit if storage is full. */
  }
}

export function groupOf(sheet: UserSheet, name: string) {
  return sheet.items.find((item) => item.name === name)?.group ?? "Ungrouped";
}

export function itemNames(sheet: UserSheet) {
  const names: string[] = [];
  const seen = new Set<string>();
  for (const item of sheet.items) {
    if (seen.has(item.name)) continue;
    seen.add(item.name);
    names.push(item.name);
  }
  for (const link of sheet.links) {
    for (const name of [link.from, link.to]) {
      if (seen.has(name)) continue;
      seen.add(name);
      names.push(name);
    }
  }
  return names;
}
