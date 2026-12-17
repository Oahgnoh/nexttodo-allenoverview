// The one thing the user can choose: which of the three overview styles sits at the top of Next.
// Kept in `nt.storage` under its own key, so the settings page and the panel agree on every device.

export type Style = "ledger" | "headline" | "line";

/** In the order the settings page offers them. */
export const STYLES: readonly Style[] = ["ledger", "headline", "line"];

/** The strip shown until the user picks another: the refined ledger (A). */
export const DEFAULT_STYLE: Style = "ledger";

const KEY = "style";

/** A value read back from storage, or anything else, narrowed to a style we know. */
export function asStyle(value: unknown): Style {
  return STYLES.includes(value as Style) ? (value as Style) : DEFAULT_STYLE;
}

/** The style kept for this user; the default when nothing is kept yet or storage is unavailable. */
export async function readStyle(): Promise<Style> {
  try {
    return asStyle(await nt.storage.get(KEY));
  } catch (error) {
    console.error(error);
    return DEFAULT_STYLE;
  }
}

export async function writeStyle(style: Style): Promise<void> {
  await nt.storage.set(KEY, style);
}
