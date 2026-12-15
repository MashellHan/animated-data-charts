# Animated Data Charts

<p align="right"><strong>English</strong> · <a href="README.zh-CN.md">简体中文</a></p>

> **Make the same dataset genuinely come alive.** A zero-dependency, 60fps modular SVG animated data visualization skill — embed 1–2 charts into any existing web app / Mini App or build a full 16-chart Dark/Light interactive dashboard.

[![Live Demo](https://img.shields.io/badge/Live_Demo-mxhan.com%2Flib%2Fanimated--charts-6c9bf2?style=for-the-badge&logo=cloudflare&logoColor=white)](https://mxhan.com/lib/animated-charts/)
[![Charts](https://img.shields.io/badge/Animated_Charts-16_Modular-a774e8?style=for-the-badge)](https://mxhan.com/lib/animated-charts/)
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
      <sub>Smooth bar growth, frame-rate-independent Y-axis overtaking, adaptive ticks & scrubber</sub><br/><br/>
      <img src="assets/gallery/01-bar-chart-race.gif" alt="01 Bar Chart Race" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>02 · Treemap</strong><br/>
      <sub>Squarified 60fps timeline area morphing + click/keyboard drill-down & breadcrumbs</sub><br/><br/>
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
      <sub>Adaptive spring-overshoot unit blocks with group / category / wave re-layout</sub><br/><br/>
      <img src="assets/gallery/04-unit-chart.gif" alt="04 Unit Chart" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>05 · Sankey Diagram</strong><br/>
      <sub>5-stage left-to-right cascade load + per-series split & luminous flow particles</sub><br/><br/>
      <img src="assets/gallery/05-sankey-diagram.gif" alt="05 Sankey Diagram" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>06 · Animated Bubble</strong><br/>
      <sub>Adaptive frequency × intensity × total area with bright 3.4px trajectory trails</sub><br/><br/>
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
      <sub>Mathematically conserved staggered cascade from total baseline to closing balance</sub><br/><br/>
      <img src="assets/gallery/08-waterfall-chart.gif" alt="08 Waterfall Chart" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>09 · Line Chart Race</strong><br/>
      <sub>Glowing multi-series curves drawing across time with bounded collision-free rank badges</sub><br/><br/>
      <img src="assets/gallery/09-line-chart-race.gif" alt="09 Line Chart Race" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>10 · Animated Radar</strong><br/>
      <sub>Data-derived multi-phase translucent 6-axis polygon morphing with pulsing vertex nodes</sub><br/><br/>
      <img src="assets/gallery/10-animated-radar.gif" alt="10 Animated Radar" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>11 · Zoomable Sunburst</strong><br/>
      <sub>Zero-DOM-churn radial sweep reveal with click/keyboard drill-down and center hub return</sub><br/><br/>
      <img src="assets/gallery/11-zoomable-sunburst.gif" alt="11 Zoomable Sunburst" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>12 · Calendar Heatmap</strong><br/>
      <sub>True ISO weekday alignment, diagonal wave pop-in & WCAG-checked Light/Dark ramps</sub><br/><br/>
      <img src="assets/gallery/12-calendar-heatmap.gif" alt="12 Calendar Heatmap" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>13 · Animated Funnel</strong><br/>
      <sub>Data-driven pouring trapezoid cascade with inline volume & step conversion callouts</sub><br/><br/>
      <img src="assets/gallery/13-animated-funnel.gif" alt="13 Animated Funnel" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>14 · Chord Diagram</strong><br/>
      <sub>Exact flush bidirectional arc allocation, quadratic Bézier ribbons & orbital pulses</sub><br/><br/>
      <img src="assets/gallery/14-chord-diagram.gif" alt="14 Chord Diagram" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>15 · Animated Beeswarm</strong><br/>
      <sub>Lane-bounded collision-packed sample swarm re-clustering between merged and stratified views</sub><br/><br/>
      <img src="assets/gallery/15-animated-beeswarm.gif" alt="15 Animated Beeswarm" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>16 · Bump / Slope Chart</strong><br/>
      <sub>Smooth cubic Bézier rank ribbons across dynamic time windows with hover/focus isolation</sub><br/><br/>
      <img src="assets/gallery/16-bump-slope-chart.gif" alt="16 Bump / Slope Chart" width="100%" />
    </td>
  </tr>
</table>

---

## Architecture

```text
animated-data-charts/
├── SKILL.md                      # Agent Skill spec (bilingual triggers, Mode A/B/C routing, data schema)
├── README.md                     # English documentation (default)
├── README.zh-CN.md               # Simplified Chinese documentation
├── charts/
│   ├── core.js                   # Shared runtime: unified rAF scheduler, niceTicks, XSS-safe tooltip, ADC.mount
│   └── 01..16-*.js               # 16 independent modular chart files (6–13 KB each, load on demand)
├── templates/
│   ├── dashboard-shell.html      # Single-source HTML/CSS shell (Dark + Light WCAG-checked tokens)
│   └── bento-16-charts.html      # Built self-contained, zero-dependency 16-chart standalone dashboard
├── scripts/
│   └── build_demo.py             # Reconciled deterministic mock data generator & standalone bundler
└── assets/
    ├── demo.gif                  # Hero motion overview (24fps)
    └── gallery/                  # 16 per-chart smooth 24fps GIF demos
```

- **Modular & Embeddable**: Load only `charts/core.js` + 1–2 `charts/NN-*.js` files to embed animated charts into any existing web page or sandboxed Mini App while inheriting host colors and layout.
- **Zero External Dependencies & Zero Idle CPU**: Pure SVG + single unified `requestAnimationFrame` scheduler that automatically pauses when scrolled out of view or settled, honors `prefers-reduced-motion`, and never hijacks user-paused charts.
- **Adaptive & Accurate**: Works for arbitrary date ranges (`N >= 2`), series counts, and value magnitudes, with true ISO calendar alignment, mathematically conserved Waterfall steps, and exact flush Chord arc allocation.

---

## Quick Start (Agent Skill)

Compatible with **OpenMausBot / Antigravity / Claude Code / Codex / OpenCode / Pi**:

```bash
git clone https://github.com/MashellHan/animated-data-charts.git ~/.agents/skills/animated-data-charts
```

Rebuild the standalone 16-chart HTML dashboard locally:

```bash
python3 scripts/build_demo.py
```

---

## License

MIT
