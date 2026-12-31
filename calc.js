'use strict';

// Single-source-of-truth adapter backed by calculator-kit engine & locked descriptor (R236/R274).
const _ck = (typeof CalculatorKit !== 'undefined')
  ? CalculatorKit
  : (typeof require === 'function' ? require('./calc-kit.js') : null);
const _desc = (typeof CalculatorDescriptor !== 'undefined')
  ? CalculatorDescriptor
  : (typeof require === 'function' ? require('./calc-descriptor.js') : null);

if (!_ck || !_desc) {
  throw new Error('Missing calc-kit.js or calc-descriptor.js');
}

const LAW_META = Object.freeze({
  region: 'HK',
  taxYear: '2026/27',
  effectiveFrom: '2026-04-01',
  effectiveTo: '2027-03-31',
  reviewDue: '2027-04-01',
  authority: 'Inland Revenue Department (Hong Kong SAR) — Cap. 112 / Ordinance No. 2 of 2026',
  officialUrl: 'https://www.ird.gov.hk/eng/pdf/pam61e.pdf',
  ..._desc.LAW_META
});
const DEFAULT_TAX_YEAR = '2026/27';
const TAX_YEAR_EVAL_DATE = Object.freeze({
  '2025/26': '2025-12-31',
  '2026/27': '2026-12-31'
});

function buildYearConstants(yearLabel, params) {
  return Object.freeze({
    yearLabel,
    progressiveBands: Object.freeze(
      params.progressiveTiers.map((t, idx, arr) => {
        const prev = idx === 0 ? 0 : Number(arr[idx - 1].upTo);
        return Object.freeze({
          limit: t.upTo === null ? Infinity : Number(t.upTo) - prev,
          rate: Number(t.rateNum) / 100
        });
      })
    ),
    standardTierThreshold: Number(params.standardTiers[0].upTo),
    standardRateTier1: Number(params.standardTiers[0].rateNum) / 100,
    standardRateTier2: Number(params.standardTiers[1].rateNum) / 100,
    allowances: Object.freeze({
      single: Number(params.basicAllowance),
      married: Number(params.marriedAllowance),
      singleParent: Number(params.singleParentAllowance),
      child: Number(params.childAllowance),
      newbornExtra: Number(params.newbornExtraAllowance),
      parent60: Number(params.parent60Allowance),
      parent55: Number(params.parent55Allowance)
    }),
    deductions: Object.freeze({
      mpfRate: Number(params.mpfRatePct) / 100,
      mpfMinAnnualIncome: Number(params.mpfMinAnnualIncome),
      mpfCap: Number(params.mpfCap),
      qdapTvcSharedCap: Number(params.qdapTvcSharedCap),
      vhisPerPersonCap: Number(params.vhisPerPersonCap)
    }),
    taxReductionCap: Number(params.taxReductionCap)
  });
}

// Exported constants derived strictly from calc-descriptor.js (zero duplicated tables).
const IRD_2025_26 = buildYearConstants('2025/26', _desc.params.hk2025_26);
const IRD_2026_27 = buildYearConstants('2026/27', _desc.params.hk2026_27);

const _engine = _ck.createCalculatorEngine(_desc);

function resolveTaxYear(val) {
  return val === '2025/26' ? '2025/26' : DEFAULT_TAX_YEAR;
}

function getYearConstants(taxYear) {
  return resolveTaxYear(taxYear) === '2025/26' ? IRD_2025_26 : IRD_2026_27;
}

