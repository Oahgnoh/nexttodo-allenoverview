// C · Compact line: label and number share one baseline in each of four columns, about 19 px
// shorter than the ledger. Same bar and rate underneath. From three digits on, a narrow panel has
// no room for label and number side by side: the label steps above the number for that state.

import { h } from "../dom";
import type { Copy } from "../strings";
import type { Summary } from "../summary";
import { barRow, ORDER, root, silent, TONE, valueOf } from "./parts";

export function renderLine(s: Summary, c: Copy, wide: boolean): HTMLElement {
  const el = root(s, c, "line", wide);
  // Three digits and up need the room of a column of their own on a narrow panel.
  if (Math.max(s.overdue, s.today, s.doneToday, s.plan) >= 100) el.classList.add("is-dense");
  const row = h("div", "line-row");
  for (const key of ORDER) {
    const value = valueOf(s, key);
    const spoken = c.spoken(key, value);
    const cell = h("div", `line-cell tone-${TONE[key]}${value === 0 ? " is-zero" : ""}`);
    cell.setAttribute("role", "group");
    cell.setAttribute("aria-label", spoken);
    cell.title = spoken;

    const id = h("span", "line-id", h("i", "nv-dot"), h("span", "nv-label", c.labels[key]));
    const num = h("span", "nv-num line-num", c.figure(value).text);
    const cap = h("span", "line-cap nv-cap", c.caption(s, key));
    silent(id, num, cap);
    cell.append(id, num, cap);
    row.append(cell);
  }

  el.append(h("div", "nv-card", row, barRow(s, c, wide)));
  return el;
}
