const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function captureWaves() {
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

  const outDir = path.join(__dirname, '../docs/screens/global_refinements');
  const brainDir = '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857';

  // 1. Bottom of Pricing preview
  const pricingBottom = await page.evaluate(() => {
    const el = document.getElementById('pricing');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return window.scrollY + rect.bottom - 500;
  });

  if (pricingBottom) {
    await page.evaluate((y) => window.scrollTo(0, y), pricingBottom);
    await new Promise(r => setTimeout(r, 400));
    const shotPath = path.join(outDir, 'pricing_bottom_wave.png');
    await page.screenshot({ path: shotPath });
    fs.copyFileSync(shotPath, path.join(brainDir, 'pricing_bottom_wave.png'));
  }

  // 2. Bottom of LatestBlogs
  const blogBottom = await page.evaluate(() => {
    const el = document.getElementById('blog');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return window.scrollY + rect.bottom - 500;
  });

  if (blogBottom) {
    await page.evaluate((y) => window.scrollTo(0, y), blogBottom);
    await new Promise(r => setTimeout(r, 400));
    const shotPath = path.join(outDir, 'blog_bottom_wave.png');
    await page.screenshot({ path: shotPath });
    fs.copyFileSync(shotPath, path.join(brainDir, 'blog_bottom_wave.png'));
  }

  // 3. Section 2 Platform Nav without line
  const platformNav = await page.evaluate(() => {
    const el = document.getElementById('platform');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return window.scrollY + rect.top + 400;
  });

  if (platformNav) {
    await page.evaluate((y) => window.scrollTo(0, y), platformNav);
    await new Promise(r => setTimeout(r, 400));
    const shotPath = path.join(outDir, 'platform_nav_noline.png');
    await page.screenshot({ path: shotPath });
    fs.copyFileSync(shotPath, path.join(brainDir, 'platform_nav_noline.png'));
  }

  await browser.close();
  console.log('Wave transitions captured successfully!');
}

captureWaves().catch(console.error);