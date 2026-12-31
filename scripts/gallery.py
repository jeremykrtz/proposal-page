#!/usr/bin/env python3
"""Build the public pages in docs/: the 3D gallery (index.html), the ready looks (looks/index.html), 1 example page for each look, and the animated example (example/).

    python3 scripts/gallery.py

You need this only when you change a look or add your own. A new look = 1 new folder in templates/looks.
"""
import html, json, pathlib, re, shutil, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
LOOKS, DOCS = ROOT / "templates/looks", ROOT / "docs"
REPO, SITE = "https://github.com/jeremykrtz/proposal-page", "https://jeremykrtz.github.io/proposal-page/"
ORDER = ["field", "press", "garden", "poster", "ticket", "contour", "folder", "grid"]
SWATCHES = ["#1f5eff", "#e8112d", "#0f7b5f", "#6a3df0", "#ff7a00", "#e64980", "#16181d"]

ids = [x for x in ORDER if (LOOKS / x / "look.json").is_file()] + sorted(p.parent.name for p in LOOKS.glob("*/look.json") if p.parent.name not in ORDER)
ids = [i for i in ids if json.loads((LOOKS / i / "look.json").read_text("utf-8")).get("gallery", True)]
cards = []
for i in ids:
    look, out = json.loads((LOOKS / i / "look.json").read_text("utf-8")), DOCS / "looks" / i
    run = subprocess.run([sys.executable, str(ROOT / "scripts/build.py"), str(LOOKS / i / "sample.json"), "--look", i, "--out", str(out)], capture_output=True, text=True)
    if run.returncode:
        sys.exit(run.stderr or run.stdout)
    page = out / "index.html"
    page.write_text(page.read_text("utf-8").replace("</body>", f'<script>window.LOOK={json.dumps({"colors": look["colors"], "dark": look.get("dark", False)})}</script><script src="../try.js"></script>\n</body>'), "utf-8")
    name = html.escape(look["name"])
    cards.append(f'<article><div class="shot" data-look="{i}" style="background-image:url({i}.webp)"><a href="{i}/" aria-label="Open the look {name}"></a></div><div class="row"><h2>{name}</h2><p>{html.escape(look["line"])}</p>'
                 f'<button type="button" class="use" data-copy="Use the look {i} for my proposal pages.">Copy prompt</button></div></article>')
shutil.copy(ROOT / "gallery/try.js", DOCS / "looks/try.js")
t = {"COUNT": str(len(ids)), "REPO": REPO, "SITE": SITE, "CARDS": "".join(cards), "SWATCHES": "".join(f'<button type="button" data-colour="{c}" style="--c:{c}" aria-label="{c}"></button>' for c in SWATCHES)}
(DOCS / "looks/index.html").write_text(re.sub(r"\{\{([A-Z]+)\}\}", lambda m: t[m[1]], (ROOT / "gallery/index.html").read_text("utf-8")), "utf-8")
shutil.copy(ROOT / "gallery/stage.html", DOCS / "index.html")
(DOCS / "fonts").mkdir(exist_ok=True)
for f in ("contour/HostGrotesk.woff2", "contour/hostgrotesk-OFL.txt", "ticket/SofiaSansCondensed.woff2", "ticket/sofiasanscondensed-OFL.txt"):
    shutil.copy(LOOKS / f, DOCS / "fonts")
run = subprocess.run([sys.executable, str(ROOT / "scripts/build.py"), str(ROOT / "example/proposal.json"), "--brand", str(ROOT / "example/brand.json"), "--out", str(DOCS / "example")], capture_output=True, text=True)
if run.returncode:
    sys.exit(run.stderr or run.stdout)
print(f"built docs/index.html and docs/looks/index.html with {len(ids)} looks")
