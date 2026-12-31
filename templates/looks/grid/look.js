// cover: a grid of dots. A slow wave changes their size
(() => {
  const cv = $('.art canvas'), c = cv.getContext('2d'); let w, h, G, last = 0, show = true;
  const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); G = w < 760 ? 26 : Math.max(34, w / 36); };
  const draw = t => {
    c.clearRect(0, 0, w, h); c.fillStyle = tone('--strong'); c.beginPath();
    const top = w < 760 ? 212 : 104, low = h - (w < 760 ? 300 : Math.min(172, Math.max(54, w * .097)) * 1.72 + 104);
    for (let y = top + G / 2; y < low - G * .4; y += G) for (let x = 32 + G / 2; x < w - 32; x += G) {
      const u = x / w, v = (y - top) / (low - top), wave = .5 + .5 * Math.sin(u * 7.5 - v * 3.2 - t / 1500), r = G * .5 * Math.pow(u, .9) * (.16 + .84 * wave);
      if (r > .7) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }
    }
    c.fill();
  };
  const loop = now => { if (show && !document.hidden && now - last > 33) { last = now; draw(now); } requestAnimationFrame(loop); };
  fit(); draw(0); addEventListener('resize', () => { fit(); draw(last); }); addEventListener('look:colour', () => draw(last));
  new IntersectionObserver(l => show = l[0].isIntersecting).observe(cv);
  if (!calm) requestAnimationFrame(loop);
})();
