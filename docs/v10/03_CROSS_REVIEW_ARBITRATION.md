# English Pilot V10 三路独立盲审总控交叉核验与分级仲裁报告

- **文档角色**：V10 教学深度重构项目开工前唯一架构/课纲/管线仲裁裁决书（Orchestrator Arbitration Record）
- **被审目标文档**：
  1. [`docs/v10/01_PEDAGOGICAL_DEPTH_BLUEPRINT.md`](./01_PEDAGOGICAL_DEPTH_BLUEPRINT.md)
  2. [`docs/v10/02_V10_TECHNICAL_SPECIFICATION.md`](./02_V10_TECHNICAL_SPECIFICATION.md)
- **三路独立只读盲审维度**：
  - **子 Bot A（教学法深度与全科课纲评审官）**：对照 `web/public/packs/v8/*.json`、`web/src/features/drills/*`（19 种既有题型 + 判分器）与 `ts-fsrs` 状态机盲审四阶闭环、新原语适配、L2 26 讲与 L3 雅思 52 讲课纲。
  - **子 Bot B（前端架构、存储同步、防透题与包体红线评审官）**：对照 `AGENTS.md`、`docs/DEVELOPMENT_GUARDRAILS.md`、`design-system/english-pilot/MASTER.md`、类型/Dexie/D1 同步/路由/查词层及 68 个 Vitest 单测与实测构建产物盲审工程红线。
  - **子 Bot C（内容生产管线、离线拆包、音频交付与并发施工评审官）**：对照 `.github/workflows/deploy.yml`、`scripts/lint_content.py`（2,384 行）、`scripts/resources/quality/pipeline.py`（1,834 行）、Workbox/Prewarmer、音频引擎与 `WP-1~WP-6` 工作包盲审交付链路。
- **总控最终裁决**：**`02_V10_TECHNICAL_SPECIFICATION.md` 当前不可直接按原稿进入 `WP-1~WP-6` 施工，必须先执行定向修订（Rev 1.1）封堵 14 项经源码实测确认的 `P0` 级阻断缺陷（并强烈建议一并吸纳 12 项 `P1` 级高价值修正），修订定稿后即可零返工全速推进。**

---

## 一、总控源码级“去伪存真”核验记录（剔除误报与口径校准）

三路子智能体共提交 **56 条**原始质疑（Bot A 22 条、Bot B 19 条、Bot C 15 条）。总控亲自核对全部源码行号、运行 `python3 scripts/check_bundle_budget.py` 实测生产包体，并用 Node 实测 `web/node_modules/ts-fsrs` 状态机转移后，先行剔除与校准以下 **4 处误报/夸大/行号偏移**，并严守用户已拍板的业务边界：

1. **剔除部分误报 — `L-SPELLING-PURITY` 并未要求删改旧 `clinic_spelling_units.json`（校准 Bot C `C-09`）**：
   - *原质疑*：认为将 3 组雅思 S1 格式拼写迁入 L3 后会删改 `v8/clinic_spelling_units.json`，触发 `scripts/lint_content.py:1988-1995`（锁死 6 个拼写单元）失败。
   - *源码核实*：`02_V10_TECHNICAL_SPECIFICATION.md` §2.1（L333–L342）与 §5.1（L518–L521）采用新增 `v8/l2_sound_spelling_course.json` 与 `v8/ielts_listening_course.json` 承载新课，并未要求删改 `clinic_spelling_units.json`。但 §5.1 L521 写明“同步刷新 `v8/foundation_spine.json / ielts_guides.json / ielts_drills.json`”则**确实会直接撞爆 `lint_content.py:1244,1274`（`L-FOUNDATION-CLEAN` 锁死 39 卡）及 `conceptCardsFA.test.ts:239`**（保留入 `P0-13`）。
2. **机理校准 — React 19 `<details open={activeTrackId !== 'ielts' || undefined}>` 重渲染行为（校准 Bot B `P1-01`）**：
   - *原质疑*：称 `open` 为 `undefined` 时任意无关 state 重渲染都会将用户手点展开的 `dom.open` 重置为 `false`。
   - *源码核实*：`undefined -> undefined` 重渲染不会覆写原生 `dom.open`（现仓 `FirstDayExperience.tsx:649` 已验证），仅在 `activeTrackId` 从非 `'ielts'` 切回 `'ielts'`（`true -> undefined`）或跨入口联动时存在非受控不一致。统一复用现仓成熟模式 `web/src/modules/MeHubView.tsx:534-538`（`open={labOpen} onToggle={(e) => setLabOpen(e.currentTarget.open)}`）即可完美收口；同时其指出的**遗漏第 4 处平铺标尺栏 `BenchmarkArenaHub.tsx:997-1017`** 经核实 100% 命中（保留入 `P1-09`）。
3. **定量校准 — 7 个新增课程 JSON 包的真实体积落点（校准 Bot C `C-03`）**：
   - *原质疑*：以 `ielts_guides.json`（`792 KB`）线性外推单包将达 `900 KB ~ 1.3 MB`。
   - *源码核实*：剔除旧扁平讲义冗余与 4 空格缩进后，按 V10 单讲结构化数据测算，7 个课程包真实落点约为 **`420 KB ~ 820 KB` raw（`~90~175 KB` gzip）**——远低于 Workbox `maximumFileSizeToCacheInBytes: 5 MB`（`web/vite.config.ts:148`），但**确实会突破规格书 §2.1 过于乐观的 `320~420 KB` 预算且当前零预算门禁**；同时 **`course_catalog_index.json` 未进 Workbox `globPatterns` 原子预缓存**及**新旧大包双份预热浪费 `~988 KB`** 完全属实（纳入 `P1-07`）。
4. **行号纠偏与既定业务边界锁定**：
   - 修正了子 Bot B 对 `02_V10_TECHNICAL_SPECIFICATION.md` 的相对行号偏移，并将 `backupV8.ts` 中 `atomProgress` 智能合并位置校准至真实行号 **`web/src/db/backupV8.ts:787-802`**（`L740-L772` 实为 `dailyActivityShards`）。
   - 驳回任何突破用户已拍板定容的扩课号提议（如将 `G01~G14` 扩为 `G15`），在不增加课号的前提下通过内部切片迁移实现认知减负；所有在线 AI 衔接严格锁死既有 6 个真实 `/api/v1/ai/*` 端点。

---

## 二、去重合并后的分级仲裁清单（14 项 `P0` · 12 项 `P1` · 4 项 `P2`）

### 🔴 P0 级必改阻塞项（14 项 —— 直接导致构建/单测/同步崩溃、真音频失声、防透题破窗或核心教学失效）

#### `P0-01` [包体悬崖] 首屏 `app-v8` 实测已达 `241.4 / 250.0 KB`（仅余 `8.6 KB`），静态塞入 V10 Schema 与 78 讲解析器必破预算门禁
- **检出源**：子 Bot B（总控实测 `python3 scripts/check_bundle_budget.py` 复核确认）
- **源码证据**：
  - 实测产物：`app-v8-BWFCUBrC.js` = **`241.4 KB` raw / `74.4 KB` gzip**（硬上限 `250.0 KB` raw，仅余 **`8.6 KB`**）；`vendor-react-client`（`chunk-v8-XLnuBtOy.js`）= **`198.9 KB`**（上限 `200.0 KB`）；`BenchmarkArenaHub + drills/registry` 分包（`chunk-v8-yDpK7Itk.js`）= **`159.6 KB`**（上限 `200.0 KB`）。
  - 静态导入链：`web/src/App.tsx:23-70` 静态引入 `./db/db`、`./app/Router`、`./engine/localPlannerL0` → `web/src/db/db.ts:5-8` `export *` 导出 `schema.ts` → `web/src/db/schema.ts:34-50` 静态引入 `types/v8.ts` → `types/curriculum.ts`。
