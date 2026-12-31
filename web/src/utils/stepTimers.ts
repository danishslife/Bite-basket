const VULGAR: Record<string, number> = {
  "½": 0.5,
  "¼": 0.25,
  "¾": 0.75,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 0.125,
  "⅜": 0.375,
  "⅝": 0.625,
  "⅞": 0.875,
};

const NUM = String.raw`(?:\d+\s*[½¼¾⅓⅔⅛⅜⅝⅞]|\d+\/\d+|\d+(?:\.\d+)?|[½¼¾⅓⅔⅛⅜⅝⅞])`;
const UNIT = String.raw`(hours?|hrs?|minutes?|mins?|seconds?|secs?)`;
const DASH = String.raw`(?:-|–|—|−|to)`;

const MIN_SECONDS = 15;
const MAX_SECONDS = 8 * 3600;

export interface StepDuration {
  seconds: number;
  label: string;
}

function parseNumber(raw: string): number | null {
  const t = raw.trim().replace(",", ".");
  const mixed = t.match(/^(\d+)\s*([½¼¾⅓⅔⅛⅜⅝⅞])$/);
  if (mixed) return Number(mixed[1]) + VULGAR[mixed[2]];
  if (t in VULGAR) return VULGAR[t];
  const frac = t.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const den = Number(frac[2]);
    if (!den) return null;
    return Number(frac[1]) / den;
  }
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function toSeconds(amount: number, unit: string): number {
  const u = unit.toLowerCase();
  if (u.startsWith("hour") || u.startsWith("hr")) return amount * 3600;
  if (u.startsWith("sec")) return amount;
  return amount * 60;
}

function inBounds(seconds: number): boolean {
  return seconds >= MIN_SECONDS && seconds <= MAX_SECONDS;
}

function covered(
  start: number,
  end: number,
  spans: { start: number; end: number }[],
): boolean {
  return spans.some((span) => start >= span.start && end <= span.end);
}

export function formatTimerLabel(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  if (total < 60) return `${total} sec`;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h === 0 && s === 0) return `${m} min`;
  if (h === 0) return `${m} min ${s} sec`;
  if (m === 0 && s === 0) return h === 1 ? "1 hr" : `${h} hr`;
  if (s === 0) return `${h} hr ${m} min`;
  return `${h} hr ${m} min`;
}

export function formatCountdown(seconds: number): string {
  const total = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Pull wait times out of a direction ("Cook 12 minutes", "6–8 minutes").
 * Ignores amounts that are not time units (tbsp, °C, "5–6 changes").
 */
export function extractStepDurations(text: string): StepDuration[] {
  if (!text) return [];

  const compounds: { start: number; end: number; seconds: number }[] = [];
  const compoundRe = new RegExp(
    `(${NUM})\\s*(hours?|hrs?)\\s+(${NUM})\\s*(minutes?|mins?)`,
    "gi",
  );
  for (const match of text.matchAll(compoundRe)) {
    const hours = parseNumber(match[1]);
    const minutes = parseNumber(match[3]);
    if (hours == null || minutes == null || match.index == null) continue;
    const seconds = toSeconds(hours, "hour") + toSeconds(minutes, "minute");
    if (!inBounds(seconds)) continue;
    compounds.push({
      start: match.index,
      end: match.index + match[0].length,
      seconds: Math.round(seconds),
    });
  }

  const ranges: { start: number; end: number; seconds: number[] }[] = [];
  const rangeRe = new RegExp(`(${NUM})\\s*${DASH}\\s*(${NUM})\\s*${UNIT}`, "gi");
  for (const match of text.matchAll(rangeRe)) {
    if (match.index == null) continue;
    const start = match.index;
    const end = start + match[0].length;
    if (covered(start, end, compounds)) continue;
    const a = parseNumber(match[1]);
    const b = parseNumber(match[2]);
    if (a == null || b == null) continue;
    const unit = match[3];
    const seconds = [toSeconds(a, unit), toSeconds(b, unit)]
      .map((n) => Math.round(n))
      .filter(inBounds);
    if (seconds.length === 0) continue;
    ranges.push({ start, end, seconds: [...new Set(seconds)] });
  }

  const simples: { start: number; end: number; seconds: number }[] = [];
  const simpleRe = new RegExp(`(${NUM})\\s*${UNIT}`, "gi");
  for (const match of text.matchAll(simpleRe)) {
    if (match.index == null) continue;
    const start = match.index;
    const end = start + match[0].length;
    if (covered(start, end, compounds) || covered(start, end, ranges)) continue;
    const amount = parseNumber(match[1]);
    if (amount == null) continue;
    const seconds = Math.round(toSeconds(amount, match[2]));
    if (!inBounds(seconds)) continue;
    simples.push({ start, end, seconds });
  }

  const bySeconds = new Map<number, number>();
  for (const item of compounds) bySeconds.set(item.seconds, item.start);
  for (const item of ranges) {
    for (const seconds of item.seconds) {
      if (!bySeconds.has(seconds)) bySeconds.set(seconds, item.start);
    }
  }
  for (const item of simples) {
    if (!bySeconds.has(item.seconds)) bySeconds.set(item.seconds, item.start);
  }

  return [...bySeconds.entries()]
    .sort((a, b) => a[1] - b[1] || a[0] - b[0])
    .map(([seconds]) => ({
      seconds,
      label: formatTimerLabel(seconds),
    }));
}
