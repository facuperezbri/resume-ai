import type { ExperienceEntry } from "./types";

const MONTHS: Record<string, number> = {
  jan: 0, january: 0, ene: 0, enero: 0,
  feb: 1, february: 1, febrero: 1,
  mar: 2, march: 2, marzo: 2,
  apr: 3, april: 3, abr: 3, abril: 3,
  may: 4, mayo: 4,
  jun: 5, june: 5, junio: 5,
  jul: 6, july: 6, julio: 6,
  aug: 7, august: 7, ago: 7, agosto: 7,
  sep: 8, sept: 8, september: 8, septiembre: 8, set: 8,
  oct: 9, october: 9, octubre: 9,
  nov: 10, november: 10, noviembre: 10,
  dec: 11, december: 11, dic: 11, diciembre: 11,
};

// Returns a numeric timestamp for sorting. Larger = more recent.
// Uses end_date (null/"present" → +Infinity), then falls back to start_date.
function dateValue(raw: string | null | undefined, presentIsMax: boolean): number {
  if (!raw || !raw.trim()) {
    return presentIsMax ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  }
  const s = raw.trim().toLowerCase();
  if (/^(present|current|actual|ongoing|now)$/.test(s)) {
    return Number.POSITIVE_INFINITY;
  }

  const native = Date.parse(raw);
  if (!Number.isNaN(native)) return native;

  const yearMatch = s.match(/\b(19|20)\d{2}\b/);
  const year = yearMatch ? parseInt(yearMatch[0], 10) : null;

  let month = 0;
  const monthWord = Object.keys(MONTHS).find((m) =>
    new RegExp(`\\b${m}\\b`).test(s)
  );
  if (monthWord) {
    month = MONTHS[monthWord];
  } else {
    const numericMonth = s.match(/\b(0?[1-9]|1[0-2])[-/]\d{2,4}\b/);
    if (numericMonth) month = parseInt(numericMonth[1], 10) - 1;
  }

  if (year !== null) return new Date(year, month, 1).getTime();
  return presentIsMax ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
}

export function sortExperiencesChronologically(
  entries: ExperienceEntry[]
): ExperienceEntry[] {
  return [...entries]
    .map((entry, originalIndex) => ({
      entry,
      originalIndex,
      sortKey: dateValue(entry.end_date, true),
      fallback: dateValue(entry.start_date, false),
    }))
    .sort((a, b) => {
      if (a.sortKey !== b.sortKey) return b.sortKey - a.sortKey;
      if (a.fallback !== b.fallback) return b.fallback - a.fallback;
      return a.originalIndex - b.originalIndex;
    })
    .map((item) => item.entry);
}
