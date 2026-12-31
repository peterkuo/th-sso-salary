# LAW-SPEC: Thailand 2026 Social Security (SSO Section 33) Contribution (`th-sso-salary`)

## 1. Metadata & Effective Window
- **App Slug**: `th-sso-salary`
- **Jurisdiction**: Thailand (TH — Social Security Office / SSO, Ministry of Labour)
- **Statute / Scheme**: Social Security Act B.E. 2533 Sec. 33 & Ministerial Regulation Effective 2026-01-01 — 5% Rate on THB 1,650–THB 17,500 Wage Base (Max THB 875/Month)
- **Active Law Window**: `2026-01-01` to `2028-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: THB (฿); rounded to nearest whole baht (`round0`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Social Security Office Thailand (SSO) | Section 33 Contribution Rates & 2026 Wage Ceiling Adjustment (THB 17,500 Cap / THB 875 Max Effective Jan 1, 2026) | https://www.sso.go.th/ |
| S2 | Ministry of Labour Thailand (MOL) | Ministerial Regulation on Phased SSO Wage Ceiling (Phase 1 2026–2028: THB 17,500; Phase 2 2029–2031: THB 20,000; Phase 3 2032+: THB 23,000) | https://www.mol.go.th/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlySalaryThb` | number | `>= 0` | `20000` | Monthly insurable salary in THB (clamped to `[1650, 17500]` for 2026–2028 Phase 1). |

### 3.2 Core Statutory Constants (Effective `2026-01-01`, S1, S2)
1. **Wage Floor**: **`THB 1,650/month`**.
2. **2026 Wage Ceiling (Phase 1: 2026–2028)**: **`THB 17,500/month`** (raised from legacy `THB 15,000` cap!).
3. **Contribution Rate**: **`5%`** employee + **`5%`** employer.
4. **2026 Maximum Monthly Contribution**: **`THB 875`** employee + **`THB 875`** employer (up from legacy `THB 750`).

### 3.3 Exact Calculation Algorithm
```text
insurableWage = min(17500, max(1650, monthlySalaryThb))
employeeSsoThb = round0(insurableWage * 0.05)
employerSsoThb = round0(insurableWage * 0.05)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Salary THB 10,000 -> 5% = THB 500 employee / THB 500 employer)**: `monthlySalaryThb=10000, insurableWage=10000, employeeSsoThb=500, employerSsoThb=500` (S1).
2. **Case 2 (Salary THB 15,000 -> 5% = THB 750 employee / THB 750 employer)**: `monthlySalaryThb=15000, insurableWage=15000, employeeSsoThb=750, employerSsoThb=750` (S1).
3. **Case 3 (Salary THB 17,500 exact 2026 cap -> 5% = THB 875 employee / THB 875 employer)**: `monthlySalaryThb=17500, insurableWage=17500, employeeSsoThb=875, employerSsoThb=875` (S1, S2).
4. **Case 4 (Salary THB 30,000 > THB 17,500 -> capped at 2026 THB 875)**: `monthlySalaryThb=30000, insurableWage=17500, employeeSsoThb=875, employerSsoThb=875` (S2).
5. **Case 5 (Salary THB 1,000 < THB 1,650 floor -> floored at 1,650 -> THB 83)**: `monthlySalaryThb=1000, insurableWage=1650, employeeSsoThb=83, employerSsoThb=83` (S1).

## 5. Uncertainties & Open Questions
- **Runtime MISMATCH (HIGH)**: While UI defaults to 2026 17,500 cap (`app.js` L16), `calculatePayroll()` defaults `ssoRule` to `'standard15000'` (legacy THB 15,000 / THB 750 max) when omitted (`calc.js` L30-31, L92), and `ssoMonthly` uses `round2` returning `82.5` instead of whole-baht `83` on Case 5 (`1,000 -> floor 1,650`, `calc.js` L103).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Thailand 2026 SSO Section 33 wage ceiling hike (THB 17,500 cap / THB 875 max at 5% effective 2026-01-01) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B13 | `implementation-bug` | Runtime `calc.js` defaults `ssoRule` to legacy 15,000 cap (750 max) and uses `round2` (`82.5` vs `83`) on Case 5; kept as DRAFT (HIGH priority). | S1, S2 |
