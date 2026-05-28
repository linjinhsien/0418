# 實作計畫：地圖嵌入與元件重構

**分支**：`004-map-embed-refactor`
**關聯 Issues**：#41、#42
**建立日期**：2026-05-28

---

## 階段概覽

```
Phase 1 → 新建 ClimbLocationMap（iframe 實作）
Phase 2 → 重構 ClimbList（移除舊地圖邏輯，改用新元件）
Phase 3 → 刪除舊 ClimbMap，更新所有 import
Phase 4 → 測試驗證
```

---

## Phase 1 — 新建 ClimbLocationMap

**目標**：以 Google Maps Embed API iframe 取代原本的 `@vis.gl/react-google-maps` 實作。

**異動檔案**：
- 新增 `src/components/ClimbLocationMap.tsx`

**邏輯**：
1. Props：`locationName: string`, `locationId?: string | null`
2. 無地點資料 → 回傳 `null`
3. 有 `locationId` → `q=place_id:${locationId}`
4. 只有 `locationName` → `q=${encodeURIComponent(locationName)}`
5. iframe src：`https://www.google.com/maps/embed/v1/place?key=${VITE_GOOGLE_MAPS_API_KEY}&...`
6. 高度：`h-40 md:h-52`，`rounded-2xl overflow-hidden border border-white/10 mt-3`

---

## Phase 2 — 重構 ClimbList

**目標**：`ClimbList` 只負責清單渲染，地圖邏輯完全交給 `ClimbLocationMap`。

**異動檔案**：
- 修改 `src/climbs/ClimbList.tsx`

**異動內容**：
1. 移除 `import { ClimbMap }` → 改為 `import { ClimbLocationMap }`
2. 展開卡片區塊中，`<ClimbMap>` 替換為 `<ClimbLocationMap>`
3. 移除底部「在 Google 地圖中開啟」連結（已由嵌入地圖取代）

---

## Phase 3 — 清理舊檔

**目標**：刪除舊 `ClimbMap`，確保無殘留引用。

**異動檔案**：
- 刪除 `src/components/ClimbMap.tsx`
- 檢查並更新所有 import（含測試檔）

---

## Phase 4 — 測試驗證

**目標**：確保重構不破壞現有功能。

**異動檔案**：
- 新增 `src/components/__tests__/ClimbLocationMap.test.tsx`
- 確認 `npm test` 全部通過

**測試案例**：
1. 有 `locationId` → iframe src 含 `place_id:`
2. 只有 `locationName` → iframe src 含 encoded 名稱
3. 無地點資料 → 回傳 `null`（不渲染）

---

## 依賴關係

```
Phase 1 → Phase 2 → Phase 3 → Phase 4
```

Phase 1 完成後才能進行 Phase 2；Phase 3 需等 Phase 2 完成後確認無引用再刪除。

---

## 風險

| 風險 | 緩解 |
|---|---|
| Embed API 需要 Maps API key 啟用 Embed 權限 | 使用現有 `VITE_GOOGLE_MAPS_API_KEY`，已啟用 Maps JavaScript API |
| iframe 在 CSP 嚴格環境可能被擋 | v1 無 CSP 設定，不影響 |
| 舊 `ClimbMap` 測試檔若存在需一併更新 | Phase 3 統一處理 |
