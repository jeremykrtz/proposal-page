{
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const svg = inner => { const d = el('div'); d.innerHTML = inner; return d.firstElementChild; };
const clampTo = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
$('.s-invest').id = 'price'; $('.s-time').id = 'plan';

// headlines: every word sits in its own mask
$$('h1, h2').forEach(h => { let n = 0; (function cut(node) { [...node.childNodes].forEach(c => {
  if (c.nodeType === 1) return cut(c); if (c.nodeType !== 3) return;
  const box = document.createDocumentFragment();
  c.textContent.split(/((?<!\d)\s+)/).forEach(t => { if (!t) return; if (!t.trim()) return box.append(' '); const w = el('span', 'w'), i = el('i', '', t); i.style.setProperty('--n', n++); w.append(i); box.append(w); });
  c.replaceWith(box); }); })(h); if (!h.closest('.rise') && h.tagName === 'H2') h.classList.add('rise', 'plain'); });
$$('.plain').forEach(h => seen.observe(h));

// start: the letters of the name, then the colour folds into the button
const nameBox = $('.splash b'); const letters = [...nameBox.textContent]; nameBox.textContent = '';
letters.forEach((c, n) => { const i = el('i', '', c === ' ' ? '\u00a0' : c); i.style.setProperty('--n', n); nameBox.append(i); });
nameBox.style.fontSize = `min(${Math.max(76, 0) / 16}rem + 7vw, ${Math.floor(150 / Math.max(4, letters.length))}vw)`;
const splash = $('.splash'), go = $('#m-go');
setTimeout(() => { const r = go.getBoundingClientRect(); const s = splash.style; s.setProperty('--t', r.top + 'px'); s.setProperty('--l', r.left + 'px'); s.setProperty('--b', innerHeight - r.bottom + 'px'); s.setProperty('--rr', innerWidth - r.right + 'px'); }, calm ? 0 : 1650);
setTimeout(() => $('h1').classList.add('in'), calm ? 0 : 2050);

// the window on the cover plays the real plan of this proposal
const plan = $('#m-plan'), stepsAll = $$('.steps li').map((s, i) => { const when = $('span', s).textContent, n = (when.match(/\d+/g) || []).map(Number), real = n.length && /week|month|woche|monat|sprint/i.test(when); return { title: $('h3', s).textContent, unit: (when.match(/week|month|woche|monat|sprint/i) || [''])[0], a: real ? n[0] : null, z: real ? Math.max(n[0], n[1] || 0) : null }; });
const known = stepsAll.some(s => s.a) && Math.max(...stepsAll.map(s => s.z || 1)) <= 12, last = known ? Math.max(...stepsAll.map(s => s.z || 1)) : stepsAll.length, unitName = known ? stepsAll.find(s => s.a).unit : 'Step';
const cols = el('div', 'cols'); for (let k = 1; k <= last; k++) cols.append(el('span', '', last > 6 && k % 2 === 0 ? '' : innerWidth < 760 ? String(k) : `${unitName} ${k}`)); plan.append(cols);
const LOOP = 1700 * Math.max(4, last), plays = [];
stepsAll.forEach((s, i) => {
  const a = known ? (s.a || 1) - 1 : i, w = known ? (s.a ? s.z - s.a + 1 : .22) : 1, from = a / last, to = (a + w) / last;
  const track = el('div', 'tr'), bar2 = el('div', 'br'), fill = el('i'); bar2.style.left = `calc(${from * 100}% + 3px)`; bar2.style.width = `calc(${(to - from) * 100}% - 6px)`; bar2.append(fill); track.append(bar2); plan.append(el('div', 'nm', s.title), track);
  if (!calm) plays.push(fill.animate([{ transform: 'scaleX(0)', opacity: 1, offset: 0 }, { transform: 'scaleX(0)', offset: from * .84 }, { transform: 'scaleX(1)', offset: Math.min(.86, to * .84) }, { transform: 'scaleX(1)', opacity: 1, offset: .94 }, { transform: 'scaleX(1)', opacity: 0, offset: 1 }], { duration: LOOP, iterations: Infinity, delay: 2900, fill: 'backwards' }));
});
if (!calm) { const h = el('div', 'head'), i = el('i'); h.append(i); plan.append(h); plays.push(i.animate([{ transform: 'translateX(0)', opacity: 0, offset: 0 }, { opacity: 1, offset: .02 }, { transform: 'translateX(100%)', opacity: 1, offset: .84 }, { transform: 'translateX(100%)', opacity: 0, offset: .92 }, { transform: 'translateX(100%)', opacity: 0, offset: 1 }], { duration: LOOP, iterations: Infinity, delay: 2900, fill: 'backwards' })); }

// dots on the stage: a slow wave, and they swell under the cursor
const stage = $('.m-stage'), dots = $('#m-dots'), dctx = dots.getContext('2d'), mouse = { x: -999, y: -999 }; let onStage = false;
const picture = getComputedStyle(stage).backgroundImage.includes('url('); if (picture) dots.remove();
function wave(t) {
  const r = stage.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * q), H = Math.round(r.height * q); if (dots.width !== W || dots.height !== H) { dots.width = W; dots.height = H; }
  dctx.setTransform(q, 0, 0, q, 0, 0); dctx.clearRect(0, 0, r.width, r.height); dctx.fillStyle = tone('--text');
  for (let y = 10; y < r.height; y += 18) for (let x = 10; x < r.width; x += 18) {
    const v = Math.sin(x * .011 + t * .0009) * Math.cos(y * .016 - t * .0007), d = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 170), s = .7 + Math.max(0, v) * 1.5 + d * d * 4.2;
    dctx.globalAlpha = .1 + Math.max(0, v) * .16 + d * .4; dctx.beginPath(); dctx.arc(x, y, s, 0, 6.3); dctx.fill(); }
  if (onStage && !calm) requestAnimationFrame(wave);
}
new IntersectionObserver(([x]) => { const was = onStage; onStage = x.isIntersecting; plays.forEach(p => onStage ? p.play() : p.pause()); if (onStage && !was && !picture) requestAnimationFrame(wave); }).observe(stage);
stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }); stage.addEventListener('pointerleave', () => mouse.x = -999);

