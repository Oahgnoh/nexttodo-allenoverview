// The completion heatmap card: one card, two layouts (rolling year / calendar year) and six
// palettes. Width adaptation is done in CSS with container queries on .hm-host, so the same markup
// fits a narrow phone panel, a wide panel and the settings preview.

import { parseDay } from "./dates";
import { h } from "./dom";
import { applyPalette, buildGrid, type DayCell, type Mode, type PaletteId } from "./heat";
import { heatText, type HeatText } from "./heat-text";
import type { Lang } from "./strings";

export interface HeatOptions {
  mode: Mode;
  year: number;
  palette: PaletteId;
  counts: Map<string, number>;
  today: string;
  lang: Lang;
  dark: boolean;
  /** Compact layout: just the cell grid (plus the year control in calendar-year mode). */
  simple?: boolean;
  /** Years offered in the calendar-year layout, newest first; the current year is always one. */
  years: number[];
  /** Opens the host's menu under `anchor` and gives the year picked, or null when it is closed. */
  onPickYear?: (anchor: HTMLElement) => Promise<number | null>;
  onYear?: (year: number) => void;
}

function icon(path: string): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", path);
  svg.append(p);
  return svg;
}

function tipFor(cell: DayCell, t: HeatText, lang: Lang): string {
  const d = parseDay(cell.date);
  const wd = t.weekdayNames[(d.getDay() + 6) % 7];
  const date =
    lang === "zh" ? `${d.getMonth() + 1}月${d.getDate()}日 ${wd}` : `${wd}, ${t.months[d.getMonth()]} ${d.getDate()}`;
  if (cell.future) return `${date} · ${t.upcoming}`;
  if (cell.today) return `${t.today} · ${cell.count > 0 ? t.completed(cell.count) : t.nothing}`;
  return `${date} · ${cell.count > 0 ? t.completed(cell.count) : t.nothing}`;
}

export function renderHeatmap(o: HeatOptions): HTMLElement {
  const t = heatText(o.lang);
  const grid = buildGrid(o.mode, o.year, o.counts, o.today);
  const range = o.mode === "rolling" ? t.last12 : t.yearName(o.year);
  const simple = o.simple === true;

  const host = h("div", "hm-host");

  const card = h("section", `hm hm-mode-${o.mode}${simple ? " is-simple" : ""}`);
  card.dataset.pal = o.palette;
  applyPalette(card, o.palette, o.dark);
  card.setAttribute("role", "group");
  card.setAttribute("aria-label", t.name);

  /* Plot: month labels over the columns, weekday labels down the left (wide only), 53 week columns.
     The simple layout drops the labels and keeps only the cells. The summary is carried by the
     cells themselves, so the footer's year control stays outside the image role. */
  const plot = h("div", simple ? "hm-plot is-only-weeks" : "hm-plot");
  const summary = t.summary(range, grid.total, grid.activeDays, grid.streak);

  if (!simple) {
    const months = h("div", "hm-months");
    months.setAttribute("aria-hidden", "true");
    const labelAt = new Map(grid.labels.map((l) => [l.col, l.month] as const));
    for (let c = 0; c < grid.weeks.length; c++) {
      const col = h("div", "hm-mcol");
      const month = labelAt.get(c);
      if (month !== undefined) {
        const label = h("span", undefined, t.months[month]);
        // On very narrow cards every other month label steps aside so the rest keep their distance.
        if (month % 2 === 0) label.classList.add("is-alt");
        col.append(label);
      }
      months.append(col);
    }

    const days = h("div", "hm-days");
    days.setAttribute("aria-hidden", "true");
    for (let r = 0; r < 7; r++) days.append(h("span", undefined, r % 2 === 0 && r < 6 ? t.weekdays[r / 2] : ""));

    plot.append(months, days);
  }

  const weeks = h("div", "hm-weeks");
  weeks.setAttribute("role", "img");
  weeks.setAttribute("aria-label", summary);
  for (const week of grid.weeks) {
    const col = h("div", "hm-week");
    for (const cell of week) {
      const el = h(
        "i",
        `hm-cell${cell.out ? " is-out" : cell.future ? " is-future" : ""}${cell.today ? " is-today" : ""}`,
      );
      el.dataset.level = String(cell.level);
      if (!cell.out) el.dataset.tip = tipFor(cell, t, o.lang);
      col.append(el);
    }
    weeks.append(col);
  }

  plot.append(weeks);

  /* Footer: stats on the left, the 5-step legend on the right. With nothing finished yet the
     stats give way to one line that says the grid will fill in, and the legend steps aside (it
     would only explain steps that have nothing to show). In the calendar-year layout the year
     control stays: a past year may still hold completions worth switching to.
     The simple layout keeps only that year control in calendar-year mode. */
  const foot = h("div", "hm-foot");
  const stats = h("div", "hm-stats");
  const sep = () => h("span", "hm-sep", "·");
  const empty = grid.total === 0;

  if (o.mode === "year") {
    if (o.years.length > 1 && o.onPickYear) {
      const btn = h("button", "hm-year");
      btn.type = "button";
      btn.setAttribute("aria-haspopup", "menu");
      btn.setAttribute("aria-label", `${t.yearPick}: ${o.year}`);
      btn.append(document.createTextNode(String(o.year)), icon("m6 9 6 6 6-6"));
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const pick = o.onPickYear;
        if (!pick) return;
        void pick(btn)
          .then((picked) => {
            if (picked !== null && picked !== o.year) o.onYear?.(picked);
          })
          .catch(console.error);
      });
      stats.append(btn);
    } else {
      stats.append(h("span", "hm-year-static", String(o.year)));
    }
    if (!simple) {
      if (empty && o.years.length <= 1) {
        stats.append(sep(), h("span", undefined, t.emptyHint));
      } else {
        stats.append(sep(), h("span", undefined, t.days(grid.activeDays)), sep(), h("span", undefined, t.done(grid.total)));
      }
    }
  } else if (!simple) {
    if (empty) {
      stats.append(h("span", undefined, t.emptyHint));
    } else {
      stats.append(h("span", undefined, t.last12), sep(), h("span", undefined, t.done(grid.total)));
      if (grid.streak >= 2) stats.append(sep(), h("span", undefined, t.streak(grid.streak)));
    }
  }

  if (simple) {
    // Compact: only the year control in calendar-year mode; rolling needs no foot at all.
    if (o.mode === "year") {
      foot.append(stats);
      plot.append(foot);
    }
  } else {
    if (empty) {
      foot.append(stats);
    } else {
      const legend = h("div", "hm-legend");
      legend.setAttribute("aria-hidden", "true");
      legend.append(h("span", undefined, t.less));
      for (let i = 0; i <= 4; i++) {
        const sq = h("i");
        sq.dataset.level = String(i);
        legend.append(sq);
      }
      legend.append(h("span", undefined, t.more));
      foot.append(stats, legend);
    }
    plot.append(foot);
  }
  card.append(plot);

  host.append(card);
  return host;
}

