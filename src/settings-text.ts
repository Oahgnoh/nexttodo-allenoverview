// Copy of the plugin's settings page: the switches for the two cards, the overview style, the
// heatmap's layout and colour, and the live preview's captions.

import type { Mode, PaletteId, Style } from "./prefs";
import type { Lang } from "./strings";

export interface SettingsText {
  cardsSection: string;
  cards: {
    overview: { name: string; sub: string };
    heat: { name: string; sub: string };
  };
  cardsHint: string;
  overviewSection: string;
  styleRow: string;
  styleNames: Record<Style, string>;
  styleHints: Record<Style, string>;
  heatSection: string;
  modeRow: string;
  modeSub: Record<Mode, string>;
  modeNames: Record<Mode, string>;
  modeHints: Record<Mode, string>;
  paletteRow: string;
  paletteNames: Record<PaletteId, string>;
  paletteHints: Record<PaletteId, string>;
  preview: string;
  previewEmpty: string;
}

export function settingsText(lang: Lang): SettingsText {
  if (lang === "en") {
    return {
      cardsSection: "Cards",
      cards: {
        overview: { name: "Overview strip", sub: "Overdue, to do, done and today's total" },
        heat: { name: "Completion heatmap", sub: "What you finished, day by day" },
      },
      cardsHint: "Cards switched off do not show at the top of Next.",
      overviewSection: "Overview strip",
      styleRow: "Style",
      styleNames: { ledger: "Ledger", headline: "Headline", line: "One line" },
      styleHints: {
        ledger: "Four equal columns and big numerals; the bar shows today's done and to do.",
        headline: "The most urgent number leads; the other three stack on the right.",
        line: "Label and number share one line — the shortest; three digits stack.",
      },
      heatSection: "Completion heatmap",
      modeRow: "Layout",
      modeSub: { rolling: "Last 12 months · no gaps", year: "Jan–Dec · future faint" },
      modeNames: { rolling: "Rolling year", year: "Calendar year" },
      modeHints: {
        rolling: "53 weeks ending today, no gaps.",
        year: "January–December, the future faint, past years switchable.",
      },
      paletteRow: "Color",
      paletteNames: { pine: "Pine", amber: "Amber", lake: "Lake", iris: "Iris", rose: "Rose", graphite: "Graphite" },
      paletteHints: {
        pine: "Matches NextTodo's own green, quiet and familiar.",
        amber: "The warm orange of the reference, eye-catching.",
        lake: "Cool and clear on a busy screen.",
        iris: "A little character, clear in light and dark.",
        rose: "Lively — a small reward for a finished day.",
        graphite: "No extra hue, just depth.",
      },
      preview: "Preview",
      previewEmpty: "Both cards are switched off, so nothing shows at the top of Next.",
    };
  }
  return {
    cardsSection: "卡片",
    cards: {
      overview: { name: "概览数字条", sub: "已逾期、今日待办、今日完成、今日合计" },
      heat: { name: "完成热力图", sub: "每天的完成记录" },
    },
    cardsHint: "关掉的卡片不会出现在“接下来”顶部。",
    overviewSection: "概览数字条",
    styleRow: "样式",
    styleNames: { ledger: "报刊条", headline: "头条", line: "一行" },
    styleHints: {
      ledger: "四栏等分、大数字，底条看今日完成与待办。",
      headline: "最紧急的数放大做头条，其余三项收在右侧。",
      line: "标签与数字同一行，最矮；三位数自动叠两行。",
    },
    heatSection: "完成热力图",
    modeRow: "显示方式",
    modeSub: { rolling: "最近 12 个月 · 没有空白", year: "1–12 月 · 未来留白" },
    modeNames: { rolling: "滚动一年", year: "自然年" },
    modeHints: {
      rolling: "以今天为最后一列，向前 53 周，没有空白。",
      year: "按 1–12 月显示，未来留白，可切换往年。",
    },
    paletteRow: "颜色",
    paletteNames: { pine: "松绿", amber: "暖橙", lake: "湖蓝", iris: "靛紫", rose: "玫红", graphite: "石墨" },
    paletteHints: {
      pine: "与 NextTodo 主色一致，安静耐看。",
      amber: "参考图的暖橙，温暖醒目。",
      lake: "清爽冷静，适合信息密集的界面。",
      iris: "带一点个性，深浅色下都清晰。",
      rose: "更有活力，把完成感当作奖励。",
      graphite: "不引入额外颜色，只表达深浅。",
    },
    preview: "效果预览",
    previewEmpty: "两张卡片都已关闭，不会显示在“接下来”顶部。",
  };
}
