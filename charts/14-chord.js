/* 14. Chord Diagram (Exact Flush Bidirectional Arc Allocation + Orbital Pulses) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl } = host;

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Chord Diagram');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 640;
    const VH = (vb && vb.height) || 320;

    // Resolve nodes & collaboration matrix from RAW.chord OR derive co-occurrence from daily series
    let labels;
    let matrix;
    if (data.chord && Array.isArray(data.chord.matrix) && data.chord.matrix.length >= 2) {
      matrix = data.chord.matrix;
      labels = Array.isArray(data.chord.labels) && data.chord.labels.length === matrix.length
        ? data.chord.labels
        : data.models.slice(0, matrix.length);
    } else {
      labels = data.models;
      const K0 = labels.length;
      if (K0 < 2) return {};
      matrix = Array.from({ length: K0 }, () => Array(K0).fill(0));
      data.daily.forEach(d => {
        const vals = labels.map(m => Number((d.models && d.models[m]) || 0));
        const maxV = Math.max(...vals, 1);
        for (let i = 0; i < K0; i++) {
          for (let j = i + 1; j < K0; j++) {
            const w = Math.round(Math.min(vals[i], vals[j]) / maxV * 4);
            matrix[i][j] += w;
            matrix[j][i] += w;
          }
        }
      });
    }

    const K = labels.length;
    if (K < 2) return {};

    // Symmetrize pair flows so every undirected ribbon (i, j) has exact width on both ends with ZERO truncation
    const pairFlow = Array.from({ length: K }, () => Array(K).fill(0));
    const nodeTotals = Array(K).fill(0);
    let totalPairsFlow = 0;
    for (let i = 0; i < K; i++) {
      for (let j = i + 1; j < K; j++) {
        const v = (Number(matrix[i][j]) || 0) + (Number(matrix[j][i]) || 0);
        pairFlow[i][j] = v;
        pairFlow[j][i] = v;
        nodeTotals[i] += v;
        nodeTotals[j] += v;
        totalPairsFlow += v;
      }
    }
    const sumNodeTotals = nodeTotals.reduce((a, b) => a + b, 0);
    if (sumNodeTotals <= 0) return {};

    if (metricEl) metricEl.textContent = `${A.fmtInt(totalPairsFlow)} Handoffs`;
    if (subEl) subEl.textContent = `${K} 节点双向协同矩阵`;

    const reduced = A.prefersReducedMotion();
    let playing = !reduced;
    let userPaused = false;
    let elapsed = reduced ? 3.0 : 0;

    ctrl.textContent = '';
    const playBtn = A.makePlayButton(playing);
    ctrl.appendChild(playBtn);
    ctrl.appendChild(A.hEl('span', { className: 'ctrl-note' }, '悬停或聚焦任意外环弧段可隔离查看上下游连接'));

    playBtn.onclick = () => {
      playing = !playing;
      userPaused = !playing;
      playBtn.setPlaying(playing);
      if (playing) rec.markRun();
      rec.wake();
    };

    A.addDefs(svg, 'ch');
    const cx = VW * 0.49;
    const cy = VH * 0.5;
    const rOut = Math.min(112, VH * 0.35);
    const rIn = rOut - 14;
    const pad = Math.min(0.08, (Math.PI * 0.6) / K);
    const usable = Math.PI * 2 - K * pad;

    let ang = -Math.PI / 2;
    const arcs = labels.map((m, i) => {
      const span = (nodeTotals[i] / sumNodeTotals) * usable;
      const a0 = ang;
      const a1 = ang + span;
      ang = a1 + pad;
      const col = data.colors[m] || A.PALETTE[i % A.PALETTE.length];
      return { i, m, col, a0, a1, span, mid: (a0 + a1) / 2, cursor: a0, sum: nodeTotals[i] };
    });

    const gRib = A.el('g', {}, svg);
    const gArc = A.el('g', {}, svg);
    const gPts = A.el('g', { 'pointer-events': 'none' }, svg);
    const ribbons = [];
    const pulses = [];
    const ptOn = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];

    for (let i = 0; i < K; i++) {
      for (let j = i + 1; j < K; j++) {
        const v = pairFlow[i][j];
        if (v <= 0) continue;
        const ai = arcs[i];
        const aj = arcs[j];
        // Exact proportional share of each node's arc: sum of all ribbons on node i === ai.span
        const di = (v / ai.sum) * ai.span;
        const dj = (v / aj.sum) * aj.span;
        const sa0 = ai.cursor;
        const sa1 = Math.min(ai.a1, sa0 + di);
        ai.cursor = sa1;
        const ta0 = aj.cursor;
        const ta1 = Math.min(aj.a1, ta0 + dj);
        aj.cursor = ta1;

        const rRib = rIn - 2;
        const [x0, y0] = ptOn(sa0, rRib);
        const [x1, y1] = ptOn(sa1, rRib);
        const [x2, y2] = ptOn(ta0, rRib);
        const [x3, y3] = ptOn(ta1, rRib);
        const largeI = (sa1 - sa0) > Math.PI ? 1 : 0;
        const largeJ = (ta1 - ta0) > Math.PI ? 1 : 0;
        const d = `M${x0.toFixed(1)},${y0.toFixed(1)} A${rRib},${rRib} 0 ${largeI} 1 ${x1.toFixed(1)},${y1.toFixed(1)} Q${cx},${cy} ${x2.toFixed(1)},${y2.toFixed(1)} A${rRib},${rRib} 0 ${largeJ} 1 ${x3.toFixed(1)},${y3.toFixed(1)} Q${cx},${cy} ${x0.toFixed(1)},${y0.toFixed(1)} Z`;

        const path = A.el('path', {
          d, fill: ai.col.solid, 'fill-opacity': 0, stroke: ai.col.from, 'stroke-opacity': 0,
          'stroke-width': 0.8, style: 'cursor:pointer;transition:fill-opacity 0.18s', tabindex: '0'
        }, gRib);

        A.bindTip(path, () => ({
          title: `${ai.m.split(' ')[0]} ↔ ${aj.m.split(' ')[0]}`,
          color: ai.col.solid,
          rows: [
            ['双向协同次数', `${A.fmtInt(v)} 次`],
            ['占总协同', ((v / totalPairsFlow) * 100).toFixed(1) + '%']
          ]
        }));
        ribbons.push({ i, j, path, idx: ribbons.length });

        const [mx0, my0] = ptOn((sa0 + sa1) / 2, rIn - 4);
        const [mx1, my1] = ptOn((ta0 + ta1) / 2, rIn - 4);
        const dot = A.el('circle', { r: 2.3, fill: '#fff', 'fill-opacity': 0 }, gPts);
        pulses.push({ dot, x0: mx0, y0: my0, x1: mx1, y1: my1, u: (ribbons.length * 0.17) % 1, sp: 0.22 + Math.min(0.25, (v / Math.max(1, totalPairsFlow)) * 2.2) });
      }
    }

    let hoverIdx = -1;
    function applyHover() {
      ribbons.forEach(r => {
        const hi = hoverIdx < 0 || r.i === hoverIdx || r.j === hoverIdx;
        r.path.setAttribute('fill-opacity', hi ? (hoverIdx < 0 ? '0.40' : '0.70') : '0.06');
        r.path.setAttribute('stroke-opacity', hi ? '0.55' : '0.06');
      });
    }

    const arcNodes = arcs.map((a, idx) => {
      const [x0, y0] = ptOn(a.a0, rOut);
      const [x1, y1] = ptOn(a.a1, rOut);
      const [x2, y2] = ptOn(a.a1, rIn);
      const [x3, y3] = ptOn(a.a0, rIn);
      const large = (a.a1 - a.a0) > Math.PI ? 1 : 0;
      const d = `M${x0.toFixed(1)},${y0.toFixed(1)} A${rOut},${rOut} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} A${rIn},${rIn} 0 ${large} 0 ${x3.toFixed(1)},${y3.toFixed(1)} Z`;

      const path = A.el('path', {
        d, fill: `url(#ch-dg-${a.col.id})`, stroke: 'rgba(255,255,255,0.28)',
        'stroke-width': 1, opacity: 0, style: 'cursor:pointer', tabindex: '0'
      }, gArc);
      const [lx, ly] = ptOn(a.mid, rOut + 16);
      const lbl = A.el('text', {
        x: lx.toFixed(1), y: (ly + 4).toFixed(1), fill: 'var(--svg-ink)',
        'font-size': 11, 'font-weight': 600,
        'text-anchor': Math.cos(a.mid) >= 0 ? 'start' : 'end', opacity: 0
      }, gArc);
      lbl.textContent = A.shortLabel(a.m.split(' ')[0], 10);

      const enter = () => { hoverIdx = idx; applyHover(); };
      const leave = () => { hoverIdx = -1; applyHover(); };
      path.addEventListener('pointerenter', enter);
      path.addEventListener('focus', enter);
      path.addEventListener('pointerleave', leave);
      path.addEventListener('blur', leave);
      A.bindTip(path, () => ({
        title: a.m,
        color: a.col.solid,
        rows: [
          ['双向协同总计', `${A.fmtInt(a.sum)} 次`],
          ['连接占比', ((a.sum / sumNodeTotals) * 100).toFixed(1) + '%']
        ]
      }));
      return { path, lbl, delay: idx * 0.09 };
    });

    function render(dt) {
      arcNodes.forEach(a => {
        const p = Math.min(1, Math.max(0, (elapsed - a.delay) / 0.42));
        a.path.setAttribute('opacity', p.toFixed(2));
        a.lbl.setAttribute('opacity', p.toFixed(2));
      });
      if (hoverIdx < 0) {
        ribbons.forEach(r => {
          const p = Math.min(1, Math.max(0, (elapsed - 0.48 - r.idx * 0.045) / 0.52));
          r.path.setAttribute('fill-opacity', (0.40 * p).toFixed(2));
          r.path.setAttribute('stroke-opacity', (0.45 * p).toFixed(2));
        });
      }
      const pulseReady = reduced ? 0 : Math.min(1, Math.max(0, (elapsed - 1.2) / 0.4));
      pulses.forEach(pt => {
        if (pulseReady <= 0) {
          pt.dot.setAttribute('fill-opacity', '0');
          return;
        }
        pt.u = (pt.u + dt * pt.sp) % 1;
        const u = pt.u;
        const omt = 1 - u;
        const x = omt * omt * pt.x0 + 2 * omt * u * cx + u * u * pt.x1;
        const y = omt * omt * pt.y0 + 2 * omt * u * cy + u * u * pt.y1;
        pt.dot.setAttribute('cx', x.toFixed(1));
        pt.dot.setAttribute('cy', y.toFixed(1));
        pt.dot.setAttribute('fill-opacity', (0.8 * Math.sin(u * Math.PI) * pulseReady).toFixed(2));
      });
    }

    render(0);

    return {
      isActive: () => playing,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        if (!playing) return false;
        elapsed += dt;
        render(dt);
        return true;
      },
      restart: () => {
        elapsed = 0;
        hoverIdx = -1;
        playing = !reduced;
        userPaused = false;
        playBtn.setPlaying(playing);
        render(0);
      }
    };
  }

  A.charts['chord'] = { id: 'chord', init };
})();
