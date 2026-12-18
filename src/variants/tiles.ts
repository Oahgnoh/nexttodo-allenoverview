// A · Tinted tiles: four soft tinted tiles for today's numbers, each numeral in its tone's deep
// colour, and one bar underneath — green for what is done today, the grey track for the rest —
// with today's completion rate beside it. The calm default, closest to the heatmap's colour
// language.

import { h } from "../dom";
import type { Copy } from "../strings";
import type { Summary } from "../summary";
import { barRow, ORDER, root, statCell } from "./parts";

export function renderTiles(s: Summary, c: Copy, wide: boolean, dark: boolean, simple = false): HTMLElement {
  const el = root(s, c, "tiles", wide, dark, simple);
  const grid = h("div", "tiles-grid");
  for (const key of ORDER) grid.append(statCell("tiles", key, s, c));
  el.append(h("div", "nv-card", grid, ...(simple ? [] : [barRow(s, c, wide)])));
  return el;
}
