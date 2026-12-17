// A · Tinted tiles: four soft tinted tiles for today's numbers, each numeral in its tone's deep
// colour, and one bar underneath showing what is done and what is still due today, with today's
// completion rate beside it. The calm default, closest to the heatmap's colour language.

import { h } from "../dom";
import type { Copy, Key } from "../strings";
import type { Summary } from "../summary";
import { barRow, figure, ORDER, root, silent, valueOf } from "./parts";

function tile(key: Key, s: Summary, c: Copy): HTMLElement {
  const value = valueOf(s, key);
  const spoken = c.spoken(key, value);
  const el = h("div", `tile t-${key}${value === 0 ? " is-zero" : ""}`);
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", spoken);
  el.title = spoken;

  const head = h(
    "div",
    "tile-head",
    h("span", "tile-lab", c.labels[key]),
    h("span", "tile-cap", c.caption(s, key)),
  );
  const fig = figure(value, c, "tile-num", true);
  fig.classList.add("tile-fig");
  silent(head, fig);
  el.append(head, fig);
  return el;
}

export function renderTiles(s: Summary, c: Copy, wide: boolean, dark: boolean): HTMLElement {
  const el = root(s, c, "tiles", wide, dark);
  const grid = h("div", "tiles-grid");
  for (const key of ORDER) grid.append(tile(key, s, c));
  el.append(h("div", "nv-card", grid, barRow(s, c, wide)));
  return el;
}
