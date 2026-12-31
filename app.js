'use strict';

const el = id => document.getElementById(id);
const storageKey = 'hk-salary-tax.language';
const stateKey = 'hk-salary-tax.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  taxYear: DEFAULT_TAX_YEAR,
  annualIncome: 600000,
  status: 'single',
  children: 0,
  newborn: 0,
  parents60: 0,
  parents55: 0,
  coReside: false,
  qdap: 0,
  tvc: 0,
  vhis: 0,
  vhisPersons: 1,
  mpfAuto: true,
  applyReduction: true
});

let state = loadState();
let rawFields = syncRawFields(state);
let lastUndoSnapshot = null;
let toastTimer = 0;

function syncRawFields(cfg) {
  return {
    annualIncome: String(cfg.annualIncome),
    qdap: String(cfg.qdap),
    tvc: String(cfg.tvc),
    vhis: String(cfg.vhis)
  };
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatHKD(amount) {
  return 'HK$' + Math.round(amount).toLocaleString('en-US');
}

function formatPlainNum(amount) {
  return Math.round(amount).toLocaleString('en-US');
}

function formatCompactAllowance(amount, code) {
  if (code === 'zh-TW') {
    const wan = amount / 10000;
    const text = Number.isInteger(wan) ? String(wan) : String(+wan.toFixed(2));
    return text + '萬';
  }
  const k = amount / 1000;
  return (Number.isInteger(k) ? String(k) : String(+k.toFixed(1))) + 'k';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'hk-salary-tax', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function formatAxisM(val) {
  if (val === 0) return '0';
  const m = val / 1000000;
  return Number.isInteger(m) ? m + 'M' : m.toFixed(1) + 'M';
}

function renderChart(result) {
  const svg = el('taxSvg');
  if (!svg) return;
  const yearCfg = getYearConstants(state.taxYear);
  const curve = generateTrackCurve(state);
  const W = 640;
  const H = 240;
  const pad = { top: 28, right: 20, bottom: 28, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const maxX = curve.maxNet;
  const maxTax = Math.max(200000, ...curve.points.map(p => Math.max(p.prog, p.std)));

  const xOf = net => pad.left + (Math.min(maxX, Math.max(0, net)) / maxX) * plotW;
  const yOf = tax => pad.top + (1 - Math.min(maxTax, Math.max(0, tax)) / maxTax) * plotH;

  const nodes = [];

  // Horizontal gridlines
  const yTicks = 4;
  for (let i = 0; i <= yTicks; i++) {
    const val = (maxTax * i) / yTicks;
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    const label = val === 0 ? '0' : val >= 1000000 ? (val / 1000000).toFixed(1) + 'M' : Math.round(val / 1000) + 'k';
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, '$' + label));
  }

  // X-axis ticks
  const stepX = maxX <= 7000000 ? 1000000 : 2000000;
  for (let val = 0; val <= maxX; val += stepX) {
    const x = xOf(val);
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, formatAxisM(val)));
  }

  // HK$5M two-tier standard rate threshold vertical marker
  if (yearCfg.standardTierThreshold <= maxX) {
    const tx = xOf(yearCfg.standardTierThreshold);
    nodes.push(svgEl('line', {
      x1: tx, y1: pad.top, x2: tx, y2: H - pad.bottom,
      stroke: '#c6c3b6', 'stroke-width': 1.2, 'stroke-dasharray': '3 3'
    }));
    nodes.push(svgEl('text', {
      x: tx, y: 15, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 10.5, 'font-weight': 600
    }, 'HK$5M (15%→16%)'));
  }

  // Two-Tier Standard curve (dashed amber)
  const stdPts = curve.points.map(p => `${xOf(p.net).toFixed(1)},${yOf(p.std).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#9a5b13', 'stroke-width': 2.2, 'stroke-dasharray': '6 4',
    'stroke-linejoin': 'round', points: stdPts
  }));

  // Progressive curve (solid sage)
  const progPts = curve.points.map(p => `${xOf(p.net).toFixed(1)},${yOf(p.prog).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.5,
    'stroke-linejoin': 'round', points: progPts
  }));

  // Crossover marker
  if (curve.crossoverNetIncome > 0 && curve.crossoverNetIncome <= maxX) {
    const crossStd = computeTwoTierStandardTax(curve.crossoverNetIncome, state.taxYear).tax;
    const cx = xOf(curve.crossoverNetIncome);
    const cy = yOf(crossStd);
    nodes.push(svgEl('circle', {
      cx, cy, r: 4.5, fill: '#9a5b13', stroke: '#fffef9', 'stroke-width': 1.5
    }));
    nodes.push(svgEl('text', {
      x: cx, y: Math.max(pad.top + 12, cy - 10),
      'text-anchor': cx > W * 0.72 ? 'end' : 'middle',
      fill: '#9a5b13', 'font-size': 10.5, 'font-weight': 700
    }, '$' + (curve.crossoverNetIncome / 1000000).toFixed(2) + 'M'));
  }

  // Current net income marker (only when calculation is valid)
  if (result && result.valid) {
    const curX = xOf(result.netIncome);
    const curY = yOf(result.taxBeforeReduction);
    nodes.push(svgEl('line', {
      x1: curX, y1: pad.top, x2: curX, y2: H - pad.bottom,
      stroke: '#252f28', 'stroke-width': 1.2, 'stroke-opacity': 0.35
    }));
    nodes.push(svgEl('circle', {
      cx: curX, cy: curY, r: 6,
      fill: '#fffef9', stroke: '#252f28', 'stroke-width': 2.5
    }));
  }

  svg.replaceChildren(...nodes);
}

