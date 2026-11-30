const puppeteer = require('puppeteer-core');

async function testSmoothness() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--headless=new'],
    defaultViewport: null,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  const smoothnessResults = await page.evaluate(async () => {
    const platform = document.getElementById('platform');
    const outer = platform.querySelector('.hidden.lg\\:block');
    const outerTop = window.scrollY + outer.getBoundingClientRect().top;
    const card1 = outer.querySelectorAll('article.stack-card')[1];

    // Scroll to start of Section 2
    window.scrollTo(0, outerTop);
    await new Promise((r) => setTimeout(r, 600));

    const yForward = [];
    // Programmatic steady scroll (60 steps of 30px every 16ms = ~60fps scroll)
    for (let step = 0; step < 60; step++) {
      window.scrollBy(0, 30);
      await new Promise((r) => requestAnimationFrame(r));
      const rect = card1.getBoundingClientRect();
      yForward.push(Math.round(rect.top));
    }

    // Stop scrolling and measure overshoot
    const stoppedScrollY = window.scrollY;
    await new Promise((r) => setTimeout(r, 300));
    const settleY = Math.round(card1.getBoundingClientRect().top);

    // Scroll backward (60 steps of -30px every 16ms)
    const yBackward = [];
    for (let step = 0; step < 60; step++) {
      window.scrollBy(0, -30);
      await new Promise((r) => requestAnimationFrame(r));
      const rect = card1.getBoundingClientRect();
      yBackward.push(Math.round(rect.top));
    }

    // Compute deltas and jumps
    const deltas = [];
    for (let i = 1; i < yForward.length; i++) {
      deltas.push(Math.abs(yForward[i] - yForward[i - 1]));
    }
    deltas.sort((a, b) => a - b);
    const medianDelta = deltas[Math.floor(deltas.length / 2)] || 1;

    let maxJumpRatio = 0;
    for (let i = 1; i < yForward.length; i++) {
      const delta = Math.abs(yForward[i] - yForward[i - 1]);
      const ratio = delta / medianDelta;
      if (ratio > maxJumpRatio) maxJumpRatio = ratio;
    }

    return {
      medianDelta,
      maxJumpRatio: parseFloat(maxJumpRatio.toFixed(2)),
      sampleCount: yForward.length,
      yForwardStart: yForward[0],
      yForwardEnd: yForward[yForward.length - 1],
      yBackwardEnd: yBackward[yBackward.length - 1],
      settleDelta: Math.abs(settleY - yForward[yForward.length - 1]),
    };
  });

  console.log('Smoothness metrics:', smoothnessResults);
  const passed = smoothnessResults.maxJumpRatio <= 2.0;
  console.log('Smoothness check (max jump <= 2x median delta):', passed ? 'PASSED' : 'FAILED');

  await browser.close();
}

testSmoothness().catch(console.error);
