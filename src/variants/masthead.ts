// C · Masthead: today's completion rate as a big masthead — 60% beside "3 / 5 done today" — over a
// full-width progress line that doubles as the divider, then four tinted numerals. On a wide panel
// the rate sits at the left, the four numbers in one row on the right, and the line runs underneath.

import { h } from "../dom";
import type { Copy } from "../strings";
import type { Summary } from "../summary";
import { barSegments, ORDER, root, silent, statCell } from "./parts";

function rule(s: Summary): HTMLElement {
  const bar = h("div", "mast-bar");
  bar.setAttribute("aria-hidden", "true");
  bar.append(...barSegments(s));
  return bar;
}

export function renderMasthead(s: Summary, c: Copy, wide: boolean, dark: boolean, simple = false): HTMLElement {
  const el = root(s, c, "masthead", wide, dark, simple);

  const stats = h("div", "mast-stats");
  for (const key of ORDER) stats.append(statCell("masthead", key, s, c));

  if (simple) {
    // Compact: the four columns only — the masthead rate and the progress line go away.
    el.append(h("div", "nv-card", stats));
    return el;
  }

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

  el.append(h("div", "nv-card", top, rule(s), stats));
  return el;
}
