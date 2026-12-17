// Top of 接下来 · Ledger strip: today, planned (not done), overdue and done in one narrow bar.
import "./styles/base.css";
import "./styles/strip.css";
import type { Data } from "@nexttodo/plugin";
import { dayOf, summarize, type Summary } from "./summary";
import { copy } from "./strings";
import { renderStrip } from "./variants/strip";

/** Panel width from which captions sit beside the labels and the cells get roomier. */
const WIDE_AT = 700;

const mount = document.querySelector<HTMLElement>("#overview")!;
const wideQuery = window.matchMedia(`(min-width: ${WIDE_AT}px)`);
let summary: Summary | null = null;
let drawnDay = "";
let drawnKey = "";

function draw() {
  if (!summary) return;
  const c = copy(nt.context.language);
  const wide = wideQuery.matches;
  // Data arrives often (every sync, every ticked task); redraw only when what is shown would change.
  const key = `${c.lang}|${wide}|${summary.today},${summary.planned},${summary.overdue},${summary.done},${summary.doneToday},${summary.pct}`;
  if (key === drawnKey) return;
  drawnKey = key;
  mount.replaceChildren(renderStrip(summary, c, wide));
}

function apply(data: Data) {
  drawnDay = dayOf(new Date());
  summary = summarize(data, drawnDay);
  draw();
}

/** Only the latest request counts: an answer overtaken by a newer one is dropped. */
let latest = 0;
async function load() {
  const ticket = ++latest;
  try {
    const data = await nt.data();
    if (ticket !== latest) return;
    apply(data);
  } catch (error) {
    if (ticket !== latest) return;
    // Without read there is nothing to show; leave the panel empty rather than break Next.
    if ((error as { code?: string }).code !== "forbidden") console.error(error);
  }
  scheduleMidnight();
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
  if (!drawnDay || drawnDay !== dayOf(new Date())) void load();
  else draw();
}

wideQuery.addEventListener("change", draw);
nt.on("data", () => {
  // The day may have turned while the app slept, so a change always works the numbers out again.
  void load();
});
nt.on("context", refresh);
// Timers can be throttled or missed across sleep: catch up as soon as the panel is seen or focused again.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
window.addEventListener("focus", refresh);

void load();
