import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class HK-only zh-TW + en languages, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'zh-TW']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['zh-HK', 'en-US']), 'zh-TW');
  assert.equal(detectLanguage(['zh-MO', 'en-US']), 'zh-TW');
  assert.equal(detectLanguage(['zh-Hant', 'en-US']), 'zh-TW');
  assert.equal(detectLanguage(['zh-TW', 'en']), 'zh-TW');
  assert.equal(detectLanguage(['zh-CN', 'zh-HK']), 'en');
  assert.equal(detectLanguage(['zh-Hans-HK', 'zh-TW']), 'en');
  assert.equal(detectLanguage(['ja-JP', 'zh-TW']), 'en');
  assert.equal(detectLanguage([], 'zh-HK'), 'zh-TW');
});

test('HK IRD 2025/26 progressive bands, two-tier standard rate (15%/16%), allowances & 扣稅三寶', () => {
  // Progressive band boundaries: 2%, 6%, 10%, 14%, 17%
  assert.equal(calc.computeProgressiveTax(0, '2025/26').tax, 0);
  assert.equal(calc.computeProgressiveTax(50000, '2025/26').tax, 1000);
  assert.equal(calc.computeProgressiveTax(100000, '2025/26').tax, 4000);
  assert.equal(calc.computeProgressiveTax(150000, '2025/26').tax, 9000);
  assert.equal(calc.computeProgressiveTax(200000, '2025/26').tax, 16000);
  assert.equal(calc.computeProgressiveTax(300000, '2025/26').tax, 33000);

  // Two-tier standard rate: 15% up to HK$5M, 16% above HK$5M
  assert.equal(calc.computeTwoTierStandardTax(5000000, '2025/26').tax, 750000);
  assert.equal(calc.computeTwoTierStandardTax(5000000, '2025/26').marginalRate, 0.15);
  assert.equal(calc.computeTwoTierStandardTax(6000000, '2025/26').tax, 910000); // 750k + 160k
  assert.equal(calc.computeTwoTierStandardTax(6000000, '2025/26').marginalRate, 0.16);

  // Dual-track crossover for single taxpayer (2025/26 Basic allowance HK$132,000):
  // Net income HK$2,022,000 -> prog = std = HK$303,300
  const atCross = calc.evaluateTax({
    taxYear: '2025/26',
    annualIncome: 2040000, // minus $18k MPF = $2,022,000 net income
    status: 'single',
    mpfAuto: true,
    applyReduction: false
  });
  assert.equal(atCross.netIncome, 2022000);
  assert.equal(atCross.progressive.tax, 303300);
  assert.equal(atCross.standard.tax, 303300);

  const aboveCross = calc.evaluateTax({
    taxYear: '2025/26',
    annualIncome: 2500000,
    status: 'single',
    mpfAuto: true,
    applyReduction: true
  });
  assert.equal(aboveCross.winningTrack, 'standard');
  assert.equal(aboveCross.reductionAmount, 3000);

  // Above HK$5M net income triggers 16% second standard tier
  const highEarner = calc.evaluateTax({
    taxYear: '2025/26',
    annualIncome: 6018000,
    status: 'single',
    mpfAuto: true,
    applyReduction: false
  });
  assert.equal(highEarner.netIncome, 6000000);
  assert.equal(highEarner.winningTrack, 'standard');
  assert.equal(highEarner.finalTax, 910000);
  assert.equal(highEarner.marginalRate, 0.16);

  // MPF threshold & cap
  const lowMpf = calc.computeDeductions({ taxYear: '2025/26', annualIncome: 80000, mpfAuto: true, qdap: 0, tvc: 0, vhis: 0, vhisPersons: 1 });
  assert.equal(lowMpf.mpfDeduction, 0);
  const midMpf = calc.computeDeductions({ taxYear: '2025/26', annualIncome: 200000, mpfAuto: true, qdap: 0, tvc: 0, vhis: 0, vhisPersons: 1 });
  assert.equal(midMpf.mpfDeduction, 10000);

  // 扣稅三寶 caps: QDAP + TVC shared HK$60,000; VHIS HK$8,000 per insured person
  const trio = calc.evaluateTax({
    taxYear: '2025/26',
    annualIncome: 600000,
    status: 'single',
    qdap: 40000,
    tvc: 35000,
    vhis: 18000,
    vhisPersons: 2,
    mpfAuto: true,
    applyReduction: true
  });
  assert.equal(trio.deductions.mpfDeduction, 18000);
  assert.equal(trio.deductions.qdapTvcClaimed, 60000);
  assert.equal(trio.deductions.qdapTvcRemaining, 0);
  assert.equal(trio.deductions.qdapTvcOverCap, 15000);
  assert.equal(trio.deductions.vhisClaimed, 16000);
  assert.equal(trio.deductions.vhisRemaining, 0);
  assert.equal(trio.deductions.vhisOverCap, 2000);
  assert.equal(trio.finalTax, 42580);
  assert.equal(trio.trioTaxSaved, 12920);

  // Family allowances: married + 1 newborn + 1 non-newborn child + 2 co-residing 60+ parents
  const family = calc.computeAllowances({
    taxYear: '2025/26',
    status: 'married',
    children: 2,
    newborn: 1,
    parents60: 2,
    parents55: 0,
    coReside: true
  });
  // 264k + (2*130k + 1*130k) + (2*50k*2) = 264k + 390k + 200k = 854k
  assert.equal(family.totalAllowances, 854000);
});

