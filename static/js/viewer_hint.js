// 3D viewer hint (as on the Shape from Radar page): a translucent card over the viewer ("Drag to rotate", zoom, pan)
// from the moment the canvas appears until the reader first touches, drags or scrolls inside the viewer. The card
// ignores the pointer, so that first gesture already moves the view, and a click still selects a radar pose.
// The first gesture also stops the camera sway in viewer.js.
(function () {
  var wrap = document.getElementById('viewer-wrap');
  if (!wrap) return;
  var done = false, hint = null;
  var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
    'stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v5h-5"/><path d="M12 8v4l2.5 2.5"/></svg>';
  var TEXT = touch ? '<b>Drag</b> to rotate<br><b>Pinch</b> to zoom<br><b>Two fingers</b> to pan'
                   : '<b>Drag</b> to rotate<br><b>Scroll</b> to zoom<br><b>Right-drag</b> to pan';
  function add() {
    if (done || hint || !wrap.querySelector('canvas')) return;
    hint = document.createElement('div'); hint.className = 'pane-hint';
    hint.innerHTML = '<div class="pane-hint-card">' + ICON + '<span>' + TEXT + '</span></div>';
    wrap.appendChild(hint);
  }
  function dismiss() {
    if (done) return;
    done = true;
    window.tdpsViewerDemo = false;   // viewer.js stops the camera sway; the view stays where the sway left it
    if (!hint) return;
    var h = hint;
    h.classList.add('is-gone');
    setTimeout(function () { if (h.parentNode) h.parentNode.removeChild(h); }, 400);
  }
  new MutationObserver(add).observe(wrap, { childList: true });
  add();
  ['pointerdown', 'wheel', 'touchstart'].forEach(function (ev) { wrap.addEventListener(ev, dismiss, { passive: true }); });
})();
