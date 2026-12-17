// What the three styles share: the order that matches the list under the strip, the card frame,
// the numerals, and one composition bar whose segments are shares of every task.

import { h } from "../dom";
import type { Copy, Key } from "../strings";
import type { Summary } from "../summary";

/** Order matches the list below the strip: overdue first, then today, planned, done. */
export const ORDER: readonly Key[] = ["overdue", "today", "planned", "done"];

/** Values with four or more digits get tighter numerals (and lose the unit) on narrow panels. */
export const TIGHT_FROM = 1000;

export type StyleName = "ledger" | "headline" | "line";

/** The root every style shares: a container for `cqw` sizing, marked with the style and the density. */
export function root(s: Summary, c: Copy, style: StyleName, wide: boolean): HTMLElement {
  const largest = Math.max(s.today, s.planned, s.overdue, s.done);
  const el = h("div", `nv nv-${style}${wide ? " is-wide" : ""}${largest >= TIGHT_FROM ? " is-tight" : ""}`);
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", c.region);
  return el;
}

/** One bar for the whole list: done, overdue, today and the rest of planned, each out of total.
 * The segments add up to 100%, so a full bar means a finished list. The rate beside it is the
 * one piece of the bar a screen reader hears. */
export function barRow(s: Summary, c: Copy, wide: boolean): HTMLElement {
  const row = h("div", "nv-progress");
  const bar = h("div", "nv-bar");
  bar.setAttribute("aria-hidden", "true");
  if (s.total > 0) {
    const other = Math.max(0, s.planned - s.today - s.overdue);
    const segs: Array<[string, number]> = [
      ["done", s.done],
      ["overdue", s.overdue],
      ["today", s.today],
      ["other", other],
    ];
    for (const [name, value] of segs) {
      if (value <= 0) continue;
      const seg = h("i", `nv-seg nv-seg-${name}`);
      seg.style.flexGrow = String(value);
      bar.append(seg);
    }
  }
  const rate = c.progress(s);
  const pct = h("span", `nv-pct${s.total === 0 || s.pct === 0 ? " is-muted" : ""}`, c.pct(s, wide));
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
