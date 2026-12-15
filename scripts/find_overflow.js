const puppeteer = require('puppeteer-core');

async function findOverflow() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 900 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  const overflowingElements = await page.evaluate(() => {
    const docW = document.documentElement.scrollWidth;
    const winW = window.innerWidth;
    const elements = [];

    document.querySelectorAll('*').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.right > winW + 1 || el.scrollWidth > winW + 1) {
        elements.push({
          tagName: el.tagName,
          id: el.id,
          className: el.className ? el.className.toString().slice(0, 80) : '',
          rectRight: rect.right,
          scrollW: el.scrollWidth,
          parent: el.parentElement ? `${el.parentElement.tagName}#${el.parentElement.id}` : null
        });
      }
    });

    return { docW, winW, count: elements.length, elements: elements.slice(0, 15) };
  });

  console.log(JSON.stringify(overflowingElements, null, 2));
  await browser.close();
}

findOverflow().catch(console.error);
