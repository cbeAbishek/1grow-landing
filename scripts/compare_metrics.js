const fs = require('fs');
const path = require('path');

const beforeFile = path.resolve('docs/screens/industry-restyle/before/numeric-metrics.json');
const afterFile = path.resolve('docs/screens/industry-restyle/after/numeric-metrics.json');

if (!fs.existsSync(beforeFile) || !fs.existsSync(afterFile)) {
  console.error('Metrics file missing!');
  process.exit(1);
}

const before = JSON.parse(fs.readFileSync(beforeFile, 'utf8'));
const after = JSON.parse(fs.readFileSync(afterFile, 'utf8'));

console.log('=== METRIC COMPARISON: BEFORE vs AFTER ===\n');

for (const w of [1440, 1920]) {
  console.log(`--- Viewport Width: ${w}px ---`);
  const bData = before[w];
  const aData = after[w];

  if (!bData || !aData) continue;

  console.log('p\t| Before Inset | After Inset | Before Radius | After Radius');
  console.log('--------|--------------|-------------|---------------|-------------');

  for (const p of Object.keys(bData)) {
    const b = bData[p];
    const a = aData[p];
    if (!b || !a) continue;

    console.log(`${p}\t| ${b.panelInset}px\t       | ${a.panelInset}px\t     | ${b.radius}\t | ${a.radius}`);
  }
  console.log('\n');
}
