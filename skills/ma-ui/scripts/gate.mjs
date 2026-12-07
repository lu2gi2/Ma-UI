#!/usr/bin/env node
// Ma-UI finish gate: opens the page in headless Chrome and measures what a manual checklist misses.
// Usage:
//   node gate.mjs <file.html | http://localhost:PORT/path> [--widths 1440x900,390x844] [--rounds 3]
//                 [--state .ma-ui/gate.json] [--reset] [--json] [--chrome /path/to/chrome] [--login steps.json]
// Exit: 0 = no FAIL · 2 = FAILs remain, rounds left (fix, re-run) · 3 = FAILs remain, rounds used up (report to user) · 1 = error
// Needs puppeteer-core (looked up from the current folder, then this script's folder):  npm i -D puppeteer-core
// Only opens local pages: a file, or localhost / 127.0.0.1 / [::1] / *.localhost / *.test.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';

const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf('--' + name); return i >= 0 ? (argv[i + 1] ?? true) : def; };
const flag = (name) => argv.includes('--' + name);
const target = argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--') && !['--reset', '--json'].includes(argv[i - 1])));
if (!target) { console.error('usage: node gate.mjs <file.html | http://localhost:PORT/> [--widths 1440x900,390x844] [--rounds 3] [--reset] [--json]'); process.exit(1); }

// ---------------------------------------------------------------- local-only target
let url;
if (/^https?:\/\//.test(target)) {
  const h = new URL(target).hostname;
  if (!(h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1' || h.endsWith('.localhost') || h.endsWith('.test'))) {
    console.error(`gate: only local pages are checked (got ${h}). Run the dev server and pass its localhost URL.`); process.exit(1);
  }
  url = target;
} else {
  const p = path.resolve(target);
  if (!fs.existsSync(p)) { console.error('gate: no such file ' + p); process.exit(1); }
  url = pathToFileURL(p).href;
}

// ---------------------------------------------------------------- deps + chrome
let puppeteer;
for (const base of [process.cwd() + '/', path.dirname(fileURLToPath(import.meta.url)) + '/']) {
  try { puppeteer = (await import(createRequire(base).resolve('puppeteer-core'))).default; break; } catch {}
}
if (!puppeteer) { console.error('gate: puppeteer-core not found. Install it in the project (npm i -D puppeteer-core) or next to this script.'); process.exit(1); }
const chrome = opt('chrome') || process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p));
if (!chrome) { console.error('gate: Chrome not found. Pass --chrome /path or set CHROME_PATH.'); process.exit(1); }

const widths = String(opt('widths', '1440x900,390x844')).split(',').map((s) => s.split('x').map(Number));
const statePath = path.resolve(opt('state', '.ma-ui/gate.json'));
const outDir = path.join(path.dirname(statePath), 'gate');
fs.mkdirSync(outDir, { recursive: true });
let state = {};
try { state = JSON.parse(fs.readFileSync(statePath, 'utf8')); } catch {}
if (flag('reset') || state.target !== target) state = { target, max: Number(opt('rounds', 3)), rounds: [] };

const findings = [];
const add = (level, id, where, msg) => findings.push({ level, id, where, msg });
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-first-run', '--hide-scrollbars'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// optional login steps: [{"goto":"…"},{"type":["css","text"]},{"click":"css"},{"key":"Enter"},{"wait":1500}]
async function login(page) {
  const f = opt('login'); if (!f) return;
  for (const s of JSON.parse(fs.readFileSync(f, 'utf8'))) {
    if (s.goto) await page.goto(s.goto, { waitUntil: 'networkidle2' });
    if (s.type) { await page.click(s.type[0], { clickCount: 3 }); await page.type(s.type[0], s.type[1]); }
    if (s.click) await page.click(s.click);
    if (s.key) await page.keyboard.press(s.key);
    if (s.wait) await sleep(s.wait);
  }
}
async function open(page, w, h, { js = true, reduced = false } = {}) {
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w <= 480, hasTouch: w <= 480 });
  await page.setJavaScriptEnabled(js);
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }]);
  await page.evaluateOnNewDocument(() => {
    window.__raf = 0; const r = window.requestAnimationFrame?.bind(window);
    if (r) window.requestAnimationFrame = (cb) => { window.__raf++; return r(cb); };
  });
  await login(page);
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 }).catch((e) => add('FAIL', 'load', `${w}px`, e.message));
  await sleep(800);
}
async function warmScroll(page) {   // lazy content and scroll reveals mount before anything is judged
  await page.evaluate(async () => {
    const s = (ms) => new Promise((r) => setTimeout(r, ms));
    const H = () => document.scrollingElement.scrollHeight;
    for (let y = 0; y < H(); y += innerHeight * 0.8) { scrollTo(0, y); await s(250); }
    scrollTo(0, H()); await s(400); scrollTo(0, 0); await s(700);
  });
}

