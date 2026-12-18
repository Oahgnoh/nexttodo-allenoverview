# 概览组件

在“接下来”顶部显示两张卡片：**概览数字条** 和 **完成热力图**，可以分别开关。桌面端的菜单栏小窗里也会显示同一套卡片。只读事项，没有独立页面。

[English](README.en.md)

![概览组件](docs/hero.png)

## 功能一览

- **概览数字条**：一眼看清 **已逾期、今日待办、今日完成、今日合计** 四个数，并带今日完成率。三种样式：色块（默认）、四宫格、分栏；可开简洁版，只看四个数字。
- **完成热力图**：把每天完成的事项数铺成一张年历，颜色越深完成越多。两种显示方式：滚动一年（默认，最近 12 个月）、自然年（1 月 1 日到 12 月 31 日）；六套配色：松绿（默认）、暖橙、湖蓝、靛紫、玫红、石墨。可开简洁版，只留格子。
- **贴合主题**：浅色 / 深色自动适配，支持中文 / 英文，手机与宽屏各有布局。
- **设置即预览**：在设置页里开关卡片、切换样式 / 显示方式 / 配色，预览实时更新。
- **桌面菜单栏小窗**：Mac / Windows 菜单栏小窗里同款紧凑展示（接口 1.2+）。

## 样式预览

### 概览数字条：三种样式

| 色块（默认） | 四宫格 | 分栏 |
| :---: | :---: | :---: |
| ![色块](docs/overview-tiles.png) | ![四宫格](docs/overview-ring.png) | ![分栏](docs/overview-masthead.png) |

### 完成热力图：两种显示方式

| 滚动一年（默认） | 自然年 |
| :---: | :---: |
| ![滚动一年](docs/heatmap-rolling.png) | ![自然年](docs/heatmap-year.png) |

### 完成热力图：六套配色

![六套配色](docs/heatmap-palettes.png)

### 深色主题

![深色主题](docs/dark.png)

### 宽屏（两张卡片）

![宽屏](docs/wide.png)

### 桌面菜单栏小窗（紧凑）

![菜单栏小窗](docs/tray.png)

### 设置页

![设置页](docs/settings.png)

## 安装

在 NextTodo 的 **设置 → 插件 → 添加插件** 里贴入：

```
https://github.com/Oahgnoh/nexttodo-allenoverview
```

装好后会自动检查更新；也可以从 [Releases](https://github.com/Oahgnoh/nexttodo-allenoverview/releases) 下载 `plugin.zip` 安装。

## 说明

- **只统计“我的事项”**：自己的文件夹，以及有编辑权限的共享文件夹里未指派或指派给自己的事项；隐藏的插件文件夹与只读共享不计入。
- **今日完成** 包含补做逾期与提前完成；**今日合计** = 今日待办 + 今日完成；今天没有安排时完成率显示“—”。
- **权限**：只申请 `read`，不写入任何数据；显示偏好保存在 `nt.storage`，随账号同步到各设备。
- **兼容**：接口版本 1.0，支持手机与电脑。

## 版本

当前 **v1.9.0**，更新记录见 [Releases](https://github.com/Oahgnoh/nexttodo-allenoverview/releases)。

## 开发

```bash
npm install
npm run build          # 类型检查并打出 dist/plugin.zip
npm run check -- --strict
```

源码在 `src/`，样式在 `src/styles/`，中英文文案在 `src/strings.ts`、`src/heat-text.ts` 和 `src/settings-text.ts`。插件详情页显示的纯文字介绍在 `intro/`，构建时由 `scripts/pack-intro.mjs` 替换进插件包，本页的样式图不会打进插件。发版时同步升级 `plugin.json` 与 `package.json` 的版本号，打同名标签 `vX.Y.Z` 并推送，GitHub Actions 会自动构建并创建 Release。