- **阻断机理**：按规格书 §1.1–1.2（`02_V10_TECHNICAL_SPECIFICATION.md:37-285`）将 `WorkedExampleSpecSchema`、`BeforeAfterCritiqueSpecSchema`、`spot_and_fix`、`MasteryUnitSchema` 直接追加至 `curriculum.ts` / `v8.ts`，并在 `Router.tsx` 与 `localPlannerL0.ts` 静态导入含 78 讲元数据的 `courseCatalogResolver.ts`，将向首屏 `app-v8` 注入 `~12–15 KB` minified JS，直接冲破 `250.0 KB` 导致 `check_bundle_budget.py` 与 `bundleBudgetI2.test.ts:24` 失败。
- **仲裁修订方案**：
  1. **复刻 `web/src/db/schema.ts:1310-1314`（动态 `import('../types/trackPackSchema')`）模式**：新建独立文件 `web/src/types/v10MasterySchema.ts` 存放全部 V10 课程包运行时 Zod Schema，新建 `web/src/db/masteryCourseLoader.ts`（**严禁从 `db/db.ts` 桶文件重导出**）按需 `Promise.all([fetchJsonPack(...), import('../types/v10MasterySchema')])` 校验并注册清理钩子至 `clearV8MemoryCaches()`。`v8.ts` 仅保留 `import type` 与持久化表极简可选字段。
  2. **`courseCatalogResolver.ts` 严控 `<= 1.5 KB` minified**：连续编号（`L3.1..12 -> IR01..12`、`L4.1..8 -> IL09..16`、`L5.1..12 -> IW01..12`）采用纯算术偏移映射，零中文标题硬编码（目录文案全部走 `v8/course_catalog_index.json`）。
  3. `MasteryUnitPlayer`、`WorkedExampleStepper`、`BeforeAfterCritique` 100% 通过 `lazyWithRetry()` 独立拆包，绝不静态链入 `BenchmarkArenaHub`（`159.6 KB`）分包。

---

#### `P0-02` [冷启动崩溃 & 跨轨污染] `V8ClinicAtomRegistryEntrySchema.group` 锁死 6 值枚举 + `atom:ielts:*` 混入 `domain: 'clinic'` 污染全标尺 L2 排课
- **检出源**：子 Bot A + 子 Bot B + 子 Bot C（**三路独立盲审共同命中**）
- **源码证据**：`web/src/types/v8.ts:505-518`、`web/src/db/schema.ts:1154`、`web/src/App.tsx:417`、`web/src/engine/localPlannerL0.ts:272-317`、`web/tests/plannerM2.test.ts:685` vs 规格书 §1.2（`L202-L212`）、§1.3（`L294`）、§5.1（`L520`）。
- **阻断机理**：
  1. `V8ClinicAtomRegistryEntrySchema.group` 硬编码为 6 值枚举 `['spelling_redline', 'syntax_tree', 'output_redline', 'phonetics_clinic', 'root_family', 'paraphrase_bank']`。向 `manifest.json` 写入任何 V10 新组名会导致首屏 `loadV8Manifest()` 抛出 `ZodError` 全站白屏。
  2. 若把 52 门 L3 雅思课（`atom:ielts:*`）塞进旧 `group` 且设 `domain: 'clinic'` 写入 `manifest.clinicAtomRegistry`，`localPlannerL0.ts:272`（仅按 `a.domain === 'clinic'` 过滤）会把雅思专项课当作 L2 通用英语基础课排给 `pureEnglishMode` 及 `cet4/cet6/general` 用户！
- **仲裁修订方案**：
  1. 在 `V8ClinicAtomRegistryEntrySchema.group`（`v8.ts:508`）向后兼容扩展 V10 组枚举（追加 `'l2_grammar_course' | 'l2_phonetics_course' | 'l2_spelling_course' | 'l2_morphology_course' | 'l2_paraphrase_course' | 'ielts_strategy_course'`）。
  2. 在 `localPlannerL0.ts:272`、`atomStore.ts:105`（CAT 免修）及 L2 基础书架统计中显式加硬护栏 `!a.atomId.startsWith('atom:ielts:') && a.group !== 'ielts_strategy_course'`，严格隔离 L2 共享底座与 L3 标尺原子。

---

#### `P0-03` [云同步丢卡 & 备份拒入] `errorTag` 未对齐 `ErrorTagSchema` + 持久化 `CardSnapshotV8` 绑定 `.min(8)/.min(10)` 字数炸弹（规格书自身示例即触发崩溃）
- **检出源**：子 Bot B
- **源码证据**：`web/src/types/v8.ts:311-335`（`ErrorTagSchema` 强制 12 类枚举或 `^(?:core|ielts|cet|cet4|cet6|general):` 前缀）、`web/src/db/backupV8.ts:238`（`ProgressSnapshotV8Schema.parse`）、`web/src/sync/syncEngine.ts:893,930` vs 规格书 §1.1.A（`L44-L48`：示例 `"原词重现陷阱"` 仅 6 字，当场违反自身 `diagnosisZh: z.string().min(8)`！）、§1.1.D（`L149`）、§1.2/1.3（`L183-L191, L310`）。
- **阻断机理**：
  1. 若静态题库在 `OptionDiagnosis.errorTag` 或 `SpotAndFixDrill.errorTag` 填入无命名空间标签，答错写入 `mistakeLedger` 后，用户导出 JSON 备份将因 `MistakeEventRecordSchema` 校验 `ErrorTagSchema` 失败而**整包无法恢复**，云端拉取亦静默丢弃错题。
  2. 将含 `.min(8)` / `.min(10)` / `.min(2)` 的构建期 Schema 直接嵌入持久化 `CardSnapshotV8Schema.conceptVariants`，一旦任一历史快照文案少 1 个字（如 6 字术语），`syncEngine.ts` 即静默丢弃整张 FSRS 卡，`backupV8.ts` 整包恢复崩溃。
- **仲裁修订方案**：
  1. 将 `ErrorTagSchema` 下沉至 `web/src/types/pack.ts`，强制 `OptionDiagnosis.errorTag` 与 `SpotAndFixDrill.errorTag` 使用 `ErrorTagSchema.optional()`。
  2. **“构建期严校验、持久化层宽反序列化”分离**：构建期 `v10MasterySchema.ts` 与 `L-V10-DIAG` 校验文案质量（`diagnosisZh` 下限调为 `>= 6` 字符），而持久化 `CardSnapshotV8Schema.conceptVariants` 内统一使用 `z.string().min(1)` 与无长度卡点的 `z.array(...)`。

---

#### `P0-04` [进度抹除 & 多端同步死锁] Stage 达标状态跨会话丢失、`atomStore.ts` 三处写入静默抹空位掩码、以及三端同步合并产生 `mask=0b1111 & status='in_progress'` 永久死锁
- **检出源**：子 Bot A + 子 Bot B
- **源码证据**：`web/src/db/atomStore.ts:62-79`（`recordAtomProgress`）、`L88-98`（`setAtomCooldown`）、`L122-132`（`applyCatExemptionsToAtoms`）、`web/src/sync/syncEngine.ts:1043-1060`、`web/functions/_lib/syncMerge.js:309-326`、`web/src/db/backupV8.ts:787-802` vs 规格书 §1.3.1（`L291-L307`）、§3.1.3（`L397-L401`）。
- **阻断机理**：
  1. **跨日/跨设备准确率丢失**：§3.1.3 在“做完任一 Stage 最后一题”时即置位 `completedStagesMask`，但未持久化各 Stage 准确率；若用户 Day 1 Stage 3 仅对 50% 退出（bit2 已置 `1`），Day 2 刷新完成 Stage 4 时因无 Day 1 内存成绩，要么永远升不了 `'mastered'` 漏发 FSRS 卡，要么未达标假通关。
  2. **既有写入抹空新字段**：`atomStore.ts` 中 `setAtomCooldown`（`#/today` 点静音 7 天）、`applyCatExemptionsToAtoms`（重测 CAT）、`recordAtomProgress` 均手写字面量对象且未展开 `...prev`，调用一次即把已学完的 `completedStagesMask` 和 `lastStageIndex` 抹为 `undefined`！
  3. **漏改客户端 `syncEngine.ts` + 早退丢位 + 分段同步死锁**：规格书漏了第 3 个合并端 `syncEngine.ts:1043`（纯 `incTs > locTs` 覆盖）；在 `syncMerge.js` 中 `incUpdatedAt < exUpdatedAt` 直接早退会丢弃离线较早完成的 Stage 位；且当 Mac 完成 Stage 1+2（`0b0011, in_progress`）、iPad 利用 `freeNavigation` 完成 Stage 3+4（`0b1100, in_progress`），合并后 `mask = 0b1111` 但两侧 `status` 均为 `'in_progress'`，陷入“无未完 Stage 可排、又永不升 `mastered`、永不发 FSRS 卡”的死锁！
