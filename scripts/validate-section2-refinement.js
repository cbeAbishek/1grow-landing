const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function validateSection2() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const outDir = path.join(__dirname, '../docs/screens/section2/after');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const brainDir = '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857';

  const testVps = [
    { name: '1920', width: 1920, height: 1080 },
    { name: '1440', width: 1440, height: 900 },
    { name: '1280', width: 1280, height: 800 },
  ];

  const validationResults = {};

  for (const vp of testVps) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

    // Hide fixed header
    await page.evaluate(() => {
      const h = document.querySelector('header');
      if (h) h.style.display = 'none';
    });

    const metrics = await page.evaluate(async (vpWidth) => {
      const platform = document.getElementById('platform');
      const outer = platform ? platform.querySelector('[style*="calc(100dvh"]') : null;
      const stickyBox = outer ? outer.querySelector('.sticky') : null;
      const nav = stickyBox ? stickyBox.querySelector('nav') : null;
      const cards = stickyBox ? Array.from(stickyBox.querySelectorAll('article.stack-card')) : [];

      if (!outer || !stickyBox || cards.length === 0) return { error: 'Elements not found' };

      const outerRect = outer.getBoundingClientRect();
      const sectionTop = window.scrollY + outerRect.top;

      // Scroll to card 0 settled
      window.scrollTo(0, sectionTop);
      await new Promise(r => setTimeout(r, 600));

      const card0Rect = cards[0].getBoundingClientRect();
      const navRect = nav ? nav.getBoundingClientRect() : null;

      const vpCenter = vpWidth / 2;
      const cardCenter = card0Rect.left + card0Rect.width / 2;
      const offsetFromCenter = cardCenter - vpCenter;

      // CTA text check
      const ctaBtn = cards[0].querySelector('a[href*="/solutions"]');
      const ctaText = ctaBtn ? ctaBtn.innerText.replace(/\s+/g, ' ').trim() : '';

      // Top right badge size
      const badge = cards[0].querySelector('div[class*="size-[68px]"]');
      const badgeRect = badge ? badge.getBoundingClientRect() : null;

      // Hero art wordmark & tiles
      const heroArt = cards[0].querySelector('.hero-art-root');
      const wordmark = heroArt ? heroArt.querySelector('h4') : null;
      const tiles = heroArt ? Array.from(heroArt.querySelectorAll('.group')) : [];

      return {
        card0: {
          width: Math.round(card0Rect.width),
          height: Math.round(card0Rect.height),
          left: Math.round(card0Rect.left),
          right: Math.round(card0Rect.right),
          center: Math.round(cardCenter),
          vpCenter: Math.round(vpCenter),
          offsetFromCenter: Math.round(offsetFromCenter),
        },
        nav: navRect ? {
          left: Math.round(navRect.left),
          right: Math.round(navRect.right),
          width: Math.round(navRect.width),
          height: Math.round(navRect.height),
          gapToCard: Math.round(card0Rect.left - navRect.right),
        } : null,
        ctaText,
        badgeSize: badgeRect ? { width: Math.round(badgeRect.width), height: Math.round(badgeRect.height) } : null,
        art: {
          wordmark: wordmark ? wordmark.innerText.trim() : null,
          tileCount: tiles.length,
        }
      };
    }, vp.width);

    validationResults[`vp_${vp.name}`] = metrics;
    console.log(`Validation for ${vp.name}px:`, JSON.stringify(metrics, null, 2));
    await page.close();
  }

  // Capture after screenshots across all viewports in light and dark mode
  const allVps = [
    { name: '1920', width: 1920, height: 1080 },
    { name: '1440', width: 1440, height: 900 },
    { name: '1280', width: 1280, height: 800 },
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
        await new Promise(r => setTimeout(r, 300));
      }

      await page.evaluate(() => {
        const h = document.querySelector('header');
        if (h) h.style.display = 'none';
      });

      const sectionInfo = await page.evaluate(() => {
        const s = document.getElementById('platform');
        const track = s ? s.querySelector('[style*="calc(100dvh"]') : null;
        if (!track) return null;
        const rect = track.getBoundingClientRect();
        return {
          top: window.scrollY + rect.top,
          height: rect.height
        };
      });

      if (!sectionInfo) {
        await page.close();
        continue;
      }

      if (vp.width >= 1024) {
        // Desktop pinned stack: capture at cards 0 to 5
        const tVhPx = 0.9 * vp.height; // matching T_VH = 90
        for (let c = 0; c < 6; c++) {
          const scrollTarget = sectionInfo.top + c * tVhPx;
          await page.evaluate((y) => window.scrollTo(0, y), scrollTarget);
          await new Promise(r => setTimeout(r, 500));

          const shotName = `card_${c + 1}_${vp.name}_${theme}.png`;
          const shotPath = path.join(outDir, shotName);
          await page.screenshot({ path: shotPath });

          // Copy key shots to brain dir for artifacts
          if (c === 0 || c === 1) {
            fs.copyFileSync(shotPath, path.join(brainDir, shotName));
          }
        }
      } else {
        // Mobile / tablet: scroll to cards overview
        await page.evaluate(() => {
          const s = document.getElementById('platform');
          if (s) s.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
        await new Promise(r => setTimeout(r, 500));
        const shotName = `overview_${vp.name}_${theme}.png`;
        const shotPath = path.join(outDir, shotName);
        await page.screenshot({ path: shotPath });
        fs.copyFileSync(shotPath, path.join(brainDir, shotName));
      }

      await page.close();
    }
  }

  await browser.close();
  fs.writeFileSync(
    path.join(__dirname, '../docs/section2_validation_results.json'),
    JSON.stringify(validationResults, null, 2)
  );

  console.log('Section 2 refinement validation complete!');
}

validateSection2().catch(console.error);
