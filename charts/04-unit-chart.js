/* 04. Unit Chart (Spring-Overshoot Launch + Dynamic Multi-Formation Re-layout) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl } = host;
    const repos = data.repos;
    if (!repos.length) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Unit Chart');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 1240;
    const VH = (vb && vb.height) || 320;
    const isWide = VW >= 900;

    const unitLabel = opts.unitLabel || data.units.secondary || 'PR';
    const totPr = repos.reduce((s, r) => s + (Number(r.prs) || 0), 0);
    // Adaptive unit size so total blocks stay crisp (~160..320 blocks) and never overflow SVG
    const rawUnit = opts.unitSize || Math.max(1, Math.round(totPr / (isWide ? 280 : 240)));
    const UNIT = rawUnit <= 1 ? 1 : rawUnit <= 2 ? 2 : rawUnit <= 5 ? 5 : Math.ceil(rawUnit / 5) * 5;

    const groups = repos.map((r, i) => ({
      name: r.name,
      cat: r.category || 'default',
      prs: Number(r.prs) || 0,
      blocks: Math.max(1, Math.round((Number(r.prs) || 0) / UNIT)),
      col: A.PALETTE[i % A.PALETTE.length]
    }));
    const totB = groups.reduce((s, g) => s + g.blocks, 0);

    // Distinct categories discovered dynamically
    const categories = Array.from(new Set(groups.map(g => g.cat)));
    const catTitle = c => (c === 'personal' ? 'Personal 个人' : c === 'work' ? 'Enterprise 工作' : c);

    const reduced = A.prefersReducedMotion();
    let mode = 'byRepo';
    let elapsed = reduced ? 9999 : 0;
    let playing = !reduced;
    let userPaused = false;

    ctrl.textContent = '';
    const playBtn = A.makePlayButton(playing);
    const bRepo = A.hEl('button', { type: 'button', className: 'sec-btn active' }, '按分组');
    const bCat = A.hEl('button', { type: 'button', className: 'sec-btn' }, categories.length > 1 ? '按类别对比' : '聚合视图');
    const bWave = A.hEl('button', { type: 'button', className: 'sec-btn' }, '波浪矩阵');
    ctrl.appendChild(playBtn);
    ctrl.appendChild(bRepo);
    ctrl.appendChild(bCat);
    ctrl.appendChild(bWave);

    A.addDefs(svg, 'un');
    const lG = A.el('g', {}, svg);
    const bG = A.el('g', {}, svg);

    const cellSz = isWide ? 10 : 8.5;
    const cellStep = isWide ? 13 : 11.2;

    const units = [];
    let gi0 = 0;
    groups.forEach((g, gi) => {
      for (let k = 0; k < g.blocks; k++) {
        const rect = A.el('rect', {
          width: cellSz, height: cellSz, rx: 2.8,
          fill: `url(#un-dg-${g.col.id})`, stroke: 'rgba(255,255,255,0.2)', 'stroke-width': 0.5,
          opacity: 0, style: 'cursor:pointer'
        }, bG);
        A.bindTip(rect, () => ({
          title: g.name,
          color: g.col.solid,
          rows: [
            ['归属', catTitle(g.cat)],
            [`总计 ${unitLabel}`, A.fmtInt(g.prs)],
            ['每格', `${UNIT} ${unitLabel}`]
          ]
        }));
        units.push({ rect, g, gi, idx: gi0++, x: VW / 2, y: VH + 20, sx: VW / 2, sy: VH + 20, tx: 0, ty: 0, delay: 0, dur: 0.72 });
      }
    });

    function computeLayout(m, scatter) {
      mode = m;
      lG.textContent = '';
      elapsed = reduced ? 9999 : 0;

      if (m === 'byRepo') {
        const labelW = isWide ? 190 : 140;
        const rightPad = 56;
        const cols = Math.max(8, Math.floor((VW - labelW - rightPad) / cellStep));
        const totalRows = groups.reduce((s, g) => s + Math.max(1, Math.ceil(g.blocks / cols)), 0);
        const rowGapExtra = Math.max(6, Math.min(16, (VH - 24 - totalRows * cellStep) / Math.max(1, groups.length)));
        const stepY = Math.min(cellStep, (VH - 24 - groups.length * 6) / Math.max(1, totalRows));

        let cy = 18;
        groups.forEach((g, gi) => {
          A.el('text', {
            x: 12, y: cy + cellSz * 0.85, fill: 'var(--svg-ink)', 'font-size': 12, 'font-weight': 600
          }, lG).textContent = A.shortLabel(g.name, isWide ? 22 : 16);
          A.el('text', {
            x: VW - 14, y: cy + cellSz * 0.85, fill: 'var(--svg-ink-3)',
            'font-size': 11.5, 'font-weight': 600, 'text-anchor': 'end', 'font-variant-numeric': 'tabular-nums'
          }, lG).textContent = `${A.fmtInt(g.prs)}`;
          const list = units.filter(u => u.gi === gi);
          list.forEach((u, i) => {
            u.tx = labelW + (i % cols) * cellStep;
            u.ty = cy + Math.floor(i / cols) * stepY;
          });
          cy += Math.max(1, Math.ceil(list.length / cols)) * stepY + rowGapExtra;
        });
      } else if (m === 'byCat') {
        const colW = (VW - 36) / Math.max(1, categories.length);
        categories.forEach((catKey, ci) => {
          const x0 = 18 + ci * colW;
          const cols = Math.max(6, Math.floor((colW - 22) / cellStep));
          const list = units.filter(u => u.g.cat === catKey);
          const sumVal = groups.filter(g => g.cat === catKey).reduce((s, g) => s + g.prs, 0);
          A.el('text', {
            x: x0, y: 22, fill: 'var(--svg-ink-hi)', 'font-size': 13, 'font-weight': 700
          }, lG).textContent = `${catTitle(catKey)} · ${A.fmtInt(sumVal)} ${unitLabel}`;
          const rowsNeeded = Math.max(1, Math.ceil(list.length / cols));
          const stepY = Math.min(cellStep + 2, (VH - 54) / rowsNeeded);
          list.forEach((u, i) => {
            u.tx = x0 + (i % cols) * cellStep;
            u.ty = 40 + Math.floor(i / cols) * stepY;
          });
        });
      } else {
        const waveCols = isWide ? 60 : 42;
        const stepX = (VW - 36) / waveCols;
        const waveRows = Math.max(1, Math.ceil(units.length / waveCols));
        const stepY = Math.min(26, (VH - 64) / waveRows);
        A.el('text', {
          x: 18, y: 22, fill: 'var(--svg-ink-hi)', 'font-size': 13, 'font-weight': 700
        }, lG).textContent = `全部 ${A.fmtInt(totPr)} ${unitLabel} · 动态波浪矩阵`;
        units.forEach((u, i) => {
          u.tx = 18 + (i % waveCols) * stepX;
          u.ty = 46 + Math.floor(i / waveCols) * stepY;
        });
      }

      units.forEach((u, i) => {
        if (scatter) {
          const a = (i / Math.max(1, totB)) * Math.PI;
          u.sx = VW / 2 + Math.cos(a) * (VW * 0.35);
          u.sy = VH + 20;
          u.delay = i * (0.9 / Math.max(1, totB));
          u.dur = 0.72;
        } else {
          u.sx = u.x;
          u.sy = u.y;
          u.delay = (i % 38) * 0.012;
          u.dur = 0.9;
        }
      });
    }

    const setActiveBtn = target => {
      [bRepo, bCat, bWave].forEach(b => b.classList.toggle('active', b === target));
    };

    const restartMode = (m, scatter) => {
      playing = !reduced;
      userPaused = false;
      playBtn.setPlaying(playing);
      computeLayout(m, scatter);
      render(performance.now());
      rec.markRun();
      rec.wake();
    };

    playBtn.onclick = () => {
      const maxEnd = units.reduce((m, u) => Math.max(m, u.delay + u.dur), 0);
      if (!playing) {
        if (mode !== 'wave' && elapsed >= maxEnd) {
          restartMode(mode, true);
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
    bRepo.onclick = () => { setActiveBtn(bRepo); restartMode('byRepo', false); };
    bCat.onclick = () => { setActiveBtn(bCat); restartMode('byCat', false); };
    bWave.onclick = () => { setActiveBtn(bWave); restartMode('wave', false); };

    const eBack = x => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);

    function render(ts) {
      let landed = 0;
      let allDone = true;
      const waveCols = isWide ? 60 : 42;
      units.forEach(u => {
        const loc = elapsed - u.delay;
        if (loc <= 0) {
          u.rect.setAttribute('opacity', '0');
          allDone = false;
          return;
        }
        const p = Math.min(1, loc / u.dur);
        const e = eBack(p);
        if (p < 1) allDone = false;
        const wy = (mode === 'wave' && p >= 1 && !reduced)
          ? Math.sin(ts * 0.0032 + (u.idx % waveCols) * 0.28) * 5
          : 0;
        u.x = u.sx + (u.tx - u.sx) * e;
        u.y = u.sy + (u.ty - u.sy) * e + wy;
        u.rect.setAttribute('x', u.x.toFixed(1));
        u.rect.setAttribute('y', u.y.toFixed(1));
        u.rect.setAttribute('opacity', Math.min(1, p * 2.5).toFixed(2));
        if (p > 0.35) landed++;
      });
      if (metricEl) metricEl.textContent = `${A.fmtInt(Math.round((landed / Math.max(1, totB)) * totPr))} ${unitLabel}s`;
      if (subEl) subEl.textContent = `每格 = ${UNIT} ${unitLabel} · ${landed}/${totB} 单元`;
      if (allDone && mode !== 'wave') {
        playing = false;
        playBtn.setPlaying(false);
      }
      return playing;
    }

    computeLayout('byRepo', true);
    render(performance.now());

    return {
      isActive: () => playing,
      isUserPaused: () => userPaused,
      tick: (ts, dt) => {
        if (!playing) return false;
        elapsed += dt;
        return render(ts);
      },
      restart: () => restartMode(mode, true)
    };
  }

  A.charts['unit-chart'] = { id: 'unit-chart', init };
})();
