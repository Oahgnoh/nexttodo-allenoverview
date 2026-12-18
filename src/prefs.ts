// What the user can choose for the two cards at the top of Next: whether each one shows, which
// overview style it uses, and how the heatmap is laid out and coloured. Each choice is kept in
// `nt.storage` under its own key, so the settings page and the panel agree on every device.

import {
  DEFAULT_MODE,
  DEFAULT_PALETTE,
  MODES,
  PALETTE_IDS,
  type Mode,
  type PaletteId,
} from "./heat";

export type { Mode, PaletteId };

export type Style = "tiles" | "ring" | "masthead";

/** In the order the settings page offers them. */
export const STYLES: readonly Style[] = ["tiles", "ring", "masthead"];

/** The strip shown until the user picks another: the tinted tiles (A). */
export const DEFAULT_STYLE: Style = "tiles";

export interface Prefs {
  style: Style;
  showOverview: boolean;
  showHeatmap: boolean;
  /** Overview's compact mode: the four numbers only, no completion-rate chrome. */
  overviewSimple: boolean;
  /** Heatmap's compact mode: the grid only, no month labels, foot text or legend. */
  heatSimple: boolean;
  mode: Mode;
  palette: PaletteId;
}

export const DEFAULT_PREFS: Prefs = {
  style: DEFAULT_STYLE,
  showOverview: true,
  showHeatmap: true,
  overviewSimple: false,
  heatSimple: false,
  mode: DEFAULT_MODE,
  palette: DEFAULT_PALETTE,
};

/** The key each choice lives under; `style` keeps the name it had before the heatmap came along. */
const KEYS: Record<keyof Prefs, string> = {
  style: "style",
  showOverview: "showOverview",
  showHeatmap: "showHeatmap",
  overviewSimple: "overviewSimple",
  heatSimple: "heatSimple",
  mode: "heatMode",
  palette: "heatPalette",
};

/** A value read back from storage, or anything else, narrowed to a style we know. Values kept by
 * versions before 1.6 (`ledger` / `headline` / `line`) fall back to the default. */
export function asStyle(value: unknown): Style {
  return STYLES.includes(value as Style) ? (value as Style) : DEFAULT_STYLE;
}

export function asMode(value: unknown): Mode {
  return MODES.includes(value as Mode) ? (value as Mode) : DEFAULT_MODE;
}

export function asPalette(value: unknown): PaletteId {
  return PALETTE_IDS.includes(value as PaletteId) ? (value as PaletteId) : DEFAULT_PALETTE;
}

function asShown(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

async function read(key: string): Promise<unknown> {
  try {
    return await nt.storage.get(key);
  } catch (error) {
    // Storage unavailable: that choice falls back to its default rather than failing the page.
    console.error(error);
    return undefined;
  }
}

/** Every choice for this user; defaults for those not kept yet or that cannot be read. */
export async function readPrefs(): Promise<Prefs> {
  const [style, showOverview, showHeatmap, overviewSimple, heatSimple, mode, palette] = await Promise.all([
    read(KEYS.style),
    read(KEYS.showOverview),
    read(KEYS.showHeatmap),
    read(KEYS.overviewSimple),
    read(KEYS.heatSimple),
    read(KEYS.mode),
    read(KEYS.palette),
  ]);
  return {
    style: asStyle(style),
    showOverview: asShown(showOverview, DEFAULT_PREFS.showOverview),
    showHeatmap: asShown(showHeatmap, DEFAULT_PREFS.showHeatmap),
    overviewSimple: asShown(overviewSimple, DEFAULT_PREFS.overviewSimple),
    heatSimple: asShown(heatSimple, DEFAULT_PREFS.heatSimple),
    mode: asMode(mode),
    palette: asPalette(palette),
  };
}

export async function writePref<K extends keyof Prefs>(key: K, value: Prefs[K]): Promise<void> {
  await nt.storage.set(KEYS[key], value as string | boolean);
}