// letter: every number of the client gets a stroke
words.forEach(w => /\d/.test(w.textContent) && !/^\W*1\W*$/.test(w.textContent) && w.classList.add('hit'));

// scope: big rolling counter
const count = $('#count'), roll = el('b'), strip = el('i'); for (let k = 0; k <= stack.length; k++) strip.append(el('i', '', String(k))); $$('i', strip).forEach(i => i.style.transform = 'none');
const live = el('div', 'count'); roll.append(strip); live.append(roll, el('span', '', `of ${stack.length} parts`)); count.after(live); count.style.display = 'none';

// prices roll, lists cascade, signature writes itself. The real price stays in the page all the time.
$$('.pick').forEach(p => { $$('li', p).forEach((l, n) => l.style.setProperty('--n', n)); p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(); p.style.setProperty('--mx', e.clientX - r.left + 'px'); p.style.setProperty('--my', e.clientY - r.top + 'px'); }); });
const flat = em => { if (em.dataset.full) { em.textContent = em.dataset.full; delete em.dataset.full; } };
const rollIn = em => { if (calm || em.dataset.done) return; em.dataset.done = 1; em.dataset.full = em.textContent; let n = 0; const t = em.textContent; em.textContent = ''; [...t].forEach(c => { if (!/\d/.test(c)) return em.append(c); const d = el('span', 'dg'), s = el('s', '', c); d.style.setProperty('--v', c); d.style.setProperty('--n', n++); d.append(s); em.append(d); }); setTimeout(() => flat(em), 1700 + n * 90); };
const once = new IntersectionObserver(l => l.forEach(x => { if (!x.isIntersecting) return; once.unobserve(x.target); x.target.classList.add('seen'); $$('em', x.target).forEach(rollIn); }), { threshold: .25 });
$$('.pick, .sides').forEach(x => once.observe(x));
if ($('#sign')) $('#sign').addEventListener('click', () => $$('.pick em').forEach(flat), true);

