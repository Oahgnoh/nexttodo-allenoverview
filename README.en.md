# Overview widgets

Two cards at the top of **Next**: an **overview strip** and a **completion heatmap**, each of which can be switched off. The same cards, tighter, in the desktop menu-bar window. Read-only, with no page of its own.

[中文](README.md)

![Overview widgets](docs/hero.png)

## What you get

- **Overview strip**: overdue, to do today, done today and today's total at a glance, with today's completion rate. Three styles: Blocks (default), Quad and Columns; a simple mode shows just the four numbers.
- **Completion heatmap**: every day's finished tasks laid out as a year calendar — the deeper the colour, the more done that day. Two layouts: Rolling year (default, the last 12 months) and Calendar year (Jan 1 – Dec 31); six palettes: Pine (default), Amber, Lake, Iris, Rose and Graphite. A simple mode keeps just the grid.
- **Fits your theme**: light and dark are picked up automatically, Chinese and English are both supported, and phones and wide panels each get their own layout.
- **Live preview in settings**: switch cards on and off and change style, layout or palette with the preview updating right beside you.
- **Desktop menu-bar window**: the same cards, denser, in the Mac / Windows menu-bar mini window (API 1.2+).

## Styles

### Overview strip: three styles

| Blocks (default) | Quad | Columns |
| :---: | :---: | :---: |
| ![Blocks](docs/overview-tiles.png) | ![Quad](docs/overview-ring.png) | ![Columns](docs/overview-masthead.png) |

### Completion heatmap: two layouts

| Rolling year (default) | Calendar year |
| :---: | :---: |
| ![Rolling year](docs/heatmap-rolling.png) | ![Calendar year](docs/heatmap-year.png) |

### Completion heatmap: six palettes

![Six palettes](docs/heatmap-palettes.png)

### Dark theme

![Dark theme](docs/dark.png)

### Wide panel (both cards)

![Wide panel](docs/wide.png)

### Desktop menu-bar window (compact)

![Menu-bar window](docs/tray.png)

### Settings page

![Settings page](docs/settings.png)

## Install

Paste this into **Settings → Plugins → Add plugin** in NextTodo:

```
https://github.com/Oahgnoh/nexttodo-allenoverview
```

Updates are checked automatically; you can also download `plugin.zip` from [Releases](https://github.com/Oahgnoh/nexttodo-allenoverview/releases).

## Notes

- **Only your own tasks count**: your own folders, plus tasks in shared folders you can edit that are unassigned or assigned to you; hidden plugin folders and read-only shares are left out.
- **Done today** includes catch-ups and early finishes; **today's total** = to do today + done today; with nothing planned today the rate shows “—”.
- **Permissions**: `read` only, nothing is ever written; display choices live in `nt.storage` and sync across your devices.
- **Compatibility**: API 1.0, works on phones and computers.

## Versions

Currently **v1.9.0**; see [Releases](https://github.com/Oahgnoh/nexttodo-allenoverview/releases) for the full history.

## Development

```bash
npm install
npm run build          # type-check and build dist/plugin.zip
npm run check -- --strict
```

Source lives in `src/`, styles in `src/styles/`, and the Chinese and English copy in `src/strings.ts`, `src/heat-text.ts` and `src/settings-text.ts`. The plain-text introduction shown in NextTodo's plugin details lives in `intro/`; `scripts/pack-intro.mjs` puts it in the package at build time, so this page's pictures are never shipped. To ship a version, bump `plugin.json` and `package.json` together, tag `vX.Y.Z` with the same name and push — GitHub Actions builds and publishes the Release.
