// C · Masthead: today's completion rate as a big masthead — 60% beside "3 / 5 done today" — over a
// full-width progress line that doubles as the divider, then four tinted numerals. On a wide panel
// the rate sits at the left, the four numbers in one row on the right, and the line runs underneath.

import { h } from "../dom";
import type { Copy, Key } from "../strings";
import type { Summary } from "../summary";
import { figure, ORDER, root, silent, valueOf } from "./parts";

function rule(s: Summary): HTMLElement {
  const bar = h("div", "mast-bar");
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
  return bar;
}

function stat(key: Key, s: Summary, c: Copy): HTMLElement {
  const value = valueOf(s, key);
  const spoken = c.spoken(key, value);
  const el = h("div", `mast-stat t-${key}${value === 0 ? " is-zero" : ""}`);
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", spoken);
  el.title = spoken;

  const head = h(
    "div",
    "mast-head",
    h("span", "mast-name", c.labels[key]),
    h("span", "mast-cap", c.caption(s, key)),
  );
  const fig = figure(value, c, "mast-num", true);
  fig.classList.add("mast-fig");
  silent(head, fig);
  el.append(head, fig);
  return el;
}

export function renderMasthead(s: Summary, c: Copy, wide: boolean, dark: boolean): HTMLElement {
  const el = root(s, c, "masthead", wide, dark);

  const muted = !s.hasPlan || s.pct === 0;
  const rate = h("div", `mast-rate${muted ? " is-muted" : ""}`);
  if (s.hasPlan) rate.append(h("b", undefined, String(s.pct)), h("i", undefined, "%"));
  else rate.append(h("b", undefined, "—"));

  const meta = h(
    "div",
    "mast-meta",
    h("span", "mast-kicker", c.rateName),
    h("span", "mast-sub", c.rateSub(s)),
  );
  silent(rate, meta);
  const spokenRate = c.progress(s);
  const top = h("div", "mast-top", rate, meta);
  top.setAttribute("role", "group");
  top.setAttribute("aria-label", spokenRate);
  top.title = spokenRate;

  const stats = h("div", "mast-stats");
  for (const key of ORDER) stats.append(stat(key, s, c));

  el.append(h("div", "nv-card", top, rule(s), stats));
  return el;
}
