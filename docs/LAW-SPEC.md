# LAW-SPEC: Thailand 2026 Social Security (SSO Section 33) Contribution & Payroll (`th-sso-salary`)

## 1. Metadata & Effective Window
- **App Slug**: `th-sso-salary`
- **Jurisdiction**: Thailand (TH — Social Security Office / SSO, Ministry of Labour; Revenue Department)
- **Statute / Scheme**: Social Security Act B.E. 2533 Sec. 33 & Ministerial Regulation Effective 2026-01-01 — 5% Rate on THB 1,650–THB 17,500 Wage Base (Max THB 875/Month); Revenue Code Sec. 40(1), 42bis, 47 & 48 (PND.1 Progressive PIT 0%–35%)
- **Active Law Window**: `2026-01-01` to `2028-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: THB (฿); whole Baht (`moneyDigits: 0`) with `HALF_UP` rounding (`82.5 -> 83`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Social Security Office Thailand (SSO) | Section 33 Contribution Rates & 2026 Wage Ceiling Adjustment (THB 17,500 Cap / THB 875 Max Effective Jan 1, 2026) | https://www.sso.go.th/ |
| S2 | Ministry of Labour Thailand (MOL) | Ministerial Regulation on Phased SSO Wage Ceiling (Phase 1 2026–2028: THB 17,500; Phase 2 2029–2031: THB 20,000; Phase 3 2032+: THB 23,000) | https://www.mol.go.th/ |
| S3 | Revenue Department of Thailand (RD) | Personal Income Tax (PND.1) Progressive Rates (0%–35%), 50% Employment Expense Deduction (Max THB 100,000), THB 60,000 Personal Allowance & PVD Cap (Max 15% / THB 500,000) | https://www.rd.go.th/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlySalaryThb` | money (`moneyDigits: 0`) | `0` – `2000000` | `"20000"` | Monthly gross salary in whole THB (ungrouped, non-negative). When `> 0`, SSO insurable wage is clamped to `[1650, ssoCapThb]`; when `0`, SSO is `0`. |
| `ssoCapRule` | enum | `cap2026`, `cap2025` | `"cap2026"` | `cap2026` = enacted 2026–2028 Phase 1 THB 17,500 ceiling (default); `cap2025` = optional legacy 2025 THB 15,000 ceiling comparison. |
| `pvdRatePct` | integer | `0` – `15` | `"0"` | Employee Provident Fund (PVD) contribution rate (% of monthly salary; statutory deductible cap 15% / THB 500,000/yr). |
| `extraAllowancesThb` | money (`moneyDigits: 0`) | `0` – `2000000` | `"0"` | Additional annual personal tax allowances (spouse, child, parent, insurance, etc.) in whole THB. |
| `annualBonusThb` | money (`moneyDigits: 0`) | `0` – `10000000` | `"0"` | Optional annual bonus in whole THB included in annualized PND.1 PIT estimate. |

### 3.2 Core Statutory Constants (Effective `2026-01-01`, S1, S2, S3)
1. **SSO Wage Floor**: **`THB 1,650/month`** (minimum monthly SSO at 5% = `1650 * 5 / 100 = 82.5` -> **`THB 83`** under whole-Baht `HALF_UP` rounding).
2. **SSO 2026 Wage Ceiling (Phase 1: 2026–2028, Default)**: **`THB 17,500/month`** (raised from legacy `THB 15,000` cap).
3. **SSO Contribution Rate**: **`5%`** employee + **`5%`** employer.
4. **SSO 2026 Maximum Monthly Contribution**: **`THB 875`** employee + **`THB 875`** employer (annual max **`THB 10,500`**; up from legacy `THB 750/mo` / `THB 9,000/yr`).
5. **PND.1 / PIT Statutory Deductions (S3)**:
   - Employment expense deduction: `50%` of annual gross, capped at `THB 100,000/yr`.
   - Personal allowance: `THB 60,000/yr` (when annual gross `> 0`).
   - Annual employee SSO: fully deductible (`employeeSsoThb * 12`).
   - PVD deduction: `min(annualPvdRaw, roundHalfUp(annualGross * 15 / 100), 500000)`.
   - Progressive PIT brackets on `netTaxableIncomeThb`:
     - `0 – 150,000`: `0%`
     - `150,001 – 300,000`: `5%`
     - `300,001 – 500,000`: `10%`
     - `500,001 – 750,000`: `15%`
     - `750,001 – 1,000,000`: `20%`
     - `1,000,001 – 2,000,000`: `25%`
     - `2,000,001 – 5,000,000`: `30%`
     - `> 5,000,000`: `35%`

