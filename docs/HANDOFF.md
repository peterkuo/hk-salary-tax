# hk-salary-tax 接手紀錄

## 專案定位與地區標記
- **產品名稱**：香港薪俸稅雙軌與扣稅三寶（HK Salaries Tax & Deductions）
- **Slug / 資料夾**：`hk-salary-tax`（`C:\projects\webApp\hk-salary-tax`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`HK`**（公開清單 `webApps` 標記 `data-region="HK"`）。
- **語系政策**：Beta 期產品內文 UI 提供繁體中文（`zh-TW`，自動匹配 `zh-HK`/`zh-MO`/`zh-Hant`）與英文（`en`），其餘首選語系回退 `en`；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明香港地區。
- **目前版本**：**`v001 · Beta`**（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示（180 / 192 / 512 px），執行 `node tools/prepare-preview.mjs` 確認 `v001` 並建置零 CDN 單檔 `offline.html`。
- `offline.html` 保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單外部連結，含完整 MIT License；`#share` 依 R053 置於「？」說明彈窗頂端。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs hk-salary-tax --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs hk-salary-tax
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：已完成本機獨立 Git 初始化（`main` 分支）與首版乾淨提交（`git status --porcelain` 為空），並已登記 Local 測試清單（`catalog.mjs --add`）。
- **待辦事項**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 GH 單線發布解耦規範，本對話未執行 `gh repo create` 或 `git push`）。
- **預期公開網址**：`https://peterkuo.github.io/hk-salary-tax/`（Public Repo `peterkuo/hk-salary-tax`，Pages `main` `/` 根目錄部署）。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（涵蓋 2025/26 累進稅階 2%–17%、兩級制標準稅率 15%/16% HK$5M 門檻與交叉點、MPF 上限 HK$18k、QDAP+TVC 共用 HK$60k 上限、VHIS 每人 HK$8k 上限、家庭免稅額、2025/26 HK$3k 寬減、`(A)` 類 `[zh-TW, en]` 語系與 `zh-HK`/`zh-CN` 回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs hk-salary-tax --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs hk-salary-tax --no-slot`（於 `concurrency-gate.mjs` 槽位保護下執行）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`zh-TW`/`en`、`file://offline.html`、HK$6M 兩級標準稅率、扣稅三寶超額警示、Reset+Undo、「？」彈窗 `#share` 與 `#moreApps` 檢查）：PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px、0 `console.error`/`pageerror`）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據（香港稅務局 IRD 2025/26 課稅年度）：累進稅率 2% / 6% / 10% / 14% / 17%（首四個 HK$50,000 階梯）；兩級制標準稅率（首 HK$5,000,000 入息淨額 15%，餘額 16%）；基本免稅額 HK$132,000、已婚 HK$264,000、單親額外 HK$132,000、子女 HK$130,000（出生年度額外 +HK$130,000）、供養 60 歲+ 父母 HK$50,000 / 55–59 歲 HK$25,000（全年同住加倍）；強制強積金扣除上限 HK$18,000；扣稅三寶（QDAP + TVC 共用 HK$60,000 上限；VHIS 每名受保人 HK$8,000 上限）；2025/26 年度 100% 稅款寬減上限 HK$3,000。

## 已知限制與下一步
- 暫未納入個人進修開支、居所貸款利息、住宅租金扣除或長者住宿照顧開支等進階扣除項目；轉正（移除 `Beta`）前可補齊 18 語系 UI（或確認豁免）、5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T20:59:35.945Z
- **GitHub 儲存庫**：https://github.com/peterkuo/hk-salary-tax（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/hk-salary-tax/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs hk-salary-tax --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
