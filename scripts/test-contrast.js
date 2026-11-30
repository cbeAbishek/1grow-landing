const puppeteer = require('puppeteer-core');

function getLuminance(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrast(l1, l2) {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

async function testContrast() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--headless=new'],
    defaultViewport: null,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  const labelCheck = await page.evaluate(async () => {
    const platform = document.getElementById('platform');
    const outer = platform.querySelector('.hidden.lg\\:block');
    const cards = Array.from(outer.querySelectorAll('article.stack-card'));
    const outerTop = window.scrollY + outer.getBoundingClientRect().top;
    const step = window.innerHeight;

    const results = [];

    for (let c = 0; c < cards.length; c++) {
      window.scrollTo(0, outerTop + c * step);
      await new Promise((r) => setTimeout(r, 400));

      const card = cards[c];
      const labels = Array.from(card.querySelectorAll('.hero-art-root p.text-white.font-semibold'));

      const labelData = labels.map((l) => ({
        text: l.innerText.trim(),
        scrollHeight: l.scrollHeight,
        clientHeight: l.clientHeight,
        isTruncated: l.scrollHeight > l.clientHeight,
      }));

      results.push({ cardIndex: c, labels: labelData });
    }

    return results;
  });

  let allLabelsVisible = true;
  labelCheck.forEach((cr) => {
    cr.labels.forEach((l) => {
      if (l.isTruncated) {
        console.error(`TRUNCATION in Card ${cr.cardIndex} Label "${l.text}": scrollHeight=${l.scrollHeight}, clientHeight=${l.clientHeight}`);
        allLabelsVisible = false;
      }
    });
  });

  console.log('Tile label check: All 24 labels visible without truncation =', allLabelsVisible);

  await browser.close();
}

testContrast().catch(console.error);
