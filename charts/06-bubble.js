/* 06. Animated Bubble Chart (Adaptive Scales + Bright Glowing Trajectory Trails) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl } = host;
    const models = data.models;
    const daily = data.daily;
    const n = data.n;
    const fmt = data.units.primaryFmt || A.fmtNum;

    if (!n || !models.length) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Animated Bubble Chart');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 640;
    const VH = (vb && vb.height) || 320;

    const frames = [];
    const act = {};
    const cum = {};
    models.forEach(m => { act[m] = 0; cum[m] = 0; });

    let actualMaxAvg = 0;
    let actualMaxTot = 0;
    daily.forEach(d => {
      const f = {};
      models.forEach(m => {
        const v = Number((d.models && d.models[m]) || 0);
        if (v > 0) act[m]++;
        cum[m] += v;
        const avg = act[m] > 0 ? cum[m] / act[m] : 0;
        actualMaxAvg = Math.max(actualMaxAvg, avg);
        actualMaxTot = Math.max(actualMaxTot, cum[m]);
        f[m] = { a: act[m], avg, tot: cum[m] };
      });
      frames.push({ day: d.day, data: f });
    });

    const reduced = A.prefersReducedMotion();
    let t = reduced ? Math.max(0, n - 1) : 0;
    let playing = !reduced && n > 1;
    let userPaused = false;

    ctrl.textContent = '';
    const btn = A.makePlayButton(playing);
    const wrap = A.hEl('div', { className: 'scrubber-wrap' });
    const sl = A.hEl('input', {
      type: 'range', className: 'scrubber',
      min: '0', max: String(Math.max(0, n - 1)), step: '0.02', value: String(t),
      'aria-label': 'Bubble chart timeline scrubber'
    });
    wrap.appendChild(sl);
    ctrl.appendChild(btn);
    ctrl.appendChild(wrap);

    btn.onclick = () => {
      if (!playing && t >= n - 1 - 0.01) t = 0;
      playing = !playing;
      userPaused = !playing;
      btn.setPlaying(playing);
      if (playing) rec.markRun();
      rec.wake();
    };
    sl.oninput = () => {
      t = parseFloat(sl.value) || 0;
      playing = false;
      userPaused = true;
      btn.setPlaying(false);
      draw(t);
    };

    A.addDefs(svg, 'bb');
    const pL = 56, pR = 26, pT = 16, pB = 38;
    const W = VW - pL - pR;
    const H = VH - pT - pB;

    const xTicksInfo = A.niceTicks(Math.max(2, n), 5);
    const maxX = Math.max(n, xTicksInfo.ticks[xTicksInfo.ticks.length - 1] || n) * 1.06;
    const yTicksInfo = A.niceTicks(Math.max(1e-6, actualMaxAvg * 1.12), 4);
    const maxY = Math.max(actualMaxAvg * 1.12, yTicksInfo.ticks[yTicksInfo.ticks.length - 1] || 1);
    const maxTot = Math.max(1e-6, actualMaxTot);

    const xs = v => pL + (v / maxX) * W;
    const ys = v => pT + H - (Math.min(v, maxY) / maxY) * H;
    const rs = v => (v <= 0 ? 0 : 6 + Math.sqrt(Math.min(1, v / maxTot)) * 30);

    yTicksInfo.ticks.forEach(yv => {
      if (yv > maxY * 1.01) return;
      const y = ys(yv);
      A.el('line', {
        x1: pL, y1: y.toFixed(1), x2: pL + W, y2: y.toFixed(1),
        stroke: 'var(--svg-grid)', 'stroke-dasharray': yv === 0 ? '' : '3 4'
      }, svg);
      A.el('text', {
        x: pL - 8, y: (y + 4).toFixed(1), fill: 'var(--svg-axis)', 'font-size': 10.5, 'text-anchor': 'end'
      }, svg).textContent = yv === 0 ? '0' : fmt(yv);
    });
    xTicksInfo.ticks.forEach(xv => {
      if (xv > maxX) return;
      const x = xs(xv);
      A.el('line', { x1: x.toFixed(1), y1: pT, x2: x.toFixed(1), y2: pT + H, stroke: 'var(--svg-grid)' }, svg);
      A.el('text', {
        x: x.toFixed(1), y: pT + H + 18, fill: 'var(--svg-axis)', 'font-size': 10.5, 'text-anchor': 'middle'
      }, svg).textContent = `${Math.round(xv)}天`;
    });

    const trG = A.el('g', {}, svg);
    const bbG = A.el('g', {}, svg);
    const nds = {};

    models.forEach(m => {
      const col = data.colors[m];
      const tr = A.el('polyline', {
        fill: 'none', stroke: col.from, 'stroke-width': 3.4, 'stroke-opacity': 0.74,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', filter: 'url(#bb-glow)'
      }, trG);
      const g = A.el('g', { style: 'cursor:pointer', tabindex: '0' }, bbG);
      const circ = A.el('circle', {
        r: 0, fill: `url(#bb-dg-${col.id})`, stroke: 'rgba(255,255,255,0.48)',
        'stroke-width': 1.2, filter: 'url(#bb-glow)'
      }, g);
      const lbl = A.el('text', {
        fill: '#fff', 'font-size': 9.5, 'font-weight': 700, 'text-anchor': 'middle',
        'pointer-events': 'none', style: 'text-shadow:0 1px 2px rgba(0,0,0,0.4)'
      }, g);
      lbl.textContent = A.shortLabel(m.split(' ')[0], 8);
      const state = { a: 0, avg: 0, tot: 0 };
      A.bindTip(g, () => ({
        title: m,
        color: col.solid,
        rows: [
          ['活跃天数', `${Math.round(state.a)} 天`],
          ['日均强度', fmt(state.avg)],
          ['累计总量', fmt(state.tot)]
        ]
      }));
      nds[m] = { tr, circ, lbl, state };
    });

    function draw(tf) {
      const i0 = Math.min(n - 1, Math.max(0, Math.floor(tf)));
      const i1 = Math.min(n - 1, i0 + 1);
      const f = tf - i0;
      let stot = 0;

      models.forEach(m => {
        const a = frames[i0].data[m];
        const b = frames[i1].data[m];
        const av = a.a + (b.a - a.a) * f;
        const avg = a.avg + (b.avg - a.avg) * f;
        const tot = a.tot + (b.tot - a.tot) * f;
        stot += tot;

        const x = xs(av);
        const y = ys(avg);
        const r = rs(tot);
        const nd = nds[m];
        nd.state.a = av;
        nd.state.avg = avg;
        nd.state.tot = tot;

        const pts = [];
        for (let k = 0; k <= i0; k++) {
          const fr = frames[k].data[m];
          pts.push(`${xs(fr.a).toFixed(1)},${ys(fr.avg).toFixed(1)}`);
        }
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
        nd.tr.setAttribute('points', pts.join(' '));
        nd.circ.setAttribute('cx', x.toFixed(1));
        nd.circ.setAttribute('cy', y.toFixed(1));
        nd.circ.setAttribute('r', r.toFixed(1));
        nd.lbl.setAttribute('x', x.toFixed(1));
        nd.lbl.setAttribute('y', (y + 3.5).toFixed(1));
        nd.lbl.setAttribute('opacity', r > 15 ? '1' : '0');
      });

      if (metricEl) metricEl.textContent = fmt(stot);
      if (subEl) subEl.textContent = `截至 ${A.shortDay(daily[i0].day)} · 轨迹尾迹追踪`;
    }

    draw(t);

    const speed = opts.speed || Math.max(0.8, (n - 1) / 9.6);
    return {
      isActive: () => playing,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        if (!playing) return false;
        t += dt * speed;
        if (t >= n - 1) {
          t = n - 1;
          playing = false;
          btn.setPlaying(false);
        }
        sl.value = t.toFixed(2);
        draw(t);
        return playing;
      },
      restart: () => {
        t = 0;
        playing = n > 1;
        userPaused = false;
        btn.setPlaying(playing);
        sl.value = '0';
        draw(0);
      }
    };
  }

  A.charts['bubble'] = { id: 'bubble', init };
})();