- **仲裁修订方案**：
  1. **收紧位掩码唯一语义**：`completedStagesMask` 的 bit `k` **仅在 Stage `k+1` 达到通关门槛时才置 `1`**（Stage 1/2 完成全部微验；Stage 3/4 首答准确率 `>= passThresholdPct (80%)` 或本阶错题重修队列 `100%` 清零；未达标退出仅记 `lastStageIndex`）。由此 `completedStagesMask === 0b1111` 与四阶全达标严格等价！
  2. **`atomStore.ts` 全量保留字段**：在 `recordAtomProgress`、`setAtomCooldown`、`applyCatExemptionsToAtoms` 中一律保留 `...prev` 的 `completedStagesMask` 与 `lastStageIndex`（`markMastered` 时兜底 `completedStagesMask ?? 0b1111`）。
  3. **三端同构单调合并 `mergeAtomProgress(ex, inc)`**（同步落地于 `syncMerge.js`、`syncEngine.ts:1043`、`backupV8.ts:787`）：`mergedMask = (exMask | incMask) & 0b1111`；`status` 按单调格 `not_started(0) < in_progress(1) < exempt_by_cat(2) < mastered(3)` 取高值，且**一旦 `mergedMask === 0b1111` 强制提升 `status = 'mastered'`**（客户端首次观测到合并跃迁为 `'mastered'` 时幂等补齐 `enrollMasteryRuleVariants`）；只要 `mergedMask !== exMask` 即使 `incTs <= exTs` 亦强制落库。

---

#### `P0-05` [FSRS 回炉失灵 & 跳转丢分] `ts-fsrs` 新卡连错 `card.lapses` 恒为 `0` 锁死回炉、点回炉跳转卸载组件丢评分、以及选项旋转洗牌弄错病因诊断下标
- **检出源**：子 Bot A + 子 Bot B（总控用 Node 实测 `ts-fsrs` 100% 复现）
- **源码证据**：`web/src/engine/fsrsScheduler.ts:90-113, 141-145, 291-325`、`web/src/features/vocab/ConceptCardReviewStage.tsx:119-145`、`web/src/db/fsrsStore.ts:183-199` vs 规格书 §1.3.2（`L314-L326`）、§3.3.3（`L427-L428`）。
- **阻断机理**：
  1. **`ts-fsrs` 实测死锁**：仓库开启 `enable_short_term: true`，实测新卡在 `State.New(0) -> State.Learning(1)` 连续答错 5 次，输出为 `{ state: 1, reps: 5, lapses: 0 }`（`ts-fsrs` 仅在毕业进 `State.Review(2)` 后答错才令 `lapses + 1`，且进 `Relearning(3)` 后再连错 `lapses` 仍停在 `1`）。因此 `(card.lapses + 1) >= 2` 对新学薄弱卡**恒不成立**，回炉入口与 `#/today` 回炉推荐彻底失效！
  2. **跳转卸载丢分**：`ConceptCardReviewStage.tsx:125` 点选项仅设本地 `pickedIdx`，点「我明白了」（`L135`）才调 `onCommitGrade` 写库；若在反馈区直接点 Hash 链接跳回原课，组件立即卸载，本次答错既不记 FSRS `Again` 也不记 `mistakeLedger`！
  3. **旋转丢 `map` & 偶周期盲区**：`shuffleConceptOptionsForReview`（`fsrsScheduler.ts:108`）防重排左旋 1 位时未返回原始下标数组 `rawIndices`，会导致 `OptionDiagnosis.optionIndex` 查到别的选项病因；且 `(reps + lapses) % 4` 在 `State.Review` 答错时 `reps` 与 `lapses` 同加 `1`（步进 `+2`），永远抽不到奇数变式；`addOrGetFsrsCard` 对已存在同 ID 卡早退不回填 `conceptVariants`。
- **仲裁修订方案**：
  1. 在 `FsrsCardRecordSchema` 增加可选非索引字段 `totalWrongCount?: number` 与 `consecutiveWrongCount?: number`（`gradeFsrsCard` 非 `practiceOnly` 时 `ratingNum === 1` 递增、`ratingNum >= 3` 清零 `consecutiveWrongCount`）；回炉触发判定改为 `card.lapses >= 2 || (card.consecutiveWrongCount ?? 0) >= 2 || (card.totalWrongCount ?? 0) >= 2`（本轮答错态各 `+1` 预判）。
  2. 点击「回看原课切片」按钮必须先 `await onCommitGrade(...)` 完成 `Again(1)` 与错因入账，再执行路由跳转。
  3. 变式轮换改为 `variantIdx = (card.reps + aheadRound) % variants.length`（实测 `card.reps` 每次正式评分严格 `+1`，无奇偶盲区）；改造 `shuffleConceptOptionsForReview` 返回 `{ options, correctIndex, rawIndices: number[] }` 并在旋转分支同步旋转 `rawIndices`；`enrollMasteryRuleVariants` 对已存在卡片无损热合并 `snapshot.conceptVariants` 与 `remediationRoute`。

---

#### `P0-06` [路由断链] `Router.tsx` 静默剥离 `?unit=` 与 `?stage=` 参数，且 `#/today` 点击 V10 新 `atomId` 会误跳旧 `AtomUnitPlayer` 报错
- **检出源**：子 Bot B + 子 Bot C
- **源码证据**：`web/src/app/Router.tsx:61-99, 439-445, 502-562, 636-687, 897-931`、`web/src/App.tsx:702-706, 1079` vs 规格书 §2.2（`L349-L374`）、§3.3.1（`L421`）。
- **阻断机理**：
  1. `Router.tsx` 的 `parseHashRoute` 与 `normalizeAppHash` 对 `foundation` 仅保留 `sub/lesson/ptab/actId/from`，对 `benchmark` 仅保留 `drillId`——规格书设计的 `?unit=P04`、`#/benchmark/ielts/listening?unit=IL01`、`&stage=2` 经路由归一化后 **`unit` 和 `stage` 被全部剥离丢失**！
  2. `buildClinicHash`（`Router.tsx:521-562`）仅识别 `atom:clinic:spine_*` 与 `phonetics_l1_1`，V10 新 `atomId`（如 `atom:clinic:grammar_g07`、`atom:clinic:spelling_sp02`、`atom:clinic:morph_m00`）从 `#/today` 点击会全部掉入兜底 `#/clinic/<atomId>` 旧 `<AtomUnitPlayer />`，因找不到单元当场报错！
- **仲裁修订方案**：
  - 在 `AppRoute`（`foundation` / `benchmark`）、`buildFoundationCourseHash`、`buildBenchmarkHash`、`parseHashRoute`、`normalizeAppHash` 全链路支持 `unit?: string`（与 `lesson` 双向经 `resolveCanonicalUnitId` 归一）及 `stage?: 1 | 2 | 3 | 4`；升级 `buildClinicHash` 与 `head === 'clinic'` 路由解析通过 `resolveAtomRouteTarget(atomId)` 直达对应五工坊或雅思分科 `MasteryUnitPlayer`。

---

#### `P0-07` [真音频失声 & 串音] 课号改为 `IL09～IL17` 击穿 `spriteAudio.ts` 正则与 `drillIndex` 绑定，既有 10 套真 MP3 精灵图 100% 失效或串播错题录音
- **检出源**：子 Bot A + 子 Bot B + 子 Bot C（**三路独立盲审共同命中**）
- **源码证据**：`web/src/engine/spriteAudio.ts:55-68`（`lessonId.match(/^L(\d+)\./i)`）、`web/src/features/drills/DrillAudioBar.tsx:50, 64-67`（`c.drillIndex === drillIndex`）、`web/public/audio/stage_4/L4.1..L4.8.{json,mp3}`、`web/public/audio/stage_6/L6.5,L6.7,L6.8.{json,mp3}` vs 规格书 §4.2.A（`L477`）。
- **阻断机理**：
  1. `inferStageIdFromLessonId("IL09")` 正则匹配返回 `null`，既有 10 套高品质 MP3 精灵图 100% 加载失败！
  2. 即便把课号映射回 `L4.1`，V10 每讲扩充至 8～10 题并做跨分支打乱，UI 连续题号 `drillIndex (0..9)` 与旧精灵图 `.json` 中固化的 `cue.drillIndex` 完全错位，会导致**第 3 题串播第 1 题录音**！
- **仲裁修订方案**：
  - 在 `MasteryUnit.stage3Drills[]`、`stage4Transfer.transferDrills[]` 与 `WorkedExampleSpecSchema` 增加可选不可变音频指针 `audioSpriteRef?: { stageId: string; lessonId: string; sourceDrillIndex: number }`；扩展 `DrillComponentProps` 与 `DrillAudioBarProps`：有 `audioSpriteRef` 时精确加载对应 `(stageId, lessonId)` 并按 `sourceDrillIndex` 过滤 `cues`（保留 `drillIndex` 仅用于 UI `微练 1..N` 展示）；新编无精灵图题目不传 `audioSpriteRef`，绝不误碰旧音频。

