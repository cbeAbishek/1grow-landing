const puppeteer = require('puppeteer-core');
const path = require('path');

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  // Hide header
  await page.evaluate(() => {
    const h = document.querySelector('header');
    if (h) h.style.display = 'none';
  });

  // 1. Pricing to Blog boundary
  const pBoundary = await page.evaluate(() => {
    const b = document.getElementById('blog');
    const top = b.getBoundingClientRect().top + window.scrollY;
    return {
      x: 0,
      y: top - 180,
      width: 1440,
      height: 380
    };
  });
  await page.screenshot({
    path: 'docs/screens/whyus-faq/after/pricing_to_blog_boundary_1440_light.png',
    clip: pBoundary
  });

  // 2. Why-Us Page 2 - ensure steady scroll to why-us
  await page.evaluate(() => {
    const el = document.getElementById('why-choose-us');
    window.scrollTo(0, el.offsetTop);
  });
  await new Promise(r => setTimeout(r, 400));

  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('View more'));
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  // Capture Why-Us Page 2
  const whyUsBox = await page.evaluate(() => {
    const el = document.getElementById('why-choose-us');
    return {
      x: 0,
      y: el.offsetTop,
      width: 1440,
      height: el.offsetHeight
    };
  });
  await page.screenshot({
    path: 'docs/screens/whyus-faq/after/whyus_page2_1440_light.png',
    clip: whyUsBox
  });

  console.log('Clean screenshots captured.');
  await browser.close();
}

capture().catch(console.error);
