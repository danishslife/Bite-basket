/** Scale free-text ingredient lines by a servings ratio. Client-only; does not persist. */

const VULGAR: Record<string, number> = {
  "⅛": 1 / 8,
  "⅙": 1 / 6,
  "⅕": 1 / 5,
  "¼": 1 / 4,
  "⅓": 1 / 3,
  "⅜": 3 / 8,
  "⅖": 2 / 5,
  "½": 1 / 2,
  "⅗": 3 / 5,
  "⅝": 5 / 8,
  "⅔": 2 / 3,
  "¾": 3 / 4,
  "⅘": 4 / 5,
  "⅚": 5 / 6,
  "⅞": 7 / 8,
};

const VULGAR_CHARS = Object.keys(VULGAR).join("");

const VALUE_TO_VULGAR: [number, string][] = Object.entries(VULGAR).map(
  ([glyph, value]) => [value, glyph],
);

const QTY = `(?:\\d+\\s+\\d+\\s*/\\s*\\d+|\\d+\\s*[${VULGAR_CHARS}]|[${VULGAR_CHARS}]|\\d+\\s*/\\s*\\d+|\\d+(?:\\.\\d+)?)`;

const UNIT =
  "(?:fl\\.?\\s*oz|fluid\\s+ounces?|tablespoons?|teaspoons?|millilitres?|milliliters?|kilograms?|grams?|pounds?|ounces?|litres?|liters?|gallons?|quarts?|pints?|pinches|pinch|dashes|dash|cloves?|bunches?|sprigs?|slices?|sticks?|pieces?|heads?|packages?|tbsp|tbs|tsp|lbs?|oz|kg|ml|cups?|cans?|pkg|g|l|°C|°F|℃|℉|cm|mm)";

const QUANTITY_RE = new RegExp(
  `^(${QTY})(?:\\s*([–—-])\\s*(${QTY}))?(${UNIT}\\b|\\s+${UNIT}\\b)?`,
  "i",
);

const SKIP_UNITS = new Set(["mm", "cm", "°c", "°f", "℃", "℉"]);

function parseQty(raw: string): number {
  const text = raw.trim();
  const mixedAscii = text.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixedAscii) {
    return Number(mixedAscii[1]) + Number(mixedAscii[2]) / Number(mixedAscii[3]);
  }
  const mixedVulgar = text.match(new RegExp(`^(\\d+)\\s*([${VULGAR_CHARS}])$`));
  if (mixedVulgar) {
    return Number(mixedVulgar[1]) + VULGAR[mixedVulgar[2]];
  }
  if (text in VULGAR) return VULGAR[text];
  const frac = text.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  return Number(text);
}

function trimDecimal(n: number): string {
  return String(Number(n.toFixed(2)));
}

function formatAmount(value: number, unit: string | undefined): string {
  if (!Number.isFinite(value) || value <= 0) {
    return trimDecimal(Math.max(value, 0));
  }

  const normalized = (unit ?? "").toLowerCase().replace(/\s+/g, "");
  const metric =
    /^(g|kg|ml|l|grams?|kilograms?|milliliters?|millilitres?|liters?|litres?)$/.test(
      normalized,
    );

  if (metric) {
    if (value >= 10) return String(Math.round(value));
    if (value >= 1) return trimDecimal(Math.round(value * 10) / 10);
    return trimDecimal(Math.round(value * 100) / 100);
  }

  const whole = Math.floor(value + 1e-9);
  const frac = value - whole;
  if (frac < 0.04) return String(whole);
  if (frac > 0.96) return String(whole + 1);

  let bestGlyph = "";
  let bestErr = 1;
  for (const [v, glyph] of VALUE_TO_VULGAR) {
    const err = Math.abs(frac - v);
    if (err < bestErr) {
      bestErr = err;
      bestGlyph = glyph;
    }
  }
  if (bestErr <= 0.04) {
    return whole === 0 ? bestGlyph : `${whole}${bestGlyph}`;
  }
  return trimDecimal(Math.round(value * 100) / 100);
}

function normalizeUnit(unit: string | undefined): string {
  return (unit ?? "").toLowerCase().replace(/\s+/g, "");
}

function isSkipUnit(unit: string | undefined): boolean {
  const u = normalizeUnit(unit);
  if (!u) return false;
  if (SKIP_UNITS.has(u)) return true;
  return /^(minutes?|mins?|seconds?|secs?|hours?|hrs?)$/.test(u);
}

function canStartQuantity(line: string, index: number): boolean {
  if (index === 0) return true;
  const prev = line[index - 1];
  if (/[0-9.]/.test(prev) || prev in VULGAR) return false;
  return true;
}

function shouldScale(unit: string | undefined, rest: string): boolean {
  if (isSkipUnit(unit)) return false;
  if (/^\s*each\b/i.test(rest)) return false;
  return true;
}

export function scaleIngredientLine(line: string, ratio: number): string {
  if (!Number.isFinite(ratio) || ratio <= 0 || Math.abs(ratio - 1) < 1e-9) {
    return line;
  }

  let i = 0;
  let out = "";
  while (i < line.length) {
    if (!canStartQuantity(line, i)) {
      out += line[i];
      i += 1;
      continue;
    }

    const slice = line.slice(i);
    const match = slice.match(QUANTITY_RE);
    if (!match || match.index !== 0) {
      out += line[i];
      i += 1;
      continue;
    }

    const raw = match[0];
    const unit = match[4];
    const rest = line.slice(i + raw.length);
    if (!shouldScale(unit, rest)) {
      out += raw;
      i += raw.length;
      continue;
    }

    const left = formatAmount(parseQty(match[1]) * ratio, unit);
    if (match[3]) {
      const right = formatAmount(parseQty(match[3]) * ratio, unit);
      out += `${left}${match[2]}${right}${unit ?? ""}`;
    } else {
      out += `${left}${unit ?? ""}`;
    }
    i += raw.length;
  }
  return out;
}

export function scaleIngredientList(
  ingredients: string[],
  originalServings: number,
  desiredServings: number,
): string[] {
  const base = originalServings > 0 ? originalServings : 1;
  const desired = desiredServings > 0 ? desiredServings : 1;
  const ratio = desired / base;
  if (Math.abs(ratio - 1) < 1e-9) return ingredients;
  return ingredients.map((line) => scaleIngredientLine(line, ratio));
}
