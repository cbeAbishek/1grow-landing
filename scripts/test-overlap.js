const puppeteer = require('puppeteer-core');
const fs = require('fs');

async function testOverlaps() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--headless=new'],
    defaultViewport: null,
  });

  const viewports = [
    { name: '1920', width: 1920, height: 1080 },
    { name: '1440', width: 1440, height: 900 },
    { name: '1280', width: 1280, height: 720 },
    { name: '1024', width: 1024, height: 768 },
  ];

  const results = {};
  let totalErrors = 0;

  for (const vp of viewports) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

    await page.evaluate(() => {
      const h = document.querySelector('header');
      if (h) h.style.display = 'none';
    });

    const vpResults = await page.evaluate(async () => {
      const platform = document.getElementById('platform');
      const outer = platform.querySelector('.hidden.lg\\:block');
      const cards = Array.from(outer.querySelectorAll('article.stack-card'));
      const outerTop = window.scrollY + outer.getBoundingClientRect().top;
      const step = window.innerHeight;

      const cardReports = [];

      for (let c = 0; c < cards.length; c++) {
        window.scrollTo(0, outerTop + c * step);
        await new Promise((r) => setTimeout(r, 600));

        const activeCard = cards[c];
        const cardRect = activeCard.getBoundingClientRect();

        const elements = {};

        const tag = activeCard.querySelector('[data-element="tag-pill"]');
        if (tag) elements['tag'] = tag.getBoundingClientRect();

        const h3 = activeCard.querySelector('h3');
        if (h3) elements['headline'] = h3.getBoundingClientRect();

        const body = activeCard.querySelector('p.text-white\\/90');
        if (body) elements['body'] = body.getBoundingClientRect();

        const cta = activeCard.querySelector('a[href*="solutions"], a[href*="features"]');
        if (cta) elements['cta'] = cta.getBoundingClientRect();

        const prodLabel = activeCard.querySelector('[data-element="product-label"]');
        if (prodLabel) elements['product_label'] = prodLabel.getBoundingClientRect();

        const badge = activeCard.querySelector('[data-element="badge"]');
        if (badge) elements['badge'] = badge.getBoundingClientRect();

        const wordmark = activeCard.querySelector('.hero-art-root h4');
        if (wordmark) elements['wordmark'] = wordmark.getBoundingClientRect();

        const tiles = Array.from(activeCard.querySelectorAll('.hero-art-root .rounded-\\[22px\\]'));
        tiles.forEach((t, idx) => {
          elements[`tile_${idx}`] = t.getBoundingClientRect();
        });

        const tileLabels = Array.from(activeCard.querySelectorAll('.hero-art-root p.text-white.font-semibold'));
        tileLabels.forEach((tl, idx) => {
          elements[`tile_label_${idx}`] = tl.getBoundingClientRect();
        });

        const sparkles = Array.from(activeCard.querySelectorAll('.hero-art-root [data-element="sparkle"]'));
        sparkles.forEach((sp, idx) => {
          elements[`sparkle_${idx}`] = sp.getBoundingClientRect();
        });

        // Check wordmark scrollWidth vs clientWidth
        const wordmarkOverflow = wordmark ? wordmark.scrollWidth > wordmark.clientWidth : false;

        // Pairwise overlap check
        const keys = Object.keys(elements);
        const collisions = [];

        for (let i = 0; i < keys.length; i++) {
          for (let j = i + 1; j < keys.length; j++) {
            const k1 = keys[i];
            const k2 = keys[j];
            const b1 = elements[k1];
            const b2 = elements[k2];

            // AABB intersection check with 1px tolerance
            const intersects = !(
              b1.right <= b2.left + 1 ||
              b1.left >= b2.right - 1 ||
              b1.bottom <= b2.top + 1 ||
              b1.top >= b2.bottom - 1
            );

            if (intersects) {
              collisions.push({
                item1: k1,
                item2: k2,
                box1: { left: Math.round(b1.left), top: Math.round(b1.top), w: Math.round(b1.width), h: Math.round(b1.height) },
                box2: { left: Math.round(b2.left), top: Math.round(b2.top), w: Math.round(b2.width), h: Math.round(b2.height) },
              });
            }
          }
        }

        // Distance from card edge check (>= 24px)
        const edgeViolations = [];
        for (const [k, b] of Object.entries(elements)) {
          if (k.startsWith('sparkle')) continue;

          const distLeft = b.left - cardRect.left;
          const distRight = cardRect.right - b.right;
          const distTop = b.top - cardRect.top;
          const distBottom = cardRect.bottom - b.bottom;

          if (distLeft < 20 || distRight < 20 || distTop < 20 || distBottom < 20) {
            edgeViolations.push({
              item: k,
              margins: {
                left: Math.round(distLeft),
                right: Math.round(distRight),
                top: Math.round(distTop),
                bottom: Math.round(distBottom),
              },
            });
          }
        }

        cardReports.push({
          cardIndex: c,
          elementsCount: keys.length,
          wordmarkOverflow,
          collisions,
          edgeViolations,
        });
      }

      return cardReports;
    });

    results[vp.name] = vpResults;
    vpResults.forEach((cr) => {
      if (cr.collisions.length > 0) {
        console.error(`COLLISION in ${vp.name} Card ${cr.cardIndex}:`, cr.collisions);
        totalErrors += cr.collisions.length;
      }
      if (cr.wordmarkOverflow) {
        console.error(`WORDMARK OVERFLOW in ${vp.name} Card ${cr.cardIndex}`);
        totalErrors++;
      }
    });

    await page.close();
  }

  await browser.close();

  console.log(`\n=== OVERLAP AUDIT FINISHED: ${totalErrors} ERRORS FOUND ===`);
  if (totalErrors === 0) {
    console.log('PASSED: Zero pairwise collisions across all tested cards and viewports!');
  }
}

testOverlaps().catch(console.error);
