const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function captureAfter() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--headless=new'],
    defaultViewport: null,
  });

  const outDir = path.join(__dirname, '../docs/screens/section2-polish/after');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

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
        await new Promise((r) => setTimeout(r, 200));
      }

      await page.evaluate(() => {
        const h = document.querySelector('header');
        if (h) h.style.display = 'none';
      });

      const outerTop = await page.evaluate(() => {
        const p = document.getElementById('platform');
        const o = p.querySelector('.hidden.lg\\:block');
        return o ? window.scrollY + o.getBoundingClientRect().top : window.scrollY + p.getBoundingClientRect().top;
      });

      if (vp.width >= 1024) {
        // Desktop pinned stack: capture settled cards 0 to 5
        const step = vp.height; // T_VH = 100

        for (let c = 0; c < 6; c++) {
          const targetY = outerTop + c * step;
          await page.evaluate((y) => window.scrollTo(0, y), targetY);
          await new Promise((r) => setTimeout(r, 600));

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
            await new Promise((r) => setTimeout(r, 600));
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
        await new Promise((r) => setTimeout(r, 400));
        await page.screenshot({
          path: path.join(outDir, `mobile_overview_${vp.name}_${theme}.png`),
        });
      }

      await page.close();
    }
  }

  await browser.close();
  console.log('After screenshots capture complete!');
}

captureAfter().catch(console.error);
