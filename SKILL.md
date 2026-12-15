---
name: animated-data-charts
description: "Use whenever the user asks for animated charts, motion graphics for data, interactive data visualizations, or dashboards—including Chinese requests like '数据动图', '做 1–2 个动图', '动态图表', '会动的图', '数据动效', '动态趋势/排行/热力图'—whether embedding 1–2 zero-dependency SVG charts into an existing web page or Mini App (inheriting host theme & layout), building a full motion dashboard, or rendering high-fps data chart GIFs/videos. Covers races, trends, heatmaps, funnels, treemaps, sankey, radar, waterfall, bubble, sunburst, chord, beeswarm, bump, and chart morphing. Do NOT use for non-data illustrations, memes, UI micro-interactions, or static-only charts."
---

# Animated Data Charts — Agent Skill

Zero-dependency, 60fps pure-SVG animated data visualization modules (`charts/core.js` + 16 independent `charts/NN-*.js` modules). Works offline and inside sandboxed Mini Apps without CDN or third-party chart libraries.

Live interactive demo: **https://mxhan.com/lib/animated-charts/**

## 1. Delivery Mode Routing (Choose First)

When a request mentions **"动图" / "animated chart" / "data motion"**, route cleanly before writing code:

- **Mode A · Embed 1–N Charts into an Existing Page or Mini App (Default for existing apps)**
  - Use when adding 1–2+ charts to a host app (e.g. Health Mini App, analytics card, report) that already has its own layout and visual spec.
  - Read **only** `charts/core.js` + the 1–2 required `charts/NN-*.js` modules (6–13 KB each). **Do not** read or copy the 200 KB full dashboard template.
  - **Inherit the host visual system**: override CSS tokens (`--c0-from`..`--c7-to`, `--svg-ink`, `--svg-grid`, `--hm-*`) to match the host brand/light/dark palette and fit the host card width. Do **not** force the `1680px` dark Bento shell onto an existing app.
- **Mode B · Standalone Multi-Chart Bento Dashboard**
  - Use when building a standalone data showcase or full dashboard.
  - Start from `templates/dashboard-shell.html` + `scripts/build_demo.py` (which bundles `templates/bento-16-charts.html`) with built-in Dark/Light theme toggle.
- **Mode C · Shareable Data Chart GIF / WebM Export**
  - If the user asks for "做 1–2 个动图" and context is ambiguous between live interactive SVG and a GIF file, briefly confirm or deliver live SVG in-app + offer GIF export.
  - When a GIF/video file is explicitly required for data, render the selected `charts/NN-*.js` module in headless Edge/Playwright and capture frames into GIF/WebM — **never** use an image-generation model to fake data charts.

## 2. Scene → Chart Quick Selector (Load Only What You Need)

| User Scenario / Domain Example | Best Chart Module | `ADC.mount` ID | File |
| :--- | :--- | :--- | :--- |
| Ranking changes / overtaking over time (revenue, model usage, steps leaderboard) | **01 · Bar Chart Race** | `bar-race` | `charts/01-bar-chart-race.js` |
| Part-to-whole proportion evolving over time + drill-down | **02 · Treemap** | `treemap` | `charts/02-treemap.js` |
| Share vs magnitude comparison (smooth Donut ↔ Bar morph) | **03 · Chart Morph** | `chart-morph` | `charts/03-chart-morph.js` |
| Tangible countable items (habit streaks, PRs, workouts, headcount) | **04 · Unit Chart** | `unit-chart` | `charts/04-unit-chart.js` |
| Multi-stage resource / budget / calorie / traffic flow | **05 · Sankey Diagram** | `sankey` | `charts/05-sankey.js` |
| 3-variable trajectory (frequency × intensity × cumulative total) | **06 · Animated Bubble** | `bubble` | `charts/06-bubble.js` |
| Continuous multi-series volume ebb & flow (sleep stages, traffic tides) | **07 · Streamgraph** | `streamgraph` | `charts/07-streamgraph.js` |
| Conserved bridge breakdown (Gross → deductions → Net balance) | **08 · Waterfall Chart** | `waterfall` | `charts/08-waterfall.js` |
| Cumulative multi-series trend curves with dynamic end badges | **09 · Line Chart Race** | `line-race` | `charts/09-line-race.js` |
| Multi-dimensional profile across phases (fitness, skills, evals) | **10 · Animated Radar** | `radar` | `charts/10-radar.js` |
| Hierarchical breakdown with click-to-drill-down rings | **11 · Zoomable Sunburst** | `sunburst` | `charts/11-sunburst.js` |
| Daily check-ins, workouts, sleep score, activity intensity calendar | **12 · Calendar Heatmap** | `calendar-heatmap` | `charts/12-calendar-heatmap.js` |
| Step-by-step conversion drop-off (onboarding, CI/CD, sales) | **13 · Animated Funnel** | `funnel` | `charts/13-funnel.js` |
| Bidirectional collaboration / handoff / migration network | **14 · Chord Diagram** | `chord` | `charts/14-chord.js` |
| Sample-level distribution & cluster comparison (daily scatter) | **15 · Animated Beeswarm** | `beeswarm` | `charts/15-beeswarm.js` |
| Period-over-period rank shifts (weekly/monthly standings) | **16 · Bump / Slope Chart** | `bump` | `charts/16-bump.js` |