test('HK IRD 2026/27 default rules, strict retraction, migration/rollback & P1-001 slider sync', () => {
  assert.equal(calc.DEFAULT_TAX_YEAR, '2026/27');
  assert.equal(calc.LAW_META.effectiveFrom, '2026-04-01');
  assert.equal(calc.LAW_META.reviewDue, '2027-04-01');

  // 2026/27 defaults: Basic HK$145k, no enacted one-off tax reduction
  const exactBasic = calc.evaluateTax({ annualIncome: 145000, mpfAuto: false, status: 'single' });
  assert.equal(exactBasic.taxYear, '2026/27');
  assert.equal(exactBasic.finalTax, 0);
  assert.equal(exactBasic.winningTrack, 'zero');

  const nci200k = calc.evaluateTax({ annualIncome: 345000, mpfAuto: false, status: 'single' });
  assert.equal(nci200k.finalTax, 16000);
  assert.equal(nci200k.reductionAmount, 0);

  const singleParent = calc.evaluateTax({ annualIncome: 500000, mpfAuto: false, status: 'singleParent', children: 1 });
  assert.equal(singleParent.allowances.filingAllowance, 290000);
  assert.equal(singleParent.allowances.totalAllowances, 430000);
  assert.equal(singleParent.finalTax, 2200);

  // 2026/27 single crossover: 8.5 * 145,000 + 900,000 = 2,132,500
  const cross2026 = calc.evaluateTax({ annualIncome: 2132500, mpfAuto: false, status: 'single' });
  assert.equal(cross2026.crossoverNetIncome, 2132500);
  assert.equal(cross2026.progressive.tax, 319875);
  assert.equal(cross2026.standard.tax, 319875);

  // Strict evaluation retracts empty/negative/decimal/out-of-range/newborn>children inputs (never coerces blank to 0)
  const baseRaw = {
    taxYear: '2026/27', annualIncome: '500000', status: 'single',
    children: '1', newborn: '0', parents60: '0', parents55: '0',
    coReside: false, qdap: '0', tvc: '0', vhis: '0', vhisPersons: '1',
    mpfAuto: true, applyReduction: true
  };
  assert.equal(calc.evaluateTaxStrict(baseRaw).valid, true);
  assert.equal(calc.evaluateTaxStrict(baseRaw).finalTax, 15580);
  assert.equal(calc.evaluateTaxStrict({ ...baseRaw, children: '0' }).finalTax, 39290);
  for (const badPatch of [
    { annualIncome: '' },
    { annualIncome: '-100' },
    { annualIncome: '500000.5' },
    { annualIncome: '20000001' },
    { qdap: '' },
    { newborn: '2' }
  ]) {
    const r = calc.evaluateTaxStrict({ ...baseRaw, ...badPatch });
    assert.equal(r.valid, false, JSON.stringify(badPatch));
    assert.equal(r.snapshot, null);
    assert.equal(r.actionsAllowed, false);
  }

  // Legacy v1 state migration (no taxYear field) preserves every field & defaults to 2026/27
  const legacySaved = {
    schemaVersion: 1, annualIncome: 1200000, status: 'married',
    children: 2, newborn: 1, parents60: 2, parents55: 0, coReside: true,
    qdap: 40000, tvc: 20000, vhis: 16000, vhisPersons: 2, mpfAuto: true, applyReduction: true
  };
  const migrated = calc.normalizeConfig(legacySaved);
  assert.equal(migrated.taxYear, '2026/27');
  for (const [k, v] of Object.entries(legacySaved)) {
    assert.equal(migrated[k], v, 'migration preserved ' + k);
  }

  // HK-SALARY-TAX-P1-001: syncAmountRange preserves exact 10,000 step above slider ceiling (10,000,000 -> 9,990,000 -> 10,000,000)
  const appCode = read('app.js');
  const rangeFn = appCode.slice(appCode.indexOf('function syncAmountRange('));
  const fakeRange = { min: '0', max: '8000000', step: '10000', value: '600000' };
  runInNewContext(rangeFn + '\nsyncAmountRange(range, 10000000, 0, 8000000, 10000);', { range: fakeRange });
  assert.equal(fakeRange.value, '10000000');
  assert.equal(Number(fakeRange.max), 10000000);
  const stepLeft = String(Number(fakeRange.value) - Number(fakeRange.step));
  assert.equal(stepLeft, '9990000');
  runInNewContext(rangeFn + '\nsyncAmountRange(range, 9990000, 0, 8000000, 10000);', { range: fakeRange });
  assert.equal(fakeRange.value, '9990000');
  const stepRight = String(Number(fakeRange.value) + Number(fakeRange.step));
  assert.equal(stepRight, '10000000');
});

test('one portable file with same version, dual referral links and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=hk-salary-tax&amp;lang=en"/);
  assert.match(read('index.html'), /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="share"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(read('index.html').replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|id="share"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.equal(messages['zh-TW'].checkUpdate, '檢查更新並安裝');
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
  assert.match(messages['zh-TW'].fixedVersion, /即使連網也不會自動更新/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true,
      window: { caches: {} },
      navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; },
    skipWaiting() {},
    clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self,
    Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'en' },
      visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: dialogOpen } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = {
      standalone: true,
      serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) }
    };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'hk-salary-tax');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=zh-TW'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/hk-salary-tax/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=zh-TW&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/hk-salary-tax/');
    assert.equal(u.searchParams.get('t'), 'hk-salary-tax');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///hk-salary-tax/index.html', 'http://localhost/hk-salary-tax/',
    'https://example.org/hk-salary-tax/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:hk-salary-tax:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});
