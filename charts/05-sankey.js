/* 05. Sankey Diagram (5-Stage Left->Mid->Right Cascade + Luminous Flow Particles) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl, legendEl } = host;
    const models = data.models;
    const cum = data.cum;
    const n = data.n;
    const fmt = data.units.primaryFmt || A.fmtNum;

    if (!n || !models.length || data.totalTok <= 0) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Sankey Diagram');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 1240;
    const VH = (vb && vb.height) || 350;

    const totTok = data.totalTok;
    const totCache = data.totalCache;
    const totNew = Math.max(0, totTok - totCache);
    const cRatio = totTok > 0 ? totCache / totTok : 0.5;
    const nRatio = 1 - cRatio;

    if (metricEl) metricEl.textContent = fmt(totTok);
    if (subEl) subEl.textContent = `缓存命中率 ${(cRatio * 100).toFixed(1)}% · 左→中→右接力流向`;

    const reduced = A.prefersReducedMotion();
    let playing = !reduced;
    let userPaused = false;
    let elapsed = reduced ? 4.0 : 0;

    ctrl.textContent = '';
    const playBtn = A.makePlayButton(playing);
    ctrl.appendChild(playBtn);
    ctrl.appendChild(A.hEl('span', { className: 'ctrl-note' }, '源节点 → 第一级流带 → 中列分流 → 第二级流带 → 各模型去向'));

    playBtn.onclick = () => {
      playing = !playing;
      userPaused = !playing;
      playBtn.setPlaying(playing);
      if (playing) rec.markRun();
      rec.wake();
    };

    const defs = A.addDefs(svg, 'sk');
    const lastModels = cum[n - 1].models;
    const rModels = models
      .map(m => ({
        name: m,
        val: Number(lastModels[m]) || 0,
        cacheVal: Number(data.modelCache[m]) || 0,
        newVal: Number(data.modelNew[m]) || 0,
        color: data.colors[m]
      }))
      .filter(m => m.val > 0)
      .sort((a, b) => b.val - a.val);

    A.renderLegend(legendEl, [
      { label: '缓存读取 Cache', color: A.PALETTE[1].solid },
      { label: '新增生成 New', color: A.PALETTE[0].solid },
      ...rModels.slice(0, 4).map(m => ({ label: m.name, color: m.color.solid }))
    ]);

    const topY = 18;
    const totH = VH - 38;
    const colX = [Math.round(VW * 0.038), Math.round(VW * 0.395), Math.round(VW * 0.774)];
    const nw = 18;

    const n0 = { x: colX[0], y: topY, h: totH, val: totTok, name: `${n} 天总算力`, color: A.PALETTE[2] };
    const midGap = 16;
    const hC = Math.max(24, (totH - midGap) * cRatio);
    const hN = Math.max(24, totH - midGap - hC);
    const mids = [
      { x: colX[1], y: topY, h: hC, val: totCache, name: '缓存读取 Cache', color: A.PALETTE[1] },
      { x: colX[1], y: topY + hC + midGap, h: hN, val: totNew, name: '新增生成 New', color: A.PALETTE[0] }
    ];

    const rGap = Math.min(10, Math.max(4, 60 / Math.max(1, rModels.length)));
    const av2 = Math.max(40, totH - rGap * Math.max(0, rModels.length - 1));
    const sumR = Math.max(1e-9, rModels.reduce((s, m) => s + m.val, 0));
    let cy2 = topY;
    const rights = rModels.map(m => {
      const h = Math.max(10, (m.val / sumR) * av2);
      const o = { x: colX[2], y: cy2, h, val: m.val, cacheVal: m.cacheVal, newVal: m.newVal, name: m.name, color: m.color };
      cy2 += h + rGap;
      return o;
    });

    const cp1 = A.el('clipPath', { id: 'sk-c1' }, defs);
    const cr1 = A.el('rect', { x: colX[0] + nw, y: 0, width: 0, height: VH }, cp1);
    const cp2 = A.el('clipPath', { id: 'sk-c2' }, defs);
    const cr2 = A.el('rect', { x: colX[1] + nw, y: 0, width: 0, height: VH }, cp2);
    const lg1 = A.el('g', { 'clip-path': 'url(#sk-c1)' }, svg);
    const lg2 = A.el('g', { 'clip-path': 'url(#sk-c2)' }, svg);
    const pG = A.el('g', { 'pointer-events': 'none' }, svg);
    const nG = A.el('g', {}, svg);

    const allP = [];
    const parts = [];
    const cubic = (a, b, c, d, u) => {
      const m = 1 - u;
      return m * m * m * a + 3 * m * m * u * b + 3 * m * u * u * c + u * u * u * d;
    };

    let li = 0;
    function addLink(st, src, sy0, sh, dst, dy0, dh, val, la, lb, ca, cb) {
      if (val <= 0 || sh <= 0.1 || dh <= 0.1) return;
      const gid = `sk-lg-${li++}`;
      const g = A.el('linearGradient', { id: gid, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
      A.el('stop', { offset: '0%', 'stop-color': ca.from, 'stop-opacity': '0.56' }, g);
      A.el('stop', { offset: '100%', 'stop-color': cb.from, 'stop-opacity': '0.46' }, g);
      const x0 = src.x + nw;
      const x1 = dst.x;
      const mx = (x0 + x1) / 2;
      const d = `M ${x0} ${sy0} C ${mx} ${sy0},${mx} ${dy0},${x1} ${dy0} L ${x1} ${dy0 + dh} C ${mx} ${dy0 + dh},${mx} ${sy0 + sh},${x0} ${sy0 + sh} Z`;
      const p = A.el('path', {
        d, fill: `url(#${gid})`,
        style: 'cursor:pointer;transition:opacity 0.2s',
        tabindex: '0'
      }, st === 1 ? lg1 : lg2);

      const highlight = () => allP.forEach(x => { x.style.opacity = x === p ? '1' : '0.16'; });
      const clearHi = () => allP.forEach(x => { x.style.opacity = '0.92'; });
      p.addEventListener('pointerenter', highlight);
      p.addEventListener('focus', highlight);
      p.addEventListener('pointerleave', clearHi);
      p.addEventListener('blur', clearHi);
      A.bindTip(p, () => ({
        title: `${la} → ${lb}`,
        color: cb.solid,
        rows: [
          ['流量', fmt(val)],
          ['占总流量', ((val / totTok) * 100).toFixed(1) + '%']
        ]
      }));
      allP.push(p);

      const cnt = Math.max(1, Math.min(9, Math.round((val / totTok) * 26)));
      for (let k = 0; k < cnt; k++) {
        const lane = (k + 0.5) / cnt;
        const r = Math.max(2, Math.min(3.6, Math.min(sh, dh) * 0.16));
        const dot = A.el('circle', { r: r.toFixed(1), fill: '#fff', 'fill-opacity': '0', filter: 'url(#sk-glow)' }, pG);
        parts.push({
          st, dot, x0, x1, mx,
          sy: sy0 + sh * (0.15 + 0.7 * lane),
          dy: dy0 + dh * (0.15 + 0.7 * lane),
          u: (k / cnt + li * 0.11) % 1,
          sp: 0.23 + (k % 3) * 0.05
        });
      }
    }

    let sy = n0.y;
    mids.forEach(mn => {
      const sh = (mn.val / n0.val) * n0.h;
      addLink(1, n0, sy, sh, mn, mn.y, mn.h, mn.val, n0.name, mn.name, n0.color, mn.color);
      sy += sh;
    });

    const sumMCache = Math.max(1e-9, rights.reduce((s, rn) => s + rn.cacheVal, 0));
    const sumMNew = Math.max(1e-9, rights.reduce((s, rn) => s + rn.newVal, 0));
    const mOff = [mids[0].y, mids[1].y];
    rights.forEach(rn => {
      const chs = (rn.cacheVal / sumMCache) * mids[0].h;
      const nhs = (rn.newVal / sumMNew) * mids[1].h;
      const rCRatio = rn.val > 0 ? rn.cacheVal / rn.val : cRatio;
      const chd = rn.h * rCRatio;
      const nhd = rn.h - chd;
      addLink(2, mids[0], mOff[0], chs, rn, rn.y, chd, rn.cacheVal, mids[0].name, rn.name, mids[0].color, rn.color);
      addLink(2, mids[1], mOff[1], nhs, rn, rn.y + chd, nhd, rn.newVal, mids[1].name, rn.name, mids[1].color, rn.color);
      mOff[0] += chs;
      mOff[1] += nhs;
    });

    const nAnims = [];
    const rightSpace = VW - (colX[2] + nw + 12);
    const maxRightChars = Math.max(10, Math.floor(rightSpace / 8.2));

    function mkNode(nObj, align, sSec, dSec) {
      const g = A.el('g', {}, nG);
      const rect = A.el('rect', {
        x: nObj.x, y: nObj.y, width: nw, height: 0, rx: 5,
        fill: `url(#sk-vg-${nObj.color.id})`, stroke: 'rgba(255,255,255,0.28)', opacity: 0
      }, g);
      const lG = A.el('g', { opacity: 0 }, g);
      const ty = nObj.y + nObj.h / 2 + 4;
      if (align === 'mid') {
        A.el('text', { x: nObj.x + nw + 10, y: ty - 6, fill: 'var(--svg-ink-hi)', 'font-size': 13, 'font-weight': 700 }, lG).textContent = nObj.name;
        A.el('text', { x: nObj.x + nw + 10, y: ty + 11, fill: 'var(--svg-ink-3)', 'font-size': 12 }, lG).textContent = fmt(nObj.val);
      } else if (align === 'right') {
        const valStr = fmt(nObj.val);
        const nameStr = A.shortLabel(nObj.name, Math.max(6, maxRightChars - valStr.length - 2));
        A.el('text', { x: nObj.x + nw + 10, y: ty, fill: 'var(--svg-ink)', 'font-size': 12.5, 'font-weight': 600 }, lG).textContent = `${nameStr}  ${valStr}`;
      } else {
        A.el('text', { x: nObj.x + nw + 10, y: nObj.y + 20, fill: 'var(--svg-ink-hi)', 'font-size': 13.5, 'font-weight': 700 }, lG).textContent = nObj.name;
        A.el('text', { x: nObj.x + nw + 10, y: nObj.y + 39, fill: 'var(--svg-ink-2)', 'font-size': 12.5 }, lG).textContent = fmt(nObj.val);
      }
      nAnims.push({ rect, lG, fullH: nObj.h, sSec, dSec });
    }

    mkNode(n0, 'left', 0, 0.46);
    mids.forEach((mn, i) => mkNode(mn, 'mid', 1.1 + i * 0.11, 0.42));
    rights.forEach((rn, i) => mkNode(rn, 'right', 2.2 + i * 0.075, 0.38));

    const sp1 = colX[1] - (colX[0] + nw);
    const sp2 = colX[2] - (colX[1] + nw);
    const eOut = x => 1 - Math.pow(1 - x, 3);
    const eSine = x => -(Math.cos(Math.PI * x) - 1) / 2;

    function render(dt) {
      nAnims.forEach(a => {
        const p = Math.min(1, Math.max(0, (elapsed - a.sSec) / a.dSec));
        a.rect.setAttribute('height', (a.fullH * eOut(p)).toFixed(1));
        a.rect.setAttribute('opacity', p > 0 ? Math.min(1, p * 2.2).toFixed(2) : '0');
        a.lG.setAttribute('opacity', p > 0.35 ? ((p - 0.35) / 0.65).toFixed(2) : '0');
      });
      const p1 = Math.min(1, Math.max(0, (elapsed - 0.35) / 0.9));
      const p2 = Math.min(1, Math.max(0, (elapsed - 1.45) / 0.9));
      cr1.setAttribute('width', (sp1 * eSine(p1)).toFixed(1));
      cr2.setAttribute('width', (sp2 * eSine(p2)).toFixed(1));

      parts.forEach(pt => {
        const rdy = pt.st === 1 ? p1 : p2;
        if (rdy < 0.85 || reduced) {
          pt.dot.setAttribute('fill-opacity', '0');
          return;
        }
        pt.u = (pt.u + dt * pt.sp) % 1;
        const x = cubic(pt.x0, pt.mx, pt.mx, pt.x1, pt.u);
        const y = cubic(pt.sy, pt.sy, pt.dy, pt.dy, pt.u);
        pt.dot.setAttribute('cx', x.toFixed(1));
        pt.dot.setAttribute('cy', y.toFixed(1));
        pt.dot.setAttribute('fill-opacity', (0.88 * Math.sin(pt.u * Math.PI) * Math.min(1, (rdy - 0.85) / 0.15)).toFixed(2));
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
        playing = !reduced;
        userPaused = false;
        playBtn.setPlaying(playing);
        allP.forEach(x => { x.style.opacity = '0.92'; });
        render(0);
      }
    };
  }

  A.charts['sankey'] = { id: 'sankey', init };
})();
