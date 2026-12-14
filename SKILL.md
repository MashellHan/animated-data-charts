---
name: animated-data-charts
description: "Use when building rich, cinematic 60fps animated data visualizations and interactive motion dashboards with 16 built-in zero-dependency SVG charts: Bar Chart Race, Treemap, Chart Morph, Unit Chart, Sankey Diagram, Animated Bubble, Streamgraph, Waterfall, Line Chart Race, Animated Radar, Zoomable Sunburst, Calendar Heatmap, Animated Funnel, Chord Diagram, Beeswarm, and Bump Chart."
---

# Animated Data Charts — Agent Skill

Build zero-dependency, 60fps, dark-glassmorphic interactive motion dashboards from a single dataset.

Live interactive demo: **https://mxhan.com/lib/animated-charts/**

## Core Visual & Motion Principles

1. **Expanded Bento Layout (No Single-Tab Hiding)**
   - Default to a **single-page expanded bento dashboard** (`max-width: 1680px`) using a 12-column grid with **at most 2 cards per row** (`span-12` hero charts + `span-6` comparison/distribution charts) and generous chart heights (`375px–390px`) so every chart stays crisp and readable. Collapse to 1 column below `1020px`.
   - Use `IntersectionObserver` (`threshold: 0.16`) so each chart plays its entrance choreography cleanly when scrolled into view.

2. **Dark Glassmorphic Aesthetic**
   - Canvas: deep midnight blue radial glow (`#080d1a` → `#0e1528`), translucent card surfaces (`rgba(19, 28, 50, 0.74)`), `1px` border (`rgba(148, 173, 224, 0.15)`), subtle top inner highlight.
   - Gradient palette (never flat single-color fills):
     - Amber `#e89352 → #a5562a`
     - Ice Blue `#72a3ff → #3660ba`
     - Violet `#ae7bf0 → #6a3cb0`
     - Rose `#e56189 → #9a3153`
     - Terracotta `#cf7d69 → #874638`
     - Teal `#6ba0b2 → #3b6474`
     - Mauve `#9587a3 → #5a4e68`
     - Indigo `#7d83eb → #484da6`
   - Typography: tabular numerals (`font-variant-numeric: tabular-nums`) on all live counters, axes, and tooltips.

3. **60fps Physics & Clean Controls**
   - Pure SVG + `requestAnimationFrame` interpolation (zero CDN or external chart-lib dependencies, works in offline/sandboxed Mini Apps).
   - **No "Replay" buttons + Uniform Play/Pause + 60s Auto-Replay**: every single chart (all 16) provides a consistent primary play/pause control (`▶ 运行 / ❚❚ 暂停`, `❚❚ 暂停流动 / ▶ 恢复流动`, `❚❚ 自动`, or `❚❚ 暂停变形`), plus timeline scrubbers or mode toggles where applicable. When an animation finishes, return its play button to `▶ 运行 / ▶ 播放` so clicking it replays immediately; every visible chart also automatically replays once every `60s` so dashboards stay alive without manual clicking.

## 16 Built-in Animated Chart Specifications

1. **Bar Chart Race (`01`)**
   - Smooth horizontal bar growth + Y-axis rank-swap interpolation (`s.y += (ty - s.y) * 0.2`) with rank index, tinted icon badge, gradient bar with top sheen, right-aligned live counter, and adaptive X-axis ticks.
2. **Treemap (`02`)**
   - Squarified Treemap with rounded glossy tiles. Support both **live timeline area morphing** (60fps `x/y/w/h` interpolation across dates) and **click-to-drill-down** with breadcrumb return.
3. **Chart Morph (`03`)**
   - True vertex-by-vertex SVG polygon morph between polar donut arcs and Cartesian horizontal bars (no crossfade).
   - **Auto-cycle ON by default**: `1.65s` `easeInOutQuart` morph with subtle per-series wave stagger; hold `~2.7s` in Donut state and `~3.5s` in Bar state before morphing back to Donut.
