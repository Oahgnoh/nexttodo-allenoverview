// Settings page: which of the two cards show at the top of Next, the overview strip's style and
// the heatmap's layout and colour, all kept in nt.storage and previewed live from the user's own
// tasks.
import "./styles/base.css";
import "./styles/overview.css";
import "./styles/heatmap.css";
import "./settings.css";
import { h } from "./dom";
import {
  applyPalette,
  MODES,
  PALETTES,
  yearsOf,
  type Mode,
  type PaletteId,
} from "./heat";
import { bindHeatTooltip, renderHeatmap } from "./heatmap";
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
import { completionCounts, dayOf, summarize, type Summary } from "./summary";
import { copy } from "./strings";
import { renderStyle } from "./variants";
import { within } from "./within";

/** Preview width from which the overview's wide layout (captions, roomier cells) is drawn. */
const WIDE_AT = 700;

/** How long the host gets to answer `nt.data()` before the preview falls back to the empty state. */
const ANSWER_MS = 10000;

const EMPTY: Summary = { overdue: 0, today: 0, doneToday: 0, plan: 0, rate: 0, pct: 0, hasPlan: false };

const main = document.querySelector<HTMLElement>("main")!;
const cardsHeading = document.querySelector<HTMLElement>("#cards-heading")!;
const cards = document.querySelector<HTMLElement>("#cards")!;
const cardsHint = document.querySelector<HTMLElement>("#cards-hint")!;
const overviewHeading = document.querySelector<HTMLElement>("#overview-heading")!;
const styleRow = document.querySelector<HTMLElement>("#style-row")!;
const styleHint = document.querySelector<HTMLElement>("#style-hint")!;
const heatHeading = document.querySelector<HTMLElement>("#heat-heading")!;
const modeRow = document.querySelector<HTMLElement>("#mode-row")!;
const paletteRow = document.querySelector<HTMLElement>("#palette-row")!;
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
let paletteSub: HTMLElement | null = null;
let swatches: HTMLElement | null = null;
let drawnKey = "";
// Read at once: the first draw then already has the right layout, without waiting for the observer.
let wide = preview.clientWidth >= WIDE_AT;

/** A stable signature of the daily counts, so a data event that changed nothing redraws nothing. */
function signature(map: Map<string, number>): string {
  const parts: string[] = [];
  for (const [day, n] of map) if (n > 0) parts.push(`${day}:${n}`);
  parts.sort();
  return parts.join(",");
}

function paletteName(id: PaletteId, lang: "zh" | "en"): string {
  const found = PALETTES.find((p) => p.id === id);
  return found ? (lang === "zh" ? found.zh : found.en) : id;
}

/** The year is picked from NextTodo's own menu under the year button. */
async function pickYear(anchor: HTMLElement): Promise<number | null> {
  try {
    if (!nt.ui?.choose) return null;
    const chosen = await nt.ui.choose(
      years.map((y) => ({ value: String(y), label: String(y) })),
      { at: anchor, value: String(year) },
    );
    if (chosen === null) return null;
    const value = Number(chosen);
    return Number.isFinite(value) ? value : null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

function drawPreview() {
  const lang = nt.context.language;
  const dark = nt.context.theme?.dark === true;
  const key = [
    prefs.showOverview,
    prefs.showHeatmap,
    prefs.style,
    prefs.mode,
    prefs.palette,
    year,
    lang,
    dark,
    wide,
    today,
    summary.overdue,
    summary.today,
    summary.doneToday,
    summary.plan,
    summary.pct,
    countsKey,
    years.join(","),
  ].join("|");
  if (key === drawnKey) return;
  drawnKey = key;

  const cardsToShow: HTMLElement[] = [];
  if (prefs.showOverview) cardsToShow.push(renderStyle(prefs.style, summary, copy(lang), wide, dark));
  if (prefs.showHeatmap) {
    cardsToShow.push(
      renderHeatmap({
        mode: prefs.mode,
        year,
        palette: prefs.palette,
        counts,
        today,
        lang,
        dark,
        years,
        onPickYear: pickYear,
        onYear: (next) => {
          year = next;
          drawPreview();
        },
      }),
    );
  }
  if (cardsToShow.length === 0) {
    preview.replaceChildren(h("p", "preview-empty", settingsText(lang).previewEmpty));
  } else {
    preview.replaceChildren(h("div", "preview-stack", ...cardsToShow));
  }
}

function drawHints() {
  const t = settingsText(nt.context.language);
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
  syncSwatches();
  drawHints();
  syncSections();
}

/** Keeps the choice; a write that fails (offline, too many writes) leaves the page as it is.
 * Writes go one after another, so a quick second click can't be overtaken by the first write. */
let saving: Promise<void> = Promise.resolve();
function save<K extends keyof Prefs>(key: K, value: Prefs[K]) {
  saving = saving.then(() => writePref(key, value)).catch(console.error);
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

/** Every heading, row and caption, in the UI language. Built again when the language or theme changes. */
function drawControls() {
  const lang = nt.context.language;
  const dark = nt.context.theme?.dark === true;
  const t: SettingsText = settingsText(lang);
  main.dataset.scheme = dark ? "dark" : "light";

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
  const paletteSubEl = subSpan(t.paletteNames[prefs.palette]);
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

  drawHints();
  syncSections();
}

/** The choices kept for this user, and the numbers for the preview; only the latest answer counts. */
let latest = 0;
async function load() {
  const ticket = ++latest;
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
    prefs = kept;
    if (data) {
      today = dayOf(new Date());
      summary = summarize(data, today);
      counts = completionCounts(data);
      countsKey = signature(counts);
      years = yearsOf(counts, today);
      if (!years.includes(year)) year = Number(today.slice(0, 4));
    }
  } catch (error) {
    if (ticket !== latest) return;
    // Unexpected data or a broken host call must not fail the whole settings page: keep the choices,
    // show the empty preview.
    console.error(error);
    summary = EMPTY;
  }
  syncControls();
  drawPreview();
}

nt.on("data", () => void load());
nt.on("context", () => {
  drawControls();
  drawPreview();
});
// The preview fills the page's width: switch between the narrow and wide layout as it changes.
// Redrawing changes the preview's height, so it waits for the next frame: resizing an observed
// element inside the observer's callback makes the browser report a "ResizeObserver loop completed
// with undelivered notifications" error, which NextTodo shows as the whole plugin failing.
new ResizeObserver(() => {
  const next = preview.clientWidth >= WIDE_AT;
  if (next === wide) return;
  wide = next;
  requestAnimationFrame(drawPreview);
}).observe(preview);

bindHeatTooltip();
drawControls();
// The empty state shows at once, before the host has answered with the tasks.
drawPreview();
void load();
