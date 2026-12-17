// What the three styles share: the order the four numbers are shown in, the card frame, the
// numerals, and one bar for today whose two segments are what is done and what is still to do.

import { h } from "../dom";
import type { Copy, Key } from "../strings";
import type { Summary } from "../summary";

/** Today's four numbers, in the order the strip shows them: overdue first, then today's to-do,
 * what was finished today, and today's total. */
export const ORDER: readonly Key[] = ["overdue", "today", "done", "plan"];

/** The colour tone each dimension takes: overdue red, today amber, done green, plan neutral. */
export const TONE: Record<Key, string> = {
  overdue: "overdue",
  today: "today",
  done: "done",
  plan: "planned",
};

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

export type StyleName = "ledger" | "headline" | "line";

/** The root every style shares: a container for `cqw` sizing, marked with the style and the density. */
export function root(s: Summary, c: Copy, style: StyleName, wide: boolean): HTMLElement {
  const largest = Math.max(s.overdue, s.today, s.doneToday, s.plan);
  const el = h("div", `nv nv-${style}${wide ? " is-wide" : ""}${largest >= TIGHT_FROM ? " is-tight" : ""}`);
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", c.region);
  return el;
}

/** One bar for today: done today (green) and still due today (amber), each a share of today's
 * total, so a full bar means today is finished. Overdue is not part of it — it keeps its own
 * column. The rate beside it is the one piece of the bar a screen reader hears. */
export function barRow(s: Summary, c: Copy, wide: boolean): HTMLElement {
  const row = h("div", "nv-progress");
  const bar = h("div", "nv-bar");
  bar.setAttribute("aria-hidden", "true");
  if (s.hasPlan) {
    const segs: Array<[string, number]> = [
      ["done", s.doneToday],
      ["today", s.today],
    ];
    for (const [name, value] of segs) {
      if (value <= 0) continue;
      const seg = h("i", `nv-seg nv-seg-${name}`);
      seg.style.flexGrow = String(value);
      bar.append(seg);
    }
  }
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

/** Keeps the drawing inside a cell out of the reading: the cell speaks its own label once. */
export function silent(...parts: HTMLElement[]): void {
  for (const part of parts) part.setAttribute("aria-hidden", "true");
}
