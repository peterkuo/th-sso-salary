import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const calc = createRequire(import.meta.url)('../calc.js');

test('2026 default THB 17,500 cap, whole-Baht HALF_UP floor, and legacy 2025 comparison', () => {
  const cap2026 = calc.computeThSsoSalary({ monthlySalaryThb: '30000' });
  assert.equal(cap2026.ok, true);
  assert.equal(cap2026.ssoCapThb, 17500);
  assert.equal(cap2026.employeeSsoThb, 875);
  assert.equal(cap2026.employerSsoThb, 875);

  const floorCase = calc.computeThSsoSalary({ monthlySalaryThb: '1000' });
  assert.equal(floorCase.ok, true);
  assert.equal(floorCase.insurableWageThb, 1650);
  assert.equal(floorCase.employeeSsoThb, 83);
  assert.equal(floorCase.employerSsoThb, 83);

  const legacy2025 = calc.computeThSsoSalary({ monthlySalaryThb: '30000', ssoCapRule: 'cap2025' });
  assert.equal(legacy2025.ok, true);
  assert.equal(legacy2025.ssoCapThb, 15000);
  assert.equal(legacy2025.employeeSsoThb, 750);
});