4. **Unit Chart (`04`)**
   - Fixed-unit glowing rounded squares (e.g., 1 block = 5 items) launching from a bottom arc with `easeOutBack` spring overshoot and live counter roll-up. Support multi-formation re-layout (by category, by group, kinetic wave matrix).
5. **Sankey Diagram (`05`)**
   - **5-stage left-to-right cascade load** (never pre-render all columns first):
     1. Source node grows (`0–0.46s`)
     2. Stage-1 Bézier ribbons pour left → mid (`0.35–1.25s`)
     3. Mid-column nodes grow & reveal labels as flow arrives (`1.10–1.55s`)
     4. Stage-2 ribbons pour mid → right (`1.45–2.35s`)
     5. Right target nodes pop in sequentially (`2.20–2.85s`)
   - Once loaded, run **continuous luminous flow particles** along each cubic Bézier path (density proportional to bandwidth). Hover highlights a link and dims others.
6. **Animated Bubble Chart (`06`)**
   - X = frequency, Y = intensity/average, bubble area = cumulative total. Advance briskly (`~3.0 days/sec`) with **bright, thick glowing trajectory trails** (`stroke-width: 3.4px`, `stroke-opacity: 0.74`).
7. **Streamgraph (`07`)**
   - Centered Silhouette baseline with Catmull-Rom smooth ribbons. Reveal unhurriedly over **`2.5s`** using **continuous floating-point sub-pixel interpolation** for both the vertical scrubber line and top metric (never snap to discrete integer dates during reveal).
8. **Waterfall Chart (`08`)**
   - Calm staggered cascade (`0.82s` per bar, `230ms` stagger). Starting total grows upward; deduction steps cascade downward from the previous level; dashed connector lines illuminate sequentially; final summary column closes the balance.
9. **Line Chart Race (`09`)**
   - Multi-series glowing curves drawing left-to-right across the timeline (`~3.1 days/sec`) with adaptive Y-axis scaling, luminous tip nodes, and collision-free floating right-side rank badges that dynamically overtake.
10. **Animated Radar (`10`)**
    - Multi-axis glowing translucent polygons morphing smoothly across phases (`2.8s` dwell) with pulsing vertex nodes, manual phase tabs, and hover score breakdown.
11. **Zoomable Sunburst (`11`)**
    - Concentric radial hierarchy sweeping smoothly (`1.15s` `easeOutCubic`) on entry; click any inner/middle sector to drill down with breadcrumb trail and click center hub to step back up.
12. **Animated Calendar Heatmap (`12`)**
    - 30-day weekly intensity grid lighting up in a diagonal wave (`45ms` stagger, scale pop-in) with live metric switches (Token / PR / Commit) and adaptive multi-stop color ramps.
13. **Animated Funnel (`13`)**
    - Sequential top-to-bottom pouring trapezoid stages (`680ms` per stage, `210ms` stagger) with inline volume, total share, and right-aligned step conversion callouts.
14. **Chord Diagram (`14`)**
    - Circular outer arcs illuminate sequentially, followed by quadratic Bézier collaboration ribbons and continuous orbital light pulses; hovering any outer node isolates its connected chords.
15. **Animated Beeswarm (`15`)**
    - Collision-packed swarm of 180 daily model samples (radius ∝ value) flying smoothly from radial scatter into single-axis or per-model stratified clusters with interactive mode toggle.
16. **Animated Bump / Slope Chart (`16`)**
    - Smooth cubic Bézier rank ribbons sweeping left-to-right (`2.2s`) across 5 weekly windows with numbered rank nodes, biggest-climber callout, and hover isolation.

## Usage Workflow for Agents

1. Start from `templates/bento-8-charts.html` (or generate via `scripts/build_demo.py`).
2. Replace `RAW` JSON payload with the user's real or domain-specific dataset (`models`, `daily`, `repos` or mapped equivalents).
3. Verify at least two aggregate totals match the source data and inspect desktop (`1440px+`) and narrow (`<980px`) layouts for zero clipping or label overlap.
