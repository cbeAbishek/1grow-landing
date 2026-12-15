const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function verifyFooterUpdate() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const brainDir = '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857';
  const outDir = path.join(__dirname, '../docs/screens/footer-update');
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
      await page.setViewport({ width: vp.width, height: vp.height });
      await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

      if (theme === 'dark') {
        await page.evaluate(() => {
          document.documentElement.classList.add('dark');
          document.documentElement.setAttribute('data-theme', 'dark');
        });
        await new Promise(r => setTimeout(r, 400));
      }

      // Hide header
      await page.evaluate(() => {
        const h = document.querySelector('header');
        if (h) h.style.display = 'none';
      });

      // 1. Verify Why Choose Us Button
      if (vp.name === 'desktop_1440') {
        const btnInfo = await page.evaluate(() => {
          const btn = document.querySelector('button[aria-controls="whyus-grid"]');
          if (!btn) return null;
          const style = window.getComputedStyle(btn);
          return {
            text: btn.innerText.trim(),
            backgroundColor: style.backgroundColor,
            color: style.color,
            fontSize: style.fontSize
          };
        });
        console.log(`[${theme.toUpperCase()} - ${vp.name}] Why Choose Us button:`, btnInfo);

        // Scroll to Why Choose Us button and take screenshot
        const whyUsEl = await page.$('#why-choose-us');
        if (whyUsEl) {
          await page.evaluate(() => {
            const btn = document.querySelector('button[aria-controls="whyus-grid"]');
            if (btn) btn.scrollIntoView({ behavior: 'instant', block: 'center' });
          });
          await new Promise(r => setTimeout(r, 300));
          const btnShotPath = path.join(outDir, `whyus_button_${theme}.png`);
          const btnBrainPath = path.join(brainDir, `whyus_button_${theme}.png`);
          const btnEl = await page.$('button[aria-controls="whyus-grid"]');
          if (btnEl) {
            await btnEl.screenshot({ path: btnShotPath });
            fs.copyFileSync(btnShotPath, btnBrainPath);
          }

          // Test toggle
          await btnEl.click();
          await new Promise(r => setTimeout(r, 400));
          const toggledText = await page.evaluate(() => {
            const btn = document.querySelector('button[aria-controls="whyus-grid"]');
            return btn ? btn.innerText.trim() : '';
          });
          console.log(`  Button text after click: "${toggledText}" (Expected 'View less')`);
          // Toggle back
          await btnEl.click();
          await new Promise(r => setTimeout(r, 300));
        }
      }

      // 2. Verify Footer elements & background
      const footerChecks = await page.evaluate(() => {
        const footer = document.querySelector('footer');
        if (!footer) return null;
        const text = footer.innerText;
        const hasGetInTouch = text.includes('GET IN TOUCH');
        const hasCopyBtn = !!footer.querySelector('button[aria-label*="Copy"]');
        const hasSendEmail = !!footer.querySelector('a[href*="mailto:hello@1grow.in"][class*="rounded"]'); // The pill action button
        const style = window.getComputedStyle(footer);
        const logo = footer.querySelector('a[aria-label="1Grow home"]');
        const logoParent = logo ? logo.parentElement : null;
        const isCentered = logoParent ? window.getComputedStyle(logoParent).textAlign === 'center' || window.getComputedStyle(logoParent).alignItems === 'center' : false;

        return {
          hasGetInTouch,
          hasCopyBtn,
          hasSendEmailAction: hasSendEmail,
          backgroundColor: style.backgroundColor,
          color: style.color,
          isCentered,
        };
      });

      if (vp.name === 'desktop_1440') {
        console.log(`[${theme.toUpperCase()} - ${vp.name}] Footer checks:`, footerChecks);
      }

      // Scroll to footer and take screenshots
      await page.evaluate(() => {
        const footer = document.querySelector('footer');
        if (footer) footer.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
      await new Promise(r => setTimeout(r, 400));

      const footerEl = await page.$('footer');
      if (footerEl) {
        const footerShotPath = path.join(outDir, `footer_centered_${vp.name}_${theme}.png`);
        const footerBrainPath = path.join(brainDir, `footer_centered_${vp.name}_${theme}.png`);
        await footerEl.screenshot({ path: footerShotPath });
        fs.copyFileSync(footerShotPath, footerBrainPath);
      }

      // If desktop, capture Final CTA wave into Footer seam
      if (vp.name === 'desktop_1440') {
        const seamClip = await page.evaluate(() => {
          const cta = document.getElementById('contact');
          const footer = document.querySelector('footer');
          if (!cta || !footer) return null;
          const footerRect = footer.getBoundingClientRect();
          const wave = cta.querySelector('svg[viewBox="0 0 1440 200"]');
          const waveRect = wave ? wave.getBoundingClientRect() : null;

          const top = waveRect ? window.scrollY + waveRect.top - 20 : window.scrollY + footerRect.top - 150;
          const height = 450;
          return {
            x: 0,
            y: Math.round(top),
            width: window.innerWidth,
            height: Math.round(height)
          };
        });

        if (seamClip) {
          const seamPath = path.join(outDir, `cta_footer_darker_seam_${theme}.png`);
          const seamBrainPath = path.join(brainDir, `cta_footer_darker_seam_${theme}.png`);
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

verifyFooterUpdate().catch(console.error);
