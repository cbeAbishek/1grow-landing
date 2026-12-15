const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve('docs/screens/industry-restyle/after/boundaries');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

async function run() {
  console.log('--- Capturing Exact Section Boundaries ---');
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await new Promise(r => setTimeout(r, 1000));

  const boundaries = [
    { name: 'boundary-01-hero-to-platform', selector: '#platform', offset: -250 },
    { name: 'boundary-02-platform-to-industries', selector: '#industries', offset: -250 },
    { name: 'boundary-03-industries-to-problems', selector: '#problems-we-solve', offset: -250 },
    { name: 'boundary-04-problems-to-how-it-works', selector: '#how-it-works', offset: -250 },
    { name: 'boundary-05-how-it-works-to-features', selector: '#features', offset: -250 },
    { name: 'boundary-06-features-to-modules', selector: '#modules', offset: -250 },
    { name: 'boundary-07-modules-to-why-choose-us', selector: '#why-choose-us', offset: -250 },
    { name: 'boundary-08-why-choose-us-to-pricing', selector: '#pricing', offset: -250 },
    { name: 'boundary-09-pricing-to-stats', selector: 'section[data-band="sky"]', offset: -250 },
    { name: 'boundary-10-stats-to-blog', selector: '#blog', offset: -250 },
    { name: 'boundary-11-blog-to-faq', selector: '#faq', offset: -250 },
    { name: 'boundary-12-faq-to-contact', selector: '#contact', offset: -250 },
    { name: 'boundary-13-contact-to-footer', selector: 'footer', offset: -250 },
  ];

  for (const b of boundaries) {
    const coord = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      return el.getBoundingClientRect().top + window.scrollY;
    }, b.selector);

    if (coord !== null) {
      const targetY = Math.max(0, coord + b.offset);
      await page.evaluate((y) => window.scrollTo(0, y), targetY);
      await new Promise(r => setTimeout(r, 400));
      const fn = path.join(outDir, `${b.name}.png`);
      await page.screenshot({ path: fn });
      console.log(`Saved ${fn}`);
    } else {
      console.warn(`Selector ${b.selector} not found`);
    }
  }

  // Dark mode boundaries
  console.log('--- Capturing Dark Mode Boundaries ---');
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await new Promise(r => setTimeout(r, 800));

  for (const b of [boundaries[1], boundaries[2], boundaries[5], boundaries[6]]) {
    const coord = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      return el.getBoundingClientRect().top + window.scrollY;
    }, b.selector);

    if (coord !== null) {
      const targetY = Math.max(0, coord + b.offset);
      await page.evaluate((y) => window.scrollTo(0, y), targetY);
      await new Promise(r => setTimeout(r, 400));
      const fn = path.join(outDir, `dark-${b.name}.png`);
      await page.screenshot({ path: fn });
      console.log(`Saved ${fn}`);
    }
  }

  await browser.close();
  console.log('--- Done Boundaries ---');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
