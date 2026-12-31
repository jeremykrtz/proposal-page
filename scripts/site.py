#!/usr/bin/env python3
"""Read the branding of your own website and write my-brand/brand.json for the look "mirror".

    pip install playwright && playwright install chromium        (1 time)
    python3 scripts/site.py https://your-site.com --name "Your Studio" --signer "Your Name" --email you@your-site.com

It measures the live page: ground, text, buttons, corners, headline type, logo, font files. It saves 2 screenshots.
Then compare: open my-brand/website.png next to the built page and correct brand.json by hand where it is wrong.
"""
import argparse, collections, json, pathlib, re, sys
from urllib.parse import urljoin, urlparse

ROOT = pathlib.Path(__file__).resolve().parents[1]
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36"

MEASURE = r"""() => {
const cx = Object.assign(document.createElement('canvas'), {width: 1, height: 1}).getContext('2d', {willReadFrequently: true});
const px = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; };
const hex = c => '#' + px(c).slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('');
const solid = c => px(c)[3] > 200, sat = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return (Math.max(...v) - Math.min(...v)) / 255; };
const cs = e => getComputedStyle(e), box = e => e.getBoundingClientRect(), W = innerWidth, H = innerHeight;
const banner = e => e.closest('[class*=cookie i],[id*=cookie i],[class*=consent i],[id*=consent i],[role=dialog],dialog,[aria-modal=true]');
const seen = e => { const r = box(e), s = cs(e); return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && +s.opacity > .3 && !banner(e); };
const ground = e => { for (; e; e = e.parentElement) if (solid(cs(e).backgroundColor)) return hex(cs(e).backgroundColor); return '#ffffff'; };
const all = [...document.querySelectorAll('body *')];
const text = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
const top = [...document.querySelectorAll('h1,h2')].filter(e => seen(e) && box(e).top < H).sort((a, b) => parseFloat(cs(b).fontSize) - parseFloat(cs(a).fontSize))[0] || all.filter(e => text(e) && seen(e) && box(e).top < H).sort((a, b) => parseFloat(cs(b).fontSize) - parseFloat(cs(a).fontSize))[0];
const hs = cs(top), range = document.createRange(); range.selectNodeContents(top); const tr = range.getBoundingClientRect();
const bg = ground(top);
const fam = s => s.fontFamily.split(',')[0].replace(/["']/g, '').trim();
const body = all.filter(e => text(e) && seen(e) && ['P', 'SPAN', 'LI', 'DIV'].includes(e.tagName) && parseFloat(cs(e).fontSize) >= 14 && parseFloat(cs(e).fontSize) <= 21 && e.textContent.trim().length > 40)[0];
const buttons = [...document.querySelectorAll('a,button,[role=button],input[type=submit]')].filter(e => { const r = box(e), t = (e.innerText || e.value || '').trim(); return seen(e) && r.top < H * 1.2 && r.height >= 28 && r.height <= 76 && r.width >= 56 && r.width <= 340 && t.length > 1 && t.length < 32 && solid(cs(e).backgroundColor) && hex(cs(e).backgroundColor) !== ground(e.parentElement); })
  .map(e => { const s = cs(e), r = box(e), b = hex(s.backgroundColor); return { label: (e.innerText || e.value).trim().replace(/\s+/g, ' '), color: b, text: hex(s.color), radius: (parseFloat(s.borderTopLeftRadius) || 0) >= r.height / 2 - 1 ? 99 : Math.round(parseFloat(s.borderTopLeftRadius) || 0), saturation: +sat(b).toFixed(2), y: Math.round(r.top), dist: Math.abs(r.top - tr.bottom) }; });
const panels = all.filter(e => { const r = box(e), s = cs(e); return r.width > 220 && r.width < W * .97 && r.height > 120 && seen(e) && parseFloat(s.borderTopLeftRadius) >= 3 && parseFloat(s.borderTopLeftRadius) < 60 && (solid(s.backgroundColor) || parseFloat(s.borderTopWidth) > 0); })
  .slice(0, 60).map(e => { const s = cs(e); return { bg: solid(s.backgroundColor) ? hex(s.backgroundColor) : null, line: parseFloat(s.borderTopWidth) > 0 && px(s.borderTopColor)[3] > 0 ? s.borderTopColor : null, radius: Math.round(parseFloat(s.borderTopLeftRadius)) }; });
const mixed = c => { const [r, g, b, a] = px(c), q = [1, 3, 5].map(i => parseInt(bg.slice(i, i + 2), 16)), k = a / 255; return '#' + [r, g, b].map((v, i) => Math.round(v * k + q[i] * (1 - k)).toString(16).padStart(2, '0')).join(''); };
const vars = {}; for (const n of [...document.styleSheets].flatMap(x => { try { return [...x.cssRules]; } catch { return []; } }).flatMap(r => r.style ? [...r.style] : [])) if (/^--/.test(n) && /brand|accent|primary/i.test(n)) { const v = cs(document.documentElement).getPropertyValue(n).trim(); if (v && CSS.supports('color', v)) vars[n] = hex(v); }
const marks = [...document.querySelectorAll('header a svg,nav a svg,header svg,nav svg,a[href="/"] svg,a[href="/"] img,header img,nav img')].filter(e => { const r = box(e); return seen(e) && r.top < 140 && r.width >= 18 && r.width < 280 && r.height >= 12 && r.height < 90; })
  .map(e => { const a = e.closest('a'), h = a ? a.getAttribute('href') || '' : '', r = box(e); return { e, score: (/^(\/|\/[a-z]{2}(-[a-z]{2})?\/?|https?:\/\/[^/]+\/?)$/i.test(h) ? 4 : 0) + (/logo|home/i.test((a && a.outerHTML.slice(0, 400)) + e.outerHTML.slice(0, 300)) ? 2 : 0) + (r.width / r.height > 2 ? 1 : 0) + (r.width > 24 ? 1 : 0) }; }).sort((a, b) => b.score - a.score);
let logo = null;
if (marks[0]) { const e = marks[0].e;
  if (e.tagName === 'IMG') logo = { src: e.currentSrc || e.src };
  else { const c = e.cloneNode(true), a = [e, ...e.querySelectorAll('*')], b = [c, ...c.querySelectorAll('*')];
    a.forEach((n, i) => { const s = cs(n); for (const k of ['fill', 'stroke']) if (s[k] && s[k] !== 'none' && !s[k].startsWith('url')) b[i].setAttribute(k, px(s[k])[3] ? hex(s[k]) : 'none'); b[i].removeAttribute('class'); b[i].removeAttribute('style'); });
    c.querySelectorAll('use').forEach(u => { const t = document.querySelector(u.getAttribute('href') || u.getAttribute('xlink:href')); if (t) u.replaceWith(...[...t.cloneNode(true).childNodes]); });
    const r = box(e); if (!c.getAttribute('viewBox')) c.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); logo = { svg: new XMLSerializer().serializeToString(c), ground: ground(e) }; } }
return { title: document.title, headline: top.innerText.replace(/\s+/g, ' ').slice(0, 90), background: bg, text: hex(hs.color), heading: { font: fam(hs), weight: +hs.fontWeight, tracking: +((parseFloat(hs.letterSpacing) || 0) / parseFloat(hs.fontSize)).toFixed(3) }, body_font: fam(cs(body || document.body)),
  align: Math.abs((tr.left + tr.right) / 2 - W / 2) < W * .06 && tr.left > W * .08 ? 'center' : 'left', buttons, panels: panels.map(p => ({ ...p, line: p.line && mixed(p.line) })), vars, logo, faces: [...document.fonts].filter(f => f.status === 'loaded').map(f => [f.family.replace(/["']/g, ''), f.weight, f.style]) };
}"""


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("url"); a.add_argument("--name", required=True); a.add_argument("--signer", required=True); a.add_argument("--email", required=True)
    a.add_argument("--out", type=pathlib.Path, default=ROOT / "my-brand"); a = a.parse_args()
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("STOP: Playwright is missing. Run: pip install playwright && playwright install chromium\nOr read the values by hand, see SKILL.md step 1.")
    url = a.url if "://" in a.url else "https://" + a.url
    a.out.mkdir(parents=True, exist_ok=True)
    css, fonts = {}, {}

    def keep(r):
        try:
            kind = r.headers.get("content-type", "")
            if "text/css" in kind:
                css[r.url] = r.text()
            elif r.request.resource_type == "font":
                fonts[r.url.split("?")[0]] = r.body()
        except Exception:
            pass

    with sync_playwright() as p:
        b = p.chromium.launch()
        g = b.new_page(viewport={"width": 1440, "height": 900}, user_agent=UA)
        g.on("response", keep)
        g.goto(url, wait_until="domcontentloaded", timeout=40000)
        g.wait_for_timeout(4500)
        m = g.evaluate(MEASURE)
        css["page"] = "\n".join(g.locator("style").all_text_contents())
        g.add_style_tag(content="[class*=cookie i],[id*=cookie i],[class*=consent i],[id*=consent i],[role=dialog],[aria-modal=true]{display:none!important}")
        g.screenshot(path=a.out / "website.png")
        g.mouse.wheel(0, 1000); g.wait_for_timeout(1200)
        g.screenshot(path=a.out / "website-2.png")
        final = g.url
        logo = ""
        if m["logo"] and m["logo"].get("svg"):
            logo = "logo.svg"; (a.out / logo).write_text(m["logo"]["svg"], "utf-8")
        elif m["logo"]:
            r = g.request.get(m["logo"]["src"]); ext = {"image/svg+xml": "svg", "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp"}.get(r.headers.get("content-type", "").split(";")[0], "png")
            logo = f"logo.{ext}"; (a.out / logo).write_bytes(r.body())
        b.close()

    faces = []                                          # [family, url, weight] from every @font-face rule
    for src, t in css.items():
        for f in re.findall(r"@font-face\s*\{([^}]*)\}", t):
            n, u = re.search(r"font-family:\s*[\"']?([^;\"']+)", f), re.findall(r"url\([\"']?([^\"')]+)[\"']?\)", f)
            w = re.search(r"font-weight:\s*([^;]+)", f)
            if n and u and "italic" not in f:
                faces += [[n[1].strip(), urljoin(final if src == "page" else src, x).split("?")[0], w[1].strip() if w else "400"] for x in u]
    files, note = [], ""
    for fam in dict.fromkeys([m["body_font"], m["heading"]["font"]]):
        for i, (n, u, w) in enumerate(x for x in faces if x[0] == fam and x[1] in fonts):
            name = re.sub(r"[^\w.-]", "-", f"{fam}-{i}{pathlib.Path(urlparse(u).path).suffix}")
            (a.out / name).write_bytes(fonts[u]); files.append([fam, name, {"normal": "400", "bold": "700"}.get(w, w)])
        if not any(x[0] == fam for x in files):
            note += f"\n- No file found for the font {fam}. Use the closest free font (font.css_url), or a file you may use."

    dark = sum(int(m["background"][i:i + 2], 16) for i in (1, 3, 5)) < 200
    btn = sorted(m["buttons"], key=lambda x: (x["dist"] > 420, -x["saturation"] if x["saturation"] > .25 else 0, x["dist"]))
    first = btn[0] if btn else {"color": m["text"], "text": m["background"], "radius": 99, "label": "none found", "saturation": 0}
    loud = [x["color"] for x in m["buttons"] if x["saturation"] > .25] + [v for v in m["vars"].values() if max(int(v[i:i + 2], 16) for i in (1, 3, 5)) - min(int(v[i:i + 2], 16) for i in (1, 3, 5)) > 64]
    most = lambda v: collections.Counter(v).most_common(1)[0][0] if v else None
    far = lambda x, y: max(abs(int(x[i:i + 2], 16) - int(y[i:i + 2], 16)) for i in (1, 3, 5))
    panel = most([x["bg"] for x in m["panels"] if x["bg"] and 5 <= far(x["bg"], m["background"]) < 60 and x["bg"] != first["color"]])
    brand = {
        "agency": a.name, "provider": a.signer, "email": a.email, "logo": logo, "signature": "", "look": "mirror",
        "colors": {"accent": loud[0] if loud else m["text"], "background": m["background"], "text": m["text"]},
        "font": {"files": files, "heading_name": m["heading"]["font"]} if files else {},
        "site": {k: v for k, v in {
            "align": m["align"], "button": first["color"], "button_text": first["text"], "button_radius": first["radius"],
            "radius": most([x["radius"] for x in m["panels"]]) or 12, "panel": panel, "line": most([x["line"] for x in m["panels"] if x["line"]]),
            "feature": first["color"] if first["saturation"] > .25 else (panel if dark else m["text"]),
            "heading_weight": m["heading"]["weight"], "heading_tracking": m["heading"]["tracking"]}.items() if v is not None}}
    (a.out / "brand.json").write_text(json.dumps(brand, indent=2, ensure_ascii=False) + "\n", "utf-8")
    print(f"read {final}\nheadline: {m['headline']}\nwrote {a.out / 'brand.json'}\n" + json.dumps({k: brand[k] for k in ("colors", "font", "site", "logo")}, indent=1))
    print("\nother buttons:", [(x["label"], x["color"], x["text"], x["radius"]) for x in btn[:6]])
    print("other panels:", collections.Counter((x["bg"], x["line"], x["radius"]) for x in m["panels"]).most_common(5))
    print("brand variables in the CSS:", dict(list(m["vars"].items())[:12]))
    print(f"\nCHECK:\n- Look at website.png and website-2.png. Correct brand.json where a value is wrong.\n- Website fonts: use the files only when your licence covers this page.{note}")


if __name__ == "__main__":
    main()
