const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

async function recordTrace() {
  const browser = await puppeteer.launch({
    executablePath: '/snap/bin/brave',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // 4x CPU throttle
  const client = await page.target().createCDPSession();
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  await page.goto('http://localhost:5000', { waitUntil: 'networkidle2' });

  // Scroll to section
  const sectionTop = await page.evaluate(() => {
    const s = document.getElementById('platform');
    return s ? window.scrollY + s.getBoundingClientRect().top : 0;
  });

  await page.evaluate((y) => window.scrollTo(0, y), sectionTop);
  await new Promise(r => setTimeout(r, 500));

  console.log('Starting trace at section top:', sectionTop);
  const tracePath = path.join(__dirname, '../docs/section2_perf_trace.json');
  await page.tracing.start({ path: tracePath, screenshots: false });

  // Scroll steadily through the section
  for (let i = 0; i < 40; i++) {
    await page.evaluate(() => window.scrollBy(0, 80));
    await new Promise(r => setTimeout(r, 50));
  }

  await page.tracing.stop();
  await browser.close();

  // Analyze trace
  const traceData = JSON.parse(fs.readFileSync(tracePath, 'utf8'));
  const events = traceData.traceEvents || [];

  let layoutCount = 0;
  let updateLayoutTreeCount = 0;
  let paintCount = 0;
  let compositeCount = 0;
  let longTaskCount = 0;
  let totalLayoutDuration = 0;

  for (const e of events) {
    if (e.name === 'Layout') {
      layoutCount++;
      if (e.dur) totalLayoutDuration += e.dur;
    }
    if (e.name === 'UpdateLayoutTree') updateLayoutTreeCount++;
    if (e.name === 'Paint') paintCount++;
    if (e.name === 'CompositeLayers') compositeCount++;
    if (e.dur && e.dur > 50000) { // > 50ms
      longTaskCount++;
    }
  }

  const analysis = {
    totalEvents: events.length,
    layoutCount,
    updateLayoutTreeCount,
    paintCount,
    compositeCount,
    longTaskCount,
    totalLayoutDurationMs: Math.round(totalLayoutDuration / 1000),
  };

  console.log('Trace Analysis:', analysis);
  fs.writeFileSync(path.join(__dirname, '../docs/section2_perf_analysis.json'), JSON.stringify(analysis, null, 2));
}

recordTrace().catch(console.error);
