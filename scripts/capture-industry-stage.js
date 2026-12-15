const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  // Scroll to #industries
  const industriesEl = await page.$('#industries');
  if (!industriesEl) {
    console.error('No #industries found');
    await browser.close();
    return;
  }

  // Scroll so stage is in view
  await page.evaluate(() => {
    const el = document.getElementById('industries');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await new Promise(r => setTimeout(r, 600));

  // Let's scroll a bit down into the sticky stage so the stage card is pinned and visible
  const rect = await page.evaluate(() => {
    const stageOuter = document.querySelector('.stage-outer');
    if (!stageOuter) return null;
    const r = stageOuter.getBoundingClientRect();
    return { top: window.scrollY + r.top, height: r.height };
  });

  if (rect) {
    // Scroll into initial hold/spread
    await page.evaluate((top) => {
      window.scrollTo(0, top + 100);
    }, rect.top);
    await new Promise(r => setTimeout(r, 500));

    await page.screenshot({
      path: '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857/current_stage_view.png',
    });
    console.log('Saved current_stage_view.png');
  }

  await browser.close();
}

main().catch(console.error);
