// The three styles the settings page offers, and the one entry the panel and the preview call.

import type { Style } from "../prefs";
import type { Copy } from "../strings";
import type { Summary } from "../summary";
import { renderHeadline } from "./headline";
import { renderLedger } from "./ledger";
import { renderLine } from "./line";

export function renderStyle(style: Style, s: Summary, c: Copy, wide: boolean): HTMLElement {
  switch (style) {
    case "headline":
      return renderHeadline(s, c, wide);
    case "line":
      return renderLine(s, c, wide);
    default:
      return renderLedger(s, c, wide);
  }
}
