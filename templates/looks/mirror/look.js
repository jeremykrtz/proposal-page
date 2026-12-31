// the window on the cover shows the real plan of this proposal
$('.s-invest').id = 'price'; $('.s-time').id = 'plan';
const rows = $$('.steps li').map((s, i) => { const l = document.createElement('li'), a = document.createElement('b'), b = document.createElement('span'); a.style.fontWeight = 500; a.textContent = $('h3', s).textContent; b.textContent = $('span', s).textContent; l.style.setProperty('--i', i); l.append(a, b); $('#m-rows').append(l); return l; });
let turnRow = 0; const mark = () => { rows.forEach((r, i) => r.classList.toggle('on', i <= turnRow)); turnRow = (turnRow + 1) % (rows.length + 1); };
if (calm) rows.forEach(r => r.classList.add('on')); else setTimeout(() => { mark(); setInterval(mark, 1500); }, 2600);
