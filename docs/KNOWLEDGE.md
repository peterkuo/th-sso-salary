# th-sso-salary 專案知識庫

## 🎯 願景、憲法與真人原話（神聖不可動）
- 產品定位：泰國月薪制實領與社保試算工具（TH Net Salary & SSO Calc / 泰國薪資實領與社保 SSO），屬於 **(A) 類硬法規／硬格式地區限定 App**（`data-region="TH"`）。
- 設計原則：依 `webapp-kit/docs/TASTE.md` 採極簡低彩度實體工具質感、等寬數字 `tabular-nums` 不抖動、80/20 首屏 1 秒可用、手機單手按鈕 ≥ 44×44px、零外部 CDN、零上傳隱私底線。
- 雙導流與分享二分（R053）：`#moreApps` 作品主頁連結只放「？」彈窗底部；純個人試算工具的 `#share` 分享按鈕放「？」彈窗頂端，守住主頁極簡。

## 💡 給人看的技術真相與決策依據
- **泰國 SSO 上限 15,000 vs 17,500 THB 草案**：現行法定 Section 33 上限為 15,000 THB（5% ＝ 最高 750 THB/月）；為兼顧 2026 年擬議調高草案（17,500 THB ＝ 最高 875 THB/月），將標準 15,000 THB 設為預設，並於「？」彈窗內提供切換比較選項。
- **PVD 與 PND.1 預扣稅扣除模型**：PVD 員工自願提撥（0%–15%）於稅前享最高薪資 15% 且合併退休儲蓄上限 500,000 THB/年免稅；PND.1 採年化月薪減除 Section 40(1) 50% 費用（上限 100,000 THB）、個人免稅額 60,000 THB、年度 SSO 與 PVD 後套用 0%–35% 累進級距再均攤 12 期。
- **地區語系策略**：Beta 期內文 UI 提供泰文 `th` 與英文 `en`（不支援語言回退 `en`），`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明適用泰國。

## ⭐ 核心決策與踩坑解法
- **離線單檔外部連結白名單**：`offline.html` 與 `history/` 封存檔僅允許 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`），並由 `tools/verify.mjs` 精確驗證，其餘任何外部連結或計數器標籤一律阻擋。
- **#toast Top-Layer 與 Undo**：重設鈕 `#resetBtn` 提供含 Undo 的 `#toast`（`popover="manual"`），避免使用者誤按重設遺失輸入。

## 📥 近期收件區
- `2026-12-27`：由「國家特化 App 發想員（第二期）」批次產線建置首版 `v001 · Beta`，完成本機驗收與提交，待 GH 發布員統一建倉與上架。
