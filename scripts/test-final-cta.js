const puppeteer = require('puppeteer-core');
const path = require('path');

async function testFinalCta() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const outDir = path.join(__dirname, '../docs/screens/whyus-faq/after');

  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

    if (theme === 'dark') {
      await page.evaluate(() => {
        document.documentElement.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
      });
      await new Promise(r => setTimeout(r, 200));
    }

    // Hide header
    await page.evaluate(() => {
      const h = document.querySelector('header');
      if (h) h.style.display = 'none';
    });

    // Check computed colors
    const colors = await page.evaluate(() => {
      const cta = document.getElementById('contact');
      const footer = document.querySelector('footer');
      const wave = cta ? cta.querySelector('svg[viewBox=\"0 0 1440 200\"]') : null;
      let waveColors = [];
      if (wave) {
        waveColors = Array.from(wave.querySelectorAll('path')).map(p => window.getComputedStyle(p).fill);
      }
      return {
        ctaBg: cta ? window.getComputedStyle(cta).backgroundColor : null,
        footerBg: footer ? window.getComputedStyle(footer).backgroundColor : null,
        waveColors
      };
    });
    console.log(`Final CTA ${theme} colors:`, colors);

    // Scroll to contact section
    await page.evaluate(() => {
      const cta = document.getElementById('contact');
      if (cta) cta.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    await new Promise(r => setTimeout(r, 400));

    // Capture FinalCta screenshot
    const ctaEl = await page.$('#contact');
    if (ctaEl) {
      await ctaEl.screenshot({
        path: path.join(outDir, `final_cta_1440_${theme}.png`)
      });
    }

    // Capture FinalCta to Footer boundary
    const boundaryClip = await page.evaluate(() => {
      const cta = document.getElementById('contact');
      const footer = document.querySelector('footer');
      if (!cta || !footer) return null;
      const cRect = cta.getBoundingClientRect();
      const top = window.scrollY + cRect.bottom - 240;
      return {
        x: 0,
        y: Math.max(0, top),
        width: 1440,
        height: 480
      };
    });

    if (boundaryClip) {
      await page.screenshot({
        path: path.join(outDir, `final_cta_to_footer_boundary_1440_${theme}.png`),
        clip: boundaryClip
      });
    }

    await page.close();
  }

  await browser.close();
}

testFinalCta().catch(console.error);
