const puppeteer = require('puppeteer-core');

async function testOpacity() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--headless=new'],
    defaultViewport: null,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  await page.evaluate(() => {
    const h = document.querySelector('header');
    if (h) h.style.display = 'none';
  });

  const results = await page.evaluate(async () => {
    const platform = document.getElementById('platform');
    const outer = platform.querySelector('.hidden.lg\\:block');
    const cards = Array.from(outer.querySelectorAll('article.stack-card'));
    const outerTop = window.scrollY + outer.getBoundingClientRect().top;
    const step = window.innerHeight;

    const transitionSamples = [];

    // Test 5 transitions (0->1, 1->2, 2->3, 3->4, 4->5)
    for (let trans = 0; trans < 5; trans++) {
      const enteringCardIndex = trans + 1;
      const enteringCard = cards[enteringCardIndex];

      const samples = [];
      // 20 sample positions across the transition
      for (let s = 1; s <= 20; s++) {
        const progress = s / 20;
        const scrollY = outerTop + (trans + progress) * step;
        window.scrollTo(0, scrollY);
        await new Promise((r) => setTimeout(r, 80));

        const enteringStyle = window.getComputedStyle(enteringCard);
        const enteringRect = enteringCard.getBoundingClientRect();
        const prevCard = cards[trans];
        const prevStyle = window.getComputedStyle(prevCard);

        samples.push({
          progress: progress.toFixed(2),
          enteringOpacity: parseFloat(enteringStyle.opacity),
          enteringTop: Math.round(enteringRect.top),
          enteringHeight: Math.round(enteringRect.height),
          cardVisible: enteringRect.top < window.innerHeight,
          backgroundColor: enteringStyle.backgroundColor,
        });
      }

      transitionSamples.push({
        transition: `${trans} -> ${trans + 1}`,
        samples,
      });
    }

    return transitionSamples;
  });

  let allOpaque = true;
  for (const ts of results) {
    for (const sample of ts.samples) {
      if (sample.enteringOpacity !== 1) {
        console.error(`FAILURE: Transition ${ts.transition} at progress ${sample.progress} has opacity ${sample.enteringOpacity}`);
        allOpaque = false;
      }
    }
  }

  if (allOpaque) {
    console.log('PASSED: Every entering card has opacity = 1 at all 20 tested scroll positions across all 5 transitions (D1 confirmed fixed)!');
  }

  await browser.close();
}

testOpacity().catch(console.error);
