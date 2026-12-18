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
  overviewSimpleRow: string;
  overviewSimpleSub: string;
  heatSection: string;
  modeRow: string;
  modeSub: Record<Mode, string>;
  modeNames: Record<Mode, string>;
  modeHints: Record<Mode, string>;
  paletteRow: string;
  paletteHints: Record<PaletteId, string>;
  heatSimpleRow: string;
  heatSimpleSub: string;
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
      styleNames: { tiles: "Blocks", ring: "Quad", masthead: "Columns" },
      styleHints: {
        tiles: "Four tinted tiles with coloured numerals; a bar for today.",
        ring: "The four numbers sit 2 × 2; a ring shows today's rate.",
        masthead: "Four numbers in a row; a big rate sits above them.",
      },
      overviewSimpleRow: "Simple",
      overviewSimpleSub: "Just the four numbers, no rate",
      heatSection: "Completion heatmap",
      modeRow: "Layout",
      modeSub: { rolling: "Last 12 months · no gaps", year: "Jan–Dec · future faint" },
      modeNames: { rolling: "Rolling year", year: "Calendar year" },
      modeHints: {
        rolling: "53 weeks ending today, no gaps.",
        year: "January–December, the future faint, past years switchable.",
      },
      paletteRow: "Color",
      paletteHints: {
        pine: "Matches NextTodo's own green, quiet and familiar.",
        amber: "The warm orange of the reference, eye-catching.",
        lake: "Cool and clear on a busy screen.",
        iris: "A little character, clear in light and dark.",
        rose: "Lively — a small reward for a finished day.",
        graphite: "No extra hue, just depth.",
      },
      heatSimpleRow: "Simple",
      heatSimpleSub: "Just the grid, no labels or legend",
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
    styleNames: { tiles: "色块", ring: "四宫格", masthead: "分栏" },
      styleHints: {
        tiles: "四块浅底格配同色数字，底条是今日完成进度。",
        ring: "四个数字 2×2 排布，进度环突出今日完成率。",
        masthead: "一排四栏数字，大号完成率在上方。",
      },
    overviewSimpleRow: "简洁版",
    overviewSimpleSub: "去掉完成率，只看四个数字",
    heatSection: "完成热力图",
    modeRow: "显示方式",
    modeSub: { rolling: "最近 12 个月 · 没有空白", year: "1–12 月 · 未来留白" },
    modeNames: { rolling: "滚动一年", year: "自然年" },
    modeHints: {
      rolling: "以今天为最后一列，向前 53 周，没有空白。",
      year: "按 1–12 月显示，未来留白，可切换往年。",
    },
    paletteRow: "颜色",
    paletteHints: {
      pine: "与 NextTodo 主色一致，安静耐看。",
      amber: "参考图的暖橙，温暖醒目。",
      lake: "清爽冷静，适合信息密集的界面。",
      iris: "带一点个性，深浅色下都清晰。",
      rose: "更有活力，把完成感当作奖励。",
      graphite: "不引入额外颜色，只表达深浅。",
    },
    heatSimpleRow: "简洁版",
    heatSimpleSub: "只留格子，去掉月份、说明与色条",
    preview: "效果预览",
    previewEmpty: "两张卡片都已关闭，不会显示在“接下来”顶部。",
  };
}
