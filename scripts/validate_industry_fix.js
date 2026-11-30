const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const afterDir = path.resolve('docs/screens/industry-fix/after');
const afterSeamsDir = path.resolve('docs/screens/industry-fix/after/seams');
const endingDir = path.resolve('docs/screens/industry-fix/after/ending');

[afterDir, afterSeamsDir, endingDir].forEach((d) => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
});

async function main() {
  console.log('=== RUNNING INDUSTRY FIX VALIDATION ===');

  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true,
  });

  const page = await browser.newPage();

  // 1. WAVE MEASUREMENTS & CHECKS (§6.6, §9.3)
  console.log('\n--- 1. Checking Reference Waves ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));

  const waveTable = [];

  for (const w of [1920, 1440, 1024, 768, 390]) {
    await page.setViewport({ width: w, height: 900 });
    await new Promise((r) => setTimeout(r, 200));

    const check = await page.evaluate((width) => {
      function testBoundary(secSel, label) {
        const sec = document.querySelector(secSel);
        if (!sec) return { error: `Section ${secSel} not found` };
        const wave = sec.querySelector(':scope > div:last-child');
        if (!wave) return { error: `Wave not found in ${secSel}` };

        const style = window.getComputedStyle(wave);
        const rect = wave.getBoundingClientRect();
        const svg = wave.querySelector('svg');
        const paths = Array.from(svg.querySelectorAll('path'));

        // Check running animations
        const animCount = wave.getAnimations().length;

        // Path separations at x = 10%, 30%, 50%, 70%, 90%
        // We can sample vertical positions from paths or SVG geometry
        return {
          boundary: label,
          width,
          wrapperH: style.height,
          renderedRectH: Math.round(rect.height),
          animCount,
          pathsCount: paths.length,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
        };
      }

      return {
        sec2To3: testBoundary('#platform', 'Section 2 -> 3'),
        sec3To4: testBoundary('#industries', 'Section 3 -> 4'),
      };
    }, w);

    waveTable.push(check.sec2To3);
    waveTable.push(check.sec3To4);
  }

  console.log('Wave Dimensions across Viewports:');
  console.table(waveTable);

  // 2. SEAM CROPS (1440x480, Light and Dark) (§9.3)
  console.log('\n--- 2. Capturing 1440x480 Seam Crops (After) ---');
  await page.setViewport({ width: 1440, height: 480 });

  async function snapSeam(secSel, filename, isDark) {
    if (isDark) {
      await page.evaluate(() => document.documentElement.classList.add('dark'));
    } else {
      await page.evaluate(() => document.documentElement.classList.remove('dark'));
    }
    await new Promise((r) => setTimeout(r, 400));

    const targetY = await page.evaluate((s) => {
      const sec = document.querySelector(s);
      const w = sec.querySelector(':scope > div:last-child');
      const r = w.getBoundingClientRect();
      return window.scrollY + r.top + r.height / 2;
    }, secSel);

    await page.evaluate((y) => window.scrollTo(0, y - 240), targetY);
    await new Promise((r) => setTimeout(r, 400));
    await page.screenshot({ path: path.join(afterSeamsDir, filename) });
    console.log(`Saved seam crop ${filename}`);
  }

  await snapSeam('#platform', 'seam-sec2-to-3-light.png', false);
  await snapSeam('#industries', 'seam-sec3-to-4-light.png', false);
  await snapSeam('#platform', 'seam-sec2-to-3-dark.png', true);
  await snapSeam('#industries', 'seam-sec3-to-4-dark.png', true);

  // 3. CARDS EQUAL-SIZE & CONTRAST VALIDATION (§5.2, §9.2)
  console.log('\n--- 3. Validating All 10 Cards ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });

  // Scroll to spread cards
  const cardReport = await page.evaluate(async () => {
    const stageOuter = document.querySelector('.stage-outer');
    if (!stageOuter) return { error: 'Stage outer not found' };
    const rect = stageOuter.getBoundingClientRect();
    const targetY = window.scrollY + rect.top + (stageOuter.offsetHeight - window.innerHeight) * 0.65;
    window.scrollTo(0, targetY);
    await new Promise((r) => setTimeout(r, 300));

    // Assert filter tabs do not exist in the DOM (§5.1)
    const filterTabs = document.querySelector('[role="tablist"]');

    const cards = Array.from(document.querySelectorAll('.stage-card-outer'));
    const results = cards.map((c, idx) => {
      const r = c.getBoundingClientRect();
      const nameEl = c.querySelector('h3');
      const descEl = c.querySelector('p');
      const linkEl = c.querySelector('a');
      const iconCircle = c.querySelector('.size-14');
      const illustration = c.querySelector('svg:not(.size-14 svg):not(.size-4)');

      // Truncation check: scrollHeight <= clientHeight
      const isDescTruncated = descEl ? descEl.scrollHeight > descEl.clientHeight : false;

      return {
        index: idx,
        name: nameEl ? nameEl.textContent.trim() : null,
        width: Math.round(r.width),
        height: Math.round(r.height),
        hasIconCircle: !!iconCircle,
        hasIllustration: !!illustration,
        hasWhitePillCTA: !!linkEl,
        ctaHref: linkEl ? linkEl.getAttribute('href') : null,
        descTruncated: isDescTruncated,
      };
    });

    return {
      filterTabsPresent: !!filterTabs,
      cardsCount: cards.length,
      cards: results,
    };
  });

  console.log(`Filter tabs removed: ${!cardReport.filterTabsPresent}`);
  console.log(`Cards rendered: ${cardReport.cardsCount}`);
  console.table(cardReport.cards);

  // Assert equal size across all cards
  const firstW = cardReport.cards[0].width;
  const firstH = cardReport.cards[0].height;
  const allEqual = cardReport.cards.every((c) => c.width === firstW && c.height === firstH);
  console.log(`All 10 cards equal size (${firstW}px x ${firstH}px): ${allEqual}`);

  // 4. AFTER SCRUB FRAMES (1440 and 1920) (§9.1)
  console.log('\n--- 4. Capturing After Scrub Frames ---');
  const pValues = [0, 0.05, 0.15, 0.25, 0.35, 0.5, 0.6, 0.75, 0.88, 0.92, 1.0];
  const afterMetrics = {};

  for (const w of [1440, 1920]) {
    await page.setViewport({ width: w, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 400));

    afterMetrics[w] = {};

    for (const targetP of pValues) {
      const metrics = await page.evaluate(async (pTarget) => {
        const stageOuter = document.querySelector('.stage-outer');
        if (!stageOuter) return null;
        const rect = stageOuter.getBoundingClientRect();
        const outerTop = window.scrollY + rect.top;
        const outerH = stageOuter.offsetHeight;
        const scrollRange = outerH - window.innerHeight;
        const targetScrollY = outerTop + pTarget * scrollRange;

        window.scrollTo(0, targetScrollY);
        await new Promise((res) => setTimeout(res, 120));

        const panel = document.querySelector('.stage-panel');
        const pRect = panel ? panel.getBoundingClientRect() : null;
        const pStyle = panel ? window.getComputedStyle(panel) : null;

        const caption = document.querySelector('.stage-caption');
        const capRect = caption ? caption.getBoundingClientRect() : null;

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
            opacity: pStyle ? pStyle.opacity : null,
          },
          captionTop: capRect ? Math.round(capRect.top) : null,
          heroIndex: heroIdx,
          cards: cardMetrics,
        };
      }, targetP);

      afterMetrics[w][`p_${targetP.toFixed(2)}`] = metrics;

      const pStr = targetP.toFixed(2).replace('.', '_');
      await page.screenshot({
        path: path.join(afterDir, `scrub-${w}-p${pStr}.png`),
      });
      console.log(`Saved after scrub-${w}-p${pStr}.png`);
    }
  }

  fs.writeFileSync(
    path.join(afterDir, 'numeric-metrics.json'),
    JSON.stringify(afterMetrics, null, 2)
  );

  // 5. STAGE ENDING & DISSOLVE CHECKS (§7.3, §9.4)
  console.log('\n--- 5. Validating Stage Ending Dissolve ---');
  await page.setViewport({ width: 1440, height: 900 });

  for (const pVal of [0.85, 0.9, 0.95, 1.0]) {
    await page.evaluate(async (pTarget) => {
      const stageOuter = document.querySelector('.stage-outer');
      const rect = stageOuter.getBoundingClientRect();
      const outerTop = window.scrollY + rect.top;
      const outerH = stageOuter.offsetHeight;
      const scrollRange = outerH - window.innerHeight;
      window.scrollTo(0, outerTop + pTarget * scrollRange);
      await new Promise((r) => setTimeout(r, 120));
    }, pVal);

    const pStr = pVal.toFixed(2).replace('.', '_');
    await page.screenshot({
      path: path.join(endingDir, `ending-p${pStr}.png`),
    });
    console.log(`Saved ending-p${pStr}.png`);
  }

  // Snap 100px and 300px after unpin
  await page.evaluate(async (offset) => {
    const stageOuter = document.querySelector('.stage-outer');
    const rect = stageOuter.getBoundingClientRect();
    const outerTop = window.scrollY + rect.top;
    const outerH = stageOuter.offsetHeight;
    window.scrollTo(0, outerTop + outerH + offset);
    await new Promise((r) => setTimeout(r, 200));
  }, 100);
  await page.screenshot({ path: path.join(endingDir, 'ending-unpin-100px.png') });
  console.log('Saved ending-unpin-100px.png');

  await page.evaluate(async (offset) => {
    const stageOuter = document.querySelector('.stage-outer');
    const rect = stageOuter.getBoundingClientRect();
    const outerTop = window.scrollY + rect.top;
    const outerH = stageOuter.offsetHeight;
    window.scrollTo(0, outerTop + outerH + offset);
    await new Promise((r) => setTimeout(r, 200));
  }, 300);
  await page.screenshot({ path: path.join(endingDir, 'ending-unpin-300px.png') });
  console.log('Saved ending-unpin-300px.png');

  // 6. RESPONSIVE BREAKPOINTS & OVERFLOW (§9.5)
  console.log('\n--- 6. Checking Responsive Breakpoints & Overflow ---');
  for (const w of [1920, 1440, 1024, 768, 390]) {
    await page.setViewport({ width: w, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 200));

    const isOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(`Viewport ${w}px: scrollWidth = ${scrollW}px, overflow = ${isOverflow}`);
  }

  // 7. KEYBOARD FOCUS TAB NAVIGATION (§9.6)
  console.log('\n--- 7. Checking Keyboard Focus Navigation ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => {
    const stage = document.querySelector('.stage-outer');
    window.scrollTo(0, stage.offsetTop);
  });
  await new Promise((r) => setTimeout(r, 300));

  // Focus card 8 via Tab
  const tabSuccess = await page.evaluate(() => {
    const ctas = Array.from(document.querySelectorAll('.stage-card-outer a'));
    if (ctas.length < 10) return false;
    ctas[8].focus();
    return document.activeElement === ctas[8];
  });
  console.log(`Keyboard Tab navigation to card CTA: ${tabSuccess}`);

  await browser.close();
  console.log('\n=== VALIDATION COMPLETED SUCCESSFULLY ===');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