## 3. Single-Chart Embed Pattern (Mode A)

Include `charts/core.js` and the chosen `charts/NN-*.js` module(s), then mount into any host card container:

```html
<section class="host-card" id="my-heatmap-card">
  <div id="my-ctrl"></div>
  <svg id="my-svg" viewBox="0 0 640 320" style="width:100%;height:auto;aspect-ratio:640/320;display:block"></svg>
</section>
<script>
  // Inline or load charts/core.js + charts/12-calendar-heatmap.js
  ADC.mount('calendar-heatmap', {
    card: document.getElementById('my-heatmap-card'),
    svg: document.getElementById('my-svg'),
    ctrl: document.getElementById('my-ctrl'),
    metricEl: document.getElementById('my-metric'), // optional
    subEl: document.getElementById('my-sub')        // optional
  }, myRawData, {
    ariaLabel: '30-Day Exercise Intensity Heatmap'
  });
</script>
```

## 4. Universal Data Schema (`RAW`)

Every chart adapts automatically to **any date length (`N >= 2`)**, **any series count (`K >= 1`, `K >= 2` for Chord)**, and **any numeric scale** (auto `niceTicks` and dynamic axis ceilings — zero hardcoded `1e9` or 30-day assumptions):

```json
{
  "models": ["Series A", "Series B", "Series C"],
  "units": { "primary": "kcal", "secondary": "Workouts", "tertiary": "Minutes" },
  "daily": [
    {
      "day": "2026-11-15",
      "models": { "Series A": 420, "Series B": 310, "Series C": 180 },
      "modelCache": { "Series A": 360, "Series B": 250, "Series C": 140 },
      "cache": 750,
      "newTok": 160,
      "pPr": 2,
      "wPr": 1,
      "pC": 45,
      "wC": 20
    }
  ],
  "repos": [
    { "name": "Cardio", "prs": 18, "commits": 540, "category": "personal" }
  ],
  "funnel": [
    { "name": "Planned", "val": 100 },
    { "name": "Completed", "val": 82 }
  ],
  "waterfall": [
    { "name": "Gross", "value": 1000, "type": "total" },
    { "name": "Cost A", "value": -420, "type": "step" },
    { "name": "Net", "type": "sum" }
  ],
  "chord": {
    "labels": ["Series A", "Series B", "Series C"],
    "matrix": [[0, 12, 8], [10, 0, 6], [7, 5, 0]]
  }
}
```

- Only supply the fields needed by the charts you mount (`daily` + `models` covers charts 01, 02, 03, 05, 06, 07, 08, 09, 10, 12, 15, 16; `repos` covers 02-drill, 04, 11; `funnel` covers 13; `chord` covers 14; `waterfall` optionally overrides 08; `radar` optionally overrides 10).

## 5. Core Visual, Motion & Engineering Standards

1. **Dual-Theme Tokens (Dark + Light, WCAG AA Checked)**
   - Built-in Dark (`data-theme="dark"`) and Light (`data-theme="light"`) CSS custom properties in `templates/dashboard-shell.html`.
   - Series use 8 two-stop gradients (`--c0-from/to` .. `--c7-from/to`), `tabular-nums` on all counters/axes/tooltips, and theme-aware heatmap cell ink (`--hm-ink-low` / `--hm-ink-high`) so Light Mode labels stay ≥ 4.5:1 contrast.
2. **Unified Zero-Idle-CPU Scheduler (`charts/core.js`)**
   - Single shared `requestAnimationFrame` loop + single `IntersectionObserver` (`threshold: 0.15`) + single 1s auto-replay clock.
   - Stops `rAF` completely when charts finish animating, pause, or scroll out of viewport.
   - All damping uses frame-rate-independent `damp(cur, target, lambda, dt)` (`60Hz` / `120Hz` identical speed).
   - **Uniform Play/Pause (`❚❚ 暂停` / `▶ 播放`)** on all 16 charts; 60s auto-replay **never** hijacks a chart the user manually paused or scrubbed (`isUserPaused()`).
   - Honors `prefers-reduced-motion: reduce` (renders final state cleanly without auto-looping).
3. **Security, Accessibility & Responsive Sizing**
   - All tooltips, legends, and labels use `textContent` / safe DOM builders (zero raw `innerHTML` data interpolation).
   - Interactive elements bind pointer + touch (`pointermove`/`pointerdown`) and keyboard (`tabindex="0"`, `focus`, `Enter`/`Space`).
   - SVGs use `aspect-ratio` + `height: auto` (zero mobile dead whitespace) and horizontally scrollable `.card-body` on `< 680px` for wide `1240px` charts (zero page-level horizontal overflow).

## 6. Verification Checklist Before Delivery

1. Reconcile cross-chart aggregates (e.g., `daily` totals match `repos`/breakdown totals; Waterfall start + steps === closing balance; Chord ribbons have zero collapsed arcs; Calendar Heatmap weekdays match true ISO `Date`).
2. Verify in isolated Microsoft Edge at both desktop (`1440px`) and mobile (`390px`) in Dark and Light themes: zero console errors, `scrollWidth <= clientWidth`, every SVG non-empty and unclipped, and `ADC.scheduler.isLoopRunning()` stops when animations settle.
