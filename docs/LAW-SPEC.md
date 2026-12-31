# LAW-SPEC — `hk-salary-tax` (`Hong Kong SAR` `2026/27` & `2025/26`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。** 獨立覆核完成並通過 `check-law-spec.mjs hk-salary-tax --require-r0-verified` 後，才進入描述檔、執行引擎與獨立 Oracle 建置。
> 2. **沒有確認真實依據的變動，不修改既有計算規則。** 2026 年施政報告提出但未完成立法之項目列為 `draft-or-announcement` 追蹤，不套用於現行稅額。
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從舊引擎執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `hk-salary-tax`
- **Primary Model / Region**: `A+D+E` (L1) · `HK` (`timeZone`: `Asia/Hong_Kong`)
- **Active Law Window**: `2026-04-01` to `2027-03-31` (`reviewDue`: `2027-04-01`; historical selectable year `2025/26`: `2025-04-01` to `2026-03-31`)
- **R0 Status**: `R0-VERIFIED` (Checked At: `2026-12-31`)
- **Currency & Rounding**: HKD (`HK$`, `moneyDigits: 0`); tax computed with exact integer/rational arithmetic and rounded `HALF_UP` to nearest integer HKD (non-official proxy; BIR60 excludes cents).
- **Rule pin**:
  - `hk-salaries-tax-2026-27` (`2026-04-01` – `2027-03-31`, default active year): IRO Cap. 112 as amended by Ordinance No. 2 of 2026 (passed 2026-05-13, gazetted 2026-05-22) — Basic HK$145,000, Married HK$290,000, Single Parent +HK$145,000 (total HK$290,000), Child HK$140,000, Additional Newborn Child +HK$140,000, Dependent Parent 60+ HK$55,000 / 55–59 HK$27,500 (co-reside doubled), no enacted 2026/27 one-off reduction (`cap = 0`).
  - `hk-salaries-tax-2025-26` (`2025-04-01` – `2026-03-31`, selectable historical final assessment year): Basic HK$132,000, Married HK$264,000, Single Parent +HK$132,000 (total HK$264,000), Child HK$130,000, Additional Newborn Child +HK$130,000, Dependent Parent 60+ HK$50,000 / 55–59 HK$25,000 (co-reside doubled), 2025/26 final tax one-off reduction 100% capped at HK$3,000 (Ordinance No. 2 of 2026; not applicable to provisional tax).
  - Shared constants (both years): Progressive bands 2%/6%/10%/14%/17% (HK$50k each), Two-Tiered Standard Rate 15% up to HK$5,000,000 net income / 16% remainder, MPF mandatory cap HK$18,000/yr (5%, annualized exemption below HK$85,200/yr proxy), QDAP+TVC shared cap HK$60,000/yr, VHIS HK$8,000/yr per insured person.
