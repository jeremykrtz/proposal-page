
// choice: every price comes from P, never from the text on the page
const money = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: P.currency, minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
const pick = { option: P.options.length === 1 ? P.options[0].id : null, care: P.care ? null : 'none' };
let locked = false, drawn = false;
const ready = () => pick.option !== null && pick.care !== null;
function agreed() {
  const o = P.options.find(x => x.id === pick.option);
  if (!o) return 'Pick an option above first.';
  if (pick.care === null) return `${o.name}, ${money(o.price)}. Now pick a care plan, or "Not now".`;
  const c = P.care && P.care.plans.find(x => x.id === pick.care);
  return `${o.name}, ${money(o.price)}. ` + (o.later ? `Due at signing: ${money(o.today)}. Due at go-live: ${money(o.later)}.` : 'Due at signing.')
    + (P.care ? (c ? ` Care plan: ${money(c.amount)} ${c.every}, first charge ${P.care.first} days after signing.` : ' No care plan.') : '');
}
function paint() {
  $$('[data-pick]').forEach(b => { const [k, v] = b.dataset.pick.split(':'); b.setAttribute('aria-pressed', pick[k] === v); });
  $('#agreed').textContent = agreed();
}
$$('[data-pick]').forEach(b => b.addEventListener('click', () => { if (locked) return; const [k, v] = b.dataset.pick.split(':'); pick[k] = v; paint(); }));
paint();

// signature
const pad = $('#pad'), pen = pad.getContext('2d'); let down = false;
function fitPad() { const r = pad.getBoundingClientRect(), d = Math.max(2, devicePixelRatio || 1); pad.width = r.width * d; pad.height = r.height * d; pen.setTransform(d, 0, 0, d, 0, 0); pen.lineWidth = 2.4; pen.lineCap = pen.lineJoin = 'round'; pen.strokeStyle = '#111214'; }
function clearPad() { if (locked) return; fitPad(); drawn = false; $('.hint').hidden = false; }
fitPad();
let padWidth = innerWidth; addEventListener('resize', () => { if (innerWidth !== padWidth && !locked) { padWidth = innerWidth; clearPad(); } });
const at = e => { const r = pad.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
pad.addEventListener('pointerdown', e => { if (locked) return; down = true; pad.setPointerCapture(e.pointerId); pen.beginPath(); pen.moveTo(...at(e)); $('.hint').hidden = true; });
pad.addEventListener('pointermove', e => { if (down) { pen.lineTo(...at(e)); pen.stroke(); drawn = true; } });
['pointerup', 'pointercancel'].forEach(t => pad.addEventListener(t, () => { down = false; if (!drawn) $('.hint').hidden = false; }));
$('#clear').addEventListener('click', clearPad);

// signed PDF: 1 picture per section, cut only between blocks
const load = (src, integrity) => new Promise((ok, no) => { const s = document.createElement('script'); Object.assign(s, { src, integrity, crossOrigin: 'anonymous', onload: ok, onerror: () => no(new Error('the PDF tool did not load')) }); document.head.append(s); });
async function makePDF() {
  const cdn = 'https://cdnjs.cloudflare.com/ajax/libs/';
  if (!window.html2canvas) await load(cdn + 'html2canvas/1.4.1/html2canvas.min.js', 'sha384-ZZ1pncU3bQe8y31yfZdMFdSpttDoPmOZg2wguVK9almUodir1PghgT0eY7Mrty8H');
  if (!window.jspdf) await load(cdn + 'jspdf/2.5.1/jspdf.umd.min.js', 'sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk');
  await Promise.all([...document.fonts].map(f => f.load().catch(() => {}))); await document.fonts.ready;
  const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }), W = 210, H = 297, M = 16, tint = () => { pdf.setFillColor(P.bg); pdf.rect(0, 0, W, H, 'F'); };
  let y = M;
  const sections = $$('#page > section');
  for (const [n, sec] of sections.entries()) {
    let cuts = [], full = 1;
    const shot = await html2canvas(sec, { scale: 2, backgroundColor: n ? P.bg : null, logging: false, windowWidth: 900, scrollX: 0, scrollY: 0, onclone: (doc, el) => {
      doc.documentElement.classList.add('pdf');
      const top = el.getBoundingClientRect().top; full = el.getBoundingClientRect().height;
      cuts = [...el.querySelectorAll('[data-block]')].map(b => { const r = b.getBoundingClientRect(); return [r.top - top, r.bottom - top]; }).filter(b => b[1] - b[0] > 1);
    } });
    if (!n) { const k = Math.min(H / (shot.height / shot.width * W), 1); pdf.setFillColor(P.strong); pdf.rect(0, 0, W, H, 'F'); pdf.addImage(shot.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, W * k, shot.height / shot.width * W * k); pdf.addPage(); tint(); continue; }
    const px = shot.height / full, mm = W / shot.width;                    // canvas pixels per page pixel, mm per canvas pixel
    const rows = []; cuts.sort((a, b) => a[0] - b[0]).forEach(b => { const l = rows[rows.length - 1]; if (l && b[0] < l[1] - 1) l[1] = Math.max(l[1], b[1]); else rows.push([...b]); });
    const tall = rows.map(r => (r[1] - r[0]) * px * mm);
    if (n > 1 && y > M) y += 12;
    rows.forEach((r, i) => {
      const need = tall[i] + (i === 0 && rows[1] ? (tall[0] + tall[1] + 8 < H - 2 * M ? tall[1] : 60) + 8 : 0);  // a heading stays with what follows
      if (y + need > H - M && y > M) { pdf.addPage(); tint(); y = M; }
      const a = Math.max(0, Math.floor((r[0] - 4) * px)), h = Math.min(shot.height - a, Math.ceil((r[1] - r[0] + 8) * px)), part = document.createElement('canvas');
      part.width = shot.width; part.height = h; part.getContext('2d').drawImage(shot, 0, a, shot.width, h, 0, 0, shot.width, h);
      const k = Math.min(1, (H - 2 * M) / (h * mm));
      pdf.addImage(part.toDataURL('image/jpeg', .9), 'JPEG', W * (1 - k) / 2, y, W * k, h * mm * k); y += h * mm * k + 5;
    });
  }
  const total = pdf.getNumberOfPages();
  for (let i = 2; i <= total; i++) { pdf.setPage(i); pdf.setFontSize(8); pdf.setTextColor('#777777'); pdf.text(P.agency, M, H - 7); pdf.text(`${i} / ${total}`, W - M, H - 7, { align: 'right' }); }
  return pdf;
}

