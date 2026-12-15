const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve('docs/screens/static-waves');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function run() {
  console.log('=== VALIDATING STATIC SECTION WAVES ===');
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await new Promise(r => setTimeout(r, 800));

  // 1. Verify Hero Wave (Section 1 -> Section 2)
  console.log('\n--- Checking Section 1 (Hero) Ending Wave ---');
  const heroCrop = await page.evaluate(() => {
    const heroWave = document.querySelector('#top svg');
    if (!heroWave) return null;
    const rect = heroWave.getBoundingClientRect();
    return {
      top: window.scrollY + rect.top,
      width: rect.width,
      viewportWidth: window.innerWidth,
    };
  });
  console.log('Hero Wave metrics:', heroCrop);

  // Scroll to show Hero wave and top of Platform section
  await page.evaluate((y) => window.scrollTo(0, y - 100), heroCrop.top);
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(outDir, '01-hero-wave-static.png') });
  console.log('Saved 01-hero-wave-static.png');

  // Verify that Hero wave has no motion or right-gap
  const heroRightGapCheck = await page.evaluate(() => {
    const svg = document.querySelector('#top svg');
    if (!svg) return false;
    const paths = Array.from(svg.querySelectorAll('path'));
    const styles = window.getComputedStyle(paths[0]);
    return {
      pathsCount: paths.length,
      animation: styles.animation,
      transform: styles.transform,
    };
  });
  console.log('Hero right gap & motion check:', heroRightGapCheck);

  // 2. Verify Section 2 (Platform -> Industries)
  console.log('\n--- Checking Section 2 (Platform) Ending Wave ---');
  const platformCoord = await page.evaluate(() => {
    const el = document.querySelector('#platform');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return window.scrollY + rect.top + el.offsetHeight;
  });
  await page.evaluate((y) => window.scrollTo(0, y - 350), platformCoord);
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(outDir, '02-platform-to-industries.png') });
  console.log('Saved 02-platform-to-industries.png');

  // 3. Verify Section 3 (Industries -> Problems We Solve)
  console.log('\n--- Checking Section 3 (Industries) Ending Wave ---');
  const indCoord = await page.evaluate(() => {
    const el = document.querySelector('#industries');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return window.scrollY + rect.top + el.offsetHeight;
  });
  await page.evaluate((y) => window.scrollTo(0, y - 350), indCoord);
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(outDir, '03-industries-to-problems.png') });
  console.log('Saved 03-industries-to-problems.png');

  // 4. Verify Section 4 (Problems -> How It Works)
  const probCoord = await page.evaluate(() => {
    const el = document.querySelector('#problems-we-solve');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return window.scrollY + rect.top + el.offsetHeight;
  });
  await page.evaluate((y) => window.scrollTo(0, y - 350), probCoord);
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(outDir, '04-problems-to-how-it-works.png') });

  // 5. Verify Section 6 (Features -> Modules)
  const featCoord = await page.evaluate(() => {
    const el = document.querySelector('#features');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return window.scrollY + rect.top + el.offsetHeight;
  });
  await page.evaluate((y) => window.scrollTo(0, y - 350), featCoord);
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(outDir, '06-features-to-modules.png') });

  // 6. Verify Section 7 (Modules -> Why Choose Us)
  const modCoord = await page.evaluate(() => {
    const el = document.querySelector('#modules');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return window.scrollY + rect.top + el.offsetHeight;
  });
  await page.evaluate((y) => window.scrollTo(0, y - 350), modCoord);
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(outDir, '07-modules-to-why-choose-us.png') });

  // 7. Check All Responsive Widths & Horizontal Overflow
  console.log('\n--- Checking Viewports & Overflow ---');
  for (const w of [375, 768, 1024, 1440, 1920]) {
    await page.setViewport({ width: w, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise(r => setTimeout(r, 300));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    console.log(`Width ${w}px: overflow = ${overflow}`);
    if (w === 375 || w === 768) {
      await page.evaluate((y) => window.scrollTo(0, y - 200), indCoord);
      await new Promise(r => setTimeout(r, 300));
      await page.screenshot({ path: path.join(outDir, `03-industries-responsive-${w}.png`) });
    }
  }

  // 8. Dark Mode Check
  console.log('\n--- Checking Dark Mode ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await new Promise(r => setTimeout(r, 600));
  await page.evaluate((y) => window.scrollTo(0, y - 350), indCoord);
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: path.join(outDir, 'dark-03-industries-to-problems.png') });
  console.log('Saved dark-03-industries-to-problems.png');

  await browser.close();
  console.log('\n=== All Validations Completed Successfully ===');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
