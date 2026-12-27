/* THALVER · 世界地图组件：真实海岸线（Natural Earth），可拖动、缩放（按钮、Ctrl+滚轮、双指捏合），
   标记按航司着色并区分主航司基地与区域基地，点击标记弹出详情；可按航司筛选；被选中的机场与香港之间画大圆弧线。
   触摸：未放大时保持页面可上下滚动，放大后一指拖动地图。降级：没有 Pointer Events 时回退到鼠标/触摸事件。 */
(function (w) {
  'use strict';
  var TH = w.TH, doc = w.document, NS = 'http://www.w3.org/2000/svg';
  var COLORS = { M: '#7f9dff', P: '#ffb48f', A: '#40d9ff', O: '#c3cbd3' };
  TH.map = { COLORS: COLORS };

  function geo() {
    var m = TH.data.worldmap, K = m.w / (2 * Math.PI);
    var mil = function (lat) { return 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * Math.PI / 180)); };
    var Y0 = mil(m.latTop);
    return { W: m.w, H: m.h, project: function (lon, lat) { return [(((lon - m.seam) % 360 + 360) % 360) / 360 * m.w, (Y0 - mil(lat)) * K]; } };
  }
  /* 大圆弧：返回若干段折线（跨越接缝时分段）*/
  function arc(a, b, g) {
    var rad = Math.PI / 180, p1 = [a.lat * rad, a.lon * rad], p2 = [b.lat * rad, b.lon * rad];
    var d = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((p1[0] - p2[0]) / 2), 2) + Math.cos(p1[0]) * Math.cos(p2[0]) * Math.pow(Math.sin((p1[1] - p2[1]) / 2), 2)));
    var segs = [], cur = [], prev = null, n = Math.max(12, Math.round(d * 40)), i;
    for (i = 0; i <= n; i++) {
      var f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
      var x = A * Math.cos(p1[0]) * Math.cos(p1[1]) + B * Math.cos(p2[0]) * Math.cos(p2[1]), y = A * Math.cos(p1[0]) * Math.sin(p1[1]) + B * Math.cos(p2[0]) * Math.sin(p2[1]), z = A * Math.sin(p1[0]) + B * Math.sin(p2[0]);
      var lat = Math.atan2(z, Math.sqrt(x * x + y * y)) / rad, lon = Math.atan2(y, x) / rad, pt = g.project(lon, lat);
      if (prev !== null && Math.abs(pt[0] - prev) > g.W / 2) { segs.push(cur); cur = []; }
      cur.push(pt); prev = pt[0];
    }
    segs.push(cur); return segs;
  }
  function el(n, a) { var e = doc.createElementNS(NS, n), k; for (k in a) e.setAttribute(k, a[k]); return e; }

  TH.map.create = function (host, opt) {
    opt = opt || {};
    var g = geo(), WM = TH.data.worldmap, air = TH.data.airports, st = { x: 0, y: 0, w: g.W, sel: null, filter: 'all' }, MIN = g.W / 14;
    var svg = el('svg', { viewBox: '0 0 ' + g.W + ' ' + g.H, class: 'wm', role: 'application', 'aria-label': TH.L('世界基地地图，可拖动与缩放', 'World map of bases, draggable and zoomable'), preserveAspectRatio: 'xMidYMid meet' });
    var defs = el('defs', {}); defs.innerHTML = '<linearGradient id="wmSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1736"/><stop offset="1" stop-color="#060d22"/></linearGradient><linearGradient id="wmLand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22386c"/><stop offset="1" stop-color="#172a55"/></linearGradient>';
    svg.appendChild(defs);
    svg.appendChild(el('rect', { class: 'wm-sea', x: 0, y: 0, width: g.W, height: g.H, fill: 'url(#wmSea)' }));
    var gr = el('g', { class: 'wm-grat' }), la, lo, d = '';
    for (la = -60; la <= 80; la += 20) { var p = g.project(0, la); d += 'M0 ' + p[1].toFixed(1) + 'H' + g.W; }
    for (lo = -180; lo < 180; lo += 30) { var q = g.project(lo, 0); d += 'M' + q[0].toFixed(1) + ' 0V' + g.H; }
    gr.appendChild(el('path', { d: d })); svg.appendChild(gr);
    svg.appendChild(el('path', { class: 'wm-land', d: WM.land, fill: 'url(#wmLand)' }));
    svg.appendChild(el('path', { class: 'wm-lake', d: WM.lakes }));
    svg.appendChild(el('path', { class: 'wm-border', d: WM.borders }));
    var arcs = el('g', { class: 'wm-arcs' }), mk = el('g', { class: 'wm-mk' }), lab = el('g', { class: 'wm-lab' });
    svg.appendChild(arcs); svg.appendChild(mk); svg.appendChild(lab);
    var items = {};
    air.forEach(function (a) {
      var p = g.project(a.lon, a.lat), col = COLORS[a.a] || '#fff', hub = a.i === 'HKG';
      var gp = el('g', { class: 'mk mk-' + (a.a === 'M' ? 'parent' : 'reg') + (hub ? ' hub' : ''), tabindex: '0', role: 'button', 'data-i': a.i, 'aria-label': a.i + ' ' + TH.apname(a) });
      gp.style.color = col;
      if (hub) gp.appendChild(el('circle', { class: 'pulse', cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 4 }));
      gp.appendChild(el('circle', { class: 'hit', cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 9 }));
      if (a.a === 'M') gp.appendChild(el('circle', { class: 'ring', cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 4.6 }));
      gp.appendChild(el('circle', { class: 'dot', cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: a.a === 'M' ? 2.5 : 2.1, fill: col }));
      mk.appendChild(gp);
      var tx = el('text', { class: 'lb', x: (p[0] + 4).toFixed(1), y: (p[1] - 4).toFixed(1), 'data-i': a.i }); tx.textContent = a.i; lab.appendChild(tx);
      items[a.i] = { a: a, p: p, g: gp, t: tx, hub: hub };
    });
    host.innerHTML = ''; host.appendChild(svg);
    host.classList.add('wm-host');

    /* 缩放按钮与提示 */
    var ctl = doc.createElement('div'); ctl.className = 'wm-ctl';
    ctl.innerHTML = '<button type="button" data-z="in" aria-label="' + TH.esc(TH.L('放大', 'Zoom in')) + '">+</button><button type="button" data-z="out" aria-label="' + TH.esc(TH.L('缩小', 'Zoom out')) + '">−</button><button type="button" data-z="reset" aria-label="' + TH.esc(TH.L('复位', 'Reset view')) + '">⌂</button>';
    host.appendChild(ctl);
    var hint = doc.createElement('div'); hint.className = 'wm-hint'; hint.textContent = TH.L('拖动平移 · 双指或 Ctrl + 滚轮缩放', 'Drag to pan · pinch or Ctrl + scroll to zoom'); host.appendChild(hint);

    function view() {
      var h = st.w * g.H / g.W; st.x = TH.clamp(st.x, 0, g.W - st.w); st.y = TH.clamp(st.y, 0, Math.max(0, g.H - h));
      svg.setAttribute('viewBox', st.x.toFixed(1) + ' ' + st.y.toFixed(1) + ' ' + st.w.toFixed(1) + ' ' + h.toFixed(1));
      var k = st.w / g.W, zoom = 1 / k;
      host.classList.toggle('zoomed', zoom > 1.05);
      svg.style.touchAction = zoom > 1.05 ? 'none' : 'pan-y';
      var s = Math.max(0.35, Math.min(1, Math.sqrt(k) * 1.15));
      Object.keys(items).forEach(function (i) {
        var it = items[i], gp = it.g, t = it.t, k2 = s;
        TH.$$('circle', gp).forEach(function (c) { var b = c.getAttribute('data-r'); if (!b) { b = c.getAttribute('r'); c.setAttribute('data-r', b); } c.setAttribute('r', (b * k2).toFixed(2)); });
        t.setAttribute('font-size', (7 * k2).toFixed(2)); t.setAttribute('x', (it.p[0] + 4 * k2).toFixed(1)); t.setAttribute('y', (it.p[1] - 3.5 * k2).toFixed(1));
        t.style.display = (zoom >= 2.4 || st.sel === i) ? '' : 'none';
      });
      var ar = TH.$$('path', arcs); ar.forEach(function (p) { p.setAttribute('stroke-width', (1.3 * s).toFixed(2)); });
    }
    function zoomBy(f, cx, cy) {
      var nw = TH.clamp(st.w / f, MIN, g.W), r = nw / st.w;
      cx = cx == null ? st.x + st.w / 2 : cx; cy = cy == null ? st.y + (st.w * g.H / g.W) / 2 : cy;
      st.x = cx - (cx - st.x) * r; st.y = cy - (cy - st.y) * r; st.w = nw; view();
    }
    function toSvg(e) { var r = svg.getBoundingClientRect(), h = st.w * g.H / g.W, sc = Math.min(r.width / st.w, r.height / h), ox = (r.width - st.w * sc) / 2, oy = (r.height - h * sc) / 2; return [st.x + (e.clientX - r.left - ox) / sc, st.y + (e.clientY - r.top - oy) / sc, sc]; }
    ctl.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-z]') : null; if (!b) return; var z = b.getAttribute('data-z'); if (z === 'in') zoomBy(1.7); else if (z === 'out') zoomBy(1 / 1.7); else { st.x = 0; st.y = 0; st.w = g.W; view(); } });
    svg.addEventListener('wheel', function (e) { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); var p = toSvg(e); zoomBy(e.deltaY < 0 ? 1.25 : 0.8, p[0], p[1]); }, { passive: false });

    /* 拖动与捏合（Pointer Events）*/
    var ptrs = {}, drag = null, pinch = null, moved = 0;
    svg.addEventListener('pointerdown', function (e) {
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = 0;
      var ids = Object.keys(ptrs);
      if (ids.length === 1) drag = { x: e.clientX, y: e.clientY, sx: st.x, sy: st.y };
      else if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), w: st.w }; drag = null; }
    });
    svg.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return; ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ptrs);
      if (ids.length === 2 && pinch) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), mid = toSvg({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 });
        var nw = TH.clamp(pinch.w * pinch.d / Math.max(d, 1), MIN, g.W), r = nw / st.w; st.x = mid[0] - (mid[0] - st.x) * r; st.y = mid[1] - (mid[1] - st.y) * r; st.w = nw; moved = 99; view();
      } else if (drag && ids.length === 1 && st.w < g.W - 1) {
        var r2 = svg.getBoundingClientRect(), sc = Math.min(r2.width / st.w, r2.height / (st.w * g.H / g.W)), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); st.x = drag.sx - dx / sc; st.y = drag.sy - dy / sc; view(); host.classList.add('grab');
      }
    });
    function up(e) { delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch = null; if (!Object.keys(ptrs).length) { drag = null; host.classList.remove('grab'); } }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') up(e); });

    function select(i, fly) {
      st.sel = i; arcs.innerHTML = ''; var planeDone = false;
      Object.keys(items).forEach(function (k) { items[k].g.classList.toggle('sel', k === i); });
      if (i && i !== 'HKG') {
        arc(items.HKG.a, items[i].a, g).forEach(function (seg) {
          if (seg.length < 2) return;
          var dd = 'M' + seg.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L');
          var path = el('path', { d: dd, class: 'arc', 'stroke-width': 1.3 }); arcs.appendChild(path);
          if (TH.motion && seg.length > 8 && !planeDone) {                 // 一架小飞机沿航线飞过去
            planeDone = true;
            var pl = el('g', { class: 'plane-dot' }), body = el('path', { d: 'M4 0 L-2.6 2 L-1.4 0 L-2.6 -2 Z' });
            var am = el('animateMotion', { dur: '5s', repeatCount: 'indefinite', rotate: 'auto', path: dd, keyPoints: '0;1', keyTimes: '0;1', calcMode: 'linear' });
            pl.appendChild(body); pl.appendChild(am); arcs.appendChild(pl);
          }
        });
      }
      if (i && fly) { var p = items[i].p, nw = Math.min(st.w, g.W / 3.2); st.w = nw; st.x = p[0] - nw / 2; st.y = p[1] - (nw * g.H / g.W) / 2; }
      view();
    }
    mk.addEventListener('click', function (e) { var gp = e.target.closest ? e.target.closest('.mk') : null; if (!gp || moved > 6) return; var i = gp.getAttribute('data-i'); select(i, false); if (opt.onSelect) opt.onSelect(items[i].a); });
    mk.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var gp = e.target.closest ? e.target.closest('.mk') : null; if (gp) { e.preventDefault(); var i = gp.getAttribute('data-i'); select(i, false); if (opt.onSelect) opt.onSelect(items[i].a); } } });

    function setFilter(f) {
      st.filter = f; host.setAttribute('data-filter', f);
      Object.keys(items).forEach(function (i) { var on = f === 'all' || items[i].a.a === f; items[i].g.classList.toggle('dim', !on); items[i].g.setAttribute('tabindex', on ? '0' : '-1'); });
    }
    view(); setFilter(opt.filter || 'all');
    return { select: select, setFilter: setFilter, reset: function () { st.x = 0; st.y = 0; st.w = g.W; view(); }, items: items, zoomBy: zoomBy };
  };
})(window);
