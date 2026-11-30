const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const outDir = '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857/scratch/logo-verification';
fs.mkdirSync(outDir, { recursive: true });

async function verify() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const errors = [];

  // 1. Desktop Test (1440x900)
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(`Console Error: ${msg.text()}`);
    }
  });
  page.on('pageerror', err => {
    errors.push(`Page Error: ${err.message}`);
  });

  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  // Screenshot 1: Desktop Hero & Navbar
  await page.screenshot({
    path: path.join(outDir, '01_desktop_navbar_hero.png'),
    clip: { x: 0, y: 0, width: 1440, height: 800 }
  });

  // Check SVG elements in DOM
  const logoElements = await page.evaluate(() => {
    const svgs = Array.from(document.querySelectorAll('svg')).filter(svg => {
      return svg.querySelector('#logo-red') && svg.querySelector('#logo-blue') && svg.querySelector('#logo-yellow');
    });
    return svgs.map(s => {
      const red = s.querySelector('#logo-red');
      const blue = s.querySelector('#logo-blue');
      const yellow = s.querySelector('#logo-yellow');
      const rect = s.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        top: rect.top,
        left: rect.left,
        redClass: red?.className?.baseVal || red?.getAttribute('class'),
        blueClass: blue?.className?.baseVal || blue?.getAttribute('class'),
        yellowClass: yellow?.className?.baseVal || yellow?.getAttribute('class'),
      };
    });
  });

  console.log('Logo elements on desktop page:', JSON.stringify(logoElements, null, 2));

  // Screenshot 2: Footer
  await page.evaluate(() => {
    const footer = document.getElementById('site-footer');
    if (footer) footer.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await new Promise(r => setTimeout(r, 600));

  const footerEl = await page.$('#site-footer');
  if (footerEl) {
    await footerEl.screenshot({
      path: path.join(outDir, '02_desktop_footer.png')
    });
  }

  // 2. Mobile Test (390x844)
  const mobilePage = await browser.newPage();
  await mobilePage.setViewport({ width: 390, height: 844 });
  await mobilePage.goto('http://localhost:5000', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));

  await mobilePage.screenshot({
    path: path.join(outDir, '03_mobile_navbar_hero.png'),
    clip: { x: 0, y: 0, width: 390, height: 600 }
  });

  // Open mobile drawer
  await mobilePage.evaluate(() => {
    const btn = document.querySelector('button[aria-label*="navigation menu"]');
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 500));

  await mobilePage.screenshot({
    path: path.join(outDir, '04_mobile_drawer.png'),
  });

  // 3. Reduced Motion Test
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await new Promise(r => setTimeout(r, 400));

  const reducedMotionStyles = await page.evaluate(() => {
    const red = document.querySelector('#logo-red');
    if (!red) return null;
    const computed = window.getComputedStyle(red);
    return {
      animationName: computed.animationName,
      opacity: computed.opacity,
    };
  });
  console.log('Reduced motion check:', reducedMotionStyles);

  console.log('Verification finished with', errors.length, 'errors');
  if (errors.length > 0) {
    console.log('Errors:', errors);
  }

  await browser.close();
}

verify().catch(console.error);
