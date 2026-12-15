const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve('docs/screens/industry-fix/before');
const seamsDir = path.resolve('docs/screens/industry-fix/before/seams');

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true,
  });

  const page = await browser.newPage();

  // 1. WAVE ROOT CAUSE MEASUREMENTS
  console.log('--- Measuring Wave Metrics ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));

  const waveReport = await page.evaluate(() => {
    function getWaveDetails(sectionSelector, waveSelector) {
      const section = document.querySelector(sectionSelector);
      const waveEl = section ? section.querySelector(waveSelector) : null;
      if (!waveEl) return { error: `Wave not found in ${sectionSelector}` };

      const svg = waveEl.querySelector('svg');
      const paths = svg ? Array.from(svg.querySelectorAll('path')) : [];

      const pathData = paths.map((p, i) => {
        let bbox = { x: 0, y: 0, width: 0, height: 0 };
        try {
          bbox = p.getBBox();
        } catch (e) {}
        return {
          index: i,
          d: p.getAttribute('d'),
          fill: p.getAttribute('fill') || window.getComputedStyle(p).fill,
          bbox: {
            x: Math.round(bbox.x * 10) / 10,
            y: Math.round(bbox.y * 10) / 10,
            width: Math.round(bbox.width * 10) / 10,
            height: Math.round(bbox.height * 10) / 10,
          },
        };
      });

      const waveRect = waveEl.getBoundingClientRect();
      const waveStyles = window.getComputedStyle(waveEl);

      // Check ancestors up to section
      const ancestors = [];
      let curr = waveEl.parentElement;
      while (curr && curr !== section.parentElement) {
        const s = window.getComputedStyle(curr);
        ancestors.push({
          tag: curr.tagName.toLowerCase(),
          id: curr.id || undefined,
          className: curr.className || undefined,
          overflow: s.overflow,
          contain: s.contain,
          clipPath: s.clipPath,
          height: s.height,
          maxHeight: s.maxHeight,
        });
        curr = curr.parentElement;
      }

      const secStyles = window.getComputedStyle(section);

      return {
        sectionId: sectionSelector,
        viewBox: svg ? svg.getAttribute('viewBox') : null,
        preserveAspectRatio: svg ? svg.getAttribute('preserveAspectRatio') : null,
        pathData,
        waveStyles: {
          position: waveStyles.position,
          bottom: waveStyles.bottom,
          marginBottom: waveStyles.marginBottom,
          transform: waveStyles.transform,
          height: waveStyles.height,
        },
        sectionStyles: {
          paddingBottom: secStyles.paddingBottom,
          minHeight: secStyles.minHeight,
          background: secStyles.backgroundColor,
        },
        ancestors,
      };
    }

    return {
      sec2To3: getWaveDetails('#platform', 'svg'),
      sec3To4: getWaveDetails('#industries', 'svg'),
    };
  });

  // Rendered wrapper height across viewports
  const wrapperHeights = {};
  for (const w of [1920, 1440, 1024, 768, 390]) {
    await page.setViewport({ width: w, height: 900 });
    await new Promise((r) => setTimeout(r, 200));
    const h = await page.evaluate(() => {
      const pWave = document.querySelector('#platform svg')?.parentElement;
      const iWave = document.querySelector('#industries svg')?.parentElement;
      return {
        sec2To3: pWave ? window.getComputedStyle(pWave).height : null,
        sec3To4: iWave ? window.getComputedStyle(iWave).height : null,
      };
    });
    wrapperHeights[w] = h;
  }
  waveReport.wrapperHeights = wrapperHeights;

  fs.writeFileSync(
    path.join(outDir, 'wave-root-cause.json'),
    JSON.stringify(waveReport, null, 2)
  );
  console.log('Saved wave-root-cause.json');

  // 2. SEAM CROPS (1440x480, light and dark)
  console.log('--- Capturing Seam Crops ---');
  await page.setViewport({ width: 1440, height: 900 });

  async function captureSeam(sectionSelector, outName) {
    const coord = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      // We want the wave at the bottom of the section
      return window.scrollY + rect.top + el.offsetHeight;
    }, sectionSelector);

    if (coord !== null) {
      // Scroll so the boundary is centered vertically
      await page.evaluate((y) => window.scrollTo(0, y - 240), coord);
      await new Promise((r) => setTimeout(r, 400));
      await page.screenshot({
        path: path.join(seamsDir, outName),
        clip: { x: 0, y: 0, width: 1440, height: 480 },
      });
      console.log(`Saved seam crop ${outName}`);
    }
  }

  // Light seams
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await new Promise((r) => setTimeout(r, 300));
  await captureSeam('#platform', 'seam-sec2-to-3-light.png');
  await captureSeam('#industries', 'seam-sec3-to-4-light.png');

  // Dark seams
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await new Promise((r) => setTimeout(r, 400));
  await captureSeam('#platform', 'seam-sec2-to-3-dark.png');
  await captureSeam('#industries', 'seam-sec3-to-4-dark.png');

  // Switch back to light mode for scrub baselines
  await page.evaluate(() => document.documentElement.classList.remove('dark'));

  // 3. BASELINE SCRUB FRAMES (1440 and 1920)
  console.log('--- Capturing Scrub Baselines ---');
  const pValues = [0, 0.05, 0.15, 0.25, 0.35, 0.5, 0.6, 0.75, 0.88, 0.92, 1.0];
  const numericMetrics = {};

  for (const w of [1440, 1920]) {
    await page.setViewport({ width: w, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 500));

    numericMetrics[w] = {};

    for (const targetP of pValues) {
      // Calculate scrollY corresponding to targetP
      const metrics = await page.evaluate(async (pTarget) => {
        const stageOuter = document.querySelector('.stage-outer');
        if (!stageOuter) return null;
        const rect = stageOuter.getBoundingClientRect();
        const outerTop = window.scrollY + rect.top;
        const outerH = stageOuter.offsetHeight;
        const scrollRange = outerH - window.innerHeight;
        const targetScrollY = outerTop + pTarget * scrollRange;

        window.scrollTo(0, targetScrollY);
        // Wait for framer-motion update
        await new Promise((res) => setTimeout(res, 120));

        // Read panel metrics
        const panel = document.querySelector('.stage-panel');
        const pRect = panel ? panel.getBoundingClientRect() : null;
        const pStyle = panel ? window.getComputedStyle(panel) : null;

        const caption = document.querySelector('.stage-caption');
        const capRect = caption ? caption.getBoundingClientRect() : null;

        // Read cards
        const cards = Array.from(document.querySelectorAll('.stage-card-outer'));
        const cardMetrics = cards.map((c, idx) => {
          const r = c.getBoundingClientRect();
          return {
            index: idx,
            x: Math.round(r.left),
            y: Math.round(r.top),
            width: Math.round(r.width),
            height: Math.round(r.height),
          };
        });

        // Determine nearest-to-center card (hero / focused)
        const centerX = window.innerWidth / 2;
        let minD = Infinity;
        let heroIdx = -1;
        cardMetrics.forEach((cm) => {
          const cardCenter = cm.x + cm.width / 2;
          const d = Math.abs(cardCenter - centerX);
          if (d < minD) {
            minD = d;
            heroIdx = cm.index;
          }
        });

        return {
          p: pTarget,
          panel: {
            insetX: pRect ? Math.round(pRect.left) : null,
            insetY: pRect ? Math.round(pRect.top) : null,
            width: pRect ? Math.round(pRect.width) : null,
            height: pRect ? Math.round(pRect.height) : null,
            borderRadius: pStyle ? pStyle.borderRadius : null,
          },
          captionTop: capRect ? Math.round(capRect.top) : null,
          heroIndex: heroIdx,
          cards: cardMetrics,
        };
      }, targetP);

      numericMetrics[w][`p_${targetP.toFixed(2)}`] = metrics;

      const pStr = targetP.toFixed(2).replace('.', '_');
      await page.screenshot({
        path: path.join(outDir, `scrub-${w}-p${pStr}.png`),
      });
      console.log(`Saved scrub-${w}-p${pStr}.png`);
    }
  }

  fs.writeFileSync(
    path.join(outDir, 'numeric-metrics.json'),
    JSON.stringify(numericMetrics, null, 2)
  );
  console.log('Saved numeric-metrics.json');

  await browser.close();
  console.log('--- Phase A Baseline Capture Complete ---');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
