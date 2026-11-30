const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function verifyFooterAndDivider() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const brainDir = '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857';
  const outDir = path.join(__dirname, '../docs/screens/footer-divider');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const viewports = [
    { name: 'desktop_1440', width: 1440, height: 900 },
    { name: 'tablet_768', width: 768, height: 1024 },
    { name: 'mobile_390', width: 390, height: 844 },
  ];

  for (const theme of ['light', 'dark']) {
    for (const vp of viewports) {
      const page = await browser.newPage();
      // Grant clipboard permissions
      const context = browser.defaultBrowserContext();
      await context.overridePermissions('http://localhost:5000', ['clipboard-read', 'clipboard-write']);

      await page.setViewport({ width: vp.width, height: vp.height });
      await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

      if (theme === 'dark') {
        await page.evaluate(() => {
          document.documentElement.classList.add('dark');
          document.documentElement.setAttribute('data-theme', 'dark');
        });
        await new Promise(r => setTimeout(r, 400));
      }

      // Hide floating header to avoid obscuring screenshots
      await page.evaluate(() => {
        const h = document.querySelector('header');
        if (h) h.style.display = 'none';
      });

      // Verify no ReferenceWave inside FAQ section
      const faqHasWave = await page.evaluate(() => {
        const faq = document.getElementById('faq');
        if (!faq) return false;
        return !!faq.querySelector('svg[viewBox="0 0 1440 200"]');
      });

      // Verify Dotted Divider
      const dividerInfo = await page.evaluate(() => {
        const faq = document.getElementById('faq');
        if (!faq) return null;
        const svg = faq.querySelector('svg[viewBox="0 0 360 8"]');
        if (!svg) return null;
        const circles = svg.querySelectorAll('circle');
        const style = window.getComputedStyle(svg);
        const rect = svg.getBoundingClientRect();
        return {
          exists: true,
          circleCount: circles.length,
          color: style.color,
          width: rect.width,
          height: rect.height,
        };
      });

      // Verify Footer elements
      const footerInfo = await page.evaluate(() => {
        const footer = document.querySelector('footer');
        if (!footer) return null;
        const contactEmail = footer.querySelector('a[href="mailto:hello@1grow.in"]');
        const copyBtn = footer.querySelector('button[aria-label*="Copy"]');
        const statusPill = footer.innerText.includes('Platform v2.0') && footer.innerText.includes('Stable');
        const style = window.getComputedStyle(footer);
        return {
          exists: true,
          hasEmailLink: !!contactEmail,
          hasCopyBtn: !!copyBtn,
          hasStatusPill: statusPill,
          backgroundColor: style.backgroundColor,
          color: style.color,
        };
      });

      if (vp.name === 'desktop_1440') {
        console.log(`[${theme.toUpperCase()} - ${vp.name}]`);
        console.log(`  FAQ has wave: ${faqHasWave} (Expected: false)`);
        console.log(`  Divider info:`, dividerInfo);
        console.log(`  Footer info:`, footerInfo);
      }

      // Test copy button interactivity (only once per theme on desktop)
      if (vp.name === 'desktop_1440') {
        const copyBtn = await page.$('footer button[aria-label*="Copy"]');
        let copyWorked = false;
        if (copyBtn) {
          await copyBtn.evaluate(b => b.scrollIntoView());
          await copyBtn.click();
          await new Promise(r => setTimeout(r, 400));
          copyWorked = await page.evaluate(() => {
            const btn = document.querySelector('footer button[aria-label*="Copy"]');
            return btn ? btn.innerText.includes('Copied!') : false;
          });
        }
        console.log(`  Copy button clicked & showed 'Copied!': ${copyWorked}`);
      }

      // Capture Divider Transition screenshot: bottom of FAQ + top of Final CTA
      const dividerBox = await page.evaluate(() => {
        const faq = document.getElementById('faq');
        const cta = document.getElementById('contact');
        if (!faq || !cta) return null;
        const faqRect = faq.getBoundingClientRect();
        const ctaRect = cta.getBoundingClientRect();
        const divider = faq.querySelector('svg[viewBox="0 0 360 8"]');
        const divRect = divider ? divider.getBoundingClientRect() : null;

        // Scroll to divider
        if (divider) divider.scrollIntoView({ behavior: 'instant', block: 'center' });

        return {
          dividerY: divRect ? divRect.top + window.scrollY : null,
          faqBottom: faqRect.bottom + window.scrollY,
          ctaTop: ctaRect.top + window.scrollY
        };
      });

      await new Promise(r => setTimeout(r, 300));

      // Capture divider region screenshot
      const dividerScreenshotPath = path.join(outDir, `divider_${vp.name}_${theme}.png`);
      const dividerBrainPath = path.join(brainDir, `divider_${vp.name}_${theme}.png`);

      // Screenshot around the divider (from bottom portion of FAQ to top portion of CTA)
      const clipRegion = await page.evaluate(() => {
        const faq = document.getElementById('faq');
        const cta = document.getElementById('contact');
        const divider = faq ? faq.querySelector('svg[viewBox="0 0 360 8"]') : null;
        if (!divider || !cta) return null;
        const divRect = divider.getBoundingClientRect();
        const ctaHeading = cta.querySelector('h2');
        const headRect = ctaHeading ? ctaHeading.getBoundingClientRect() : null;

        const y = Math.max(0, window.scrollY + divRect.top - 120);
        const bottom = headRect ? window.scrollY + headRect.bottom + 40 : window.scrollY + divRect.bottom + 200;
        return {
          x: 0,
          y: Math.round(y),
          width: window.innerWidth,
          height: Math.round(bottom - y)
        };
      });

      if (clipRegion) {
        await page.screenshot({
          path: dividerScreenshotPath,
          clip: clipRegion
        });
        fs.copyFileSync(dividerScreenshotPath, dividerBrainPath);
      }

      // Scroll to Footer
      await page.evaluate(() => {
        const footer = document.querySelector('footer');
        if (footer) footer.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
      await new Promise(r => setTimeout(r, 400));

      // Capture Footer element screenshot
      const footerEl = await page.$('footer');
      if (footerEl) {
        const footerScreenshotPath = path.join(outDir, `footer_${vp.name}_${theme}.png`);
        const footerBrainPath = path.join(brainDir, `footer_${vp.name}_${theme}.png`);
        await footerEl.screenshot({ path: footerScreenshotPath });
        fs.copyFileSync(footerScreenshotPath, footerBrainPath);
      }

      // If desktop, capture CTA wave into Footer transition
      if (vp.name === 'desktop_1440') {
        const seamClip = await page.evaluate(() => {
          const cta = document.getElementById('contact');
          const footer = document.querySelector('footer');
          if (!cta || !footer) return null;
          const footerRect = footer.getBoundingClientRect();
          const wave = cta.querySelector('svg[viewBox="0 0 1440 200"]');
          const waveRect = wave ? wave.getBoundingClientRect() : null;

          const top = waveRect ? window.scrollY + waveRect.top - 20 : window.scrollY + footerRect.top - 150;
          const height = 400;
          return {
            x: 0,
            y: Math.round(top),
            width: window.innerWidth,
            height: Math.round(height)
          };
        });

        if (seamClip) {
          const seamPath = path.join(outDir, `cta_footer_seam_${theme}.png`);
          const seamBrainPath = path.join(brainDir, `cta_footer_seam_${theme}.png`);
          await page.screenshot({
            path: seamPath,
            clip: seamClip
          });
          fs.copyFileSync(seamPath, seamBrainPath);
        }
      }

      await page.close();
    }
  }

  await browser.close();
  console.log('Verification completed successfully!');
}

verifyFooterAndDivider().catch(console.error);
