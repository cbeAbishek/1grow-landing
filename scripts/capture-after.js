const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const outDir = path.join(__dirname, '../docs/screens/whyus-faq/after');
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

      // Hide fixed header during section screenshots so it doesn't overlap
      await page.evaluate(() => {
        const header = document.querySelector('header');
        if (header) header.style.display = 'none';
      });

      // 1. Why-Us Page 1
      await page.evaluate(() => {
        const el = document.getElementById('why-choose-us');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
      await new Promise(r => setTimeout(r, 300));

      const whyUsEl = await page.$('#why-choose-us');
      if (whyUsEl) {
        await whyUsEl.screenshot({
          path: path.join(outDir, `whyus_page1_${vp.name}_${theme}.png`),
        });
      }

      // 2. Click "View more" to get Why-Us Page 2
      await page.evaluate(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b =>
          b.textContent && b.textContent.includes('View more')
        );
        if (btn) btn.click();
      });
      await new Promise(r => setTimeout(r, 1400));

      const whyUsPage2 = await page.$('#why-choose-us');
      if (whyUsPage2) {
        await whyUsPage2.screenshot({
          path: path.join(outDir, `whyus_page2_${vp.name}_${theme}.png`),
        });
      }

      // 3. Pricing -> Blog boundary (healed, stats strip gone)
      const boundaryBox = await page.evaluate(() => {
        const pricing = document.getElementById('pricing');
        const blog = document.getElementById('blog');
        if (!pricing || !blog) return null;
        const pRect = pricing.getBoundingClientRect();
        const bRect = blog.getBoundingClientRect();
        const scrollY = window.scrollY;
        const top = scrollY + pRect.bottom - 220;
        const height = 480;
        return { x: 0, y: Math.max(0, top), width: window.innerWidth, height };
      });

      if (boundaryBox) {
        await page.screenshot({
          path: path.join(outDir, `pricing_to_blog_boundary_${vp.name}_${theme}.png`),
          clip: boundaryBox,
        });
      }

      // 4. FAQ Section
      await page.evaluate(() => {
        const el = document.getElementById('faq');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
      await new Promise(r => setTimeout(r, 400));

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
  console.log('Screenshots re-captured cleanly.');
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
