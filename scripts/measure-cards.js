const puppeteer = require('puppeteer-core');

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  await page.evaluate(() => {
    const stageOuter = document.querySelector('.stage-outer');
    if (stageOuter) {
      const r = stageOuter.getBoundingClientRect();
      window.scrollTo(0, window.scrollY + r.top + 80);
    }
  });
  await new Promise(r => setTimeout(r, 600));

  const rects = await page.evaluate(() => {
    const toObj = (r) => r ? ({ x: r.x, y: r.y, width: r.width, height: r.height, top: r.top, bottom: r.bottom }) : null;
    const panel = document.querySelector('.stage-panel');
    const heroCard = document.querySelector('.stage-card');
    const caption = document.querySelector('.stage-caption');
    return {
      panelRect: toObj(panel?.getBoundingClientRect()),
      heroRect: toObj(heroCard?.getBoundingClientRect()),
      captionRect: toObj(caption?.getBoundingClientRect()),
    };
  });

  console.log('Rects:', JSON.stringify(rects, null, 2));
  await browser.close();
}

main().catch(console.error);
