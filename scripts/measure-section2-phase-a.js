const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function runPhaseA() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--headless=new'],
    defaultViewport: null
  });

  const outDir = path.join(__dirname, '../docs/screens/section2-polish/before');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const baselineData = {
    viewports: {},
    wordmarkFit: {},
    overlapAudit: {},
  };

  const vps = [
    { name: '1920', width: 1920, height: 1080 },
    { name: '1440', width: 1440, height: 900 },
    { name: '1280', width: 1280, height: 720 },
  ];

  // 1. Measure geometry and overlaps on desktop viewports
  for (const vp of vps) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

    // Hide fixed top header to not block screenshots/calculations
    await page.evaluate(() => {
      const h = document.querySelector('header');
      if (h) h.style.display = 'none';
    });

    const pageData = await page.evaluate(async (vpWidth, vpHeight) => {
      const platform = document.getElementById('platform');
      if (!platform) return { error: 'No #platform found' };

      const header = platform.querySelector('.text-center');
      const leadP = header ? header.querySelector('p') : null;
      const outer = platform.querySelector('.hidden.lg\\:block');
      const stickyBox = outer ? outer.querySelector('.sticky') : null;
      const cards = stickyBox ? Array.from(stickyBox.querySelectorAll('article.stack-card')) : [];

      if (!outer || !stickyBox || cards.length === 0) return { error: 'Elements not found' };

      const outerRect = outer.getBoundingClientRect();
      const outerTop = window.scrollY + outerRect.top;
      const headerRect = header.getBoundingClientRect();
      const leadRect = leadP ? leadP.getBoundingClientRect() : headerRect;

      // Distance before stage pins (when scroll is just before outerTop)
      // Scroll so header is visible and outer stage is just reaching viewport top
      window.scrollTo(0, outerTop - 200);
      await new Promise(r => setTimeout(r, 200));

      const leadBefore = leadP.getBoundingClientRect();
      const card0Before = cards[0].getBoundingClientRect();
      const gapBeforePin = card0Before.top - leadBefore.bottom;

      // Scroll to card 0 settled (outerTop)
      window.scrollTo(0, outerTop);
      await new Promise(r => setTimeout(r, 400));

      const leadPinned = leadP.getBoundingClientRect();
      const card0Pinned = cards[0].getBoundingClientRect();
      const gapPinned = card0Pinned.top - leadPinned.bottom;

      const vpCenter = vpWidth / 2;
      const card0Center = card0Pinned.left + card0Pinned.width / 2;
      const card0Offset = card0Center - vpCenter;

      // Measure peeks at each settled card
      const peeks = {};
      const scrollTrackHeight = outer.clientHeight - vpHeight;
      const cardStep = scrollTrackHeight / 5; // 5 transitions for 6 cards

      for (let targetCard = 1; targetCard < cards.length; targetCard++) {
        window.scrollTo(0, outerTop + targetCard * cardStep);
        await new Promise(r => setTimeout(r, 400));

        const cardTgtRect = cards[targetCard].getBoundingClientRect();
        const prevPeeks = [];
        for (let p = 0; p < targetCard; p++) {
          const buriedRect = cards[p].getBoundingClientRect();
          prevPeeks.push({
            cardIndex: p,
            topDiffFromTarget: Math.round(cardTgtRect.top - buriedRect.top),
            topDiffFromPrev: p === 0 ? Math.round(cardTgtRect.top - buriedRect.top) : Math.round(cards[p].getBoundingClientRect().top - cards[p-1].getBoundingClientRect().top),
            height: Math.round(buriedRect.height),
            top: Math.round(buriedRect.top),
            visibleTopPeek: Math.round(cards[p+1].getBoundingClientRect().top - buriedRect.top)
          });
        }
        peeks[`settled_card_${targetCard}`] = prevPeeks;
      }

      // Reset to card 0 settled
      window.scrollTo(0, outerTop);
      await new Promise(r => setTimeout(r, 400));

      // Measure art zone
      const artZone = cards[0].querySelector('.hero-art-root');
      const artRect = artZone ? artZone.getBoundingClientRect() : null;

      return {
        card0: {
          width: Math.round(card0Pinned.width),
          height: Math.round(card0Pinned.height),
          left: Math.round(card0Pinned.left),
          right: Math.round(card0Pinned.right),
          center: Math.round(card0Center),
          vpCenter: Math.round(vpCenter),
          offsetFromCenter: Math.round(card0Offset),
        },
        leadToCardGapBeforePin: Math.round(gapBeforePin),
        leadToCardGapPinned: Math.round(gapPinned),
        peeks,
        artZone: artRect ? {
          width: Math.round(artRect.width),
          height: Math.round(artRect.height),
          left: Math.round(artRect.left),
          top: Math.round(artRect.top)
        } : null
      };
    }, vp.width, vp.height);

    baselineData.viewports[`${vp.width}x${vp.height}`] = pageData;

    // Overlap audit on active card at this viewport
    const overlaps = await page.evaluate(async () => {
      const activeCard = document.querySelector('article.stack-card[data-card-index="0"]');
      if (!activeCard) return [];

      // Find boxes of elements inside card:
      // tag, headline, body, cta, product label, badge, wordmark, tiles, tile labels, sparkles, ring
      const elements = {};

      const tag = activeCard.querySelector('.inline-flex.items-center.gap-2.rounded-full');
      if (tag) elements['tag'] = tag.getBoundingClientRect();

      const h3 = activeCard.querySelector('h3');
      if (h3) elements['headline'] = h3.getBoundingClientRect();

      const body = activeCard.querySelector('p.text-white\\/90');
      if (body) elements['body'] = body.getBoundingClientRect();

      const cta = activeCard.querySelector('a[href*="solutions"], a[href*="features"]');
      if (cta) elements['cta'] = cta.getBoundingClientRect();

      const prodLabel = activeCard.querySelector('.text-\\[17px\\].font-semibold');
      if (prodLabel) {
        const prodContainer = prodLabel.parentElement;
        elements['product_label'] = prodContainer ? prodContainer.getBoundingClientRect() : prodLabel.getBoundingClientRect();
      }

      const badge = activeCard.querySelector('.size-\\[68px\\]');
      if (badge) elements['badge'] = badge.getBoundingClientRect();

      const wordmark = activeCard.querySelector('.hero-art-root h4');
      if (wordmark) elements['wordmark'] = wordmark.getBoundingClientRect();

      // Big 3D symbol inside hero art
      const bigSymbol = activeCard.querySelector('.hero-art-root .animate-symbol-float');
      if (bigSymbol) elements['art_3d_symbol'] = bigSymbol.getBoundingClientRect();

      const tiles = Array.from(activeCard.querySelectorAll('.hero-art-root .rounded-\\[22px\\]'));
      tiles.forEach((t, idx) => {
        elements[`tile_${idx}`] = t.getBoundingClientRect();
      });

      const tileLabels = Array.from(activeCard.querySelectorAll('.hero-art-root p.text-white\\/92'));
      tileLabels.forEach((tl, idx) => {
        elements[`tile_label_${idx}`] = tl.getBoundingClientRect();
      });

      const sparkles = Array.from(activeCard.querySelectorAll('.hero-art-root .animate-pulse'));
      sparkles.forEach((sp, idx) => {
        elements[`sparkle_${idx}`] = sp.getBoundingClientRect();
      });

      const ring = activeCard.querySelector('.hero-art-root .animate-spin-slow');
      if (ring) elements['ring'] = ring.getBoundingClientRect();

      const cardRect = activeCard.getBoundingClientRect();

      // Pairwise overlap check
      const keys = Object.keys(elements);
      const overlappingPairs = [];

      for (let i = 0; i < keys.length; i++) {
        for (let j = i + 1; j < keys.length; j++) {
          const k1 = keys[i];
          const k2 = keys[j];
          const b1 = elements[k1];
          const b2 = elements[k2];

          // Check AABB intersection with tolerance of 1px
          const intersects = !(
            b1.right <= b2.left + 1 ||
            b1.left >= b2.right - 1 ||
            b1.bottom <= b2.top + 1 ||
            b1.top >= b2.bottom - 1
          );

          if (intersects) {
            overlappingPairs.push({
              item1: k1,
              item2: k2,
              rect1: { left: Math.round(b1.left), top: Math.round(b1.top), width: Math.round(b1.width), height: Math.round(b1.height) },
              rect2: { left: Math.round(b2.left), top: Math.round(b2.top), width: Math.round(b2.width), height: Math.round(b2.height) }
            });
          }
        }
      }

      return {
        cardBounds: { left: Math.round(cardRect.left), top: Math.round(cardRect.top), width: Math.round(cardRect.width), height: Math.round(cardRect.height) },
        elementsCount: keys.length,
        overlappingPairs
      };
    });

    baselineData.overlapAudit[`${vp.width}x${vp.height}`] = overlaps;
    await page.close();
  }

  // 2. Check wordmark scrollWidth vs clientWidth for each module card
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

    const wordmarkCheck = await page.evaluate(async () => {
      const platform = document.getElementById('platform');
      const outer = platform.querySelector('.hidden.lg\\:block');
      const cards = Array.from(platform.querySelectorAll('article.stack-card'));
      const outerTop = window.scrollY + outer.getBoundingClientRect().top;
      const scrollTrackHeight = outer.clientHeight - window.innerHeight;
      const step = scrollTrackHeight / 5;

      const results = [];
      for (let i = 0; i < cards.length; i++) {
        window.scrollTo(0, outerTop + i * step);
        await new Promise(r => setTimeout(r, 300));

        const card = cards[i];
        const wordmark = card.querySelector('.hero-art-root h4');
        const artZone = card.querySelector('.hero-art-root');

        if (wordmark && artZone) {
          results.push({
            cardIndex: i,
            text: wordmark.innerText.trim(),
            scrollWidth: wordmark.scrollWidth,
            clientWidth: wordmark.clientWidth,
            artZoneClientWidth: artZone.clientWidth,
            overflows: wordmark.scrollWidth > wordmark.clientWidth || wordmark.scrollWidth > artZone.clientWidth
          });
        }
      }
      return results;
    });

    baselineData.wordmarkFit = wordmarkCheck;
    await page.close();
  }

  // 3. Capture baseline screenshots
  const allVps = [
    { name: '1920', width: 1920, height: 1080 },
    { name: '1440', width: 1440, height: 900 },
    { name: '1280', width: 1280, height: 720 },
    { name: '1024', width: 1024, height: 768 },
    { name: '768', width: 768, height: 1024 },
    { name: '390', width: 390, height: 844 },
  ];

  for (const theme of ['light', 'dark']) {
    for (const vp of allVps) {
      const page = await browser.newPage();
      await page.setViewport({ width: vp.width, height: vp.height });
      await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

      if (theme === 'dark') {
        await page.evaluate(() => {
          document.documentElement.classList.add('dark');
          document.documentElement.setAttribute('data-theme', 'dark');
        });
        await new Promise(r => setTimeout(r, 200));
      }

      await page.evaluate(() => {
        const h = document.querySelector('header');
        if (h) h.style.display = 'none';
      });

      const platform = await page.$('#platform');
      if (!platform) {
        await page.close();
        continue;
      }

      const outerTop = await page.evaluate(() => {
        const p = document.getElementById('platform');
        const o = p.querySelector('.hidden.lg\\:block');
        return o ? window.scrollY + o.getBoundingClientRect().top : window.scrollY + p.getBoundingClientRect().top;
      });

      if (vp.width >= 1024) {
        // Desktop pinned stack: capture settled cards 0 to 5
        const trackHeight = await page.evaluate(() => {
          const o = document.querySelector('#platform .hidden.lg\\:block');
          return o ? o.clientHeight - window.innerHeight : 0;
        });
        const step = trackHeight / 5;

        for (let c = 0; c < 6; c++) {
          const targetY = outerTop + c * step;
          await page.evaluate((y) => window.scrollTo(0, y), targetY);
          await new Promise(r => setTimeout(r, 400));

          await page.screenshot({
            path: path.join(outDir, `settled_card_${c + 1}_${vp.name}_${theme}.png`),
          });
        }

        // Mid-transition frames for 1920 light (card 0->1 at 0.5, card 2->3 at 0.5, card 3->4 at 0.5)
        if (vp.width === 1920 && theme === 'light') {
          const midTrans = [
            { name: 'trans_0_to_1', targetY: outerTop + 0.5 * step },
            { name: 'trans_2_to_3', targetY: outerTop + 2.5 * step },
            { name: 'trans_3_to_4', targetY: outerTop + 3.5 * step },
          ];
          for (const mt of midTrans) {
            await page.evaluate((y) => window.scrollTo(0, y), mt.targetY);
            await new Promise(r => setTimeout(r, 400));
            await page.screenshot({
              path: path.join(outDir, `${mt.name}_${vp.name}_${theme}.png`),
            });
          }
        }
      } else {
        // Mobile / tablet: scroll to platform
        await page.evaluate(() => {
          const p = document.getElementById('platform');
          if (p) p.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
        await new Promise(r => setTimeout(r, 400));
        await page.screenshot({
          path: path.join(outDir, `mobile_overview_${vp.name}_${theme}.png`),
        });
      }

      await page.close();
    }
  }

  await browser.close();

  fs.writeFileSync(
    path.join(__dirname, '../docs/section2_phase_a_baseline.json'),
    JSON.stringify(baselineData, null, 2)
  );

  console.log('Phase A measurements complete!');
}

runPhaseA().catch(err => {
  console.error(err);
  process.exit(1);
});
