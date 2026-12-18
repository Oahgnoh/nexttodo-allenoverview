// What the three styles share: the order the four numbers are shown in, the card frame, one
// number's cell, the fixed overview colours, and one bar for today whose two segments are what
// is done and what is still to do.

import { h } from "../dom";
import type { Style } from "../prefs";
import type { Copy, Key } from "../strings";
import type { Summary } from "../summary";

/** Today's four numbers, in the order the strip shows them: overdue first, then today's to-do,
 * what was finished today, and today's total. */
export const ORDER: readonly Key[] = ["overdue", "today", "done", "plan"];

/** The number behind one of the four keys. */
export function valueOf(s: Summary, key: Key): number {
  switch (key) {
    case "overdue":
      return s.overdue;
    case "today":
      return s.today;
    case "done":
      return s.doneToday;
    case "plan":
      return s.plan;
  }
}

/** Values with four or more digits get tighter numerals (and lose the unit) on narrow panels. */
export const TIGHT_FROM = 1000;

/** One tone's deep colour for numerals and, for the tinted tiles, its wash. */
export interface ToneColors {
  deep: string;
  wash: string;
}

export interface OverviewColors {
  overdue: ToneColors;
  today: ToneColors;
  done: ToneColors;
  plan: ToneColors;
  zeroWash: string;
  track: string;
  barToday: string;
  /** Bright end of the done tone: the bar and masthead line fill (a gradient), the ring's stroke
   * (solid — SVG strokes take no gradients). */
  doneFill: string;
  doneStroke: string;
}

/** The fixed four-colour set of the overview strip, light and dark. Kept in script and written as
 * inline variables, like the heatmap palettes, so the stylesheet itself only names roles. Berry
 * red / tangerine / emerald / violet: every deep-on-wash pair clears 4.5:1, and every deep on the
 * card clears 5:1. Done's fills sit a step brighter than its text (`doneFill`, `doneStroke`). */
export const OVERVIEW_COLORS: Record<"light" | "dark", OverviewColors> = {
  light: {
    overdue: { deep: "#be123c", wash: "#ffe4e9" },
    today: { deep: "#c2410c", wash: "#fff0e0" },
    done: { deep: "#047857", wash: "#d1fae5" },
    plan: { deep: "#6d28d9", wash: "#ede9fe" },
    zeroWash: "#f1f2f8",
    track: "#eef0f6",
    barToday: "#ea580c",
    doneFill: "linear-gradient(90deg, #10b981, #34d399)",
    doneStroke: "#10b981",
  },
  dark: {
    overdue: { deep: "#fda4af", wash: "#451a24" },
    today: { deep: "#fdba74", wash: "#432612" },
    done: { deep: "#6ee7b7", wash: "#064e3b" },
    plan: { deep: "#c4b5fd", wash: "#2c1b5c" },
    zeroWash: "#262a38",
    track: "#2b3040",
    barToday: "#fb923c",
    doneFill: "linear-gradient(90deg, #34d399, #6ee7b7)",
    doneStroke: "#34d399",
  },
};

/** Writes the four tones, the zero wash, the track, the done fill and the bar's today segment onto
 * the strip. */
export function applyOverviewColors(el: HTMLElement, dark: boolean): void {
  const colors = dark ? OVERVIEW_COLORS.dark : OVERVIEW_COLORS.light;
  const set = (name: string, value: string): void => el.style.setProperty(name, value);
  for (const key of ORDER) {
    set(`--ov-${key}`, colors[key].deep);
    set(`--ov-${key}-wash`, colors[key].wash);
  }
  set("--ov-zero-wash", colors.zeroWash);
  set("--ov-track", colors.track);
  set("--ov-bar-today", colors.barToday);
  set("--ov-done-fill", colors.doneFill);
  set("--ov-done-stroke", colors.doneStroke);
}

/** The root every style shares: a container for `cqw` sizing, marked with the style, the density
 * and whether the compact "simple" layout is on. */
