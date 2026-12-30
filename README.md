# Weakest screen

A free Claude Code skill for a web page that already exists. It looks at the page one screen at a time, tells you which screen lets the rest down and why, and fixes it.




https://github.com/user-attachments/assets/0e82e71d-2d84-4971-a206-98073560cc2e




Pages made with AI often start well and turn into a template halfway down. Asking for "more polish" usually changes the first screen again. This skill makes Claude look at every screen on its own, on a desktop and on a phone, and start with the worst one.

![An example page before and after, at desktop width](images/compare-1440.jpg)

Phone width: [before and after at 375 pixels](images/compare-375.jpg)

Bikeslip is a made-up product. I had the page on the left made to look like a typical generated one. The page on the right is the same page after the skill was used on it in Claude Code, with a few rounds of corrections. Both are in [examples/bikeslip](examples/bikeslip), so you can open them and look at the code.

What changed there:

- Every screen was the same template, so the page was rebuilt around one thing a bike shop already has: the paper tag tied to each bike.
- The three feature cards became a slip you can tick, and a price that adds up as you do.
- The quotes, the ratings and "10,000+ bike shops" came off, because nothing stood behind them.
- The name, the facts and the prices stayed as they were.

## Install

In a terminal:

```
npx skills add Forage409/weakest-screen
```

Or by hand: press the green Code button, choose Download ZIP, and copy the `skills/weakest-screen` folder into `.claude/skills` in your home folder. On Windows that is `C:\Users\you\.claude\skills`. Start Claude Code again afterwards.

The screenshots use Playwright with the Chrome or Edge you already have. If Playwright is missing, the script prints the one command that adds it. You need Node 20 or newer.

## Use

Open your project in Claude Code and ask in your own words:

```
Use weakest-screen on http://localhost:3000
```

```
My landing page looks AI-made after the first screen. Find out why and fix it.
```

```
Use weakest-screen on this page. Only tell me what you think, don't change anything.
```

It says what it sees before it changes anything, and shows you both versions when it's done.

## What it doesn't do

- It doesn't design a site from nothing.
- It doesn't give you a score. It gives an opinion with reasons, and you can disagree with it.
- It won't write customer quotes or numbers for you.
- It doesn't replace an accessibility or speed audit.
- It can't know your taste. If you want the look to come from sites you picked yourself, that is what my other skill, [Ripe Parts](https://ripeparts.pages.dev/?utm_source=github), is for. It will be a paid one and isn't on sale yet.

## What's inside

- `SKILL.md`: what Claude reads.
- `references/habits.md`: the usual signs of a generated page, why people notice them and what to do instead. Useful to read even without Claude.
- `scripts/look.mjs`: photographs a page screen by screen. It only looks and scrolls, and nothing leaves your computer.

## Questions

Open an issue, or write to huizai2026@gmail.com. If it made your page worse, I'd like to see it.

The skill is under the MIT licence. The example photos are from Unsplash and keep their own licence, listed in [examples/bikeslip/CREDITS.md](examples/bikeslip/CREDITS.md). This project is independent and not made by Anthropic.
