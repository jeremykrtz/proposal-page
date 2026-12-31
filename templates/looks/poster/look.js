// cover: tiles made from circles and squares. 1 tile turns at a time
(() => {
  const cv = $('.art canvas'), c = cv.getContext('2d'); let w, h, S, cols, rows, tiles, show = true, next = 0;
  const pairs = [['--second', '--third'], ['--third', '--second'], ['--text', '--bg'], ['--bg', '--strong'], ['--second', '--text'], ['--bg', '--third']];
  const shape = {
    quarter: s => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s, 0, Math.PI / 2); c.fill(); },
    half: s => { c.beginPath(); c.arc(s / 2, 0, s / 2, 0, Math.PI); c.fill(); c.beginPath(); c.arc(s / 2, s / 2, s / 2, 0, Math.PI); c.fill(); },
    leaf: s => { c.beginPath(); c.arc(0, s, s, -Math.PI / 2, 0); c.arc(s, 0, s, Math.PI / 2, Math.PI); c.fill(); },
    dot: s => { c.beginPath(); c.arc(s / 2, s / 2, s * .34, 0, 7); c.fill(); },
    bars: s => { for (let i = 0; i < 4; i++) c.fillRect(0, s * (i / 4 + .0625), s, s / 8); },
    slope: s => { c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.lineTo(0, s); c.fill(); },
    rings: s => { [1, .7, .4].forEach((k, i) => { c.save(); if (i === 1) c.fillStyle = c.back; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s * k, 0, Math.PI / 2); c.fill(); c.restore(); }); }
  }, kinds = Object.keys(shape);
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const fit = () => {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
    const phone = w < 760; rows = phone ? 2 : 4; S = phone ? w / 4 : h / 4; cols = phone ? 4 : Math.min(4, Math.max(2, Math.floor(w * .47 / S))); seed = 11;
    tiles = Array.from({ length: rows * cols }, (_, i) => ({ x: w - (cols - i % cols) * S, y: (phone ? 90 : 0) + (i / cols | 0) * S, k: kinds[(i * 3 + (i / cols | 0) * 2 + (rnd() * 2 | 0)) % kinds.length], p: pairs[(i * 5 + (i / cols | 0)) % pairs.length], a: (rnd() * 4 | 0), to: 0, t: 1 }));
    tiles.forEach(t => t.to = t.a);
  };
  const draw = () => {
    c.clearRect(0, 0, w, h);
    tiles.forEach(t => {
      const e = t.t < 1 ? 1 - Math.pow(1 - t.t, 4) : 1, a = t.a + (t.to - t.a) * e;
      c.save(); c.fillStyle = c.back = tone(t.p[0]); c.fillRect(t.x, t.y, S + .7, S + .7); c.beginPath(); c.rect(t.x, t.y, S + .7, S + .7); c.clip();
      c.translate(t.x + S / 2, t.y + S / 2); c.rotate(a * Math.PI / 2); c.translate(-S / 2, -S / 2); c.fillStyle = tone(t.p[1]); shape[t.k](S); c.restore();
    });
  };
  const loop = now => {
    if (show && !document.hidden) {
      if (now > next) { next = now + 620; const t = tiles[Math.random() * tiles.length | 0]; if (t.t >= 1) { t.a = t.to % 4; t.to = t.a + 1; t.t = 0; } }
      let move = false; tiles.forEach(t => { if (t.t < 1) { t.t = Math.min(1, t.t + .018); move = true; } }); if (move) draw();
    }
    requestAnimationFrame(loop);
  };
  fit(); draw(); addEventListener('resize', () => { fit(); draw(); }); addEventListener('look:colour', draw);
  new IntersectionObserver(l => show = l[0].isIntersecting).observe(cv);
  if (!calm) requestAnimationFrame(loop);
})();