export function root(
  s: Summary,
  c: Copy,
  style: Style,
  wide: boolean,
  dark: boolean,
  simple = false,
): HTMLElement {
  const largest = Math.max(s.overdue, s.today, s.doneToday, s.plan);
  const el = h(
    "div",
    `nv nv-${style}${wide ? " is-wide" : ""}${largest >= TIGHT_FROM ? " is-tight" : ""}${simple ? " is-simple" : ""}`,
  );
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", c.region);
  applyOverviewColors(el, dark);
  return el;
}

/** The segments of a bar or line for today: done today (green) and still due today (amber), each
 * sized by its share of today's total. Overdue is not part of it. */
export function barSegments(s: Summary): HTMLElement[] {
  if (!s.hasPlan) return [];
  const segs: Array<[string, number]> = [
    ["done", s.doneToday],
    ["today", s.today],
  ];
  const parts: HTMLElement[] = [];
  for (const [name, value] of segs) {
    if (value <= 0) continue;
    const seg = h("i", `nv-seg nv-seg-${name}`);
    seg.style.flexGrow = String(value);
    parts.push(seg);
  }
  return parts;
}

/** One bar for today with today's rate beside it: the one piece of the bar a screen reader hears. */
export function barRow(s: Summary, c: Copy, wide: boolean): HTMLElement {
  const row = h("div", "nv-progress");
  const bar = h("div", "nv-bar");
  bar.setAttribute("aria-hidden", "true");
  bar.append(...barSegments(s));
  const rate = c.progress(s);
  const pct = h("span", `nv-pct${!s.hasPlan || s.pct === 0 ? " is-muted" : ""}`, c.pct(s, wide));
  pct.title = rate;
  pct.setAttribute("aria-label", rate);
  row.append(bar, pct);
  return row;
}

/** A number with its unit; a compact 万 / K value already says what it counts, so it drops the unit. */
export function figure(value: number, c: Copy, numClass: string, withUnit: boolean): HTMLElement {
  const fig = c.figure(value);
  const box = h("div", "nv-figure", h("span", numClass ? `nv-num ${numClass}` : "nv-num", fig.text));
  if (withUnit && c.unit && !fig.compact) box.append(h("span", "nv-unit", c.unit));
  return box;
}

/** Classes one style uses for one of the four numbers. */
interface CellClasses {
  cell: string;
  head: string;
  label: string;
  cap: string;
  num: string;
  fig: string;
}

const CELLS: Record<Style, CellClasses> = {
  tiles: { cell: "tile", head: "tile-head", label: "tile-lab", cap: "tile-cap", num: "tile-num", fig: "tile-fig" },
  ring: { cell: "ring-cell", head: "ring-head", label: "ring-name", cap: "ring-cap", num: "ring-num", fig: "ring-fig" },
  masthead: { cell: "mast-stat", head: "mast-head", label: "mast-name", cap: "mast-cap", num: "mast-num", fig: "mast-fig" },
};

/** One of the four numbers: label and caption above, the coloured numeral below. The cell speaks
 * its own label once and keeps the drawing inside out of the reading. */
export function statCell(style: Style, key: Key, s: Summary, c: Copy): HTMLElement {
  const cls = CELLS[style];
  const value = valueOf(s, key);
  const spoken = c.spoken(key, value);
  const el = h("div", `${cls.cell} t-${key}${value === 0 ? " is-zero" : ""}`);
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", spoken);
  el.title = spoken;

  const head = h(
    "div",
    cls.head,
    h("span", cls.label, c.labels[key]),
    h("span", cls.cap, c.caption(s, key)),
  );
  const fig = figure(value, c, cls.num, true);
  fig.classList.add(cls.fig);
  silent(head, fig);
  el.append(head, fig);
  return el;
}

/** Keeps the drawing inside a cell out of the reading: the cell speaks its own label once. */
export function silent(...parts: HTMLElement[]): void {
  for (const part of parts) part.setAttribute("aria-hidden", "true");
}
