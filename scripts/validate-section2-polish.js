const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function testSection2() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--headless=new'],
    defaultViewport: null,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  // Hide fixed header
  await page.evaluate(() => {
    const h = document.querySelector('header');
    if (h) h.style.display = 'none';
  });

  const data = await page.evaluate(async () => {
    const platform = document.getElementById('platform');
    if (!platform) return { error: 'No #platform' };

    const header = platform.querySelector('.text-center');
    const leadP = header ? header.querySelector('p') : null;
    const outer = platform.querySelector('.hidden.lg\\:block');
    const stickyBox = outer ? outer.querySelector('.sticky') : null;
    const cards = stickyBox ? Array.from(stickyBox.querySelectorAll('article.stack-card')) : [];

    const outerRect = outer.getBoundingClientRect();
    const outerTop = window.scrollY + outerRect.top;

    // Scroll just before stage pins
    window.scrollTo(0, outerTop - 50);
    await new Promise((r) => setTimeout(r, 600));
    const leadBefore = leadP.getBoundingClientRect();
    const card0Before = cards[0].getBoundingClientRect();
    const gapBeforePin = card0Before.top - leadBefore.bottom;

    // Scroll to card 0 settled
    window.scrollTo(0, outerTop);
    await new Promise((r) => setTimeout(r, 700));
    const card0Pinned = cards[0].getBoundingClientRect();
    const leadPinned = leadP.getBoundingClientRect();
    const gapPinned = card0Pinned.top - leadPinned.bottom;

    // Distance between tag and headline inside card 0
    const tag = cards[0].querySelector('.inline-flex.items-center.gap-2.rounded-full');
    const h3 = cards[0].querySelector('h3');
    const tagRect = tag ? tag.getBoundingClientRect() : null;
    const h3Rect = h3 ? h3.getBoundingClientRect() : null;
    const tagToHeadlineDist = (tagRect && h3Rect) ? h3Rect.top - tagRect.bottom : null;

    // Check each card settled
    const step = window.innerHeight; // 100vh per transition (T_VH = 100)
    const wordmarkChecks = [];
    const settledCardsData = [];

    for (let c = 0; c < 6; c++) {
      window.scrollTo(0, outerTop + c * step);
      await new Promise((r) => setTimeout(r, 700));

      const activeCard = cards[c];
      const activeRect = activeCard.getBoundingClientRect();
      const wordmark = activeCard.querySelector('.hero-art-root h4');
      const artZone = activeCard.querySelector('.hero-art-root');

      if (wordmark && artZone) {
        wordmarkChecks.push({
          cardIndex: c,
          text: wordmark.innerText.trim(),
          scrollWidth: wordmark.scrollWidth,
          clientWidth: wordmark.clientWidth,
          artZoneClientWidth: artZone.clientWidth,
          overflows: wordmark.scrollWidth > wordmark.clientWidth || wordmark.scrollWidth > artZone.clientWidth,
        });
      }

      // Check buried cards strip headers when card c is settled
      const buriedStrips = [];
      for (let b = 0; b < c; b++) {
        const bCard = cards[b];
        const bRect = bCard.getBoundingClientRect();
        const stripBand = bCard.querySelector('.z-25.grid');
        const stripOpacity = stripBand ? window.getComputedStyle(stripBand).opacity : '0';
        const nextRect = (b + 1 === c) ? activeRect : cards[b + 1].getBoundingClientRect();
        const visiblePeek = nextRect.top - bRect.top;

        buriedStrips.push({
          cardIndex: b,
          width: Math.round(bRect.width),
          height: Math.round(bRect.height),
          top: Math.round(bRect.top),
          visiblePeek: Math.round(visiblePeek),
          stripOpacity: parseFloat(stripOpacity),
          text: stripBand ? stripBand.innerText.replace(/\n/g, ' ').trim() : '',
        });
      }

      settledCardsData.push({
        settledCard: c,
        activeCardWidth: Math.round(activeRect.width),
        activeCardHeight: Math.round(activeRect.height),
        activeCardTop: Math.round(activeRect.top),
        activeCardCenterOffset: Math.round((activeRect.left + activeRect.width / 2) - 1920 / 2),
        buriedStrips,
      });
    }

    return {
      gapBeforePin: Math.round(gapBeforePin),
      gapPinned: Math.round(gapPinned),
      tagToHeadlineDist: tagToHeadlineDist !== null ? Math.round(tagToHeadlineDist) : null,
      wordmarkChecks,
      settledCardsData,
    };
  });

  console.log('Validation results:\n', JSON.stringify(data, null, 2));

  await browser.close();
}

testSection2().catch(console.error);
