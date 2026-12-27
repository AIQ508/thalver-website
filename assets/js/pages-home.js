/* THALVER · 页面：首页、全球基地、目的地 */
(function (w) {
  'use strict';
  var TH = w.TH, html = TH.html, L = TH.L, T = TH.T, R = TH.routes;
  var HERO_TYPES = ['Airbus A350-1000', 'Airbus A380-800', 'Boeing 777-9', 'Boeing 787-9', 'Airbus A321XLR'];
  var SHORT = { M: 'THALVER', P: 'THALVER PACIFIC', A: 'THALVER AMERICAS', O: 'THALVER OCEANIA' };

  /* 机型绘图（按航司涂装色）*/
  TH.liveryArt = function (typeId, airlineId, view) {
    var f = TH.by(TH.data.fleet, 'id')[typeId], a = TH.airline(airlineId || 'M');
    if (!f) return '';
    var o = { c1: a.c1, c2: a.c2, name: SHORT[a.id], logo: a.logo, fin: a.id === 'P' ? 'dark' : 'light', label: f.id + ' · ' + a.en };
    if (f.art === 'conc') o.nose = TH.concNose || 'up';
    return TH.raw(view === 'top' ? TH.art.top(f, o) : view === 'front' ? TH.art.front(f, o) : TH.art.side(f, o));
  };
  TH.head = function (kicker, title, lead, center) {
    return html`<div class="sec-head ${center ? 'center' : ''} rv">${kicker ? html`<div class="kicker">${kicker}</div>` : ''}<h2 class="h2">${title}</h2>${lead ? html`<p class="lead">${lead}</p>` : ''}</div>`;
  };
  TH.pageHead = function (kicker, title, lead) {
    return html`<section class="page-head"><div class="wrap"><div class="kicker rv">${kicker}</div><h1 class="h1 rv" style="--i:1">${title}</h1>${lead ? html`<p class="lead rv" style="--i:2">${lead}</p>` : ''}</div></section>`;
  };
  var airDot = function (id) { return html`<span class="dot" style="--c:${TH.map.COLORS[id]}"></span>`; };

  /* ---------- 首页 ---------- */
  R.overview = {
    title: function () { return ''; },
    render: function () {
      var st = TH.stats(), G = TH.data.group, ai = TH.data.airlines, al = TH.data.alliance, fl = TH.by(TH.data.fleet, 'id');
      var dest = TH.data.destinations.filter(function (d) { return ['HKG', 'SIN', 'LHR', 'JFK', 'SYD', 'HND', 'ZRH', 'CPT'].indexOf(d.i) >= 0; });
      var ap = TH.by(TH.data.airports, 'i');
      return html`
      <section class="hero" data-scrub>
        <div class="hero-bg" aria-hidden="true">${TH.photo('hero', 'hero-ph', L('飞机在云层之上', 'Above the clouds'))}<div class="hero-clouds"><i></i><i></i></div><div class="hero-fade"></div></div>
        <div class="wrap hero-in">
          <p class="kicker rv">${L('虚拟航空品牌 · 总部设在香港', 'A fictional airline brand · Headquartered in Hong Kong')}</p>
          <h1 class="display rv" style="--i:1">${T(G.slogan).split(/[，,]/).map(function (s, i) { return html`<span class="${i ? 'grad' : ''}" style="display:block">${s}${i ? '' : (TH.lang === 'en' ? ',' : '，')}</span>`; })}</h1>
          <p class="lead rv" style="--i:2">${L('四家航空公司，' + st.bases + ' 座基地，一个品牌。从香港出发，连接亚洲、欧洲、美洲、非洲与大洋洲。', 'Four airlines, ' + st.bases + ' bases, one brand. From Hong Kong to Asia, Europe, the Americas, Africa and Oceania.')}</p>
          <div class="hero-cta rv" style="--i:3"><a class="btn" href="#network">${L('探索全球网络', 'Explore the network')}</a><a class="btn ghost" href="#fleet">${L('查看机队', 'See the fleet')}</a></div>
        </div>
        <div class="hero-plane" aria-hidden="true" data-par="-0.35">${TH.liveryArt('Airbus A350-1000', 'M')}</div>
      </section>

      <section class="sec tight"><div class="wrap stats4">
        ${[[st.bases, L('座基地机场', 'Base airports')], [st.countries, L('个国家与地区', 'Countries and regions')], ['HKG', L('虚拟总部枢纽', 'Virtual home hub')], [st.airlines, L('家航空公司', 'Airlines')]].map(function (s, i) { return html`<div class="stat rv" style="--i:${i}"><b>${typeof s[0] === 'number' ? TH.n(s[0]) : s[0]}</b><span>${s[1]}</span></div>`; })}
      </div></section>

      <section class="sec"><div class="wrap">
        ${TH.head(L('一个集团', 'One group'), L('四家航空公司，一道地平线。', 'Four airlines, one horizon.'), L('主航司负责全球旗舰航线，三家区域航司深耕各自的大洲，在香港与各枢纽衔接。', 'The parent airline flies the global flagships; three regional airlines serve their own continents and connect at Hong Kong and other hubs.'))}
        <div class="grid g4 air4">${ai.map(function (a, i) { return html`<a class="card air-card rv" style="--i:${i};--c1:${a.c1};--c2:${a.c2}" href="#group"><div class="air-logo"><img src="${a.logo}" alt="${TH.aname(a)}" loading="lazy"></div><h3 class="h3">${TH.aname(a)}</h3><p>${T(a.tag)}</p><div class="codes"><span class="pill">IATA ${a.iata}</span><span class="pill">ICAO ${a.icao}</span></div></a>`; })}</div>
      </div></section>

      <section class="sec band"><div class="wrap">
        ${TH.head(L('全球网络', 'Global network'), L(st.bases + ' 座基地，一张世界地图。', st.bases + ' bases on one world map.'), L('以真实海岸线绘制，可拖动、缩放，按航司筛选，点击基地查看详情。', 'Drawn on real coastlines. Drag, zoom, filter by airline and open any base.'))}
        <div class="map-card rv rv-zoom"><div id="home-map" class="map-host"></div></div>
        <p class="rv" style="margin-top:22px"><a class="link" href="#network">${L('打开完整地图', 'Open the full map')}</a></p>
      </div></section>

      <section class="sec"><div class="wrap">
        ${TH.head(L('机队', 'Fleet'), L('机队，一架一图。', 'Every aircraft, illustrated.'), L('机型轮廓依据公开尺寸与照片绘制，A350、A330、787 与 777 一眼就能分辨；部分细节仍在核验中。', 'Silhouettes are drawn from public dimensions and photographs, so the A350, A330, 787 and 777 are easy to tell apart. Some details are still being verified.'))}
        <div class="showcase rv rv-zoom"><div class="showcase-stage" id="show-stage"></div>
          <div class="seg scroll" id="show-seg" role="group" aria-label="${L('选择机型', 'Choose a type')}">${HERO_TYPES.map(function (id, i) { return html`<button type="button" data-t="${id}" aria-pressed="${String(i === 0)}">${fl[id].md}</button>`; })}</div>
          <div class="showcase-info" id="show-info"></div></div>
      </div></section>

      <section class="sec band"><div class="wrap">
        ${TH.head(L('客舱', 'Cabins'), L('四个舱位，随机型而变。', 'Four cabins, shaped by the aircraft.'), L('窄体机与宽体机的客舱宽度、座椅排列都不同。', 'Narrowbody and widebody cabins differ in width and seat layout.'))}
        <div class="grid g4">${TH.data.cabinOrder.map(function (k, i) { var c = TH.data.cabinClass[k]; return html`<a class="card cab-card rv" style="--i:${i};--a:${c.accent}" href="#cabin/${k}"><div class="cab-sw"></div><h3 class="h3">${T(c.name)}</h3><p>${T(c.desc)}</p></a>`; })}</div>
      </div></section>

      <section class="sec"><div class="wrap">
        ${TH.head(L('目的地', 'Destinations'), L('从基地出发的城市。', 'Cities from our bases.'), '')}
        <div class="hscroll">${dest.map(function (d, i) { var a = ap[d.i]; return html`<a class="dest-card rv" style="--i:${i}" href="#destinations/${d.i}">${TH.photo('dest-' + d.i, '', a.en)}<div class="dest-t"><span class="iata">${d.i}</span><h3>${TH.apname(a)}</h3><p>${T(d.hl)}</p></div></a>`; })}</div>
      </div></section>

      <section class="sec band"><div class="wrap two">
        <div class="rv"><div class="kicker">${L('璐鸣会员', 'Thalver Club')}</div><h2 class="h2">${L('一张属于你的数字会员卡。', 'A digital card of your own.')}</h2><p class="lead">${L('银卡、蓝宝石、曜石三个等级，积分与兑换都可以体验。会员为虚拟设定，不具备现实价值。', 'Silver, Sapphire and Obsidian tiers, with points and redemptions to try. Membership is fictional and has no real-world value.')}</p><p><a class="btn" href="#club">${L('进入会员中心', 'Open Thalver Club')}</a></p></div>
        <div class="rv rv-r">${TH.clubCard()}</div>
      </div></section>

      <section class="sec"><div class="wrap">
        <a class="ssa-banner rv rv-zoom" href="#alliance"><img class="ssa-logo" src="${al.logo}" alt="${al.en}"><div><div class="kicker">${L('虚拟航空联盟', 'A fictional alliance')}</div><h2 class="h2">${al.en}</h2><p class="lead" style="color:#46587f">${al.slogan} ${L('璐鸣航空集团是 ' + st.members + ' 个成员之一。', 'Thalver Airlines Group is one of ' + st.members + ' members.')}</p></div></a>
      </div></section>`;
    },
    bind: function (main) {
      var map = TH.map.create(TH.$('home-map'), { onSelect: function (a) { TH.go('network/' + a.i); } });
      var st = TH.$('show-stage'), info = TH.$('show-info'), fl = TH.by(TH.data.fleet, 'id'), cur = HERO_TYPES[0];
      function show(id) {
        cur = id; var f = fl[id];
        st.innerHTML = TH.str(TH.liveryArt(id, 'M')); st.classList.remove('swap'); void st.offsetWidth; st.classList.add('swap');
        TH.mount(info, html`<div class="spec-row"><div><b>${f.mk}</b><span>${L('制造商', 'Manufacturer')}</span></div><div><b>${TH.n(f.rng)} km</b><span>${L('设计航程', 'Design range')}</span></div><div><b>${f.seats ? f.seats[0] + '–' + f.seats[1] : '—'}</b><span>${L('典型座位', 'Typical seats')}</span></div><div><b>${f.span} m</b><span>${L('翼展', 'Wingspan')}</span></div></div><p><a class="link" href="#aircraft/${encodeURIComponent(id)}">${L('查看 ' + f.md + ' 详情', 'See the ' + f.md)}</a></p>`);
        TH.$$('#show-seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-t') === id)); });
      }
      TH.$('show-seg').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-t]') : null; if (b) show(b.getAttribute('data-t')); });
      show(cur);
      TH.bindClub(main);
    }
  };

  /* ---------- 全球基地 ---------- */
  var netState = { filter: 'all', q: '', region: 'all' };
  R.network = {
    title: function () { return ['全球基地', 'Global bases']; },
    render: function (args) {
      var st = TH.stats(), ai = TH.data.airlines;
      return html`${TH.pageHead(L('航线网络', 'Network'), L('全球基地', 'Global bases'), L(st.bases + ' 座基地，分布在 ' + st.countries + ' 个国家与地区。地图使用真实海岸线；基地归属与分类为草案。', st.bases + ' bases across ' + st.countries + ' countries and regions. The map uses real coastlines; base assignments are a working draft.'))}
      <section class="sec tight"><div class="wrap">
        <div class="net-bar rv"><div class="seg scroll" id="net-seg" role="group" aria-label="${L('按航司筛选', 'Filter by airline')}"><button type="button" data-f="all" aria-pressed="true">${L('全部', 'All')} <span class="cnt">${st.bases}</span></button>${ai.map(function (a) { return html`<button type="button" data-f="${a.id}" aria-pressed="false">${airDot(a.id)} ${TH.aname(a)} <span class="cnt">${st.byAirline[a.id].bases}</span></button>`; })}</div>
        <div class="legend"><span><i class="lg lg-parent"></i>${L('主航司基地', 'Parent airline base')}</span><span><i class="lg lg-reg"></i>${L('区域航司基地', 'Regional airline base')}</span><span><i class="lg lg-hub"></i>${L('总部枢纽 HKG', 'HQ hub HKG')}</span></div></div>
        <div class="net-grid"><div class="map-card"><div id="net-map" class="map-host big"></div></div><aside class="ap-panel card" id="ap-panel" aria-live="polite"></aside></div>
        <div class="grid g4 net-stats rv">${ai.map(function (a) { return html`<div class="stat"><b data-count="${st.byAirline[a.id].bases}">${st.byAirline[a.id].bases}</b><span>${airDot(a.id)} ${TH.aname(a)} · ${L('基地', 'bases')}</span></div>`; })}</div>
        <p class="note" style="margin-top:18px">${L('统计数字由基地数据自动计算。机场坐标为近似值，仅用于示意，不用于导航；国界线仅作示意，不代表任何立场。ICAO 代码与机场英文全称依据公开资料填写，仅作示意，不用于实际运行。', 'Figures are computed from the base data. Coordinates are approximate and for illustration only; borders are schematic and imply no position. ICAO codes and official airport names come from public sources and are for illustration only, not for operational use.')}</p>
      </div></section>
      <section class="sec tight"><div class="wrap"><div class="sec-head rv"><h2 class="h2">${L('基地名录', 'Base directory')}</h2></div>
        <div class="dir-bar"><input id="dir-q" class="inp" type="search" placeholder="${L('搜索城市、IATA 或 ICAO', 'Search city, IATA or ICAO')}" aria-label="${L('搜索基地', 'Search bases')}"><div class="seg scroll" id="dir-reg"><button type="button" data-r="all" aria-pressed="true">${L('全部区域', 'All regions')}</button>${TH.data.regions.map(function (r) { return html`<button type="button" data-r="${r.id}" aria-pressed="false">${T(r)}</button>`; })}</div></div>
        <div id="dir-list"></div></div></section>`;
    },
    bind: function (main, args) {
      var ap = TH.by(TH.data.airports, 'i'), panel = TH.$('ap-panel');
      var map = TH.map.create(TH.$('net-map'), { filter: netState.filter, onSelect: show });
      function show(a) {
        var h = TH.data.airports.filter(function (x) { return x.i === 'HKG'; })[0], km = TH.dist(h, a), al = TH.airline(a.a), dst = TH.data.destinations.filter(function (d) { return d.i === a.i; })[0];
        TH.mount(panel, html`<div class="kicker">${a.i === 'HKG' ? L('总部枢纽', 'HQ hub') : (a.a === 'M' ? L('主航司基地', 'Parent airline base') : L('区域航司基地', 'Regional airline base'))}</div>
          <h3 class="h3">${TH.apname(a)}</h3><p class="muted">${a.n}</p>
          <div class="codes"><span class="pill">IATA ${a.i}</span><span class="pill">ICAO ${a.o}</span></div>
          <dl class="kv"><div><dt>${L('航司', 'Airline')}</dt><dd>${airDot(a.a)} ${TH.aname(al)} (${al.iata}/${al.icao})</dd></div><div><dt>${L('国家与地区', 'Country')}</dt><dd>${TH.lang === 'en' ? a.ce : a.cz}</dd></div><div><dt>${L('区域', 'Region')}</dt><dd>${TH.region(a.r)}</dd></div>${a.i === 'HKG' ? '' : html`<div><dt>${L('距香港', 'From Hong Kong')}</dt><dd>${TH.n(Math.round(km))} km · ${L('约', '≈')} ${TH.fmtH(TH.hours(km))}</dd></div>`}</dl>
          <p>${T(a.intro)}</p>${a.i === 'HKG' ? '' : html`<p class="note">${L('飞行时间为按大圆距离估算，仅示意。', 'Flight time is estimated from great-circle distance, for illustration only.')}</p>`}
          ${dst ? html`<p><a class="link" href="#destinations/${a.i}">${L('查看目的地介绍', 'Destination guide')}</a></p>` : ''}`);
      }
      show(ap[args[0]] || ap.HKG); if (args[0] && ap[args[0]]) map.select(args[0], true);
      TH.$('net-seg').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-f]') : null; if (!b) return; netState.filter = b.getAttribute('data-f'); map.setFilter(netState.filter); TH.$$('#net-seg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); drawDir(); });
      function drawDir() {
        var q = netState.q.trim().toLowerCase(), list = TH.data.airports.filter(function (a) {
          return (netState.filter === 'all' || a.a === netState.filter) && (netState.region === 'all' || a.r === netState.region) &&
            (!q || (a.i + a.o + a.zh + a.en + a.n + a.cz + a.ce).toLowerCase().indexOf(q) >= 0);
        });
        var groups = {}, order = []; list.forEach(function (a) { var k = TH.lang === 'en' ? a.ce : a.cz; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(a); });
        TH.mount(TH.$('dir-list'), html`<p class="note" style="margin-bottom:12px">${L('共 ' + list.length + ' 座', list.length + ' bases')} · ${order.length} ${L('个国家与地区', 'countries and regions')}</p>${order.map(function (k) { return html`<details class="ctry" ${q ? 'open' : ''}><summary><span>${k}</span><span class="pill">${groups[k].length}</span></summary><div class="dir-rows">${groups[k].map(function (a) { return html`<button type="button" class="dir-row" data-i="${a.i}">${airDot(a.a)}<b>${a.i}</b><span class="icao">${a.o}</span><span class="nm">${TH.apname(a)}</span><span class="al">${TH.aname(TH.airline(a.a))}</span></button>`; })}</div></details>`; })}`);
      }
      drawDir();
      TH.$('dir-q').value = netState.q;
      TH.$('dir-q').addEventListener('input', function (e) { netState.q = e.target.value; drawDir(); });
      TH.$('dir-reg').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-r]') : null; if (!b) return; netState.region = b.getAttribute('data-r'); TH.$$('#dir-reg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); drawDir(); });
      TH.$('dir-list').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.dir-row') : null; if (!b) return; var i = b.getAttribute('data-i'); map.select(i, true); show(ap[i]); w.scrollTo({ top: TH.$('net-map').getBoundingClientRect().top + w.pageYOffset - 90, behavior: TH.motion ? 'smooth' : 'auto' }); });
      TH.$$('#net-seg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-f') === netState.filter)); });
    }
  };

  /* ---------- 目的地 ---------- */
  var destTag = 'all';
  R.destinations = {
    title: function (a) { var d = a[0] && TH.by(TH.data.airports, 'i')[a[0]]; return d ? [d.zh, d.en] : ['目的地', 'Destinations']; },
    render: function (args) {
      var ap = TH.by(TH.data.airports, 'i'), d = args[0] && TH.by(TH.data.destinations, 'i')[args[0]];
      if (d) return destDetail(ap[d.i], d);
      return html`${TH.pageHead(L('目的地', 'Destinations'), L('从璐鸣基地出发。', 'From Thalver bases.'), L('这里的每座城市都是璐鸣的基地。城市介绍为一般性概述，航线与航班均为虚拟设定。', 'Every city here is a Thalver base. Descriptions are general overviews; routes and flights are fictional.'))}
      <section class="sec tight"><div class="wrap"><div class="seg scroll rv" id="dest-seg">${TH.data.destTags.map(function (t) { return html`<button type="button" data-t="${t[0]}" aria-pressed="${String(t[0] === destTag)}">${L(t[1], t[2])}</button>`; })}</div>
        <div class="grid auto dest-grid" id="dest-grid" style="margin-top:28px"></div></div></section>`;
    },
    bind: function (main, args) {
      if (args[0]) return;
      var ap = TH.by(TH.data.airports, 'i');
      function draw() {
        var list = TH.data.destinations.filter(function (d) { return destTag === 'all' || d.tags.indexOf(destTag) >= 0; });
        TH.mount(TH.$('dest-grid'), html`${list.map(function (d, i) { var a = ap[d.i]; return html`<a class="dest-card tile rv in" href="#destinations/${d.i}">${TH.photo('dest-' + d.i, '', a.en)}<div class="dest-t"><span class="iata">${d.i}</span><h3>${TH.apname(a)}</h3><p class="muted" style="font-size:13px">${TH.lang === 'en' ? a.ce : a.cz} · ${airDot(a.a)} ${TH.aname(TH.airline(a.a))}</p></div></a>`; })}`);
      }
      draw();
      TH.$('dest-seg').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-t]') : null; if (!b) return; destTag = b.getAttribute('data-t'); TH.$$('#dest-seg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); });
    }
  };
  function destDetail(a, d) {
    var h = TH.by(TH.data.airports, 'i').HKG, km = TH.dist(h, a), al = TH.airline(a.a), same = TH.data.airports.filter(function (x) { return x.cz === a.cz && x.i !== a.i; });
    return html`<section class="dest-hero">${TH.photo('dest-' + a.i, 'dest-hero-ph', a.en)}<div class="wrap dest-hero-in"><a class="link back" href="#destinations">${L('全部目的地', 'All destinations')}</a><div class="kicker rv">${TH.lang === 'en' ? a.ce : a.cz}</div><h1 class="display rv" style="--i:1">${TH.apname(a)}</h1><p class="lead rv" style="--i:2">${T(d.hl)}</p></div></section>
    <section class="sec tight"><div class="wrap two">
      <div class="rv"><h2 class="h3">${L('机场与基地', 'Airport and base')}</h2><p>${a.n}</p><p>${T(a.intro)}</p><p class="muted">${L('这座城市是' + TH.aname(al) + '的基地。' + (a.a === 'M' ? '主航司负责集团的旗舰航线。' : '区域航司负责本大洲的区域航线，并与主航司在枢纽衔接。'), 'This city is a base of ' + TH.aname(al) + '. ' + (a.a === 'M' ? 'The parent airline flies the group’s flagship routes.' : 'The regional airline serves routes in its own region and connects with the parent airline at hubs.'))}</p>
        <p><a class="btn" href="#network/${a.i}">${L('在地图上查看', 'Show on the map')}</a></p></div>
      <div class="card rv rv-r"><dl class="kv"><div><dt>IATA / ICAO</dt><dd>${a.i} / ${a.o}</dd></div><div><dt>${L('航司', 'Airline')}</dt><dd>${airDot(a.a)} ${TH.aname(al)}</dd></div><div><dt>${L('类型', 'Type')}</dt><dd>${a.i === 'HKG' ? L('总部枢纽', 'HQ hub') : a.a === 'M' ? L('主航司基地', 'Parent base') : L('区域航司基地', 'Regional base')}</dd></div><div><dt>${L('区域', 'Region')}</dt><dd>${TH.region(a.r)}</dd></div>${a.i === 'HKG' ? '' : html`<div><dt>${L('距香港', 'From Hong Kong')}</dt><dd>${TH.n(Math.round(km))} km · ${L('约', '≈')} ${TH.fmtH(TH.hours(km))}</dd></div>`}</dl><p class="note">${L('距离按大圆计算，时间为估算。', 'Great-circle distance; time is an estimate.')}</p></div>
    </div></section>
    ${same.length ? html`<section class="sec tight"><div class="wrap"><h2 class="h3 rv">${L('同一国家的其他基地', 'Other bases in this country')}</h2><div class="chips rv">${same.map(function (x) { return html`<a class="pill" href="#network/${x.i}">${x.i} · ${TH.apname(x)}</a>`; })}</div></div></section>` : ''}`;
  }

})(window);