- **Review**: Prepared by `codex-law-backfill` (2026-12-31, flagged `OUTDATED_YEAR` on legacy `calc.js` and 404 link `ind_s_r.htm`). Independently re-verified by `pilot-a-hk-salary-tax` (2026-12-31) directly against live HTTP 200 primary pages: IRD PAM 61(e) (Aug 2026 PDF), IRD 2026–27 Budget FAQ, IRD Allowances page, GovHK Salaries Tax Rates page, MPFA employee contributions page, and IRD 2026 Policy Address notice. Confirmed 2026/27 is in-force and 2025/26 reduction is enacted for final assessment only. Also noted 2026 Policy Address proposal (HK$160k for 2nd+ child born >= 2026-09-16) is not yet enacted and excluded from active rules. Approved for R0-VERIFIED and `calculator-kit` dual-year migration (`2026/27` default + `2025/26` historical parity).

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Inland Revenue Department (IRD Hong Kong) — *PAM 61(e): Allowances, Deductions and Tax Rate Table* (August 2026) | `2025-04-01` – `2027-03-31` | `in-force` | https://www.ird.gov.hk/eng/pdf/pam61e.pdf |
| S2 | IRD Hong Kong — *FAQ on 2026–27 Budget – Tax Measures* (Ordinance No. 2 of 2026; passed 2026-05-13, gazetted 2026-05-22) | `2025-04-01` – `2027-03-31` | `in-force` | https://www.ird.gov.hk/eng/faq/budget2026_27.htm |
| S3 | GovHK — *Tax Rates of Salaries Tax & Personal Assessment* (Progressive 2%–17% & Two-Tiered Standard Rate 15% / 16%) | `2024-04-01` – | `in-force` | https://www.gov.hk/en/residents/taxes/taxfiling/taxrates/salariesrates.htm |
| S4 | IRD Hong Kong — *Allowances* | `2026-04-01` – | `in-force` | https://www.ird.gov.hk/eng/tax/ind_all.htm |
| S5 | Mandatory Provident Fund Schemes Authority (MPFA) — *Mandatory Contributions: Employees* (5%, min HK$7,100/mo, cap HK$1,500/mo) | Current statutory table | `in-force` | https://www.mpfa.org.hk/mpf-system/mandatory-contributions/employees |
| S6 | IRD Hong Kong — *2026 Policy Address – Tax-related Policy Measures (on Individuals)* (2nd+ child born >= 2026-09-16 proposed HK$160,000) | Pending legislation | `draft-or-announcement`（**禁止提前套用於現行計算**） | https://www.ird.gov.hk/eng/tax/policyaddress2026.htm |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds
- **Progressive Rates on Net Chargeable Income (`NCI = max(0, netIncome - totalAllowances)`, S1, S3)**:
  - First `HK$50,000`: `2%` (`HK$1,000`)
  - Next `HK$50,000` (`50,001–100,000`): `6%` (`HK$3,000`, cum. `HK$4,000`)
  - Next `HK$50,000` (`100,001–150,000`): `10%` (`HK$5,000`, cum. `HK$9,000`)
  - Next `HK$50,000` (`150,001–200,000`): `14%` (`HK$7,000`, cum. `HK$16,000`)
  - Remainder (`> HK$200,000`): `17%`
- **Two-Tiered Standard Rates on Net Income (`netIncome`, before personal allowances, S1, S3)**:
  - First `HK$5,000,000`: `15%` (`HK$750,000`)
  - Remainder (`> HK$5,000,000`): `16%`
- **Personal & Family Allowances (HK$, S1, S2, S4)**:
  | Allowance | `2025/26` | `2026/27` onwards |
  |---|---:|---:|
  | Basic Allowance | `132,000` | `145,000` |
  | Married Person's Allowance | `264,000` | `290,000` |
  | Single Parent Allowance (in addition to Basic) | `132,000` (total `264,000`) | `145,000` (total `290,000`) |
  | Child Allowance (each, 1st–9th child) | `130,000` | `140,000` |
  | Additional Newborn Child Allowance (per eligible child) | `130,000` (year of birth) | `140,000` (first 2 consecutive years; born >= `2025-04-01`) |
  | Dependent Parent / Grandparent 60+ (or disabled) | `50,000` (co-reside `+50,000`) | `55,000` (co-reside `+55,000`) |
  | Dependent Parent / Grandparent 55–59 | `25,000` (co-reside `+25,000`) | `27,500` (co-reside `+27,500`) |
- **Deductions — Maximum Limits (HK$, both years, S1, S5)**:
  - Mandatory MPF Employee Contribution: `5%`, exempt below `HK$7,100/mo`, cap `HK$1,500/mo` = **`HK$18,000/yr`** (annualized threshold proxy `HK$85,200/yr`).
  - QDAP + TVC Combined Aggregate Cap: **`HK$60,000/yr`**.
  - VHIS Certified Plan Cap: **`HK$8,000/yr`** per insured person.
