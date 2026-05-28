# 技術研究報告 (research.md)

本報告針對地圖智慧增強功能（Maps AI Enhancements）進行技術評估與關鍵架構抉擇，以提供強健且優雅的 AI 地圖搜尋與建議體驗。

---

## 關鍵決策與評估

### 1. Google Maps Places API (New) 與備用機制設計
*   **選擇方案**：主要搜尋採用 **Google Maps Places API (New)** 的 `PlaceAutocompleteElement`；當遭遇網路斷線、API 請求額度超限或授權錯誤時，自動容錯切換至 **Felo Search API V2** 作為備用搜尋機制。
*   **決策原因**：
    *   Google Maps 提供最精確的全球岩館位置與經緯度資訊，是建立地理標記的首選。
    *   Places API 存在配額與網路受限的風險。整合 Felo Search 搜尋引擎，可以在 API 異常時透過搜尋網路取得當前岩館的備用資料，確保搜尋成功率高於 95% (SC-001)。
*   **替代方案評估**：
    *   *方案 B (純 Google Maps)*：無備用機制，一旦 Google 服務中斷，系統搜尋功能將完全癱瘓。
    *   *方案 C (OpenStreetMap + Photon)*：雖然開源且免費，但在台灣地區的岩館關鍵字與商業地標覆蓋率遠低於 Google Maps 與 Felo Search。

### 2. 基於 TypeScript 的 Semantic Kernel AI 任務編排
*   **選擇方案**：在前端建構一個輕量級的 **Semantic Kernel 核心編排器**，定義 `Skill`（技能）與 `Context`（上下文），並透過 `Planner` 依據使用者意圖動態編排執行計畫（執行緒）。
*   **決策原因**：
    *   原先直接由前端 UI 呼叫模型的方式容易導致資料流混亂。透過 Semantic Kernel，可以將「抓取歷史紀錄（FetchHistorySkill）」與「弱點分析（AnalyzeWeaknessSkill）」模組化為獨立技能。
    *   編排器能先執行計畫獲取分析結果，再將其作為上下文增強提示詞（Prompt Enhancement）送入 Gemini 2.0 Flash，實現精準且具脈絡的 AI 回應。
*   **替代方案評估**：
    *   *方案 B (直接快取 Prompt)*：無法動態編排任務，擴展性差，且難以抽離業務邏輯與 UI 層。

### 3. Gemini 2.0 Flash 串流回應 (Streaming UX) 與 JSON 輸出
*   **選擇方案**：使用 `@google/generative-ai` 的 `generateContentStream` 進行字元層級的串流傳輸（Chunk Callback），並配合正則運算式在串流結束後解析為結構化的 JSON 陣列。
*   **決策原因**：
    *   AI 生成完整建議可能耗時 3-5 秒，採用串流（Streaming UX）能讓使用者即時看到生成文字，將體感延遲降低至 500ms 以下 (SC-002)。
    *   在 `generationConfig` 中強制指定 `responseMimeType: "application/json"`，確保回傳之建議資料完全符合系統定義之型別結構，避免 JSON 解析錯誤。

---

## 最佳實踐與實作指南

### Google Maps API 錯誤處理機制
```typescript
async function searchGymWithFallback(query: string) {
  try {
    // 嘗試呼叫主要 Google Maps 搜尋服務
    return await googleMapsService.search(query);
  } catch (error) {
    console.warn('Google Maps API 失敗，啟動備用搜尋機制:', error);
    // 自動容錯切換至 Felo Search API
    return await feloSearchService.search(query);
  }
}
```

### Semantic Kernel 技能介面定義
```typescript
export interface Skill<TInput = any, TOutput = any> {
  name: string;
  description: string;
  run: (input: TInput) => Promise<TOutput>;
}
```
