// cover: squares that come and go
(() => {
  const cv = $('.art canvas'), c = cv.getContext('2d'), size = 76; let cols, rows, cells, last = 0, show = true;
  const fit = () => {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * d; cv.height = r.height * d; c.setTransform(d, 0, 0, d, 0, 0);
    cols = Math.ceil(r.width / size); rows = Math.ceil(r.height / size);
    cells = Array.from({ length: cols * rows }, (_, i) => ({ x: i % cols, y: i / cols | 0, t: Math.random() * 9, on: Math.random() < Math.max(0, (i % cols) / cols * 2 - 1.25) }));
  };
  const draw = () => {
    c.clearRect(0, 0, cols * size, rows * size); c.fillStyle = tone('--on');
    cells.forEach(k => { if (k.on) { c.globalAlpha = Math.max(0, Math.sin(k.t)) * .34; c.fillRect(k.x * size + 2, k.y * size + 2, size - 4, size - 4); } });
  };
  const loop = now => { if (show && !document.hidden && now - last > 45) { last = now; cells.forEach(k => k.t += .018); draw(); } requestAnimationFrame(loop); };
  fit(); draw(); addEventListener('resize', () => { fit(); draw(); }); addEventListener('look:colour', () => draw());
  new IntersectionObserver(l => show = l[0].isIntersecting).observe(cv);
  if (!calm) requestAnimationFrame(loop);
})();
