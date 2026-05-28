# Tasks: Maps AI Enhancements
**Input**: `specs/002-maps-ai-enhancements/plan.md`, `spec.md`, `research.md`, `data-model.md`
**Branch**: `002-maps-ai-enhancements`
**Prerequisites**: Feature 001 全部完成（Phase 1–6）

## 任務格式：`[ID] [P?] 描述` — P = 測試/驗證任務

---

## Phase 1: 錯誤型別與搜尋備用機制
**目的**: 實作 FR-001 — 搜尋成功率 ≥ 95%（Google Maps 失敗時自動 fallback 至 Felo Search）

- [ ] T001 修改 `src/shared/errorTypes.ts`：新增 `ApiTargetBlockedMapError`、`offline`、`no_history` 至 SuggestionError union type
- [ ] T002 新建 `src/shared/feloSearchService.ts`：封裝 Felo Search API V2，輸入 `query: string`，輸出 `{ name: string; placeId?: string; lat?: number; lng?: number }[]`；`!navigator.onLine` 時拋出 `offline` 錯誤
- [ ] T003 修改 `src/components/PlaceAutocomplete.tsx`：捕獲 Google Maps API 失敗（`ApiTargetBlockedMapError` / `OVER_QUERY_LIMIT`），自動 fallback 至 `feloSearchService.search(query)`
- [ ] T004 [P] 單元測試 `PlaceAutocomplete`：Mock Google Maps 失敗 → 驗證 Felo Search 被呼叫；Mock `navigator.onLine = false` → 驗證 offline 錯誤

**檢查點**: `npm test src/components/__tests__/PlaceAutocomplete` 全部通過。

---

## Phase 2: Semantic Kernel 編排器重構
**目的**: 實作 FR-002 — 透過 Semantic Kernel 編排 AI 建議流程

依賴：Phase 1 完成（T001 errorTypes 需先就位）

- [ ] T005 修改 `src/suggestions/kernel/skills.ts`：確保 `SkillContext` 與 `AISuggestion` interface 完整（參照 data-model.md）
- [ ] T006 實作 `FetchHistorySkill`（於 `skills.ts`）：從 Firestore 載入 `Climb[]` 注入 `SkillContext.climbs`；空紀錄時設 `planType: 'beginner'`
- [ ] T007 實作 `AnalyzeWeaknessSkill`（於 `skills.ts`）：分析失敗率最高的難度區間與風格，輸出 `SkillContext.analysis`；無歷史紀錄時回傳 `no_history` 錯誤
- [ ] T008 重構 `src/suggestions/orchestrator.ts`：Planner 依序執行 `FetchHistorySkill` → `AnalyzeWeaknessSkill` → Gemini 串流；將 `SkillContext` 注入 Prompt；確保 `generationConfig.responseMimeType: "application/json"`
- [ ] T009 [P] 單元測試 `skills.ts`：測試 `FetchHistorySkill` 空紀錄行為；測試 `AnalyzeWeaknessSkill` 輸出格式

**檢查點**: `npm test src/suggestions/__tests__/suggestionsService` 全部通過。

---

## Phase 3: 串流 UX 與 UI 整合
**目的**: 實作 FR-003 — 搜尋結果與 AI 建議流暢顯示；SC-002 延遲 < 500ms（體感）

依賴：Phase 2 完成（T008 orchestrator 需先就位）

- [ ] T010 修改 `src/suggestions/geminiClient.ts`：使用 `generateContentStream`，chunk callback 即時更新 UI state；串流結束後 JSON.parse 並驗證每個 `AISuggestion.grade` 通過 `classifyGrade`
- [ ] T011 修改 `src/suggestions/SuggestionsScreen.tsx`：串流進行中顯示 loading skeleton + 逐字渲染；完成後渲染結構化建議卡片；錯誤狀態（offline / no_history / api_error）顯示對應 `t()` i18n 訊息
- [ ] T012 更新 i18n 字串：`src/shared/i18n/zh-TW.ts` 與 `en.ts` 新增 `offline`、`no_history`、`api_error`、`searching_fallback` 等鍵值
- [ ] T013 [P] 整合測試：Mock Gemini 串流回應 → 驗證 `AISuggestion[]` 型別正確（grade 通過 `classifyGrade`）；驗證 offline 錯誤顯示正確 UI 訊息

**檢查點**: `npm test` 全部通過；`npm run dev` 可正常啟動並展示串流建議。

---

## 任務依賴圖

```
T001 → T002 → T003 → T004
T001 → T005 → T006 → T007 → T008 → T009
                              T008 → T010 → T011 → T012 → T013
```

## 驗收對應

| 需求 | 任務 |
|------|------|
| FR-001 搜尋備用 | T001–T004 |
| FR-002 SK 編排 | T005–T009 |
| FR-003 流暢顯示 | T010–T013 |
| SC-001 成功率 ≥ 95% | T003 + T004 |
| SC-002 延遲 < 500ms | T010 + T011 |
