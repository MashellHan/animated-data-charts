/* 11. Zoomable Sunburst (Zero Per-Frame DOM Rebuild + Click/Keyboard Drill-down) */
(() => {
  'use strict';
  const A = window.ADC;

  function init(host, data, opts, rec) {
    const { svg, ctrl, metricEl, subEl } = host;
    const repos = data.repos;
    if (!repos.length) return {};

    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', opts.ariaLabel || 'Zoomable Sunburst');
    svg.textContent = '';

    const vb = svg.viewBox.baseVal;
    const VW = (vb && vb.width) || 640;
    const VH = (vb && vb.height) || 320;

    const mkNode = (name, col, children, val) => ({
      name,
      col,
      children,
      val: val !== undefined ? val : children.reduce((s, c) => s + c.val, 0)
    });

    const categories = Array.from(new Set(repos.map(r => r.category || 'default')));
    const catLabel = c => (c === 'personal' ? 'Personal' : c === 'work' ? 'Enterprise' : c);
    const root = mkNode('全部产出', A.PALETTE[1], categories.map((cat, ci) => {
      const subset = repos.filter(r => (r.category || 'default') === cat);
      return mkNode(catLabel(cat), A.PALETTE[(ci + 1) % 8], subset.map((r, i) => mkNode(
        r.name,
        A.PALETTE[(ci * 3 + i) % 8],
        [
          mkNode(data.units.secondary || 'PR', A.PALETTE[0], [], Number(r.prs) || 0),
          mkNode(data.units.tertiary || 'Commit', A.PALETTE[2], [], Number(r.commits) || 0)
        ]
      )));
    }));

    const reduced = A.prefersReducedMotion();
    let focus = root;
    let stack = [];
    let reveal = reduced ? 1 : 0;
    let playing = !reduced;
    let userPaused = false;
    let playBtn = null;

    A.addDefs(svg, 'sb');
    const cx = Math.min(220, VW * 0.35);
    const cy = VH * 0.5;
    const rIn = 40;
    const rStep = Math.min(50, (Math.min(cx, cy) - rIn - 12) / 2);

    const gArcs = A.el('g', {}, svg);
    const gCenter = A.el('g', { style: 'cursor:pointer', tabindex: '0', role: 'button', 'aria-label': 'Return to parent level' }, svg);
    const gLeg = A.el('g', {}, svg);

    A.el('circle', {
      cx, cy, r: rIn - 4,
      fill: 'var(--svg-badge-bg)', stroke: 'var(--svg-grid-strong)', 'stroke-width': 1.5
    }, gCenter);
    const cT1 = A.el('text', {
      x: cx, y: cy - 3, fill: 'var(--svg-ink-hi)', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle'
    }, gCenter);
    const cT2 = A.el('text', {
      x: cx, y: cy + 14, fill: 'var(--svg-ink-3)', 'font-size': 10.5, 'text-anchor': 'middle'
    }, gCenter);

    const stepUp = () => {
      if (stack.length) {
        focus = stack.pop();
      } else if (focus !== root) {
        focus = root;
      } else {
        return;
      }
      reveal = reduced ? 1 : 0;
      playing = !reduced;
      userPaused = false;
      buildLevel();
      rec.markRun();
      rec.wake();
    };
    gCenter.addEventListener('click', stepUp);
    gCenter.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stepUp(); }
    });

    function arcPath(a0, a1, r0, r1) {
      const span = Math.max(0.002, a1 - a0);
      const large = span > Math.PI ? 1 : 0;
      const x0 = cx + Math.cos(a0) * r1, y0 = cy + Math.sin(a0) * r1;
      const x1 = cx + Math.cos(a1) * r1, y1 = cy + Math.sin(a1) * r1;
      const x2 = cx + Math.cos(a1) * r0, y2 = cy + Math.sin(a1) * r0;
      const x3 = cx + Math.cos(a0) * r0, y3 = cy + Math.sin(a0) * r0;
      return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r1},${r1} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} A${r0},${r0} 0 ${large} 0 ${x3.toFixed(1)},${y3.toFixed(1)} Z`;
    }

    function flattenNorm(node, depth, u0, u1, out) {
      if (!node.children || !node.children.length || depth > 2) return;
      let cur = u0;
      const tot = node.children.reduce((s, c) => s + c.val, 0) || 1;
      node.children.forEach(ch => {
        const du = (ch.val / tot) * (u1 - u0);
        out.push({ node: ch, depth, u0: cur, u1: cur + du });
        flattenNorm(ch, depth + 1, cur, cur + du, out);
        cur += du;
      });
    }

    let levelArcs = [];

    function updCtrl() {
      const crumbs = [root, ...stack, ...(focus === root ? [] : [focus])];
      ctrl.textContent = '';
      playBtn = A.makePlayButton(playing);
      const rootBtn = A.hEl('button', {
        type: 'button',
        className: `sec-btn${focus === root ? ' active' : ''}`
      }, '顶层全景');
      const note = A.hEl('span', { className: 'ctrl-note' }, crumbs.map(c => c.name).join(' / '));
      ctrl.appendChild(playBtn);
      ctrl.appendChild(rootBtn);
      ctrl.appendChild(note);

      playBtn.onclick = () => {
        if (!playing && reveal >= 0.999) reveal = 0;
        playing = !playing;
        userPaused = !playing;
        playBtn.setPlaying(playing);
        if (playing) rec.markRun();
        rec.wake();
      };
      rootBtn.onclick = () => {
        focus = root;
        stack = [];
        reveal = reduced ? 1 : 0;
        playing = !reduced;
        userPaused = false;
        buildLevel();
        rec.markRun();
        rec.wake();
      };
    }

    // Build DOM nodes ONCE per focus level; animation only updates `d` attribute
    function buildLevel() {
      updCtrl();
      gArcs.textContent = '';
      const rawItems = [];
      flattenNorm(focus, 1, 0, 1, rawItems);
      levelArcs = rawItems.map(it => {
        const r0 = rIn + (it.depth - 1) * rStep + 2;
        const r1 = r0 + rStep - 5;
        const hasKids = Boolean(it.node.children && it.node.children.length);
        const path = A.el('path', {
          fill: `url(#sb-dg-${it.node.col.id})`,
          'fill-opacity': it.depth === 1 ? 0.94 : 0.78,
          stroke: 'var(--svg-sep)',
          'stroke-width': 1,
          style: hasKids ? 'cursor:pointer' : 'cursor:default',
          tabindex: hasKids ? '0' : null
        }, gArcs);

        A.bindTip(path, () => ({
          title: it.node.name,
          color: it.node.col.solid,
          rows: [
            ['产出值', A.fmtInt(it.node.val)],
            ['占当前层', ((it.node.val / Math.max(1, focus.val)) * 100).toFixed(1) + '%'],
            ['交互', hasKids ? '点击下钻' : '末端明细']
          ]
        }));
        if (hasKids) {
          const drillIn = () => {
            stack.push(focus);
            focus = it.node;
            reveal = reduced ? 1 : 0;
            playing = !reduced;
            userPaused = false;
            buildLevel();
            rec.markRun();
            rec.wake();
          };
          path.addEventListener('click', drillIn);
          path.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drillIn(); }
          });
        }
        return { path, u0: it.u0, u1: it.u1, r0, r1 };
      });

      cT1.textContent = A.shortLabel(focus.name, 10);
      cT2.textContent = focus === root ? '点击扇区' : '← 返回上级';
      if (metricEl) metricEl.textContent = A.fmtInt(focus.val);
      if (subEl) subEl.textContent = `${focus.name} · PR + Commit 总量`;

      gLeg.textContent = '';
      const legX = Math.max(cx + rIn + rStep * 2 + 26, VW - 236);
      focus.children.slice(0, 6).forEach((ch, idx) => {
        const y = 46 + idx * 38;
        A.el('rect', { x: legX, y: y - 9, width: 10, height: 10, rx: 3, fill: ch.col.solid }, gLeg);
        A.el('text', {
          x: legX + 16, y, fill: 'var(--svg-ink)', 'font-size': 11.5, 'font-weight': 600
        }, gLeg).textContent = A.shortLabel(ch.name, 17);
        A.el('text', {
          x: legX + 16, y: y + 15, fill: 'var(--svg-ink-3)', 'font-size': 10.5, 'font-variant-numeric': 'tabular-nums'
        }, gLeg).textContent = `${A.fmtInt(ch.val)} (${((ch.val / Math.max(1, focus.val)) * 100).toFixed(1)}%)`;
      });

      renderSweep(Math.max(0.02, reveal));
    }

    function renderSweep(p) {
      const e = 1 - Math.pow(1 - p, 3);
      const sweep = Math.PI * 2 * e;
      levelArcs.forEach(item => {
        const a0 = -Math.PI / 2 + item.u0 * sweep;
        const a1 = -Math.PI / 2 + item.u1 * sweep;
        const gap = Math.min(0.018, (a1 - a0) * 0.12);
        item.path.setAttribute('d', arcPath(a0 + gap, a1 - gap, item.r0, item.r1));
      });
    }

    buildLevel();

    return {
      isActive: () => playing,
      isUserPaused: () => userPaused,
      tick: (_ts, dt) => {
        if (!playing) return false;
        reveal = Math.min(1, reveal + dt / 1.15);
        renderSweep(reveal);
        if (reveal >= 1) {
          playing = false;
          if (playBtn) playBtn.setPlaying(false);
        }
        return playing;
      },
      restart: () => {
        focus = root;
        stack = [];
        reveal = 0;
        playing = !reduced;
        userPaused = false;
        buildLevel();
      }
    };
  }

  A.charts['sunburst'] = { id: 'sunburst', init };
})();
