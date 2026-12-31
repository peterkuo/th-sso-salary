'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "th-sso-salary",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "TH",
    "jurisdiction": "Thailand (Social Security Office / SSO & Revenue Department)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2028-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Social Security Office (SSO) & Revenue Department, Thailand",
    "officialUrl": "https://www.sso.go.th/",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Bangkok",
    "sources": [
      "Social Security Office Thailand (SSO) — Section 33 5% Contribution Rate on THB 1,650–THB 17,500 Wage Base (Max THB 875/mo) Effective Jan 1, 2026.",
      "Ministry of Labour Thailand (MOL) — Ministerial Regulation on Phased SSO Wage Ceiling (Phase 1 2026–2028: THB 17,500; Phase 2 2029–2031: THB 20,000; Phase 3 2032+: THB 23,000).",
      "Revenue Department of Thailand (RD) — PND.1 Personal Income Tax 0%–35% Progressive Brackets, 50% Expense Deduction (Max THB 100,000), THB 60,000 Personal Allowance, and PVD Cap (15% / THB 500,000)."
    ],
    "exclusions": [
      "Does not model Section 39 (voluntary insured) or Section 40 (informal workers) fixed contribution schedules.",
      "Does not evaluate combined retirement fund caps across RMF, SSF, Thai ESG, or pension insurance beyond employee PVD."
    ],
    "assumptions": [
      "All THB amounts are computed in whole Baht (moneyDigits = 0) using statutory HALF_UP rounding (e.g., 1,650 * 5% = 82.5 -> THB 83).",
      "Monthly gross salary of THB 0 yields THB 0 SSO contribution; positive salaries below THB 1,650 use the statutory THB 1,650 wage floor."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "th-sso-2026",
      "from": "2026-01-01",
      "toExclusive": "2029-01-01",
      "paramsRef": "th2026"
    }
  ],
  "format": {
    "currency": "THB",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlySalaryThb",
      "type": "money",
      "min": "0",
      "max": "2000000",
      "default": "20000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ssoCapRule",
      "type": "enum",
      "options": [
        "cap2026",
        "cap2025"
      ],
      "default": "cap2026",
      "privacy": "private",
      "required": true
    },
    {
      "id": "pvdRatePct",
      "type": "integer",
      "min": "0",
      "max": "15",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraAllowancesThb",
      "type": "money",
      "min": "0",
      "max": "2000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualBonusThb",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "th2026": {
      "zero": "0",
      "five": "5",
      "twelve": "12",
      "fifteen": "15",
      "fifty": "50",
      "hundred": "100",
      "ssoWageFloorThb": "1650",
      "expenseCapThb": "100000",
      "personalAllowanceThb": "60000",
      "pvdAnnualCapThb": "500000",
      "ssoCapTable": {
        "cap2026": "17500",
        "cap2025": "15000"
      },
      "pitBrackets": [
        {
          "upTo": "150000",
          "rateNum": "0"
        },
        {
          "upTo": "300000",
          "rateNum": "500"
        },
        {
          "upTo": "500000",
          "rateNum": "1000"
        },
        {
          "upTo": "750000",
          "rateNum": "1500"
        },
        {
          "upTo": "1000000",
          "rateNum": "2000"
        },
        {
          "upTo": "2000000",
          "rateNum": "2500"
        },
        {
          "upTo": "5000000",
          "rateNum": "3000"
        },
        {
          "upTo": null,
          "rateNum": "3500"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "guardSalary",
      "op": "round.clamp",
      "args": [
        "$in.monthlySalaryThb"
      ],
      "hardMin": "0",
      "hardMax": "2000000",
      "errorField": "monthlySalaryThb"
    },
    {
      "id": "ssoCapLookup",
      "op": "lookup.exact",
      "args": [
        "$p.ssoCapTable",
        "$in.ssoCapRule"
      ],
      "errorField": "ssoCapRule"
    },
    {
      "id": "ssoCapThb",
      "op": "round.clamp",
      "args": [
        "$n.ssoCapLookup"
      ],
      "hardMin": "15000",
      "hardMax": "17500",
      "errorField": "ssoCapRule"
    },
    {
      "id": "guardPvdRate",
      "op": "round.clamp",
      "args": [
        "$in.pvdRatePct"
      ],
      "hardMin": "0",
      "hardMax": "15",
      "errorField": "pvdRatePct"
    },
    {
      "id": "guardExtraAllowances",
      "op": "round.clamp",
      "args": [
        "$in.extraAllowancesThb"
      ],
      "hardMin": "0",
      "hardMax": "2000000",
      "errorField": "extraAllowancesThb"
    },
    {
      "id": "guardAnnualBonus",
      "op": "round.clamp",
      "args": [
        "$in.annualBonusThb"
      ],
      "hardMin": "0",
      "hardMax": "10000000",
      "errorField": "annualBonusThb"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "hasSalary",
      "op": "logic.gt",
      "args": [
        "$n.guardSalary",
        "$n.zeroVal"
      ]
    },
    {
      "id": "wageFlooredRaw",
      "op": "math.max",
      "args": [
        "$n.guardSalary",
        "$p.ssoWageFloorThb"
      ]
    },
    {
      "id": "wageClampedRaw",
      "op": "math.min",
      "args": [
        "$n.wageFlooredRaw",
        "$n.ssoCapThb"
      ]
    },
    {
      "id": "insurableWageThb",
      "op": "logic.if",
      "args": [
        "$n.hasSalary",
        "$n.wageClampedRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "salaryBelowFloor",
      "op": "logic.lt",
      "args": [
        "$n.guardSalary",
        "$p.ssoWageFloorThb"
      ]
    },
    {
      "id": "isSsoFloored",
      "op": "logic.and",
      "args": [
        "$n.hasSalary",
        "$n.salaryBelowFloor"
      ]
    },
    {
      "id": "isSsoCapped",
      "op": "logic.gt",
      "args": [
        "$n.guardSalary",
        "$n.ssoCapThb"
      ]
    },
    {
      "id": "employeeSsoThb",
      "op": "math.mulDivRound",
      "args": [
        "$n.insurableWageThb",
        "$p.five",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "employerSsoThb",
      "op": "math.add",
      "args": [
        "$n.employeeSsoThb",
        "$n.zeroVal"
      ]
    },
    {
      "id": "monthlyPvdThb",
      "op": "math.mulDivRound",
      "args": [
        "$n.guardSalary",
        "$n.guardPvdRate",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualBaseSalaryThb",
      "op": "math.mul",
      "args": [
        "$n.guardSalary",
        "$p.twelve"
      ]
    },
    {
      "id": "annualGrossThb",
      "op": "math.add",
      "args": [
        "$n.annualBaseSalaryThb",
        "$n.guardAnnualBonus"
      ]
    },
    {
      "id": "hasAnnualGross",
      "op": "logic.gt",
      "args": [
        "$n.annualGrossThb",
        "$n.zeroVal"
      ]
    },
    {
      "id": "expenseHalfRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualGrossThb",
        "$p.fifty",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "expenseDeductionThb",
      "op": "math.min",
      "args": [
        "$n.expenseHalfRaw",
        "$p.expenseCapThb"
      ]
    },
    {
      "id": "personalAllowanceVal",
      "op": "math.add",
      "args": [
        "$p.personalAllowanceThb",
        "$n.zeroVal"
      ]
    },
    {
      "id": "personalAllowanceThb",
      "op": "logic.if",
      "args": [
        "$n.hasAnnualGross",
        "$n.personalAllowanceVal",
        "$n.zeroVal"
      ]
    },
    {
      "id": "annualEmployeeSsoThb",
      "op": "math.mul",
      "args": [
        "$n.employeeSsoThb",
        "$p.twelve"
      ]
    },
    {
      "id": "annualEmployerSsoThb",
      "op": "math.mul",
      "args": [
        "$n.employerSsoThb",
        "$p.twelve"
      ]
    },
    {
      "id": "annualPvdRawThb",
      "op": "math.mul",
      "args": [
        "$n.monthlyPvdThb",
        "$p.twelve"
      ]
    },
    {
      "id": "pvdFifteenPctGross",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualGrossThb",
        "$p.fifteen",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "pvdPctCap",
      "op": "math.min",
      "args": [
        "$n.pvdFifteenPctGross",
        "$p.pvdAnnualCapThb"
      ]
    },
    {
      "id": "pvdDeductibleThb",
      "op": "math.min",
      "args": [
        "$n.annualPvdRawThb",
        "$n.pvdPctCap"
      ]
    },
    {
      "id": "dedSub1",
      "op": "math.add",
      "args": [
        "$n.expenseDeductionThb",
        "$n.personalAllowanceThb"
      ]
    },
    {
      "id": "dedSub2",
      "op": "math.add",
      "args": [
        "$n.annualEmployeeSsoThb",
        "$n.pvdDeductibleThb"
      ]
    },
    {
      "id": "dedSub3",
      "op": "math.add",
      "args": [
        "$n.dedSub1",
        "$n.dedSub2"
      ]
    },
    {
      "id": "totalDeductionsThb",
      "op": "math.add",
      "args": [
        "$n.dedSub3",
        "$n.guardExtraAllowances"
      ]
    },
    {
      "id": "netTaxableRaw",
      "op": "math.sub",
      "args": [
        "$n.annualGrossThb",
        "$n.totalDeductionsThb"
      ]
    },
    {
      "id": "netTaxableIncomeThb",
      "op": "math.max",
      "args": [
        "$n.netTaxableRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "annualPitNode",
      "op": "tier.progressive",
      "args": [
        "$n.netTaxableIncomeThb",
        "$p.pitBrackets"
      ],
      "rateDenominator": "10000",
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "annualPitThb",
      "op": "math.add",
      "args": [
        "$n.annualPitNode",
        "$n.zeroVal"
      ]
    },
    {
      "id": "marginalTaxRateBps",
      "op": "math.add",
      "args": [
        "$n.annualPitNode.marginalRateNum",
        "$n.zeroVal"
      ]
    },
    {
      "id": "monthlyPnd1Raw",
      "op": "math.divRound",
      "args": [
        "$n.annualPitThb",
        "$p.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyPnd1Thb",
      "op": "logic.if",
      "args": [
        "$n.hasSalary",
        "$n.monthlyPnd1Raw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "monthlyDedSub",
      "op": "math.add",
      "args": [
        "$n.employeeSsoThb",
        "$n.monthlyPvdThb"
      ]
    },
    {
      "id": "totalMonthlyDeductionsThb",
      "op": "math.add",
      "args": [
        "$n.monthlyDedSub",
        "$n.monthlyPnd1Thb"
      ]
    },
    {
      "id": "monthlyNetRaw",
      "op": "math.sub",
      "args": [
        "$n.guardSalary",
        "$n.totalMonthlyDeductionsThb"
      ]
    },
    {
      "id": "monthlyNetTakeHomeThb",
      "op": "math.max",
      "args": [
        "$n.monthlyNetRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "annualOutSub1",
      "op": "math.add",
      "args": [
        "$n.annualEmployeeSsoThb",
        "$n.annualPvdRawThb"
      ]
    },
    {
      "id": "annualOutTotal",
      "op": "math.add",
      "args": [
        "$n.annualOutSub1",
        "$n.annualPitThb"
      ]
    },
    {
      "id": "annualNetRaw",
      "op": "math.sub",
      "args": [
        "$n.annualGrossThb",
        "$n.annualOutTotal"
      ]
    },
    {
      "id": "annualNetTakeHomeThb",
      "op": "math.max",
      "args": [
        "$n.annualNetRaw",
        "$n.zeroVal"
      ]
    }
  ],
  "outputs": [
    {
      "id": "ssoCapThb",
      "ref": "$n.ssoCapThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "insurableWageThb",
      "ref": "$n.insurableWageThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "isSsoFloored",
      "ref": "$n.isSsoFloored",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isSsoCapped",
      "ref": "$n.isSsoCapped",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "employeeSsoThb",
      "ref": "$n.employeeSsoThb",
      "type": "money",
      "primary": true
    },
    {
      "id": "employerSsoThb",
      "ref": "$n.employerSsoThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyPvdThb",
      "ref": "$n.monthlyPvdThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualGrossThb",
      "ref": "$n.annualGrossThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "expenseDeductionThb",
      "ref": "$n.expenseDeductionThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "personalAllowanceThb",
      "ref": "$n.personalAllowanceThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualEmployeeSsoThb",
      "ref": "$n.annualEmployeeSsoThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualEmployerSsoThb",
      "ref": "$n.annualEmployerSsoThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "pvdDeductibleThb",
      "ref": "$n.pvdDeductibleThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalDeductionsThb",
      "ref": "$n.totalDeductionsThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "netTaxableIncomeThb",
      "ref": "$n.netTaxableIncomeThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualPitThb",
      "ref": "$n.annualPitThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "marginalTaxRateBps",
      "ref": "$n.marginalTaxRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "monthlyPnd1Thb",
      "ref": "$n.monthlyPnd1Thb",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalMonthlyDeductionsThb",
      "ref": "$n.totalMonthlyDeductionsThb",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyNetTakeHomeThb",
      "ref": "$n.monthlyNetTakeHomeThb",
      "type": "money",
      "primary": true
    },
    {
      "id": "annualNetTakeHomeThb",
      "ref": "$n.annualNetTakeHomeThb",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
