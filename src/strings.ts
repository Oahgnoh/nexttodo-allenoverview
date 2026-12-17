import { count } from "./dom";
import type { Summary } from "./summary";

export type Lang = "zh" | "en";
export type Key = "today" | "planned" | "overdue" | "done";
export const KEYS: readonly Key[] = ["today", "planned", "overdue", "done"];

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
  /** 今日 / 计划 / 已逾期 / 已完成, or their English names. */
  labels: Record<Key, string>;
  /** Small suffix after a number: 项 in Chinese, nothing in English. */
  unit: string;
  /** One short line beside each label when the panel is wide. */
  caption(s: Summary, key: Key): string;
  /** How one column's number is written. */
  figure(value: number): Figure;
  /** Spoken label for one column, always with the exact number. */
  spoken(key: Key, value: number): string;
}

const ZH: Record<Key, string> = { today: "今日", planned: "计划", overdue: "已逾期", done: "已完成" };
const EN: Record<Key, string> = { today: "Today", planned: "Planned", overdue: "Overdue", done: "Done" };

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
      region: "Overview",
      labels: EN,
      unit: "",
      caption(s, key) {
        switch (key) {
          case "today":
            return s.today > 0 ? "due today" : s.doneToday > 0 ? `${s.doneToday} done today` : "nothing due";
          case "planned":
            return "unfinished";
          case "overdue":
            return s.overdue > 0 ? "past due" : "none overdue";
          case "done":
            return s.total > 0 ? `${s.pct}% complete` : "nothing yet";
        }
      },
      figure: enFigure,
      spoken: (key, value) => `${EN[key]}: ${count(value)}`,
    };
  }
  return {
    lang,
    region: "事项概览",
    labels: ZH,
    unit: "项",
    caption(s, key) {
      switch (key) {
        case "today":
          return s.today > 0 ? "今天到期" : s.doneToday > 0 ? `今天已完成 ${s.doneToday} 项` : "今天无到期";
        case "planned":
          return "未完成事项";
        case "overdue":
          return s.overdue > 0 ? "逾期未完成" : "没有逾期";
        case "done":
          return s.total > 0 ? `完成率 ${s.pct}%` : "还没有完成";
      }
    },
    figure: zhFigure,
    spoken: (key, value) => `${ZH[key]} ${count(value)} 项`,
  };
}
