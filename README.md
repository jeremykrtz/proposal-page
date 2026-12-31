# Proposal page

A Claude Code skill. It turns a sales call or a brief into an animated proposal page **in your own branding**.

[![19 proposals that move](docs/preview.png)](https://jeremykrtz.github.io/proposal-page/)

**See 1 proposal live, with a made-up client:** https://jeremykrtz.github.io/proposal-page/example/

**19 designs to get ideas from:** https://jeremykrtz.github.io/proposal-page/

Give it your website. It reads your ground, buttons, corners, headline type, logo and font, and builds a proposal that looks like your own site. The page moves from the first second: the client's name flies in, the project plan plays on the cover, cards stack, prices roll in, and the guarantee gets its seal.

The copy structure stays the same for everyone: result, letter, problem, fix, scope, timeline, investment, guarantee, terms, signature.

## Install

```bash
git clone https://github.com/jeremykrtz/proposal-page.git ~/.claude/skills/proposal-page
```

You need Python 3.9 or newer. To read your website, the skill also needs Playwright: `pip install playwright && playwright install chromium`.

## Use

1. Start Claude Code and say: `Set up my branding for the proposal page. My website is ...`
2. Then for each client: `Make a proposal from this call` and paste the transcript or your notes.
3. Check the words and the price. Upload the `site` folder to any static host. Send the link.

## The looks

**`mirror` is the default:** your own website is the template. Run it by hand with `python3 scripts/site.py https://your-site.com --name "Your Studio" --signer "Your Name" --email you@your-site.com`.

Or pick 1 of 8 ready looks. See them in your colour: https://jeremykrtz.github.io/proposal-page/looks/

| Look | What it is |
|:--|:--|
| `field` | A full colour cover with squares that come and go |
| `press` | A front page with an engraved sun. Columns and rules, no boxes |
| `garden` | Soft and friendly. Plants grow from the bottom of the cover |
| `poster` | Loud blocks of colour and tiles that turn |
| `ticket` | The cover is a ticket with the client's name on the stub |
| `contour` | Dark and technical. Height lines move behind the title |
| `folder` | A paper file on a desk. The scope stacks up like a file drawer |
| `grid` | Swiss and strict. Big type, 1 colour, a wave of dots |

Say `Use the look press for my proposal pages`, or set `"look": "press"` in `my-brand/brand.json`. Every look takes your colour.

**Your own look:** copy a folder in `templates/looks`, give it a new name and change the CSS. The words, the prices and the signature stay the same.

## Try it without Claude

```bash
python3 scripts/build.py example/proposal.json --look press
```

Open `example/site/index.html`. Change the look and build again.

## Good to know

- 2 modes: `sign` (signature and signed PDF) and `platform` (for Upwork and similar sites: no signature, no links).
- The page has no server and stores nothing. The client emails you the signed PDF. For a large contract, use a signature service.
- To make the PDF, the page loads html2canvas and jsPDF from cdnjs.
- All names and numbers in the example are made up.
- Your own files belong in `proposals/` and `my-brand/`. Git ignores both. If you fork this repo, do not commit your real `brand.json` with a signature.
- Use the font files of your website only when your licence covers this page.
- The 19 designs in the gallery are by Maker School and run live from their site. They are not part of this repo. Brand names there are style studies.

## Licence

Code: MIT. The icons are from [Lucide](https://lucide.dev) (ISC, see `templates/icons-LICENSE.txt`). The fonts have their own licence (SIL OFL 1.1). Each licence file is next to its font in `templates/assets` and `templates/looks`.