/** Opens NextTodo's own menu under `anchor` and gives the year picked, or null when it is closed. */
export async function chooseYear(years: number[], current: number, anchor: HTMLElement): Promise<number | null> {
  try {
    if (!nt.ui?.choose) return null;
    const chosen = await nt.ui.choose(
      years.map((y) => ({ value: String(y), label: String(y) })),
      { at: anchor, value: String(current) },
    );
    if (chosen === null) return null;
    const value = Number(chosen);
    return Number.isFinite(value) ? value : null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

let tipBound = false;

/** One shared tooltip for every heatmap on the page, shown beside the cell under the pointer.
 * A cell near the top of the frame opens it below instead, so it is never cut off by the frame. */
export function bindHeatTooltip(): void {
  if (tipBound) return;
  tipBound = true;
  const tip = h("div", "hm-tip");
  tip.setAttribute("aria-hidden", "true");
  document.body.append(tip);

  // The text and the cell's box are only read when the pointer enters another cell: moving inside
  // one cell then costs a style write, not a text rewrite and a layout read per event.
  let active: HTMLElement | null = null;
  let box: DOMRect | null = null;
  let below = false;

  const hide = () => {
    if (active === null) return;
    active = null;
    box = null;
    tip.classList.remove("is-on");
  };
  const show = (event: PointerEvent) => {
    const cell = (event.target as Element | null)?.closest?.<HTMLElement>(".hm-cell");
    const text = cell?.dataset.tip;
    if (!cell || !text) {
      hide();
      return;
    }
    if (cell !== active) {
      active = cell;
      box = cell.getBoundingClientRect();
      below = box.top < 54;
      tip.textContent = text;
      tip.classList.toggle("is-below", below);
    }
    const rect = box as DOMRect;
    const half = 104;
    const x = Math.min(Math.max(event.clientX, half), Math.max(half, window.innerWidth - half));
    tip.style.left = `${x}px`;
    tip.style.top = `${below ? rect.bottom : rect.top}px`;
    tip.classList.add("is-on");
  };

  document.addEventListener("pointermove", show);
  document.addEventListener("pointerdown", show);
  window.addEventListener("scroll", hide, true);
  window.addEventListener("blur", hide);
}
