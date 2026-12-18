// The three styles the settings page offers, and the one entry the panel and the preview call.

import type { Style } from "../prefs";
import type { Copy } from "../strings";
import type { Summary } from "../summary";
import { renderMasthead } from "./masthead";
import { renderRing } from "./ring";
import { renderTiles } from "./tiles";

export function renderStyle(
  style: Style,
  s: Summary,
  c: Copy,
  wide: boolean,
  dark: boolean,
  simple = false,
): HTMLElement {
  switch (style) {
    case "ring":
      return renderRing(s, c, wide, dark, simple);
    case "masthead":
      return renderMasthead(s, c, wide, dark, simple);
    default:
      return renderTiles(s, c, wide, dark, simple);
  }
}
