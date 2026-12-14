#!/usr/bin/env python3
"""Build Expanded 8-Chart Animated Bento Dashboard Template with Biased Mock Data."""
import json
import math
from pathlib import Path

WORKDIR = Path(__file__).resolve().parents[1]
OUT_PATH = WORKDIR / "templates" / "bento-8-charts.html"

# Deterministic biased mock data (30 days: 2026-11-15 -> 2026-12-14)
MODELS = [
    "Gemini 4 Neon",
    "GPT-6.2 Sol",
    "Claude 4.5 Opus",
    "DeepSeek R2",
    "Qwen 3 Coder",
    "Llama 4 405B",
]

daily = []
for i in range(30):
    day = f"2026-11-{15+i:02d}" if i < 16 else f"2026-12-{i-15:02d}"
    # Weekday/weekend rhythm + wave bias
    weekend = 0.42 if (i % 7 in (5, 6)) else 1.0
    wave = 1.0 + 0.22 * math.sin(i * 0.45)

    # Intentional multi-phase overtake bias across models:
    # Phase 1 (0..9): GPT-6.2 Sol leads strongly
    # Phase 2 (10..19): Gemini 4 Neon surges 2.6x and overtakes #1
    # Phase 3 (20..29): Claude 4.5 Opus accelerates sharply to challenge #2
    m_gpt = int((1.55e9 if i < 11 else 0.58e9 if i < 20 else 0.42e9) * weekend * (0.9 + 0.25 * math.cos(i * 0.6)))
    m_gem = int((0.28e9 if i < 8 else 1.75e9 if i < 21 else 1.48e9) * weekend * (0.95 + 0.28 * math.sin(i * 0.5)))
    m_cla = int((0.18e9 if i < 13 else 0.82e9 if i < 21 else 1.88e9) * weekend * (0.92 + 0.22 * math.sin(i * 0.7)))
    m_ds  = int((0.52e9 * (1 + 0.45 * math.sin(i * 0.35))) * weekend)
    m_qw  = int((0.36e9 * (1 + 0.35 * math.cos(i * 0.4))) * weekend)
    m_ll  = int((0.21e9 * (1 + 0.30 * math.sin(i * 0.8 + 1))) * weekend)

    models_day = {
        "Gemini 4 Neon": max(0, m_gem),
        "GPT-6.2 Sol": max(0, m_gpt),
        "Claude 4.5 Opus": max(0, m_cla),
        "DeepSeek R2": max(0, m_ds),
        "Qwen 3 Coder": max(0, m_qw),
        "Llama 4 405B": max(0, m_ll),
    }
    tot = sum(models_day.values())
    # Strong cache-hit bias (~88.6% average, drifting upward over the month)
    cache_rate = 0.86 + 0.045 * (i / 29.0)
    cache = int(tot * cache_rate)
    new_tok = tot - cache

    p_pr = max(4, int(round((38 + 26 * math.sin(i * 0.35) + (18 if i > 18 else 0)) * weekend)))
    w_pr = max(0, int(round((12 + 7 * math.cos(i * 0.5)) * (0.1 if weekend < 1 else 1.0))))
    p_c = int(round(p_pr * 2.15 * wave))
    w_c = int(round(w_pr * 1.45))

    daily.append({
        "day": day,
        "wPr": w_pr,
        "pPr": p_pr,
        "wC": w_c,
        "pC": p_c,
        "cache": cache,
        "newTok": new_tok,
        "models": models_day,
    })

# Pareto-biased mock repos (top 3 hold ~70% activity)
repos = [
    {"name": "core-agent-runtime",  "prs": 412, "commits": 980, "category": "personal"},
    {"name": "motion-viz-studio",   "prs": 328, "commits": 645, "category": "personal"},
    {"name": "safety-policy-guard", "prs": 196, "commits": 312, "category": "work"},
    {"name": "miniapps-kit",        "prs": 164, "commits": 410, "category": "personal"},
    {"name": "telemetry-pipeline",  "prs": 118, "commits": 225, "category": "work"},
    {"name": "cache-router-rs",     "prs": 84,  "commits": 176, "category": "personal"},
    {"name": "voice-eval-bench",    "prs": 56,  "commits": 112, "category": "personal"},
    {"name": "edge-auth-sdk",       "prs": 42,  "commits": 88,  "category": "work"},
]

mock_data = {
    "meta": "Mock 演示数据（含阶段反超 & 帕累托偏置）· 30 天",
    "models": MODELS,
    "daily": daily,
    "repos": repos,
}

tot_tok = sum(d["cache"] + d["newTok"] for d in daily)
tot_pr = sum(d["wPr"] + d["pPr"] for d in daily)
tot_c = sum(d["wC"] + d["pC"] for d in daily)
print(f"Mock summary: 30d PR={tot_pr}, Commit={tot_c}, Tokens={tot_tok/1e9:.2f}B")

data_json = json.dumps(mock_data, ensure_ascii=False, separators=(",", ":"))

