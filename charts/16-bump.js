/* 16. Animated Bump / Slope Chart (Dynamic Time Windows + Clean Hover Isolation) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl, legendEl } = host;
    const models = data.models;
    const daily = data.daily;
    const n = data.n;
    const fmt = data.units.primaryFmt || A.fmtNum;

    if (n < 2 || !models.length) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Bump / Slope Chart');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 1240;
    const VH = (vb && vb.height) || 320;

    // Dynamically split n days into up to 5 balanced windows
    const winCount = Math.min(5, Math.max(2, n));
    const WIN = [];
    for (let wi = 0; wi < winCount; wi++) {
      const s = Math.floor((wi * n) / winCount);
      const e = Math.max(s + 1, Math.floor(((wi + 1) * n) / winCount));
      WIN.push({ label: `W${wi + 1} (D${s + 1}-${e})`, s, e });
    }

    const ranks = {};
    models.forEach(m => { ranks[m] = []; });
    WIN.forEach(w => {
      const sl = daily.slice(w.s, w.e);
      const items = models
        .map(m => ({ m, val: sl.reduce((a, d) => a + Number((d.models && d.models[m]) || 0), 0) }))
        .sort((a, b) => b.val - a.val);
      items.forEach((it, idx) => ranks[it.m].push({ rank: idx + 1, val: it.val }));
    });

    let bestClimb = { m: models[0], diff: -999 };
    models.forEach(m => {
      const diff = ranks[m][0].rank - ranks[m][WIN.length - 1].rank;
      if (diff > bestClimb.diff) bestClimb = { m, diff };
    });
    const sign = bestClimb.diff >= 0 ? `+${bestClimb.diff}` : String(bestClimb.diff);
    if (metricEl) metricEl.textContent = `${A.shortLabel(bestClimb.m.split(' ')[0], 10)} ${sign}`;
    if (subEl) subEl.textContent = `最大跃升：#${ranks[bestClimb.m][0].rank} → #${ranks[bestClimb.m][WIN.length - 1].rank}`;

    A.renderLegend(legendEl, models.map(m => ({ label: m, color: data.colors[m].solid })));

    const reduced = A.prefersReducedMotion();
    let rev = reduced ? 1 : 0;
    let playing = !reduced;
    let userPaused = false;

    ctrl.textContent = '';
    const playBtn = A.makePlayButton(playing);
    ctrl.appendChild(playBtn);
    ctrl.appendChild(A.hEl('span', { className: 'ctrl-note' }, `悬停或聚焦任意丝带可高亮完整 ${WIN.length} 期排位起伏`));

    A.addDefs(svg, 'bp');
    const pL = 138, pR = 152, pT = 36, pB = 38;
    const W = VW - pL - pR;
    const H = VH - pT - pB;
    const xAt = wi => pL + (wi / Math.max(1, WIN.length - 1)) * W;
    const yAt = r => (models.length <= 1 ? pT + H / 2 : pT + ((r - 1) / (models.length - 1)) * H);

    const gGrid = A.el('g', {}, svg);
    WIN.forEach((w, wi) => {
      const x = xAt(wi);
      A.el('line', {
        x1: x.toFixed(1), y1: pT - 10, x2: x.toFixed(1), y2: pT + H + 10,
        stroke: 'var(--svg-grid)', 'stroke-dasharray': '3 4'
      }, gGrid);
      A.el('text', {
        x: x.toFixed(1), y: pT + H + 28, fill: 'var(--svg-ink-3)',
        'font-size': 11.5, 'font-weight': 600, 'text-anchor': 'middle'
      }, gGrid).textContent = w.label;
    });
    for (let r = 1; r <= models.length; r++) {
      A.el('text', {
        x: 24, y: (yAt(r) + 4).toFixed(1), fill: 'var(--svg-axis)', 'font-size': 11, 'font-weight': 700
      }, gGrid).textContent = `#${r}`;
    }

    const cp = A.el('clipPath', { id: 'bp-cp' }, svg.querySelector('defs'));
    const cr = A.el('rect', { x: pL - 20, y: 0, width: 0, height: VH }, cp);
    const gRib = A.el('g', { 'clip-path': 'url(#bp-cp)' }, svg);
    const gEnd = A.el('g', {}, svg);

    let activeM = null;
    const items = [];

    function setHi(name) {
      activeM = name;
      items.forEach(it => {
        const op = !activeM || it.m === activeM ? '1' : '0.16';
        it.g.setAttribute('opacity', op);
        it.lLbl.setAttribute('opacity', rev > 0.05 ? op : '0');
        it.rLbl.setAttribute('opacity', rev > 0.85 ? op : '0');
      });
    }

    models.forEach(m => {
      const c = data.colors[m];
      const arr = ranks[m];
      let d = `M${xAt(0).toFixed(1)},${yAt(arr[0].rank).toFixed(1)}`;
      for (let i = 1; i < arr.length; i++) {
        const x0 = xAt(i - 1), y0 = yAt(arr[i - 1].rank);
        const x1 = xAt(i), y1 = yAt(arr[i].rank);
        const mx = (x0 + x1) / 2;
        d += ` C${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
      }
      const g = A.el('g', { style: 'cursor:pointer;transition:opacity 0.18s', tabindex: '0' }, gRib);
      A.el('path', { d, fill: 'none', stroke: c.solid, 'stroke-width': 11, 'stroke-opacity': 0.22, 'stroke-linecap': 'round' }, g);
      A.el('path', { d, fill: 'none', stroke: `url(#bp-g-${c.id})`, 'stroke-width': 4.8, 'stroke-linecap': 'round' }, g);
      arr.forEach((pt, wi) => {
        const cx0 = xAt(wi), cy0 = yAt(pt.rank);
        const dot = A.el('circle', {
          cx: cx0.toFixed(1), cy: cy0.toFixed(1), r: 7,
          fill: 'var(--svg-node-bg)', stroke: c.from, 'stroke-width': 3
        }, g);
        A.el('text', {
          x: cx0.toFixed(1), y: (cy0 + 3.5).toFixed(1), fill: 'var(--svg-ink-hi)',
          'font-size': 9.5, 'font-weight': 700, 'text-anchor': 'middle', 'pointer-events': 'none'
        }, g).textContent = pt.rank;
        A.bindTip(dot, () => ({
          title: `${m} · ${WIN[wi].label}`,
          color: c.solid,
          rows: [['窗口排名', `#${pt.rank}`], ['窗口总量', fmt(pt.val)]]
        }));
      });
      const lLbl = A.el('text', {
        x: pL - 16, y: (yAt(arr[0].rank) + 4).toFixed(1), fill: 'var(--svg-ink)',
        'font-size': 11.5, 'font-weight': 600, 'text-anchor': 'end', opacity: 0
      }, gEnd);
      lLbl.textContent = A.shortLabel(m.split(' ')[0], 10);
      const rLbl = A.el('text', {
        x: pL + W + 16, y: (yAt(arr[arr.length - 1].rank) + 4).toFixed(1), fill: 'var(--svg-ink-hi)',
        'font-size': 11.5, 'font-weight': 700, opacity: 0
      }, gEnd);
      rLbl.textContent = `#${arr[arr.length - 1].rank} ${A.shortLabel(m.split(' ')[0], 10)}`;

      g.addEventListener('pointerenter', () => setHi(m));
      g.addEventListener('focus', () => setHi(m));
      g.addEventListener('pointerleave', () => { setHi(null); A.hideTip(); });
      g.addEventListener('blur', () => { setHi(null); A.hideTip(); });
      items.push({ m, g, lLbl, rLbl });
    });

    function render() {
      const e = -(Math.cos(Math.PI * rev) - 1) / 2;
      cr.setAttribute('width', ((W + 40) * e).toFixed(1));
      if (!activeM) {
        items.forEach(it => {
          it.g.setAttribute('opacity', '1');
          it.lLbl.setAttribute('opacity', Math.min(1, rev * 4).toFixed(2));
          it.rLbl.setAttribute('opacity', rev > 0.8 ? ((rev - 0.8) / 0.2).toFixed(2) : '0');
        });
      }
    }

    playBtn.onclick = () => {
      if (!playing && rev >= 0.999) rev = 0;
      playing = !playing;
      userPaused = !playing;
      playBtn.setPlaying(playing);
      if (playing) rec.markRun();
      rec.wake();
    };

    render();

    return {
      isActive: () => playing,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        if (!playing) return false;
        rev = Math.min(1, rev + dt / 2.2);
        render();
        if (rev >= 1) {
          playing = false;
          playBtn.setPlaying(false);
        }
        return playing;
      },
      restart: () => {
        rev = 0;
        playing = !reduced;
        userPaused = false;
        playBtn.setPlaying(playing);
        setHi(null);
        render();
      }
    };
  }

  A.charts['bump'] = { id: 'bump', init };
})();
