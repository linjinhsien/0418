# 實作計畫：攀岩歷史地圖同頁顯示

**Branch**: `003-map-climb-history` | **Date**: 2026-05-28 | **Spec**: `specs/003-map-climb-history/spec.md`

---

## 摘要

在 `ClimbList` 頁面頂部嵌入全覽地圖，顯示所有含地點資料的攀岩紀錄 marker。點擊 marker 捲動至對應清單紀錄；點擊清單紀錄地圖 pan+zoom 至對應地點。複用現有 Google Maps 設定，不新增套件。

---

## 技術背景

| 項目 | 內容 |
|------|------|
| Framework | React 18 + Vite 5 |
| Maps | `@vis.gl/react-google-maps` — `AdvancedMarker`, `Map`, `useMap` |
| 現有元件 | `ClimbMap.tsx`（單一 marker）、`ClimbList.tsx`（清單） |
| 資料來源 | `climbsService.getClimbs()` → `Climb[]`（含 `locationId`, `location`） |
| i18n | react-i18next zh-TW / en |
| 無新套件 | 複用現有依賴 |

---

## 異動範圍

```text
src/
├── components/
│   ├── ClimbMap.tsx              # 修改：支援多 marker 模式
│   └── ClimbOverviewMap.tsx      # 新建：全覽地圖元件
└── climbs/
    └── ClimbList.tsx             # 修改：頂部嵌入全覽地圖 + 雙向互動
```

---

## 實作階段

### Phase 1 — 擴充 ClimbMap 支援多 marker

**目標**：FR-001 — 全覽地圖顯示所有地點 marker

#### T001 — 新建 `ClimbOverviewMap.tsx`
- Props：`climbs: Climb[]`、`activeId?: string`、`onMarkerClick: (id: string) => void`
- 從 `climbs` 過濾出有 `locationId` 或 `location` 的紀錄
- 每筆紀錄用 `AdvancedMarker` 顯示，`activeId` 對應的 marker 用不同顏色標示
- 地圖自動 fit bounds 到所有 marker（用 `google.maps.LatLngBounds`）
- 無地點資料時回傳 `null`（不渲染）
- 高度：`h-48 md:h-72`

#### T002 — 解析地點座標
- `ClimbOverviewMap` 內部用 Places API 批次解析 `locationId` → `LatLng`
- 無 `locationId` 時用 `Place.searchByText(location)` fallback
- 解析結果 cache 在 component state，避免重複呼叫

---

### Phase 2 — ClimbList 整合全覽地圖

**目標**：FR-002 / FR-003 — 雙向互動

#### T003 — 修改 `ClimbList.tsx`
- 在清單頂部加入 `<ClimbOverviewMap climbs={climbs} activeId={expandedId} onMarkerClick={...} />`
- `onMarkerClick(id)` → `setExpandedId(id)` + 捲動至對應 DOM 節點（`ref` + `scrollIntoView`）
- 點擊清單紀錄展開時 → 通知 `ClimbOverviewMap` 更新 `activeId`（已透過 props 傳遞）

---

### Phase 3 — i18n + 空狀態

#### T004 — 新增 i18n 字串
- `zh-TW.ts` / `en.ts` 新增：
  - `climbList.mapTitle`：`'攀岩地點全覽'` / `'Climb Locations'`
  - `climbList.noLocations`：`'尚無地點資料'` / `'No location data'`

---

### Phase 4 — 測試

#### T005 — 單元測試 `ClimbOverviewMap`
- 無地點資料 → 回傳 null
- 有地點資料 → 渲染地圖容器
- `onMarkerClick` 被呼叫時帶正確 id

---

## 驗收對應

| 需求 | 任務 | 驗證 |
|------|------|------|
| FR-001 全覽地圖 | T001 + T002 | 所有有地點紀錄都有 marker |
| FR-002 marker → 清單 | T003 | 點擊 marker 清單捲動 < 300ms |
| FR-003 清單 → 地圖 | T003 | 展開紀錄地圖 pan+zoom |
| FR-004 無地點隱藏 | T001 | 無資料不渲染地圖 |
| SC-003 不報錯 | T001 + T005 | 空資料測試通過 |
