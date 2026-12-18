// Top of 接下来: the overview strip and the completion heatmap, each of which can be switched off
// in the plugin's settings page. The strip comes in three styles; the heatmap in two layouts and
// six palettes. Both read the user's own tasks and draw nothing else.
import "./styles/base.css";
import "./styles/overview.css";
import "./styles/heatmap.css";
import type { Data } from "@nexttodo/plugin";
import { renderCards, viewKey } from "./cards";
import { dayOf } from "./dates";
import { yearsOf } from "./heat";
import { bindHeatTooltip, chooseYear } from "./heatmap";
import { DEFAULT_PREFS, readPrefs, type Prefs } from "./prefs";
import { analyze, countsSignature, type Summary } from "./summary";
import { within } from "./within";

/** Strip width from which captions sit beside the labels and the cells get roomier. */
const WIDE_AT = 700;

/** How long the host gets to answer `nt.data()` before the panel asks again. */
const ANSWER_MS = 10000;

const mount = document.querySelector<HTMLElement>("#cards")!;
// The desktop menu-bar mini window hosts the same cards under the `tray` panel id: draw them a
// little tighter so both fit the small window without scrolling.
if (nt.context.id === "tray") mount.classList.add("is-tray");
let summary: Summary | null = null;
let counts: Map<string, number> = new Map();
let countsKey = "";
let years: number[] = [];
let prefs: Prefs = DEFAULT_PREFS;
// Read at once: the first draw then already has the right layout, without waiting for the observer.
let wide = mount.clientWidth >= WIDE_AT;
let year = new Date().getFullYear();
let drawnDay = "";
let drawnKey = "";

function draw() {
  if (!summary) return;
  const lang = nt.context.language;
  const dark = nt.context.theme?.dark === true;
  // Data arrives often (every sync, every ticked task) and the choices can change in settings;
  // redraw only when what is shown would change.
  const key = viewKey({ prefs, summary, today: drawnDay, year, years, countsKey, wide, dark, lang });
  if (key === drawnKey) return;
  drawnKey = key;

  const cards = renderCards({
    prefs,
    summary,
    counts,
    today: drawnDay,
    year,
    years,
    wide,
    dark,
    lang,
    onPickYear: (anchor) => chooseYear(years, year, anchor),
    onYear: (next) => {
      year = next;
      draw();
    },
  });
  mount.replaceChildren(...cards);
}

function apply(data: Data, next: Prefs) {
  drawnDay = dayOf(new Date());
  const result = analyze(data, drawnDay);
  summary = result.summary;
  counts = result.counts;
  countsKey = countsSignature(counts);
  years = yearsOf(counts, drawnDay);
  // The selected year may have lost its last record, or this may be the first load: go back to this year.
  if (!years.includes(year)) year = Number(drawnDay.slice(0, 4));
  prefs = next;
  draw();
}

/** Only the latest request counts: an answer overtaken by a newer one is dropped. */
let latest = 0;
/** Which settings read is the latest, so a slower earlier read cannot overwrite a newer one. */
let prefsSeq = 0;
let retry = 0;
async function load() {
  const ticket = ++latest;
  const prefsTicket = ++prefsSeq;
  clearTimeout(retry);
  try {
    const [data, nextPrefs] = await Promise.all([within(nt.data(), ANSWER_MS), readPrefs()]);
    if (ticket !== latest) return;
    apply(data, prefsTicket === prefsSeq ? nextPrefs : prefs);
  } catch (error) {
    if (ticket !== latest) return;
    const code = (error as { code?: string }).code;
    // Without read there is nothing to show; leave the panel empty rather than break Next.
    if (code !== "forbidden" && code !== "timeout") console.error(error);
    // Nothing drawn yet: a call that timed out or failed would leave the cards blank until the data
    // changes, so ask again a little later.
    if (!summary && code !== "forbidden") retry = window.setTimeout(() => void load(), ANSWER_MS);
  }
  scheduleMidnight();
}

function samePrefs(a: Prefs, b: Prefs): boolean {
  return (
    a.style === b.style &&
    a.showOverview === b.showOverview &&
    a.showHeatmap === b.showHeatmap &&
    a.mode === b.mode &&
    a.palette === b.palette
  );
}

/** The choices may have been changed in settings while this panel stayed on screen: pick them up
 * whenever the panel is looked at again. */
async function syncPrefs() {
  const ticket = ++prefsSeq;
  const next = await readPrefs();
  if (ticket !== prefsSeq || samePrefs(next, prefs)) return;
  prefs = next;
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
  if (!summary || !drawnDay || drawnDay !== dayOf(new Date())) {
    void load();
    return;
  }
  syncPrefs().catch(console.error);
  draw();
}

/** The wide layout follows the strip's own width, not the window's: a wide window can still hold a
 * narrow column for Next. Drawing changes the panel's height, so it waits for the next frame:
 * resizing an observed element inside the observer's callback makes the browser report a
 * "ResizeObserver loop completed with undelivered notifications" error, which NextTodo shows as the
 * whole plugin failing. */
let resizeFrame = 0;
new ResizeObserver(() => {
  const next = mount.clientWidth >= WIDE_AT;
  if (next === wide) return;
  wide = next;
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(draw);
}).observe(mount);

nt.on("data", () => {
  // The day may have turned while the app slept, so a change always works the numbers out again;
  // this also re-reads the choices, in case the settings page wrote one.
  void load();
});
nt.on("context", refresh);
// Timers can be throttled or missed across sleep: catch up as soon as the panel is seen or focused again.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
window.addEventListener("focus", refresh);

bindHeatTooltip();
void load();
