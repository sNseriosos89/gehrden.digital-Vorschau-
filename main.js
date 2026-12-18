/* Gehrden Digital – Variante B: Vorher/Nachher-Regler + Scroll-Reveal. Kein Tracking, keine Cookies. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Vorher/Nachher-Regler (Maus, Touch, Tastatur über das native range-Element)
  var ba = document.getElementById('ba');
  var range = document.getElementById('ba-range');
  if (ba && range) {
    var set = function () {
      var v = Number(range.value);
      ba.style.setProperty('--pos', v + '%');
      range.setAttribute('aria-valuetext', v + ' % Vorher, ' + (100 - v) + ' % Nachher');
    };
    range.addEventListener('input', set);
    set();

    // Kleine Hinweis-Animation beim ersten Sichtbarwerden: Regler schwingt kurz
    if (!reduce && 'IntersectionObserver' in window) {
      var hinted = false;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting || hinted) return;
          hinted = true; io.disconnect();
          var start = null, dur = 1600, stopped = false;
          var stop = function () { stopped = true; };
          range.addEventListener('pointerdown', stop, { once: true });
          range.addEventListener('keydown', stop, { once: true });
          var tick = function (t) {
            if (stopped) return;
            if (start === null) start = t;
            var p = Math.min(1, (t - start) / dur);
            var ease = 1 - Math.pow(1 - p, 3);
            range.value = String(Math.round(50 + Math.sin(ease * Math.PI * 2) * 14 * (1 - ease)));
            set();
            if (p < 1) requestAnimationFrame(tick); else { range.value = '50'; set(); }
          };
          setTimeout(function () { requestAnimationFrame(tick); }, 500);
        });
      }, { threshold: 0.4 });
      io.observe(ba);
    }
  }

  // Scroll-Reveal
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { ro.observe(el); });
  }
})();
