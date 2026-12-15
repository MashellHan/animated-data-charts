/* 13. Animated Funnel (Data-Driven Top-to-Bottom Pouring Trapezoids) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl } = host;

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Animated Funnel Chart');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 640;
    const VH = (vb && vb.height) || 320;

    let rawStages = data.funnel;
    if (!Array.isArray(rawStages) || !rawStages.length) {
      // Fallback: derive descending stages from series totals if explicit funnel not supplied
      const last = data.n ? data.cum[data.n - 1].models : {};
      rawStages = data.models
        .map(m => ({ name: m, val: Number(last[m]) || 0 }))
        .filter(s => s.val > 0)
        .sort((a, b) => b.val - a.val)
        .slice(0, 5);
    }
    if (!rawStages.length) return {};

    const stages = rawStages.map((st, idx) => ({
      name: st.name,
      val: Math.max(0, Number(st.val) || 0),
      col: A.PALETTE[(idx + 1) % A.PALETTE.length]
    }));

    const topVal = Math.max(1e-6, stages[0].val);
    const lastStage = stages[stages.length - 1];
    const endRate = ((lastStage.val / topVal) * 100).toFixed(1) + '%';
    const isLarge = topVal >= 1e5;
    const fmtStage = v => (isLarge ? A.fmtNum(v) : A.fmtInt(v));

    if (metricEl) metricEl.textContent = endRate;
    if (subEl) subEl.textContent = `${fmtStage(lastStage.val)} / ${fmtStage(topVal)} 端到端转化`;

    const reduced = A.prefersReducedMotion();
    let playing = !reduced;
    let userPaused = false;
    let elapsed = reduced ? 99 : 0;

    ctrl.textContent = '';
    const playBtn = A.makePlayButton(playing);
    ctrl.appendChild(playBtn);
    ctrl.appendChild(A.hEl('span', { className: 'ctrl-note' }, `${stages.length} 级转化漏斗 · 自上而下依次灌注展开`));

    A.addDefs(svg, 'fn');
    const cx = Math.min(246, VW * 0.39);
    const pT = 18;
    const pB = 18;
    const gap = Math.min(8, Math.max(4, 36 / Math.max(1, stages.length)));
    const layerH = Math.min(52, Math.max(28, (VH - pT - pB - gap * (stages.length - 1)) / stages.length));
    const maxW = Math.min(390, VW * 0.61);
    const calloutX = Math.min(VW - 134, cx + maxW / 2 + 26);

    const rows = stages.map((st, idx) => {
      const wTop = Math.max(78, (st.val / topVal) * maxW);
      const nextVal = idx < stages.length - 1 ? stages[idx + 1].val : st.val * 0.84;
      const wBot = Math.max(66, Math.min(wTop, (nextVal / topVal) * maxW));
      const y0 = pT + idx * (layerH + gap);
      const g = A.el('g', { style: 'cursor:pointer', tabindex: '0' }, svg);
      const poly = A.el('polygon', {
        fill: `url(#fn-g-${st.col.id})`,
        stroke: 'rgba(255,255,255,0.24)',
        'stroke-width': 1,
        filter: 'url(#fn-glow)'
      }, g);
      const tName = A.el('text', {
        x: cx, y: (y0 + layerH * 0.44).toFixed(1), fill: '#fff',
        'font-size': layerH < 36 ? 11 : 12.5, 'font-weight': 700, 'text-anchor': 'middle',
        opacity: 0, style: 'text-shadow:0 1px 2px rgba(0,0,0,0.38)'
      }, g);
      tName.textContent = A.shortLabel(st.name, 16);
      const tVal = A.el('text', {
        x: cx, y: (y0 + layerH * 0.8).toFixed(1), fill: 'rgba(255,255,255,0.9)',
        'font-size': layerH < 36 ? 10 : 11, 'font-variant-numeric': 'tabular-nums',
        'text-anchor': 'middle', opacity: 0, style: 'text-shadow:0 1px 2px rgba(0,0,0,0.38)'
      }, g);
      tVal.textContent = `${fmtStage(st.val)} (${((st.val / topVal) * 100).toFixed(1)}%)`;

      const prevVal = idx === 0 ? st.val : Math.max(1e-6, stages[idx - 1].val);
      const stepConv = idx === 0 ? '100%' : ((st.val / prevVal) * 100).toFixed(1) + '%';
      const rLine = A.el('line', {
        x1: (cx + wTop / 2 + 6).toFixed(1),
        y1: (y0 + layerH / 2).toFixed(1),
        x2: (calloutX - 6).toFixed(1),
        y2: (y0 + layerH / 2).toFixed(1),
        stroke: 'var(--svg-grid-strong)', 'stroke-dasharray': '3 3', opacity: 0
      }, g);
      const rTxt = A.el('text', {
        x: calloutX.toFixed(1), y: (y0 + layerH / 2 + 4).toFixed(1),
        fill: 'var(--svg-ink-2)', 'font-size': 11, 'font-weight': 600,
        'font-variant-numeric': 'tabular-nums', opacity: 0
      }, g);
      rTxt.textContent = idx === 0 ? '基准 100%' : `步进 ${stepConv}`;

      A.bindTip(g, () => ({
        title: st.name,
        color: st.col.solid,
        rows: [
          ['数量', fmtStage(st.val)],
          ['总占比', ((st.val / topVal) * 100).toFixed(1) + '%'],
          ['较上一步转化', stepConv]
        ]
      }));

      return { poly, tName, tVal, rLine, rTxt, wTop, wBot, y0, delay: idx * 0.21, dur: 0.68 };
    });

    const maxFnDur = rows[rows.length - 1].delay + rows[rows.length - 1].dur;

    function render() {
      let any = false;
      rows.forEach(r => {
        const p = Math.min(1, Math.max(0, (elapsed - r.delay) / r.dur));
        const e = 1 - Math.pow(1 - p, 3);
        const curH = layerH * e;
        const curBotW = r.wTop + (r.wBot - r.wTop) * e;
        const pts = [
          `${(cx - r.wTop / 2).toFixed(1)},${r.y0.toFixed(1)}`,
          `${(cx + r.wTop / 2).toFixed(1)},${r.y0.toFixed(1)}`,
          `${(cx + curBotW / 2).toFixed(1)},${(r.y0 + curH).toFixed(1)}`,
          `${(cx - curBotW / 2).toFixed(1)},${(r.y0 + curH).toFixed(1)}`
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
      if (!any) {
        playing = false;
        playBtn.setPlaying(false);
      }
      return any;
    }

    playBtn.onclick = () => {
      if (!playing) {
        if (elapsed >= maxFnDur) elapsed = 0;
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

    render();

    return {
      isActive: () => playing,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        if (!playing) return false;
        elapsed += dt;
        return render();
      },
      restart: () => {
        elapsed = 0;
        playing = !reduced;
        userPaused = false;
        playBtn.setPlaying(playing);
        render();
      }
    };
  }

  A.charts['funnel'] = { id: 'funnel', init };
})();
