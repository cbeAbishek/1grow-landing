const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });
  const btn = await page.$('footer button[aria-label*="Copy"]');
  console.log('Button found:', !!btn);
  if (btn) {
    await btn.evaluate(b => b.scrollIntoView());
    await btn.click();
    await new Promise(r => setTimeout(r, 500));
    const text = await btn.evaluate(b => b.innerText);
    console.log('Button innerText after click:', text);
  }
  await browser.close();
})();
