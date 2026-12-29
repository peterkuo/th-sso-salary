// Exercise the standalone checkout, the self-contained file and a deployed URL.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import assert from 'node:assert/strict';
import { isAllowedPreviewFile } from './preview.mjs';

const base = new URL('../', import.meta.url);
const offline = new URL('offline.html', base);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };

async function exercise(page) {
  await page.locator('#help').click();
  await page.locator('dialog[open]').waitFor();
  const inDialog = await page.locator('dialog[open] #language').count();
  if (!inDialog) await page.locator('#close').click();
  const languages = page.locator('#language option');
  const current = await page.locator('#language').inputValue();
  const other = (await languages.evaluateAll(opts => opts.map(o => o.value))).find(v => v && v !== current && v !== 'auto');
  assert(other, 'missing alternate language');
  await page.selectOption('#language', other);
  assert.equal(await page.locator('#language').inputValue(), other);
  await page.selectOption('#language', current);
  if (inDialog) await page.locator('#close').click();
  const net = page.locator('#netPayValue');
  await page.fill('#gross', '45000');
  await page.locator('#gross').blur();
  const before = await net.innerText();
  await page.locator('#grossUp').click();
  assert.equal(await page.locator('#gross').inputValue(), '46000');
  await page.waitForFunction(value => document.querySelector('#netPayValue').innerText !== value, before);
  await page.locator('#grossDown').click();
  await page.waitForFunction(value => document.querySelector('#netPayValue').innerText === value, before);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'horizontal overflow');
}

const remote = process.argv.indexOf('--url');
let server, home, browser;
try {
  if (remote !== -1) {
    home = process.argv[remote + 1];
    assert(home?.startsWith('https://'));
  } else {
    server = createServer(async (req, res) => {
      const file = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
      if (isAllowedPreviewFile(file)) {
        try {
          const data = await readFile(new URL(file, base));
          res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
          return res.end(data);
        } catch { /* report missing assets below */ }
      }
      res.writeHead(404).end();
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    home = 'http://127.0.0.1:' + server.address().port + '/';
  }
  browser = await chromium.launch();
  const errors = [];
  for (const [url, width, height] of [[home, 1280, 800], [home, 390, 844], [remote === -1 ? offline.href : new URL('offline.html', home).href, 390, 844]]) {
    const page = await browser.newPage({ viewport: {width, height}, serviceWorkers: 'block' });
    page.setDefaultTimeout(5500);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('response', res => { if (res.status() >= 400) errors.push(res.url()); });
    await page.goto(url, { waitUntil: 'load' });
    assert.equal(page.url(), url);
    await exercise(page);
    assert.equal(page.url(), url);
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log('PASS smoke: desktop + mobile + offline, language switch, core workflow, no errors');
} finally {
  await browser?.close();
  server?.close();
}
