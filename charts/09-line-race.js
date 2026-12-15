/* 09. Line Chart Race (Glowing Curves + Bounded Collision-Free Rank Badges) */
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

    if (n < 2 || !models.length) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Line Chart Race');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 1240;
    const VH = (vb && vb.height) || 320;

    A.renderLegend(legendEl, models.map(m => ({ label: m, color: data.colors[m].solid })));

    const reduced = A.prefersReducedMotion();
    let t = reduced ? n - 1 : 0;
    let playing = !reduced;
    let userPaused = false;
    let settled = reduced;

    ctrl.textContent = '';
    const btn = A.makePlayButton(playing);
    const wrap = A.hEl('div', { className: 'scrubber-wrap' });
    const sl = A.hEl('input', {
      type: 'range', className: 'scrubber',
      min: '0', max: String(n - 1), step: '0.01', value: String(t),
      'aria-label': 'Line race timeline scrubber'
    });
    const ticksDiv = A.hEl('div', { className: 'scrubber-ticks' });
    A.sampleTickIndices(n, 4).forEach(idx => {
      ticksDiv.appendChild(A.hEl('span', {}, A.shortDay(daily[idx].day)));
    });
    wrap.appendChild(sl);
    wrap.appendChild(ticksDiv);
    ctrl.appendChild(btn);
    ctrl.appendChild(wrap);

    btn.onclick = () => {
      if (!playing && t >= n - 1.02) t = 0;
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

    A.addDefs(svg, 'lr');
    const pL = 64, pR = 198, pT = 20, pB = 34;
    const W = VW - pL - pR;
    const H = VH - pT - pB;
    const gGrid = A.el('g', {}, svg);
    const gLines = A.el('g', {}, svg);
    const gBadges = A.el('g', {}, svg);

    for (let i = 0; i <= 4; i++) {
      const y = pT + (H / 4) * i;
      A.el('line', {
        x1: pL, y1: y.toFixed(1), x2: pL + W, y2: y.toFixed(1),
        stroke: 'var(--svg-grid)', 'stroke-dasharray': i === 4 ? '' : '3 5'
      }, gGrid);
    }
    const yTicks = Array.from({ length: 5 }, (_, i) =>
      A.el('text', {
        x: pL - 10, y: (pT + (H / 4) * i + 4).toFixed(1),
        fill: 'var(--svg-axis)', 'font-size': 11, 'text-anchor': 'end'
      }, gGrid)
    );
    A.sampleTickIndices(n, 5).forEach(i => {
      const x = pL + (i / (n - 1)) * W;
      A.el('line', { x1: x.toFixed(1), y1: pT, x2: x.toFixed(1), y2: pT + H, stroke: 'var(--svg-grid)' }, gGrid);
      A.el('text', {
        x: x.toFixed(1), y: pT + H + 20, fill: 'var(--svg-axis)', 'font-size': 11, 'text-anchor': 'middle'
      }, gGrid).textContent = A.shortDay(daily[i].day);
    });

    const minFloor = Math.max(1e-6, (cum[n - 1].total / Math.max(1, models.length)) * 0.04);
    const badgeH = 22;
    const badgeW = 178;

    const series = {};
    models.forEach((m, idx) => {
      const c = data.colors[m];
      const glow = A.el('path', {
        fill: 'none', stroke: c.solid, 'stroke-width': 6.5, 'stroke-opacity': 0.22,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      }, gLines);
      const path = A.el('path', {
        fill: 'none', stroke: c.from, 'stroke-width': 2.8,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: 'cursor:pointer', tabindex: '0'
      }, gLines);
      const dot = A.el('circle', {
        r: 5, fill: '#fff', stroke: c.solid, 'stroke-width': 2.6, filter: 'url(#lr-glow)'
      }, gBadges);
      const bg = A.el('rect', {
        width: badgeW, height: badgeH, rx: 6,
        fill: 'var(--svg-badge-bg)', stroke: c.solid, 'stroke-opacity': 0.5, 'stroke-width': 1
      }, gBadges);
      const tx = A.el('text', {
        fill: 'var(--svg-ink)', 'font-size': 11, 'font-weight': 600, 'font-variant-numeric': 'tabular-nums'
      }, gBadges);
      A.bindTip(path, () => {
        const i = Math.min(n - 1, Math.round(t));
        return {
          title: m,
          color: c.solid,
          rows: [
            ['日期', cum[i].day],
            ['累计', fmt(cum[i].models[m])],
            ['当日', fmt((daily[i].models && daily[i].models[m]) || 0)]
          ]
        };
      });
      series[m] = { glow, path, dot, bg, tx, badgeY: pT + idx * 26, col: c };
    });

    function draw(tf, dt, snap) {
      const i0 = Math.min(n - 1, Math.max(0, Math.floor(tf)));
      const i1 = Math.min(n - 1, i0 + 1);
      const fr = tf - i0;
      const curVals = models.map(m => {
        const v0 = cum[i0].models[m];
        const v1 = cum[i1].models[m];
        return { m, val: v0 + (v1 - v0) * fr };
      }).sort((a, b) => b.val - a.val);

      const maxV = Math.max(curVals[0].val * 1.14, minFloor);
      for (let i = 0; i <= 4; i++) {
        yTicks[i].textContent = i === 4 ? '0' : fmt(maxV * (1 - i / 4));
      }
      const xAt = idx => pL + (idx / (n - 1)) * W;
      const yAt = v => pT + H - (v / maxV) * H;
      const endX = xAt(tf);

      const targets = [];
      curVals.forEach((item, rank) => {
        const s = series[item.m];
        const pts = [];
        for (let k = 0; k <= i0; k++) pts.push([xAt(k), yAt(cum[k].models[item.m])]);
        if (fr > 0.001 && i1 > i0) pts.push([endX, yAt(item.val)]);
        const d = pts.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
        s.glow.setAttribute('d', d);
        s.path.setAttribute('d', d);
        const ey = yAt(item.val);
        s.dot.setAttribute('cx', endX.toFixed(1));
        s.dot.setAttribute('cy', ey.toFixed(1));
        targets.push({ item, rank, ey, y: Math.max(pT + 2, Math.min(pT + H - badgeH, ey - badgeH / 2)) });
      });

      // Two-pass bounded collision resolution so badges never escape SVG bottom onto card-foot
      targets.sort((a, b) => a.ey - b.ey);
      const minGap = Math.min(25, Math.max(18, (H - 4) / Math.max(1, targets.length)));
      for (let i = 1; i < targets.length; i++) {
        if (targets[i].y < targets[i - 1].y + minGap) {
          targets[i].y = targets[i - 1].y + minGap;
        }
      }
      const maxY = pT + H - badgeH;
      if (targets.length && targets[targets.length - 1].y > maxY) {
        targets[targets.length - 1].y = maxY;
        for (let i = targets.length - 2; i >= 0; i--) {
          if (targets[i].y > targets[i + 1].y - minGap) {
            targets[i].y = targets[i + 1].y - minGap;
          }
        }
        if (targets[0].y < pT) {
          const shift = pT - targets[0].y;
          targets.forEach(tg => { tg.y += shift; });
        }
      }

      let maxErr = 0;
      const bx = Math.min(pL + W + 10, endX + 10);
      targets.forEach(tg => {
        const s = series[tg.item.m];
        s.badgeY = snap ? tg.y : A.damp(s.badgeY, tg.y, 14, dt);
        maxErr = Math.max(maxErr, Math.abs(tg.y - s.badgeY));
        s.bg.setAttribute('x', bx.toFixed(1));
        s.bg.setAttribute('y', s.badgeY.toFixed(1));
        s.tx.setAttribute('x', (bx + 8).toFixed(1));
        s.tx.setAttribute('y', (s.badgeY + 14.5).toFixed(1));
        s.tx.textContent = `#${tg.rank + 1} ${A.shortLabel(tg.item.m.split(' ')[0], 9)} · ${fmt(tg.item.val)}`;
      });

      if (metricEl) metricEl.textContent = `${A.shortLabel(curVals[0].m.split(' ')[0], 10)} ${fmt(curVals[0].val)}`;
      if (subEl) subEl.textContent = `截至 ${A.shortDay(cum[i0].day)} · #1 领跑折线`;
      settled = !playing && maxErr < 0.15;
    }

    draw(t, 1 / 60, true);

    const speed = opts.speed || Math.max(0.8, (n - 1) / 9.3);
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
        playing = true;
        userPaused = false;
        settled = false;
        btn.setPlaying(true);
        sl.value = '0';
        draw(0, 1 / 60, true);
      }
    };
  }

  A.charts['line-race'] = { id: 'line-race', init };
})();
