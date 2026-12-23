# Proposal page

A Claude Code skill. It turns a sales call or a brief into an animated proposal page **in your own branding**.

![The same proposal in 2 brands](docs/preview.png)

**Live example:** https://jeremykrtz.github.io/proposal-page/ (the client and all numbers are made up)

The copy structure stays the same for everyone: result, letter, problem, fix, scope, timeline, investment, guarantee, terms, signature. Your logo, colour, font and signature change the look.

## Install

```bash
git clone https://github.com/jeremykrtz/proposal-page.git ~/.claude/skills/proposal-page
```

You need Python 3.9 or newer. There is nothing else to install.

## Use

1. Start Claude Code and say: `Set up my branding for the proposal page. My website is ...`
2. Then for each client: `Make a proposal from this call` and paste the transcript or your notes.
3. Check the words and the price. Upload the `site` folder to any static host. Send the link.

## Try it without Claude

```bash
python3 scripts/build.py example/proposal.json
```

Open `example/site/index.html`. Change `colors.accent` in `brand.json` and build again.

## Good to know

- 2 modes: `sign` (signature and signed PDF) and `platform` (for Upwork and similar sites: no signature, no links).
- The page has no server and stores nothing. The client emails you the signed PDF. For a large contract, use a signature service.
- To make the PDF, the page loads html2canvas and jsPDF from cdnjs.
- All names and numbers in the example are made up.
- Your own files belong in `proposals/` and `my-brand/`. Git ignores both. If you fork this repo, do not commit your real `brand.json` with a signature.

## Licence

Code: MIT. The font Instrument Sans has its own licence (SIL OFL 1.1), see `templates/assets/InstrumentSans-OFL.txt`.
