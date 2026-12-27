/* THALVER · 机型绘图：由真实尺寸生成侧视图、俯视图与同比例对比图。
   同一套参数既决定外形，也决定比例，所以 A350 / A330 / 787 / 777 看起来各不相同：
   机身长度与直径、翼展、机翼平面形状（根弦、梢弦、后掠、拐折、翼尖形式）、发动机数量与位置、尾翼、驾驶舱风挡样式。
   单位：米。SVG 的 1 个单位 = 0.1 米，viewBox 随机型大小变化，所以同一页上的图可以直接比较。
   这些是示意图，不是工程图纸；机型参数为公开资料约值（见 fleet.js）。 */
(function (w) {
  'use strict';
  var TH = w.TH, uid = 0;

  /* ---------- 机型外形预设 ----------
     nose/tail：机头、尾锥长度(以机身直径 D 的倍数)；nt：机头最前点高度(占 D)；tt：尾锥末端中心高度(占 D)
     hump：{h 高度(m), a 起点(L 的比例), b 终点, c 回落点} 747 驼峰；dd：双层
     wing：{xr 翼根前缘位置(L 的比例), cr 根弦, ct 梢弦, sw 前缘后掠角(°), kink:[翼展位置0..1, 该处弦长], rake:{f 占比, sw 后掠}, dih 上反角(°), wh 机翼高度(占 D)}
     tip：翼尖形式 sharklet | curved | rake | at(737 MAX) | c919 | fence | none
     eng：发动机展向位置(占半翼展) 列表；fin：{cr 根弦(L 的比例), ct, sw, dorsal}；stab：{span 占翼展比例, sw, cr}
     cp：驾驶舱风挡样式 */
  var PRESET = {
    a380:  { nose: 1.35, na: 0.36, nb: 0.28, bt: 0.27, tail: 3.1, nt: 0.44, tt: 0.62, dd: 1, wing: { xr: 0.335, cr: 17.2, ct: 3.1, sw: 33.5, kink: [0.30, 14.6], dih: 5, wh: 0.18 }, tip: 'fence', eng: [0.29, 0.56], fin: { cr: 0.140, ct: 0.062, sw: 40 }, stab: { span: 0.38, sw: 38, cr: 0.092 }, cp: 'a380' },
    a380k:  { nose: 1.35, na: 0.36, nb: 0.28, bt: 0.27, tail: 3.1, nt: 0.29, tt: 0.62, dd: 1, wing: { xr: 0.335, cr: 17.2, ct: 3.1, sw: 33.5, kink: [0.30, 14.6], dih: 5, wh: 0.18 }, tip: 'fence', eng: [0.29, 0.56], fin: { cr: 0.140, ct: 0.062, sw: 40 }, stab: { span: 0.38, sw: 38, cr: 0.092 }, cp: 'a380k' },
    b747:  { nose: 1.45, na: 0.38, nb: 0.24, bt: 0.26, tail: 3.2, nt: 0.36, tt: 0.66, hump: { h: 1.55, a: 0.07, b: 0.26, c: 0.40 }, wing: { xr: 0.345, cr: 14.4, ct: 2.7, sw: 37.5, kink: [0.34, 12.0], rake: { f: 0.1, sw: 58 }, dih: 6, wh: 0.20 }, tip: 'rake', eng: [0.33, 0.62], fin: { cr: 0.132, ct: 0.055, sw: 45, dorsal: 1 }, stab: { span: 0.32, sw: 38, cr: 0.086 }, cp: 'b747' },
    b747k: { nose: 1.45, na: 0.38, nb: 0.24, bt: 0.26, tail: 3.2, nt: 0.52, tt: 0.66, hump: { h: 1.33, a: 0.07, b: 0.29, c: 0.45 }, wing: { xr: 0.345, cr: 14.4, ct: 2.7, sw: 37.5, kink: [0.34, 12.0], rake: { f: 0.1, sw: 58 }, dih: 6, wh: 0.20 }, tip: 'rake', eng: [0.33, 0.62], fin: { cr: 0.132, ct: 0.055, sw: 45, dorsal: 1 }, stab: { span: 0.32, sw: 38, cr: 0.086 }, cp: 'b747k' },
    b747f: { nose: 1.45, na: 0.38, nb: 0.24, bt: 0.26, tail: 3.2, nt: 0.52, tt: 0.66, hump: { h: 1.33, a: 0.07, b: 0.20, c: 0.335 }, wing: { xr: 0.345, cr: 14.4, ct: 2.7, sw: 37.5, kink: [0.34, 12.0], rake: { f: 0.1, sw: 58 }, dih: 6, wh: 0.20 }, tip: 'rake', eng: [0.33, 0.62], fin: { cr: 0.132, ct: 0.055, sw: 45, dorsal: 1 }, stab: { span: 0.32, sw: 38, cr: 0.086 }, cp: 'b747f' },
    conc:  { nose: 6.4, na: 0.34, nb: 0.26, bt: 0.26, tail: 5.5, nt: 0.55, tt: 0.62, wing: { poly: [[28.0, 1.45], [36.0, 4.9], [44.0, 9.0], [53.6, 12.8]], te: [[55.7, 1.45], [55.7, 12.8]], dih: 0, wh: 0.30 }, tip: 'none', eng: [0.22, 0.34], fin: { cr: 0.17, ct: 0.075, sw: 52 }, stab: null, cp: 'conc', nofan: 1 },
    b777x: { nose: 1.45, na: 0.37, nb: 0.28, bt: 0.28, tail: 3.3, nt: 0.38, tt: 0.66, wing: { xr: 0.335, cr: 12.8, ct: 2.5, sw: 35, kink: [0.40, 10.4], rake: { f: 0.09, sw: 52 }, dih: 6.5, wh: 0.22 }, tip: 'rake', eng: [0.305], fin: { cr: 0.122, ct: 0.050, sw: 41 }, stab: { span: 0.35, sw: 36, cr: 0.080 }, cp: 'b777' },
    b777k: { nose: 1.45, na: 0.37, nb: 0.28, bt: 0.28, tail: 3.3, nt: 0.38, tt: 0.66, wing: { xr: 0.335, cr: 12.8, ct: 2.5, sw: 35, kink: [0.40, 10.4], rake: { f: 0.09, sw: 52 }, dih: 6.5, wh: 0.22 }, tip: 'rake', eng: [0.305], fin: { cr: 0.122, ct: 0.050, sw: 41 }, stab: { span: 0.35, sw: 36, cr: 0.080 }, cp: 'b777k' },
    a350:  { nose: 1.60, na: 0.42, nb: 0.33, bt: 0.31, tail: 3.2, nt: 0.37, tt: 0.66, wing: { xr: 0.372, cr: 10.6, ct: 2.1, sw: 34.5, kink: [0.33, 8.6], dih: 6, wh: 0.22 }, tip: 'curved', eng: [0.30], fin: { cr: 0.128, ct: 0.050, sw: 41 }, stab: { span: 0.31, sw: 38, cr: 0.078 }, cp: 'a350' },

    a350k:  { nose: 1.36, na: 0.18, nb: 0.46, bt: 0.22, bx: 0.9, tail: 3.2, nt: 0.27, tt: 0.66, wing: { xr: 0.372, cr: 10.6, ct: 2.1, sw: 34.5, kink: [0.33, 8.6], dih: 6, wh: 0.22 }, tip: 'curved', eng: [0.30], fin: { cr: 0.128, ct: 0.050, sw: 41 }, stab: { span: 0.31, sw: 38, cr: 0.078 }, cp: 'a350k' },
    b787:  { nose: 1.55, na: 0.4, nb: 0.31, bt: 0.3, tail: 3.2, nt: 0.35, tt: 0.66, wing: { xr: 0.365, cr: 9.5, ct: 1.9, sw: 32.5, kink: [0.36, 8.2], rake: { f: 0.11, sw: 50 }, dih: 7, wh: 0.20 }, tip: 'rake', eng: [0.335], fin: { cr: 0.125, ct: 0.050, sw: 41 }, stab: { span: 0.32, sw: 38, cr: 0.078 }, cp: 'b787' },
    b787k: { nose: 1.55, na: 0.4, nb: 0.31, bt: 0.3, tail: 3.2, nt: 0.27, tt: 0.66, wing: { xr: 0.365, cr: 9.5, ct: 1.9, sw: 32.5, kink: [0.36, 8.2], rake: { f: 0.11, sw: 50 }, dih: 7, wh: 0.20 }, tip: 'rake', eng: [0.335], fin: { cr: 0.125, ct: 0.050, sw: 41 }, stab: { span: 0.32, sw: 38, cr: 0.078 }, cp: 'b787k' },
    a330:  { nose: 1.55, na: 0.35, nb: 0.27, bt: 0.27, tail: 3.3, nt: 0.38, tt: 0.66, wing: { xr: 0.375, cr: 9.6, ct: 2.0, sw: 30.5, kink: [0.40, 8.0], dih: 5, wh: 0.20 }, tip: 'sharklet', eng: [0.335], fin: { cr: 0.122, ct: 0.050, sw: 41 }, stab: { span: 0.34, sw: 36, cr: 0.076 }, cp: 'a330' },
    a330k:  { nose: 1.55, na: 0.35, nb: 0.27, bt: 0.27, tail: 3.3, nt: 0.45, tt: 0.66, wing: { xr: 0.375, cr: 9.6, ct: 2.0, sw: 30.5, kink: [0.40, 8.0], dih: 5, wh: 0.20 }, tip: 'sharklet', eng: [0.335], fin: { cr: 0.122, ct: 0.050, sw: 41 }, stab: { span: 0.34, sw: 36, cr: 0.076 }, cp: 'a330k' },
    a320:  { nose: 1.50, na: 0.34, nb: 0.26, bt: 0.26, tail: 3.3, nt: 0.37, tt: 0.68, wing: { xr: 0.350, cr: 6.1, ct: 1.5, sw: 27, dih: 5, wh: 0.18 }, tip: 'sharklet', eng: [0.335], fin: { cr: 0.150, ct: 0.060, sw: 40 }, stab: { span: 0.35, sw: 34, cr: 0.092 }, cp: 'a320' },
    a220:  { nose: 1.55, na: 0.32, nb: 0.26, bt: 0.25, tail: 3.0, nt: 0.37, tt: 0.66, wing: { xr: 0.395, cr: 5.9, ct: 1.4, sw: 25.5, dih: 5, wh: 0.17 }, tip: 'curved', eng: [0.335], fin: { cr: 0.150, ct: 0.062, sw: 40 }, stab: { span: 0.34, sw: 32, cr: 0.092 }, cp: 'a220', tshape: 0 },
    b737:  { nose: 1.40, na: 0.29, nb: 0.21, bt: 0.22, tail: 3.2, nt: 0.36, tt: 0.66, wing: { xr: 0.360, cr: 6.4, ct: 1.5, sw: 26, kink: [0.35, 5.0], dih: 6, wh: 0.18 }, tip: 'at', eng: [0.335], fin: { cr: 0.150, ct: 0.060, sw: 40 }, stab: { span: 0.35, sw: 32, cr: 0.090 }, cp: 'b737' },
    c919:  { nose: 1.50, na: 0.31, nb: 0.24, bt: 0.24, tail: 3.3, nt: 0.37, tt: 0.66, wing: { xr: 0.360, cr: 6.3, ct: 1.5, sw: 25, dih: 5, wh: 0.18 }, tip: 'c919', eng: [0.335], fin: { cr: 0.150, ct: 0.058, sw: 40 }, stab: { span: 0.35, sw: 33, cr: 0.092 }, cp: 'c919' },
    e2:    { nose: 1.45, na: 0.29, nb: 0.22, bt: 0.22, tail: 3.2, nt: 0.37, tt: 0.66, wing: { xr: 0.385, cr: 4.9, ct: 1.2, sw: 25, rake: { f: 0.08, sw: 45 }, dih: 4, wh: 0.16 }, tip: 'rake', eng: [0.27], fin: { cr: 0.150, ct: 0.060, sw: 38, tshape: 0 }, stab: { span: 0.36, sw: 30, cr: 0.092 }, cp: 'e2' },
    b767:  { nose: 1.45, na: 0.34, nb: 0.25, bt: 0.25, tail: 3.3, nt: 0.37, tt: 0.66, wing: { xr: 0.365, cr: 8.2, ct: 1.9, sw: 31.5, kink: [0.38, 6.8], dih: 6, wh: 0.20 }, tip: 'rake', eng: [0.33], fin: { cr: 0.138, ct: 0.055, sw: 41 }, stab: { span: 0.35, sw: 35, cr: 0.082 }, cp: 'b767' }
  };
  /* 货机：与同系列客机共用外形 */
  var F = function (v) { return (v == null || isNaN(v)) ? 0 : v; };

  function P(x, y) { return (Math.round(x * 10) / 10) + ' ' + (Math.round(y * 10) / 10); }

  /* 把机型数据与预设合并，补出机身、尾翼等派生尺寸 */
  function spec(f) {
    var pr = PRESET[f.art] || PRESET.a320, s = {}, k;
    for (k in pr) s[k] = pr[k];
    s.f = f; s.L = f.L || 40; s.span = f.span; s.D = f.D; s.fw = f.fw || f.D; s.H = f.H;
    s.nd = f.nd; s.nl = f.nl; s.ne = f.ne;
    s.gc = (s.D > 5 ? 0.5 : 0.44) * s.D;                         // 机腹离地高度
    s.noseL = pr.nose * s.D; s.tailL = pr.tail * s.D;
    if (f.art === 'conc') { s.gc = 3.8; s.noseL = 8.8; s.tailL = 5.5; }
    return s;
  }

  /* ---------- 机翼：返回半边机翼(从翼根到翼尖)的多边形 [[x,y],...]，y 为离机身中线的距离 ---------- */
  function wingPoly(s) {
    var wg = s.wing, y0 = s.fw / 2, b2 = s.span / 2, pts = [], te = [], x0;
    if (wg.poly) {                        // 手工指定外形（协和）
      var le = wg.poly.map(function (p) { return [p[0], p[1]]; });
      return { le: le, te: wg.te.map(function (p) { return [p[0], p[1]]; }), y0: y0, tipY: wg.poly[wg.poly.length - 1][1] };
    }
    x0 = wg.xr * s.L;
    var rakeF = wg.rake ? wg.rake.f : 0, yTip = b2;
    var tipLen = tipExtra(s);
    var yMain = b2 - tipLen.dy;           // 机翼主体到翼尖设备根部
    var yr = y0, tan = Math.tan(wg.sw * Math.PI / 180);
    var span = yMain - y0;
    var yRake = y0 + span * (1 - rakeF);
    var kk = wg.kink ? y0 + span * wg.kink[0] : null;
    var leX = function (y) { return x0 + (y - y0) * tan; };
    var chord = function (y) {
      if (kk != null && y <= kk) return wg.cr + (wg.kink[1] - wg.cr) * (y - y0) / (kk - y0);
      var c1 = kk != null ? wg.kink[1] : wg.cr, yy = kk != null ? kk : y0;
      return c1 + (wg.ct - c1) * (y - yy) / (yMain - yy);
    };
    var ys = [y0]; if (kk != null) ys.push(kk); if (rakeF) ys.push(yRake); ys.push(yMain);
    var le = [], tl = [], i, y, x, lx = x0, ly = y0;
    for (i = 0; i < ys.length; i++) {
      y = ys[i];
      if (i === 0) x = x0;
      else {
        var tn = (rakeF && y > yRake - 1e-6 && ys[i - 1] >= yRake - 1e-6) ? Math.tan(wg.rake.sw * Math.PI / 180) : tan;
        if (rakeF && ys[i - 1] < yRake - 1e-6 && y > yRake + 1e-6) tn = tan;
        x = lx + (y - ly) * tn;
      }
      le.push([x, y]); tl.push([x + chord(y), y]); lx = x; ly = y;
    }
    // 梢部：raked 机型再延伸一小段
    var last = le[le.length - 1], lastT = tl[tl.length - 1];
    if (tipLen.dy > 0.01) {
      var tn2 = Math.tan((wg.rake ? wg.rake.sw : wg.sw + 8) * Math.PI / 180);
      if (s.tip === 'rake' || s.tip === 'fence') {
        le.push([last[0] + tipLen.dy * tn2, yTip]); tl.push([lastT[0] + tipLen.dy * tn2 * 0.92, yTip]);
      } else {
        le.push([last[0] + tipLen.dy * tan, yTip]); tl.push([lastT[0] + tipLen.dy * tan * 0.9, yTip]);
      }
    }
    return { le: le, te: tl, y0: y0, tipY: yTip };
  }
  /* 翼尖设备：主体机翼收到 span/2 - dy，翼尖设备占 dy 的展向长度 */
  function tipExtra(s) {
    var span = s.span;
    switch (s.tip) {
      case 'rake': return { dy: span * 0.036 };
      case 'fence': return { dy: span * 0.012 };
      case 'sharklet': case 'at': case 'c919': case 'curved': return { dy: 0.0 };
      default: return { dy: 0 };
    }
  }

  /* ---------- 共用：渐变、发动机位置、机翼插值 ---------- */
  function defs(id, opt, raw) {
    var c1 = (opt && opt.c1) || '#3c5ee0', c2 = (opt && opt.c2) || '#592ec7';
    return '<defs>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#f7f9fd"/><stop offset=".55" stop-color="#e6ebf5"/><stop offset=".84" stop-color="#c5cfe2"/><stop offset="1" stop-color="#9aa8c4"/></linearGradient>' +
      '<linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fadc8"/><stop offset=".3" stop-color="#f1f4fa"/><stop offset=".5" stop-color="#ffffff"/><stop offset=".7" stop-color="#eef1f8"/><stop offset="1" stop-color="#9fadc8"/></linearGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfe"/><stop offset="1" stop-color="#c4cee2"/></linearGradient>' +
      '<linearGradient id="' + id + 't" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c1 + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#37466e"/><stop offset=".5" stop-color="#17213f"/><stop offset="1" stop-color="#0b1226"/></linearGradient>' +
      '<linearGradient id="' + id + 'k" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#8ea6c6"/><stop offset=".2" stop-color="#4a6288"/><stop offset=".62" stop-color="#26354f"/><stop offset="1" stop-color="#151e33"/></linearGradient>' +
      '<linearGradient id="' + id + 'a" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#2b4a63"/><stop offset=".35" stop-color="#12273b"/><stop offset="1" stop-color="#070f1b"/></linearGradient>' + (raw ? '<linearGradient id="' + id + 's" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#a9cdea" stop-opacity=".30"/><stop offset=".4" stop-color="#7fa8cc" stop-opacity=".07"/><stop offset="1" stop-color="#7fa8cc" stop-opacity="0"/></linearGradient>' : '') + '' +
      '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="' + id + 'o"><stop offset="0" stop-color="#1b2540" stop-opacity=".42"/><stop offset="1" stop-color="#1b2540" stop-opacity="0"/></radialGradient>' +
      '</defs>';
  }
  function interp(pts, y) {
    for (var i = 1; i < pts.length; i++) if (y <= pts[i][1] + 1e-9) {
      var a = pts[i - 1], b = pts[i], t = b[1] === a[1] ? 0 : (y - a[1]) / (b[1] - a[1]);
      return a[0] + (b[0] - a[0]) * t;
    }
    return pts[pts.length - 1][0];
  }
  function leAt(wp, y) { return interp(wp.le, y); }
  function teAt(wp, y) { return interp(wp.te, y); }
  /* 发动机（右半边）：x=进气口前端，y=离机身中线距离，每个短舱一项 */
  function engineXY(s, wp) {
    var out = [], b2 = wp.tipY, y0 = wp.y0, i, ys = (s.eng || []).slice();
    if (s.f.ne === 2) ys = ys.slice(0, 1);
    else if (s.f.ne === 4 && ys.length < 2) ys = ys.concat([ys[0] + 0.2]);
    for (i = 0; i < ys.length; i++) {
      var y = y0 + (b2 - y0) * ys[i];
      out.push({ y: y, x: leAt(wp, y) - s.nl * 0.62 });
    }
    return out;
  }

  /* ---------- 俯视图 ---------- */
  /* 协和风挡：依据网友手绘三视图（AéROSPATIALE-BAC CONCORDE，非工程图，侧视约 29.4 px/m，机鼻尖量起）量取，整体待核验。
     侧视：[x0,x1,h]（米；h 为窗高，沿机头上缘）。平飞（面罩升起）：A 4.5–6.1、B 6.1–7.2、侧窗 7.15–8.5；下放（面罩落下）：A 4.5–5.45、B 5.5–5.9、C 5.95–6.5、侧窗 6.6–7.9。
     俯视：每侧 3 条扇形风挡（前端 x≈4.4 m，后端 x≈6.8 m），边界 u=[前,后]。正视（面罩落下）：中间 1 块大窗 + 每侧 2 块斜窗，尺度约 27.9 px/m（机身直径 3.3 m）。 */
  /* 协和侧视：依据带尺寸的三视图（61.66 m 全长，约 20.4 px/m，机鼻尖量起；含平飞 / 下放 12.5° 两张）量取轮廓与窗位，数值为“距机鼻尖 x（米）, 机身高度 D 的比例（自腹线向上）”。
     该图为公开的线稿三视图，非厂家图纸，窗口位置仍标待核验。 */
  var CONC = {
    up: {
      top: [[0, .22], [.6, .239], [1.76, .328], [2.75, .388], [3.73, .448], [4.71, .507], [5.69, .597], [6.67, .701], [7.65, .776], [8.63, .82], [9.61, .851], [10.6, .896], [11.6, .925], [12.5, .955], [13.5, .97], [15.5, 1], [23.5, .985], [30.5, .98], [37.3, .955], [41.2, .925], [43.3, .92], [51.3, .89], [57.2, .85], [61.66, .78]],
      bot: [[61.66, .78], [59.1, .55], [56.7, .38], [54.7, .25], [52.5, .12], [50, .03], [47, -.03], [40, -.05], [34, -.05], [25, -.03], [16.5, 0], [13.5, .03], [11.6, .045], [9.6, .075], [7.65, .09], [5.69, .119], [3.73, .149], [1.37, .194], [0, .22]],
      seam: [[6.52, .537], [6.18, .418], [6.03, .269], [6.08, .134], [6.23, .09]],
      slit: [5.4, 6.45, .16], side: [[6.55, 6.98, .28], [7.1, 7.45, .28]]
    },
    dn: {
      top: [[0.2, -.235], [.98, -.088], [2.94, .162], [3.73, .265], [4.71, .368], [5.69, .456], [6.18, .50], [6.67, .647], [7.06, .765], [7.65, .78], [8.63, .82], [9.6, .853], [10.6, .897], [11.6, .926], [13.5, .97], [15.5, 1], [23.5, .985], [30.5, .98], [37.3, .955], [41.2, .925], [43.3, .92], [51.3, .89], [57.2, .85], [61.66, .78]],
      bot: [[61.66, .78], [59.1, .55], [56.7, .38], [54.7, .25], [52.5, .12], [50, .03], [47, -.03], [40, -.05], [34, -.05], [25, -.03], [16.5, .015], [13.5, .044], [12.5, .059], [10.6, .074], [8.63, .103], [7.15, .103], [6.67, .088], [4.71, -.015], [3.73, -.059], [2.75, -.103], [1.76, -.147], [.98, -.19], [.2, -.235]],
      seam: [[6.18, .50], [6.03, .37], [6.08, .22], [6.27, .15]],
      wind: [[6.50, .555], [7.00, .745], [7.10, .73], [6.62, .535]], side: [[6.55, 6.98, .28], [7.1, 7.45, .28]]
    }
  };
  function top(f, opt) {
    opt = opt || {}; var s = spec(f), id = 'a' + (++uid), L = s.L, fw = s.fw, b2 = s.span / 2;
    var wp = wingPoly(s), pad = 3, H = (b2 + pad) * 2, W = L + pad * 2, cy = H / 2, hw = fw / 2;
    var X = function (x) { return (x + pad) * 10; }, Y = function (y) { return (cy - y) * 10; };
    var pt = function (x, y) { return P(X(x), Y(y)); };
    var half = wp.le.concat(wp.te.slice().reverse());
    var path = function (pts, sg) { return 'M' + pts.map(function (p) { return pt(p[0], p[1] * sg); }).join('L') + 'Z'; };
    var tail = '', lines = '', n = s.noseL * 1.05, tl = s.tailL * 1.15, tw = hw * 0.14, sg;
    // 机翼板线：前缘缝翼、后缘襟翼与副翼
    var le = wp.le, te = wp.te, yA = wp.y0 + (wp.tipY - wp.y0) * 0.02, yB = wp.tipY * 0.985;
    [1, -1].forEach(function (sg2) {
      var f1 = [], f2 = [], k, ys = [wp.y0 + 0.4, wp.y0 + (wp.tipY - wp.y0) * 0.58, wp.y0 + (wp.tipY - wp.y0) * 0.62, wp.tipY * 0.96];
      // 襟翼线（占弦长 78%）
      [[ys[0], ys[1]], [ys[2], ys[3]]].forEach(function (seg) {
        var a = seg[0], b = seg[1];
        var ax = leAt(wp, a) + (teAt(wp, a) - leAt(wp, a)) * 0.74, bx = leAt(wp, b) + (teAt(wp, b) - leAt(wp, b)) * 0.74;
        lines += '<path d="M' + pt(ax, a * sg2) + 'L' + pt(bx, b * sg2) + '"/>';
      });
      var sa = wp.y0 + 0.6, sb2 = wp.y0 + (wp.tipY - wp.y0) * 0.95;
      lines += '<path d="M' + pt(leAt(wp, sa) + (teAt(wp, sa) - leAt(wp, sa)) * 0.12, sa * sg2) + 'L' + pt(leAt(wp, sb2) + (teAt(wp, sb2) - leAt(wp, sb2)) * 0.12, sb2 * sg2) + '"/>';
    });
    // 水平尾翼
    var stab = '';
    if (s.stab) {
      var sb = s.span * s.stab.span / 2, cr = s.L * s.stab.cr, xr = L - cr - L * 0.012, ct = cr * 0.34, tn = Math.tan(s.stab.sw * Math.PI / 180), sy0 = fw * 0.1;
      var pts = [[xr, sy0], [xr + (sb - sy0) * tn, sb], [xr + (sb - sy0) * tn + ct, sb], [xr + cr, sy0]];
      stab = '<path d="' + path(pts, 1) + '"/><path d="' + path(pts, -1) + '"/>';
    }
    var fus = 'M' + pt(0, 0) +
      'C' + pt(0, hw * 0.6) + ' ' + pt(n * 0.32, hw) + ' ' + pt(n, hw) + 'L' + pt(L - tl, hw) +
      'C' + pt(L - tl * 0.42, hw) + ' ' + pt(L - tl * 0.12, tw * 1.7) + ' ' + pt(L, tw) + 'L' + pt(L, -tw) +
      'C' + pt(L - tl * 0.12, -tw * 1.7) + ' ' + pt(L - tl * 0.42, -hw) + ' ' + pt(L - tl, -hw) + 'L' + pt(n, -hw) +
      'C' + pt(n * 0.32, -hw) + ' ' + pt(0, -hw * 0.6) + ' ' + pt(0, 0) + 'Z';
    var eng = '', nd = s.nd, nl = s.nl;
    engineXY(s, wp).forEach(function (e) {
      [1, -1].forEach(function (sg3) {
        var x = e.x, y = e.y * sg3, r = nd / 2;
        eng += '<g>' +
          '<path class="ac-pylon" d="M' + pt(x + nl * 0.3, y) + 'L' + pt(x + nl * 0.95, y + sg3 * nd * 0.0) + 'L' + pt(x + nl * 1.12, y - sg3 * nd * 0.02) + 'L' + pt(x + nl * 0.5, y) + 'Z"/>' +
          '<path class="ac-eng" fill="url(#' + id + 'h)" d="M' + pt(x + nd * 0.12, y + r) + 'L' + pt(x + nl * 0.74, y + r * 0.96) + 'L' + pt(x + nl * 0.97, y + r * 0.5) + 'L' + pt(x + nl * 0.97, y - r * 0.5) + 'L' + pt(x + nl * 0.74, y - r * 0.96) + 'L' + pt(x + nd * 0.12, y - r) + 'Q' + pt(x - 0.03, y) + ' ' + pt(x + nd * 0.12, y + r) + 'Z"/>' +
          '<ellipse class="ac-inlet" cx="' + (X(x) + nd * 1.3) + '" cy="' + Y(y) + '" rx="' + (nd * 1.1) + '" ry="' + (r * 8.6) + '"/>' +
          '<ellipse class="ac-hub" cx="' + (X(x) + nd * 2.2) + '" cy="' + Y(y) + '" rx="' + (nd * 0.5) + '" ry="' + (r * 2.6) + '"/></g>';
      });
    });
    // 翼尖设备（俯视的小翼）
    var tipDev = '';
    var tx = wp.le[wp.le.length - 1][0], ttx = wp.te[wp.te.length - 1][0], ty = wp.tipY;
    if (s.tip === 'sharklet' || s.tip === 'curved' || s.tip === 'c919' || s.tip === 'at') {
      [1, -1].forEach(function (g) { tipDev += '<path class="ac-tipdev" d="M' + pt(tx + (ttx - tx) * 0.1, ty * g) + 'L' + pt(ttx + 0.4, ty * g) + 'L' + pt(ttx + 0.7, (ty + 0.38) * g) + 'L' + pt(tx + (ttx - tx) * 0.5, (ty + 0.34) * g) + 'Z"/>'; });
    }
    // 风挡（俯视：两块并排的窗）
    var cp = '<path class="ac-win" d="M' + pt(n * 0.38, hw * 0.52) + 'L' + pt(n * 0.64, hw * 0.46) + 'L' + pt(n * 0.64, hw * 0.06) + 'L' + pt(n * 0.40, hw * 0.1) + 'Z"/>' +
      '<path class="ac-win" d="M' + pt(n * 0.38, -hw * 0.52) + 'L' + pt(n * 0.64, -hw * 0.46) + 'L' + pt(n * 0.64, -hw * 0.06) + 'L' + pt(n * 0.40, -hw * 0.1) + 'Z"/>';
    if (RAW[s.cp]) cp = rawTop(RAW[s.cp], pt).replace(/url\(#TOPK\)/g, 'url(#' + id + 'a)').replace(/url\(#TOPS\)/g, 'url(#' + id + 's)');
    var wing = '<path class="ac-wing" fill="url(#' + id + 'w)" d="' + path(half, 1) + '"/><path class="ac-wing" fill="url(#' + id + 'w)" d="' + path(half, -1) + '"/>';
    return '<svg class="ac-svg ac-top" viewBox="0 0 ' + Math.round(W * 10) + ' ' + Math.round(H * 10) + '" role="img" aria-label="' + TH.esc(opt.label || f.id) + '" xmlns="http://www.w3.org/2000/svg">' +
      defs(id, opt, RAW[s.cp]) + '<g class="ac-body">' + (stab ? '<g class="ac-wing ac-stab" fill="url(#' + id + 'w)">' + stab + '</g>' : '') + wing +
      '<g class="ac-panel">' + lines + '</g>' + tipDev + eng + '<path class="ac-fus" fill="url(#' + id + 'h)" d="' + fus + '"/>' + cp + '</g></svg>';
  }

  /* ---------- 侧视图 ---------- */
  function side(f, opt) {
    opt = opt || {};
    var s = spec(f), id = 'a' + (++uid), L = s.L, D = s.D, gc = s.gc, y0 = gc, y1 = gc + D, conc = f.art === 'conc';
    if (conc && opt.nose === 'down') { s.cdn = 1; s.nt = 0.16; s.bt = 0.06; }                // 协和：机头下放（起降）状态
    var pad = 3, W = L + pad * 2, Hh = s.H + 2.6;
    var X = function (x) { return (x + pad) * 10; }, Y = function (y) { return (Hh - y) * 10 - 12; };
    var pt = function (x, y) { return P(X(x), Y(y)); };
    var fw = s.fw, n = s.noseL, tl = s.tailL, yt = y0 + s.nt * D, ytip = y0 + s.tt * D, hump = s.hump;
    var c1 = opt.c1 || '#3c5ee0', c2 = opt.c2 || '#592ec7', name = opt.name || 'THALVER';
    var wp = wingPoly(s), dih = Math.tan((s.wing.dih || 5) * Math.PI / 180), wy = wp.y0;
    var wLow = function (y) { return y0 + 0.12 * D + (y - wy) * dih; };         // 机翼下表面高度
    var thick = function (y) { return Math.max(0.16, (s.wing.cr || 8) * 0.13 * (1 - (y - wy) / (wp.tipY - wy + 1e-6)) + 0.16); };

    /* 机身轮廓 */
    var cst = conc ? (s.cdn ? CONC.dn : CONC.up) : null, cpts = function (tb) { return tb.map(function (q) { return pt(q[0], y0 + q[1] * D).split(' ').map(Number); }); };
    var d = 'M' + pt(0, conc ? y0 + cst.top[0][1] * D : yt);
    if (conc) d += smoothOpen(cpts(cst.top), .17);
    else if (hump) {
      var hx = function (r) { return L * r; }, ha = n * 1.0;
      var rp = RAW[s.cp] && RAW[s.cp].nose && RAW[s.cp].nose.roofPath;
      d += (rp ? smoothOpen(RAW[s.cp].nose.roof.map(function (q) { return pt(q[0], y0 + q[1] * D).split(' ').map(Number); }), .17) :
        'C' + pt(0, yt + s.na * D) + ' ' + pt(n * s.nb, y1 - 0.04 * D) + ' ' + pt(n * 0.9, y1) +
        'L' + pt(n * 1.0, y1) + 'C' + pt(ha + 4.2, y1) + ' ' + pt(ha + 3.4, y1 + hump.h) + ' ' + pt(ha + 8.5, y1 + hump.h)) +
        'L' + pt(hx(hump.b), y1 + hump.h) + 'C' + pt(hx(hump.b) + (hx(hump.c) - hx(hump.b)) * 0.55, y1 + hump.h) + ' ' + pt(hx(hump.c) - 1.4, y1 + 0.04) + ' ' + pt(hx(hump.c), y1);
    } else if (RAW[s.cp] && RAW[s.cp].nose && RAW[s.cp].nose.roofPath) d += smoothOpen(RAW[s.cp].nose.roof.map(function (q) { return pt(q[0], y0 + q[1] * D).split(' ').map(Number); }), .17);
    else d += 'C' + pt(0, yt + s.na * D) + ' ' + pt(n * s.nb, y1 - 0.04 * D) + ' ' + pt(n * 0.9, y1);
    d += (conc ? '' : 'L' + pt(L - tl, y1) +
      'C' + pt(L - tl * 0.5, y1) + ' ' + pt(L - tl * 0.14, ytip + 0.22 * D) + ' ' + pt(L, ytip + 0.07 * D) + 'L' + pt(L, ytip - 0.07 * D) +
      'C' + pt(L - tl * 0.1, ytip - 0.2 * D) + ' ' + pt(L - tl * 0.62, y0) + ' ' + pt(L - tl, y0)) +
      (conc ? 'L' + pt(cst.bot[0][0], y0 + cst.bot[0][1] * D) + smoothOpen(cpts(cst.bot), .17) + 'Z' : RAW[s.cp] && RAW[s.cp].nose && RAW[s.cp].nose.belly ? 'L' + pt(RAW[s.cp].nose.belly[0][0], y0) + smoothOpen(RAW[s.cp].nose.belly.map(function (q) { return pt(q[0], y0 + q[1] * D).split(' ').map(Number); }), .17) + 'Z' : 'L' + pt(n * (s.bx || 1.15), y0) + 'C' + pt(n * (s.bx || 1.15) * 0.478, y0) + ' ' + pt(0.1, yt - s.bt * D) + ' ' + pt(0, yt) + 'Z');

    /* 尾翼 */
    if (conc) { s.H = y0 + 2.49 * D; ytip = y0 + 0.78 * D; }
    var fin = s.fin, fh = s.H - y1, rootTE = L - L * 0.014, rootLE = rootTE - L * fin.cr, tipLE = rootLE + fh * Math.tan(fin.sw * Math.PI / 180), tipCh = L * fin.ct, fy = y1 - D * 0.12;
    if (conc) { rootLE = 45.0; tipLE = 52.9; tipCh = 3.3; rootTE = 57.2; fy = y0 + 0.88 * D; }
    var finD = 'M' + pt(rootLE, fy) + 'Q' + pt((rootLE + tipLE) / 2 + 0.2, (fy + s.H) / 2) + ' ' + pt(tipLE, s.H - 0.35) + 'Q' + pt(tipLE + 0.1, s.H) + ' ' + pt(tipLE + 0.7, s.H) + 'L' + pt(tipLE + tipCh, s.H) + 'L' + pt(rootTE + 0.5, y1 - D * 0.30) + 'L' + pt(rootTE, fy) + 'Z';
    if (conc) {
      var fpt = [[43.3, .92], [46.4, 1.2], [49.3, 1.54], [50.8, 1.87], [52.2, 2.2], [52.9, 2.49]];
      finD = 'M' + pt(fpt[0][0], y0 + fpt[0][1] * D) + smoothOpen(fpt.map(function (q) { return pt(q[0], y0 + q[1] * D).split(' ').map(Number); }), .17) + 'L' + pt(56.2, y0 + 2.49 * D) + 'L' + pt(57.2, y0 + .84 * D) + 'L' + pt(43.3, y0 + .80 * D) + 'Z';
    }
    var dorsal = fin.dorsal || f.art === 'a320' || f.art === 'a320k' || f.art === 'a330' || f.art === 'a330k' || f.art === 'a350' || f.art === 'a350k' ? '<path class="ac-fus" fill="url(#' + id + 'b)" d="M' + pt(rootLE - L * 0.07, y1 - 0.05) + 'Q' + pt(rootLE - L * 0.02, y1 + 0.1) + ' ' + pt(rootLE + 0.6, fy + 0.4) + 'L' + pt(rootLE + 0.6, y1 - 0.2) + 'Z"/>' : '';
    var rudder = '<path class="ac-seam" d="M' + pt(tipLE + tipCh * 0.2 + (rootTE - tipLE - tipCh) * 0.0 + fh * 0.0, s.H - 0.1) + 'L' + pt(rootTE - L * fin.cr * 0.22, fy + 0.2) + '"/>';
    if (conc) rudder = '<path class="ac-seam" d="M' + pt(54.6, y0 + 2.45 * D) + 'L' + pt(55.0, y0 + .88 * D) + '"/><ellipse class="ac-seam" cx="' + X(53.6) + '" cy="' + Y(y0 + 1.8 * D) + '" rx="27" ry="1.8"/>';
    /* 平尾（近侧，侧视是一条薄楔形）*/
    var stabD = '';
    if (s.stab) {
      var cr = L * s.stab.cr, sx0 = L - cr - L * 0.012, sb = s.span * s.stab.span / 2, sy = ytip + D * 0.02, sw = Math.tan(s.stab.sw * Math.PI / 180);
      stabD = 'M' + pt(sx0, sy) + 'L' + pt(sx0 + (sb - fw / 2) * sw, sy + sb * 0.07) + 'L' + pt(sx0 + (sb - fw / 2) * sw + cr * 0.34, sy + sb * 0.07 - 0.08) + 'L' + pt(sx0 + cr, sy - 0.12) + 'Z';
    }
    /* 机翼（近侧，侧视投影）*/
    var rLE = wp.le[0], rTE = wp.te[0], tLE = wp.le[wp.le.length - 1], tTE = wp.te[wp.te.length - 1];
    var wingD = 'M' + pt(rLE[0], wLow(rLE[1]) + thick(rLE[1]) * 0.7) + 'L' + pt(tLE[0], wLow(tLE[1]) + 0.2) + 'L' + pt(tTE[0], wLow(tTE[1]) + 0.04) + 'L' + pt(rTE[0], wLow(rTE[1]) - 0.1) + 'Z';
    var tipD = '', tipx = tLE[0], tipy = wLow(tLE[1]) + 0.1, tc = tTE[0] - tLE[0];
    switch (s.tip) {
      case 'sharklet': tipD = 'M' + pt(tipx + tc * 0.12, tipy) + 'L' + pt(tipx + tc * 0.74, tipy) + 'Q' + pt(tipx + tc * 0.98, tipy + 0.7) + ' ' + pt(tipx + tc * 1.06, tipy + 2.3) + 'Q' + pt(tipx + tc * 0.5, tipy + 1.0) + ' ' + pt(tipx + tc * 0.14, tipy) + 'Z'; break;
      case 'curved': tipD = 'M' + pt(tipx + tc * 0.06, tipy) + 'L' + pt(tipx + tc * 0.8, tipy) + 'Q' + pt(tipx + tc * 1.12, tipy + 0.5) + ' ' + pt(tipx + tc * 1.2, tipy + 2.9) + 'Q' + pt(tipx + tc * 0.7, tipy + 1.1) + ' ' + pt(tipx + tc * 0.2, tipy) + 'Z'; break;
      case 'at': tipD = 'M' + pt(tipx + 0.3, tipy) + 'L' + pt(tipx + tc * 0.92, tipy) + 'L' + pt(tipx + tc * 1.14, tipy + 2.4) + 'L' + pt(tipx + tc * 0.55, tipy + 0.2) + 'Z' + 'M' + pt(tipx + 0.9, tipy) + 'L' + pt(tipx + tc * 0.8, tipy) + 'L' + pt(tipx + tc * 0.95, tipy - 0.95) + 'L' + pt(tipx + 1.8, tipy - 0.05) + 'Z'; break;
      case 'c919': tipD = 'M' + pt(tipx + 0.4, tipy) + 'L' + pt(tipx + tc * 0.88, tipy) + 'L' + pt(tipx + tc * 1.2, tipy + 2.0) + 'L' + pt(tipx + tc * 0.55, tipy + 0.3) + 'Z'; break;
      case 'fence': tipD = 'M' + pt(tipx + 0.2, tipy) + 'L' + pt(tipx + tc * 0.9, tipy) + 'L' + pt(tipx + tc * 1.0, tipy + 1.5) + 'L' + pt(tipx + tc * 0.3, tipy + 0.4) + 'Z'; break;
    }
    /* 发动机与挂架 */
    var hasChev = { a350: 1, b787: 1, b787k: 1, b787k10: 1, b737: 1, a220: 1, a220k: 1, b737k: 1 }[s.cp];
    var chev = function (ex, ec, r, nl) {
      if (!hasChev) return '';
      var k, dd2 = 'M' + pt(ex + nl * 0.94, ec + r * 0.8), m = 9;
      for (k = 1; k <= m; k++) dd2 += 'L' + pt(ex + nl * (k % 2 ? 1.02 : 0.94), ec + r * (0.8 - 1.6 * k / m));
      return '<path class="ac-chev" d="' + dd2 + 'Z"/>';
    };
    var engG = '';
    engineXY(s, wp).forEach(function (e, i) {
      var nd = s.nd, nl = s.nl, r = nd / 2, wl = wLow(e.y) - 0.1;
      var ec = Math.max(r + 0.55, wl - r - 0.22), ex = e.x, tipc = opt.c1 || '#3c5ee0';
      engG += '<g class="ac-engg">' +
        '<path class="ac-pylon" d="M' + pt(ex + nl * 0.2, ec + r * 0.9) + 'L' + pt(ex + nl * 0.9, ec + r * 0.9) + 'L' + pt(ex + nl * 1.12, wl + 0.45) + 'L' + pt(ex + nl * 0.34, wl + 0.45) + 'Z"/>' +
        '<path class="ac-eng" fill="url(#' + id + 'b)" d="M' + pt(ex + r * 0.1, ec + r * 0.82) + 'Q' + pt(ex + nl * 0.14, ec + r * 1.04) + ' ' + pt(ex + nl * 0.34, ec + r) + 'L' + pt(ex + nl * 0.66, ec + r * 0.96) + 'Q' + pt(ex + nl * 0.88, ec + r * 0.82) + ' ' + pt(ex + nl * 0.99, ec + r * 0.4) + 'L' + pt(ex + nl * 0.99, ec - r * 0.4) + 'Q' + pt(ex + nl * 0.88, ec - r * 0.82) + ' ' + pt(ex + nl * 0.66, ec - r * 0.96) + 'L' + pt(ex + nl * 0.34, ec - r) + 'Q' + pt(ex + nl * 0.14, ec - r * 1.04) + ' ' + pt(ex + r * 0.1, ec - r * 0.82) + 'Q' + pt(ex - 0.04, ec) + ' ' + pt(ex + r * 0.1, ec + r * 0.82) + 'Z"/>' +
        '<path d="M' + pt(ex + 0.02, ec + r * 0.7) + 'Q' + pt(ex - 0.06, ec) + ' ' + pt(ex + 0.02, ec - r * 0.7) + '" fill="none" stroke="' + tipc + '" stroke-width="' + Math.max(2, nd * 0.9) + '" stroke-linecap="round"/>' +
        '<ellipse class="ac-inlet" cx="' + X(ex + r * 0.34) + '" cy="' + Y(ec) + '" rx="' + (r * 1.1) + '" ry="' + (r * 7.4) + '"/>' +
        '<path class="ac-core" d="M' + pt(ex + nl * 0.92, ec + r * 0.34) + 'L' + pt(ex + nl * 1.14, ec + r * 0.16) + 'L' + pt(ex + nl * 1.14, ec - r * 0.16) + 'L' + pt(ex + nl * 0.92, ec - r * 0.34) + 'Z"/>' +
        '<path class="ac-seam" d="M' + pt(ex + nl * 0.34, ec + r) + 'L' + pt(ex + nl * 0.34, ec - r) + '"/>' + chev(ex, ec, r, nl) + '</g>';
    });
    /* 起落架 */
    var big = D > 4.5, wr = D > 7 ? 0.8 : big ? 0.72 : 0.5, mx = rTE[0] + 1.0, nx = n * 0.8, gear = '<g class="ac-gear">';
    gear += '<path class="ac-strut" d="M' + pt(nx, y0 + 0.1) + 'L' + pt(nx, wr) + '"/><circle cx="' + X(nx) + '" cy="' + Y(wr) + '" r="' + (wr * 10) + '"/><circle class="ac-hubcap" cx="' + X(nx) + '" cy="' + Y(wr) + '" r="' + (wr * 4.2) + '"/>';
    var axles = D > 7 || (f.art === 'b747' || f.art === 'b747k' || f.art === 'b747f') ? [-2.6, -0.9, 0.9, 2.6] : big ? [-1.75, 0, 1.75] : [-0.5, 0.5].slice(0, 1);
    if (!big) axles = [0];
    gear += '<path class="ac-strut" d="M' + pt(mx, y0 + 0.2) + 'L' + pt(mx, wr + 0.3) + '"/>';
    if (big) gear += '<path class="ac-strut" d="M' + pt(mx + axles[0], wr) + 'L' + pt(mx + axles[axles.length - 1], wr) + '"/>';
    axles.forEach(function (dx) { gear += '<circle cx="' + X(mx + dx) + '" cy="' + Y(wr) + '" r="' + (wr * 10) + '"/><circle class="ac-hubcap" cx="' + X(mx + dx) + '" cy="' + Y(wr) + '" r="' + (wr * 4.2) + '"/>'; });
    gear += '</g>';
    if (conc) {                                    // 协和：翼、发动机舱、起落架按带尺寸三视图的侧视量取（x 为距机头米数，y 为离机腹的 D 分数）
      var cP = function (arr) { return arr.map(function (q) { return pt(q[0], y0 + q[1] * D); }).join('L'); };
      wingD = 'M' + cP([[17.5, .28], [20.4, .38], [24.8, .355], [31.4, .30], [36.3, .27], [41, .27], [44.4, .28], [47.8, .22], [47.9, -.19], [44.4, -.16], [41.2, -.015], [35, .04], [29.7, .07], [24.8, .17], [20.4, .27]]) + 'Z';
      tipD = '';
      engG = '<path class="ac-eng" fill="url(#' + id + 'b)" d="M' + cP([[35.5, .06], [36.7, -.31], [37.9, -.39], [44.4, -.45], [47.2, -.44], [47.9, -.38], [47.9, -.19], [47.0, -.17], [44.4, -.16], [41.2, -.015], [38, .02]]) + 'Z"/>' +
        '<path class="ac-seam" d="M' + pt(46.9, y0 - .17 * D) + 'L' + pt(46.9, y0 - .44 * D) + 'M' + pt(45.1, y0 - .10 * D) + 'L' + pt(46.4, y0 + .22 * D) + '"/>' +
        '<rect class="ac-seam" x="' + X(40.1) + '" y="' + Y(y0 - .10 * D) + '" width="' + 9 + '" height="' + (D * 1.3) + '" rx="1"/>' +
        '<path class="ac-seam" d="M' + pt(54.7, y0 + .27 * D) + 'L' + pt(56.5, y0 + .12 * D) + '"/>';
      var gwN = 0.43, gwM = 0.65, gx = 18.9, mx2 = 37.2;
      gear = '<g class="ac-gear"><path class="ac-strut" d="M' + pt(gx, y0 - .02 * D) + 'L' + pt(gx, gwN) + 'M' + pt(20.2, y0 - .03 * D) + 'L' + pt(19.1, y0 - .70 * D) + '"/>' +
        '<circle cx="' + X(gx) + '" cy="' + Y(gwN) + '" r="' + (gwN * 10) + '"/><circle class="ac-hubcap" cx="' + X(gx) + '" cy="' + Y(gwN) + '" r="' + (gwN * 4.2) + '"/>' +
        '<path class="ac-strut" d="M' + pt(mx2, y0 - .30 * D) + 'L' + pt(mx2, gwM) + 'M' + pt(mx2 - 0.95, gwM) + 'L' + pt(mx2 + 0.95, gwM) + '"/>' +
        [-0.95, 0.95].map(function (dx) { return '<circle cx="' + X(mx2 + dx) + '" cy="' + Y(gwM) + '" r="' + (gwM * 10) + '"/><circle class="ac-hubcap" cx="' + X(mx2 + dx) + '" cy="' + Y(gwM) + '" r="' + (gwM * 4.2) + '"/>'; }).join('') + '</g>';
    }
    /* 机身表面：窗、门、驾驶舱、涂装 */
    var cargo = f.cat === 'cargo', ckp = CK[s.cp] || CK.a320; if (RAW[s.cp]) ckp = { p: [{ x: [0, 0, 5.3, 5.3] }] };
    var wy2 = y0 + D * ((RAW[s.cp] && RAW[s.cp].winV) || (s.dd ? 0.5 : 0.64)), lastX = conc ? 8.0 : ckp.p[ckp.p.length - 1].x[3], door1 = conc ? 12.6 : (RAW[s.cp] && RAW[s.cp].door1) || lastX + (D > 4.5 ? 1.5 : 1.15), wx1 = conc ? 43.2 : L - tl * 0.98, wx0 = conc ? 14.1 : (RAW[s.cp] && RAW[s.cp].win0) || door1 + 1.15;
    var doors = conc ? [12.6, 26.8, 44.4] : [door1].concat([0.2, 0.43, 0.6, 0.78, 0.93].map(function (r) { return door1 + (wx1 - door1) * r; }));
    if (cargo) doors = [door1, wx1 - (wx1 - door1) * 0.07];
    var segs = [wx0];
    if (wx0 < door1 - 1.5) { segs.push(door1 - 0.75); segs.push(door1 + 0.75); }
    doors.slice(1).forEach(function (dx) { segs.push(dx - 0.75); segs.push(dx + 0.75); });
    segs.push(wx1);
    var windows = '', i;
    if (!cargo) {
      for (i = 0; i < segs.length; i += 2) if (segs[i + 1] - segs[i] > 0.9) windows += '<path d="M' + pt(segs[i], wy2) + 'L' + pt(segs[i + 1], wy2) + '"/>';
      if (s.dd) { var rr = RAW[s.cp] || {}, yu = y0 + D * (rr.upperV || 0.79); windows += '<path d="M' + pt(rr.upper0 || wx0 + 3, yu) + 'L' + pt(rr.upper1 || wx1 - 2, yu) + '"/>'; }
      var rU = RAW[s.cp] && RAW[s.cp].upperV, yU = rU ? y0 + D * rU : y1 + (hump ? hump.h : 0) * 0.5, xU0 = rU ? RAW[s.cp].upper0 : n * 1.0 + 9.4;
      if (hump && !(f.md || '').match(/F$/)) windows += '<path d="M' + pt(xU0, yU) + 'L' + pt(rU ? RAW[s.cp].upper1 : hump.c * L - 3.4, yU) + '"/>';
      if (hump && (f.md || '').match(/F$/)) windows += '<path d="M' + pt(xU0, yU) + 'L' + pt(xU0 + 3, yU) + '"/>';
    }
    var doorH = D * 0.36, doorD = doors.map(function (dx) { return '<rect x="' + (X(dx) - 5.6) + '" y="' + (Y(wy2 + doorH * 0.62)) + '" width="11.2" height="' + (doorH * 10) + '" rx="3.4"/>'; }).join('');
    if (cargo) doorD += '<rect x="' + X(door1 + 3.2) + '" y="' + Y(y0 + D * 0.86) + '" width="' + 52 + '" height="' + (D * 5.2) + '" rx="2.4" stroke-dasharray="3 2"/>';
    var cockpit = cockpitShape(s, pt, y1, n, hump, id);
    var ch0 = RAW[s.cp] ? (RAW[s.cp].ch0 != null ? RAW[s.cp].ch0 : 0.30) : 0.46; var cheat = '<path d="M' + pt(0, y0 + D * ch0) + 'L' + pt(conc ? 48 : L - tl * 0.5, y0 + D * ch0) + 'Q' + pt(conc ? 56 : L - tl * 0.1, y0 + D * 0.5) + ' ' + pt(L + 1, y0 + D * 0.74) + 'L' + pt(L + 1, y0 + D * 0.66) + 'Q' + pt(conc ? 56 : L - tl * 0.1, y0 + D * 0.42) + ' ' + pt(conc ? 48 : L - tl * 0.5, y0 + D * (ch0 - 0.06)) + 'L' + pt(0, y0 + D * (ch0 - 0.06)) + 'Z" fill="' + c1 + '"/>';
    var d1 = (cargo || conc) ? doors[0] : doors[1], d2 = (cargo || conc) ? doors[1] : (doors[2] || doors[1] + 12), gapW = d2 - d1 - 2.2, nameLen = Math.max(5, name.length) * 0.66, nameSz = Math.min(0.3 * D, gapW / nameLen), nameW = nameSz * nameLen, nameX = d1 + 1.1 + (gapW - nameW) / 2;
    var title = '<text x="' + X(nameX) + '" y="' + Y(wy2 + 0.14 * D) + '" class="ac-name" font-size="' + (nameSz * 10) + '" textLength="' + (nameW * 10) + '" lengthAdjust="spacingAndGlyphs" fill="' + c1 + '">' + TH.esc(name) + '</text>';
    var sheen = '<rect x="0" y="' + Y(y1 + (hump ? hump.h : 0)) + '" width="' + Math.round(W * 10) + '" height="' + (D * 3.6) + '" fill="url(#' + id + 's)" opacity=".55"/>';
    var belly = '<rect x="0" y="' + Y(y0 + D * 0.2) + '" width="' + Math.round(W * 10) + '" height="' + (D * 2.2) + '" fill="#a9b6d0" opacity=".55"/>';
    var fairing = conc ? '' : '<path class="ac-fus" fill="url(#' + id + 'b)" d="M' + pt(rLE[0] - 0.8, y0 + 0.2) + 'Q' + pt(rLE[0] + (rTE[0] - rLE[0]) * 0.5, y0 - 0.55) + ' ' + pt(rTE[0] + 3.0, y0 + 0.15) + 'Z"/>';
    var occl = conc ? '' : '<ellipse cx="' + X((rLE[0] + rTE[0]) / 2) + '" cy="' + Y(y0 + 0.9) + '" rx="' + ((rTE[0] - rLE[0]) * 6) + '" ry="' + (D * 1.2) + '" fill="url(#' + id + 'o)"/>';
    /* 垂尾：Logo 原图居中。取垂尾可见部分（四边形）的面积重心作为中心，大小按该处弦长与高度限制，不使用滤镜，保持原色。 */
    var fq = [[rootLE, y1], [tipLE, s.H], [tipLE + tipCh, s.H], [rootTE, y1]], ar = 0, cx = 0, cyy = 0, q;
    for (q = 0; q < 4; q++) { var p1 = fq[q], p2 = fq[(q + 1) % 4], cr0 = p1[0] * p2[1] - p2[0] * p1[1]; ar += cr0; cx += (p1[0] + p2[0]) * cr0; cyy += (p1[1] + p2[1]) * cr0; }
    cx /= (3 * ar); cyy /= (3 * ar);
    var tt = (cyy - y1) / (s.H - y1), xl = rootLE + (tipLE - rootLE) * tt, xr2 = rootTE + (tipLE + tipCh - rootTE) * tt, chord = xr2 - xl;
    var lw = Math.min(chord * 0.74, (s.H - y1) * 0.62 * 1.25), lh = Math.min((s.H - y1) * 0.62, chord * 0.74 * 1.2);
    var logo = opt.logo ? '<image class="ac-logo" href="' + TH.esc(opt.logo) + '" x="' + X(cx - lw / 2) + '" y="' + Y(cyy + lh / 2) + '" width="' + (lw * 10) + '" height="' + (lh * 10) + '" preserveAspectRatio="xMidYMid meet"/>' : '';
    var lights = '<g class="ac-lights"><circle class="ac-nav-r" cx="' + X(tLE[0] + (tTE[0] - tLE[0]) * 0.5) + '" cy="' + Y(wLow(tLE[1]) + 0.3) + '" r="2"/><circle class="ac-strobe" cx="' + X(tTE[0] + 0.1) + '" cy="' + Y(wLow(tTE[1]) + 0.1) + '" r="2.4"/><circle class="ac-strobe" style="animation-delay:.55s" cx="' + X(L - 0.15) + '" cy="' + Y(ytip + D * 0.04) + '" r="2.4"/><circle class="ac-beacon" cx="' + X(L * 0.5) + '" cy="' + Y(y1 - 0.16) + '" r="1.9"/><circle class="ac-landl" cx="' + X(rLE[0] - 1.2) + '" cy="' + Y(y0 + 0.28) + '" r="2.6"/></g>';
    var dark = opt.fin === 'dark', capH = (s.H - y1) * 0.07;
    var finFill = 'url(#' + id + (dark ? 'fd' : 'fl') + ')';
    var cap = (function () {
      var t0 = 1 - 0.075, xa = rootLE + (tipLE - rootLE) * t0, xb = rootTE + (tipLE + tipCh - rootTE) * t0, ya = y1 + (s.H - y1) * t0;
      return '<path class="ac-fincap" fill="url(#' + id + 'cg)" d="M' + pt(xa, ya) + 'L' + pt(tipLE, s.H) + 'L' + pt(tipLE + tipCh, s.H) + 'L' + pt(xb, ya) + 'Z"/>';
    })();
    return '<svg class="ac-svg ac-side" viewBox="0 0 ' + Math.round(W * 10) + ' ' + Math.round(Hh * 10) + '" role="img" aria-label="' + TH.esc(opt.label || f.id) + '" xmlns="http://www.w3.org/2000/svg">' +
      defs(id, opt, RAW[s.cp]) +
      '<clipPath id="' + id + 'c"><path d="' + d + '"/></clipPath><clipPath id="' + id + 'fc"><path d="' + finD + '"/></clipPath>' +
      '<linearGradient id="' + id + 'fl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9e1f1"/></linearGradient><linearGradient id="' + id + 'fd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d3a66"/><stop offset="1" stop-color="#141b36"/></linearGradient><linearGradient id="' + id + 'cg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c1 + '"/></linearGradient>' +
      '<ellipse class="ac-shadow" cx="' + (X(L / 2)) + '" cy="' + Y(-0.05) + '" rx="' + (L * 4.6) + '" ry="' + 7 + '"/>' +
      '<path class="ac-wing ac-far" fill="url(#' + id + 'w)" d="' + stabD + '"/>' +
      gear +
      '<path class="ac-fin" d="' + finD + '" fill="' + finFill + '"/>' + '<g clip-path="url(#' + id + 'fc)">' + cap + '</g>' + dorsal + rudder +
      '<path class="ac-fus" fill="url(#' + id + 'b)" d="' + d + '"/>' +
      '<g clip-path="url(#' + id + 'c)">' + belly + sheen + cheat + title + '<g class="ac-doors">' + doorD + '</g><g class="ac-windows">' + windows + '</g>' + cockpit + occl + '</g>' +
      '<path class="ac-outline" d="' + d + '"/>' + fairing +
      '<path class="ac-wing" fill="url(#' + id + 'w)" d="' + wingD + '"/>' + (tipD ? '<path class="ac-wing" fill="url(#' + id + 'w)" d="' + tipD + '"/>' : '') +
      engG + logo + lights + '</svg>';
  }

  /* 驾驶舱玻璃：风挡与侧窗。
     每个机型族单独给出窗格表（单位：米，从机头最前点量起），不再共用一套参数。
     x:[前下, 前上, 后下, 后上]；v:[前缘下沿高度, 后缘下沿高度]（占机身直径 D，从机腹量起）；to：窗上沿低于机头顶线的距离（占 D）；bg：下沿弧度。
     窗数与形状参照现实：A320 系为 1 块斜风挡 + 侧窗 + 滑动窗；737 窗格偏方正；777/767 为经典六窗（侧面可见三块）；
     787 窗大而高、下沿向后上扬；A350 为连成一片的黑色“面罩”；A380 驾驶舱在上层高位；747 在驼峰前下方；
     A220 窗最宽大；E2 窗格较小；协和仅有窄长的视窗。尺寸为示意，不是工程数据。 */
  var CK = {
    a320: { p: [{ x: [2.95, 3.30, 4.00, 4.10], v: [.640, .700], to: .05 }, { x: [4.14, 4.16, 4.92, 4.95], v: [.700, .720], to: .045 }, { x: [5.00, 5.02, 5.62, 5.58], v: [.722, .760], to: .04 }], wiper: 1 },
    a330: { p: [{ x: [3.55, 3.95, 4.80, 4.90], v: [.600, .680], to: .05 }, { x: [4.94, 4.96, 5.90, 5.93], v: [.680, .705], to: .045 }, { x: [5.98, 6.00, 6.72, 6.68], v: [.707, .750], to: .04 }], wiper: 1 },
    b737: { p: [{ x: [2.55, 3.00, 3.62, 3.72], v: [.600, .690], to: .05 }, { x: [3.76, 3.80, 4.66, 4.68], v: [.690, .700], to: .05 }, { x: [4.72, 4.74, 5.40, 5.40], v: [.702, .715], to: .05 }], wiper: 1 },
    c919: { p: [{ x: [2.75, 3.10, 3.90, 3.98], v: [.630, .700], to: .05 }, { x: [4.02, 4.05, 4.82, 4.84], v: [.700, .714], to: .045 }, { x: [4.90, 4.92, 5.55, 5.52], v: [.716, .742], to: .04 }], wiper: 1 },
    a220: { p: [{ x: [2.60, 3.00, 3.78, 3.86], v: [.610, .690], to: .045 }, { x: [3.90, 3.93, 4.72, 4.76], v: [.690, .730], to: .04, bg: -.012 }, { x: [4.80, 4.83, 5.34, 5.30], v: [.735, .770], to: .04 }], wiper: 1 },
    e2:   { p: [{ x: [2.35, 2.72, 3.36, 3.42], v: [.610, .690], to: .05 }, { x: [3.46, 3.48, 4.12, 4.16], v: [.690, .715], to: .05 }, { x: [4.20, 4.22, 4.72, 4.66], v: [.717, .755], to: .045 }], wiper: 1 },
    b767: { p: [{ x: [3.30, 3.80, 4.52, 4.62], v: [.600, .680], to: .045 }, { x: [4.66, 4.70, 5.50, 5.52], v: [.680, .700], to: .045 }, { x: [5.56, 5.58, 6.26, 6.24], v: [.702, .725], to: .045 }], wiper: 1 },
    b777: { p: [{ x: [3.70, 4.25, 5.00, 5.12], v: [.590, .670], to: .045 }, { x: [5.16, 5.20, 6.22, 6.26], v: [.670, .695], to: .045 }, { x: [6.30, 6.33, 7.12, 7.10], v: [.697, .722], to: .045 }], wiper: 1 },
    b787: { p: [{ x: [3.55, 4.10, 5.00, 5.15], v: [.600, .690], to: .04, bg: -.02 }, { x: [5.19, 5.26, 6.38, 6.48], v: [.690, .760], to: .04, bg: -.03 }, { x: [6.54, 6.60, 7.26, 7.20], v: [.765, .800], to: .04 }], wiper: 1 },
    a350: { mask: 1, p: [{ x: [3.85, 4.40, 5.25, 5.32], v: [.630, .675], to: .06 }, { x: [5.38, 5.40, 6.50, 6.58], v: [.675, .725], to: .06 }, { x: [6.64, 6.66, 7.20, 7.12], v: [.730, .760], to: .06 }], wiper: 1 },
    b747: { p: [{ x: [3.85, 4.40, 5.08, 5.20], v: [.560, .640], to: .04 }, { x: [5.24, 5.28, 6.12, 6.16], v: [.640, .662], to: .04 }, { x: [6.20, 6.22, 6.92, 6.90], v: [.664, .684], to: .04 }], wiper: 1 },
    a380: { p: [{ x: [5.55, 6.20, 7.10, 7.25], v: [.740, .800], to: .04 }, { x: [7.29, 7.32, 8.32, 8.35], v: [.800, .820], to: .04 }, { x: [8.40, 8.42, 9.12, 9.08], v: [.822, .850], to: .04 }], wiper: 1 }
  };

  /* A350 驾驶舱：依据真实 A350-1000 的正面/侧面照片提取的几何（单位：米，自机头最前点量起；v 为离机腹高度占 D 的比例）。
     要点：风挡不在机头顶线上，而在机头“侧脸”，侧视时是一条低而扁的黑色药丸形面罩（前端尖、后端圆、下缘近乎水平），
     内含 3 块可见玻璃（斜风挡、梯形侧窗、圆角滑动窗），玻璃周围有细亮金属边。 */
  /* 开放曲线：Catmull-Rom → 三次贝塞尔（起点为当前点） */
  function smoothOpen(pts, k) {
    var d = '', i, n = pts.length; k = k || 0.17;
    for (i = 0; i < n - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      d += 'C' + (p1[0] + (p2[0] - p0[0]) * k) + ' ' + (p1[1] + (p2[1] - p0[1]) * k) + ' ' + (p2[0] - (p3[0] - p1[0]) * k) + ' ' + (p2[1] - (p3[1] - p1[1]) * k) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d;
  }
  function smooth(pts, f) {
    var n = pts.length, d = 'M' + pts[0][0] + ' ' + pts[0][1], i, k = f || 0.18;
    for (i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + (p1[0] + (p2[0] - p0[0]) * k) + ' ' + (p1[1] + (p2[1] - p0[1]) * k) + ' ' + (p2[0] - (p3[0] - p1[0]) * k) + ' ' + (p2[1] - (p3[1] - p1[1]) * k) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d + 'Z';
  }
  var RAW = {
    b777k: {
      /* 777 / 777X（-9、-8F 机头相同）：由波音机场规划三视图（2048 px 图，11.49 px/m，D=6.2 m）量得。
         机头上缘/下缘为像素量取；风挡每侧 3 块（A 主风挡、B 外侧斜窗、C 侧滑窗），无黑色大遮罩，细深色窗框。
         窗格形状与 plan 表为线稿估读，待核验。 */
      door1: 6.77, win0: 8.2, winV: .56, cv: .62,
      nose: { roofPath: true, roof: [[0, .38], [.15, .47], [.6, .525], [1.0, .567], [1.5, .637], [2.0, .693], [3.0, .778], [4.0, .834], [5.0, .89], [6.0, .932], [7.5, .972], [9.5, .995], [12, 1.0]],
              belly: [[7.0, 0], [5.0, .03], [4.0, .06], [3.0, .104], [2.0, .16], [1.0, .216], [.5, .24], [.2, .285], [0, .38]] },
      ws: {
        nomask: true,
        plan: [[0, 1.28, 1.60], [.3, 1.42, 1.76], [.68, 1.64, 2.0], [1.0, 1.88, 2.24], [1.33, 2.14, 2.5], [1.65, 2.58, 2.9], [1.84, 2.95, 3.2], [2.0, 3.1, 3.35]],
        maskTop: [[0, 1.2], [1.3, 1.2], [2.0, .9]], maskBot: [[0, .56], [1.3, .54], [2.0, .32]],
        panes: [
          [[.2, 1.18], [1.2, 1.18], [1.27, .6], [1.0, .56], [.2, .58]],
          [[1.34, 1.12], [1.7, 1.0], [1.74, .56], [1.34, .56]],
          [[1.80, .88], [1.95, .84], [1.95, .32], [1.80, .34]]
        ],
        probes: []
      },
      seam: [[1.03, .55], [1.04, .39], [1.03, .23]],
      radome: { w: -.52, r: .98 },
      dots: []
    },
    b747k: {
      /* 747-8：由波音机场规划三视图（2345 px 图，14.17 px/m，D=6.5 m）量得。驾驶舱在上层驼峰前端：
         机头鼻尖在 v=.52；风挡每侧 3 块（A 主风挡、B 外侧斜窗、C 侧窗），位于机头顶线上，俯视为 “(” 形弧；
         上层窗排 v≈.99、x 9.5–26 m；驼峰顶 v≈1.205（7.83 m），约 x 9–22 m 保持，26–34 m 回落。
         正视图外形为“蛋形”（下圆上窄）。窗格形状为线稿估读，待核验。 */
      door1: 9.5, win0: 1.4, winV: .575, upperV: .988, upper0: 9.5, upper1: 26, cv: .62,
      nose: { roofPath: true, roof: [[0, .52], [.1, .60], [.6, .673], [1.5, .749], [2.5, .836], [3.5, .912], [4.5, 1.01], [5.5, 1.118], [6.5, 1.173], [8, 1.196], [10, 1.205]],
              belly: [[12, 0], [9, .035], [7, .076], [5, .13], [3, .217], [2, .271], [1, .347], [.4, .40], [.1, .46], [0, .52]] },
      egg: { top: 4.6, pts: [[3.25, 0], [3.2, .9], [3.0, 1.6], [2.7, 2.3], [2.45, 2.8], [2.25, 3.3], [1.9, 3.86], [1.4, 4.28], [.75, 4.52], [0, 4.6]] },
      ws: {
        nomask: true, crisp: true,
        plan: [[0, 4.37, 4.94], [.42, 4.47, 5.06], [.78, 4.8, 5.4], [1.06, 5.29, 5.9], [1.24, 5.79, 6.3], [1.34, 6.14, 6.5], [1.55, 6.3, 6.7]],
        maskTop: [[0, 3.77], [1.4, 3.7], [1.55, 3.55]], maskBot: [[0, 3.15], [1.55, 3.15]],
        panes: [
          [[.04, 3.74], [.78, 3.74], [.80, 3.24], [.55, 3.16], [.04, 3.2]],
          [[.9, 3.74], [1.1, 3.72], [1.41, 3.2], [.84, 3.2]],
          [[1.42, 3.5], [1.5, 3.45], [1.5, 3.2], [1.42, 3.2]]
        ],
        probes: []
      },
      seam: [[1.06, .69], [1.1, .52], [1.06, .34]],
      radome: { w: .28, r: 1.16 },
      dots: []
    },
    a330k: {
      /* A330-900：侧面取自空客《机场规划》门位图（正交，1 m≈18.66 px，D=5.68 m）；风挡布局取自 A330-900 正面特写照片：
         每侧 3 块独立玻璃（居中大风挡 + 两块平行斜窗），带雨刷，无整块黑色面罩。
         照片无尺度，按窗排侧面位置（x 1.4–3.3 m、v .60–.70）反推比例；俯视 plan 表为估计，待核验。 */
      door1: 5.85, win0: 7.07, winV: .655, cv: .62,
      nose: { roofPath: true, roof: [[0, .45], [.1, .48], [.5, .547], [1.0, .594], [1.5, .645], [2.0, .725], [3.0, .83], [4.0, .88], [5.0, .92], [6.5, .96], [8, .99], [11, 1.0]],
              belly: [[8, 0], [6, .045], [4, .1], [3, .14], [2, .19], [1, .27], [.5, .325], [.2, .375], [0, .45]] },
      ws: {
        ms: 1.0, ci: 0, rc: .06, mf: .45, soft: true, mTop: [[0, 1.10], [.3, 1.15], [.6, 1.22], [.84, 1.26], [1.0, 1.28], [1.2, 1.17], [1.38, .95], [1.47, .72]], mBot: [[0, .54], [.5, .54], [1.0, .53], [1.3, .52], [1.43, .56], [1.47, .66]],
        tu: 1.7, tplan: [[0, 1.55, 2.35], [.5, 1.9, 2.8], [1.0, 2.25, 3.25], [1.4, 2.5, 3.5], [1.6, 2.62, 3.55], [1.7, 2.7, 3.4]], cm: .004, plan: [[0, 1.35, 1.9], [.43, 1.45, 2.0], [.86, 1.8, 2.4], [1.0, 2.05, 2.8], [1.24, 2.7, 3.3], [1.5, 3.2, 3.7]],
        maskBot: [[0, .58], [1.0, .60], [1.5, .64]], maskTop: [[0, 1.08], [1.0, 1.18], [1.5, 1.19]],
        panes: [
          [[.74, 1.07], [.05, 1.07], [.05, .62], [.81, .62]],
          [[.80, 1.12], [.88, 1.14], [1.15, .64], [.97, .62]],
          [[.93, 1.14], [1.03, 1.15], [1.38, .66], [1.2, .60]]
        ],
        probes: [],
        wipers: [[.28, .52], [.55, .58], [.7, .62], [.84, .67]]
      },
      seam: [[1.0, .55], [1.04, .43], [1.0, .31]],
      /* 照片中看不到可靠的雷达罩圆，不绘制 */
      dots: []
    },
    a380k: {
      /* A380-800：机头轮廓、风挡位置取自 A380-800 三视图线稿（20.66 px/m）；风挡每侧 3 块（居中大窗 + 两块斜窗），
         正面布局和窗格比例取自 A380 正面近距离照片（以 俯视 外缘 u≈1.84 m 为比例尺），带雨刷，无整块黑色面罩。
         驾驶舱在机头最前，低于上层窗排（v≈.77）。线稿正视图中窗位置与侧视不一致，以侧视为准，待核验。 */
      door1: 6.3, win0: 7.85, winV: .43, upperV: .765, upper0: 13.2, upper1: 54.5, cv: .62,
      nose: { roofPath: true, roof: [[0, .30], [.1, .344], [.3, .38], [.6, .427], [1, .47], [1.5, .51], [2, .565], [3, .68], [4, .765], [5, .83], [6, .87], [8, .935], [10, .97], [12, .994], [15, 1.0]],
              belly: [[9, 0], [6, .02], [4, .05], [3, .076], [2, .106], [1.5, .124], [1, .153], [.6, .182], [.3, .21], [.1, .245], [0, .30]] },
      egg: { top: 4.2, pts: [[3.55, 0], [3.52, .5], [3.45, 1.0], [3.3, 1.5], [3.0, 2.0], [2.7, 2.46], [2.25, 3.0], [1.8, 3.44], [1.2, 3.93], [.6, 4.13], [0, 4.2]] },
      ws: {
        nomask: true, ci: 0, rc: .09, soft: true, wt: true, tu: 1.84, tplan: [[0, 1.55, 2.4], [.45, 1.8, 2.6], [.87, 2.15, 2.95], [1.0, 2.5, 3.1], [1.1, 2.62, 3.25], [1.35, 2.72, 3.45], [1.5, 3.0, 3.65], [1.65, 3.3, 3.8], [1.84, 3.58, 3.95]],
        cm: .004, plan: [[0, 1.6, 2.3], [.45, 1.85, 2.5], [.87, 2.2, 2.8], [1.0, 2.57, 3.0], [1.1, 2.7, 3.15], [1.35, 2.81, 3.34], [1.5, 3.1, 3.55], [1.65, 3.4, 3.73], [1.84, 3.68, 3.95]],
        maskBot: [[0, .30], [.9, .32], [1.3, .10], [1.9, .08]], maskTop: [[0, .80], [.9, .80], [1.3, .79], [1.9, .74]],
        panes: [
          [[.06, .78], [.86, .78], [.91, .38], [.06, .35]],
          [[.95, .80], [1.20, .79], [1.64, .22], [1.34, .15]],
          [[1.30, .75], [1.50, .74], [1.94, .20], [1.70, .12]]
        ],
        probes: [[-.37, -.04], [0, 0], [.37, -.04]],
        wipers: [[.05, .33], [.3, .34], [.6, .35], [.86, .36]]
      },
      seam: [[1.04, .46], [1.08, .31], [1.04, .15]],
      radome: { w: -1.6, r: 1.2 },
      dots: []
    },
    b787k: {
      /* 787：由三面线图（正交）+ 实拍机头特写校准；787 驾驶舱只有 4 块玻璃（左右各 2：前风挡 + 外侧窗），无黑色大遮罩，仅深色窄边框。 */
      door1: 5.76, win0: 7.6, winV: .61, cv: .62,
      nose: { roofPath: true, roof: [[0, .27], [.1, .335], [.5, .40], [1.0, .483], [2.0, .62], [3.4, .79], [5.1, .888], [7.0, .945], [9.5, .985], [12, 1.0]],
              belly: [[6.0, 0], [4.2, .025], [2.5, .064], [1.5, .106], [.8, .15], [.35, .19], [.1, .225], [0, .27]] },
      ws: {
        nomask: true, ci: 0, rc: .12, soft: true, wt: true,
        cm: .004, plan: [[0, 1.64, 2.25], [.64, 1.96, 2.55], [1.0, 2.15, 2.85], [1.33, 2.45, 3.15], [1.58, 2.8, 3.4], [1.7, 2.9, 3.5]],
        maskTop: [[0, 1.05], [1.7, 1.05]], maskBot: [[0, .33], [1.7, .33]],
        panes: [
          [[.10, 1.02], [.50, 1.02], [.72, 1.01], [.90, .97], [.98, .85], [1.0, .55], [.98, .38], [.72, .36], [.42, .42], [.19, .52], [.10, .62]],
          [[1.04, .99], [1.28, .98], [1.46, .90], [1.70, .50], [1.68, .38], [1.42, .36], [1.20, .38], [1.04, .42]]
        ],
        probes: [],
        wipers: [[.09, 1.0], [.09, .62], [.12, .42], [.5, .4]]
      },
      seam: [[.97, .45], [1.0, .30], [.97, .15]],
      radome: { w: -1.18, r: 1.05 },
      dots: []
    },
    a350k: {
      /* 依据正交（无透视）A350-1000 侧视图量得：机身 D=5.96 m；面罩前端 x=1.68 m，后端 x=3.68 m（长约 2.0 m）；
         面罩高度 v=0.56–0.68 D（中心 0.62 D，与客舱窗同一高度）；一号门中心 x≈6.85 m；首个客舱窗 x≈8.35 m。 */
      door1: 6.85, win0: 8.35, winV: .607, cv: .62,
      nose: { roof: [[0, .27], [.12, .35], [.41, .43], [.98, .51], [2.13, .65], [3.27, .79], [4.99, .917], [7.28, 1.0]], belly: [[5.2, 0], [3.4, .03], [1.9, .075], [.95, .125], [.38, .185], [.1, .23], [0, .27]] },
      /* 统一风挡模型（俯/正/侧三视共用）：每块玻璃 = 横向范围 [u0,u1] + 下缘/上缘高度曲线 w(u)（相对机身圆心，m）。
         平面位置：下缘在前缘 xf(u)，上缘在后缘 xr(u)（风挡后倾）。数据来源：Airbus A350 机场规划手册（AC）的
         A350-1000/-900 正视、俯视、侧视线图（实测，分辨率有限，误差约 ±0.06 m）。 */
      ws: {
        /* 数据来源（见变更说明）：正视取自 A350 实拍正面特写（长焦、近似无透视；以遮罩半宽 1.80 m 定比例），
           俯视取自实拍俯拍并与手册线图折中，侧视由同一模型投影。u=横向(m)，w=高于机身圆心(m)。 */
        plan: [[0, 1.80, 2.50], [.34, 1.87, 2.56], [.58, 2.02, 2.69], [.86, 2.24, 2.88], [1.17, 2.46, 3.12], [1.41, 2.73, 3.40], [1.63, 3.13, 3.69], [1.77, 3.54, 3.87], [1.80, 3.87, 3.87]],
        maskTop: [[0, 1.16], [.25, 1.17], [.46, 1.20], [.76, 1.23], [1.0, 1.22], [1.26, 1.14], [1.44, 1.03], [1.62, .80], [1.74, .59], [1.80, .38]],
        maskBot: [[0, .43], [.25, .45], [.55, .48], [.99, .52], [1.17, .49], [1.40, .40], [1.55, .28], [1.71, .24], [1.80, .32]],
        panes: [
          [[.10, 1.05], [.25, 1.10], [.55, 1.14], [.73, 1.14], [.85, 1.08], [.96, .82], [1.01, .67], [.94, .61], [.70, .58], [.40, .56], [.17, .59], [.10, .68]],
          [[.91, 1.08], [.91, 1.14], [1.085, 1.12], [1.30, .96], [1.44, .73], [1.57, .46], [1.59, .34], [1.53, .36], [1.40, .43], [1.23, .52], [1.085, .73], [.98, .91]],
          [[1.24, 1.06], [1.25, 1.07], [1.44, .95], [1.62, .73], [1.73, .52], [1.77, .40], [1.74, .33], [1.68, .32], [1.59, .44], [1.475, .71], [1.32, .98]]
        ],
        probes: [[-.35, 0], [0, 0], [.35, 0]]
      },
      seam: [[1.44, .49], [1.5, .285], [1.44, .08]],
      radome: { w: -.86, r: 1.12 },
      dots: [[1.63, .405], [1.63, .356], [1.63, .30], [1.62, .25], [2.29, .467]]
    }
  };
  /* 747-8F：风挡/机头与 -8i 同源（驾驶舱相同），但上层甲板为短驼峰（无上层客窗，驼峰顶 x≈9–15 m，约 25 m 处回落）；独立副本便于单独调整。
     货机机鼻货门接缝因无可靠资料暂不绘制，避免与风挡混淆（待核验）。 */
  RAW.b747f = JSON.parse(JSON.stringify(RAW.b747k)); RAW.b747f.upperV = 0;
  /* 787-10：风挡几何单独管理。目前没有 787-10 的可靠实拍参考，数值暂与 787-9 相同，标记为待核验，不代表已验证相同 */
  PRESET.b787k10 = Object.assign({}, PRESET.b787k, { cp: 'b787k10' });
  RAW.b787k10 = JSON.parse(JSON.stringify(RAW.b787k));

  /* ===== 第四阶段：A220 / E-Jet E2 / 767-300F 驾驶舱（按实拍照片测量；A320 系、737 MAX 10、C919、协和资料不足，暂保持原样，待补照片） =====
     通用说明：u=横向(m)，w=高于机身圆心(m)；正视来自正面照片（长焦近似无透视，以机身半宽定比例，高度锚点取原侧视窗高）；
     俯/侧视的纵向位置 plan 表：E2 取自 Widerøe E190-E2 近正侧照；A220、767 没有侧视/俯视参考，沿用原先估计的纵向范围，标记待校准。 */
  PRESET.a220k = Object.assign({}, PRESET.a220, { cp: 'a220k' });
  PRESET.e2k = Object.assign({}, PRESET.e2, { cp: 'e2k' });
  PRESET.b767k = Object.assign({}, PRESET.b767, { cp: 'b767k' });
  RAW.a220k = {
    /* 正视：A220 风挡特写（近正面，按外侧窗外缘≈机身半宽 1.7 m 比例约 260 px/m，估算误差约 ±0.1 m）：每侧 2 块（主风挡 + 外侧斜窗），粗灰窗框、两块主风挡间中立柱带雨刷。纵向 plan 沿用旧估计，待校准。 */
    door1: 6.45, win0: 7.60, winV: .64, ch0: .46,
    nose: { roof: [[0,0.37],[0.3,0.601],[0.6,0.685],[1,0.76],[1.5,0.826],[2,0.875],[2.5,0.911],[3,0.94],[3.5,0.961],[4,0.978],[4.5,0.99],[5,0.998],[5.5,1.0],[6,1.0],[7,1.0],[8,1.0],[9,1.0],[12,1.0]] },
    ws: {
      nomask: true, ci: 0, rc: .10, crisp: true, wt: true, cm: .004,
      plan: [[0, 2.60, 3.40], [.92, 2.75, 3.60], [1.12, 2.85, 3.90], [1.25, 2.90, 4.10], [1.27, 3.10, 4.20], [1.56, 3.60, 4.40], [1.70, 3.90, 4.50], [1.8, 4.00, 4.60]],
      maskBot: [[0, .30], [1.2, .28], [1.7, .18]], maskTop: [[0, 1.08], [1.0, 1.09], [1.3, 1.0], [1.7, .82]],
      panes: [
        [[.09, 1.01], [.60, 1.09], [.92, 1.06], [1.25, .55], [1.22, .47], [.98, .38], [.48, .30], [.25, .34], [.12, .49]],
        [[1.12, 1.04], [1.27, .97], [1.48, .66], [1.67, .28], [1.70, .19], [1.56, .31], [1.37, .48], [1.25, .73]]
      ],
      probes: [],
      wipers: [[.04, .97], [.10, .50], [.20, .28], [.54, .19]]
    },
    seam: null, dots: []
  };
  RAW.e2k = {
    /* 正视：E190-E2 鹰头彩绘正面照（1536 px，约 107 px/m，以机身半宽 1.65 m 定比例）；侧视纵向位置：Widerøe E190-E2 近正侧照（约 49.5 px/m，机鼻尖量起：风挡前缘≈1.5 m、后缘≈3.3 m）。
       每侧 2 块（主风挡 + 外侧窗），无黑色大遮罩。俯视纵向为估计，待校准。E195-E2 驾驶舱设为与 E190-E2 相同（待核验）。 */
    door1: 5.81, win0: 6.96, winV: .64, ch0: .46,
    nose: { roof: [[0,0.37],[0.3,0.619],[0.6,0.708],[1,0.788],[1.5,0.855],[2,0.903],[2.5,0.938],[3,0.964],[3.5,0.982],[4,0.994],[4.5,1.0],[5,1.0],[5.5,1.0],[6,1.0],[7,1.0],[8,1.0],[9,1.0],[12,1.0]] },
    ws: {
      nomask: true, ci: 0, rc: .08, soft: true, wt: true, cm: .004,
      plan: [[0, 1.55, 2.50], [.77, 1.62, 2.58], [.93, 1.68, 2.62], [1.09, 1.75, 3.00], [1.14, 1.85, 3.35], [1.37, 2.55, 3.38], [1.5, 3.30, 3.40], [1.6, 3.40, 3.45]],
      maskBot: [[0, .28], [1.0, .25], [1.5, .18]], maskTop: [[0, .80], [1.0, .76], [1.5, .70]],
      panes: [
        [[.04, .79], [.77, .79], [1.09, .29], [.11, .29]],
        [[.93, .75], [1.14, .71], [1.51, .19], [1.37, .19]]
      ],
      probes: [],
      wipers: [[.04, .76], [.05, .45], [.20, .30], [.50, .22]]
    },
    seam: null, dots: []
  };
  PRESET.c919k = Object.assign({}, PRESET.c919, { cp: 'c919k' });
  RAW.c919k = {
    /* C919：纵向位置取自东航 B-919A 近正侧照（约 48.5 px/m，机鼻尖量起）：风挡前下角≈0.8 m、后上角≈2.06 m，侧窗后缘≈2.8 m；
       垂向取自同一照片（以机身直径 3.96 m 定中线）。每侧 2 块（风挡 + 五边形侧窗），由 B-919A 斜前方照片确认。
       横向宽度（u）没有正面照片，为估计，待校准；照片有轻微透视，纵向误差约 ±0.2 m。 */
    door1: 4.8, win0: 5.95, winV: .64, ch0: .46,
    nose: { roof: [[0,0.37],[0.3,0.599],[0.6,0.682],[1,0.757],[1.5,0.822],[2,0.871],[2.5,0.907],[3,0.936],[3.5,0.958],[4,0.974],[4.5,0.987],[5,0.996],[5.5,1],[6,1],[7,1],[8,1],[9,1],[12,1]] },
    ws: {
      nomask: true, ci: 0, rc: .08, soft: true, wt: true, cm: .004,
      plan: [[0, .80, 2.06], [.5, .92, 2.06], [1.0, 1.35, 2.08], [1.15, 1.62, 2.10], [1.38, 1.64, 2.06], [1.58, 1.65, 2.76], [1.70, 2.15, 2.80], [1.82, 2.70, 2.86], [1.86, 2.86, 2.90]],
      maskBot: [[0, .36], [.5, .42], [1.0, .52], [1.15, .56], [1.38, .55], [1.60, .52], [1.82, .48], [1.86, .60]],
      maskTop: [[0, 1.09], [1.15, 1.09], [1.38, 1.10], [1.58, 1.15], [1.86, 1.13]],
      panes: [
        [[.05, 1.09], [1.15, 1.09], [1.15, .56], [.05, .36]],
        [[1.40, 1.07], [1.58, 1.14], [1.84, .68], [1.82, .50], [1.64, .52], [1.60, .57]]
      ],
      probes: [],
      wipers: null
    },
    seam: null, dots: []
  };
  PRESET.a320k = Object.assign({}, PRESET.a320, { cp: 'a320k' });
  PRESET.b737k = Object.assign({}, PRESET.b737, { cp: 'b737k' });
  RAW.a320k = {
    /* A320 系列（A320neo / A321XLR / A319neo / A321P2F 共用）：只有一张 A320neo CGI 渲染正面图（近正投影，以机身宽 3.95 m 定比例，约 94 px/m），不是实机照片，
       仅用于确定窗格数量与排布（每侧 3 块：主风挡 + 2 块侧窗）。垂向位置沿用旧估计；纵向位置沿用旧估计（旧 A320 窗格表）。
       侧窗在正视里是斜条，数据结构按“u 决定纵向位置”处理，简化成竖直窗格。整体待核验。 */
    door1: 6.75, win0: 7.90, winV: .64, ch0: .46,
    nose: { roof: [[0,0.37],[0.3,0.606],[0.6,0.69],[1,0.763],[1.5,0.828],[2,0.874],[2.5,0.91],[3,0.937],[3.5,0.959],[4,0.975],[4.5,0.987],[5,0.996],[5.5,1],[6,1],[7,1],[8,1],[9,1],[12,1]] },
    ws: {
      nomask: true, ci: 0, rc: .06, soft: true, wt: true, cm: .004,
      plan: [[0, 2.95, 4.05], [.40, 3.05, 4.08], [.90, 3.25, 4.10], [.92, 4.14, 4.14], [1.16, 4.95, 4.95], [1.17, 5.00, 5.00], [1.46, 5.60, 5.60]],
      maskBot: [[0, .41], [.90, .43], [.92, .33], [1.46, .33]],
      maskTop: [[0, .93], [.90, .93], [.92, .93], [1.46, .93]],
      panes: [
        [[.07, .90], [.09, .93], [.79, .93], [.90, .49], [.88, .43], [.10, .41]],
        [[.93, .93], [1.13, .93], [1.16, .33], [.95, .33]],
        [[1.18, .93], [1.40, .93], [1.46, .33], [1.20, .33]]
      ],
      probes: [],
      wipers: null
    },
    seam: null, dots: []
  };
  RAW.b737k = {
    /* 737 MAX 10：只有一张 CGI 渲染正面图（近正投影，以机身宽 3.76 m 定比例，约 93 px/m），不是实机照片，只用来确定窗格数量与排布（每侧 3 块：主风挡 + 2 块侧窗）。
       垂向位置、纵向位置沿用旧估计；侧窗在正视里是斜条，数据结构按“u 决定纵向位置”处理，简化成竖直窗格。整体待核验。 */
    door1: 6.55, win0: 7.70, winV: .64, ch0: .46,
    nose: { roof: [[0,0.36],[0.3,0.601],[0.6,0.689],[1,0.767],[1.5,0.835],[2,0.884],[2.5,0.92],[3,0.948],[3.5,0.969],[4,0.984],[4.5,0.994],[5,1],[5.5,1],[6,1],[7,1],[8,1],[9,1],[12,1]] },
    ws: {
      nomask: true, ci: 0, rc: .06, soft: true, wt: true, cm: .004,
      plan: [[0, 2.55, 3.62], [.40, 2.70, 3.66], [.79, 3.00, 3.72], [.80, 3.78, 3.78], [1.02, 4.66, 4.66], [1.03, 4.72, 4.72], [1.24, 5.40, 5.40]],
      maskBot: [[0, .43], [.79, .44], [.80, .26], [1.02, .26], [1.03, .22], [1.24, .22]],
      maskTop: [[0, .74], [.79, .74], [.80, .73], [1.02, .73], [1.03, .745], [1.24, .745]],
      panes: [
        [[.05, .74], [.77, .74], [.79, .70], [.79, .45], [.05, .43]],
        [[.82, .72], [1.02, .73], [1.02, .26], [.84, .40]],
        [[1.04, .72], [1.10, .745], [1.22, .50], [1.23, .42], [1.14, .22], [1.04, .26]]
      ],
      probes: [],
      wipers: null
    },
    seam: null, dots: []
  };
  RAW.b767k = {
    /* 正视：767 正面照（约 100 px/m，按机身半宽 ≈2.4 m 比例，照片略有偏转，误差约 ±0.1 m）：每侧 3 块（主风挡、中间斜窗、外侧小窗），无黑色大遮罩。
       该照片不是确认的 -300F（同系列辅助）；纵向 plan 沿用旧估计，待校准。 */
    door1: 7.74, win0: 8.89, winV: .64, ch0: .46,
    nose: { roof: [[0,0.37],[0.3,0.588],[0.6,0.666],[1,0.735],[1.5,0.797],[2,0.843],[2.5,0.879],[3,0.908],[3.5,0.931],[4,0.95],[4.5,0.965],[5,0.977],[5.5,0.987],[6,0.994],[7,1.0],[8,1.0],[9,1.0],[12,1.0]] },
    ws: {
      nomask: true, ci: 0, rc: .08, soft: true, wt: true, cm: .004,
      plan: [[0, 3.30, 4.10], [.85, 3.45, 4.55], [.93, 3.60, 4.70], [1.04, 4.60, 5.00], [1.2, 4.80, 5.55], [1.3, 5.00, 5.58], [1.37, 5.55, 5.60], [1.5, 5.80, 6.20], [1.6, 6.10, 6.25], [1.8, 6.20, 6.30]],
      maskBot: [[0, .46], [1.1, .42], [1.6, .32]], maskTop: [[0, .95], [1.1, .93], [1.6, .80]],
      panes: [
        [[.06, .92], [.85, .92], [.97, .47], [.08, .50]],
        [[.93, .92], [1.20, .87], [1.30, .42], [1.04, .42]],
        [[1.26, .84], [1.50, .75], [1.60, .34], [1.37, .34]]
      ],
      probes: []
    },
    seam: null, dots: []
  };
  function lerpTab(tab, u) { for (var i = 1; i < tab.length; i++) if (u <= tab[i][0] + 1e-9) { var a = tab[i - 1], b = tab[i], t = (u - a[0]) / (b[0] - a[0] || 1); return a.slice(1).map(function (v, k) { return v + (b[k + 1] - v) * t; }); } return tab[tab.length - 1].slice(1); }
  /* 风挡几何：返回每块玻璃的三视图多边形（同一组三维点的三种投影）。u=横向(m)，w=高于机身圆心(m)，t=0 下缘 / 1 上缘 */
  /* 风挡三维模型：点 (u,w) 的纵向位置由遮罩下缘（前）→上缘（后）按高度线性插值，三视图都由此投影 */
  function wsX(ws, u, w) {
    var pl = lerpTab(ws.plan, u), wb = lerpTab(ws.maskBot, u)[0], wt = lerpTab(ws.maskTop, u)[0], t = (w - wb) / (wt - wb || 1);
    t = Math.max(0, Math.min(1, t)); return pl[0] + (pl[1] - pl[0]) * t;
  }
  function chaikin(pts, it) {
    for (var k = 0; k < it; k++) {
      var n = pts.length, out = [];
      for (var i = 0; i < n; i++) { var a = pts[i], b = pts[(i + 1) % n]; out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
      pts = out;
    }
    return 'M' + pts.map(function (q) { return q[0].toFixed(2) + ' ' + q[1].toFixed(2); }).join('L') + 'Z';
  }
  function vRoof(r, x) { var t = r.nose.roof; for (var i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[t.length - 1][1]; }
  function maskPoly(ws) { return (ws.mTop || ws.maskTop).concat((ws.mBot || ws.maskBot).slice().reverse()); }              // 半边（u≥0）遮罩外轮廓 (u,w)
  /* 可选：微圆角多边形（ws.rc = 圆角占边长比例上限，圆角半径 = min(rc*边长, 相邻边的 0.35 倍)）；未设置 rc 时沿用 chaikin */
  function roundD(pts, f) {
    var n = pts.length, i, d = '', r = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    for (i = 0; i < n; i++) {
      var p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], l1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1;
      var k = Math.min(f, .35), a = r(p1, p0, Math.min(k, 1.2 / l1 * 0 + k)), b = r(p1, p2, k);
      d += (i ? 'L' : 'M') + a.map(function (v) { return v.toFixed(2); }).join(' ') + 'Q' + p1.map(function (v) { return v.toFixed(2); }).join(' ') + ' ' + b.map(function (v) { return v.toFixed(2); }).join(' ');
    }
    return d + 'Z';
  }
  function pd(pts, ws) { return ws.rc ? roundD(pts, ws.rc) : chaikin(pts, ws.ci != null ? ws.ci : (ws.crisp ? 1 : 2)); }
  function glass(d, fillId, sheenId, thin, crisp, soft) {
    return (crisp ? '<path class="ac-frame2" d="' + d + '"/>' : '') + '<path class="ac-pane' + (thin ? ' ac-pane7' : '') + (soft ? ' ac-soft' : '') + '" fill="url(#' + fillId + ')" d="' + d + '"/><path class="ac-sheen" fill="url(#' + sheenId + ')" d="' + d + '"/>';
  }
  function mask3(d, sw, fr) { return (fr ? '<path class="ac-mframe" style="stroke-width:' + (sw + (typeof fr === 'number' ? fr : 1.4)) + '" d="' + d + '"/>' : '') + '<path class="ac-mask3"' + (sw ? ' style="stroke-width:' + sw + '"' : '') + ' d="' + d + '"/>'; }
  /* 侧视（近侧）：遮罩 + 3 块玻璃；遮罩前上角与机头轮廓相连 */
  function rawCockpit(s, pt, y0, D, id, r) {
    var ws = r.ws, o = '', mk = '', P = function (x, v) { return pt(x, y0 + v * D).split(' ').map(Number); }, roof = function (x, m) { return vRoof(r, x) - (m || 0); };
    var proj = function (poly, m) { return poly.map(function (q) { var x = wsX(ws, q[0], q[1]); return P(x, Math.min(0.5 + q[1] / D, roof(x, m))); }); };
    var nm = ws.nomask, thin = !!nm;
    if (!nm) mk += mask3(chaikin(proj(maskPoly(ws), .004), 2), ws.ms, ws.mf);
    var x0 = wsX(ws, 0, ws.maskBot[0][1]), x1 = wsX(ws, 0, ws.maskTop[0][1]), ex = [P(x0 + .14, 0.5 + ws.maskBot[0][1] / D + .004)], x;      // 填充 u=0 边与轮廓线之间的缝隙
    ex.push(P(x1, roof(x1, .004)));
    for (x = x1; x >= x0 - .06; x -= .1) ex.push(P(x, roof(x, 0)));
    ex.push(P(x0 - .06, roof(x0 - .06, 0)));
    if (!nm) mk += '<path class="ac-mask3" d="M' + ex.map(function (q) { return q.join(' '); }).join('L') + 'Z"/>';
    ws.panes.forEach(function (pn) { var d = pd(proj(pn, nm ? (ws.cm != null ? ws.cm : .012) : .026), ws); o += glass(d, id + 'a', id + 's', thin, ws.crisp, ws.soft); });
    if (ws.side) ws.side.forEach(function (sp) {      /* 仅侧视可见：侧滑窗/后侧窗，x 为距机头尖端的米数（待核验） */
      var d = chaikin(sp.map(function (q) { var x = q[0], rf = roof(x, ws.cm != null ? ws.cm : .012); return P(x, Math.min(0.5 + q[1] / D, rf)); }), 1);
      o += glass(d, id + 'a', id + 's', thin, ws.crisp, ws.soft);
    });
    if (r.seam) { var sm = r.seam.map(function (q) { return pt(q[0], y0 + q[1] * D).split(' '); });
    o += '<path class="ac-seam" d="M' + sm[0].join(' ') + 'Q' + sm[1].join(' ') + ' ' + sm[2].join(' ') + '"/>'; }
    (r.dots || []).forEach(function (q) { var c = pt(q[0], y0 + q[1] * D).split(' '); o += '<circle class="ac-port" cx="' + c[0] + '" cy="' + c[1] + '" r="1.1"/>'; });
    return '<g class="ac-cockpit ac-raw">' + mk + o + '</g>';
  }
  /* 俯视：遮罩 = 前缘 xf(u) 与后缘 xr(u) 之间的回旋镖形；玻璃按同一模型投影 */
  function rawTop(r, pt) {
    var ws0 = r.ws, ws = ws0.tplan ? Object.assign({}, ws0, { plan: ws0.tplan }) : ws0, out = '', mk = '', i, u, front = [], rear = [], P = function (x, y) { return pt(x, y).split(' ').map(Number); };      /* 可选 ws.tplan / ws.tu：仅俯视使用的平面表与外端 u */
    for (u = 0; u <= (ws.tu || 1.8) + .0001; u += .1) { var pl = lerpTab(ws.plan, u); front.push([pl[0], u]); rear.push([pl[1], u]); }
    var poly = [];
    for (i = front.length - 1; i >= 0; i--) poly.push(P(front[i][0], -front[i][1]));
    for (i = 1; i < front.length; i++) poly.push(P(front[i][0], front[i][1]));
    for (i = rear.length - 1; i >= 0; i--) poly.push(P(rear[i][0], rear[i][1]));
    for (i = 1; i < rear.length; i++) poly.push(P(rear[i][0], -rear[i][1]));
    if (!ws.nomask) mk += mask3(chaikin(poly, 2), ws.ms, ws.mf);
    [1, -1].forEach(function (sg) {
      ws.panes.forEach(function (pn) {
        var d = pd(pn.map(function (q) { return P(wsX(ws, q[0], q[1]), sg * q[0]); }), ws);
        out += glass(d, 'TOPK', 'TOPS', ws.nomask, ws.crisp, ws.soft);
      });
    });
    return mk + out;
  }
  /* 正视图：遮罩外轮廓与六块玻璃直接取自 (u,w)，左右镜像；探头为照片估算 */
  function eggPath(e, id, X, Yy, W, D) {
    var pts = [], k, a, n = e.pts.length;
    for (k = n - 1; k >= 1; k--) pts.push([X(e.pts[k][0]), Yy(e.pts[k][1])]);
    for (a = 0; a <= 180; a += 12) pts.push([X(Math.cos(a * Math.PI / 180) * W / 2), Yy(-Math.sin(a * Math.PI / 180) * D / 2)]);
    for (k = 1; k < n; k++) pts.push([X(-e.pts[k][0]), Yy(e.pts[k][1])]);
    return '<path class="ac-fus" fill="url(#' + id + 'h)" d="' + smooth(pts, .16) + '"/>';
  }
  function front(f, opt) {
    var r = RAW[f.art]; if (!r || !r.ws) return '';
    opt = opt || {}; var id = 'f' + (++uid), ws = r.ws, W = f.fw, D = f.D, pad = .8, vw = (W + pad * 2) * 10, vh = (D + pad * 2) * 10;
    var T = r.egg ? r.egg.top : D / 2; vh = (T + D / 2 + pad * 2) * 10;
    var X = function (x) { return (x + W / 2 + pad) * 10; }, Yy = function (w) { return (T - w + pad) * 10; }, o = '', mk = '', i;
    var bot = ws.mBot || ws.maskBot, top = ws.mTop || ws.maskTop, fp = [], k;
    for (k = 0; k < top.length; k++) fp.push([X(top[k][0]), Yy(top[k][1])]);
    for (k = bot.length - 1; k >= 1; k--) fp.push([X(bot[k][0]), Yy(bot[k][1])]);
    for (k = 1; k < bot.length; k++) fp.push([X(-bot[k][0]), Yy(bot[k][1])]);
    for (k = top.length - 1; k >= 1; k--) fp.push([X(-top[k][0]), Yy(top[k][1])]);
    if (!ws.nomask) mk += mask3(chaikin(fp, 2), ws.ms, ws.mf);
    [1, -1].forEach(function (sg) { ws.panes.forEach(function (pn) { o += glass(pd(pn.map(function (q) { return [X(sg * q[0]), Yy(q[1])]; }), ws), id + 'a', id + 's', ws.nomask, ws.crisp, ws.soft); }); });
    if (ws.wipers) [1, -1].forEach(function (sg) { o += '<path class="ac-wiper' + (ws.wt ? ' ac-wthin' : '') + '" d="M' + X(sg * ws.wipers[0][0]) + ' ' + Yy(ws.wipers[0][1]) + 'L' + X(sg * ws.wipers[1][0]) + ' ' + Yy(ws.wipers[1][1]) + 'Q' + X(sg * ws.wipers[2][0]) + ' ' + Yy(ws.wipers[2][1]) + ' ' + X(sg * ws.wipers[3][0]) + ' ' + Yy(ws.wipers[3][1]) + '"/>'; });
    ws.probes.forEach(function (q) { o += '<circle class="ac-port2" cx="' + X(q[0]) + '" cy="' + Yy(q[1]) + '" r="1.1"/>'; });
    if (r.radome) o += '<circle class="ac-radome" cx="' + X(0) + '" cy="' + Yy(r.radome.w) + '" r="' + (r.radome.r * 10) + '"/>';
    return '<svg class="ac-svg ac-front" viewBox="0 0 ' + Math.round(vw) + ' ' + Math.round(vh) + '" role="img" aria-label="' + TH.esc(opt.label || f.id) + ' front" xmlns="http://www.w3.org/2000/svg"><defs>' +
      '<radialGradient id="' + id + 'h" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef2f9"/><stop offset="1" stop-color="#b6c2d8"/></radialGradient>' +
      '<linearGradient id="' + id + 'a" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#2b4a63"/><stop offset=".35" stop-color="#12273b"/><stop offset="1" stop-color="#070f1b"/></linearGradient>' +
      '<linearGradient id="' + id + 's" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#a9cdea" stop-opacity=".30"/><stop offset=".4" stop-color="#7fa8cc" stop-opacity=".07"/><stop offset="1" stop-color="#7fa8cc" stop-opacity="0"/></linearGradient></defs>' +
      (r.egg ? eggPath(r.egg, id, X, Yy, W, D) : '<ellipse class="ac-fus" fill="url(#' + id + 'h)" cx="' + X(0) + '" cy="' + Yy(0) + '" rx="' + (W / 2 * 10) + '" ry="' + (D / 2 * 10) + '"/>') + mk + o + '</svg>';
  }
  function roofFn(s, y1, n) {
    var D = s.D, y0 = s.gc, yt = y0 + s.nt * D, P0 = [0, yt], P1 = [0, yt + s.na * D], P2 = [n * s.nb, y1 - 0.04 * D], P3 = [n * 0.9, y1];
    if (s.f.art === 'conc') { P1 = [3.0, yt + (s.cdn ? 0.9 : 0.35)]; P2 = [6.5, y1 - (s.cdn ? 0.35 : 0.1)]; P3 = [n, y1]; }
    if (s.f.art === 'conc') {
      var tb = (s.cdn ? CONC.dn : CONC.up).top;
      return function (x) { if (x >= tb[tb.length - 1][0]) return y1; for (var k = 1; k < tb.length; k++) if (tb[k][0] >= x) { var a = tb[k - 1], b = tb[k], q = (x - a[0]) / (b[0] - a[0] + 1e-9); return y0 + (a[1] + (b[1] - a[1]) * q) * D; } return y1; };
    }
    var cache = [], i, t;
    for (i = 0; i <= 120; i++) {
      t = i / 120;
      var u = 1 - t, x = u * u * u * P0[0] + 3 * u * u * t * P1[0] + 3 * u * t * t * P2[0] + t * t * t * P3[0], y = u * u * u * P0[1] + 3 * u * u * t * P1[1] + 3 * u * t * t * P2[1] + t * t * t * P3[1];
      cache.push([x, y]);
    }
    return function (x) {
      if (x >= P3[0]) return y1;
      for (var k = 1; k < cache.length; k++) if (cache[k][0] >= x) { var a = cache[k - 1], b = cache[k], q = (x - a[0]) / (b[0] - a[0] + 1e-9); return a[1] + (b[1] - a[1]) * q; }
      return y1;
    };
  }
  function cockpitShape(s, pt, y1, n, hump, id) {
    var D = s.D, y0 = s.gc, roof = roofFn(s, y1, n), fam = s.cp, o = '', i;
    if (s.f.art === 'conc') {
      // 协和：机头上扬后只剩窄长的视窗，风挡藏在可升降的“面罩”之后
      var cc = s.cdn ? CONC.dn : CONC.up, qline = function (tb) { var k, a = ''; for (k = 0; k < tb.length; k++) a += (k ? 'L' : 'M') + pt(tb[k][0], y0 + tb[k][1] * D); return a; };
      var cg = 'fill="#3b4b73" stroke="#1f2b4d" stroke-width=".6" stroke-linejoin="round"', dw = function (x0, x1, h, off) { var k, a = '', b = ''; for (k = 0; k <= 4; k++) { var xx = x0 + (x1 - x0) * k / 4; a += (k ? 'L' : 'M') + pt(xx, roof(xx) - off); b = 'L' + pt(xx, roof(xx) - off - h * (k === 0 ? .55 : 1)) + b; } return '<path d="' + a + b + 'Z" ' + cg + '/>'; };
      var cwin = cc.side.map(function (q) { return dw(q[0], q[1], q[2], .2); }).join('');
      var seam = '<path class="ac-seam" fill="none" d="' + qline(cc.seam) + '"/>';
      if (s.cdn) return '<g class="ac-cockpit">' + '<path ' + cg + ' d="' + qline(cc.wind) + 'Z"/>' + cwin + seam + '</g>';
      return '<g class="ac-cockpit">' + dw(cc.slit[0], cc.slit[1], cc.slit[2], .04) + cwin + seam + '</g>';
    }
    if (RAW[fam]) return rawCockpit(s, pt, y0, D, id, RAW[fam]);
    var c = CK[fam] || CK.a320, panes = [], clips = '', paneD = function (p) {
      var x = p.x, v = p.v, to = p.to * D, tf = roof(x[1]) - to, tr = roof(x[3]) - to, bf = y0 + v[0] * D, br = y0 + v[1] * D;
      tf = Math.max(tf, bf + 0.22 * D * 0.6); tr = Math.max(tr, br + 0.22 * D * 0.6);
      var d = 'M' + pt(x[0], bf) + 'L' + pt(x[1], tf), k, m = Math.max(2, Math.round((x[3] - x[1]) / 0.3));
      for (k = 1; k <= m; k++) { var xx = x[1] + (x[3] - x[1]) * k / m; d += 'L' + pt(xx, roof(xx) - to); }
      d += 'L' + pt(x[2], br);
      var bg = (p.bg || 0) * D;
      d += bg ? 'Q' + pt((x[0] + x[2]) / 2, (bf + br) / 2 + bg) + ' ' + pt(x[0], bf) + 'Z' : 'Z';
      return { d: d, pts: [[x[0], bf], [x[1], tf], [x[3], tr], [x[2], br]] };
    };
    for (i = 0; i < c.p.length; i++) panes.push(paneD(c.p[i]));
    if (c.mask) {
      // A350：整块黑色面罩，后端收成向下的尖角
      var m0 = c.p[0], m2 = c.p[2], tp = c.p[0].to * D * 0.35, xt = 3.55, xr = m2.x[3] + 0.28;
      var mk = 'M' + pt(xt, y0 + 0.600 * D) + 'L' + pt(xt + 0.55, roof(xt + 0.55) - tp);
      for (i = 1; i <= 14; i++) { var xx = xt + 0.55 + (xr - xt - 0.55) * i / 14; mk += 'L' + pt(xx, roof(xx) - tp); }
      mk += 'L' + pt(xr + 0.32, y0 + 0.806 * D) + 'Q' + pt(xr - 0.3, y0 + 0.742 * D) + ' ' + pt(xr - 1.0, y0 + 0.72 * D) + 'L' + pt(5.4, y0 + 0.664 * D) + 'Q' + pt(4.2, y0 + 0.612 * D) + ' ' + pt(xt, y0 + 0.600 * D) + 'Z';
      o += '<path class="ac-mask" d="' + mk + '"/>';
    }
    for (i = 0; i < panes.length; i++) {
      var pp = panes[i];
      clips += '<clipPath id="' + id + 'p' + i + '"><path d="' + pp.d + '"/></clipPath>';
      var gx = (pp.pts[0][0] + pp.pts[2][0]) / 2, gy = (pp.pts[1][1] + pp.pts[0][1]) / 2, ww = (pp.pts[2][0] - pp.pts[0][0]), hh = (pp.pts[1][1] - pp.pts[0][1]);
      o += '<path class="ac-glass ac-gframe" fill="url(#' + id + 'k)" d="' + pp.d + '"/>' +
        '<g clip-path="url(#' + id + 'p' + i + ')">' +
        '<path class="ac-gloss" d="M' + pt(gx - ww * 0.55, gy - hh * 0.5) + 'L' + pt(gx - ww * 0.05, gy - hh * 0.5) + 'L' + pt(gx - ww * 0.42, gy + hh * 0.9) + 'L' + pt(gx - ww * 0.9, gy + hh * 0.9) + 'Z"/>' +
        '<path class="ac-gloss2" d="M' + pt(gx + ww * 0.1, gy - hh * 0.5) + 'L' + pt(gx + ww * 0.24, gy - hh * 0.5) + 'L' + pt(gx - ww * 0.1, gy + hh * 0.9) + 'L' + pt(gx - ww * 0.24, gy + hh * 0.9) + 'Z"/>' +
        '<path class="ac-gsill" d="M' + pt(pp.pts[0][0], pp.pts[0][1] + 0.02 * D) + 'L' + pt(pp.pts[3][0], pp.pts[3][1] + 0.02 * D) + '"/></g>';
    }
    if (c.wiper && panes.length) {
      var w = panes[0].pts, wxa = w[0][0] + (w[3][0] - w[0][0]) * 0.18, wya = w[0][1] + (w[1][1] - w[0][1]) * 0.12, wxb = w[1][0] + (w[2][0] - w[1][0]) * 0.74, wyb = w[1][1] - (w[1][1] - w[0][1]) * 0.12;
      o += '<path class="ac-wiper" d="M' + pt(wxa, wya) + 'L' + pt(wxb, wyb) + '"/>';
    }
    // 机头：雷达罩接缝、迎角传感器、皮托管、静压孔
    var tip = y0 + s.nt * D;
    o += '<path class="ac-seam" d="M' + pt(n * 0.2, tip + D * 0.02) + 'Q' + pt(n * 0.25, y0 + 0.5 * D) + ' ' + pt(n * 0.2, y1 - D * 0.2) + '"/>' +
      '<circle class="ac-aoa" cx="' + pt(c.p[0].x[0] - 0.55, y0 + 0.52 * D).split(' ')[0] + '" cy="' + pt(c.p[0].x[0] - 0.55, y0 + 0.52 * D).split(' ')[1] + '" r="' + Math.max(1.8, D * 0.5) + '"/>' +
      '<path class="ac-pitot" d="M' + pt(c.p[0].x[0] - 0.05, y0 + 0.50 * D) + 'l' + (0.42 * 10) + ' -1"/>' +
      '<path class="ac-pitot" d="M' + pt(c.p[0].x[0] + 0.12, y0 + 0.455 * D) + 'l' + (0.42 * 10) + ' -1"/>';
    return '<defs>' + clips + '</defs><g class="ac-cockpit">' + o + '</g>';
  }


  /* ---------- 同比例对比（俯视轮廓，以 1 米 = 同一长度）---------- */
  function compare(ids, cur, opt) {
    opt = opt || {};
    var list = ids.map(function (i) { return TH.data.fleet.filter(function (f) { return f.id === i; })[0]; }).filter(Boolean);
    var maxL = 0, maxS = 0; list.forEach(function (f) { maxL = Math.max(maxL, f.L); maxS = Math.max(maxS, f.span); });
    var row = maxS * 0.62 + 2, gapX = 4, W = maxL + gapX * 2 + 12, H = row * list.length;
    var out = '<svg class="ac-svg ac-cmp" viewBox="0 0 ' + Math.round(W * 10) + ' ' + Math.round(H * 10) + '" role="img" aria-label="' + TH.esc(opt.label || 'Size comparison') + '" xmlns="http://www.w3.org/2000/svg">';
    list.forEach(function (f, idx) {
      var s = spec(f), wp = wingPoly(s), hw = s.fw / 2, nl = s.noseL, tl = s.tailL, ox = gapX * 10, yc = (row * idx + row / 2) * 10;
      var xs = function (x) { return ox + x * 10; }, ys = function (yy) { return yc - yy * 10 * 0.62 * 1.0; };
      var half = wp.le.concat(wp.te.slice().reverse());
      var wing = 'M' + half.map(function (p) { return P(xs(p[0]), ys(p[1])); }).join('L') + 'Z M' + half.map(function (p) { return P(xs(p[0]), ys(-p[1])); }).join('L') + 'Z';
      var fus = 'M' + P(xs(0), ys(0)) + 'C' + P(xs(0), ys(hw * 0.55)) + ' ' + P(xs(nl * 0.4), ys(hw)) + ' ' + P(xs(nl), ys(hw)) + 'L' + P(xs(s.L - tl), ys(hw)) + 'L' + P(xs(s.L), ys(hw * 0.14)) + 'L' + P(xs(s.L), ys(-hw * 0.14)) + 'L' + P(xs(s.L - tl), ys(-hw)) + 'L' + P(xs(nl), ys(-hw)) + 'C' + P(xs(nl * 0.4), ys(-hw)) + ' ' + P(xs(0), ys(-hw * 0.55)) + ' ' + P(xs(0), ys(0)) + 'Z';
      out += '<g class="ac-cmp-row' + (f.id === cur ? ' on' : '') + '"><path class="ac-cmp-wing" d="' + wing + '"/><path class="ac-cmp-fus" d="' + fus + '"/><text x="' + (xs(s.L) + 14) + '" y="' + (yc + 4) + '" class="ac-cmp-t">' + TH.esc(f.md) + '</text></g>';
    });
    return out + '</svg>';
  }

  TH.art = { front: front, CK: CK, spec: spec, side: side, top: top, compare: compare, PRESET: PRESET };
})(window);
