---
name: weakest-screen
description: Finds the weakest part of a web page that already exists and fixes it, so the whole page is as good as its best screen. Opens the page in a real browser at desktop and phone width, photographs it one screen at a time, says in plain words what looks AI-made or unfinished and why, then rebuilds the few screens that matter around the actual business. Use when a page looks AI-generated, vibe-coded, generic, templated or unfinished, when it starts well and gets weaker further down, when someone asks why their site looks like every other one, or when they want an honest look at a landing page. Works on a page that is already built and is not meant for designing a site from nothing.
license: MIT
---

# Weakest screen

A page is judged by its worst screen. Generated pages tend to spend their effort on the first one and fill the rest from habit, so the way to improve them is to look at each screen alone, find the one that lets the page down, rebuild it, and look again.

## Look

Start the site if it isn't running, then photograph it. The script is in this skill's folder.

```
node scripts/look.mjs http://localhost:3000 --out .weakest-screen/before
```

It also takes a path to an HTML file. It saves every screen at 1440 and 375 pixels wide, one numbered overview for each width, and `facts.json`. If Playwright is missing it prints the one command that fixes it. If you already have a browser tool that takes screenshots, that works too. Keep `.weakest-screen` out of version control.

Open the overviews, then the single screens, at both widths. Judge from the pictures. The numbers in `facts.json` only tell you where to look closer.

## Say what you see

For each screen, ask:

- Cover the logo. Could a company in another trade use this screen without changing much?
- Take it out. What would a visitor no longer know or be able to do?
- Hold it next to the best screen on the page. Did the same person make both?

Then tell the owner, before changing anything: which screen is strongest, which is weakest, and the few changes a visitor would notice most, usually three or fewer. Name the screen by its number and heading, and use words the owner would use. "These three cards would fit any software company" helps them. "Weak visual hierarchy" doesn't.

If they only wanted an opinion, stop there. If they asked for a fix, carry on without waiting, unless the change would replace their brand or needs a fact only they have.

`references/habits.md` lists the usual signs of a generated page and what to do about each. Read it before the verdict. A habit is only a problem when nobody chose it, so leave alone anything the owner picked on purpose.

## Fix

Start from the trade. Write down what people in this business handle every day: the objects, the paperwork, the tools, the colours they come in, the words they use. Find one idea in there that can shape the weak screens, and put it in one sentence before you write code. If the sentence would work for a different business, keep looking.

Then rebuild the weak screens, worst first.

- Change the arrangement before the colours. A template in a new colour is still the template. Give neighbouring screens different arrangements, each with one thing big enough to look at.
- Use real pictures. The owner's own come first, then photos whose licence allows commercial use, with the source noted in a credits file. Cut out or crop them so they become part of the layout, and check them for other companies' names. For software, show a working piece of the product with content that could be real.
- Keep what is theirs: name, logo, brand colours, facts, links, forms, tracking and the stack they already use.
- Never invent proof. Customers, quotes, ratings, logos and counts with no source come off the page. Tell the owner what came off and what real thing could take its place.
- Lay the phone version out for the phone. Don't settle for the desktop version stacked up.
- Don't swap one default look for the next one. The habits file names the current ones.

If the whole page is one template from top to bottom, every screen is the weakest. Say so, and rebuild it around the one idea.

## Look again

Photograph the page into `.weakest-screen/after` and open every screen again. Something else is now the weakest. If it is clearly behind the others, fix that too. Two or three passes are normal. Stop when no screen stands out as worse than the rest.

Before you call it done, check that nothing scrolls sideways or gets cut off at 375, text over photos is easy to read, links and buttons do what they say, everything can be reached with a keyboard, and movement stops for people who turned it off.

```
node scripts/look.mjs compare .weakest-screen/before .weakest-screen/after
```

This puts both versions side by side in one picture for each width. Show it to the owner with a short report: what changed and why, what you removed, which screen is the weakest now, and anything you couldn't check.
