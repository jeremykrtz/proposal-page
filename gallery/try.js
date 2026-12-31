// Example pages only. It puts a visitor's colour into the page. scripts/build.py does the same sums for real proposals.
(() => {
  const L = window.LOOK, root = document.documentElement, q = new URLSearchParams(location.search);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), W = [255, 255, 255], B = [0, 0, 0];
  const lum = c => { const f = c.map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  const turn = (c, deg, sat, l) => {
    const [r, g, b] = c.map(x => x / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, li = (M + m) / 2; let h = 0;
    if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    const s = Math.min(sat, d ? d / (1 - Math.abs(2 * li - 1)) : 0), H = (h * 60 + deg) % 360, a = s * Math.min(l, 1 - l), f = n => { const k = (n + H / 30) % 12; return (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255; };
    return [f(0), f(8), f(4)];
  };
  const names = 'accent rgb strong deep dim light pop second third on-second on-third ink tint soft mute on on-rgb'.split(' ');
  window.setColour = c => {
    if (!c) names.forEach(n => root.style.removeProperty('--' + n));
    else {
      let acc = rgb(c), pop; const bg = rgb(L.colors.background), text = rgb(L.colors.text); while (L.dark && con(acc, bg) < 3) acc = mix(acc, W, .06); pop = acc; while (con(pop, [21, 22, 26]) < 4.8) pop = mix(pop, W, .06);
      const bright = con(acc, [17, 18, 20]) >= 9, strong = bright ? acc : mix(acc, B, .1), on = con(W, strong) >= 3 ? W : [17, 18, 20], over = x => con(W, x) >= 4.5 ? W : [17, 18, 20];
      let ink = acc, mute = mix(text, bg, .25); while (con(ink, bg) < 4.8) ink = mix(ink, L.dark ? W : B, .06); while (con(mute, bg) > 5.2) mute = mix(mute, bg, .04);
      const second = turn(acc, 40, .9, .68), third = turn(acc, 215, .6, .3), trip = x => x.map(Math.round).join(',');
      const v = { accent: hex(acc), rgb: trip(acc), strong: hex(strong), deep: hex(mix(acc, B, bright ? .06 : .24)), dim: hex(mix(acc, B, bright ? .04 : .2)), light: hex(mix(acc, W, .12)), pop: hex(pop), second: hex(second), third: hex(third), 'on-second': hex(over(second)), 'on-third': hex(over(third)), ink: hex(ink), tint: hex(mix(acc, bg, .86)), soft: hex(mix(acc, W, .42)), mute: hex(mute), on: hex(on), 'on-rgb': trip(on) };
      names.forEach(n => root.style.setProperty('--' + n, v[n]));
    }
    dispatchEvent(new Event('look:colour'));
  };
  if (q.has('embed')) { const s = document.createElement('style'); s.textContent = 'html{scroll-behavior:auto!important;scrollbar-width:none}::-webkit-scrollbar{display:none}.splash{display:none!important}.js .cover *{animation-delay:0s!important}'; document.head.append(s); }
  if (/^[0-9a-f]{6}$/i.test(q.get('c') || '')) setColour('#' + q.get('c'));
})();
