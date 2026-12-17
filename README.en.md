# Next overview

Two cards at the top of Next, each of which can be switched off: an **overview strip** focused on today — overdue, to do today, done today and today's total — in one of three styles, and a **completion heatmap** of what was finished day by day, in one of two layouts and six palettes. No page of its own; read-only.

[中文](README.md)

## The two cards

- **Overview strip** (on by default): overdue, to do today, done today and today's total, in Ledger, Headline or One line, picked in the settings page (Ledger by default).
- **Completion heatmap** (on by default): every day's finished tasks as a year calendar, rolling year or calendar year, in Pine, Amber, Lake, Iris, Rose or Graphite.
- The cards stack with a 10 px gap between them, never touching, and are switched on and off separately under “Cards” in the settings page; with both off the plugin shows nothing at the top of Next. With both on, the panel is about 212 px tall on a phone (361 px wide) and 265 px on a wide panel (702 px wide).

## Three overview styles

All three order the columns as **Overdue → To do → Done → Plan**, all about today, and share one **today-only bar** along the bottom: done today (green) and still due today (warm), each segment's width its share of today's total, so the two add up to 100%; overdue stays in its own column and out of the bar. Today's completion rate sits at its right (phones show `60%`, wide panels “today rate 60%”; a day with nothing planned shows “—” rather than 0%).

- **Ledger (default, A)**: four equal columns divided by the list's own `0.5px` `--nt-outline-variant` hairline; each column stacks a dot and label, a big numeral (24–28 px, 31 px on wide panels). About 95 px tall on a phone, 103 px wide.
- **Headline (B)**: the most urgent number leads — overdue if there is any, else today's to-do or what was done today, today's to-do when all are zero — and the other three sit beside it. The side list is always **three stacked rows**; a wide panel only enlarges the type, shows the captions and aligns the list to the right edge, so the four numbers are never stretched into one row. The headline numeral is 30–36 px (36 px wide), the others 19 / 24 px. About 97 px tall on a phone, 134 px wide.
- **One line (C)**: label and number share a baseline (18–21 px, 24 px wide); the shortest of the three at about 65 px on a phone and 73 px wide. On a narrow panel, once any figure reaches three digits the label steps above its number (about 82 px tall) so nothing gets pushed out of its column; at about 320 px wide the labels and gaps tighten so two-digit numbers still sit beside their labels.

Shared details:

- **Card and edges**: surface `--nt-group`, corner `--nt-radius`, edge `--nt-card-edge` and margin `--nt-card-margin` all come from the host, the same tokens as the list cards below — inset or flush, no edge, hairline or shadow all follow the theme and appearance settings.
- **Narrow / wide**: decided by the strip's own width of 700 px, not the window's. Narrow keeps dots, labels, numerals, the bar and the rate; wide adds a caption to each column (Overdue “past due”, To do “due today”, Done “incl. catch-ups”, Plan “to do + done”) and roomier padding.
- **Large numbers**: from 1,000 up, narrow panels drop the unit and step the numerals down; from 10,000 up the strip shows a short form (1.3万 / 12.8K) while the exact count stays in the spoken label and tooltip. Labels, captions and units are in `em` so they follow the text size; the big numerals size against the strip's own width (`cqw`).
- **Colour**: to do today `--nt-warn`, overdue `--nt-error`, done today `--nt-success`, today's total a green + amber two-tone dot (green left, amber right, the bar's order), outline grey at zero; a zero column steps back to secondary colour, overdue numerals stay red, and a rate of 0% or “—” is muted. Everything comes from `--nt-*` theme variables, following theme, light/dark, accent and language (Chinese / English; the English labels are the short words Overdue / To do / Done / Plan).
- **No polling**: it redraws on `data` and `context`, works out “today” again after midnight, and catches up — and re-reads the settings — when the panel becomes visible or the window gains focus. Only the latest fetch counts, and nothing is redrawn when the numbers and style have not changed.

## Completion heatmap

