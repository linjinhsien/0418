# 任務清單：地圖嵌入與元件重構

**分支**：`004-map-embed-refactor`
**關聯 Issues**：#41、#42
**建立日期**：2026-05-28

---

## Phase 1 — 新建 ClimbLocationMap

- [x] **T001** 新增 `src/components/ClimbLocationMap.tsx`
  - Props：`locationName: string`, `locationId?: string | null`
  - 無地點 → `return null`
  - 有 `locationId` → `q=place_id:${locationId}`
  - 只有名稱 → `q=${encodeURIComponent(locationName)}`
  - iframe src：`https://www.google.com/maps/embed/v1/place?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&q=...`
  - className：`w-full h-40 md:h-52 rounded-2xl overflow-hidden border border-white/10 mt-3`
  - 無 inline style，title 屬性用 `t('climbLocationMap.title')`

- [x] **T002** 新增 i18n 字串
  - `zh-TW.ts`：`climbLocationMap.title: '攀岩地點地圖'`
  - `en.ts`：`climbLocationMap.title: 'Climb location map'`

---

## Phase 2 — 重構 ClimbList

- [x] **T003** 修改 `src/climbs/ClimbList.tsx`
  - 移除 `import { ClimbMap } from '@/components/ClimbMap'`
  - 新增 `import { ClimbLocationMap } from '@/components/ClimbLocationMap'`
  - 展開區塊中 `<ClimbMap>` 替換為 `<ClimbLocationMap>`
  - 移除底部「在 Google 地圖中開啟」`<a>` 連結

---

## Phase 3 — 清理舊檔

- [x] **T004** 刪除 `src/components/ClimbMap.tsx`
- [x] **T005** 搜尋所有 `ClimbMap` 引用，確認無殘留 import

---

## Phase 4 — 測試

- [x] **T006** 新增 `src/components/__tests__/ClimbLocationMap.test.tsx`
  - 測試 1：有 `locationId` → iframe src 含 `place_id:`
  - 測試 2：只有 `locationName` → iframe src 含 encoded 名稱
  - 測試 3：無地點 → 不渲染（`null`）

- [x] **T007** 執行 `npm test`，確認全部通過

---

## 執行順序

```
T001 → T002 → T003 → T004 → T005 → T006 → T007
```
