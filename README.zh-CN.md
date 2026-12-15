# Animated Data Charts

<p align="right"><a href="README.md">English</a> · <strong>简体中文</strong></p>

> **同一份数据，真正动起来。** 面向 AI 编程助手的零依赖、60fps 模块化 SVG 动态数据可视化 Skill —— 既支持按需抽取 1–2 个图表嵌入任意现有网页 / Mini App（继承宿主配色与布局），也支持一键构建 16 图亮暗双主题交互看板。

[![Live Demo](https://img.shields.io/badge/Live_Demo-mxhan.com%2Flib%2Fanimated--charts-6c9bf2?style=for-the-badge&logo=cloudflare&logoColor=white)](https://mxhan.com/lib/animated-charts/)
[![Charts](https://img.shields.io/badge/Animated_Charts-16_Modular-a774e8?style=for-the-badge)](https://mxhan.com/lib/animated-charts/)
[![Zero Deps](https://img.shields.io/badge/Dependencies-0_External_Libs-e58d4e?style=for-the-badge)](#架构与设计)
[![License: MIT](https://img.shields.io/badge/License-MIT-28c840?style=for-the-badge)](LICENSE)

---

## 在线演示

👉 **[https://mxhan.com/lib/animated-charts/](https://mxhan.com/lib/animated-charts/)**

![Animated Data Charts 动态总览](assets/demo.gif)

---

## 16 种内置模块化动态图表

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>01 · 柱状图竞速（Bar Chart Race）</strong><br/>
      <sub>柱长平滑增长、帧率无关 Y 轴实时超车、自适应刻度与时间轴拖动</sub><br/><br/>
      <img src="assets/gallery/01-bar-chart-race.gif" alt="01 柱状图竞速" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>02 · 动态矩形树图（Treemap）</strong><br/>
      <sub>Squarified 60fps 时间轴面积演化 + 点击/键盘下钻与面包屑返回</sub><br/><br/>
      <img src="assets/gallery/02-treemap.gif" alt="02 动态矩形树图" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>03 · 图表变形（Chart Morph）</strong><br/>
      <sub>同一批 SVG 顶点在环形图 ↔ 柱状图间逐顶点精确几何插值自动循环</sub><br/><br/>
      <img src="assets/gallery/03-chart-morph.gif" alt="03 图表变形" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>04 · 单位矩阵图（Unit Chart）</strong><br/>
      <sub>自适应发光圆角方块弹性飞入，支持按分组 / 类别 / 波浪矩阵实时重排</sub><br/><br/>
      <img src="assets/gallery/04-unit-chart.gif" alt="04 单位矩阵图" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>05 · 接力桑基图（Sankey Diagram）</strong><br/>
      <sub>左→中→右 5 阶段接力流式加载、独立分流比例与发光粒子流动</sub><br/><br/>
      <img src="assets/gallery/05-sankey-diagram.gif" alt="05 接力桑基图" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>06 · 动态气泡图（Animated Bubble）</strong><br/>
      <sub>自适应坐标轴，频次 × 日均强度 × 面积总量，配 3.4px 高亮发光尾迹</sub><br/><br/>
      <img src="assets/gallery/06-animated-bubble.gif" alt="06 动态气泡图" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>07 · 流动流图（Streamgraph）</strong><br/>
      <sub>Silhouette 居中基线平滑流带，2.5s 连续亚像素展开与同步扫描线</sub><br/><br/>
      <img src="assets/gallery/07-streamgraph.gif" alt="07 流动流图" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>08 · 阶梯瀑布图（Waterfall Chart）</strong><br/>
      <sub>数学严格守恒：从总量基准逐级错峰扣减并精确收敛至最终结余</sub><br/><br/>
      <img src="assets/gallery/08-waterfall-chart.gif" alt="08 阶梯瀑布图" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>09 · 折线图竞速（Line Chart Race）</strong><br/>
      <sub>多条发光曲线随时间轴向右绘制，自适应 Y 轴与双向有界防碰撞排位徽章</sub><br/><br/>
      <img src="assets/gallery/09-line-chart-race.gif" alt="09 折线图竞速" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>10 · 动态雷达图（Animated Radar）</strong><br/>
      <sub>全真实数据驱动的六维半透明发光面积跨阶段平滑膨胀变形与顶点脉冲</sub><br/><br/>
      <img src="assets/gallery/10-animated-radar.gif" alt="10 动态雷达图" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>11 · 旭日图下钻（Zoomable Sunburst）</strong><br/>
      <sub>零每帧 DOM 重建径向扫掠展开，支持点击/键盘下钻与圆心返回上级</sub><br/><br/>
      <img src="assets/gallery/11-zoomable-sunburst.gif" alt="11 旭日图下钻" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>12 · 热力日历矩阵（Calendar Heatmap）</strong><br/>
      <sub>真实 ISO 星期对齐、对角波浪弹出与亮暗双主题 WCAG 高对比度色阶</sub><br/><br/>
      <img src="assets/gallery/12-calendar-heatmap.gif" alt="12 热力日历矩阵" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>13 · 动态漏斗图（Animated Funnel）</strong><br/>
      <sub>数据驱动梯形转化层自上而下依次灌注展开，右侧同步标注步进转化率</sub><br/><br/>
      <img src="assets/gallery/13-animated-funnel.gif" alt="13 动态漏斗图" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>14 · 弦图流向（Chord Diagram）</strong><br/>
      <sub>精确双向弧长零截断分配、二次贝塞尔协作弦带与轨道脉冲粒子</sub><br/><br/>
      <img src="assets/gallery/14-chord-diagram.gif" alt="14 弦图流向" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>15 · 蜂群散点分布（Animated Beeswarm）</strong><br/>
      <sub>车道内碰撞排斥成簇，支持单轴总览 ↔ 按系列分层平滑飞散重组</sub><br/><br/>
      <img src="assets/gallery/15-animated-beeswarm.gif" alt="15 蜂群散点分布" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>16 · 动态坡度排行（Bump / Slope Chart）</strong><br/>
      <sub>三次贝塞尔排名丝带跨越自适应时间窗口平滑展开，带悬停/聚焦隔离</sub><br/><br/>
      <img src="assets/gallery/16-bump-slope-chart.gif" alt="16 动态坡度排行" width="100%" />
    </td>
  </tr>
</table>

---

## 架构与设计

```text
animated-data-charts/
├── SKILL.md                      # Agent Skill 规范（双语触发词、嵌入/看板/GIF 模式分流、通用数据 Schema）
├── README.md                     # 英文文档（默认）
├── README.zh-CN.md               # 简体中文文档
├── charts/
│   ├── core.js                   # 共享内核：统一 rAF 调度器、自适应刻度、防 XSS Tooltip、ADC.mount
│   └── 01..16-*.js               # 16 个独立模块化图表文件（每个 6–13 KB，按需加载）
├── templates/
│   ├── dashboard-shell.html      # 单一事实源 HTML/CSS 外壳（Dark + Light 高对比度色板）
│   └── bento-16-charts.html      # 自动构建的零依赖、单文件自包含 16 图 Bento 看板
├── scripts/
│   └── build_demo.py             # 严格对账的确定性 Mock 数据生成与单文件构建脚本
└── assets/
    ├── demo.gif                  # 顶部总览动图（24fps）
    └── gallery/                  # 16 张单图独立 24fps 动图
```

- **按需模块化嵌入**：仅加载 `charts/core.js` + 1–2 个 `charts/NN-*.js` 即可把 60fps 动态图表嵌入现有网页或 Mini App，自动继承宿主配色与卡片宽度。
- **零外部依赖 & 零空闲功耗**：纯原生 SVG + 单一共享 `requestAnimationFrame` 调度器，滚出视口或动画完成后彻底停止空转；遵循 `prefers-reduced-motion`，且绝不打断用户手动暂停或拖动的图表。
- **任意数据自适应与数学严谨**：支持任意天数（`N >= 2`）、任意系列数与任意量级；修复了日历真实星期对齐、瀑布图严格守恒、弦图零截断分配与亮色模式对比度。

---

## 快速上手（Agent Skill 安装）

兼容 **OpenMausBot / Antigravity / Claude Code / Codex / OpenCode / Pi**：

```bash
git clone https://github.com/MashellHan/animated-data-charts.git ~/.agents/skills/animated-data-charts
```

本地重新构建单文件 16 图演示页面：

```bash
python3 scripts/build_demo.py
```

---

## License

MIT
