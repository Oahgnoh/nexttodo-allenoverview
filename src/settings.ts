// Settings page: which of the two cards show at the top of Next, the overview strip's style and
// the heatmap's layout and colour, all kept in nt.storage and previewed live from the user's own
// tasks.
import "./styles/base.css";
import "./styles/overview.css";
import "./styles/heatmap.css";
import "./settings.css";
import { renderCards, viewKey } from "./cards";
import { dayOf } from "./dates";
import { h } from "./dom";
import { applyPalette, MODES, paletteName, PALETTES, yearsOf, type Mode } from "./heat";
import { bindHeatTooltip, chooseYear } from "./heatmap";
import {
  asMode,
  asStyle,
  DEFAULT_PREFS,
  readPrefs,
  STYLES,
  writePref,
  type Prefs,
  type Style,
} from "./prefs";
import { settingsText, type SettingsText } from "./settings-text";
import { analyze, countsSignature, type Summary } from "./summary";
import { within } from "./within";

/** Preview width from which the overview's wide layout (captions, roomier cells) is drawn. */
const WIDE_AT = 700;

/** How long the host gets to answer `nt.data()` before the preview falls back to the empty state. */
const ANSWER_MS = 10000;

const EMPTY: Summary = { overdue: 0, today: 0, doneToday: 0, plan: 0, rate: 0, pct: 0, hasPlan: false };

const cardsHeading = document.querySelector<HTMLElement>("#cards-heading")!;
const cards = document.querySelector<HTMLElement>("#cards")!;
const cardsHint = document.querySelector<HTMLElement>("#cards-hint")!;
const overviewHeading = document.querySelector<HTMLElement>("#overview-heading")!;
const styleRow = document.querySelector<HTMLElement>("#style-row")!;
const overviewSimpleRow = document.querySelector<HTMLElement>("#overview-simple-row")!;
const styleHint = document.querySelector<HTMLElement>("#style-hint")!;
const heatHeading = document.querySelector<HTMLElement>("#heat-heading")!;
const modeRow = document.querySelector<HTMLElement>("#mode-row")!;
const paletteRow = document.querySelector<HTMLElement>("#palette-row")!;
const heatSimpleRow = document.querySelector<HTMLElement>("#heat-simple-row")!;
const modeHint = document.querySelector<HTMLElement>("#mode-hint")!;
const paletteHint = document.querySelector<HTMLElement>("#palette-hint")!;
const previewHeading = document.querySelector<HTMLElement>("#preview-heading")!;
const preview = document.querySelector<HTMLElement>("#preview")!;
const overviewSection = document.querySelector<HTMLElement>("#overview-section")!;
const heatSection = document.querySelector<HTMLElement>("#heat-section")!;

let prefs: Prefs = { ...DEFAULT_PREFS };
let summary: Summary = EMPTY;
let counts: Map<string, number> = new Map();
let countsKey = "";
let years: number[] = [new Date().getFullYear()];
let today = dayOf(new Date());
let year = new Date().getFullYear();
let styleSeg: (HTMLElement & { value: string }) | null = null;
let modeSeg: (HTMLElement & { value: string }) | null = null;
let overviewSwitch: (HTMLElement & { checked: boolean }) | null = null;
let heatSwitch: (HTMLElement & { checked: boolean }) | null = null;
let overviewSimpleSwitch: (HTMLElement & { checked: boolean }) | null = null;
let heatSimpleSwitch: (HTMLElement & { checked: boolean }) | null = null;
let paletteSub: HTMLElement | null = null;
let swatches: HTMLElement | null = null;
let drawnKey = "";
// Read at once: the first draw then already has the right layout, without waiting for the observer.
let wide = preview.clientWidth >= WIDE_AT;

function drawPreview() {
  const lang = nt.context.language;
  const dark = nt.context.theme?.dark === true;
  const key = viewKey({ prefs, summary, today, year, years, countsKey, wide, dark, lang });
  if (key === drawnKey) return;
  drawnKey = key;

  const cardsToShow = renderCards({
    prefs,
    summary,
    counts,
    today,
    year,
    years,
    wide,
    dark,
    lang,
    onPickYear: (anchor) => chooseYear(years, year, anchor),
    onYear: (next) => {
      year = next;
      drawPreview();
    },
  });
  if (cardsToShow.length === 0) {
    preview.replaceChildren(h("p", "preview-empty", settingsText(lang).previewEmpty));
  } else {
    preview.replaceChildren(h("div", "preview-stack", ...cardsToShow));
  }
}

function drawHints(t: SettingsText = settingsText(nt.context.language)) {
  styleHint.textContent = t.styleHints[prefs.style];
  modeHint.textContent = t.modeHints[prefs.mode];
  paletteHint.textContent = t.paletteHints[prefs.palette];
  if (paletteSub) paletteSub.textContent = paletteName(prefs.palette, nt.context.language);
}

function syncSwatches() {
  if (!swatches) return;
  for (const btn of swatches.querySelectorAll<HTMLButtonElement>(".swatch")) {
    const on = btn.dataset.pal === prefs.palette;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", String(on));
  }
}

