/* 03. Chart Morph (Polar Donut <-> Cartesian Bar Polygon Morph) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl } = host;
    const models = data.models;
    const cum = data.cum;
    const n = data.n;
    const fmt = data.units.primaryFmt || A.fmtNum;

    if (!n || !models.length) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Chart Morph: Donut to Bar');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 640;
    const VH = (vb && vb.height) || 320;

    const lastModels = cum[n - 1].models;
    const items = models
      .map(m => ({ name: m, value: Number(lastModels[m]) || 0, color: data.colors[m] }))
      .sort((a, b) => b.value - a.value);
    const tot = Math.max(1e-9, items.reduce((s, d) => s + d.value, 0));
    const maxV = Math.max(1e-9, items[0].value);
    if (metricEl) metricEl.textContent = fmt(tot);

    const reduced = A.prefersReducedMotion();
    const MORPH_S = 1.65;
    const HOLD_DONUT_S = 2.7;
    const HOLD_BAR_S = 3.5;

    let fromMode = 0;
    let toMode = reduced ? 0 : 1;
    let cur = 0;
    let phaseTime = reduced ? 0 : -0.9;
    let autoCycle = !reduced;
    let userPaused = false;
    let morphing = !reduced;
    let lastRenderedCur = -1;

    ctrl.textContent = '';
    const autoBtn = A.makePlayButton(autoCycle);
    const togBtn = A.hEl('button', { type: 'button', className: 'sec-btn' }, '⇄ 立即切换');
    ctrl.appendChild(autoBtn);
    ctrl.appendChild(togBtn);

    const triggerSwitch = () => {
      fromMode = cur;
      toMode = toMode === 0 ? 1 : 0;
      phaseTime = 0;
      morphing = true;
      rec.wake();
    };

    togBtn.onclick = () => {
      autoCycle = false;
      userPaused = true;
      autoBtn.setPlaying(false);
      triggerSwitch();
    };
    autoBtn.onclick = () => {
      autoCycle = !autoCycle;
      userPaused = !autoCycle;
      autoBtn.setPlaying(autoCycle);
      if (autoCycle) triggerSwitch();
    };

    A.addDefs(svg, 'mp');
    const STEPS = 30;
    const cx = Math.min(205, VW * 0.32);
    const cy = VH * 0.51;
    const rO = Math.min(120, VH * 0.375);
    const rI = rO * 0.59;

    const kCount = items.length;
    const barX = Math.min(134, VW * 0.22);
    const barMaxW = Math.max(120, VW - barX - 138);
    const barTop = 22;
    const barGap = Math.min(46, (VH - barTop - 16) / Math.max(1, kCount));
    const barH = Math.min(28, Math.max(14, barGap * 0.62));
    const legGap = Math.min(36, (VH - 70) / Math.max(1, kCount));
    const legStartY = Math.max(42, (VH - legGap * (kCount - 1)) / 2);

    let sa = -Math.PI / 2;
    const gap = Math.min(0.045, (Math.PI * 2) / Math.max(4, kCount * 8));

    const shapes = items.map((it, idx) => {
      const frac = it.value / tot;
      const sw = Math.max(0.04, frac * Math.PI * 2 - gap);
      const a0 = sa + gap / 2;
      const a1 = a0 + sw;
      sa += frac * Math.PI * 2;

      const dp = [];
      const bp = [];
      for (let s = 0; s <= STEPS; s++) {
        const a = a0 + (a1 - a0) * (s / STEPS);
        dp.push([cx + Math.cos(a) * rO, cy + Math.sin(a) * rO]);
      }
      for (let s = STEPS; s >= 0; s--) {
        const a = a0 + (a1 - a0) * (s / STEPS);
        dp.push([cx + Math.cos(a) * rI, cy + Math.sin(a) * rI]);
      }
      const by = barTop + idx * barGap;
      const bw = Math.max(10, (it.value / maxV) * barMaxW);
      for (let s = 0; s <= STEPS; s++) bp.push([barX + bw * (s / STEPS), by]);
      for (let s = STEPS; s >= 0; s--) bp.push([barX + bw * (s / STEPS), by + barH]);

      const path = A.el('path', {
        fill: `url(#mp-g-${it.color.id})`,
        stroke: 'rgba(255,255,255,0.22)',
        filter: 'url(#mp-glow)',
        style: 'cursor:pointer',
        tabindex: '0'
      }, svg);
      const lbl = A.el('text', {
        fill: 'var(--svg-ink)', 'font-size': 11.5, 'font-weight': 600
      }, svg);
      lbl.textContent = A.shortLabel(it.name, 15);
      const val = A.el('text', {
        fill: 'var(--svg-ink-2)', 'font-size': 11.5, 'font-weight': 700,
        'font-variant-numeric': 'tabular-nums'
      }, svg);
      val.textContent = `${fmt(it.value)} (${(frac * 100).toFixed(1)}%)`;

      A.bindTip(path, () => ({
        title: it.name,
        color: it.color.solid,
        rows: [
          ['累计值', fmt(it.value)],
          ['占比', (frac * 100).toFixed(1) + '%']
        ]
      }));

      return {
        dp, bp, path, lbl, val,
        dlx: Math.min(376, cx + rO + 46),
        dly: legStartY + idx * legGap,
        blx: barX - 10,
        bly: by + barH * 0.66,
        dvx: VW - 14,
        dvy: legStartY + idx * legGap,
        bvx: barX + bw + 10,
        bvy: by + barH * 0.66
      };
    });

    const cG = A.el('g', { 'pointer-events': 'none' }, svg);
    A.el('text', {
      x: cx, y: cy - 5, fill: 'var(--svg-ink-3)', 'font-size': 11, 'text-anchor': 'middle'
    }, cG).textContent = `总计 ${opts.unitLabel || data.units.primary}`;
    A.el('text', {
      x: cx, y: cy + 18, fill: 'var(--svg-ink-hi)', 'font-size': 19, 'font-weight': 700, 'text-anchor': 'middle'
    }, cG).textContent = fmt(tot);

    const ease = x => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2);
    const maxLag = kCount > 1 ? Math.min(0.28, (kCount - 1) * 0.04) : 0;

    function render(cVal) {
      if (Math.abs(cVal - lastRenderedCur) < 1e-4) return;
      lastRenderedCur = cVal;
      cG.setAttribute('opacity', Math.max(0, 1 - cVal * 2.2).toFixed(3));
      shapes.forEach((s, idx) => {
        const lag = kCount > 1 ? (idx / (kCount - 1)) * maxLag : 0;
        const denom = Math.max(0.01, 1 - maxLag);
        const se = Math.max(0, Math.min(1, (cVal - lag) / denom));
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
    }

    render(0);

    return {
      isActive: () => autoCycle || morphing,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        phaseTime += dt;
        if (phaseTime < 0) {
          cur = fromMode;
        } else if (phaseTime <= MORPH_S) {
          cur = fromMode + (toMode - fromMode) * ease(phaseTime / MORPH_S);
          morphing = true;
        } else {
          cur = toMode;
          morphing = false;
          const holdS = toMode === 1 ? HOLD_BAR_S : HOLD_DONUT_S;
          if (autoCycle && phaseTime >= MORPH_S + holdS) {
            fromMode = toMode;
            toMode = toMode === 0 ? 1 : 0;
            phaseTime = 0;
            morphing = true;
          }
        }
        render(cur);
        return autoCycle || morphing;
      },
      restart: () => {
        autoCycle = true;
        userPaused = false;
        autoBtn.setPlaying(true);
        triggerSwitch();
      }
    };
  }

  A.charts['chart-morph'] = { id: 'chart-morph', defaultReplayMs: 0, init };
})();
