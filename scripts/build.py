#!/usr/bin/env python3
"""Build 1 proposal page. Needs Python 3.9+ and nothing else.

    python3 scripts/build.py <folder>/proposal.json [--brand brand.json] [--look press]

brand.json    = you: name, logo, colour, font, signature and the look (the same for every proposal)
look          = 1 folder in templates/looks: layout, cover art, motion. It works with any brand colour
proposal.json = 1 client: the words, the options, the prices
Output        = <folder>/site/index.html plus its font. Upload the site folder to any static host.
"""
import argparse, base64, colorsys, datetime, html, json, mimetypes, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
LOOKS = ROOT / "templates/looks"
SYM = {"USD": "$", "EUR": "€", "GBP": "£", "CAD": "CA$", "AUD": "A$"}
e = lambda t: html.escape(str(t), quote=False)
js = lambda v: json.dumps(v, ensure_ascii=False).replace("</", "<\\/")


def stop(msg):
    sys.exit("STOP: " + msg)


# ---------- brand ----------
def rgb(h):
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", h or ""):
        stop(f"colour {h!r} must look like #1f5eff")
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


hexa = lambda c: "#%02x%02x%02x" % tuple(round(x) for x in c)
mix = lambda a, b, k: tuple(x + (y - x) * k for x, y in zip(a, b))
trip = lambda c: ",".join(str(round(x)) for x in c)
BLACK, WHITE = (0, 0, 0), (255, 255, 255)


