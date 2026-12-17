import { h } from "../dom";
import type { Copy } from "../strings";
import { KEYS } from "../strings";
import type { Summary } from "../summary";

/** Values with four or more digits get tighter numerals (and lose the unit) on narrow panels. */
const TIGHT_FROM = 1000;

/** Ledger strip: four columns divided by hairlines, big title-style numerals and a thin bar
 * showing each number against the largest. Captions appear when the panel is wide. */
export function renderStrip(s: Summary, c: Copy, wide: boolean): HTMLElement {
  const largest = Math.max(s.today, s.planned, s.overdue, s.done);
  const root = h("div", `nv nv-strip${wide ? " is-wide" : ""}${largest >= TIGHT_FROM ? " is-tight" : ""}`);
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", c.region);

  const surface = h("div", "strip-card");
  const strip = h("div", "strip");
  const peak = Math.max(largest, 1);

  for (const key of KEYS) {
    const value = s[key];
    const spoken = c.spoken(key, value);
    const cell = h("div", `strip-cell tone-${key}${value === 0 ? " is-zero" : ""}`);
    cell.setAttribute("role", "group");
    cell.setAttribute("aria-label", spoken);
    cell.title = spoken;

    const head = h(
      "div",
      "strip-head",
      h("i", "strip-dot"),
      h("span", "strip-label", c.labels[key]),
      h("span", "strip-cap", c.caption(s, key)),
    );

    const fig = c.figure(value);
    const figure = h("div", "strip-figure", h("span", "strip-num", fig.text));
    // A compact number (1.2万 / 12K) already says what it counts; the exact figure is in the label.
    if (c.unit && !fig.compact) figure.append(h("span", "strip-unit", c.unit));

    const fill = h("i", "strip-fill");
    fill.style.width = value > 0 ? `${Math.min(100, Math.max(10, Math.round((value / peak) * 100)))}%` : "0%";
    const bar = h("div", "strip-bar", fill);

    // The cells carry the whole story in their labels; the drawing inside stays out of the reading.
    for (const part of [head, figure, bar]) part.setAttribute("aria-hidden", "true");

    cell.append(head, figure, bar);
    strip.append(cell);
  }

  surface.append(strip);
  root.append(surface);
  return root;
}