function getYearParams(taxYear) {
  return resolveTaxYear(taxYear) === '2025/26' ? _desc.params.hk2025_26 : _desc.params.hk2026_27;
}

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function normalizeConfig(raw = {}) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const taxYear = resolveTaxYear(input.taxYear);
  const status = ['single', 'married', 'singleParent'].includes(input.status) ? input.status : 'single';
  const children = clampInt(input.children, 0, 9, 0);
  const newborn = clampInt(input.newborn, 0, children, 0);
  const parents60 = clampInt(input.parents60, 0, 4, 0);
  const parents55 = clampInt(input.parents55, 0, 4, 0);
  const coReside = Boolean(input.coReside);
  const annualIncome = clampInt(input.annualIncome, 0, 20000000, 600000);
  const qdap = clampInt(input.qdap, 0, 200000, 0);
  const tvc = clampInt(input.tvc, 0, 200000, 0);
  const vhis = clampInt(input.vhis, 0, 100000, 0);
  const vhisPersons = clampInt(input.vhisPersons, 1, 6, 1);
  const mpfAuto = input.mpfAuto !== undefined ? Boolean(input.mpfAuto) : true;
  const applyReduction = input.applyReduction !== undefined ? Boolean(input.applyReduction) : true;

  return {
    schemaVersion: 1,
    taxYear,
    annualIncome,
    status,
    children,
    newborn,
    parents60,
    parents55,
    coReside,
    qdap,
    tvc,
    vhis,
    vhisPersons,
    mpfAuto,
    applyReduction
  };
}

function _toNum(v) {
  return typeof v === 'bigint' ? Number(v) : v;
}

function _evalProgressiveExact(rawAmount, tiers) {
  const amount = BigInt(Math.max(0, Math.round(Number(rawAmount) || 0)));
  let prev = 0n;
  let numSum = 0n;
  let marginalRateNum = 0n;
  const breakdown = [];
  for (const tier of tiers) {
    const upper = tier.upTo === null ? null : BigInt(tier.upTo);
    const rateNum = BigInt(tier.rateNum);
    if (amount <= prev) {
      breakdown.push({ rate: Number(rateNum) / 100, taxable: 0, tax: 0 });
    } else {
      const top = upper === null ? amount : (amount < upper ? amount : upper);
      const taxable = top - prev;
      const sliceNum = taxable * rateNum;
      numSum += sliceNum;
      marginalRateNum = rateNum;
      breakdown.push({
        rate: Number(rateNum) / 100,
        taxable: Number(taxable),
        tax: Number(_ck.divRoundBigInt(sliceNum, 100n, 'HALF_UP'))
      });
    }
    if (upper === null) break;
    prev = upper;
  }
  return {
    tax: Number(_ck.divRoundBigInt(numSum, 100n, 'HALF_UP')),
    marginalRate: amount > 0n ? Number(marginalRateNum) / 100 : 0,
    breakdown
  };
}

function computeProgressiveTax(netChargeableIncome, taxYear = DEFAULT_TAX_YEAR) {
  return _evalProgressiveExact(netChargeableIncome, getYearParams(taxYear).progressiveTiers);
}

function computeTwoTierStandardTax(netIncome, taxYear = DEFAULT_TAX_YEAR) {
  const tiers = getYearParams(taxYear).standardTiers;
  const res = _evalProgressiveExact(netIncome, tiers);
  return {
    tax: res.tax,
    tier1Taxable: res.breakdown[0]?.taxable ?? 0,
    tier2Taxable: res.breakdown[1]?.taxable ?? 0,
    tier1Tax: res.breakdown[0]?.tax ?? 0,
    tier2Tax: res.breakdown[1]?.tax ?? 0,
    marginalRate: res.marginalRate
  };
}

