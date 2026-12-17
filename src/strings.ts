import { count } from "./dom";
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
  /** Name of the completion rate: 今日完成率 / today rate. */
  rateName: string;
  /** Caption under the ring: the rate's name, or 今天没有安排 / nothing planned. */
  ringLabel(s: Summary): string;
  /** Line under the masthead rate: 3 / 5 项已完成, or 今天没有安排 / nothing planned today. */
  rateSub(s: Summary): string;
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
      rateName: "today rate",
      ringLabel: (s) => (s.hasPlan ? "today rate" : "nothing planned"),
      rateSub: (s) =>
        s.hasPlan ? `${count(s.doneToday)} of ${count(s.plan)} done today` : "nothing planned today",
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
    rateName: "今日完成率",
    ringLabel: (s) => (s.hasPlan ? "今日完成率" : "今天没有安排"),
    rateSub: (s) =>
      s.hasPlan ? `${count(s.doneToday)} / ${count(s.plan)} 项已完成` : "今天没有安排",
    figure: zhFigure,
    spoken: (key, value) => `${ZH[key]} ${count(value)} 项`,
  };
}
