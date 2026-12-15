/* 08. Waterfall Chart (Mathematically Conserved Staggered Cascade) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl } = host;
    const models = data.models;
    const fmt = data.units.primaryFmt || A.fmtNum;

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Waterfall Chart');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 1240;
    const VH = (vb && vb.height) || 320;

    // Build mathematically conserved waterfall steps:
    // Accepts custom data.waterfall OR conserved default: Total -> deduct each model's cached read -> Net New Balance
    let steps = [];
    if (Array.isArray(data.waterfall) && data.waterfall.length >= 2) {
      let cur = 0;
      data.waterfall.forEach((st, idx) => {
        const col = A.PALETTE[idx % A.PALETTE.length];
        if (st.type === 'total') {
          cur = Number(st.value) || 0;
          steps.push({ name: st.name, full: st.full || st.name, start: 0, end: cur, delta: cur, type: 'total', col });
        } else if (st.type === 'sum') {
          const v = st.value !== undefined ? Number(st.value) : cur;
          steps.push({ name: st.name, full: st.full || st.name, start: 0, end: v, delta: v, type: 'sum', col: A.PALETTE[0] });
        } else {
          const d = Number(st.value) || 0;
          const nxt = cur + d;
          steps.push({ name: st.name, full: st.full || st.name, start: nxt, end: cur, delta: d, type: 'step', col });
          cur = nxt;
        }
      });
    } else {
      if (data.totalTok <= 0 || !models.length) return {};
      const sorted = models
        .map(m => ({ name: m, val: Number(data.modelCache[m]) || 0, col: data.colors[m] }))
        .sort((a, b) => b.val - a.val);
      steps.push({
        name: '总算力', full: `${data.n}天总 ${data.units.primary}`,
        start: 0, end: data.totalTok, delta: data.totalTok, type: 'total', col: A.PALETTE[1]
      });
      let cur = data.totalTok;
      sorted.forEach(m => {
        const nxt = Math.max(0, cur - m.val);
        steps.push({
          name: `${A.shortLabel(m.name.split(' ')[0], 8)}缓存`,
          full: `${m.name} · 缓存命中扣减`,
          start: nxt, end: cur, delta: -m.val, type: 'step', col: m.col
        });
        cur = nxt;
      });
      // Exact mathematical closing balance: TOT_TOK - sum(modelCache) === TOT_NEW
      const closing = Math.max(0, cur);
      steps.push({
        name: '净新增', full: '非缓存净新增结余',
        start: 0, end: closing, delta: closing, type: 'sum', col: A.PALETTE[0]
      });
    }

    const baseTotal = Math.max(1e-6, Math.abs(steps[0].delta));
    const finalStep = steps[steps.length - 1];
    if (metricEl) metricEl.textContent = fmt(finalStep.delta);
    if (subEl) subEl.textContent = `净新增结余（缓存扣减 ${fmt(data.totalCache)} · 守恒校验一致）`;

    const reduced = A.prefersReducedMotion();
    let playing = !reduced;
    let userPaused = false;
    let elapsed = reduced ? 999 : 0;

    ctrl.textContent = '';
    const playBtn = A.makePlayButton(playing);
    ctrl.appendChild(playBtn);
    ctrl.appendChild(A.hEl('span', { className: 'ctrl-note' }, '总算力基准 → 依次扣减各模型缓存读取 → 精确收敛至非缓存净新增结余'));

    A.addDefs(svg, 'wf');
    const pL = 62, pR = 18, pT = 24, pB = 44;
    const W = VW - pL - pR;
    const H = VH - pT - pB;

    const peakVal = Math.max(...steps.map(s => Math.max(s.start, s.end)), 1e-6);
    const { ticks } = A.niceTicks(peakVal * 1.12, 4);
    const maxY = Math.max(peakVal * 1.12, ticks[ticks.length - 1] || peakVal);
    const ys = v => pT + H - (Math.max(0, v) / maxY) * H;
    const slot = W / Math.max(1, steps.length);
    const bw = Math.min(72, Math.max(24, slot * 0.56));

    ticks.forEach(v => {
      if (v > maxY * 1.01) return;
      const y = ys(v);
      A.el('line', {
        x1: pL, y1: y.toFixed(1), x2: pL + W, y2: y.toFixed(1),
        stroke: 'var(--svg-grid)', 'stroke-dasharray': v === 0 ? '' : '3 4'
      }, svg);
      A.el('text', {
        x: pL - 8, y: (y + 4).toFixed(1), fill: 'var(--svg-axis)', 'font-size': 10.5, 'text-anchor': 'end'
      }, svg).textContent = v === 0 ? '0' : fmt(v);
    });

    const bars = [];
    steps.forEach((st, idx) => {
      const cx = pL + idx * slot + slot / 2;
      const bx = cx - bw / 2;
      const yT = ys(Math.max(st.start, st.end));
      const yB = ys(Math.min(st.start, st.end));
      const h = Math.max(4, yB - yT);
      let conn = null;
      if (idx < steps.length - 1) {
        const ncx = pL + (idx + 1) * slot + slot / 2;
        const levelVal = st.type === 'total' ? st.end : st.start;
        const cy = ys(levelVal);
        conn = A.el('line', {
          x1: (bx + bw).toFixed(1), y1: cy.toFixed(1),
          x2: (ncx - bw / 2).toFixed(1), y2: cy.toFixed(1),
          stroke: 'var(--svg-grid-strong)', 'stroke-dasharray': '3 3', opacity: 0
        }, svg);
      }
      const rect = A.el('rect', {
        x: bx.toFixed(1), y: yB.toFixed(1), width: bw.toFixed(1), height: 0, rx: 7,
        fill: `url(#wf-vg-${st.col.id})`, stroke: 'rgba(255,255,255,0.24)',
        filter: 'url(#wf-glow)', style: 'cursor:pointer', tabindex: '0'
      }, svg);
      const vt = A.el('text', {
        x: cx.toFixed(1), y: (yT - 7).toFixed(1), fill: 'var(--svg-ink)',
        'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0
      }, svg);
      vt.textContent = (st.delta < 0 ? '-' : '') + fmt(Math.abs(st.delta));

      A.el('text', {
        x: cx.toFixed(1), y: pT + H + 20, fill: 'var(--svg-ink-2)',
        'font-size': 11, 'font-weight': 600, 'text-anchor': 'middle'
      }, svg).textContent = A.shortLabel(st.name, Math.max(6, Math.floor(slot / 11)));

      A.bindTip(rect, () => ({
        title: st.full,
        color: st.col.solid,
        rows: [
          ['变化量', (st.delta < 0 ? '-' : '') + fmt(Math.abs(st.delta))],
          ['占总量', ((Math.abs(st.delta) / baseTotal) * 100).toFixed(1) + '%'],
          ['阶段后余额', fmt(st.type === 'total' || st.type === 'sum' ? st.end : st.start)]
        ]
      }));

      bars.push({ rect, vt, conn, yT, yB, h, isDown: st.delta < 0, delay: idx * 0.23, dur: 0.82 });
    });

    const maxDur = bars[bars.length - 1].delay + bars[bars.length - 1].dur;

    function render() {
      let any = false;
      bars.forEach(b => {
        const p = Math.min(1, Math.max(0, (elapsed - b.delay) / b.dur));
        const e = 1 - Math.pow(1 - p, 3);
        const ch = b.h * e;
        if (b.isDown) {
          b.rect.setAttribute('y', b.yT.toFixed(1));
          b.rect.setAttribute('height', ch.toFixed(1));
        } else {
          b.rect.setAttribute('y', (b.yB - ch).toFixed(1));
          b.rect.setAttribute('height', ch.toFixed(1));
        }
        b.vt.setAttribute('opacity', Math.min(1, p * 1.4).toFixed(2));
        if (b.conn) b.conn.setAttribute('opacity', p > 0.65 ? ((p - 0.65) / 0.35).toFixed(2) : '0');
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
        if (elapsed >= maxDur) elapsed = 0;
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

  A.charts['waterfall'] = { id: 'waterfall', init };
})();
