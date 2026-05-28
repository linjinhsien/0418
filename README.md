# 攀岩夥伴應用程式 (Climber App)
<img width="1602" height="625" alt="image" src="https://github.com/user-attachments/assets/cdde20f6-fb0f-458b-a1c4-c22c0c98f5aa" />
<img width="1566" height="905" alt="image" src="https://github.com/user-attachments/assets/4fae9f23-0e10-493d-a3a3-dedbdffa5b31" />
<img width="1860" height="841" alt="image" src="https://github.com/user-attachments/assets/36e5e34f-4e1b-4004-a60a-a7ebee7be93f" />
<img width="1791" height="944" alt="image" src="https://github.com/user-attachments/assets/c432297e-cdfa-434d-b272-276d1f76e70e" />


<img width="1584" height="877" alt="image" src="https://github.com/user-attachments/assets/a5aa9109-1fb1-4f90-b2b8-906804974f23" />


> AI-powered climbing companion — log routes, track progress, and get Gemini-powered suggestions.

**Branch**: `main` | **Started**: 2026-04-14 | **Last updated**: 2026-05-28

---


## Overview

A React web app that helps climbers:
- **Log climbs** — route name, grade, date, location, result, notes
- **Track progress** — grade trend charts and success rate dashboard
- **Get AI suggestions** — Gemini 3.0 Flash generates personalized route recommendations
- **Map integration** — Google Maps Places API for gym location tagging

Data is persisted in **Firebase Firestore** (project: `solar-curve-490711-p4`).

---
02-06  branch 是kiro-cli 用speckit 生的 但是有一些動作他漏掉了 。後來用程式補回去。
中間有用 kiro 的ide 重新設計一次，在.kiro 裡面的 spec ,後來 npm run dev run 不起來 有用anti-gravity 改成用vite, 規格過多導致容易產生混亂，所以有清洗一次。 api key 來自不同專案或其他 易生混亂。 所以後來地圖的有enable Map JavaScript API places API new 跟 cloud firestore API vertex API 等。主要用google cloudshell 跑 我有裝 kiro-cli在它裡面。第一個月送500點，主要是sonnet-4.5。
felo-search skill 配置在全域 gemini cli的skill 但是 api-key 配置在 local .env  ，我有用felo-search 去搜尋再叫gemini 改。
<img width="1863" height="722" alt="image" src="https://github.com/user-attachments/assets/f41280ac-936f-4d01-917a-fbacaecfdfa7" />
<img width="854" height="1917" alt="image" src="https://github.com/user-attachments/assets/d10a3821-4e5a-4132-85f7-a9ed7022b6c7" />

##
1. 執行摘要 (Executive Summary)
本次任務旨在透過技術手段查詢「長榮海運模擬機」的相關資訊。過程中排除了 API 認證環境設定障礙，並成功利用 Felo Search 獲取長榮海運在船舶模擬訓練系統上的技術應用與產學合作概況。

2. 6W2H 分析
What (做什麼)：使用 Felo Search 搜尋並整理「長榮海運模擬機」相關資訊。
Why (為什麼)：了解長榮海運在航海人員培訓與模擬系統的技術布局。
Who (誰做)：使用者 (操作執行)、Gemini (AI 輔助工具)。
How (怎麼做)：透過 Cloud Shell 執行 felo-search 指令，並處理 API 環境變數設定。
When (何時)：2026年4月18日。
Where (在哪裡)：Cloud Shell 環境。

3. 重點整理 (Key Highlights)
長榮海運模擬機系統具備以下關鍵特色與目標：

全功能操船模擬機：

符合 DNV A 級標準，具備 360 度環場影像與立體音效。
配備雷達與自動測繪 (ARPA)、電子海圖 (ECDIS)，模擬多種航行條件與船舶環境，提升人員技術與團隊合作。
全功能輪機模擬機：
具備複雜引擎操作設計，可訓練學員執行系統操作、異常判斷與故障排除。
創新技術與產學合作：
與三星重工 (Samsung HI) 合作開發新型模擬器，針對雙燃料甲醇動力船進行訓練。
與 WinGD 合作，將虛擬實境 (VR) 技術導入，提升模擬真實感。
提供模擬規格給多所海事院校（如海大、高科大等），致力培育專業航運人才。

訓練目的：

核心目標為提升航行安全意識、增強學員面對突發事件的壓力處理能力。
4. URL 一覽
長榮海運訓練中心設備介紹：
https://www.evergreen-marine.com/emc/trainingcenter/jsp/EMC_TrainingCenterIntro.jsp?lang=zh-tw

