# Animated Data Charts

<p align="right"><a href="README.md">English</a> · <strong>简体中文</strong></p>

> **同一份数据，真正动起来。** 面向 AI 编程助手的零依赖、60fps 暗夜玻璃质感动态数据可视化 Skill 与 16 种交互式动态图表仪表盘模板。

[![Live Demo](https://img.shields.io/badge/Live_Demo-mxhan.com%2Flib%2Fanimated--charts-6c9bf2?style=for-the-badge&logo=cloudflare&logoColor=white)](https://mxhan.com/lib/animated-charts/)
[![Charts](https://img.shields.io/badge/Animated_Charts-16_Built--in-a774e8?style=for-the-badge)](https://mxhan.com/lib/animated-charts/)
[![Zero Deps](https://img.shields.io/badge/Dependencies-0_External_Libs-e58d4e?style=for-the-badge)](#架构与设计)
[![License: MIT](https://img.shields.io/badge/License-MIT-28c840?style=for-the-badge)](LICENSE)

---

## 在线演示

👉 **[https://mxhan.com/lib/animated-charts/](https://mxhan.com/lib/animated-charts/)**

![Animated Data Charts Motion Demo](assets/demo.gif)

---

## 16 种内置高级动态图表

| # | 图表 | 布局 | 动效与交互亮点 |
| :-: | :--- | :-: | :--- |
| **01** | **柱状图竞速（Bar Chart Race）** | 全宽 12 栏 | 柱长平滑增长、Y 轴实时超车换位、分类图标徽章、自适应刻度轴与时间轴拖动 |
| **02** | **动态矩形树图（Treemap）** | 半宽 6 栏 | Squarified 算法，支持模型面积 60fps 时间轴演化 + 仓库点击下钻与面包屑返回 |
| **03** | **图表变形（Chart Morph）** | 半宽 6 栏 | 同一批 SVG 顶点在环形图 ↔ 柱状图间逐顶点几何插值，默认自动循环 |
| **04** | **单位矩阵图（Unit Chart）** | 半宽 6 栏 | 发光圆角方块弹性飞入落位，一键按仓库 / 分类 / 动态波浪矩阵重排 |
| **05** | **接力桑基图（Sankey Diagram）** | 全宽 12 栏 | 从左到右 5 阶段接力流式加载（源节点 → 一级流带 → 中列 → 二级流带 → 目标），完成后持续发光粒子流动 |
| **06** | **动态气泡图（Animated Bubble）** | 半宽 6 栏 | 频次 × 日均强度 × 面积总量，配 `3.4px` 高亮发光轨迹尾迹 |
| **07** | **流动流图（Streamgraph）** | 半宽 6 栏 | Silhouette 居中基线平滑流带，`2.5s` 连续亚像素插值展开与同步悬停扫描线 |
| **08** | **阶梯瀑布图（Waterfall Chart）** | 半宽 6 栏 | 从总量基准出发，各拆解台阶以 `0.82s` / `230ms` 错峰向下级联生长并点亮虚线连接 |
| **09** | **折线图竞速（Line Chart Race）** | 全宽 12 栏 | 多条发光曲线随时间轴向右绘制，自适应 Y 轴与防碰撞实时排位徽章 |
| **10** | **动态雷达图（Animated Radar）** | 半宽 6 栏 | 六维半透明发光面积跨阶段平滑膨胀变形，配顶点呼吸脉冲 |
| **11** | **旭日图下钻（Zoomable Sunburst）** | 半宽 6 栏 | 同心扇环径向扫掠展开，点击任意扇区下钻子层级，点击圆心返回上级 |
| **12** | **热力日历矩阵（Calendar Heatmap）** | 半宽 6 栏 | 30 天周历矩阵沿对角波浪依次弹出，支持 Token / PR / Commit 色阶实时切换 |
| **13** | **动态漏斗图（Animated Funnel）** | 半宽 6 栏 | 梯形转化层自上而下依次灌注展开，右侧同步标注每步转化率 |
| **14** | **弦图流向（Chord Diagram）** | 半宽 6 栏 | 外环节点按序点亮、二次贝塞尔协作弦带次第连结并伴随轨道脉冲粒子，悬停高亮单节点全连接 |
| **15** | **蜂群散点分布（Animated Beeswarm）** | 半宽 6 栏 | 180 颗日样本经碰撞排斥算法自动成簇，一键在单轴总览与按模型分层间飞散重组 |
| **16** | **动态坡度排行（Bump / Slope Chart）** | 全宽 12 栏 | 三次贝塞尔排名丝带跨越 5 个周期平滑展开，带序号节点与悬停单轨迹聚焦 |

---

## 架构与设计

```text
animated-data-charts/
├── SKILL.md                      # Agent Skill 核心规范（色板、缓动参数、16 图实现标准）
├── README.md                     # 英文文档（默认）
├── README.zh-CN.md               # 简体中文文档
├── templates/
│   └── bento-8-charts.html       # 零外网依赖、单文件自包含 16 图 Bento 模板
├── scripts/
│   └── build_demo.py             # 带偏置 Mock 数据生成与模板构建脚本
└── assets/
    └── demo.gif                  # 动态演示动图
```

- **零外部依赖**：纯原生 SVG + `requestAnimationFrame`，无需 CDN，可直接嵌入离线 Mini App 沙箱或静态站点。
- **暗夜玻璃质感**：深午夜蓝径向微光底色、8 组双色高光渐变、等宽数字（`tabular-nums`）、克制交互栏，以及可视区内每 60 秒自动重播。
- **1680px 宽视口平衡网格**：全宽（12 栏）核心时序/流向图与 2 列（6 + 6 栏）分析图严格成对编排，零空白孤卡，配合 `IntersectionObserver` 滚入触发进场。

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

## License

MIT
