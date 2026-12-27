/* THALVER · 页面：星天联盟微站（浅色主题）。
   联盟共 22 个成员；璐鸣航空集团作为一个整体是其中一个成员。
   其余 21 家成员目前只有名称，其余字段显示“待成员提供”，不编造任何资料。 */
(function (w) {
  'use strict';
  var TH = w.TH, html = TH.html, L = TH.L, T = TH.T, R = TH.routes;
  var SUB = [['', ['联盟首页', 'Home']], ['about', ['关于联盟', 'About']], ['members', ['成员', 'Members']], ['network', ['联盟网络', 'Network']], ['cooperation', ['合作', 'Cooperation']], ['livery', ['联盟涂装', 'Livery']]];
  var pending = function () { return html`<span class="pill pend">${L('待成员提供', 'Awaiting member')}</span>`; };
  var mname = function (m) { return TH.lang === 'en' ? (m.en || m.py) : m.zh; };
  var mname2 = function (m) { return TH.lang === 'en' ? m.zh : (m.en || m.py); };

  function shell(sub, inner) {
    var A = TH.data.alliance;
    return html`<div class="ssa">
      <header class="ssa-head"><div class="wrap ssa-bar"><a class="ssa-brand" href="#alliance"><img src="${A.logo}" alt="${A.en}"></a>
        <nav class="ssa-nav seg scroll" aria-label="${L('联盟导航', 'Alliance navigation')}">${SUB.map(function (s) { return html`<a class="seg-a ${s[0] === sub ? 'on' : ''}" href="#alliance${s[0] ? '/' + s[0] : ''}" ${s[0] === sub ? 'aria-current=page' : ''}>${T(s[1])}</a>`; })}</nav></div></header>
      ${inner}</div>`;
  }
  function sortedMembers() { return TH.data.alliance.members.slice(); }

  R.alliance = {
    theme: 'light',
    title: function (a) { var s = SUB.filter(function (x) { return x[0] === a[0]; })[0]; return a[0] === 'member' ? [(TH.data.allianceBy[a[1]] || {}).zh || '成员', 'Member'] : [(s ? s[1][0] : '') + (a[0] ? ' · 星天联盟' : '星天联盟'), (s ? s[1][1] : '') + (a[0] ? ' · Stellar Sky Alliance' : 'Stellar Sky Alliance')]; },
    render: function (args) {
      var sub = args[0] || '', A = TH.data.alliance, M = A.members, st = TH.stats();
      if (sub === 'about') return shell(sub, html`<section class="ssa-page"><div class="wrap two"><div class="rv"><div class="kicker">${L('关于', 'About')}</div><h1 class="h1">${A.en}</h1><p class="lead">${L('星天联盟是一个虚拟航空联盟，目前由 ' + M.length + ' 家虚拟航空公司组成。', 'Stellar Sky Alliance is a fictional airline alliance made up of ' + M.length + ' fictional airlines.')}</p><p class="slogan">${A.slogan}</p></div>
        <div class="card rv rv-r"><p>${L('联盟并非真实的航空联盟，不代表任何现实中的航空公司，也不提供真实的航班或服务。', 'The alliance is not real, represents no real airlines and offers no real flights or services.')}</p><p class="muted">${L('成员资料由各成员自行提供，尚未提供的内容会明确标出，不会替成员编写。', 'Member details are supplied by the members themselves; anything not yet provided is clearly marked, never written on a member’s behalf.')}</p></div></div></section>`);
      if (sub === 'members') return shell(sub, html`<section class="ssa-page"><div class="wrap"><div class="sec-head rv"><div class="kicker">${L('成员', 'Members')}</div><h1 class="h1">${L(M.length + ' 家成员', M.length + ' members')}</h1></div>
        <div class="grid auto mem-grid">${sortedMembers().map(function (m, i) { return html`<a class="card mem ${m.group ? 'grp' : ''} rv" style="--i:${i % 8}" href="#alliance/member/${m.id}">${m.logo ? html`<img class="mem-logo" src="${m.logo}" alt="" loading="lazy">` : html`<div class="mem-mono" aria-hidden="true">${(mname(m) || '?').charAt(0)}</div>`}<h3 class="h3">${mname(m)}</h3><p class="muted" style="font-size:13px">${mname2(m)}</p>${m.group ? html`<span class="pill on">${L('含四家航司', 'Includes four airlines')}</span>` : pending()}</a>`; })}</div>
        <p class="note" style="margin-top:22px">${L('璐鸣航空集团作为一个整体是一个成员；旗下四家航司不单独计入联盟成员数。', 'Thalver Airlines Group counts as one member as a whole; its four airlines are not counted separately.')}</p></div></section>`);
      if (sub === 'member') {
        var m = TH.data.allianceBy[args[1]];
        if (!m) return shell(sub, html`<section class="ssa-page"><div class="wrap"><a class="btn" href="#alliance/members">${L('返回成员列表', 'Back to members')}</a></div></section>`);
        return shell(sub, memberPage(m));
      }
      if (sub === 'network') return shell(sub, html`<section class="ssa-page"><div class="wrap"><div class="sec-head rv"><div class="kicker">${L('联盟网络', 'Network')}</div><h1 class="h1">${L('已知的基地', 'Known bases')}</h1><p class="lead">${L('目前地图上只有璐鸣航空集团的 ' + st.bases + ' 座基地。其他成员提供基地后，会自动加入这张地图。', 'The map currently shows only the ' + st.bases + ' bases of Thalver Airlines Group. Other members’ bases will appear automatically once they are supplied.')}</p></div>
        <div class="map-card rv"><div id="ssa-map" class="map-host big"></div></div></div></section>`);
      if (sub === 'cooperation') return shell(sub, html`<section class="ssa-page"><div class="wrap"><div class="sec-head rv"><div class="kicker">${L('合作', 'Cooperation')}</div><h1 class="h1">${L('合作内容待公布', 'Cooperation to be announced')}</h1><p class="lead">${L('代码共享、会员互认、联合活动等合作方式需要全体成员商定，目前没有已确定的内容，因此这里不写任何承诺。', 'Codeshare, reciprocal membership and joint events need agreement among all members. Nothing has been decided, so no commitments are written here.')}</p></div>
        <div class="grid g3">${[[L('联合品牌活动', 'Joint brand events'), L('待成员商定', 'To be agreed by members')], [L('会员体系互通', 'Membership recognition'), L('待成员商定', 'To be agreed by members')], [L('联合涂装', 'Joint liveries'), L('待成员商定', 'To be agreed by members')]].map(function (x, i) { return html`<div class="card rv" style="--i:${i}"><h3 class="h3">${x[0]}</h3><p>${x[1]}</p></div>`; })}</div></div></section>`);
      if (sub === 'livery') return shell(sub, html`<section class="ssa-page"><div class="wrap"><div class="sec-head rv"><div class="kicker">${L('联盟涂装', 'Livery')}</div><h1 class="h1">${L('概念示意', 'Concept sketch')}</h1><p class="lead">${L('下图用联盟标志与联盟蓝合成，仅作概念示意，不是已发布的涂装设计。', 'Built from the alliance logo and alliance blue as a concept sketch only; not a released livery design.')}</p></div>
        <div class="ssa-livery rv rv-zoom" id="ssa-livery"></div></div></section>`);
      /* 首页 */
      var G = M.filter(function (x) { return x.group; })[0];
      return shell('', html`<section class="ssa-hero"><div class="wrap"><img class="ssa-big rv" src="${A.logo}" alt="${A.en}"><p class="slogan rv" style="--i:1">${A.slogan}</p><p class="lead rv" style="--i:2">${L('一个虚拟航空联盟，' + M.length + ' 家成员。', 'A fictional airline alliance with ' + M.length + ' members.')}</p><p class="rv" style="--i:3"><a class="btn" href="#alliance/members">${L('查看全部成员', 'See all members')}</a></p></div></section>
        <section class="ssa-page"><div class="wrap two"><div class="rv"><div class="kicker">${L('成员之一', 'A member')}</div><h2 class="h2">${TH.lang === 'en' ? G.en : G.zh}</h2><p class="lead">${L('璐鸣航空集团总部设在香港（虚拟），旗下有 4 家航空公司、' + st.bases + ' 座基地。', 'Thalver Airlines Group is virtually headquartered in Hong Kong, with 4 airlines and ' + st.bases + ' bases.')}</p><p><a class="link" href="#alliance/member/thalver">${L('查看成员页', 'Member page')}</a></p></div>
          <div class="card rv rv-r"><div class="stats4 two-col"><div class="stat"><b data-count="${M.length}">${M.length}</b><span>${L('家成员', 'Members')}</span></div><div class="stat"><b data-count="${st.bases}">${st.bases}</b><span>${L('已知基地', 'Known bases')}</span></div></div></div></div></section>`);
    },
    bind: function (main, args) {
      var sub = args[0] || '';
      if (sub === 'network') TH.map.create(TH.$('ssa-map'), { onSelect: function (a) { TH.go('network/' + a.i); } });
      if (sub === 'livery') {
        var A = TH.data.alliance, f = TH.by(TH.data.fleet, 'id')['Airbus A350-1000'];
        TH.$('ssa-livery').innerHTML = (TH.art.side(f, { c1: A.blue, c2: '#0a2f86', name: 'STELLAR SKY ALLIANCE', logo: A.logo, label: 'concept' }));
      }
    }
  };

  function memberPage(m) {
    var st = TH.stats(), ai = TH.data.airlines, G = TH.data.group;
    var head = html`<section class="ssa-page"><div class="wrap"><a class="link back" href="#alliance/members">${L('全部成员', 'All members')}</a><div class="mem-head rv">${m.logo ? html`<img class="mem-logo big" src="${m.logo}" alt="">` : html`<div class="mem-mono big" aria-hidden="true">${(mname(m) || '?').charAt(0)}</div>`}<div><h1 class="h1">${mname(m)}</h1><p class="muted">${mname2(m)}</p></div></div>`;
    if (m.group) return html`${head}
      <p class="lead">${T(G.slogan)}</p>
      <div class="grid g4 air4" style="margin-top:28px">${ai.map(function (a, i) { return html`<div class="card air-card rv" style="--i:${i};--c1:${a.c1};--c2:${a.c2}"><div class="air-logo"><img src="${a.logo}" alt="${TH.aname(a)}" loading="lazy"></div><h3 class="h3">${TH.aname(a)}</h3><div class="codes"><span class="pill">${a.iata}</span><span class="pill">${a.icao}</span></div><p class="note">${st.byAirline[a.id].bases} ${L('座基地', 'bases')}</p></div>`; })}</div>
      <dl class="kv big" style="margin-top:28px;max-width:640px"><div><dt>${L('覆盖', 'Coverage')}</dt><dd>${T(m.region)}</dd></div><div><dt>${L('总部', 'Headquarters')}</dt><dd>${T(G.hq)}</dd></div><div><dt>${L('基地', 'Bases')}</dt><dd>${st.bases}</dd></div></dl>
      <p style="margin-top:24px"><a class="btn" href="#group">${L('关于集团', 'About the group')}</a> <a class="btn ghost" href="#network">${L('全球基地地图', 'Global bases map')}</a></p></div></section>`;
    var rows = [[L('航司代码', 'Airline codes'), m.iata ? m.iata + ' / ' + (m.icao || '—') : null], [L('基地', 'Bases'), m.hubs && m.hubs.length ? m.hubs.join(', ') : null], [L('区域', 'Region'), m.region ? T(m.region) : null], [L('简介', 'Introduction'), m.intro ? T(m.intro) : null], [L('官网', 'Website'), null], [L('加入时间', 'Joined'), m.since || null]];
    return html`${head}<p class="lead">${L('这家成员的资料还没有提供。以下字段会在成员提供后显示。', 'This member has not supplied its details yet. The fields below appear once they do.')}</p>
      <dl class="kv big" style="max-width:640px">${rows.map(function (r) { return html`<div><dt>${r[0]}</dt><dd>${r[1] ? r[1] : pending()}</dd></div>`; })}</dl></div></section>`;
  }
})(window);
