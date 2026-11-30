const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const outDir = path.join(__dirname, '../docs/screens/whyus-faq/before');
fs.mkdirSync(outDir, { recursive: true });

const viewports = [
  { name: '1920', width: 1920, height: 1080 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1024', width: 1024, height: 800 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
];

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  for (const vp of viewports) {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage();
      await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
      await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

      if (theme === 'dark') {
        await page.evaluate(() => {
          document.documentElement.classList.add('dark');
          document.documentElement.setAttribute('data-theme', 'dark');
        });
        await new Promise(r => setTimeout(r, 200));
      }

      // 1. Why Choose Us Section
      const whyUsEl = await page.$('#why-choose-us');
      if (whyUsEl) {
        await whyUsEl.screenshot({
          path: path.join(outDir, `whyus_${vp.name}_${theme}.png`),
        });
      }

      // 2. Pricing -> Stats -> Blog stretch
      const pricingEl = await page.$('#pricing');
      const blogEl = await page.$('#blog');
      if (pricingEl && blogEl) {
        const pBox = await pricingEl.boundingBox();
        const bBox = await blogEl.boundingBox();
        if (pBox && bBox) {
          const top = pBox.y;
          const height = (bBox.y + bBox.height) - pBox.y;
          if (height > 0 && height < 12000) {
            await page.screenshot({
              path: path.join(outDir, `pricing_stats_blog_${vp.name}_${theme}.png`),
              clip: { x: 0, y: Math.max(0, top), width: vp.width, height },
            });
          }
        }
      }

      // 3. FAQ Section
      const faqEl = await page.$('#faq');
      if (faqEl) {
        await faqEl.screenshot({
          path: path.join(outDir, `faq_${vp.name}_${theme}.png`),
        });
      }

      await page.close();
    }
  }

  await browser.close();
  console.log('Baseline screenshots captured successfully.');
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
