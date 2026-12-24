# IELTS Pilot V7 Architecture (`docs/ARCHITECTURE.md`)

## 1. System Overview

**IELTS Pilot（雅思领航舱）V7** is an offline-first, zero-server-fee Progressive Web App (PWA) for desktop browsers and iPadOS standalone mode. All user progress, FSRS spaced-repetition scheduling state, mistake history, writing drafts, and speaking recordings live locally in IndexedDB (`IeltsPilotDB_V7`).

```
scripts/corpus_data/*.py ──► scripts/build_starter_pack.py ──► web/public/packs/{starter_public,reading_vocab_core}.json
                                                                           │ (sha256 contentVersion)
scripts/v6_data/*.py ──────► scripts/build_v6_curriculum.py ─► web/public/packs/v6/{manifest,stage_1..6,paraphrase_bank,sentences_100}.json
                                      │
                                      ▼
                           scripts/lint_content.py (13 A2 quality & anti-leak rules)
                                      │
                                      ▼
                     Dexie.js (`IeltsPilotDB_V7`, version 1)
                       ├── F1 contentVersion errata sync (updates card snapshots without touching FSRS scheduling)
                       ├── F3 Zod-validated V7 sync code & chunked audio-included JSON backup
                       └── L0 Deterministic Planner (`localPlannerL0.ts` + `itemPicker.ts`)
                                      │
                                      ▼
                  3-Destination Hash Router (`web/src/app/Router.tsx`)
                    ├── #/today    (Daily checklist with reasons & full-screen execution)
                    ├── #/course   (6-stage map -> gated 4-step LessonPlayer <=400 lines/file -> per-lesson 3★ attribution)
                    └── #/me       (Heatmap, 4D CEFR CAT radar, deck/mistakes, bookmark vault, AI relay, backup & settings)
```

## 2. Content Build & Quality Pipeline (`scripts/`)

1. **`scripts/build_starter_pack.py`**:
   - Reads the self-authored lexical database (`scripts/corpus_data/lexical_pool.json`) plus original reading, writing, and speaking modules (`scripts/corpus_data/*_data.py`).
   - Emits `web/public/packs/starter_public.json` and `web/public/packs/reading_vocab_core.json`, embedding deterministic `7.0.0-<16-char sha256>` `version` strings.
2. **`scripts/build_v6_curriculum.py`**:
   - Compiles the 6-stage curriculum (`stage_1.json`–`stage_6.json`), `paraphrase_bank.json`, `sentences_100.json`, and `manifest.json` (which aggregates `contentVersions` across all 10 packs and dynamically computes study-hour totals).
3. **`scripts/lint_content.py`**:
   - Enforces 13 automated content and anti-leak rules (`L-LEN`, `L-LEN2`, `L-POS`, `L-PAREN`, `L-CHUNK`, `L-LEAK`, `L-HINT`, `L-TFNG`, `L-WC`, `L-STAGE`, `L-KIND`, `L-LEDGER`, `L-ANS`).
4. **`scripts/check_bundle_budget.py`**:
   - Verifies Vite production output budgets (`app-v7-*.js` <= 250 KB raw / <= 90 KB gzip; lazy chunks <= 200 KB raw).

## 3. Frontend & Storage Layer (`web/src/`)

- **`db/db.ts` & `db/backupSchema.ts`**:
  - Fresh V7 IndexedDB database `IeltsPilotDB_V7` (deletes legacy `IeltsPilotDB_V32` on first boot).
  - Version-driven pack updates (`F1`) and Zod-validated backups (`F3`) with timestamp merge and 50 MB audio-take size guard.
- **`engine/`**:
  - `catPlacementEngine.ts`: Staircase non-compensatory 4D CEFR CAT placement + per-lesson sampled Exemption Verification Quiz (`>= 80%`).
  - `shuffle.ts`: Seeded Fisher-Yates option and chunk shuffling (`questionId + attemptId`).
  - `fsrsScheduler.ts`: `ts-fsrs` wrapper enforcing rating caps on misspellings (`1|2`), slow reflex `>8s` (`<=3`), mandatory typing on `listening_spell` & `sentence_build`, and zero scheduling mutation on `practiceAhead`.
  - `localPlannerL0.ts` & `itemPicker.ts`: Exponential mistake decay (`exp(-ageDays/7)`), unseen-first item rotation, 3-day listening tag rotation, and least-recently-done output rotation (`writing_task1` / `writing_task2` / `speaking`).
  - `writingCheck.ts`: Pure-local writing self-check (word count, target collocations, ~60 connectors, content-word repetition, sentence-length variance, mechanics).
  - `ttsProviders.ts` & `audioEngine.ts`: Multi-tier audio engine with 2-failure 10-minute circuit breaker, CORS `fetch -> blob -> objectURL` offline playback, multi-speaker `en-GB`/`en-AU` dialogue playback, and pure-offline `system_only` mode.
- **`features/lesson/`**:
  - Modular 4-step lesson player (`LessonPlayer.tsx`, `steps/Step1..4.tsx`, `drills/*Drill.tsx`, `grading.ts`, `useLessonAttempt.ts`), with every component file `<= 400` lines, 2-strike anti-reveal grading, end-of-lesson retry & blind-retype queues, step bitmask persistence, and strict per-lesson `lessonId` 3★ attribution.
