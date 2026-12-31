---
name: proposal-page
description: Turns a sales call, brief or job post into an animated 1-page web proposal in the user's own branding, with a fixed copy structure (problem first), 2 priced options, a signature and a signed PDF. Use for "make a proposal", "proposal page", "proposal website", "turn this call into a proposal", "set up my branding", or "use the look press".
---

# Proposal page

The look changes per user. The structure and the copy rules stay the same.

- `my-brand/brand.json`: the user's look. Set it up 1 time. Git ignores this folder.
- `proposal.json`: 1 client. Write it for each proposal.
- `scripts/build.py`: makes the page from both. Never edit the built page by hand.

## Step 1: Branding (first time only)

If `my-brand/brand.json` does not exist, set it up first. Ask for the website of the user.

**Default: the look `mirror`.** The proposal looks like the user's own website: same ground, buttons, corners, headline type, logo and font.

```bash
pip install playwright && playwright install chromium     # 1 time
python3 scripts/site.py https://their-site.com --name "Business name" --signer "Person who signs" --email them@their-site.com
```

1. The script measures the live website and writes `my-brand/brand.json`, the logo, the font files and 2 screenshots.
2. Build a test page: `python3 scripts/build.py example/proposal.json`. It lands in `example/site`. Take a screenshot at 1440 x 900 after 5 seconds, when the start is over, and put it next to `my-brand/website.png`. Compare ground, headline, button and corners. Correct wrong values in `brand.json`. The script prints the other buttons and panels it found.
3. The stage behind the window on the cover shows quiet dots that move. If the website has its own artwork on the first screen, ask the user for the picture and set `site.picture`: it replaces the dots. No answer: keep the dots.
4. Website fonts: use the files only when the user's licence covers this page. If not, or if nobody can answer, delete `font.files` and the font files, set a free font that is close (`name` + `css_url`), and tell the user which font you replaced.
5. If the address forwards to another company, stop and ask.

If Playwright cannot run, read the same values by hand from the website and fill in the fields below. Never guess a colour from memory.

**No website, or the user wants something special:** pick 1 of 8 ready looks with them: https://jeremykrtz.github.io/proposal-page/looks/ . Copy `brand.json` to `my-brand/brand.json`, delete the `sample` line and set `look`:
- `field` software, agencies · `press` hospitality, writing, luxury · `garden` wellness, food, families · `poster` sport, events, youth
- `ticket` travel, transport, trade · `contour` technical, energy, security (always dark, it keeps its own ground) · `folder` law, tax, insurance · `grid` industry, logistics, architecture

