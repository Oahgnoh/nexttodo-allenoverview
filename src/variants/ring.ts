// B · Ring focus: a ring on the left answers "how much of today is done" at a glance — green for
// what was finished, amber for what is still due — with the rate in its centre. The four numbers
// sit beside it, 2 × 2 on a narrow panel and in one row divided by hairlines when wide.

import { h } from "../dom";
import type { Copy } from "../strings";
import type { Summary } from "../summary";
import { ORDER, root, silent, statCell } from "./parts";

const NS = "http://www.w3.org/2000/svg";
const RADIUS = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const STROKE = 6.4;
/** Length left between the two arcs so their round caps never touch. */
const GAP = 8;
/** The shortest arc still drawn when a segment is tiny; its round caps make it a visible dot. */
const MIN_ARC = 0.5;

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

  if (s.hasPlan) {
    const arc = (cls: string, startFrac: number, len: number): void => {
      const node = circle(`ring-arc ${cls}`);
      node.setAttribute("stroke-linecap", "round");
      node.setAttribute("stroke-dasharray", `${len} ${CIRCUMFERENCE - len}`);
      node.setAttribute("stroke-dashoffset", String(-CIRCUMFERENCE * startFrac));
      node.setAttribute("transform", "rotate(-90 32 32)");
      svg.append(node);
    };
    const doneFrac = s.doneToday / s.plan;
    if (s.doneToday > 0 && s.today > 0) {
      const doneLen = doneFrac * CIRCUMFERENCE;
      const todayLen = (1 - doneFrac) * CIRCUMFERENCE;
      // Each arc gives up half the gap at both ends; round caps reach 3.2 px into it. A segment
      // shorter than the full gap narrows the gap instead, so both lengths stay positive: a
      // negative dash length is ignored and the arc would cover the whole ring.
      const gap = Math.max(0, Math.min(GAP, Math.min(doneLen, todayLen) - MIN_ARC));
      const half = gap / 2 / CIRCUMFERENCE;
      // The longer arc goes underneath, so a sliver's dot stays visible when the gap is narrowed
      // below the round caps' reach.
      if (doneLen <= todayLen) {
        arc("ring-today", doneFrac + half, todayLen - gap);
        arc("ring-done", half, doneLen - gap);
      } else {
        arc("ring-done", half, doneLen - gap);
        arc("ring-today", doneFrac + half, todayLen - gap);
      }
    } else if (s.doneToday > 0) {
      arc("ring-done", 0, CIRCUMFERENCE - 0.02);
    } else {
      arc("ring-today", 0, CIRCUMFERENCE - 0.02);
    }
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
