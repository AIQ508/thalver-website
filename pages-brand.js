/* THALVER · 页面：品牌中心、璐鸣会员、关于集团、帮助、法律文本 */
(function (w) {
  'use strict';
  var TH = w.TH, html = TH.html, L = TH.L, T = TH.T, R = TH.routes;
  var dot = function (id) { return html`<span class="dot" style="--c:${TH.map.COLORS[id]}"></span>`; };

  /* ---------- 品牌中心 ---------- */
  R.brand = {
    title: function () { return ['品牌中心', 'Brand centre']; },
    render: function () {
      var G = TH.data.group, ai = TH.data.airlines, V = TH.data.values;
      return html`${TH.pageHead(L('品牌', 'Brand'), L('品牌中心', 'Brand centre'), L('标志、色彩与定位。以下标志均为官方原稿，请勿重新绘制或改色。', 'Logos, colour and positioning. All logos shown are the official originals; please do not redraw or recolour them.'))}
      <section class="sec tight"><div class="wrap two">
        <div class="rv"><div class="kicker">${L('口号', 'Slogan')}</div><h2 class="h2">${TH.T(G.slogan)}</h2><p class="lead">${L('璐鸣取“玉”的温润与“鸣”的清亮：安静、可靠，却能被听见。', 'Thalver pairs the warmth of jade with the clarity of a clear note: calm and dependable, yet heard.')}</p></div>
        <div class="rv rv-r logo-stage"><img src="${G.logo}" alt="${TH.aname(ai[0])}" width="320" height="360"></div></div></section>
      <section class="sec band"><div class="wrap">${TH.head(L('四个标志', 'Four logos'), L('一个家族，四种声音。', 'One family, four voices.'), '')}
        <div class="grid g4">${ai.map(function (a, i) { return html`<div class="card logo-card rv" style="--i:${i}"><div class="logo-chip" style="background:linear-gradient(160deg,${a.c1},${a.c2})"><img src="${a.logo}" alt="${TH.aname(a)}" loading="lazy"></div><h3 class="h3">${TH.aname(a)}</h3><div class="codes"><span class="pill">IATA ${a.iata}</span><span class="pill">ICAO ${a.icao}</span></div><p class="note"><a class="link" href="${a.logo}" download>${L('下载原始 PNG', 'Download original PNG')}</a></p></div>`; })}</div>
        <p class="note" style="margin-top:20px">${L('以上为项目提供的原始 PNG 标志文件；取得更高分辨率或 SVG 版本后会替换。', 'These are the original PNG logo files supplied to the project; higher-resolution or SVG versions will replace them when available.')}</p></div></section>
      <section class="sec"><div class="wrap">${TH.head(L('色彩', 'Colour'), L('冰蓝为主，其余安静。', 'Ice blue leads; the rest stays quiet.'), L('品牌主色 ' + G.brandHex.toUpperCase() + '（' + G.brandHsv + '）。各航司的色彩取自各自的标志。', 'The brand colour is ' + G.brandHex.toUpperCase() + ' (' + G.brandHsv + '). Each airline’s colours come from its own logo.'))}
        <div class="swatches"><div class="swatch rv big" style="background:${G.brandHex};color:#04222c"><b>${L('品牌主色', 'Brand colour')}</b><span>${G.brandHex.toUpperCase()}</span><small>${G.brandHsv}</small></div>
          ${ai.map(function (a, i) { return a.palette.map(function (p, k) { var dark = /^#(?:f|e|d|c|9)/i.test(p[2]); return html`<div class="swatch rv" style="--i:${i + k};background:${p[2]};color:${dark ? '#0b1a3c' : '#fff'}"><b>${T([p[0], p[1]])}</b><span>${p[2].toUpperCase()}</span><small>${TH.aname(a)}</small></div>`; }); })}</div></div></section>
      <section class="sec band"><div class="wrap">${TH.head(L('价值观', 'Values'), L('三个词。', 'Three words.'), '')}
        <div class="grid g3">${V.map(function (v, i) { return html`<div class="card rv" style="--i:${i}"><h3 class="h3">${T(v.t)}</h3><p>${T(v.d)}</p></div>`; })}</div></div></section>
      <section class="sec"><div class="wrap two">
        <div class="rv"><h2 class="h3">${L('使用时', 'Do')}</h2><ul class="ticks"><li>${L('保持标志四周留白，至少为标志高度的四分之一。', 'Keep clear space around the logo of at least a quarter of its height.')}</li><li>${L('深色背景用原稿，浅色背景请使用带底色的版本。', 'Use the original on dark backgrounds; on light ones, place it on a colour tile.')}</li><li>${L('说明这是虚拟品牌。', 'State that this is a fictional brand.')}</li></ul></div>
        <div class="rv rv-r"><h2 class="h3">${L('避免', 'Avoid')}</h2><ul class="ticks no"><li>${L('拉伸、旋转或重新绘制标志。', 'Stretching, rotating or redrawing the logo.')}</li><li>${L('更改标志颜色或添加阴影。', 'Changing logo colours or adding shadows.')}</li><li>${L('暗示为真实航空公司或使用真实航空公司的标志。', 'Implying a real airline or using a real airline’s marks.')}</li></ul></div></div>
        <div class="wrap"><p class="note" style="margin-top:28px">${L('网站图标使用璐鸣主标志，不使用联盟标志。', 'The site icon uses the main Thalver logo, never the alliance logo.')}</p></div></section>`;
    }
  };

  /* ---------- 璐鸣会员（全部为模拟数据）---------- */
  var C = function () { return TH.data.club; };
  TH.tierOf = function (xp) { var c = C(), t = 'silver'; c.order.forEach(function (k) { if (xp >= c.tiers[k].from) t = k; }); return t; };
  TH.clubState = function () {
    if (TH.club) return TH.club;
    var c = C(), m = { xp: c.xp, points: 4200, name: '', redeemed: [], ledger: [] };
    try {
      var s = JSON.parse(TH.store.get('thalver-member') || 'null');
      if (s && isFinite(s.xp) && isFinite(s.points) && s.xp >= 0 && s.points >= 0) {
        m = { xp: s.xp, points: s.points, name: String(s.name || '').slice(0, 24), redeemed: (Array.isArray(s.redeemed) ? s.redeemed : []).filter(function (k) { return c.items.some(function (i) { return i.id === k; }); }), ledger: (Array.isArray(s.ledger) ? s.ledger : []).filter(function (x) { return x && typeof x.t === 'string'; }).slice(-20) };
      }
    } catch (e) { /* 数据损坏时用默认值 */ }
    return (TH.club = m);
  };
  TH.clubSave = function () { TH.store.set('thalver-member', JSON.stringify(TH.club)); };
  TH.clubCard = function () {
    var m = TH.clubState(), t = C().tiers[TH.tierOf(m.xp)], k = TH.tierOf(m.xp);
    return html`<div class="mcard ${k}" data-card><div class="mc-top"><img src="${TH.data.group.logo}" alt="" width="30" height="34"><span class="mc-tier">${T(t.label)}</span></div><div class="mc-num">TL ·· ${('0000' + (Math.round(m.xp) % 10000)).slice(-4)} ·· 2026</div><div class="mc-bot"><div><small>${L('会员', 'Member')}</small><b>${m.name.trim() || L('您的姓名', 'Your name')}</b></div><div class="r"><small>${L('积分', 'Points')}</small><b>${TH.n(m.points)}</b></div></div><div class="mc-shine"></div></div>`;
  };
  TH.bindClub = function (main) {
    var card = TH.$$('[data-card]', main)[0]; if (!card || !TH.motion) return;
    var shine = card.querySelector('.mc-shine');
    card.addEventListener('pointermove', function (e) { var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; card.style.transform = 'perspective(900px) rotateY(' + (x * 14).toFixed(1) + 'deg) rotateX(' + (-y * 12).toFixed(1) + 'deg)'; shine.style.background = 'radial-gradient(circle at ' + ((x + 0.5) * 100) + '% ' + ((y + 0.5) * 100) + '%,rgba(255,255,255,.28),transparent 55%)'; });
    card.addEventListener('pointerleave', function () { card.style.transform = ''; shine.style.background = ''; });
  };
  var clubUI = { from: 'HKG', to: 'LHR', cls: 'business' };
  R.club = {
    title: function () { return ['璐鸣会员', 'Thalver Club']; },
    render: function () {
      return html`${TH.pageHead(L('会员', 'Membership'), L('璐鸣会员', 'Thalver Club'), L('一套可以体验的数字会员系统。数据只保存在你自己的浏览器里；它是虚拟设定，积分没有任何现实价值。', 'A digital membership system you can try. Data stays in your own browser. It is fictional, and points have no real-world value.'))}
      <section class="sec tight"><div class="wrap two"><div class="rv" id="club-card"></div><div class="rv rv-r" id="club-prog"></div></div></section>
      <section class="sec band tight"><div class="wrap"><div class="sec-head rv"><h2 class="h2">${L('三个等级', 'Three tiers')}</h2></div><div class="grid g3" id="club-tiers"></div></div></section>
      <section class="sec tight"><div class="wrap two"><div class="rv"><h2 class="h3">${L('模拟一次飞行', 'Simulate a flight')}</h2><p class="muted">${L('选择两座基地和舱位，按大圆距离估算可获得的积分。仅为演示。', 'Pick two bases and a cabin; points are estimated from great-circle distance. Demonstration only.')}</p>
        <div class="form" id="sim"></div></div>
        <div class="rv rv-r"><h2 class="h3">${L('积分兑换', 'Redeem points')}</h2><div id="club-items"></div>
          <h2 class="h3" style="margin-top:34px">${L('记录', 'Activity')}</h2><div id="club-ledger"></div></div></div></section>
      <section class="sec band tight"><div class="wrap two"><div><h2 class="h3">${L('会员昵称', 'Member nickname')}</h2><input id="club-name" class="inp" maxlength="24" placeholder="${L('最多 24 个字符', 'Up to 24 characters')}" aria-label="${L('会员昵称', 'Member nickname')}"></div><div><h2 class="h3">${L('重置', 'Reset')}</h2><p class="muted">${L('清除本浏览器里保存的会员演示数据。', 'Clear the membership demo data stored in this browser.')}</p><button class="btn ghost sm" id="club-reset" type="button">${L('重置演示数据', 'Reset demo data')}</button></div></div></section>`;
    },
    bind: function (main) {
      var c = C(), m = TH.clubState(), ap = TH.data.airports;
      function paint() {
        var k = TH.tierOf(m.xp), t = c.tiers[k], idx = c.order.indexOf(k), nextK = c.order[idx + 1], nx = nextK ? c.tiers[nextK].from : null;
        TH.mount(TH.$('club-card'), TH.clubCard());
        var pct = nx ? TH.clamp((m.xp - t.from) / (nx - t.from) * 100, 0, 100) : 100;
        TH.mount(TH.$('club-prog'), html`<div class="kicker">${T(t.title)}</div><h2 class="h2" style="font-size:clamp(28px,3.6vw,46px)">${TH.n(Math.round(m.xp))} <small class="muted" style="font-size:.4em">XP</small></h2>
          <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><i style="width:${pct}%"></i></div>
          <p class="muted">${nx ? L('距离' + T(c.tiers[nextK].label) + '还需 ' + TH.n(Math.max(0, Math.round(nx - m.xp))) + ' XP', TH.n(Math.max(0, Math.round(nx - m.xp))) + ' XP to ' + T(c.tiers[nextK].label)) : L('已是最高等级。', 'You are at the top tier.')}</p>
          <dl class="kv"><div><dt>${L('可用积分', 'Points')}</dt><dd>${TH.n(m.points)}</dd></div><div><dt>${L('积分倍率', 'Multiplier')}</dt><dd>${t.mult}×</dd></div></dl>`);
        TH.mount(TH.$('club-tiers'), html`${c.order.map(function (id, i) { var x = c.tiers[id]; return html`<div class="card tier ${id === k ? 'cur' : ''} in"><span class="pill ${id === k ? 'on' : ''}">${id === k ? L('当前等级', 'Current') : L('起点 ' + TH.n(x.from) + ' XP', 'From ' + TH.n(x.from) + ' XP')}</span><h3 class="h3" style="margin-top:14px">${T(x.label)}</h3><p>${T(x.desc)}</p><ul class="ticks">${x.benefits.map(function (b) { return html`<li>${T(b)}</li>`; })}</ul></div>`; })}`);
        TH.mount(TH.$('club-items'), html`${c.items.map(function (it) { var done = m.redeemed.indexOf(it.id) >= 0, can = !done && m.points >= it.cost; return html`<div class="item"><div><b>${T(it.name)}</b><span class="muted"> · ${TH.n(it.cost)} ${L('积分', 'pts')}</span></div><button type="button" class="btn sm ${can ? '' : 'ghost'}" data-redeem="${it.id}" ${can ? '' : 'disabled'}>${done ? L('已兑换', 'Redeemed') : can ? L('兑换', 'Redeem') : L('积分不足', 'Not enough')}</button></div>`; })}`);
        TH.mount(TH.$('club-ledger'), m.ledger.length ? html`<ul class="ledger">${m.ledger.slice().reverse().map(function (x) { return html`<li><span>${x.t}</span><b>${x.d > 0 ? '+' : ''}${TH.n(x.d)}</b></li>`; })}</ul>` : html`<p class="muted">${L('还没有记录。试试模拟一次飞行。', 'No activity yet. Try simulating a flight.')}</p>`);
      }
      var by = TH.by(ap, 'i'), opts = ap.map(function (a) { return html`<option value="__V__">${a.i} · ${TH.apname(a)}</option>`; });
      function sel(id, val) { return html`<select id="${id}">${ap.map(function (a) { return html`<option value="${a.i}" ${a.i === val ? 'selected' : ''}>${a.i} · ${TH.apname(a)}</option>`; })}</select>`; }
      TH.mount(TH.$('sim'), html`<label class="sel"><span>${L('出发', 'From')}</span>${sel('sim-from', clubUI.from)}</label><label class="sel"><span>${L('到达', 'To')}</span>${sel('sim-to', clubUI.to)}</label>
        <label class="sel"><span>${L('舱位', 'Cabin')}</span><select id="sim-cls">${TH.data.cabinOrder.map(function (k) { return html`<option value="${k}" ${k === clubUI.cls ? 'selected' : ''}>${T(TH.data.cabinClass[k].name)}</option>`; })}</select></label>
        <p class="note" id="sim-out" aria-live="polite"></p><button class="btn" id="sim-go" type="button">${L('完成这次飞行', 'Complete this flight')}</button>`);
      function est() {
        clubUI.from = TH.$('sim-from').value; clubUI.to = TH.$('sim-to').value; clubUI.cls = TH.$('sim-cls').value;
        var km = clubUI.from === clubUI.to ? 0 : TH.dist(by[clubUI.from], by[clubUI.to]), f = c.xpPerKm.filter(function (x) { return x[0] === clubUI.cls; })[0][1], mult = c.tiers[TH.tierOf(m.xp)].mult;
        var xp = Math.round(km * f), pts = Math.round(xp * mult);
        TH.$('sim-out').textContent = km ? L('约 ' + TH.n(Math.round(km)) + ' km · +' + TH.n(xp) + ' XP · +' + TH.n(pts) + ' 积分', '≈ ' + TH.n(Math.round(km)) + ' km · +' + TH.n(xp) + ' XP · +' + TH.n(pts) + ' points') : L('请选择两座不同的基地。', 'Choose two different bases.');
        return { xp: xp, pts: pts };
      }
      ['sim-from', 'sim-to', 'sim-cls'].forEach(function (id) { TH.$(id).addEventListener('change', est); }); est();
      TH.$('sim-go').addEventListener('click', function () {
        var r = est(); if (!r.xp) return;
        m.xp += r.xp; m.points += r.pts; m.ledger.push({ t: clubUI.from + ' → ' + clubUI.to, d: r.pts }); m.ledger = m.ledger.slice(-20); TH.clubSave(); paint(); est(); TH.bindClub(main);
      });
      TH.$('club-items').addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-redeem]') : null; if (!b || b.disabled) return;
        var it = c.items.filter(function (x) { return x.id === b.getAttribute('data-redeem'); })[0]; if (!it || m.redeemed.indexOf(it.id) >= 0 || m.points < it.cost) return;
        m.points -= it.cost; m.redeemed.push(it.id); m.ledger.push({ t: T(it.name), d: -it.cost }); TH.clubSave(); paint(); TH.bindClub(main);
      });
      var nm = TH.$('club-name'); nm.value = m.name;
      nm.addEventListener('input', function () { m.name = nm.value.slice(0, 24); TH.clubSave(); TH.mount(TH.$('club-card'), TH.clubCard()); TH.bindClub(main); });
      TH.$('club-reset').addEventListener('click', function () { TH.store.del('thalver-member'); TH.club = null; TH.render({ keepScroll: true, silent: true }); });
      paint(); TH.bindClub(main);
    }
  };

  /* ---------- 关于集团 ---------- */
  R.group = {
    title: function () { return ['关于集团', 'The group']; },
    render: function () {
      var G = TH.data.group, ai = TH.data.airlines, st = TH.stats();
      return html`${TH.pageHead(L('集团', 'Group'), TH.lang === 'en' ? G.en : G.zh, L('总部设在香港（虚拟），由一家主航司和三家区域航司组成。', 'Headquartered in Hong Kong (virtual), made up of one parent airline and three regional airlines.'))}
      <section class="sec tight"><div class="wrap"><div class="grid g4 air4">${ai.map(function (a, i) { return html`<div class="card air-card rv" style="--i:${i};--c1:${a.c1};--c2:${a.c2}"><div class="air-logo"><img src="${a.logo}" alt="${TH.aname(a)}" loading="lazy"></div><h3 class="h3">${TH.aname(a)}</h3><p class="note">${T(a.short)} · ${st.byAirline[a.id].bases} ${L('座基地', 'bases')}</p><p>${T(a.intro)}</p><div class="codes"><span class="pill">IATA ${a.iata}</span><span class="pill">ICAO ${a.icao}</span></div></div>`; })}</div>
        <p class="note" style="margin-top:18px">${L('IATA 与 ICAO 代码为虚构，未经国际组织分配，部分与现实代码重合，仅用于本项目。', 'IATA and ICAO codes are fictional, not issued by any authority, and some coincide with real ones; used only within this project.')}</p></div></section>
      <section class="sec band"><div class="wrap two"><div class="rv"><div class="kicker">${L('历程', 'Milestones')}</div><h2 class="h2">${L('一步一步。', 'Step by step.')}</h2></div>
        <ol class="timeline rv rv-r">${TH.data.timeline.map(function (x) { return html`<li>${T(x.t)}${x.draft ? html` <span class="pill">${L('草案', 'Draft')}</span>` : ''}</li>`; })}</ol></div></section>
      <section class="sec"><div class="wrap">${TH.head(L('动态', 'News'), L('最近。', 'Lately.'), '')}<div class="grid g3">${TH.data.news.map(function (n, i) { return html`<div class="card rv" style="--i:${i}"><h3 class="h3">${T(n.t)}</h3><p>${T(n.d)}</p></div>`; })}</div></div></section>
      <section class="sec band"><div class="wrap two"><div class="rv"><h2 class="h2" style="font-size:clamp(26px,3.4vw,42px)">${L('加入我们', 'Careers')}</h2><div class="grid" style="margin-top:20px">${TH.data.careers.map(function (x) { return html`<div class="card"><h3 class="h3">${T(x.t)}</h3><p>${T(x.d)}</p></div>`; })}</div></div>
        <div class="rv rv-r"><h2 class="h2" style="font-size:clamp(26px,3.4vw,42px)">${L('可持续', 'Sustainability')}</h2><div class="grid" style="margin-top:20px">${TH.data.sustain.map(function (x) { return html`<div class="card"><h3 class="h3">${T(x.t)}</h3><p>${T(x.d)}</p></div>`; })}</div></div></div></section>`;
    }
  };

  /* ---------- 帮助 ---------- */
  R.help = {
    title: function () { return ['帮助', 'Help']; },
    render: function () {
      return html`${TH.pageHead(L('支持', 'Support'), L('联系与常见问题', 'Contact and FAQ'), L('这是一个虚拟品牌项目。有关品牌、合作或内容的问题，请发邮件。', 'This is a fictional brand project. For brand, collaboration or content questions, send an email.'))}
      <section class="sec tight"><div class="wrap two"><div class="rv"><h2 class="h3">${L('联系', 'Contact')}</h2><p><a class="link" href="mailto:${TH.data.mail}">${TH.data.mail}</a></p><p class="note">${L('这是项目负责人的邮箱，不是真实航空公司的客服。', 'This is the project lead’s mailbox, not real airline customer service.')}</p></div>
        <div class="rv rv-r"><h2 class="h3">${L('性能与动效', 'Performance and motion')}</h2><p class="muted">${L('在低性能设备上，可以开启精简模式：关闭视差、浮现与渐变动画。', 'On slower devices, lite mode switches off parallax, reveal and gradient animation.')}</p><label class="switch"><input type="checkbox" id="lite-sw"><span>${L('精简模式', 'Lite mode')}</span></label></div></div></section>
      <section class="sec band tight"><div class="wrap"><div class="sec-head rv"><h2 class="h2">${L('常见问题', 'FAQ')}</h2></div><div class="faq">${TH.data.faq.map(function (q) { return html`<details><summary>${TH.lang === 'en' ? q[1] : q[0]}</summary><p>${TH.lang === 'en' ? q[3] : q[2]}</p></details>`; })}</div></div></section>`;
    },
    bind: function () {
      var sw = TH.$('lite-sw'); sw.checked = TH.store.get('thalver-lite') === '1';
      sw.addEventListener('change', function () { if (sw.checked) TH.store.set('thalver-lite', '1'); else TH.store.del('thalver-lite'); w.location.reload(); });
    }
  };

  /* ---------- 法律文本 ---------- */
  var LEGAL_ORDER = ['notice', 'terms', 'privacy', 'ip'];
  R.legal = {
    title: function (a) { var d = TH.data.legal[a[0] || 'notice']; return d ? d.t : ['法律声明', 'Legal notice']; },
    render: function (args) {
      var key = TH.data.legal[args[0]] ? args[0] : 'notice', d = TH.data.legal[key];
      return html`${TH.pageHead(L('法律', 'Legal'), T(d.t), L('最后更新：' + TH.data.updated, 'Last updated: ' + TH.data.updated))}
      <section class="sec tight"><div class="wrap legal"><nav class="seg scroll" aria-label="${L('法律文本', 'Legal documents')}">${LEGAL_ORDER.map(function (k) { return html`<a class="seg-a ${k === key ? 'on' : ''}" href="#legal/${k}" ${k === key ? 'aria-current=page' : ''}>${T(TH.data.legal[k].t)}</a>`; })}</nav>
        <div class="prose">${d.s.map(function (s) { return html`<h2 class="h3">${TH.lang === 'en' ? s[1] : s[0]}</h2>${(TH.lang === 'en' ? s[3] : s[2]).split('\n').map(function (p) { return html`<p>${p}</p>`; })}`; })}
          ${key === 'privacy' ? html`<h2 class="h3">${L('浏览器本地存储', 'Browser storage')}</h2><ul class="ticks">${TH.data.storageKeys.map(function (k) { return html`<li><code>${k[0]}</code> — ${T(k[1])}</li>`; })}</ul>` : ''}
          <p class="note">${L('联系：', 'Contact: ')}<a class="link" href="mailto:${TH.data.mail}">${TH.data.mail}</a></p></div></div></section>`;
    }
  };
})(window);
