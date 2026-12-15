const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve('docs/screens/curved-dividers');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function captureTransitions() {
  console.log('--- Capturing Section Transitions ---');
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await new Promise(r => setTimeout(r, 1000));

  // Find all dividers
  const dividers = await page.evaluate(() => {
    const nodes = Array.from(document.querySelectorAll('svg[shape-rendering="geometricPrecision"], svg[preserveAspectRatio="none"]'));
    return nodes.map((svg, i) => {
      const rect = svg.getBoundingClientRect();
      const parent = svg.closest('section') || svg.parentElement;
      return {
        index: i,
        top: window.scrollY + rect.top,
        height: rect.height,
        parentTag: parent.tagName,
        parentId: parent.id || '',
        parentClass: parent.className ? parent.className.slice(0, 40) : '',
      };
    });
  });

  console.log('Found dividers:', dividers);

  // Capture Section 1 ending (Hero wave) to prove it is untouched
  const heroEnding = await page.evaluate(() => {
    const el = document.querySelector('#top');
    return el ? { top: el.offsetTop, height: el.offsetHeight } : null;
  });
  if (heroEnding) {
    await page.evaluate((y) => window.scrollTo(0, y - 400), heroEnding.height);
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(outDir, 'boundary-1-hero-untouched.png') });
    console.log('Saved boundary-1-hero-untouched.png');
  }

  // Capture Section 2 ending (Platform -> Industries)
  const platformEnding = await page.evaluate(() => {
    const sec = document.querySelector('#platform');
    return sec ? { top: sec.offsetTop + sec.offsetHeight - 500 } : null;
  });
  if (platformEnding) {
    await page.evaluate((y) => window.scrollTo(0, y), platformEnding.top);
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(outDir, 'boundary-2-platform-to-industries.png') });
    console.log('Saved boundary-2-platform-to-industries.png');
  }

  // Capture Section 3 ending (Industries -> Problems)
  const indEnding = await page.evaluate(() => {
    const sec = document.querySelector('#industries');
    return sec ? { top: sec.offsetTop + sec.offsetHeight - 500 } : null;
  });
  if (indEnding) {
    await page.evaluate((y) => window.scrollTo(0, y), indEnding.top);
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(outDir, 'boundary-3-industries-to-problems.png') });
    console.log('Saved boundary-3-industries-to-problems.png');
  }

  // Capture Section 7 ending (Modules -> WhyChooseUs)
  const modEnding = await page.evaluate(() => {
    const sec = document.querySelector('#modules');
    return sec ? { top: sec.offsetTop + sec.offsetHeight - 500 } : null;
  });
  if (modEnding) {
    await page.evaluate((y) => window.scrollTo(0, y), modEnding.top);
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(outDir, 'boundary-7-modules-to-whychooseus.png') });
    console.log('Saved boundary-7-modules-to-whychooseus.png');
  }

  // Responsive check
  for (const w of [1440, 1024, 768, 390]) {
    await page.setViewport({ width: w, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise(r => setTimeout(r, 400));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    console.log(`Width ${w}px: overflow = ${overflow}`);
  }

  await browser.close();
  console.log('--- Capture Finished ---');
}

captureTransitions().catch(console.error);
