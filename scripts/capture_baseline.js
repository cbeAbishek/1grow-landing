const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

  // 1. Light mode full page baseline
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await new Promise(r => setTimeout(r, 2000));

  await page.screenshot({
    path: path.resolve('docs/screens/industry-stage/baseline-full-light.png'),
    fullPage: true,
  });
  console.log('Saved baseline-full-light.png');

  // Seam Section 2 -> 3 crop (1440x240 around boundary of #platform and #industries)
  const seam2to3 = await page.evaluate(() => {
    const el = document.getElementById('industries');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    return { top: rect.top + scrollTop };
  });

  if (seam2to3) {
    // Crop 120px above and 120px below seam (total 240px)
    await page.screenshot({
      path: path.resolve('docs/screens/industry-stage/seam-before-light.png'),
      clip: {
        x: 0,
        y: Math.max(0, seam2to3.top - 120),
        width: 1440,
        height: 240,
      },
    });
    console.log('Saved seam-before-light.png');
  }

  // 2. Dark mode seam
  await page.evaluate(() => {
    document.documentElement.classList.add('dark');
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await new Promise(r => setTimeout(r, 1000));

  if (seam2to3) {
    await page.screenshot({
      path: path.resolve('docs/screens/industry-stage/seam-before-dark.png'),
      clip: {
        x: 0,
        y: Math.max(0, seam2to3.top - 120),
        width: 1440,
        height: 240,
      },
    });
    console.log('Saved seam-before-dark.png');
  }

  await browser.close();
  console.log('Done captures');
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