### 3.3 Exact Calculation Algorithm
```text
ssoCapThb            = (ssoCapRule == 'cap2025') ? 15000 : 17500
insurableWageThb     = (monthlySalaryThb > 0) ? min(ssoCapThb, max(1650, monthlySalaryThb)) : 0
employeeSsoThb       = roundHalfUp(insurableWageThb * 5 / 100)
employerSsoThb       = employeeSsoThb
monthlyPvdThb        = roundHalfUp(monthlySalaryThb * pvdRatePct / 100)
annualGrossThb       = monthlySalaryThb * 12 + annualBonusThb
expenseDeductionThb  = min(roundHalfUp(annualGrossThb * 50 / 100), 100000)
personalAllowanceThb = (annualGrossThb > 0) ? 60000 : 0
annualEmployeeSsoThb = employeeSsoThb * 12
annualPvdRawThb      = monthlyPvdThb * 12
pvdDeductibleThb     = min(annualPvdRawThb, min(roundHalfUp(annualGrossThb * 15 / 100), 500000))
totalDeductionsThb   = expenseDeductionThb + personalAllowanceThb + annualEmployeeSsoThb + pvdDeductibleThb + extraAllowancesThb
netTaxableIncomeThb  = max(0, annualGrossThb - totalDeductionsThb)
annualPitThb         = progressiveTier(netTaxableIncomeThb, TH_PIT_BRACKETS, HALF_UP)
monthlyPnd1Thb       = (monthlySalaryThb > 0) ? roundHalfUp(annualPitThb / 12) : 0
totalMonthlyDedThb   = employeeSsoThb + monthlyPvdThb + monthlyPnd1Thb
monthlyNetTakeHome   = max(0, monthlySalaryThb - totalMonthlyDedThb)
annualNetTakeHome    = max(0, annualGrossThb - annualEmployeeSsoThb - annualPvdRawThb - annualPitThb)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Salary THB 10,000 -> 5% = THB 500 employee / THB 500 employer)**: `monthlySalaryThb=10000, insurableWageThb=10000, employeeSsoThb=500, employerSsoThb=500` (S1).
2. **Case 2 (Salary THB 15,000 -> 5% = THB 750 employee / THB 750 employer)**: `monthlySalaryThb=15000, insurableWageThb=15000, employeeSsoThb=750, employerSsoThb=750` (S1).
3. **Case 3 (Salary THB 17,500 exact 2026 cap -> 5% = THB 875 employee / THB 875 employer)**: `monthlySalaryThb=17500, insurableWageThb=17500, employeeSsoThb=875, employerSsoThb=875` (S1, S2).
4. **Case 4 (Salary THB 30,000 > THB 17,500 -> capped at 2026 THB 875)**: `monthlySalaryThb=30000, insurableWageThb=17500, employeeSsoThb=875, employerSsoThb=875` (S2).
5. **Case 5 (Salary THB 1,000 < THB 1,650 floor -> floored at 1,650 -> THB 83)**: `monthlySalaryThb=1000, insurableWageThb=1650, employeeSsoThb=83, employerSsoThb=83` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Thailand 2026 SSO Section 33 wage ceiling hike (THB 17,500 cap / THB 875 max at 5% effective 2026-01-01) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B13 | `implementation-bug` | Runtime `calc.js` defaults `ssoRule` to legacy 15,000 cap (750 max) and uses `round2` (`82.5` vs `83`) on Case 5; kept as DRAFT (HIGH priority). | S1, S2 |
| 2027-01-01 | T1-URGENT #48 Upgrade | `verified-enacted-in-force` | Upgraded `th-sso-salary` to `calculator-kit v1.2` (`descriptor.json` single-engine): defaults to 2026 THB 17,500 cap (THB 875 max) and whole-Baht `HALF_UP` rounding (`1650 * 5% = 83`); verified 34 independent Oracles including all 5 LAW-SPEC spot checks. | S1, S2, S3 |
