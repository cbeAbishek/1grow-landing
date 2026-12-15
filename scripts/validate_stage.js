const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve('docs/screens/industry-stage');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function runValidation() {
  console.log('--- Starting Comprehensive Industry Stage Validation ---');
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await new Promise(r => setTimeout(r, 2000));

  // 1. Get stage coordinates
  const stageInfo = await page.evaluate(() => {
    const el = document.querySelector('.stage-outer');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    return {
      top: rect.top + scrollTop,
      height: el.offsetHeight,
      vh: window.innerHeight,
    };
  });

  console.log('Stage info:', stageInfo);
  if (!stageInfo) {
    console.error('Stage element not found!');
    process.exit(1);
  }

  const travelH = stageInfo.height - stageInfo.vh;

  // 2. Scrub frames at 1440px
  const pValues = [0, 0.05, 0.15, 0.25, 0.35, 0.50, 0.60, 0.75, 0.92, 1.0];
  for (const p of pValues) {
    const scrollTarget = stageInfo.top + p * travelH;
    await page.evaluate((target) => window.scrollTo(0, target), scrollTarget);
    await new Promise(r => setTimeout(r, 250));

    const filename = `scrub-1440-p${p.toFixed(2).replace('.', '_')}.png`;
    await page.screenshot({
      path: path.join(outDir, filename),
    });
    console.log(`Captured frame p=${p}: ${filename}`);

    // Verify pinning
    const isPinned = await page.evaluate(() => {
      const sticky = document.querySelector('.stage-sticky');
      if (!sticky) return false;
      const r = sticky.getBoundingClientRect();
      return Math.abs(r.top) <= 2;
    });

    if (p > 0 && p < 1) {
      if (!isPinned) console.warn(`Warning: stage not pinned at p=${p}`);
    }
  }

  // 3. Bidirectional test: scroll back up to 0.75, 0.35, 0.05
  console.log('Testing bidirectional reverse scroll...');
  for (const p of [0.75, 0.35, 0.05]) {
    const scrollTarget = stageInfo.top + p * travelH;
    await page.evaluate((target) => window.scrollTo(0, target), scrollTarget);
    await new Promise(r => setTimeout(r, 250));

    const filename = `scrub-reverse-1440-p${p.toFixed(2).replace('.', '_')}.png`;
    await page.screenshot({
      path: path.join(outDir, filename),
    });
    console.log(`Captured reverse frame p=${p}: ${filename}`);
  }

  // 4. Test Filter Tabs (All, Training, Rental, Event)
  console.log('Testing filter tabs...');
  const filters = ['training', 'rental', 'event', 'all'];
  for (const f of filters) {
    await page.evaluate((filterId) => {
      const btn = document.getElementById(`tab-${filterId}`);
      if (btn) btn.click();
    }, f);
    await new Promise(r => setTimeout(r, 800));

    const tabShot = `filter-${f}-1440.png`;
    await page.screenshot({
      path: path.join(outDir, tabShot),
    });
    console.log(`Captured filter ${f}: ${tabShot}`);

    // Count rendered cards
    const cardCount = await page.evaluate(() => {
      return document.querySelectorAll('article[aria-label^="1Grow solution"]').length;
    });
    console.log(`Filter ${f} rendered ${cardCount} cards`);
  }

  // Reset filter to 'all'
  await page.evaluate(() => {
    const btn = document.getElementById('tab-all');
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 600));

  // 5. Overflow and truncation check across screen widths
  console.log('Checking overflow, overlap & text truncation...');
  const testWidths = [1920, 1440, 1024, 768, 390];
  for (const w of testWidths) {
    await page.setViewport({ width: w, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise(r => setTimeout(r, 500));

    const metrics = await page.evaluate(() => {
      const sec = document.getElementById('industries');
      const secW = sec ? sec.scrollWidth : 0;
      const winW = window.innerWidth;
      const secHasOverflow = secW > winW;
      const docW = document.documentElement.scrollWidth;

      // Check text truncation on descriptions in Section 3
      const descs = Array.from(document.querySelectorAll('article[aria-label^="1Grow solution"] p'));
      const truncated = descs.some(p => p.scrollHeight > p.clientHeight + 2);

      return { docW, winW, secW, secHasOverflow, truncated };
    });

    console.log(`Width ${w}px: section3_overflow=${metrics.secHasOverflow} (secW=${metrics.secW}, winW=${metrics.winW}, docW=${metrics.docW}), truncated=${metrics.truncated}`);

    // Capture responsive views
    await page.screenshot({
      path: path.join(outDir, `responsive-${w}.png`),
    });
  }

  // 6. Reduced Motion Check
  console.log('Testing prefers-reduced-motion...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  await page.screenshot({
    path: path.join(outDir, 'reduced-motion-1440.png'),
  });
  console.log('Captured reduced-motion-1440.png');

  // 7. Seam verification light & dark
  console.log('Capturing post-implementation seam crops...');
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await new Promise(r => setTimeout(r, 1000));

  const seamInfo = await page.evaluate(() => {
    const el = document.getElementById('industries');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    return { top: rect.top + scrollTop };
  });

  if (seamInfo) {
    await page.screenshot({
      path: path.join(outDir, 'seam-after-light-1440.png'),
      clip: {
        x: 0,
        y: Math.max(0, seamInfo.top - 120),
        width: 1440,
        height: 240,
      },
    });
    console.log('Saved seam-after-light-1440.png');

    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    });
    await new Promise(r => setTimeout(r, 1000));

    await page.screenshot({
      path: path.join(outDir, 'seam-after-dark-1440.png'),
      clip: {
        x: 0,
        y: Math.max(0, seamInfo.top - 120),
        width: 1440,
        height: 240,
      },
    });
    console.log('Saved seam-after-dark-1440.png');
  }

  await browser.close();
  console.log('--- Validation Complete! All frames and tests captured successfully ---');
}

runValidation().catch((err) => {
  console.error('Validation script error:', err);
  process.exit(1);
});
