const puppeteer = require('puppeteer-core');

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  const rect = await page.evaluate(() => {
    const stageOuter = document.querySelector('.stage-outer');
    if (!stageOuter) return null;
    const r = stageOuter.getBoundingClientRect();
    return { top: window.scrollY + r.top, height: r.height };
  });

  if (!rect) {
    console.error('No stageOuter');
    await browser.close();
    return;
  }

  // Scroll to spread (approx 35% through stageOuter)
  await page.evaluate((top, height) => {
    window.scrollTo(0, top + height * 0.35);
  }, rect.top, rect.height);
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({
    path: '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857/stage_spread_view.png',
  });

  // Scroll to travel (approx 65% through stageOuter)
  await page.evaluate((top, height) => {
    window.scrollTo(0, top + height * 0.65);
  }, rect.top, rect.height);
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({
    path: '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857/stage_travel_view.png',
  });

  console.log('Saved spread and travel screenshots');
  await browser.close();
}

main().catch(console.error);