// ---------------------------------------------------------------- the in-page checks (one width)
const PAGE_CHECKS = ({ w, h }) => {
  const out = [];
  const add = (level, id, where, msg) => out.push({ level, id, where, msg });
  const sel = (el, d = 0) => {
    if (!el || el === document.body || d > 2) return el === document.body ? 'body' : '';
    if (el.id) return '#' + el.id;
    let s = el.tagName.toLowerCase(); const c = [...el.classList].filter((x) => !/^(js-|is-)/.test(x)).slice(0, 2);
    if (c.length) s += '.' + c.join('.');
    const p = sel(el.parentElement, d + 1); return p ? p + ' > ' + s : s;
  };
  const cs = (el) => getComputedStyle(el);
  const visible = (el) => {
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const s = cs(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false;
      if (e.getAttribute('aria-hidden') === 'true') return false;
    }
    return true;
  };
  const mobile = w <= 480;

  // overflow: nothing wider than the screen
  const sw = document.scrollingElement.scrollWidth;
  if (sw > w + 1) {
    const wide = [...document.body.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > w + 1 && r.width > 0 && cs(e).position !== 'fixed'; })
      .filter((e) => !e.parentElement || e.parentElement.getBoundingClientRect().right <= w + 1).slice(0, 4).map(sel);
    add('FAIL', 'overflow', `${w}px`, `page is ${sw}px wide on a ${w}px screen: ` + (wide.length ? wide.join(' · ') : (document.querySelector('meta[name=viewport]') ? 'look for fixed widths' : 'no viewport meta, so the page lays out at desktop width')));
  }

  const interactive = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [tabindex]:not([tabindex="-1"])')].filter(visible);

  if (mobile) {
    // tap size (inline links inside running text are exempt)
    const small = interactive.filter((e) => {
      const r = e.getBoundingClientRect(); if (r.width >= 44 && r.height >= 44) return false;
      if (e.tagName === 'A' && e.parentElement && /^(P|LI|SPAN|TD|DD)$/.test(e.parentElement.tagName) && e.parentElement.textContent.trim().length > e.textContent.trim().length + 10) return false;
      return true;
    });
    if (small.length) add('FAIL', 'tap-size', `${w}px`, `${small.length} targets under 44×44px, e.g. ${small.slice(0, 4).map((e) => `${sel(e)} (${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)})`).join(' · ')}`);
    // collisions between interactive targets
    const rs = interactive.map((e) => [e, e.getBoundingClientRect()]); const hits = [];
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
      const [a, A] = rs[i], [b, B] = rs[j]; if (a.contains(b) || b.contains(a)) continue;
      const ix = Math.max(0, Math.min(A.right, B.right) - Math.max(A.left, B.left)), iy = Math.max(0, Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top));
      if (ix * iy > 0.2 * Math.min(A.width * A.height, B.width * B.height)) hits.push(`${sel(a)} × ${sel(b)}`);
    }
    if (hits.length) add('FAIL', 'collide', `${w}px`, `${hits.length} overlapping targets: ${hits.slice(0, 3).join(' · ')}`);
  }

  if (w === 1440 || !mobile) {
    // document basics
    if (!document.documentElement.lang) add('FAIL', 'lang', 'html', 'no lang attribute on <html>');
    if (!document.querySelector('meta[name=viewport]')) add('FAIL', 'viewport-meta', 'head', 'no <meta name="viewport">');
    if (!document.title.trim()) add('WARN', 'title', 'head', 'empty <title>');
    const h1 = document.querySelectorAll('h1'); if (!h1.length) add('FAIL', 'h1', 'page', 'no <h1>'); else if (h1.length > 1) add('WARN', 'h1', 'page', `${h1.length} <h1> elements`);
    let last = 0; for (const hEl of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) { const l = +hEl.tagName[1]; if (last && l > last + 1) { add('WARN', 'heading-skip', sel(hEl), `h${last} → h${l}`); break; } last = l; }
    const noAlt = [...document.images].filter((i) => !i.hasAttribute('alt')); if (noAlt.length) add('FAIL', 'img-alt', noAlt.slice(0, 3).map(sel).join(' · '), `${noAlt.length} images without alt (use alt="" for decorative)`);
    const broken = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.src); if (broken.length) add('FAIL', 'img-broken', broken.slice(0, 3).map((i) => i.src.split('/').pop()).join(' · '), `${broken.length} images failed to load`);
    const unlabeled = [...document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea')].filter((e) =>
      !(e.labels && e.labels.length) && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.title);
    if (unlabeled.length) add('FAIL', 'label', unlabeled.slice(0, 3).map(sel).join(' · '), `${unlabeled.length} form fields without a label`);

    // contrast (text on solid backgrounds; skipped over images/gradients)
    const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const bgOf = (el) => {
      let layers = [];
      for (let e = el; e; e = e.parentElement) {
        const s = cs(e); if (s.backgroundImage !== 'none') return null;
        const c = parse(s.backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
      }
      let base = [255, 255, 255];
      for (const c of layers.reverse()) base = base.map((v, i) => v * (1 - c[3]) + c[i] * c[3]);
      return base;
    };
    let low = [];
    const texts = [...document.querySelectorAll('body *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)).filter(visible).slice(0, 600);
    for (const e of texts) {
      const s = cs(e), fg = parse(s.color), bg = bgOf(e); if (!fg || !bg) continue;
      const f = fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]));
      const L1 = lum(f), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const size = parseFloat(s.fontSize), bold = +s.fontWeight >= 700, large = size >= 24 || (size >= 18.66 && bold);
      if (ratio < (large ? 3 : 4.5)) low.push(`${sel(e)} ${ratio.toFixed(2)}:1`);
    }
    if (low.length) add('FAIL', 'contrast', `${w}px`, `${low.length} text elements below AA, e.g. ${low.slice(0, 4).join(' · ')}`);

    // motion rules
    const all = [...document.querySelectorAll('body *')].slice(0, 4000);
    const tAll = all.filter((e) => { const s = cs(e); return s.transitionProperty.split(',').some((p) => p.trim() === 'all') && s.transitionDuration.split(',').some((d) => parseFloat(d) > 0); });
    if (tAll.length) add('FAIL', 'transition-all', tAll.slice(0, 3).map(sel).join(' · '), `${tAll.length} elements use transition: all (name the properties; motion.md §2)`);
    let scale0 = [];
    for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; }
      for (const r of rules) if (r.type === CSSRule.KEYFRAMES_RULE && /scale\(\s*0\s*[,)]/.test(r.cssText)) scale0.push('@keyframes ' + r.name); }
    if (scale0.length) add('WARN', 'scale-0', scale0.slice(0, 3).join(' · '), 'entrance from scale(0): start at scale(.9–.97) + opacity 0');
    const ctl = 'a, button, input, select, textarea, [role=button], th, td, tr, label';
    const loops = (document.getAnimations?.() || []).filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity && a.effect.target?.closest?.(ctl));
    if (loops.length) add('WARN', 'loop-on-control', loops.slice(0, 3).map((a) => sel(a.effect.target)).join(' · '), 'infinite animation on a control or data cell: loops belong to the life layer (motion.md §0)');

    // fonts
    const AI = /^(inter|geist|roboto|open sans|lato|poppins|montserrat|dm sans|manrope|outfit|sora|urbanist|space grotesk|satoshi)$/i;
    const fam = (el) => el ? cs(el).fontFamily.split(',')[0].replace(/["']/g, '').trim() : '';
    const disp = fam(document.querySelector('h1') || document.querySelector('h2'));
    if (disp && AI.test(disp)) add('WARN', 'ai-default-font', 'display heading', `display font is ${disp} (fine only if chosen at check-in 3; fonts.md)`);

    // copy
    const SLOP = /\b(supercharge[ds]?|unlock(s|ing)?|seamless(ly)?|revolutioni[sz]e[sd]?|next[- ]gen(eration)?|elevate[sd]?|all[- ]in[- ]one|game[- ]chang(er|ing)|cutting[- ]edge|effortless(ly)?|empower(s|ing)?|leverage|unleash(es|ed)?|take your .{1,30} to the next level|world[- ]class|blazing(ly)? fast)\b/i;
    const EMOJI = /\p{Extended_Pictographic}/u;
    for (const e of document.querySelectorAll('h1,h2,h3,button,[role=button],a.button,.btn')) {
      if (!visible(e)) continue; const t = e.textContent.trim();
      if (SLOP.test(t)) add('FAIL', 'copy-slop', sel(e), `"${t.slice(0, 60)}"`);
      else if (EMOJI.test(t)) add('FAIL', 'copy-emoji', sel(e), `emoji in a heading or button: "${t.slice(0, 40)}"`);
      else if (/^h[1-3]$/i.test(e.tagName) && /!\s*$/.test(t)) add('WARN', 'copy-exclaim', sel(e), `"${t.slice(0, 60)}"`);
    }
    const body = document.body.innerText; const m = body.match(new RegExp(SLOP.source, 'gi'));
    if (m && m.length) add('WARN', 'copy-slop-body', 'body', `${m.length} hype words in body copy: ${[...new Set(m.map((x) => x.toLowerCase()))].slice(0, 6).join(', ')}`);

    // RTL basics
    const rtl = document.documentElement.dir === 'rtl' || /^(ar|fa|ur|he)\b/i.test(document.documentElement.lang);
    if (rtl) {
      const tracked = texts.filter((e) => { const ls = cs(e).letterSpacing; return ls !== 'normal' && Math.abs(parseFloat(ls)) > 0.01; });
      if (tracked.length) add('FAIL', 'rtl-tracking', tracked.slice(0, 3).map(sel).join(' · '), 'letter-spacing on Arabic/Hebrew text must be 0 (rtl.md)');
      if (document.documentElement.dir !== 'rtl') add('FAIL', 'rtl-dir', 'html', 'RTL language without dir="rtl"');
    }

    // empty areas inside sections (airy design is fine; this only flags sections that are mostly nothing)
    const sections = [...document.querySelectorAll('section, main > *')].filter((s) => !s.parentElement.closest('section') && s.getBoundingClientRect().height > h * 0.4).slice(0, 20);
    for (const s of sections) {
      const R = s.getBoundingClientRect(); const content = [...s.querySelectorAll('*')].filter((e) => {
        if (!visible(e)) return false;
        if (/^(IMG|SVG|CANVAS|VIDEO|PICTURE|IFRAME|INPUT|BUTTON|TEXTAREA|SELECT)$/i.test(e.tagName)) return true;
        const st = cs(e); if (st.backgroundImage !== 'none') return true;
        return [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      });
      if (!content.length) continue;
      let area = 0; for (const e of content) { const r = e.getBoundingClientRect(); area += Math.max(0, Math.min(r.right, R.right) - Math.max(r.left, R.left)) * Math.max(0, Math.min(r.bottom, R.bottom) - Math.max(r.top, R.top)); }
      const empty = 1 - Math.min(1, area / (R.width * R.height));
      if (empty > 0.8) add('WARN', 'empty-area', sel(s), `${Math.round(empty * 100)}% of this ${Math.round(R.height)}px section is empty`);
    }

    // content still hidden after scrolling through (a reveal that never fired)
    const hidden = [...document.querySelectorAll('body *')].filter((e) => {
      if (!e.textContent.trim() || e.children.length > 3) return false;
      if (e.closest('[aria-hidden=true],[hidden],template,dialog:not([open]),[role=menu],[role=tooltip],[role=dialog],[popover],details:not([open])')) return false;
      const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
      for (let x = e; x && x !== document.body; x = x.parentElement) { const st = cs(x); if (+st.opacity < 0.05 || st.visibility === 'hidden') return true; }
      return false;
    });
    if (hidden.length) add('WARN', 'hidden-at-rest', hidden.slice(0, 3).map(sel).join(' · '), `${hidden.length} text elements still invisible after scrolling through (reveal never fired, or a closed menu)`);
  }
  return out;
};

// ---------------------------------------------------------------- run
try {
  for (const [w, h] of widths) {
    const page = await browser.newPage(); const errs = [];
    page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await open(page, w, h); await warmScroll(page);
    for (const f of await page.evaluate(PAGE_CHECKS, { w, h })) add(f.level, f.id, f.where, f.msg);
    if (errs.length) add('FAIL', 'console-error', `${w}px`, [...new Set(errs)].slice(0, 3).join(' | ').slice(0, 300));
    await page.screenshot({ path: path.join(outDir, `${w}.png`), fullPage: false });

    if (w <= 480) {   // also a 320px walk for anything past the screen
      await page.setViewport({ width: 320, height: 640, isMobile: true, hasTouch: true }); await sleep(400);
      const sw = await page.evaluate(() => document.scrollingElement.scrollWidth);
      if (sw > 321) add('FAIL', 'overflow-320', '320px', `page is ${sw}px wide on a 320px screen`);
    } else {
      // keyboard: walk Tab through the page; every stop must be visible and show focus
      await page.evaluate(() => scrollTo(0, 0));
      const seen = new Set(); let noRing = [], invisible = [];
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press('Tab');
        const f = await page.evaluate(() => {
          const e = document.activeElement; if (!e || e === document.body) return null;
          const s = getComputedStyle(e), r = e.getBoundingClientRect();
          const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
          const id = e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : '') + '[' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20) + ']';
          return { id, ring, shown: r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05 };
        });
        if (!f || seen.has(f.id)) break; seen.add(f.id);
        if (!f.shown) invisible.push(f.id); else if (!f.ring) noRing.push(f.id);
      }
      if (invisible.length) add('FAIL', 'tab-invisible', invisible.slice(0, 3).join(' · '), `${invisible.length} keyboard stops land on invisible elements`);
      if (noRing.length) add('WARN', 'focus-style', noRing.slice(0, 3).join(' · '), `${noRing.length} keyboard stops show no outline or ring (check :focus-visible styles)`);
      if (!seen.size) add('WARN', 'tab', 'page', 'Tab reaches nothing');
    }
    await page.close();
  }

  // reduced motion: the life layer must come to rest
  {
    const [w, h] = widths[0]; const page = await browser.newPage();
    await open(page, w, h, { reduced: true }); await sleep(2500);
    const r = await page.evaluate(async () => {
      const a0 = window.__raf; await new Promise((res) => setTimeout(res, 2000));
      const loops = (document.getAnimations?.() || []).filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity).length;
      return { rafPerSec: (window.__raf - a0) / 2, loops };
    });
    if (r.loops) add('FAIL', 'reduced-motion-loops', `${w}px`, `${r.loops} infinite CSS animations still run with prefers-reduced-motion: reduce`);
    if (r.rafPerSec > 20) add('WARN', 'reduced-motion-raf', `${w}px`, `a requestAnimationFrame loop still runs at ~${Math.round(r.rafPerSec)}/s under reduced motion (fine only if it renders a still scene on demand)`);
    await page.close();
  }

  // no JavaScript: how much of the content survives
  {
    const [w, h] = widths[0];
    const on = await browser.newPage(); await open(on, w, h); const tOn = await on.evaluate(() => document.body?.innerText.trim().length || 0); await on.close();
    const off = await browser.newPage(); await open(off, w, h, { js: false }); const tOff = await off.evaluate(() => document.body?.innerText.trim().length || 0); await off.close();
    if (tOn > 200 && tOff < tOn * 0.3) add('WARN', 'no-js', `${w}px`, `only ${Math.round((tOff / tOn) * 100)}% of the text renders without JavaScript (expected for apps; a landing page should still read)`);
  }
} finally { await browser.close(); }

