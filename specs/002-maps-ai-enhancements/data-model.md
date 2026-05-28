# 資料模型與型別定義 (data-model.md)

此文件定義了地圖智慧增強功能（Maps AI Enhancements）在 Semantic Kernel 與 AI 回應中所使用的資料實體、核心型別與驗證規則。

---

## 核心型別定義 (Types & Interfaces)

### 1. AI 路線建議實體 (AISuggestion)
當 Gemini 模型完成建議生成後，輸出之結構化 JSON 陣列中的每個元素必須符合此結構：

```typescript
export interface AISuggestion {
  name: string;   // 建議路線/動作名稱 (例如: "抱石 V4 動態協調訓練")
  grade: string;  // 建議難度等級，必須符合 V-scale 或 YDS 規範 (例如: "V4")
  style: string;  // 攀岩風格 (例如: "dyno", "slab", "crimp")
  reason: string; // 推薦原因與具體訓練步驟描述
}
```

### 2. Semantic Kernel 技能與上下文 (Kernel Orchestration Context)
在 AI 編排器中流轉的上下文物件結構：

```typescript
export interface SkillContext {
  maxGrade?: string;  // 使用者最高能攀爬的難度
  style?: string;     // 使用者偏好的攀岩風格
  climbs?: Climb[];   // 從 Firestore 載入的使用者歷史攀岩紀錄
  analysis?: string;  // 經由 AnalyzeWeaknessSkill 產出的弱點分析結果字串
  planType?: string;  // 經由 TrainingPlanSkill 標記的訓練計畫型別
}
```

---

## 資料流與狀態轉換 (Data Flow & State Transitions)

以下為 Suggestions 功能啟動時的資料流轉狀態：

```mermaid
graph TD
    A[使用者輸入: 最高難度 & 風格] --> B[Orchestrator 根據意圖生成執行計畫]
    B --> C[執行 FetchHistorySkill]
    C -->|取得歷史紀錄| D[執行 AnalyzeWeaknessSkill]
    D -->|取得弱點分析結果| E[填入 SkillContext 上下文]
    E --> F[Gemini 3.0 Flash 串流生成]
    F -->|串流字元 chunk| G[UI 進行串流渲染]
    F -->|完成生成| H[解析 JSON 並驗證型別]
    H -->|顯示最終卡片| I[Suggestions UI 渲染完畢]
```

---

## 驗證與錯誤處理規則

### 1. 難度驗證 (Grade Validation)
*   建議產生的 `grade` 必須透過 `src/shared/gradeUtils.ts` 中的 `classifyGrade` 進行驗證，確保型別屬於 `V-scale` 或 `YDS` 系統。

### 2. API 錯誤與離線容錯機制
*   **搜尋服務降級**：若 Google Maps API 呼叫失敗，拋出 `ApiTargetBlockedMapError` 時，系統必須捕獲並自動呼叫 `feloSearchService`。
*   **離線狀態限制**：如果 `navigator.onLine` 為 `false`，服務層不應向後端或 AI 發送請求，必須直接回傳型別為 `offline` 的 `SuggestionError`。
*   **無歷史紀錄狀態**：若 `climbs` 歷史紀錄為空且意圖為 `weakness`，回傳 `no_history` 錯誤，提示使用者先去記錄一次攀岩。