function _mapEngineSnapshot(cfg, evalRes) {
  const o = evalRes.snapshot.outputs;
  const progBd = (o.progressiveBreakdown || []).map(b => ({
    rate: Number(b.rateNum) / 100,
    taxable: _toNum(b.taxable),
    tax: _toNum(b.charge)
  }));
  const stdBd = (o.standardBreakdown || []).map(b => ({
    rate: Number(b.rateNum) / 100,
    taxable: _toNum(b.taxable),
    tax: _toNum(b.charge)
  }));
  return {
    valid: true,
    taxYear: cfg.taxYear,
    ruleSetId: evalRes.ruleSetId,
    reviewNotice: evalRes.reviewNotice,
    config: cfg,
    deductions: {
      mpfDeduction: _toNum(o.mpfDeduction),
      qdapTvcClaimed: _toNum(o.qdapTvcClaimed),
      qdapTvcRemaining: _toNum(o.qdapTvcRemaining),
      qdapTvcOverCap: _toNum(o.qdapTvcOverCap),
      vhisCap: _toNum(o.vhisCap),
      vhisClaimed: _toNum(o.vhisClaimed),
      vhisRemaining: _toNum(o.vhisRemaining),
      vhisOverCap: _toNum(o.vhisOverCap),
      trioTotalClaimed: _toNum(o.trioTotalClaimed),
      totalDeductions: _toNum(o.totalDeductions)
    },
    allowances: {
      filingAllowance: _toNum(o.filingAllowance),
      childAllowance: _toNum(o.childAllowance),
      parentAllowance: _toNum(o.parentAllowance),
      totalAllowances: _toNum(o.totalAllowances)
    },
    netIncome: _toNum(o.netIncome),
    netChargeableIncome: _toNum(o.netChargeableIncome),
    progressive: {
      tax: _toNum(o.progressiveTax),
      marginalRate: _toNum(o.progMarginalRatePct) / 100,
      breakdown: progBd
    },
    standard: {
      tax: _toNum(o.standardTax),
      tier1Taxable: stdBd[0]?.taxable ?? 0,
      tier2Taxable: stdBd[1]?.taxable ?? 0,
      tier1Tax: stdBd[0]?.tax ?? 0,
      tier2Tax: stdBd[1]?.tax ?? 0,
      marginalRate: _toNum(o.stdMarginalRatePct) / 100
    },
    taxBeforeReduction: _toNum(o.taxBeforeReduction),
    winningTrack: o.winningTrack,
    reductionAmount: _toNum(o.reductionAmount),
    finalTax: _toNum(o.finalTax),
    effectiveRate: _toNum(o.effectiveRateDeciPct) / 1000,
    marginalRate: _toNum(o.marginalRatePct) / 100,
    crossoverNetIncome: _toNum(o.crossoverNetIncome),
    trioTaxSaved: _toNum(o.trioTaxSaved),
    trioTaxSavedBeforeReduction: _toNum(o.trioTaxSavedBeforeReduction),
    snapshot: evalRes.snapshot
  };
}

function evaluateTax(rawConfig = {}) {
  const cfg = normalizeConfig(rawConfig);
  const evalDate = TAX_YEAR_EVAL_DATE[cfg.taxYear];
  const evalRes = _engine.evaluate({
    annualIncome: String(cfg.annualIncome),
    status: cfg.status,
    children: String(cfg.children),
    newborn: String(cfg.newborn),
    parents60: String(cfg.parents60),
    parents55: String(cfg.parents55),
    coReside: cfg.coReside,
    qdap: String(cfg.qdap),
    tvc: String(cfg.tvc),
    vhis: String(cfg.vhis),
    vhisPersons: String(cfg.vhisPersons),
    mpfAuto: cfg.mpfAuto,
    applyReduction: cfg.applyReduction
  }, { evaluationDate: evalDate });
  if (!evalRes.actionsAllowed) {
    throw new Error(`Unexpected calculator-kit evaluation failure: ${evalRes.errorField} (${evalRes.reason})`);
  }
  return _mapEngineSnapshot(cfg, evalRes);
}