- **One-Off Tax Reduction (Final Assessment Only, S1, S2)**:
  - `2025/26`: `100%`, capped at **`HK$3,000`** per case (not applicable to provisional tax).
  - `2026/27`: None enacted as of `2026-12-31` (**`HK$0`**).

### 3.2 Formula, Calculation Order & Statutory Rounding
```text
mpfDeduction = (!mpfAuto || annualIncome < 85200) ? 0 : min(18000, roundHalfUp(annualIncome * 5 / 100))
qdapTvcClaimed = min(60000, qdap + tvc)
vhisClaimed = min(vhisPersons * 8000, vhis)
totalDeductions = mpfDeduction + qdapTvcClaimed + vhisClaimed
netIncome = max(0, annualIncome - totalDeductions)

filingAllowance = status == 'married' ? A.married : (status == 'singleParent' ? A.basic + A.singleParent : A.basic)
childAllowance = children * A.child + newborn * A.newbornExtra
parentAllowance = (parents60 * A.parent60 + parents55 * A.parent55) * (coReside ? 2 : 1)
totalAllowances = filingAllowance + childAllowance + parentAllowance
netChargeableIncome = max(0, netIncome - totalAllowances)

progTax = progressiveTiers(netChargeableIncome, [50k@2%, 50k@6%, 50k@10%, 50k@14%, rest@17%], roundAt='total', HALF_UP)
stdTax = progressiveTiers(netIncome, [5M@15%, rest@16%], roundAt='total', HALF_UP)
taxBeforeReduction = min(progTax, stdTax)
winningTrack = (taxBeforeReduction == 0) ? 'zero' : (stdTax < progTax ? 'standard' : 'progressive')
reductionAmount = applyReduction ? min(taxReductionCap, taxBeforeReduction) : 0
finalTax = max(0, taxBeforeReduction - reductionAmount)
crossoverNetIncome = (17 * totalAllowances + 1800000 <= 10000000)
  ? roundHalfUp((17 * totalAllowances + 1800000) / 2)
  : 17 * totalAllowances - 3200000
```
- **Statutory Rules vs Local Conventions / Product Assumptions**:
  - **Hard Law**: Progressive bands, two-tiered standard rates, lower-of-two selection, allowance tables, QDAP+TVC shared HK$60,000 cap, VHIS HK$8,000/person cap, MPF 5% / HK$18,000 annual cap, 2025/26 HK$3,000 final tax reduction.
  - **Product Estimation Proxies (Non-Official)**: (1) MPF auto-deduction uses annualized fixed monthly salary (`annualIncome < 85,200` proxy for `< 7,100/mo`; variable monthly income and contribution holidays require monthly verification). (2) Final tax is rounded `HALF_UP` to nearest integer HKD (tax returns exclude cents). (3) Input ceiling on UI `annualIncome` is `HK$20,000,000` (valid values above slider range `HK$8,000,000` must preserve exact step without jumping back to `8,000,000` — `HK-SALARY-TAX-P1-001`).

### 3.3 Eligibility, Exceptions & Exclusions
- **Excluded / Out of Scope**: Personal Assessment joint election optimization, self-education expenses, elderly residential care expenses (HK$110,000 cap from 2026/27), home loan interest, domestic rents deduction, approved charitable donations, assisted reproductive services, disabled dependant / personal disability allowances, dependent brother/sister allowance, provisional tax schedule, and 2026 Policy Address un-enacted HK$160k 2nd+ child proposal.
- **Cross-Field Guards**: `newborn <= children` (when user raises `newborn`, auto-clamps `children >= newborn` in UI; descriptor rejects negative/non-integer/out-of-range inputs and retracts outputs). Invalid/missing numeric input must retract results rather than treating empty as `0`.

---

## 4. Independent Ground-Truth Spot Checks（6 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text independently of legacy engine execution:

