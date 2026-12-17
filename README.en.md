# Next overview

A strip at the top of Next showing today, planned (not done), overdue and done. It comes in three styles — Ledger, Headline and One line — chosen in the plugin's settings page (Ledger by default). No page of its own; read-only.

[中文](README.md)

## Three styles

All three order the columns as **Overdue → Today → Planned → Done**, the same order as the list's groups below, and share one **honest composition bar** along the bottom: done (green), overdue (red), today (warm) and the rest of planned (grey). Each segment's width is its count ÷ all tasks, so the four add up to 100%, and the completion rate sits at its right (phones show `60%`, wide panels “60% complete”, nothing to finish shows “—” rather than 0%).

- **Ledger (default, A)**: four equal columns divided by the list's own `0.5px` `--nt-outline-variant` hairline; each column stacks a dot and label, a big numeral (24–28 px, 31 px on wide panels). About 95 px tall on a phone, 103 px wide.
- **Headline (B)**: the most urgent number leads — overdue if there is any, else today, planned or done, today when all are zero — and the other three sit beside it (three columns with captions on wide panels). The headline numeral is 30–36 px (36 px wide), the others 19 / 24 px. About 97 px tall on a phone, 122 px wide.
- **One line (C)**: label and number share a baseline (18–21 px, 24 px wide); the shortest of the three at about 65 px on a phone and 74 px wide. On a narrow panel, once any figure reaches three digits the label steps above its number (about 82 px tall) so nothing gets pushed out of its column.

Shared details:

- **Card and edges**: surface `--nt-group`, corner `--nt-radius`, edge `--nt-card-edge` and margin `--nt-card-margin` all come from the host, the same tokens as the list cards below — inset or flush, no edge, hairline or shadow all follow the theme and appearance settings.
- **Narrow / wide**: decided by the strip's own width of 700 px, not the window's. Narrow keeps dots, labels, numerals, the bar and the rate; wide adds a caption to each column (Done reads “30 total”) and roomier padding.
- **Large numbers**: from 1,000 up, narrow panels drop the unit and step the numerals down; from 10,000 up the strip shows a short form (1.3万 / 12.8K) while the exact count stays in the spoken label and tooltip. Labels, captions and units are in `em` so they follow the text size; the big numerals size against the strip's own width (`cqw`).
- **Colour**: today `--nt-warn`, overdue `--nt-error`, done `--nt-success`, planned outline grey; a zero column steps back to secondary colour, overdue numerals stay red. Everything comes from `--nt-*` theme variables, following theme, light/dark, accent and language (Chinese / English).
- **No polling**: it redraws on `data` and `context`, works out “today” again after midnight, and catches up — and re-reads the style — when the panel becomes visible or the window gains focus. Only the latest fetch counts, and nothing is redrawn when the numbers and style have not changed.

## Settings

`plugin.json` declares `settings: "settings.html"`, reachable from Settings → Plugins → Next overview, and from the Settings action beside the plugin page's title.

- One choice: **Style**, a NextTodo `<nt-segmented>` for Ledger / Headline / One line, a one-line hint for the chosen style and a live preview drawn from the user's own tasks (it switches to the wide layout when the settings page is wide).
- The choice is kept in `nt.storage` under the key `style` (`"ledger"` / `"headline"` / `"line"`), synced across the account's devices; when unset or unrecognised the panel shows Ledger.
- The panel re-reads it on start and whenever it becomes visible, gains focus, or its context or data changes, so a change in settings shows up on Next without a restart.

## What it counts

- **Today**: open tasks whose due date is today.
- **Planned**: every task not finished yet (ready, waiting or paused).
- **Overdue**: open tasks whose due date is before today; paused repeating tasks are not overdue.
- **Done**: completed tasks, without the ones given up.

Completion is done ÷ (done + planned), rounded to a whole percent; it never shows 100% while any task is still open.

Only the user's own tasks are counted: their private folders, and shared folders they can edit where a task is unassigned or assigned to them. Hidden plugin folders are left out. The plugin asks only for `read` and writes nothing to tasks.

## API version

Declares `api: "1.0"` and uses no capability added after 1.0: only `read`, `nt.data()`, `nt.on("data" | "context")`, `nt.context.language` and `nt.storage` (for the style). The settings page uses `<nt-row>` and `<nt-segmented>`, which exist since 1.0 as well. Colours, `--nt-group` and `--nt-radius` exist since 1.0; tokens added in 1.2 (`--nt-card-edge`, `--nt-card-margin`, `--nt-title-*`) are used when the host provides them and fall back to no edge, no margin and the body font on older hosts, matching their plain cards.

## Versions

- **1.2.1**: fixes the panel and settings page sometimes being replaced wholesale by NextTodo's “plugin failed” notice: switching between narrow and wide, or redrawing the settings preview, resized the observed element inside a `ResizeObserver` callback, which makes the browser report `ResizeObserver loop completed with undelivered notifications` and the host treat the plugin as failed; drawing now waits for the next frame and the width is measured once at start. `nt.data()` also gets a timeout with retry and an empty-state fallback, and missing fields in the host's data no longer fail the whole page.
- **1.2.0**: three styles (Ledger / Headline / One line) with a settings page to pick one; one honest composition bar out of all tasks with the completion rate always in view; order matched to the list; labels, captions and units in `em`; narrow/wide decided by the strip's own width; One line stacks its labels from three digits on; empty rate shown as “—”.
- **1.1.0**: card drawn from the host's card tokens (flush, hairline and shadow themes now line up); column rules matched to the native half-pixel hairline and aligned with content; four- and five-digit figures no longer overflow; completion capped at 99% until nothing is left; day rollover caught up on visibility or focus; duplicate redraws skipped; screen readers hear each column once.
- **1.0.0**: first release, the four-column ledger strip.

## Install

- **From GitHub**: in NextTodo open Settings → Plugins → Add plugin and paste `https://github.com/Oahgnoh/nexttodo-allenoverview` (plugin ID: `oahgnoh/nexttodo-allenoverview`). Every version is a Release (currently `v1.2.1`) with a `plugin.zip` asset, so updates are checked automatically.
- **From a file**: pick `release/next-overview-1.2.1.zip` (versioned file name, same contents as `dist/plugin.zip` from `npm run build`).
- **Releasing**: bump the version in both `plugin.json` and `package.json`, commit, then push an annotated tag with the same name, e.g. `git tag -a v1.2.1 -m "What's new"`; the Release workflow checks the tag against `plugin.json`, builds, checks and uploads `plugin.zip`, using the tag message as the release notes.

Author: Oahgnoh.

## Development

```bash
npm install
npm run dev            # with NextTodo's Developer mode on
npm run build          # type-check and pack dist/plugin.zip
npm run check -- --strict
```

The source is small: `src/summary.ts` does the counting, `src/strings.ts` holds the Chinese and English copy and compact figures, `src/prefs.ts` reads and saves the style, `src/variants/` has the three renderers and their shared parts (`ledger.ts` / `headline.ts` / `line.ts` / `parts.ts` / `index.ts`), `src/styles/base.css` and `overview.css` style them, `src/panel.ts` mounts and refreshes the panel and `src/settings.ts` draws the settings page.
