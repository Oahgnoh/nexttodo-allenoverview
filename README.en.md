# Next overview

Two cards at the top of Next, each of which can be switched off: an **overview strip** focused on today — overdue, to do today, done today and today's total — in one of three styles (Tinted tiles, Ring focus or Masthead), and a **completion heatmap** of what was finished day by day, in one of two layouts and six palettes. No page of its own; read-only.

[中文](README.md)

## The two cards

- **Overview strip** (on by default): overdue, to do today, done today and today's total, in Tinted tiles, Ring focus or Masthead, picked in the settings page (Tinted tiles by default).
- **Completion heatmap** (on by default): every day's finished tasks as a year calendar, rolling year or calendar year, in Pine, Amber, Lake, Iris, Rose or Graphite.
- The cards stack with a 10 px gap between them, never touching, and are switched on and off separately under “Cards” in the settings page; with both off the plugin shows nothing at the top of Next. With both on, the panel is about 215–230 px tall on a phone (361 px wide: Tinted tiles 215, Ring focus 223, Masthead 228) and about 241–282 px on a wide panel (702 px wide: Masthead 241, Ring focus 279, Tinted tiles 282).

## Three overview styles

All three order the columns as **Overdue → To do → Done → Plan**, all about today. **Done today (green) and still due today (amber)** split the bar in Tinted tiles and the full-width line in Masthead in proportion to their share of today's total (100% together), and form the two arcs of the ring in Ring focus; overdue stays in its own column and out of the bar and ring. Today's rate sits at the right of the bar in Tinted tiles (`60%` on phones, “today rate 60%” when wide, “—” with nothing planned), in the centre of the ring with a caption below in Ring focus, and as a 32 px masthead figure with “3 / 5 done today” in Masthead.

- **Tinted tiles (default, A)**: four soft tinted tiles — overdue brick red, to do amber, done pine green, plan ink — with labels and numerals in the same deep colour; a zero steps back to a neutral tile and secondary colour. The bar is 6 px (7 px wide) with a 2 px gap between segments; numerals are 26 px (31 px wide), and four digits step down to 21 px on narrow panels with the unit hidden. About 98 px tall on a phone, 113 px wide.
- **Ring focus (B)**: a 64 px ring on the left (68 px wide), green for done today and amber for still due, with the rate in its centre (all amber at 0%, all green at 100%, an empty track with “—” when nothing is planned); four coloured numbers sit 2 × 2 beside it (20 px), or in one row of four (27 px) divided by hairlines when wide. About 106 px tall on a phone, 110 px wide.
- **Masthead (C)**: the rate as a masthead — 32 px “60%” beside “3 / 5 done today” — over a full-width 4 px (5 px wide) two-colour line that is both divider and progress, then four coloured numerals (23 px, 28 px wide). On a wide panel the rate stays at the left, the four numbers run across the right and the line sits underneath. About 111 px tall on a phone and 73 px wide, the shortest of the three when wide.

Shared details:

- **Card and edges**: surface `--nt-group`, corner `--nt-radius`, edge `--nt-card-edge` and margin `--nt-card-margin` all come from the host, the same tokens as the list cards below — inset or flush, no edge, hairline or shadow all follow the theme and appearance settings.
- **Narrow / wide**: decided by the strip's own width of 700 px, not the window's. Narrow keeps labels, numerals, the bar or ring and the rate; wide adds a caption to each column (Overdue “past due”, To do “due today”, Done “incl. catch-ups”, Plan “to do + done”) and roomier padding; Masthead's wide captions step down to 10 px so the 700 px edge stays uncramped.
- **Large numbers**: from 1,000 up, Tinted tiles drops the unit and steps the numerals down on narrow panels (21 px; 18 px with the unit hidden at 340 px and below), Masthead hides the unit and steps down to 19 px at 340 px and below, and Ring focus keeps 20 px; from 10,000 up the strip shows a short form (1.3万 / 12.8K) while the exact count stays in the spoken label and tooltip. Labels, captions and units are in `em` so they follow the text size.
- **Colour**: one fixed four-colour set, independent of the accent and of the heatmap's chosen palette, with a light and a dark set switched by `nt.context.theme.dark` and written onto the strip as inline `--ov-*` variables by the script (the stylesheet itself only names roles and uses `--nt-*` theme variables). Overdue brick red `#a8201a` / `#ff9d94`, to do amber `#96520a` / `#ffb870`, done pine green `#1f7a58` / `#78d1a5` (the heatmap's pine), plan ink `#2c3a33` / `#dbe5df`; the tiles' washes are `#f9dfdb` / `#fcebd4` / `#e2f2e9` / `#eaf0ec` (dark `#3d2320` / `#3b2c1b` / `#1d3b30` / `#252e29`). Deep on wash is 4.55–10.33 (light) / 6.66–10.85 (dark), dark deep on the card is 8.19–12.69; a zero steps back to `--nt-text-variant` and a neutral wash; the bar's track is `#e7ece8` / `#2c3631` and its today segment `#b8630c` / `#ffb870`. Interface language Chinese / English (the English labels are the short words Overdue / To do / Done / Plan).
- **No polling**: it redraws on `data` and `context`, works out “today” again after midnight, and catches up — and re-reads the settings — when the panel becomes visible or the window gains focus. Only the latest fetch counts, and nothing is redrawn when the numbers and style have not changed.

