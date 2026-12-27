/* THALVER · 页面：机队中心、机型详情、客舱、涂装博物馆 */
(function (w) {
  'use strict';
  var TH = w.TH, html = TH.html, L = TH.L, T = TH.T, R = TH.routes;
  var dot = function (id) { return html`<span class="dot" style="--c:${TH.map.COLORS[id]}"></span>`; };
  var fleetBy = function () { return TH.by(TH.data.fleet, 'id'); };
  var dag = html`<span class="dag" title="${L('现实中尚未交付', 'Not yet delivered in reality')}">†</span>`;
  var seatText = function (f) { return f.seats ? f.seats[0] + '–' + f.seats[1] : '—'; };

  /* ---------- 机队中心 ---------- */
  var F = { cat: 'all', q: '' };
  R.fleet = {
    title: function () { return ['机队中心', 'Fleet centre']; },
    render: function () {
      return html`${TH.pageHead(L('机队', 'Fleet'), L('机队中心', 'Fleet centre'), L('民用机型目录。机型尺寸与性能参数为现实机型的公开约值，仅作示意。', 'Civil aircraft directory. Dimensions and performance are approximate public figures for the real types, for illustration only.'))}
      <section class="sec tight"><div class="wrap">
        <div class="net-bar rv"><div class="seg scroll" id="f-cat">${TH.data.cats.map(function (c) { return html`<button type="button" data-v="${c[0]}" aria-pressed="${String(c[0] === F.cat)}">${L(c[1], c[2])}</button>`; })}</div></div>
        <div class="dir-bar"><input id="f-q" class="inp" type="search" placeholder="${L('搜索机型，例如 A350', 'Search a type, e.g. A350')}" aria-label="${L('搜索机型', 'Search types')}"></div>
        <p class="note" id="f-count" aria-live="polite" style="margin:6px 0 18px"></p>
        <div class="grid auto fleet-grid" id="f-grid"></div>
        <p class="note" style="margin-top:22px">† ${L('现实中尚未交付或尚未投入运营的机型，仅作为虚拟设定。', 'Types not yet delivered or in service in reality; included as part of the fictional setting.')}</p>
      </div></section>
`;
    },
    bind: function () {
      function draw() {
        var q = F.q.trim().toLowerCase();
        var list = TH.data.fleet.filter(function (f) {
          return (F.cat === 'all' || f.cat === F.cat) && (!q || (f.id + f.mk + f.md).toLowerCase().indexOf(q) >= 0);
        });
        TH.$('f-count').textContent = L('民用机型目录', 'Civil aircraft directory');
        TH.mount(TH.$('f-grid'), list.length ? html`${list.map(function (f) {
          return html`<a class="card fleet-card in" href="#aircraft/${encodeURIComponent(f.id)}"><div class="fc-art">${TH.liveryArt(f.id, 'M')}</div><div class="fc-b"><span class="mk">${f.mk}</span><h3 class="h3">${f.md}${f.pre ? dag : ''}</h3></div></a>`;
        })}` : html`<p class="muted">${L('没有符合条件的机型。', 'No types match.')}</p>`);
      }
      draw();
      function seg(id, key) { TH.$(id).addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-v]') : null; if (!b) return; F[key] = b.getAttribute('data-v'); TH.$$('#' + id + ' button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); }); }
      seg('f-cat', 'cat');
      TH.$('f-q').value = F.q; TH.$('f-q').addEventListener('input', function (e) { F.q = e.target.value; draw(); });
    }
  };

  /* ---------- 机型详情 ---------- */
  var acAir = 'M';
  var acNose = 'up';
  R.aircraft = {
    title: function (a) { var f = fleetBy()[a[0]]; return f ? [f.mk + ' ' + f.md, f.mk + ' ' + f.md] : ['机型', 'Aircraft']; },
    render: function (args) {
      var f = fleetBy()[args[0]];
      if (!f) return html`${TH.pageHead(L('机队', 'Fleet'), L('没有找到这个机型', 'Type not found'), '')}<section class="sec tight"><div class="wrap"><a class="btn" href="#fleet">${L('返回机队中心', 'Back to the fleet')}</a></div></section>`;
      var fl = TH.data.fleet, i = fl.indexOf(f), prev = fl[(i + fl.length - 1) % fl.length], next = fl[(i + 1) % fl.length], ai = TH.data.airlines;
      var peers = fl.filter(function (x) { return x.cat === f.cat && x.id !== f.id; }).slice(0, 3).map(function (x) { return x.id; });
      var cmpIds = [f.id].concat(peers);
      var hasCabin = !!TH.data.cabinCfg[f.id];
      return html`<section class="ac-hero"><div class="wrap"><a class="link back" href="#fleet">${L('机队中心', 'Fleet centre')}</a>
        <div class="kicker rv">${f.mk}</div><h1 class="display rv" style="--i:1">${f.md}${f.pre ? dag : ''}</h1>
        <p class="lead rv" style="--i:2">${L('民用机型档案。' + (f.pre ? '该机型现实中尚未交付，仅作为虚拟设定。' : ''), 'Civil aircraft type profile.' + (f.pre ? ' This type has not yet been delivered in reality.' : ''))}</p></div>
        <div class="wrap"><div class="ac-stage rv rv-zoom" id="ac-stage"></div>
        <div class="seg scroll center-seg" id="ac-air">${ai.map(function (a) { return html`<button type="button" data-v="${a.id}" aria-pressed="${String(a.id === acAir)}">${dot(a.id)} ${TH.aname(a)}</button>`; })}</div>
        ${f.art === 'conc' ? html`<div class="seg center-seg" id="ac-nose" role="group" aria-label="${L('机头状态', 'Nose position')}" style="margin-top:10px"><button type="button" data-n="up" aria-pressed="true">${L('机头平飞（巡航）', 'Nose up (cruise)')}</button><button type="button" data-n="down" aria-pressed="false">${L('机头下放（起降）', 'Nose down (take-off / landing)')}</button></div>` : ''}
        <p class="note center" style="margin-top:10px">${L('示意图依据公开尺寸与照片绘制，部分机型细节仍待核验；涂装为品牌色示意，不是最终涂装设计稿。', 'Schematics are drawn from public dimensions and photographs; some details are still being verified. The livery is an indicative brand-colour treatment, not a final design.')}</p></div></section>
      <section class="sec tight"><div class="wrap two">
        <div class="rv"><h2 class="h3">${L('主要数据', 'Key data')}</h2><dl class="kv big">
          <div><dt>${L('制造商', 'Manufacturer')}</dt><dd>${f.mk}</dd></div>
          <div><dt>${L('设计航程', 'Design range')}</dt><dd>${TH.n(f.rng)} km</dd></div>
          <div><dt>${L('典型座位数', 'Typical seats')}</dt><dd>${seatText(f)}</dd></div>
          <div><dt>${L('巡航马赫数', 'Cruise Mach')}</dt><dd>${f.mach}</dd></div>
          <div><dt>${L('机身长度', 'Length')}</dt><dd>${f.L} m</dd></div>
          <div><dt>${L('翼展', 'Wingspan')}</dt><dd>${f.span} m</dd></div>
          <div><dt>${L('机高', 'Height')}</dt><dd>${f.H} m</dd></div>
          <div><dt>${L('发动机', 'Engines')}</dt><dd>${f.ne}</dd></div></dl>
          <p class="note">${L('尺寸与性能为现实机型的公开约值，仅作示意。', 'Dimensions and performance are approximate public figures for the real type, for illustration only.')}</p></div>
        <div class="rv rv-r"><h2 class="h3">${L('客舱体验', 'Cabin experience')}</h2>
          ${hasCabin ? html`<p style="margin-top:24px"><a class="btn" href="#cabin" data-type="${f.id}" id="to-cabin">${L('查看这个机型的客舱', 'See this type’s cabin')}</a></p>` : html`<p class="note" style="margin-top:24px">${L('该机型未配置旅客客舱展示。', 'No passenger cabin presentation is configured for this type.')}</p>`}</div>
      </div></section>
      <section class="sec band tight"><div class="wrap"><div class="sec-head rv"><h2 class="h2">${L('俯视图', 'Top view')}</h2></div><div class="top-view rv rv-zoom" id="ac-top"></div></div></section>
      ${(f.art === 'a350k' || f.art === 'b787k' || f.art === 'b787k10' || f.art === 'b777k' || f.art === 'b747k' || f.art === 'b747f' || f.art === 'a330k' || f.art === 'a380k' || f.art === 'a220k' || f.art === 'e2k' || f.art === 'b767k' || f.art === 'c919k' || f.art === 'a320k' || f.art === 'b737k') ? html`<section class="sec tight"><div class="wrap"><div class="sec-head rv"><h2 class="h2">${L('正视图', 'Front view')}</h2><p class="lead">${L('驾驶舱风挡：示意图，依据公开照片估计，少数机型标注待核验。', 'Flight-deck windows: schematic, estimated from public photographs; a few types are marked as unverified.')}</p></div><div class="front-view rv" id="ac-front"></div></div></section>` : ''}
      <section class="sec tight"><div class="wrap"><div class="sec-head rv"><h2 class="h2">${L('同比例对比', 'Same-scale comparison')}</h2><p class="lead">${L('所有机型使用同一比例尺（1 米相同长度），高亮为当前机型。', 'All types share one scale (1 metre is the same length); the current type is highlighted.')}</p></div>
        <div class="cmp-box rv">${TH.raw(TH.art.compare(cmpIds, f.id, { label: L('同比例对比图', 'Same-scale comparison') }))}</div></div></section>
      <section class="sec tight"><div class="wrap pn"><a class="card" href="#aircraft/${encodeURIComponent(prev.id)}"><span class="muted">${L('上一个', 'Previous')}</span><h3 class="h3">${prev.md}</h3></a><a class="card r" href="#aircraft/${encodeURIComponent(next.id)}"><span class="muted">${L('下一个', 'Next')}</span><h3 class="h3">${next.md}</h3></a></div></section>`;
    },
    bind: function (main, args) {
      var f = fleetBy()[args[0]]; if (!f) return;
      function show() {
        if (f.art === 'conc') { TH.concNose = acNose; TH.$$('#ac-nose button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-n') === acNose)); }); }
        var s = TH.$('ac-stage'); s.innerHTML = TH.str(TH.liveryArt(f.id, acAir)); s.classList.remove('swap'); void s.offsetWidth; s.classList.add('swap');
        TH.$('ac-top').innerHTML = TH.str(TH.liveryArt(f.id, acAir, 'top'));
        if (TH.$('ac-front')) TH.$('ac-front').innerHTML = TH.str(TH.liveryArt(f.id, acAir, 'front'));
        TH.$$('#ac-air button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === acAir)); });
      }
      show();
      TH.$('ac-air').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-v]') : null; if (b) { acAir = b.getAttribute('data-v'); show(); } });
      var nb = TH.$('ac-nose'); if (nb) nb.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-n]') : null; if (b) { acNose = b.getAttribute('data-n'); show(); } });
      var c = TH.$('to-cabin'); if (c) c.addEventListener('click', function () { CAB.type = f.id; });
    }
  };

  /* ---------- 客舱 ---------- */
  var CAB = { type: 'Airbus A350-1000', cls: 'business', light: 'dusk' };
  R.cabin = {
    title: function () { return ['客舱', 'Cabins']; },
    render: function (args) {
      if (args[0] && TH.data.cabinClass[args[0]]) CAB.cls = args[0];
      var types = TH.data.fleet.filter(function (f) { return TH.data.cabinCfg[f.id]; });
      if (!TH.data.cabinCfg[CAB.type]) CAB.type = types[0].id;
      return html`${TH.pageHead(L('客舱', 'Cabins'), L('四个舱位，随机型而变。', 'Four cabins, shaped by the aircraft.'), L('选择机型与舱位，查看客舱视图与座位图。客舱配置为虚拟设定，并非任何真实航空公司的配置。', 'Choose a type and a cabin to see the cabin view and seat map. Layouts are fictional and do not represent any real airline.'))}
      <section class="sec tight"><div class="wrap">
        <div class="cab-ctl rv"><label class="sel"><span>${L('机型', 'Aircraft')}</span><select id="cab-type">${types.map(function (f) { return html`<option value="${f.id}" ${f.id === CAB.type ? 'selected' : ''}>${f.mk} ${f.md}</option>`; })}</select></label>
          <div class="seg" id="cab-cls" role="group" aria-label="${L('舱位', 'Cabin class')}"></div>
          <div class="seg" id="cab-light" role="group" aria-label="${L('光线', 'Lighting')}">${Object.keys(TH.cabin.LIGHTS).map(function (k) { return html`<button type="button" data-v="${k}" aria-pressed="${String(k === CAB.light)}">${T(TH.cabin.LIGHTS[k][0])}</button>`; })}</div></div>
        <div class="cab-stage rv rv-zoom" id="cab-view"></div>
        <div class="cab-info" id="cab-info"></div>
        <div class="two" style="margin-top:46px"><div><h2 class="h3" style="margin-bottom:14px">${L('座位图', 'Seat map')}</h2><p class="note" id="seat-help">${L('点选座位查看位置。', 'Select a seat to see its position.')}</p><div class="seat-pick card" id="seat-pick" aria-live="polite">—</div></div><div class="seat-wrap" id="cab-seats"></div></div>
      </div></section>`;
    },
    bind: function () {
      function draw() {
        var cfg = TH.data.cabinCfg[CAB.type], avail = TH.data.cabinOrder.filter(function (k) { return cfg.cls[k]; });
        if (avail.indexOf(CAB.cls) < 0) CAB.cls = avail[0];
        TH.mount(TH.$('cab-cls'), html`${avail.map(function (k) { return html`<button type="button" data-v="${k}" aria-pressed="${String(k === CAB.cls)}">${T(TH.data.cabinClass[k].name)}</button>`; })}`);
        var c = TH.cabin.config(CAB.type, CAB.cls), b = c.base;
        TH.$('cab-view').innerHTML = TH.cabin.view(CAB.type, CAB.cls, CAB.light);
        TH.mount(TH.$('cab-info'), html`<div class="two"><div><h2 class="h2" style="font-size:clamp(26px,3.4vw,42px)">${T(b.name)}</h2><p class="lead">${T(b.desc)}</p>${cfg.note ? html`<p class="note">${T(cfg.note)}</p>` : ''}</div>
          <div><ul class="ticks">${b.feat.map(function (x) { return html`<li>${T(x)}</li>`; })}</ul><dl class="kv"><div><dt>${L('排列', 'Layout')}</dt><dd>${c.key}</dd></div><div><dt>${L('排数', 'Rows')}</dt><dd>${c.rows}</dd></div><div><dt>${L('座位数', 'Seats')}</dt><dd>${c.abreast * c.rows}</dd></div></dl><p class="note">${L('示意用的舱位排数，不代表整机座位总数。', 'Rows shown are illustrative and are not the aircraft’s total seat count.')}</p></div></div>`);
        TH.$('cab-seats').innerHTML = TH.cabin.seatMap(CAB.type, CAB.cls);
        TH.$('seat-pick').textContent = '—';
        TH.$$('#cab-light button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === CAB.light)); });
      }
      draw();
      TH.$('cab-type').addEventListener('change', function (e) { CAB.type = e.target.value; draw(); });
      TH.$('cab-cls').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-v]') : null; if (b) { CAB.cls = b.getAttribute('data-v'); draw(); } });
      TH.$('cab-light').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-v]') : null; if (!b) return; CAB.light = b.getAttribute('data-v'); TH.$('cab-view').innerHTML = TH.cabin.view(CAB.type, CAB.cls, CAB.light); TH.$$('#cab-light button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); });
      function pick(g) {
        TH.$$('#cab-seats .sm-seat.on').forEach(function (x) { x.classList.remove('on'); }); g.classList.add('on');
        var pos = g.getAttribute('data-pos'), nm = { window: L('靠窗', 'Window'), aisle: L('靠走道', 'Aisle'), middle: L('中间', 'Middle') }[pos] || pos;
        TH.$('seat-pick').textContent = g.getAttribute('data-seat') + ' · ' + nm;
      }
      TH.$('cab-seats').addEventListener('click', function (e) { var g = e.target.closest ? e.target.closest('.sm-seat') : null; if (g) pick(g); });
      TH.$('cab-seats').addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var g = e.target.closest ? e.target.closest('.sm-seat') : null; if (g) { e.preventDefault(); pick(g); } });
    }
  };

  /* ---------- 涂装博物馆 ---------- */
  var LV = { type: 'Airbus A350-1000' };
  R.liveries = {
    title: function () { return ['涂装博物馆', 'Livery gallery']; },
    render: function () {
      var ai = TH.data.airlines, types = ['Airbus A350-1000', 'Boeing 787-9', 'Airbus A321XLR', 'Airbus A380-800', 'Boeing 777-9'], fl = fleetBy();
      return html`${TH.pageHead(L('品牌', 'Brand'), L('涂装博物馆', 'Livery gallery'), L('四家航司的标准涂装与即将发布的特别涂装。这里的图是用官方标志与品牌色合成的示意，不是最终涂装设计稿。', 'Standard liveries for the four airlines and upcoming special liveries. These are schematics built from the official logos and brand colours, not final livery artwork.'))}
      <section class="sec tight"><div class="wrap"><div class="seg scroll rv" id="lv-seg">${types.map(function (t) { return html`<button type="button" data-v="${t}" aria-pressed="${String(t === LV.type)}">${fl[t].md}</button>`; })}</div>
        <div class="lv-grid" id="lv-grid">${ai.map(function (a, i) { return html`<article class="lv rv" style="--i:${i}"><div class="lv-art" data-a="${a.id}"></div><div class="lv-t"><h3 class="h3">${TH.aname(a)}</h3><div class="codes"><span class="pill">${a.iata}</span><span class="pill">${a.icao}</span></div><div class="sw">${[a.c1, a.c2].map(function (c) { return html`<i style="background:${c}" title="${c}"></i>`; })}</div></div></article>`; })}</div></div></section>
      <section class="sec band tight"><div class="wrap"><div class="sec-head rv"><h2 class="h2">${L('特别涂装', 'Special liveries')}</h2></div>
        <div class="grid g3">${TH.data.liveries.special.map(function (s, i) { return html`<div class="card rv" style="--i:${i}"><span class="pill">${s.status === 'pending' ? L('待补充', 'To be added') : L('预留', 'Reserved')}</span><h3 class="h3" style="margin-top:14px">${TH.lang === 'en' ? s.en : s.zh}</h3><p>${T(s.note)}</p></div>`; })}</div></div></section>`;
    },
    bind: function () {
      function draw() { TH.$$('#lv-grid .lv-art').forEach(function (el) { el.innerHTML = TH.str(TH.liveryArt(LV.type, el.getAttribute('data-a'))); }); TH.$$('#lv-seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === LV.type)); }); }
      draw();
      TH.$('lv-seg').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-v]') : null; if (b) { LV.type = b.getAttribute('data-v'); draw(); } });
    }
  };
})(window);
