/* THALVER · 客舱插画：一点透视的客舱视图与俯视座位图。
   形状由该机型的“虚拟客舱配置”(content.js 的 cabinCfg) 决定：舱宽 hw、舱高 h、各舱位的排列与排数，
   因此窄体机与宽体机、不同排列看起来真的不同。光线模式：白天 / 黄昏 / 夜航。 */
(function (w) {
  'use strict';
  var TH = w.TH;
  var LIGHTS = {
    day:   [['白天', 'Day'], '--sky1:#6aa6ff;--sky2:#dff0ff;--wall:#cfd6e6;--wall2:#dde3f0;--ceil:#eef2fa;--floor:#7f8bab;--glow:#fff1cc'],
    dusk:  [['黄昏', 'Dusk'], '--sky1:#3b478c;--sky2:#eda287;--wall:#323a66;--wall2:#3b4473;--ceil:#485184;--floor:#171d39;--glow:#c0b2ff'],
    night: [['夜航', 'Night'], '--sky1:#030714;--sky2:#122150;--wall:#131a33;--wall2:#171f3b;--ceil:#1b2442;--floor:#0a0f20;--glow:#5f7cf0']
  };
  function blend(a, b, k) { return '#' + [1, 3, 5].map(function (i) { return ('0' + Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16)).slice(-2); }).join(''); }
  function fx(n) { return (Math.round(n * 10) / 10); }

  /* 取某机型某舱位的配置；没有该舱位返回 null */
  function config(typeId, cls) {
    var cfg = TH.data.cabinCfg[typeId]; if (!cfg || !cfg.cls[cls]) return null;
    var base = TH.data.cabinClass[cls], lay = cfg.cls[cls][0], rows = cfg.cls[cls][1];
    var sw = base.sw, aisle = base.aisle, n = TH.sum(lay, function (x) { return x; });
    var total = n * sw + aisle * (lay.length - 1), room = cfg.hw * 2 * 0.93;
    if (total > room) { var k = room / total; sw *= k; aisle *= k; }              // 座位太宽就等比缩小
    var key = lay.join('-'), letters = (TH.data.seatLetters[key] || autoLetters(lay)).slice();
    return { cls: cls, base: base, layout: lay, rows: rows, sw: sw, aisle: aisle, hw: cfg.hw, h: cfg.h, letters: letters, key: key, abreast: n,
      start: { first: 1, business: 11, premium: 30, economy: 40 }[cls] };
  }
  function autoLetters(lay) { var L = 'ABCDEFGHJK', i = 0; return lay.map(function (n) { var s = L.substr(i, n); i += n; return s; }); }

  /* ---------- 透视客舱视图 ---------- */
  function view(typeId, cls, light) {
    var c = config(typeId, cls); if (!c) return '';
    var F = 400, HY = 165, EYE = 1.62, FAR = 15, H = c.h, hw = c.hw, kx = hw / 2.98, suite = c.base.suite;
    var seatCol = c.base.seat, acc = c.base.accent;
    var pr = function (x, y, z) { return [+(400 + F * x / z).toFixed(1), +(HY + F * (EYE - y) / z).toFixed(1)]; };
    var d = function (pts) { return 'M' + pts.map(function (p) { return pr(p[0], p[1], p[2]).join(' '); }).join('L') + 'Z'; };
    var poly = function (pts, fill, ex) { return '<path d="' + d(pts) + '" style="fill:' + fill + '" ' + (ex || '') + '/>'; };
    var box = function (x1, x2, y1, y2, z, fill, r, ex) { var a = pr(x1, y2, z), e = pr(x2, y1, z); return '<rect x="' + a[0] + '" y="' + a[1] + '" width="' + (e[0] - a[0]).toFixed(1) + '" height="' + (e[1] - a[1]).toFixed(1) + '" rx="' + ((r || 0) * F / z).toFixed(1) + '" style="fill:' + fill + '" ' + (ex || '') + '/>'; };
    var along = function (x, y1, y2, fill, ex, z1, z2) { z1 = z1 || 1.15; z2 = z2 || FAR; return poly([[x, y1, z1], [x, y2, z1], [x, y2, z2], [x, y1, z2]], fill, ex); };
    var flat = function (x1, x2, y, fill, ex, z1, z2) { z1 = z1 || 1.15; z2 = z2 || FAR; return poly([[x1, y, z1], [x2, y, z1], [x2, y, z2], [x1, y, z2]], fill, ex); };
    var s = '<defs><linearGradient id="cbSky" x2="0" y2="1"><stop style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient><linearGradient id="cbScr" x2="1" y2="1"><stop stop-color="#142654"/><stop offset="1" stop-color="#5379dc"/></linearGradient><radialGradient id="cbLamp"><stop stop-color="#ffdca6" stop-opacity=".85"/><stop offset="1" stop-color="#ffdca6" stop-opacity="0"/></radialGradient><radialGradient id="cbShade" cx=".5" cy=".42" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient><linearGradient id="cbBack" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient><linearGradient id="cbEdge" x2="1"><stop stop-color="#000" stop-opacity=".3"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient><linearGradient id="cbMetal" x2="1"><stop stop-color="#1b2238"/><stop offset=".3" stop-color="#7d889f"/><stop offset=".55" stop-color="#cfd6e4"/><stop offset="1" stop-color="#2a3148"/></linearGradient><pattern id="cbWeave" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="3" fill="#fff" fill-opacity=".0"/><rect width="1.1" height="3" fill="#000" fill-opacity=".16"/></pattern></defs>';
    var wallB = 2.98 * kx, ceilW = 2.45 * kx, binW = 2.2 * kx, bin0 = 1.86 * (H / 2.45), binT = 2.27 * (H / 2.45), bx = 0.7 * kx;
    s += '<rect width="800" height="450" style="fill:var(--wall)"/>' + flat(-ceilW, ceilW, H, 'var(--ceil)') + flat(-wallB, wallB, 0, 'var(--floor)');
    [-1, 1].forEach(function (e) {
      s += poly([[e * wallB, 1.95, 1.15], [e * ceilW, H, 1.15], [e * ceilW, H, FAR], [e * wallB, 1.95, FAR]], 'var(--wall2)') + along(e * wallB, 0, 1.95, 'var(--wall)');
      for (var z = 1.7; z < 14; z += 0.6) { var x = e * (wallB - 0.005), wn = [[x, 1.0, z], [x, 0.94, z + 0.07], [x, 0.94, z + 0.23], [x, 1.0, z + 0.3], [x, 1.38, z + 0.3], [x, 1.45, z + 0.23], [x, 1.45, z + 0.07], [x, 1.38, z]]; s += poly(wn, 'url(#cbSky)', 'stroke="#eef2ff" stroke-opacity=".5" stroke-width="' + (7 / z).toFixed(2) + '"');
        var sh = [0, 1.24, 0, 0, 1.12, 0, 1.33, 0, 0, 1.02][Math.round((z - 1.7) / 0.6) % 10];
        if (sh) s += poly([[x, sh, z + 0.015], [x, sh, z + 0.285], [x, 1.43, z + 0.285], [x, 1.43, z + 0.015]], 'var(--ceil)', 'opacity=".94"') + poly([[x, sh - 0.025, z + 0.1], [x, sh - 0.025, z + 0.2], [x, sh, z + 0.2], [x, sh, z + 0.1]], 'var(--wall2)'); }
      s += poly([[e * wallB, 1.9, 1.15], [e * binW, bin0, 1.15], [e * binW, bin0, FAR], [e * wallB, 1.9, FAR]], 'var(--ceil)') + along(e * binW, bin0, binT, 'var(--wall2)');
      for (var z2 = 1.8; z2 < FAR; z2 += 1.2) { var a = pr(e * binW, bin0, z2), g = pr(e * binW, binT, z2); s += '<path d="M' + a[0] + ' ' + a[1] + 'L' + g[0] + ' ' + g[1] + '" stroke="#000" stroke-opacity=".28"/>' + along(e * (binW - 0.01), 1.9, 1.93, '#dfe6fb', 'opacity=".5"', z2 + 0.45, z2 + 0.75); }
      s += along(e * binW, binT + 0.01, binT + 0.07, 'var(--glow)') + along(e * (binW + 0.01), binT - 0.02, binT + 0.15, 'var(--glow)', 'opacity=".22"');
      for (var zq = 1.9; zq < FAR - 0.5; zq += 0.52) { var q1 = pr(e * binW * 0.9, bin0 - 0.015, zq), q2 = pr(e * binW * 0.78, bin0 - 0.015, zq); s += '<circle cx="' + q1[0] + '" cy="' + q1[1] + '" r="' + (2.6 / zq).toFixed(2) + '" fill="#fff6dd" opacity=".85"/><circle cx="' + q2[0] + '" cy="' + q2[1] + '" r="' + (2.1 / zq).toFixed(2) + '" fill="#8fb4ff" opacity=".8"/>'; }
      s += along(e * bx, H - 0.35, H, 'var(--wall2)') + along(e * (bx + 0.01), H - 0.06, H, 'var(--glow)', 'opacity=".75"');
    });
    s += flat(-bx, bx, H - 0.35, 'var(--ceil)');
    s += box(-wallB, wallB, 0, H, FAR, 'var(--wall2)') + box(-0.65 * kx, 0.65 * kx, 0, H - 0.4, FAR, blend(seatCol, '#0a0f22', 0.35), 0.12);
    var tt = pr(0, H - 0.25, FAR); s += '<text x="' + tt[0] + '" y="' + tt[1] + '" text-anchor="middle" font-size="8" font-weight="700" letter-spacing="2" fill="#eef2ff">THALVER</text>';
    var total = c.layout.reduce(function (a, n) { return a + n * c.sw; }, 0) + c.aisle * (c.layout.length - 1), seats = [], aisles = [], xx = -total / 2;
    c.layout.forEach(function (n, i) { for (var k = 0; k < n; k++) { seats.push(xx + c.sw / 2); xx += c.sw; } if (i < c.layout.length - 1) { aisles.push(xx + c.aisle / 2); xx += c.aisle; } });
    aisles.forEach(function (a) {
      s += flat(a - c.aisle * 0.46, a + c.aisle * 0.46, 0.002, blend(seatCol, '#080c1c', 0.55));
      [-1, 1].forEach(function (e) { s += flat(a + e * c.aisle * 0.2 - 0.012, a + e * c.aisle * 0.2 + 0.012, 0.003, blend(seatCol, '#ffffff', 0.35), 'opacity=".55"'); });
      for (var z = 1.7; z < FAR; z += 0.55) [-1, 1].forEach(function (e) { var p = pr(a + e * c.aisle * 0.44, 0.01, z); s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (5.5 / z).toFixed(2) + '" style="fill:var(--glow)"/>'; });
    });
    var base = TH.data.cabinClass[cls], zs = [], z0 = base.z0, pitch = base.pitch; for (var zz = z0; zz < 13.5; zz += pitch) zs.push(zz);
    var order = seats.slice().sort(function (a, b) { return Math.abs(b) - Math.abs(a); });
    zs.reverse().forEach(function (z) {
      var k = Math.min(0.65, (z - z0) / 15), f = function (col) { return blend(col, '#1a2142', k); }, seat = f(seatCol), dark = blend(seat, '#000000', 0.38), light2 = blend(seat, '#ffffff', 0.14), ac = f(acc);
      var arc = function (cx, y, hwid) { var a = pr(cx - hwid, y, z - 0.03), g = pr(cx, y + 0.2, z - 0.03), i = pr(cx + hwid, y + 0.05, z - 0.03); return '<path d="M' + a[0] + ' ' + a[1] + 'Q' + g[0] + ' ' + g[1] + ' ' + i[0] + ' ' + i[1] + '" fill="none" stroke="#cfe3ff" stroke-width="' + (4 / z).toFixed(2) + '"/><circle cx="' + i[0] + '" cy="' + i[1] + '" r="' + (6 / z).toFixed(2) + '" fill="#fff"/>'; };
      order.forEach(function (m) {
        var wd = c.sw * 0.9, sx = m < 0 ? m + wd / 2 : m - wd / 2;
        s += flat(m - wd / 2, m + wd / 2, 0.004, '#000000', 'opacity=".3"', z - 0.08, z + 0.4);
        if (!suite) {
          [-1, 1].forEach(function (e) { s += box(m + e * wd * 0.3 - 0.025, m + e * wd * 0.3 + 0.025, 0, 0.44, z, 'url(#cbMetal)'); });
          if (Math.abs(m) > 0.1) s += poly([[sx, 0.42, z], [sx, 1.18, z], [sx, 1.12, z + 0.2], [sx, 0.42, z + 0.22]], dark);
          s += box(m - wd / 2, m + wd / 2, 0.42, 1.18, z, seat, 0.08) + box(m - wd * 0.4, m + wd * 0.4, 1.04, 1.29, z - 0.01, light2, 0.08) + box(m - wd * 0.27, m + wd * 0.27, 1.14, 1.26, z - 0.015, f('#e9eefc'), 0.03) +
            box(m - wd * 0.43, m + wd * 0.43, 0.715, 1.035, z - 0.0185, blend(seat, '#ffffff', 0.1), 0.05) + box(m - wd * 0.43, m + wd * 0.43, 0.715, 0.72, z - 0.019, '#000000', 0.02, 'opacity=".25"') + box(m - wd * 0.39, m + wd * 0.39, 0.73, 1.02, z - 0.02, '#060a17', 0.035) + box(m - wd * 0.34, m + wd * 0.34, 0.755, 0.995, z - 0.022, 'url(#cbScr)', 0.012) + (z < 7 ? arc(m, 0.8, wd * 0.24) : '') +
            box(m - wd * 0.35, m + wd * 0.35, 0.59, 0.7, z - 0.02, dark, 0.025) + box(m - 0.025, m + 0.025, 0.685, 0.725, z - 0.025, ac, 0.006) + box(m - wd * 0.38, m + wd * 0.38, 0.49, 0.545, z - 0.02, dark, 0.015);
          s += box(m - wd / 2, m + wd / 2, 0.42, 1.18, z - 0.004, 'url(#cbBack)', 0.08) + box(m - wd / 2, m + wd / 2, 0.42, 1.18, z - 0.005, 'url(#cbEdge)', 0.08) +
            box(m - wd * 0.46, m - wd * 0.37, 1.07, 1.27, z - 0.014, dark, 0.035) + box(m + wd * 0.37, m + wd * 0.46, 1.07, 1.27, z - 0.014, dark, 0.035) +
            box(m - wd * 0.21, m + wd * 0.21, 1.2, 1.206, z - 0.017, '#ffffff', 0, 'opacity=".35"') + box(m - wd * 0.04, m + wd * 0.04, 1.215, 1.245, z - 0.017, ac, 0.006, 'opacity=".9"') +
            box(m - wd * 0.39, m + wd * 0.39, 0.994, 1.0, z - 0.023, '#39466f', 0, 'opacity=".8"') +
            poly([[m - wd * 0.34, 0.995, z - 0.024], [m - wd * 0.06, 0.995, z - 0.024], [m - wd * 0.34, 0.8, z - 0.024]], '#ffffff', 'opacity=".1"') +
            box(m - wd * 0.2, m - wd * 0.01, 0.55, 0.62, z - 0.023, f('#cdd5ee'), 0.01) + box(m + wd * 0.06, m + wd * 0.2, 0.55, 0.59, z - 0.023, f('#eadcb4'), 0.005) +
            box(m - wd * 0.38, m + wd * 0.38, 0.546, 0.553, z - 0.025, '#000000', 0, 'opacity=".4"') + box(m - wd * 0.38, m + wd * 0.38, 0.6, 0.606, z - 0.022, '#ffffff', 0, 'opacity=".12"');
          s += box(m - wd / 2, m + wd / 2, 0.42, 1.18, z - 0.0045, 'url(#cbWeave)', 0.08, 'opacity=".5"') + box(m - wd * 0.45, m - wd * 0.39, 0.52, 1.1, z - 0.006, '#ffffff', 0.02, 'opacity=".13"') +
            box(m + wd * 0.2, m + wd * 0.27, 0.737, 0.749, z - 0.025, '#04060e', 0.004) + box(m + wd * 0.3, m + wd * 0.315, 0.74, 0.746, z - 0.025, '#5fe0a0', 0.003) +
            box(m - wd * 0.33, m + wd * 0.33, 0.965, 0.98, z - 0.0245, '#ffffff', 0.003, 'opacity=".2"') +
            (z < 10 ? [-0.22, 0, 0.22].map(function (q) { return box(m + wd * q - wd * 0.09, m + wd * q + wd * 0.09, 0.8, 0.885, z - 0.0245, '#ffffff', 0.012, 'opacity=".24"'); }).join('') : '') +
            box(m - wd * 0.37, m + wd * 0.37, 0.5, 0.546, z - 0.0235, '#000000', 0.01, 'opacity=".45"') +
            box(m - wd * 0.35, m + wd * 0.35, 0.695, 0.706, z - 0.0215, '#ffffff', 0.004, 'opacity=".2"') + [-1, 1].map(function (e) { return box(m + e * wd * 0.35 - 0.02, m + e * wd * 0.35 + 0.02, 0.6, 0.69, z - 0.022, '#0a0e1e', 0.006); }).join('');
          [-1, 1].forEach(function (e) { s += box(m + e * wd / 2 - 0.05, m + e * wd / 2 + 0.05, 0.625, 0.65, z - 0.045, f('#c5d0f0'), 0.02); });
          if (cls === 'premium') s += box(m - wd * 0.33, m + wd * 0.33, 0.27, 0.39, z - 0.03, light2, 0.04) + box(m - wd * 0.44, m + wd * 0.44, 0.445, 0.465, z - 0.02, ac);
          [-1, 1].forEach(function (e) { s += box(m + e * wd / 2 - 0.032, m + e * wd / 2 + 0.032, 0.57, 0.66, z - 0.04, f('#aebce4'), 0.022); });
        } else {
          var h = cls === 'first' ? 1.46 : 1.28, lx = m < 0 ? m + wd * 0.39 : m - wd * 0.39;
          s += box(m - 0.18, m + 0.18, h - 0.2, h + 0.11, z + 0.2, f('#e9eefc'), 0.09);
          s += poly([[sx, 0, z], [sx, h - 0.08, z], [sx, h - 0.14, z + 0.35], [sx, h - 0.48, z + 0.95], [sx, 0, z + 0.95]], dark);
          s += box(m - wd / 2, m + wd / 2, 0, h, z, seat, 0.2) + box(m - wd * 0.43, m + wd * 0.43, 0.08, h - 0.1, z - 0.005, blend(seat, '#ffffff', 0.05), 0.14);
          s += box(m - wd * 0.4, m + wd * 0.4, h - 0.05, h - 0.028, z - 0.01, ac, 0.01) + box(m - wd * 0.43, m + wd * 0.43, h - 0.2, h - 0.17, z - 0.01, ac);
          s += box(m - wd * 0.31, m + wd * 0.31, 0.72, 1.12, z - 0.02, '#060a17', 0.04) + box(m - wd * 0.28, m + wd * 0.28, 0.745, 1.095, z - 0.022, 'url(#cbScr)', 0.015) + arc(m, 0.83, wd * 0.19);
          s += box(m - wd * 0.4, m + wd * 0.4, 0.575, 0.65, z - 0.04, blend(ac, '#2a2033', 0.45), 0.02) + box(m - wd * 0.25, m + wd * 0.25, 0.13, 0.47, z - 0.02, '#0a0e1e', 0.09) + box(m - wd * 0.22, m + wd * 0.22, 0.14, 0.25, z - 0.025, light2, 0.04);
          var lp = pr(lx, 0.94, z - 0.05); s += '<circle cx="' + lp[0] + '" cy="' + lp[1] + '" r="' + (90 / z).toFixed(1) + '" fill="url(#cbLamp)"/>' + box(lx - 0.028, lx + 0.028, 0.87, 1.02, z - 0.05, '#ffe6bd', 0.025) + box(lx - 0.01, lx + 0.01, 0.65, 0.87, z - 0.05, '#8d7f6a');
          s += box(m - wd / 2, m + wd / 2, 0, h, z - 0.006, 'url(#cbBack)', 0.2) + box(m - wd / 2, m + wd / 2, 0, h, z - 0.007, 'url(#cbEdge)', 0.2);
          [-0.15, 0.15].forEach(function (q) { s += box(m + wd * q - 0.004, m + wd * q + 0.004, h - 0.42, h - 0.22, z - 0.012, '#000000', 0, 'opacity=".22"'); });
          s += box(m - wd * 0.3, m + wd * 0.3, 0.7, 0.714, z - 0.024, '#ffffff', 0, 'opacity=".25"') + poly([[m - wd * 0.28, 1.095, z - 0.024], [m - wd * 0.02, 1.095, z - 0.024], [m - wd * 0.28, 0.9, z - 0.024]], '#ffffff', 'opacity=".1"');
          if (cls === 'first') [-1, 1].forEach(function (e) { s += box(m + e * wd * 0.37 - 0.006, m + e * wd * 0.37 + 0.006, 0.1, h - 0.22, z - 0.02, ac, 0, 'opacity=".7"'); });
        }
      });
    });
    s += '<rect width="800" height="450" fill="url(#cbShade)" pointer-events="none"/>';
    var lt = LIGHTS[light] || LIGHTS.dusk;
    return '<svg class="cabin-view" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + TH.esc(TH.T(base.name) + ' ' + TH.L('客舱插画', 'cabin illustration')) + '" style="' + lt[1] + '">' + s + '</svg>';
  }

  /* ---------- 俯视座位图（机头朝上，座位可点选）---------- */
  function seatMap(typeId, cls) {
    var c = config(typeId, cls); if (!c) return '';
    var suite = c.base.suite, sw = { first: 66, business: 60, premium: 34, economy: 28 }[cls], pitch = { first: 100, business: 84, premium: 48, economy: 40 }[cls], aw = 24;
    var lay = c.layout, n = c.abreast, total = n * sw + aw * (lay.length - 1), pad = 30, W = Math.max(total + pad * 2, 260), top = 70, H = top + c.rows * pitch + 50, x0 = (W - total) / 2;
    var o = '<svg class="seatmap" viewBox="0 0 ' + Math.round(W) + ' ' + Math.round(H) + '" role="group" aria-label="' + TH.esc(TH.L('座位图', 'Seat map')) + '">';
    o += '<path d="M' + (x0 - 14) + ' ' + (H - 6) + 'V' + (top - 6) + 'Q' + (x0 - 14) + ' 6 ' + (W / 2) + ' 6Q' + (x0 + total + 14) + ' 6 ' + (x0 + total + 14) + ' ' + (top - 6) + 'V' + (H - 6) + '" fill="none" stroke="rgba(190,208,255,.28)" stroke-width="2"/>';
    for (var r = 0; r < c.rows; r++) {
      var y = top + r * pitch, x = x0, row = c.start + r;
      o += '<text x="' + (x0 - 22) + '" y="' + (y + sw * 0.6) + '" class="sm-row" text-anchor="end">' + row + '</text>';
      lay.forEach(function (cnt, gi) {
        for (var k = 0; k < cnt; k++) {
          var letter = c.letters[gi].charAt(k), pos = (gi === 0 && k === 0) || (gi === lay.length - 1 && k === cnt - 1) ? 'window' : (k === 0 && gi > 0) || (k === cnt - 1 && gi < lay.length - 1) ? 'aisle' : (cnt === 1 ? 'aisle' : 'middle');
          o += '<g class="sm-seat" tabindex="0" role="button" data-seat="' + row + letter + '" data-pos="' + pos + '" aria-label="' + row + letter + '"><rect x="' + (x + 2) + '" y="' + y + '" width="' + (sw - 4) + '" height="' + (suite ? sw * 1.5 : sw * 1.05) + '" rx="' + (suite ? 12 : 7) + '"/>' + (suite ? '' : '<rect class="sm-back" x="' + (x + 4) + '" y="' + y + '" width="' + (sw - 8) + '" height="' + (sw * 0.3) + '" rx="4"/>') + '<text x="' + (x + sw / 2) + '" y="' + (y + (suite ? sw * 0.9 : sw * 0.72)) + '" text-anchor="middle">' + letter + '</text></g>';
          x += sw;
        }
        x += aw;
      });
    }
    return o + '</svg>';
  }
  TH.cabin = { config: config, view: view, seatMap: seatMap, LIGHTS: LIGHTS };
})(window);
