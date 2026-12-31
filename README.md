# Proposal page

A Claude Code skill. It turns a sales call or a brief into an animated proposal page **in your own branding**.

[![8 looks](docs/preview.png)](https://jeremykrtz.github.io/proposal-page/)

**See all 8 looks live, in your own colour:** https://jeremykrtz.github.io/proposal-page/ (all clients and numbers are made up)

The copy structure stays the same for everyone: result, letter, problem, fix, scope, timeline, investment, guarantee, terms, signature. You pick 1 of 8 looks and put in your logo, colour, font and signature.

## Install

```bash
git clone https://github.com/jeremykrtz/proposal-page.git ~/.claude/skills/proposal-page
```

You need Python 3.9 or newer. There is nothing else to install.

## Use

1. Start Claude Code and say: `Set up my branding for the proposal page. My website is ...`
2. Then for each client: `Make a proposal from this call` and paste the transcript or your notes.
3. Check the words and the price. Upload the `site` folder to any static host. Send the link.

## The looks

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

Say `Use the look press for my proposal pages`, or set `"look": "press"` in `brand.json`. Every look takes your colour.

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

## Licence

Code: MIT. The fonts have their own licence (SIL OFL 1.1). Each licence file is next to its font in `templates/assets` and `templates/looks`.