---

#### `P0-08` [多角色 TTS 发声故障] 无本地 `ffmpeg`/Kokoro 环境下，多角色 `audioScript` 存在“三人同声自问自答”、“同步 `cancel()` 吞音”、“Utterance GC 断音”与“18s 看门狗腰斩独白”
- **检出源**：子 Bot C + 子 Bot A
- **源码证据**：`web/src/engine/audioEngine.ts:124-205, 304, 343, 492-533`、`web/src/engine/ttsProviders.ts:144-152`、`web/functions/api/tts.js:176-182`。
- **阻断机理**：
  1. **角色音色坍缩**：在线路径 `/api/tts` 丢弃 `voiceIndexOffset` 与 `pitch`，`Speaker A` 与 `Speaker C` 同为 `tl=en-GB` 单一女声；离线 `speakViaTts` 未等待 `voiceschanged` 异步初始化，且在缺预装 `en-AU` 的 Windows / macOS 默认环境下将 `B (en-AU)` 回退至唯一 `en-GB[0]`，`C (pool[1 % 1])` 亦落回 `en-GB[0]`——**A/B/C 三人同声自问自答**，`IL14` 多人态度听力题失效！
  2. **句间竞态吞音**：`playDialogueScript` 每句先调 `stopAllAudio() -> synth.cancel()`，进入 `speakViaTts` 时 `synth.speaking` 已变 `false`，跳过了 `60ms` 延迟，同 Tick `cancel() + speak()` 在 Chromium / iOS Safari 高频吞掉首句。
  3. **GC 断音与 18s 腰斩**：`const utter = new SpeechSynthesisUtterance(text)` 为局部变量无全局强引用易被 GC 吞掉 `onend`；`candidateWatchdogTimer` 硬封顶 `Math.min(18000, ...)`（18 秒），`IL15` Part 4 学术独白播到 18 秒即被强行掐断！
- **仲裁修订方案**：
  1. 扩展 `DialogueLineSchema` 增加可选 `accent?: TtsAccent`、`gender?: 'female' | 'male'`、`pauseMs?: number`、`ttsText?: string`（分离屏幕显示数字/邮编与逐位朗读文本）。
  2. 加固 `audioEngine.ts`：① 模块级持有 `activeUtterance` 防 GC；② 记录 `lastCancelTs`，距上次 `cancel()` `< 80ms` 强制走 `60ms` 延迟启动；③ 长文本一律经 `splitIntoPlayableSentences(200)` 切块连播，按分块长度与语速动态计算看门狗超时；④ 新增 `assignDistinctDialogueVoices`（等待 `voiceschanged` 250ms 兜底，本机缺 `en-AU` 时自动跨 `en-GB / en-US / en-*` 异性音色池分配互不重复音色 + `pitch` 微调；在线 `/api/tts` 三角色分别映射 `en-GB / en-AU / en-US` 确保三路音频可辨识）。

---

#### `P0-09` [五重防透题破窗] 听力 `WorkedExampleStepper` Step 1 直接暴露台词全文、`McqDrill`/`MatchingDrill`/`ConceptCardReviewStage` 缺遮罩与 `data-no-context-ai`、拼写查词纠错直接泄题
- **检出源**：子 Bot B + 子 Bot C
- **源码证据**：`web/src/features/drills/McqDrill.tsx:179`、`web/src/features/drills/MatchingDrill.tsx:155`、`web/src/features/vocab/ConceptCardReviewStage.tsx:218, 244-254`、`web/src/components/GlobalWordLookupLayer.tsx:459` vs 规格书 §1.1.B（`L70-L89`）、§3.2.1（`L408-L411`）、§4.1.B（`L451`）。
- **阻断机理**：
  1. `WorkedExampleSpecSchema` 将阅读段落与听力原文合并为 `contextPassageOrTranscript`，Step 1 审题步即同屏渲染全文，导致 17 讲雅思听力慢镜头带做卡**未听先漏完整台词与改口答案**！
  2. `McqDrill.tsx:179` 与 `MatchingDrill.tsx:155` 渲染 `passage/paragraphs` 时未加 `!hasAudio || isFinal` 守卫（且 `MatchingDrill` 缺结算后听力 `<details>` 原文折叠区）。
  3. 现存 `ConceptCardReviewStage.tsx:218` 位于 `FsrsReviewStage` 防查词包裹层之外且未挂 `data-no-context-ai`，作答前点词即可调起语境 AI 翻译整题；`BeforeAfterCritique` 未揭晓完所有手术点前亦缺 `data-no-context-ai`。
  4. 若拼写题未挂 `data-no-lookup="true"`，双击错拼候选词会触发 `GlobalWordLookupLayer` 离线拼写纠错直接提示正确单词！
- **仲裁修订方案**：
  1. `WorkedExampleSpecSchema` 新增 `modality: z.enum(['reading', 'listening']).default('reading')` 与 `revealTranscriptAtStep?: number`（听力默认最终验证步）：`modality === 'listening'` 时 Step 1 仅渲染 `<DrillAudioBar />` 与题干锚点，**严禁挂载台词文本 DOM**，且 `answerSummaryZh` 仅在走完全部步骤后揭晓。
  2. `McqDrill` / `MatchingDrill` 补齐 `(!hasAudio || isFinal)` 原文护栏与 `MatchingDrill` 结算后听力原文 `<details>`；在 `MasteryUnitPlayer` 当前作答容器、`Stage1/2` 微验、`BeforeAfterCritique`（`revealedCount < surgeryPoints.length`）及 `ConceptCardReviewStage`（`!answered`）统一挂载 `data-no-context-ai="true"`；一切拼写/辨形测验统一挂载 `data-no-lookup="true"`。

---

#### `P0-10` [判分与题型致命缺陷] `checkGapWordLimit` 将标准序数日期（`21st May`）与英式邮编（`SW1A 2AA`）误判超字数零分、`MatchingDrill` 随机洗牌弄乱 `IR07` 段落号、无麦模式锁死 15 讲口语/语流通关
- **检出源**：子 Bot A（总控逐行核对 `grading.ts`、`MatchingDrill.tsx`、`ShadowDrill.tsx` 100% 证实）
- **源码证据**：`web/src/features/drills/grading.ts:37-41, 54-61`、`web/src/features/drills/MatchingDrill.tsx:48-58`、`web/src/features/drills/ShadowDrill.tsx:81-96, 157-172` vs 规格书 §4.1.B（`L448`）、§4.2.A（`L467-L468`）、§4.2.B（`L488`）、§4.2.D（`L513`）。
- **阻断机理**：
  1. **`IL01/IL02` 满分答案被判超字数**：`grading.ts:38` 数字识别正则 `/^\$?£?€?\d+(?:[.,:/]\d+)*%?$/` 不认识序数词尾 `st/nd/rd/th`！在 `ONE WORD AND/OR A NUMBER` 下输入 `"21st May"` 或英式两段邮编 `"SW1A 2AA"` 均计为 2 个非数字词，直接弹出“超字数零分”告警！
  2. **`IR07` 段落配对键帽错乱**：`MatchingDrill.tsx:50` 对 `drill.options` 无条件 `shuffleArray` 后按位置打 `[A]..[G]` 键帽，导致 `options: ["Paragraph A", "Paragraph B", ...]` 渲染成 `[A] Paragraph C`，考生选 `B` 对应 `Paragraph B` 被直接判错！
  3. **无麦环境锁死 15 讲通关**：`P01~P06` 与 `IS01~IS09` 的 Stage 4 依赖 `ShadowDrill`，用户在通勤/图书馆点「不便开麦 · 已出声跟读 3 遍」或设备无麦时返回 `skipped: 'self_report' | 'no_mic'`，`grading.ts:55` `isDrillSolved()` 恒返 `false`，导致 Stage 4 准确率 `0% < 80%` 永远无法通关。
- **仲裁修订方案**：
  1. 修复 `grading.ts:checkGapWordLimit`：将序数词 `/^\d+(?:st|nd|rd|th)$/i` 识别为合法 `NUMBER` token，并在分词前将标准英式两段式邮编 `/\b[A-Z]{1,2}\d[A-Z\d]?\s+\d[A-Z]{2}\b/i` 归并为单个整体 token。
  2. 在 `ScaffoldedDrillSchema` 的 `matching` 分支新增 `preserveOptionOrder?: boolean`（`IR07` 等固定段落/阶段编号配对设为 `true` 时跳过洗牌，严格保持 `[A] -> Paragraph A`）。
  3. `P01~P06` 与 `IS01~IS09` Stage 4 强制采用「非录音结构化输出题 + 录音题」混合配比；`MasteryUnitPlayer` 结算时将 `skipped: 'no_mic' | 'self_report'` 从计分分母豁免（若触发无麦，提供等价盲敲/语流切分校验兜底）。

