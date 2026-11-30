const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function testSection2Gaps() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--headless=new'],
    defaultViewport: null,
  });

  const vps = [
    { name: '1920x1080', width: 1920, height: 1080 },
    { name: '1440x900', width: 1440, height: 900 },
    { name: '1280x720', width: 1280, height: 720 },
  ];

  const results = {};

  for (const vp of vps) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

    await page.evaluate(() => {
      const h = document.querySelector('header');
      if (h) h.style.display = 'none';
    });

    const gap = await page.evaluate(async () => {
      const platform = document.getElementById('platform');
      const header = platform.querySelector('.text-center');
      const leadP = header ? header.querySelector('p') : null;
      const outer = platform.querySelector('.hidden.lg\\:block');
      const cards = Array.from(outer.querySelectorAll('article.stack-card'));

      const outerTop = window.scrollY + outer.getBoundingClientRect().top;

      window.scrollTo(0, outerTop - 50);
      await new Promise((r) => setTimeout(r, 600));
      const leadBefore = leadP.getBoundingClientRect();
      const card0Before = cards[0].getBoundingClientRect();
      const gapBefore = card0Before.top - leadBefore.bottom;

      window.scrollTo(0, outerTop);
      await new Promise((r) => setTimeout(r, 600));
      const leadPinned = leadP.getBoundingClientRect();
      const card0Pinned = cards[0].getBoundingClientRect();
      const gapPinned = card0Pinned.top - leadPinned.bottom;

      return {
        gapBefore: Math.round(gapBefore),
        gapPinned: Math.round(gapPinned),
      };
    });

    results[vp.name] = gap;
    await page.close();
  }

  await browser.close();
  console.log('Gaps across viewports:\n', JSON.stringify(results, null, 2));
}

testSection2Gaps().catch(console.error);