- **Rolling year (default)**: 53 columns ending with the week of today (53 weeks × 7 days, Monday on top); always the last 12 months, no gaps; the footer reads “12 months · total · N-day streak” (the streak shows from 2 days on; if today is not done yet it counts back from yesterday, so it does not reset in the morning).
- **Calendar year**: 1 January – 31 December of the chosen year, aligned to Monday weeks (52–53 columns); days after today stay as faint placeholders at 42% opacity; the footer reads “2026 ⌄ · active days · total”. When earlier years have completions the year is a button that opens NextTodo's own menu (`nt.ui.choose`); otherwise it is plain text.
- **Six palettes**: Pine (default, matches NextTodo's own green), Amber (the reference colour), Lake, Iris, Rose and Graphite; four steps each plus a neutral empty square (`--nt-surface-high`), with a light and a dark set switched by `nt.context.theme.dark`. The first step now stands about 1.27–1.29 (light) / 1.65–1.78 (dark) against the empty square, so one finished task shows clearly. The palette values are content, kept in script and written to the card as inline `--p1`…`--p4`; the stylesheet itself uses only `--nt-*` theme variables.
- **Intensity**: fixed buckets 0 / 1 / 2–3 / 4–5 / 6+, stable from day to day — one task shows in a quiet week, six or more reach the deepest step in a busy one; the legend reads “Less ▫▫▫▫▫ More”.
- **Layout**: the whole card is one container query container (`.hm-host`): on a phone panel (~361 px) cells are about 5 px with 1 px gaps, weekday labels hide, every other month label steps aside (11 px type) and today wears a 1 px ring on the cell's edge so it can be found without hover; from 480 px gaps are 2 px and the Mon / Wed / Fri labels show in the gutter; from 680 px cells are 9–10 px with 3 px gaps, all twelve month labels show and today's ring lifts 1 px clear. The 53 columns always fill the width evenly, with no horizontal scrolling.
- **Interaction**: hovering or tapping a cell shows “12月17日 周四 · 完成 4 项” (date and count); near the top of the panel the tooltip flips below the cell so the frame never cuts it off. For screen readers the whole plot is one `role="img"` with a summary; the 365 cells stay out of the tab order. The calendar year's button has a 24 px tall touch target, offset by negative margins so the footer keeps its height.
- **Height**: about 107 px on a 361 px phone panel (212 px with the 95 px strip), about 152 px on a 702 px wide panel (265 px with the 103 px strip) and about 160 px at 760 px.
- **Empty state**: with nothing done the full grid still draws in the empty colour and the footer swaps its stats for “Finish your first task and this fills in” with the Less … More legend hidden (there are no steps to explain); in the calendar year with only the current year it reads “2026 · Finish your first task and this fills in”, while a switchable year button stays when earlier years hold completions. Before data arrives an empty grid draws first, so the height does not jump.

## Settings

`plugin.json` declares `settings: "settings.html"`, reachable from Settings → Plugins → Next overview, and from the Settings action beside the plugin page's title.

- **Cards**: two `<nt-switch>` rows, “Overview strip” and “Completion heatmap”; cards switched off do not show at the top of Next, and their settings fold away with them; with both off the preview says nothing will show.
- **Preview**: sits right after the card switches and draws the enabled cards live from the user's own tasks (the strip switches to the wide layout when the settings page is wide; the heatmap adapts to its own width), so style, layout and colour changes are visible on the same screen.
- **Overview strip**: shown while its card is on; **Style**, a `<nt-segmented>` for Ledger / Headline / One line, with a one-line hint for the chosen style.
- **Completion heatmap**: shown while its card is on; **Layout**, a segmented control for Rolling year / Calendar year, and **Color**, six 32×28 px swatches (8 px apart; 28×24 with 6 px gaps below 340 px, still above the 24 px target); each with a one-line hint. Hints are one line each and do not repeat the subtitles; the style row's subtitle and the page's bottom note are gone.
- Choices are kept in `nt.storage`, synced across the account's devices: `style` (`ledger` / `headline` / `line`), `showOverview` and `showHeatmap` (booleans, both on by default), `heatMode` (`rolling` / `year`, `rolling` by default) and `heatPalette` (`pine` / `amber` / `lake` / `iris` / `rose` / `graphite`, `pine` by default). Unset or unrecognised values fall back to the defaults.
- The panel re-reads them on start and whenever it becomes visible, gains focus, or its context or data changes, so a change in settings shows up on Next without a restart.

## What it counts

- **Overdue**: open tasks whose due date is before today; paused repeating tasks are not overdue.
- **To do today**: open tasks whose due date is today; paused repeating tasks do not count.
- **Done today**: tasks finished today, **including catching up on an overdue task or finishing one early**; given-up tasks do not count, and today's recorded completions of repeating tasks (`completions[].done`, without `deleted` ones) count too.
- **Plan (today's total)** = to do today + done today.

Today's rate is done today ÷ today's total, rounded to a whole percent; it never shows 100% while anything is still due today, and a day with nothing planned (total 0) shows “—”.

**Each heatmap day** uses the same count as “done today”: tasks done and not given up on that local day (`done_at`) plus every recorded completion of a repeating task (`completions[].done`, without `deleted` ones).

Both count only the user's own tasks: their private folders, and shared folders they can edit where a task is unassigned or assigned to them. Hidden plugin folders and view-only shared folders are left out. The plugin asks only for `read` and writes nothing to tasks.

## API version

Declares `api: "1.0"` and uses no capability added after 1.0: only `read`, `nt.data()`, `nt.on("data" | "context")`, `nt.context.language`, `nt.context.theme.dark`, `nt.storage` (for the choices) and `nt.ui.choose` (the calendar-year menu). The settings page uses `<nt-row>`, `<nt-switch>` and `<nt-segmented>`, which exist since 1.0 as well. Colours, `--nt-group` and `--nt-radius` exist since 1.0; tokens added in 1.2 (`--nt-card-edge`, `--nt-card-margin`, `--nt-title-*`) are used when the host provides them and fall back to no edge, no margin and the body font on older hosts, matching their plain cards.

## Versions

- **1.5.0**: detail pass after a UI review. Heatmap: fixes the Mon / Wed / Fri weekday labels never showing on wide panels; reworks the six palettes (light p1–p3 deeper, dark p1–p3 lighter, Amber's deepest step `#c64f16`), lifting the first step against the empty square from about 1.05–1.15 to about 1.28 (light) / 1.65–1.78 (dark); today's ring now shows at every width (flush on narrow panels); month labels 11 px; the calendar-year button gets a 24 px touch target; the empty state swaps its footer for one hint line and drops the legend. Overview strip: wide captions follow their labels / numerals; today's total gets a green + amber two-tone dot. Settings page: order is now Cards → Preview → only the settings of cards that are on, and switching a card off folds its settings away; the six hints are one line each, the style row's subtitle and the bottom note are gone; swatches grow to 32×28 px (28×24 below 340 px). Storage keys, permissions, API version and what it counts are unchanged.
- **1.4.0**: the overview strip now focuses on today: overdue / to do / done / plan (short English labels Overdue / To do / Done / Plan), with done today counting catch-ups and early finishes and sharing the heatmap's count for today; the bar shows only done today and still due today, with today's rate beside it. Fixes Headline stretching into one row on wide panels (the side list stays three stacked rows, right-aligned with captions when wide); adds a 10 px gap between the two cards; tightens One line's labels and gaps on 320 px panels.
- **1.3.0**: adds the completion heatmap as the second card at the top of Next: rolling year and calendar year layouts, six palettes with light and dark sets, fixed five-step intensity, year switching and cell tooltips. The settings page gains a “Cards” group with separate switches for the overview strip and the heatmap, plus layout and colour settings, and the preview reflects whichever cards are on.
- **1.2.1**: fixes the panel and settings page sometimes being replaced wholesale by NextTodo's “plugin failed” notice: switching between narrow and wide, or redrawing the settings preview, resized the observed element inside a `ResizeObserver` callback, which makes the browser report `ResizeObserver loop completed with undelivered notifications` and the host treat the plugin as failed; drawing now waits for the next frame and the width is measured once at start. `nt.data()` also gets a timeout with retry and an empty-state fallback, and missing fields in the host's data no longer fail the whole page.
- **1.2.0**: three styles (Ledger / Headline / One line) with a settings page to pick one; one honest composition bar out of all tasks with the completion rate always in view; order matched to the list; labels, captions and units in `em`; narrow/wide decided by the strip's own width; One line stacks its labels from three digits on; empty rate shown as “—”.
- **1.1.0**: card drawn from the host's card tokens (flush, hairline and shadow themes now line up); column rules matched to the native half-pixel hairline and aligned with content; four- and five-digit figures no longer overflow; completion capped at 99% until nothing is left; day rollover caught up on visibility or focus; duplicate redraws skipped; screen readers hear each column once.
- **1.0.0**: first release, the four-column ledger strip.

## Install

- **From GitHub**: in NextTodo open Settings → Plugins → Add plugin and paste `https://github.com/Oahgnoh/nexttodo-allenoverview` (plugin ID: `oahgnoh/nexttodo-allenoverview`). Every version is a Release (currently `v1.5.0`) with a `plugin.zip` asset, so updates are checked automatically.
- **From a file**: pick `release/next-overview-1.5.0.zip` (versioned file name, same contents as `dist/plugin.zip` from `npm run build`).
- **Releasing**: bump the version in both `plugin.json` and `package.json`, commit, then push an annotated tag with the same name, e.g. `git tag -a v1.5.0 -m "What's new"`; the Release workflow checks the tag against `plugin.json`, builds, checks and uploads `plugin.zip`, using the tag message as the release notes.

Author: Oahgnoh.

## Development

```bash
npm install
npm run dev            # with NextTodo's Developer mode on
npm run build          # type-check and pack dist/plugin.zip
npm run check -- --strict
```

The source is small: `src/summary.ts` counts the overview, the daily completions (shared with the heatmap) and defines whose tasks count, `src/heat.ts` does the heatmap maths (both grids, year list, six palettes), `src/strings.ts` and `src/heat-text.ts` hold the Chinese and English copy, `src/settings-text.ts` the settings page's, `src/prefs.ts` reads and saves every choice, `src/variants/` has the three overview renderers and their shared parts, `src/heatmap.ts` draws the heatmap and its tooltip, `src/styles/` holds `base.css` / `overview.css` / `heatmap.css`, `src/panel.ts` mounts and refreshes the panel and `src/settings.ts` draws the settings page.