---

#### `P0-11` [原语能力悬空 & 越权写库] Stage 4 依赖的“自由汉译英双谓语判分”、“在线 `writing-eval` + 饼图/地图”、“口语脱稿 VAD 自述”在既有 Drill 中并不存在，且 `SpotAndFixDrill` 直写 `mistakeLedger` 破隔离
- **检出源**：子 Bot A + 子 Bot B
- **源码证据**：`web/src/components/DualModeSentenceBuilder.tsx:172-176`、`web/src/features/drills/ParagraphWritingDrill.tsx:16-20, 106-125`、`web/src/types/curriculum.ts:386`、`web/src/features/drills/ShadowDrill.tsx:44-76`、`web/src/db/atomStore.ts:302` vs 规格书 §3.1.4（`L404`）、§3.2.3（`L418`）、§4.1.A（`L440`）、§4.2.C（`L499`）、§4.2.D（`L513`）。
- **阻断机理**：
  1. `DualModeSentenceBuilder.tsx` 仅比对唯一死字符串 `expected: fullSentence`，无 `requiredPatterns`、无双谓语红线检测、无 `/api/v1/ai/sentence-eval`（该引擎仅在独立页 `SentenceBuilderView.tsx`）。
  2. `ParagraphWritingDrill.tsx` 顶层静态导入了 `providers/aiCoach` 且仅有剪贴板手工粘贴 JSON，未接 `useAiCapabilityStatus()`、`/api/v1/ai/writing-eval` 与 `<QuickCloudAuthSheet />`；`chartSpec.chartType` 缺 `'pie' | 'map' | 'mixed'`（`IW03/IW04` 无法渲染饼图与今昔对比地图）。
  3. `ShadowDrill.tsx` 全屏印出英文原句且未调 `acousticVad.ts`（静音录满秒数即判对！），无任何脱稿提示词口语自述原语。
  4. §3.2.3 要求 `SpotAndFixDrill` 在组件内直写 `mistakeLedger`，既拿不到 `atomId/trackId`，在写作课记 `module: 'writing'` 又会被 `atomStore.ts:302`（ADR-07）静默过滤丢弃，且在预览态污染正式账本。
- **仲裁修订方案**：
  1. 在 `ScaffoldedDrillSchema`（或 V10 扩展题型分发器）补齐两项轻量适配原语：① `micro_sentence_compose`（复用 `evaluateSentenceBuilderInput` 离线 `requiredPatterns` + 双谓语预检 + 按需动态调用 `/api/v1/ai/sentence-eval`）；② `speaking_cue_response`（问题 + 3～4 个关键词提示脱稿开口，接入本地 `analyzeAudioBlobVad` 校验 `voicedRatio >= 0.35` 与停顿指标，可选动态调用 `/api/v1/ai/speaking-eval`），同时为 `ShadowDrill` 补接 `acousticVad` 防静音混关。
  2. 升级 `ParagraphWritingDrill.tsx`：移除静态 `providers/aiCoach` 导入，接入 `useAiCapabilityStatus()` + 动态 `import('../../services/aiGateway')` 调用真实 `/api/v1/ai/writing-eval`（未登录原页拉起 `<QuickCloudAuthSheet />`），并为 `chartSpec.chartType` 补齐 `'pie' | 'map' | 'mixed'`。
  3. `SpotAndFixDrill` 保持 100% 纯 UI 组件（零 `db.*` 调用），通过 `DrillResult.diagnosticErrorTags?: ErrorTag[]` 上报宿主 `MasteryUnitPlayer`，由宿主在非预览态统一携带 `atomId` 与 `module: 'clinic'` 写入 `recordMistakeEvent()`。

---

#### `P0-12` [AST 静态门禁陷阱] “标中性勾号”或正反例对比若写入 `"✓" / "✔" / "✕" / "★"` 字符将直接触发 `v94EditorialStudioContract.test.ts` 红灯
- **检出源**：子 Bot B
- **源码证据**：`web/tests/v94EditorialStudioContract.test.ts:16-17`（`FUNCTIONAL_EMOJI_RE = /\p{Extended_Pictographic}|\p{Emoji_Presentation}|[\u2600-\u27BF\u2300-\u23FF\u2B50]/u`） vs 规格书 §3.1.1（`L395`）。
- **阻断机理**：`"✓"` (`U+2713`)、`"\u2714"`、`"\u2715"`、`"\u2717"`、`"\u2605"`、`"\u26A0"` 全部命中 `[\u2600-\u27BF]`！任何 `.ts/.tsx` 出现此类字符字面量，Contract 1 AST 门禁立即挂红。
- **仲裁修订方案**：在规格书 §0.2 与 §3.1/3.2 显式规定：四阶完成态、`ContrastivePair` 正反标记、`SpotAndFixDrill` 反馈严禁使用 `U+2600–U+27BF` Unicode 符号字符，100% 使用 `lucide-react` `<Check />` / `<X />` / `<AlertTriangle />`（`stroke-[1.75]`）。

---

#### `P0-13` [Linter 冲突 & 清单覆写 & 单测缺口] 存量 27 条 Linter 冲突且对 V10 新包 0% 覆盖、`build_v8_packs.py` 重跑抹空 `manifest.json`、`contentVersion.test.ts` 等 8 个必改单测漏列
- **检出源**：子 Bot B + 子 Bot C
- **源码证据**：`scripts/lint_content.py:129-388, 1216-1281, 1303-1329`、`scripts/build_v8_packs.py:1265-1371`、`web/tests/contentVersion.test.ts:16-38`、`web/tests/conceptCardsFA.test.ts:239,247`、`web/tests/v8PacksAndTutorM1.test.ts:91`、`web/tests/v84IeltsCourseRevival.test.ts:99-150`、`web/tests/plannerM2.test.ts:685`、`web/tests/v9TrackRegistry.test.ts:39`、`web/tests/v9MultiTrackPacksAndExamTags.test.ts:292`、`web/tests/v9CrossTrackReflow.test.ts:193` vs 规格书 §5.1（`L520-L522`）、§5.2.2（`L535`）、§6（`L548-L561`）。
- **阻断机理**：
  1. `lint_content.py` 实有 **27 条规则**（非 15 条）：若按 §5.1 刷新 `foundation_spine.json` 或将 `sentence_builder.json` 改绑 `G01..G14`，`L-FOUNDATION-CLEAN`（锁死 39 卡）与 `L-SENTENCE-BUILDER`（锁死旧 12 讲 ID）即刻报错；同时 `collect_v8_mcqs()`、`L-LEN/L-LEN2/L-POS/L-PAREN/L-ANS/L-TFNG/L-SRC` 均按旧文件名硬编码遍历，**对 8 个 V10 新包覆盖率为 0%**！
  2. `scripts/build_v8_packs.py:1265` 仅保留硬编码元组内的 13 个可选键全量重写 `manifest.json`——单独重跑一次 `build_v8_packs.py` 就会把 8 个 V10 包哈希与新 `clinicAtomRegistry` 彻底抹空！
  3. `contentVersion.test.ts:16` 死锁 `/^8\.\d+\.\d+-[0-9a-f]{16}$/`，写入 `10.0.0-<16hex>` 当场红灯；且 §6 漏列上述 8 个单测文件。
- **仲裁修订方案**：
  1. **旧物理包冻结兼容**：保持 `v8/foundation_spine.json`（39 卡）、`v8/ielts_guides.json`、`v8/ielts_drills.json`、`v8/clinic_spelling_units.json` 原物理文件冻结只读（零破坏历史单测），V10 视图全面切流读取 8 个 `v8/*_course.json`；扩充 `L-SENTENCE-BUILDER` 的 `valid_spine_ids` 兼容 `G01..G14`，并在 `lint_content.py` 中新增 `collect_v10_mcqs_and_drills` 将 8 个 V10 新包全量接入 `L-LEN/L-LEN2/L-POS/L-PAREN/L-ANS/L-TFNG/L-LEAK/L-SRC/L-ATOM-REF`。
  2. 在 `scripts/build_v8_packs.py:1265` 同步登记 V10 8 个可选包键（或提取共享 `_manifest_merge.py`），确保构建链任意脚本幂等。
  3. 将 `contentVersion.test.ts`（放宽正则为 `/^(?:8|9|10)\.\d+\.\d+-[0-9a-f]{16}$/` 并纳入 8 个 V10 新包）、`v84IeltsCourseRevival.test.ts`、`plannerM2.test.ts`、`v8PacksAndTutorM1.test.ts`、`v9TrackRegistry.test.ts`、`v9MultiTrackPacksAndExamTags.test.ts`、`v9CrossTrackReflow.test.ts` 完整列入 §6 回归升级矩阵。

