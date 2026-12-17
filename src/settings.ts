// Settings page: one choice — which of the three overview styles sits at the top of Next — kept
// in nt.storage under "style", with a live preview drawn from the user's own tasks.
import "./styles/base.css";
import "./styles/overview.css";
import "./settings.css";
import { asStyle, readStyle, STYLES, writeStyle, type Style } from "./prefs";
import { dayOf, summarize, type Summary } from "./summary";
import { copy, styleText } from "./strings";
import { renderStyle } from "./variants";

/** Preview width from which the wide layout (captions, roomier cells) is drawn. */
const WIDE_AT = 700;

const EMPTY: Summary = { today: 0, planned: 0, overdue: 0, done: 0, total: 0, rate: 0, pct: 0, doneToday: 0 };

const section = document.querySelector<HTMLElement>("#section")!;
const row = document.querySelector<HTMLElement>("#row")!;
const hint = document.querySelector<HTMLElement>("#hint")!;
const previewHeading = document.querySelector<HTMLElement>("#preview-heading")!;
const preview = document.querySelector<HTMLElement>("#preview")!;
const note = document.querySelector<HTMLElement>("#note")!;

let style: Style = "ledger";
let summary: Summary = EMPTY;
let seg: (HTMLElement & { value: string }) | null = null;
let drawnKey = "";

function drawPreview() {
  const lang = nt.context.language;
  const c = copy(lang);
  const wide = preview.clientWidth >= WIDE_AT;
  const key = `${style}|${c.lang}|${wide}|${summary.today},${summary.planned},${summary.overdue},${summary.done},${summary.doneToday},${summary.pct}`;
  if (key === drawnKey) return;
  drawnKey = key;
  preview.replaceChildren(renderStyle(style, summary, c, wide));
}

function drawHint() {
  hint.textContent = styleText(nt.context.language).hints[style];
}

/** Keeps the choice; a write that fails (offline, too many writes) leaves the page as it is.
 * Writes go one after another, so a quick second click can't be overtaken by the first write. */
let saving: Promise<void> = Promise.resolve();
function save() {
  const chosen = style;
  saving = saving.then(() => writeStyle(chosen)).catch(console.error);
}

/** The heading, the row with the segmented control and the preview's captions, in the UI language. */
function drawControls() {
  const t = styleText(nt.context.language);
  section.textContent = t.section;
  previewHeading.textContent = t.preview;
  note.textContent = t.previewNote;

  const label = document.createTextNode(t.row);
  const sub = document.createElement("span");
  sub.slot = "sub";
  sub.textContent = t.rowSub;

  const control = document.createElement("nt-segmented") as HTMLElement & { value: string };
  control.setAttribute("slot", "end");
  control.setAttribute("aria-label", t.row);
  for (const id of STYLES) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = t.names[id];
    control.append(option);
  }
  control.value = style;
  control.addEventListener("change", () => {
    const next = asStyle(control.value);
    if (next === style) return;
    style = next;
    drawHint();
    drawPreview();
    save();
  });
  seg = control;
  row.replaceChildren(label, sub, control);
  drawHint();
}

/** The style kept for this user, and the numbers for the preview; only the latest answer counts. */
let latest = 0;
async function load() {
  const ticket = ++latest;
  const [data, kept] = await Promise.all([
    nt.data().catch((error: unknown) => {
      // Without read there are no numbers to preview; the choice still works.
      if ((error as { code?: string }).code !== "forbidden") console.error(error);
      return null;
    }),
    readStyle(),
  ]);
  if (ticket !== latest) return;

  style = kept;
  if (seg && seg.value !== style) seg.value = style;
  summary = data ? summarize(data, dayOf(new Date())) : EMPTY;
  drawHint();
  drawPreview();
}

nt.on("data", () => void load());
nt.on("context", () => {
  drawControls();
  drawPreview();
});
// The preview fills the page's width: switch between the narrow and wide layout as it changes.
new ResizeObserver(() => drawPreview()).observe(preview);

drawControls();
void load();