1. **Case 1 (2026/27 Single, HK$345,000 net -> NCI HK$200,000 -> prog HK$16,000)**: `taxYear=2026/27, annualIncome=345000, mpfAuto=false, status=single` → `deductions=0, allowances=145000, netChargeableIncome=200000, progTax=1000+3000+5000+7000=16000, stdTax=345000*0.15=51750, reduction=0` = **`finalTax=16000, winningTrack=progressive`** (S1, S3).
2. **Case 2 (2026/27 Single, HK$500,000 net -> NCI HK$355,000 -> prog HK$42,350)**: `taxYear=2026/27, annualIncome=500000, mpfAuto=false, status=single` → `allowances=145000, netChargeableIncome=355000, progTax=16000+155000*0.17=42350, stdTax=500000*0.15=75000` = **`finalTax=42350, winningTrack=progressive`** (S1, S3).
3. **Case 3 (2026/27 Single exact basic allowance HK$145,000 -> Tax-free)**: `taxYear=2026/27, annualIncome=145000, mpfAuto=false, status=single` → `netIncome=145000, allowances=145000, netChargeableIncome=0, progTax=0, stdTax=21750` = **`finalTax=0, winningTrack=zero`** (S1, S4).
4. **Case 4 (2026/27 Two-tiered standard HK$6,000,000 net -> 5M×15% + 1M×16% = HK$910,000)**: `taxYear=2026/27, annualIncome=6000000, mpfAuto=false, status=single` → `netChargeableIncome=5855000, progTax=16000+5655000*0.17=977350, stdTax=750000+160000=910000` = **`finalTax=910000, winningTrack=standard, marginalRatePct=16`** (S1, S3).
5. **Case 5 (2026/27 Family + MPF + Trio caps, HK$1,200,000 gross)**: `taxYear=2026/27, annualIncome=1200000, mpfAuto=true, status=married, children=2, newborn=1, parents60=2, coReside=true, qdap=40000, tvc=30000, vhis=18000, vhisPersons=2` → `mpf=18000, qdapTvcClaimed=60000 (overCap=10000), vhisClaimed=16000 (overCap=2000), totalDeductions=94000, netIncome=1106000, allowances=290000+420000+220000=930000, NCI=176000, progTax=9000+26000*0.14=12640, stdTax=165900, noTrioNCI=252000, noTrioProg=16000+52000*0.17=24840` = **`finalTax=12640, trioTaxSaved=12200`** (S1, S2, S5).
6. **Case 6 (2025/26 Historical single crossover HK$2,040,000 gross w/ MPF & HK$3,000 reduction)**: `taxYear=2025/26, annualIncome=2040000, mpfAuto=true, status=single, applyReduction=true` → `mpf=18000, netIncome=2022000, allowances=132000, NCI=1890000, progTax=16000+1690000*0.17=303300, stdTax=2022000*0.15=303300, reduction=3000` = **`taxBeforeReduction=303300, reductionAmount=3000, finalTax=300300, crossoverNetIncome=2022000`** (S1, S2).

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-31` | Initial R0 baseline (2026/27 salaries tax) | `verified-enacted-in-force` | S1, S2, S3, S4, S5 | Initial backfill prepared by `codex-law-backfill`; replaced dead URL `ind_s_r.htm` (404) with PAM 61(e) PDF, Budget FAQ, GovHK rates, Allowances page, and MPFA |
| `2026-12-31` | Legacy `calc.js` hardcoded 2025/26 allowances (`OUTDATED_YEAR`) | `implementation-bug` | S1, S2, S4 | Resolved in `calculator-kit` migration by shipping dual ruleSets: `hk-salaries-tax-2026-27` (default, active) + `hk-salaries-tax-2025-26` (historical final assessment w/ HK$3k reduction & legacy parity) |
| `2026-12-31` | 2026 Policy Address proposal (HK$160k for 2nd+ child born >= 2026-09-16) | `draft-or-announcement` | S6 | Tracked only; pending legislation — NOT applied to active `2026/27` rules |
