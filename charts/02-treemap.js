/* 02. Animated Treemap (Live Timeline Morph + Click/Keyboard Drill-down) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl, titleEl } = host;
    const models = data.models;
    const cum = data.cum;
    const n = data.n;
    const fmt = data.units.primaryFmt || A.fmtNum;

    if (!n || !models.length) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Animated Treemap');

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 640;
    const VH = (vb && vb.height) || 320;

    const repoTiles = data.repos.map((r, i) => ({
      name: r.name,
      value: (Number(r.prs) || 0) + (Number(r.commits) || 0),
      prs: Number(r.prs) || 0,
      commits: Number(r.commits) || 0,
      color: A.PALETTE[i % A.PALETTE.length],
      children: [
        { name: `${data.units.secondary || 'PR'} 合并`, value: Number(r.prs) || 0, color: A.PALETTE[1] },
        { name: `${data.units.tertiary || 'Commit'} 提交`, value: Number(r.commits) || 0, color: A.PALETTE[0] }
      ]
    }));

    const reduced = A.prefersReducedMotion();
    let mode = 'models';
    let drill = null;
    let t = reduced ? Math.max(0, n - 1) : 0;
    let playing = !reduced && n > 1;
    let userPaused = false;
    let settled = reduced;
    let repoAnim = 1;
    let playBtn = null;
    let slEl = null;

    const nodes = {};
    let repoNodes = [];

    function buildCtrl() {
      ctrl.textContent = '';
      playBtn = A.makePlayButton(playing);
      ctrl.appendChild(playBtn);

      const mBtn = A.hEl('button', {
        type: 'button',
        className: `sec-btn${mode === 'models' ? ' active' : ''}`
      }, '模型演化');
      ctrl.appendChild(mBtn);

      if (repoTiles.length) {
        const rBtn = A.hEl('button', {
          type: 'button',
          className: `sec-btn${mode === 'repos' ? ' active' : ''}`
        }, `${repoTiles.length} 仓库下钻`);
        rBtn.onclick = () => {
          mode = 'repos';
          drill = null;
          userPaused = false;
          setupRepos(true);
          rec.markRun();
          rec.wake();
        };
        ctrl.appendChild(rBtn);
      }

      if (mode === 'models') {
        const wrap = A.hEl('div', { className: 'scrubber-wrap' });
        slEl = A.hEl('input', {
          type: 'range',
          className: 'scrubber',
          min: '0',
          max: String(Math.max(0, n - 1)),
          step: '0.02',
          value: t.toFixed(2),
          'aria-label': 'Treemap timeline scrubber'
        });
        slEl.oninput = () => {
          t = parseFloat(slEl.value) || 0;
          playing = false;
          userPaused = true;
          settled = false;
          playBtn.setPlaying(false);
          drawModels(1 / 60, true);
        };
        wrap.appendChild(slEl);
        ctrl.appendChild(wrap);

        playBtn.onclick = () => {
          if (!playing && t >= n - 1 - 0.01) t = 0;
          playing = !playing;
          userPaused = !playing;
          settled = false;
          playBtn.setPlaying(playing);
          if (playing) rec.markRun();
          rec.wake();
        };
      } else {
        slEl = null;
        const rootBtn = A.hEl('button', {
          type: 'button',
          className: 'sec-btn',
          style: { marginLeft: 'auto' }
        }, drill ? `‹ 返回全部 ${repoTiles.length} 仓库` : '点击色块下钻');
        rootBtn.onclick = () => {
          if (drill) {
            drill = null;
            setupRepos(true);
            rec.wake();
          }
        };
        ctrl.appendChild(rootBtn);

        playBtn.onclick = () => {
          if (!playing && repoAnim >= 0.999) {
            setupRepos(true);
            rec.markRun();
            rec.wake();
            return;
          }
          playing = !playing;
          userPaused = !playing;
          playBtn.setPlaying(playing);
          rec.wake();
        };
      }

      mBtn.onclick = () => {
        mode = 'models';
        drill = null;
        t = reduced ? Math.max(0, n - 1) : 0;
        playing = !reduced && n > 1;
        userPaused = false;
        settled = false;
        setupModels();
        rec.markRun();
        rec.wake();
      };
    }

    function setupModels() {
      buildCtrl();
      if (titleEl) titleEl.textContent = '模型算力实时矩形树图';
      svg.textContent = '';
      A.addDefs(svg, 'tm');
      Object.keys(nodes).forEach(k => delete nodes[k]);
      models.forEach(m => {
        const col = data.colors[m];
        const g = A.el('g', { style: 'cursor:pointer', tabindex: '0' }, svg);
        const rect = A.el('rect', {
          x: VW / 2, y: VH / 2, width: 0, height: 0, rx: 10,
          fill: `url(#tm-dg-${col.id})`, stroke: 'rgba(255,255,255,0.24)', filter: 'url(#tm-glow)'
        }, g);
        const tn = A.el('text', {
          fill: '#fff', 'font-weight': 700, 'pointer-events': 'none',
          style: 'text-shadow:0 1px 2px rgba(0,0,0,0.35)'
        }, g);
        const tv = A.el('text', {
          fill: 'rgba(255,255,255,0.92)', 'font-weight': 700,
          'font-variant-numeric': 'tabular-nums', 'pointer-events': 'none',
          style: 'text-shadow:0 1px 2px rgba(0,0,0,0.35)'
        }, g);
        A.bindTip(g, () => ({
          title: m,
          color: col.solid,
          rows: [['截至当日', fmt(nodes[m].val)], ['占比', nodes[m].pct]]
        }));
        nodes[m] = { g, rect, tn, tv, x: VW / 2, y: VH / 2, w: 0, h: 0, val: 0, pct: '0%' };
      });
      drawModels(1 / 60, reduced);
    }

    function drawModels(dt, snap) {
      const i0 = Math.min(n - 1, Math.max(0, Math.floor(t)));
      const i1 = Math.min(n - 1, i0 + 1);
      const f = t - i0;
      const d0 = cum[i0];
      const d1 = cum[i1];
      const items = models.map(m => ({
        name: m,
        value: d0.models[m] + (d1.models[m] - d0.models[m]) * f,
        color: data.colors[m]
      }));
      const tot = Math.max(1e-9, items.reduce((s, d) => s + d.value, 0));
      if (metricEl) metricEl.textContent = fmt(tot);
      if (subEl) subEl.textContent = `截至 ${A.shortDay(d0.day)} · 面积实时演化`;

      const map = {};
      A.squarify(items, 4, 4, VW - 8, VH - 8).forEach(r => { map[r.name] = r; });

      let maxErr = 0;
      models.forEach(m => {
        const s = nodes[m];
        const tg = map[m];
        const tx = tg ? tg.x + 3 : VW - 4;
        const ty = tg ? tg.y + 3 : VH - 4;
        const tw = tg ? Math.max(0, tg.w - 6) : 0;
        const th = tg ? Math.max(0, tg.h - 6) : 0;
        if (snap) {
          s.x = tx; s.y = ty; s.w = tw; s.h = th;
        } else {
          s.x = A.damp(s.x, tx, 10, dt);
          s.y = A.damp(s.y, ty, 10, dt);
          s.w = A.damp(s.w, tw, 10, dt);
          s.h = A.damp(s.h, th, 10, dt);
        }
        maxErr = Math.max(maxErr, Math.abs(tx - s.x), Math.abs(ty - s.y), Math.abs(tw - s.w), Math.abs(th - s.h));
        s.val = tg ? tg.value : 0;
        s.pct = ((s.val / tot) * 100).toFixed(1) + '%';
        s.rect.setAttribute('x', s.x.toFixed(1));
        s.rect.setAttribute('y', s.y.toFixed(1));
        s.rect.setAttribute('width', s.w.toFixed(1));
        s.rect.setAttribute('height', s.h.toFixed(1));
        if (s.w > 84 && s.h > 46) {
          const fs = s.w > 180 ? 13.5 : 11.5;
          const maxCh = Math.max(5, Math.floor((s.w - 18) / (fs * 0.62)));
          s.tn.setAttribute('x', (s.x + 10).toFixed(1));
          s.tn.setAttribute('y', (s.y + 22).toFixed(1));
          s.tn.setAttribute('font-size', fs);
          s.tn.textContent = A.shortLabel(m, maxCh);
          s.tv.setAttribute('x', (s.x + 10).toFixed(1));
          s.tv.setAttribute('y', (s.y + 41).toFixed(1));
          s.tv.setAttribute('font-size', 12.5);
          s.tv.textContent = s.w > 115 ? `${fmt(s.val)} · ${s.pct}` : s.pct;
        } else {
          s.tn.textContent = '';
          s.tv.textContent = '';
        }
      });
      settled = !playing && maxErr < 0.15;
    }

    function setupRepos(animate) {
      repoAnim = (animate && !reduced) ? 0 : 1;
      playing = animate && !reduced;
      settled = !playing;
      buildCtrl();
      if (titleEl) titleEl.textContent = drill ? `仓库拆解 · ${drill.name}` : `${repoTiles.length} 大仓库产出矩形树图`;
      const items = drill ? drill.children : repoTiles;
      const tot = Math.max(1, items.reduce((s, d) => s + d.value, 0));
      if (metricEl) metricEl.textContent = A.fmtInt(tot);
      if (subEl) subEl.textContent = drill ? `${drill.name} · PR / Commit` : `${repoTiles.length} 仓库 PR + Commit`;

      svg.textContent = '';
      A.addDefs(svg, 'tm');
      const rects = A.squarify(items, 4, 4, VW - 8, VH - 8);
      repoNodes = rects.map((r, idx) => {
        const g = A.el('g', { style: `cursor:${!drill ? 'pointer' : 'default'}`, tabindex: '0' }, svg);
        const rx = r.x + 3, ry = r.y + 3, rw = Math.max(4, r.w - 6), rh = Math.max(4, r.h - 6);
        const rect = A.el('rect', {
          x: rx, y: ry, width: rw, height: rh, rx: 10,
          fill: `url(#tm-dg-${r.color.id})`, stroke: 'rgba(255,255,255,0.24)', filter: 'url(#tm-glow)'
        }, g);
        const pct = ((r.value / tot) * 100).toFixed(1) + '%';
        let tn = null, tv = null;
        if (rw > 84 && rh > 46) {
          const fs = rw > 180 ? 13.5 : 11.5;
          const maxCh = Math.max(5, Math.floor((rw - 18) / (fs * 0.62)));
          tn = A.el('text', {
            x: rx + 10, y: ry + 22, fill: '#fff', 'font-size': fs, 'font-weight': 700,
            'pointer-events': 'none', style: 'text-shadow:0 1px 2px rgba(0,0,0,0.35)'
          }, g);
          tn.textContent = A.shortLabel(r.name, maxCh);
          tv = A.el('text', {
            x: rx + 10, y: ry + 41, fill: 'rgba(255,255,255,0.92)', 'font-size': 12.5, 'font-weight': 700,
            'pointer-events': 'none', style: 'text-shadow:0 1px 2px rgba(0,0,0,0.35)'
          }, g);
          tv.textContent = rw > 118 ? `${A.fmtInt(r.value)} (${pct})` : pct;
        }
        A.bindTip(g, () => ({
          title: r.name,
          color: r.color.solid,
          rows: [['活动量', A.fmtInt(r.value)], ['占比', pct], ...(!drill ? [['交互', '点击下钻']] : [])]
        }));
        if (!drill) {
          const doDrill = () => {
            drill = r;
            setupRepos(true);
            rec.wake();
          };
          g.addEventListener('click', doDrill);
          g.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doDrill(); }
          });
        }
        return { rect, tn, tv, rx, ry, rw, rh, delay: idx * 0.06 };
      });
      renderRepos();
    }

    function renderRepos() {
      repoNodes.forEach(rn => {
        const p = Math.min(1, Math.max(0, (repoAnim - rn.delay) / 0.65));
        const e = 1 - Math.pow(1 - p, 3);
        const cx = rn.rx + rn.rw / 2;
        const cy = rn.ry + rn.rh / 2;
        const sc = 0.82 + 0.18 * e;
        rn.rect.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${sc.toFixed(3)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`);
        rn.rect.setAttribute('opacity', e.toFixed(2));
        if (rn.tn) rn.tn.setAttribute('opacity', e.toFixed(2));
        if (rn.tv) rn.tv.setAttribute('opacity', e.toFixed(2));
      });
    }

    setupModels();

    const speed = opts.speed || Math.max(0.8, (n - 1) / 12.5);
    return {
      isActive: () => playing || !settled,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        if (mode === 'models') {
          if (playing) {
            t += dt * speed;
            if (t >= n - 1) {
              t = n - 1;
              playing = false;
              if (playBtn) playBtn.setPlaying(false);
            }
            if (slEl) slEl.value = t.toFixed(2);
          }
          drawModels(dt, false);
          return playing || !settled;
        }
        if (playing) {
          repoAnim = Math.min(1.5, repoAnim + dt * 1.4);
          renderRepos();
          const maxDelay = repoNodes.length ? repoNodes[repoNodes.length - 1].delay + 0.65 : 0.65;
          if (repoAnim >= maxDelay) {
            repoAnim = maxDelay;
            playing = false;
            settled = true;
            if (playBtn) playBtn.setPlaying(false);
          }
        }
        return playing;
      },
      restart: () => {
        userPaused = false;
        if (mode === 'models') {
          t = 0;
          playing = n > 1;
          settled = false;
          if (playBtn) playBtn.setPlaying(playing);
          if (slEl) slEl.value = '0';
          drawModels(1 / 60, true);
        } else {
          setupRepos(true);
        }
      }
    };
  }

  A.charts['treemap'] = { id: 'treemap', init };
})();