// Strict UI/acceptance evaluation: never coerces empty/invalid/negative/out-of-range inputs to 0.
function evaluateTaxStrict(rawInputs = {}) {
  const taxYear = resolveTaxYear(rawInputs.taxYear);
  const evalDate = TAX_YEAR_EVAL_DATE[taxYear];
  const evalRes = _engine.evaluate({
    annualIncome: rawInputs.annualIncome,
    status: rawInputs.status,
    children: rawInputs.children,
    newborn: rawInputs.newborn,
    parents60: rawInputs.parents60,
    parents55: rawInputs.parents55,
    coReside: Boolean(rawInputs.coReside),
    qdap: rawInputs.qdap,
    tvc: rawInputs.tvc,
    vhis: rawInputs.vhis,
    vhisPersons: rawInputs.vhisPersons,
    mpfAuto: rawInputs.mpfAuto !== undefined ? Boolean(rawInputs.mpfAuto) : true,
    applyReduction: rawInputs.applyReduction !== undefined ? Boolean(rawInputs.applyReduction) : true
  }, { evaluationDate: evalDate });
  if (!evalRes.actionsAllowed) {
    return {
      valid: false,
      status: evalRes.status,
      errorField: evalRes.errorField,
      reason: evalRes.reason,
      taxYear,
      ruleSetId: evalRes.ruleSetId,
      reviewNotice: evalRes.reviewNotice,
      actionsAllowed: false,
      snapshot: null
    };
  }
  const o = evalRes.snapshot.outputs;
  const cleanCfg = {
    schemaVersion: 1,
    taxYear,
    annualIncome: _toNum(o.checkedIncome),
    status: String(rawInputs.status),
    children: Number(rawInputs.children),
    newborn: Number(rawInputs.newborn),
    parents60: Number(rawInputs.parents60),
    parents55: Number(rawInputs.parents55),
    coReside: Boolean(rawInputs.coReside),
    qdap: Number(String(rawInputs.qdap).replaceAll(',', '')),
    tvc: Number(String(rawInputs.tvc).replaceAll(',', '')),
    vhis: Number(String(rawInputs.vhis).replaceAll(',', '')),
    vhisPersons: Number(rawInputs.vhisPersons),
    mpfAuto: rawInputs.mpfAuto !== undefined ? Boolean(rawInputs.mpfAuto) : true,
    applyReduction: rawInputs.applyReduction !== undefined ? Boolean(rawInputs.applyReduction) : true
  };
  return _mapEngineSnapshot(cleanCfg, evalRes);
}

function computeAllowances(cfg) {
  return evaluateTax(cfg).allowances;
}

function computeDeductions(cfg) {
  return evaluateTax(cfg).deductions;
}

function generateTrackCurve(rawConfig = {}) {
  const evalNow = evaluateTax(rawConfig);
  const year = evalNow.taxYear;
  const maxNet = Math.max(6500000, Math.ceil((evalNow.netIncome * 1.15) / 500000) * 500000);
  const step = Math.max(50000, Math.round(maxNet / 80 / 50000) * 50000);
  const points = [];
  for (let net = 0; net <= maxNet; net += step) {
    const netChg = Math.max(0, net - evalNow.allowances.totalAllowances);
    points.push({
      net,
      prog: computeProgressiveTax(netChg, year).tax,
      std: computeTwoTierStandardTax(net, year).tax
    });
  }
  if (points[points.length - 1].net !== maxNet) {
    const netChg = Math.max(0, maxNet - evalNow.allowances.totalAllowances);
    points.push({
      net: maxNet,
      prog: computeProgressiveTax(netChg, year).tax,
      std: computeTwoTierStandardTax(maxNet, year).tax
    });
  }
  return {
    maxNet,
    crossoverNetIncome: evalNow.crossoverNetIncome,
    currentNetIncome: evalNow.netIncome,
    currentLowerTax: evalNow.taxBeforeReduction,
    points
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    DEFAULT_TAX_YEAR,
    TAX_YEAR_EVAL_DATE,
    IRD_2025_26,
    IRD_2026_27,
    getYearConstants,
    normalizeConfig,
    computeProgressiveTax,
    computeTwoTierStandardTax,
    computeAllowances,
    computeDeductions,
    evaluateTax,
    evaluateTaxStrict,
    generateTrackCurve
  };
}