/** A card that is switched off takes its settings with it: only what is on the page matters. */
function syncSections() {
  overviewSection.hidden = !prefs.showOverview;
  heatSection.hidden = !prefs.showHeatmap;
}

function syncControls() {
  if (styleSeg && styleSeg.value !== prefs.style) styleSeg.value = prefs.style;
  if (modeSeg && modeSeg.value !== prefs.mode) modeSeg.value = prefs.mode;
  if (overviewSwitch) overviewSwitch.checked = prefs.showOverview;
  if (heatSwitch) heatSwitch.checked = prefs.showHeatmap;
  if (overviewSimpleSwitch) overviewSimpleSwitch.checked = prefs.overviewSimple;
  if (heatSimpleSwitch) heatSimpleSwitch.checked = prefs.heatSimple;
  syncSwatches();
  drawHints();
  syncSections();
}

/** Keeps the choice; a write that fails (offline, too many writes) leaves the page as it is.
 * Writes go one after another, so a quick second click can't be overtaken by the first write.
 * `edits` and `pending` let a load that started earlier keep the newer local choice. */
let saving: Promise<void> = Promise.resolve();
let edits = 0;
let pending = 0;
function save<K extends keyof Prefs>(key: K, value: Prefs[K]) {
  edits++;
  pending++;
  saving = saving
    .then(() => writePref(key, value))
    .catch(console.error)
    .finally(() => {
      pending--;
    });
}

function subSpan(text: string): HTMLElement {
  const sub = document.createElement("span");
  sub.slot = "sub";
  sub.textContent = text;
  return sub;
}

function switchRow(
  name: string,
  sub: string,
  on: boolean,
  onToggle: (on: boolean) => void,
): { row: HTMLElement; toggle: HTMLElement & { checked: boolean } } {
  const row = document.createElement("nt-row");
  row.append(document.createTextNode(name), subSpan(sub));
  const toggle = document.createElement("nt-switch") as HTMLElement & { checked: boolean };
  toggle.setAttribute("slot", "end");
  toggle.setAttribute("aria-label", name);
  toggle.checked = on;
  toggle.addEventListener("change", () => onToggle(toggle.checked));
  row.append(toggle);
  return { row, toggle };
}

function segmented(
  label: string,
  values: readonly string[],
  names: Record<string, string>,
  current: string,
  onChange: (value: string) => void,
): HTMLElement & { value: string } {
  const control = document.createElement("nt-segmented") as HTMLElement & { value: string };
  control.setAttribute("slot", "end");
  control.setAttribute("aria-label", label);
  for (const id of values) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = names[id];
    control.append(option);
  }
  control.value = current;
  control.addEventListener("change", () => onChange(control.value));
  return control;
}

/** The language and theme the controls were built for; a context event that changes neither
 * (a layout change, say) leaves them and their focus alone. */
let controlsKey = "";

