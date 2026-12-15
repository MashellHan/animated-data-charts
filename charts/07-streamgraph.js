/* 07. Streamgraph (Silhouette Centered Ribbons + 2.5s Continuous Sub-Pixel Reveal) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl } = host;
    const models = data.models;
    const daily = data.daily;
    const n = data.n;
    const fmt = data.units.primaryFmt || A.fmtNum;
    const unitName = opts.unitLabel || data.units.primary || 'Token';

    if (n < 2 || !models.length) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Streamgraph');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 640;
    const VH = (vb && vb.height) || 320;

    const reduced = A.prefersReducedMotion();
    let playing = !reduced;
    let userPaused = false;
    let rev = reduced ? 1 : 0;
    let hov = false;

    ctrl.textContent = '';
    const btn = A.makePlayButton(playing);
    ctrl.appendChild(btn);
    ctrl.appendChild(A.hEl('span', { className: 'ctrl-note' }, '滑动指针逐日扫描各系列波动'));

    btn.onclick = () => {
      if (!playing && rev >= 0.999) rev = 0;
      playing = !playing;
      userPaused = !playing;
      btn.setPlaying(playing);
      if (playing) rec.markRun();
      rec.wake();
    };

    const defs = A.addDefs(svg, 'st');
    const pL = 16, pR = 16, pT = 18, pB = 34;
    const W = VW - pL - pR;
    const H = VH - pT - pB;

    const tots = daily.map(d => models.reduce((s, m) => s + Number((d.models && d.models[m]) || 0), 0));
    const maxD = Math.max(1e-6, ...tots);
    const xAt = i => pL + (i / (n - 1)) * W;
    const sy = H / (maxD * 1.14);
    const midY = pT + H / 2;

    const bands = models.map(m => ({ m, col: data.colors[m], top: [], bot: [] }));
    for (let i = 0; i < n; i++) {
      let c = midY - (tots[i] * sy) / 2;
      models.forEach((m, mi) => {
        const h = Number((daily[i].models && daily[i].models[m]) || 0) * sy;
        bands[mi].top.push([xAt(i), c]);
        bands[mi].bot.push([xAt(i), c + h]);
        c += h;
      });
    }

    function spath(pts) {
      let d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        d += ` C ${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)}`
          + ` ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)}`
          + ` ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
      }
      return d;
    }

    A.sampleTickIndices(n, 5).forEach(i => {
      const x = xAt(i);
      A.el('line', { x1: x.toFixed(1), y1: pT, x2: x.toFixed(1), y2: pT + H, stroke: 'var(--svg-grid)' }, svg);
      A.el('text', {
        x: x.toFixed(1), y: pT + H + 18, fill: 'var(--svg-axis)', 'font-size': 10.5, 'text-anchor': 'middle'
      }, svg).textContent = A.shortDay(daily[i].day);
    });

    const cp = A.el('clipPath', { id: 'st-cp' }, defs);
    const cr = A.el('rect', { x: pL, y: 0, width: 0, height: VH }, cp);
    const bG = A.el('g', { 'clip-path': 'url(#st-cp)' }, svg);
    bands.forEach(b => {
      const rb = [...b.bot].reverse();
      const d = spath(b.top) + ` L ${rb[0][0].toFixed(1)},${rb[0][1].toFixed(1)}` + spath(rb).replace(/^M [^ ]+/, '') + ' Z';
      A.el('path', {
        d, fill: `url(#st-g-${b.col.id})`, 'fill-opacity': 0.92,
        stroke: 'rgba(255,255,255,0.16)', 'stroke-width': 0.7
      }, bG);
    });

    const sLine = A.el('line', { x1: pL, y1: pT - 4, x2: pL, y2: pT + H + 4, stroke: 'var(--svg-scan)', 'stroke-width': 1.5 }, svg);
    const sDot = A.el('circle', { cx: pL, cy: pT - 4, r: 4, fill: '#fff', stroke: '#6c9bf2', 'stroke-width': 2 }, svg);
    const ov = A.el('rect', { x: pL, y: pT, width: W, height: H, fill: 'transparent', style: 'cursor:crosshair' }, svg);

    function upd(posF, evt) {
      const cl = Math.max(0, Math.min(n - 1, posF));
      const x = pL + (cl / (n - 1)) * W;
      sLine.setAttribute('x1', x.toFixed(2));
      sLine.setAttribute('x2', x.toFixed(2));
      sDot.setAttribute('cx', x.toFixed(2));

      const i0 = Math.floor(cl);
      const i1 = Math.min(n - 1, i0 + 1);
      const fr = cl - i0;
      const itok = tots[i0] + (tots[i1] - tots[i0]) * fr;
      const d = daily[Math.round(cl)];
      if (metricEl) metricEl.textContent = fmt(itok);
      if (subEl) {
        const extra = (d.wPr !== undefined || d.pPr !== undefined)
          ? ` · ${(Number(d.wPr) || 0) + (Number(d.pPr) || 0)} ${data.units.secondary || 'PR'}`
          : '';
        subEl.textContent = `${A.shortDay(d.day)} 当日总 ${unitName}${extra}`;
      }
      if (evt) {
        A.showTip(
          evt,
          `日期 ${d.day}`,
          '#6c9bf2',
          models
            .map(m => [m, Number((d.models && d.models[m]) || 0)])
            .sort((a, b) => b[1] - a[1])
            .map(([m, v]) => [m, fmt(v)])
        );
      }
    }

    const onPointer = e => {
      hov = true;
      const r = svg.getBoundingClientRect();
      if (r.width <= 0) return;
      const svgX = ((e.clientX - r.left) / r.width) * VW;
      upd(((svgX - pL) / W) * (n - 1), e);
    };
    ov.addEventListener('pointermove', onPointer);
    ov.addEventListener('pointerdown', onPointer);
    ov.addEventListener('pointerleave', () => { hov = false; A.hideTip(); });

    function renderRev() {
      const e = -(Math.cos(Math.PI * rev) - 1) / 2;
      cr.setAttribute('width', (W * e + 1).toFixed(2));
      if (!hov) upd(e * (n - 1), null);
    }

    renderRev();

    return {
      isActive: () => playing,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        if (!playing) return false;
        rev = Math.min(1, rev + dt / 2.5);
        if (rev >= 1) {
          playing = false;
          btn.setPlaying(false);
        }
        renderRev();
        return playing;
      },
      restart: () => {
        rev = 0;
        playing = true;
        userPaused = false;
        btn.setPlaying(true);
        renderRev();
      }
    };
  }

  A.charts['streamgraph'] = { id: 'streamgraph', init };
})();