// No server: the signed PDF is the record. The client downloads it and emails it.
$('#sign').addEventListener('click', async () => {
  const btn = $('#sign'), say = $('#say'), name = $('#name'), ok = $('#ok'), label = btn.textContent, stop = (t, el) => { say.textContent = t; if (el) el.focus(); };
  if (!ready()) return stop(agreed());
  if (!drawn) return stop('Please draw your signature.');
  if (name.value.trim().length < 3) return stop('Please enter your full name.', name);
  if (!ok.checked) return stop('Please tick the box to agree.', ok);
  btn.disabled = locked = true; btn.textContent = 'One moment...'; say.textContent = 'Making your signed copy...';
  const day = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  $('#signed').textContent = `Signed electronically by ${name.value.trim()} on ${day}. "${$('#consent').textContent}"`; $('#day').textContent = day;
  try { (await makePDF()).save(document.title.replace(/[\\/:*?"<>|]+/g, '-') + ' - signed.pdf'); }
  catch (err) { locked = btn.disabled = false; btn.textContent = label; $('#signed').textContent = $('#day').textContent = ''; return stop(`The PDF could not be made (${err.message}). Nothing is signed yet. Please try again.`); }
  name.disabled = ok.disabled = true; btn.textContent = 'Signed'; dispatchEvent(new Event('proposal:signed'));
  const link = P.pay[pick.option + '|' + pick.care];
  say.textContent = `Your signed PDF is in your downloads. Please email it to ${P.email}.` + (link ? '' : ` ${P.provider} sends you the payment details next.`);
  if (link) { const a = document.createElement('a'); a.className = 'act'; a.href = link; a.textContent = 'Continue to payment'; say.after(a); }
});
