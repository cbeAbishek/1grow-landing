const puppeteer = require('puppeteer-core');
const path = require('path');

async function testPage2() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  // Hide header
  await page.evaluate(() => {
    const h = document.querySelector('header');
    if (h) h.style.display = 'none';
  });

  // Click View more
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b =>
      b.textContent && b.textContent.includes('View more')
    );
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 1200));

  // Get exact bounding box relative to page
  const clip = await page.evaluate(() => {
    const el = document.getElementById('why-choose-us');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      x: 0,
      y: window.scrollY + rect.top,
      width: 1440,
      height: rect.height,
    };
  });

  const outPath = path.join(__dirname, '../docs/screens/whyus-faq/after/whyus_page2_1440_light.png');
  await page.screenshot({ path: outPath, clip });
  console.log('Saved Page 2 screenshot to:', outPath);

  await browser.close();
}

testPage2().catch(console.error);
