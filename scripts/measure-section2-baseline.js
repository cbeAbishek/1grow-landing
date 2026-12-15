const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function measureBaseline() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const outDir = path.join(__dirname, '../docs/screens/section2/before');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const results = {};

  for (const width of [1920, 1440]) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 900 });
    await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

    // Hide fixed header
    await page.evaluate(() => {
      const h = document.querySelector('header');
      if (h) h.style.display = 'none';
    });

    // Check sticky ancestors
    const stickySafety = await page.evaluate(() => {
      const el = document.getElementById('platform');
      const issues = [];
      let parent = el ? el.parentElement : null;
      while (parent && parent !== document.body) {
        const cs = window.getComputedStyle(parent);
        if (cs.overflow !== 'visible' && !cs.overflow.includes('clip')) {
          issues.push({ tag: parent.tagName, className: parent.className, overflow: cs.overflow });
        }
        if (cs.transform !== 'none') {
          issues.push({ tag: parent.tagName, className: parent.className, transform: cs.transform });
        }
        parent = parent.parentElement;
      }
      return issues;
    });

    // Scroll to section start
    const metrics = await page.evaluate(async (vpWidth) => {
      const platform = document.getElementById('platform');
      const outer = platform.querySelector('.relative.hidden.lg\\:block') || platform.querySelector('[style*="calc(100dvh"]');
      const stickyBox = outer ? outer.querySelector('.sticky') : null;
      const nav = stickyBox ? stickyBox.querySelector('nav') : null;
      const cards = stickyBox ? Array.from(stickyBox.querySelectorAll('article.stack-card')) : [];

      if (!outer || !stickyBox || cards.length === 0) return { error: 'Elements not found' };

      const outerRect = outer.getBoundingClientRect();
      const sectionTop = window.scrollY + outerRect.top;

      // Scroll to card 0 settled
      window.scrollTo(0, sectionTop);
      await new Promise(r => setTimeout(r, 400));

      const card0Rect = cards[0].getBoundingClientRect();
      const navRect = nav ? nav.getBoundingClientRect() : null;

      const vpCenter = vpWidth / 2;
      const cardCenter = card0Rect.left + card0Rect.width / 2;
      const offsetFromCenter = cardCenter - vpCenter;

      // Check nav items
      let navItems = [];
      let activePillRect = null;
      if (nav) {
        const btns = Array.from(nav.querySelectorAll('button'));
        navItems = btns.map(b => {
          const r = b.getBoundingClientRect();
          const span = b.querySelector('span');
          return {
            text: b.innerText.trim(),
            rect: { left: r.left, top: r.top, width: r.width, height: r.height },
            fontSize: span ? window.getComputedStyle(span).fontSize : null,
          };
        });
        const pill = nav.querySelector('[class*="salesforce-style-nav-pill"]') || nav.querySelector('.bg-white');
        if (pill) {
          const pr = pill.getBoundingClientRect();
          activePillRect = { width: pr.width, height: pr.height };
        }
      }

      // Check peek at card 1 (when card 1 is active, card 0 is buried)
      // Scroll to card 1 settled: sectionTop + 1 * (0.8 * window.innerHeight)
      const tVhPx = 0.8 * window.innerHeight;
      window.scrollTo(0, sectionTop + 1 * tVhPx);
      await new Promise(r => setTimeout(r, 400));

      const card0_at_1 = cards[0].getBoundingClientRect();
      const card1_at_1 = cards[1].getBoundingClientRect();
      const peek1 = card1_at_1.top - card0_at_1.top;

      // Scroll to card 2 settled: sectionTop + 2 * tVhPx
      window.scrollTo(0, sectionTop + 2 * tVhPx);
      await new Promise(r => setTimeout(r, 400));

      const card0_at_2 = cards[0].getBoundingClientRect();
      const card1_at_2 = cards[1].getBoundingClientRect();
      const card2_at_2 = cards[2].getBoundingClientRect();
      const peek1_at_2 = card2_at_2.top - card1_at_2.top;
      const peek2_at_2 = card1_at_2.top - card0_at_2.top;

      // Reset scroll
      window.scrollTo(0, sectionTop);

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
          activePillRect,
          itemCount: navItems.length,
          itemPitch: navItems.length > 1 ? Math.round(navItems[1].rect.top - navItems[0].rect.top) : 0,
        } : null,
        peeks: {
          card0_when_card1_active: Math.round(peek1),
          card1_when_card2_active: Math.round(peek1_at_2),
          card0_when_card2_active: Math.round(peek2_at_2),
        }
      };
    }, width);

    results[`vp_${width}`] = { metrics, stickySafety };
    console.log(`Results for ${width}px:`, JSON.stringify(metrics, null, 2));
    await page.close();
  }

  // Capture baseline screenshots across viewports for all 6 cards
  const captureVps = [
    { name: '1920', width: 1920, height: 1080 },
    { name: '1440', width: 1440, height: 900 },
    { name: '1280', width: 1280, height: 800 },
    { name: '1024', width: 1024, height: 768 },
    { name: '768', width: 768, height: 1024 },
    { name: '390', width: 390, height: 844 },
  ];

  for (const theme of ['light', 'dark']) {
    for (const vp of captureVps) {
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
        if (!s) return null;
        const rect = s.getBoundingClientRect();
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
        const tVhPx = 0.8 * vp.height;
        for (let c = 0; c < 6; c++) {
          const scrollTarget = sectionInfo.top + c * tVhPx;
          await page.evaluate((y) => window.scrollTo(0, y), scrollTarget);
          await new Promise(r => setTimeout(r, 400));

          const shotName = `card_${c + 1}_${vp.name}_${theme}.png`;
          await page.screenshot({
            path: path.join(outDir, shotName)
          });
        }
      } else {
        // Mobile / tablet: scroll to card 1 & card 2
        await page.evaluate(() => {
          const s = document.getElementById('platform');
          if (s) s.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
        await new Promise(r => setTimeout(r, 400));
        await page.screenshot({
          path: path.join(outDir, `overview_${vp.name}_${theme}.png`)
        });
      }

      await page.close();
    }
  }

  await browser.close();

  fs.writeFileSync(
    path.join(__dirname, '../docs/section2_baseline_metrics.json'),
    JSON.stringify(results, null, 2)
  );

  console.log('Baseline measurements and screenshots completed!');
}

measureBaseline().catch(console.error);