長榮與三星重工開發甲醇動力模擬器：
https://container-news.com/evergreen-and-samsung-hi-develop-training-simulator-for-methanol-powered-ships/

長榮海運與 WinGD 攜手建置海事模擬教學設施：
https://tw.news.yahoo.com/wingd-%E6%94%9C%E6%89%8B%E9%95%B7%E6%A6%AE%E6%B5%B7%E9%81%8B-%E5%BB%BA%E7%BD%AE%E6%98%A0%E5%83%8F%E6%8A%80%E8%A1%93%E6%B5%B7%E4%BA%8B%E6%A8%A1%E6%93%AC%E6%95%99%E5%AD%B8%E8%A8%AD%E6%96%BD-114321084.html
##
## Tech Stack

| Category | Technology |
|---|---|
| Language | TypeScript 5.x (strict mode) |
| Framework | React 18 + Vite 5 |
| AI | `@google/generative-ai` — Gemini 3.0 Flash (`gemini-2.5-flash-lite`) |
| AI Orchestration | Semantic Kernel + AgentDevelopKit |
| Database | Firebase Firestore |
| Maps | `@vis.gl/react-google-maps` + Places API (New) |
| Charts | Recharts |
| i18n | react-i18next (zh-TW default, en fallback) |
| Animations | framer-motion |
| Testing | Vitest + React Testing Library + fast-check |

---

## Project Structure

```
src/
├── App.tsx
├── main.tsx
├── index.css
├── components/
│   ├── ClimbMap.tsx          # Google Maps visualization
│   ├── Layout.tsx
│   ├── Navigation.tsx        # Tab navigation
│   └── PlaceAutocomplete.tsx # Gym location search
├── climbs/
│   ├── ClimbForm.tsx         # Log a climb form
│   ├── ClimbList.tsx         # Climb history list
│   ├── climbsService.ts      # Business logic + validation
│   ├── climbsRepository.ts   # Firestore CRUD
│   └── types.ts              # Climb / ClimbInput interfaces
├── dashboard/
│   ├── Dashboard.tsx         # LineChart + PieChart (Recharts)
│   └── statsAggregator.ts    # Pure stats computation
├── suggestions/
│   ├── SuggestionsScreen.tsx # AI suggestion UI + streaming
│   ├── suggestionsService.ts # Context builder + error handling
│   ├── geminiClient.ts       # Gemini SDK wrapper
│   ├── orchestrator.ts       # Semantic Kernel orchestrator
│   └── kernel/skills.ts
├── profile/
│   ├── ProfileScreen.tsx
│   └── profileRepository.ts  # user_profile/singleton in Firestore
└── shared/
    ├── firebase.ts            # Firebase app init
    ├── db.ts                  # FirestoreDB abstraction
    ├── gradeUtils.ts          # V-scale / YDS validation
    ├── errorTypes.ts
    └── i18n/                  # zh-TW + en translations
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- A Firebase project with Firestore enabled
- A Gemini API key from [aistudio.google.com](https://aistudio.google.com)
- A Google Maps API key with Places API (New) enabled

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.local.example .env.local
# Then edit .env.local:
```

```env
VITE_GEMINI_API_KEY=your_gemini_key_here
VITE_GOOGLE_MAPS_API_KEY=your_maps_key_here
```

### Run

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Build

```bash
npm run build
```

### Test

```bash
npm test          # run once
npm run test:watch  # watch mode
```

All 27+ unit tests should pass.

---

## Features

### US1 — Log a Climb (P1)
- Form with route name, grade (V-scale / YDS), date, location, result (sent/attempt), notes
- Required field validation with error messages
- Saves to Firestore, appears in history list sorted by date descending

### US2 — Progress Dashboard (P2)
- Grade trend LineChart over time
- Success rate PieChart per grade
- Empty state when no climbs logged

### US3 — AI Route Suggestions (P3)
- Input: max grade + preferred style (bouldering / sport / trad)
- Gemini 3.0 Flash returns 3+ route recommendations with reasoning
- Streaming UX — suggestions appear word by word
- Retry button on API failure
- Graceful offline error handling

### Maps
- Google Maps visualization of logged climb locations
- PlaceAutocomplete for gym search with fallback
- `locationId` persisted to Firestore

---

## Architecture Rules

- UI layer must NOT import from data layer directly — all data flows through services
- `shared/` must NOT import from any feature module
- Grade validation lives exclusively in `src/shared/gradeUtils.ts`
- All Firestore access via `src/shared/firebase.ts`
- All user-facing strings via `t()` from react-i18next — no hardcoded strings
- No inline styles

---

## Speckit Workflow

