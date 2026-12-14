# Animated Data Charts — Agent Skill

> **同一份数据，真正动起来。** Zero-dependency, 60fps dark-glassmorphic animated data visualization skill & interactive bento dashboard template for AI coding agents.

[![Live Demo](https://img.shields.io/badge/Live_Demo-mxhan.com%2Fcharts-6c9bf2?style=for-the-badge&logo=cloudflare&logoColor=white)](https://mxhan.com/charts/)
[![Charts](https://img.shields.io/badge/Animated_Charts-8_Built--in_%E2%86%92_16_Planned-a774e8?style=for-the-badge)](https://mxhan.com/charts/)
[![Zero Deps](https://img.shields.io/badge/Dependencies-0_External_Libs-e58d4e?style=for-the-badge)](#architecture)
[![License: MIT](https://img.shields.io/badge/License-MIT-28c840?style=for-the-badge)](LICENSE)

---

## Live Demo

👉 **在线互动体验：[https://mxhan.com/charts/](https://mxhan.com/charts/)**

单页全展开宽视口（`1420px`）1 栏 / 2 栏 Bento 混排，内置带阶段反超与帕累托偏置的 Mock 数据，滚动到每张卡片自动触发 60fps 进场动效。

### 首屏预览（Bar Chart Race + Treemap + Chart Morph）

![Hero Preview](assets/preview-hero.png)

### 8 图全展开全景实拍

![Full Bento Dashboard Preview](assets/preview-full.png)

---

## 8 种内置高级动态图表

| # | 图表名称 | 英文名 | 布局 | 核心动效与交互亮点 |
| :-: | :--- | :--- | :-: | :--- |
| **01** | **柱状图竞速** | Bar Chart Race | 全宽 12 栏 | 随时间轴推进实时增长并平滑交换 Y 轴排名超车，配图标徽章、渐变高光柱条与自适应刻度轴 |
| **02** | **动态矩形树图** | Treemap | 半宽 6 栏 | Squarified 算法，支持**模型面积随时间轴 60fps 演化** + **仓库分布点击下钻**与面包屑返回 |
| **03** | **图表变形** | Chart Morph | 半宽 6 栏 | 同一组 SVG 顶点在**环形图 ↔ 柱状图**间 `1.65s` 逐顶点几何插值（默认自动循环，环形停 `2.7s` / 柱状停 `3.5s`） |
| **04** | **单位矩阵图** | Unit Chart | 半宽 6 栏 | 发光圆角方块从底部弧线弹性飞入落位，支持按仓库 / 分类聚合 / 动态波浪矩阵一键物理重排 |
| **05** | **接力桑基图** | Sankey Diagram | 全宽 12 栏 | **从左到右 5 阶段接力流式加载**（源节点 → 一级流带 → 中列节点 → 二级流带 → 目标节点），完成后保留发光粒子持续流动 |
| **06** | **动态气泡图** | Animated Bubble | 半宽 6 栏 | X 轴频次 × Y 轴日均强度 × 面积总量，配 `3.4px` 加粗高亮发光轨迹尾迹与 `3.0 天/秒` 明快推进 |
| **07** | **流动流图** | Streamgraph | 半宽 6 栏 | Silhouette 居中基线平滑流带，`2.5s` 连续亚像素插值展开与同步扫描线，鼠标滑过逐日检视 |
| **08** | **阶梯瀑布图** | Waterfall Chart | 半宽 6 栏 | 从总量基准出发，各拆解台阶以 `0.82s` / `230ms` 错峰向下级联生长，虚线连接线依次点亮 |

---

## 架构与设计原则

```text
animated-data-charts/
├── SKILL.md                      # Agent Skill 核心规范（色板、缓动参数、8 图实现标准）
├── templates/
│   └── bento-8-charts.html       # 零外网依赖、单文件自包含 8 图全展开 Bento 模板
├── scripts/
│   └── build_demo.py             # 带偏置 Mock 数据生成与模板构建脚本
└── assets/
    ├── preview-hero.png          # 首屏实拍截图
    └── preview-full.png          # 8 图全展开全景实拍
```

- **零外部依赖**：纯原生 SVG + `requestAnimationFrame`，不依赖 CDN，可直接嵌入离线 Mini App 沙箱或静态站点。
- **暗夜玻璃质感**：深午夜蓝径向微光底色 + 8 组双色高光渐变 + 等宽数字（`tabular-nums`）+ 克制交互栏（无冗余重播按钮）。
- **视口触发编排**：`IntersectionObserver` 保证页面下方图表在用户滚动到位时完整播放进场动画。

---

## 快速上手（Agent Skill 安装）

兼容 **OpenMausBot / Antigravity / Claude Code / Codex / OpenCode / Pi**：

```bash
git clone https://github.com/MashellHan/animated-data-charts.git ~/.agents/skills/animated-data-charts
```

本地重新生成演示页面：

```bash
python3 scripts/build_demo.py
```

---

## 路线图：从 8 图扩展至 16 图（原子小 PR）

计划按 **1 图 = 1 独立小 PR** 持续扩充：
- `09` **折线图竞速（Line Chart Race）** · `10` **动态雷达图（Animated Radar）** · `11` **旭日图下钻（Zoomable Sunburst）** · `12` **热力日历矩阵（Animated Calendar Heatmap）**
- `13` **动态漏斗图（Animated Funnel）** · `14` **弦图流向（Chord Diagram）** · `15` **蜂群散点分布（Beeswarm Plot）** · `16` **动态坡度排行（Bump / Slope Chart）**

## License

MIT
