// A · Refined ledger: four equal columns for today's numbers, big title-style numerals, hairlines
// between them and one bar underneath showing what is done and what is still due today, with
// today's completion rate beside it. The calm default.

import { h } from "../dom";
import type { Copy, Key } from "../strings";
import type { Summary } from "../summary";
import { barRow, figure, ORDER, root, silent, TONE, valueOf } from "./parts";

function cell(key: Key, s: Summary, c: Copy): HTMLElement {
  const value = valueOf(s, key);
  const spoken = c.spoken(key, value);
  const el = h("div", `ledger-cell tone-${TONE[key]}${value === 0 ? " is-zero" : ""}`);
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", spoken);
  el.title = spoken;

  const head = h(
    "div",
    "ledger-head",
    h("i", "nv-dot"),
    h("span", "nv-label", c.labels[key]),
    h("span", "nv-cap", c.caption(s, key)),
  );
  const fig = figure(value, c, "", true);
  silent(head, fig);
  el.append(head, fig);
  return el;
}

export function renderLedger(s: Summary, c: Copy, wide: boolean): HTMLElement {
  const el = root(s, c, "ledger", wide);
  const grid = h("div", "ledger-grid");
  for (const key of ORDER) grid.append(cell(key, s, c));
  el.append(h("div", "nv-card", grid, barRow(s, c, wide)));
  return el;
}
