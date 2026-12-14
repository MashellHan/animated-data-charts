# Animated Data Charts

<p align="right"><strong>English</strong> · <a href="README.zh-CN.md">简体中文</a></p>

> **Make the same dataset genuinely come alive.** A zero-dependency, 60fps dark-glassmorphic animated data visualization skill and 16-chart interactive dashboard template for AI coding agents.

[![Live Demo](https://img.shields.io/badge/Live_Demo-mxhan.com%2Flib%2Fanimated--charts-6c9bf2?style=for-the-badge&logo=cloudflare&logoColor=white)](https://mxhan.com/lib/animated-charts/)
[![Charts](https://img.shields.io/badge/Animated_Charts-16_Built--in-a774e8?style=for-the-badge)](https://mxhan.com/lib/animated-charts/)
[![Zero Deps](https://img.shields.io/badge/Dependencies-0_External_Libs-e58d4e?style=for-the-badge)](#architecture)
[![License: MIT](https://img.shields.io/badge/License-MIT-28c840?style=for-the-badge)](LICENSE)

---

## Live Demo

👉 **[https://mxhan.com/lib/animated-charts/](https://mxhan.com/lib/animated-charts/)**

![Animated Data Charts Motion Demo](assets/demo.gif)

---

## 16 Built-in Animated Charts

| # | Chart | Layout | Motion & Interaction Highlights |
| :-: | :--- | :-: | :--- |
| **01** | **Bar Chart Race** | Full (12-col) | Smooth bar growth, live Y-axis rank-swap overtaking, icon badges, adaptive ticks, timeline scrubber |
| **02** | **Treemap** | Half (6-col) | Squarified algorithm with 60fps live timeline area morphing + click-to-drill-down & breadcrumbs |
| **03** | **Chart Morph** | Half (6-col) | True vertex-by-vertex polar Donut ↔ Cartesian Bar SVG polygon morphing (auto-cycle enabled) |
| **04** | **Unit Chart** | Half (6-col) | Spring-overshoot glowing unit blocks with one-click re-layout (by repo / category / kinetic wave) |
| **05** | **Sankey Diagram** | Full (12-col) | 5-stage left-to-right cascade load (source → stage-1 ribbons → mid nodes → stage-2 → targets) + flow particles |
| **06** | **Animated Bubble** | Half (6-col) | Frequency × daily intensity × total area with bright `3.4px` glowing trajectory trails |
| **07** | **Streamgraph** | Half (6-col) | Silhouette centered smooth ribbons, `2.5s` continuous sub-pixel reveal & synced hover scanline |
| **08** | **Waterfall Chart** | Half (6-col) | Calm staggered cascade (`0.82s` / `230ms`) from total baseline through deductions to net balance |
| **09** | **Line Chart Race** | Full (12-col) | Glowing multi-series curves drawing across time with adaptive Y-axis & collision-free rank badges |
| **10** | **Animated Radar** | Half (6-col) | Multi-phase translucent polygon morphing across 6 dimensions with pulsing vertex indicators |
| **11** | **Zoomable Sunburst** | Half (6-col) | Radial sweep reveal, click any sector to drill down through hierarchy, click center hub to step back |
| **12** | **Calendar Heatmap** | Half (6-col) | Diagonal wave pop-in across 30-day weekly matrix with live Token / PR / Commit ramp switches |
| **13** | **Animated Funnel** | Half (6-col) | Top-to-bottom pouring trapezoid cascade with inline share and step-by-step conversion callouts |
| **14** | **Chord Diagram** | Half (6-col) | Sequential outer arc reveal, quadratic Bézier collaboration ribbons, orbital pulses & hover focus |
| **15** | **Animated Beeswarm** | Half (6-col) | Collision-packed swarm of 180 daily samples re-clustering between single-axis and per-model lanes |
| **16** | **Bump / Slope Chart** | Full (12-col) | Smooth cubic Bézier rank ribbons sweeping across 5 weekly windows with numbered rank nodes & hover isolation |

---

## Architecture

```text
animated-data-charts/
├── SKILL.md                      # Agent Skill specification (palette, easing, 16-chart standards)
├── README.md                     # English documentation (default)
├── README.zh-CN.md               # Simplified Chinese documentation
├── templates/
│   └── bento-8-charts.html       # Self-contained, zero-dependency 16-chart Bento template
├── scripts/
│   └── build_demo.py             # Deterministic biased mock data generator & template builder
└── assets/
    └── demo.gif                  # Motion showcase
```

- **Zero External Dependencies**: Pure SVG + `requestAnimationFrame` — works offline and inside sandboxed Mini Apps without CDN fetches.
- **Dark Glassmorphic Aesthetic**: Midnight radial canvas, 8 two-stop luminous gradients, `tabular-nums` counters, minimal controls, and automatic 60-second replay while visible.
- **Balanced 1680px Bento Grid**: Full-width (`span-12`) hero time-series/flow charts paired cleanly with 2-up (`span-6`) analytical cards and viewport-triggered `IntersectionObserver` entrances.

---

## Quick Start (Agent Skill)

Compatible with **OpenMausBot / Antigravity / Claude Code / Codex / OpenCode / Pi**:

```bash
git clone https://github.com/MashellHan/animated-data-charts.git ~/.agents/skills/animated-data-charts
```

Rebuild the standalone HTML dashboard locally:

```bash
python3 scripts/build_demo.py
```

---

## License

MIT
