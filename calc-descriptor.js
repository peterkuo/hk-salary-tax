'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "hk-salary-tax",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "HK",
    "jurisdiction": "HK-SAR",
    "taxYear": "2026/27",
    "effectiveFrom": "2026-04-01",
    "effectiveTo": "2027-03-31",
    "reviewDue": "2027-04-01",
    "authority": "Inland Revenue Department (Hong Kong SAR) — Cap. 112 / Ordinance No. 2 of 2026",
    "officialUrl": "https://www.ird.gov.hk/eng/pdf/pam61e.pdf",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Hong_Kong",
    "sources": [
      "IRD Hong Kong PAM 61(e) (August 2026) — Allowances, Deductions and Tax Rate Table (2025/26 and 2026/27 onwards): https://www.ird.gov.hk/eng/pdf/pam61e.pdf",
      "IRD Hong Kong — FAQ on 2026-27 Budget Tax Measures (Ordinance No. 2 of 2026, passed 2026-05-13, gazetted 2026-05-22): https://www.ird.gov.hk/eng/faq/budget2026_27.htm",
      "GovHK — Tax Rates of Salaries Tax & Personal Assessment (2%-17% progressive & 15%/16% two-tiered standard): https://www.gov.hk/en/residents/taxes/taxfiling/taxrates/salariesrates.htm",
      "IRD Hong Kong — Allowances: https://www.ird.gov.hk/eng/tax/ind_all.htm",
      "MPFA — Mandatory Contributions: Employees (5%, min HK$7,100/mo, cap HK$1,500/mo): https://www.mpfa.org.hk/mpf-system/mandatory-contributions/employees"
    ],
    "exclusions": [
      "Personal Assessment joint election optimization and provisional tax schedules",
      "Self-education expenses, elderly residential care expenses (HK$110k from 2026/27), home loan interest, domestic rents, charitable donations, and assisted reproductive services",
      "Disabled dependant / personal disability allowances and dependent brother/sister allowance",
      "Un-enacted 2026 Policy Address proposal (HK$160k for 2nd+ child born >= 2026-09-16)"
    ],
    "assumptions": [
      "MPF auto-deduction uses an annualized fixed monthly salary proxy (exempt below HK$85,200/yr; 5% capped at HK$18,000/yr)",
      "Final tax is rounded HALF_UP to nearest integer HKD (non-official proxy; BIR60 excludes cents)",
      "2026/27 has no enacted one-off tax reduction (cap = 0); 2025/26 HK$3,000 reduction applies to final assessment only"
    ]
  },
  "ruleSets": [
    {
      "id": "hk-salaries-tax-2025-26",
      "from": "2025-04-01",
      "toExclusive": "2026-04-01",
      "paramsRef": "hk2025_26"
    },
    {
      "id": "hk-salaries-tax-2026-27",
      "from": "2026-04-01",
      "toExclusive": "2027-04-01",
      "paramsRef": "hk2026_27"
    }
  ],
  "format": {
    "currency": "HKD",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "annualIncome",
      "type": "money",
      "min": "0",
      "max": "20000000",
      "default": "600000",
      "slider": true,
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "status",
      "type": "enum",
      "options": [
        "single",
        "married",
        "singleParent"
      ],
      "default": "single",
      "privacy": "public",
      "required": true
    },
    {
      "id": "children",
      "type": "integer",
      "min": "0",
      "max": "9",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "newborn",
      "type": "integer",
      "min": "0",
      "max": "9",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parents60",
      "type": "integer",
      "min": "0",
      "max": "4",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parents55",
      "type": "integer",
      "min": "0",
      "max": "4",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "coReside",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "qdap",
      "type": "money",
      "min": "0",
      "max": "200000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "tvc",
      "type": "money",
      "min": "0",
      "max": "200000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "vhis",
      "type": "money",
      "min": "0",
      "max": "100000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "vhisPersons",
      "type": "integer",
      "min": "1",
      "max": "6",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "mpfAuto",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "applyReduction",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "income-360k",
      "kind": "synthetic",
      "values": {
        "annualIncome": "360000",
        "status": "single",
        "children": "0",
        "newborn": "0",
        "parents60": "0",
        "parents55": "0",
        "coReside": false,
        "qdap": "0",
        "tvc": "0",
        "vhis": "0",
        "vhisPersons": "1",
        "mpfAuto": true,
        "applyReduction": true
      }
    },
    {
      "id": "income-600k-default",
      "kind": "synthetic",
      "values": {
        "annualIncome": "600000",
        "status": "single",
        "children": "0",
        "newborn": "0",
        "parents60": "0",
        "parents55": "0",
        "coReside": false,
        "qdap": "0",
        "tvc": "0",
        "vhis": "0",
        "vhisPersons": "1",
        "mpfAuto": true,
        "applyReduction": true
      }
    },
    {
      "id": "income-1200k",
      "kind": "synthetic",
      "values": {
        "annualIncome": "1200000",
        "status": "single",
        "children": "0",
        "newborn": "0",
        "parents60": "0",
        "parents55": "0",
        "coReside": false,
        "qdap": "0",
        "tvc": "0",
        "vhis": "0",
        "vhisPersons": "1",
        "mpfAuto": true,
        "applyReduction": true
      }
    },
    {
      "id": "income-6000k-two-tier",
      "kind": "synthetic",
      "values": {
        "annualIncome": "6000000",
        "status": "single",
        "children": "0",
        "newborn": "0",
        "parents60": "0",
        "parents55": "0",
        "coReside": false,
        "qdap": "0",
        "tvc": "0",
        "vhis": "0",
        "vhisPersons": "1",
        "mpfAuto": true,
        "applyReduction": true
      }
    }
  ],
  "params": {
    "hk2025_26": {
      "maxIncomeHkd": "20000000",
      "maxChildren": "9",
      "maxParentsPerAge": "4",
      "maxTrioInput": "200000",
      "maxVhisInput": "100000",
      "maxVhisPersons": "6",
      "progressiveTiers": [
        {
          "upTo": "50000",
          "rateNum": "2"
        },
        {
          "upTo": "100000",
          "rateNum": "6"
        },
        {
          "upTo": "150000",
          "rateNum": "10"
        },
        {
          "upTo": "200000",
          "rateNum": "14"
        },
        {
          "upTo": null,
          "rateNum": "17"
        }
      ],
      "standardTiers": [
        {
          "upTo": "5000000",
          "rateNum": "15"
        },
        {
          "upTo": null,
          "rateNum": "16"
        }
      ],
      "basicAllowance": "132000",
      "marriedAllowance": "264000",
      "singleParentAllowance": "132000",
      "childAllowance": "130000",
      "newbornExtraAllowance": "130000",
      "parent60Allowance": "50000",
      "parent55Allowance": "25000",
      "mpfRatePct": "5",
      "mpfMinAnnualIncome": "85200",
      "mpfCap": "18000",
      "qdapTvcSharedCap": "60000",
      "vhisPerPersonCap": "8000",
      "taxReductionCap": "3000"
    },
    "hk2026_27": {
      "maxIncomeHkd": "20000000",
      "maxChildren": "9",
      "maxParentsPerAge": "4",
      "maxTrioInput": "200000",
      "maxVhisInput": "100000",
      "maxVhisPersons": "6",
      "progressiveTiers": [
        {
          "upTo": "50000",
          "rateNum": "2"
        },
        {
          "upTo": "100000",
          "rateNum": "6"
        },
        {
          "upTo": "150000",
          "rateNum": "10"
        },
        {
          "upTo": "200000",
          "rateNum": "14"
        },
        {
          "upTo": null,
          "rateNum": "17"
        }
      ],
      "standardTiers": [
        {
          "upTo": "5000000",
          "rateNum": "15"
        },
        {
          "upTo": null,
          "rateNum": "16"
        }
      ],
      "basicAllowance": "145000",
      "marriedAllowance": "290000",
      "singleParentAllowance": "145000",
      "childAllowance": "140000",
      "newbornExtraAllowance": "140000",
      "parent60Allowance": "55000",
      "parent55Allowance": "27500",
      "mpfRatePct": "5",
      "mpfMinAnnualIncome": "85200",
      "mpfCap": "18000",
      "qdapTvcSharedCap": "60000",
      "vhisPerPersonCap": "8000",
      "taxReductionCap": "0"
    }
  },
  "nodes": [
    {
      "id": "checkedIncome",
      "op": "round.clamp",
      "args": [
        "$in.annualIncome"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxIncomeHkd",
      "errorField": "annualIncome"
    },
    {
      "id": "checkedChildren",
      "op": "round.clamp",
      "args": [
        "$in.children"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxChildren",
      "errorField": "children"
    },
    {
      "id": "checkedNewborn",
      "op": "round.clamp",
      "args": [
        "$in.newborn"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$n.checkedChildren",
      "errorField": "newborn"
    },
    {
      "id": "checkedParents60",
      "op": "round.clamp",
      "args": [
        "$in.parents60"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxParentsPerAge",
      "errorField": "parents60"
    },
    {
      "id": "checkedParents55",
      "op": "round.clamp",
      "args": [
        "$in.parents55"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxParentsPerAge",
      "errorField": "parents55"
    },
    {
      "id": "checkedQdap",
      "op": "round.clamp",
      "args": [
        "$in.qdap"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxTrioInput",
      "errorField": "qdap"
    },
    {
      "id": "checkedTvc",
      "op": "round.clamp",
      "args": [
        "$in.tvc"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxTrioInput",
      "errorField": "tvc"
    },
    {
      "id": "checkedVhis",
      "op": "round.clamp",
      "args": [
        "$in.vhis"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxVhisInput",
      "errorField": "vhis"
    },
    {
      "id": "checkedVhisPersons",
      "op": "round.clamp",
      "args": [
        "$in.vhisPersons"
      ],
      "hardMin": {
        "int": "1"
      },
      "hardMax": "$p.maxVhisPersons",
      "errorField": "vhisPersons"
    },
    {
      "id": "mpfDisabled",
      "op": "logic.not",
      "args": [
        "$in.mpfAuto"
      ]
    },
    {
      "id": "incomeBelowMpfMin",
      "op": "logic.lt",
      "args": [
        "$n.checkedIncome",
        "$p.mpfMinAnnualIncome"
      ]
    },
    {
      "id": "mpfExempt",
      "op": "logic.or",
      "args": [
        "$n.mpfDisabled",
        "$n.incomeBelowMpfMin"
      ]
    },
    {
      "id": "mpfRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedIncome",
        "$p.mpfRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "mpfCapped",
      "op": "math.min",
      "args": [
        "$p.mpfCap",
        "$n.mpfRaw"
      ]
    },
    {
      "id": "mpfDeduction",
      "op": "logic.if",
      "args": [
        "$n.mpfExempt",
        {
          "int": "0"
        },
        "$n.mpfCapped"
      ]
    },
    {
      "id": "qdapTvcRaw",
      "op": "math.add",
      "args": [
        "$n.checkedQdap",
        "$n.checkedTvc"
      ]
    },
    {
      "id": "qdapTvcClaimed",
      "op": "math.min",
      "args": [
        "$p.qdapTvcSharedCap",
        "$n.qdapTvcRaw"
      ]
    },
    {
      "id": "qdapTvcRemainingRaw",
      "op": "math.sub",
      "args": [
        "$p.qdapTvcSharedCap",
        "$n.qdapTvcRaw"
      ]
    },
    {
      "id": "qdapTvcRemaining",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.qdapTvcRemainingRaw"
      ]
    },
    {
      "id": "qdapTvcOverCapRaw",
      "op": "math.sub",
      "args": [
        "$n.qdapTvcRaw",
        "$p.qdapTvcSharedCap"
      ]
    },
    {
      "id": "qdapTvcOverCap",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.qdapTvcOverCapRaw"
      ]
    },
    {
      "id": "vhisCap",
      "op": "math.mul",
      "args": [
        "$n.checkedVhisPersons",
        "$p.vhisPerPersonCap"
      ]
    },
    {
      "id": "vhisClaimed",
      "op": "math.min",
      "args": [
        "$n.vhisCap",
        "$n.checkedVhis"
      ]
    },
    {
      "id": "vhisRemainingRaw",
      "op": "math.sub",
      "args": [
        "$n.vhisCap",
        "$n.checkedVhis"
      ]
    },
    {
      "id": "vhisRemaining",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.vhisRemainingRaw"
      ]
    },
    {
      "id": "vhisOverCapRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedVhis",
        "$n.vhisCap"
      ]
    },
    {
      "id": "vhisOverCap",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.vhisOverCapRaw"
      ]
    },
    {
      "id": "trioTotalClaimed",
      "op": "math.add",
      "args": [
        "$n.qdapTvcClaimed",
        "$n.vhisClaimed"
      ]
    },
    {
      "id": "totalDeductions",
      "op": "math.add",
      "args": [
        "$n.mpfDeduction",
        "$n.trioTotalClaimed"
      ]
    },
    {
      "id": "netIncomeRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedIncome",
        "$n.totalDeductions"
      ]
    },
    {
      "id": "netIncome",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.netIncomeRaw"
      ]
    },
    {
      "id": "isMarried",
      "op": "logic.eq",
      "args": [
        "$in.status",
        {
          "literal": "married"
        }
      ]
    },
    {
      "id": "isSingleParent",
      "op": "logic.eq",
      "args": [
        "$in.status",
        {
          "literal": "singleParent"
        }
      ]
    },
    {
      "id": "singleParentTotal",
      "op": "math.add",
      "args": [
        "$p.basicAllowance",
        "$p.singleParentAllowance"
      ]
    },
    {
      "id": "nonMarriedFiling",
      "op": "logic.if",
      "args": [
        "$n.isSingleParent",
        "$n.singleParentTotal",
        "$p.basicAllowance"
      ]
    },
    {
      "id": "filingAllowance",
      "op": "logic.if",
      "args": [
        "$n.isMarried",
        "$p.marriedAllowance",
        "$n.nonMarriedFiling"
      ]
    },
    {
      "id": "childBaseAmt",
      "op": "math.mul",
      "args": [
        "$n.checkedChildren",
        "$p.childAllowance"
      ]
    },
    {
      "id": "newbornExtraAmt",
      "op": "math.mul",
      "args": [
        "$n.checkedNewborn",
        "$p.newbornExtraAllowance"
      ]
    },
    {
      "id": "childAllowance",
      "op": "math.add",
      "args": [
        "$n.childBaseAmt",
        "$n.newbornExtraAmt"
      ]
    },
    {
      "id": "p60Amt",
      "op": "math.mul",
      "args": [
        "$n.checkedParents60",
        "$p.parent60Allowance"
      ]
    },
    {
      "id": "p55Amt",
      "op": "math.mul",
      "args": [
        "$n.checkedParents55",
        "$p.parent55Allowance"
      ]
    },
    {
      "id": "parentBaseAmt",
      "op": "math.add",
      "args": [
        "$n.p60Amt",
        "$n.p55Amt"
      ]
    },
    {
      "id": "coResideMult",
      "op": "logic.if",
      "args": [
        "$in.coReside",
        {
          "int": "2"
        },
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "parentAllowance",
      "op": "math.mul",
      "args": [
        "$n.parentBaseAmt",
        "$n.coResideMult"
      ]
    },
    {
      "id": "filingPlusChild",
      "op": "math.add",
      "args": [
        "$n.filingAllowance",
        "$n.childAllowance"
      ]
    },
    {
      "id": "totalAllowances",
      "op": "math.add",
      "args": [
        "$n.filingPlusChild",
        "$n.parentAllowance"
      ]
    },
    {
      "id": "nciRaw",
      "op": "math.sub",
      "args": [
        "$n.netIncome",
        "$n.totalAllowances"
      ]
    },
    {
      "id": "netChargeableIncome",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.nciRaw"
      ]
    },
    {
      "id": "progressive",
      "op": "tier.progressive",
      "args": [
        "$n.netChargeableIncome",
        "$p.progressiveTiers"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "standard",
      "op": "tier.progressive",
      "args": [
        "$n.netIncome",
        "$p.standardTiers"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "trackComparison",
      "op": "compare.cost",
      "args": [
        "$n.progressive",
        "$n.standard"
      ],
      "planIds": [
        "progressive",
        "standard"
      ]
    },
    {
      "id": "taxBeforeReduction",
      "op": "math.min",
      "args": [
        "$n.progressive",
        "$n.standard"
      ]
    },
    {
      "id": "isTaxZero",
      "op": "logic.eq",
      "args": [
        "$n.taxBeforeReduction",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "stdStrictlyLower",
      "op": "logic.lt",
      "args": [
        "$n.standard",
        "$n.progressive"
      ]
    },
    {
      "id": "nonZeroTrack",
      "op": "logic.if",
      "args": [
        "$n.stdStrictlyLower",
        {
          "literal": "standard"
        },
        {
          "literal": "progressive"
        }
      ]
    },
    {
      "id": "winningTrack",
      "op": "logic.if",
      "args": [
        "$n.isTaxZero",
        {
          "literal": "zero"
        },
        "$n.nonZeroTrack"
      ]
    },
    {
      "id": "reductionCapped",
      "op": "math.min",
      "args": [
        "$p.taxReductionCap",
        "$n.taxBeforeReduction"
      ]
    },
    {
      "id": "reductionAmount",
      "op": "logic.if",
      "args": [
        "$in.applyReduction",
        "$n.reductionCapped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "finalTaxRaw",
      "op": "math.sub",
      "args": [
        "$n.taxBeforeReduction",
        "$n.reductionAmount"
      ]
    },
    {
      "id": "finalTax",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.finalTaxRaw"
      ]
    },
    {
      "id": "netIncomeIsZero",
      "op": "logic.eq",
      "args": [
        "$n.netIncome",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nciIsZero",
      "op": "logic.eq",
      "args": [
        "$n.netChargeableIncome",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "stdMarginalPct",
      "op": "logic.if",
      "args": [
        "$n.netIncomeIsZero",
        {
          "int": "0"
        },
        "$n.standard.marginalRateNum"
      ]
    },
    {
      "id": "progMarginalPct",
      "op": "logic.if",
      "args": [
        "$n.nciIsZero",
        {
          "int": "0"
        },
        "$n.progressive.marginalRateNum"
      ]
    },
    {
      "id": "nonZeroMarginal",
      "op": "logic.if",
      "args": [
        "$n.stdStrictlyLower",
        "$n.stdMarginalPct",
        "$n.progMarginalPct"
      ]
    },
    {
      "id": "marginalRatePct",
      "op": "logic.if",
      "args": [
        "$n.isTaxZero",
        {
          "int": "0"
        },
        "$n.nonZeroMarginal"
      ]
    },
    {
      "id": "incomeIsZero",
      "op": "logic.eq",
      "args": [
        "$n.checkedIncome",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeIncomeDen",
      "op": "logic.if",
      "args": [
        "$n.incomeIsZero",
        {
          "int": "1"
        },
        "$n.checkedIncome"
      ]
    },
    {
      "id": "effDeciRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.finalTax",
        {
          "int": "1000"
        },
        "$n.safeIncomeDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveRateDeciPct",
      "op": "logic.if",
      "args": [
        "$n.incomeIsZero",
        {
          "int": "0"
        },
        "$n.effDeciRaw"
      ]
    },
    {
      "id": "allowTimes17",
      "op": "math.mul",
      "args": [
        "$n.totalAllowances",
        {
          "int": "17"
        }
      ]
    },
    {
      "id": "tier1CrossTwo",
      "op": "math.add",
      "args": [
        "$n.allowTimes17",
        {
          "int": "1800000"
        }
      ]
    },
    {
      "id": "isTier1Cross",
      "op": "logic.lte",
      "args": [
        "$n.tier1CrossTwo",
        {
          "int": "10000000"
        }
      ]
    },
    {
      "id": "tier1Cross",
      "op": "math.divRound",
      "args": [
        "$n.tier1CrossTwo",
        {
          "int": "2"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tier2Cross",
      "op": "math.sub",
      "args": [
        "$n.allowTimes17",
        {
          "int": "3200000"
        }
      ]
    },
    {
      "id": "crossoverNetIncome",
      "op": "logic.if",
      "args": [
        "$n.isTier1Cross",
        "$n.tier1Cross",
        "$n.tier2Cross"
      ]
    },
    {
      "id": "noTrioNetIncomeRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedIncome",
        "$n.mpfDeduction"
      ]
    },
    {
      "id": "noTrioNetIncome",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.noTrioNetIncomeRaw"
      ]
    },
    {
      "id": "noTrioNciRaw",
      "op": "math.sub",
      "args": [
        "$n.noTrioNetIncome",
        "$n.totalAllowances"
      ]
    },
    {
      "id": "noTrioNci",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.noTrioNciRaw"
      ]
    },
    {
      "id": "noTrioProg",
      "op": "tier.progressive",
      "args": [
        "$n.noTrioNci",
        "$p.progressiveTiers"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "noTrioStd",
      "op": "tier.progressive",
      "args": [
        "$n.noTrioNetIncome",
        "$p.standardTiers"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "noTrioTaxBeforeRed",
      "op": "math.min",
      "args": [
        "$n.noTrioProg",
        "$n.noTrioStd"
      ]
    },
    {
      "id": "noTrioRedCapped",
      "op": "math.min",
      "args": [
        "$p.taxReductionCap",
        "$n.noTrioTaxBeforeRed"
      ]
    },
    {
      "id": "noTrioRed",
      "op": "logic.if",
      "args": [
        "$in.applyReduction",
        "$n.noTrioRedCapped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "noTrioFinalRaw",
      "op": "math.sub",
      "args": [
        "$n.noTrioTaxBeforeRed",
        "$n.noTrioRed"
      ]
    },
    {
      "id": "noTrioFinalTax",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.noTrioFinalRaw"
      ]
    },
    {
      "id": "trioSavedBeforeRedRaw",
      "op": "math.sub",
      "args": [
        "$n.noTrioTaxBeforeRed",
        "$n.taxBeforeReduction"
      ]
    },
    {
      "id": "trioTaxSavedBeforeReduction",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.trioSavedBeforeRedRaw"
      ]
    },
    {
      "id": "trioSavedRaw",
      "op": "math.sub",
      "args": [
        "$n.noTrioFinalTax",
        "$n.finalTax"
      ]
    },
    {
      "id": "trioTaxSaved",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.trioSavedRaw"
      ]
    }
  ],
  "outputs": [
    {
      "id": "checkedIncome",
      "ref": "$n.checkedIncome",
      "type": "money"
    },
    {
      "id": "mpfDeduction",
      "ref": "$n.mpfDeduction",
      "type": "money"
    },
    {
      "id": "qdapTvcClaimed",
      "ref": "$n.qdapTvcClaimed",
      "type": "money"
    },
    {
      "id": "qdapTvcRemaining",
      "ref": "$n.qdapTvcRemaining",
      "type": "money"
    },
    {
      "id": "qdapTvcOverCap",
      "ref": "$n.qdapTvcOverCap",
      "type": "money"
    },
    {
      "id": "vhisCap",
      "ref": "$n.vhisCap",
      "type": "money"
    },
    {
      "id": "vhisClaimed",
      "ref": "$n.vhisClaimed",
      "type": "money"
    },
    {
      "id": "vhisRemaining",
      "ref": "$n.vhisRemaining",
      "type": "money"
    },
    {
      "id": "vhisOverCap",
      "ref": "$n.vhisOverCap",
      "type": "money"
    },
    {
      "id": "trioTotalClaimed",
      "ref": "$n.trioTotalClaimed",
      "type": "money"
    },
    {
      "id": "totalDeductions",
      "ref": "$n.totalDeductions",
      "type": "money"
    },
    {
      "id": "netIncome",
      "ref": "$n.netIncome",
      "type": "money"
    },
    {
      "id": "filingAllowance",
      "ref": "$n.filingAllowance",
      "type": "money"
    },
    {
      "id": "childAllowance",
      "ref": "$n.childAllowance",
      "type": "money"
    },
    {
      "id": "parentAllowance",
      "ref": "$n.parentAllowance",
      "type": "money"
    },
    {
      "id": "totalAllowances",
      "ref": "$n.totalAllowances",
      "type": "money"
    },
    {
      "id": "netChargeableIncome",
      "ref": "$n.netChargeableIncome",
      "type": "money"
    },
    {
      "id": "progressiveTax",
      "ref": "$n.progressive",
      "type": "money"
    },
    {
      "id": "progMarginalRatePct",
      "ref": "$n.progMarginalPct",
      "type": "integer",
      "unit": "%"
    },
    {
      "id": "progressiveBreakdown",
      "ref": "$n.progressive.breakdown",
      "type": "breakdown"
    },
    {
      "id": "standardTax",
      "ref": "$n.standard",
      "type": "money"
    },
    {
      "id": "stdMarginalRatePct",
      "ref": "$n.stdMarginalPct",
      "type": "integer",
      "unit": "%"
    },
    {
      "id": "standardBreakdown",
      "ref": "$n.standard.breakdown",
      "type": "breakdown"
    },
    {
      "id": "trackComparison",
      "ref": "$n.trackComparison",
      "type": "comparison"
    },
    {
      "id": "taxBeforeReduction",
      "ref": "$n.taxBeforeReduction",
      "type": "money"
    },
    {
      "id": "winningTrack",
      "ref": "$n.winningTrack",
      "type": "text"
    },
    {
      "id": "reductionAmount",
      "ref": "$n.reductionAmount",
      "type": "money"
    },
    {
      "id": "finalTax",
      "ref": "$n.finalTax",
      "type": "money"
    },
    {
      "id": "effectiveRateDeciPct",
      "ref": "$n.effectiveRateDeciPct",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "marginalRatePct",
      "ref": "$n.marginalRatePct",
      "type": "integer",
      "unit": "%"
    },
    {
      "id": "crossoverNetIncome",
      "ref": "$n.crossoverNetIncome",
      "type": "money"
    },
    {
      "id": "trioTaxSaved",
      "ref": "$n.trioTaxSaved",
      "type": "money"
    },
    {
      "id": "trioTaxSavedBeforeReduction",
      "ref": "$n.trioTaxSavedBeforeReduction",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "finalTax",
          "effectiveRateDeciPct",
          "marginalRatePct",
          "trioTaxSaved"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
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
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "HK-2026-CASE1-NCI-200K",
      "HK-2026-CASE2-NET-500K",
      "HK-2026-CASE3-EXACT-BASIC-145K",
      "HK-2026-CASE4-TWO-TIER-6M",
      "HK-2026-CASE5-FAMILY-TRIO-CAPS",
      "HK-2025-CASE6-CROSSOVER-2040K-REDUCED",
      "HK-2026-SINGLE-PARENT-290K",
      "HK-2026-CROSSOVER-TIER1-SINGLE-2132500",
      "HK-2026-CROSSOVER-TIER2-MARRIED-2KIDS",
      "HK-2025-MPF-EXEMPT-BELOW-85200",
      "HK-2025-TRIO-CAPS-600K",
      "HK-2026-P1-001-10M-STEP-DOWN"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "comparison",
      "field",
      "slider"
    ],
    "deferredUiCapabilities": {
      "slider": "Verified via HK-SALARY-TAX-P1-001 Playwright test (10,000,000 left step -> 9,990,000, right step -> 10,000,000, never snaps back to 8,000,000)"
    },
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
