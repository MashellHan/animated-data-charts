#!/usr/bin/env python3
"""Build self-contained 16-Chart Animated Bento Dashboard from modular chart sources."""
import datetime
import json
import math
from pathlib import Path

WORKDIR = Path(__file__).resolve().parents[1]
SHELL_PATH = WORKDIR / "templates" / "dashboard-shell.html"
OUT_PATH = WORKDIR / "templates" / "bento-16-charts.html"
CHARTS_DIR = WORKDIR / "charts"

MODELS = [
    "Gemini 4 Neon",
    "GPT-6.2 Sol",
    "Claude 4.5 Opus",
    "DeepSeek R2",
    "Qwen 3 Coder",
    "Llama 4 405B",
]

# Differentiated baseline cache-hit rates per model (drifts upward over the 30 days)
MODEL_CACHE_BASE = {
    "Gemini 4 Neon":   0.905,
    "GPT-6.2 Sol":     0.878,
    "Claude 4.5 Opus": 0.892,
    "DeepSeek R2":     0.854,
    "Qwen 3 Coder":    0.836,
    "Llama 4 405B":    0.812,
}


def allocate_exact(total: int, weights: list[float]) -> list[int]:
    """Allocate integer total across weights with exact sum preservation."""
    w_sum = sum(weights)
    raw = [(w / w_sum) * total for w in weights]
    floors = [int(math.floor(x)) for x in raw]
    rem = total - sum(floors)
    order = sorted(range(len(weights)), key=lambda i: raw[i] - floors[i], reverse=True)
    for idx in order[:rem]:
        floors[idx] += 1
    return floors


def build_mock_data() -> dict:
    start_date = datetime.date(2026, 11, 15)
    daily = []

    for i in range(30):
        cur_date = start_date + datetime.timedelta(days=i)
        day = cur_date.isoformat()
        is_weekend = cur_date.weekday() >= 5  # True Saturday / Sunday
        weekend = 0.42 if is_weekend else 1.0
        wave = 1.0 + 0.22 * math.sin(i * 0.45)

        # Intentional multi-phase overtake bias across models:
        # Phase 1 (0..10): GPT-6.2 Sol leads strongly
        # Phase 2 (11..20): Gemini 4 Neon surges and overtakes #1
        # Phase 3 (21..29): Claude 4.5 Opus accelerates sharply to challenge #2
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
        drift = 0.032 * (i / 29.0)
        model_cache = {
            m: int(round(val * min(0.96, MODEL_CACHE_BASE[m] + drift)))
            for m, val in models_day.items()
        }
        tot = sum(models_day.values())
        cache = sum(model_cache.values())
        new_tok = tot - cache

        p_pr = max(4, int(round((38 + 26 * math.sin(i * 0.35) + (18 if i > 18 else 0)) * weekend)))
        w_pr = max(0, int(round((12 + 7 * math.cos(i * 0.5)) * (0.12 if is_weekend else 1.0))))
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
            "modelCache": model_cache,
        })

    # Exact cross-chart reconciliation: sum(repos) === sum(daily) per category!
    tot_p_pr = sum(d["pPr"] for d in daily)
    tot_w_pr = sum(d["wPr"] for d in daily)
    tot_p_c = sum(d["pC"] for d in daily)
    tot_w_c = sum(d["wC"] for d in daily)

    p_names = ["core-agent-runtime", "motion-viz-studio", "miniapps-kit", "cache-router-rs", "voice-eval-bench"]
    p_pr_w  = [0.39, 0.31, 0.16, 0.085, 0.055]
    p_c_w   = [0.42, 0.28, 0.175, 0.075, 0.05]

    w_names = ["safety-policy-guard", "telemetry-pipeline", "edge-auth-sdk"]
    w_pr_w  = [0.55, 0.33, 0.12]
    w_c_w   = [0.50, 0.36, 0.14]

    p_prs = allocate_exact(tot_p_pr, p_pr_w)
    p_cs  = allocate_exact(tot_p_c, p_c_w)
    w_prs = allocate_exact(tot_w_pr, w_pr_w)
    w_cs  = allocate_exact(tot_w_c, w_c_w)

    repos = [
        {"name": n, "prs": pr, "commits": c, "category": "personal"}
        for n, pr, c in zip(p_names, p_prs, p_cs)
    ] + [
        {"name": n, "prs": pr, "commits": c, "category": "work"}
        for n, pr, c in zip(w_names, w_prs, w_cs)
    ]
    repos.sort(key=lambda r: r["prs"] + r["commits"], reverse=True)

    tot_pr = tot_p_pr + tot_w_pr
    tot_com = tot_p_c + tot_w_c

    # Explicit delivery funnel dataset (no fabricated math inside chart code)
    funnel = [
        {"name": "AI 生成草稿",       "val": round(tot_com * 1.18)},
        {"name": "本地构建通过",      "val": tot_com},
        {"name": "提交 Pull Request", "val": round(tot_pr * 1.24)},
        {"name": "CI + Review 通过",  "val": tot_pr},
        {"name": "合入并上线生产",    "val": round(tot_pr * 0.91)},
    ]

    # Explicit model collaboration matrix (used directly by 14 Chord Diagram)
    chord = {
        "labels": MODELS,
        "matrix": [
            [0, 14, 18, 8, 6, 3],
            [12, 0, 11, 7, 5, 4],
            [16, 10, 0, 9, 7, 3],
            [7, 6, 8, 0, 6, 4],
            [5, 4, 6, 5, 0, 3],
            [3, 3, 2, 4, 3, 0],
        ],
    }

    return {
        "meta": "Deterministic Mock Dataset (Multi-Phase Overtake & Pareto) · 30d",
        "models": MODELS,
        "daily": daily,
        "repos": repos,
        "funnel": funnel,
        "chord": chord,
    }


def main() -> None:
    mock_data = build_mock_data()
    tot_tok = sum(d["cache"] + d["newTok"] for d in mock_data["daily"])
    tot_pr = sum(d["wPr"] + d["pPr"] for d in mock_data["daily"])
    tot_c = sum(d["wC"] + d["pC"] for d in mock_data["daily"])
    repo_pr = sum(r["prs"] for r in mock_data["repos"])
    repo_c = sum(r["commits"] for r in mock_data["repos"])
    assert tot_pr == repo_pr, f"PR mismatch: daily={tot_pr} vs repos={repo_pr}"
    assert tot_c == repo_c, f"Commit mismatch: daily={tot_c} vs repos={repo_c}"
    print(f"Mock summary: 30d PR={tot_pr} (repos={repo_pr}), Commit={tot_c} (repos={repo_c}), Tokens={tot_tok/1e9:.2f}B")

    shell_html = SHELL_PATH.read_text(encoding="utf-8")
    core_js = (CHARTS_DIR / "core.js").read_text(encoding="utf-8")
    chart_files = sorted(p for p in CHARTS_DIR.glob("[0-9][0-9]-*.js"))
    assert len(chart_files) == 16, f"Expected 16 chart modules, found {len(chart_files)}"
    charts_js = "\n\n".join(p.read_text(encoding="utf-8") for p in chart_files)

    data_json = json.dumps(mock_data, ensure_ascii=False, separators=(",", ":"))
    final_html = (
        shell_html
        .replace("__DATA_JSON__", data_json)
        .replace("__CORE_JS__", core_js)
        .replace("__CHARTS_JS__", charts_js)
    )
    OUT_PATH.write_text(final_html, encoding="utf-8")
    print(f"Wrote {OUT_PATH} ({len(final_html):,} bytes, {len(chart_files)} chart modules)")


if __name__ == "__main__":
    main()
