#!/usr/bin/env node
// Photographs a page one screen at a time, at desktop and phone width.
//
//   node look.mjs <address or html file> [--out .weakest-screen/before] [--widths 1440,375]
//   node look.mjs compare <before folder> <after folder> [--out .weakest-screen]
//
// For each width it saves <width>/01.jpg, 02.jpg and so on, overview-<width>.jpg and full-<width>.jpg.
// facts.json holds a few measurements that are hard to judge by eye.
// It only reads the page: it scrolls, and it never clicks or types.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? fallback : args.splice(i, 2)[1];
};
const out = flag('out');
const widths = flag('widths', '1440,375').split(',').map(Number);

if (!args.length || (args[0] === 'compare' && args.length < 3)) {
  console.error('Usage:\n  node look.mjs <address or html file> [--out folder] [--widths 1440,375]\n  node look.mjs compare <before folder> <after folder> [--out folder]');
  process.exit(1);
}

const browser = await openBrowser();
try {
  if (args[0] === 'compare') await compare(args[1], args[2], out ?? '.weakest-screen');
  else await look(args[0], out ?? '.weakest-screen/before');
} finally {
  await browser.close();
}

async function openBrowser() {
  let chromium;
  for (const base of [process.cwd(), HERE]) {
    for (const name of ['playwright', 'playwright-core', '@playwright/test']) {
      try {
        chromium ??= createRequire(join(base, 'x.js'))(name).chromium;
      } catch { /* not installed here, try the next place */ }
    }
  }
  if (!chromium) {
    console.error(`Playwright isn't installed. This adds it next to the script and uses the Chrome or Edge you already have:\n  npm install --no-save --prefix "${HERE}" playwright-core`);
    process.exit(1);
  }
  for (const channel of [undefined, 'chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel });
    } catch { /* that browser isn't here, try the next one */ }
  }
  console.error('No browser found. Install Chrome or Edge, or run: npx playwright install chromium');
  process.exit(1);
}

async function look(target, folder) {
  const url = existsSync(target) ? pathToFileURL(resolve(target)).href : target;
  const facts = { page: target, widths: {} };
  for (const width of widths) {
    const height = width < 700 ? 812 : 900;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: width < 700 ? 2 : 1, isMobile: width < 700, hasTouch: width < 700 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    await page.goto(url, { waitUntil: 'load', timeout: 45_000 });
    await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => {});
    // Scroll through once, so late images load and things that appear on scroll have appeared.
    const long = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), 20_000);
    for (let y = 0; y < long; y += height * 0.7) {
      await page.evaluate((to) => scrollTo({ top: to, behavior: 'instant' }), y);
      await page.waitForTimeout(150);
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(500);

    const dir = join(folder, String(width));
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const screens = await page.evaluate(findScreens, height);
    for (const s of screens) {
      await page.evaluate((to) => scrollTo({ top: to, behavior: 'instant' }), s.top);
      await page.waitForTimeout(350);
      const y = Math.max(0, s.top - (await page.evaluate(() => Math.round(scrollY)))); // the last screen can't scroll all the way up
      if (y > height - 20) continue; // the page got shorter while it was being photographed
      s.saved = true;
      await page.screenshot({ path: join(dir, `${s.id}.jpg`), type: 'jpeg', quality: 88, clip: { x: 0, y, width, height: Math.min(s.height, height - y) } });
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(folder, `full-${width}.jpg`), type: 'jpeg', quality: 85, fullPage: true, scale: 'css' });
    facts.widths[width] = { ...(await page.evaluate(measure)), pageErrors: errors, screens };
    await context.close();
    await overview(dir, screens.filter((s) => s.saved), width, join(folder, `overview-${width}.jpg`));
    console.log(`${width}px: ${screens.length} screens, ${join(folder, `overview-${width}.jpg`)}`);
  }
  writeFileSync(join(folder, 'facts.json'), JSON.stringify(facts, null, 2));
  console.log(`Measurements: ${join(folder, 'facts.json')}`);
}

// Runs in the page. Splits it at its own sections; a section taller than the window becomes several screens.
function findScreens(windowHeight) {
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { el, top: Math.round(r.top + scrollY), height: Math.round(r.height), width: r.width };
  };
  const inFlow = (b) => b.height > 0 && b.width > innerWidth * 0.5 && !/fixed|absolute/.test(getComputedStyle(b.el).position);
  let blocks = [box(document.body)];
  for (let depth = 0; depth < 8; depth++) {
    // Open up a wrapper until its children are the sections. A block with a heading of its own and no sections inside stays whole.
    const next = blocks.flatMap((b) => {
      const kids = [...b.el.children].filter((k) => !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(k.tagName)).map(box).filter(inFlow);
      const isWrapper = b.el === document.body || (b.height > windowHeight * 1.5 && kids.length > 0 && !/^(SECTION|ARTICLE|FOOTER|HEADER)$/.test(b.el.tagName));
      return isWrapper && kids.length ? kids : [b];
    });
    if (next.length === blocks.length && next.every((b, i) => b.el === blocks[i].el)) break;
    blocks = next;
  }
  const joined = [];
  for (const b of blocks.sort((a, z) => a.top - z.top)) {
    const last = joined.at(-1);
    if (last && (last.height < 160 || b.height < 160) && last.height + b.height < windowHeight * 1.3) {
      last.els.push(b.el);
      last.height = Math.max(last.top + last.height, b.top + b.height) - last.top;
    } else joined.push({ top: b.top, height: b.height, els: [b.el] });
  }
  const screens = [];
  for (const b of joined) {
    const parts = Math.max(1, Math.round(b.height / windowHeight));
    const all = b.els.flatMap((el) => [el, ...el.querySelectorAll('*')]).filter((el) => el.getClientRects().length);
    const heading = all.find((el) => /^H[1-3]$/.test(el.tagName));
    const pictures = all.filter((el) => /^(IMG|VIDEO|CANVAS|PICTURE)$/.test(el.tagName) || /url\(/.test(getComputedStyle(el).backgroundImage)).length;
    let equalBlocks = 0;
    for (const el of all) {
      const row = [...el.children].map((k) => k.getBoundingClientRect()).filter((r) => r.width > 90 && r.height > 90);
      const same = row.filter((r) => Math.abs(r.width - row[0].width) < 3 && Math.abs(r.height - row[0].height) < 3).length;
      if (same >= 3) equalBlocks = Math.max(equalBlocks, same);
    }
    for (let i = 0; i < parts; i++) {
      screens.push({
        id: String(screens.length + 1).padStart(2, '0'),
        heading: (heading?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 80) + (parts > 1 ? ` (part ${i + 1} of ${parts})` : ''),
        top: Math.round(b.top + (i * b.height) / parts),
        height: Math.round(b.height / parts),
        pictures,
        equalBlocks,
        centredHeading: heading ? getComputedStyle(heading).textAlign === 'center' : false,
      });
    }
  }
  return screens;
}