## Completion heatmap

- **Rolling year (default)**: 53 columns ending with the week of today (53 weeks × 7 days, Monday on top); always the last 12 months, no gaps; the footer reads “12 months · total · N-day streak” (the streak shows from 2 days on; if today is not done yet it counts back from yesterday, so it does not reset in the morning).
- **Calendar year**: 1 January – 31 December of the chosen year, aligned to Monday weeks (52–53 columns); days after today stay as faint placeholders at 42% opacity; the footer reads “2026 ⌄ · active days · total”. When earlier years have completions the year is a button that opens NextTodo's own menu (`nt.ui.choose`); otherwise it is plain text.
- **Six palettes**: Pine (default, matches NextTodo's own green), Amber (the reference colour), Lake, Iris, Rose and Graphite; four steps each plus a neutral empty square (`--nt-surface-high`), with a light and a dark set switched by `nt.context.theme.dark`. The first step now stands about 1.27–1.29 (light) / 1.65–1.78 (dark) against the empty square, so one finished task shows clearly. The palette values are content, kept in script and written to the card as inline `--p1`…`--p4`; the stylesheet itself uses only `--nt-*` theme variables.
- **Intensity**: fixed buckets 0 / 1 / 2–3 / 4–5 / 6+, stable from day to day — one task shows in a quiet week, six or more reach the deepest step in a busy one; the legend reads “Less ▫▫▫▫▫ More”.
- **Layout**: the whole card is one container query container (`.hm-host`): on a phone panel (~361 px) cells are about 5 px with 1 px gaps, weekday labels hide, every other month label steps aside (11 px type) and today wears a 1 px ring on the cell's edge so it can be found without hover; from 480 px gaps are 2 px and the Mon / Wed / Fri labels show in the gutter; from 680 px cells are 9–10 px with 3 px gaps, all twelve month labels show and today's ring lifts 1 px clear. The 53 columns always fill the width evenly, with no horizontal scrolling.
- **Interaction**: hovering or tapping a cell shows “12月17日 周四 · 完成 4 项” (date and count); near the top of the panel the tooltip flips below the cell so the frame never cuts it off. For screen readers the whole plot is one `role="img"` with a summary; the 365 cells stay out of the tab order. The calendar year's button has a 24 px tall touch target, offset by negative margins so the footer keeps its height.
- **Height**: about 107 px on a 361 px phone panel (215 px with the default 98 px Tinted tiles), about 159 px on a 702 px wide panel (282 px with the default 113 px Tinted tiles) and about 160 px at 760 px.
- **Empty state**: with nothing done the full grid still draws in the empty colour and the footer swaps its stats for “Finish your first task and this fills in” with the Less … More legend hidden (there are no steps to explain); in the calendar year with only the current year it reads “2026 · Finish your first task and this fills in”, while a switchable year button stays when earlier years hold completions. Before data arrives an empty grid draws first, so the height does not jump.

## Settings

`plugin.json` declares `settings: "settings.html"`, reachable from Settings → Plugins → Next overview, and from the Settings action beside the plugin page's title.

- **Cards**: two `<nt-switch>` rows, “Overview strip” and “Completion heatmap”; cards switched off do not show at the top of Next, and their settings fold away with them; with both off the preview says nothing will show.
- **Preview**: sits right after the card switches and draws the enabled cards live from the user's own tasks (the strip switches to the wide layout when the settings page is wide; the heatmap adapts to its own width), so style, layout and colour changes are visible on the same screen.
- **Overview strip**: shown while its card is on; **Style**, a `<nt-segmented>` for Tinted tiles / Ring focus / Masthead, with a one-line hint for the chosen style.
- **Completion heatmap**: shown while its card is on; **Layout**, a segmented control for Rolling year / Calendar year, and **Color**, six 32×28 px swatches (8 px apart; 28×24 with 6 px gaps below 340 px, still above the 24 px target); each with a one-line hint. Hints are one line each and do not repeat the subtitles; the style row's subtitle and the page's bottom note are gone.
- Choices are kept in `nt.storage`, synced across the account's devices: `style` (`tiles` / `ring` / `masthead`, `tiles` by default; `ledger` / `headline` / `line` saved by earlier versions are no longer recognised and fall back to the default), `showOverview` and `showHeatmap` (booleans, both on by default), `heatMode` (`rolling` / `year`, `rolling` by default) and `heatPalette` (`pine` / `amber` / `lake` / `iris` / `rose` / `graphite`, `pine` by default). Unset or unrecognised values fall back to the defaults.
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

- **1.6.0**: the overview strip gets a new look and palette: Ledger / Headline / One line are replaced by **Tinted tiles (default) / Ring focus / Masthead**; one fixed four-colour set (brick red, amber, pine green, ink) with light and dark values, the done colour shared with the heatmap's pine, every deep-on-wash pair at 4.5:1 or better; Tinted tiles uses a 6 px bar, Ring focus a 64 px two-colour ring with the rate in its centre, Masthead a 32 px rate over a full-width progress line; the three are about 113 / 110 / 73 px tall when wide, and tighten automatically at 320 px and with four-digit figures. The settings page's style names and hints follow, and old stored style values fall back to the default. Storage keys, permissions, API version, what it counts and the heatmap are unchanged.
- **1.5.0**: detail pass after a UI review. Heatmap: fixes the Mon / Wed / Fri weekday labels never showing on wide panels; reworks the six palettes (light p1–p3 deeper, dark p1–p3 lighter, Amber's deepest step `#c64f16`), lifting the first step against the empty square from about 1.05–1.15 to about 1.28 (light) / 1.65–1.78 (dark); today's ring now shows at every width (flush on narrow panels); month labels 11 px; the calendar-year button gets a 24 px touch target; the empty state swaps its footer for one hint line and drops the legend. Overview strip: wide captions follow their labels / numerals; today's total gets a green + amber two-tone dot. Settings page: order is now Cards → Preview → only the settings of cards that are on, and switching a card off folds its settings away; the six hints are one line each, the style row's subtitle and the bottom note are gone; swatches grow to 32×28 px (28×24 below 340 px). Storage keys, permissions, API version and what it counts are unchanged.
- **1.4.0**: the overview strip now focuses on today: overdue / to do / done / plan (short English labels Overdue / To do / Done / Plan), with done today counting catch-ups and early finishes and sharing the heatmap's count for today; the bar shows only done today and still due today, with today's rate beside it. Fixes Headline stretching into one row on wide panels (the side list stays three stacked rows, right-aligned with captions when wide); adds a 10 px gap between the two cards; tightens One line's labels and gaps on 320 px panels.
- **1.3.0**: adds the completion heatmap as the second card at the top of Next: rolling year and calendar year layouts, six palettes with light and dark sets, fixed five-step intensity, year switching and cell tooltips. The settings page gains a “Cards” group with separate switches for the overview strip and the heatmap, plus layout and colour settings, and the preview reflects whichever cards are on.
- **1.2.1**: fixes the panel and settings page sometimes being replaced wholesale by NextTodo's “plugin failed” notice: switching between narrow and wide, or redrawing the settings preview, resized the observed element inside a `ResizeObserver` callback, which makes the browser report `ResizeObserver loop completed with undelivered notifications` and the host treat the plugin as failed; drawing now waits for the next frame and the width is measured once at start. `nt.data()` also gets a timeout with retry and an empty-state fallback, and missing fields in the host's data no longer fail the whole page.
- **1.2.0**: three styles (Ledger / Headline / One line) with a settings page to pick one; one honest composition bar out of all tasks with the completion rate always in view; order matched to the list; labels, captions and units in `em`; narrow/wide decided by the strip's own width; One line stacks its labels from three digits on; empty rate shown as “—”.
- **1.1.0**: card drawn from the host's card tokens (flush, hairline and shadow themes now line up); column rules matched to the native half-pixel hairline and aligned with content; four- and five-digit figures no longer overflow; completion capped at 99% until nothing is left; day rollover caught up on visibility or focus; duplicate redraws skipped; screen readers hear each column once.
- **1.0.0**: first release, the four-column ledger strip.

## Install

- **From GitHub**: in NextTodo open Settings → Plugins → Add plugin and paste `https://github.com/Oahgnoh/nexttodo-allenoverview` (plugin ID: `oahgnoh/nexttodo-allenoverview`). Every version is a Release (currently `v1.6.0`) with a `plugin.zip` asset, so updates are checked automatically.
- **From a file**: pick `release/next-overview-1.6.0.zip` (versioned file name, same contents as `dist/plugin.zip` from `npm run build`).
- **Releasing**: bump the version in both `plugin.json` and `package.json`, commit, then push an annotated tag with the same name, e.g. `git tag -a v1.6.0 -m "What's new"`; the Release workflow checks the tag against `plugin.json`, builds, checks and uploads `plugin.zip`, using the tag message as the release notes.

Author: Oahgnoh.

## Development

```bash
npm install
npm run dev            # with NextTodo's Developer mode on
npm run build          # type-check and pack dist/plugin.zip
npm run check -- --strict
```

The source is small: `src/summary.ts` counts the overview, the daily completions (shared with the heatmap) and defines whose tasks count, `src/heat.ts` does the heatmap maths (both grids, year list, six palettes), `src/strings.ts` and `src/heat-text.ts` hold the Chinese and English copy, `src/settings-text.ts` the settings page's, `src/prefs.ts` reads and saves every choice, `src/variants/` has the three overview renderers (Tinted tiles / Ring focus / Masthead), their shared parts and the fixed colours, `src/heatmap.ts` draws the heatmap and its tooltip, `src/styles/` holds `base.css` / `overview.css` / `heatmap.css`, `src/panel.ts` mounts and refreshes the panel and `src/settings.ts` draws the settings page.
