/* THALVER · 外壳：导航、页脚、统计（全部由数据自动计算）、滚动视差、启动 */
(function (w) {
  'use strict';
  var TH = w.TH, doc = w.document, html = TH.html, L = TH.L;

  /* ---------- 统计：仅计算公开的基地与机型目录信息 ---------- */
  TH.stats = function () {
    var A = TH.data.airports, F = TH.data.fleet, ai = TH.data.airlines, st = { bases: A.length };
    st.countries = TH.uniq(A.map(function (a) { return a.cz; })).length;
    st.regions = TH.uniq(A.map(function (a) { return a.r; })).length;
    st.byAirline = {}; ai.forEach(function (x) { st.byAirline[x.id] = { bases: 0 }; });
    A.forEach(function (a) { if (st.byAirline[a.a]) st.byAirline[a.a].bases++; });
    st.types = F.length; st.airlines = ai.length; st.members = TH.data.alliance.members.length;
    st.hub = TH.by(A, 'i').HKG;
    return st;
  };
  /* 大圆距离（公里）与估算飞行时间（小时，仅示意）*/
  TH.dist = function (a, b) {
    var R = 6371, rad = Math.PI / 180, dLa = (b.lat - a.lat) * rad, dLo = (b.lon - a.lon) * rad;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  };
  TH.hours = function (km) { return km / 830 + 0.6; };
  TH.fmtH = function (h) { var m = Math.round(h * 60); return Math.floor(m / 60) + 'h ' + ('0' + (m % 60)).slice(-2) + 'm'; };
  TH.airline = function (id) { return TH.data.airlineBy[id]; };
  TH.region = function (id) { var r = TH.data.regions.filter(function (x) { return x.id === id; })[0]; return r ? TH.T(r) : id; };
  /* 英文界面下显示英文名；中文界面下显示中文名 */
  TH.aname = function (a) { return TH.lang === 'en' ? a.en : a.zh; };
  TH.apname = function (a) { return TH.lang === 'en' ? a.en : a.zh; };

  /* ---------- 导航与页脚 ---------- */
  var NAV = [
    { id: 'network', t: ['航线网络', 'Network'], sub: [['network', ['全球基地', 'Global bases'], ['82 座基地的交互地图', 'Interactive map of every base']], ['destinations', ['目的地', 'Destinations'], ['城市与区域', 'Cities and regions']]] },
    { id: 'fleet', t: ['机队与客舱', 'Fleet & cabins'], sub: [['fleet', ['机队中心', 'Fleet centre'], ['民用机型目录与对比', 'Civil aircraft directory and comparison']], ['cabin', ['客舱', 'Cabins'], ['四个舱位，按机型区分', 'Four cabins, by aircraft type']]] },
    { id: 'club', t: ['璐鸣会员', 'Thalver Club'] },
    { id: 'brand', t: ['品牌', 'Brand'], sub: [['brand', ['品牌中心', 'Brand centre'], ['标志、色彩与定位', 'Logos, colour and positioning']], ['liveries', ['涂装博物馆', 'Livery gallery'], ['四家航司与特别涂装', 'Four airlines and special liveries']], ['group', ['关于集团', 'The group'], ['四家航司与历程', 'Four airlines and history']]] },
    { id: 'alliance', t: ['星天联盟', 'Stellar Sky Alliance'] },
    { id: 'help', t: ['帮助', 'Help'] }
  ];
  var ACTIVE = { network: 'network', destinations: 'network', fleet: 'fleet', aircraft: 'fleet', cabin: 'fleet', club: 'club', brand: 'brand', liveries: 'brand', group: 'brand', alliance: 'alliance', help: 'help', legal: 'help' };

  TH.chrome = {
    build: function () {
      var G = TH.data.group, nav = TH.$('nav-root'), foot = TH.$('foot-root');
      var items = NAV.map(function (n) {
        if (!n.sub) return html`<li><a class="mi" data-nav="${n.id}" href="#${n.id}">${TH.T(n.t)}</a></li>`;
        return html`<li data-nav="${n.id}"><button class="mi" type="button" aria-haspopup="true" aria-expanded="false">${TH.T(n.t)}</button><div class="dd" role="menu">${n.sub.map(function (s) { return html`<a role="menuitem" href="#${s[0]}">${TH.T(s[1])}<small>${TH.T(s[2])}</small></a>`; })}</div></li>`;
      });
      TH.mount(nav, html`<div class="nav" id="nav"><div class="nav-in">
        <a class="brand" href="#overview" aria-label="${L('璐鸣航空 首页', 'Thalver Airlines home')}"><img src="${G.logo}" alt="" width="28" height="32"><span>THALVER<small>${L('璐鸣航空', 'AIRLINES')}</small></span></a>
        <ul class="menu" id="menu" aria-label="${L('主导航', 'Main navigation')}">${items}</ul>
        <div class="nav-r"><div class="seg-lang" role="group" aria-label="${L('语言', 'Language')}"><button type="button" data-lang="zh" aria-pressed="${String(TH.lang === 'zh')}">中文</button><button type="button" data-lang="en" aria-pressed="${String(TH.lang === 'en')}">EN</button></div>
        <button class="burger" id="burger" type="button" aria-label="${L('菜单', 'Menu')}" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></div></div></div>`);
      var al = TH.data.alliance;
      TH.mount(foot, html`<div class="foot"><div class="wrap">
        <div class="foot-g">
          <div><a class="brand" href="#overview"><img src="${G.logo}" alt="" width="28" height="32"><span>THALVER<small>${L('璐鸣航空', 'AIRLINES')}</small></span></a>
            <p style="margin-top:14px;max-width:26em">${TH.T(G.slogan)}</p>
            <a class="foot-ssa" href="#alliance"><img src="${al.logo}" alt="${al.en}"><span>${L('璐鸣航空集团是星天联盟成员', 'A member of Stellar Sky Alliance')}</span></a></div>
          <div><h4>${L('探索', 'Explore')}</h4><ul><li><a href="#network">${L('全球基地', 'Global bases')}</a></li><li><a href="#destinations">${L('目的地', 'Destinations')}</a></li><li><a href="#fleet">${L('机队中心', 'Fleet centre')}</a></li><li><a href="#cabin">${L('客舱', 'Cabins')}</a></li></ul></div>
          <div><h4>${L('品牌', 'Brand')}</h4><ul><li><a href="#brand">${L('品牌中心', 'Brand centre')}</a></li><li><a href="#liveries">${L('涂装博物馆', 'Livery gallery')}</a></li><li><a href="#club">${L('璐鸣会员', 'Thalver Club')}</a></li><li><a href="#group">${L('关于集团', 'The group')}</a></li></ul></div>
          <div><h4>${L('支持', 'Support')}</h4><ul><li><a href="#help">${L('联系与常见问题', 'Contact and FAQ')}</a></li><li><a href="#legal/notice">${L('法律声明', 'Legal notice')}</a></li><li><a href="#legal/terms">${L('使用条款', 'Terms of use')}</a></li><li><a href="#legal/privacy">${L('隐私政策', 'Privacy')}</a></li></ul></div>
        </div>
        <div class="foot-n"><span>© 2026 THALVER AIRLINES · ${L('虚拟航空品牌，并非真实的航空公司；不提供真实航班、订票或账户服务。', 'A fictional airline brand, not a real airline. No real flights, bookings or accounts.')}</span><span>${TH.data.version} · ${TH.data.updated}</span></div>
      </div></div>`);
      var burger = TH.$('burger'), menu = TH.$('menu');
      burger.addEventListener('click', function () { var o = !menu.classList.contains('open'); menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', String(o)); doc.body.style.overflow = o ? 'hidden' : ''; });
      TH.$$('.menu button.mi').forEach(function (b) { b.addEventListener('click', function () { var li = b.parentNode, o = !li.classList.contains('open'); TH.$$('.menu li.open').forEach(function (x) { x.classList.remove('open'); }); li.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); }); });
      TH.$$('[data-lang]', nav).forEach(function (b) { b.addEventListener('click', function () { TH.setLang(b.getAttribute('data-lang')); }); });
      menu.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); doc.body.style.overflow = ''; } });
      doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { TH.$$('.menu li.open').forEach(function (x) { x.classList.remove('open'); }); } });
      onScroll();
    },
    sync: function (r) {
      var act = ACTIVE[r.id];
      TH.$$('[data-nav]').forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-nav') === act); });
      TH.$$('.menu li.open').forEach(function (x) { x.classList.remove('open'); });
      var m = TH.$('menu'); if (m) { m.classList.remove('open'); var b = TH.$('burger'); if (b) b.setAttribute('aria-expanded', 'false'); doc.body.style.overflow = ''; }
      doc.documentElement.lang = TH.lang === 'en' ? 'en' : 'zh-CN';
      par();
    }
  };

  /* ---------- 滚动：导航底线、视差（只在允许动效时）---------- */
  var ticking = false;
  function onScroll() { var n = TH.$('nav'); if (n) n.classList.toggle('scrolled', w.pageYOffset > 8); }
  function par() {
    if (!TH.motion) return;
    var vh = w.innerHeight || 800;
    TH.$$('[data-par]').forEach(function (el) {
      var r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
      var k = parseFloat(el.getAttribute('data-par')) || 0.1, c = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.transform = 'translate3d(0,' + (c * -k * 120).toFixed(1) + 'px,0)';
    });
    TH.$$('[data-scrub]').forEach(function (el) {                       // 滚动进度 0→1 写入 --p
      var r = el.getBoundingClientRect(), tot = r.height - vh, p = tot > 0 ? TH.clamp(-r.top / tot, 0, 1) : 0;
      el.style.setProperty('--p', p.toFixed(3));
    });
  }
  w.addEventListener('scroll', function () { if (!ticking) { ticking = true; w.requestAnimationFrame(function () { onScroll(); par(); ticking = false; }); } }, { passive: true });
  w.addEventListener('resize', par);
  doc.addEventListener('pointermove', function (e) {                    // 卡片光斑跟随指针
    if (!TH.motion || e.pointerType !== 'mouse' || !e.target.closest) return;
    var c = e.target.closest('.card'); if (!c) return;
    var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- 启动 ---------- */
  TH.boot = function () {
    doc.documentElement.lang = TH.lang === 'en' ? 'en' : 'zh-CN';
    TH.chrome.build();
    TH.render({ silent: true });
  };
})(window);
