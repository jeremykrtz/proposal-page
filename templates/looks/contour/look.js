// cover: height lines of a slow moving landscape
(() => {
  const cv = $('.art canvas'), c = cv.getContext('2d'), G = 15; let w, h, last = 0, show = true;
  const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
  const hills = [[.80, .30, .30, 1.25], [.58, .78, .22, .9], [.97, .86, .24, 1], [.36, .16, .26, .62], [.12, .7, .3, .5]];
  const draw = t => {
    const X = Math.ceil(w / G) + 1, Y = Math.ceil(h / G) + 1, f = new Float32Array(X * Y), m = Math.max(w, h * 1.3);
    const pos = hills.map(([x, y, r, a], i) => [(x + .035 * Math.sin(t / 7000 + i * 2)) * w, (y + .05 * Math.cos(t / 8200 + i * 1.3)) * h, r * m, a * (1 + .12 * Math.sin(t / 5200 + i))]);
    for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) {
      const x = i * G, y = j * G; let v = .09 * Math.sin(x / 95 + t / 9000) * Math.cos(y / 80) + .05 * Math.sin((x + y) / 47);
      pos.forEach(p => { const d = ((x - p[0]) ** 2 + (y - p[1]) ** 2) / (p[2] * p[2]); v += p[3] * Math.exp(-d * 3.2); }); f[j * X + i] = v;
    }
    c.clearRect(0, 0, w, h);
    for (let n = 1; n < 19; n++) {
      const L = n * .078, main = n % 5 === 0; c.strokeStyle = tone(main ? '--ink' : '--text'); c.globalAlpha = main ? .95 : .26; c.lineWidth = main ? 1.6 : 1; c.beginPath();
      for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
        const a = f[j * X + i], b = f[j * X + i + 1], d = f[(j + 1) * X + i + 1], e = f[(j + 1) * X + i], k = (a > L) | (b > L) << 1 | (d > L) << 2 | (e > L) << 3; if (!k || k === 15) continue;
        const x = i * G, y = j * G, q = (p, r) => (L - p) / (r - p) * G, T = [x + q(a, b), y], R = [x + G, y + q(b, d)], B = [x + q(e, d), y + G], F = [x, y + q(a, e)];
        const seg = { 1: [F, T], 2: [T, R], 3: [F, R], 4: [R, B], 5: [F, T, R, B], 6: [T, B], 7: [F, B], 8: [F, B], 9: [T, B], 10: [T, R, F, B], 11: [R, B], 12: [F, R], 13: [T, R], 14: [F, T] }[k];
        for (let s = 0; s < seg.length; s += 2) { c.moveTo(...seg[s]); c.lineTo(...seg[s + 1]); }
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  };
  const loop = now => { if (show && !document.hidden && now - last > 55) { last = now; draw(now); } requestAnimationFrame(loop); };
  fit(); draw(0); addEventListener('resize', () => { fit(); draw(last); }); addEventListener('look:colour', () => draw(last));
  new IntersectionObserver(l => show = l[0].isIntersecting).observe(cv);
  if (!calm) requestAnimationFrame(loop);
})();
