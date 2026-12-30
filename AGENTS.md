# AGENTS.md — IELTS Pilot Repository Instructions

Before designing or implementing any new feature, UI change, or content addition in this repository, **read [`docs/DEVELOPMENT_GUARDRAILS.md`](./docs/DEVELOPMENT_GUARDRAILS.md) first**.

Key non-negotiables:
1. **Zero upfront answer/hint spoilers**: Every hint, clue, morpheme tip, spelling scaffold, and writing outline MUST default to hidden (user opt-in toggle) and reset on item change. Preview/revisit modes MUST NOT pre-solve exercises.
2. **Placement / quiz completeness**: Always render every content field present in pack data (e.g. `subText`, `speakText`), display `x / y` progress, and pass the exact same `sessionSeed` to shuffle and grading functions.
3. **Stale-chunk resilience**: Never use bare `React.lazy()`; always use `lazyWithRetry()` from `web/src/app/lazyWithRetry.ts`.
4. **Navigation & state isolation**: Top-level primary navigation is strictly locked to 5 symmetric desktop/mobile slots (desktop: `今天 / 英语基础 / {动态标尺} / 复习库 / 我的`, mobile: `今天 / 基础 / {2字短标} / 复习 / 我的`); NEVER add a 6th top-level navigation slot. Keep trial/preview states isolated from main `lessonProgress` stars/completion, and filter shared table queries by explicit prefixes/indexes.
5. **Offline-first & licensing**: No paid services or blocked overseas default dependencies; verify upstream licenses against MIT (code) / CC BY-SA 4.0 (content); route new generated content through `scripts/resources/quality/pipeline.py`.
6. **Mandatory verification before commit/push**:
   - `python3 scripts/lint_content.py`
   - `python3 -m unittest scripts/resources/quality/test_quality_system.py`
   - `(cd web && npm run typecheck && npm run build && npm test)`
   - `python3 scripts/check_bundle_budget.py`
