# Weakest screen

**Your website is as good as the screen you hope nobody scrolls to.** This free Claude Code skill photographs every screen of a page you already have, picks the worst one, says why in plain words, and rebuilds it.

![Two photo prints pegged on a line. Left, three identical feature cards with tape on them that says: could be anyone's. Right, the same section rebuilt as a paper repair tag with prices you can tick.](images/before-after.jpg)

Same page, same section, before and after. The three cards could belong to any company. Bike shops really do tie a paper tag to every bike, so the cards became the tag.

## Install

In Claude Code:

```
/plugin marketplace add Forage409/weakest-screen
/plugin install weakest-screen@weakest-screen
```

Or in a terminal, for Claude Code and other agents that read skills:

```
npx skills add Forage409/weakest-screen
```

Then open your project and ask:

```
Use weakest-screen on http://localhost:3000
```

## One minute of it

https://github.com/user-attachments/assets/0e82e71d-2d84-4971-a206-98073560cc2e

## What it changed on the example page

| Before | After |
|---|---|
| Three feature cards, an icon on each | One repair slip. Tick a job and the price adds up |
| "10,000+ bike shops" and a 4.9 rating | Gone. Nothing stood behind them |
| A headline that fits any software | The tag that already hangs on the bike |
| The same template on every screen | One idea, carried down the page |
| Name, facts and prices | Not touched |

Whole page: [desktop](images/compare-1440.jpg), [phone](images/compare-375.jpg). Bikeslip is a made-up product, and I had the first version made generic on purpose. The second one took a few rounds, not one prompt. Both are in [examples/bikeslip](examples/bikeslip), with all the code.

## How it works

1. **Look.** It opens the page in your own Chrome or Edge and takes a picture of each screen, at desktop and at phone width.
2. **Say.** It covers the logo and asks whether another company could use this screen unchanged. Then it tells you which screen is strongest, which is weakest, and what a visitor would notice.
3. **Fix.** It looks for something people in your trade handle every day and rebuilds the weak screen around that. Invented quotes and numbers come off, and it tells you which.
4. **Look again.** Something else is the weakest now. Two or three passes are normal.

If you only want the opinion, say so:

```
Use weakest-screen on this page. Only tell me what you think, don't change anything.
```

## What really gives a page away

Everyone blames purple. I had 45 landing pages checked that people posted in "show what you built" threads, and 12 well known sites next to them.

| | 45 pages built with AI | 12 well known sites |
|---|---|---|
| Purple as a gradient, a glow or the main button | 7 | 2 |
| A row of matching cards | 24 | 6 |
| Numbered "how it works" steps or small capitals above the headings | 25 | 2 |

Cards and purple are about as common on both sides. The steps and the small capitals are not. Claude did the looking and the numbers are small, so take it as a hint and not as a law. The full list of habits, with what to do instead of each, is in [habits.md](skills/weakest-screen/references/habits.md). You can use that file without the skill.

## What it doesn't do

- It doesn't design a site from nothing.
- It doesn't give a score. It gives an opinion with reasons, and you can disagree.
- It won't write customer quotes or numbers for you.
- It isn't an accessibility or speed audit.
- It can't know your taste. If you want to pick the sites your page should learn from, that is my other skill, [Ripe Parts](https://ripeparts.pages.dev/?utm_source=github). It will be a paid one and isn't on sale yet.

## Good to know

- You need Node 20 or newer. If Playwright is missing, the script prints the one command that adds it.
- The script only looks and scrolls. Nothing leaves your computer except what Claude Code itself reads.
- No terminal? Press the green Code button, Download ZIP, and copy `skills/weakest-screen` into `.claude/skills` in your home folder. On Windows that is `C:\Users\you\.claude\skills`. Then start Claude Code again.

Did it make your page better or worse? [Open an issue](https://github.com/Forage409/weakest-screen/issues) and show me both, or write to huizai2026@gmail.com. The bad ones help most.

MIT licence. The example photos come from Unsplash and keep their own licence, see [CREDITS.md](examples/bikeslip/CREDITS.md). Independent project, not made by Anthropic.
