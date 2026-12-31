// cover: plants made from circles, taller at both sides so the title has room
(() => {
  const svg = $('.art svg'); let wide = 0;
  const leaf = (x, y, s, side, f) => `<path fill="var(${f})" d="M${x} ${y}a${s} ${s} 0 0 ${side > 0 ? 1 : 0} ${s * side} ${-s}a${s} ${s} 0 0 ${side > 0 ? 1 : 0} ${-s * side} ${s}z"/>`;
  const stem = (x, y, t) => `<path stroke="var(--accent)" stroke-width="5" d="M${x} ${y}V${t}"/>`;
  const plants = [
    (x, y, H, f) => { let o = stem(x, y, y - H), s = 62; for (let k = y - 8; k - s > y - H - 6; k -= 50, s *= .87) o += leaf(x, k, s, 1, '--accent') + leaf(x, k, s, -1, '--deep'); return o + `<circle cx="${x}" cy="${y - H}" r="15" fill="var(${f})"/>`; },
    (x, y, H, f) => stem(x, y, y - H + 20) + leaf(x, y, H * .42, 1, '--accent') + leaf(x, y, H * .34, -1, '--accent') + `<path fill="var(${f})" d="M${x - 38} ${y - H - 30}l19 20 19-20 19 20 19-20v32a38 38 0 0 1-76 0z"/>`,
    (x, y, H, f) => stem(x, y, y - H) + leaf(x, y - 6, H * .36, 1, '--deep') + leaf(x, y - 6, H * .36, -1, '--accent') + Array.from({ length: 8 }, (_, i) => `<circle cx="${x + 27 * Math.cos(i * Math.PI / 4)}" cy="${y - H + 27 * Math.sin(i * Math.PI / 4)}" r="15" fill="var(${f})"/>`).join('') + `<circle cx="${x}" cy="${y - H}" r="16" fill="var(--bg)"/>`,
    (x, y, H, f) => { let o = stem(x, y, y - H * .5); for (let i = 0; i < 4; i++) { const r = 60 - i * 11; o += `<path fill="var(${i % 2 ? '--deep' : '--accent'})" d="M${x - r} ${y - H * .32 - i * H * .19}a${r} ${r * .86} 0 0 1 ${2 * r} 0z"/>`; } return o + `<circle cx="${x}" cy="${y - H * .32 - 3 * H * .19 - 34}" r="9" fill="var(${f})"/>`; }
  ];
  const plant = () => {
    const r = svg.getBoundingClientRect(), w = r.width, h = r.height; if (Math.abs(w - wide) < 2) return; wide = w;
    const n = Math.max(4, Math.round(w / 118)), tall = Math.min(h * .5, 430), low = Math.min(h * .15, 130), f = ['--second', '--third', '--second', '--third', '--soft']; let o = '';
    for (let i = 0; i < n; i++) {
      const x = (i + .5) / n * w, m = Math.min(i, n - 1 - i), edge = Math.pow(Math.abs(x / w - .5) * 2, 2.1), H = (low + (tall - low) * edge) * (m % 2 ? .82 : 1), k = Math.min(1.12, .72 + edge * .5);
      o += `<g class="plant" style="animation-delay:${.25 + m * .09}s,${-m * .8}s"><g transform="translate(${x} ${h}) scale(${k})">${plants[m % 4](0, 4, H / k, f[m % 5])}</g></g>`;
    }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = o;
  };
  plant(); addEventListener('resize', plant);
})();
