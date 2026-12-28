# th-sso-salary 接手紀錄

## 專案定位與地區標記
- **產品名稱**：泰國薪資實領與社保 SSO（TH Net Salary & SSO Calc）
- **Slug / Repo**：`th-sso-salary` / `peterkuo/th-sso-salary`（待 GH 發布員建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`TH`**（Thailand，公開清單 `webApps` 投遞標記為 `data-region="TH"`）。
- **語系政策（Beta 期）**：依產線規格與 `webapp-kit/languages.md`，產品內文 UI 目前提供 `th` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明適用泰國（TH）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 雙導流與分享設計（R053）
- **作品主頁連結（`#moreApps`）**：固定指向 `https://peterkuo.github.io/webApps/`（`target="_blank" rel="noopener noreferrer"`，無參數），僅放於「？」說明彈窗底部（`#feedback` 旁），主頁不放置。
- **分享按鈕（`#share`）**：本工具屬純個人薪資試算工具，依 R053 放「？」說明彈窗頂端，守住主頁極簡。
- **離線單檔白名單**：`offline.html` 僅保留 `#moreApps` 與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`），並由 `tools/verify.mjs` 精確驗證。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示（`icons/app-180.png`、`icons/app-192.png`、`icons/app-512.png`）。
- 執行 `node tools/prepare-preview.mjs` 確認 `v001` 並建置零 CDN 單檔 `offline.html`。

## 本機預覽、測試與共用閘門指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs th-sso-salary --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs th-sso-salary
```

## GitHub 儲存庫、Pages 與發布解耦狀態
- **本機狀態**：已完成 `git init -b main` 與乾淨本機提交（`v001 · Beta`），已透過 `catalog.mjs --add th-sso-salary "TH Net Salary & SSO Calc"` 登記至 Local 清單。
- **GH 發布狀態**：**待 GH 發布員統一建倉、推送 `main`、啟用 Pages（`https://peterkuo.github.io/th-sso-salary/`）與投遞 `directory-queue`**（標註 `data-region="TH"` 與 `Beta` 標籤）。本開發對話嚴守單線發布解耦規範，未執行 `gh repo create` 或 `git push`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180 / 192 / 512px PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 泰國 SSO 1,650 下限／15k 與 17.5k 上限、PVD 15% 與 500k 年限、PND.1 0%–35% 累進級距邊界驗證、`(A)` 類 `th`+`en` 語系回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs th-sso-salary --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs th-sso-salary`：PASS（5/5 gates，於 `concurrency-gate` 保護下完成）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` en / `390x844` th、`file://offline.html`、薪資快選與 PVD 切換、Reset + Undo、`?` 彈窗 SSO 17,500 草案切換）：ALL PASS（0 溢位、0 遮擋、22 個可見控件按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均清楚標示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026 泰國官方常數）：
  - **Social Security Fund (SSO Section 33)**：員工與雇主各 5%，投保薪資下限 1,650 THB、現行標準上限 15,000 THB（最高 750 THB/月；「？」彈窗另提供 2026 年擬議調高 17,500 THB / 875 THB 草案比較選項）。
  - **Provident Fund (PVD)**：員工自願提撥 0%–15%，稅前扣抵上限為年薪 15% 且合計退休儲蓄上限 500,000 THB/年（含 10,000 THB 免稅所得與超額減免規定）。
  - **PND.1（ภ.ง.ด.1）每月預扣所得稅**：Section 40(1) 年化薪資扣除 50% 費用（上限 100,000 THB/年）、個人免稅額 60,000 THB/年、年度 SSO、年度 PVD 與額外減免額後，依 0%–35%（150k / 300k / 500k / 750k / 1M / 2M / 5M）累進稅率計算並均攤 12 個月。

## 已知限制與下一步
- 待機緣由 **GH 發布員** 接手建倉 `peterkuo/th-sso-salary`、推送 `main`、啟用 Pages 並投遞 `directory-queue`（帶 `data-region="TH"`）。
- 日後轉正（移除 `Beta`）前，須依 `languages.md` 與 `PERSONA-QA.md` 補齊全 18 語系 UI 與 5 角色黑盒假人驗貨及實機 Safari / Chrome 安裝測試。

- 2026-12-27 (v001): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## 2026-12-28 · v001 Beta · TH 首發前修繕（待獨立複驗與 GH 發布員）

- 修正 gross 滑桿截斷與鍵盤步進。輸入 200000、201000、300000，左右鍵一次應只移動 1000 並回原值。 泰國 SSO 2026 年起預設採月薪基數上限 17,500、最高 875 泰銖。保留舊選項與已儲存選擇並標年。
- 語言選單移至說明，修正手機安全區、欄寬與桌機配置。年度資料見 calc.js 的 LAW_META，依 UTC+7 判斷複查日期，到期顯示黃條並保留試算。
- verify 與 regression 共 22 項通過，嚴格 lint 0 錯誤 0 警告，smoke 8/8。Edge 桌機 1280×800、手機 390×844 模擬與操作截圖評審 2.1 得 94/100，零 P0／P1。R203 見下。
- R105、R110、R099、R053、R203 通過。點一次預設薪資即算，其他扣除額失焦與試算值同步。P2 說明內年度切換可再提示。
- 保留原始 docs/REVIEW.md 作為早期設計紀錄。維持雙語 Beta、公開名稱 18 語，僅本機交付，待同一提交獨立通過後由 GH 發布員處理。