---

#### `P0-14` [并发写冲突 & 体量失控] `WP-3～WP-6` 存在 6 处跨包写冲突与门禁死锁，且全量 `1,975` 道结构化题（`~1.26M output tokens`）在 4 个大包内必致单会话 Token 溢出烂尾
- **检出源**：子 Bot C
- **源码证据**：规格书 §4.1–4.2（`L430-L514`）刚性配额核算 & §7（`L562-L589`）对照 `FoundationHubView.tsx`、`BenchmarkArenaHub.tsx`、`IeltsStrategyCoursePanel.tsx`。
- **阻断机理**：
  1. **6 处并发撞车与中间态死锁**：`WP-3` 与 `WP-4` 同改 `FoundationHubView.tsx`；`WP-5` 与 `WP-6` 共用同一个 `IeltsStrategyCoursePanel.tsx` 与 `BenchmarkArenaHub.tsx`（规格书把面板升级放到 `WP-6`，导致 `WP-5` 听/读新包无视图可测）；`WP-3~WP-6` 同时改写 `manifest.json`、`course_catalog_index.json`、`build_v10_mastery_courses.py` 与 `review_cache.json`；且 `WP-1` 若提前开启 `L-V10-STAGE`（断言 78 讲齐全），`WP-1~WP-5` 永远跑不绿 `lint_content.py`！
  2. **体量核算警报**：按 §4 刚性配额逐项累加，V10 全量须生产 **78 门四阶课 + 45 词根扩编 + 14 组三级辨音 = `1,975` 道结构化题/变式 + `36` 组慢镜头卡 + `28` 组升格手术卡 + `~2,800+` 条独立错项诊断（约 `7.8 万行` Python/JSON 数据，`~1.26M output tokens`）**。其中单 `WP-4`（784 题，`~360k tokens`）与单 `WP-5`（504 题 + 36 篇带做卡，`~420k tokens`）远超单次 Agent 会话高质输出极限（`15k~25k output tokens`），强跑必触发 120s SSE 断流、上下文压缩失忆及套话敷衍！
- **仲裁修订方案（重写 §7 实施路线图为「三阶段解耦 + 17 个零冲突物理数据分片 Shard」）**：
  - **Stage I · 引擎、视图与分片质检底座（串行 `WP-1 -> WP-2A -> WP-2B`，零大批量写题）**：
    - `WP-1`：动态 Schema/加载器、`courseCatalogResolver`、Router `?unit/&stage`、三端 `mergeAtomProgress`、`<details>` 四处收口、音频引擎多角色/防吞音/`audioSpriteRef`、`checkGapWordLimit` & `MatchingDrill(preserveOptionOrder)` 修复、`L-V10-*` 校验器（默认按已存在分片校验，`--strict-78` 留至总装开启）。
    - `WP-2A`：`MasteryUnitPlayer`、`WorkedExampleStepper`（含听力 Step 1 遮罩）、`BeforeAfterCritique`、`SpotAndFixDrill`、`micro_sentence_compose`、`speaking_cue_response`、`ParagraphWritingDrill` 在线 `writing-eval` 升级、`ConceptCardReviewStage` 三变式与回炉、`localPlannerL0` Stage 续排。
    - `WP-2B`：**一次性完成全部宿主视图切流**（`FoundationHubView`、`GrammarStudioView`、`SoundSpellingStudioView`、`VocabStudioView`、`RootsWorkshopView`、`BenchmarkArenaHub`、`IeltsStrategyCoursePanel`），每域挂载 1 讲黄金样板 Fixture 跑绿全套 Vitest——**此后内容生产期彻底冻结全部 `.tsx` 前端代码，零视图冲突！**
  - **Stage II · 17 个物理隔离数据源分片高并发生产（`WP-3A..3C`, `WP-4A..4E`, `WP-5A..5F`, `WP-6A..6D`）**：
    - 按 `scripts/v10_mastery_data/<domain>/shard_<NN>.py` 拆为 **17 个单文件独占分片**（每片严格控制在 **`4～5 讲`、`<= 120 题`、`~3,500–4,500 行`**：L2 语法 3 片 `G01-05 / G06-10 / G11-14`；L2 音拼 2 片 `P01-06 / SP01-04+14辨音`；L2 词汇 3 片 `M00+PM00 / roots_01_23 / roots_24_45+语料批注`；L3 听力 3 片 `IL01-06 / IL07-12 / IL13-17`；L3 阅读 3 片 `IR01-05 / IR06-09 / IR10-13`；L3 写作 2～3 片 `IW01-05 / IW06-09 / IW10-13`；L3 口语 2 片 `IS01-05 / IS06-09`）。
    - 子 Bot 仅写各自 `shard_<NN>.py` 与独立分片评审缓存 `scripts/resources/review/cache/v10_shards/<shard>.json`，通过无全局副作用的 `python3 scripts/build_v10_mastery_courses.py --validate-shard <path> --require-harper` 自检，**并行期严禁触碰 `web/public/packs/v8/*.json` 与 `manifest.json`**。
  - **Stage III · 单点确定性总装与 10.0.0 发版门禁（`WP-Final`）**：
    - 单点执行 `python3 scripts/build_v10_mastery_courses.py --assemble-all --strict-78` 生成 8 个 `v8/*.json` 与 `manifest.json`，递增 `web/package.json` & `package-lock.json` 至 `10.0.0`，全量通过 4 道发版门禁与 `git diff --exit-code`。

---

### 🟠 P1 级高价值修正项（12 项 —— 消除教学认知断层、补齐真题盲区与加固离线/UI 品质）

