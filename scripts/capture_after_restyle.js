const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve('docs/screens/industry-restyle/after');
const seamsDir = path.join(outDir, 'seams');
const seamsDarkDir = path.join(outDir, 'seams_dark');
if (!fs.existsSync(seamsDir)) fs.mkdirSync(seamsDir, { recursive: true });
if (!fs.existsSync(seamsDarkDir)) fs.mkdirSync(seamsDarkDir, { recursive: true });

async function run() {
  console.log('--- Starting After Restyle Capture & Validation ---');
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true,
  });

  const pValues = [0, 0.05, 0.15, 0.25, 0.35, 0.5, 0.6, 0.75, 0.92, 1.0];
  const widths = [1440, 1920];
  const numericLog = {};

  for (const w of widths) {
    numericLog[w] = {};
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
    await page.evaluate(() => document.documentElement.classList.remove('dark'));
    await new Promise(r => setTimeout(r, 1000));

    // Ensure filter is "All Solutions"
    await page.evaluate(() => {
      const allTab = document.getElementById('tab-all');
      if (allTab) allTab.click();
    });
    await new Promise(r => setTimeout(r, 500));

    const stageMetrics = await page.evaluate(() => {
      const stageOuter = document.querySelector('.stage-outer');
      if (!stageOuter) return null;
      const rect = stageOuter.getBoundingClientRect();
      const top = window.scrollY + rect.top;
      const height = stageOuter.offsetHeight;
      return { top, height, vh: window.innerHeight };
    });

    if (!stageMetrics) {
      console.error('Stage outer not found for width', w);
      continue;
    }

    console.log(`Width ${w}px - Stage top: ${stageMetrics.top}, height: ${stageMetrics.height}`);

    for (const p of pValues) {
      const scrollY = stageMetrics.top + p * (stageMetrics.height - stageMetrics.vh);
      await page.evaluate((y) => window.scrollTo(0, y), scrollY);
      await new Promise(r => setTimeout(r, 350));

      const frameData = await page.evaluate((pVal) => {
        const panel = document.querySelector('.stage-panel');
        const caption = document.querySelector('.stage-caption');
        const cards = Array.from(document.querySelectorAll('.stage-card'));

        let panelInset = null;
        let radius = null;
        if (panel) {
          const style = window.getComputedStyle(panel);
          panelInset = parseFloat(style.left) || 0;
          radius = style.borderRadius;
        }

        let captionTop = null;
        if (caption) {
          const r = caption.getBoundingClientRect();
          captionTop = r.top;
        }

        const cardPositions = cards.map((c, idx) => {
          const rect = c.getBoundingClientRect();
          const title = c.querySelector('h3')?.textContent?.slice(0, 20) || `card-${idx}`;
          return {
            idx,
            title,
            x: Math.round(rect.x),
            y: Math.round(rect.y),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          };
        });

        return {
          p: pVal,
          panelInset: Math.round(panelInset),
          radius,
          captionTop: Math.round(captionTop),
          cardsCount: cards.length,
          cardPositions,
        };
      }, p);

      const pLabel = p.toFixed(2).replace('.', '_');
      const filename = path.join(outDir, `scrub-${w}-p${pLabel}.png`);
      await page.screenshot({ path: filename, fullPage: false });
      console.log(`Saved frame ${filename}`);
      numericLog[w][p] = frameData;
    }

    await page.close();
  }

  // Save numeric ground truth
  fs.writeFileSync(
    path.join(outDir, 'numeric-metrics.json'),
    JSON.stringify(numericLog, null, 2)
  );
  console.log('Saved numeric metrics ground truth.');

  // Seam Crops (Light Mode)
  const pageLight = await browser.newPage();
  await pageLight.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await pageLight.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await pageLight.evaluate(() => document.documentElement.classList.remove('dark'));
  await new Promise(r => setTimeout(r, 1000));

  const sectionIds = [
    'top',
    'platform',
    'industries',
    'problems-we-solve',
    'how-it-works',
    'features',
    'modules',
    'why-choose-us',
    'pricing',
    'blog',
    'faq',
    'contact',
  ];

  for (let i = 0; i < sectionIds.length; i++) {
    const secId = sectionIds[i];
    const seamCrop = await pageLight.evaluate((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const bottom = window.scrollY + rect.top + el.offsetHeight;
      return { bottom };
    }, secId);

    if (seamCrop) {
      // Scroll to seam boundary and crop 300px around it
      const cropY = Math.max(0, seamCrop.bottom - 150);
      await pageLight.evaluate((y) => window.scrollTo(0, y), cropY);
      await new Promise(r => setTimeout(r, 200));

      const seamFilename = path.join(seamsDir, `seam-${i + 1}-${secId}.png`);
      await pageLight.screenshot({
        path: seamFilename,
        clip: {
          x: 0,
          y: 0,
          width: 1440,
          height: 300,
        },
      });
      console.log(`Saved seam crop ${seamFilename}`);
    }
  }
  await pageLight.close();

  // Seam Crops (Dark Mode)
  const pageDark = await browser.newPage();
  await pageDark.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await pageDark.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await pageDark.evaluate(() => document.documentElement.classList.add('dark'));
  await new Promise(r => setTimeout(r, 1000));

  for (let i = 0; i < sectionIds.length; i++) {
    const secId = sectionIds[i];
    const seamCrop = await pageDark.evaluate((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const bottom = window.scrollY + rect.top + el.offsetHeight;
      return { bottom };
    }, secId);

    if (seamCrop) {
      const cropY = Math.max(0, seamCrop.bottom - 150);
      await pageDark.evaluate((y) => window.scrollTo(0, y), cropY);
      await new Promise(r => setTimeout(r, 200));

      const seamFilename = path.join(seamsDarkDir, `seam-dark-${i + 1}-${secId}.png`);
      await pageDark.screenshot({
        path: seamFilename,
        clip: {
          x: 0,
          y: 0,
          width: 1440,
          height: 300,
        },
      });
      console.log(`Saved dark seam crop ${seamFilename}`);
    }
  }
  await pageDark.close();

  // Mobile / Tablet Screenshots
  const responsiveTests = [
    { name: 'mobile-375', width: 375, height: 812 },
    { name: 'tablet-768', width: 768, height: 1024 },
  ];

  for (const resp of responsiveTests) {
    const pResp = await browser.newPage();
    await pResp.setViewport({ width: resp.width, height: resp.height, deviceScaleFactor: 1 });
    await pResp.goto('http://localhost:3000/#industries', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));
    const fn = path.join(outDir, `responsive-${resp.name}.png`);
    await pResp.screenshot({ path: fn, fullPage: false });
    console.log(`Saved responsive capture ${fn}`);
    await pResp.close();
  }

  // Reduced Motion Bento Test
  const pageReduced = await browser.newPage();
  await pageReduced.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pageReduced.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await pageReduced.goto('http://localhost:3000/#industries', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  const bentoFn = path.join(outDir, 'reduced-motion-bento.png');
  await pageReduced.screenshot({ path: bentoFn, fullPage: false });
  console.log(`Saved reduced motion bento capture ${bentoFn}`);
  await pageReduced.close();

  await browser.close();
  console.log('--- Capture Complete! ---');
}

run().catch((err) => {
  console.error('Capture error:', err);
  process.exit(1);
});
