// Related Work tiles (as on the Shape from Radar page): each tile's two clips take turns in one slot, as on the author's
// personal page; the pair plays only while on screen, and follows the page theme (light/dark sources and posters).
(function () {
  function theme() { return document.documentElement.getAttribute('data-theme') || 'light'; }
  // iOS, and phones in Low Power Mode, refuse play() until the page has been touched, sometimes without rejecting. A
  // refusal arms a retry on the next touch anywhere, which restarts the tiles then on screen (as on the personal page).
  function onScreen(el) {
    var r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && Math.min(r.right, innerWidth) - Math.max(r.left, 0) > r.width / 4;
  }
  var armed = false;
  function retry() {
    if (armed) return;
    armed = true;
    function go() {
      armed = false;
      ['touchstart', 'touchend', 'click'].forEach(function (e) { window.removeEventListener(e, go); });
      // every clip is started and stopped at once first: iOS lets a clip play later only if it was played in a touch
      boxes.forEach(function (b) {
        b.querySelectorAll('video').forEach(function (v) { v.muted = true; var q = v.play(); if (q && q.catch) q.catch(function () {}); v.pause(); });
      });
      boxes.forEach(function (b) { if (onScreen(b)) b._start(); });
    }
    ['touchstart', 'touchend', 'click'].forEach(function (e) { window.addEventListener(e, go, { passive: true }); });
  }
  function play(v) {
    v.muted = true;
    try { if (v.readyState >= 1) v.currentTime = 0; } catch (e) {}
    var p = v.play();
    if (p && p.catch) p.catch(function () {
      v.addEventListener('canplay', function () { var q = v.play(); if (q && q.catch) q.catch(retry); }, { once: true });
      retry();
    });
    setTimeout(function () { if (v.paused && v.classList.contains('is-active') && onScreen(v)) retry(); }, 1200);
  }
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
})();

// Phones: the tiles as a reel, as on the author's personal page. One card at a time, moving on by itself while its bar
// fills. It runs only while in view, and the first touch hands control to the visitor; the button pauses and resumes.
// Reduced-motion visitors get the same reel, standing still.
(function () {
  var list = document.querySelector('.rel-list');
  if (!list || !('IntersectionObserver' in window)) return;
  var TURN = 6500;
  var phone = matchMedia('(max-width: 720px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  var set = Array.prototype.slice.call(list.querySelectorAll('.rel-entry'));
  if (set.length < 2) return;
  var reel = document.createElement('div');
  reel.className = 'rel-reel';
  reel.innerHTML = '<div class="rel-bars"></div><button type="button" class="rel-play">'
    + '<svg class="i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/></svg>'
    + '<svg class="i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg></button>';
  list.after(reel);
  var bars = reel.querySelector('.rel-bars'), btn = reel.querySelector('.rel-play');
  list.setAttribute('role', 'group');
  list.setAttribute('aria-label', 'Related papers, one at a time');
  var now = 0, spent = 0, held = calm.matches, seen = false, last = 0, moving = 0;

  function paint() {
    Array.prototype.forEach.call(bars.children, function (b, i) {
      b.classList.toggle('is-past', i < now || (held && i === now));
      b.firstChild.firstChild.style.transform = !held && i === now ? 'scaleX(' + Math.min(1, spent / TURN) + ')' : '';
      if (i === now) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }
  function mark(i) {
    now = i; spent = 0;
    set.forEach(function (c, k) {
      c.classList.toggle('is-now', k === i);
      var f = c.querySelector('.rel-fig');
      if (k !== i && phone.matches && f && f._stop) f._stop();
    });
    paint();
  }
  function hold(h) {
    held = h; spent = 0; reel.classList.toggle('is-held', h);
    btn.setAttribute('aria-label', h ? 'Play through the papers' : 'Pause'); paint();
  }
  function go(i) {
    moving = performance.now() + 900;                  // our own scroll, not the visitor's
    mark(i);
    list.scrollTo({ left: set[i].offsetLeft - set[0].offsetLeft, behavior: calm.matches ? 'auto' : 'smooth' });
  }
  set.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'rel-bar'; b.innerHTML = '<i><b></b></i>';
    b.setAttribute('aria-label', 'Paper ' + (i + 1) + ' of ' + set.length + ': ' + c.querySelector('.rel-title').textContent.trim());
    b.addEventListener('click', function () { hold(true); go(i); });
    bars.appendChild(b);
  });
  var queued = false;
  list.addEventListener('scroll', function () {
    if (queued) return; queued = true;
    requestAnimationFrame(function () {
      queued = false;
      if (!phone.matches || performance.now() < moving) return;
      var x = list.scrollLeft, o = set[0].offsetLeft, best = 0;
      set.forEach(function (c, i) { if (Math.abs(c.offsetLeft - o - x) < Math.abs(set[best].offsetLeft - o - x)) best = i; });
      if (best !== now) mark(best);
    });
  }, { passive: true });
  ['touchstart', 'pointerdown', 'wheel', 'focusin'].forEach(function (e) {
    list.addEventListener(e, function () { moving = 0; if (!held) hold(true); }, { passive: true });
  });
  btn.addEventListener('click', function () { hold(!held); });
  new IntersectionObserver(function (es) {
    var was = seen; seen = es[0].isIntersecting;
    if (seen && !was && !held && phone.matches && !list.dataset.nudged) {
      list.dataset.nudged = '1';                       // once: the next card leans in
      setTimeout(function () { list.classList.add('is-nudging'); }, 500);
      setTimeout(function () { list.classList.remove('is-nudging'); }, 1500);
    }
  }, { threshold: 0.6 }).observe(list);
  function tick(t) {
    var dt = Math.min(100, t - last); last = t;
    if (phone.matches && seen && !held && !document.hidden) {
      spent += dt;
      if (spent >= TURN) go((now + 1) % set.length); else paint();
    }
    requestAnimationFrame(tick);
  }
  function mode() { list.classList.toggle('is-reel', phone.matches); if (!phone.matches) list.scrollLeft = 0; }
  phone.addEventListener('change', mode);
  mark(0); hold(held); mode(); requestAnimationFrame(tick);
})();