// guarantee
const promise = $('.promise'), pText = $('.promise p'); const pw = pText.textContent.split(/\s+/); pText.textContent = '';
pw.forEach((w, n) => { const i = el('i', '', w); i.style.setProperty('--n', n); pText.append(i, n < pw.length - 1 ? ' ' : ''); });
promise.append(svg('<svg class="seal" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="1"/><circle cx="50" cy="50" r="37" pathLength="1"/><path d="M33 51l12 12 23-25" pathLength="1"/></svg>'));

// the pill
const parts = [['.s-letter', 'Letter'], ['.s-problem', 'Problem'], ['.s-fix', 'Fix'], ['.s-scope', 'Scope'], ['.s-time', 'Timeline'], ['.s-invest', 'Price'], ['.s-terms', 'Terms'], ['.s-next', 'Next step']].map(([q, n]) => [$(q), n]);
const isle = el('div', 'm-isle'); isle.append(svg('<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>'));
const at = el('span', 'at'), names = parts.map(([, n]) => { const i = el('i', '', n); at.append(i); return i; }); const jump = el('a', '', 'See the price'); jump.href = '#price'; isle.append(at, jump); document.body.append(isle); const ring = $$('circle', isle)[1];

const liAll = $$('.steps li'); let busy = false, lastY = 0, goesUp = false;
function move() {
  busy = false; const h = innerHeight, y = scrollY, total = document.documentElement.scrollHeight - h, end = y >= total - 4;
  stage.style.setProperty('--p', calm ? 1 : clampTo((h * .98 - stage.getBoundingClientRect().top) / (h * .72)));
  let got = 0; const rects = stack.map(c => c.getBoundingClientRect());
  rects.forEach((r, i) => { const d = rects.slice(i + 1).reduce((s, n) => s + clampTo((r.top + r.height - n.top) / Math.max(1, r.height)), 0); stack[i].style.setProperty('--d', calm ? 0 : Math.min(5, d).toFixed(3)); const on = calm || end || r.top < h * .72; stack[i].classList.toggle('on', on); if (on) got++; });
  strip.style.setProperty('--k', got); bar.style.width = got / stack.length * 100 + '%';
  steps.style.setProperty('--end', liAll[liAll.length - 1].offsetHeight - 14 + 'px');
  liAll.forEach(l => l.classList.toggle('on', calm || end || l.getBoundingClientRect().top < h * .7));
  let k = 0; parts.forEach(([s], i) => { if (s.getBoundingClientRect().top < h * .5) k = i; });
  names.forEach(n => n.style.setProperty('--k', k)); at.style.width = names[k].offsetWidth + 'px'; ring.setAttribute('stroke-dashoffset', 1 - clampTo(y / total));
  if (Math.abs(y - lastY) > 6) { goesUp = y < lastY; lastY = y; }
  isle.classList.toggle('up', parts[0][0].getBoundingClientRect().top < h * .6 && parts[5][0].getBoundingClientRect().top > h * .92 && (innerWidth > 760 || goesUp));
}
const ask = () => { if (!busy) { busy = true; requestAnimationFrame(move); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); move(); document.fonts.ready.then(move);

// signed: a short burst in the brand colours
addEventListener('proposal:signed', () => { if (calm) return;
  const c = el('canvas'); c.id = 'm-party'; document.body.append(c); const x = c.getContext('2d'), q = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * q; c.height = innerHeight * q; x.scale(q, q);
  const tones = ['--accent', '--btn', '--text', '--feat'].map(tone), bits = Array.from({ length: 150 }, (_, i) => ({ x: innerWidth / 2, y: innerHeight * .72, a: -Math.PI / 2 + (Math.random() - .5) * 2.1, v: 9 + Math.random() * 17, s: 5 + Math.random() * 8, r: Math.random() * 6, c: tones[i % tones.length] })); let t0 = 0;
  requestAnimationFrame(function fly(t) { t0 = t0 || t; const k = (t - t0) / 1000; x.clearRect(0, 0, innerWidth, innerHeight); x.globalAlpha = clampTo(2.6 - k); bits.forEach(b => { b.x += Math.cos(b.a) * b.v; b.y += Math.sin(b.a) * b.v + k * 9; b.v *= .965; b.r += .12; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.c; x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); x.restore(); }); k < 2.6 ? requestAnimationFrame(fly) : c.remove(); });
});
}
