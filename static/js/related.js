// Related Work tiles (as on the Shape from Radar page): each tile's two clips take turns in one slot, as on the author's
// personal page; the pair plays only while on screen, and follows the page theme (light/dark sources and posters).
(function () {
  function theme() { return document.documentElement.getAttribute('data-theme') || 'light'; }
  function play(v) { v.muted = true; try { if (v.readyState >= 1) v.currentTime = 0; } catch (e) {} var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function source(v) {
    var t = theme(), src = v.getAttribute('data-' + t), poster = v.getAttribute('data-' + t + '-poster');
    if (poster) v.setAttribute('poster', poster);
    if (src && v.getAttribute('src') !== src) { v.setAttribute('src', src); v.load(); return true; }
    return false;
  }
  var boxes = Array.prototype.slice.call(document.querySelectorAll('.rel-fig'));
  boxes.forEach(function (box) {
    var vids = Array.prototype.slice.call(box.querySelectorAll('video'));
    var active = 0;
    function show(i) {
      var out = vids[1 - i];
      clearTimeout(box._leave);
      if (out.classList.contains('is-active')) { out.classList.add('is-leaving'); box._leave = setTimeout(function () { out.classList.remove('is-leaving'); }, 260); }
      out.classList.remove('is-active');
      vids[i].classList.remove('is-leaving'); vids[i].classList.add('is-active');
    }
    box._start = function () { show(active); play(vids[active]); };
    box._stop = function () { vids.forEach(function (v) { v.pause(); }); };
    vids.forEach(function (v, k) {
      source(v);
      v.addEventListener('ended', function () { active = 1 - k; show(active); play(vids[active]); });
    });
  });
  window.addEventListener('tdps-theme', function () {
    boxes.forEach(function (box) {
      var changed = false;
      box.querySelectorAll('video').forEach(function (v) { changed = source(v) || changed; });
      if (changed && box.dataset.visible === '1') box._start();
    });
  });
  if (!('IntersectionObserver' in window)) { boxes.forEach(function (b) { b._start(); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      e.target.dataset.visible = e.isIntersecting ? '1' : '0';
      if (e.isIntersecting) e.target._start(); else e.target._stop();
    });
  }, { threshold: 0.25 });
  boxes.forEach(function (b) { io.observe(b); });
  ['touchstart', 'click'].forEach(function (ev) {
    window.addEventListener(ev, function () { boxes.forEach(function (b) { if (b.dataset.visible === '1') b._start(); }); }, { once: true, passive: true });
  });
})();
