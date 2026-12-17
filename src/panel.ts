// Top of 接下来: today, planned (not done), overdue and done as one strip, in the style chosen in
// the plugin's settings page (ledger by default, or the headline / one-line styles).
import "./styles/base.css";
import "./styles/overview.css";
import type { Data } from "@nexttodo/plugin";
import { DEFAULT_STYLE, readStyle, type Style } from "./prefs";
import { dayOf, summarize, type Summary } from "./summary";
import { copy } from "./strings";
import { renderStyle } from "./variants";

/** Strip width from which captions sit beside the labels and the cells get roomier. */
const WIDE_AT = 700;

const mount = document.querySelector<HTMLElement>("#overview")!;
let summary: Summary | null = null;
let style: Style = DEFAULT_STYLE;
let wide = false;
let drawnDay = "";
let drawnKey = "";

function draw() {
  if (!summary) return;
  const c = copy(nt.context.language);
  // Data arrives often (every sync, every ticked task) and the style can change in settings;
  // redraw only when what is shown would change.
  const key = `${style}|${c.lang}|${wide}|${summary.today},${summary.planned},${summary.overdue},${summary.done},${summary.doneToday},${summary.pct}`;
  if (key === drawnKey) return;
  drawnKey = key;
  mount.replaceChildren(renderStyle(style, summary, c, wide));
}

function apply(data: Data, nextStyle: Style) {
  drawnDay = dayOf(new Date());
  summary = summarize(data, drawnDay);
  style = nextStyle;
  draw();
}

/** Only the latest request counts: an answer overtaken by a newer one is dropped. */
let latest = 0;
async function load() {
  const ticket = ++latest;
  try {
    const [data, nextStyle] = await Promise.all([nt.data(), readStyle()]);
    if (ticket !== latest) return;
    apply(data, nextStyle);
  } catch (error) {
    if (ticket !== latest) return;
    // Without read there is nothing to show; leave the panel empty rather than break Next.
    if ((error as { code?: string }).code !== "forbidden") console.error(error);
  }
  scheduleMidnight();
}

/** The style may have been changed in settings while this panel stayed on screen: pick it up
 * whenever the panel is looked at again. */
async function syncStyle() {
  const nextStyle = await readStyle();
  if (nextStyle === style) return;
  style = nextStyle;
  draw();
}

/** Today moves on with no data changing, so `data` never comes: draw again at midnight. */
let midnight = 0;
function scheduleMidnight() {
  clearTimeout(midnight);
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  midnight = window.setTimeout(() => void load(), Math.max(1000, next - now.getTime()));
}

/** Works the numbers out again if the calendar day moved on while the panel slept or was hidden. */
function refresh() {
  if (!drawnDay || drawnDay !== dayOf(new Date())) {
    void load();
    return;
  }
  void syncStyle();
  draw();
}

/** The wide layout follows the strip's own width, not the window's: a wide window can still hold a
 * narrow column for Next. */
new ResizeObserver(() => {
  const next = mount.clientWidth >= WIDE_AT;
  if (next === wide) return;
  wide = next;
  draw();
}).observe(mount);

nt.on("data", () => {
  // The day may have turned while the app slept, so a change always works the numbers out again;
  // this also re-reads the style, in case the settings page wrote one.
  void load();
});
nt.on("context", refresh);
// Timers can be throttled or missed across sleep: catch up as soon as the panel is seen or focused again.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
window.addEventListener("focus", refresh);

void load();