/** Every heading, row and caption, in the UI language. Built again when the language or theme changes. */
function drawControls() {
  const lang = nt.context.language;
  const dark = nt.context.theme?.dark === true;
  controlsKey = `${lang}|${dark}`;
  const t: SettingsText = settingsText(lang);

  cardsHeading.textContent = t.cardsSection;
  cardsHint.textContent = t.cardsHint;
  overviewHeading.textContent = t.overviewSection;
  heatHeading.textContent = t.heatSection;
  previewHeading.textContent = t.preview;

  // The two cards, each with its own switch. Switching one off also folds its settings away.
  const overview = switchRow(t.cards.overview.name, t.cards.overview.sub, prefs.showOverview, (on) => {
    if (on === prefs.showOverview) return;
    prefs = { ...prefs, showOverview: on };
    syncSections();
    drawPreview();
    save("showOverview", on);
  });
  const heat = switchRow(t.cards.heat.name, t.cards.heat.sub, prefs.showHeatmap, (on) => {
    if (on === prefs.showHeatmap) return;
    prefs = { ...prefs, showHeatmap: on };
    syncSections();
    drawPreview();
    save("showHeatmap", on);
  });
  overviewSwitch = overview.toggle;
  heatSwitch = heat.toggle;
  cards.replaceChildren(overview.row, heat.row);

  // Overview style.
  const styleControl = segmented(t.styleRow, STYLES, t.styleNames, prefs.style, (value) => {
    const next: Style = asStyle(value);
    if (next === prefs.style) return;
    prefs = { ...prefs, style: next };
    drawHints();
    drawPreview();
    save("style", next);
  });
  styleSeg = styleControl;
  styleRow.replaceChildren(document.createTextNode(t.styleRow), styleControl);

  // Overview simple mode.
  const overviewSimple = switchRow(t.overviewSimpleRow, t.overviewSimpleSub, prefs.overviewSimple, (on) => {
    if (on === prefs.overviewSimple) return;
    prefs = { ...prefs, overviewSimple: on };
    drawPreview();
    save("overviewSimple", on);
  });
  overviewSimpleSwitch = overviewSimple.toggle;
  overviewSimpleRow.replaceChildren(
    document.createTextNode(t.overviewSimpleRow),
    subSpan(t.overviewSimpleSub),
    overviewSimple.toggle,
  );

  // Heatmap layout.
  const modeControl = segmented(t.modeRow, MODES, t.modeNames, prefs.mode, (value) => {
    const next: Mode = asMode(value);
    if (next === prefs.mode) return;
    prefs = { ...prefs, mode: next };
    drawHints();
    drawPreview();
    save("mode", next);
  });
  modeSeg = modeControl;
  modeRow.replaceChildren(document.createTextNode(t.modeRow), subSpan(t.modeSub[prefs.mode]), modeControl);

  // Heatmap colour: one swatch per palette, the four steps of each as one strip.
  const paletteLabel = document.createTextNode(t.paletteRow);
  const paletteSubEl = subSpan(paletteName(prefs.palette, lang));
  paletteSub = paletteSubEl;
  const sw = h("div", "swatches");
  sw.setAttribute("slot", "end");
  sw.setAttribute("role", "group");
  sw.setAttribute("aria-label", t.paletteRow);
  for (const p of PALETTES) {
    const name = paletteName(p.id, lang);
    const btn = h("button", "swatch");
    btn.type = "button";
    btn.dataset.pal = p.id;
    applyPalette(btn, p.id, dark);
    btn.setAttribute("aria-label", name);
    btn.setAttribute("aria-pressed", String(p.id === prefs.palette));
    btn.title = name;
    if (p.id === prefs.palette) btn.classList.add("is-on");
    btn.addEventListener("click", () => {
      if (prefs.palette === p.id) return;
      prefs = { ...prefs, palette: p.id };
      syncSwatches();
      drawHints();
      drawPreview();
      save("palette", p.id);
    });
    sw.append(btn);
  }
  swatches = sw;
  paletteRow.replaceChildren(paletteLabel, paletteSubEl, sw);

  // Heatmap simple mode.
  const heatSimple = switchRow(t.heatSimpleRow, t.heatSimpleSub, prefs.heatSimple, (on) => {
    if (on === prefs.heatSimple) return;
    prefs = { ...prefs, heatSimple: on };
    drawPreview();
    save("heatSimple", on);
  });
  heatSimpleSwitch = heatSimple.toggle;
  heatSimpleRow.replaceChildren(
    document.createTextNode(t.heatSimpleRow),
    subSpan(t.heatSimpleSub),
    heatSimple.toggle,
  );

  drawHints(t);
  syncSections();
}

/** The choices kept for this user, and the numbers for the preview; only the latest answer counts. */
let latest = 0;
async function load() {
  const ticket = ++latest;
  const editTicket = edits;
  const pendingAtStart = pending;
  try {
    const [data, kept] = await Promise.all([
      within(nt.data(), ANSWER_MS).catch((error: unknown) => {
        const code = (error as { code?: string }).code;
        // Without read (or a host that does not answer) there are no numbers to preview; the choices still work.
        if (code !== "forbidden" && code !== "timeout") console.error(error);
        return null;
      }),
      readPrefs(),
    ]);
    if (ticket !== latest) return;
    // A choice made while this read was under way, or a write still pending when it started, is
    // newer than what storage gave back: keep the local choice.
    if (edits === editTicket && pendingAtStart === 0) prefs = kept;
    if (data) {
      today = dayOf(new Date());
      const result = analyze(data, today);
      summary = result.summary;
      counts = result.counts;
      countsKey = countsSignature(counts);
      years = yearsOf(counts, today);
      if (!years.includes(year)) year = Number(today.slice(0, 4));
    }
  } catch (error) {
    if (ticket !== latest) return;
    // Unexpected data or a broken host call must not fail the whole settings page: keep the choices,
    // show the empty preview.
    console.error(error);
    summary = EMPTY;
    counts = new Map();
    countsKey = "";
    years = [new Date().getFullYear()];
    if (!years.includes(year)) year = years[0];
  }
  syncControls();
  drawPreview();
}

/** The preview's “today” moves on with no data changing: reload once the day has turned. */
function refresh() {
  if (today !== dayOf(new Date())) void load();
}

nt.on("data", () => void load());
nt.on("context", () => {
  const key = `${nt.context.language}|${nt.context.theme?.dark === true}`;
  if (key !== controlsKey) drawControls();
  drawPreview();
});
// The preview fills the page's width: switch between the narrow and wide layout as it changes.
// Redrawing changes the preview's height, so it waits for the next frame: resizing an observed
// element inside the observer's callback makes the browser report a "ResizeObserver loop completed
// with undelivered notifications" error, which NextTodo shows as the whole plugin failing.
let resizeFrame = 0;
new ResizeObserver(() => {
  const next = preview.clientWidth >= WIDE_AT;
  if (next === wide) return;
  wide = next;
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(drawPreview);
}).observe(preview);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
window.addEventListener("focus", refresh);

bindHeatTooltip();
drawControls();
// The empty state shows at once, before the host has answered with the tasks.
drawPreview();
void load();
