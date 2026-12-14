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

![Animated Data Charts Motion Overview](assets/demo.gif)

---

## 16 Built-in Animated Charts

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>01 · Bar Chart Race</strong><br/>
      <sub>Smooth bar growth, live Y-axis overtaking, icon badges & timeline scrubber</sub><br/><br/>
      <img src="assets/gallery/01-bar-chart-race.gif" alt="01 Bar Chart Race" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>02 · Treemap</strong><br/>
      <sub>Squarified 60fps timeline area morphing + click-to-drill-down & breadcrumbs</sub><br/><br/>
      <img src="assets/gallery/02-treemap.gif" alt="02 Treemap" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>03 · Chart Morph</strong><br/>
      <sub>True vertex-by-vertex polar Donut ↔ Cartesian Bar SVG polygon morphing</sub><br/><br/>
      <img src="assets/gallery/03-chart-morph.gif" alt="03 Chart Morph" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>04 · Unit Chart</strong><br/>
      <sub>Spring-overshoot glowing unit blocks with repo / category / wave re-layout</sub><br/><br/>
      <img src="assets/gallery/04-unit-chart.gif" alt="04 Unit Chart" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>05 · Sankey Diagram</strong><br/>
      <sub>5-stage left-to-right cascade load + continuous luminous flow particles</sub><br/><br/>
      <img src="assets/gallery/05-sankey-diagram.gif" alt="05 Sankey Diagram" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>06 · Animated Bubble</strong><br/>
      <sub>Frequency × daily intensity × total area with bright 3.4px trajectory trails</sub><br/><br/>
      <img src="assets/gallery/06-animated-bubble.gif" alt="06 Animated Bubble" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>07 · Streamgraph</strong><br/>
      <sub>Silhouette centered ribbons, 2.5s continuous sub-pixel reveal & synced scanline</sub><br/><br/>
      <img src="assets/gallery/07-streamgraph.gif" alt="07 Streamgraph" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>08 · Waterfall Chart</strong><br/>
      <sub>Staggered cascade from total baseline through deductions to net balance</sub><br/><br/>
      <img src="assets/gallery/08-waterfall-chart.gif" alt="08 Waterfall Chart" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>09 · Line Chart Race</strong><br/>
      <sub>Glowing multi-series curves drawing across time with collision-free rank badges</sub><br/><br/>
      <img src="assets/gallery/09-line-chart-race.gif" alt="09 Line Chart Race" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>10 · Animated Radar</strong><br/>
      <sub>Multi-phase translucent 6-axis polygon morphing with pulsing vertex nodes</sub><br/><br/>
      <img src="assets/gallery/10-animated-radar.gif" alt="10 Animated Radar" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>11 · Zoomable Sunburst</strong><br/>
      <sub>Radial sweep reveal with click-to-drill-down sectors and center hub return</sub><br/><br/>
      <img src="assets/gallery/11-zoomable-sunburst.gif" alt="11 Zoomable Sunburst" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>12 · Calendar Heatmap</strong><br/>
      <sub>Diagonal wave pop-in across 30-day matrix with Token / PR / Commit ramps</sub><br/><br/>
      <img src="assets/gallery/12-calendar-heatmap.gif" alt="12 Calendar Heatmap" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>13 · Animated Funnel</strong><br/>
      <sub>Top-to-bottom pouring trapezoid cascade with step conversion callouts</sub><br/><br/>
      <img src="assets/gallery/13-animated-funnel.gif" alt="13 Animated Funnel" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>14 · Chord Diagram</strong><br/>
      <sub>Sequential outer arc reveal, quadratic Bézier ribbons, orbital pulses & hover focus</sub><br/><br/>
      <img src="assets/gallery/14-chord-diagram.gif" alt="14 Chord Diagram" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>15 · Animated Beeswarm</strong><br/>
      <sub>Collision-packed 180-sample swarm re-clustering between single-axis and model lanes</sub><br/><br/>
      <img src="assets/gallery/15-animated-beeswarm.gif" alt="15 Animated Beeswarm" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>16 · Bump / Slope Chart</strong><br/>
      <sub>Smooth cubic Bézier rank ribbons sweeping across 5 weekly windows with hover isolation</sub><br/><br/>
      <img src="assets/gallery/16-bump-slope-chart.gif" alt="16 Bump / Slope Chart" width="100%" />
    </td>
  </tr>
</table>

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
    ├── demo.gif                  # Hero motion overview (24fps)
    └── gallery/                   # 16 per-chart smooth 24fps GIF demos
```

- **Zero External Dependencies**: Pure SVG + `requestAnimationFrame` — works offline and inside sandboxed Mini Apps without CDN fetches.
- **Dark Glassmorphic Aesthetic**: Midnight radial canvas, 8 two-stop luminous gradients, `tabular-nums` counters, uniform play/pause controls on all 16 charts, and automatic 60-second replay while visible.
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
