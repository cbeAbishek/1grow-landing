#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, 'docs/refactor/blog-protected-manifest.json');
const EXISTING_FILES_JSON = path.join(ROOT, 'docs/refactor/protected-files.json');

const EXTS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css', '.json'];

function resolveImport(fromFile, spec) {
  let target;
  if (spec.startsWith('@/')) {
    target = path.join(ROOT, spec.slice(2));
  } else if (spec.startsWith('./') || spec.startsWith('../')) {
    target = path.resolve(path.dirname(fromFile), spec);
  } else {
    return null;
  }

  if (fs.existsSync(target) && fs.statSync(target).isFile()) {
    return path.relative(ROOT, target);
  }
  for (const ext of EXTS) {
    if (fs.existsSync(target + ext) && fs.statSync(target + ext).isFile()) {
      return path.relative(ROOT, target + ext);
    }
  }
  for (const ext of EXTS) {
    const idx = path.join(target, 'index' + ext);
    if (fs.existsSync(idx) && fs.statSync(idx).isFile()) {
      return path.relative(ROOT, idx);
    }
  }
  return null;
}

function extractImports(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return [];
  const ext = path.extname(relPath);
  if (!['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css'].includes(ext)) return [];
  const src = fs.readFileSync(full, 'utf8');
  const results = new Set();

  if (ext === '.css') {
    const cssRe = /@import\s+['"]([^'"]+)['"]/g;
    let m;
    while ((m = cssRe.exec(src))) {
      const res = resolveImport(full, m[1]);
      if (res) results.add(res);
    }
    return [...results];
  }

  const patterns = [
    /(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g,
    /import\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
    /require\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(src))) {
      const res = resolveImport(full, m[1]);
      if (res) results.add(res);
    }
  }
  return [...results];
}

function collectGraph(entryFiles) {
  const visited = new Set();
  const queue = [...entryFiles];
  while (queue.length > 0) {
    const cur = queue.shift();
    if (visited.has(cur) || !fs.existsSync(path.join(ROOT, cur))) continue;
    visited.add(cur);
    for (const dep of extractImports(cur)) {
      if (!visited.has(dep)) queue.push(dep);
    }
  }
  return visited;
}

function sha1File(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  return crypto.createHash('sha1').update(fs.readFileSync(full)).digest('hex');
}

function checkBlogCssScoping() {
  const errors = [];
  const dirs = ['app/blog', 'components/blog'];
  for (const d of dirs) {
    const fullDir = path.join(ROOT, d);
    if (!fs.existsSync(fullDir)) continue;
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(p);
        else if (entry.name.endsWith('.css') && !entry.name.endsWith('.module.css')) {
          const css = fs.readFileSync(p, 'utf8');
          // Strip comments and @keyframes / @media wrappers to check top-level selectors
          const stripped = css
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/@keyframes\s+[^{]+\{[\s\S]*?\}\s*\}/g, '');
          const lines = stripped.split('\n');
          for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line || line.startsWith('@') || line.startsWith('}') || line.startsWith('/*')) continue;
            if (line.includes('{') && !line.startsWith('.bl-') && !line.startsWith('[data-page="blog"]') && !line.startsWith(':global') && !line.includes('.bl-root')) {
              // Check if it's a property or selector
              const sel = line.split('{')[0].trim();
              if (sel && !sel.includes(':') && /^(html|body|\*|:root|h[1-6]|p|a|div|span|ul|li|button|input|img|svg)\b/.test(sel)) {
                errors.push(`${path.relative(ROOT, p)}:${i + 1} unscoped selector "${sel}"`);
              }
            }
          }
          if (css.includes(':root')) {
            errors.push(`${path.relative(ROOT, p)} contains :root (must scope tokens to .bl-root)`);
          }
        }
      }
    };
    walk(fullDir);
  }
  return errors;
}

if (process.argv.includes('--init')) {
  const protectedEntries = [
    'app/layout.tsx',
    'app/page.tsx',
    'app/pricing/page.tsx',
    'app/not-found.tsx',
    'app/globals.css',
    'app/tokens.css',
    'app/hero-platform.css',
    'app/logo-animation.css',
    'next.config.mjs',
  ];
  const graph = collectGraph(protectedEntries);

  // Also include all classP & classS from existing protected-files.json
  if (fs.existsSync(EXISTING_FILES_JSON)) {
    const existing = JSON.parse(fs.readFileSync(EXISTING_FILES_JSON, 'utf8'));
    for (const f of existing.classP || []) graph.add(f);
    for (const s of existing.classS || []) graph.add(typeof s === 'string' ? s : s.file);
  }

  const sorted = [...graph].sort();
  const files = {};
  for (const f of sorted) {
    const hash = sha1File(f);
    files[f] = { sha1: hash, exists: hash !== null };
  }
  const manifest = {
    createdAt: new Date().toISOString(),
    fileCount: sorted.length,
    files,
  };
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Initialized ${MANIFEST_PATH} with ${sorted.length} protected/shared files.`);
  process.exit(0);
}

// Verification mode
if (!fs.existsSync(MANIFEST_PATH)) {
  console.error(`Missing manifest: ${MANIFEST_PATH}. Run with --init first.`);
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const violations = [];
for (const [f, expected] of Object.entries(manifest.files)) {
  const actual = sha1File(f);
  if (expected.exists && actual === null) {
    violations.push(`DELETED: ${f}`);
  } else if (actual !== expected.sha1) {
    violations.push(`MODIFIED: ${f} (expected ${expected.sha1}, got ${actual})`);
  }
}

const cssErrors = checkBlogCssScoping();
if (violations.length > 0 || cssErrors.length > 0) {
  console.error('PROTECTED GUARD FAILED:');
  for (const v of violations) console.error('  -', v);
  for (const e of cssErrors) console.error('  - CSS:', e);
  process.exit(1);
}

console.log(`PROTECTED GUARD PASSED: ${manifest.fileCount} Class P/S files intact, 0 unscoped blog CSS selectors.`);
