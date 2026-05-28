# 實作計畫：Maps AI Enhancements

**Branch**: `002-maps-ai-enhancements` | **Date**: 2026-05-28 | **Spec**: `specs/002-maps-ai-enhancements/spec.md`

---

## 摘要

強化 Google Maps 地點搜尋的容錯機制（主要：Places API New → 備用：Felo Search），並透過 Semantic Kernel 編排器重構 AI 建議流程，實現弱點分析 → 上下文增強 → Gemini 串流輸出的完整管線。

---

## 技術背景

| 項目 | 內容 |
|------|------|
| Language | TypeScript 5.x (strict mode) |
| Framework | React 18 + Vite 5 |
| AI | `@google/generative-ai` — `gemini-2.0-flash` |
| Orchestration | Semantic Kernel (TypeScript 輕量實作) |
| Maps | `@vis.gl/react-google-maps` + Places API (New) |
| Fallback Search | Felo Search API V2 |
| Database | Firebase Firestore |
| Testing | Vitest + React Testing Library |
| Target Platform | Web (Chrome / Safari / Edge) |
| Performance Goals | 搜尋成功率 ≥ 95%；AI 建議延遲 < 500ms (體感) |

---

## 架構規則確認

- UI 層不直接呼叫 Firestore — 透過 service 層
- `shared/` 不 import 任何 feature module
- Grade 驗證只在 `src/shared/gradeUtils.ts`
- `suggestions/` 不持久化資料
- 所有 user-facing 字串透過 `t()` (react-i18next)

---

## 專案結構（本 feature 異動範圍）

```text
specs/002-maps-ai-enhancements/
├── spec.md
├── plan.md          ← 本文件
├── research.md
├── data-model.md
├── tasks.md         ← 由 speckit.tasks 產生
└── checklists/
    └── requirements.md

src/
├── components/
│   └── PlaceAutocomplete.tsx     # 修改：加入 Felo Search 備用邏輯
├── suggestions/
│   ├── SuggestionsScreen.tsx     # 修改：串流 UX 優化
│   ├── suggestionsService.ts     # 修改：整合 SkillContext 型別
│   ├── geminiClient.ts           # 修改：確保 responseMimeType JSON
│   ├── orchestrator.ts           # 修改：完整 Planner 編排流程
│   └── kernel/
│       └── skills.ts             # 修改：FetchHistorySkill + AnalyzeWeaknessSkill
└── shared/
    └── errorTypes.ts             # 修改：新增 ApiTargetBlockedMapError
```

---

## 實作階段

### Phase 0 — 研究與設計驗證（已完成）
- [x] 確認 Places API (New) 與 Felo Search 備用機制設計
- [x] 確認 Semantic Kernel 技能介面定義
- [x] 確認 `AISuggestion` 與 `SkillContext` 型別
- [x] 確認串流 + JSON 輸出策略

---

### Phase 1 — 錯誤型別與搜尋備用機制

**目標**：FR-001 / SC-001 — 搜尋成功率 ≥ 95%

#### T001 — 新增 `ApiTargetBlockedMapError` 錯誤型別
- 檔案：`src/shared/errorTypes.ts`
- 新增 `ApiTargetBlockedMapError` 至 union type
- 新增 `offline` / `no_history` SuggestionError 型別（若尚未存在）

#### T002 — PlaceAutocomplete 備用搜尋整合
- 檔案：`src/components/PlaceAutocomplete.tsx`
- 捕獲 Google Maps API 失敗（`ApiTargetBlockedMapError`）
- 自動 fallback 至 `feloSearchService.search(query)`
- 回傳格式統一為 `{ name: string; placeId?: string; lat?: number; lng?: number }`

#### T003 — Felo Search 服務封裝
- 檔案：`src/shared/feloSearchService.ts`（新建）
- 封裝 Felo Search API V2 呼叫
- 輸入：`query: string`；輸出：地點結果陣列
- 離線時（`!navigator.onLine`）直接拋出 `offline` 錯誤

