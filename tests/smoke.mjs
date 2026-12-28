import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = process.cwd();
const readJson = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const games = [];
const learning = readJson('learning.json');
const manifest = readJson('site.webmanifest');

assert(Array.isArray(learning) && learning.length, 'learning.json must contain learning apps');
assert(manifest.icons?.some(icon => fs.existsSync(path.join(root, icon.src.split('?')[0].replace(/^\.\//, '')))), 'Manifest icon must exist');

for (const [kind, items] of [['learning app', learning]]) {
  const seen = new Set();
  for (const item of items) {
    assert(item.slug && item.title && item.path, `Every ${kind} needs slug, title and path`);
    assert(!seen.has(item.slug), `Duplicate ${kind} slug: ${item.slug}`);
    seen.add(item.slug);
    const target = path.join(root, item.path, 'index.html');
    assert(fs.existsSync(target), `Missing ${kind} page: ${item.path}`);
  }
}

const mime = { '.html':'text/html; charset=utf-8', '.json':'application/json', '.js':'text/javascript', '.svg':'image/svg+xml', '.css':'text/css' };
const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400).end(); return; }
  let target = path.join(root, pathname);
  if (!target.startsWith(root)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) { res.writeHead(404).end('Not found'); return; }
  res.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
  fs.createReadStream(target).pipe(res);
});
await new Promise(resolve => server.listen(4173, '127.0.0.1', resolve));
let browser;
const failures = [];
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', error => failures.push(page.url() + ' :: ' + error.message));
  const home = await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  assert.equal(home.status(), 200, 'Home page must load');
  await page.waitForFunction(() => document.querySelector('#count')?.textContent.includes('apps'), null, { timeout: 10000 });
  assert.equal(await page.locator('#library .card').count(), learning.length, 'Home page must render every learning app');
  assert.equal(await page.getByText('My Games', {exact:true}).count(), 0);

  const entries = [...games, ...learning];
  for (const item of entries) {
    const url = new URL(item.path, 'http://127.0.0.1:4173/').href;
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    assert(response && response.status() === 200, `Page failed to load: ${item.title}`);
    await page.waitForTimeout(350);
  }

  assert.equal(failures.length, 0, `Browser JavaScript errors: ${failures.join(' | ')}`);
  console.log(`PASS: homepage, ${learning.length} learning apps and manifest icon.`);
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
