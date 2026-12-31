---
name: proposal-page
description: Turns a sales call, brief or job post into an animated 1-page web proposal in the user's own branding, with a fixed copy structure (problem first), 2 priced options, a signature and a signed PDF. Use for "make a proposal", "proposal page", "proposal website", "turn this call into a proposal", "set up my branding", or "use the look press".
---

# Proposal page

The look changes per user. The structure and the copy rules stay the same. There are 8 looks: https://jeremykrtz.github.io/proposal-page/

- `brand.json`: the user's look. Set it up 1 time.
- `proposal.json`: 1 client. Write it for each proposal.
- `scripts/build.py`: makes the page from both. Never edit the built page by hand.

## Step 1: Branding (first time only)

If `brand.json` still has `"sample": true`, set it up first.

1. Ask for the website of the user, or for a logo, a main colour and a font.
2. Take the real values from the website (CSS, logo file). Do not guess a colour from memory.
3. Pick the look with the user. Give them the gallery link above. If they have no wish, propose 1 look that fits their website and say why:
   - `field` software, agencies · `press` hospitality, writing, luxury · `garden` wellness, food, families · `poster` sport, events, youth
   - `ticket` travel, transport, trade · `contour` technical, energy, security (the only dark page) · `folder` law, tax, insurance · `grid` industry, logistics, architecture
4. Fill `brand.json` and delete the `sample` line:

| Field | What goes in |
|:--|:--|
| `agency`, `provider`, `email` | Business name, the person who signs, where signed PDFs go |
| `logo` | SVG or PNG next to `brand.json`. It sits on the main colour, so use the version that is readable there. Empty = the name as text |
| `signature` | Optional PNG with a transparent background. Empty = the name as text |
| `look` | The name of 1 folder in `templates/looks`. `--look press` on the command line tries another one without a change in the file |
| `colors.accent` | The main brand colour. It fills the cover, the guarantee card and the buttons |
| `colors.background`, `colors.text` | A light page colour and a dark text colour. Empty = the colours of the look |
| `colors.second`, `colors.third` | Optional partner colours for `poster` and `garden`. Empty = the script finds 2 that fit |
| `font` | `name` + `file` (a font file they may use), or `name` + `css_url` (a Google Fonts link). `heading_name` for a second font from the same `css_url`. Empty = the font of the look |

The script picks readable text colours by itself. It stops when a colour cannot work.
5. Build the sample and show it: `python3 scripts/build.py example/proposal.json`

## Step 2: Facts

Read the call transcript, the notes or the job post. Find: who the client is, what hurts, what it costs them, what they want built, budget, dates, tools they use.

- A fact that is missing: ask the user, or write the sentence so that it works without the fact.
- **Never invent** a price, a client number, a result, a past project or a guarantee. Ask for the price and the guarantee.
- Mark an open point as `[ASK: ...]`. The script lists every open point.

## Step 3: Write proposal.json

Copy `example/proposal.json` to `proposals/<client>/proposal.json`, delete the `sample` line, and replace every value. Read `references/copy-rules.md` first. All names and numbers in the sample are made up.

| Field | Rule |
|:--|:--|
| `mode` | `sign` = signature on the page. `platform` = the contract runs on Upwork or a similar site: no signature, no link, no email address on the page |
| `options` | 2 work best: the core, and the core plus 1 useful addition. `includes` of option 2 lists only what it adds |
| `deposit` | 1 = all at signing, 0.5 = half at signing and half at go-live. The terms and `next` must say the same |
| `maintenance` | Optional care plan. Delete the whole block when there is none |
| `pay_links` | Optional payment links made by the user: `{"core": "https://..."}`. With a care plan: `"core\|monthly"`. The amount behind each link must match the amount due today |
| `date` | Leave it out for today |

## Step 4: Build and check

```bash
python3 scripts/build.py proposals/<client>/proposal.json
```

1. Fix every `STOP` and every `CHECK BEFORE SENDING` line.
2. Open the page on desktop width and phone width. Look at every section.
3. In `sign` mode: sign once as a test and open the PDF.
4. Show the user the page. **The user approves the words and the price before anyone else sees it.**

## Step 5: Put it online

Upload the `site` folder to a static host, for example Vercel, Netlify or Cloudflare Pages. The page asks search engines not to list it, but anyone with the link can open it. The user sends the link.

## What the signature does and does not do

The page has no server and stores nothing. The client signs, the signed PDF downloads, and the client emails it to the user. The PDF has the drawn signature, the typed name, the date, the consent sentence and the chosen option. There is no independent proof such as an IP address or a time stamp. For a large contract, use a signature service.