| 编号 | 领域 | 核实问题摘要（附源码/数据包锚点） | 仲裁修订方案（落入 `02_V10_TECHNICAL_SPECIFICATION.md`） |
| :--- | :--- | :--- | :--- |
| **`P1-01`** | L2 语法课纲顺序与死穴 | `G05`（被动+形式主语 `It is...that`）排在 `G06`（及物/不及物）、`G07`（非谓语）、`G10`（名从）之前造成严重未讲先用；`G13` 单讲塞入情态推测+虚拟+强调+半倒装过载；缺 `There be` 双谓语、代词单复数一致与远距主谓一致；丢失 `clinic_output_cards.json` 50 不规则动词表；`sentence_builder.json` 缺 `G02/G08/G12` 分组。（Bot A `A4-1/A4-2`） | 重排 `G04~G10`：`G04 及物/不及物配价` → `G05 时态体系` → `G06 主动与客观被动（剥离 It is...that）` → `G07 非谓语全景（从单谓语降级推导，禁用未教的定从省略话术）` → `G08 句子边界与逻辑副词` → `G09 定语从句` → `G10 名词性从句与形式主语 It is...that`；将“强调句与否定/Only 半倒装”并入 `G14`；在 `G01/G02/G03` 设 `There be` 双谓语、代词一致、远距主谓一致切片；`MasteryUnit` 增加可选 `referenceTable` 挂载 50 不规则动词表并重标定 `sentence_builder.json` 锚点。 |
| **`P1-02`** | L2 音拼与构词同义课纲 | ① `MinimalPairDrill.tsx:51` 仅支持单词对，无法渲染 §4.1.B“短语+整句三级辨音”，且 `-teen/-ty` 与 `P02/IL01` 三重重复；② `SP01~SP04` 漏掉高频死穴“词尾静音 `-e` 去留（`writing/argument vs manageable`）”，且视觉挑错拼词易致错误字形负迁移；③ 45 词根升级缺新 Schema，`M00` 缺伪否定词缀与同根双形容词（`economic/economical`），`PM00` 仅讲 4 类漏掉 `paraphrase_bank.json` 占 35% 的 `释义解释` 与 `数量表达`。（Bot A `A4-3/A4-4`） | ① 扩展 `V8MinimalPairItemSchema` 支持 `tier: 'word'\|'phrase'\|'sentence'` + `contextTemplate` + `speakSentence`，将重复 `-teen/-ty` 换为 `/ʌ/ vs /ɑː/`（或 `/ɒ/ vs /ɔː/`）；② `SP01` 纳入“静音 `-e` 派生去留”，`SP01~SP04` Stage 3 主力改用词形派生拼写输入（`gap_completion` + `spellDiff`）替代错词四选一；③ 补齐 45 词根升级 Schema（支持诊断单选+语境派生填空+3 变式卡，80% 或错题订正即通关），`M00` 增设同根双形容词/伪否定切片，`PM00` 扩为《六大同义改写机制导学》。 |
| **`P1-03`** | L3 雅思单讲时长防爆 | `L-V10-STAGE` 按顶层 `drill` 个数一刀切要求 `Stage 3 >= 6, Stage 4 >= 2`，而单个 `reading_endurance_sprint`（20m/14题）、`multi_question_passage`（4-5题）、`dictogloss + paragraph_writing`（25m）会使 `IR11~13 / IW01~13` 单讲膨胀至 45～75 分钟，击穿 Q9 `15~25m` 承诺。（Bot A `A5-4`） | `L-V10-STAGE` 改为按**有效子题点（`effectiveItems`）**核算（复合题按内部小题数计点，L3 `Stage 3 >= 6` 有效题点且 `>= 3` 组顶层 drill）；严禁在课内 Stage 4 直接内嵌 20 分钟整篇 `reading_endurance_sprint` 或 40 分钟整篇大作文阻塞通关，整篇计时模考统一经 `deepPracticeBridge` 跳往实战靶场。 |
| **`P1-04`** | L3 雅思真题考点与组件补洞 | ① 阅读缺 `YES/NO/NOT GIVEN` 与“带词库 `A-J` Summary”，`IR02` 引用不存在的“定位句快锁”，`MultiQuestionDrill.tsx` 超 200 词未启用 `lg:` `7:5` 双栏；② 写作 `IW03` 缺混合双图，`IW08` 缺 `Positive/Negative`，`IW11` 未区分纯客观双问与混合双问，且 `CausalChainDrill.tsx:85` 写死“因果链”与 Task 1 禁写原因冲突；③ 口语 9 讲缺占分 25% 的 `Pronunciation`（语调/重音核/停顿）。（Bot A `A5-3/A5-5`） | ① `tfng_guided` 增加 `mode?: 'TFNG'\|'YNNG'`，`gap_completion` 增加可选 `wordBank` 选词模式，明确 `IR02` 题型映射，为 `>180` 词 `MultiQuestionDrill` 启用 `lg:grid-cols-12` `7:5` 独立滚动双栏；② `IW03/IW08/IW11` 补入对应真题切片，`CausalChainDrill` 增加可选 `skillLabel`（Task 1 显示 `'数据对比/工序衔接组装'`）；③ `IS01` 增设 Pronunciation 语调重音切片，`IL01` 明确涵盖人名/街道逐字母拼写。 |
| **`P1-05`** | Stage 1/2 防假互动 & Stage 3 诊断 | Stage 1/2 若不校验微测完成度易退化为连点下一步；Stage 3 主力 `mcq_single` 漏接 `OptionDiagnosis`；`registry.tsx:36,40` 将 `mcq_single/gap_completion` 硬编码为 `'听力单选题'/'阅读原词填空'` 跨科失真。（Bot A `A1-4`） | Stage 1/2 须答对（或答错阅读病因后重选对）全部微测才置位掩码，`WorkedExampleStep` 支持可选关键步微判别；为 `mcq_single.questions[]` 增加 `distractorDiagnoses` 并映射错因回流 `ERROR_TAG_TO_ATOM_IDS` 至新 `G01..G14/P01..06/SP01..04`；`DRILL_KIND_LABELS` 改为跨科中性文案。 |
| **`P1-06`** | FSRS 音频变式 & 手术卡细节 | 语流/听力规则沉淀的 `ConceptVariantQuestion` 缺 `speakText` 变静音看字复习；`BeforeAfterCritique` 高频重词纯子串查找易错位，且 `reusableChunks` 缺 `exampleEn` 导致一键入 `colloc:` 卡无遮罩例句。（Bot A `A2-3/A3-3`, Bot B `P0-10`） | `ConceptVariantQuestionSchema` 增加可选 `speakText`；`CritiqueSurgeryPointSchema` 增加可选 `occurrence` 并在揭晓后编号联动高亮升格稿；`reusableChunks` 增加 `exampleEn`（入库 `colloc:` 卡自动生成 `clozePattern` 经 `maskAnswerInContextSentence` 遮罩）。 |
| **`P1-07`** | 目录原子预缓存 & 预热瘦身 | `course_catalog_index.json` 未入 `vite.config.ts:146` Workbox `globPatterns`，安装即断网时目录架空白；不剔除旧 `ielts_guides.json`（792 KB）与 `foundation_spine.json`（196 KB）会双份预热；`v9ColdStartAndPrewarmer.test.ts:332` 断言首个预热 URL 为 `ielts_drills.json`；7 个新课程包无体积门禁。（Bot C `C-03`, Bot B `P1-05`） | 将 `'packs/v8/course_catalog_index.json'` 加入 `vite.config.ts` `globPatterns` 原子预缓存；视图切流后从 `packPrewarmer.ts` 预热队列移除 `ielts_guides.json` 与 `foundation_spine.json`（保留 `ielts_drills.json` 居 IELTS 轨首位兼容单测）；在 `check_bundle_budget.py` 为 7 个课程包补齐实测上限门禁（单包 `raw <= 850 KB / gzip <= 190 KB`）。 |
| **`P1-08`** | 无精灵图 `DrillAudioBar` 精听体验 | `DrillAudioBar.tsx:181,220` 将句级进度、防透题锁标 `[data-transcript-locked="true"]` 与结算后逐句点播全部绑死 `hasSprite`，导致 V10 新增多角色 `audioScript` 无句数进度且结算后无法单句复听。（Bot C `C-08`） | `playDialogueScript` 增加 `onTurnChange` 回调；`DrillAudioBar.tsx` 在 `hasSprite \|\| audioScript?.length` 时统一提供播放中 `第 k / N 句` 指示、结算前防透题锁标，以及结算后（`allowTranscriptReveal`）单轮点播复听与显隐原文面板。 |
| **`P1-09`** | 第 4 处标尺栏收口与受控 `<details>` | §2.3 漏掉 `BenchmarkArenaHub.tsx:997-1017` 顶部第 4 处平铺标尺切换栏；顶栏菜单未在 `activeTrackId !== 'ielts'` 时自动展开；处于预览标尺时缺页内切回主航道引导。（Bot B `P1-01`） | 将 `BenchmarkArenaHub.tsx` 平铺标尺栏一并收进原生 `<details>`（保留 `data-benchmark-track-btn` 常驻 DOM）；四处统一采用 `useState + onToggle` 受控模式，并在 `trackId !== 'ielts'` 时自动展开及展示温和切回雅思主航道提示条。 |
| **`P1-10`** | Zod 联合类型安全 & 状态单调性 | 在 `zod@3.24.2` `z.discriminatedUnion` 子项上直接调 `.refine()` 会抛异常，但不校验又放任 `SpotAndFixDrill` 下标越界或漏配选项；回炉重看已过 Stage 或浏览 `exempt_by_cat` 单元会倒退 `lastStageIndex` 或误降级为 `in_progress`。（Bot B `P1-02/P1-03`, Bot A `A2-2`） | `ScaffoldedDrillSchema` 子项保持纯 `z.object`，在 `v10MasterySchema.ts` 顶层 `.superRefine()` 集中校验跨字段完整性（且 `SpotAndFixDrill` `input` 模式同时兼容输入局部修正词段或完整正确句）；`lastStageIndex` 按 `newMask` 首个未完成位计算，严禁将 `mastered` / `exempt_by_cat` 降级回 `in_progress`。 |
| **`P1-11`** | 自适应双栏容器 & 单层去套娃 | `MasteryUnitPlayer` 若写死 `max-w-3xl` 会挤爆 `>180` 词 `7:5` 双栏；多层组件嵌套易违反 `MASTER.md` 单层 `.surface-card` 铁律；直接从 `IeltsStrategyCoursePanel.tsx` 引 `HIGHLIGHT_ROLE_CLS` 会拖入千行重组件。（Bot B `P1-04`） | `MasteryUnitPlayer` 按当前步骤内容动态切换 `max-w-6xl`（`>180` 词长文启用 `lg:grid-cols-12` `7:5` 双栏）与 `max-w-3xl` 单流；单屏仅外层 1 个 `.surface-card`，内层用发丝线与 `border-l-2` 分割；将 `HIGHLIGHT_ROLE_CLS` 下沉至 `web/src/engine/semanticTokens.ts`。 |
| **`P1-12`** | `L-V10-*` 防漏检、缓存防脏写与 CI Harper | `L-V10-*` 未排除实验室折叠包、未覆盖 45 词根/14 辨音、忽略 `<4` 字符短语法答案词（`a/the/to/is`）泄题及高亮子串脱靶；`ReviewCache.save()`（`pipeline.py:626`）无脏检查每次刷写 `updatedAt` 污染 Git；`deploy.yml` 在 `npm ci` 前跑构建导致 CI 静默跳过 `harper.js`！（Bot C `C-10/C-11`） | 锁定 `L-V10-*` 仅扫 8 个 V10 包并覆盖词根/辨音、短功能词形态泄题、`diagnosisZh >= 85%` 唯一率、高亮/手术片段 100% 原文命中；为 `ReviewCache` 增加 `_dirty` 标记（零变更不落盘）；在 `deploy.yml` `npm ci` 后追加 `--verify-only --require-harper`（或接入 Vitest `harperBrowser.test.ts`）强制执行英语语法零错误门禁。 |

