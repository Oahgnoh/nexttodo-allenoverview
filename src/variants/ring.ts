// B · Ring focus: a ring on the left answers "how much of today is done" at a glance — green for
// what was finished, the grey track for the rest — with the rate in its centre. The four numbers
// sit beside it, 2 × 2 on a narrow panel and in one row divided by hairlines when wide.

import { h } from "../dom";
import type { Copy } from "../strings";
import type { Summary } from "../summary";
import { ORDER, root, silent, statCell } from "./parts";

const NS = "http://www.w3.org/2000/svg";
const RADIUS = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const STROKE = 6.4;
/** The shortest arc still drawn when the rate is tiny; its round caps make it a visible dot. */
const MIN_ARC = 0.5;
/** Drawn in place of the full circumference at 100%: a dash array equal to the circumference
 * drops the arc (SVG bug). */
const FULL = CIRCUMFERENCE - 0.02;

function ring(s: Summary, c: Copy): HTMLElement {
  const wrap = h("div", "ring");
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("aria-hidden", "true");

  const circle = (cls: string): SVGCircleElement => {
    const node = document.createElementNS(NS, "circle");
    node.setAttribute("cx", "32");
    node.setAttribute("cy", "32");
    node.setAttribute("r", String(RADIUS));
    node.setAttribute("fill", "none");
    node.setAttribute("class", cls);
    node.setAttribute("stroke-width", String(STROKE));
    return node;
  };

  svg.append(circle("ring-track"));

  if (s.hasPlan && s.doneToday > 0) {
    const node = circle("ring-arc ring-done");
    node.setAttribute("stroke-linecap", "round");
    const doneFrac = s.doneToday / s.plan;
    const len = doneFrac >= 1 ? FULL : Math.max(MIN_ARC, doneFrac * CIRCUMFERENCE);
    node.setAttribute("stroke-dasharray", `${len} ${CIRCUMFERENCE - len}`);
    node.setAttribute("transform", "rotate(-90 32 32)");
    svg.append(node);
  }

  const muted = !s.hasPlan || s.pct === 0;
  const center = h("div", `ring-center${muted ? " is-muted" : ""}`, c.pct(s, false));
  wrap.append(svg, center);
  return wrap;
}

export function renderRing(s: Summary, c: Copy, wide: boolean, dark: boolean, simple = false): HTMLElement {
  const el = root(s, c, "ring", wide, dark, simple);

  const grid = h("div", "ring-grid");
  for (const key of ORDER) grid.append(statCell("ring", key, s, c));

  if (simple) {
    // Compact: the 2 × 2 numbers only — the ring and its rate go away.
    el.append(h("div", "nv-card", h("div", "ring-body", grid)));
    return el;
  }

  const drawing = ring(s, c);
  const caption = h("span", "ring-caption", c.ringLabel(s));
  silent(drawing, caption);
  const spokenRate = c.progress(s);
  const col = h("div", "ring-col", drawing, caption);
  col.setAttribute("role", "group");
  col.setAttribute("aria-label", spokenRate);
  col.title = spokenRate;

  el.append(h("div", "nv-card", h("div", "ring-body", col, grid)));
  return el;
}
