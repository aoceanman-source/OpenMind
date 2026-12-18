const header = document.querySelector('[data-header]');
const menuButton = document.querySelector('[data-menu-button]');
const menu = document.querySelector('[data-menu]');

if (header) {
  const setHeaderState = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });
}

if (menuButton && menu) {
  menuButton.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    menuButton.classList.toggle('is-open', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? '關閉選單' : '開啟選單');
  });

  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    menu.classList.remove('is-open');
    menuButton.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', '開啟選單');
  }));
}


/* water light: caustics drawn live at low resolution, one still frame under reduced motion */
(function () {
  var cv = document.querySelector('[data-light]');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), w, h, img, raf = 0, visible = true;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size() {
    var r = cv.getBoundingClientRect();
    w = Math.max(60, Math.round(r.width / 4)); h = Math.max(60, Math.round(r.height / 4));
    cv.width = w; cv.height = h; img = ctx.createImageData(w, h);
  }
  function draw(t) {
    var d = img.data, i = 0;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var u = x / w * 9, v = y / h * 9, k = 0;
      var a = Math.sin(u + t * 0.55 + Math.sin(v * 0.9 + t * 0.4));
      var b = Math.sin(v * 1.3 - t * 0.5 + Math.sin(u * 1.1 - t * 0.3));
      var c = Math.sin((u + v) * 0.8 + t * 0.35 + Math.sin(u - v));
      k = 1 - Math.abs(a + b + c) / 3;
      k = Math.pow(Math.max(0, k), 7);
      var m = Math.min(1, k * 1.8);
      d[i++] = 150 + 105 * m; d[i++] = 205 + 50 * m; d[i++] = 232 + 23 * m; d[i++] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function loop(ms) { if (visible) draw(ms / 1000 * 0.6); raf = requestAnimationFrame(loop); }
  size(); draw(2.4);
  window.addEventListener('resize', function () { size(); draw(2.4); });
  if (reduce) return;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
  raf = requestAnimationFrame(loop);
})();