function fieldDisplayName(fieldId, t) {
  const map = {
    annualIncome: t.fieldAnnualIncome,
    qdap: t.fieldQdap,
    tvc: t.fieldTvc,
    vhis: t.fieldVhis
  };
  return map[fieldId] || t.fieldDefault;
}

function renderYearLabels(code, t) {
  const year = state.taxYear;
  const A = getYearConstants(year).allowances;
  for (const btn of document.querySelectorAll('[data-tax-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.taxYear === year));
  }
  el('allowanceHeading').textContent = t.allowanceHeading.replace('{year}', year);
  el('bdReductionLabel').textContent = t.bdReduction.replace('{year}', year);
  el('disclaimerShort').textContent = t.disclaimerShort.replace('{year}', year);

  const statusMap = {
    single: ['statusSingle', A.single],
    married: ['statusMarried', A.married],
    singleParent: ['statusSingleParent', A.single + A.singleParent]
  };
  for (const btn of document.querySelectorAll('[data-status]')) {
    const entry = statusMap[btn.dataset.status];
    if (entry) {
      btn.textContent = t[entry[0]].replace('{amt}', formatCompactAllowance(entry[1], code));
    }
    btn.setAttribute('aria-pressed', String(btn.dataset.status === state.status));
  }
  el('childrenLabel').textContent = t.childrenLabel.replace('{amt}', formatCompactAllowance(A.child, code));
  el('newbornLabel').textContent = t.newbornLabel.replace('{amt}', formatCompactAllowance(A.newbornExtra, code));
  el('parents60Label').textContent = t.parents60Label.replace('{amt}', formatCompactAllowance(A.parent60, code));
  el('parents55Label').textContent = t.parents55Label.replace('{amt}', formatCompactAllowance(A.parent55, code));
  el('newbornNote2026').hidden = year !== '2026/27';

  const optRed = el('optReductionToggle');
  if (year === '2026/27') {
    optRed.textContent = t.optReductionNA;
    optRed.disabled = true;
    optRed.setAttribute('aria-pressed', 'false');
  } else {
    optRed.textContent = t.optReductionLabel;
    optRed.disabled = false;
    optRed.setAttribute('aria-pressed', String(state.applyReduction));
  }
}

function render() {
  const code = currentLang();
  const t = messages[code];
  renderYearLabels(code, t);

  const strictRes = evaluateTaxStrict({
    ...state,
    annualIncome: rawFields.annualIncome,
    qdap: rawFields.qdap,
    tvc: rawFields.tvc,
    vhis: rawFields.vhis
  });

  const reviewBanner = el('reviewDueBanner');
  if (strictRes.reviewNotice?.overdue) {
    reviewBanner.textContent = t.reviewDueNotice.replace('{date}', strictRes.reviewNotice.reviewDue);
    reviewBanner.hidden = false;
  } else {
    reviewBanner.hidden = true;
  }

  // Keep synced input values only when not actively typing them
  for (const [field, id] of [
    ['annualIncome', 'annualIncome'],
    ['qdap', 'qdapInput'],
    ['tvc', 'tvcInput'],
    ['vhis', 'vhisInput']
  ]) {
    const inputEl = el(id);
    if (document.activeElement !== inputEl) inputEl.value = rawFields[field];
  }

  // Sync slider anchor strictly to last accepted legal annualIncome (HK-SALARY-TAX-P1-001)
  syncAmountRange(el('incomeRange'), state.annualIncome, 0, 8000000, 10000);

  for (const btn of document.querySelectorAll('[data-income]')) {
    btn.setAttribute('aria-pressed', String(strictRes.valid && Number(btn.dataset.income) === state.annualIncome));
  }
  for (const btn of document.querySelectorAll('[data-vhis-persons]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.vhisPersons) === state.vhisPersons));
  }
  el('childrenVal').textContent = String(state.children);
  el('newbornVal').textContent = String(state.newborn);
  el('parents60Val').textContent = String(state.parents60);
  el('parents55Val').textContent = String(state.parents55);
  el('coResideToggle').setAttribute('aria-pressed', String(state.coReside));
  el('optMpfToggle').setAttribute('aria-pressed', String(state.mpfAuto));

  const pill = el('statusPill');
  const errNote = el('inputErrorNote');
  const copyBtn = el('copySummary');

  if (!strictRes.valid) {
    pill.dataset.status = 'zero';
    pill.textContent = t.statusInvalid;
    el('finalTaxValue').textContent = '—';
    el('rateSummary').textContent = '';
    el('reductionNote').textContent = '';
    errNote.textContent = t.invalidInputMsg.replace('{field}', fieldDisplayName(strictRes.errorField, t));
    errNote.hidden = false;
    el('progCard').dataset.active = 'false';
    el('stdCard').dataset.active = 'false';
    el('progTag').hidden = true;
    el('stdTag').hidden = true;
    el('progTaxValue').textContent = '—';
    el('stdTaxValue').textContent = '—';
    el('progSubValue').textContent = '';
    el('stdSubValue').textContent = '';
    el('trioSavedValue').textContent = '—';
    el('monthlyEquiv').textContent = '';
    el('mpfBadge').textContent = '';
    el('bdNetIncome').textContent = '—';
    el('bdAllowances').textContent = '—';
    el('bdChargeable').textContent = '—';
    el('bdReduction').textContent = '—';
    el('trioOverCapWarn').hidden = true;
    copyBtn.disabled = true;
    renderChart(null);
    return;
  }

  errNote.hidden = true;
  copyBtn.disabled = false;
  state = strictRes.config;

  const statusMap = {
    zero: t.statusZero,
    progressive: t.statusProgressive,
    standard: t.statusStandard
  };
  pill.dataset.status = strictRes.winningTrack;
  pill.textContent = statusMap[strictRes.winningTrack];

  el('finalTaxValue').textContent = formatHKD(strictRes.finalTax);
  el('rateSummary').textContent = t.rateSummary
    .replace('{eff}', (strictRes.effectiveRate * 100).toFixed(1))
    .replace('{marg}', (strictRes.marginalRate * 100).toFixed(0));

  const redNote = el('reductionNote');
  if (state.taxYear === '2026/27') {
    redNote.textContent = t.reductionNone2026;
  } else if (strictRes.reductionAmount > 0) {
    redNote.textContent = t.reductionNote
      .replace('{before}', formatPlainNum(strictRes.taxBeforeReduction))
      .replace('{red}', formatPlainNum(strictRes.reductionAmount));
  } else {
    redNote.textContent = '';
  }

  // Dual-track boxes
  const progActive = strictRes.winningTrack === 'progressive';
  const stdActive = strictRes.winningTrack === 'standard';
  el('progCard').dataset.active = String(progActive);
  el('stdCard').dataset.active = String(stdActive);
  el('progTag').hidden = !progActive;
  el('stdTag').hidden = !stdActive;

  el('progTaxValue').textContent = formatHKD(strictRes.progressive.tax);
  el('progSubValue').textContent = t.trackProgSub.replace('{amt}', formatPlainNum(strictRes.netChargeableIncome));
  el('stdTaxValue').textContent = formatHKD(strictRes.standard.tax);
  el('stdSubValue').textContent = strictRes.standard.tier2Taxable > 0
    ? t.trackStdTier2Note
    : t.trackStdSub.replace('{amt}', formatPlainNum(strictRes.netIncome));

  el('trioSavedValue').textContent = t.trioSavedValue.replace('{saved}', formatPlainNum(strictRes.trioTaxSaved));

  // Income & MPF badges
  el('monthlyEquiv').textContent = t.monthlyEquiv.replace('{mo}', formatPlainNum(state.annualIncome / 12));
  el('mpfBadge').textContent = state.mpfAuto
    ? t.mpfBadge.replace('{mpf}', formatPlainNum(strictRes.deductions.mpfDeduction))
    : t.mpfOffBadge;

  // Trio badges with remaining quota
  el('trioQuotaBadge').textContent = t.trioQuotaBadge
    .replace('{used}', formatPlainNum(strictRes.deductions.qdapTvcClaimed))
    .replace('{rem}', formatPlainNum(strictRes.deductions.qdapTvcRemaining));
  el('trioOverCapWarn').hidden = strictRes.deductions.qdapTvcOverCap === 0;
  el('vhisCapHint').textContent = t.vhisCapHint
    .replace('{cap}', formatPlainNum(strictRes.deductions.vhisCap))
    .replace('{n}', String(state.vhisPersons))
    .replace('{rem}', formatPlainNum(strictRes.deductions.vhisRemaining));

  // Breakdown
  el('bdNetIncome').textContent = formatHKD(strictRes.netIncome);
  el('bdAllowances').textContent = formatHKD(strictRes.allowances.totalAllowances);
  el('bdChargeable').textContent = formatHKD(strictRes.netChargeableIncome);
  el('bdReduction').textContent = strictRes.reductionAmount > 0 ? '−' + formatHKD(strictRes.reductionAmount) : 'HK$0';

  renderChart(strictRes);
}

function patchState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  for (const field of ['annualIncome', 'qdap', 'tvc', 'vhis']) {
    if (Object.hasOwn(patch, field)) rawFields[field] = String(state[field]);
  }
  saveState();
  render();
}

function bindNumericInput(id, field) {
  const inputEl = el(id);
  inputEl.oninput = () => {
    rawFields[field] = inputEl.value;
    const probe = evaluateTaxStrict({
      ...state,
      annualIncome: rawFields.annualIncome,
      qdap: rawFields.qdap,
      tvc: rawFields.tvc,
      vhis: rawFields.vhis
    });
    if (probe.valid) {
      state = probe.config;
      saveState();
    }
    render();
  };
  inputEl.onblur = () => {
    rawFields[field] = inputEl.value;
    render();
  };
}

// Year switch
for (const btn of document.querySelectorAll('[data-tax-year]')) {
  btn.onclick = () => patchState({ taxYear: btn.dataset.taxYear });
}

// Income events
el('incomeDown').onclick = () => patchState({ annualIncome: Math.max(0, state.annualIncome - 20000) });
el('incomeUp').onclick = () => patchState({ annualIncome: state.annualIncome + 20000 });
bindNumericInput('annualIncome', 'annualIncome');
el('incomeRange').oninput = () => patchState({ annualIncome: Number(el('incomeRange').value) });

for (const btn of document.querySelectorAll('[data-income]')) {
  btn.onclick = () => patchState({ annualIncome: Number(btn.dataset.income) });
}

// Trio events
el('qdapDown').onclick = () => patchState({ qdap: Math.max(0, state.qdap - 5000) });
el('qdapUp').onclick = () => patchState({ qdap: state.qdap + 5000 });
bindNumericInput('qdapInput', 'qdap');

el('tvcDown').onclick = () => patchState({ tvc: Math.max(0, state.tvc - 5000) });
el('tvcUp').onclick = () => patchState({ tvc: state.tvc + 5000 });
bindNumericInput('tvcInput', 'tvc');

el('vhisDown').onclick = () => patchState({ vhis: Math.max(0, state.vhis - 1000) });
el('vhisUp').onclick = () => patchState({ vhis: state.vhis + 1000 });
bindNumericInput('vhisInput', 'vhis');

for (const btn of document.querySelectorAll('[data-vhis-persons]')) {
  btn.onclick = () => patchState({ vhisPersons: Number(btn.dataset.vhisPersons) });
}

// Allowance events
for (const btn of document.querySelectorAll('[data-status]')) {
  btn.onclick = () => patchState({ status: btn.dataset.status });
}

el('childrenDown').onclick = () => patchState({ children: Math.max(0, state.children - 1) });
el('childrenUp').onclick = () => patchState({ children: state.children + 1 });
el('newbornDown').onclick = () => patchState({ newborn: Math.max(0, state.newborn - 1) });
el('newbornUp').onclick = () => {
  const nextChildren = Math.max(state.children, state.newborn + 1);
  patchState({ children: Math.min(9, nextChildren), newborn: Math.min(9, state.newborn + 1) });
};
el('parents60Down').onclick = () => patchState({ parents60: Math.max(0, state.parents60 - 1) });
el('parents60Up').onclick = () => patchState({ parents60: state.parents60 + 1 });
el('parents55Down').onclick = () => patchState({ parents55: Math.max(0, state.parents55 - 1) });
el('parents55Up').onclick = () => patchState({ parents55: state.parents55 + 1 });
el('coResideToggle').onclick = () => patchState({ coReside: !state.coReside });

// Help toggles
el('optMpfToggle').onclick = () => patchState({ mpfAuto: !state.mpfAuto });
el('optReductionToggle').onclick = () => {
  if (state.taxYear === '2026/27') return;
  patchState({ applyReduction: !state.applyReduction });
};

// Copy summary & Reset with Undo
el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = evaluateTaxStrict({
    ...state,
    annualIncome: rawFields.annualIncome,
    qdap: rawFields.qdap,
    tvc: rawFields.tvc,
    vhis: rawFields.vhis
  });
  if (!res.valid) return;
  const trackLabel = res.winningTrack === 'standard'
    ? t.statusStandard
    : res.winningTrack === 'progressive'
      ? t.statusProgressive
      : t.statusZero;
  const text = t.summaryTemplate
    .replace('{year}', state.taxYear)
    .replace('{gross}', formatPlainNum(state.annualIncome))
    .replace('{net}', formatPlainNum(res.netIncome))
    .replace('{allow}', formatPlainNum(res.allowances.totalAllowances))
    .replace('{chg}', formatPlainNum(res.netChargeableIncome))
    .replace('{prog}', formatPlainNum(res.progressive.tax))
    .replace('{std}', formatPlainNum(res.standard.tax))
    .replace('{final}', formatPlainNum(res.finalTax))
    .replace('{track}', trackLabel)
    .replace('{red}', formatPlainNum(res.reductionAmount))
    .replace('{saved}', formatPlainNum(res.trioTaxSaved));
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  rawFields = syncRawFields(state);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  rawFields = syncRawFields(state);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}
