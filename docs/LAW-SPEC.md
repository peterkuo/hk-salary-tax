# LAW-SPEC: Hong Kong Salaries Tax 2026/27 (`hk-salary-tax`)

## 1. Metadata & Effective Window
- **App Slug**: `hk-salary-tax`
- **Jurisdiction**: Hong Kong SAR (HK)
- **Statute / Scheme**: Inland Revenue Ordinance (Cap. 112) — 2026/27 Salaries Tax Progressive Rates, Increased Personal Allowances (Basic HK$145,000), & Two-Tiered Standard Rate (15% / 16%)
- **Active Law Window**: `2026-04-01` to `2027-03-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: HKD (HK$); tax rounded to nearest integer HKD.
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Inland Revenue Department (IRD Hong Kong) | Salaries Tax Rates & Personal Allowances (2026/27 Year of Assessment) | https://www.ird.gov.hk/eng/tax/ind_s_r.htm |
| S2 | GovHK | Tax Rates of Salaries Tax & Personal Assessment (Two-Tiered Standard Rate 15% / 16%) | https://www.gov.hk/en/residents/taxes/taxfiling/taxrates/salariesrates.htm |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `netIncomeHkd` | number | `>= 0` | `500000` | Annual assessable income minus allowable deductions (MPF, charitable donations, home loan interest, etc.), before personal allowances. |
| `allowanceHkd` | number | `>= 0` | `145000` | Total applicable 2026/27 personal allowances (Basic `HK$145,000`, Married `HK$290,000`, Single Parent `HK$145,000`, Child `HK$140,000`, Dependent Parent 60+ `HK$55,000`). |

### 3.2 Core Statutory Constants (2026/27)
1. **Progressive Rates on Net Chargeable Income (`NCI = max(0, netIncome - allowance)`, S1)**:
   - First `HK$50,000`: `2%`; Next `HK$50,000`: `6%`; Next `HK$50,000`: `10%`; Next `HK$50,000`: `14%`; Remainder (`> HK$200,000`): `17%`.
2. **Two-Tiered Standard Rate on Net Income (`netIncome`, S1, S2)**:
   - First `HK$5,000,000`: **`15%`**; Remainder above `HK$5,000,000`: **`16%`**.
3. **Lower-of-Two Rule**: `taxPayable = min(progTax, stdTax)`.
4. **2026/27 Increased Allowances** (S1): Basic **`HK$145,000`** (increased from HK$132,000), Married **`HK$290,000`**, Single Parent **`HK$145,000`**, Child **`HK$140,000`**, Dependent Parent 60+ **`HK$55,000`** (55–59: `HK$27,500`).

### 3.3 Exact Calculation Algorithm
```text
nci = max(0, netIncomeHkd - allowanceHkd)
progTax = round0(min(nci,50000)*0.02 + max(0,min(nci,100000)-50000)*0.06 + max(0,min(nci,150000)-100000)*0.10 + max(0,min(nci,200000)-150000)*0.14 + max(0,nci-200000)*0.17)
stdTax = round0(min(netIncomeHkd,5000000)*0.15 + max(0,netIncomeHkd-5000000)*0.16)
taxPayable = min(progTax, stdTax)
method = (progTax <= stdTax) ? 'progressive' : 'standard'
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Single HK$345,000 net -> NCI HK$200,000 -> prog HK$16,000)**: `netIncomeHkd=345000, allowanceHkd=145000, nci=200000, progTax=16000, stdTax=51750, taxPayable=16000, method=progressive` (S1).
2. **Case 2 (Single HK$500,000 net -> NCI HK$355,000 -> prog HK$42,350)**: `netIncomeHkd=500000, allowanceHkd=145000, nci=355000, progTax=42350, stdTax=75000, taxPayable=42350, method=progressive` (S1).
3. **Case 3 (Single HK$145,000 exact 2026/27 basic allowance -> HK$0)**: `netIncomeHkd=145000, allowanceHkd=145000, nci=0, progTax=0, stdTax=21750, taxPayable=0, method=progressive` (S1).
4. **Case 4 (High earner HK$3,000,000 -> standard 15% HK$450,000 wins)**: `netIncomeHkd=3000000, allowanceHkd=145000, nci=2855000, progTax=467350, stdTax=450000, taxPayable=450000, method=standard` (S2).
5. **Case 5 (Two-tiered standard HK$6,000,000 -> 5M×15% + 1M×16% = HK$910,000)**: `netIncomeHkd=6000000, allowanceHkd=145000, nci=5855000, progTax=977350, stdTax=910000, taxPayable=910000, method=standard` (S2).

## 5. Uncertainties & Open Questions
- **Runtime Audit Finding (`OUTDATED_YEAR`)**: `calc.js:4-32` (`IRD_2025_26`) hardcodes 2025/26 personal allowances (`single: 132000`, `married: 264000`, `singleParent: 132000`, `child: 130000`, `parent60: 50000`, `parent55: 25000`) instead of 2026/27 statutory allowances (`145000`, `290000`, `145000`, `140000`, `55000`, `27500`). Progressive bands and 15%/16% two-tiered standard rate match.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026/27 HK IRD Salaries Tax progressive bands, increased HK$145,000 basic allowance, and 15%/16% two-tiered standard rate across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b2 | `implementation-bug` | Read-only audit vs `calc.js`: bands and two-tiered standard rate match, but allowances are hardcoded to 2025/26 (`132k`/`264k`/`130k`/`50k` instead of 2026/27 `145k`/`290k`/`140k`/`55k`; `OUTDATED_YEAR`). | S1, S2 |
