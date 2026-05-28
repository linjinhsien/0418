# Tasks: 攀岩歷史地圖同頁顯示
**Input**: `specs/003-map-climb-history/plan.md`, `spec.md`
**Branch**: `003-map-climb-history`
**Prerequisites**: Feature 001 + 002 完成

## 任務格式：`[ID] [P?] 描述` — P = 測試/驗證任務

---

## Phase 1: 全覽地圖元件
**目的**: FR-001 — 頁面頂部顯示所有地點 marker

- [ ] T001 新建 `src/components/ClimbOverviewMap.tsx`：接受 `climbs: Climb[]`、`activeId?: string`、`onMarkerClick: (id: string) => void`；無地點資料時回傳 `null`；高度 `h-48 md:h-72`
- [ ] T002 實作座標解析：優先用 `locationId` 呼叫 Places API，fallback 用 `Place.searchByText(location)`；結果 cache 在 `useState<Record<string, {lat,lng}>>`，避免重複呼叫
- [ ] T003 實作 fit bounds：所有 marker 解析完成後用 `google.maps.LatLngBounds` 自動調整地圖視野
- [ ] T004 `activeId` marker 用不同顏色標示（藍色 pin），其餘用預設 marker

**檢查點**: 有地點資料時地圖顯示所有 marker；無資料時不渲染。

---

## Phase 2: ClimbList 整合
**目的**: FR-002 / FR-003 — 雙向互動

依賴：Phase 1 完成

- [ ] T005 修改 `src/climbs/ClimbList.tsx`：在清單頂部加入 `<ClimbOverviewMap>`，傳入 `climbs`、`activeId={expandedId}`、`onMarkerClick`
- [ ] T006 實作 marker → 清單互動：`onMarkerClick(id)` 呼叫 `setExpandedId(id)` + 用 `useRef` map 對應 DOM 節點，呼叫 `scrollIntoView({ behavior: 'smooth', block: 'center' })`
- [ ] T007 實作清單 → 地圖互動：`expandedId` 變更時，`ClimbOverviewMap` 透過 `activeId` prop 接收，內部 `useEffect` 呼叫 `map.panTo` + `map.setZoom(15)`

**檢查點**: 點擊 marker 清單捲動；展開清單紀錄地圖 pan+zoom。

---

## Phase 3: i18n + 空狀態
**目的**: 所有字串透過 t()

依賴：T001

- [ ] T008 `src/shared/i18n/zh-TW.ts`：新增 `climbList.mapTitle: '攀岩地點全覽'`、`climbList.noLocations: '尚無地點資料'`
- [ ] T009 `src/shared/i18n/en.ts`：新增 `climbList.mapTitle: 'Climb Locations'`、`climbList.noLocations: 'No location data'`

---

## Phase 4: 測試
**目的**: SC-003 — 空資料不報錯

依賴：T001–T007

- [ ] T010 [P] 新建 `src/components/__tests__/ClimbOverviewMap.test.tsx`：
  - 無地點資料 → 回傳 null（不渲染地圖）
  - 有地點資料 → 渲染地圖容器
  - `onMarkerClick` 呼叫時帶正確 id

---

## 任務依賴圖

```
T001 → T002 → T003 → T004
T001 → T005 → T006
       T005 → T007
T001 → T008
T001 → T009
T004 + T007 → T010
```

## 驗收對應

| 需求 | 任務 |
|------|------|
| FR-001 全覽地圖 | T001–T004 |
| FR-002 marker→清單 | T005–T006 |
| FR-003 清單→地圖 | T005, T007 |
| FR-004 無地點隱藏 | T001 |
| SC-001 100% marker | T002–T003 |
| SC-002 捲動<300ms | T006 |
| SC-003 不報錯 | T010 |
