const puppeteer = require('puppeteer-core');

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  // Wait 3 seconds so the 2.4s animation sequence completes and enters the resting state!
  console.log('Waiting 3.2s for logo intro animation to complete...');
  await new Promise(r => setTimeout(r, 3200));

  // 1. Screenshot desktop navbar
  await page.screenshot({
    path: '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857/navbar_rest_desktop.png',
    clip: { x: 0, y: 0, width: 1440, height: 120 },
  });

  // 2. Screenshot hero eyebrow
  const heroTopArea = await page.evaluate(() => {
    const heading = document.getElementById('hero-heading');
    if (!heading) return null;
    const r = heading.getBoundingClientRect();
    return {
      x: 0,
      y: Math.max(0, window.scrollY + r.top - 120),
      width: 1440,
      height: 320,
    };
  });
  if (heroTopArea) {
    await page.screenshot({
      path: '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857/hero_rest_desktop.png',
      clip: heroTopArea,
    });
  }

  // 3. Scroll to footer and screenshot
  await page.evaluate(() => {
    const footer = document.getElementById('site-footer');
    if (footer) footer.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await new Promise(r => setTimeout(r, 800));

  const footerClip = await page.evaluate(() => {
    const footer = document.getElementById('site-footer');
    if (!footer) return null;
    const r = footer.getBoundingClientRect();
    return {
      x: 0,
      y: window.scrollY + r.top,
      width: 1440,
      height: 280,
    };
  });
  if (footerClip) {
    await page.screenshot({
      path: '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857/footer_rest_desktop.png',
      clip: footerClip,
    });
  }

  console.log('Saved resting state screenshots!');
  await browser.close();
}

main().catch(console.error);
