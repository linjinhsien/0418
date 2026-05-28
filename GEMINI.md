# 攀岩夥伴應用程式開發指引 (GEMINI.md)

此檔案包含專案的開發指引、技術規格與專案狀態，專為 Gemini 3.5 Flash 助理設計。

---

## 專案憲章 (Project Constitution)

### 願景 (Vision)
使用 AI Studio (Gemini 3.0 / 3.5) 建構的攀岩伴侶應用程式，協助攀岩者追蹤路線、進度與目標。此專案為 Web 應用程式 (React)，並整合 Firebase/GCP 後端。

### 核心原則 (Core Principles)
- **AI 優先 (AI-First)**：利用 Gemini 3.5/3.0 進行智慧路線建議與進度分析。
- **現代化 Web 體驗**：使用 React 與原生 CSS 建立動態且美觀的介面。
- **資料完整性 (Data Integrity)**：準確追蹤攀岩記錄、難度與長期表現。
- **GCP 後端整合**：使用 Google Cloud Platform (GCP) / Firebase 進行資料持久化與擴展。

---

## 技術棧 (Tech Stack)

| 類別 | 技術/套件 | 版本 |
|---|---|---|
| 程式語言 | TypeScript | 5.x (嚴格模式) |
| 前端框架 | React + Vite | 18.x |
| AI 模型 | @google/generative-ai | gemini-2.0-flash (Gemini 3.0 Flash) |
| 資料庫 | Firebase Firestore | — |
| 地圖服務 | @vis.gl/react-google-maps | ^1.8.3 |
| AI 編排 | Semantic Kernel / AgentDevelopKit | — |
| 搜尋 API | Felo Search API | V2 |
| 樣式設計 | Vanilla CSS | 無行內樣式 |
| 圖表套件 | Recharts | — |
| 國際化 | react-i18next | 預設 zh-TW，en 為備用 |
| 測試框架 | Vitest + React Testing Library | — |

---

## 開發指引 (Development Guidelines)

- **環境變數**：
  - `VITE_GEMINI_API_KEY`：Gemini API 金鑰，設定於 `.env.local`（已加入 git-ignore）
  - `VITE_GOOGLE_MAPS_API_KEY`：Google Maps API 金鑰
  - `VITE_FIREBASE_API_KEY`：Firebase API 金鑰
- **AI 代理實作規範**：
  - **地理感知**：使用 **Google Maps API** 進行精確的岩館位置標記與基於距離的路線建議。
  - **任務編排**：優先使用 **Semantic Kernel** 管理複雜的目標導向任務。
  - **記憶與個性管理**：採用 **AgentDevelopKit** 標準模式。
  - **後端整合**：優先使用 **Vertex AI for Firebase** 以保護 API 金鑰，而非直接從用戶端呼叫。
  - **搜尋增強**：整合 **Felo Search** 以獲取即時的攀岩路線狀態與當地岩館新聞。
  - **結構化輸出**：在 `generationConfig` 中一律將 `responseMimeType` 設為 `"application/json"`。

---

## 專案結構與架構規範

### 目錄結構
```text
src/
├── App.tsx
├── main.tsx
├── index.css
├── components/           # 共享元件（如地圖、導覽）
├── climbs/               # 記錄與歷史清單模組
├── dashboard/            # 進度分析與圖表模組
├── suggestions/          # AI 路線建議與編排器模組
├── profile/              # 個人資料模組
└── shared/               # 共享 Firebase 連線、語系與工具
```

### 架構規則
- **分層架構**：UI 層**絕對不能**直接匯入資料層，所有資料流必須透過服務層 (Services) 或領域層 (Domain)。
- **無循環依賴**：`shared/` **絕對不能**匯入任何特定功能模組。
- **寫入權限**：`dashboard/` **絕對不能**直接寫入或修改攀岩記錄資料。
- **無狀態建議**：`suggestions/` **絕對不能**自行持久化資料，必須使用專用服務。
- **驗證邏輯**：難度驗證邏輯必須專一存存放於 `src/shared/gradeUtils.ts`。
- **後端封裝**：所有 Firestore 存取必須透過 `src/shared/firebase.ts` 抽象化。

---

## 品質標準與代碼風格 (Quality & Code Style)

- 啟用 TypeScript 嚴格模式。
- 所有使用者可見字串皆須透過 `t()` 進行國際化 (react-i18next)，禁止寫死中文或英文。
- 錯誤處理應使用具備型別的數值 (Typed values)，避免拋出原始異常。
- 專案文件與使用者介面全面採用**繁體中文 (zh-TW)**。
- 避免使用行內樣式以維持樣式表的整潔。
- 初始載入時間必須在 2 秒內。

---

## 專案最新狀態 (Project Status)

### 2026-04-18 更新
- **地圖 API 升級**：將 `PlaceAutocomplete.tsx` 從舊版的 `Autocomplete` 升級至最新的 `PlaceAutocompleteElement` (Places API New)，解決了過時警告並大幅提升視覺效果。
- **測試套件修復**：解決了 `src/suggestions/__tests__/suggestionsService.test.ts` 中的測試錯誤，目前所有 29 個測試全數成功通過。
- **技術棧清理**：清理了所有與 Expo/React Native 相關的殘餘相依性。
- **環境變數確認**：確認 API 金鑰皆已正確隔離至環境變數中。
