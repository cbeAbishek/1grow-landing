const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function validateGlobalRefinements() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const outDir = path.join(__dirname, '../docs/screens/global_refinements');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const brainDir = '/home/harish/.gemini/antigravity/brain/4672dcce-fa84-4243-a6a0-4a1f7cd54857';

  const testVps = [
    { name: 'desktop_1440', width: 1440, height: 900 },
    { name: 'tablet_768', width: 768, height: 1024 },
    { name: 'mobile_390', width: 390, height: 844 },
  ];

  const results = {};

  // 1. Desktop Validation & Screenshots
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  // A. Test Solutions Dropdown
  const solutionsLink = await page.$('header a[href="/solutions"]');
  if (solutionsLink) {
    await solutionsLink.hover();
    await new Promise(r => setTimeout(r, 600));

    const dropdownShot = path.join(outDir, 'solutions_dropdown_1440.png');
    await page.screenshot({ path: dropdownShot });
    fs.copyFileSync(dropdownShot, path.join(brainDir, 'solutions_dropdown_1440.png'));
  }

  // B. Test Section 2 Nav (No vertical line)
  const navCheck = await page.evaluate(() => {
    const nav = document.querySelector('nav[aria-label="Platform Modules Navigation"]');
    if (!nav) return { error: 'Platform Nav not found' };
    const line = nav.querySelector('.w-\\[2px\\]');
    return {
      navFound: true,
      hasVerticalLine: !!line
    };
  });
  results.navCheck = navCheck;

  // C. Test Industry Cards & Bottom Spacing
  const industryCheck = await page.evaluate(() => {
    const section = document.getElementById('industries');
    if (!section) return { error: 'Industries section not found' };

    const cards = Array.from(section.querySelectorAll('article.stage-card-outer'));
    const wave = section.querySelector('svg');
    const sectionRect = section.getBoundingClientRect();

    let clippedCards = 0;
    const cardHeights = cards.map(c => {
      const rect = c.getBoundingClientRect();
      const desc = c.querySelector('p');
      const cta = c.querySelector('a');
      const isClipped = desc && cta && (cta.getBoundingClientRect().bottom > rect.bottom);
      if (isClipped) clippedCards++;
      return {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
    });

    return {
      cardCount: cards.length,
      sampleCardSize: cardHeights[0] || null,
      clippedCards,
      sectionPaddingBottom: window.getComputedStyle(section).paddingBottom,
    };
  });
  results.industryCheck = industryCheck;

  // D. Test Pricing Wave Transition
  const pricingWaveCheck = await page.evaluate(() => {
    const pricingSection = document.getElementById('pricing');
    const previewContainer = pricingSection ? pricingSection.parentElement : null;
    const wave = previewContainer ? previewContainer.querySelector('svg') : null;
    return {
      pricingFound: !!pricingSection,
      waveFound: !!wave,
      waveClass: wave ? wave.getAttribute('class') : null,
    };
  });
  results.pricingWaveCheck = pricingWaveCheck;

  // E. Test Blog Wave Transition
  const blogWaveCheck = await page.evaluate(() => {
    const blogSection = document.getElementById('blog');
    const wave = blogSection ? blogSection.querySelector('svg') : null;
    return {
      blogFound: !!blogSection,
      waveFound: !!wave,
      sectionPaddingBottom: blogSection ? window.getComputedStyle(blogSection).paddingBottom : null,
    };
  });
  results.blogWaveCheck = blogWaveCheck;

  // F. Test Footer Typography
  const footerCheck = await page.evaluate(() => {
    const footer = document.getElementById('site-footer');
    if (!footer) return { error: 'Footer not found' };

    const desc = footer.querySelector('p');
    const colHeader = footer.querySelector('p.uppercase');
    const link = footer.querySelector('ul a');
    const copyright = footer.querySelector('p.whitespace-nowrap');

    return {
      descFontSize: desc ? window.getComputedStyle(desc).fontSize : null,
      colHeaderFontSize: colHeader ? window.getComputedStyle(colHeader).fontSize : null,
      linkFontSize: link ? window.getComputedStyle(link).fontSize : null,
      copyrightFontSize: copyright ? window.getComputedStyle(copyright).fontSize : null,
    };
  });
  results.footerCheck = footerCheck;

  // G. Test Section Headings Font Sizes
  const headingsCheck = await page.evaluate(() => {
    const h2s = Array.from(document.querySelectorAll('main section h2, main #platform h2'));
    return h2s.map(h => ({
      id: h.id || h.innerText.slice(0, 25),
      fontSize: window.getComputedStyle(h).fontSize,
      fontWeight: window.getComputedStyle(h).fontWeight,
    }));
  });
  results.headingsCheck = headingsCheck;

  console.log('Validation Results:', JSON.stringify(results, null, 2));

  // Capture Section Screenshots
  const sectionsToCapture = [
    { id: 'platform', name: 'section2_platform' },
    { id: 'industries', name: 'section3_industries' },
    { id: 'pricing', name: 'section7_pricing_wave' },
    { id: 'blog', name: 'section8_blog_wave' },
    { id: 'site-footer', name: 'footer' },
  ];

  for (const vp of testVps) {
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

    for (const sec of sectionsToCapture) {
      await page.evaluate((sId) => {
        const el = document.getElementById(sId);
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      }, sec.id);
      await new Promise(r => setTimeout(r, 400));

      const shotPath = path.join(outDir, `${sec.name}_${vp.name}.png`);
      await page.screenshot({ path: shotPath });

      if (vp.name === 'desktop_1440') {
        fs.copyFileSync(shotPath, path.join(brainDir, `${sec.name}_1440.png`));
      } else if (vp.name === 'mobile_390') {
        fs.copyFileSync(shotPath, path.join(brainDir, `${sec.name}_390.png`));
      }
    }
  }

  await browser.close();
  fs.writeFileSync(
    path.join(__dirname, '../docs/global_refinements_results.json'),
    JSON.stringify(results, null, 2)
  );

  console.log('Global refinements validation complete!');
}

validateGlobalRefinements().catch(console.error);