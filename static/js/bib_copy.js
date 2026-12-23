// BibTeX Copy button (as on the Shape from Radar page): clipboard API on secure origins, a selection copy otherwise.
(function () {
  var copy = document.getElementById('bib-copy'), bib = document.getElementById('bibtex');
  if (!copy || !bib) return;
  copy.addEventListener('click', function () {
    var txt = bib.innerText;
    var done = function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy'; }, 1500); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, function () {});
    else { var r = document.createRange(); r.selectNodeContents(bib); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand('copy'); done(); } catch (e) {} }
  });
})();
