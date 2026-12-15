const puppeteer = require('puppeteer-core');

async function test() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  console.log('=== RUNNING AUTOMATED TARGETS VERIFICATION ===\n');

  // 1. Target T2: Check StatStrip Removal
  const statStripCheck = await page.evaluate(() => {
    const hasStatStripId = !!document.querySelector('section[aria-label="Verified platform metrics"]');
    const bodyText = document.body.innerText;
    const hasStat1 = bodyText.includes('Specialized industries served');
    const hasStat2 = bodyText.includes('Languages supported (Tamil, Hindi, English)');
    return { hasStatStripId, hasStat1, hasStat2 };
  });
  console.log('T2 - StatStrip Removal:', statStripCheck);

  // 2. Target T1: Why-Us Bento & Pagination
  const whyUsCheck = await page.evaluate(async () => {
    const grid = document.getElementById('whyus-grid');
    if (!grid) return { error: 'Grid not found' };

    const getVisibleCardTitles = () => {
      const cards = Array.from(grid.querySelectorAll('h3'));
      return cards.map(c => c.textContent?.trim());
    };

    const initialTitles = getVisibleCardTitles();
    const initialHeight = grid.getBoundingClientRect().height;

    const btn = Array.from(document.querySelectorAll('button')).find(b =>
      b.textContent?.includes('View more') || b.textContent?.includes('View less')
    );
    const initialBtnLabel = btn?.textContent?.trim();

    return {
      initialTitles,
      initialHeight,
      initialBtnLabel,
    };
  });
  console.log('T1 - Why-Us Initial Page 1:', whyUsCheck);

  // Click View More
  const clickMoreResult = await page.evaluate(async () => {
    const btn = Array.from(document.querySelectorAll('button')).find(b =>
      b.textContent?.includes('View more')
    );
    if (!btn) return { error: 'View more button not found' };
    btn.click();
    await new Promise(r => setTimeout(r, 600));

    const grid = document.getElementById('whyus-grid');
    const cards = Array.from(grid.querySelectorAll('h3')).map(c => c.textContent?.trim());
    const heightAfter = grid.getBoundingClientRect().height;
    const btnLabelAfter = btn.textContent?.trim();

    return {
      page2Titles: cards,
      heightAfter,
      btnLabelAfter,
    };
  });
  console.log('T1 - Why-Us After Clicking View More (Page 2):', clickMoreResult);

  // Click View Less
  const clickLessResult = await page.evaluate(async () => {
    const btn = Array.from(document.querySelectorAll('button')).find(b =>
      b.textContent?.includes('View less')
    );
    if (!btn) return { error: 'View less button not found' };
    btn.click();
    await new Promise(r => setTimeout(r, 600));

    const grid = document.getElementById('whyus-grid');
    const cards = Array.from(grid.querySelectorAll('h3')).map(c => c.textContent?.trim());
    const btnLabelBack = btn.textContent?.trim();

    return {
      page1TitlesBack: cards,
      btnLabelBack,
    };
  });
  console.log('T1 - Why-Us After Clicking View Less (Back to Page 1):', clickLessResult);

  // 3. Target T3: FAQ Redesign & Accordion
  const faqCheck = await page.evaluate(async () => {
    const faqSection = document.getElementById('faq');
    if (!faqSection) return { error: 'FAQ section not found' };

    const heading = document.getElementById('faq-heading')?.textContent?.trim();
    const countChip = faqSection.querySelector('.eyebrow')?.parentElement?.textContent?.trim();
    const questions = Array.from(faqSection.querySelectorAll('button[aria-expanded]')).map(b => ({
      expanded: b.getAttribute('aria-expanded'),
      text: b.querySelector('.font-display')?.textContent?.trim(),
    }));

    // Test accordion toggling: Click 2nd item (index 1)
    const buttons = Array.from(faqSection.querySelectorAll('button[aria-expanded]'));
    if (buttons[1]) {
      buttons[1].click();
      await new Promise(r => setTimeout(r, 350));
    }

    const stateAfterClick = Array.from(faqSection.querySelectorAll('button[aria-expanded]')).map(b => ({
      expanded: b.getAttribute('aria-expanded'),
      text: b.querySelector('.font-display')?.textContent?.trim(),
    }));

    return {
      heading,
      countChip,
      totalQuestions: questions.length,
      initialState: questions.slice(0, 3),
      stateAfterClickItem1: stateAfterClick.slice(0, 3),
    };
  });
  console.log('T3 - FAQ Check & Toggling:', faqCheck);

  // 4. Check Background & Wave Boundary Colors
  const boundaryCheck = await page.evaluate(() => {
    const whyUs = document.getElementById('why-choose-us');
    const whyUsBg = whyUs ? window.getComputedStyle(whyUs).backgroundColor : null;

    const faq = document.getElementById('faq');
    const faqBg = faq ? window.getComputedStyle(faq).backgroundColor : null;

    // Why-Us wave paths
    const whyUsWave = whyUs ? whyUs.querySelector('svg[viewBox=\"0 0 1440 200\"]') : null;
    const whyUsWaveColors = whyUsWave
      ? Array.from(whyUsWave.querySelectorAll('path')).map(p => window.getComputedStyle(p).fill)
      : [];

    // FAQ wave paths
    const faqWave = faq ? faq.querySelector('svg[viewBox=\"0 0 1440 200\"]') : null;
    const faqWaveColors = faqWave
      ? Array.from(faqWave.querySelectorAll('path')).map(p => window.getComputedStyle(p).fill)
      : [];

    return {
      whyUsBg,
      whyUsWaveColors,
      faqBg,
      faqWaveColors,
    };
  });
  console.log('Boundaries & Wave Colors:', boundaryCheck);

  // 5. Check FAQ JSON-LD Schema
  const jsonLdCheck = await page.evaluate(() => {
    const script = document.querySelector('script[type="application/ld+json"]');
    if (!script) return { error: 'Schema script not found' };
    const parsed = JSON.parse(script.textContent || '{}');
    const graph = parsed['@graph'] || [];
    const faqEntity = graph.find(e => e['@type'] === 'FAQPage');
    return {
      hasFaqEntity: !!faqEntity,
      faqEntityCount: faqEntity?.mainEntity?.length,
      firstQuestion: faqEntity?.mainEntity?.[0]?.name,
    };
  });
  console.log('Schema JSON-LD Check:', jsonLdCheck);

  await browser.close();
}

test().catch(err => {
  console.error(err);
  process.exit(1);
});