---

### 🔵 P2 级锦上添花微调项（4 项）

1. **`P2-01` · `#/today` 同日跨 Stage 实时推进体验**（Bot B `P2-01` + Bot C `C-04`）：`localPlannerL0.ts:477` 当日快照锁保留主任务 `atomId`，但按 `(atomId, stageIndex)` 生成 Stage 级 `FlowStepId`，并在渲染卡片时根据实时 `atomProgress.completedStagesMask` 动态展示当前待续接的 `Stage k / 4` 与跳转参数。
2. **`P2-02` · 一对多旧课号唯一首跳落点与新原子 CAT 免修表**（Bot A `A5-6` + Bot B `P0-09`）：在 `courseCatalogResolver.ts` 锁定一对多旧 ID 的唯一确定性落点（`L1.1 -> P04`、`L1.2 -> SP01`、`L1.3 -> M00`、`L6.3 -> IS03`、`L6.4 -> IS07`、`L6.8 -> IS09`、`out_double_verb -> G01`、`out_tense_passive -> G05`、`out_discourse_logic -> G08`），并为 `G01..G14 / P01..P06 / SP01..SP04` 标定 `catExemptDim` 与 `catExemptMinCefr`。
3. **`P2-03` · 查词背面笔记单调时间戳与精读篇数注释同步**（Bot B `P2-02` + Bot A `A5-6`）：`GlobalWordLookupLayer.tsx:536,589` 追加 `[本句语境]` 时改用 `nextMonotonicTimestamp(existingCard.updatedAt)`；将 `web/src/types/v8.ts:1098` 注释 `16 articles` 同步为真实的 `18 articles`。
4. **`P2-04` · `verify-pack` 脚本扩容**（Bot C `C-15`）：扩展 `web/package.json:11` 校验脚本覆盖 V8/V9/V10 全量包确定性校验与 `lint_content.py`。

---

## 三、`02_V10_TECHNICAL_SPECIFICATION.md` 必改章节精确映射清单（供一键修订定稿）

| 规格书章节 | 必须修订的具体条款 | 对应仲裁编号 |
| :--- | :--- | :--- |
| **§0 硬约束基线** | ① 补充 `app-v8` 仅余 `8.6 KB` 实测红线与动态 Schema 分包铁律；② 补充禁止 `U+2600–U+27BF` Unicode 勾叉字符（`"✓/✔/✕/★"`）铁律 | `P0-01`, `P0-12` |
| **§1.1–1.2 数据架构与 Schema** | ① 将课程包运行时 Schema 拆入独立按需加载的 `v10MasterySchema.ts` + `masteryCourseLoader.ts`；② 扩展 `V8ClinicAtomRegistryEntrySchema.group` 枚举；③ `errorTag` 统一绑定 `ErrorTagSchema`，持久化快照与构建期长度门禁解耦；④ `WorkedExampleSpec` 增加 `modality` 听力 Step 1 原文锁与 `audioSpriteRef`；⑤ `DialogueLineSchema` 增加 `accent/gender/pauseMs/ttsText`；⑥ `matching` 增加 `preserveOptionOrder`，`tfng_guided` 增加 `YNNG`，`gap_completion` 增加 `wordBank`，`chartSpec` 增加 `'pie'\|'map'\|'mixed'`，补齐 `micro_sentence_compose`、`speaking_cue_response`、三级辨音与 45 词根升级 Schema | `P0-01`, `P0-02`, `P0-03`, `P0-07`, `P0-08`, `P0-09`, `P0-10`, `P0-11`, `P1-02`, `P1-04`, `P1-06`, `P1-10` |
| **§1.3 存储、同步与 FSRS 回炉** | ① 锁定 `completedStagesMask` 每位仅在达标通关时置 `1`；② 修复 `atomStore.ts` 三处字面量覆写并规定三端（`syncMerge.js` + `syncEngine.ts` + `backupV8.ts`）同构单调合并 `mergeAtomProgress`；③ `FsrsCardRecord` 新增 `totalWrongCount / consecutiveWrongCount` 解决 `ts-fsrs` `lapses=0` 盲区，回炉先 `await onCommitGrade` 再跳转，轮换改用 `reps % N` 并同步旋转 `rawIndices` | `P0-04`, `P0-05`, `P1-10` |
| **§2 分包、路由与 `<details>`** | ① `course_catalog_index.json` 并入 Workbox `globPatterns` 原子预缓存，切流后从 `packPrewarmer` 剔除旧 `ielts_guides/foundation_spine`，校准 7 包真实体积预算（`<= 850 KB` raw）；② 冻结旧 V8 物理包文件不动，补齐一对多旧 ID 唯一映射并全链路打通 `Router.tsx` 的 `?unit=`、`&stage=` 与 `buildClinicHash`；③ 补上第 4 处 `BenchmarkArenaHub.tsx` `<details>` 受控收口 | `P0-02`, `P0-06`, `P0-13`, `P1-07`, `P1-09`, `P2-02` |
| **§3 播放器、原语与音频/排课** | ① `MasteryUnitPlayer` 动态 `max-w-6xl/3xl` 单层去套娃、无麦分母豁免与统一宿主级 `recordMistakeEvent`（严禁 `SpotAndFixDrill` 直写 DB）；② 补齐 `ConceptCardReviewStage`、`BeforeAfterCritique` 与拼写测验的 `data-no-context-ai` / `data-no-lookup`；③ 写入 `audioEngine.ts` 四项防吞音/防 GC/防 18s 腰斩/多角色异音分配契约与 `DrillAudioBar` 无精灵图逐句精听支持；④ 修复 `checkGapWordLimit` 序数日期与英式邮编正则；⑤ `localPlannerL0` 排除 `atom:ielts:*` 并支持同日 Stage 动态推进 | `P0-02`, `P0-07`, `P0-08`, `P0-09`, `P0-10`, `P0-11`, `P1-05`, `P1-08`, `P1-11`, `P2-01` |
| **§4 全量课程内容规格卡** | ① 重排 `G04~G10` 消除未讲先用、`G13` 减负并补入 `There be`/代词一致/远距主谓一致；② `SP01` 补静音 `-e` 并改用生成式派生拼写，`M00` 补双形容词/伪否定，`PM00` 扩为六大机制；③ L3 按有效子题点核定题量并将 20m/40m 整篇模考移至 `deepPracticeBridge`，补齐阅读 `YNNG`/词库 Summary、写作双图/`Positive-Negative`/混合双问、口语 `Pronunciation` | `P1-01`, `P1-02`, `P1-03`, `P1-04` |
| **§5–§7 构建、Linter、单测与工作包** | ① `build_v8_packs.py` 保留 V10 清单键，`ReviewCache` 加 `_dirty` 防污染，CI `npm ci` 后强制跑 Harper；② 8 个 V10 新包接入 `lint_content.py` 通用反作弊/版权规则并加固 `L-V10-*` 边界；③ §6 补齐 `contentVersion.test.ts` 等 8 个必改单测；④ **§7 重构为「Stage I 引擎与视图切流（WP-1, WP-2A, WP-2B）→ Stage II 17 个物理隔离内容分片并发生产 → Stage III 单点总装（WP-Final）」** | `P0-13`, `P0-14`, `P1-12`, `P2-04` |
