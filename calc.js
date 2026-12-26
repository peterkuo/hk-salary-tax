'use strict';

// Hong Kong Inland Revenue Department (IRD) Salaries Tax Constants — Year of Assessment 2025/26
const IRD_2025_26 = Object.freeze({
  yearLabel: '2025/26',
  progressiveBands: Object.freeze([
    Object.freeze({ limit: 50000, rate: 0.02 }),
    Object.freeze({ limit: 50000, rate: 0.06 }),
    Object.freeze({ limit: 50000, rate: 0.10 }),
    Object.freeze({ limit: 50000, rate: 0.14 }),
    Object.freeze({ limit: Infinity, rate: 0.17 })
  ]),
  standardTierThreshold: 5000000,
  standardRateTier1: 0.15,
  standardRateTier2: 0.16,
  allowances: Object.freeze({
    single: 132000,
    married: 264000,
    singleParent: 132000,
    child: 130000,
    newbornExtra: 130000,
    parent60: 50000,
    parent55: 25000
  }),
  deductions: Object.freeze({
    mpfRate: 0.05,
    mpfMinAnnualIncome: 85200,
    mpfCap: 18000,
    qdapTvcSharedCap: 60000,
    vhisPerPersonCap: 8000
  }),
  taxReductionCap: 3000
});

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function normalizeConfig(raw = {}) {
  const status = ['single', 'married', 'singleParent'].includes(raw.status) ? raw.status : 'single';
  const children = clampInt(raw.children, 0, 9, 0);
  const newborn = clampInt(raw.newborn, 0, children, 0);
  const parents60 = clampInt(raw.parents60, 0, 4, 0);
  const parents55 = clampInt(raw.parents55, 0, 4, 0);
  const coReside = Boolean(raw.coReside);
  const annualIncome = clampInt(raw.annualIncome, 0, 20000000, 600000);
  const qdap = clampInt(raw.qdap, 0, 200000, 0);
  const tvc = clampInt(raw.tvc, 0, 200000, 0);
  const vhis = clampInt(raw.vhis, 0, 100000, 0);
  const vhisPersons = clampInt(raw.vhisPersons, 1, 6, 1);
  const mpfAuto = raw.mpfAuto !== undefined ? Boolean(raw.mpfAuto) : true;
  const applyReduction = raw.applyReduction !== undefined ? Boolean(raw.applyReduction) : true;

  return {
    schemaVersion: 1,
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

function computeProgressiveTax(netChargeableIncome) {
  let remaining = Math.max(0, netChargeableIncome);
  let total = 0;
  let marginalRate = 0;
  const breakdown = [];

  for (const band of IRD_2025_26.progressiveBands) {
    if (remaining <= 0) {
      breakdown.push({ rate: band.rate, taxable: 0, tax: 0 });
      continue;
    }
    const taxable = Math.min(remaining, band.limit);
    const tax = taxable * band.rate;
    total += tax;
    marginalRate = band.rate;
    breakdown.push({ rate: band.rate, taxable, tax });
    remaining -= taxable;
  }

  return {
    tax: Math.round(total),
    marginalRate,
    breakdown
  };
}

function computeTwoTierStandardTax(netIncome) {
  const clean = Math.max(0, netIncome);
  const threshold = IRD_2025_26.standardTierThreshold;
  const tier1Taxable = Math.min(clean, threshold);
  const tier2Taxable = Math.max(0, clean - threshold);
  const tier1Tax = tier1Taxable * IRD_2025_26.standardRateTier1;
  const tier2Tax = tier2Taxable * IRD_2025_26.standardRateTier2;

  return {
    tax: Math.round(tier1Tax + tier2Tax),
    tier1Taxable,
    tier2Taxable,
    tier1Tax: Math.round(tier1Tax),
    tier2Tax: Math.round(tier2Tax),
    marginalRate: clean > threshold ? IRD_2025_26.standardRateTier2 : (clean > 0 ? IRD_2025_26.standardRateTier1 : 0)
  };
}

function computeAllowances(cfg) {
  const A = IRD_2025_26.allowances;
  const filingAllowance = cfg.status === 'married'
    ? A.married
    : cfg.status === 'singleParent'
      ? A.single + A.singleParent
      : A.single;
  const childAllowance = cfg.children * A.child + cfg.newborn * A.newbornExtra;
  const multiplier = cfg.coReside ? 2 : 1;
  const parentAllowance = (cfg.parents60 * A.parent60 + cfg.parents55 * A.parent55) * multiplier;
  return {
    filingAllowance,
    childAllowance,
    parentAllowance,
    totalAllowances: filingAllowance + childAllowance + parentAllowance
  };
}

function computeDeductions(cfg) {
  const D = IRD_2025_26.deductions;
  const mpfDeduction = !cfg.mpfAuto || cfg.annualIncome < D.mpfMinAnnualIncome
    ? 0
    : Math.min(D.mpfCap, Math.round(cfg.annualIncome * D.mpfRate));
  const qdapTvcRaw = cfg.qdap + cfg.tvc;
  const qdapTvcClaimed = Math.min(D.qdapTvcSharedCap, qdapTvcRaw);
  const qdapTvcRemaining = Math.max(0, D.qdapTvcSharedCap - qdapTvcRaw);
  const qdapTvcOverCap = Math.max(0, qdapTvcRaw - D.qdapTvcSharedCap);

  const vhisCap = cfg.vhisPersons * D.vhisPerPersonCap;
  const vhisClaimed = Math.min(vhisCap, cfg.vhis);
  const vhisRemaining = Math.max(0, vhisCap - cfg.vhis);
  const vhisOverCap = Math.max(0, cfg.vhis - vhisCap);

  return {
    mpfDeduction,
    qdapTvcClaimed,
    qdapTvcRemaining,
    qdapTvcOverCap,
    vhisCap,
    vhisClaimed,
    vhisRemaining,
    vhisOverCap,
    trioTotalClaimed: qdapTvcClaimed + vhisClaimed,
    totalDeductions: mpfDeduction + qdapTvcClaimed + vhisClaimed
  };
}

function evaluateTaxCore(cfg) {
  const deductions = computeDeductions(cfg);
  const allowances = computeAllowances(cfg);
  const netIncome = Math.max(0, cfg.annualIncome - deductions.totalDeductions);
  const netChargeableIncome = Math.max(0, netIncome - allowances.totalAllowances);

  const progressive = computeProgressiveTax(netChargeableIncome);
  const standard = computeTwoTierStandardTax(netIncome);

  const taxBeforeReduction = Math.min(progressive.tax, standard.tax);
  const winningTrack = taxBeforeReduction === 0
    ? 'zero'
    : standard.tax < progressive.tax
      ? 'standard'
      : 'progressive';

  const reductionAmount = cfg.applyReduction
    ? Math.min(IRD_2025_26.taxReductionCap, taxBeforeReduction)
    : 0;
  const finalTax = Math.max(0, taxBeforeReduction - reductionAmount);

  const effectiveRate = cfg.annualIncome > 0 ? finalTax / cfg.annualIncome : 0;
  const marginalRate = winningTrack === 'zero'
    ? 0
    : winningTrack === 'standard'
      ? standard.marginalRate
      : progressive.marginalRate;

  // Crossover net income where two-tier standard tax catches up to progressive tax
  const tier1Crossover = 8.5 * allowances.totalAllowances + 900000;
  const crossoverNetIncome = tier1Crossover <= IRD_2025_26.standardTierThreshold
    ? Math.round(tier1Crossover)
    : Math.round(17 * allowances.totalAllowances - 3200000);

  return {
    config: cfg,
    deductions,
    allowances,
    netIncome,
    netChargeableIncome,
    progressive,
    standard,
    taxBeforeReduction,
    winningTrack,
    reductionAmount,
    finalTax,
    effectiveRate,
    marginalRate,
    crossoverNetIncome
  };
}

function evaluateTax(rawConfig = {}) {
  const cfg = normalizeConfig(rawConfig);
  const result = evaluateTaxCore(cfg);

  const baselineNoTrio = evaluateTaxCore({ ...cfg, qdap: 0, tvc: 0, vhis: 0 });
  const trioTaxSaved = Math.max(0, baselineNoTrio.finalTax - result.finalTax);
  const trioTaxSavedBeforeReduction = Math.max(0, baselineNoTrio.taxBeforeReduction - result.taxBeforeReduction);

  return {
    ...result,
    trioTaxSaved,
    trioTaxSavedBeforeReduction
  };
}

function generateTrackCurve(rawConfig = {}) {
  const cfg = normalizeConfig(rawConfig);
  const evalNow = evaluateTaxCore(cfg);
  const maxNet = Math.max(6500000, Math.ceil((evalNow.netIncome * 1.15) / 500000) * 500000);
  const step = Math.max(50000, Math.round(maxNet / 80 / 50000) * 50000);
  const points = [];
  for (let net = 0; net <= maxNet; net += step) {
    const netChg = Math.max(0, net - evalNow.allowances.totalAllowances);
    const prog = computeProgressiveTax(netChg).tax;
    const std = computeTwoTierStandardTax(net).tax;
    points.push({ net, prog, std });
  }
  if (points[points.length - 1].net !== maxNet) {
    const netChg = Math.max(0, maxNet - evalNow.allowances.totalAllowances);
    points.push({
      net: maxNet,
      prog: computeProgressiveTax(netChg).tax,
      std: computeTwoTierStandardTax(maxNet).tax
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
    IRD_2025_26,
    normalizeConfig,
    computeProgressiveTax,
    computeTwoTierStandardTax,
    computeAllowances,
    computeDeductions,
    evaluateTax,
    generateTrackCurve
  };
}