This project uses [speckit](https://github.com/speckit) for AI-assisted spec and implementation.

| Command | Description |
|---|---|
| `speckit.specify` | Create or update the feature spec |
| `speckit.plan` | Generate implementation plan |
| `speckit.tasks` | Generate dependency-ordered task list |
| `speckit.implement` | Execute tasks |
| `speckit.analyze` | Cross-artifact consistency check |
| `speckit.checklist` | Requirements quality checklist |
| `speckit.daily-report` | Generate daily progress report |

Spec source of truth: `specs/001-climber-app/`

---

## Development History

| Date | Milestone |
|---|---|
| 2026-04-14 | Project init, speckit setup, Climber spec created; explored folder structure; fixed git push issues |
| 2026-04-15 | Spec refined with #zhtw rules, PRs #1/#3/#4/#5 merged; Vertex AI / Gemini auth configured; API key replaced |
| 2026-04-16 | tasks.md and plan.md established; kiro prompts added; merged to main; listed all agents; shared login data setup |
| 2026-04-17 | Full migration Expo → React Web + Vite; Phase 1–6 all complete; Firebase, Gemini, Maps integrated; 27 tests passing; fixed `npm run dev`; killed stale servers; renamed codex → `.coder`; speckit.implement ran; Issues #2/#3/#4 fixed |
| 2026-04-18 | Places API (New) upgrade, Semantic Kernel orchestrator, streaming UX, locationId persistence; Playwright installed; new branch created; daily reports generated |
| 2026-05-28 | 002-maps-ai-enhancements: Felo Search fallback, Gemini 2.5 Flash upgrade, SK orchestrator; 003-map-climb-history: ClimbOverviewMap, bidirectional interaction; 004-map-embed-refactor: ClimbLocationMap iframe embed, ClimbMap removed, ClimbList decoupled; issues #41 #42 closed; merged to main; daily report generated |

### Speckit Command Execution Log

所有 speckit 指令執行記錄（跨 Gemini CLI + Kiro CLI）：

| Date (UTC+8) | Agent | Command | 說明 |
|---|---|---|---|
| 04-14 | kiro | `speckit.specify` | 初始化 climber-app spec、plan、frontend prototype |
| 04-14 | kiro | `speckit.specify` | 精簡 spec/plan，套用 #zhtw 規範，確定技術棧 |
| 04-15 | kiro | `speckit.specify` | Spec 完整性精煉（PR #4、#5） |
| 04-16 | gemini | `speckit.specify` | `specify agent gemini` — Gemini agent 規格制定 |
| 04-16 | kiro | `speckit.plan` | 新增 speckit.plan 文件 |
| 04-17 | gemini | `speckit.analyze` | 規格分析報告（spec/plan/tasks 一致性檢查） |
| 04-17 | gemini | `speckit.tasks` | 重新生成符合 Vite + React + Firestore 架構的 tasks.md |
| 04-17 | gemini | `speckit.implement` | Phase 2 基礎建設（gradeUtils、firebase、db、i18n） |
| 04-17 | gemini | `speckit.implement` | T002 安裝核心相依套件（felo-search config） |
| 04-17 | gemini | `speckit.taskstoissues` | AI 功能按鈕、Google Maps、搜尋 → Issues #2/#3/#4 |
| 04-17 | kiro | `speckit.implement` | Phase 1–6 全部執行完成 |
| 04-18 | gemini | `speckit.specify` | Places API (New) 升級，建立 fix branch + merge |
| 04-18 | kiro | `speckit.checklist` | Run 2 需求品質檢查清單（CHK001–CHK026） |
| 04-18 | kiro | `speckit.analyze` | 跨 spec/plan/tasks 一致性分析（A1–A10） |
| 05-28 | gemini | `speckit.specify` | 002-maps-ai-enhancements 規格制定 |
| 05-28 | gemini | `speckit.plan` | 002-maps-ai-enhancements 計畫制定 |
| 05-28 | gemini | `speckit.tasks` | 002-maps-ai-enhancements 任務清單生成 |
| 05-28 | gemini | `speckit.implement` | 002-maps-ai-enhancements T001–T013 實作 |
| 05-28 | gemini | `speckit.specify` | 003-map-climb-history 規格制定 |
| 05-28 | gemini | `speckit.plan` | 003-map-climb-history 計畫制定 |
| 05-28 | gemini | `speckit.tasks` | 003-map-climb-history 任務清單生成 |
| 05-28 | gemini | `speckit.implement` | 003-map-climb-history T001–T010 實作 |
| 05-28 | gemini | `speckit.specify` | 004-map-embed-refactor 規格、計畫與任務制定 |
| 05-28 | gemini | `speckit.daily-report` | 生成 2026-05-28 每日進度報告 |

### Unified Activity Log (Git + Gemini CLI + Kiro CLI — UTC+8)

| Time (UTC+8) | Source | Activity |
|---|---|---|
| 04-14 00:41 | git | Initial commit |
| 04-14 01:05 | git | Add specify init and tool folders |
| 04-14 01:07 | git | specify init for geminicli, codex, cursor, kiro-cli |
| 04-14 01:25 | git | Add Climber spec with speckit (kiro-cli) |
| 04-14 01:34 | git | Regenerate Climber spec.md using speckit template |
| 04-14 01:37 | git | Add visible docs folder with spec and constitution |
| 04-14 01:55 | git | speckit: init climber-app spec, plan, and frontend prototype |
| 04-14 02:31 | git | Address Codex review feedback on contrast and inline styles |
| 04-14 02:37 | git | chore: record repo cleanup and init tasks.md [M-001] |
| 04-14 02:43 | git | chore: remove redundant nested 0418 repo |
| 04-14 02:50 | git | security: move API key to global env, clear project .env |
| 04-14 03:06 | git | plan: expand tech stack — Vite, Zustand, React Router, Chart.js |
| 04-14 03:09 | git | docs: add #zhtw Taiwan terminology rules to constitution |
| 04-14 03:16 | git | speckit(specify): 精簡 spec/plan，套用 #zhtw 規範 |
| 04-14 03:29 | git | fix(spec): 移除重複驗收情境標題，清除行銷式 AI 字樣 |
| 04-14 | kiro | What is folder 0418 function |
| 04-14 | kiro | Why I cannot push git to remote |
| 04-14 | gemini | `update` — initial project setup |
| 04-15 10:06 | git | Merge PR #1, #3, #4, #5 — spec completeness, API key removal |
| 04-15 22:00 | git | docs: restore Chinese spec docs and align speckit versioning |
| 04-15 | kiro | Gemini already has Vertex AI setup |
| 04-15 | kiro | Release storage / change auth Gemini |
| 04-15 | kiro | Replace API key (nanobanana) |
| 04-16 05:30 | git | Merge remote-tracking branch origin/001-climber-app |
| 04-16 07:34 | git | add kiro prompts from speckit (×2) |
| 04-16 07:49 | git | add specskit .plan |
| 04-16 07:55 | git | add task |
| 04-16 | kiro | Git merge to main |
| 04-16 | kiro | List all agents |
| 04-16 | kiro | Use same login data across agents |
| 04-16 | gemini | `specify agent gemini` — Gemini agent specification |
| 04-17 08:12 | git | landingpage ok; add data; add 說明; update layout |
| 04-17 09:32 | git | add daily-report skill |
| 04-17 09:34 | git | docs: add daily report for 2026-04-17 |
| 04-17 10:33 | git | feat: integrate Firebase Firestore for cross-project data sharing |
| 04-17 10:36 | git | docs: add specification analysis report |
| 04-17 10:42 | git | chore: update tasks and plan to vite/firestore architecture |
| 04-17 10:43 | git | feat: complete foundational utils, types, and i18n (Phase 2) |
| 04-17 10:45 | git | feat: implement web-based climb logging with Firestore (Phase 3) |
| 04-17 11:19 | git | docs: update AGENTS.md, data-model.md, research.md, spec.md |
| 04-17 11:38 | git | fix: gradeUtils export + climbsService — all 27 tests pass |
| 04-17 11:40 | git | merge: resolve spec issues, fix tests (005) |
| 04-17 11:49 | git | feat: rewrite RN screens to React Web + tab navigation (006) |
| 04-17 | kiro | npm run dev fix |
| 04-17 | kiro | rename codex folder to `.coder` |
| 04-17 | kiro | speckit.implement — Phase 1–6 |
| 04-17 | gemini | Git status; delete untracked branch; git pull/push; run daily-report |
| 04-17 20:31 | git | Merge PR #40 — 001-climber-app |
| 04-17 20:32 | git | Delete codex and cursor directories |
| 04-17 23:20 | git | task(T002–T003): install core + dev dependencies |
| 04-17 23:21 | git | docs: mark Phase 1 tasks as completed |
| 04-17 23:22 | git | task(Phase2–6): all phases verified and completed |
| 04-17 23:31 | git | task(T007): configure Firebase apiKey via env variable |
| 04-17 23:40 | git | task(T007): deploy Firestore security rules via CLI |
| 04-17 23:45 | git | feat: update AGENTS.md with Semantic Kernel and AgentDevelopKit |
| 04-17 23:47 | git | feat: migrate AI engine to Vertex AI for Firebase |
| 04-17 23:48 | git | feat: integrate Felo Search RAG and AgentDevelopKit Persona |
| 04-17 23:50 | git | feat: enable Google Maps API (@vis.gl/react-google-maps) |
| 04-17 23:53 | git | feat: implement Google Maps Autocomplete for gym location |
| 04-18 00:05 | git | task(T031): fix React redeclaration + Vertex AI import paths |
| 04-18 00:18 | git | feat: enhance AI buttons + improve Google Maps location storage |
| 04-18 00:47 | git | feat(T032): locationId persistence, SK orchestrator, streaming UX |
| 04-18 01:16 | git | feat: complete Issues #2, #3, #4 — Map, SK orchestration, Streaming |
| 04-17 | kiro | Keep processing to fix issues #2/#3/#4 |
| 04-17 | kiro | Kill all running servers |
| 04-17 | gemini | Felo Search config; Firebase apiKey; Maps API; React/Vertex AI fixes; issues #2–#4 |
| 04-17 | gemini | Attempted `gemini-3.1-flash` model change |
| 04-18 10:03 | git | fix(maps): upgrade to Places API (New) and improve resilience |
| 04-18 14:10 | git | docs: sync AGENTS.md project structure with actual src files |
| 04-18 14:32 | git | 📚 docs(speckit/merge): cloudshell → main, sync AGENTS.md |
| 04-18 21:00 | git | feat: enhance Google Maps with search fallback + Semantic Kernel refactor |
| 04-18 21:38 | git | add firebase; 補spec文件 |
| 04-18 | kiro | Install Playwright CLI |
| 04-18 | kiro | New branch — waiting to fix |
| 04-18 | kiro | Daily reports (0414–0418) + README generation |
| 04-18 | gemini | Places API (New) upgrade; Maps debugging; server stopped |
| 04-18 | gemini | Browser MCP test; Playwright agentic UI testing reference |
| 04-18 | gemini | Daily reports 0414–now (UTC+8) generated |
| 05-28 | gemini | feat(002): maps-ai-enhancements — Felo fallback, Gemini 2.5 Flash, streaming |
| 05-28 | gemini | feat(003): map-climb-history — ClimbOverviewMap, bidirectional interaction |
| 05-28 | gemini | speckit.specify — 004-map-embed-refactor spec/plan/tasks |
| 05-28 | git | feat(#41 #42) — ClimbLocationMap iframe embed, ClimbMap removed |
| 05-28 | git | fix: rewrite ClimbList to fix broken JSX nesting |
| 05-28 | git | merge: 004-map-embed-refactor → main |
| 05-28 | gemini | 生成 2026-05-28 每日進度報告 |
| 05-28 | gemini | 配置 GitHub Actions (CI, CodeQL, Dependabot) 與安全性防護 |

---

## GitHub Actions & Security

本專案已配置以下自動化與安全性防護措施：

### 1. 自動化工作流 (GitHub Actions)
- **CI (ci.yml)**：每當 `push` 或 `pull_request` 到 `main` 分支時，自動執行：
  - `npm ci` 安裝環境
  - `tsc --noEmit` 進行全域型別檢查
  - `npm run test` 執行單元測試
  - `npm run build` 確認專案可順利構建
- **CodeQL (codeql.yml)**：每週及每次 PR 時自動執行靜態程式碼分析 (SAST)，偵測潛在的安全漏洞（如注入攻擊等）。
- **Dependabot (dependabot.yml)**：自動掃描相依套件漏洞並定期提交更新 PR。

### 2. 安全性建議事項
為了確保專案安全，建議在 GitHub 倉庫設定中手動啟用以下功能：
- **Branch Protection Rules**：
  - 開啟 `Require status checks to pass before merging`。
  - 選取 `CI` 作為必要檢查項。
  - 開啟 `Require pull request reviews before merging`。
- **Secrets Scanning**：確保 GitHub 的 `Secret scanning` 已開啟，以防止金鑰外洩。

### 3. 環境變數保護
- `.env.local` 已加入 `.gitignore`，**絕對禁止**將 API Key 提交至 Git。
- 在 GitHub Actions 中，請確保在 `Settings > Secrets and variables > Actions` 中配置對應的環境變數（如需在 CI 中執行整合測試）。


---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_GEMINI_API_KEY` | Yes | Gemini API key (from AI Studio) |
| `VITE_GOOGLE_MAPS_API_KEY` | Yes | Google Maps API key |

> Never commit `.env.local` — it is git-ignored.