HTML = r"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Animated Data Charts · 60fps Motion Gallery</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='bg' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230e172e'/%3E%3Cstop offset='100%25' stop-color='%231b2b52'/%3E%3C/linearGradient%3E%3ClinearGradient id='b1' x1='0' y1='1' x2='0' y2='0'%3E%3Cstop offset='0%25' stop-color='%233b65bd'/%3E%3Cstop offset='100%25' stop-color='%2372a3ff'/%3E%3C/linearGradient%3E%3ClinearGradient id='b2' x1='0' y1='1' x2='0' y2='0'%3E%3Cstop offset='0%25' stop-color='%236a3cb0'/%3E%3Cstop offset='100%25' stop-color='%23ae7bf0'/%3E%3C/linearGradient%3E%3ClinearGradient id='b3' x1='0' y1='1' x2='0' y2='0'%3E%3Cstop offset='0%25' stop-color='%23a5562a'/%3E%3Cstop offset='100%25' stop-color='%23e89352'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='15' fill='url(%23bg)' stroke='%236c9bf2' stroke-opacity='0.35' stroke-width='2'/%3E%3Crect x='12' y='34' width='10' height='18' rx='3' fill='url(%23b1)'/%3E%3Crect x='27' y='22' width='10' height='30' rx='3' fill='url(%23b2)'/%3E%3Crect x='42' y='12' width='10' height='40' rx='3' fill='url(%23b3)'/%3E%3Cpath d='M17 28 L32 17 L47 10' fill='none' stroke='%23ffffff' stroke-opacity='0.75' stroke-width='2.2' stroke-linecap='round'/%3E%3Ccircle cx='47' cy='10' r='2.6' fill='%23fff'/%3E%3C/svg%3E" />
<style>
  :root {
    --bg-0: #080d1a;
    --bg-1: #0e1528;
    --bg-rad-1: rgba(76, 114, 214, 0.22);
    --bg-rad-2: rgba(155, 92, 224, 0.16);
    --topbar-bg: rgba(14, 21, 38, 0.8);
    --topbar-shadow: 0 14px 40px rgba(2, 6, 20, 0.5);
    --card: rgba(19, 28, 50, 0.74);
    --card-border: rgba(148, 173, 224, 0.15);
    --card-hi: rgba(255, 255, 255, 0.08);
    --card-shadow: 0 18px 46px rgba(2, 6, 20, 0.55);
    --foot-bg: rgba(8, 12, 24, 0.28);
    --foot-border: rgba(255, 255, 255, 0.055);
    --ink: #f1f5ff;
    --ink-strong: #ffffff;
    --ink-2: #9ba8c7;
    --ink-3: #647396;
    --metric-grad: linear-gradient(180deg, #ffffff 0%, #c7d7ff 100%);
    --brand-link: #9ec0ff;
    --brand-link-line: rgba(158, 192, 255, 0.35);
    --brand-link-hover: #ffffff;
    --num-bg: rgba(108, 155, 242, 0.18);
    --num-ink: #a9c7ff;
    --play-bg: linear-gradient(180deg, #eef3ff 0%, #cfdcf8 100%);
    --play-border: rgba(180, 205, 255, 0.35);
    --play-ink: #0e172a;
    --play-shadow: 0 3px 12px rgba(108, 155, 242, 0.28);
    --sec-bg: rgba(255, 255, 255, 0.05);
    --sec-border: rgba(255, 255, 255, 0.12);
    --sec-hover: rgba(255, 255, 255, 0.1);
    --sec-act-bg: rgba(108, 155, 242, 0.24);
    --sec-act-border: rgba(108, 155, 242, 0.56);
    --sec-act-ink: #ffffff;
    --track: rgba(148, 173, 224, 0.16);
    --tip-bg: rgba(9, 14, 28, 0.95);
    --tip-border: rgba(148, 173, 224, 0.3);
    --tip-shadow: 0 12px 28px rgba(0, 0, 0, 0.55);
    /* SVG semantic tokens */
    --svg-ink: #eef3ff;
    --svg-ink-hi: #ffffff;
    --svg-ink-2: #b8c8ee;
    --svg-ink-3: #94a3c7;
    --svg-axis: #7584a8;
    --svg-grid: rgba(148, 173, 224, 0.11);
    --svg-grid-strong: rgba(148, 173, 224, 0.28);
    --svg-row-bg: rgba(255, 255, 255, 0.024);
    --svg-track: rgba(255, 255, 255, 0.03);
    --svg-badge-bg: rgba(12, 19, 36, 0.9);
    --svg-node-bg: #0b1020;
    --svg-scan: #eef3ff;
    --svg-sep: rgba(8, 13, 26, 0.7);
    --svg-shadow-color: #020614;
    --svg-shadow-op: 0.45;
    /* Dark Mode Series Palette (original luminous jewel tones) */
    --c0-from: #e89352; --c0-to: #a5562a; --c0-solid: #e58d4e;
    --c1-from: #72a3ff; --c1-to: #3660ba; --c1-solid: #6c9bf2;
    --c2-from: #ae7bf0; --c2-to: #6a3cb0; --c2-solid: #a774e8;
    --c3-from: #e56189; --c3-to: #9a3153; --c3-solid: #e05c83;
    --c4-from: #cf7d69; --c4-to: #874638; --c4-solid: #c97763;
    --c5-from: #6ba0b2; --c5-to: #3b6474; --c5-solid: #668f9e;
    --c6-from: #9587a3; --c6-to: #5a4e68; --c6-solid: #8d8099;
    --c7-from: #7d83eb; --c7-to: #484da6; --c7-solid: #777de3;
    /* Heatmap Ramps (Dark) */
    --hm-tok-0: #172546; --hm-tok-1: #28498a; --hm-tok-2: #4876d4; --hm-tok-3: #72a3ff; --hm-tok-4: #e89352;
    --hm-pr-0:  #1c1d3d; --hm-pr-1:  #3f327d; --hm-pr-2:  #6e4bc2; --hm-pr-3:  #a774e8; --hm-pr-4:  #e56189;
    --hm-com-0: #162b36; --hm-com-1: #235266; --hm-com-2: #3d7d91; --hm-com-3: #6ba0b2; --hm-com-4: #72a3ff;
  }
  html[data-theme="light"] {
    --bg-0: #eef3fb;
    --bg-1: #e4ecf8;
    --bg-rad-1: rgba(92, 134, 232, 0.16);
    --bg-rad-2: rgba(167, 116, 232, 0.12);
    --topbar-bg: rgba(255, 255, 255, 0.86);
    --topbar-shadow: 0 10px 30px rgba(24, 42, 82, 0.08);
    --card: rgba(255, 255, 255, 0.84);
    --card-border: rgba(74, 102, 158, 0.16);
    --card-hi: rgba(255, 255, 255, 0.95);
    --card-shadow: 0 14px 36px rgba(24, 42, 82, 0.09);
    --foot-bg: rgba(235, 241, 252, 0.65);
    --foot-border: rgba(74, 102, 158, 0.1);
    --ink: #0f172a;
    --ink-strong: #0b1324;
    --ink-2: #475569;
    --ink-3: #64748b;
    --metric-grad: linear-gradient(180deg, #0f172a 0%, #334155 100%);
    --brand-link: #2563eb;
    --brand-link-line: rgba(37, 99, 235, 0.35);
    --brand-link-hover: #1d4ed8;
    --num-bg: rgba(59, 130, 246, 0.12);
    --num-ink: #2563eb;
    --play-bg: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
    --play-border: rgba(15, 23, 42, 0.35);
    --play-ink: #f8fafc;
    --play-shadow: 0 3px 10px rgba(15, 23, 42, 0.18);
    --sec-bg: rgba(15, 23, 42, 0.045);
    --sec-border: rgba(15, 23, 42, 0.12);
    --sec-hover: rgba(15, 23, 42, 0.09);
    --sec-act-bg: rgba(37, 99, 235, 0.14);
    --sec-act-border: rgba(37, 99, 235, 0.45);
    --sec-act-ink: #1d4ed8;
    --track: rgba(15, 23, 42, 0.14);
    --tip-bg: rgba(255, 255, 255, 0.96);
    --tip-border: rgba(74, 102, 158, 0.22);
    --tip-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
    /* SVG semantic tokens */
    --svg-ink: #0f172a;
    --svg-ink-hi: #0b1324;
    --svg-ink-2: #334155;
    --svg-ink-3: #475569;
    --svg-axis: #64748b;
    --svg-grid: rgba(15, 23, 42, 0.085);
    --svg-grid-strong: rgba(15, 23, 42, 0.2);
    --svg-row-bg: rgba(15, 23, 42, 0.025);
    --svg-track: rgba(15, 23, 42, 0.055);
    --svg-badge-bg: rgba(255, 255, 255, 0.94);
    --svg-node-bg: #ffffff;
    --svg-scan: #1e293b;
    --svg-sep: rgba(255, 255, 255, 0.9);
    --svg-shadow-color: #334155;
    --svg-shadow-op: 0.12;
    /* Light Mode Series Palette (clean, airy, refined daylight tones — zero muddy dark stops) */
    --c0-from: #fb923c; --c0-to: #ea7828; --c0-solid: #f97316;
    --c1-from: #60a5fa; --c1-to: #3b82f6; --c1-solid: #3b82f6;
    --c2-from: #a78bfa; --c2-to: #7c5ce6; --c2-solid: #8b5cf6;
    --c3-from: #fb7185; --c3-to: #e14d6d; --c3-solid: #f43f5e;
    --c4-from: #f59e7a; --c4-to: #dc724f; --c4-solid: #e87a54;
    --c5-from: #38bdf8; --c5-to: #0ea5a4; --c5-solid: #0ea5a4;
    --c6-from: #a78ba8; --c6-to: #836a8a; --c6-solid: #937698;
    --c7-from: #818cf8; --c7-to: #5c66e0; --c7-solid: #6366f1;
    /* Heatmap Ramps (Light) */
    --hm-tok-0: #cbd5e1; --hm-tok-1: #93c5fd; --hm-tok-2: #60a5fa; --hm-tok-3: #3b82f6; --hm-tok-4: #f97316;
    --hm-pr-0:  #d8d2ea; --hm-pr-1:  #c4b5fd; --hm-pr-2:  #a78bfa; --hm-pr-3:  #8b5cf6; --hm-pr-4:  #f43f5e;
    --hm-com-0: #cbdce2; --hm-com-1: #7dd3fc; --hm-com-2: #38bdf8; --hm-com-3: #0ea5a4; --hm-com-4: #3b82f6;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    background:
      radial-gradient(1400px 680px at 12% -8%, var(--bg-rad-1), transparent 60%),
      radial-gradient(1100px 600px at 88% 2%, var(--bg-rad-2), transparent 55%),
      linear-gradient(180deg, var(--bg-0) 0%, var(--bg-1) 100%);
    color: var(--ink);
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
    min-height: 100vh;
    overflow-x: hidden;
    transition: background 0.25s ease, color 0.2s ease;
  }

  /* Generous wide viewport (1680px) with max 2 cards per row */
  .page {
    max-width: 1680px;
    margin: 0 auto;
    padding: 18px 24px 42px;
  }

  /* Top Hero Header */
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    padding: 14px 20px;
    margin-bottom: 16px;
    border-radius: 18px;
    background: var(--topbar-bg);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid var(--card-border);
    box-shadow: var(--topbar-shadow), inset 0 1px 0 var(--card-hi);
    transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
  }
  .topbar-left {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .dots { display: flex; gap: 7px; }
  .dots span { width: 10px; height: 10px; border-radius: 50%; opacity: 0.85; }
  .dots span:nth-child(1) { background: #ff5f57; }
  .dots span:nth-child(2) { background: #febc2e; }
  .dots span:nth-child(3) { background: #28c840; }
  .brand-badge {
    width: 28px; height: 28px; border-radius: 8px;
    background: linear-gradient(135deg, #6c9bf2, #a774e8);
    display: grid; place-items: center;
    box-shadow: 0 3px 12px rgba(108, 155, 242, 0.45);
  }
  .brand-title { font-size: 16px; font-weight: 700; color: var(--ink-strong); letter-spacing: -0.01em; }
  .brand-sub { font-size: 11.5px; color: var(--ink-2); margin-top: 2px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .brand-link {
    color: var(--brand-link);
    text-decoration: none;
    border-bottom: 1px solid var(--brand-link-line);
    transition: color 0.15s ease, border-color 0.15s ease;
  }
  .brand-link:hover { color: var(--brand-link-hover); border-color: var(--brand-link-hover); }

  .kpi-strip {
    display: flex;
    align-items: center;
    gap: 22px;
    flex-wrap: wrap;
  }
  .kpi {
    text-align: right;
  }
  .kpi-v {
    font-size: 19px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    background: var(--metric-grad);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    line-height: 1.1;
  }
  .kpi-l {
    font-size: 11px;
    color: var(--ink-3);
    margin-top: 2px;
  }
  .theme-toggle {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 600;
    color: var(--ink);
    background: var(--sec-bg);
    border: 1px solid var(--card-border);
    padding: 6px 13px;
    border-radius: 999px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.18s ease, border-color 0.18s ease, transform 0.14s ease;
  }
  .theme-toggle:hover {
    background: var(--sec-hover);
    border-color: var(--sec-act-border);
    transform: translateY(-1px);
  }
  .theme-toggle svg { width: 14px; height: 14px; display: block; flex-shrink: 0; }

  /* Bento 12-Column Grid: max 2 cards per row (span-12 full-width + span-6 half-width) */
  .bento {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 18px;
  }
  .span-12 { grid-column: span 12; }
  .span-6  { grid-column: span 6; }

  @media (max-width: 1020px) {
    .span-6 { grid-column: span 12; }
    .page { padding: 14px; }
  }

  /* Chart Card */
  .card {
    background: var(--card);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid var(--card-border);
    border-radius: 18px;
    box-shadow: var(--card-shadow), inset 0 1px 0 var(--card-hi);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
  }
  .card-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    padding: 13px 16px 6px;
    gap: 10px;
    flex-wrap: wrap;
  }
  .card-kicker {
    font-size: 11px;
    color: var(--ink-2);
    letter-spacing: 0.04em;
    margin-bottom: 3px;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .card-num {
    font-size: 10px;
    font-weight: 700;
    color: var(--num-ink);
    background: var(--num-bg);
    padding: 1px 6px;
    border-radius: 5px;
    font-variant-numeric: tabular-nums;
  }
  .card-title {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--ink-strong);
    line-height: 1.15;
  }
  .card-metric-wrap { text-align: right; }
  .card-metric {
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    background: var(--metric-grad);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    line-height: 1.1;
  }
  .card-sub {
    font-size: 11px;
    color: var(--ink-2);
    margin-top: 2px;
    font-variant-numeric: tabular-nums;
  }

  .card-ctrl {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 16px 8px;
    flex-wrap: wrap;
    min-height: 38px;
  }
  .play-btn {
    appearance: none;
    border: 1px solid var(--play-border);
    background: var(--play-bg);
    color: var(--play-ink);
    font-size: 12px;
    font-weight: 700;
    padding: 6px 14px;
    border-radius: 9px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    box-shadow: var(--play-shadow);
    transition: transform 0.14s ease, background 0.2s ease, color 0.2s ease;
    min-width: 78px;
    justify-content: center;
  }
  .play-btn:hover { transform: translateY(-1px); }
  .sec-btn {
    appearance: none;
    border: 1px solid var(--sec-border);
    background: var(--sec-bg);
    color: var(--ink);
    font-size: 11.5px;
    font-weight: 600;
    padding: 6px 11px;
    border-radius: 9px;
    cursor: pointer;
    transition: all 0.16s ease;
  }
  .sec-btn:hover { background: var(--sec-hover); }
  .sec-btn.active {
    background: var(--sec-act-bg);
    border-color: var(--sec-act-border);
    color: var(--sec-act-ink);
  }
  .ctrl-note { font-size: 11.5px; color: var(--ink-2); }

  .scrubber-wrap {
    flex: 1;
    min-width: 170px;
    padding: 4px 0 12px;
  }
  .scrubber {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 4px;
    border-radius: 999px;
    background: var(--track);
    outline: none;
    cursor: pointer;
  }
  .scrubber::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff;
    border: 3px solid #6c9bf2;
    box-shadow: 0 0 0 3px rgba(108, 155, 242, 0.26);
    cursor: pointer;
  }
  .scrubber-ticks {
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    color: var(--ink-3);
    margin-top: 5px;
    font-variant-numeric: tabular-nums;
  }

  .card-body {
    padding: 4px 18px 14px;
    flex: 1;
  }
  .svg-full  { width: 100%; height: 390px; display: block; overflow: visible; }
  .svg-half  { width: 100%; height: 375px; display: block; overflow: visible; }

  .card-foot {
    padding: 9px 18px 11px;
    border-top: 1px solid var(--foot-border);
    background: var(--foot-bg);
    font-size: 11px;
    color: var(--ink-3);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    transition: background 0.25s ease, border-color 0.25s ease;
  }
  .legend { display: flex; gap: 10px; flex-wrap: wrap; }
  .leg-item { display: inline-flex; align-items: center; gap: 5px; color: var(--ink-2); font-size: 11px; }
  .leg-dot { width: 9px; height: 9px; border-radius: 3px; }

  .tooltip {
    position: fixed;
    pointer-events: none;
    z-index: 90;
    background: var(--tip-bg);
    border: 1px solid var(--tip-border);
    border-radius: 10px;
    padding: 8px 11px;
    font-size: 12px;
    color: var(--ink);
    box-shadow: var(--tip-shadow);
    backdrop-filter: blur(12px);
    opacity: 0;
    transform: translateY(4px);
    transition: opacity 0.12s ease, transform 0.12s ease;
    font-variant-numeric: tabular-nums;
  }
  .tooltip.show { opacity: 1; transform: translateY(0); }
  .tooltip .t-title { font-weight: 700; color: var(--ink-strong); margin-bottom: 4px; display: flex; align-items: center; gap: 6px; }
  .tooltip .t-dot { width: 8px; height: 8px; border-radius: 3px; }
  .tooltip .t-row { display: flex; justify-content: space-between; gap: 14px; color: var(--ink-2); line-height: 1.5; }
  .tooltip .t-row b { color: var(--ink-strong); }
</style>
<script>
(() => {
  try {
    const saved = localStorage.getItem('adc-theme');
    document.documentElement.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
</script>
</head>
<body>
<div class="page">
  <!-- Top Overview Bar -->
  <header class="topbar">
    <div class="topbar-left">
      <div class="dots"><span></span><span></span><span></span></div>
      <div class="brand-badge">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <rect x="1.5" y="9" width="3" height="5.5" rx="1" fill="#fff"/>
          <rect x="6.5" y="5" width="3" height="9.5" rx="1" fill="#fff"/>
          <rect x="11.5" y="1.5" width="3" height="13" rx="1" fill="#fff"/>
        </svg>
      </div>
      <div>
        <div class="brand-title">Animated Data Charts · Dashboard Example</div>
        <div class="brand-sub">
          <span>Open-source Agent Skill</span>
          <span>·</span>
          <a class="brand-link" href="https://github.com/MashellHan/animated-data-charts" target="_blank" rel="noopener">github.com/MashellHan/animated-data-charts</a>
        </div>
      </div>
    </div>
    <div class="kpi-strip">
      <div class="kpi"><div class="kpi-v" id="topTok">—</div><div class="kpi-l">30 天总 Token</div></div>
      <div class="kpi"><div class="kpi-v" id="topPr">—</div><div class="kpi-l">30 天总 PR</div></div>
      <div class="kpi"><div class="kpi-v" id="topCom">—</div><div class="kpi-l">30 天总 Commit</div></div>
      <button class="theme-toggle" id="themeToggle" type="button" aria-label="Toggle Dark / Light Theme">
        <span id="themeIcon" aria-hidden="true"></span>
        <span id="themeLabel">Dark</span>
      </button>
    </div>
  </header>

  <!-- Expanded 8-Chart Bento Grid -->
  <main class="bento">
    <section class="card span-12" id="card-race">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">01</span>模型算力轨迹 · Bar Chart Race</div>
          <h2 class="card-title">模型 Token 竞速排行榜</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-race">—</div>
          <div class="card-sub" id="s-race">截至 11-15 · 累计 Token</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-race"></div>
      <div class="card-body"><svg class="svg-full" id="svg-race" viewBox="0 0 1240 350"></svg></div>
      <div class="card-foot"><span>GPT-6.2 早期领跑 → Gemini 4 中期反超 → Claude 4.5 末段冲刺</span><div class="legend" id="l-race"></div></div>
    </section>

    <section class="card span-6" id="card-treemap">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">02</span>实时面积演化与下钻 · Treemap</div>
          <h2 class="card-title" id="t-treemap">动态矩形树图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-treemap">—</div>
          <div class="card-sub" id="s-treemap">模型面积实时演化</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-treemap"></div>
      <div class="card-body"><svg class="svg-half" id="svg-treemap" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>支持模型时间轴演化 & 8 大仓库点击下钻</span></div>
    </section>

    <section class="card span-6" id="card-morph">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">03</span>无缝几何过渡 · Chart Morph</div>
          <h2 class="card-title">环形图 ↔ 柱状图变形</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-morph">—</div>
          <div class="card-sub">30 天模型占比 · 1.65s 柔和插值</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-morph"></div>
      <div class="card-body"><svg class="svg-half" id="svg-morph" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>默认开启自动循环变形 · 极坐标↔直角坐标逐顶点插值</span></div>
    </section>

    <section class="card span-12" id="card-sankey">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">05</span>算力分流接力流向 · Sankey Diagram</div>
          <h2 class="card-title">Token 消耗动态桑基图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-sankey">—</div>
          <div class="card-sub" id="s-sankey">左→中→右分阶段接力流淌</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-sankey"></div>
      <div class="card-body"><svg class="svg-full" id="svg-sankey" viewBox="0 0 1240 350"></svg></div>
      <div class="card-foot"><span>源节点 → 第一级流带 → 中列节点 → 第二级流带 → 目标节点 · 完成后保留发光粒子流动</span><div class="legend" id="l-sankey"></div></div>
    </section>

    <section class="card span-6" id="card-bubble">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">06</span>三维动态轨迹 · Animated Bubble Chart</div>
          <h2 class="card-title">模型使用强度动态气泡图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-bubble">—</div>
          <div class="card-sub" id="s-bubble">X 活跃天 × Y 日均强度 × 面积总量</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-bubble"></div>
      <div class="card-body"><svg class="svg-half" id="svg-bubble" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>高亮加粗轨迹尾迹 · 3.0 天/秒明快推进</span></div>
    </section>

    <section class="card span-6" id="card-stream">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">07</span>多模型潮汐波动 · Streamgraph</div>
          <h2 class="card-title">模型算力流动流图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-stream">—</div>
          <div class="card-sub" id="s-stream">亚像素丝滑展开 · 滑过逐日扫描</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-stream"></div>
      <div class="card-body"><svg class="svg-half" id="svg-stream" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>Silhouette 居中基线 · 连续浮点插值扫描线</span></div>
    </section>

    <section class="card span-6" id="card-unit">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">04</span>颗粒度数量对比 · Unit Chart</div>
          <h2 class="card-title">PR 产出单位矩阵图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-unit">—</div>
          <div class="card-sub" id="s-unit">每格 = 5 PR · 弹簧飞入与阵型重排</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-unit"></div>
      <div class="card-body"><svg class="svg-half" id="svg-unit" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>按仓库 / Personal-Enterprise / 波浪矩阵实时重排</span></div>
    </section>

    <section class="card span-6" id="card-waterfall">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">08</span>结构拆解与结余 · Waterfall Chart</div>
          <h2 class="card-title">30 天 Token 构成瀑布图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-waterfall">—</div>
          <div class="card-sub" id="s-waterfall">非缓存净新增结余</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-waterfall"></div>
      <div class="card-body"><svg class="svg-half" id="svg-waterfall" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>从总算力池出发，逐级阶梯从容展开各模型扣减与净新增</span></div>
    </section>

    <section class="card span-12" id="card-linerace">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">09</span>曲线实时竞速 · Line Chart Race</div>
          <h2 class="card-title">模型累计算力折线竞速</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-linerace">—</div>
          <div class="card-sub" id="s-linerace">截至 11-15 · 领跑曲线实时超车</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-linerace"></div>
      <div class="card-body"><svg class="svg-full" id="svg-linerace" viewBox="0 0 1240 320"></svg></div>
      <div class="card-foot"><span>发光平滑曲线随时间轴同步绘制 · 末端徽章实时防碰撞排位</span><div class="legend" id="l-linerace"></div></div>
    </section>

    <section class="card span-6" id="card-radar">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">10</span>多维能力形态 · Animated Radar</div>
          <h2 class="card-title">模型六维能力动态雷达图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-radar">—</div>
          <div class="card-sub" id="s-radar">阶段演化 · 发光面积变形</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-radar"></div>
      <div class="card-body"><svg class="svg-half" id="svg-radar" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>三阶段平滑膨胀变形 · 顶点脉冲与悬停指标明细</span></div>
    </section>

    <section class="card span-6" id="card-sunburst">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">11</span>多层层级下钻 · Zoomable Sunburst</div>
          <h2 class="card-title">代码产出旭日图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-sunburst">—</div>
          <div class="card-sub" id="s-sunburst">点击扇区旋转放大下钻</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-sunburst"></div>
      <div class="card-body"><svg class="svg-half" id="svg-sunburst" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>Personal / Enterprise → 8 大仓库 → PR / Commit 径向展开</span></div>
    </section>

    <section class="card span-6" id="card-heatmap">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">12</span>时间强度波浪 · Calendar Heatmap</div>
          <h2 class="card-title">30 天活跃热力矩阵</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-heatmap">—</div>
          <div class="card-sub" id="s-heatmap">按周日历波浪依次点亮</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-heatmap"></div>
      <div class="card-body"><svg class="svg-half" id="svg-heatmap" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>支持 Token / PR / Commit 三维热力切换 · 悬停查看当日明细</span></div>
    </section>

    <section class="card span-6" id="card-funnel">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">13</span>转化漏斗灌注 · Animated Funnel</div>
          <h2 class="card-title">PR 研发交付转化漏斗</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-funnel">—</div>
          <div class="card-sub" id="s-funnel">端到端发布转化率</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-funnel"></div>
      <div class="card-body"><svg class="svg-half" id="svg-funnel" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>梯形转化层逐级从上向下灌注展开 · 实时标注步进转化率</span></div>
    </section>

    <section class="card span-6" id="card-chord">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">14</span>环形协作关联 · Chord Diagram</div>
          <h2 class="card-title">模型协同调用弦图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-chord">—</div>
          <div class="card-sub" id="s-chord">悬停弧段高亮全连接</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-chord"></div>
      <div class="card-body"><svg class="svg-half" id="svg-chord" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>环形节点按序点亮 → 贝塞尔弦带次第连结并伴随脉冲粒子</span></div>
    </section>

    <section class="card span-6" id="card-beeswarm">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">15</span>物理排斥蜂群 · Animated Beeswarm</div>
          <h2 class="card-title">单日算力分布蜂群图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-beeswarm">—</div>
          <div class="card-sub" id="s-beeswarm">弹性避让成簇 · 一键切换维度重组</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-beeswarm"></div>
      <div class="card-body"><svg class="svg-half" id="svg-beeswarm" viewBox="0 0 640 320"></svg></div>
      <div class="card-foot"><span>180 颗模型日样本经碰撞排斥自动成簇 · 切换分组平滑飞散重组</span></div>
    </section>

    <section class="card span-12" id="card-bump">
      <div class="card-head">
        <div>
          <div class="card-kicker"><span class="card-num">16</span>名次丝带起伏 · Bump / Slope Chart</div>
          <h2 class="card-title">周度模型排名动态坡度图</h2>
        </div>
        <div class="card-metric-wrap">
          <div class="card-metric" id="m-bump">—</div>
          <div class="card-sub" id="s-bump">5 周排名跃迁 · 悬停高亮单条轨迹</div>
        </div>
      </div>
      <div class="card-ctrl" id="c-bump"></div>
      <div class="card-body"><svg class="svg-full" id="svg-bump" viewBox="0 0 1240 320"></svg></div>
      <div class="card-foot"><span>左→右丝滑描边展开 · 直观呈现“早期领跑 / 中期反超 / 末段冲刺”</span><div class="legend" id="l-bump"></div></div>
    </section>
  </main>
</div>

<div class="tooltip" id="tooltip"></div>

<script>
const RAW = __DATA_JSON__;
const SVG_NS = 'http://www.w3.org/2000/svg';
const PALETTE = [
  { id: 'c0', from: 'var(--c0-from)', to: 'var(--c0-to)', solid: 'var(--c0-solid)', icon: '⚡' },
  { id: 'c1', from: 'var(--c1-from)', to: 'var(--c1-to)', solid: 'var(--c1-solid)', icon: '◈' },
  { id: 'c2', from: 'var(--c2-from)', to: 'var(--c2-to)', solid: 'var(--c2-solid)', icon: '✦' },
  { id: 'c3', from: 'var(--c3-from)', to: 'var(--c3-to)', solid: 'var(--c3-solid)', icon: '▲' },
  { id: 'c4', from: 'var(--c4-from)', to: 'var(--c4-to)', solid: 'var(--c4-solid)', icon: '●' },
  { id: 'c5', from: 'var(--c5-from)', to: 'var(--c5-to)', solid: 'var(--c5-solid)', icon: '◆' },
  { id: 'c6', from: 'var(--c6-from)', to: 'var(--c6-to)', solid: 'var(--c6-solid)', icon: '■' },
  { id: 'c7', from: 'var(--c7-from)', to: 'var(--c7-to)', solid: 'var(--c7-solid)', icon: '★' }
];

const MODELS = RAW.models;
const MCOLOR = {};
MODELS.forEach((m, i) => MCOLOR[m] = PALETTE[i % PALETTE.length]);
const DAILY = RAW.daily;
const N = DAILY.length;

const CUM = [];
{
  const acc = {};
  MODELS.forEach(m => acc[m] = 0);
  DAILY.forEach(d => {
    const snap = {};
    let tot = 0;
    MODELS.forEach(m => { acc[m] += (d.models[m] || 0); snap[m] = acc[m]; tot += acc[m]; });
    CUM.push({ day: d.day, models: snap, total: tot });
  });
}

const TOT_TOK = DAILY.reduce((s, d) => s + d.cache + d.newTok, 0);
const TOT_CACHE = DAILY.reduce((s, d) => s + d.cache, 0);
const TOT_NEW = DAILY.reduce((s, d) => s + d.newTok, 0);
const TOT_PR = DAILY.reduce((s, d) => s + d.wPr + d.pPr, 0);
const TOT_COM = DAILY.reduce((s, d) => s + d.wC + d.pC, 0);

function fmtTok(n) {
  const a = Math.abs(n), s = n < 0 ? '-' : '';
  if (a >= 1e9) return s + (a / 1e9).toFixed(2) + 'B';
  if (a >= 1e6) return s + (a / 1e6).toFixed(1) + 'M';
  if (a >= 1e3) return s + (a / 1e3).toFixed(1) + 'K';
  return s + Math.round(a);
}
function fmtInt(n) { return Math.round(n).toLocaleString('en-US'); }
function shortDay(d) { return d.slice(5); }

document.getElementById('topTok').textContent = fmtTok(TOT_TOK);
document.getElementById('topPr').textContent = fmtInt(TOT_PR);
document.getElementById('topCom').textContent = fmtInt(TOT_COM);

function el(tag, attrs = {}, parent = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

function addDefs(svg, prefix) {
  const defs = el('defs', {}, svg);
  PALETTE.forEach(p => {
    const lg = el('linearGradient', { id: `${prefix}-g-${p.id}`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
    el('stop', { offset: '0%', 'stop-color': p.from }, lg);
    el('stop', { offset: '100%', 'stop-color': p.to }, lg);
    const vg = el('linearGradient', { id: `${prefix}-vg-${p.id}`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defs);
    el('stop', { offset: '0%', 'stop-color': p.from }, vg);
    el('stop', { offset: '100%', 'stop-color': p.to }, vg);
    const dg = el('linearGradient', { id: `${prefix}-dg-${p.id}`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
    el('stop', { offset: '0%', 'stop-color': p.from, 'stop-opacity': '0.96' }, dg);
    el('stop', { offset: '100%', 'stop-color': p.to, 'stop-opacity': '0.84' }, dg);
  });
  const flt = el('filter', { id: `${prefix}-glow`, x: '-12%', y: '-22%', width: '124%', height: '144%' }, defs);
  el('feDropShadow', { dx: '0', dy: '4', stdDeviation: '4.5', 'flood-color': 'var(--svg-shadow-color)', 'flood-opacity': 'var(--svg-shadow-op)' }, flt);
  return defs;
}

const tooltip = document.getElementById('tooltip');
function showTip(evt, title, color, rows) {
  tooltip.innerHTML = `<div class="t-title"><span class="t-dot" style="background:${color}"></span>${title}</div>` +
    rows.map(([k, v]) => `<div class="t-row"><span>${k}</span><b>${v}</b></div>`).join('');
  tooltip.classList.add('show');
  let x = evt.clientX + 14, y = evt.clientY - 12;
  const r = tooltip.getBoundingClientRect();
  if (x + r.width > window.innerWidth - 10) x = evt.clientX - r.width - 14;
  if (y + r.height > window.innerHeight - 10) y = window.innerHeight - r.height - 10;
  tooltip.style.left = Math.max(8, x) + 'px';
  tooltip.style.top = Math.max(8, y) + 'px';
}
function hideTip() { tooltip.classList.remove('show'); }

function squarify(items, x, y, w, h) {
  const valid = items.filter(d => d.value > 0);
  const total = valid.reduce((s, d) => s + d.value, 0);
  if (total <= 0 || !valid.length) return [];
  const sorted = [...valid].sort((a, b) => b.value - a.value);
  const rects = [];
  let rx = x, ry = y, rw = w, rh = h, rem = total, i = 0;
  while (i < sorted.length) {
    const horiz = rw >= rh, side = horiz ? rh : rw;
    let row = [], rowSum = 0, bestWorst = Infinity;
    while (i < sorted.length) {
      const cand = sorted[i], nextSum = rowSum + cand.value;
      const stripLen = (nextSum / rem) * (horiz ? rw : rh);
      let worst = 0;
      for (const r of [...row, cand]) {
        const len = (r.value / nextSum) * side;
        const asp = Math.max(stripLen / Math.max(len, 0.001), len / Math.max(stripLen, 0.001));
        if (asp > worst) worst = asp;
      }
      if (row.length > 0 && worst > bestWorst) break;
      bestWorst = worst; row.push(cand); rowSum = nextSum; i++;
    }
    const strip = (rowSum / rem) * (horiz ? rw : rh);
    let off = 0;
    for (const r of row) {
      const len = (r.value / rowSum) * side;
      rects.push(horiz ? { ...r, x: rx, y: ry + off, w: strip, h: len } : { ...r, x: rx + off, y: ry, w: len, h: strip });
      off += len;
    }
    if (horiz) { rx += strip; rw -= strip; } else { ry += strip; rh -= strip; }
    rem -= rowSum;
  }
  return rects;
}

// Viewport trigger helper: plays freshly on scroll-in and auto-replays every 60s while visible
const AUTO_REPLAY_MS = 60000;
function onVisible(cardId, initFn, replayMs = AUTO_REPLAY_MS) {
  let started = false;
  let visible = false;
  let restartFn = null;
  let lastRun = 0;
  const target = document.getElementById(cardId);
  const io = new IntersectionObserver(entries => {
    visible = entries.some(e => e.isIntersecting);
    if (!started && visible) {
      started = true;
      lastRun = performance.now();
      restartFn = initFn() || null;
    }
  }, { threshold: 0.14 });
  io.observe(target);
  if (replayMs > 0) {
    setInterval(() => {
      if (!started || !visible || document.hidden || !restartFn) return;
      if (performance.now() - lastRun >= replayMs - 250) {
        lastRun = performance.now();
        restartFn();
      }
    }, 1000);
  }
}

// ============================================================================
// 01. BAR CHART RACE (Full Width 1240x350)
// ============================================================================
function initRace() {
  const svg = document.getElementById('svg-race');
  const ctrl = document.getElementById('c-race');
  const mEl = document.getElementById('m-race');
  const sEl = document.getElementById('s-race');
  document.getElementById('l-race').innerHTML = MODELS.map(m => `<span class="leg-item"><span class="leg-dot" style="background:${MCOLOR[m].solid}"></span>${m}</span>`).join('');

  let t = 0, playing = true, lastTs = 0;
  ctrl.innerHTML = `
    <button class="play-btn" id="b-race">❚❚ 暂停</button>
    <div class="scrubber-wrap">
      <input type="range" class="scrubber" id="sl-race" min="0" max="${N-1}" step="0.02" value="0" />
      <div class="scrubber-ticks">
        <span>${shortDay(DAILY[0].day)}</span><span>${shortDay(DAILY[7].day)}</span><span>${shortDay(DAILY[14].day)}</span><span>${shortDay(DAILY[21].day)}</span><span>${shortDay(DAILY[N-1].day)}</span>
      </div>
    </div>
  `;
  const btn = document.getElementById('b-race'), sl = document.getElementById('sl-race');
  btn.onclick = () => {
    if (!playing && t >= N - 1 - 0.01) t = 0;
    playing = !playing;
    btn.textContent = playing ? '❚❚ 暂停' : '▶ 运行';
    if (playing) lastTs = performance.now();
  };
  sl.oninput = () => { t = parseFloat(sl.value); playing = false; btn.textContent = '▶ 运行'; draw(t, true); };

  addDefs(svg, 'r1');
  const axisG = el('g', {}, svg), rowsG = el('g', {}, svg);
  const barX = 240, barMaxW = 860, rowTop = 18, rowGap = 50, barH = 29;
  const rows = {};

  MODELS.forEach((m, idx) => {
    const col = MCOLOR[m];
    const g = el('g', { style: 'cursor:pointer' }, rowsG);
    el('rect', { x: 10, y: -5, width: 1220, height: barH + 10, rx: 9, fill: 'var(--svg-row-bg)' }, g);
    const rk = el('text', { x: 22, y: 19, fill: 'var(--svg-ink-3)', 'font-size': 13, 'font-weight': 700, 'font-variant-numeric': 'tabular-nums' }, g);
    el('rect', { x: 48, y: 2, width: 24, height: 24, rx: 6, fill: col.solid, 'fill-opacity': 0.22, stroke: col.from, 'stroke-opacity': 0.45 }, g);
    el('text', { x: 60, y: 18, fill: col.from, 'font-size': 12, 'text-anchor': 'middle' }, g).textContent = col.icon;
    el('text', { x: 82, y: 19, fill: 'var(--svg-ink)', 'font-size': 13.5, 'font-weight': 600 }, g).textContent = m;
    el('rect', { x: barX, y: 0, width: barMaxW, height: barH, rx: 7, fill: 'var(--svg-track)' }, g);
    const bar = el('rect', { x: barX, y: 0, width: 4, height: barH, rx: 7, fill: `url(#r1-g-${col.id})`, filter: 'url(#r1-glow)' }, g);
    const sh = el('rect', { x: barX + 1, y: 1, width: 2, height: 2, rx: 1, fill: 'rgba(255,255,255,0.34)' }, g);
    const vt = el('text', { x: 1218, y: 19, fill: 'var(--svg-ink-hi)', 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end', 'font-variant-numeric': 'tabular-nums' }, g);
    g.addEventListener('mousemove', e => showTip(e, m, col.solid, [['当前累计', fmtTok(rows[m].val)], ['当前排名', '#' + (rows[m].rank + 1)]]));
    g.addEventListener('mouseleave', hideTip);
    rows[m] = { g, rk, bar, sh, vt, y: rowTop + idx * rowGap, val: 0, rank: idx };
  });

  function draw(tf, snap) {
    const i0 = Math.min(N - 1, Math.floor(tf)), i1 = Math.min(N - 1, i0 + 1), f = tf - i0;
    const d0 = CUM[i0], d1 = CUM[i1];
    const items = MODELS.map(m => ({ name: m, val: d0.models[m] + (d1.models[m] - d0.models[m]) * f })).sort((a, b) => b.val - a.val);
    const tot = d0.total + (d1.total - d0.total) * f;
    const maxV = Math.max(items[0].val, 1e9);
    mEl.textContent = fmtTok(tot);
    sEl.textContent = `截至 ${shortDay(d0.day)} · 累计 Token`;

    axisG.innerHTML = '';
    const step = maxV > 16e9 ? 5e9 : maxV > 8e9 ? 2e9 : 1e9;
    for (let v = 0; v <= maxV * 1.02; v += step) {
      const x = barX + (v / maxV) * barMaxW;
      if (x > barX + barMaxW + 8) break;
      el('line', { x1: x, y1: rowTop - 6, x2: x, y2: rowTop + 6 * rowGap - 10, stroke: 'var(--svg-grid)', 'stroke-dasharray': v === 0 ? '' : '3 4' }, axisG);
      el('text', { x, y: 340, fill: 'var(--svg-axis)', 'font-size': 11, 'text-anchor': 'middle' }, axisG).textContent = v === 0 ? '0' : fmtTok(v);
    }
    items.forEach((it, rk) => {
      const s = rows[it.name], ty = rowTop + rk * rowGap;
      s.y = snap ? ty : s.y + (ty - s.y) * 0.2;
      s.val = it.val; s.rank = rk;
      const w = Math.max(6, (it.val / maxV) * barMaxW);
      s.g.setAttribute('transform', `translate(0,${s.y.toFixed(2)})`);
      s.rk.textContent = String(rk + 1).padStart(2, '0');
      s.bar.setAttribute('width', w.toFixed(1));
      s.sh.setAttribute('width', Math.max(0, w - 2).toFixed(1));
      s.vt.textContent = fmtTok(it.val);
    });
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    if (playing) {
      t += dt * 2.7;
      if (t >= N - 1) { t = N - 1; playing = false; btn.textContent = '▶ 运行'; }
      sl.value = t.toFixed(2);
    }
    draw(t, false);
    requestAnimationFrame(loop);
  }
  draw(0, true);
  requestAnimationFrame(loop);
  return () => { t = 0; playing = true; btn.textContent = '❚❚ 暂停'; sl.value = '0'; lastTs = 0; };
}

// ============================================================================
// 02. TREEMAP (Half Width 640x320)
// ============================================================================
function initTreemap() {
  const svg = document.getElementById('svg-treemap');
  const ctrl = document.getElementById('c-treemap');
  const mEl = document.getElementById('m-treemap');
  const sEl = document.getElementById('s-treemap');
  const tEl = document.getElementById('t-treemap');

  let mode = 'models', drill = null, t = 0, playing = true, lastTs = 0;
  const repoTiles = RAW.repos.map((r, i) => ({
    name: r.name, value: r.prs + r.commits, prs: r.prs, commits: r.commits, color: PALETTE[i % PALETTE.length],
    children: [
      { name: 'PR 合并', value: r.prs, color: PALETTE[1] },
      { name: 'Commit 提交', value: r.commits, color: PALETTE[0] }
    ]
  }));
  const nodes = {};

  function buildCtrl() {
    if (mode === 'models') {
      ctrl.innerHTML = `
        <button class="play-btn" id="tm-play">${playing ? '❚❚ 暂停' : '▶ 播放'}</button>
        <button class="sec-btn active" id="tm-m">模型演化</button>
        <button class="sec-btn" id="tm-r">8 仓库下钻</button>
        <div class="scrubber-wrap"><input type="range" class="scrubber" id="tm-sl" min="0" max="${N-1}" step="0.02" value="${t.toFixed(2)}" /></div>
      `;
      const b = document.getElementById('tm-play'), sl = document.getElementById('tm-sl');
      b.onclick = () => { if (!playing && t >= N - 1 - 0.01) t = 0; playing = !playing; b.textContent = playing ? '❚❚ 暂停' : '▶ 播放'; if (playing) lastTs = performance.now(); };
      sl.oninput = () => { t = parseFloat(sl.value); playing = false; b.textContent = '▶ 播放'; };
    } else {
      ctrl.innerHTML = `
        <button class="sec-btn" id="tm-m">模型演化</button>
        <button class="sec-btn active" id="tm-r">8 仓库下钻</button>
        <button class="sec-btn" id="tm-root" style="margin-left:auto">${drill ? '‹ 返回全部 8 仓库' : '点击色块下钻'}</button>
      `;
      document.getElementById('tm-root').onclick = () => { drill = null; buildCtrl(); drawRepos(); };
    }
    document.getElementById('tm-m').onclick = () => { mode = 'models'; drill = null; t = 0; playing = true; lastTs = performance.now(); setupModels(); };
    document.getElementById('tm-r').onclick = () => { mode = 'repos'; drill = null; playing = false; buildCtrl(); drawRepos(); };
  }

  function setupModels() {
    buildCtrl();
    tEl.textContent = '模型算力实时矩形树图';
    svg.innerHTML = '';
    addDefs(svg, 'tm');
    Object.keys(nodes).forEach(k => delete nodes[k]);
    MODELS.forEach(m => {
      const col = MCOLOR[m];
      const g = el('g', { style: 'cursor:pointer' }, svg);
      const rect = el('rect', { x: 320, y: 160, width: 0, height: 0, rx: 10, fill: `url(#tm-dg-${col.id})`, stroke: 'rgba(255,255,255,0.24)', filter: 'url(#tm-glow)' }, g);
      const tn = el('text', { fill: '#fff', 'font-weight': 700, 'pointer-events': 'none' }, g);
      const tv = el('text', { fill: 'rgba(255,255,255,0.9)', 'font-weight': 700, 'font-variant-numeric': 'tabular-nums', 'pointer-events': 'none' }, g);
      g.addEventListener('mousemove', e => showTip(e, m, col.solid, [['截至当日', fmtTok(nodes[m].val)], ['占比', nodes[m].pct]]));
      g.addEventListener('mouseleave', hideTip);
      nodes[m] = { g, rect, tn, tv, x: 320, y: 160, w: 0, h: 0, val: 0, pct: '0%' };
    });
  }

  function drawRepos() {
    tEl.textContent = drill ? `仓库拆解 · ${drill.name}` : '8 大仓库产出矩形树图';
    const items = drill ? drill.children : repoTiles;
    const tot = items.reduce((s, d) => s + d.value, 0);
    mEl.textContent = fmtInt(tot);
    sEl.textContent = drill ? `${drill.name} · PR/Commit` : '8 仓库 PR + Commit';
    svg.innerHTML = '';
    addDefs(svg, 'tm');
    const rects = squarify(items, 4, 4, 632, 312);
    rects.forEach((r, idx) => {
      const g = el('g', { style: `cursor:${!drill ? 'pointer' : 'default'}` }, svg);
      const rx = r.x + 3, ry = r.y + 3, rw = Math.max(4, r.w - 6), rh = Math.max(4, r.h - 6);
      el('rect', { x: rx, y: ry, width: rw, height: rh, rx: 10, fill: `url(#tm-dg-${r.color.id})`, stroke: 'rgba(255,255,255,0.24)', filter: 'url(#tm-glow)' }, g);
      const pct = ((r.value / tot) * 100).toFixed(1) + '%';
      if (rw > 86 && rh > 46) {
        el('text', { x: rx + 10, y: ry + 22, fill: '#fff', 'font-size': rw > 180 ? 14 : 11.5, 'font-weight': 700, 'pointer-events': 'none' }, g).textContent = r.name;
        el('text', { x: rx + 10, y: ry + 42, fill: 'rgba(255,255,255,0.9)', 'font-size': 13, 'font-weight': 700, 'pointer-events': 'none' }, g).textContent = `${fmtInt(r.value)} (${pct})`;
      }
      g.addEventListener('mousemove', e => showTip(e, r.name, r.color.solid, [['活动量', fmtInt(r.value)], ['占比', pct]]));
      g.addEventListener('mouseleave', hideTip);
      if (!drill) g.addEventListener('click', () => { drill = r; buildCtrl(); drawRepos(); });
    });
  }

  setupModels();
  function loop(ts) {
    if (mode === 'models') {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
      if (playing) {
        t += dt * 2.3;
        if (t >= N - 1) { t = N - 1; playing = false; const b = document.getElementById('tm-play'); if (b) b.textContent = '▶ 播放'; }
        const sl = document.getElementById('tm-sl'); if (sl) sl.value = t.toFixed(2);
      }
      const i0 = Math.min(N - 1, Math.floor(t)), i1 = Math.min(N - 1, i0 + 1), f = t - i0;
      const d0 = CUM[i0], d1 = CUM[i1];
      const items = MODELS.map(m => ({ name: m, value: d0.models[m] + (d1.models[m] - d0.models[m]) * f, color: MCOLOR[m] }));
      const tot = Math.max(1, items.reduce((s, d) => s + d.value, 0));
      mEl.textContent = fmtTok(tot);
      sEl.textContent = `截至 ${shortDay(d0.day)} · 面积实时演化`;
      const map = {}; squarify(items, 4, 4, 632, 312).forEach(r => map[r.name] = r);
      MODELS.forEach(m => {
        const s = nodes[m], tg = map[m];
        const tx = tg ? tg.x + 3 : 636, ty = tg ? tg.y + 3 : 316, tw = tg ? Math.max(0, tg.w - 6) : 0, th = tg ? Math.max(0, tg.h - 6) : 0;
        s.x += (tx - s.x) * 0.16; s.y += (ty - s.y) * 0.16; s.w += (tw - s.w) * 0.16; s.h += (th - s.h) * 0.16;
        s.val = tg ? tg.value : 0; s.pct = ((s.val / tot) * 100).toFixed(1) + '%';
        s.rect.setAttribute('x', s.x.toFixed(1)); s.rect.setAttribute('y', s.y.toFixed(1));
        s.rect.setAttribute('width', s.w.toFixed(1)); s.rect.setAttribute('height', s.h.toFixed(1));
        if (s.w > 90 && s.h > 48) {
          s.tn.setAttribute('x', (s.x + 10).toFixed(1)); s.tn.setAttribute('y', (s.y + 22).toFixed(1)); s.tn.setAttribute('font-size', s.w > 180 ? 14 : 11.5); s.tn.textContent = m;
          s.tv.setAttribute('x', (s.x + 10).toFixed(1)); s.tv.setAttribute('y', (s.y + 42).toFixed(1)); s.tv.setAttribute('font-size', 13); s.tv.textContent = `${fmtTok(s.val)} · ${s.pct}`;
        } else { s.tn.textContent = ''; s.tv.textContent = ''; }
      });
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return () => {
    if (mode !== 'models') return;
    t = 0; playing = true; lastTs = 0;
    const b = document.getElementById('tm-play'); if (b) b.textContent = '❚❚ 暂停';
    const sl = document.getElementById('tm-sl'); if (sl) sl.value = '0';
  };
}

// ============================================================================
// 03. CHART MORPH (Half Width 640x320, Auto-Cycle ON, 1.65s)
// ============================================================================
function initMorph() {
  const svg = document.getElementById('svg-morph');
  const ctrl = document.getElementById('c-morph');
  const mEl = document.getElementById('m-morph');

  const items = MODELS.map(m => ({ name: m, value: CUM[N-1].models[m], color: MCOLOR[m] })).sort((a, b) => b.value - a.value);
  const tot = items.reduce((s, d) => s + d.value, 0), maxV = items[0].value;
  mEl.textContent = fmtTok(tot);

  let fromMode = 0, toMode = 1, animStart = performance.now() + 900, autoCycle = true, cur = 0;
  const MORPH_MS = 1650, HOLD_DONUT_MS = 2700, HOLD_BAR_MS = 3500;

  ctrl.innerHTML = `<button class="play-btn" id="mp-auto">❚❚ 暂停变形</button><button class="sec-btn" id="mp-tog">⇄ 立即切换</button>`;
  const autoB = document.getElementById('mp-auto'), togB = document.getElementById('mp-tog');
  const trigger = () => { fromMode = cur; toMode = toMode === 0 ? 1 : 0; animStart = performance.now(); };
  togB.onclick = () => { autoCycle = false; autoB.textContent = '▶ 自动变形'; trigger(); };
  autoB.onclick = () => { autoCycle = !autoCycle; autoB.textContent = autoCycle ? '❚❚ 暂停变形' : '▶ 自动变形'; if (autoCycle) trigger(); };

  addDefs(svg, 'mp');
  const STEPS = 30, cx = 205, cy = 162, rO = 122, rI = 72;
  const barX = 132, barMaxW = 370, barTop = 26, barGap = 46, barH = 28;
  let sa = -Math.PI / 2, gap = 0.045;

  const shapes = items.map((it, idx) => {
    const frac = it.value / tot, sw = Math.max(0.06, frac * Math.PI * 2 - gap);
    const a0 = sa + gap / 2, a1 = a0 + sw; sa += frac * Math.PI * 2;
    const dp = [], bp = [];
    for (let s = 0; s <= STEPS; s++) { const a = a0 + (a1 - a0) * (s / STEPS); dp.push([cx + Math.cos(a) * rO, cy + Math.sin(a) * rO]); }
    for (let s = STEPS; s >= 0; s--) { const a = a0 + (a1 - a0) * (s / STEPS); dp.push([cx + Math.cos(a) * rI, cy + Math.sin(a) * rI]); }
    const by = barTop + idx * barGap, bw = Math.max(12, (it.value / maxV) * barMaxW);
    for (let s = 0; s <= STEPS; s++) bp.push([barX + bw * (s / STEPS), by]);
    for (let s = STEPS; s >= 0; s--) bp.push([barX + bw * (s / STEPS), by + barH]);

    const path = el('path', { fill: `url(#mp-g-${it.color.id})`, stroke: 'rgba(255,255,255,0.22)', filter: 'url(#mp-glow)', style: 'cursor:pointer' }, svg);
    const lbl = el('text', { fill: 'var(--svg-ink)', 'font-size': 11.5, 'font-weight': 600 }, svg); lbl.textContent = it.name;
    const val = el('text', { fill: 'var(--svg-ink-2)', 'font-size': 11.5, 'font-weight': 700, 'font-variant-numeric': 'tabular-nums' }, svg);
    val.textContent = `${fmtTok(it.value)} (${(frac*100).toFixed(1)}%)`;
    path.addEventListener('mousemove', e => showTip(e, it.name, it.color.solid, [['30 天累计', fmtTok(it.value)], ['占比', (frac*100).toFixed(1) + '%']]));
    path.addEventListener('mouseleave', hideTip);
    return { dp, bp, path, lbl, val, dlx: 376, dly: 64 + idx * 36, blx: barX - 10, bly: by + 18, dvx: 626, dvy: 64 + idx * 36, bvx: barX + bw + 10, bvy: by + 18 };
  });

  const cG = el('g', { 'pointer-events': 'none' }, svg);
  el('text', { x: cx, y: cy - 5, fill: 'var(--svg-ink-3)', 'font-size': 11, 'text-anchor': 'middle' }, cG).textContent = '总计 Token';
  el('text', { x: cx, y: cy + 18, fill: 'var(--svg-ink-hi)', 'font-size': 19, 'font-weight': 700, 'text-anchor': 'middle' }, cG).textContent = fmtTok(tot);
  const ease = x => x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;

  function loop(ts) {
    const elp = ts - animStart;
    if (elp < 0) cur = fromMode;
    else if (elp <= MORPH_MS) cur = fromMode + (toMode - fromMode) * ease(elp / MORPH_MS);
    else {
      cur = toMode;
      const holdMs = toMode === 1 ? HOLD_BAR_MS : HOLD_DONUT_MS;
      if (autoCycle && elp >= MORPH_MS + holdMs) { fromMode = toMode; toMode = toMode === 0 ? 1 : 0; animStart = ts; }
    }

    cG.setAttribute('opacity', Math.max(0, 1 - cur * 2.2).toFixed(3));
    shapes.forEach((s, idx) => {
      const lag = idx * 0.04, se = Math.max(0, Math.min(1, (cur - lag) / (1 - lag * 5 / 6)));
      let d = '';
      for (let i = 0; i < s.dp.length; i++) {
        const x = s.dp[i][0] + (s.bp[i][0] - s.dp[i][0]) * se;
        const y = s.dp[i][1] + (s.bp[i][1] - s.dp[i][1]) * se;
        d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
      }
      s.path.setAttribute('d', d + 'Z');
      s.lbl.setAttribute('x', (s.dlx + (s.blx - s.dlx) * se).toFixed(1));
      s.lbl.setAttribute('y', (s.dly + (s.bly - s.dly) * se).toFixed(1));
      s.lbl.setAttribute('text-anchor', se > 0.5 ? 'end' : 'start');
      s.val.setAttribute('x', (s.dvx + (s.bvx - s.dvx) * se).toFixed(1));
      s.val.setAttribute('y', (s.dvy + (s.bvy - s.dvy) * se).toFixed(1));
      s.val.setAttribute('text-anchor', se > 0.5 ? 'start' : 'end');
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

// ============================================================================
// 05. SANKEY DIAGRAM (Full Width 1240x350, Staged Left->Mid->Right Cascade + Particles)
// ============================================================================
function initSankey() {
  const svg = document.getElementById('svg-sankey');
  const ctrl = document.getElementById('c-sankey');
  document.getElementById('m-sankey').textContent = fmtTok(TOT_TOK);
  document.getElementById('s-sankey').textContent = `缓存命中率 ${((TOT_CACHE / TOT_TOK) * 100).toFixed(1)}% · 左→中→右接力流向`;

  let flowOn = true;
  ctrl.innerHTML = `<button class="play-btn" id="sk-btn">❚❚ 暂停流动</button><span class="ctrl-note">左侧源节点 → 第一级流带 → 缓存/新增中列 → 第二级流带 → 6 大模型去向</span>`;
  const skB = document.getElementById('sk-btn');
  skB.onclick = () => { flowOn = !flowOn; skB.textContent = flowOn ? '❚❚ 暂停流动' : '▶ 恢复流动'; };

  const defs = addDefs(svg, 'sk');
  const cRatio = TOT_CACHE / TOT_TOK, nRatio = TOT_NEW / TOT_TOK;
  const rModels = MODELS.map(m => ({ name: m, val: CUM[N-1].models[m], color: MCOLOR[m] })).sort((a, b) => b.val - a.val);
  document.getElementById('l-sankey').innerHTML = [
    { l: '缓存读取 Cache', c: PALETTE[1].solid }, { l: '新增生成 New', c: PALETTE[0].solid },
    ...rModels.slice(0, 4).map(m => ({ l: m.name, c: m.color.solid }))
  ].map(x => `<span class="leg-item"><span class="leg-dot" style="background:${x.c}"></span>${x.l}</span>`).join('');

  const topY = 18, totH = 312, colX = [48, 490, 960], nw = 18;
  const n0 = { x: colX[0], y: topY, h: totH, val: TOT_TOK, name: '30 天总算力', color: PALETTE[2] };
  const hC = Math.max(24, (totH - 16) * cRatio), hN = Math.max(24, (totH - 16) * nRatio);
  const mids = [
    { x: colX[1], y: topY, h: hC, val: TOT_CACHE, name: '缓存读取 Cache', color: PALETTE[1] },
    { x: colX[1], y: topY + hC + 16, h: hN, val: TOT_NEW, name: '新增生成 New', color: PALETTE[0] }
  ];
  let cy2 = topY; const av2 = totH - 10 * (rModels.length - 1);
  const rights = rModels.map(m => { const h = Math.max(10, (m.val / TOT_TOK) * av2); const o = { x: colX[2], y: cy2, h, val: m.val, name: m.name, color: m.color }; cy2 += h + 10; return o; });

  const cp1 = el('clipPath', { id: 'sk-c1' }, defs), cr1 = el('rect', { x: colX[0] + nw, y: 0, width: 0, height: 350 }, cp1);
  const cp2 = el('clipPath', { id: 'sk-c2' }, defs), cr2 = el('rect', { x: colX[1] + nw, y: 0, width: 0, height: 350 }, cp2);
  const lg1 = el('g', { 'clip-path': 'url(#sk-c1)' }, svg), lg2 = el('g', { 'clip-path': 'url(#sk-c2)' }, svg);
  const pG = el('g', { 'pointer-events': 'none' }, svg), nG = el('g', {}, svg);
  const allP = [], parts = [];
  const cubic = (a, b, c, d, u) => { const m = 1 - u; return m*m*m*a + 3*m*m*u*b + 3*m*u*u*c + u*u*u*d; };

  let li = 0;
  function link(st, src, sy0, sh, dst, dy0, dh, val, la, lb, ca, cb) {
    const gid = `sk-lg-${li++}`;
    const g = el('linearGradient', { id: gid, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
    el('stop', { offset: '0%', 'stop-color': ca.from, 'stop-opacity': '0.56' }, g);
    el('stop', { offset: '100%', 'stop-color': cb.from, 'stop-opacity': '0.46' }, g);
    const x0 = src.x + nw, x1 = dst.x, mx = (x0 + x1) / 2;
    const d = `M ${x0} ${sy0} C ${mx} ${sy0},${mx} ${dy0},${x1} ${dy0} L ${x1} ${dy0+dh} C ${mx} ${dy0+dh},${mx} ${sy0+sh},${x0} ${sy0+sh} Z`;
    const p = el('path', { d, fill: `url(#${gid})`, style: 'cursor:pointer;transition:opacity 0.2s' }, st === 1 ? lg1 : lg2);
    p.addEventListener('mousemove', e => { allP.forEach(x => x.style.opacity = x === p ? '1' : '0.16'); showTip(e, `${la} → ${lb}`, cb.solid, [['流量', fmtTok(val)], ['占比', ((val/TOT_TOK)*100).toFixed(1)+'%']]); });
    p.addEventListener('mouseleave', () => { allP.forEach(x => x.style.opacity = '0.92'); hideTip(); });
    allP.push(p);

    const cnt = Math.max(1, Math.min(10, Math.round((val / TOT_TOK) * 28)));
    for (let k = 0; k < cnt; k++) {
      const lane = (k + 0.5) / cnt, r = Math.max(2, Math.min(3.8, Math.min(sh, dh) * 0.16));
      const dot = el('circle', { r: r.toFixed(1), fill: '#fff', 'fill-opacity': '0', filter: 'url(#sk-glow)' }, pG);
      parts.push({ st, dot, x0, x1, mx, sy: sy0 + sh * (0.15 + 0.7 * lane), dy: dy0 + dh * (0.15 + 0.7 * lane), u: (k / cnt + li * 0.11) % 1, sp: 0.23 + (k % 3) * 0.05 });
    }
  }
  let sy = n0.y;
  mids.forEach(mn => { const sh = (mn.val / n0.val) * n0.h; link(1, n0, sy, sh, mn, mn.y, mn.h, mn.val, n0.name, mn.name, n0.color, mn.color); sy += sh; });
  const mOff = [mids[0].y, mids[1].y];
  rights.forEach(rn => {
    const cv = rn.val * cRatio, nv = rn.val * nRatio;
    const chs = (cv / mids[0].val) * mids[0].h, nhs = (nv / mids[1].val) * mids[1].h;
    const chd = rn.h * cRatio, nhd = rn.h * nRatio;
    link(2, mids[0], mOff[0], chs, rn, rn.y, chd, cv, mids[0].name, rn.name, mids[0].color, rn.color);
    link(2, mids[1], mOff[1], nhs, rn, rn.y + chd, nhd, nv, mids[1].name, rn.name, mids[1].color, rn.color);
    mOff[0] += chs; mOff[1] += nhs;
  });

  const nAnims = [];
  function mkNode(n, align, sMs, dMs) {
    const g = el('g', {}, nG);
    const rect = el('rect', { x: n.x, y: n.y, width: nw, height: 0, rx: 5, fill: `url(#sk-vg-${n.color.id})`, stroke: 'rgba(255,255,255,0.28)', opacity: 0 }, g);
    const lG = el('g', { opacity: 0 }, g);
    const ty = n.y + n.h / 2 + 4;
    if (align === 'mid') {
      el('text', { x: n.x + nw + 10, y: ty - 6, fill: 'var(--svg-ink-hi)', 'font-size': 13, 'font-weight': 700 }, lG).textContent = n.name;
      el('text', { x: n.x + nw + 10, y: ty + 11, fill: 'var(--svg-ink-3)', 'font-size': 12 }, lG).textContent = fmtTok(n.val);
    } else if (align === 'right') {
      el('text', { x: n.x + nw + 10, y: ty, fill: 'var(--svg-ink)', 'font-size': 12.5, 'font-weight': 600 }, lG).textContent = `${n.name}  ${fmtTok(n.val)}`;
    } else {
      el('text', { x: n.x + nw + 10, y: n.y + 20, fill: 'var(--svg-ink-hi)', 'font-size': 13.5, 'font-weight': 700 }, lG).textContent = n.name;
      el('text', { x: n.x + nw + 10, y: n.y + 39, fill: 'var(--svg-ink-2)', 'font-size': 12.5 }, lG).textContent = fmtTok(n.val);
    }
    nAnims.push({ rect, lG, fullH: n.h, sMs, dMs });
  }
  mkNode(n0, 'left', 0, 460);
  mids.forEach((mn, i) => mkNode(mn, 'mid', 1100 + i * 110, 420));
  rights.forEach((rn, i) => mkNode(rn, 'right', 2200 + i * 75, 380));

  const sp1 = colX[1] - (colX[0] + nw), sp2 = colX[2] - (colX[1] + nw);
  const eOut = x => 1 - Math.pow(1 - x, 3), eSine = x => -(Math.cos(Math.PI * x) - 1) / 2;
  let start = performance.now(); let lastTs = start;

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    const elp = ts - start;
    nAnims.forEach(a => {
      const p = Math.min(1, Math.max(0, (elp - a.sMs) / a.dMs));
      a.rect.setAttribute('height', (a.fullH * eOut(p)).toFixed(1));
      a.rect.setAttribute('opacity', p > 0 ? Math.min(1, p * 2.2).toFixed(2) : '0');
      a.lG.setAttribute('opacity', p > 0.35 ? ((p - 0.35) / 0.65).toFixed(2) : '0');
    });
    const p1 = Math.min(1, Math.max(0, (elp - 350) / 900));
    const p2 = Math.min(1, Math.max(0, (elp - 1450) / 900));
    cr1.setAttribute('width', (sp1 * eSine(p1)).toFixed(1));
    cr2.setAttribute('width', (sp2 * eSine(p2)).toFixed(1));
    parts.forEach(pt => {
      const rdy = pt.st === 1 ? p1 : p2;
      if (rdy < 0.85) { pt.dot.setAttribute('fill-opacity', '0'); return; }
      if (flowOn) pt.u = (pt.u + dt * pt.sp) % 1;
      const x = cubic(pt.x0, pt.mx, pt.mx, pt.x1, pt.u), y = cubic(pt.sy, pt.sy, pt.dy, pt.dy, pt.u);
      pt.dot.setAttribute('cx', x.toFixed(1)); pt.dot.setAttribute('cy', y.toFixed(1));
      pt.dot.setAttribute('fill-opacity', (0.88 * Math.sin(pt.u * Math.PI) * Math.min(1, (rdy - 0.85) / 0.15)).toFixed(2));
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return () => { start = performance.now(); lastTs = start; };
}

// ============================================================================
// 06. ANIMATED BUBBLE CHART (Half Width 640x320, Bright Thick Trails, 3.0d/s)
// ============================================================================
function initBubble() {
  const svg = document.getElementById('svg-bubble');
  const ctrl = document.getElementById('c-bubble');
  const mEl = document.getElementById('m-bubble');
  const sEl = document.getElementById('s-bubble');

  const frames = [], act = {}, cum = {};
  MODELS.forEach(m => { act[m] = 0; cum[m] = 0; });
  DAILY.forEach(d => {
    const f = {};
    MODELS.forEach(m => {
      const v = d.models[m] || 0;
      if (v > 0) act[m]++;
      cum[m] += v;
      f[m] = { a: act[m], avg: act[m] > 0 ? cum[m] / act[m] : 0, tot: cum[m] };
    });
    frames.push({ day: d.day, data: f });
  });

  let t = 0, playing = true, lastTs = 0;
  ctrl.innerHTML = `
    <button class="play-btn" id="bb-btn">❚❚ 暂停</button>
    <div class="scrubber-wrap"><input type="range" class="scrubber" id="bb-sl" min="0" max="${N-1}" step="0.02" value="0" /></div>
  `;
  const btn = document.getElementById('bb-btn'), sl = document.getElementById('bb-sl');
  btn.onclick = () => { if (!playing && t >= N - 1 - 0.01) t = 0; playing = !playing; btn.textContent = playing ? '❚❚ 暂停' : '▶ 运行'; if (playing) lastTs = performance.now(); };
  sl.oninput = () => { t = parseFloat(sl.value); playing = false; btn.textContent = '▶ 运行'; };

  addDefs(svg, 'bb');
  const pL = 56, pR = 24, pT = 14, pB = 38, W = 640 - pL - pR, H = 320 - pT - pB;
  const maxX = 32, maxY = 1.8e9, maxTot = 26e9;
  const xs = v => pL + (v / maxX) * W, ys = v => pT + H - (Math.min(v, maxY) / maxY) * H, rs = v => v <= 0 ? 0 : 6 + Math.sqrt(v / maxTot) * 34;

  for (let yv = 0; yv <= maxY; yv += 0.45e9) {
    const y = ys(yv);
    el('line', { x1: pL, y1: y, x2: pL + W, y2: y, stroke: 'var(--svg-grid)', 'stroke-dasharray': yv === 0 ? '' : '3 4' }, svg);
    el('text', { x: pL - 8, y: y + 4, fill: 'var(--svg-axis)', 'font-size': 10.5, 'text-anchor': 'end' }, svg).textContent = yv === 0 ? '0' : fmtTok(yv);
  }
  for (let xv = 0; xv <= 30; xv += 6) {
    const x = xs(xv);
    el('line', { x1: x, y1: pT, x2: x, y2: pT + H, stroke: 'var(--svg-grid)' }, svg);
    el('text', { x, y: pT + H + 18, fill: 'var(--svg-axis)', 'font-size': 10.5, 'text-anchor': 'middle' }, svg).textContent = `${xv}天`;
  }

  const trG = el('g', {}, svg), bbG = el('g', {}, svg), nds = {};
  MODELS.forEach(m => {
    const col = MCOLOR[m];
    const tr = el('polyline', { fill: 'none', stroke: col.from, 'stroke-width': 3.4, 'stroke-opacity': 0.74, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', filter: 'url(#bb-glow)' }, trG);
    const g = el('g', { style: 'cursor:pointer' }, bbG);
    const c = el('circle', { r: 0, fill: `url(#bb-dg-${col.id})`, stroke: 'rgba(255,255,255,0.48)', 'stroke-width': 1.2, filter: 'url(#bb-glow)' }, g);
    const l = el('text', { fill: '#fff', 'font-size': 9.5, 'font-weight': 700, 'text-anchor': 'middle', 'pointer-events': 'none' }, g);
    l.textContent = m.split(' ')[0];
    g.addEventListener('mousemove', e => showTip(e, m, col.solid, [['活跃天数', `${nds[m].c.a.toFixed(0)} 天`], ['日均 Token', fmtTok(nds[m].c.avg)], ['累计总 Token', fmtTok(nds[m].c.tot)]]));
    g.addEventListener('mouseleave', hideTip);
    nds[m] = { tr, c, l, cur: { a: 0, avg: 0, tot: 0 } };
  });

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    if (playing) {
      t += dt * 3.0;
      if (t >= N - 1) { t = N - 1; playing = false; btn.textContent = '▶ 运行'; }
      sl.value = t.toFixed(2);
    }
    const i0 = Math.min(N - 1, Math.floor(t)), i1 = Math.min(N - 1, i0 + 1), f = t - i0;
    let stot = 0;
    MODELS.forEach(m => {
      const a = frames[i0].data[m], b = frames[i1].data[m];
      const av = a.a + (b.a - a.a) * f, avg = a.avg + (b.avg - a.avg) * f, tot = a.tot + (b.tot - a.tot) * f;
      stot += tot;
      const x = xs(av), y = ys(avg), r = rs(tot), nd = nds[m];
      nd.c = { a: av, avg, tot };
      nd.c_el = nd.c;
      nd.tr.setAttribute('points', frames.slice(0, i0 + 1).map(fr => `${xs(fr.data[m].a).toFixed(1)},${ys(fr.data[m].avg).toFixed(1)}`).concat([`${x.toFixed(1)},${y.toFixed(1)}`]).join(' '));
      const circ = nd.l.previousSibling;
      circ.setAttribute('cx', x.toFixed(1)); circ.setAttribute('cy', y.toFixed(1)); circ.setAttribute('r', r.toFixed(1));
      nd.l.setAttribute('x', x.toFixed(1)); nd.l.setAttribute('y', (y + 3.5).toFixed(1)); nd.l.setAttribute('opacity', r > 15 ? '1' : '0');
    });
    mEl.textContent = fmtTok(stot);
    sEl.textContent = `截至 ${shortDay(DAILY[i0].day)} · 轨迹尾迹追踪`;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return () => { t = 0; playing = true; btn.textContent = '❚❚ 暂停'; sl.value = '0'; lastTs = 0; };
}

// ============================================================================
// 07. STREAMGRAPH (Half Width 640x320, Silky 60fps Sub-pixel Reveal)
// ============================================================================
function initStream() {
  const svg = document.getElementById('svg-stream');
  const ctrl = document.getElementById('c-stream');
  const mEl = document.getElementById('m-stream');
  const sEl = document.getElementById('s-stream');

  let playing = true, rev = 0, lastTs = 0, hov = false;
  ctrl.innerHTML = `<button class="play-btn" id="st-btn">❚❚ 暂停</button><span class="ctrl-note">左右滑动鼠标逐日扫描各模型算力潮汐</span>`;
  const btn = document.getElementById('st-btn');
  btn.onclick = () => { if (!playing && rev >= 0.999) rev = 0; playing = !playing; btn.textContent = playing ? '❚❚ 暂停' : '▶ 播放'; if (playing) lastTs = performance.now(); };

  const defs = addDefs(svg, 'st');
  const pL = 16, pR = 16, pT = 18, pB = 34, W = 640 - pL - pR, H = 320 - pT - pB;
  const tots = DAILY.map(d => MODELS.reduce((s, m) => s + (d.models[m] || 0), 0));
  const maxD = Math.max(...tots), xAt = i => pL + (i / (N - 1)) * W, sy = H / (maxD * 1.14), midY = pT + H / 2;

  const bands = MODELS.map(m => ({ m, col: MCOLOR[m], top: [], bot: [] }));
  for (let i = 0; i < N; i++) {
    let c = midY - (tots[i] * sy) / 2;
    MODELS.forEach((m, mi) => { const h = (DAILY[i].models[m] || 0) * sy; bands[mi].top.push([xAt(i), c]); bands[mi].bot.push([xAt(i), c + h]); c += h; });
  }
  function spath(pts) {
    let d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i-1)], p1 = pts[i], p2 = pts[i+1], p3 = pts[Math.min(pts.length-1, i+2)];
      d += ` C ${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  }
  [0, 7, 14, 21, N-1].forEach(i => {
    const x = xAt(i);
    el('line', { x1: x, y1: pT, x2: x, y2: pT + H, stroke: 'var(--svg-grid)' }, svg);
    el('text', { x, y: pT + H + 18, fill: 'var(--svg-axis)', 'font-size': 10.5, 'text-anchor': 'middle' }, svg).textContent = shortDay(DAILY[i].day);
  });

  const cp = el('clipPath', { id: 'st-cp' }, defs), cr = el('rect', { x: pL, y: 0, width: 0, height: 320 }, cp);
  const bG = el('g', { 'clip-path': 'url(#st-cp)' }, svg);
  bands.forEach(b => {
    const rb = [...b.bot].reverse();
    const d = spath(b.top) + ` L ${rb[0][0].toFixed(1)},${rb[0][1].toFixed(1)}` + spath(rb).replace(/^M [^ ]+/, '') + ' Z';
    el('path', { d, fill: `url(#st-g-${b.col.id})`, 'fill-opacity': 0.92, stroke: 'rgba(255,255,255,0.16)', 'stroke-width': 0.7 }, bG);
  });

  const sLine = el('line', { x1: pL, y1: pT - 4, x2: pL, y2: pT + H + 4, stroke: 'var(--svg-scan)', 'stroke-width': 1.5 }, svg);
  const sDot = el('circle', { cx: pL, cy: pT - 4, r: 4, fill: '#fff', stroke: '#6c9bf2', 'stroke-width': 2 }, svg);
  const ov = el('rect', { x: pL, y: pT, width: W, height: H, fill: 'transparent', style: 'cursor:crosshair' }, svg);

  function upd(posF, evt) {
    const cl = Math.max(0, Math.min(N - 1, posF));
    const x = pL + (cl / (N - 1)) * W;
    sLine.setAttribute('x1', x.toFixed(2)); sLine.setAttribute('x2', x.toFixed(2)); sDot.setAttribute('cx', x.toFixed(2));
    const i0 = Math.floor(cl), i1 = Math.min(N - 1, i0 + 1), fr = cl - i0;
    const itok = tots[i0] + (tots[i1] - tots[i0]) * fr;
    const d = DAILY[Math.round(cl)];
    mEl.textContent = fmtTok(itok);
    sEl.textContent = `${shortDay(d.day)} 当日总 Token · ${d.wPr + d.pPr} PR`;
    if (evt) showTip(evt, `日期 ${d.day}`, '#6c9bf2', MODELS.map(m => [m, d.models[m]]).sort((a, b) => b[1] - a[1]).map(([m, v]) => [m, fmtTok(v)]));
  }
  ov.addEventListener('mousemove', e => { hov = true; const r = svg.getBoundingClientRect(); upd((((e.clientX - r.left) / r.width) * 640 - pL) / W * (N - 1), e); });
  ov.addEventListener('mouseleave', () => { hov = false; hideTip(); });

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    if (playing) { rev = Math.min(1, rev + dt / 2.5); if (rev >= 1) { playing = false; btn.textContent = '▶ 播放'; } }
    const e = -(Math.cos(Math.PI * rev) - 1) / 2;
    cr.setAttribute('width', (W * e + 1).toFixed(2));
    if (!hov) upd(e * (N - 1), null);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return () => { rev = 0; playing = true; btn.textContent = '❚❚ 暂停'; lastTs = 0; };
}

// ============================================================================
// 04. UNIT CHART (Half Width 640x320, Spring Launch + Re-layout)
// ============================================================================
function initUnit() {
  const svg = document.getElementById('svg-unit');
  const ctrl = document.getElementById('c-unit');
  const mEl = document.getElementById('m-unit');
  const sEl = document.getElementById('s-unit');

  const UNIT = 5;
  const groups = RAW.repos.map((r, i) => ({ name: r.name, cat: r.category, prs: r.prs, blocks: Math.max(1, Math.round(r.prs / UNIT)), col: PALETTE[i % PALETTE.length] }));
  const totPr = groups.reduce((s, g) => s + g.prs, 0), totB = groups.reduce((s, g) => s + g.blocks, 0);

  let mode = 'byRepo', epoch = performance.now(), playing = true, pauseOffset = 0;
  ctrl.innerHTML = `<button class="play-btn" id="un-play">❚❚ 暂停</button><button class="sec-btn active" id="un-r">按仓库</button><button class="sec-btn" id="un-c">Personal / Enterprise</button><button class="sec-btn" id="un-w">波浪矩阵</button>`;
  const unBtn = document.getElementById('un-play');
  addDefs(svg, 'un');
  const lG = el('g', {}, svg), bG = el('g', {}, svg);
  const units = []; let gi0 = 0;
  groups.forEach((g, gi) => {
    for (let k = 0; k < g.blocks; k++) {
      const rect = el('rect', { width: 8.5, height: 8.5, rx: 2.5, fill: `url(#un-dg-${g.col.id})`, stroke: 'rgba(255,255,255,0.2)', 'stroke-width': 0.5, opacity: 0, style: 'cursor:pointer' }, bG);
      rect.addEventListener('mousemove', e => showTip(e, g.name, g.col.solid, [['归属', g.cat === 'work' ? 'Enterprise' : 'Personal'], ['仓库 PR', fmtInt(g.prs)], ['每格', `${UNIT} PR`]]));
      rect.addEventListener('mouseleave', hideTip);
      units.push({ rect, g, gi, idx: gi0++, x: 320, y: 340, sx: 320, sy: 340, tx: 0, ty: 0, delay: 0, dur: 820 });
    }
  });

  function setL(m, scatter) {
    mode = m; lG.innerHTML = ''; epoch = performance.now();
    if (m === 'byRepo') {
      let cy = 18;
      groups.forEach((g, gi) => {
        el('text', { x: 8, y: cy + 8, fill: 'var(--svg-ink)', 'font-size': 11, 'font-weight': 600 }, lG).textContent = g.name;
        el('text', { x: 632, y: cy + 8, fill: 'var(--svg-ink-3)', 'font-size': 10.5, 'text-anchor': 'end' }, lG).textContent = `${g.prs}`;
        const list = units.filter(u => u.gi === gi), cols = 38;
        list.forEach((u, i) => { u.tx = 148 + (i % cols) * 11.5; u.ty = cy + Math.floor(i / cols) * 11.5; });
        cy += Math.max(1, Math.ceil(list.length / cols)) * 11.5 + 14;
      });
    } else if (m === 'byCat') {
      [{ k: 'personal', t: 'Personal 个人', x0: 14, cols: 32 }, { k: 'work', t: 'Enterprise 工作', x0: 418, cols: 17 }].forEach(gr => {
        const list = units.filter(u => u.g.cat === gr.k);
        const prs = groups.filter(g => g.cat === gr.k).reduce((s, g) => s + g.prs, 0);
        el('text', { x: gr.x0, y: 20, fill: 'var(--svg-ink-hi)', 'font-size': 12.5, 'font-weight': 700 }, lG).textContent = `${gr.t} · ${fmtInt(prs)} PR`;
        list.forEach((u, i) => { u.tx = gr.x0 + (i % gr.cols) * 11.8; u.ty = 38 + Math.floor(i / gr.cols) * 11.8; });
      });
    } else {
      el('text', { x: 18, y: 20, fill: 'var(--svg-ink-hi)', 'font-size': 12.5, 'font-weight': 700 }, lG).textContent = `全部 ${fmtInt(totPr)} PR · 动态波浪矩阵`;
      units.forEach((u, i) => { u.tx = 18 + (i % 46) * 13.1; u.ty = 44 + Math.floor(i / 46) * 18; });
    }
    units.forEach((u, i) => {
      if (scatter) { const a = (i / totB) * Math.PI; u.sx = 320 + Math.cos(a) * 240; u.sy = 340; u.delay = i * 5; u.dur = 720; }
      else { u.sx = u.x; u.sy = u.y; u.delay = (i % 38) * 14; u.dur = 980; }
    });
  }
  const actB = id => ['un-r', 'un-c', 'un-w'].forEach(k => document.getElementById(k).classList.toggle('active', k === id));
  const restartUn = (m, scatter) => { playing = true; unBtn.textContent = '❚❚ 暂停'; setL(m, scatter); };
  unBtn.onclick = () => {
    const maxEnd = units.reduce((m, u) => Math.max(m, u.delay + u.dur), 0);
    if (!playing) {
      if (mode !== 'wave' && pauseOffset >= maxEnd) { restartUn(mode, true); return; }
      epoch = performance.now() - pauseOffset;
      playing = true;
      unBtn.textContent = '❚❚ 暂停';
    } else {
      pauseOffset = performance.now() - epoch;
      playing = false;
      unBtn.textContent = '▶ 运行';
    }
  };
  document.getElementById('un-r').onclick = () => { actB('un-r'); restartUn('byRepo', false); };
  document.getElementById('un-c').onclick = () => { actB('un-c'); restartUn('byCat', false); };
  document.getElementById('un-w').onclick = () => { actB('un-w'); restartUn('wave', false); };
  setL('byRepo', true);

  const eBack = x => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  function loop(ts) {
    if (playing) {
      const dt = ts - epoch; let landed = 0, allDone = true;
      units.forEach(u => {
        const loc = dt - u.delay;
        if (loc <= 0) { u.rect.setAttribute('opacity', '0'); allDone = false; return; }
        const p = Math.min(1, loc / u.dur), e = eBack(p);
        if (p < 1) allDone = false;
        const wy = (mode === 'wave' && p >= 1) ? Math.sin(ts * 0.0032 + (u.idx % 46) * 0.28) * 5 : 0;
        u.x = u.sx + (u.tx - u.sx) * e; u.y = u.sy + (u.ty - u.sy) * e + wy;
        u.rect.setAttribute('x', u.x.toFixed(1)); u.rect.setAttribute('y', u.y.toFixed(1));
        u.rect.setAttribute('opacity', Math.min(1, p * 2.5).toFixed(2));
        if (p > 0.35) landed++;
      });
      mEl.textContent = fmtInt(Math.round((landed / totB) * totPr)) + ' PRs';
      sEl.textContent = `每格 = ${UNIT} PR · ${landed}/${totB} 单元`;
      if (allDone && mode !== 'wave') { pauseOffset = dt; playing = false; unBtn.textContent = '▶ 运行'; }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return () => { restartUn(mode, true); };
}

// ============================================================================
// 08. WATERFALL CHART (Half Width 640x320, Calm Staggered Cascade)
// ============================================================================
function initWaterfall() {
  const svg = document.getElementById('svg-waterfall');
  const ctrl = document.getElementById('c-waterfall');
  document.getElementById('m-waterfall').textContent = fmtTok(TOT_NEW);
  document.getElementById('s-waterfall').textContent = `净新增结余（缓存命中 ${fmtTok(TOT_CACHE)}）`;
  ctrl.innerHTML = `<button class="play-btn" id="wf-play">❚❚ 暂停</button><span class="ctrl-note">蓝色总量基准 → 6 大模型依次向下扣减拆解 → 橙色非缓存净新增结余</span>`;
  const wfBtn = document.getElementById('wf-play');

  addDefs(svg, 'wf');
  const sorted = MODELS.map(m => ({ name: m, val: CUM[N-1].models[m], col: MCOLOR[m] })).sort((a, b) => b.val - a.val);
  const steps = [{ name: '总量', full: '30天总 Token', start: 0, end: TOT_TOK, delta: TOT_TOK, type: 'total', col: PALETTE[1] }];
  let cur = TOT_TOK;
  sorted.forEach(m => { const nxt = Math.max(0, cur - m.val); steps.push({ name: m.name.split(' ')[0], full: m.name, start: nxt, end: cur, delta: -m.val, type: 'step', col: m.col }); cur = nxt; });
  steps.push({ name: '净新增', full: '非缓存净新增 Token', start: 0, end: TOT_NEW, delta: TOT_NEW, type: 'sum', col: PALETTE[0] });

  const pL = 52, pR = 12, pT = 22, pB = 42, W = 640 - pL - pR, H = 320 - pT - pB;
  const maxY = TOT_TOK * 1.12, ys = v => pT + H - (v / maxY) * H;
  const slot = W / steps.length, bw = Math.min(46, slot * 0.62);

  for (let i = 0; i <= 4; i++) {
    const v = (maxY / 4) * i, y = ys(v);
    el('line', { x1: pL, y1: y, x2: pL + W, y2: y, stroke: 'var(--svg-grid)', 'stroke-dasharray': i === 0 ? '' : '3 4' }, svg);
    el('text', { x: pL - 7, y: y + 4, fill: 'var(--svg-axis)', 'font-size': 10, 'text-anchor': 'end' }, svg).textContent = i === 0 ? '0' : fmtTok(v);
  }

  const bars = [];
  steps.forEach((st, idx) => {
    const cx = pL + idx * slot + slot / 2, bx = cx - bw / 2;
    const yT = ys(Math.max(st.start, st.end)), yB = ys(Math.min(st.start, st.end)), h = Math.max(4, yB - yT);
    let conn = null;
    if (idx < steps.length - 2) {
      const ncx = pL + (idx + 1) * slot + slot / 2, cy = ys(st.type === 'total' ? st.end : st.start);
      conn = el('line', { x1: bx + bw, y1: cy, x2: ncx - bw / 2, y2: cy, stroke: 'rgba(180,205,255,0.42)', 'stroke-dasharray': '3 3', opacity: 0 }, svg);
    }
    const rect = el('rect', { x: bx, y: yB, width: bw, height: 0, rx: 6, fill: `url(#wf-vg-${st.col.id})`, stroke: 'rgba(255,255,255,0.24)', filter: 'url(#wf-glow)', style: 'cursor:pointer' }, svg);
    const vt = el('text', { x: cx, y: yT - 6, fill: 'var(--svg-ink)', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }, svg);
    vt.textContent = (st.delta < 0 ? '-' : '') + fmtTok(Math.abs(st.delta));
    el('text', { x: cx, y: pT + H + 18, fill: 'var(--svg-ink-2)', 'font-size': 10.5, 'font-weight': 600, 'text-anchor': 'middle' }, svg).textContent = st.name;
    rect.addEventListener('mousemove', e => showTip(e, st.full, st.col.solid, [['数值', (st.delta < 0 ? '-' : '') + fmtTok(Math.abs(st.delta))], ['占比', ((Math.abs(st.delta)/TOT_TOK)*100).toFixed(1)+'%']]));
    rect.addEventListener('mouseleave', hideTip);
    bars.push({ rect, vt, conn, yT, yB, h, isDown: st.delta < 0, delay: idx * 230, dur: 820 });
  });

  let t0 = performance.now(), playing = true, pauseOffset = 0, wfRunning = false;
  const maxDur = bars[bars.length - 1].delay + bars[bars.length - 1].dur;
  function loop(ts) {
    if (!playing) { wfRunning = false; return; }
    let any = false;
    bars.forEach(b => {
      const p = Math.min(1, Math.max(0, (ts - t0 - b.delay) / b.dur)), e = 1 - Math.pow(1 - p, 3), ch = b.h * e;
      if (b.isDown) { b.rect.setAttribute('y', b.yT.toFixed(1)); b.rect.setAttribute('height', ch.toFixed(1)); }
      else { b.rect.setAttribute('y', (b.yB - ch).toFixed(1)); b.rect.setAttribute('height', ch.toFixed(1)); }
      b.vt.setAttribute('opacity', Math.min(1, p * 1.4).toFixed(2));
      if (b.conn) b.conn.setAttribute('opacity', p > 0.65 ? ((p - 0.65) / 0.35).toFixed(2) : '0');
      if (p < 1) any = true;
    });
    if (any) requestAnimationFrame(loop);
    else { wfRunning = false; playing = false; pauseOffset = maxDur; wfBtn.textContent = '▶ 运行'; }
  }
  function kick() {
    t0 = performance.now(); playing = true; pauseOffset = 0; wfBtn.textContent = '❚❚ 暂停';
    if (!wfRunning) { wfRunning = true; requestAnimationFrame(loop); }
  }
  wfBtn.onclick = () => {
    if (!playing) {
      if (pauseOffset >= maxDur) { kick(); return; }
      t0 = performance.now() - pauseOffset; playing = true; wfBtn.textContent = '❚❚ 暂停';
      if (!wfRunning) { wfRunning = true; requestAnimationFrame(loop); }
    } else {
      pauseOffset = performance.now() - t0; playing = false; wfBtn.textContent = '▶ 运行';
    }
  };
  kick();
  return kick;
}

// ============================================================================
// 09. LINE CHART RACE (Full Width 1240x320, Glowing Curves + End Rank Badges)
// ============================================================================
function initLineRace() {
  const svg = document.getElementById('svg-linerace');
  const ctrl = document.getElementById('c-linerace');
  const mEl = document.getElementById('m-linerace');
  const sEl = document.getElementById('s-linerace');
  const leg = document.getElementById('l-linerace');

  let t = 0, playing = true, lastTs = 0;
  ctrl.innerHTML = `<button class="play-btn" id="lr-play">❚❚ 暂停</button>
    <div class="scrubber-wrap"><input class="scrubber" id="lr-sl" type="range" min="0" max="${N-1}" step="0.01" value="0" />
    <div class="scrubber-ticks"><span>${shortDay(DAILY[0].day)}</span><span>${shortDay(DAILY[9].day)}</span><span>${shortDay(DAILY[19].day)}</span><span>${shortDay(DAILY[N-1].day)}</span></div></div>`;
  const btn = document.getElementById('lr-play'), sl = document.getElementById('lr-sl');
  btn.onclick = () => { if (t >= N - 1.02) t = 0; playing = !playing; btn.textContent = playing ? '❚❚ 暂停' : '▶ 运行'; };
  sl.oninput = () => { t = parseFloat(sl.value); playing = false; btn.textContent = '▶ 运行'; draw(t); };
  leg.innerHTML = MODELS.map(m => `<span class="leg-item"><span class="leg-dot" style="background:${MCOLOR[m].solid}"></span>${m}</span>`).join('');

  addDefs(svg, 'lr');
  const pL = 64, pR = 195, pT = 22, pB = 34, W = 1240 - pL - pR, H = 320 - pT - pB;
  const gGrid = el('g', {}, svg), gLines = el('g', {}, svg), gBadges = el('g', {}, svg);

  for (let i = 0; i <= 4; i++) {
    const y = pT + (H / 4) * i;
    el('line', { x1: pL, y1: y, x2: pL + W, y2: y, stroke: 'var(--svg-grid)', 'stroke-dasharray': i === 4 ? '' : '3 5' }, gGrid);
  }
  const yTicks = Array.from({ length: 5 }, (_, i) =>
    el('text', { x: pL - 10, y: pT + (H / 4) * i + 4, fill: 'var(--svg-axis)', 'font-size': 11, 'text-anchor': 'end' }, gGrid)
  );
  [0, 7, 14, 21, N - 1].forEach(i => {
    const x = pL + (i / (N - 1)) * W;
    el('line', { x1: x, y1: pT, x2: x, y2: pT + H, stroke: 'var(--svg-grid)' }, gGrid);
    el('text', { x, y: pT + H + 20, fill: 'var(--svg-axis)', 'font-size': 11, 'text-anchor': 'middle' }, gGrid).textContent = shortDay(DAILY[i].day);
  });

  const series = {};
  MODELS.forEach(m => {
    const c = MCOLOR[m];
    const glow = el('path', { fill: 'none', stroke: c.solid, 'stroke-width': 6.5, 'stroke-opacity': 0.22, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gLines);
    const path = el('path', { fill: 'none', stroke: c.from, 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: 'cursor:pointer' }, gLines);
    const dot = el('circle', { r: 5, fill: '#fff', stroke: c.solid, 'stroke-width': 2.6, filter: 'url(#lr-glow)' }, gBadges);
    const bg = el('rect', { width: 174, height: 22, rx: 6, fill: 'var(--svg-badge-bg)', stroke: c.solid, 'stroke-opacity': 0.5, 'stroke-width': 1 }, gBadges);
    const tx = el('text', { fill: 'var(--svg-ink)', 'font-size': 11, 'font-weight': 600 }, gBadges);
    path.addEventListener('mousemove', e => {
      const idx = Math.min(N - 1, Math.round(t));
      showTip(e, m, c.solid, [['日期', CUM[idx].day], ['累计 Token', fmtTok(CUM[idx].models[m])], ['当日 Token', fmtTok(DAILY[idx].models[m])]]);
    });
    path.addEventListener('mouseleave', hideTip);
    series[m] = { glow, path, dot, bg, tx, badgeY: pT + H * 0.5, col: c };
  });

  function draw(tf) {
    const i0 = Math.floor(tf), i1 = Math.min(N - 1, i0 + 1), fr = tf - i0;
    const curVals = MODELS.map(m => {
      const v0 = CUM[i0].models[m], v1 = CUM[i1].models[m];
      return { m, val: v0 + (v1 - v0) * fr };
    }).sort((a, b) => b.val - a.val);
    const maxV = Math.max(curVals[0].val * 1.14, 1e9);
    for (let i = 0; i <= 4; i++) {
      yTicks[i].textContent = i === 4 ? '0' : fmtTok(maxV * (1 - i / 4));
    }
    const xAt = idx => pL + (idx / (N - 1)) * W;
    const yAt = v => pT + H - (v / maxV) * H;
    const endX = xAt(tf);

    const targets = [];
    curVals.forEach((item, rank) => {
      const s = series[item.m];
      const pts = [];
      for (let k = 0; k <= i0; k++) pts.push([xAt(k), yAt(CUM[k].models[item.m])]);
      if (fr > 0.001 && i1 > i0) pts.push([endX, yAt(item.val)]);
      const d = pts.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
      s.glow.setAttribute('d', d);
      s.path.setAttribute('d', d);
      const ey = yAt(item.val);
      s.dot.setAttribute('cx', endX.toFixed(1));
      s.dot.setAttribute('cy', ey.toFixed(1));
      targets.push({ item, rank, ey });
    });

    // Collision-free right-side rank badges
    targets.sort((a, b) => a.ey - b.ey);
    let prevY = pT - 10;
    targets.forEach(tg => {
      const minGap = 25;
      const desired = Math.max(pT + 2, Math.min(pT + H - 20, tg.ey - 11));
      const placed = Math.max(desired, prevY + minGap);
      prevY = placed;
      const s = series[tg.item.m];
      s.badgeY += (placed - s.badgeY) * 0.25;
      const bx = Math.min(pL + W + 10, endX + 10);
      s.bg.setAttribute('x', bx.toFixed(1));
      s.bg.setAttribute('y', s.badgeY.toFixed(1));
      s.tx.setAttribute('x', (bx + 8).toFixed(1));
      s.tx.setAttribute('y', (s.badgeY + 14.5).toFixed(1));
      s.tx.textContent = `#${tg.rank + 1} ${tg.item.m.split(' ')[0]} · ${fmtTok(tg.item.val)}`;
    });

    mEl.textContent = `${curVals[0].m.split(' ')[0]} ${fmtTok(curVals[0].val)}`;
    sEl.textContent = `截至 ${shortDay(CUM[i0].day)} · #1 领跑折线`;
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    if (playing) {
      t += dt * 3.1;
      if (t >= N - 1) { t = N - 1; playing = false; btn.textContent = '▶ 运行'; }
      sl.value = t.toFixed(2);
    }
    draw(t);
    requestAnimationFrame(loop);
  }
  draw(0);
  requestAnimationFrame(loop);
  return () => { t = 0; playing = true; btn.textContent = '❚❚ 暂停'; sl.value = '0'; lastTs = 0; };
}

// ============================================================================
// 10. ANIMATED RADAR (Third Width 640x320, Morphing Polygons + Vertex Pulse)
// ============================================================================
function initRadar() {
  const svg = document.getElementById('svg-radar');
  const ctrl = document.getElementById('c-radar');
  const mEl = document.getElementById('m-radar');
  const sEl = document.getElementById('s-radar');

  const DIMS = ['吞吐量', '缓存命中', '峰值爆发', '稳定性', 'PR 协同', '响应速度'];
  const PHASES = [
    { label: '阶段 1 (D1-10)', s: 0, e: 10 },
    { label: '阶段 2 (D11-20)', s: 10, e: 20 },
    { label: '阶段 3 (D21-30)', s: 20, e: 30 },
  ];
  const TOP3 = MODELS.slice(0, 3);
  const scoresByPhase = PHASES.map((ph, pi) => {
    const slice = DAILY.slice(ph.s, ph.e);
    const maxSum = Math.max(...TOP3.map(m => slice.reduce((a, d) => a + d.models[m], 0)), 1);
    return TOP3.map((m, mi) => {
      const vals = slice.map(d => d.models[m]);
      const sum = vals.reduce((a, b) => a + b, 0);
      const peak = Math.max(...vals);
      const mean = sum / vals.length;
      const variance = vals.reduce((a, v) => a + Math.pow(v - mean, 2), 0) / vals.length;
      const stab = Math.max(0.35, 1 - Math.sqrt(variance) / (mean + 1) * 0.45);
      const cacheR = slice.reduce((a, d) => a + d.cache / (d.cache + d.newTok), 0) / slice.length;
      const prR = 0.58 + 0.16 * ((mi + pi) % 3);
      const spd = 0.62 + 0.14 * ((2 - mi + pi) % 3);
      return [
        0.28 + 0.70 * (sum / maxSum),
        Math.min(0.98, cacheR * (0.92 + mi * 0.04)),
        Math.min(0.98, 0.32 + 0.65 * (peak / (maxSum / slice.length * 1.45))),
        Math.min(0.96, stab),
        Math.min(0.96, prR),
        Math.min(0.96, spd),
      ];
    });
  });

  let phaseIdx = 0, auto = true, hold = 0, lastTs = 0;
  ctrl.innerHTML = `<button class="play-btn" id="rd-auto">❚❚ 自动</button>` +
    PHASES.map((p, i) => `<button class="sec-btn ${i===0?'active':''}" id="rd-p${i}">阶段 ${i+1}</button>`).join('');
  const aBtn = document.getElementById('rd-auto');
  const setActive = idx => PHASES.forEach((_, i) => document.getElementById(`rd-p${i}`).classList.toggle('active', i === idx));
  aBtn.onclick = () => { auto = !auto; aBtn.textContent = auto ? '❚❚ 自动' : '▶ 自动'; };
  PHASES.forEach((_, i) => {
    document.getElementById(`rd-p${i}`).onclick = () => { phaseIdx = i; hold = 0; setActive(i); };
  });

  addDefs(svg, 'rd');
  const cx = 310, cy = 162, R = 112;
  const ang = i => -Math.PI / 2 + (i / DIMS.length) * Math.PI * 2;
  const pt = (i, r) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];

  const gGrid = el('g', {}, svg), gPolys = el('g', {}, svg), gDots = el('g', {}, svg);
  [0.25, 0.5, 0.75, 1].forEach(lvl => {
    const pts = DIMS.map((_, i) => pt(i, R * lvl).map(n => n.toFixed(1)).join(',')).join(' ');
    el('polygon', { points: pts, fill: lvl === 1 ? 'rgba(108,155,242,0.04)' : 'none', stroke: 'var(--svg-grid)', 'stroke-dasharray': lvl === 1 ? '' : '3 4' }, gGrid);
  });
  DIMS.forEach((d, i) => {
    const [x2, y2] = pt(i, R);
    el('line', { x1: cx, y1: cy, x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: 'var(--svg-grid)' }, gGrid);
    const [lx, ly] = pt(i, R + 22);
    el('text', { x: lx.toFixed(1), y: (ly + 4).toFixed(1), fill: 'var(--svg-ink-2)', 'font-size': 11.5, 'font-weight': 600, 'text-anchor': 'middle' }, gGrid).textContent = d;
  });

  const cur = TOP3.map(() => DIMS.map(() => 0.05));
  const polys = TOP3.map((m, mi) => {
    const c = MCOLOR[m];
    const poly = el('polygon', { fill: c.solid, 'fill-opacity': 0.22, stroke: c.from, 'stroke-width': 2.4, filter: 'url(#rd-glow)', style: 'cursor:pointer' }, gPolys);
    const dots = DIMS.map(() => el('circle', { r: 4, fill: '#fff', stroke: c.solid, 'stroke-width': 2 }, gDots));
    poly.addEventListener('mousemove', e => {
      const vals = scoresByPhase[phaseIdx][mi];
      showTip(e, `${m} · ${PHASES[phaseIdx].label}`, c.solid, DIMS.map((dn, di) => [dn, Math.round(vals[di] * 100) + ' 分']));
    });
    poly.addEventListener('mouseleave', hideTip);
    return { m, c, poly, dots };
  });

  // Compact legend on right
  TOP3.forEach((m, i) => {
    const y = 34 + i * 24;
    el('rect', { x: 472, y: y - 8, width: 10, height: 10, rx: 3, fill: MCOLOR[m].solid }, svg);
    el('text', { x: 488, y: y + 1, fill: 'var(--svg-ink)', 'font-size': 11.5, 'font-weight': 600 }, svg).textContent = m.split(' ')[0];
  });

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    if (auto) {
      hold += dt;
      if (hold >= 2.8) { hold = 0; phaseIdx = (phaseIdx + 1) % PHASES.length; setActive(phaseIdx); }
    }
    const pulse = 3.6 + Math.sin(ts * 0.005) * 0.9;
    let bestScore = 0, bestModel = TOP3[0];
    polys.forEach((p, mi) => {
      const target = scoresByPhase[phaseIdx][mi];
      let sum = 0;
      const pts = DIMS.map((_, di) => {
        cur[mi][di] += (target[di] - cur[mi][di]) * Math.min(1, dt * 6.5);
        sum += cur[mi][di];
        const [x, y] = pt(di, R * cur[mi][di]);
        p.dots[di].setAttribute('cx', x.toFixed(1));
        p.dots[di].setAttribute('cy', y.toFixed(1));
        p.dots[di].setAttribute('r', pulse.toFixed(2));
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      p.poly.setAttribute('points', pts.join(' '));
      const avg = sum / DIMS.length;
      if (avg > bestScore) { bestScore = avg; bestModel = p.m; }
    });
    mEl.textContent = `${Math.round(bestScore * 100)} pts`;
    sEl.textContent = `${PHASES[phaseIdx].label} · ${bestModel.split(' ')[0]} 综合领先`;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return () => { phaseIdx = 0; hold = 0; auto = true; aBtn.textContent = '❚❚ 自动'; setActive(0); cur.forEach(r => r.fill(0.05)); };
}

// ============================================================================
// 11. ZOOMABLE SUNBURST (Third Width 640x320, Radial Sweep + Click Drill-down)
// ============================================================================
function initSunburst() {
  const svg = document.getElementById('svg-sunburst');
  const ctrl = document.getElementById('c-sunburst');
  const mEl = document.getElementById('m-sunburst');
  const sEl = document.getElementById('s-sunburst');

  const pRepos = RAW.repos.filter(r => r.category === 'personal');
  const wRepos = RAW.repos.filter(r => r.category === 'work');
  const mkNode = (name, col, children, val) => ({ name, col, children, val: val ?? children.reduce((s, c) => s + c.val, 0) });
  const root = mkNode('全部产出', PALETTE[1], [
    mkNode('Personal', PALETTE[1], pRepos.map((r, i) => mkNode(r.name, PALETTE[i % 8], [
      mkNode('PR', PALETTE[0], [], r.prs),
      mkNode('Commit', PALETTE[2], [], r.commits),
    ]))),
    mkNode('Enterprise', PALETTE[0], wRepos.map((r, i) => mkNode(r.name, PALETTE[(i + 3) % 8], [
      mkNode('PR', PALETTE[3], [], r.prs),
      mkNode('Commit', PALETTE[5], [], r.commits),
    ]))),
  ]);

  let focus = root, stack = [], reveal = 0, playing = true, lastTs = 0;
  function updCtrl() {
    const crumbs = [root, ...stack, ...(focus === root ? [] : [focus])];
    ctrl.innerHTML = `<button class="play-btn" id="sb-play">${playing ? '❚❚ 暂停' : '▶ 运行'}</button>` +
      `<button class="sec-btn ${focus===root?'active':''}" id="sb-root">顶层全景</button>` +
      `<span class="ctrl-note">${crumbs.map(c => c.name).join(' / ')}</span>`;
    document.getElementById('sb-play').onclick = () => {
      if (!playing && reveal >= 0.999) reveal = 0;
      playing = !playing;
      if (playing) lastTs = performance.now();
      updCtrl();
    };
    document.getElementById('sb-root').onclick = () => { focus = root; stack = []; reveal = 0; playing = true; lastTs = performance.now(); updCtrl(); };
  }

  addDefs(svg, 'sb');
  const cx = 240, cy = 160, rIn = 40, rStep = 50;
  const gArcs = el('g', {}, svg), gCenter = el('g', { style: 'cursor:pointer' }, svg), gLeg = el('g', {}, svg);
  const cBg = el('circle', { cx, cy, r: rIn - 4, fill: 'var(--svg-badge-bg)', stroke: 'var(--svg-grid-strong)', 'stroke-width': 1.5 }, gCenter);
  const cT1 = el('text', { x: cx, y: cy - 3, fill: 'var(--svg-ink-hi)', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' }, gCenter);
  const cT2 = el('text', { x: cx, y: cy + 14, fill: 'var(--svg-ink-3)', 'font-size': 10.5, 'text-anchor': 'middle' }, gCenter);
  gCenter.onclick = () => { if (stack.length) { focus = stack.pop(); reveal = 0; playing = true; lastTs = performance.now(); updCtrl(); } else if (focus !== root) { focus = root; reveal = 0; playing = true; lastTs = performance.now(); updCtrl(); } };

  function arcPath(a0, a1, r0, r1) {
    const span = Math.max(0.002, a1 - a0);
    const large = span > Math.PI ? 1 : 0;
    const x0 = cx + Math.cos(a0) * r1, y0 = cy + Math.sin(a0) * r1;
    const x1 = cx + Math.cos(a1) * r1, y1 = cy + Math.sin(a1) * r1;
    const x2 = cx + Math.cos(a1) * r0, y2 = cy + Math.sin(a1) * r0;
    const x3 = cx + Math.cos(a0) * r0, y3 = cy + Math.sin(a0) * r0;
    return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r1},${r1} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} A${r0},${r0} 0 ${large} 0 ${x3.toFixed(1)},${y3.toFixed(1)} Z`;
  }

  function flatten(node, depth, a0, a1, out) {
    if (!node.children || !node.children.length || depth > 2) return;
    let cur = a0;
    const tot = node.children.reduce((s, c) => s + c.val, 0) || 1;
    node.children.forEach(ch => {
      const da = (ch.val / tot) * (a1 - a0);
      out.push({ node: ch, depth, a0: cur, a1: cur + da });
      flatten(ch, depth + 1, cur, cur + da, out);
      cur += da;
    });
  }

  function render(p) {
    const e = 1 - Math.pow(1 - p, 3);
    const sweep = Math.PI * 2 * e;
    const items = [];
    flatten(focus, 1, -Math.PI / 2, -Math.PI / 2 + sweep, items);
    gArcs.innerHTML = '';
    items.forEach(it => {
      const r0 = rIn + (it.depth - 1) * rStep + 2;
      const r1 = r0 + rStep - 5;
      const gap = Math.min(0.018, (it.a1 - it.a0) * 0.12);
      const path = el('path', {
        d: arcPath(it.a0 + gap, it.a1 - gap, r0, r1),
        fill: `url(#sb-dg-${it.node.col.id})`,
        'fill-opacity': it.depth === 1 ? 0.94 : 0.78,
        stroke: 'var(--svg-sep)',
        'stroke-width': 1,
        style: it.node.children.length ? 'cursor:pointer' : 'cursor:default',
      }, gArcs);
      path.addEventListener('mousemove', evt => {
        showTip(evt, it.node.name, it.node.col.solid, [
          ['产出值', fmtInt(it.node.val)],
          ['占当前层', ((it.node.val / focus.val) * 100).toFixed(1) + '%'],
          ['交互', it.node.children.length ? '点击下钻' : '末端明细'],
        ]);
      });
      path.addEventListener('mouseleave', hideTip);
      if (it.node.children.length) {
        path.onclick = () => { stack.push(focus); focus = it.node; reveal = 0; playing = true; lastTs = performance.now(); updCtrl(); };
      }
    });

    cT1.textContent = focus.name.length > 10 ? focus.name.slice(0, 9) + '…' : focus.name;
    cT2.textContent = focus === root ? '点击扇区' : '← 返回上级';
    mEl.textContent = fmtInt(focus.val);
    sEl.textContent = `${focus.name} · PR + Commit 总量`;

    gLeg.innerHTML = '';
    focus.children.slice(0, 6).forEach((ch, idx) => {
      const y = 46 + idx * 38;
      el('rect', { x: 404, y: y - 9, width: 10, height: 10, rx: 3, fill: ch.col.solid }, gLeg);
      el('text', { x: 420, y: y, fill: 'var(--svg-ink)', 'font-size': 11.5, 'font-weight': 600 }, gLeg).textContent = ch.name.length > 16 ? ch.name.slice(0, 15) + '…' : ch.name;
      el('text', { x: 420, y: y + 15, fill: 'var(--svg-ink-3)', 'font-size': 10.5 }, gLeg).textContent = `${fmtInt(ch.val)} (${((ch.val/focus.val)*100).toFixed(1)}%)`;
    });
  }

  updCtrl();
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    if (playing && reveal < 1) {
      reveal = Math.min(1, reveal + dt / 1.15);
      render(reveal);
      if (reveal >= 1) { playing = false; const b = document.getElementById('sb-play'); if (b) b.textContent = '▶ 运行'; }
    }
    requestAnimationFrame(loop);
  }
  render(0.02);
  requestAnimationFrame(loop);
  return () => { focus = root; stack = []; reveal = 0; playing = true; lastTs = 0; updCtrl(); };
}

// ============================================================================
// 12. ANIMATED CALENDAR HEATMAP (Third Width 640x320, Wave Reveal + Metric Switch)
// ============================================================================
function initHeatmap() {
  const svg = document.getElementById('svg-heatmap');
  const ctrl = document.getElementById('c-heatmap');
  const mEl = document.getElementById('m-heatmap');
  const sEl = document.getElementById('s-heatmap');

  let metric = 'tok', t0 = performance.now(), playing = true, pauseOffset = 0, hmRunning = false;
  ctrl.innerHTML = `<button class="play-btn" id="hm-play">❚❚ 暂停</button>` +
    `<button class="sec-btn active" id="hm-tok">Token</button>` +
    `<button class="sec-btn" id="hm-pr">PR</button>` +
    `<button class="sec-btn" id="hm-com">Commit</button>`;
  const hmBtn = document.getElementById('hm-play');

  const getVal = d => metric === 'tok' ? (d.cache + d.newTok) : metric === 'pr' ? (d.wPr + d.pPr) : (d.wC + d.pC);
  const fmtVal = v => metric === 'tok' ? fmtTok(v) : fmtInt(v);

  const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const pL = 56, pT = 36, cw = 72, ch = 36, gap = 7;
  const gGrid = el('g', {}, svg), gCells = el('g', {}, svg);

  DOW.forEach((lbl, i) => {
    el('text', { x: pL + i * (cw + gap) + cw / 2, y: pT - 12, fill: 'var(--svg-ink-3)', 'font-size': 11, 'font-weight': 600, 'text-anchor': 'middle' }, gGrid).textContent = lbl;
  });
  for (let w = 0; w < 5; w++) {
    el('text', { x: pL - 10, y: pT + w * (ch + gap) + ch / 2 + 4, fill: 'var(--svg-axis)', 'font-size': 11, 'text-anchor': 'end' }, gGrid).textContent = `W${w + 1}`;
  }

  const cells = DAILY.map((d, idx) => {
    const col = idx % 7, row = Math.floor(idx / 7);
    const x = pL + col * (cw + gap), y = pT + row * (ch + gap);
    const g = el('g', { style: 'cursor:pointer' }, gCells);
    const rect = el('rect', { x, y, width: cw, height: ch, rx: 8, fill: '#182442', stroke: 'rgba(255,255,255,0.14)', 'stroke-width': 1, opacity: 0 }, g);
    const dTxt = el('text', { x: x + 8, y: y + 14, fill: 'rgba(255,255,255,0.72)', 'font-size': 9.5, 'font-weight': 600, opacity: 0 }, g);
    dTxt.textContent = shortDay(d.day);
    const vTxt = el('text', { x: x + cw - 8, y: y + ch - 8, fill: '#fff', 'font-size': 10.5, 'font-weight': 700, 'text-anchor': 'end', opacity: 0 }, g);
    g.addEventListener('mousemove', e => {
      showTip(e, `日期 ${d.day}`, '#6c9bf2', [
        ['Token', fmtTok(d.cache + d.newTok)],
        ['PR', fmtInt(d.wPr + d.pPr)],
        ['Commit', fmtInt(d.wC + d.pC)],
      ]);
    });
    g.addEventListener('mouseleave', hideTip);
    return { d, idx, col, row, x, y, rect, dTxt, vTxt };
  });

  // Color ramp legend (theme-aware CSS vars)
  const ramps = {
    tok: ['var(--hm-tok-0)', 'var(--hm-tok-1)', 'var(--hm-tok-2)', 'var(--hm-tok-3)', 'var(--hm-tok-4)'],
    pr:  ['var(--hm-pr-0)',  'var(--hm-pr-1)',  'var(--hm-pr-2)',  'var(--hm-pr-3)',  'var(--hm-pr-4)'],
    com: ['var(--hm-com-0)', 'var(--hm-com-1)', 'var(--hm-com-2)', 'var(--hm-com-3)', 'var(--hm-com-4)'],
  };
  el('text', { x: pL, y: 286, fill: 'var(--svg-axis)', 'font-size': 10.5 }, svg).textContent = '低强度';
  const legRects = Array.from({ length: 5 }, (_, i) =>
    el('rect', { x: pL + 44 + i * 24, y: 276, width: 18, height: 12, rx: 4, fill: ramps.tok[i] }, svg)
  );
  el('text', { x: pL + 170, y: 286, fill: 'var(--svg-axis)', 'font-size': 10.5 }, svg).textContent = '高强度';

  function colorFor(ratio) {
    const pal = ramps[metric];
    const idx = Math.min(pal.length - 1, Math.floor(ratio * pal.length));
    return pal[idx];
  }

  const maxHmDur = (4 * 4 + 6) * 45 + 420;
  function applyMetric() {
    const vals = DAILY.map(getVal);
    const maxV = Math.max(...vals, 1);
    const peakIdx = vals.indexOf(maxV);
    mEl.textContent = fmtVal(maxV);
    sEl.textContent = `单日峰值 (${shortDay(DAILY[peakIdx].day)}) · ${metric.toUpperCase()}`;
    ramps[metric].forEach((c, i) => legRects[i].setAttribute('fill', c));
    cells.forEach((c, i) => {
      const ratio = vals[i] / maxV;
      c.targetColor = colorFor(ratio);
      c.vTxt.textContent = fmtVal(vals[i]);
    });
    t0 = performance.now(); playing = true; pauseOffset = 0; hmBtn.textContent = '❚❚ 暂停';
    if (!hmRunning) { hmRunning = true; requestAnimationFrame(loop); }
  }

  function loop(ts) {
    if (!playing) { hmRunning = false; return; }
    let any = false;
    cells.forEach(c => {
      const delay = (c.row * 4 + c.col) * 45;
      const p = Math.min(1, Math.max(0, (ts - t0 - delay) / 420));
      const e = 1 - Math.pow(1 - p, 3);
      const sc = 0.72 + 0.28 * e;
      const cx = c.x + cw / 2, cy = c.y + ch / 2;
      c.rect.setAttribute('transform', `translate(${cx} ${cy}) scale(${sc.toFixed(3)}) translate(${-cx} ${-cy})`);
      c.rect.setAttribute('fill', c.targetColor);
      c.rect.setAttribute('opacity', e.toFixed(2));
      c.dTxt.setAttribute('opacity', e.toFixed(2));
      c.vTxt.setAttribute('opacity', e.toFixed(2));
      if (p < 1) any = true;
    });
    if (any) requestAnimationFrame(loop);
    else { hmRunning = false; playing = false; pauseOffset = maxHmDur; hmBtn.textContent = '▶ 运行'; }
  }

  hmBtn.onclick = () => {
    if (!playing) {
      if (pauseOffset >= maxHmDur) { applyMetric(); return; }
      t0 = performance.now() - pauseOffset; playing = true; hmBtn.textContent = '❚❚ 暂停';
      if (!hmRunning) { hmRunning = true; requestAnimationFrame(loop); }
    } else {
      pauseOffset = performance.now() - t0; playing = false; hmBtn.textContent = '▶ 运行';
    }
  };

  const setAct = id => ['hm-tok', 'hm-pr', 'hm-com'].forEach(k => document.getElementById(k).classList.toggle('active', k === id));
  document.getElementById('hm-tok').onclick = () => { metric = 'tok'; setAct('hm-tok'); applyMetric(); };
  document.getElementById('hm-pr').onclick  = () => { metric = 'pr';  setAct('hm-pr');  applyMetric(); };
  document.getElementById('hm-com').onclick = () => { metric = 'com'; setAct('hm-com'); applyMetric(); };

  applyMetric();
  return () => { applyMetric(); };
}

// ============================================================================
// 13. ANIMATED FUNNEL (Third Width 640x320, Top-to-Bottom Pouring Trapezoids)
// ============================================================================
function initFunnel() {
  const svg = document.getElementById('svg-funnel');
  const ctrl = document.getElementById('c-funnel');
  const mEl = document.getElementById('m-funnel');
  const sEl = document.getElementById('s-funnel');

  const stages = [
    { name: 'AI 生成草稿', val: Math.round(TOT_COM * 1.18), col: PALETTE[1] },
    { name: '本地构建通过', val: TOT_COM, col: PALETTE[2] },
    { name: '提交 Pull Request', val: Math.round(TOT_PR * 1.24), col: PALETTE[0] },
    { name: 'CI + Review 通过', val: TOT_PR, col: PALETTE[3] },
    { name: '合入并上线生产', val: Math.round(TOT_PR * 0.91), col: PALETTE[5] },
  ];
  const topVal = stages[0].val;
  const endRate = ((stages[stages.length - 1].val / topVal) * 100).toFixed(1) + '%';
  mEl.textContent = endRate;
  sEl.textContent = `${fmtInt(stages[stages.length - 1].val)} / ${fmtInt(topVal)} 端到端交付`;
  ctrl.innerHTML = `<button class="play-btn" id="fn-play">❚❚ 暂停</button><span class="ctrl-note">5 级研发交付漏斗 · 自上而下依次灌注展开</span>`;
  const fnBtn = document.getElementById('fn-play');

  addDefs(svg, 'fn');
  const cx = 250, pT = 18, layerH = 48, gap = 8, maxW = 390;
  const rows = stages.map((st, idx) => {
    const wTop = Math.max(76, (st.val / topVal) * maxW);
    const nextVal = idx < stages.length - 1 ? stages[idx + 1].val : st.val * 0.84;
    const wBot = Math.max(66, (nextVal / topVal) * maxW);
    const y0 = pT + idx * (layerH + gap);
    const g = el('g', { style: 'cursor:pointer' }, svg);
    const poly = el('polygon', { fill: `url(#fn-g-${st.col.id})`, stroke: 'rgba(255,255,255,0.22)', 'stroke-width': 1, filter: 'url(#fn-glow)' }, g);
    const tName = el('text', { x: cx, y: y0 + 21, fill: '#fff', 'font-size': 12.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }, g);
    tName.textContent = st.name;
    const tVal = el('text', { x: cx, y: y0 + 38, fill: 'rgba(255,255,255,0.85)', 'font-size': 11, 'text-anchor': 'middle', opacity: 0 }, g);
    tVal.textContent = `${fmtInt(st.val)}  (${((st.val / topVal) * 100).toFixed(1)}%)`;

    const stepConv = idx === 0 ? '100%' : ((st.val / stages[idx - 1].val) * 100).toFixed(1) + '%';
    const rLine = el('line', { x1: cx + wTop / 2 + 6, y1: y0 + layerH / 2, x2: 472, y2: y0 + layerH / 2, stroke: 'var(--svg-grid-strong)', 'stroke-dasharray': '3 3', opacity: 0 }, g);
    const rTxt = el('text', { x: 478, y: y0 + layerH / 2 + 4, fill: 'var(--svg-ink-2)', 'font-size': 11, 'font-weight': 600, opacity: 0 }, g);
    rTxt.textContent = idx === 0 ? '基准 100%' : `步进 ${stepConv}`;

    g.addEventListener('mousemove', e => {
      showTip(e, st.name, st.col.solid, [
        ['数量', fmtInt(st.val)],
        ['总占比', ((st.val / topVal) * 100).toFixed(1) + '%'],
        ['较上一步转化', stepConv],
      ]);
    });
    g.addEventListener('mouseleave', hideTip);
    return { poly, tName, tVal, rLine, rTxt, wTop, wBot, y0, delay: idx * 210, dur: 680 };
  });

  let t0 = performance.now(), playing = true, pauseOffset = 0, fnRun = false;
  const maxFnDur = rows[rows.length - 1].delay + rows[rows.length - 1].dur;
  function loop(ts) {
    if (!playing) { fnRun = false; return; }
    let any = false;
    rows.forEach(r => {
      const p = Math.min(1, Math.max(0, (ts - t0 - r.delay) / r.dur));
      const e = 1 - Math.pow(1 - p, 3);
      const curH = layerH * e;
      const curBotW = r.wTop + (r.wBot - r.wTop) * e;
      const pts = [
        `${(cx - r.wTop / 2).toFixed(1)},${r.y0.toFixed(1)}`,
        `${(cx + r.wTop / 2).toFixed(1)},${r.y0.toFixed(1)}`,
        `${(cx + curBotW / 2).toFixed(1)},${(r.y0 + curH).toFixed(1)}`,
        `${(cx - curBotW / 2).toFixed(1)},${(r.y0 + curH).toFixed(1)}`,
      ].join(' ');
      r.poly.setAttribute('points', pts);
      r.poly.setAttribute('opacity', p > 0 ? Math.min(1, p * 2.5).toFixed(2) : '0');
      const op = p > 0.35 ? ((p - 0.35) / 0.65).toFixed(2) : '0';
      r.tName.setAttribute('opacity', op);
      r.tVal.setAttribute('opacity', op);
      r.rLine.setAttribute('opacity', op);
      r.rTxt.setAttribute('opacity', op);
      if (p < 1) any = true;
    });
    if (any) requestAnimationFrame(loop);
    else { fnRun = false; playing = false; pauseOffset = maxFnDur; fnBtn.textContent = '▶ 运行'; }
  }
  function kick() {
    t0 = performance.now(); playing = true; pauseOffset = 0; fnBtn.textContent = '❚❚ 暂停';
    if (!fnRun) { fnRun = true; requestAnimationFrame(loop); }
  }
  fnBtn.onclick = () => {
    if (!playing) {
      if (pauseOffset >= maxFnDur) { kick(); return; }
      t0 = performance.now() - pauseOffset; playing = true; fnBtn.textContent = '❚❚ 暂停';
      if (!fnRun) { fnRun = true; requestAnimationFrame(loop); }
    } else {
      pauseOffset = performance.now() - t0; playing = false; fnBtn.textContent = '▶ 运行';
    }
  };
  kick();
  return kick;
}

// ============================================================================
// 14. CHORD DIAGRAM (Third Width 640x320, Ring Arcs + Quadratic Ribbons + Pulses)
// ============================================================================
function initChord() {
  const svg = document.getElementById('svg-chord');
  const ctrl = document.getElementById('c-chord');
  const mEl = document.getElementById('m-chord');
  const sEl = document.getElementById('s-chord');

  // Biased collaboration matrix across the 6 models (in B tokens routed / handed off)
  const M = [
    [0, 14, 18, 8, 6, 3],
    [12, 0, 11, 7, 5, 4],
    [16, 10, 0, 9, 7, 3],
    [7, 6, 8, 0, 6, 4],
    [5, 4, 6, 5, 0, 3],
    [3, 3, 2, 4, 3, 0],
  ];
  const K = MODELS.length;
  const rowSums = M.map(r => r.reduce((a, b) => a + b, 0));
  const totalFlow = rowSums.reduce((a, b) => a + b, 0);
  mEl.textContent = `${totalFlow} Handoffs`;
  sEl.textContent = `6 大模型跨任务协同矩阵`;
  let flowOn = true;
  ctrl.innerHTML = `<button class="play-btn" id="ch-play">❚❚ 暂停流动</button><span class="ctrl-note">悬停任意外环节点或弦带可聚焦该模型全部上下游协作</span>`;
  const chBtn = document.getElementById('ch-play');
  chBtn.onclick = () => { flowOn = !flowOn; chBtn.textContent = flowOn ? '❚❚ 暂停流动' : '▶ 恢复流动'; if (flowOn) lastTs = performance.now(); };

  addDefs(svg, 'ch');
  const cx = 310, cy = 160, rOut = 114, rIn = 100, pad = 0.08;
  const usable = Math.PI * 2 - K * pad;
  let ang = -Math.PI / 2;
  const arcs = MODELS.map((m, i) => {
    const span = (rowSums[i] / totalFlow) * usable;
    const a0 = ang, a1 = ang + span;
    ang = a1 + pad;
    return { i, m, col: MCOLOR[m], a0, a1, mid: (a0 + a1) / 2, cursor: a0, sum: rowSums[i] };
  });

  const gRib = el('g', {}, svg), gArc = el('g', {}, svg), gPts = el('g', {}, svg);
  const ribbons = [], pulses = [];

  for (let i = 0; i < K; i++) {
    for (let j = i + 1; j < K; j++) {
      const v = M[i][j] + M[j][i];
      if (!v) continue;
      const ai = arcs[i], aj = arcs[j];
      const di = (v / (ai.sum * 2)) * (ai.a1 - ai.a0) * 1.4;
      const dj = (v / (aj.sum * 2)) * (aj.a1 - aj.a0) * 1.4;
      const sa0 = ai.cursor, sa1 = Math.min(ai.a1, ai.cursor + di); ai.cursor = sa1;
      const ta0 = aj.cursor, ta1 = Math.min(aj.a1, aj.cursor + dj); aj.cursor = ta1;
      const p = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      const [x0, y0] = p(sa0, rIn - 2), [x1, y1] = p(sa1, rIn - 2);
      const [x2, y2] = p(ta0, rIn - 2), [x3, y3] = p(ta1, rIn - 2);
      const d = `M${x0.toFixed(1)},${y0.toFixed(1)} A${rIn-2},${rIn-2} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)} Q${cx},${cy} ${x2.toFixed(1)},${y2.toFixed(1)} A${rIn-2},${rIn-2} 0 0 1 ${x3.toFixed(1)},${y3.toFixed(1)} Q${cx},${cy} ${x0.toFixed(1)},${y0.toFixed(1)} Z`;
      const path = el('path', { d, fill: ai.col.solid, 'fill-opacity': 0, stroke: ai.col.from, 'stroke-opacity': 0, 'stroke-width': 0.8, style: 'cursor:pointer;transition:fill-opacity 0.18s' }, gRib);
      path.addEventListener('mousemove', e => showTip(e, `${ai.m.split(' ')[0]} ↔ ${aj.m.split(' ')[0]}`, ai.col.solid, [['双向协同次数', `${v} 次`], ['占比', ((v / totalFlow) * 100).toFixed(1) + '%']]));
      path.addEventListener('mouseleave', hideTip);
      ribbons.push({ i, j, path, idx: ribbons.length });

      const [mx0, my0] = p((sa0 + sa1) / 2, rIn - 4), [mx1, my1] = p((ta0 + ta1) / 2, rIn - 4);
      const dot = el('circle', { r: 2.3, fill: '#fff', 'fill-opacity': 0 }, gPts);
      pulses.push({ dot, x0: mx0, y0: my0, x1: mx1, y1: my1, u: (ribbons.length * 0.17) % 1, sp: 0.22 + (v / 35) * 0.22 });
    }
  }

  let hoverIdx = -1;
  function applyHover() {
    ribbons.forEach(r => {
      const hi = hoverIdx < 0 || r.i === hoverIdx || r.j === hoverIdx;
      r.path.setAttribute('fill-opacity', hi ? (hoverIdx < 0 ? '0.38' : '0.68') : '0.06');
      r.path.setAttribute('stroke-opacity', hi ? '0.55' : '0.06');
    });
  }

  const arcNodes = arcs.map((a, idx) => {
    const p = (ang0, r) => [cx + Math.cos(ang0) * r, cy + Math.sin(ang0) * r];
    const [x0, y0] = p(a.a0, rOut), [x1, y1] = p(a.a1, rOut), [x2, y2] = p(a.a1, rIn), [x3, y3] = p(a.a0, rIn);
    const large = (a.a1 - a.a0) > Math.PI ? 1 : 0;
    const d = `M${x0.toFixed(1)},${y0.toFixed(1)} A${rOut},${rOut} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} A${rIn},${rIn} 0 ${large} 0 ${x3.toFixed(1)},${y3.toFixed(1)} Z`;
    const path = el('path', { d, fill: `url(#ch-dg-${a.col.id})`, stroke: 'rgba(255,255,255,0.28)', 'stroke-width': 1, opacity: 0, style: 'cursor:pointer' }, gArc);
    const [lx, ly] = p(a.mid, rOut + 18);
    const lbl = el('text', { x: lx.toFixed(1), y: (ly + 4).toFixed(1), fill: 'var(--svg-ink)', 'font-size': 11, 'font-weight': 600, 'text-anchor': Math.cos(a.mid) >= 0 ? 'start' : 'end', opacity: 0 }, gArc);
    lbl.textContent = a.m.split(' ')[0];
    path.addEventListener('mouseenter', () => { hoverIdx = idx; applyHover(); });
    path.addEventListener('mouseleave', () => { hoverIdx = -1; applyHover(); hideTip(); });
    path.addEventListener('mousemove', e => showTip(e, a.m, a.col.solid, [['协同总连接', `${a.sum} 次`], ['份额', ((a.sum / totalFlow) * 100).toFixed(1) + '%']]));
    return { path, lbl, delay: idx * 90 };
  });

  let start = performance.now(), lastTs = start;
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    const elp = ts - start;
    arcNodes.forEach(a => {
      const p = Math.min(1, Math.max(0, (elp - a.delay) / 420));
      a.path.setAttribute('opacity', p.toFixed(2));
      a.lbl.setAttribute('opacity', p.toFixed(2));
    });
    if (hoverIdx < 0) {
      ribbons.forEach(r => {
        const p = Math.min(1, Math.max(0, (elp - 480 - r.idx * 55) / 520));
        r.path.setAttribute('fill-opacity', (0.38 * p).toFixed(2));
        r.path.setAttribute('stroke-opacity', (0.45 * p).toFixed(2));
      });
    }
    const pulseReady = Math.min(1, Math.max(0, (elp - 1200) / 400));
    pulses.forEach(pt => {
      if (flowOn) pt.u = (pt.u + dt * pt.sp) % 1;
      const u = pt.u, omt = 1 - u;
      const x = omt * omt * pt.x0 + 2 * omt * u * cx + u * u * pt.x1;
      const y = omt * omt * pt.y0 + 2 * omt * u * cy + u * u * pt.y1;
      pt.dot.setAttribute('cx', x.toFixed(1));
      pt.dot.setAttribute('cy', y.toFixed(1));
      pt.dot.setAttribute('fill-opacity', (0.8 * Math.sin(u * Math.PI) * pulseReady).toFixed(2));
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return () => { start = performance.now(); lastTs = start; hoverIdx = -1; flowOn = true; chBtn.textContent = '❚❚ 暂停流动'; };
}

// ============================================================================
// 15. ANIMATED BEESWARM (640x320, Physics Collision Packing + Mode Re-cluster)
// ============================================================================
function initBeeswarm() {
  const svg = document.getElementById('svg-beeswarm');
  const ctrl = document.getElementById('c-beeswarm');
  const mEl = document.getElementById('m-beeswarm');
  const sEl = document.getElementById('s-beeswarm');

  let mode = 'merged', playing = true, pauseOffset = 0;
  ctrl.innerHTML = `<button class="play-btn" id="bs-play">❚❚ 暂停</button>` +
    `<button class="sec-btn active" id="bs-m">单轴总览</button>` +
    `<button class="sec-btn" id="bs-g">按模型分层</button>`;
  const bsBtn = document.getElementById('bs-play');

  addDefs(svg, 'bs');
  const pL = 56, pR = 22, pT = 26, pB = 34, W = 640 - pL - pR, H = 320 - pT - pB;
  const gAxis = el('g', {}, svg), gDots = el('g', {}, svg);

  // Build 180 samples (30 days x 6 models)
  const samples = [];
  DAILY.forEach((d, di) => {
    MODELS.forEach((m, mi) => {
      samples.push({ day: d.day, di, m, mi, val: d.models[m], col: MCOLOR[m] });
    });
  });
  const maxV = Math.max(...samples.map(s => s.val), 1);
  const avgV = samples.reduce((a, s) => a + s.val, 0) / samples.length;
  mEl.textContent = fmtTok(avgV);
  sEl.textContent = `180 组日样本均值 · 峰值 ${fmtTok(maxV)}`;

  for (let i = 0; i <= 4; i++) {
    const v = (maxV / 4) * i;
    const x = pL + (v / maxV) * W;
    el('line', { x1: x, y1: pT, x2: x, y2: pT + H, stroke: 'var(--svg-grid)', 'stroke-dasharray': i === 0 ? '' : '3 4' }, gAxis);
    el('text', { x, y: pT + H + 18, fill: 'var(--svg-axis)', 'font-size': 10.5, 'text-anchor': 'middle' }, gAxis).textContent = i === 0 ? '0' : fmtTok(v);
  }
  const rowLabels = MODELS.map((m, i) => {
    const y = pT + (i + 0.5) * (H / MODELS.length);
    const t = el('text', { x: pL - 8, y: y + 4, fill: 'var(--svg-ink-3)', 'font-size': 10, 'font-weight': 600, 'text-anchor': 'end', opacity: 0 }, gAxis);
    t.textContent = m.split(' ')[0];
    return t;
  });

  // Deterministic beeswarm packing
  function computeTargets(mMode) {
    const placed = [];
    const out = new Array(samples.length);
    const order = samples.map((s, idx) => ({ s, idx })).sort((a, b) => b.s.val - a.s.val);
    order.forEach(({ s, idx }) => {
      const tx = pL + (s.val / maxV) * W;
      const r = 3.2 + Math.sqrt(s.val / maxV) * 4.4;
      const baseY = mMode === 'merged' ? (pT + H / 2) : (pT + (s.mi + 0.5) * (H / MODELS.length));
      let bestY = baseY;
      for (let step = 0; step < 36; step++) {
        const off = step === 0 ? 0 : (step % 2 === 1 ? 1 : -1) * Math.ceil(step / 2) * 3.4;
        const candY = baseY + off;
        if (candY < pT + r || candY > pT + H - r) continue;
        let hit = false;
        for (const p of placed) {
          if (Math.abs(p.x - tx) > p.r + r + 1.5) continue;
          const dx = p.x - tx, dy = p.y - candY;
          if (dx * dx + dy * dy < Math.pow(p.r + r + 1.4, 2)) { hit = true; break; }
        }
        if (!hit) { bestY = candY; break; }
      }
      placed.push({ x: tx, y: bestY, r });
      out[idx] = { tx, ty: bestY, r };
    });
    return out;
  }

  const tMerged = computeTargets('merged');
  const tGrouped = computeTargets('grouped');
  const nodes = samples.map((s, idx) => {
    const c = el('circle', { cx: 320, cy: 160, r: tMerged[idx].r.toFixed(1), fill: `url(#bs-dg-${s.col.id})`, stroke: 'rgba(255,255,255,0.28)', 'stroke-width': 0.7, opacity: 0, style: 'cursor:pointer' }, gDots);
    c.addEventListener('mousemove', e => showTip(e, `${s.m} · ${s.day}`, s.col.solid, [['当日 Token', fmtTok(s.val)], ['占峰值', ((s.val / maxV) * 100).toFixed(1) + '%']]));
    c.addEventListener('mouseleave', hideTip);
    return { c, x: 320, y: 160, sx: 320, sy: 160, tx: tMerged[idx].tx, ty: tMerged[idx].ty, delay: (idx % 30) * 18 };
  });

  let epoch = performance.now();
  const maxBsDur = 29 * 18 + 860;
  function applyMode(mMode, scatter) {
    mode = mMode;
    epoch = performance.now();
    playing = true; pauseOffset = 0; bsBtn.textContent = '❚❚ 暂停';
    const tg = mMode === 'merged' ? tMerged : tGrouped;
    rowLabels.forEach(l => l.setAttribute('opacity', mMode === 'grouped' ? '1' : '0'));
    nodes.forEach((n, i) => {
      if (scatter) {
        const a = (i / nodes.length) * Math.PI * 2;
        n.sx = 320 + Math.cos(a) * 180;
        n.sy = 160 + Math.sin(a) * 120;
      } else {
        n.sx = n.x; n.sy = n.y;
      }
      n.tx = tg[i].tx; n.ty = tg[i].ty;
    });
  }

  bsBtn.onclick = () => {
    if (!playing) {
      if (pauseOffset >= maxBsDur) { applyMode(mode, true); return; }
      epoch = performance.now() - pauseOffset; playing = true; bsBtn.textContent = '❚❚ 暂停';
    } else {
      pauseOffset = performance.now() - epoch; playing = false; bsBtn.textContent = '▶ 运行';
    }
  };
  const setAct = id => ['bs-m', 'bs-g'].forEach(k => document.getElementById(k).classList.toggle('active', k === id));
  document.getElementById('bs-m').onclick = () => { setAct('bs-m'); applyMode('merged', false); };
  document.getElementById('bs-g').onclick = () => { setAct('bs-g'); applyMode('grouped', false); };
  applyMode('merged', true);

  const eOut = x => 1 - Math.pow(1 - x, 3);
  function loop(ts) {
    if (playing) {
      const dt = ts - epoch;
      let allDone = true;
      nodes.forEach(n => {
        const p = Math.min(1, Math.max(0, (dt - n.delay) / 860));
        if (p < 1) allDone = false;
        const e = eOut(p);
        n.x = n.sx + (n.tx - n.sx) * e;
        n.y = n.sy + (n.ty - n.sy) * e;
        n.c.setAttribute('cx', n.x.toFixed(1));
        n.c.setAttribute('cy', n.y.toFixed(1));
        n.c.setAttribute('opacity', Math.min(0.92, p * 2.2).toFixed(2));
      });
      if (allDone) { pauseOffset = maxBsDur; playing = false; bsBtn.textContent = '▶ 运行'; }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return () => { applyMode(mode, true); };
}

// ============================================================================
// 16. ANIMATED BUMP / SLOPE CHART (Full Width 1240x320, Smooth Rank Ribbons)
// ============================================================================
function initBump() {
  const svg = document.getElementById('svg-bump');
  const ctrl = document.getElementById('c-bump');
  const mEl = document.getElementById('m-bump');
  const sEl = document.getElementById('s-bump');
  const leg = document.getElementById('l-bump');

  // 5 6-day windows across 30 days
  const WIN = [
    { label: 'W1 (D1-6)', s: 0, e: 6 },
    { label: 'W2 (D7-12)', s: 6, e: 12 },
    { label: 'W3 (D13-18)', s: 12, e: 18 },
    { label: 'W4 (D19-24)', s: 18, e: 24 },
    { label: 'W5 (D25-30)', s: 24, e: 30 },
  ];
  const ranks = {};
  MODELS.forEach(m => ranks[m] = []);
  const winTotals = WIN.map(w => {
    const sl = DAILY.slice(w.s, w.e);
    const items = MODELS.map(m => ({ m, val: sl.reduce((a, d) => a + d.models[m], 0) })).sort((a, b) => b.val - a.val);
    items.forEach((it, idx) => ranks[it.m].push({ rank: idx + 1, val: it.val }));
    return items;
  });

  // Biggest climber
  let bestClimb = { m: MODELS[0], diff: -99 };
  MODELS.forEach(m => {
    const diff = ranks[m][0].rank - ranks[m][WIN.length - 1].rank;
    if (diff > bestClimb.diff) bestClimb = { m, diff };
  });
  mEl.textContent = `${bestClimb.m.split(' ')[0]} +${bestClimb.diff}`;
  sEl.textContent = `最大跃升：#${ranks[bestClimb.m][0].rank} → #${ranks[bestClimb.m][WIN.length - 1].rank}`;
  ctrl.innerHTML = `<button class="play-btn" id="bp-play">❚❚ 暂停</button><span class="ctrl-note">悬停任意模型丝带或圆点可高亮完整 5 周排位起伏</span>`;
  const bpBtn = document.getElementById('bp-play');
  leg.innerHTML = MODELS.map(m => `<span class="leg-item"><span class="leg-dot" style="background:${MCOLOR[m].solid}"></span>${m}</span>`).join('');

  addDefs(svg, 'bp');
  const pL = 138, pR = 148, pT = 36, pB = 38, W = 1240 - pL - pR, H = 320 - pT - pB;
  const xAt = wi => pL + (wi / (WIN.length - 1)) * W;
  const yAt = r => pT + ((r - 1) / (MODELS.length - 1)) * H;

  const gGrid = el('g', {}, svg);
  WIN.forEach((w, wi) => {
    const x = xAt(wi);
    el('line', { x1: x, y1: pT - 10, x2: x, y2: pT + H + 10, stroke: 'var(--svg-grid)', 'stroke-dasharray': '3 4' }, gGrid);
    el('text', { x, y: pT + H + 28, fill: 'var(--svg-ink-3)', 'font-size': 11.5, 'font-weight': 600, 'text-anchor': 'middle' }, gGrid).textContent = w.label;
  });
  for (let r = 1; r <= MODELS.length; r++) {
    el('text', { x: 24, y: yAt(r) + 4, fill: 'var(--svg-axis)', 'font-size': 11, 'font-weight': 700 }, gGrid).textContent = `#${r}`;
  }

  const cp = el('clipPath', { id: 'bp-cp' }, svg.querySelector('defs'));
  const cr = el('rect', { x: pL - 20, y: 0, width: 0, height: 320 }, cp);
  const gRib = el('g', { 'clip-path': 'url(#bp-cp)' }, svg);
  const gEnd = el('g', {}, svg);

  let activeM = null;
  const items = MODELS.map(m => {
    const c = MCOLOR[m], arr = ranks[m];
    let d = `M${xAt(0).toFixed(1)},${yAt(arr[0].rank).toFixed(1)}`;
    for (let i = 1; i < arr.length; i++) {
      const x0 = xAt(i - 1), y0 = yAt(arr[i - 1].rank), x1 = xAt(i), y1 = yAt(arr[i].rank);
      const mx = (x0 + x1) / 2;
      d += ` C${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
    }
    const g = el('g', { style: 'cursor:pointer;transition:opacity 0.18s' }, gRib);
    const glow = el('path', { d, fill: 'none', stroke: c.solid, 'stroke-width': 11, 'stroke-opacity': 0.22, 'stroke-linecap': 'round' }, g);
    const line = el('path', { d, fill: 'none', stroke: `url(#bp-g-${c.id})`, 'stroke-width': 4.8, 'stroke-linecap': 'round' }, g);
    arr.forEach((pt, wi) => {
      const cx0 = xAt(wi), cy0 = yAt(pt.rank);
      const dot = el('circle', { cx: cx0, cy: cy0, r: 7, fill: 'var(--svg-node-bg)', stroke: c.from, 'stroke-width': 3 }, g);
      el('text', { x: cx0, y: cy0 + 3.5, fill: 'var(--svg-ink-hi)', 'font-size': 9.5, 'font-weight': 700, 'text-anchor': 'middle', 'pointer-events': 'none' }, g).textContent = pt.rank;
      dot.addEventListener('mousemove', e => showTip(e, `${m} · ${WIN[wi].label}`, c.solid, [['当周排名', `#${pt.rank}`], ['窗口算力', fmtTok(pt.val)]]));
      dot.addEventListener('mouseleave', hideTip);
    });
    const lLbl = el('text', { x: pL - 16, y: yAt(arr[0].rank) + 4, fill: 'var(--svg-ink)', 'font-size': 11.5, 'font-weight': 600, 'text-anchor': 'end', opacity: 0 }, gEnd);
    lLbl.textContent = m.split(' ')[0];
    const rLbl = el('text', { x: pL + W + 16, y: yAt(arr[arr.length - 1].rank) + 4, fill: 'var(--svg-ink-hi)', 'font-size': 11.5, 'font-weight': 700, opacity: 0 }, gEnd);
    rLbl.textContent = `#${arr[arr.length - 1].rank} ${m.split(' ')[0]}`;

    const setHi = name => {
      activeM = name;
      items.forEach(it => {
        const op = !activeM || it.m === activeM ? '1' : '0.16';
        it.g.setAttribute('opacity', op);
        it.lLbl.setAttribute('opacity', op);
        it.rLbl.setAttribute('opacity', op);
      });
    };
    g.addEventListener('mouseenter', () => setHi(m));
    g.addEventListener('mouseleave', () => { setHi(null); hideTip(); });
    return { m, g, lLbl, rLbl };
  });

  let rev = 0, playing = true, lastTs = 0;
  bpBtn.onclick = () => {
    if (!playing && rev >= 0.999) rev = 0;
    playing = !playing;
    bpBtn.textContent = playing ? '❚❚ 暂停' : '▶ 运行';
    if (playing) lastTs = performance.now();
  };
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    if (playing && rev < 1) {
      rev = Math.min(1, rev + dt / 2.2);
      const e = -(Math.cos(Math.PI * rev) - 1) / 2;
      cr.setAttribute('width', ((W + 40) * e).toFixed(1));
      items.forEach(it => {
        it.lLbl.setAttribute('opacity', Math.min(1, rev * 4).toFixed(2));
        it.rLbl.setAttribute('opacity', rev > 0.8 ? ((rev - 0.8) / 0.2).toFixed(2) : '0');
      });
      if (rev >= 1) { playing = false; bpBtn.textContent = '▶ 运行'; }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return () => { rev = 0; playing = true; bpBtn.textContent = '❚❚ 暂停'; lastTs = 0; activeM = null; };
}

// Mount charts (every card triggers on scroll-in and auto-replays every 60s while visible)
onVisible('card-race', initRace);
onVisible('card-treemap', initTreemap);
onVisible('card-morph', initMorph, 0);
onVisible('card-unit', initUnit);
onVisible('card-sankey', initSankey);
onVisible('card-bubble', initBubble);
onVisible('card-stream', initStream);
onVisible('card-waterfall', initWaterfall);
onVisible('card-linerace', initLineRace);
onVisible('card-radar', initRadar);
onVisible('card-sunburst', initSunburst);
onVisible('card-heatmap', initHeatmap);
onVisible('card-funnel', initFunnel);
onVisible('card-chord', initChord);
onVisible('card-beeswarm', initBeeswarm);
onVisible('card-bump', initBump);

// Dark / Light Theme Toggle (persisted in localStorage)
(() => {
  const btn = document.getElementById("themeToggle");
  const iconEl = document.getElementById("themeIcon");
  const lblEl = document.getElementById("themeLabel");
  if (!btn) return;
  const MOON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  const SUN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
  function syncUI() {
    const t = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    iconEl.innerHTML = t === "light" ? SUN : MOON;
    lblEl.textContent = t === "light" ? "Light" : "Dark";
    btn.setAttribute("aria-pressed", String(t === "light"));
    btn.title = t === "light" ? "Switch to Dark Mode" : "Switch to Light Mode";
  }
  btn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = cur === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("adc-theme", next); } catch (e) {}
    syncUI();
  });
  syncUI();
})();
</script>
</body>
</html>
"""

final_html = HTML.replace("__DATA_JSON__", data_json)
OUT_PATH.write_text(final_html, encoding="utf-8")
print(f"Wrote {OUT_PATH} ({len(final_html):,} bytes)")
