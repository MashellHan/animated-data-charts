/* 01. Bar Chart Race — Zero-Dependency Modular Chart */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl, legendEl } = host;
    const models = data.models;
    const daily = data.daily;
    const cum = data.cum;
    const n = data.n;
    const fmt = data.units.primaryFmt || A.fmtNum;
    const unitName = opts.unitLabel || data.units.primary || 'Value';

    if (!n || !models.length) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Bar Chart Race');
    svg.textContent = '';

    A.renderLegend(legendEl, models.map(m => ({ label: m, color: data.colors[m].solid })));

    const reduced = A.prefersReducedMotion();
    let t = reduced ? Math.max(0, n - 1) : 0;
    let playing = !reduced && n > 1;
    let userPaused = false;
    let settled = reduced;

    // Controls
    ctrl.textContent = '';
    const btn = A.makePlayButton(playing);
    const wrap = A.hEl('div', { className: 'scrubber-wrap' });
    const sl = A.hEl('input', {
      type: 'range',
      className: 'scrubber',
      min: '0',
      max: String(Math.max(0, n - 1)),
      step: '0.02',
      value: String(t),
      'aria-label': 'Timeline scrubber'
    });
    const ticksDiv = A.hEl('div', { className: 'scrubber-ticks' });
    A.sampleTickIndices(n, 5).forEach(idx => {
      ticksDiv.appendChild(A.hEl('span', {}, A.shortDay(daily[idx].day)));
    });
    wrap.appendChild(sl);
    wrap.appendChild(ticksDiv);
    ctrl.appendChild(btn);
    ctrl.appendChild(wrap);

    btn.onclick = () => {
      if (!playing && t >= n - 1 - 0.01) t = 0;
      playing = !playing;
      userPaused = !playing;
      settled = false;
      btn.setPlaying(playing);
      if (playing) rec.markRun();
      rec.wake();
    };
    sl.oninput = () => {
      t = parseFloat(sl.value) || 0;
      playing = false;
      userPaused = true;
      settled = true;
      btn.setPlaying(false);
      draw(t, 1 / 60, true);
    };

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 1240;
    const VH = (vb && vb.height) || 350;

    A.addDefs(svg, 'r1');
    const axisG = A.el('g', {}, svg);
    const rowsG = A.el('g', {}, svg);

    const kCount = models.length;
    const barX = Math.min(240, VW * 0.22);
    const rightPad = 132;
    const barMaxW = Math.max(120, VW - barX - rightPad);
    const rowTop = 16;
    const availH = VH - rowTop - 36;
    const rowGap = Math.min(50, Math.max(26, availH / Math.max(1, kCount)));
    const barH = Math.min(29, Math.max(16, rowGap * 0.58));

    // Pooled axis elements (zero innerHTML churn per frame)
    const AXIS_POOL = 10;
    const axisLines = [];
    const axisTexts = [];
    for (let i = 0; i < AXIS_POOL; i++) {
      axisLines.push(A.el('line', {
        y1: rowTop - 6,
        y2: rowTop + kCount * rowGap - 8,
        stroke: 'var(--svg-grid)',
        display: 'none'
      }, axisG));
      axisTexts.push(A.el('text', {
        y: VH - 10,
        fill: 'var(--svg-axis)',
        'font-size': 11,
        'text-anchor': 'middle',
        display: 'none'
      }, axisG));
    }

    const rows = {};
    models.forEach((m, idx) => {
      const col = data.colors[m];
      const g = A.el('g', { style: 'cursor:pointer', tabindex: '0' }, rowsG);
      A.el('rect', { x: 10, y: -5, width: VW - 20, height: barH + 10, rx: 9, fill: 'var(--svg-row-bg)' }, g);
      const rk = A.el('text', {
        x: 22, y: barH * 0.68, fill: 'var(--svg-ink-3)',
        'font-size': 13, 'font-weight': 700, 'font-variant-numeric': 'tabular-nums'
      }, g);
      A.el('rect', {
        x: 48, y: (barH - 22) / 2, width: 22, height: 22, rx: 6,
        fill: col.solid, 'fill-opacity': 0.22, stroke: col.from, 'stroke-opacity': 0.45
      }, g);
      A.el('text', {
        x: 59, y: barH * 0.65, fill: col.from, 'font-size': 11.5, 'text-anchor': 'middle'
      }, g).textContent = col.icon;
      const maxChars = Math.max(8, Math.floor((barX - 92) / 8.5));
      A.el('text', {
        x: 80, y: barH * 0.68, fill: 'var(--svg-ink)', 'font-size': 13, 'font-weight': 600
      }, g).textContent = A.shortLabel(m, maxChars);
      A.el('rect', { x: barX, y: 0, width: barMaxW, height: barH, rx: 7, fill: 'var(--svg-track)' }, g);
      const bar = A.el('rect', {
        x: barX, y: 0, width: 4, height: barH, rx: 7,
        fill: `url(#r1-g-${col.id})`, filter: 'url(#r1-glow)'
      }, g);
      const sh = A.el('rect', {
        x: barX + 1, y: 1, width: 2, height: 2, rx: 1, fill: 'rgba(255,255,255,0.34)'
      }, g);
      const vt = A.el('text', {
        x: VW - 22, y: barH * 0.68, fill: 'var(--svg-ink-hi)',
        'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'end', 'font-variant-numeric': 'tabular-nums'
      }, g);

      A.bindTip(g, () => ({
        title: m,
        color: col.solid,
        rows: [
          ['当前累计', fmt(rows[m].val)],
          ['当前排名', '#' + (rows[m].rank + 1)]
        ]
      }));
      rows[m] = { g, rk, bar, sh, vt, y: rowTop + idx * rowGap, val: 0, rank: idx };
    });

    const minFloor = Math.max(1e-6, (cum[n - 1].total / Math.max(1, kCount)) * 0.04);

    function draw(tf, dt, snap) {
      const i0 = Math.min(n - 1, Math.max(0, Math.floor(tf)));
      const i1 = Math.min(n - 1, i0 + 1);
      const f = tf - i0;
      const d0 = cum[i0];
      const d1 = cum[i1];
      const items = models
        .map(m => ({ name: m, val: d0.models[m] + (d1.models[m] - d0.models[m]) * f }))
        .sort((a, b) => b.val - a.val);
      const tot = d0.total + (d1.total - d0.total) * f;
      const maxV = Math.max(items[0].val, minFloor);

      if (metricEl) metricEl.textContent = fmt(tot);
      if (subEl) subEl.textContent = `截至 ${A.shortDay(d0.day)} · 累计 ${unitName}`;

      const { ticks } = A.niceTicks(maxV, 4);
      for (let i = 0; i < AXIS_POOL; i++) {
        if (i < ticks.length) {
          const v = ticks[i];
          const x = barX + (v / maxV) * barMaxW;
          if (x <= barX + barMaxW + 8) {
            axisLines[i].setAttribute('display', '');
            axisLines[i].setAttribute('x1', x.toFixed(1));
            axisLines[i].setAttribute('x2', x.toFixed(1));
            axisLines[i].setAttribute('stroke-dasharray', v === 0 ? '' : '3 4');
            axisTexts[i].setAttribute('display', '');
            axisTexts[i].setAttribute('x', x.toFixed(1));
            axisTexts[i].textContent = v === 0 ? '0' : fmt(v);
            continue;
          }
        }
        axisLines[i].setAttribute('display', 'none');
        axisTexts[i].setAttribute('display', 'none');
      }

      let maxErr = 0;
      items.forEach((it, rk) => {
        const s = rows[it.name];
        const ty = rowTop + rk * rowGap;
        s.y = snap ? ty : A.damp(s.y, ty, 12, dt);
        maxErr = Math.max(maxErr, Math.abs(ty - s.y));
        s.val = it.val;
        s.rank = rk;
        const w = Math.max(6, (it.val / maxV) * barMaxW);
        s.g.setAttribute('transform', `translate(0,${s.y.toFixed(2)})`);
        s.rk.textContent = String(rk + 1).padStart(2, '0');
        s.bar.setAttribute('width', w.toFixed(1));
        s.sh.setAttribute('width', Math.max(0, w - 2).toFixed(1));
        s.vt.textContent = fmt(it.val);
      });
      settled = !playing && maxErr < 0.15;
    }

    draw(t, 1 / 60, true);

    const speed = opts.speed || Math.max(0.8, (n - 1) / 10.5);
    return {
      isActive: () => playing || !settled,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        if (playing) {
          t += dt * speed;
          if (t >= n - 1) {
            t = n - 1;
            playing = false;
            btn.setPlaying(false);
          }
          sl.value = t.toFixed(2);
        }
        draw(t, dt, false);
        return playing || !settled;
      },
      restart: () => {
        t = 0;
        playing = n > 1;
        userPaused = false;
        settled = false;
        btn.setPlaying(playing);
        sl.value = '0';
        draw(0, 1 / 60, true);
      }
    };
  }

  A.charts['bar-race'] = { id: 'bar-race', init };
})();
