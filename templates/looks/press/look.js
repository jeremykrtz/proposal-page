// cover: an engraved sun over the sea, drawn with lines of changing width
(() => {
  const cv = $('.art canvas'), c = cv.getContext('2d'); let w, h, last = 0, show = true;
  const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
  const stroke = (x0, x1, y, wide) => {           // 1 engraved line: its width comes from the shade under it
    const up = [], low = [];
    for (let x = x0; x <= x1; x += 4) { const t = Math.max(0, wide(x)) / 2; up.push([x, y - t]); low.push([x, y + t]); }
    if (!up.length) return;
    c.beginPath(); up.concat(low.reverse()).forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.fill();
  };
  const draw = now => {
    c.clearRect(0, 0, w, h);
    const phone = w < 760, R = phone ? w * .34 : Math.min(h * .33, w * .2), cx = phone ? w * .66 : w * .775, sea = phone ? h - 90 : h * .8, cy = sea - R * .52, a = -.9 + Math.sin(now / 5200) * .5, step = phone ? 5 : 6.5;
    const lx = Math.cos(a) * .72, ly = Math.sin(a) * .72, lz = .62;
    c.fillStyle = tone('--strong');
    for (let y = cy - R; y < sea - 5; y += step) {
      const half = Math.sqrt(Math.max(0, R * R - (y - cy) ** 2));
      stroke(cx - half, cx + half, y, x => { const nx = (x - cx) / R, ny = (y - cy) / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); return step * (1.02 - .98 * Math.max(0, nx * lx + ny * ly + nz * lz)); });
    }
    c.fillStyle = tone('--text');
    const left = phone ? 0 : w * .54;
    for (let y = sea, n = 0; y < h; n++, y += step * (1 + n * .05)) stroke(left, w, y, x => {
      const near = 1 - Math.min(1, Math.abs(x - cx) / (R * (1.05 + n * .04))), wave = Math.sin(x / (34 + n * 5) + n * 1.7 + now / 1500);
      return Math.min(1, (x - left) / (w * .2)) * step * (.5 + wave * .2 - near * .42 * (.6 + .4 * Math.sin(x / 19 + n * 2.3 - now / 900)));
    });
  };
  const loop = now => { if (show && !document.hidden && now - last > 40) { last = now; draw(now); } requestAnimationFrame(loop); };
  fit(); draw(0); addEventListener('resize', () => { fit(); draw(last); }); addEventListener('look:colour', () => draw(last));
  new IntersectionObserver(l => show = l[0].isIntersecting).observe(cv);
  if (!calm) requestAnimationFrame(loop);
})();
