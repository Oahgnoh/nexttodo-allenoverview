// Completion history for the heatmap: how many tasks were finished on each day, the two grids
// (rolling year / calendar year), the fixed intensity levels and the six palettes.

export type Mode = "rolling" | "year";

/** In the order the settings page offers them. */
export const MODES: readonly Mode[] = ["rolling", "year"];

/** The layout shown until the user picks another: the last 12 months, ending today. */
export const DEFAULT_MODE: Mode = "rolling";

export const PALETTES = [
  { id: "pine", zh: "松绿", en: "Pine" },
  { id: "amber", zh: "暖橙", en: "Amber" },
  { id: "lake", zh: "湖蓝", en: "Lake" },
  { id: "iris", zh: "靛紫", en: "Iris" },
  { id: "rose", zh: "玫红", en: "Rose" },
  { id: "graphite", zh: "石墨", en: "Graphite" },
] as const;

export type PaletteId = (typeof PALETTES)[number]["id"];

export const PALETTE_IDS: readonly PaletteId[] = PALETTES.map((p) => p.id);

/** Matches NextTodo's own green, quiet and familiar. */
export const DEFAULT_PALETTE: PaletteId = "pine";

/** The four steps of every palette, a light and a dark set. Kept here rather than in CSS so the
 * stylesheet uses nothing but the theme's variables, and the card can switch sets with the theme. */
export const PALETTE_COLORS: Record<PaletteId, { light: [string, string, string, string]; dark: [string, string, string, string] }> = {
  pine: {
    light: ["#acd9c0", "#5ebd90", "#469f78", "#1f7a58"],
    dark: ["#295342", "#35725a", "#4d9f7b", "#78d1a5"],
  },
  amber: {
    light: ["#ffc396", "#ff8e40", "#f45f08", "#c64f16"],
    dark: ["#6f4020", "#995726", "#c97430", "#f79c58"],
  },
  lake: {
    light: ["#b3d3f1", "#73b1e7", "#4594d7", "#2a72b8"],
    dark: ["#254f73", "#2f6b9b", "#408dc5", "#70b7ec"],
  },
  iris: {
    light: ["#d3c8f5", "#b5a0ed", "#927ade", "#6247bd"],
    dark: ["#4f408b", "#6e5aad", "#8e7cc6", "#ad97ea"],
  },
  rose: {
    light: ["#f8c0d3", "#f08db0", "#e16592", "#c03c6d"],
    dark: ["#773552", "#a4486c", "#c26c91", "#ea8eb0"],
  },
  graphite: {
    light: ["#c9d0cc", "#a3aea8", "#78847e", "#3d4a44"],
    dark: ["#46534d", "#62706a", "#8f9d96", "#c2cfc8"],
  },
};

/** Writes the four steps of `palette` onto `el` as `--p1`…`--p4`, for the light or dark set. */
export function applyPalette(el: HTMLElement, palette: PaletteId, dark: boolean): void {
  const steps = PALETTE_COLORS[palette][dark ? "dark" : "light"];
  el.style.setProperty("--p1", steps[0]);
  el.style.setProperty("--p2", steps[1]);
  el.style.setProperty("--p3", steps[2]);
  el.style.setProperty("--p4", steps[3]);
}

/* ---------- Dates (local, never UTC-shifted) ---------- */

export function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function ymd(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addDays(date: Date, n: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

/** Monday of the week a day falls in (weeks start on Monday, as Chinese calendars do). */
function mondayOf(date: Date): Date {
  return addDays(date, -((date.getDay() + 6) % 7));
}

function daysBetween(from: string, to: string): number {
  const a = parseDay(from);
  const b = parseDay(to);
  return Math.round(
    (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000,
  );
}

/* ---------- Years ---------- */

/** Years worth offering in the calendar-year layout: this year, plus any earlier year with a
 * completion on record, newest first. */
export function yearsOf(counts: Map<string, number>, today: string): number[] {
  const years = new Set<number>([Number(today.slice(0, 4))]);
  for (const [day, n] of counts) {
    if (n > 0) years.add(Number(day.slice(0, 4)));
  }
  return [...years].sort((a, b) => b - a);
}

/* ---------- Intensity ---------- */

/** Fixed buckets: 1, 2–3, 4–5, 6+. Stable from day to day, unlike quantile scales. */
export function levelOf(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

/* ---------- The grid ---------- */

export interface DayCell {
  date: string;
  count: number;
  level: number;
  future: boolean;
  out: boolean;
  today: boolean;
}

export interface Grid {
  weeks: DayCell[][];
  labels: Array<{ col: number; month: number }>;
  total: number;
  activeDays: number;
  streak: number;
}

/**
 * rolling: 53 columns ending with the week of `today`; days after today are left out.
 * year:     the calendar year `year`, padded to whole weeks; days outside the year are left out
 *           and days after today are drawn faintly (future).
 */
export function buildGrid(mode: Mode, year: number, counts: Map<string, number>, today: string): Grid {
  const end = parseDay(today);
  let start: Date;
  let cols: number;

  if (mode === "rolling") {
    start = addDays(mondayOf(end), -52 * 7);
    cols = 53;
  } else {
    const first = new Date(year, 0, 1);
    const last = new Date(year, 11, 31);
    start = mondayOf(first);
    cols = Math.round(daysBetween(ymd(start), ymd(mondayOf(last))) / 7) + 1;
  }

  const weeks: DayCell[][] = [];
  const labels: Array<{ col: number; month: number }> = [];
  let total = 0;
  let activeDays = 0;

  for (let c = 0; c < cols; c++) {
    const week: DayCell[] = [];
    for (let r = 0; r < 7; r++) {
      const d = addDays(start, c * 7 + r);
      const day = ymd(d);
      let out = false;
      let future = false;
      if (mode === "year") {
        if (d.getFullYear() !== year) out = true;
        else if (day > today) future = true;
      } else if (day > today) {
        out = true;
      }
      const count = out || future ? 0 : (counts.get(day) ?? 0);
      if (!out && !future) {
        total += count;
        if (count > 0) activeDays++;
      }
      week.push({ date: day, count, level: levelOf(count), future, out, today: day === today });
      if (!out && d.getDate() === 1) labels.push({ col: c, month: d.getMonth() });
    }
    weeks.push(week);
  }

  let streak = 0;
  if (mode === "rolling") {
    let d = end;
    if ((counts.get(ymd(d)) ?? 0) === 0) d = addDays(d, -1);
    while (ymd(d) >= ymd(start) && (counts.get(ymd(d)) ?? 0) > 0) {
      streak++;
      d = addDays(d, -1);
    }
  }

  return { weeks, labels, total, activeDays, streak };
}
