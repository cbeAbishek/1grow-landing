const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  const el = await page.$('#why-choose-us');
  console.log('Page 1 box:', await el.boundingBox());

  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('View more'));
    btn.click();
  });
  await new Promise(r => setTimeout(r, 1200));

  console.log('Page 2 box:', await el.boundingBox());
  await browser.close();
})();
