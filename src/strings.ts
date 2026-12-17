import { count } from "./dom";
import type { Style } from "./prefs";
import type { Summary } from "./summary";

export type Lang = "zh" | "en";
export type Key = "overdue" | "today" | "done" | "plan";

/** A number as a column writes it: exact digits below ten thousand, a few characters from there on. */
export interface Figure {
  text: string;
  /** Short form (万 / K): the exact number stays in the spoken label instead. */
  compact: boolean;
}

export interface Copy {
  lang: Lang;
  /** Spoken name of the whole strip. */
  region: string;
  /** 已逾期 / 今日待办 / 今日完成 / 今日合计, or their English names. */
  labels: Record<Key, string>;
  /** Small suffix after a number: 项 in Chinese, nothing in English. */
  unit: string;
  /** One short line beside each label when the panel is wide. */
  caption(s: Summary, key: Key): string;
  /** Today's completion rate at the end of the bar: `60%` on narrow panels, `今日完成率 60%`
   * when there is room, `—` while nothing is planned for today. */
  pct(s: Summary, wide: boolean): string;
  /** The same rate as a full phrase, for tooltips and screen readers. */
  progress(s: Summary): string;
  /** How one column's number is written. */
  figure(value: number): Figure;
  /** Spoken label for one column, always with the exact number. */
  spoken(key: Key, value: number): string;
}

const ZH: Record<Key, string> = { overdue: "已逾期", today: "今日待办", done: "今日完成", plan: "今日合计" };
const EN: Record<Key, string> = { overdue: "Overdue", today: "To do", done: "Done", plan: "Plan" };

/** Ten thousand and up in a short form: 1.2万 in Chinese, 12K in English. Below that, exact digits. */
function compact(value: number, per: number, unit: string): Figure {
  const n = value / per;
  const text = n.toFixed(n >= 100 ? 0 : 1).replace(/\.0$/, "");
  return { text: `${text}${unit}`, compact: true };
}

function zhFigure(value: number): Figure {
  return value >= 10000 ? compact(value, 10000, "万") : { text: count(value), compact: false };
}

function enFigure(value: number): Figure {
  return value >= 10000 ? compact(value, 1000, "K") : { text: count(value), compact: false };
}

/** All copy shown by the panel, in the interface's language. */
export function copy(lang: Lang): Copy {
  if (lang === "en") {
    return {
      lang,
      region: "Today overview",
      labels: EN,
      unit: "",
      caption(s, key) {
        switch (key) {
          case "overdue":
            return s.overdue > 0 ? "past due" : "none overdue";
          case "today":
            return s.today > 0 ? "due today" : "nothing due today";
          case "done":
            return s.doneToday > 0 ? "incl. catch-ups" : "nothing done yet";
          case "plan":
            return s.hasPlan ? "to do + done" : "nothing planned";
        }
      },
      pct(s, wide) {
        if (!s.hasPlan) return wide ? "today rate —" : "—";
        return wide ? `today rate ${s.pct}%` : `${s.pct}%`;
      },
      progress: (s) => (s.hasPlan ? `Today's rate ${s.pct}%` : "nothing planned today"),
      figure: enFigure,
      spoken: (key, value) => `${EN[key]}: ${count(value)}`,
    };
  }
  return {
    lang,
    region: "今日概览",
    labels: ZH,
    unit: "项",
    caption(s, key) {
      switch (key) {
        case "overdue":
          return s.overdue > 0 ? "逾期未完成" : "没有逾期";
        case "today":
          return s.today > 0 ? "今天到期" : "今天没有待办";
        case "done":
          return s.doneToday > 0 ? "含补做与提前" : "今天还没有完成";
        case "plan":
          return s.hasPlan ? "待办 + 完成" : "今天没有安排";
      }
    },
    pct(s, wide) {
      if (!s.hasPlan) return wide ? "今日完成率 —" : "—";
      return wide ? `今日完成率 ${s.pct}%` : `${s.pct}%`;
    },
    progress: (s) => (s.hasPlan ? `今日完成率 ${s.pct}%` : "今天还没有安排"),
    figure: zhFigure,
    spoken: (key, value) => `${ZH[key]} ${count(value)} 项`,
  };
}

/** Copy of the plugin's settings page: one choice, three styles. Kept for the first design preview;
 * the settings page itself reads `settingsText`. */
export interface StyleText {
  /** Section heading above the choice. */
  section: string;
  /** Label of the row that holds the segmented control. */
  row: string;
  /** Short note under that label. */
  rowSub: string;
  preview: string;
  previewNote: string;
  names: Record<Style, string>;
  hints: Record<Style, string>;
}

export function styleText(lang: Lang): StyleText {
  if (lang === "en") {
    return {
      section: "Overview strip",
      row: "Style",
      rowSub: "top of Next",
      preview: "Preview",
      previewNote: "Drawn from your own tasks, exactly as the strip at the top of Next.",
      names: { ledger: "Ledger", headline: "Headline", line: "One line" },
      hints: {
        ledger: "Four equal columns, big numerals and one bar under them showing today's done and to do, with today's rate beside it. The calmest, closest to the original.",
        headline: "The most urgent number leads — overdue first, then today — with the other three beside it.",
        line: "Labels and numbers share one line, about 19 px shorter than Ledger. Quietest; from three digits on, the label steps above its number.",
      },
    };
  }
  return {
    section: "顶部概览",
    row: "样式",
    rowSub: "接下来顶部",
    preview: "效果预览",
    previewNote: "用你的事项实时画出来，和“接下来”顶部的那一条完全一致。",
    names: { ledger: "报刊条", headline: "头条", line: "一行" },
    hints: {
      ledger: "四栏等分、大数字，底部一条今日构成条（完成 + 待办）和今日完成率。最稳，也最接近原来的样子。",
      headline: "把最紧急的数放大做头条——先看已逾期，其次今日待办——其余三项收在右侧。",
      line: "标签和数字压在同一行，比报刊条矮约 19 px，最安静；数字到三位数时会自动叠成两行。",
    },
  };
}
