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

![Animated Data Charts 动态总览](assets/demo.gif)

---

## 16 种内置高级动态图表

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>01 · 柱状图竞速（Bar Chart Race）</strong><br/>
      <sub>柱长平滑增长、Y 轴实时超车换位、分类徽章与时间轴拖动</sub><br/><br/>
      <img src="assets/gallery/01-bar-chart-race.gif" alt="01 柱状图竞速" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>02 · 动态矩形树图（Treemap）</strong><br/>
      <sub>Squarified 60fps 时间轴面积演化 + 仓库点击下钻与面包屑返回</sub><br/><br/>
      <img src="assets/gallery/02-treemap.gif" alt="02 动态矩形树图" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>03 · 图表变形（Chart Morph）</strong><br/>
      <sub>同一批 SVG 顶点在环形图 ↔ 柱状图间逐顶点几何插值自动循环</sub><br/><br/>
      <img src="assets/gallery/03-chart-morph.gif" alt="03 图表变形" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>04 · 单位矩阵图（Unit Chart）</strong><br/>
      <sub>发光圆角方块弹性飞入，支持按仓库 / 分类 / 波浪矩阵实时重排</sub><br/><br/>
      <img src="assets/gallery/04-unit-chart.gif" alt="04 单位矩阵图" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>05 · 接力桑基图（Sankey Diagram）</strong><br/>
      <sub>左→中→右 5 阶段接力流式加载，完成后持续发光粒子流动</sub><br/><br/>
      <img src="assets/gallery/05-sankey-diagram.gif" alt="05 接力桑基图" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>06 · 动态气泡图（Animated Bubble）</strong><br/>
      <sub>频次 × 日均强度 × 面积总量，配 3.4px 高亮发光轨迹尾迹</sub><br/><br/>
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
      <sub>从总量基准出发，各拆解台阶错峰向下级联生长并点亮虚线连接</sub><br/><br/>
      <img src="assets/gallery/08-waterfall-chart.gif" alt="08 阶梯瀑布图" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>09 · 折线图竞速（Line Chart Race）</strong><br/>
      <sub>多条发光曲线随时间轴向右绘制，自适应 Y 轴与防碰撞排位徽章</sub><br/><br/>
      <img src="assets/gallery/09-line-chart-race.gif" alt="09 折线图竞速" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>10 · 动态雷达图（Animated Radar）</strong><br/>
      <sub>六维半透明发光面积跨阶段平滑膨胀变形，配顶点呼吸脉冲</sub><br/><br/>
      <img src="assets/gallery/10-animated-radar.gif" alt="10 动态雷达图" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>11 · 旭日图下钻（Zoomable Sunburst）</strong><br/>
      <sub>同心扇环径向扫掠展开，点击扇区下钻子层级、点击圆心返回上级</sub><br/><br/>
      <img src="assets/gallery/11-zoomable-sunburst.gif" alt="11 旭日图下钻" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>12 · 热力日历矩阵（Calendar Heatmap）</strong><br/>
      <sub>30 天周历按对角波浪依次弹出，支持 Token / PR / Commit 色阶切换</sub><br/><br/>
      <img src="assets/gallery/12-calendar-heatmap.gif" alt="12 热力日历矩阵" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>13 · 动态漏斗图（Animated Funnel）</strong><br/>
      <sub>梯形转化层自上而下依次灌注展开，右侧同步标注每步转化率</sub><br/><br/>
      <img src="assets/gallery/13-animated-funnel.gif" alt="13 动态漏斗图" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>14 · 弦图流向（Chord Diagram）</strong><br/>
      <sub>外环节点按序点亮、二次贝塞尔协作弦带连结与轨道脉冲粒子</sub><br/><br/>
      <img src="assets/gallery/14-chord-diagram.gif" alt="14 弦图流向" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>15 · 蜂群散点分布（Animated Beeswarm）</strong><br/>
      <sub>180 颗日样本碰撞排斥自动成簇，支持单轴总览 ↔ 按模型分层重组</sub><br/><br/>
      <img src="assets/gallery/15-animated-beeswarm.gif" alt="15 蜂群散点分布" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>16 · 动态坡度排行（Bump / Slope Chart）</strong><br/>
      <sub>三次贝塞尔排名丝带跨越 5 周平滑展开，带序号节点与悬停聚焦</sub><br/><br/>
      <img src="assets/gallery/16-bump-slope-chart.gif" alt="16 动态坡度排行" width="100%" />
    </td>
  </tr>
</table>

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
    ├── demo.gif                  # 顶部总览动图（24fps 丝滑录制）
    └── gallery/                   # 16 张单图独立 24fps 动图
```

- **零外部依赖**：纯原生 SVG + `requestAnimationFrame`，无需 CDN，可直接嵌入离线 Mini App 沙箱或静态站点。
- **暗夜玻璃质感**：深午夜蓝径向微光底色、8 组双色高光渐变、等宽数字（`tabular-nums`）、全量 16 图统一播放/暂停控制，以及可视区内每 60 秒自动重播。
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