// ---------------------------------------------------------------- report + rounds
const fails = findings.filter((f) => f.level === 'FAIL'), warns = findings.filter((f) => f.level === 'WARN');
state.rounds.push({ at: new Date().toISOString(), fails: fails.length, warns: warns.length, ids: [...new Set(fails.map((f) => f.id))] });
fs.writeFileSync(statePath, JSON.stringify(state, null, 1));
const round = state.rounds.length, max = state.max;
if (flag('json')) console.log(JSON.stringify({ round, max, findings }, null, 1));
else {
  console.log(`Ma-UI gate · ${target} · round ${round}/${max} · ${fails.length} FAIL · ${warns.length} WARN · screenshots in ${path.relative(process.cwd(), outDir)}/`);
  for (const f of [...fails, ...warns]) console.log(`${f.level === 'FAIL' ? '✗ FAIL' : '! WARN'}  ${f.id.padEnd(20)} ${f.where}  ${f.msg}`);
}
if (!fails.length) { if (!flag('json')) console.log('✓ no FAIL left. Review the WARNs, look at the screenshots, then show the user.'); process.exit(0); }
if (round < max) { if (!flag('json')) console.log(`→ fix the FAILs and run again (${max - round} rounds left).`); process.exit(2); }
if (!flag('json')) console.log('→ rounds used up: report the remaining FAILs to the user instead of looping.'); process.exit(3);