---

### Phase 2 — Semantic Kernel 編排器重構

**目標**：FR-002 / SC-002 — AI 建議延遲 < 500ms (體感串流)

#### T004 — 定義 `SkillContext` 與 `AISuggestion` 型別
- 檔案：`src/suggestions/kernel/skills.ts`
- 確保 `SkillContext` 與 `AISuggestion` interface 完整實作（參照 data-model.md）

#### T005 — 實作 `FetchHistorySkill`
- 從 Firestore 載入使用者歷史攀岩紀錄
- 輸入：`userId`；輸出：`Climb[]` 注入 `SkillContext.climbs`
- 空紀錄時設定 `planType: 'beginner'`

#### T006 — 實作 `AnalyzeWeaknessSkill`
- 輸入：`SkillContext.climbs`
- 分析失敗率最高的難度區間與風格
- 輸出：`SkillContext.analysis` 字串（供 Prompt 增強使用）
- 無歷史紀錄時回傳 `no_history` 錯誤

#### T007 — 重構 `orchestrator.ts` Planner
- 依序執行：`FetchHistorySkill` → `AnalyzeWeaknessSkill` → Gemini 串流
- 將 `SkillContext` 作為 Prompt 上下文注入
- 確保 `generationConfig.responseMimeType: "application/json"`

---

### Phase 3 — 串流 UX 與 UI 整合

**目標**：FR-003 — 搜尋結果與 AI 建議流暢顯示

#### T008 — Gemini 串流輸出優化
- 檔案：`src/suggestions/geminiClient.ts`
- 使用 `generateContentStream`，chunk callback 即時更新 UI state
- 串流結束後解析 JSON，驗證每個 `AISuggestion` 的 `grade` 欄位

#### T009 — SuggestionsScreen 串流渲染
- 檔案：`src/suggestions/SuggestionsScreen.tsx`
- 串流進行中顯示 loading skeleton + 逐字顯示文字
- 串流完成後渲染結構化建議卡片
- 錯誤狀態（offline / no_history / api_error）顯示對應 i18n 訊息

---

### Phase 4 — 測試

#### T010 — 單元測試：搜尋備用機制
- 檔案：`src/components/__tests__/PlaceAutocomplete.test.tsx`
- Mock Google Maps API 失敗 → 驗證 Felo Search 被呼叫
- Mock `navigator.onLine = false` → 驗證 offline 錯誤

#### T011 — 單元測試：Semantic Kernel 技能
- 檔案：`src/suggestions/__tests__/suggestionsService.test.ts`
- 測試 `FetchHistorySkill` 空紀錄行為
- 測試 `AnalyzeWeaknessSkill` 弱點分析輸出格式

#### T012 — 整合測試：完整 AI 建議流程
- Mock Gemini API 串流回應
- 驗證 `AISuggestion[]` 型別正確性（grade 通過 `classifyGrade` 驗證）

---

## 驗收標準對應

| 需求 | 實作 | 驗證方式 |
|------|------|----------|
| FR-001 搜尋備用 | T002 + T003 | T010 單元測試 |
| FR-002 SK 編排 | T004–T007 | T011 單元測試 |
| FR-003 流暢顯示 | T008 + T009 | T012 整合測試 |
| SC-001 成功率 ≥ 95% | Felo fallback | T010 模擬 API 失敗 |
| SC-002 延遲 < 500ms | 串流 UX | T009 串流渲染 |

---

## 風險與緩解

| 風險 | 緩解策略 |
|------|----------|
| Felo Search API 金鑰未設定 | 讀取 `VITE_FELO_API_KEY`，缺少時 fallback 回傳空陣列並 console.warn |
| Gemini JSON 解析失敗 | 串流結束後用 try/catch 包裹 JSON.parse，失敗時顯示 `api_error` |
| Places API (New) 配額超限 | 捕獲 `OVER_QUERY_LIMIT` 狀態碼，觸發 fallback |
