/* THALVER · 核心：命名空间、安全模板、中英文、路由、弹窗、动效开关
   语法保持在 ES2017 以内（不使用 ?. ?? ||= replaceAll flat fromEntries），以照顾较旧的 Safari / Chromium。 */
(function (w) {
  'use strict';
  var doc = w.document;
  var TH = w.TH = w.TH || {};
  TH.data = TH.data || {};
  TH.pages = {};
  TH.routes = {};

  /* ---------- 小工具 ---------- */
  TH.$ = function (id) { return doc.getElementById(id); };
  TH.$$ = function (sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); };
  TH.n = function (v) { return (typeof v === 'number' ? v : Number(v)).toLocaleString('en-US'); };
  TH.sum = function (list, fn) { var t = 0; for (var i = 0; i < list.length; i++) t += fn(list[i], i); return t; };
  TH.uniq = function (list) { var seen = {}, out = []; list.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } }); return out; };
  TH.by = function (list, key) { var m = {}; list.forEach(function (x) { m[x[key]] = x; }); return m; };
  TH.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- 本地存储（失败时静默）---------- */
  TH.store = {
    get: function (k) { try { return w.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { w.localStorage.setItem(k, v); } catch (e) { /* 隐私模式 */ } },
    del: function (k) { try { w.localStorage.removeItem(k); } catch (e) { /* 忽略 */ } }
  };

  /* ---------- 语言 ---------- */
  TH.lang = TH.store.get('thalver-language') === 'en' ? 'en' : 'zh';
  TH.L = function (zh, en) { return TH.lang === 'en' ? en : zh; };
  /* 取双语值：[zh,en] 或 {zh,en}；缺英文时回退中文 */
  TH.T = function (p) {
    if (p == null) return '';
    if (Array.isArray(p)) return TH.lang === 'en' ? (p[1] != null ? p[1] : p[0]) : p[0];
    if (typeof p === 'object') return TH.lang === 'en' ? (p.en != null ? p.en : p.zh) : p.zh;
    return p;
  };

  /* ---------- 安全 HTML 模板 ----------
     html`...${x}...`：插值默认转义；只有 TH.raw()/html`` 的结果不会被二次转义。
     所有用户输入与数据字段都经过这里，避免直接拼接 innerHTML。 */
  function Raw(s) { this.s = s; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function out(v) {
    if (v == null || v === false || v === true) return '';
    if (v instanceof Raw) return v.s;
    if (Array.isArray(v)) { var r = ''; for (var i = 0; i < v.length; i++) r += out(v[i]); return r; }
    return esc(v);
  }
  TH.esc = esc;
  TH.raw = function (s) { return new Raw(String(s)); };
  TH.html = function (strings) {
    var r = strings[0];
    for (var i = 1; i < arguments.length; i++) r += out(arguments[i]) + strings[i];
    return new Raw(r);
  };
  TH.mount = function (el, v) { el.innerHTML = out(v); };
  TH.str = out;
  /* 只允许 http(s)、mailto 与站内相对路径，防止数据里混入 javascript: */
  TH.safeUrl = function (u) { return /^(https?:|mailto:|#|\/|assets\/|\.\/)/i.test(String(u)) ? u : '#'; };

  /* ---------- 运行环境与降级 ---------- */
  var conn = w.navigator.connection || {};
  var reduced = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var forced = TH.store.get('thalver-lite') === '1' || /[?&]lite=1/.test(w.location.search);
  TH.lite = !!(forced || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '') ||
    (w.navigator.deviceMemory && w.navigator.deviceMemory <= 2) ||
    (w.navigator.hardwareConcurrency && w.navigator.hardwareConcurrency <= 2));
  TH.motion = !reduced && !TH.lite && 'IntersectionObserver' in w;
  TH.vt = TH.motion && typeof doc.startViewTransition === 'function';
  var root = doc.documentElement;
  if (TH.lite) root.classList.add('lite');
  if (TH.motion) root.classList.add('motion');
  if (TH.vt) root.classList.add('vt');
  if (!(w.CSS && w.CSS.supports && (w.CSS.supports('backdrop-filter', 'blur(2px)') || w.CSS.supports('-webkit-backdrop-filter', 'blur(2px)')))) root.classList.add('no-blur');
  root.classList.add('js');

  /* ---------- 滚动浮现 / 数字滚动 ---------- */
  var io = null;
  function show(el) { el.classList.add('in'); if (el.hasAttribute('data-count')) count(el); }
  function count(el) {
    var to = parseFloat(el.getAttribute('data-count')), d = parseInt(el.getAttribute('data-dec') || '0', 10);
    if (!TH.motion || isNaN(to)) { el.textContent = fmt(to, d); return; }
    var t0 = null, dur = 1100;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(to * e, d);
      if (k < 1) w.requestAnimationFrame(step);
    }
    w.requestAnimationFrame(step);
  }
  function fmt(v, d) { return d ? v.toFixed(d) : Math.round(v).toLocaleString('en-US'); }
  TH.reveal = function (scope) {
    var els = TH.$$('.rv,[data-count]', scope);
    if (!TH.motion) { els.forEach(show); return; }
    if (!io) io = new w.IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  };

  /* ---------- 图片位：缺图时回退到占位设计 ----------
     <img data-ph> 加载失败 → 父元素加 .ph-miss，并移除这张图。 */
  doc.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.hasAttribute('data-ph')) {
      var p = t.parentNode;
      while (p && p.tagName === 'PICTURE') p = p.parentNode;
      if (p && p.classList) p.classList.add('ph-miss');
      t.style.display = 'none';
    }
  }, true);
  /* 照片槽：slot 对应 TH.data.photos 中的条目 */
  /* 缺少照片时的占位底图：目的地按所在区域，其余用首屏天空（均为程序化生成的原创素材，不含地标）*/
  TH.artOf = function (slot) {
    var m = /^dest-([A-Z]{3})$/.exec(slot || ''), A = TH.data.airports || [];
    if (m) for (var i = 0; i < A.length; i++) if (A[i].i === m[1]) return A[i].r;
    return 'sky';
  };
  TH.photo = function (slot, extraClass, label) {
    var m = (TH.data.photos || {})[slot];
    if (!m) return TH.html`<div class="ph ph-miss art-${TH.artOf(slot)} ${extraClass || ''}" data-label="${label || ''}"></div>`;
    var webp = m.src.replace(/\.(jpe?g|png)$/i, '.webp');
    return TH.html`<figure class="ph art-${TH.artOf(slot)} ${extraClass || ''}" data-slot="${slot}" data-label="${label || TH.T(m.alt)}"><picture>${webp !== m.src ? TH.html`<source type="image/webp" srcset="${webp}">` : ''}<img data-ph src="${m.src}" alt="${TH.T(m.alt)}" loading="${m.eager ? 'eager' : 'lazy'}" decoding="async"></picture>${m.credit ? TH.html`<figcaption>${TH.L('图：', 'Photo: ')}${m.credit}</figcaption>` : ''}</figure>`;
  };

  /* ---------- 弹窗（不用 <dialog>，兼容较旧的 Safari）---------- */
  var lastFocus = null, modalEl = null;
  TH.modal = {
    open: function (content, opts) {
      opts = opts || {};
      TH.modal.close(true);
      lastFocus = doc.activeElement;
      modalEl = doc.createElement('div');
      modalEl.className = 'modal' + (opts.wide ? ' wide' : '');
      modalEl.innerHTML = '<div class="modal-back" data-close></div><div class="modal-box" role="dialog" aria-modal="true" aria-label="' + esc(opts.label || '') + '" tabindex="-1">' +
        '<button class="modal-x" type="button" data-close aria-label="' + esc(TH.L('关闭', 'Close')) + '">×</button><div class="modal-body">' + out(content) + '</div></div>';
      doc.body.appendChild(modalEl);
      doc.body.classList.add('modal-open');
      var box = modalEl.querySelector('.modal-box');
      modalEl.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) TH.modal.close(); });
      box.focus();
      if (opts.bind) opts.bind(modalEl);
      return modalEl;
    },
    close: function (silent) {
      if (!modalEl) return;
      modalEl.parentNode.removeChild(modalEl); modalEl = null;
      doc.body.classList.remove('modal-open');
      if (!silent && lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { /* 忽略 */ } }
    },
    el: function () { return modalEl; }
  };
  doc.addEventListener('keydown', function (e) {
    if (!modalEl) return;
    if (e.key === 'Escape') { TH.modal.close(); return; }
    if (e.key === 'Tab') {                       // 焦点圈在弹窗内
      var f = TH.$$('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]', modalEl);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- 路由 ----------
     #overview  #network  #destinations[/IATA]  #fleet  #aircraft/<机型>  #cabin
     #brand  #liveries  #club  #group  #alliance[/...]  #help  #legal[/...]  */
  var ALIAS = { '': 'overview', studio: 'brand', about: 'group', home: 'overview' };
  TH.parse = function () {
    var h = w.location.hash.replace(/^#\/?/, '');
    var seg = h.split('/').map(function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } });
    var id = ALIAS.hasOwnProperty(seg[0]) ? ALIAS[seg[0]] : seg[0];
    if (!TH.routes[id]) id = 'overview';
    return { id: id, args: seg.slice(1), raw: seg };
  };
  TH.go = function (path) { if (w.location.hash.replace(/^#\/?/, '') === path) TH.render(); else w.location.hash = path; };
  var current = null, opts_noFocus = false;
  TH.render = function (opts) {
    opts = opts || {};
    var r = TH.parse(), def = TH.routes[r.id], main = TH.$('app');
    current = r;
    function run() {
      TH.modal.close(true);
      root.setAttribute('data-theme', def.theme || 'dark');
      root.setAttribute('data-page', r.id);
      var res = def.render(r.args, r);
      TH.mount(main, res);
      doc.title = (def.title ? TH.T(def.title(r.args)) + ' — ' : '') + TH.L('璐鸣航空 Thalver Airlines', 'Thalver Airlines 璐鸣航空');
      if (r.id === 'overview') doc.title = TH.L('璐鸣航空 Thalver Airlines — 响彻云端，温润如玉｜虚拟航空品牌', 'Thalver Airlines 璐鸣航空 — Resonant above, gentle as jade | Virtual airline brand');
      if (def.bind) def.bind(main, r.args, r);
      if (TH.chrome) TH.chrome.sync(r);
      TH.reveal(main);
      if (!opts.keepScroll) w.scrollTo(0, 0);
    }
    if (TH.vt && !opts.keepScroll && !opts.silent) { var vt = doc.startViewTransition(run); ['ready', 'finished', 'updateCallbackDone'].forEach(function (k) { if (vt && vt[k] && vt[k].catch) vt[k].catch(function () { /* 快速连续切换页面时的取消属正常 */ }); }); } else run();
  };
  TH.current = function () { return current; };
  w.addEventListener('hashchange', function () { if (w.location.hash === '#main-content') return; TH.render(); if (!opts_noFocus) { var m = TH.$('app'); if (m) m.focus(); } });
  
  TH.setLang = function (l) {
    TH.lang = l === 'en' ? 'en' : 'zh';
    TH.store.set('thalver-language', TH.lang);
    root.setAttribute('lang', TH.lang === 'en' ? 'en' : 'zh-CN');
    if (TH.chrome) TH.chrome.build();
    TH.render({ keepScroll: true, silent: true });
  };

  /* 事件委托：data-go="路径" 的元素点击后跳转；data-act 交给各页面自行处理 */
  doc.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-go]') : null;
    if (t) { e.preventDefault(); TH.modal.close(true); TH.go(t.getAttribute('data-go')); }
  });
})(window);
