/* Animated Data Charts — Zero-Dependency Core Runtime (ES2020, offline/Mini-App safe) */
(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const AUTO_REPLAY_MS = 60000;

  const PALETTE = [
    { id: 'c0', from: 'var(--c0-from, #e89352)', to: 'var(--c0-to, #a5562a)', solid: 'var(--c0-solid, #e58d4e)', icon: '⚡' },
    { id: 'c1', from: 'var(--c1-from, #72a3ff)', to: 'var(--c1-to, #3660ba)', solid: 'var(--c1-solid, #6c9bf2)', icon: '◈' },
    { id: 'c2', from: 'var(--c2-from, #ae7bf0)', to: 'var(--c2-to, #6a3cb0)', solid: 'var(--c2-solid, #a774e8)', icon: '✦' },
    { id: 'c3', from: 'var(--c3-from, #e56189)', to: 'var(--c3-to, #9a3153)', solid: 'var(--c3-solid, #e05c83)', icon: '▲' },
    { id: 'c4', from: 'var(--c4-from, #cf7d69)', to: 'var(--c4-to, #874638)', solid: 'var(--c4-solid, #c97763)', icon: '●' },
    { id: 'c5', from: 'var(--c5-from, #6ba0b2)', to: 'var(--c5-to, #3b6474)', solid: 'var(--c5-solid, #668f9e)', icon: '◆' },
    { id: 'c6', from: 'var(--c6-from, #9587a3)', to: 'var(--c6-to, #5a4e68)', solid: 'var(--c6-solid, #8d8099)', icon: '■' },
    { id: 'c7', from: 'var(--c7-from, #7d83eb)', to: 'var(--c7-to, #484da6)', solid: 'var(--c7-solid, #777de3)', icon: '★' }
  ];

  function prefersReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function damp(cur, target, lambda, dt) {
    return cur + (target - cur) * (1 - Math.exp(-lambda * Math.max(0, dt)));
  }

  function fmtNum(n) {
    const a = Math.abs(n);
    const s = n < 0 ? '-' : '';
    if (a >= 1e12) return s + (a / 1e12).toFixed(2) + 'T';
    if (a >= 1e9) return s + (a / 1e9).toFixed(2) + 'B';
    if (a >= 1e6) return s + (a / 1e6).toFixed(1) + 'M';
    if (a >= 1e3) return s + (a / 1e3).toFixed(1) + 'K';
    if (a >= 100 || Math.abs(a - Math.round(a)) < 1e-6) return s + Math.round(a);
    if (a >= 1) return s + a.toFixed(1);
    return s + a.toFixed(2);
  }

  function fmtInt(n) {
    return Math.round(Number(n) || 0).toLocaleString('en-US');
  }

  function shortDay(d) {
    const s = String(d || '');
    return s.length >= 10 && s[4] === '-' ? s.slice(5) : s;
  }

  function shortLabel(s, maxLen = 14) {
    const str = String(s || '');
    return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
  }

  function niceStep(maxVal, targetTicks = 4) {
    if (!Number.isFinite(maxVal) || maxVal <= 0) return 1;
    const raw = maxVal / Math.max(1, targetTicks);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    if (norm <= 1) return mag;
    if (norm <= 2) return 2 * mag;
    if (norm <= 2.5) return 2.5 * mag;
    if (norm <= 5) return 5 * mag;
    return 10 * mag;
  }

  function niceTicks(maxVal, targetTicks = 4) {
    const safeMax = Math.max(maxVal, 1e-9);
    const step = niceStep(safeMax, targetTicks);
    const ticks = [];
    for (let v = 0; v <= safeMax * 1.001; v += step) {
      ticks.push(v);
      if (ticks.length > targetTicks + 4) break;
    }
    return { step, ticks };
  }

  function sampleTickIndices(n, desired = 5) {
    if (n <= 0) return [];
    if (n === 1) return [0];
    const count = Math.min(n, Math.max(2, desired));
    const set = new Set();
    for (let i = 0; i < count; i++) {
      set.add(Math.round((i / (count - 1)) * (n - 1)));
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  function parseIsoWeekdayMon0(dateStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || ''));
    if (!m) return null;
    const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    if (Number.isNaN(dt.getTime())) return null;
    return (dt.getUTCDay() + 6) % 7; // Mon=0 .. Sun=6
  }

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function hEl(tag, attrs = {}, text = null) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'className') node.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    }
    if (text !== null) node.textContent = String(text);
    return node;
  }

  function renderLegend(container, entries) {
    if (!container) return;
    container.textContent = '';
    entries.forEach(({ label, color }) => {
      const item = hEl('span', { className: 'leg-item' });
      const dot = hEl('span', { className: 'leg-dot', style: { background: color } });
      item.appendChild(dot);
      item.appendChild(document.createTextNode(String(label)));
      container.appendChild(item);
    });
  }

  function addDefs(svg, prefix) {
    const defs = el('defs', {}, svg);
    PALETTE.forEach(p => {
      const lg = el('linearGradient', { id: `${prefix}-g-${p.id}`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
      el('stop', { offset: '0%', 'stop-color': p.from }, lg);
      el('stop', { offset: '100%', 'stop-color': p.to }, lg);

      const vg = el('linearGradient', { id: `${prefix}-vg-${p.id}`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defs);
      el('stop', { offset: '0%', 'stop-color': p.from }, vg);
      el('stop', { offset: '100%', 'stop-color': p.to }, vg);

      const dg = el('linearGradient', { id: `${prefix}-dg-${p.id}`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
      el('stop', { offset: '0%', 'stop-color': p.from, 'stop-opacity': '0.96' }, dg);
      el('stop', { offset: '100%', 'stop-color': p.to, 'stop-opacity': '0.88' }, dg);
    });
    const flt = el('filter', { id: `${prefix}-glow`, x: '-12%', y: '-22%', width: '124%', height: '144%' }, defs);
    el('feDropShadow', {
      dx: '0',
      dy: '4',
      stdDeviation: '4',
      'flood-color': 'var(--svg-shadow-color, #020614)',
      'flood-opacity': 'var(--svg-shadow-op, 0.42)'
    }, flt);
    return defs;
  }

  function ensureTooltip() {
    let node = document.getElementById('tooltip');
    if (!node) {
      node = hEl('div', { id: 'tooltip', className: 'tooltip', role: 'status', 'aria-live': 'polite' });
      document.body.appendChild(node);
    }
    return node;
  }

  function showTip(evt, title, color, rows) {
    const tooltip = ensureTooltip();
    tooltip.textContent = '';

    const titleDiv = hEl('div', { className: 't-title' });
    const dot = hEl('span', { className: 't-dot', style: { background: color || 'var(--c1-solid, #6c9bf2)' } });
    titleDiv.appendChild(dot);
    titleDiv.appendChild(document.createTextNode(String(title)));
    tooltip.appendChild(titleDiv);

    (rows || []).forEach(([k, v]) => {
      const row = hEl('div', { className: 't-row' });
      row.appendChild(hEl('span', {}, String(k)));
      row.appendChild(hEl('b', {}, String(v)));
      tooltip.appendChild(row);
    });

    tooltip.classList.add('show');
    const pt = evt && evt.touches && evt.touches[0] ? evt.touches[0] : evt;
    let cx = pt && Number.isFinite(pt.clientX) ? pt.clientX : null;
    let cy = pt && Number.isFinite(pt.clientY) ? pt.clientY : null;
    if (cx === null && evt && evt.target && evt.target.getBoundingClientRect) {
      const tr = evt.target.getBoundingClientRect();
      cx = tr.left + tr.width / 2;
      cy = tr.top;
    }
    let x = (cx || 20) + 14;
    let y = (cy || 20) - 12;
    const r = tooltip.getBoundingClientRect();
    if (x + r.width > window.innerWidth - 10) x = (cx || window.innerWidth) - r.width - 14;
    if (y + r.height > window.innerHeight - 10) y = window.innerHeight - r.height - 10;
    tooltip.style.left = Math.max(8, x) + 'px';
    tooltip.style.top = Math.max(8, y) + 'px';
  }

  function hideTip() {
    const tooltip = document.getElementById('tooltip');
    if (tooltip) tooltip.classList.remove('show');
  }

  function bindTip(node, getPayload) {
    const show = evt => {
      const p = getPayload(evt);
      if (p) showTip(evt, p.title, p.color, p.rows);
    };
    node.addEventListener('pointermove', show);
    node.addEventListener('pointerdown', show);
    node.addEventListener('focus', show);
    node.addEventListener('pointerleave', hideTip);
    node.addEventListener('blur', hideTip);
  }

  function squarify(items, x, y, w, h) {
    const valid = items.filter(d => d.value > 0);
    const total = valid.reduce((s, d) => s + d.value, 0);
    if (total <= 0 || !valid.length || w <= 0 || h <= 0) return [];
    const sorted = [...valid].sort((a, b) => b.value - a.value);
    const rects = [];
    let rx = x, ry = y, rw = w, rh = h, rem = total, i = 0;
    while (i < sorted.length) {
      const horiz = rw >= rh;
      const side = horiz ? rh : rw;
      let row = [], rowSum = 0, bestWorst = Infinity;
      while (i < sorted.length) {
        const cand = sorted[i];
        const nextSum = rowSum + cand.value;
        const stripLen = (nextSum / rem) * (horiz ? rw : rh);
        let worst = 0;
        for (const r of [...row, cand]) {
          const len = (r.value / nextSum) * side;
          const asp = Math.max(stripLen / Math.max(len, 0.001), len / Math.max(stripLen, 0.001));
          if (asp > worst) worst = asp;
        }
        if (row.length > 0 && worst > bestWorst) break;
        bestWorst = worst;
        row.push(cand);
        rowSum = nextSum;
        i++;
      }
      const strip = (rowSum / rem) * (horiz ? rw : rh);
      let off = 0;
      for (const r of row) {
        const len = (r.value / rowSum) * side;
        rects.push(horiz
          ? { ...r, x: rx, y: ry + off, w: strip, h: len }
          : { ...r, x: rx + off, y: ry, w: len, h: strip });
        off += len;
      }
      if (horiz) { rx += strip; rw -= strip; }
      else { ry += strip; rh -= strip; }
      rem -= rowSum;
    }
    return rects;
  }

  function makePlayButton(initialPlaying, labels = { pause: '❚❚ 暂停', play: '▶ 播放' }) {
    const btn = hEl('button', {
      type: 'button',
      className: 'play-btn',
      'aria-pressed': String(Boolean(initialPlaying))
    }, initialPlaying ? labels.pause : labels.play);
    btn.setPlaying = isPlaying => {
      btn.textContent = isPlaying ? labels.pause : labels.play;
      btn.setAttribute('aria-pressed', String(Boolean(isPlaying)));
    };
    return btn;
  }

  function normalizeData(raw) {
    const src = raw || {};
    const daily = Array.isArray(src.daily) && src.daily.length ? src.daily : [];
    const models = Array.isArray(src.models) && src.models.length
      ? src.models
      : (daily[0] && daily[0].models ? Object.keys(daily[0].models) : []);
    const colors = {};
    models.forEach((m, i) => { colors[m] = PALETTE[i % PALETTE.length]; });

    const cum = [];
    const acc = {};
    models.forEach(m => { acc[m] = 0; });
    daily.forEach(d => {
      const snap = {};
      let tot = 0;
      models.forEach(m => {
        const v = Number((d.models && d.models[m]) || 0);
        acc[m] += v;
        snap[m] = acc[m];
        tot += acc[m];
      });
      cum.push({ day: d.day, models: snap, total: tot });
    });

    const totalTok = daily.reduce((s, d) => {
      const mSum = models.reduce((a, m) => a + Number((d.models && d.models[m]) || 0), 0);
      const explicit = (Number(d.cache) || 0) + (Number(d.newTok) || 0);
      return s + (explicit > 0 ? explicit : mSum);
    }, 0);
    const totalCache = daily.reduce((s, d) => s + (Number(d.cache) || 0), 0);
    const totalNew = daily.reduce((s, d) => s + (Number(d.newTok) || 0), 0);
    const totalPr = daily.reduce((s, d) => s + (Number(d.wPr) || 0) + (Number(d.pPr) || 0), 0);
    const totalCom = daily.reduce((s, d) => s + (Number(d.wC) || 0) + (Number(d.pC) || 0), 0);

    // Per-model cached vs new breakdown (reads explicit daily.modelCache if present, else scales proportionally)
    const modelCache = {};
    const modelNew = {};
    models.forEach(m => { modelCache[m] = 0; modelNew[m] = 0; });
    const hasExplicitModelCache = daily.some(d => d.modelCache && typeof d.modelCache === 'object');
    if (hasExplicitModelCache) {
      daily.forEach(d => {
        models.forEach(m => {
          const mv = Number((d.models && d.models[m]) || 0);
          const mc = Math.min(mv, Math.max(0, Number((d.modelCache && d.modelCache[m]) || 0)));
          modelCache[m] += mc;
          modelNew[m] += mv - mc;
        });
      });
    } else {
      const cRatio = totalTok > 0 ? totalCache / totalTok : 0;
      const lastSnap = cum.length ? cum[cum.length - 1].models : {};
      models.forEach(m => {
        const mv = Number(lastSnap[m] || 0);
        modelCache[m] = mv * cRatio;
        modelNew[m] = mv - modelCache[m];
      });
    }

    const repos = Array.isArray(src.repos) ? src.repos : [];
    const units = Object.assign({
      primary: 'Token',
      primaryFmt: fmtNum,
      secondary: 'PR',
      tertiary: 'Commit'
    }, src.units || {});

    return {
      raw: src,
      meta: src.meta || '',
      models,
      colors,
      daily,
      n: daily.length,
      cum,
      repos,
      chord: src.chord || null,
      funnel: Array.isArray(src.funnel) ? src.funnel : null,
      waterfall: Array.isArray(src.waterfall) ? src.waterfall : null,
      radar: src.radar || null,
      totalTok,
      totalCache,
      totalNew,
      totalPr,
      totalCom,
      modelCache,
      modelNew,
      units
    };
  }

  // Unified zero-idle-CPU scheduler: single rAF loop + single IntersectionObserver + single 1s auto-replay clock
  function createScheduler() {
    const entries = new Map();
    let rafId = null;
    let lastRafTs = 0;
    let replayTimer = null;

    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(ioEntries => {
          ioEntries.forEach(ioe => {
            const rec = entries.get(ioe.target);
            if (!rec) return;
            rec.visible = ioe.isIntersecting;
            if (rec.visible && !rec.started) {
              rec.started = true;
              rec.lastRun = performance.now();
              rec.handle = rec.initFn(rec) || {};
              if (rec.handle && typeof rec.handle.setVisible === 'function') rec.handle.setVisible(true);
            } else if (rec.started && rec.handle && typeof rec.handle.setVisible === 'function') {
              rec.handle.setVisible(rec.visible);
            }
            if (rec.visible) wake();
          });
        }, { threshold: 0.15 })
      : null;

    function anyActive() {
      if (document.hidden) return false;
      for (const rec of entries.values()) {
        if (rec.started && rec.visible && rec.handle && typeof rec.handle.isActive === 'function' && rec.handle.isActive()) {
          return true;
        }
      }
      return false;
    }

    function tick(ts) {
      rafId = null;
      if (document.hidden) {
        lastRafTs = 0;
        return;
      }
      const dt = lastRafTs ? Math.min(0.05, Math.max(0.001, (ts - lastRafTs) / 1000)) : 1 / 60;
      lastRafTs = ts;
      let keepRunning = false;
      for (const rec of entries.values()) {
        if (!rec.started || !rec.visible || !rec.handle || typeof rec.handle.tick !== 'function') continue;
        if (typeof rec.handle.isActive === 'function' && !rec.handle.isActive()) continue;
        const still = rec.handle.tick(ts, dt);
        if (still !== false && (!rec.handle.isActive || rec.handle.isActive())) {
          keepRunning = true;
        }
      }
      if (keepRunning) {
        rafId = requestAnimationFrame(tick);
      } else {
        lastRafTs = 0;
      }
    }

    function wake() {
      if (rafId !== null || document.hidden) return;
      if (!anyActive()) return;
      lastRafTs = 0;
      rafId = requestAnimationFrame(tick);
    }

    function ensureReplayTimer() {
      if (replayTimer !== null) return;
      replayTimer = setInterval(() => {
        if (document.hidden || prefersReducedMotion()) return;
        const now = performance.now();
        for (const rec of entries.values()) {
          if (!rec.started || !rec.visible || rec.replayMs <= 0 || !rec.handle) continue;
          if (typeof rec.handle.restart !== 'function') continue;
          // Respect user intent: never hijack a chart the user manually paused or scrubbed
          if (typeof rec.handle.isUserPaused === 'function' && rec.handle.isUserPaused()) continue;
          if (typeof rec.handle.isActive === 'function' && rec.handle.isActive()) {
            rec.lastRun = now;
            continue;
          }
          if (now - rec.lastRun >= rec.replayMs - 250) {
            rec.lastRun = now;
            rec.handle.restart();
            wake();
          }
        }
      }, 1000);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) wake();
    });

    function observe(targetEl, initFn, replayMs = AUTO_REPLAY_MS) {
      if (!targetEl) return null;
      const rec = {
        target: targetEl,
        initFn,
        replayMs,
        started: false,
        visible: false,
        lastRun: 0,
        handle: null,
        wake,
        markRun() { rec.lastRun = performance.now(); }
      };
      entries.set(targetEl, rec);
      if (io) {
        io.observe(targetEl);
      } else {
        rec.started = true;
        rec.visible = true;
        rec.lastRun = performance.now();
        rec.handle = initFn(rec) || {};
        wake();
      }
      if (replayMs > 0) ensureReplayTimer();
      return rec;
    }

    function isLoopRunning() {
      return rafId !== null;
    }

    return { observe, wake, isLoopRunning };
  }

  const scheduler = createScheduler();

  // Standalone single-chart mount helper for embedding into any existing Mini App / web page
  function mount(chartId, host, rawData, opts = {}) {
    const chart = window.ADC.charts[chartId];
    if (!chart) throw new Error(`Unknown ADC chart: ${chartId}`);
    const data = rawData && rawData.cum ? rawData : normalizeData(rawData);
    const replayMs = opts.replayMs !== undefined ? opts.replayMs : (chart.defaultReplayMs !== undefined ? chart.defaultReplayMs : AUTO_REPLAY_MS);
    const observeTarget = host.card || host.svg;
    return scheduler.observe(observeTarget, rec => chart.init(host, data, opts, rec), replayMs);
  }

  window.ADC = {
    SVG_NS,
    PALETTE,
    AUTO_REPLAY_MS,
    prefersReducedMotion,
    damp,
    fmtNum,
    fmtInt,
    shortDay,
    shortLabel,
    niceStep,
    niceTicks,
    sampleTickIndices,
    parseIsoWeekdayMon0,
    el,
    hEl,
    renderLegend,
    addDefs,
    showTip,
    hideTip,
    bindTip,
    squarify,
    makePlayButton,
    normalizeData,
    scheduler,
    mount,
    charts: {}
  };
})();
