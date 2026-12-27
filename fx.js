/* THALVER · 体验增强（独立文件，不改动原有页面逻辑）
   阅读进度条、回到顶部、客舱视图的指针视差。全部在“减少动态效果”时只保留功能、不做动画。 */
(function (w) {
  'use strict';
  var TH = w.TH, doc = w.document;
  if (!TH || !doc) return;
  var reduced = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* 阅读进度条 */
  var bar = doc.createElement('div'); bar.id = 'fx-prog'; bar.setAttribute('aria-hidden', 'true'); doc.body.appendChild(bar);
  /* 回到顶部 */
  var top = doc.createElement('button'); top.id = 'fx-top'; top.type = 'button'; top.className = 'fx-top';
  top.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 19V6M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  top.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });
  doc.body.appendChild(top);
  function label() { var t = TH.L ? TH.L('回到顶部', 'Back to top') : 'Back to top'; top.setAttribute('aria-label', t); top.title = t; }

  var tick = false;
  function onScroll() {
    var h = doc.documentElement, max = h.scrollHeight - w.innerHeight, y = w.pageYOffset || h.scrollTop || 0;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, y / max)) : 0).toFixed(4) + ')';
    top.classList.toggle('on', y > 900);
    tick = false;
  }
  w.addEventListener('scroll', function () { if (!tick) { tick = true; w.requestAnimationFrame(onScroll); } }, { passive: true });
  w.addEventListener('resize', onScroll);

  /* 客舱视图：指针视差（仅鼠标、仅在允许动效时） */
  function bindCabin(stage) {
    if (stage.__fx || reduced || TH.lite) return; stage.__fx = 1;
    var raf = 0, tx = 0, ty = 0;
    function apply() { raf = 0; stage.style.setProperty('--px', tx.toFixed(2) + 'px'); stage.style.setProperty('--py', ty.toFixed(2) + 'px'); }
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = stage.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * -14; ty = ((e.clientY - r.top) / r.height - 0.5) * -8;
      if (!raf) raf = w.requestAnimationFrame(apply);
    }, { passive: true });
    stage.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!raf) raf = w.requestAnimationFrame(apply); });
  }
  function scan() { label(); var s = doc.getElementById('cab-view'); if (s) bindCabin(s); onScroll(); }
  var app = doc.getElementById('app');
  if (app && w.MutationObserver) new w.MutationObserver(function () { scan(); }).observe(app, { childList: true, subtree: true });
  scan();
})(window);
