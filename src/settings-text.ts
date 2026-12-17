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
  styleSub: string;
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
  previewNote: string;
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
      cardsHint: "Cards switched off do not show at the top of Next; with both off the plugin shows nothing there.",
      overviewSection: "Overview strip",
      styleRow: "Style",
      styleSub: "top of Next",
      styleNames: { ledger: "Ledger", headline: "Headline", line: "One line" },
      styleHints: {
        ledger: "Four equal columns, big numerals and one bar under them showing today's done and to do, with today's rate beside it. The calmest, closest to the original.",
        headline: "The most urgent number leads — overdue first, then today's to-do — with the other three beside it.",
        line: "Labels and numbers share one line, about 19 px shorter than Ledger. Quietest; from three digits on, the label steps above its number.",
      },
      heatSection: "Completion heatmap",
      modeRow: "Layout",
      modeSub: { rolling: "Last 12 months · no gaps", year: "Jan–Dec · future faint" },
      modeNames: { rolling: "Rolling year", year: "Calendar year" },
      modeHints: {
        rolling: "Always the last 12 months: 53 weeks ending today, no gaps, more like a daily check-in streak.",
        year: "Shows the calendar year January–December: the future stays faint and the year can be switched, like a yearly review.",
      },
      paletteRow: "Color",
      paletteNames: { pine: "Pine", amber: "Amber", lake: "Lake", iris: "Iris", rose: "Rose", graphite: "Graphite" },
      paletteHints: {
        pine: "Pine: matches NextTodo's own green, quiet and familiar.",
        amber: "Amber: the warm orange from the reference, warm and eye-catching.",
        lake: "Lake: cool and clear, easy on a busy screen.",
        iris: "Iris: a little character, clear in light and dark.",
        rose: "Rose: lively, treats a finished day as a small reward.",
        graphite: "Graphite: no extra hue, just depth.",
      },
      preview: "Preview",
      previewNote: "Drawn from your own tasks, exactly as the cards at the top of Next.",
      previewEmpty: "Both cards are switched off, so nothing shows at the top of Next.",
    };
  }
  return {
    cardsSection: "卡片",
    cards: {
      overview: { name: "概览数字条", sub: "已逾期、今日待办、今日完成、今日合计" },
      heat: { name: "完成热力图", sub: "每天的完成记录" },
    },
    cardsHint: "关掉的卡片不会出现在“接下来”顶部；两张都关掉时，插件不在那里显示任何内容。",
    overviewSection: "概览数字条",
    styleRow: "样式",
    styleSub: "接下来顶部",
    styleNames: { ledger: "报刊条", headline: "头条", line: "一行" },
    styleHints: {
      ledger: "四栏等分、大数字，底部一条今日构成条（完成 + 待办）和今日完成率。最稳，也最接近原来的样子。",
      headline: "把最紧急的数放大做头条——先看已逾期，其次今日待办——其余三项收在右侧。",
      line: "标签和数字压在同一行，比报刊条矮约 19 px，最安静；数字到三位数时会自动叠成两行。",
    },
    heatSection: "完成热力图",
    modeRow: "显示方式",
    modeSub: { rolling: "最近 12 个月 · 没有空白", year: "1–12 月 · 未来留白" },
    modeNames: { rolling: "滚动一年", year: "自然年" },
    modeHints: {
      rolling: "永远显示最近 12 个月：以今天为最后一列向前 53 周，没有空白，更有连续打卡的感觉。",
      year: "按自然年 1–12 月显示：未来留白，可以切换年份，更有年度总结的感觉。",
    },
    paletteRow: "颜色",
    paletteNames: { pine: "松绿", amber: "暖橙", lake: "湖蓝", iris: "靛紫", rose: "玫红", graphite: "石墨" },
    paletteHints: {
      pine: "松绿：与 NextTodo 主色一致，安静耐看。",
      amber: "暖橙：参考图里 CandyMind 的颜色，温暖醒目。",
      lake: "湖蓝：清爽冷静，适合信息密集的界面。",
      iris: "靛紫：带一点个性，深浅色下都清晰。",
      rose: "玫红：更有活力，把完成感当作奖励。",
      graphite: "石墨：不引入额外颜色，只表达深浅。",
    },
    preview: "效果预览",
    previewNote: "用你的事项实时画出来，和“接下来”顶部的卡片完全一致。",
    previewEmpty: "两张卡片都已关闭，不会显示在“接下来”顶部。",
  };
}
