# HK Salaries Tax & Deductions (`hk-salary-tax`)

**Live App**: https://peterkuo.github.io/hk-salary-tax/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for Hong Kong Salaries Tax (`HK` region only, **2026/27 active default** & **2025/26 final assessment**), powered by `calculator-kit` (pure L1 declarative rules). Compares Hong Kong Inland Revenue Department (IRD) **progressive tax rates (2%–17%)** against the **two-tier standard rate (15% up to HK$5M net income, 16% above HK$5M)**, models personal/family allowances, and quantifies cash tax savings from Hong Kong's "Tax-Deductible Trio" (**QDAP**, **TVC**, **VHIS**).

> **Disclaimer**: For local estimation reference only — not official tax, legal, or financial advice. Calculations use Hong Kong IRD official constants (Ordinance No. 2 of 2026, passed 2026-05-13, gazetted 2026-05-22; PAM 61(e) Aug 2026): progressive bands 2%/6%/10%/14%/17%, two-tier standard rate 15%/16% above HK$5M, **2026/27 allowances** (Basic HK$145k / Married HK$290k / Single Parent +HK$145k / Child HK$140k / Newborn extra +HK$140k first 2 years / Parent 60+ HK$55k / Parent 55–59 HK$27.5k; no enacted one-off reduction), **2025/26 allowances** (Basic HK$132k / Married HK$264k / Single Parent +HK$132k / Child HK$130k / Newborn +HK$130k / Parent 60+ HK$50k / Parent 55–59 HK$25k + 100% reduction capped at HK$3,000), MPF cap HK$18k (annualized fixed-salary proxy), QDAP+TVC shared cap HK$60k, and VHIS HK$8k per insured person.

## Features

- **Dual-Track Tax Comparison**: Automatically computes both Progressive Tax (applied to Net Chargeable Income) and Two-Tier Standard Tax (applied to Net Income, before personal allowances), applies the lower of the two, and marks the exact crossover income on a pure SVG chart.
- **Tax-Deductible Trio (QDAP · TVC · VHIS)**: Enforces the shared HK$60,000 annual ceiling between Qualifying Deferred Annuity Premiums (QDAP) and Tax-Deductible MPF Voluntary Contributions (TVC), plus HK$8,000 per insured person for Voluntary Health Insurance Scheme (VHIS), and shows exact HK$ tax saved.
- **2025/26 Personal & Family Allowances**: Supports Single, Married, and Single Parent status, Children (including year-of-birth additional allowance), and Dependent Parents/Grandparents (60+ and 55–59, with co-residing +100% option).
- **100% Local & Offline**: All inputs and preferences stay in browser `localStorage` on your device. Zero runtime CDN dependencies.
- **Languages**: Supports Traditional Chinese (`zh-TW`, automatically matched for `zh-HK`/`zh-MO`/`zh-Hant`) and English (`en`) UI per `(A)`-class region-specific rules (`HK`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/hk-salary-tax/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
