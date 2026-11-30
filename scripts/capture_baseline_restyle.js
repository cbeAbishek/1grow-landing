const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve('docs/screens/industry-restyle/before');
const seamsDir = path.join(outDir, 'seams');
if (!fs.existsSync(seamsDir)) {
  fs.mkdirSync(seamsDir, { recursive: true });
}

async function run() {
  console.log('--- Starting Baseline Restyle Capture ---');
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
      console.error('Stage outer not found!');
      continue;
    }

    console.log(`Width ${w}px - Stage top: ${stageMetrics.top}, height: ${stageMetrics.height}`);

    for (const p of pValues) {
      // Calculate scroll position
      const scrollY = stageMetrics.top + p * (stageMetrics.height - stageMetrics.vh);
      await page.evaluate((y) => window.scrollTo(0, y), scrollY);
      await new Promise(r => setTimeout(r, 300));

      const frameData = await page.evaluate((pVal) => {
        const panel = document.querySelector('.stage-panel');
        const caption = document.querySelector('.stage-caption, .stage-panel p');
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
          const title = c.querySelector('h3, article')?.textContent?.slice(0, 20) || `card-${idx}`;
          return {
            idx,
            title,
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
          };
        });

        return {
          p: pVal,
          panelInset,
          radius,
          captionTop,
          cardsCount: cards.length,
          cardPositions,
        };
      }, p);

      numericLog[w][p] = frameData;

      const pStr = p.toFixed(2).replace('.', '_');
      const filename = `scrub-${w}-p${pStr}.png`;
      await page.screenshot({ path: path.join(outDir, filename) });
      console.log(`Saved ${filename}`);
    }

    await page.close();
  }

  // Save numeric log
  fs.writeFileSync(
    path.join(outDir, 'numeric-metrics.json'),
    JSON.stringify(numericLog, null, 2)
  );
  console.log('Saved numeric-metrics.json');

  // Capture Seam Crops at 1440x420 in light mode
  const seamPage = await browser.newPage();
  await seamPage.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await seamPage.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await seamPage.evaluate(() => document.documentElement.classList.remove('dark'));
  await new Promise(r => setTimeout(r, 1000));

  const sections = await seamPage.evaluate(() => {
    const list = Array.from(document.querySelectorAll('section, footer'));
    return list.map((sec, i) => {
      const rect = sec.getBoundingClientRect();
      const top = window.scrollY + rect.top;
      const height = sec.offsetHeight;
      const id = sec.id || `section-${i}`;
      return { id, top, height, bottom: top + height };
    });
  });

  console.log(`Found ${sections.length} sections for seam capture`);

  for (let i = 0; i < sections.length - 1; i++) {
    const secA = sections[i];
    const secB = sections[i + 1];
    const boundaryY = secA.bottom;

    // Scroll so boundary is roughly in the middle of 420px viewport
    await seamPage.setViewport({ width: 1440, height: 420 });
    await seamPage.evaluate((y) => window.scrollTo(0, y - 210), boundaryY);
    await new Promise(r => setTimeout(r, 300));

    const seamFilename = `seam-${i + 1}-${secA.id}-to-${secB.id}.png`;
    await seamPage.screenshot({ path: path.join(seamsDir, seamFilename) });
    console.log(`Saved seam crop: ${seamFilename}`);
  }

  await seamPage.close();
  await browser.close();
  console.log('--- Baseline Capture Complete! ---');
}

run().catch(console.error);