def lum(c):
    f = [(x / 255) / 12.92 if x / 255 <= .03928 else ((x / 255 + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]


def contrast(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + .05) / (y + .05)


def turn(c, deg, sat, light):                   # a partner colour for the accent, for looks that use 3 colours
    h, _, s = colorsys.rgb_to_hls(*(x / 255 for x in c))
    return tuple(x * 255 for x in colorsys.hls_to_rgb((h + deg / 360) % 1, light, min(s, sat)))


def load_look(name):
    d = LOOKS / name
    if not (d / "look.json").is_file():
        stop(f"unknown look {name!r}. Possible: {', '.join(sorted(x.parent.name for x in LOOKS.glob('*/look.json')))}")
    part = lambda f: (d / f).read_text("utf-8").strip() if (d / f).is_file() else ""
    return {**json.loads(part("look.json")), "id": name, "dir": d, "css": part("look.css"), "art": part("art.html"), "js": part("look.js"), "extra": part("extra.html")}


def colours(b, look):
    own, base = {} if b.get("sample") else {k: v for k, v in b.get("colors", {}).items() if v}, look["colors"]
    dark = look.get("dark", False)
    if dark == "auto":                          # the look mirror follows the website: light or dark
        dark, auto = lum(rgb(own.get("background") or base["background"])) < .2, True
    else:
        auto = False
    c = {**base, **own} if auto or not dark else {**base, **own, "background": base["background"], "text": base["text"]}
    acc, bg, text = rgb(c.get("accent")), rgb(c["background"]), rgb(c["text"])
    if not dark and lum(bg) < .75:
        stop("the page background must be light. Put the dark brand colour in colors.accent, or pick the look mirror or contour: they can be dark.")
    if contrast(text, bg) < 7:
        stop("colors.text is hard to read on colors.background")
    while dark and contrast(acc, bg) < 3:       # a very dark brand colour would vanish on a dark page
        acc = mix(acc, WHITE, .06)
    pop = acc                                   # the accent on black
    while contrast(pop, (21, 22, 26)) < 4.8:
        pop = mix(pop, WHITE, .06)
    bright = contrast(acc, (17, 18, 20)) >= 9   # lime or yellow turns muddy when it gets darker, so it stays pure
    strong = acc if bright or auto else mix(acc, BLACK, .1)
    on = WHITE if contrast(WHITE, strong) >= 3 else (17, 18, 20)
    ink = acc                                   # the accent as small text: darken it until it is readable
    while contrast(ink, bg) < 4.8:
        ink = mix(ink, WHITE if dark else BLACK, .06)
    mute = mix(text, bg, .25)
    while contrast(mute, bg) > 5.2:
        mute = mix(mute, bg, .04)
    partner = "accent" not in own                # the partner colours of the look fit its own accent only
    second = rgb(c["second"]) if c.get("second") and (partner or own.get("second")) else turn(acc, 40, .9, .68)
    third = rgb(c["third"]) if c.get("third") and (partner or own.get("third")) else turn(acc, 215, .6, .3)
    over = lambda x: hexa(WHITE if contrast(WHITE, x) >= 4.5 else (17, 18, 20))
    return {"C_ACCENT": hexa(acc), "C_RGB": trip(acc), "C_STRONG": hexa(strong), "C_DEEP": hexa(mix(acc, BLACK, .06 if bright else .24)), "C_DIM": hexa(mix(acc, BLACK, .04 if bright else .2)), "C_LIGHT": hexa(mix(acc, WHITE, .12)),
            "C_SECOND": hexa(second), "C_THIRD": hexa(third), "C_ON_SECOND": over(second), "C_ON_THIRD": over(third), "C_INK": hexa(ink), "C_TINT": hexa(mix(acc, bg, .86)), "C_SOFT": hexa(mix(acc, WHITE, .42)), "C_POP": hexa(pop), "C_MUTE": hexa(mute),
            "C_ON": hexa(on), "C_ON_RGB": trip(on), "C_BG": hexa(bg), "C_CARD": hexa(mix(bg, WHITE, .06)) if dark else "#ffffff", "C_TEXT": hexa(text), "C_SHADE": "255,255,255" if dark else "0,0,0"}


def site_css(b, t, here):
    """The look mirror: ground, buttons, corners and type of the user's own website (brand.json, block "site")."""
    s, bg, text = b.get("site", {}), rgb(t["C_BG"]), rgb(t["C_TEXT"])
    col = lambda k, d: rgb(s[k]) if s.get(k) else d
    num = lambda k, d, lo, hi: min(hi, max(lo, float(s.get(k, d))))
    on = lambda c, k=None: rgb(s[k]) if k and s.get(k) and contrast(rgb(s[k]), c) >= 4.5 else max((WHITE, (17, 18, 20)), key=lambda x: contrast(x, c))
    cover, btn, panel = col("cover", bg), col("button", text), col("panel", mix(bg, text, .04))
    feat = col("feature", btn)
    stage = hexa(col("stage", panel))
    if s.get("picture"):
        stage = f'url({data_uri(here / s["picture"])}) center/cover'
    elif s.get("pattern") == "dots":
        stage = f'radial-gradient({hexa(mix(rgb(stage), text, .16))} 1px,transparent 1.5px) 0 0/14px 14px,{stage}'
    v = {"cover": hexa(cover), "cover-on": hexa(on(cover)), "panel": hexa(panel), "hair": hexa(col("line", mix(bg, text, .11))), "btn": hexa(btn), "btn-on": hexa(on(btn, "button_text")), "feat": hexa(feat), "feat-on": hexa(on(feat)),
         "stage": stage, "r": f'{num("radius", 14, 0, 40):g}px', "br": f'{num("button_radius", 99, 0, 99):g}px', "hw": f'{num("heading_weight", 600, 200, 900):g}', "ht": f'{num("heading_tracking", -.03, -.07, .05):g}em',
         "strong": hexa(btn if contrast(btn, bg) >= 1.8 else text)}
    return ":root{" + "".join(f"--{k}:{x};" for k, x in v.items()) + "}", "left" if s.get("align") == "left" else "center"


def data_uri(p):
    if not p.is_file():
        stop(f"file not found: {p}")
    raw = p.read_bytes()
    if p.suffix.lower() == ".svg":              # the PDF tool needs a size on the svg itself
        s = raw.decode("utf-8"); tag = re.search(r"<svg\b[^>]*>", s); box = tag and re.search(r'viewBox="[\d.-]+[ ,]+[\d.-]+[ ,]+([\d.]+)[ ,]+([\d.]+)"', tag[0])
        if box and not re.search(r'\swidth="[\d.]+(px)?"', tag[0]):
            clean = re.sub(r'\s(width|height)="[^"]*"', "", tag[0])
            raw = s.replace(tag[0], clean[:4] + f' width="{box[1]}" height="{box[2]}"' + clean[4:], 1).encode()
    return f"data:{mimetypes.guess_type(p.name)[0] or 'application/octet-stream'};base64," + base64.b64encode(raw).decode()


def look_font(look, assets):
    css, names = "", []
    for x in look["fonts"]:                     # name, file, weights, and "italic" when the file is the italic cut
        shutil.copy(look["dir"] / x[1], assets)
        css += f'@font-face{{font-family:"{x[0]}";src:url("assets/{pathlib.Path(x[1]).name}") format("woff2");font-weight:{x[2]};font-style:{x[3] if len(x) > 3 else "normal"};{"font-stretch:75% 125%;" if look.get("stretch") else ""}font-display:swap}}'
        names += [x[0]] if x[0] not in names else []
    fall = lambda n: f'"{n}",{"Georgia,serif" if n in look.get("serif", []) else "system-ui,sans-serif"}'
    return fall(names[0]), fall(names[-1]), css


def brand_tokens(b, here, assets, look):
    for k in ("agency", "provider", "email"):
        if not b.get(k):
            stop(f"brand.json: {k} is empty")
    t = colours(b, look)
    logo = f'<img class="logo" src="{data_uri(here / b["logo"])}" alt="{html.escape(b["agency"])}">' if b.get("logo") else f'<div class="word">{e(b["agency"])}</div>'
    f = b.get("font", {})
    if f.get("files"):                          # [["Name", "file.woff2", "400"], ...]: the first one is the body font
        css = ""
        for n, file, weight in f["files"]:
            if not (here / file).is_file():
                stop(f"font file not found: {here / file}")
            shutil.copy(here / file, assets / pathlib.Path(file).name)
            css += f'@font-face{{font-family:"{n}";src:url("assets/{pathlib.Path(file).name}");font-weight:{weight};font-display:swap}}'
        name = f["files"][0][0]
    elif f.get("file"):
        src = here / f["file"]
        if not src.is_file():
            stop(f"font file not found: {src}")
        shutil.copy(src, assets / src.name)
        name, css = f.get("name", "Brand"), f'@font-face{{font-family:"{f.get("name", "Brand")}";src:url("assets/{src.name}");font-weight:100 900;font-display:swap}}'
    elif f.get("css_url"):
        name, css = f.get("name") or stop("brand.json: font.name is needed with font.css_url"), f'@import url("{f["css_url"]}");'
    own_font = bool(f.get("files") or f.get("file") or f.get("css_url"))
    if own_font:
        body = f'"{name}",system-ui,sans-serif'; heads = f'"{f["heading_name"]}",{body}' if f.get("heading_name") else body
    else:
        heads, body, css = look_font(look, assets)
    sig = f'<img src="{data_uri(here / b["signature"])}" alt="Signature of {html.escape(b["provider"])}">' if b.get("signature") else f'<span>{e(b["provider"])}</span>'
    mirror = look.get("dark") == "auto"
    site, align = site_css(b, t, here) if mirror else ("", "left")
    if mirror:
        t["C_STRONG"] = re.search(r"--strong:(#\w+)", site)[1]
    track = "h1,h2,.letter,.splash b,.pick em{letter-spacing:-.025em!important}" if own_font and not mirror else ""   # the tight spacing of a look fits its own font only
    return {**t, "SITE_CSS": site, "ALIGN": align, "TRACK_CSS": track, "FONT_CSS": css, "FONT_HEAD": heads, "FONT_BODY": body, "LOGO": logo,
            "SPLASH_LOGO": logo if b.get("logo") else "", "PROVIDER": e(b["provider"]), "AGENCY": e(b["agency"]), "PROVIDER_SIG": sig}


# ---------- money: every price on the page comes from here ----------
def plan(p):
    share = p.get("deposit", 1)
    if not 0 < share <= 1:
        stop("deposit must be above 0 and at most 1 (1 = all at signing, 0.5 = half)")
    opts = []
    for o in p["options"]:
        if not isinstance(o.get("price"), (int, float)) or o["price"] <= 0:
            stop(f"option {o.get('name')!r} has no price. Ask the user, never invent one.")
        c = round(o["price"] * 100); now = round(c * share)
        opts.append({"id": o["id"], "name": o["name"], "price": c / 100, "today": now / 100, "later": (c - now) / 100})
    care, m = None, p.get("maintenance")
    if m and p["mode"] == "sign":
        care = {"first": p["build_days"] + m.get("free_days", 30), "plans": [{"id": "monthly", "name": "Monthly", "amount": m["monthly"], "every": "per month", "count": 1}]}
        if m.get("quarterly"):
            care["plans"].append({"id": "quarterly", "name": "Every 3 months", "amount": m["quarterly"], "every": "every 3 months", "count": 3})
    return opts, care


def cash(n, cur):
    return SYM.get(cur, cur + " ") + (f"{n:,.0f}" if float(n).is_integer() else f"{n:,.2f}")


# ---------- page parts ----------
def head(pair):
    return f'{e(pair[0])} <span class="quiet">{e(pair[1])}</span>'


def when(p):
    d, at = p.get("deposit", 1), "signing" if p["mode"] == "sign" else "kickoff"
    return f"Paid in full at {at}." if d == 1 else (f"Half at {at}, half at go-live." if d == .5 else f"{d:.0%} at {at}, {1 - d:.0%} at go-live.")


def option(p, i, o, sign):
    raw, plus = p["options"][i], i > 0 and p["options"][i].get("adds", True)
    title = f'Everything in {e(p["options"][i - 1]["name"])}, plus' if plus else "What you get"
    inner = (f'<strong>{e(o["name"])}</strong><em>{cash(o["price"], p["currency"])}</em><span class="soft">{e(when(p))}</span><span class="sum">{e(raw["result"])}</span>'
             f'<ul{" class=plus" if plus else ""}><b>{title}</b>' + "".join(f"<li>{e(x)}</li>" for x in raw["includes"]) + "</ul>")
    return (f'<button type="button" class="pick" data-pick="option:{e(o["id"])}" aria-pressed="false">{inner}<span class="go" data-off="Choose {html.escape(o["name"])}" data-on="Selected"></span></button>'
            if sign else f'<div class="pick">{inner}</div>')


def invest(p, opts, care, sign):
    out = ['<div class="picks" data-block>' + "".join(option(p, i, o, sign) for i, o in enumerate(opts)) + "</div>"]
    if care:
        m, free = p["maintenance"], p["maintenance"].get("free_days", 30)
        out.append(f'<div class="care" data-block><h3>{e(m.get("title", "After go-live"))}</h3><p class="soft">{e(m["why"])}</p><ul>' + "".join(f"<li>{e(x)}</li>" for x in m["includes"]) + '</ul><div class="picks">')
        for q in care["plans"]:
            save = round((1 - q["amount"] / (q["count"] * care["plans"][0]["amount"])) * 100)
            out.append(f'<button type="button" class="pick" data-pick="care:{q["id"]}" aria-pressed="false"><strong>{q["name"]}</strong><em>{cash(q["amount"], p["currency"])}</em><span class="soft">{q["every"]}{f", you save {save}%" if save > 0 else ""}</span></button>')
        out.append(f'</div><button type="button" class="pick none" data-pick="care:none" aria-pressed="false">Not now</button><p class="soft" style="margin-top:14px">First charge {care["first"]} days after signing: {p["build_days"]} days to build, then {free} days free. Cancel any month.</p></div>')
    return "".join(out)


def sign_form(p, b, sig, pay):
    return (f'<p class="agreed" id="agreed" data-block></p><div class="sides" data-block><div><strong>Client</strong><small>{e(p["client"])}</small><div class="ink"><span class="hint">Sign here with your finger or mouse</span><canvas id="pad" aria-label="Signature field"></canvas></div>'
            f'<div class="under"><span id="day"></span><button type="button" class="link" id="clear">Clear</button></div></div><div><strong>Service provider</strong><small>{e(b["provider"])}, {e(b["agency"])}</small><div class="ink">{sig}</div><div class="under"><span>{e(p["date"])}</span></div></div></div>'
            '<p class="signed" id="signed" data-block></p><label class="field">Your full name<input type="text" id="name" autocomplete="name" maxlength="120"></label>'
            f'<label class="tick"><input type="checkbox" id="ok"><span id="consent">I have read this proposal and I agree to it. I may sign for {e(p["client"])}. I agree to sign electronically.</span></label>'
            f'<p class="fine">Your signed copy downloads as a PDF. Please email it to {e(b["email"])}. This page stores nothing.</p><button type="button" class="act" id="sign">{"Sign and pay" if pay else "Sign"}</button><p class="say" id="say" role="status"></p>')


ICONS = json.loads((ROOT / "templates/icons.json").read_text("utf-8"))["icons"]


def icon(row, used):
    """The icon of a card: its 3rd entry, else the icon whose words fit the title and text best. No icon twice in 1 list."""
    name = row[2] if len(row) > 2 else None
    if name and name not in ICONS:
        stop(f"unknown icon {name!r}. Possible: {', '.join(ICONS)}")
    if not name:
        title, text = (set(re.findall(r"[a-zäöüß]+", x.lower())) for x in row[:2])
        name = max((n for n in ICONS if n not in used), key=lambda n: 3 * len(title & set(ICONS[n]["words"].split())) + len(text & set(ICONS[n]["words"].split())))
    used.add(name)
    return f'<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24">{ICONS[name]["svg"]}</svg></span>'


def cards(rows, label, cls="card rise", icons=False):
    used = set()
    return "".join(f'<article class="{cls}" data-block style="--i:{i}"><small><span>{label}</span> <b>{i + 1:02d}</b></small>{icon(row, used) if icons else ""}<h3>{e(row[0])}</h3><p>{e(row[1])}</p></article>' for i, row in enumerate(rows))


NEED = ("slug mode currency client first_name project date headline letter problem fix scope timeline invest_head invest_intro options guarantee promise terms next").split()


def check(p, brand):
    miss = [k for k in NEED if not p.get(k)]
    if miss:
        stop("proposal.json misses: " + ", ".join(miss))
    if p["mode"] not in ("sign", "platform"):
        stop('mode must be "sign" or "platform"')
    for k in ("problem", "fix"):
        if len(p[k]["cards"]) != 3:
            stop(f"{k} needs exactly 3 cards")
    if not 1 <= len(p["options"]) <= 3:
        stop("use 1 to 3 options (2 works best)")
    if p.get("maintenance") and not p.get("build_days"):
        stop("maintenance needs build_days")
    raw = json.dumps([p, {k: brand.get(k) for k in ("agency", "provider", "email")}], ensure_ascii=False)
    if re.search(r"[—–]", raw):
        stop("there is a long dash in the text. Use a comma or a full stop.")
    if p["mode"] == "platform" and re.search(r"https?://|[\w.+-]+@[\w-]+\.\w+", json.dumps(p)):
        stop("a platform page (Upwork and others) must hold no link and no email address")
    return ([f"open gap: {g}" for g in re.findall(r"\[(?:ASK|TODO)[^\]]*\]", raw)] + (["proposal.json is still the sample"] if p.get("sample") else [])
            + (["brand.json is still the example brand"] if brand.get("sample") else []))


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("facts", type=pathlib.Path); a.add_argument("--brand", type=pathlib.Path, default=next(f for f in (ROOT / "my-brand/brand.json", ROOT / "brand.json") if f.is_file() or f.parent == ROOT), help="default: my-brand/brand.json, else brand.json")
    a.add_argument("--look", help="try another look without a change in brand.json"); a.add_argument("--out", type=pathlib.Path, help="default: a site folder next to proposal.json"); a = a.parse_args()
    for f in (a.facts, a.brand):
        if not f.is_file():
            stop(f"file not found: {f}")
    p, b = json.loads(a.facts.read_text("utf-8")), json.loads(a.brand.read_text("utf-8"))
    p.setdefault("date", f"{datetime.date.today():%B} {datetime.date.today().day}, {datetime.date.today().year}")
    warn, sign = check(p, b), p["mode"] == "sign"
    look = load_look(a.look or b.get("look") or "field")
    site = a.out or a.facts.resolve().parent / "site"; (site / "assets").mkdir(parents=True, exist_ok=True)
    opts, care = plan(p)
    pay = {(k if "|" in k else k + "|none"): v for k, v in (p.get("pay_links") or {}).items() if v} if sign else {}
    keys = {f'{o["id"]}|{c}' for o in opts for c in (["none"] + ([q["id"] for q in care["plans"]] if care else []))}
    if set(pay) - keys:
        stop(f"pay_links has unknown keys {sorted(set(pay) - keys)}. Possible: {sorted(keys)}")
    if any(not v.startswith("https://") for v in pay.values()):
        stop("every pay link must start with https://")
    if pay and keys - set(pay):
        warn.append(f"no pay link for: {sorted(keys - set(pay))}")
    t = brand_tokens(b, a.brand.resolve().parent, site / "assets", look)
    t.update({
        "LOOK_ID": look["id"], "LOOK_CSS": look["css"], "LOOK_JS": look["js"], "LOOK_ART": look["art"],
        "LOOK_EXTRA": look["extra"].replace("{{FIRST_NAME}}", e(p["first_name"])).replace("{{PROJECT}}", e(p["project"])),
        "TITLE": e(f'{p["project"]} | {p["client"]}'), "FIRST_NAME": e(p["first_name"]), "H1": head(p["headline"]), "PROJECT": e(p["project"]), "CLIENT": e(p["client"]), "DATE": e(p["date"]),
        "LETTER": f'<p>{e(p["first_name"])},</p>' + "".join(f"<p>{e(x)}</p>" for x in p["letter"]),
        "SCOPE_HEAD": e(p["scope"]["head"]), "SCOPE_TEXT": e(p["scope"]["text"]), "SCOPE_CARDS": cards(p["scope"]["items"], "Part", "card", look.get("icons")),
        "TIME_HEAD": head(p["timeline"]["head"]), "TIME_INTRO": e(p["timeline"]["intro"]), "TIME_TOTAL": e(p["timeline"]["total"]),
        "TIME_STEPS": "".join(f"<li><div><h3>{e(x)}</h3><span>{e(y)}</span></div><p>{e(z)}</p></li>" for x, y, z in p["timeline"]["steps"]),
        "INVEST_HEAD": head(p["invest_head"]), "INVEST_INTRO": e(p["invest_intro"]), "INVEST": invest(p, opts, care, sign),
        "GUARANTEE_TITLE": e(p["guarantee"]["title"]), "GUARANTEE_TEXT": e(p["guarantee"]["text"]), "PROMISE": e(p["promise"]),
        "TERMS": "".join(f'<div class="rise" data-block><span class="num">{i:02d}</span><h3>{e(x)}</h3><p>{e(y)}</p></div>' for i, (x, y) in enumerate(p["terms"], 1)),
        "NEXT": "".join(f'<p class="lead">{e(x)}</p>' for x in p["next"]),
        "SIGN": sign_form(p, b, t.pop("PROVIDER_SIG"), pay) if sign else "", "SIGN_JS": (ROOT / "templates/sign.js").read_text("utf-8") if sign else "",
        "CONFIG": js({"bg": t["C_BG"], "strong": t["C_STRONG"], "currency": p["currency"], "options": opts, "care": care, "pay": pay, "agency": b["agency"], "provider": b["provider"], "email": b["email"]} if sign else {})})
    for k in ("problem", "fix"):
        q, K = p[k], k.upper()
        t[f"{K}_HEAD"], t[f"{K}_INTRO"], t[f"{K}_CLOSE"], t[f"{K}_CARDS"] = head(q["head"]), e(q["intro"]), e(q.get("close", "")), cards(q["cards"], "Problem" if k == "problem" else "Solution", icons=look.get("icons"))
    s = re.sub(r"\{\{([A-Z0-9_]+)\}\}", lambda m: t[m[1]], (ROOT / "templates/page.html").read_text("utf-8"))
    (site / "index.html").write_text(s, "utf-8")
    print("built", site / "index.html")
    for w in warn:
        print("CHECK BEFORE SENDING:", w)


if __name__ == "__main__":
    main()
