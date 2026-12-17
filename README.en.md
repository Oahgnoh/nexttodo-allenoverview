# Next overview

A compact four-column strip at the top of Next showing today, planned (not done), overdue and done. No page of its own; read-only.

[中文](README.md)

## The strip

One card in the same style as NextTodo's own cards, split into four equal columns by hairlines. Each column stacks a colour dot and label, a big title-font numeral (with “项” in Chinese) and a thin bar measured against the largest of the four numbers.

- **Narrow (phone)**: labels, numerals and bars only; the strip is about 84 px tall. Today, overdue and done take warm, red and accent-green respectively; a zero drops its colour.
- **Wide (panel ≥ 700 px)**: each column gains a short caption (e.g. “due today”, “60% complete”), numerals grow to 31 px and the strip is about 95 px tall.
- **Card and edges**: surface `--nt-group`, corner `--nt-radius`, edge `--nt-card-edge` and margin `--nt-card-margin` all come from the host, the same tokens as the list cards below it — inset or flush, no edge, hairline or shadow all follow the theme and appearance settings. Column rules use the list's own hairline: `0.5px` of `--nt-outline-variant`, running exactly the height of the column's content.
- **Large numbers**: from 1,000 up, narrow panels drop the unit and step the numerals down (18–25 px); from 10,000 up the strip shows a short form (1.3万 / 12.8K) while the exact count stays in the spoken label and tooltip.
- Colour, corners and type come only from `--nt-*` theme variables, so the strip follows the theme, light/dark, accent, text size and language (Chinese / English).
- No polling: it redraws on `data` and `context`, works out “today” again after midnight, and also catches up when the panel becomes visible or the window gains focus. Only the latest fetch counts, and nothing is redrawn when the numbers have not changed.

## What it counts

- **Today**: open tasks whose due date is today.
- **Planned**: every task not finished yet (ready, waiting or paused).
- **Overdue**: open tasks whose due date is before today; paused repeating tasks are not overdue.
- **Done**: completed tasks, without the ones given up.

Completion is done ÷ (done + planned), rounded to a whole percent; it never shows 100% while any task is still open.

Only the user's own tasks are counted: their private folders, and shared folders they can edit where a task is unassigned or assigned to them. Hidden plugin folders are left out. The plugin asks only for `read` and writes nothing.

## API version

Declares `api: "1.0"` and uses no capability added after 1.0: only `read`, `nt.data()`, `nt.on("data" | "context")` and `nt.context.language`. Colours, `--nt-group` and `--nt-radius` exist since 1.0; tokens added in 1.2 (`--nt-card-edge`, `--nt-card-margin`, `--nt-title-*`) are used when the host provides them and fall back to no edge, no margin and the body font on older hosts, matching their plain cards.

## Versions

- **1.1.0**: card drawn from the host's card tokens (flush, hairline and shadow themes now line up); column rules matched to the native half-pixel hairline and aligned with content; four- and five-digit figures no longer overflow; completion capped at 99% until nothing is left; day rollover caught up on visibility or focus; duplicate redraws skipped; screen readers hear each column once.
- **1.0.0**: first release, the four-column ledger strip.

## Install

- **From GitHub**: in NextTodo open Settings → Plugins → Add plugin and paste `https://github.com/Oahgnoh/nexttodo-allenoverview` (plugin ID: `oahgnoh/nexttodo-allenoverview`). Every version is a Release (currently `v1.1.0`) with a `plugin.zip` asset, so updates are checked automatically.
- **From a file**: pick `release/next-overview-1.1.0.zip` (versioned file name, same contents as `dist/plugin.zip` from `npm run build`).
- **Releasing**: bump the version in both `plugin.json` and `package.json`, commit, then push an annotated tag with the same name, e.g. `git tag -a v1.1.0 -m "What's new"`; the Release workflow checks the tag against `plugin.json`, builds, checks and uploads `plugin.zip`, using the tag message as the release notes.

Author: Oahgnoh.

## Development

```bash
npm install
npm run dev            # with NextTodo's Developer mode on
npm run build          # type-check and pack dist/plugin.zip
npm run check -- --strict
```

The source is small: `src/summary.ts` does the counting, `src/strings.ts` holds the Chinese and English copy and compact figures, `src/variants/strip.ts` builds the markup, `src/styles/strip.css` styles it and `src/panel.ts` mounts and refreshes it.
