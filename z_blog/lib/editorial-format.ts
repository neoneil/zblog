export type TextRange = [start: number, end: number, style: number];
export type TextFormats = Record<string, TextRange[]>;

export const textStyle = {
  bold: 1, italic: 2, underline: 4, defaultColor: 8, gold: 16, colorMask: 24, sizeMask: 224,
} as const;
export const editorialSizes = ["", "0.875em", "1em", "1.25em", "1.5em"] as const;

export function normalizeTextRanges(input: unknown, length: number): TextRange[] {
  if (!Array.isArray(input)) return [];
  const ranges: TextRange[] = [];
  let position = 0;
  for (const item of input) {
    if (!Array.isArray(item) || item.length !== 3) continue;
    const [start, end, style] = item;
    if (!Number.isInteger(start) || !Number.isInteger(end) || !Number.isInteger(style) ||
      start < position || end <= start || end > length || style < 1 || style > 159) continue;
    const last = ranges.at(-1);
    if (last && last[1] === start && last[2] === style) last[1] = end;
    else ranges.push([start, end, style]);
    position = end;
  }
  return ranges;
}

export function textRuns(text: string, ranges: TextRange[] = []) {
  const runs: { start: number; end: number; style: number; text: string }[] = [];
  let start = 0;
  for (const [from, to, style] of normalizeTextRanges(ranges, text.length)) {
    if (from > start) runs.push({ start, end: from, style: 0, text: text.slice(start, from) });
    runs.push({ start: from, end: to, style, text: text.slice(from, to) });
    start = to;
  }
  if (start < text.length) runs.push({ start, end: text.length, style: 0, text: text.slice(start) });
  return runs;
}

export function readTextFormats(form: FormData, values: Record<string, string | null>): TextFormats {
  const result: TextFormats = {};
  for (const [name, value] of Object.entries(values)) {
    if (!value) continue;
    const original = String(form.get(name) ?? "");
    const offset = original === value ? 0 : original.indexOf(value);
    if (offset < 0) continue;
    try {
      const ranges = normalizeTextRanges(JSON.parse(String(form.get(`format:${name}`) ?? "[]")), original.length)
        .map(([start, end, style]) => [Math.max(0, start - offset), Math.min(value.length, end - offset), style]);
      const clipped = normalizeTextRanges(ranges, value.length);
      if (clipped.length) result[name] = clipped;
    } catch {
      // A malformed format field leaves the original text readable.
    }
  }
  return result;
}

export function editorialStyle(style: number) {
  const size = editorialSizes[style >> 5];
  return {
    color: style & textStyle.gold ? "var(--editorial-gold)" : style & textStyle.defaultColor ? "var(--text)" : undefined,
    fontWeight: style & textStyle.bold ? "700" : undefined,
    fontStyle: style & textStyle.italic ? "italic" : undefined,
    textDecoration: style & textStyle.underline ? "underline" : undefined,
    fontSize: size || undefined,
  };
}
