import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const calc = createRequire(import.meta.url)('../calc.js');
const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('local day after the review deadline displays a non-blocking reminder', () => {
  const { LAW_META, needsLawReview } = calc;
  const end = Date.parse(LAW_META.reviewDue + 'T23:59:59.999+07:00');
  assert.equal(needsLawReview(new Date(end)), false);
  assert.equal(needsLawReview(new Date(end + 1)), true);
  assert.equal(LAW_META.region, 'TH');
  assert.match(page, /id="lawWarning" role="status" hidden/);
  assert.match(page, /<dialog[^>]*>[\s\S]*id="language"/);
});

test('range includes typed values and keeps a reversible step grid', () => {
  for (const value of [200000, 201000, 300000, 300001]) {
    const { min, max } = calc.sliderBounds(value);
    assert.ok(min <= value && max >= value);
    const steps = (value - min) / 1000;
    assert.ok(Math.abs(Math.round(steps) - steps) < 1e-6);
  }
  assert.match(page, /id="grossRange"[^>]*step="1000"/);
});

test('2026 cap and legacy comparison', () => {
  assert.equal(calc.calculatePayroll({grossMonthly: 300000, ssoRule: 'proposed17500'}).ssoMonthly, 875);
  assert.equal(calc.calculatePayroll({grossMonthly: 300000, ssoRule: 'standard15000'}).ssoMonthly, 750);
});
