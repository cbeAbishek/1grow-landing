const puppeteer = require('puppeteer-core');

async function testFrozenBehavior() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--headless=new'],
    defaultViewport: null,
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5000', { waitUntil: 'domcontentloaded' });

  // 1. Inert check when card 0 is active
  const inertCheck0 = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('#platform article.stack-card'));
    return cards.map((c, idx) => ({
      index: idx,
      inert: c.hasAttribute('inert'),
      ariaHidden: c.getAttribute('aria-hidden'),
    }));
  });

  console.log('Inert check at Card 0:');
  console.log(inertCheck0);
  const card0ActiveInertOk =
    !inertCheck0[0].inert &&
    inertCheck0[0].ariaHidden === 'false' &&
    inertCheck0.slice(1).every((c) => c.inert && c.ariaHidden === 'true');
  console.log('Card 0 active inert test:', card0ActiveInertOk ? 'PASSED' : 'FAILED');

  // 2. Click-to-scroll on Nav Item 2 (Event)
  console.log('Testing click-to-scroll to Module 2 (Event)...');
  const navResult = await page.evaluate(async () => {
    const outer = document.querySelector('#platform .hidden.lg\\:block');
    const outerTop = window.scrollY + outer.getBoundingClientRect().top;
    window.scrollTo(0, outerTop);
    await new Promise((r) => setTimeout(r, 600));

    const navLinks = Array.from(document.querySelectorAll('#platform nav a'));
    navLinks[2].click();
    await new Promise((r) => setTimeout(r, 1800));

    const hash = window.location.hash;
    const cards = Array.from(document.querySelectorAll('#platform article.stack-card'));
    const c2 = cards[2];
    const c0 = cards[0];
    const c1 = cards[1];
    return {
      hash,
      card2Active: c2.getAttribute('data-state') === 'active',
      card2Inert: c2.hasAttribute('inert'),
      card0Inert: c0.hasAttribute('inert'),
      card1Inert: c1.hasAttribute('inert'),
    };
  });
  console.log('Nav click result:', navResult);
  const navOk =
    navResult.hash === '#platform-event' &&
    navResult.card2Active &&
    !navResult.card2Inert &&
    navResult.card0Inert &&
    navResult.card1Inert;
  console.log('Nav click test:', navOk ? 'PASSED' : 'FAILED');

  // 3. Mobile stack check at 768px
  await page.setViewport({ width: 768, height: 1024 });
  await new Promise((r) => setTimeout(r, 400));
  const mobileResult = await page.evaluate(() => {
    const mobileCards = Array.from(document.querySelectorAll('#platform .lg\\:hidden article'));
    const chips = Array.from(document.querySelectorAll('#platform .lg\\:hidden a[href*="mobile-card"]'));
    return {
      cardCount: mobileCards.length,
      chipCount: chips.length,
      firstCardTitle: mobileCards[0] ? mobileCards[0].querySelector('h3')?.innerText : '',
    };
  });
  console.log('Mobile stack test (768px):', mobileResult);
  const mobileOk = mobileResult.cardCount === 6 && mobileResult.chipCount === 6;
  console.log('Mobile stack check:', mobileOk ? 'PASSED' : 'FAILED');

  await browser.close();
}

testFrozenBehavior().catch(console.error);