// Runs in the page.
function measure() {
  const seen = [...document.body.querySelectorAll('*')].filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
  const count = (map, key, by = 1) => map.set(key, (map.get(key) ?? 0) + by);
  const top = (map, n) => [...map].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
  const fonts = new Map(), sizes = new Map(), corners = new Map(), buttons = new Map();
  const found = { gradientText: 0, purpleFades: 0, spacedCapitals: 0, emojiAsIcons: 0, deadLinks: 0, picturesWithoutAlt: 0 };
  let smallest = 99;
  for (const el of seen) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join('');
    if (text) {
      const size = Math.round(parseFloat(s.fontSize));
      count(fonts, s.fontFamily.split(',')[0].replace(/["']/g, ''), text.length);
      count(sizes, size, text.length);
      smallest = Math.min(smallest, size);
      if (s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text') found.gradientText++;
      if (s.textTransform === 'uppercase' && parseFloat(s.letterSpacing) > 0.8 && size < 16) found.spacedCapitals++;
      if (/^\p{Extended_Pictographic}\uFE0F?$/u.test(text)) found.emojiAsIcons++;
    }
    if (/gradient/.test(s.backgroundImage) && (s.backgroundImage.match(/rgba?\([^)]+\)/g) ?? []).some((c) => {
      const [red, green, blue] = c.match(/[\d.]+/g).map(Number);
      return blue > 150 && blue - green > 60 && red > green - 12 && red > 70;
    })) found.purpleFades++;
    if (r.width > 40 && r.height > 24 && s.borderTopLeftRadius !== '0px') count(corners, s.borderTopLeftRadius);
    if (el.matches('button, a[class*="btn" i], a[class*="button" i], input[type=submit]') && r.height > 20) count(buttons, `${Math.round(r.height)}px`);
    if (el.matches('a[href="#"], a[href=""], a:not([href])')) found.deadLinks++;
    if (el.matches('img:not([alt])')) found.picturesWithoutAlt++;
  }
  const w = document.documentElement.clientWidth;
  const clipped = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true;
    return false;
  };
  const wide = seen.filter((el) => el.getBoundingClientRect().right > w + 1 && getComputedStyle(el).position !== 'fixed' && !clipped(el));
  return {
    scrollsSideways: document.documentElement.scrollWidth > w + 1,
    sticksOut: wide.filter((el) => !wide.includes(el.parentElement)).slice(0, 5).map((el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? `.${el.className.split(' ')[0]}` : ''}`),
    fonts: top(fonts, 5),
    textSizes: [...sizes.keys()].sort((a, b) => a - b),
    smallestText: smallest,
    corners: top(corners, 6),
    buttonHeights: top(buttons, 6),
    ...found,
  };
}

function asImage(file) {
  return `data:image/jpeg;base64,${readFileSync(file).toString('base64')}`;
}

async function picture(html, width, file) {
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  await page.setContent(`<style>*{margin:0;box-sizing:border-box}body{background:#e9e9e7;color:#1b1b1b;font:600 20px system-ui,sans-serif;padding:32px}img{display:block;width:100%}</style>${html}`);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.screenshot({ path: file, type: 'jpeg', quality: 85, fullPage: true });
  await page.close();
}

async function overview(dir, screens, width, file) {
  const columns = width < 700 ? 6 : 3;
  const cells = screens.map((s) => `<figure><figcaption style="padding:0 0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${s.id}</figcaption><img src="${asImage(join(dir, `${s.id}.jpg`))}"></figure>`).join('');
  await picture(`<div style="display:grid;grid-template-columns:repeat(${columns},minmax(0,1fr));gap:32px 24px;align-items:start">${cells}</div>`, 1800, file);
}

async function compare(before, after, folder) {
  mkdirSync(folder, { recursive: true });
  for (const name of readdirSync(before).filter((f) => /^full-\d+\.jpg$/.test(f) && existsSync(join(after, f)))) {
    const file = join(folder, name.replace('full', 'compare'));
    const phone = parseInt(name.slice(5), 10) < 700;
    const side = (label, dir) => `<figure><figcaption style="padding:0 0 12px">${label}</figcaption><img src="${asImage(join(dir, name))}"></figure>`;
    await picture(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:start">${side('Before', before)}${side('After', after)}</div>`, phone ? 860 : 1800, file);
    console.log(file);
  }
}
