// B · Action headline: the most urgent number leads — overdue if there is any, then today, then
// planned, then done — and the other three sit beside it in a quiet list. Same bar underneath.

import { h } from "../dom";
import type { Copy, Key } from "../strings";
import type { Summary } from "../summary";
import { barRow, figure, ORDER, root, silent } from "./parts";

/** Which number deserves the headline today. */
function headlineKey(s: Summary): Key {
  if (s.overdue > 0) return "overdue";
  if (s.today > 0) return "today";
  if (s.planned > 0) return "planned";
  if (s.done > 0) return "done";
  return "today";
}

export function renderHeadline(s: Summary, c: Copy, wide: boolean): HTMLElement {
  const el = root(s, c, "headline", wide);
  const hero = headlineKey(s);
  const heroValue = s[hero];

  const spokenHero = c.spoken(hero, heroValue);
  const heroBox = h("div", `headline-hero tone-${hero}${heroValue === 0 ? " is-zero" : ""}`);
  heroBox.setAttribute("role", "group");
  heroBox.setAttribute("aria-label", spokenHero);
  heroBox.title = spokenHero;

  const kicker = h("div", "headline-kicker", h("i", "nv-dot"), h("span", "nv-label", c.labels[hero]));
  const heroFig = figure(heroValue, c, "headline-num", true);
  const heroCap = h("div", "headline-herocap", c.caption(s, hero));
  silent(kicker, heroFig, heroCap);
  heroBox.append(kicker, heroFig, heroCap);

  const side = h("div", "headline-side");
  for (const key of ORDER) {
    if (key === hero) continue;
    const value = s[key];
    const spoken = c.spoken(key, value);
    const stat = h("div", `headline-stat tone-${key}${value === 0 ? " is-zero" : ""}`);
    stat.setAttribute("role", "group");
    stat.setAttribute("aria-label", spoken);
    stat.title = spoken;

    const label = h("div", "headline-stathead", h("i", "nv-dot"), h("span", "nv-label", c.labels[key]));
    const fig = figure(value, c, "headline-snum", true);
    fig.classList.add("headline-statfigure");
    const cap = h("div", "headline-statcap nv-cap", c.caption(s, key));
    silent(label, fig, cap);
    stat.append(label, fig, cap);
    side.append(stat);
  }

  const top = h("div", "headline-top", heroBox, side);
  el.append(h("div", "nv-card", top, barRow(s, c, wide)));
  return el;
}
