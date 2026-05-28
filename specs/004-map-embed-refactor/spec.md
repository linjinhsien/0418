# 功能規格：地圖嵌入與元件重構

**功能分支**：`004-map-embed-refactor`
**建立日期**：2026-05-28
**狀態**：Draft
**關聯 Issues**：#41、#42

---

## 背景

解決兩個相關問題：
- **Issue #41**：攀岩紀錄展開後，地圖以「跳出新頁」方式呈現，應改為卡片內嵌入地圖。
- **Issue #42**：`ClimbMap`、`ClimbOverviewMap`、`ClimbList` 命名與職責混亂，需重構釐清。

---

## 使用者故事

### US4 — 卡片內嵌地圖（Issue #41）

攀岩者展開攀岩紀錄後，想直接在卡片內看到地點地圖，不跳出新頁面。

**驗收情境**：
1. **Given** 有地點資料的攀岩紀錄，**When** 展開卡片，**Then** 卡片內顯示嵌入地圖（iframe），不跳出新頁。
2. **Given** 無地點資料的攀岩紀錄，**When** 展開卡片，**Then** 不顯示地圖區塊。
3. **Given** 手機版，**When** 展開卡片，**Then** 地圖高度為 `h-40`（160px）。
4. **Given** 桌面版，**When** 展開卡片，**Then** 地圖高度為 `h-52`（208px）。
5. **Given** 有 `locationId`，**When** 渲染地圖，**Then** 使用 `place_id` 查詢 Embed API。
6. **Given** 只有 `location` 名稱，**When** 渲染地圖，**Then** 使用地點名稱查詢 Embed API。

### US5 — 元件命名重構（Issue #42）

開發者需要語意清晰的元件命名，讓 `ClimbList` 只負責清單渲染。

**驗收情境**：
1. **Given** 重構完成，**When** 查看元件，**Then** `ClimbMap` 重命名為 `ClimbLocationMap`（單筆地點嵌入地圖）。
2. **Given** 重構完成，**When** 查看 `ClimbList`，**Then** 不包含地圖渲染邏輯，地圖透過子元件呈現。
3. **Given** 重構完成，**When** 執行測試，**Then** 所有測試通過。
4. **Given** 重構完成，**When** 查看 import 路徑，**Then** 所有引用已更新為新命名。

---

## 功能需求

| ID | 需求 |
|---|---|
| FR-041-1 | `ClimbLocationMap` 使用 Google Maps Embed API（iframe），不依賴 `@vis.gl/react-google-maps` |
| FR-041-2 | 有 `locationId` 時，iframe src 使用 `place_id:PLACE_ID` 查詢 |
| FR-041-3 | 只有 `locationName` 時，iframe src 使用地點名稱查詢 |
| FR-041-4 | 無地點資料時，`ClimbLocationMap` 回傳 `null` |
| FR-041-5 | 手機版高度 `h-40`，桌面版高度 `md:h-52` |
| FR-042-1 | `ClimbMap` 重命名為 `ClimbLocationMap` |
| FR-042-2 | `ClimbList` 移除直接地圖渲染邏輯，改用 `ClimbLocationMap` 子元件 |
| FR-042-3 | 所有 import 路徑更新 |
| FR-042-4 | 舊 `ClimbMap` 檔案刪除 |

---

## 技術方向

### ClimbLocationMap（新實作）

使用純 HTML iframe，不依賴 Maps JS SDK：

```
有 locationId：
  https://www.google.com/maps/embed/v1/place?key=KEY&q=place_id:PLACE_ID

只有 locationName：
  https://www.google.com/maps/embed/v1/place?key=KEY&q=地點名稱
```

環境變數：`VITE_GOOGLE_MAPS_API_KEY`

### 元件職責對照

| 元件 | 職責 |
|---|---|
| `ClimbLocationMap` | 單筆攀岩紀錄的地點嵌入地圖（卡片內用） |
| `ClimbOverviewMap` | 全覽地圖（清單頂部，顯示所有地點） |
| `ClimbList` | 攀岩歷史清單渲染，地圖透過子元件解耦 |

---

## 非功能需求

- 無 inline style（SC-006）
- 所有使用者可見字串透過 `t()` 國際化
- 不影響現有 `ClimbOverviewMap` 功能

---

## 範圍外

- `ClimbOverviewMap` 不在本次重構範圍（保持現狀）
- Firebase / Firestore 資料結構不變
