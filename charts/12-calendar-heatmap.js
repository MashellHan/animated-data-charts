/* 12. Animated Calendar Heatmap (True ISO Weekday Alignment + WCAG Light/Dark Contrast) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl } = host;
    const daily = data.daily;
    const n = data.n;
    const fmtPrimary = data.units.primaryFmt || A.fmtNum;

    if (!n) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Calendar Heatmap');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 640;
    const VH = (vb && vb.height) || 320;

    const hasPr = data.totalPr > 0;
    const hasCom = data.totalCom > 0;
    let metric = 'tok';

    const getVal = d => {
      if (metric === 'pr') return (Number(d.wPr) || 0) + (Number(d.pPr) || 0);
      if (metric === 'com') return (Number(d.wC) || 0) + (Number(d.pC) || 0);
      const explicit = (Number(d.cache) || 0) + (Number(d.newTok) || 0);
      if (explicit > 0) return explicit;
      return data.models.reduce((s, m) => s + Number((d.models && d.models[m]) || 0), 0);
    };
    const fmtVal = v => (metric === 'tok' ? fmtPrimary(v) : A.fmtInt(v));

    const reduced = A.prefersReducedMotion();
    let playing = !reduced;
    let userPaused = false;
    let elapsed = reduced ? 99 : 0;

    ctrl.textContent = '';
    const playBtn = A.makePlayButton(playing);
    ctrl.appendChild(playBtn);

    const metricBtns = [];
    const addMetricBtn = (key, label) => {
      const b = A.hEl('button', {
        type: 'button',
        className: `sec-btn${key === metric ? ' active' : ''}`
      }, label);
      b.onclick = () => {
        metric = key;
        metricBtns.forEach(x => x.btn.classList.toggle('active', x.key === key));
        applyMetric();
        rec.markRun();
        rec.wake();
      };
      ctrl.appendChild(b);
      metricBtns.push({ key, btn: b });
    };
    addMetricBtn('tok', data.units.primary || 'Token');
    if (hasPr) addMetricBtn('pr', data.units.secondary || 'PR');
    if (hasCom) addMetricBtn('com', data.units.tertiary || 'Commit');

    // True calendar weekday alignment (Mon=0 .. Sun=6)
    const firstDow = A.parseIsoWeekdayMon0(daily[0].day);
    const startOffset = firstDow !== null ? firstDow : 0;
    const positions = daily.map((d, idx) => {
      const parsedDow = A.parseIsoWeekdayMon0(d.day);
      const slotIdx = startOffset + idx;
      const col = parsedDow !== null ? parsedDow : (slotIdx % 7);
      const row = Math.floor(slotIdx / 7);
      return { col, row };
    });
    const numWeeks = Math.max(1, ...positions.map(p => p.row + 1));

    const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const pL = 52, pR = 16, pT = 32, legH = 42;
    const gap = numWeeks > 6 ? 4 : 6;
    const cw = (VW - pL - pR - gap * 6) / 7;
    const ch = Math.min(36, Math.max(18, (VH - pT - legH - gap * (numWeeks - 1)) / numWeeks));

    const gGrid = A.el('g', {}, svg);
    const gCells = A.el('g', {}, svg);

    DOW.forEach((lbl, i) => {
      A.el('text', {
        x: (pL + i * (cw + gap) + cw / 2).toFixed(1),
        y: pT - 11,
        fill: 'var(--svg-ink-3)',
        'font-size': 11,
        'font-weight': 600,
        'text-anchor': 'middle'
      }, gGrid).textContent = lbl;
    });
    for (let w = 0; w < numWeeks; w++) {
      A.el('text', {
        x: pL - 10,
        y: (pT + w * (ch + gap) + ch / 2 + 4).toFixed(1),
        fill: 'var(--svg-axis)',
        'font-size': 11,
        'text-anchor': 'end'
      }, gGrid).textContent = `W${w + 1}`;
    }

    const showLabels = ch >= 26 && cw >= 54;
    const cells = daily.map((d, idx) => {
      const { col, row } = positions[idx];
      const x = pL + col * (cw + gap);
      const y = pT + row * (ch + gap);
      const g = A.el('g', { style: 'cursor:pointer', tabindex: '0' }, gCells);
      const rect = A.el('rect', {
        x: x.toFixed(1), y: y.toFixed(1), width: cw.toFixed(1), height: ch.toFixed(1), rx: 7,
        fill: 'var(--hm-tok-0)', stroke: 'var(--hm-cell-border, rgba(255,255,255,0.14))', 'stroke-width': 1, opacity: 0
      }, g);
      const dTxt = A.el('text', {
        x: (x + 7).toFixed(1), y: (y + 13).toFixed(1),
        fill: 'var(--hm-ink-low)', 'font-size': 9.5, 'font-weight': 600, opacity: 0, 'pointer-events': 'none'
      }, g);
      if (showLabels) dTxt.textContent = A.shortDay(d.day);
      const vTxt = A.el('text', {
        x: (x + cw - 7).toFixed(1), y: (y + ch - 6).toFixed(1),
        fill: 'var(--hm-ink-low)', 'font-size': 10.5, 'font-weight': 700, 'text-anchor': 'end',
        'font-variant-numeric': 'tabular-nums', opacity: 0, 'pointer-events': 'none'
      }, g);

      A.bindTip(g, () => {
        const rows = [[data.units.primary || 'Token', fmtPrimary((Number(d.cache) || 0) + (Number(d.newTok) || 0) || data.models.reduce((s, m) => s + Number((d.models && d.models[m]) || 0), 0))]];
        if (hasPr) rows.push([data.units.secondary || 'PR', A.fmtInt((Number(d.wPr) || 0) + (Number(d.pPr) || 0))]);
        if (hasCom) rows.push([data.units.tertiary || 'Commit', A.fmtInt((Number(d.wC) || 0) + (Number(d.pC) || 0))]);
        return { title: `日期 ${d.day} (${DOW[col]})`, color: '#6c9bf2', rows };
      });
      return { d, idx, col, row, x, y, rect, dTxt, vTxt, targetColor: 'var(--hm-tok-0)', level: 0 };
    });

    const ramps = {
      tok: ['var(--hm-tok-0)', 'var(--hm-tok-1)', 'var(--hm-tok-2)', 'var(--hm-tok-3)', 'var(--hm-tok-4)'],
      pr:  ['var(--hm-pr-0)',  'var(--hm-pr-1)',  'var(--hm-pr-2)',  'var(--hm-pr-3)',  'var(--hm-pr-4)'],
      com: ['var(--hm-com-0)', 'var(--hm-com-1)', 'var(--hm-com-2)', 'var(--hm-com-3)', 'var(--hm-com-4)']
    };

    const legY = VH - 14;
    A.el('text', { x: pL, y: legY, fill: 'var(--svg-axis)', 'font-size': 10.5 }, svg).textContent = '低强度';
    const legRects = Array.from({ length: 5 }, (_, i) =>
      A.el('rect', { x: pL + 44 + i * 24, y: legY - 10, width: 18, height: 12, rx: 4, fill: ramps.tok[i] }, svg)
    );
    A.el('text', { x: pL + 170, y: legY, fill: 'var(--svg-axis)', 'font-size': 10.5 }, svg).textContent = '高强度';

    const maxHmDur = ((numWeeks - 1) * 4 + 6) * 0.045 + 0.42;

    function applyMetric() {
      const vals = daily.map(getVal);
      const maxV = Math.max(...vals, 1e-6);
      const peakIdx = vals.indexOf(maxV);
      if (metricEl) metricEl.textContent = fmtVal(maxV);
      if (subEl) subEl.textContent = `单日峰值 (${A.shortDay(daily[peakIdx].day)}) · ${metric.toUpperCase()}`;

      ramps[metric].forEach((c, i) => legRects[i].setAttribute('fill', c));
      cells.forEach((c, i) => {
        const ratio = vals[i] / maxV;
        const lvl = Math.min(4, Math.floor(ratio * 5));
        c.level = lvl;
        c.targetColor = ramps[metric][lvl];
        const inkVar = lvl <= 1 ? 'var(--hm-ink-low)' : 'var(--hm-ink-high)';
        const subInkVar = lvl <= 1 ? 'var(--hm-ink-low-sub)' : 'var(--hm-ink-high-sub)';
        c.dTxt.setAttribute('fill', subInkVar);
        c.vTxt.setAttribute('fill', inkVar);
        if (showLabels) c.vTxt.textContent = fmtVal(vals[i]);
      });

      elapsed = reduced ? maxHmDur : 0;
      playing = !reduced;
      userPaused = false;
      playBtn.setPlaying(playing);
      render();
    }

    function render() {
      let any = false;
      cells.forEach(c => {
        const delay = (c.row * 4 + c.col) * 0.045;
        const p = Math.min(1, Math.max(0, (elapsed - delay) / 0.42));
        const e = 1 - Math.pow(1 - p, 3);
        const sc = 0.72 + 0.28 * e;
        const cx = c.x + cw / 2;
        const cy = c.y + ch / 2;
        c.rect.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${sc.toFixed(3)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`);
        c.rect.setAttribute('fill', c.targetColor);
        c.rect.setAttribute('opacity', e.toFixed(2));
        c.dTxt.setAttribute('opacity', e.toFixed(2));
        c.vTxt.setAttribute('opacity', e.toFixed(2));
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
        if (elapsed >= maxHmDur) elapsed = 0;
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

    applyMetric();

    return {
      isActive: () => playing,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        if (!playing) return false;
        elapsed += dt;
        return render();
      },
      restart: () => applyMetric()
    };
  }

  A.charts['calendar-heatmap'] = { id: 'calendar-heatmap', init };
})();