**The user brings a design prompt or a page they like** (for example from https://jeremykrtz.github.io/proposal-page/): copy the closest folder in `templates/looks`, give it a new name, and restyle its CSS and cover. Keep the words, the prices and the signature part as they are.

| Field | What goes in |
|:--|:--|
| `agency`, `provider`, `email` | Business name, the person who signs, where signed PDFs go |
| `logo` | SVG or PNG next to `brand.json`. It sits on the main colour, so use the version that is readable there. Empty = the name as text |
| `signature` | Optional PNG with a transparent background. Empty = the name as text |
| `look` | The name of 1 folder in `templates/looks`. `--look press` on the command line tries another one without a change in the file |
| `colors.accent` | The loudest brand colour. In the 8 ready looks it fills the cover, the guarantee card and the buttons. In `mirror` it marks small things only |
| `colors.background`, `colors.text` | Page and text colour. `mirror` can be light or dark, the ready looks need a light page. Empty = the colours of the look |
| `site` | Only for `mirror`: `align` (left, center), `button`, `button_text`, `button_radius`, `radius`, `panel`, `line`, `feature` (guarantee card), `cover`, `stage`, `picture`, `heading_weight`, `heading_tracking` |
| `colors.second`, `colors.third` | Optional partner colours for `poster` and `garden`. Empty = the script finds 2 that fit |
| `font` | `files`: a list of `["Name", "file.woff2", "400"]`, body font first, plus `heading_name`. Or `name` + `file`, or `name` + `css_url` (a Google Fonts link). `heading_name` for a second font from the same `css_url`. Empty = the font of the look |

The script picks readable text colours by itself. It stops when a colour cannot work.

## Step 2: Facts

Read the call transcript, the notes or the job post. Find: who the client is, what hurts, what it costs them, what they want built, budget, dates, tools they use.

- A fact that is missing: ask the user, or write the sentence so that it works without the fact.
- **Never invent** a price, a client number, a result, a past project or a guarantee. Ask for the price and the guarantee. A price or a promise that the user said in the call counts.
- Mark an open point as `[ASK: ...]`. The script lists every open point.

## Step 3: Write proposal.json

Copy `example/proposal.json` to `proposals/<client>/proposal.json`, delete the `sample` line, and replace every value. Read `references/copy-rules.md` first. All names and numbers in the sample are made up.

| Field | Rule |
|:--|:--|
| `mode` | `sign` = signature on the page. `platform` = the contract runs on Upwork or a similar site: no signature, no link, no email address on the page |
| `options` | 2 work best: the core, and the core plus 1 useful addition. `includes` of option 2 lists only what it adds, the page writes "Everything in ..., plus" by itself. `price` is always the total |
| `headline` | Up to 9 words in 2 parts, each part readable alone: on a phone part 2 starts on its own line |
| `promise` | 1 sentence below the guarantee: what else is included, for example rounds of changes or free fixes. Only what the user said. The page needs it, so ask when the call has none |
| `build_days` | Days from signing to go-live. The page counts the first care payment from the day of signing: `build_days` plus the free days |
| `terms`, `next` | 3 short terms (scope, payment, what you need from the client) and 1 or 2 sentences that say what happens now |
| `cards`, `items` | `[title, text, icon]`. The icon shows in the look `mirror` and draws itself. Pick the 1 that shows the point of the card, and use no icon twice in 1 section: `search`, `copy`, `user-plus`, `users`, `clock`, `calendar-check`, `folder-open`, `file-text`, `book-open`, `list-checks`, `history`, `refresh-cw`, `arrow-right-left`, `mail`, `message-circle`, `phone`, `graduation-cap`, `chart-line`, `wallet`, `trending-down`, `triangle-alert`, `shield-check`, `lock`, `zap`, `bot`, `workflow`, `puzzle`, `layout-dashboard`, `palette`, `smartphone`, `globe`, `target`, `megaphone`, `video`, `image`, `pen-line`, `wrench`, `package`, `map`, `circle-check`. Leave it out and the script picks by keyword |
| `timeline.steps` | `[title, "Week 1" or "Weeks 2 and 3", text]`. The cover plays this plan as a moving chart, so give every step its week or month |
| `letter` | Every number from 2 up gets a stroke of the brand colour. Put the client's own numbers here, not yours |
| `deposit` | 1 = all at signing, 0.5 = half at signing and half at go-live. The terms and `next` must say the same |
| `maintenance` | Optional care plan. Delete the whole block when there is none |
| `pay_links` | Optional payment links made by the user: `{"core": "https://..."}`. With a care plan: `"core\|monthly"`. The amount behind each link must match the amount due today |
| `date` | Leave it out for today |

## Step 4: Build and check

```bash
python3 scripts/build.py proposals/<client>/proposal.json
```

1. Fix every `STOP` and every `CHECK BEFORE SENDING` line.
2. Open the page on desktop width and phone width. Scroll through it slowly, 1 time from top to bottom. Look at every section and at the motion.
3. In `sign` mode: pick an option and a care plan, sign once as a test and open the PDF.
4. Show the user the page. **The user approves the words and the price before anyone else sees it.**

**What moves in `mirror`** (all built in, write no extra animation code):
- Start: the first name flies in on the button colour, then the colour folds into the button on the cover.
- Cover: the project plan plays week by week in a window that stands up while the client scrolls.
- Letter: words get clear, numbers get a stroke. Problem: 3 loose, tilted cards. Fix: 3 cards snap into line.
- Scope: a deck of cards with a big counter. Timeline: each step wakes up. Prices roll in. The guarantee opens and gets its seal.
- A small pill at the bottom shows the section and leads to the price. After the signature: a short burst in the brand colours.

Visitors who switched off motion on their device see the finished page at once.

## Step 5: Put it online

Upload the `site` folder to a static host, for example Vercel, Netlify or Cloudflare Pages. The page asks search engines not to list it, but anyone with the link can open it. The user sends the link.

## What the signature does and does not do

The page has no server and stores nothing. The client signs, the signed PDF downloads, and the client emails it to the user. The PDF has the drawn signature, the typed name, the date, the consent sentence and the chosen option. There is no independent proof such as an IP address or a time stamp. For a large contract, use a signature service.
