/* 10. Animated Radar (Genuine Data-Derived Multi-Phase Polygon Morphing) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl } = host;
    const models = data.models;
    const daily = data.daily;
    const n = data.n;

    if (!n || !models.length) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Animated Radar Chart');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 640;
    const VH = (vb && vb.height) || 320;

    const TOP = models.slice(0, Math.min(3, models.length));
    let DIMS;
    let PHASES;
    let scoresByPhase;

    if (data.radar && Array.isArray(data.radar.dims) && Array.isArray(data.radar.phases)) {
      DIMS = data.radar.dims;
      PHASES = data.radar.phases.map(p => ({ label: p.label }));
      scoresByPhase = data.radar.phases.map(p => TOP.map(m => p.scores[m] || DIMS.map(() => 0.5)));
    } else {
      DIMS = ['总吞吐', '缓存命中', '峰值爆发', '稳定性', '增长动能', '活跃占比'];
      const phaseCount = Math.min(3, Math.max(1, n));
      PHASES = [];
      for (let i = 0; i < phaseCount; i++) {
        const s = Math.floor((i * n) / phaseCount);
        const e = Math.max(s + 1, Math.floor(((i + 1) * n) / phaseCount));
        PHASES.push({ label: `阶段 ${i + 1} (D${s + 1}-${e})`, s, e });
      }
      scoresByPhase = PHASES.map(ph => {
        const slice = daily.slice(ph.s, ph.e);
        const len = Math.max(1, slice.length);
        const sums = TOP.map(m => slice.reduce((a, d) => a + Number((d.models && d.models[m]) || 0), 0));
        const maxSum = Math.max(...sums, 1e-6);
        const peaks = TOP.map(m => Math.max(...slice.map(d => Number((d.models && d.models[m]) || 0)), 0));
        const maxPeak = Math.max(...peaks, 1e-6);

        return TOP.map((m, mi) => {
          const vals = slice.map(d => Number((d.models && d.models[m]) || 0));
          const sum = sums[mi];
          const mean = sum / len;
          const variance = vals.reduce((a, v) => a + Math.pow(v - mean, 2), 0) / len;
          const cv = mean > 0 ? Math.sqrt(variance) / mean : 1;
          const stab = Math.max(0.25, Math.min(0.98, 1 - cv * 0.45));

          // Genuine per-model cache hit rate in this phase
          const mCacheSum = slice.reduce((a, d) => {
            const mv = Number((d.models && d.models[m]) || 0);
            if (d.modelCache && d.modelCache[m] !== undefined) return a + Number(d.modelCache[m]);
            const dt = (Number(d.cache) || 0) + (Number(d.newTok) || 0);
            return a + (dt > 0 ? mv * ((Number(d.cache) || 0) / dt) : mv * 0.5);
          }, 0);
          const cacheScore = sum > 0 ? Math.max(0.2, Math.min(0.98, mCacheSum / sum)) : 0.5;

          // Genuine growth momentum: second half vs first half of this phase
          const half = Math.max(1, Math.floor(len / 2));
          const h1 = vals.slice(0, half).reduce((a, b) => a + b, 0) / half;
          const h2 = vals.slice(half).reduce((a, b) => a + b, 0) / Math.max(1, len - half);
          const momentum = Math.max(0.25, Math.min(0.98, 0.55 + ((h2 - h1) / Math.max(1e-6, h1 + h2)) * 0.85));

          // Active days ratio above half-mean
          const activeDays = vals.filter(v => v >= mean * 0.5 && v > 0).length;
          const activeRatio = Math.max(0.2, Math.min(0.98, 0.25 + 0.72 * (activeDays / len)));

          return [
            0.22 + 0.75 * (sum / maxSum),
            cacheScore,
            0.22 + 0.75 * (peaks[mi] / maxPeak),
            stab,
            momentum,
            activeRatio
          ];
        });
      });
    }

    const reduced = A.prefersReducedMotion();
    let phaseIdx = 0;
    let auto = !reduced && PHASES.length > 1;
    let userPaused = false;
    let settled = reduced;
    let hold = 0;

    ctrl.textContent = '';
    const playBtn = A.makePlayButton(auto);
    ctrl.appendChild(playBtn);
    const phaseBtns = PHASES.map((_p, i) => {
      const b = A.hEl('button', {
        type: 'button',
        className: `sec-btn${i === 0 ? ' active' : ''}`
      }, `阶段 ${i + 1}`);
      b.onclick = () => {
        phaseIdx = i;
        hold = 0;
        settled = false;
        setActive(i);
        rec.wake();
      };
      ctrl.appendChild(b);
      return b;
    });
    const setActive = idx => phaseBtns.forEach((b, i) => b.classList.toggle('active', i === idx));

    playBtn.onclick = () => {
      auto = !auto;
      userPaused = !auto;
      playBtn.setPlaying(auto);
      if (auto) {
        hold = 0;
        rec.markRun();
        rec.wake();
      }
    };

    A.addDefs(svg, 'rd');
    const cx = Math.min(310, VW * 0.48);
    const cy = VH * 0.51;
    const R = Math.min(110, VH * 0.345);
    const ang = i => -Math.PI / 2 + (i / DIMS.length) * Math.PI * 2;
    const pt = (i, r) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];

    const gGrid = A.el('g', {}, svg);
    const gPolys = A.el('g', {}, svg);
    const gDots = A.el('g', {}, svg);

    [0.25, 0.5, 0.75, 1].forEach(lvl => {
      const pts = DIMS.map((_, i) => pt(i, R * lvl).map(v => v.toFixed(1)).join(',')).join(' ');
      A.el('polygon', {
        points: pts,
        fill: lvl === 1 ? 'rgba(108,155,242,0.04)' : 'none',
        stroke: 'var(--svg-grid)',
        'stroke-dasharray': lvl === 1 ? '' : '3 4'
      }, gGrid);
    });
    DIMS.forEach((d, i) => {
      const [x2, y2] = pt(i, R);
      A.el('line', { x1: cx, y1: cy, x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: 'var(--svg-grid)' }, gGrid);
      const [lx, ly] = pt(i, R + 22);
      A.el('text', {
        x: lx.toFixed(1), y: (ly + 4).toFixed(1),
        fill: 'var(--svg-ink-2)', 'font-size': 11.5, 'font-weight': 600, 'text-anchor': 'middle'
      }, gGrid).textContent = d;
    });

    const cur = TOP.map((_, mi) => DIMS.map((__, di) => (reduced ? scoresByPhase[0][mi][di] : 0.05)));
    const polys = TOP.map((m, mi) => {
      const c = data.colors[m];
      const poly = A.el('polygon', {
        fill: c.solid, 'fill-opacity': 0.22, stroke: c.from, 'stroke-width': 2.4,
        filter: 'url(#rd-glow)', style: 'cursor:pointer', tabindex: '0'
      }, gPolys);
      const dots = DIMS.map(() => A.el('circle', { r: 4, fill: '#fff', stroke: c.solid, 'stroke-width': 2 }, gDots));
      A.bindTip(poly, () => {
        const vals = scoresByPhase[phaseIdx][mi];
        return {
          title: `${m} · ${PHASES[phaseIdx].label}`,
          color: c.solid,
          rows: DIMS.map((dn, di) => [dn, Math.round(vals[di] * 100) + ' 分'])
        };
      });
      return { m, c, poly, dots };
    });

    // Right legend
    TOP.forEach((m, i) => {
      const y = 34 + i * 24;
      A.el('rect', { x: VW - 168, y: y - 8, width: 10, height: 10, rx: 3, fill: data.colors[m].solid }, svg);
      A.el('text', {
        x: VW - 152, y: y + 1, fill: 'var(--svg-ink)', 'font-size': 11.5, 'font-weight': 600
      }, svg).textContent = A.shortLabel(m, 14);
    });

    function render(ts, dt) {
      const pulse = reduced || !auto ? 3.8 : 3.6 + Math.sin(ts * 0.005) * 0.85;
      let bestScore = 0;
      let bestModel = TOP[0];
      let maxErr = 0;

      polys.forEach((p, mi) => {
        const target = scoresByPhase[phaseIdx][mi];
        let sum = 0;
        const pts = DIMS.map((_, di) => {
          cur[mi][di] = A.damp(cur[mi][di], target[di], 7, dt);
          maxErr = Math.max(maxErr, Math.abs(target[di] - cur[mi][di]));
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

      if (metricEl) metricEl.textContent = `${Math.round(bestScore * 100)} pts`;
      if (subEl) subEl.textContent = `${PHASES[phaseIdx].label} · ${A.shortLabel(bestModel.split(' ')[0], 10)} 综合领先`;
      settled = !auto && maxErr < 0.002;
      return auto || !settled;
    }

    render(performance.now(), 1 / 60);

    return {
      isActive: () => auto || !settled,
      isUserPaused: () => userPaused,
      tick: (ts, dt) => {
        if (auto) {
          hold += dt;
          if (hold >= 2.8) {
            hold = 0;
            phaseIdx = (phaseIdx + 1) % PHASES.length;
            setActive(phaseIdx);
          }
        }
        return render(ts, dt);
      },
      restart: () => {
        phaseIdx = 0;
        hold = 0;
        auto = !reduced && PHASES.length > 1;
        userPaused = false;
        settled = false;
        playBtn.setPlaying(auto);
        setActive(0);
        cur.forEach(r => r.fill(0.05));
        render(performance.now(), 1 / 60);
      }
    };
  }

  A.charts['radar'] = { id: 'radar', init };
})();
