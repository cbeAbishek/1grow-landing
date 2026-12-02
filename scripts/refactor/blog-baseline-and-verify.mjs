#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import puppeteer from 'puppeteer-core';

const ROOT = process.cwd();
const PORT = Number(process.env.VERIFY_PORT || 5055);
const BASE_URL = `http://127.0.0.1:${PORT}`;
const MODE = process.argv.includes('--verify') ? 'verify' : 'baseline';
const BASELINE_DIR = path.join(ROOT, 'docs/refactor/blog-baseline');
const OUT_DIR = MODE === 'verify' ? path.join(ROOT, 'docs/refactor/blog-verify') : BASELINE_DIR;

const VIEWPORTS = [
  { name: '1920', width: 1920, height: 1080 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1024', width: 1024, height: 800 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
];

function fetchHtml(route) {
  return new Promise((resolve, reject) => {
    http.get(`${BASE_URL}${route}`, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, html: data }));
    }).on('error', reject);
  });
}

function extractFingerprint(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';

  const metas = [...html.matchAll(/<meta\s+[^>]*>/gi)].map((m) => m[0]);
  const links = [...html.matchAll(/<link\s+[^>]*>/gi)].map((m) => m[0]);
  const jsonLds = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1].trim());
  const hrefs = [...html.matchAll(/href=["']([^"']+)["']/gi)].map((m) => m[1]);
  const cssChunks = [...new Set([...html.matchAll(/\/_next\/static\/[^"'\s]+\.css/g)].map((m) => m[0]))];
  const jsChunks = [...new Set([...html.matchAll(/\/_next\/static\/[^"'\s]+\.js/g)].map((m) => m[0]))];

  const strippedText = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    title,
    metas,
    links,
    jsonLds,
    hrefs,
    cssChunks,
    jsChunks,
    textSha1: crypto.createHash('sha1').update(strippedText).digest('hex'),
    textLength: strippedText.length,
  };
}

async function run() {
  fs.mkdirSync(path.join(OUT_DIR, 'screens'), { recursive: true });
  fs.mkdirSync(path.join(OUT_DIR, 'fingerprints'), { recursive: true });

  // 1. SSR Fingerprints
  const routes = ['/', '/pricing', '/blog'];
  const fingerprints = {};
  for (const r of routes) {
    const { status, html } = await fetchHtml(r);
    const fp = extractFingerprint(html);
    fp.status = status;
    fingerprints[r] = fp;
    const fname = r === '/' ? 'home' : r.slice(1);
    fs.writeFileSync(path.join(OUT_DIR, 'fingerprints', `${fname}.json`), JSON.stringify(fp, null, 2));
    console.log(`[SSR ${r}] status=${status}, css=${fp.cssChunks.length}, js=${fp.jsChunks.length}, jsonLd=${fp.jsonLds.length}, textLen=${fp.textLength}`);
  }

  // 2. Puppeteer screenshots & checks
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const consoleErrors = [];
  const runtimeChecks = {};

  for (const route of routes) {
    const routeName = route === '/' ? 'home' : route.slice(1);
    runtimeChecks[route] = { overflow: {}, functional: {} };

    for (const vp of VIEWPORTS) {
      for (const theme of ['light', 'dark']) {
        const page = await browser.newPage();
        await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
        await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(`${route} (${vp.name} ${theme}): ${msg.text()}`);
        });
        page.on('pageerror', (err) => {
          consoleErrors.push(`${route} (${vp.name} ${theme}) pageerror: ${err.message}`);
        });

        await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle2', timeout: 30000 });
        if (theme === 'dark') {
          await page.evaluate(() => {
            document.documentElement.classList.add('dark');
            document.documentElement.setAttribute('data-theme', 'dark');
          });
          await new Promise((r) => setTimeout(r, 250));
        } else {
          await page.evaluate(() => {
            document.documentElement.classList.remove('dark');
            document.documentElement.removeAttribute('data-theme');
          });
          await new Promise((r) => setTimeout(r, 250));
        }

        const dims = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        runtimeChecks[route].overflow[`${vp.name}_${theme}`] = dims;

        const outPng = path.join(OUT_DIR, 'screens', `${routeName}_${vp.name}_${theme}.png`);
        await page.screenshot({ path: outPng, fullPage: true });
        await page.close();
      }
    }
  }

  // 3. Blog-specific functional inspection at 1440x900
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/blog`, { waitUntil: 'networkidle2' });

    const blogInfo = await page.evaluate(() => {
      const h1 = document.querySelector('h1')?.textContent?.trim();
      const breadcrumb = [...document.querySelectorAll('nav[aria-label="Breadcrumb"] li')].map((li) => li.textContent?.trim());
      const searchInput = document.querySelector('input[type="search"]');
      const placeholder = searchInput?.getAttribute('placeholder');
      const cardLinks = [...document.querySelectorAll('main a[href^="/blog/"]')].map((a) => ({
        href: a.getAttribute('href'),
        text: a.textContent?.replace(/\s+/g, ' ').trim().slice(0, 120),
      }));
      return { h1, breadcrumb, placeholder, cardLinkCount: cardLinks.length, cardLinks };
    });

    // Test search autocomplete
    await page.type('input[type="search"]', 'ERP');
    await new Promise((r) => setTimeout(r, 200));
    const searchResults = await page.evaluate(() => {
      return [...document.querySelectorAll('ul a[href^="/blog/"]')].map((a) => a.getAttribute('href'));
    });

    runtimeChecks['/blog'].functional = { ...blogInfo, searchResultsForERP: searchResults };
    await page.close();
  }

  await browser.close();

  fs.writeFileSync(
    path.join(OUT_DIR, 'runtime-checks.json'),
    JSON.stringify({ consoleErrors, runtimeChecks }, null, 2)
  );
  console.log(`Done (${MODE}). Console errors: ${consoleErrors.length}`);

  // 4. If verify mode, compare protected routes '/' and '/pricing' against baseline
  if (MODE === 'verify') {
    let failed = false;
    for (const r of ['home', 'pricing']) {
      const baseFp = JSON.parse(fs.readFileSync(path.join(BASELINE_DIR, 'fingerprints', `${r}.json`), 'utf8'));
      const curFp = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'fingerprints', `${r}.json`), 'utf8'));
      const keys = ['title', 'metas', 'links', 'jsonLds', 'hrefs', 'cssChunks', 'jsChunks', 'textSha1'];
      for (const k of keys) {
        if (JSON.stringify(baseFp[k]) !== JSON.stringify(curFp[k])) {
          console.error(`PROTECTED SSR DIFF on ${r}.${k}!`);
          failed = true;
        }
      }
      for (const vp of VIEWPORTS) {
        for (const theme of ['light', 'dark']) {
          const fname = `${r}_${vp.name}_${theme}.png`;
          const b1 = fs.readFileSync(path.join(BASELINE_DIR, 'screens', fname));
          const b2 = fs.readFileSync(path.join(OUT_DIR, 'screens', fname));
          if (!b1.equals(b2)) {
            console.error(`PROTECTED SCREENSHOT DIFF: ${fname} (base ${b1.length}B vs cur ${b2.length}B)`);
            failed = true;
          }
        }
      }
    }
    if (failed) {
      console.error('PROTECTED ROUTE REGRESSION DETECTED!');
      process.exit(1);
    }
    console.log('PROTECTED ROUTE REGRESSION PASSED: / and /pricing are byte-identical in SSR & screenshots.');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
