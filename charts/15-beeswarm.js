/* 15. Animated Beeswarm (Bounded Collision Packing + Single-Axis / Stratified Re-cluster) */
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
    svg.setAttribute('aria-label', opts.ariaLabel || 'Animated Beeswarm Chart');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 640;
    const VH = (vb && vb.height) || 320;

    const samples = [];
    daily.forEach((d, di) => {
      models.forEach((m, mi) => {
        const val = Number((d.models && d.models[m]) || 0);
        samples.push({ day: d.day, di, m, mi, val, col: data.colors[m] });
      });
    });
    if (!samples.length) return {};

    const maxV = Math.max(...samples.map(s => s.val), 1e-6);
    const avgV = samples.reduce((a, s) => a + s.val, 0) / samples.length;
    if (metricEl) metricEl.textContent = fmt(avgV);
    if (subEl) subEl.textContent = `${samples.length} 组日样本均值 · 峰值 ${fmt(maxV)}`;

    const reduced = A.prefersReducedMotion();
    let mode = 'merged';
    let playing = !reduced;
    let userPaused = false;
    let elapsed = reduced ? 99 : 0;

    ctrl.textContent = '';
    const playBtn = A.makePlayButton(playing);
    const bMerged = A.hEl('button', { type: 'button', className: 'sec-btn active' }, '单轴总览');
    const bGrouped = A.hEl('button', { type: 'button', className: 'sec-btn' }, '按系列分层');
    ctrl.appendChild(playBtn);
    ctrl.appendChild(bMerged);
    ctrl.appendChild(bGrouped);

    A.addDefs(svg, 'bs');
    const pL = 62, pR = 20, pT = 22, pB = 34;
    const W = VW - pL - pR;
    const H = VH - pT - pB;
    const gAxis = A.el('g', {}, svg);
    const gDots = A.el('g', {}, svg);

    const { ticks } = A.niceTicks(maxV, 4);
    const scaleMax = Math.max(maxV, ticks[ticks.length - 1] || maxV);

    ticks.forEach(v => {
      if (v > scaleMax * 1.01) return;
      const x = pL + (v / scaleMax) * W;
      A.el('line', {
        x1: x.toFixed(1), y1: pT, x2: x.toFixed(1), y2: pT + H,
        stroke: 'var(--svg-grid)', 'stroke-dasharray': v === 0 ? '' : '3 4'
      }, gAxis);
      A.el('text', {
        x: x.toFixed(1), y: pT + H + 18, fill: 'var(--svg-axis)', 'font-size': 10.5, 'text-anchor': 'middle'
      }, gAxis).textContent = v === 0 ? '0' : fmt(v);
    });

    const laneH = H / Math.max(1, models.length);
    const rowLabels = models.map((m, i) => {
      const y = pT + (i + 0.5) * laneH;
      const txt = A.el('text', {
        x: pL - 8, y: (y + 4).toFixed(1), fill: 'var(--svg-ink-3)',
        'font-size': 10, 'font-weight': 600, 'text-anchor': 'end', opacity: 0
      }, gAxis);
      txt.textContent = A.shortLabel(m.split(' ')[0], 8);
      return txt;
    });

    // Deterministic lane-bounded beeswarm packing (minimizes overlap even in dense clusters)
    function computeTargets(mMode) {
      const placed = [];
      const out = new Array(samples.length);
      const order = samples.map((s, idx) => ({ s, idx })).sort((a, b) => b.s.val - a.s.val);
      const baseR = samples.length > 220 ? 2.4 : 3.0;
      const varR = samples.length > 220 ? 3.2 : 4.0;

      order.forEach(({ s, idx }) => {
        const tx = pL + (s.val / scaleMax) * W;
        const r = baseR + Math.sqrt(s.val / maxV) * varR;
        const minY = mMode === 'merged' ? pT + r : pT + s.mi * laneH + r + 1;
        const maxY = mMode === 'merged' ? pT + H - r : pT + (s.mi + 1) * laneH - r - 1;
        const baseY = (minY + maxY) / 2;
        const stepSize = mMode === 'merged' ? 3.0 : Math.max(2.0, (maxY - minY) / 14);

        let bestY = baseY;
        let lowestOverlap = Infinity;
        for (let step = 0; step < 64; step++) {
          const off = step === 0 ? 0 : (step % 2 === 1 ? 1 : -1) * Math.ceil(step / 2) * stepSize;
          const candY = baseY + off;
          if (candY < minY || candY > maxY) continue;
          let overlapSum = 0;
          for (const p of placed) {
            if (Math.abs(p.x - tx) > p.r + r + 1.2) continue;
            const dx = p.x - tx;
            const dy = p.y - candY;
            const minD = p.r + r + 1.1;
            const distSq = dx * dx + dy * dy;
            if (distSq < minD * minD) {
              overlapSum += minD - Math.sqrt(distSq);
            }
          }
          if (overlapSum === 0) {
            bestY = candY;
            break;
          }
          if (overlapSum < lowestOverlap) {
            lowestOverlap = overlapSum;
            bestY = candY;
          }
        }
        placed.push({ x: tx, y: bestY, r });
        out[idx] = { tx, ty: bestY, r };
      });
      return out;
    }

    const tMerged = computeTargets('merged');
    const tGrouped = computeTargets('grouped');

    const nodes = samples.map((s, idx) => {
      const c = A.el('circle', {
        cx: VW / 2, cy: VH / 2, r: tMerged[idx].r.toFixed(1),
        fill: `url(#bs-dg-${s.col.id})`, stroke: 'rgba(255,255,255,0.28)',
        'stroke-width': 0.7, opacity: 0, style: 'cursor:pointer'
      }, gDots);
      A.bindTip(c, () => ({
        title: `${s.m} · ${s.day}`,
        color: s.col.solid,
        rows: [
          ['当日数值', fmt(s.val)],
          ['占峰值', ((s.val / maxV) * 100).toFixed(1) + '%']
        ]
      }));
      return {
        c, x: VW / 2, y: VH / 2, sx: VW / 2, sy: VH / 2,
        tx: tMerged[idx].tx, ty: tMerged[idx].ty,
        delay: (idx % Math.min(30, n)) * 0.018
      };
    });

    const maxBsDur = (Math.min(30, n) - 1) * 0.018 + 0.86;
    const eOut = x => 1 - Math.pow(1 - x, 3);

    function applyMode(mMode, scatter) {
      mode = mMode;
      elapsed = reduced ? maxBsDur : 0;
      playing = !reduced;
      userPaused = false;
      playBtn.setPlaying(playing);
      const tg = mMode === 'merged' ? tMerged : tGrouped;
      rowLabels.forEach(l => l.setAttribute('opacity', mMode === 'grouped' ? '1' : '0'));
      nodes.forEach((nd, i) => {
        if (scatter) {
          const a = (i / Math.max(1, nodes.length)) * Math.PI * 2;
          nd.sx = VW / 2 + Math.cos(a) * (VW * 0.28);
          nd.sy = VH / 2 + Math.sin(a) * (VH * 0.36);
        } else {
          nd.sx = nd.x;
          nd.sy = nd.y;
        }
        nd.tx = tg[i].tx;
        nd.ty = tg[i].ty;
      });
      render();
    }

    function render() {
      let allDone = true;
      nodes.forEach(nd => {
        const p = Math.min(1, Math.max(0, (elapsed - nd.delay) / 0.86));
        if (p < 1) allDone = false;
        const e = eOut(p);
        nd.x = nd.sx + (nd.tx - nd.sx) * e;
        nd.y = nd.sy + (nd.ty - nd.sy) * e;
        nd.c.setAttribute('cx', nd.x.toFixed(1));
        nd.c.setAttribute('cy', nd.y.toFixed(1));
        nd.c.setAttribute('opacity', Math.min(0.92, p * 2.2).toFixed(2));
      });
      if (allDone) {
        playing = false;
        playBtn.setPlaying(false);
      }
      return !allDone;
    }

    playBtn.onclick = () => {
      if (!playing) {
        if (elapsed >= maxBsDur) {
          applyMode(mode, true);
          rec.markRun();
          rec.wake();
          return;
        }
        playing = true;
        userPaused = false;
        playBtn.setPlaying(true);
        rec.markRun();
        rec.wake();
      } else {
        playing = false;
        userPaused = true;
        playBtn.setPlaying(false);
      }
    };
    bMerged.onclick = () => {
      bMerged.classList.add('active');
      bGrouped.classList.remove('active');
      applyMode('merged', false);
      rec.markRun();
      rec.wake();
    };
    bGrouped.onclick = () => {
      bGrouped.classList.add('active');
      bMerged.classList.remove('active');
      applyMode('grouped', false);
      rec.markRun();
      rec.wake();
    };

    applyMode('merged', true);

    return {
      isActive: () => playing,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        if (!playing) return false;
        elapsed += dt;
        return render();
      },
      restart: () => applyMode(mode, true)
    };
  }

  A.charts['beeswarm'] = { id: 'beeswarm', init };
})();
