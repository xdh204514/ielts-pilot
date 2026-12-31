# English Pilot V10 教学深度重构详细技术与内容规格书（Rev 1.1 施工定稿版）

- **状态**：**Rev 1.1 — Construction-Ready Final Specification（已 100% 闭环合入 [`03_CROSS_REVIEW_ARBITRATION.md`](./03_CROSS_REVIEW_ARBITRATION.md) 全部 `14 P0 + 12 P1 + 4 P2` 仲裁裁决）**
- **关联顶层蓝图**：[`docs/v10/01_PEDAGOGICAL_DEPTH_BLUEPRINT.md`](./01_PEDAGOGICAL_DEPTH_BLUEPRINT.md)
- **源码核验基线**：Commit `f2a8778`（`main`），全量对齐 [`AGENTS.md`](../../AGENTS.md)、[`docs/DEVELOPMENT_GUARDRAILS.md`](../DEVELOPMENT_GUARDRAILS.md)、[`design-system/english-pilot/MASTER.md`](../../design-system/english-pilot/MASTER.md) 及 [`web/tests/v94EditorialStudioContract.test.ts`](../../web/tests/v94EditorialStudioContract.test.ts)

---

## 0. 源码事实核验基线与不可触碰硬约束（Hard Invariants）

任何子模块编码或数据分片构建前，必须严格遵守以下经源码与生产构建实测锁死的硬约束：

1. **JS 包体悬崖与动态 Schema 拆离防线（`P0-01` · [`scripts/check_bundle_budget.py`](../../scripts/check_bundle_budget.py) + [`web/vite.config.ts`](../../web/vite.config.ts)）**：
   - **实测生产基线**：首屏入口 `app-v8-*.js` 已达 **`241.4 KB` raw / `74.4 KB` gzip**（距 `250.0 KB` 硬上限**仅余 `8.6 KB`**）；`vendor-react-client` 已达 **`198.9 KB` raw**（距 `200.0 KB` 上限仅余 `1.1 KB`）；`BenchmarkArenaHub + drills/registry` 分包已达 **`159.6 KB` raw**（上限 `200.0 KB`）。
   - **严禁触碰 `web/vite.config.ts` 中 `manualChunks`**；严禁在 `App.tsx` 或 `GlobalWordLookupLayer.tsx` 顶层静态导入 `sync/authClient`、`sync/syncEngine`、`providers/aiCoach`、`services/aiGateway` 或任何 V10 课程组件。
   - **动态 Schema 物理隔离铁律**：因 `App.tsx -> db/db.ts -> db/schema.ts -> types/v8.ts -> types/curriculum.ts` 属于首屏同步静态导入链，**严禁将 V10 课程包运行时 Zod Schema（`MasteryUnitSchema`、`WorkedExampleSpecSchema`、`BeforeAfterCritiqueSpecSchema` 等）直接写入 `curriculum.ts` 或 `v8.ts`**！必须复刻 [`web/src/db/schema.ts:1310-1314`](../../web/src/db/schema.ts#L1310-L1314)（`loadV8TrackPack` 动态 `import('../types/trackPackSchema')`）模式，将其独立置于 `web/src/types/v10MasterySchema.ts` 并由 `web/src/db/masteryCourseLoader.ts`（**严禁从 `web/src/db/db.ts` 桶文件重导出**）按需动态 `import()` 校验；`courseCatalogResolver.ts` 严控 **`<= 1.5 KB` minified**（连续课号采用纯算术偏移映射，零中文标题硬编码）。
   - 全站新增路由/面板/重题型组件 `100%` 使用 [`web/src/app/lazyWithRetry.ts`](../../web/src/app/lazyWithRetry.ts) 拆出独立异步 chunk（**严禁裸写 `React.lazy` 或 `import { lazy } from 'react'`**）。
2. **Editorial Studio AST 静态门禁与零 Unicode 符号陷阱（`P0-12`, `P1-11` · [`web/tests/v94EditorialStudioContract.test.ts`](../../web/tests/v94EditorialStudioContract.test.ts)）**：
   - **零 Emoji 与零 `U+2600–U+27BF` 符号红线**：Contract 1 的 `FUNCTIONAL_EMOJI_RE` 扫描全仓 `web/src/**/*.{ts,tsx}` 字符串与 JSX 文本，**`"✓" (U+2713)`、`"✔" (U+2714)`、`"✕" (U+2715)`、`"✗" (U+2717)`、`"★" (U+2605)`、`"⚠" (U+26A0)` 均会直接触发单测挂红**！所有勾号、叉号、警示、音频与步骤图标 `100%` 使用 `lucide-react` 矢量组件（`<Check />`、`<X />`、`<AlertTriangle />` 等，`stroke-[1.75]`，`aria-hidden="true"`）。
   - 严禁出现 `blue-600`、`font-extrabold`、`slate-900`、`bg-slate-50/50` 或 `*-50` 彩色浅底卡片（知识卡仅用 `--surface-card` + `SEMANTIC_TOKENS` `6px` 圆点）；将句法高亮样式 `HIGHLIGHT_ROLE_CLS` 统一收口至 [`web/src/engine/semanticTokens.ts`](../../web/src/engine/semanticTokens.ts)，严禁跨视图反向导入千行大文件。
   - 每一个含 `truncate` 或 `line-clamp-*` 的 JSX 节点（或其祖先）必须携带非空 `title` 或 `<Tooltip>`；`web/src/` 全仓 **严禁 JS 正则后行断言（`(?<=` 或 `(?<!`）**。
   - 英文篇章、题干、正反例句挂载本地离线 `Crimson Pro` 衬线栈（`font-editorial-serif`），作答区 `>= 15px`、触控高度 `>= 44px`；严格执行**单层 `.surface-card` 去套娃**，长短语料按 **`> 180` 词宽屏 `max-w-6xl`（`lg:grid-cols-12` `7:5` 双栏） vs `<= 180` 词 `max-w-3xl` 居中单流** 动态自适应。
3. **五重防透题与四处受控 `<details>` DOM 契约（`P0-09`, `P1-09` · [`docs/DEVELOPMENT_GUARDRAILS.md`](../DEVELOPMENT_GUARDRAILS.md)）**：
   - 一切提示、句法线索、慢镜头后续步骤（Step `2..N`）、听力慢镜头台词原文（`modality === 'listening'` 时 Step 1 **严禁挂载台词 DOM**）、`McqDrill`/`MatchingDrill` 有声题原文（`!hasAudio || isFinal`）、`BeforeAfterCritique` 升格稿与手术结果初始态必须隐藏，切换题目/单元/重试轮次时强制重置并调用 `stopAllAudio()`。
   - 未揭晓的题干、待找错原句、Stage 1/2 微验、`BeforeAfterCritique`（未全揭晓前）与 `ConceptCardReviewStage`（`!answered`）统一挂载 `data-no-context-ai="true"`；一切拼写/词形输入与辨形测验统一挂载 `data-no-lookup="true"`（防止双击调出离线词典拼写纠错直接泄题）。
   - 预览与“已通关再复习”严禁预填答案（`freeNavigation` 与本轮空白答题态严格解耦）。
   - **全部 4 处标尺切换入口**（`FirstDayExperience.tsx`、`SystemSettingsView.tsx`、`App.tsx` 顶栏标尺下拉菜单、**`BenchmarkArenaHub.tsx:997-1017` 顶部平铺标尺栏**）均须采用受控**原生 `<details open={labOpen} onToggle={...}>` 默认折叠保 DOM**，确保 `[data-onboarding-track-btn="cet4"]`、`[data-settings-track-btn]`、`[data-benchmark-track-btn]`、`[data-header-track-pill="true"]` 100% 常驻 DOM。
4. **旧物理包冻结与 PWA 原子预缓存契约（`P0-13`, `P1-07`）**：
   - V10 新增的 8 个 JSON 数据包统一置于 `web/public/packs/v8/` 下并登记至 `v8/manifest.json`（零修改适配 Workbox `ielts-data-packs-v8-2` `maxEntries: 64` 与 `packPrewarmer.ts`）；其中轻量目录 `packs/v8/course_catalog_index.json`（`<= 30.0 KB`）同步加入 `web/vite.config.ts:146` Workbox `globPatterns` 原子预缓存。
   - **冻结旧物理包只读不动**：`v8/foundation_spine.json`（39 卡）、`v8/ielts_guides.json`、`v8/ielts_drills.json`、`v8/clinic_spelling_units.json` 原文件保持字节级不动，100% 兼容存量 27 条 Linter 规则与历史包回归测试。

---

## 1. 核心数据架构与双层解耦 TypeScript / Zod Schema 契约

为严守首屏 `8.6 KB` 余量红线（`P0-01`）与云同步/备份反序列化安全（`P0-03`, `P1-10`），V10 Schema 严格拆分为 **「§1.1 首屏轻量契约扩展（总增量 `< 1.5 KB`）」** 与 **「§1.2 动态按需加载的课程构建/运行时强校验 Schema（`v10MasterySchema.ts`）」** 两层。

### 1.1 首屏轻量契约与 `ScaffoldedDrill` 纯对象微扩展（`pack.ts` / `curriculum.ts` / `v8.ts`）

1. **`ErrorTagSchema` 下沉共享（`P0-03` · `web/src/types/pack.ts`）**：
   - 将原 `web/src/types/v8.ts:311-335` 的 `LEGACY_ERROR_TAGS` 与 `ErrorTagSchema` 下沉至 `web/src/types/pack.ts`（`v8.ts` 原名重导出保持 100% 兼容），供 `curriculum.ts` 与 `v10MasterySchema.ts` 统一引用，彻底杜绝非法无命名空间 `errorTag` 流入 `mistakeLedger` 导致备份恢复崩溃（顺带将 `v8.ts:1098` 历史注释 `16 articles` 同步为 `18 articles`，`P2-03`）。
2. **`V8ClinicAtomRegistryEntrySchema.group` 枚举扩展与跨标尺硬隔离（`P0-02` · `web/src/types/v8.ts:508`）**：
   ```ts
   export const V8ClinicAtomGroupSchema = z.enum([
     'spelling_redline',
     'syntax_tree',
     'output_redline',
     'phonetics_clinic',
     'root_family',
     'paraphrase_bank',
     // V10 新增课程原子分组（防止首屏 loadV8Manifest() ZodError 白屏）
     'l2_grammar_course',
     'l2_phonetics_course',
     'l2_spelling_course',
     'l2_morphology_course',
     'l2_paraphrase_course',
     'ielts_strategy_course',
   ]);
   ```
   - **跨轨隔离硬护栏**：在 [`web/src/engine/localPlannerL0.ts:272`](../../web/src/engine/localPlannerL0.ts#L272)、[`web/src/db/atomStore.ts:105`](../../web/src/db/atomStore.ts#L105)（CAT 免修下发）以及 L2 基础书架掌握度统计中，统一追加过滤条件 `!a.atomId.startsWith('atom:ielts:') && a.group !== 'ielts_strategy_course'`，严禁 52 门 L3 雅思方法课混入通用英语或四六级用户的 L2 每日基础排课。
3. **`curriculum.ts` 音频指针、多角色对话与既有题型向后兼容扩展（`P0-07`, `P0-08`, `P0-10`, `P0-11`, `P1-02`, `P1-04`, `P1-05`, `P1-10`）**：
   - **Zod `discriminatedUnion` 铁律（`P1-10`）**：`zod@3.24.2` 的 `z.discriminatedUnion('kind', [...])` 要求所有分支必须为纯净 `ZodObject`，**严禁在任何分支子项上直接调用 `.refine()` 或 `.superRefine()`**（跨字段下标完整性一律交由 `v10MasterySchema.ts` 顶层与 `lint_content.py` 校验）。
   ```ts
   /** P0-07: 不可变真音频精灵图指针（解耦新课号/混排题号与物理 MP3 cue.drillIndex） */
   export const AudioSpriteRefSchema = z.object({
     stageId: z.string().min(1),          // 如 'stage_4' | 'stage_6'
     lessonId: z.string().min(1),         // 如 'L4.1' | 'L6.5'
     sourceDrillIndex: z.number().int().nonnegative(),
   });
   export type AudioSpriteRef = z.infer<typeof AudioSpriteRefSchema>;

   /** P0-08: 扩展多角色对话行（支撑异性多音色池、句间停顿与数字/邮编朗读文本分离） */
   export const DialogueLineSchema = z.object({
     speaker: z.enum(['A', 'B', 'C']),
     text: z.string().min(1),
     ttsText: z.string().min(1).optional(),
     accent: z.enum(['en-GB', 'en-US', 'en-AU']).optional(),
     gender: z.enum(['female', 'male']).optional(),
     pauseMs: z.number().int().min(0).max(3000).optional(),
   });

   /** P0-03: 持久化/首屏层宽松干扰项诊断（构建期 >=6 字与唯一性由 v10MasterySchema 严控） */
   export const OptionDiagnosisLooseSchema = z.object({
     optionIndex: z.number().int().nonnegative(),
     errorTag: ErrorTagSchema.optional(),
     diagnosisZh: z.string().min(1),
   });
   export type OptionDiagnosis = z.infer<typeof OptionDiagnosisLooseSchema>;
   ```
   - **既有 `ScaffoldedDrillSchema` 分支字段微扩充**：
     - `minimal_pair`（及 `v8.ts` 中 `V8MinimalPairItemSchema`）：`items[]` 增加 `tier: z.enum(['word', 'phrase', 'sentence']).default('word')`、`contextTemplate: z.string().optional()`（如 `"Please put the ____ on the desk."`）、`speakSentence: z.string().optional()`（`P1-02`）；
     - `mcq_single`：`questions[]` 增加 `distractorDiagnoses: z.array(OptionDiagnosisLooseSchema).default([])`（`P1-05`）；
     - `matching`：增加 `preserveOptionOrder: z.boolean().optional()`（`IR07` 段落信息配对设为 `true`，禁止打乱 `Paragraph A..G` 导致键帽错判，`P0-10`）；
     - `tfng_guided`：增加 `mode: z.enum(['TFNG', 'YNNG']).default('TFNG')`，`answer` 扩为 `z.enum(['TRUE', 'FALSE', 'NOT GIVEN', 'YES', 'NO'])`（`P1-04`）；
     - `gap_completion`：增加 `wordBank: z.array(z.string().min(1)).optional()`（支撑雅思带词库 `A–J` Summary 选词填空，`P1-04`）；
     - `causal_chain_builder`：增加 `skillLabel: z.string().optional()`（Task 1 图表/工序课自定义为 `'数据对比逻辑链'` / `'工序衔接链'`，避免误导考生在 Task 1 脑补原因，`P1-04`）；
     - `paragraph_writing`：`chartSpec.chartType` 扩为 `z.enum(['line', 'bar', 'table', 'process', 'pie', 'map', 'mixed'])`，新增可选 `mapComparisonSpec` / `secondChartSpec`（`P0-11`, `P1-04`）。
   - **新增 3 个纯 `z.object` 交互题型分支（在 `registry.tsx` 既有 19 种交互题型基础上扩充至 22 种）**（在 `registry.tsx` 中对应组件均经 `lazyWithRetry()` 按需异步挂载，确保 `BenchmarkArenaHub` `159.6 KB` 分包零膨胀；同时将 `DRILL_KIND_LABELS` 中 `mcq_single` / `mcq_multi` / `gap_completion` 改为跨科中性的 `'单项选择'` / `'多项选择'` / `'精准填空'`，`P0-01`, `P0-11`, `P1-05`）：
     ```ts
     // V10 #20: 句内点选找病灶 + 微改写训练器（纯 UI 组件，零 DB 直写）
     z.object({
       kind: z.literal('spot_and_fix'),
       title: z.string().default('病灶定位与升格改写'),
       zhIntent: z.string().min(1),
       segments: z.array(z.string().min(1)).min(4).max(8),
       flawedSegmentIndex: z.number().int().nonnegative(),
       grammarHint: z.string().default(''),
       fixMode: z.enum(['choice', 'input']).default('choice'),
       fixOptions: z.array(z.string().min(1)).optional(),
       correctFixIndex: z.number().int().nonnegative().optional(),
       distractorDiagnoses: z.array(OptionDiagnosisLooseSchema).default([]),
       acceptedFixes: z.array(z.string().min(1)).default([]),
       correctedFullSentence: z.string().min(1),
       explanationZh: z.string().min(1),
       errorTag: ErrorTagSchema.optional(),
       source: SourceMetaSchema.optional(),
     }),
     // V10 #21: Stage 4 主动汉译英微造句（复用 evaluateSentenceBuilderInput 双谓语/必含结构离线判分 + 可选在线 sentence-eval）
     z.object({
       kind: z.literal('micro_sentence_compose'),
       title: z.string().default('汉译英主动微造句'),
       zhPrompt: z.string().min(1),
       scene: z.string().default(''),
       keySkeleton: z.string().default(''),         // 默认隐藏，用户主动点开
       hintKeywords: z.array(z.string()).default([]), // 默认隐藏，用户主动点开
       requiredPatterns: z.array(z.string().min(1)).min(1),
       acceptableAnswers: z.array(z.string().min(1)).min(1),
       naturalRef: z.string().min(1),
       formalRef: z.string().default(''),
       pitfallTip: z.string().min(1),
       errorTag: ErrorTagSchema.optional(),
       source: SourceMetaSchema.optional(),
     }),
     // V10 #22: Stage 4 关键词脱稿口语自述（接入本地 acousticVad 发声比校验 + 可选在线 speaking-eval）
     z.object({
       kind: z.literal('speaking_cue_response'),
       title: z.string().default('提示词脱稿开口自述'),
       partLabel: z.enum(['Part 1', 'Part 2', 'Part 3']).default('Part 1'),
       promptEn: z.string().min(1),
       promptZh: z.string().min(1),
       cueKeywords: z.array(z.string().min(1)).min(2).max(6), // 默认折叠，按需点开或作白板提示
       targetSeconds: z.number().int().min(10).max(120).default(25),
       minVoicedRatio: z.number().min(0.2).max(0.8).default(0.35),
       modelResponseEn: z.string().min(15),                   // 提交/自评后才揭晓
       modelResponseZh: z.string().min(5),
       upgradedChunks: z.array(z.object({ phrase: z.string().min(1), zh: z.string().min(1) })).default([]),
       source: SourceMetaSchema.optional(),
     }),
     ```
   - `DrillResult` 接口（`curriculum.ts`）扩展可选 `diagnosticErrorTags?: ErrorTag[]`，供纯 UI 题型向宿主 `MasteryUnitPlayer` 上报精准错因（`P0-11`）。

---

### 1.2 动态按需加载的 V10 课程强校验 Schema 与加载器（`v10MasterySchema.ts` + `masteryCourseLoader.ts`）

1. **独立加载器契约（`P0-01` · `web/src/db/masteryCourseLoader.ts`）**：
   - **严禁在 `web/src/db/db.ts` 中 `export * from './masteryCourseLoader'`**；仅由懒加载的工坊视图、`IeltsStrategyCoursePanel` 与 `MasteryUnitPlayer` 直接引入。
   - 内部维护模块级 `Map<string, Promise<unknown>>` 缓存，并通过 `registerV8CacheClearHook(() => masteryCache.clear())` 挂载至 `schema.ts` 的 `clearV8MemoryCaches()`，保证单测隔离与版本热更一致：
     ```ts
     export async function loadV10MasteryPack(packKey: V10CoursePackKey): Promise<V10MasteryCoursePack> {
       const cached = masteryPackCache.get(packKey);
       if (cached) return cached;
       const task = (async () => {
         const manifest = await loadV8Manifest().catch(() => null);
         const url = resolvePackUrl(`v8/${packKey}.json`, manifest);
         const [raw, { parseV10MasteryCoursePack }] = await Promise.all([
           fetchJsonPack(url),
           import('../types/v10MasterySchema'),
         ]);
         return parseV10MasteryCoursePack(raw);
       })();
       masteryPackCache.set(packKey, task);
       task.catch(() => masteryPackCache.delete(packKey));
       return task;
     }
     ```
2. **`web/src/types/v10MasterySchema.ts` 构建与加载期严格 Schema（`P0-03`, `P0-07`, `P0-09`, `P1-01`, `P1-02`, `P1-05`, `P1-06`, `P1-10`）**：
   ```ts
   export const OptionDiagnosisStrictSchema = z.object({
     optionIndex: z.number().int().nonnegative(),
     errorTag: ErrorTagSchema.optional(),
     /** P0-03: 下限校准为 >= 6 字符（兼容“原词重现陷阱”等精炼术语，同时拦截“错误”等敷衍空话） */
     diagnosisZh: z.string().min(6),
   });

   export const DiagnosticQuickCheckStrictSchema = z.object({
     questionId: z.string().min(1),
     question: z.string().min(1),
     options: z.array(z.string().min(1)).min(3).max(4),
     correctIndex: z.number().int().nonnegative(),
     whyCorrectZh: z.string().min(10),
     distractorDiagnoses: z.array(OptionDiagnosisStrictSchema).min(2),
     speakText: z.string().optional(),
   });

   export const WorkedExampleStepSchema = z.object({
     stepId: z.string().min(1),
     stepBadge: z.string().min(1),
     instructionZh: z.string().min(1),
     focusHighlights: z.array(SlideHighlightSchema).default([]),
     eliminatedDistractors: z
       .array(
         z.object({
           label: z.string().min(1),
           trapTypeZh: z.string().min(1),
           reasonZh: z.string().min(6),
         })
       )
       .default([]),
     /** P1-05: 关键推演步可选微判别（答对或阅读诊断后解锁下一步，防无脑连点） */
     stepQuickCheck: DiagnosticQuickCheckStrictSchema.optional(),
     takeawayRuleZh: z.string().optional(),
   });

   export const WorkedExampleSpecSchema = z.object({
     exampleId: z.string().min(1),
     /** P0-09: 区分阅读与听力模态；listening 模态在未达 revealTranscriptAtStep 前严禁挂载台词 DOM！ */
     modality: z.enum(['reading', 'listening']).default('reading'),
     revealTranscriptAtStep: z.number().int().positive().optional(), // 默认 steps.length（最后一步才揭晓台词）
     title: z.string().min(1),
     questionTypeLabel: z.string().min(1),
     contextPassageOrTranscript: z.string().min(1),
     audioSpriteRef: AudioSpriteRefSchema.optional(), // P0-07
     audioScript: z.array(DialogueLineSchema).optional(),
     speakText: z.string().optional(),
     questionStem: z.string().min(1),
     options: z.array(z.string().min(1)).optional(),
     /** P0-09: 仅在走完全部 steps 后才渲染最终答案总结 */
     answerSummaryZh: z.string().min(1),
     steps: z.array(WorkedExampleStepSchema).min(3).max(5),
   });

   export const CritiqueSurgeryPointSchema = z.object({
     pointId: z.string().min(1),
     flawedSpan: z.string().min(1),
     /** P1-06: 指定匹配第几次出现（1-based），解决短高频词在原稿重复出现时高亮错位 */
     occurrence: z.number().int().positive().default(1),
     criterionBadge: z.string().min(1),
     whyWeakZh: z.string().min(10),
     surgeryActionZh: z.string().min(6),
     upgradedSpan: z.string().min(1),
     upgradedOccurrence: z.number().int().positive().default(1),
   });

   export const BeforeAfterCritiqueSpecSchema = z.object({
     critiqueId: z.string().min(1),
     title: z.string().min(1),
     promptContextZh: z.string().min(1),
     beforeLabel: z.string().default('Band 5.5 典型中式原稿'),
     draftBefore: z.string().min(15),
     afterLabel: z.string().default('Band 7.0+ 手术升格稿'),
     draftAfter: z.string().min(15),
     speakTextAfter: z.string().optional(),
     surgeryPoints: z.array(CritiqueSurgeryPointSchema).min(2).max(5),
     /** P1-06: 必带完整真句 exampleEn，确保一键收入 FSRS colloc: 卡时自动生成挖空遮罩例句 */
     reusableChunks: z
       .array(
         z.object({
           phrase: z.string().min(1),
           zh: z.string().min(1),
           exampleEn: z.string().min(8),
           exampleZh: z.string().optional(),
         })
       )
       .default([]),
   });

   export const ConceptVariantQuestionStrictSchema = z.object({
     variantId: z.string().min(1),
     question: z.string().min(1),
     options: z.array(z.string().min(1)).min(3).max(4),
     correctIndex: z.number().int().nonnegative(),
     whyCorrectZh: z.string().min(10),
     distractorDiagnoses: z.array(OptionDiagnosisStrictSchema).min(2),
     /** P1-06: 支撑语流/重音/听力规则卡在 FSRS 复习时有声播放 */
     speakText: z.string().optional(),
     exampleSentence: z.string().optional(),
     exampleZh: z.string().optional(),
   });

   /** P1-01: 静态速查抽屉表（用于在 G05/G06 无损保留原 50 高频不规则动词速查表等参考资产） */
   export const MasteryReferenceTableSchema = z.object({
     tableId: z.string().min(1),
     toggleLabelZh: z.string().min(1), // 默认折叠，切题/切阶重置为 false
     columns: z.array(z.string().min(1)).min(2).max(5),
     rows: z.array(z.array(z.string())).min(3),
   });

   export const StageDrillEntrySchema = z.object({
     drillId: z.string().min(1),
     tierLabel: z.enum(['locate', 'discriminate', 'transform', 'transfer']).default('discriminate'),
     branchTag: z.string().min(1),
     /** P0-07: 原声精灵图不可变引用指针 */
     audioSpriteRef: AudioSpriteRefSchema.optional(),
     errorTags: z.array(ErrorTagSchema).default([]),
     drill: ScaffoldedDrillSchema,
   });
   ```
   - **45 词根族深度升级 Schema（`P1-02` · 并入 `l2_morphology_paraphrase_course.json`）**：
     ```ts
     export const V10RootFamilyPracticeSchema = z.object({
       rootId: z.string().min(1),
       atomId: z.string().min(1), // 如 'atom:root:spect'
       root: z.string().min(1),
       originLang: z.enum(['Latin', 'Greek']),
       coreMeaningZh: z.string().min(1),
       affixMatrixNoteZh: z.string().min(15), // 前缀方向 + 后缀词性派生矩阵拆解
       members: z.array(V8RootMemberWordSchema).min(6),
       /** 每族 6~8 道递进题：构词推导单选(带错项诊断) -> 同根易混词辨析 -> 真句派生词形填空 */
       tieredDrills: z.array(StageDrillEntrySchema).min(6).max(8),
       fsrsDeposit: MasteryRuleDepositSchema, // 3 道同构变式题
       passThresholdPct: z.number().int().default(80),
       source: SourceMetaSchema,
     });
     ```
   - **顶层 `.superRefine()` 跨字段完整性断言（`P1-10`）**：在 `MasteryUnitSchema.superRefine(...)` 与 `V10RootFamilyPracticeSchema.superRefine(...)` 中集中校验：① 所有选择题 `correctIndex < options.length` 且每个 `idx !== correctIndex` 均在 `distractorDiagnoses` 中有唯一对应项；② `spot_and_fix` 满足 `flawedSegmentIndex < segments.length`，`choice` 模式下 `fixOptions` (`3..4`) 与 `correctFixIndex` 合法，`input` 模式下 `acceptedFixes.length >= 1`；③ `BeforeAfterCritique` 每个 `flawedSpan` 按 `occurrence` 在 `draftBefore` 中真实命中。

---

### 1.3 Dexie 存储、三端同构单调合并与 FSRS 错次/变式回炉契约

不修改任何 Dexie 索引键路径，保持 `IeltsPilotDB_V8` `version(3)` 原位兼容：

1. **四阶达标位掩码唯一语义与单调状态格（`P0-04`, `P0-10`, `P1-05`, `P1-10`）**：
   - `AtomProgressRecordSchema`（`web/src/types/v8.ts:83`）新增可选字段：
     - `completedStagesMask?: number`（`0..15` 四位掩码：`bit0=Stage1, bit1=Stage2, bit2=Stage3, bit3=Stage4`）；
     - `lastStageIndex?: 1 | 2 | 3 | 4`。
   - **位掩码置位硬规则**：`bit k` **仅在 Stage `k+1` 达到通关门槛时才允许置为 `1`**：
     - Stage 1 / Stage 2：完成该阶全部必答 `entryQuickCheck` / `microCheck` / `stepQuickCheck`（答错须阅读病因诊断后重选正确，防止无脑连点下一步假通关，`P1-05`）；
     - Stage 3 / Stage 4：计分题（剔除 `skipped === 'no_mic' || skipped === 'self_report'` 豁免项，`P0-10`）首答正确率 `>= passThresholdPct (80%)`，或在本阶末尾错题重修队列中 `100%` 订正清零。
     - 若中途退出或未达标，**绝不置位该 Stage bit**；`lastStageIndex` 始终按 `firstUnfinishedStage(newMask)`（即最低位为 `0` 的 Stage `1..4`，全满时为 `4`）计算，防止用户从 FSRS 回炉重看 Stage 2 时把续学游标从 Stage 4 倒退回 Stage 2；且一旦原记录已处于 `'mastered'` 或 `'exempt_by_cat'`，重逛任意 Stage **严禁将其 `status` 降级回 `'in_progress'`**（`P1-10`）。
2. **`atomStore.ts` 防抹空修复与三端同构单调合并 `mergeAtomProgress`（`P0-04`）**：
   - 修复 [`web/src/db/atomStore.ts`](../../web/src/db/atomStore.ts) 中 `recordAtomProgress`（L62）、`setAtomCooldown`（L88）、`applyCatExemptionsToAtoms`（L122）三处手写对象字面量，强制保留 `...prev` 已有的 `completedStagesMask` 与 `lastStageIndex`（当 `markMastered === true` 时兜底写入 `completedStagesMask: (prev?.completedStagesMask ?? 0) | 0b1111`）。
   - 在 **服务端 [`web/functions/_lib/syncMerge.js`](../../web/functions/_lib/syncMerge.js)**、**客户端拉取合并 [`web/src/sync/syncEngine.ts:1043`](../../web/src/sync/syncEngine.ts#L1043)** 与 **备份智能合并 [`web/src/db/backupV8.ts:787-802`](../../web/src/db/backupV8.ts#L787-L802)** 三端同步落地完全同构的 `mergeAtomProgress(existing, incoming)`：
     1. `mergedMask = ((existing.completedStagesMask ?? 0) | (incoming.completedStagesMask ?? 0)) & 0b1111`；
     2. `status` 按单调状态格 `not_started(0) < in_progress(1) < exempt_by_cat(2) < mastered(3)` 取高值，且**只要 `mergedMask === 0b1111` 强制提升 `mergedStatus = 'mastered'`**（彻底消除 Mac 学 Stage 1+2、iPad 学 Stage 3+4 合并后卡死在 `in_progress` 的死锁）；
     3. `masteryScore = Math.max(existing.masteryScore ?? 0, incoming.masteryScore ?? 0, mergedStatus === 'mastered' ? 85 : 0)`，`attempts = Math.max(existing.attempts ?? 0, incoming.attempts ?? 0)`；
     4. **防早退丢位**：即使 `incoming.updatedAt <= existing.updatedAt`，只要 `mergedMask !== (existing.completedStagesMask ?? 0)` 或 `mergedStatus !== existing.status`，必须强制执行合并写入；客户端检测到合并后首次跃迁至 `'mastered'` 时，异步幂等触发对应单元的 `enrollMasteryRuleVariants()`。
3. **持久化宽 Schema 与 FSRS 真实错次追踪、无盲区轮换及回炉落账（`P0-03`, `P0-05`, `P1-06`）**：
   - **持久化宽反序列化（`P0-03` · `web/src/types/v8.ts`）**：`CardSnapshotV8Schema` 中追加的 `conceptVariants` 与 `remediationRoute` 内部所有字符串统一使用 `z.string().min(1)`（零 `.min(6)/.min(10)` 长度限制，数组不加 `.min(3)` 硬卡点），确保任何版本快照在云端拉取或备份导入时 `100%` 零丢卡。
   - **破解 `ts-fsrs` 新卡 `lapses=0` 死锁（`P0-05`）**：在 `FsrsCardRecordSchema`（`v8.ts:219`）新增可选非索引计数字段：
     ```ts
     totalWrongCount: z.number().int().nonnegative().optional(),
     consecutiveWrongCount: z.number().int().nonnegative().optional(),
     ```
     在 `gradeFsrsCard()`（非 `practiceOnly` 正式评分）中：当 `ratingNum === 1` 时 `totalWrongCount = (prev ?? 0) + 1`、`consecutiveWrongCount = (prev ?? 0) + 1`；当 `ratingNum >= 3` 时重置 `consecutiveWrongCount = 0`。
   - **[`ConceptCardReviewStage.tsx`](../../web/src/features/vocab/ConceptCardReviewStage.tsx) 轮换、洗牌映射与回炉提交流程（`P0-05`）**：
     1. **无奇偶盲区变式轮换**：采用 `variantIdx = (card.reps + practiceAheadRound) % variants.length`（`card.reps` 每次正式评分严格 `+1`，消除 `(reps + lapses)` 在 `State.Review` 答错时步进 `+2` 漏掉奇数变式的缺陷）；若当前变式含 `speakText`，题干旁渲染 `lucide-react` `<Volume2 />` 朗读按钮（`P1-06`）。
     2. **洗牌原始下标同步旋转**：升级 [`fsrsScheduler.ts:shuffleConceptOptionsForReview`](../../web/src/engine/fsrsScheduler.ts#L90) 返回 `{ options: string[]; correctIndex: number; rawIndices: number[] }`，在防连续同序左旋 1 位分支中**同步旋转 `rawIndices`**，选错显示项 `pickedDisplayIdx` 时严格按 `rawPickedIdx = shuffled.rawIndices[pickedDisplayIdx]` 查找 `distractorDiagnoses`。
     3. **先落账再跳转回炉**：本轮答错后，若 `(card.lapses >= 2) || ((card.consecutiveWrongCount ?? 0) + 1 >= 2) || ((card.totalWrongCount ?? 0) + 1 >= 2)` 且存在 `remediationRoute`，渲染「没吃透？回看原课正反对比切片」按钮；点击该按钮时**必须先 `await onCommitGrade(...)` 完成本次 `Again(1)`、错次计数与 `mistakeLedger` 落库，随后再调用 `navigateHash(remediationRoute.targetHash)`**，严禁裸 `<a href>` 直接卸载丢分！
     4. **存量同 ID 卡片热升级**：`enrollMasteryRuleVariants()` 遇到库中已存在同 `cardId` 卡片时，保留其全部 FSRS 排期（`due/stability/reps/lapses`），仅无损补写/更新 `snapshot.conceptVariants` 与 `snapshot.remediationRoute`；查词卡追加 `[本句语境]` 背面笔记时统一改用 `nextMonotonicTimestamp(existingCard.updatedAt)`（`P2-03`）。

---

## 2. 物理分包布局、原子预缓存、路由全透传与四处受控 `<details>`

### 2.1 `web/public/packs/v8/` 物理分包清单与实测体积预算门禁（`P0-13`, `P1-07`）

| 数据包相对路径（`packs/` 下） | `manifest.contentVersions` 键名 | 承载内容规模 | 实测校准体积上限（写入 `check_bundle_budget.py`） | 缓存与加载策略 |
| :--- | :--- | :--- | :--- | :--- |
| `v8/course_catalog_index.json` | `course_catalog_index` | L2 26 门原理课 + L3 雅思 52 门方法课的轻量目录元数据、Stage 短标题、CAT 免修阈值与别名表 | **≤ `30.0 KB` raw** | **并入 `vite.config.ts` Workbox `globPatterns` 原子预缓存**（首装即断网 100% 秒开目录） |
| `v8/l2_grammar_course.json` | `l2_grammar_course` | `G01～G14` 十四讲四阶语法课（含 50 不规则动词表、拆句与微造句） | ≤ `850.0 KB` raw / ≤ `220.0 KB` gzip | 打开语法工坊按需加载 + `CORE_L2` 空闲预热 |
| `v8/l2_sound_spelling_course.json` | `l2_sound_spelling_course` | `P01～P06` 六讲语流重音 + `SP01～SP04` 四讲派生拼写 + 14 组三级辨音 | ≤ `850.0 KB` raw / ≤ `220.0 KB` gzip | 打开音拼工坊按需加载 + `CORE_L2` 空闲预热 |
| `v8/l2_morphology_paraphrase_course.json` | `l2_morphology_paraphrase_course` | `M00` 构词总纲 + 45 词根族深度升级 + `PM00` 六大同义改写机制导学 | ≤ `850.0 KB` raw / ≤ `220.0 KB` gzip | 打开词汇工坊词根/同义按需加载 + `CORE_L2` 空闲预热 |
| `v8/ielts_listening_course.json` | `ielts_listening_course` | `IL01～IL17` 雅思听力 17 讲四阶课（含 S1 拼读格式与五大场景精听） | ≤ `850.0 KB` raw / ≤ `220.0 KB` gzip | 打开雅思听力按需加载 + IELTS 轨空闲预热 |
| `v8/ielts_reading_course.json` | `ielts_reading_course` | `IR01～IR13` 雅思阅读 13 讲四阶课（含 `TFNG/YNNG` 与带词库 Summary） | ≤ `850.0 KB` raw / ≤ `220.0 KB` gzip | 打开雅思阅读按需加载 + IELTS 轨空闲预热 |
| `v8/ielts_writing_course.json` | `ielts_writing_course` | `IW01～IW13` 雅思写作 13 讲四阶课（5.5→7.0 手术解剖 + 找错升格 + 实战） | ≤ `850.0 KB` raw / ≤ `220.0 KB` gzip | 打开雅思写作按需加载 + IELTS 轨空闲预热 |
| `v8/ielts_speaking_course.json` | `ielts_speaking_course` | `IS01～IS09` 雅思口语 9 讲四阶课（5.5→7.0 对照 + 脱稿 VAD 自述 + 跟读） | ≤ `850.0 KB` raw / ≤ `220.0 KB` gzip | 打开雅思口语按需加载 + IELTS 轨空闲预热 |

- **`packPrewarmer.ts` 预热队列去重瘦身（`P1-07`）**：
  - 在 `WP-2B` 完成视图切流后，从 `CORE_L2_PACK_REL_PATHS` 中**移除不再被主视图读取的 `'v8/foundation_spine.json'`（省 `196 KB`）**，替换为 `'v8/l2_grammar_course.json'`、`'v8/l2_sound_spelling_course.json'`、`'v8/l2_morphology_paraphrase_course.json'`；
  - 从 `IELTS_TRACK_PACK_REL_PATHS` 中**移除旧 `'v8/ielts_guides.json'`（省 `792 KB`）**，同时**严格保持 `'v8/ielts_drills.json'` 位于 `IELTS_TRACK_PACK_REL_PATHS[0]` 首位**（既是 `ieltsTrack.ts` 主 `packUrl` 又无损兼容 `v9ColdStartAndPrewarmer.test.ts:332` 首项断言），其后依次追加 4 个 `v8/ielts_*_course.json`。

### 2.2 极简 `courseCatalogResolver.ts`（`<= 1.5 KB`）、全量一对一别名表与 `Router.tsx` 参数全透传（`P0-01`, `P0-06`, `P1-01`, `P2-02`）

1. **`web/src/engine/courseCatalogResolver.ts` 零中文体积预算（`<= 1.5 KB` minified）**：
   - 严禁在 TS 代码中内嵌 78 讲中文标题；连续区间 `L3.1..L3.12 -> IR01..IR12`、`L4.1..L4.8 -> IL09..IL16`、`L5.1..L5.12 -> IW01..IW12` 全部使用正则算术偏移，离散旧 ID 走极简键值表，所有一对多旧课号锁定唯一确定性首跳落点（`P2-02`）：

| 旧课号 / 旧 Atom ID | V10 唯一归属 `unitId` / `atomId` | 目标路由 Hash（支持 `&stage=1..4`） | CAT 免修维度与阈值（仅 L2） |
| :--- | :--- | :--- | :--- |
| `L1.1` / `atom:clinic:phonetics_l1_1` | `P04` (`atom:clinic:phonetics_p04`) | `#/foundation/sound_spelling?sub=connected&unit=P04` | `listening >= 4 (C1)` |
| `L1.2` / `atom:clinic:spell_double_consonant` | `SP01` (`atom:clinic:spelling_sp01`) | `#/foundation/sound_spelling?sub=spelling&unit=SP01` | `listening >= 4 (C1)` |
| *(新增拉丁前缀同化专讲)* | `SP02` (`atom:clinic:spelling_sp02`) | `#/foundation/sound_spelling?sub=spelling&unit=SP02` | `listening >= 4 (C1)` |
| `atom:clinic:spell_silent_suffix` | `SP03` (`atom:clinic:spelling_sp03`) | `#/foundation/sound_spelling?sub=spelling&unit=SP03` | `listening >= 4 (C1)` |
| `atom:clinic:spell_plural_s` | `SP04` (`atom:clinic:spelling_sp04`) | `#/foundation/sound_spelling?sub=spelling&unit=SP04` | `listening >= 3 (B2)` |
| `L1.3` | `M00` (`atom:vocab:morph_m00`) | `#/foundation/vocab?sub=roots&unit=M00` | `vocab >= 4 (C1)` |
| *(新增六大同义机制导学)* | `PM00` (`atom:vocab:para_pm00`) | `#/foundation/vocab?sub=paraphrase&unit=PM00` | `vocab >= 4 (C1)` |
| `L1.4` / `spine_l1_4` / `out_double_verb` | `G01` (`atom:clinic:grammar_g01`) | `#/foundation/grammar?unit=G01` | `grammar >= 3 (B2)` |
| `out_articles_uncountable` | `G02` (`atom:clinic:grammar_g02`) | `#/foundation/grammar?unit=G02` | `grammar >= 4 (C1)` |
| `L1.5` / `spine_l1_5` | `G03` (`atom:clinic:grammar_g03`) | `#/foundation/grammar?unit=G03` | `grammar >= 3 (B2)` |
| 旧 `G11` / `spine_g11` | `G04` (`atom:clinic:grammar_g04`) | `#/foundation/grammar?unit=G04` | `grammar >= 4 (C1)` |
| `L1.6` / `spine_l1_6` / `out_tense_passive` | `G05` (`atom:clinic:grammar_g05`) | `#/foundation/grammar?unit=G05` | `grammar >= 3 (B2)` |
| `L2.5` / `spine_l2_5` | `G06` (`atom:clinic:grammar_g06`) | `#/foundation/grammar?unit=G06` | `grammar >= 4 (C1)` |
| `L2.4` / `spine_l2_4` / 旧 `G10` / `spine_g10` | `G07` (`atom:clinic:grammar_g07`) | `#/foundation/grammar?unit=G07` | `grammar >= 4 (C1)` |
| `out_punctuation_splice` / `out_discourse_logic` | `G08` (`atom:clinic:grammar_g08`) | `#/foundation/grammar?unit=G08` | `grammar >= 4 (C1)` |
| `L2.1` / `spine_l2_1` | `G09` (`atom:clinic:grammar_g09`) | `#/foundation/grammar?unit=G09` | `grammar >= 4 (C1)` |
| `L2.2` / `spine_l2_2` | `G10` (`atom:clinic:grammar_g10`) | `#/foundation/grammar?unit=G10` | `grammar >= 4 (C1)` |
| `L2.3` / `spine_l2_3` | `G11` (`atom:clinic:grammar_g11`) | `#/foundation/grammar?unit=G11` | `grammar >= 4 (C1)` |
| *(新增比较与倍数专讲)* | `G12` (`atom:clinic:grammar_g12`) | `#/foundation/grammar?unit=G12` | `grammar >= 4 (C1)` |
| 旧 `G12` / `spine_g12` | `G13` (`atom:clinic:grammar_g13`) | `#/foundation/grammar?unit=G13` | *不自动免修（高阶必修）* |
| `L2.6` / `spine_l2_6` | `G14` (`atom:clinic:grammar_g14`) | `#/foundation/grammar?unit=G14` | *不自动免修（综合通关）* |
| `L1.7` / `spell_numbers_time` / `spell_names_postcode` | `IL01` (`atom:ielts:listening_il01`) | `#/benchmark/ielts/listening?unit=IL01` | *L3 标尺课不参与 L2 免修* |
| `L1.8` / `spell_dates_days` | `IL02` (`atom:ielts:listening_il02`) | `#/benchmark/ielts/listening?unit=IL02` | *L3 标尺课* |
| `L2.7..L2.12` | `IL03..IL08` | `#/benchmark/ielts/listening?unit=IL03..IL08` | *L3 标尺课* |
| `L4.1..L4.8`, `L6.5` | `IL09..IL16`, `IL17` | `#/benchmark/ielts/listening?unit=IL09..IL17` | *L3 标尺课* |
| `L3.1..L3.12`, `L6.6` | `IR01..IR12`, `IR13` | `#/benchmark/ielts/reading?unit=IR01..IR13` | *L3 标尺课* |
| `L5.1..L5.12`, `L6.7` | `IW01..IW12`, `IW13` | `#/benchmark/ielts/writing?unit=IW01..IW13` | *L3 标尺课* |
| `L6.1`, `L6.2`, `L6.3`, `L6.4`, `L6.8` | `IS01`, `IS02`, `IS03`, `IS07`, `IS09` | `#/benchmark/ielts/speaking?unit=IS01..IS09` | *L3 标尺课* |

2. **[`web/src/app/Router.tsx`](../../web/src/app/Router.tsx) 全链路参数透传契约（`P0-06`）**：
   - 扩展 `AppRoute`：
     - `kind: 'foundation'` 新增 `unit?: string`、`stage?: 1 | 2 | 3 | 4`（当传入旧 `?lesson=L1.4` 时自动解析填充 `unit: 'G01'` 并保留 `lesson` 向后兼容现有路由断言）；
     - `kind: 'benchmark'` 新增 `unit?: string`、`stage?: 1 | 2 | 3 | 4`（与既有 `drillId?: string` 并存透传）。
   - 同步更新 `buildFoundationCourseHash`、`buildBenchmarkHash`、`parseHashRoute`、`normalizeAppHash` 全程保留 `unit` 与合法的 `stage (1..4)`，绝不静默剥离。
   - 升级 `buildClinicHash(atomId, opts)` 与 `#/clinic/:atomId` 重定向分支：凡命中 `resolveAtomRouteTarget(atomId)` 的 V10 课程原子（含 `atom:clinic:grammar_*`、`phonetics_p*`、`spelling_sp*`、`atom:vocab:morph_*`、`para_pm*`、`atom:ielts:*`）一律直接生成并归一化至对应五工坊或 `#/benchmark/ielts/:skill?unit=...` 路由，彻底杜绝从 `#/today` 点击跳入旧 `<AtomUnitPlayer />` 报错。

### 2.3 全部 4 处标尺切换入口的受控 `<details>` 收口契约（`P1-09`）

统一采用与 `MeHubView.tsx:534-538` 一致的 React 受控折叠模式（`const [labOpen, setLabOpen] = useState(activeTrackId !== 'ielts'); useEffect(() => { if (activeTrackId !== 'ielts') setLabOpen(true); }, [activeTrackId]);` + `<details open={labOpen} onToggle={(e) => setLabOpen(e.currentTarget.open)}>`）：

1. **[`FirstDayExperience.tsx`](../../web/src/features/onboarding/FirstDayExperience.tsx)**：默认 `activeTrackId = 'ielts'`，主卡突出 `雅思实战（52 讲全科深度方法与实战体系）`；`cet4 / cet6 / general` 的 `[data-onboarding-track-btn]` 置于 `<details data-onboarding-lab-tracks="true">` 内常驻 DOM（`v9RouterBenchmark.test.ts:419` 100% 原生通过）。
2. **[`SystemSettingsView.tsx`](../../web/src/features/settings/SystemSettingsView.tsx)**：`雅思实战` 常驻首行；其余三标尺 `[data-settings-track-btn]` 置于受控 `<details data-settings-lab-tracks="true">` 内。
3. **[`App.tsx`](../../web/src/App.tsx)**：保留 `data-header-track-pill="true"` 与 `bg-[var(--surface-inset)]`（`v94EditorialStudioContract.test.ts:326`）；下拉浮层置顶 `雅思实战`，其余三标尺收进受控 `<details>`（当 `activeTrackId !== 'ielts'` 时自动展开显示当前激活项）。
4. **[`BenchmarkArenaHub.tsx:997-1017`](../../web/src/features/benchmark/BenchmarkArenaHub.tsx#L997-L1017)（补齐第 4 处平铺标尺栏）**：顶部标尺切换区常驻 `雅思实战` 主胶囊，将 `general / cet4 / cet6` 三个 `[data-benchmark-track-btn]` 收进同行/次行受控 `<details data-benchmark-lab-tracks="true">` 内；且当用户当前处于非 `'ielts'` 预览标尺时，在工作台顶部渲染克制的单层提示条（“当前处于实验室样卷预览，完整四阶深度方法课请切换至雅思实战主航道” + 一键切回按钮）。

---

## 3. 前端交互引擎、原语加固、音频/判分修复与每日排课规范

### 3.1 四阶分段播放器（`web/src/features/course/MasteryUnitPlayer.tsx`）

- **懒加载、文件体积与自适应单/双栏纪律（`P0-01`, `P0-12`, `P1-11`）**：
  - 统一由各宿主工坊与 `IeltsStrategyCoursePanel.tsx` 经 `lazyWithRetry()` 动态引入；按职责拆分为 `MasteryUnitPlayer.tsx` + `Stage1HookPanel.tsx` / `Stage2MechanismPanel.tsx` / `Stage3LadderPanel.tsx` / `Stage4TransferPanel.tsx`（单文件 `<= 400` 行，单异步 chunk 远低于 `200 KB`）。
  - **动态视口容器**：检测当前活跃步骤/题目的原文词数——当词数 `> 180` 词（如阅读 `WorkedExampleStepper`、`MultiQuestionDrill`）时外层容器切换为 `max-w-6xl` 并启用 `lg:grid-cols-12`（`7:5` 左文右题独立滚动双栏）；`<= 180` 词的单句练习与切片采用 `max-w-3xl` 居中单流。
  - **单层去套娃与零 Unicode 符号**：单屏仅外层 1 个 `.surface-card`，内层使用 `border-[var(--border-hairline)]` 发丝分割线与 `border-l-2` 诊断条，**严禁 `.surface-card` 嵌套 `.surface-card`**；已完成阶段统一渲染 `lucide-react` `<Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />`，**严禁出现 `"✓ / ✔ / ✕ / ★"` 字符串**；句法高亮统一从 `web/src/engine/semanticTokens.ts` 导入 `HIGHLIGHT_ROLE_CLS`。
- **Stage 状态机、防假互动与宿主集中记错契约（`P0-04`, `P0-09`, `P0-10`, `P0-11`, `P1-05`, `P1-10`）**：
  1. **自由导航与空白作答解耦**：顶部四阶进度轨（`Stage 1 破冰` → `Stage 2 推演 (x / y)` → `Stage 3 排雷 (x / y)` → `Stage 4 通关 (x / y)`）支持 `freeNavigation = true` 任意切换，但进入已通关 Stage 时本轮答题态一律初始化为空白未解（Guardrail §1.2）。
  2. **切题强制防透题重置**：`[unitId, activeStage, activeItemIdx, retryRound]` 任一变化时同步执行 `stopAllAudio()` 并重置全部提示、步骤展开、参考速查表（`showRefTable = false`）与选区状态；未揭晓作答区统一挂 `data-no-context-ai="true"`，拼写/词形填空区统一挂 `data-no-lookup="true"`。
  3. **四阶真达标门禁与无麦分母豁免**：
     - Stage 1 / Stage 2：用户必须完成全部 `entryQuickCheck` / `microCheck` / `stepQuickCheck`（答错弹出病因诊断后须重选正确项方可推进），杜绝无脑连点下一步水过；
     - Stage 3 / Stage 4：结算时将 `res.skipped === 'no_mic' || res.skipped === 'self_report'` 的录音题从计分分母中豁免（若本阶全部题目均被豁免，则自动要求完成 1 道等价非录音盲敲/切分兜底题方可置位）；计分题首答正确率 `>= passThresholdPct (80%)` 或本阶末尾错题重修队列 `100%` 清零时，才调用 `recordMasteryStagePassed({ atomId, domain, stageIndex, scorePct })` 置位 `completedStagesMask |= (1 << (stageIndex - 1))`。
  4. **宿主级唯一错题落账（严禁子 Drill 直写 DB）**：任何 Stage 内答错题目时，子组件通过 `onResult({ correct: false, diagnosticErrorTags })` 纯函数回调上报；仅由宿主 `MasteryUnitPlayer` 在非预览态统一携带 `module: 'clinic'`、`atomIds: [unit.atomId]`、`trackId` 与合并后的合法 `ErrorTag[]` 调用 `recordMistakeEvent()`，确保 `computeRealtimeAtomWeakWeights()` 100% 精准归因回流。

### 3.2 新增与升级教学/训练组件细则（`P0-09`, `P0-10`, `P0-11`, `P1-04`, `P1-05`, `P1-06`）

1. **`WorkedExampleStepper.tsx`（阅读/听力双模态慢镜头带做卡）**：
   - `modality === 'listening'` 时：在 `visibleStepCount < (spec.revealTranscriptAtStep ?? spec.steps.length)` 期间，左侧/上方仅渲染 `<DrillAudioBar audioSpriteRef={spec.audioSpriteRef} audioScript={spec.audioScript} speakText={spec.speakText} />` 与题干审题锚点，**物理不挂载 `contextPassageOrTranscript` 原文 DOM**，彻底堵死“未听先看台词与改口答案”的透题漏洞；
   - `answerSummaryZh` 仅在走完全部 `steps`（且完成所有可选 `stepQuickCheck`）后才渲染。
2. **`BeforeAfterCritique.tsx`（`occurrence` 精准定位 5.5 → 7.0+ 手术解剖卡）**：
   - 按 `(flawedSpan, occurrence)` 在 `draftBefore` 中做第 `N` 次出现精确定位切片（零正则 lookbehind），初始 `revealedCount = 0`（隐藏 `draftAfter` 与全部改写结果，根节点挂 `data-no-context-ai="true"`）；
   - 每揭晓一处手术点展开 `border-l-2` 病因与改写条，全部揭晓后同屏联动编号高亮 `draftAfter` 中的 `upgradedSpan`，并提供 `reusableChunks` 一键入库 `colloc:` FSRS 卡（利用 `exampleEn` 自动生成 `clozePattern` 并在正面经 `maskAnswerInContextSentence` 遮罩）。
3. **`SpotAndFixDrill.tsx`（纯 UI 两阶段句内找错与微改写器）**：
   - **零 `db.*` 导入**；Phase A 点击 `segments` 胶囊（`>= 15px`, `min-h-[44px]`，零预划线）定位 `flawedSegmentIndex`（最多 2 次点击机会）；
   - Phase B：`fixMode === 'choice'` 时以 `${lessonId}:${drillIndex}:try${attemptNumber}` 共享种子洗牌 `fixOptions` 并维护 `rawIndices` 反查 `distractorDiagnoses`；`fixMode === 'input'` 时调用 `gradeEnglishInput`，**同时接受输入修正后的局部词段（`acceptedFixes`）或完整正确整句（`correctedFullSentence`）**，消除用户因输入粒度习惯不同被误判（`P1-10`）。
4. **`MicroSentenceComposeDrill.tsx` & `SpeakingCueResponseDrill.tsx` & 既有 Drill 补洞**：
   - `MicroSentenceComposeDrill`：直接复用 `sentenceBuilderEngine.ts:evaluateSentenceBuilderInput` 离线校验 `requiredPatterns`、双谓语红线与主谓一致；提交揭晓后提供「AI 深度润色点评」次级按钮（`useAiCapabilityStatus()` + 动态 `import('../../services/aiGateway')` 调 `/api/v1/ai/sentence-eval`，未登录原页拉起 `<QuickCloudAuthSheet />`）。
   - `SpeakingCueResponseDrill` & `ShadowDrill`：录音结束统一调用 `acousticVad.ts:analyzeAudioBlobVad`，要求 `voicedRatio >= minVoicedRatio (0.35)` 且有效发声时长达标才判通过（拦截静音空录混关）；`SpeakingCueResponseDrill` 支持可选动态调用 `/api/v1/ai/speaking-eval`。
   - `ParagraphWritingDrill.tsx`：移除顶层静态 `providers/aiCoach` 导入，改接 `useAiCapabilityStatus()` + 动态 `aiGateway` 调用 `/api/v1/ai/writing-eval`（原页 `<QuickCloudAuthSheet />` 保草稿），并补齐 `'pie' | 'map' | 'mixed'` 图表 SVG/表格安全渲染（经 `sanitizeSvgMarkup`）。
   - `McqDrill.tsx` / `MatchingDrill.tsx` / `MultiQuestionDrill.tsx` / `GapCompletionDrill.tsx` / `TfngDrill.tsx` / `CausalChainDrill.tsx`：
     - `McqDrill` 与 `MatchingDrill` 渲染原文统一加 `(!hasAudio || isFinal)` 防透题守卫，并为 `MatchingDrill` 补齐交卷后听力原文 `<details>` 折叠面板与 `preserveOptionOrder` 开关；
     - `McqDrill` 选错时渲染对应选项的 `distractorDiagnoses`；`MultiQuestionDrill` 在段落总词数 `> 180` 时启用 `lg:grid-cols-12` `7:5` 独立滚动双栏；`GapCompletionDrill` 支持 `wordBank` 词库胶囊提示与选填；`TfngDrill` 支持 `mode === 'YNNG'`（渲染 `YES / NO / NOT GIVEN` 键帽）；`CausalChainDrill` 支持自定义 `skillLabel`。

### 3.3 音频引擎四项加固、无精灵图 `DrillAudioBar` 对齐与判分正则修复（`P0-07`, `P0-08`, `P0-10`, `P1-08`）

1. **`audioSpriteRef` 贯通真音频精灵图（`P0-07`）**：
   - `DrillComponentProps` 与 `DrillAudioBarProps` 新增可选 `audioSpriteRef?: AudioSpriteRef`；当传入 `audioSpriteRef` 时，`DrillAudioBar` 直接按 `(audioSpriteRef.stageId, audioSpriteRef.lessonId)` 加载对应 `.json/.mp3` 并按 `c.drillIndex === audioSpriteRef.sourceDrillIndex` 过滤音轨片段，UI 标题仍使用当前连续 `drillIndex + 1`，彻底解耦新课号/混排顺序与旧物理音频索引。
2. **[`web/src/engine/audioEngine.ts`](../../web/src/engine/audioEngine.ts) 多角色与稳定性四项硬加固（`P0-08`）**：
   - **防 GC 断音**：模块顶层声明 `let activeUtterance: SpeechSynthesisUtterance | null = null;`，朗读期间保持强引用直至 `onend / onerror` 释放；
   - **防同 Tick `cancel()` 吞音**：记录 `lastCancelAtMs`，`speakViaTts` 启动时若 `synth.speaking || synth.pending || Date.now() - lastCancelAtMs < 80`，统一等待 `60ms` 后再调 `synth.speak()`；
   - **防 18s 看门狗腰斩长独白**：长段 `speakText` 统一先经 `splitIntoPlayableSentences(text, 200)` 切分为 `<= 200` 字符自然句队列顺序连播，单句看门狗超时按 `Math.max(8000, Math.ceil((chunk.length / (11 * rate)) * 1000) + 4000)` 动态计算；
   - **真多角色异音分配（`assignDistinctDialogueVoices`）**：首次调用等待 `voiceschanged`（`250ms` 超时兜底）；当本机缺少 `en-AU` 预装音色时，自动从本机全部 `en-*` 音色池中按 `gender`（女声/男声常见名启发式）与不同 `voiceURI` 为 `Speaker A / B / C` 分配互不重复的物理音色并叠加差异化 `pitch (1.0 / 0.90 / 1.08)`；在线 `/api/tts` 路径为三角色分别映射 `A -> en-GB`、`B -> en-AU`、`C -> en-US`（朗读优先取 `line.ttsText ?? line.text`），彻底消灭“三人同声自问自答”。
3. **`DrillAudioBar.tsx` 无精灵图 `audioScript` 精听体验对齐（`P1-08`）**：
   - `playDialogueScript` 增加 `onTurnChange?: (turnIdx: number, total: number) => void` 回调；当 `!hasSprite && audioScript?.length` 时，`DrillAudioBar` 同样展示实时 `第 k / N 句` 进度、未交卷前渲染 `[data-transcript-locked="true"]` 防透题锁标，并在交卷揭晓后（`allowTranscriptReveal`）开放 `<details>` 原文折叠抽屉与点击单句独立重播。
4. **`grading.ts:checkGapWordLimit` 序数日期与英式邮编判分修复（`P0-10`）**：
   - 在 [`web/src/features/drills/grading.ts:37-45`](../../web/src/features/drills/grading.ts#L37-L45) 分词统计前：先将标准英式两段式邮编 `/\b[A-Za-z]{1,2}\d[A-Za-z\d]?\s+\d[A-Za-z]{2}\b/g` 合并为单一非空词计 `1` 词；再将数字 token 正则扩充为 `/^(?:\$?£?€?\d+(?:[.,:/-]\d+)*%?|\d+(?:st|nd|rd|th))$/i`，确保 `"21st May"` 在 `ONE WORD AND/OR A NUMBER` 下精准计为 `1 词 + 1 数字` 满分通过！

### 3.4 `#/today` 每日排课器跨轨隔离与同日跨 Stage 动态推进（`P0-02`, `P0-05`, `P1-05`, `P2-01`）

1. **L2/L3 严格隔离**：`pickNextFoundationClinicStep` 仅从 `!a.atomId.startsWith('atom:ielts:') && a.group !== 'ielts_strategy_course'` 的 L2 共享原子池中选课。
2. **优先续接半程单元与同日跨 Stage 实时推进（`P2-01`）**：
   - 优先挑选 `0 < ((completedStagesMask ?? 0) & 0b1111) < 0b1111` 的进行中单元；
   - 当日计划快照锁定主任务 `atomId` 不跳课，但打卡 `FlowStepId` 按 `(dayKey, atomId, targetStageIndex)` 生成，且 `#/today` 任务卡读取实时 `atomProgress.completedStagesMask` 动态展示待续接的 `Stage k / 4（约 6 分钟）` 与 `&stage=k` 跳转链接（用户同日连闯多阶时界面即时反馈下一阶或全通状态）。
3. **错因回流表与 FSRS 回炉联动**：更新 `atomStore.ts` 中 `ERROR_TAG_TO_ATOM_IDS` 映射至新 `G01..G14 / P01..P06 / SP01..SP04` 原子；`buildOrUpdateDailyPlan` 扫描到期卡中 `lapses >= 2 || (consecutiveWrongCount ?? 0) >= 2 || (totalWrongCount ?? 0) >= 2` 且带 `remediationRoute` 的规则/词根卡，浮现 5 分钟概念切片回炉入口。

---

## 4. 全量课程内容生产规格卡（Rev 1.1 盲审校准版 · 严守 Guardrail §4.1）

### 4.1 L2 通用英语底座全量规格（26 门四阶原理课 + 45 词根扩编 + 14 组三级辨音）

#### A. 语法骨架与纠错工坊：`G01～G14`（`v8/l2_grammar_course.json` · 消除全部未讲先用与过载，`P1-01`）

| 讲次 | 校准后标准专题标题 | 必含核心切片、前置依赖红线与特殊资产 |
| :--- | :--- | :--- |
| `G01` | 五大基本句型与单句单谓语铁律 | 必含 **`There be + 实义动词` 中式双谓语嫁接排雷** 专属切片与缺系动词 `be` 纠偏 |
| `G02` | 名词可数/不可数、冠词特指泛指与代词一致 | 裸奔单数可数名词排雷、抽象名词泛指零冠词、**单复数代词指代一致（`it/they/that/those`）** 切片 |
| `G03` | 介词短语后置“括号剥离法”与远距主谓一致 | 剥离 20 词句中介词挂件锁主干、**主语被长介词短语隔开后的远距离单复数主谓一致** 切片 |
| `G04` | 动词及物/不及物配价铁律与 `to do vs doing` 宾语分工 | *(前置铺路)* 及物动词误加介词/不及物漏介词、宾语接不定式（未发生）vs 动名词（已发生/常态）分工 |
| `G05` | 核心时态体系与时间轴边界 | 一般过去 vs 现在完成、一般现在 vs 进行时语境边界；**挂载可折叠《50 高频不规则动词变形速查表》（`referenceTable`）** |
| `G06` | 主动与客观被动语态选型及禁被动红线 | *(严禁出现未教的 `It is...that` 从句)* 聚焦动作承受者作主语、学术客观被动、不及物动词（`happen/appear/collapse`）严禁被动 |
| `G07` | 非谓语浓缩器全景（`to do / doing / done` 判别三步法） | *(严禁用未教的“定语从句省略”解释)* 统一从 **“单句单谓语铁律 → 次要动词降级为非谓语”** 推导：找逻辑主语 → 判主被动 → 判时间先后 |
| `G08` | 句子边界、并列连词（FANBOYS）vs 逻辑副词 | 根治 `however / therefore / moreover` 逗号拼接（Comma Splice）、分号与句号边界 |
| `G09` | 定语从句拆解与关系词精准选型 | 关系代词（缺主宾用 `that/which/who`）vs 关系副词（成分完整用 `where/when/why = 介词+which`）及非限制性定从 |
| `G10` | 名词性从句、同位语从句与形式主语 `It is...that` | 主/宾/表从陈述语序铁律、`that/whether/what` 选槽、**形式主语 `It is argued/vital that...` 归位讲透**、同位语 vs 定从最小对比 |
| `G11` | 状语从句逻辑骨架 | `Although/While/Whereas`（禁与 `but` 连用，重心恒在主句）、条件从句“主将从现”、目的与结果状从 |
| `G12` | 比较结构、倍数差距与程度修饰 | 同级/差级/倍数表达（`twice as...as / three times higher than`）、比较对象必须对等（`that/those of`） |
| `G13` | 学术情态推测梯度与虚拟假设语气 | *(减负拆出倒装)* 学术客观留余地情态词（`may/might/tend to` vs 武断 `must/will`）、现在/过去虚拟条件句与 `should` 建议虚拟 |
| `G14` | 强调句、否定半倒装与 25～35 词多重嵌套长难句总通关 | `It is...that` 强调句 vs 形式主语辨析、`Not only / Rarely / Only` 句首助动词半倒装、多从句+非谓语+插入语综合拆解与组装 |

- **单讲刚性题量配额**：Stage 1（1 组对撞 + 1 微验）→ Stage 2（3 个切片 × 正反例 + 3 微验）→ Stage 3（**8～10 道跨切片混排题**：`>= 2` 道 `svo_spotter` + `>= 3` 道 `spot_and_fix` + `3～5` 道带错项诊断的 `mcq_single` / `gap_completion`）→ Stage 4（**2～3 道长难句主干定位/拆解 + 3 道 `micro_sentence_compose` 离线双谓语/必含结构判分微造句** + 2 张三变式 FSRS 规则卡）；同步在 `sentence_builder.json` 补齐 `G01～G14` 关联映射。

#### B. 语音与拼写工坊（`v8/l2_sound_spelling_course.json` · `P1-02`, `P0-10`）
- **14 组三级阶梯辨音**：将原重复的 `-teen/-ty` 组替换为中国学习者高频盲区 **`/ʌ/ vs /ɑː/`（如 `cup/carp, luck/lark`）**；每组 8 题严格按 `4 道最小词对 (tier: 'word') → 2 道易混短语 (tier: 'phrase') → 2 道整句语境听辨 (tier: 'sentence')` 递进（保留既有真音频并配新句 `speakSentence`）。
- **`P01～P06` 六讲真实语流与重音专课**：Stage 3 配 `6～8` 道 `sentence_dictation` + `guided_listening_cloze` + 重音/连读切分题；Stage 4 采用 **「2 道非录音语流精听盲敲 + 2 道 `speaking_short_shadow`（带 `acousticVad` 校验与无麦分母豁免）」** 混合配比 + 三变式有声（`speakText`）FSRS 卡。
- **`SP01～SP04` 四讲生成式正字拼写推导课**：`SP01` 明确纳入 **“开闭音节 CVC 双写 + 词尾静音 `-e` 派生去留规律（`write->writing, argue->argument` vs `manage->manageable`）”**；Stage 3 **禁用易产生错误字形负迁移的“四个错拼词挑对词 MCQ”**，主力采用“词根/原词 + 后缀推导整词输入”（`gap_completion` + `spellDiff`，全程挂 `data-no-lookup="true"`）；Stage 4 配 `3` 道听音语境盲敲 + 三变式规则卡。

#### C. 词汇工坊构词/同义机制与语料批注（`v8/l2_morphology_paraphrase_course.json` · `P1-02`）
- **`M00` 英语构词法总纲导学课**：覆盖方向/否定前缀矩阵、四大词性后缀变形，并专设 **「同根双形容词后缀辨析（`economic/economical, historic/historical,经典 -able/-ible`）与伪否定词缀避坑（`invaluable, inflammable`）」** 切片。
- **45 词根族深度升级**：全量升级为 `V10RootFamilyPracticeSchema`（每族 `6～8` 题：2 道带错项诊断的构词推导单选 + 2 道同根易混派生词辨析 + 2～4 道真句语境派生词形填空 `gap_completion` + 3 变式 FSRS `root:` 卡，`>= 80%` 或错题订正即通关）。
- **`PM00`《六大同义改写底层机制导学课》**：完整覆盖 `paraphrase_bank.json` 全部 6 类 `ruleType`（① 词性转换 ② 主动被动与视角切换 ③ 上下义抽象概括 ④ 极性翻转与正话反说 ⑤ **释义解释与描述性展开** ⑥ **数量、比例与程度等级映射**）。
- **语料批注增强**：为 `general_chunks.json` / `starter_public.json` 高频易错词块增补中式错搭 `pitfallTip`；为 `immersion_library.json` 18 篇精读重点长难句增补指向 `G01～G14` 的 `grammarUnitId` 回链锚点。

---

### 4.2 L3 雅思旗舰标尺四科 52 讲全量规格（按有效子题点核定，严控单讲 `15～25 分钟`，`P1-03`, `P1-04`）

- **题量与时长防爆铁律（`P1-03`）**：统一按 **有效子题点（`effectiveItems`）** 核算（单题型计 `1` 点，`multi_question_passage` / `matching` / `map_labelling` / `mcq_single` 多问按内部 `questions.length` 或 `items.length` 计点，`dictogloss` 计 `3` 点，`paragraph_writing` / `speaking_cue_response` 计 `2` 点）：每讲 Stage 3 要求 **`>= 6` 个有效题点（且 `>= 3` 组顶层 drill，严控 `<= 12` 题点）**，Stage 4 要求 **`2～4` 个有效题点**；**严禁在课内 Stage 4 直接内嵌 20 分钟整篇 `reading_endurance_sprint` 或 40 分钟整篇大作文阻塞通关**（一律通过 `deepPracticeBridge` 一键跳往实战靶场）。

1. **雅思听力 `IL01～IL17`（17 讲 · `v8/ielts_listening_course.json`）**：
   - `IL01` 明确覆盖 **数字 `13 vs 30`、金额小数、电话 `double/triple`、英式两段式邮编（`SW1A 2AA`）及人名/街道逐字母拼读（`spell_names_postcode` 完整迁入）**；`IL02` 覆盖序数日期（`21st May`）、星期月份、不可数名词与字数红线；`IL03～IL07` 覆盖五大生存场景精听；`IL08` 专攻自我修正与时态排除；`IL09～IL17` 经 `audioSpriteRef` 无损绑定既有 `stage_4/L4.1..L4.8` 与 `stage_6/L6.5` 真精灵图音频并扩充新题；全 17 讲 Stage 2 均配 `modality: 'listening'` 遮罩版 `WorkedExampleStepper`。
2. **雅思阅读 `IR01～IR13`（13 讲 · `v8/ielts_reading_course.json`）**：
   - `IR01` 同义替换 → `paraphrase_reflex` + `mcq_single`；
   - `IR02` 三级定位锚点与顺序/乱序总表 → **`svo_spotter`（题干定位锚点点选）+ `gap_completion` + `mcq_single`**（零未定义题型）；
   - `IR03` 填空全形态 → 同时覆盖**无词库原文原词 Summary** 与 **带词库 `wordBank`（同义词+词性预判）Summary**；
   - `IR04` / `IR05` 判断题双讲 → 同时覆盖事实类 `TRUE/FALSE/NOT GIVEN`（`mode: 'TFNG'`）与作者观点类 **`YES/NO/NOT GIVEN`（`mode: 'YNNG'`）**；
   - `IR06` `matching_headings`；`IR07` 乱序段落细节配对（强制 `preserveOptionOrder: true` 锁定 `[A] Paragraph A..G`）；`IR08` 人名观点 `matching`；`IR09` `100%` `mcq_single`（全配 `distractorDiagnoses`）；`IR10` `mcq_multi` + 句首配句尾 `matching`；`IR11～IR13` 课内使用 `220～320` 词精炼多题型 `multi_question_passage`（宽屏 `7:5` 双栏）训练平行阅读与配速，Stage 4 `deepPracticeBridge` 直通 `graded_reading.json` 20 分钟整篇全真冲刺。
3. **雅思写作 `IW01～IW13`（13 讲 · `v8/ielts_writing_course.json`）**：
   - Task 1 五讲（`IW01` 首段改写+Overall；`IW02` 动态线/柱/表；`IW03` **静态饼/表对比 + `mixed` 混合双图关联切分**；`IW04` `map` 今昔地图方位与双时态；`IW05` `process` 工序流程图；Task 1 内 `causal_chain_builder` 一律设置 `skillLabel: '数据对比/工序衔接组装'`）；
   - Task 2 八讲（`IW06` 评分红线与绝对词防跑题；`IW07` 四步因果推导链；`IW08` **`Agree or Disagree` + `Positive or Negative Development` 价值判断变体**；`IW09` `Discuss Both Views`；`IW10` `Advantages Outweigh Disadvantages`；`IW11` **区分纯客观 `Causes & Solutions` 与半主观混合 `Two-Part Questions`**；`IW12` 十大母题迁移网；`IW13` 机考配速与交卷前 3 分钟语法排雷清单）；
   - 每讲 Stage 2 配 `BeforeAfterCritique`（5.5 vs 7.0+），Stage 3 配审题排雷 + `spot_and_fix` + 衔接组装，Stage 4 配 1 段精炼 `dictogloss` 或 `80～120` 词核心段 `paragraph_writing`（在线 `writing-eval`），整篇 250 词限时大作文经 `deepPracticeBridge` 跳往写作靶场。
4. **雅思口语 `IS01～IS09`（9 讲 · `v8/ielts_speaking_course.json`）**：
   - `IS01` 专设 **占分 25% 的 `Pronunciation`（意群停顿、句子重音核与陈述/疑问语调起伏）+ 口语自然短句连接词与过去时纠偏**；`IS02` Part 1 快答；`IS03～IS06` Part 2 四大母题独立深拆；`IS07～IS08` Part 3 成因影响链与利弊对比预测；`IS09` 考场自然救场缓冲与自我纠错；
   - 每讲 Stage 2 配口语版 `BeforeAfterCritique`（5.5 背书腔 vs 7.0 地道口语原音），Stage 3 配口语语域 `spot_and_fix` + 追问扩展组装，Stage 4 采用 **「1 道非录音地道表达重构 + 1 道 `speaking_short_shadow` + 1 道 `speaking_cue_response` 关键词脱稿 VAD 自述（支持无麦分母豁免）」**。

---

## 5. 构建管线、旧包冻结、32 条 Linter 门禁与 CI Harper 硬校验

### 5.1 幂等构建链、旧物理包冻结与 `deploy.yml` 后置 Harper 门禁（`P0-13`, `P0-14`, `P1-12`, `P2-04`）

1. **旧物理包冻结与 `build_v8_packs.py` 清单保护（`P0-13`）**：
   - 严禁修改或覆盖 `v8/foundation_spine.json`、`v8/ielts_guides.json`、`v8/ielts_drills.json`、`v8/clinic_spelling_units.json`；
   - 在 [`scripts/build_v8_packs.py:1265`](../../scripts/build_v8_packs.py#L1265) 的可选保留键列表中显式加入 §2.1 全部 8 个 V10 包键，并保留 `manifest.clinicAtomRegistry` 中 V10 新增的课程原子条目，确保任意顺序单独重跑 `build_v8_packs.py` 绝不抹空 V10 清单哈希。
2. **分片独立自检与单点总装双模脚本 `scripts/build_v10_mastery_courses.py`（`P0-14`）**：
   - `--validate-shard <shard.py> [--require-harper]`：仅在内存中校验单个物理分片的 Schema、字数、错项诊断唯一率与 Harper 英语语法，**零全局文件写入**（供 Stage II 多子 Bot 并发无锁自检）；
   - `--assemble-all [--strict-78]`：单点确定性汇总 `scripts/v10_mastery_data/` 全部分片，编译写出 8 个 `web/public/packs/v8/*.json` 并幂等更新 `v8/manifest.json`；
   - `--verify-only --require-harper`：校验磁盘上已编译的 8 个 V10 包与源码分片字节级一致且 100% 通过 `harper.js` 英语语法零错误检查。
3. **`ReviewCache` 脏检查防时间戳污染（`P1-12`）**：
   - 在 [`scripts/resources/quality/pipeline.py:612-645`](../../scripts/resources/quality/pipeline.py#L612-L645) 为 `ReviewCache` 增加 `self._dirty = False`（仅在 `put()` 实际新增或键值变更时置 `True`，`save()` 若 `not self._dirty` 直接 `return`），彻底根绝跑单测或全命中缓存时刷写 `review_cache.json` `updatedAt` 污染工作区；Stage II 并发分片使用独立缓存目录 `scripts/resources/review/cache/v10_shards/<shard_name>.json`。
4. **[`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) 与 `package.json` 同步（`P1-12`, `P2-04`）**：
   - 构建步执行 `build_starter_pack.py -> build_v8_packs.py -> build_benchmark_packs.py -> build_v10_mastery_courses.py --assemble-all --strict-78` + `git diff --exit-code web/public/packs`；
   - **关键顺序修正**：在 `Setup Node.js 22` 与 `npm ci` 完成（`web/node_modules/harper.js` 已就绪）之后，显式追加 `python3 scripts/build_v10_mastery_courses.py --verify-only --require-harper`，彻底堵死 CI 因缺 `node_modules` 静默跳过 Harper 语法检查的盲区；同步扩展 `web/package.json` 的 `verify-pack` 脚本覆盖 V10 校验。

### 5.2 `scripts/lint_content.py` 扩展（存量 27 条全兼容 + V10 新包全接入 + 5 条新规，`P0-13`, `P1-12`）

1. **8 个 V10 新包全量接入既有通用质量/版权规则**：
   - 新增 `collect_v10_mcqs_and_drills(packs)`，将 8 个 V10 新包中的所有微验、变式题与 Stage 3/4 drills 纳入 `L-LEN`、`L-LEN2`、`L-POS`、`L-PAREN`、`L-CHUNK`、`L-ANS`、`L-TFNG`（同时统计 `TFNG` 与 `YNNG` 极性均衡）、`L-LEAK`、`L-HINT`、`L-SRC`（100% 白名单许可证溯源）、`L-BANNED`、`L-UPSTREAM`、`L-ATOM-REF`；并在 `L-SENTENCE-BUILDER` 中扩展 `valid_spine_ids` 合法接受 `G01..G14`。
2. **新增 5 条 V10 专属刚性门禁（严格限定仅扫描 8 个 V10 新包，绝不误伤折叠实验室标尺包）**：
   - `L-V10-STAGE`：同时校验 78 门四阶课、45 词根升级与 14 组三级辨音——按 §4.2 `effectiveItems` 公式校验 Stage 1～4 题量、L2 `>= 8` 题点 / L3 `>= 6` 题点（且 `>= 3` 组 drill）、FSRS 沉淀卡 `variants >= 3`（分片期按已挂载单元校验，`--strict-78` 总装期强制断言 `26 L2 + 52 L3 = 78` 门课与 `45` 词根、`14` 组辨音 100% 齐备）；
   - `L-V10-DIAG`：校验 `100%` 选择类微验、Stage 3 `mcq_single`、`spot_and_fix(choice)`、词根推导单选与 FSRS `variants` 为每个错误选项配置 `len(diagnosisZh) >= 6` 的病因诊断，且**单讲内 `diagnosisZh` 文本去重唯一率 `>= 85%`**（拦截复制粘贴万能套话），所有 `errorTag` 合法命中 `ErrorTagSchema`；
   - `L-V10-INTERLEAVE`：校验多分支课程 `stage3Drills` 覆盖 `>= 2` 个 `branchTag` 且连续同分支不超过 `2` 题；扩展短词防泄题扫描（覆盖 `< 4` 字符的冠词/介词/系动词/代词目标答案如 `a/an/the/to/in/on/is/it` 在提示与题干中的直接泄露）；
   - `L-V10-DRILL-ALIGN`：校验 L3 雅思 52 讲题型 `100%` 符合 §4.2 分科对齐契约，课内 Stage 4 零阻塞型 `reading_endurance_sprint`；同时**硬性校验 `WorkedExample` 的 `focusHighlights.text` 与 `BeforeAfterCritique` 的 `(flawedSpan, occurrence)` / `(upgradedSpan, upgradedOccurrence)` 在对应原文中 `100%` 精确命中**（防止前端高亮静默脱靶）；
   - `L-V10-AUDIO`：校验所有听力、辨音、语流及口语题目均具备合法存在的 `audioSpriteRef` 物理音轨 cue 或非空 `audioScript` / `speakText`。

---

## 6. 既有单测兼容与 15 套关联测试升级矩阵（`P0-13` · Zero Regression）

全仓 68 个 Vitest 测试文件中，53 个测试保持零修改原样全绿，以下 **15 个直接关联测试文件**按精确契约兼容或升级：

| 测试文件 | 既有关键断言点 | V10 兼容与靶向升级契约 |
| :--- | :--- | :--- |
| `v94EditorialStudioContract.test.ts` | 零 Emoji/Dingbats（禁 `U+2600–U+27BF`）、零裸 `React.lazy`、零正则 lookbehind、`truncate` 100% 配 `title/Tooltip`、`data-header-track-pill`、版本同步 | **零修改原样严守**；总装收官时同步将 `web/package.json` & `package-lock.json` 升至 `10.0.0` |
| `bundleBudgetI2.test.ts` | 首屏 `app-v8 <= 250 KB`、单 chunk `<= 200 KB` | **零修改原样严守**（通过 `v10MasterySchema.ts` 动态拆包将首屏增量压在 `< 2 KB` 内） |
| `contentVersion.test.ts` | 第 16 行锁死版本号正则 `/^8\.\d+\.\d+-[0-9a-f]{16}$/` | 升级正则为 `/^(?:8|9|10)\.\d+\.\d+-[0-9a-f]{16}$/`，并将 8 个 V10 新包纳入哈希确定性校验 |
| `v9RouterBenchmark.test.ts` | 第 419 行查找并点击 `[data-onboarding-track-btn="cet4"]` | 受控原生 `<details>` 保持按钮常驻 DOM，**既有断言零破坏全绿**；追加 `?unit=`、`&stage=1..4` 与 `buildClinicHash` 新原子路由断言 |
| `v9ColdStartAndPrewarmer.test.ts` | 第 332 行断言 IELTS 轨首个预热 URL 为 `v8/ielts_drills.json` | 保持 `v8/ielts_drills.json` 居 `IELTS_TRACK_PACK_REL_PATHS[0]` 首位，更新后续预热列表断言（剔除旧 `ielts_guides/foundation_spine`，纳入 V10 课程包） |
| `conceptCardsFA.test.ts` | 第 239/247 行读取 `foundation_spine.json` 断言旧规则卡复习与洗牌 | 旧 `foundation_spine.json` 冻结不动使既有断言 100% 原样通过；新增 `rawIndices` 同步旋转、`(reps + aheadRound) % N` 变式轮换、`consecutiveWrongCount >= 2` 先落账后跳转回炉单测 |
| `v8PacksAndTutorM1.test.ts` | 第 91 行校验 `V8ManifestSchema` 与旧 V8 包加载器 | 扩展 `V8ClinicAtomRegistryEntrySchema.group` 向后兼容旧 6 值 + 新 6 值，旧包冻结，既有断言零破坏通过 |
| `plannerM2.test.ts` | 第 685 行校验 `pickNextFoundationClinicStep` 与每日快照锁 | 严格过滤 `!atomId.startsWith('atom:ielts:')`，补充半程单元 `completedStagesMask` 优先续排下一 Stage 与同日动态进度单测 |
| `v84IeltsCourseRevival.test.ts` | 第 99–150 行渲染 `IeltsStrategyCoursePanel` 断言分科讲义与练习流 | 升级适配 `IeltsStrategyCoursePanel` 挂载四阶 `MasteryUnitPlayer`、`WorkedExampleStepper`（含听力 Step 1 原文遮罩）与 `BeforeAfterCritique` |
| `v83aFoundationDepth.test.ts` / `v84aFoundationRefactor.test.ts` / `v84cChunksSpineBuilder.test.ts` / `v9FiveStudiosRouting.test.ts` / `v9AtomReflowAndMastery.test.ts` | 旧版断言 `L1.4..G12` 12 讲 39 卡、`SPINE_LESSON_TO_CHECKPOINT_ATOM` 5 组共享题及深链跳转 | 保留 `?lesson=L1.4` 等历史深链经 `resolveCanonicalUnitId` 无损映射至 `G01..G14` 的兼容测试；将旧“12 讲 3 卡 + 5 组错位共享题”视图断言升级为 `G01～G14` 四阶闭环、位掩码达标与宿主级错题回流断言 |
| `v9TrackRegistry.test.ts` / `v9MultiTrackPacksAndExamTags.test.ts` / `v9CrossTrackReflow.test.ts` | 四标尺注册表、`BenchmarkArenaHub` 标尺切换与跨标尺错因映射 `ERROR_TAG_TO_ATOM_IDS` | `BenchmarkArenaHub` 采用 `<details>` 保 `data-benchmark-track-btn` DOM；同步验证 `ERROR_TAG_TO_ATOM_IDS` 映射至新 `G01..G14 / P01..P06 / SP01..SP04` 原子 |

---

## 7. 三阶段解耦 + 17 个零冲突物理分片并发实施路线图（`P0-14`）

为彻底消除跨工坊 `.tsx` 视图合并冲突、`manifest.json` 并发覆写死锁，以及全量 **`1,975` 道题/变式（`~7.8 万行` 结构化数据）** 在单会话内的上下文/SSE 溢出风险，施工严格按 **「Stage I 串行筑基与宿主视图一次性切流冻结 → Stage II 17 个单文件独占数据分片高并发生产 → Stage III 单点确定性总装发版」** 推进：

```mermaid
flowchart TB
  subgraph Stage1["Stage I · 引擎、原语与全部宿主 .tsx 视图一次性切流冻结 (串行 3 包)"]
    WP1["WP-1 · 数据/存储/路由/音频/判分/Linter 底座<br/>(v10MasterySchema, masteryCourseLoader, mergeAtomProgress 三端,<br/>Router unit/stage, 4处受控 details, audioEngine 4项加固, checkGapWordLimit)"]
    WP2A["WP-2A · 四阶播放器与新增/升级教学训练原语<br/>(MasteryUnitPlayer, WorkedExampleStepper, BeforeAfterCritique,<br/>SpotAndFix, MicroSentenceCompose, SpeakingCueResponse, FSRS三变式回炉)"]
    WP2B["WP-2B · 全站宿主视图一次性切流与黄金样板 Fixture 跑通<br/>(GrammarStudio, SoundSpellingStudio, Vocab/Roots, IeltsStrategyCoursePanel,<br/>BenchmarkArenaHub, localPlannerL0, packPrewarmer — 此包后冻结全部 .tsx!)"]
    WP1 --> WP2A --> WP2B
  end

  subgraph Stage2["Stage II · 17 个零冲突物理数据分片高并发生产 (单文件独占 · 零 JSON/TSX 写冲突)"]
    S_G["L2 语法 3 分片<br/>shard_01 (G01-05)<br/>shard_02 (G06-10)<br/>shard_03 (G11-14)"]
    S_P["L2 音拼 2 分片<br/>shard_04 (P01-06)<br/>shard_05 (SP01-04 + 14辨音)"]
    S_V["L2 构词同义 2 分片<br/>shard_06 (M00+PM00+词根01-20)<br/>shard_07 (词根21-45+语料锚点)"]
    S_IL["L3 雅思听力 3 分片<br/>shard_08 (IL01-06)<br/>shard_09 (IL07-12)<br/>shard_10 (IL13-17)"]
    S_IR["L3 雅思阅读 3 分片<br/>shard_11 (IR01-05)<br/>shard_12 (IR06-09)<br/>shard_13 (IR10-13)"]
    S_IW["L3 雅思写作 2 分片<br/>shard_14 (IW01-06)<br/>shard_15 (IW07-13)"]
    S_IS["L3 雅思口语 2 分片<br/>shard_16 (IS01-05)<br/>shard_17 (IS06-09)"]
  end

  subgraph Stage3["Stage III · 单点确定性总装与 10.0.0 发版收官"]
    WPF["WP-Final · 单点总装与全量门禁验收<br/>(--assemble-all --strict-78 -> 8个 v8/*.json + manifest.json<br/>+ package.json 10.0.0 + Harper/Linter/Vitest/Budget 四道总门禁)"]
  end

  WP2B --> S_G & S_P & S_V & S_IL & S_IR & S_IW & S_IS
  S_G & S_P & S_V & S_IL & S_IR & S_IW & S_IS --> WPF
```

### 7.1 Stage I 串行底座包职责清单（每包完结均须跑绿四道门禁）

1. **`WP-1`（核心契约、存储同步、路由、音频与判分底座）**：
   - 落地 `ErrorTagSchema` 下沉、`V8ClinicAtomRegistryEntrySchema.group` 扩展、`curriculum.ts` 轻量字段扩展、`v10MasterySchema.ts` + `masteryCourseLoader.ts`、`courseCatalogResolver.ts`（`<= 1.5 KB`）；
   - 落地 `atomStore.ts` 防抹空修复与 `syncMerge.js` / `syncEngine.ts` / `backupV8.ts` 三端同构 `mergeAtomProgress` + `FsrsCardRecord` 错次字段；
   - 落地 `Router.tsx` 的 `unit/stage` 全透传与 `buildClinicHash` V10 路由、全部 4 处受控 `<details>` 标尺收口、`audioEngine.ts` 四项加固、`grading.ts:checkGapWordLimit` 序数/邮编修复、`ReviewCache._dirty`、`build_v8_packs.py` 清单保护、`check_bundle_budget.py` 扩容及 `lint_content.py` 框架（未传 `--strict-78` 时按已存在单元校验）。
2. **`WP-2A`（四阶播放器、新原语、既有题型升级与 FSRS 三变式回炉）**：
   - 落地 `semanticTokens.ts` `HIGHLIGHT_ROLE_CLS`、`MasteryUnitPlayer`（含四子面板、动态 `max-w-6xl/3xl`、无麦豁免、宿主统一记错）、`WorkedExampleStepper`、`BeforeAfterCritique`、`SpotAndFixDrill`、`MicroSentenceComposeDrill`、`SpeakingCueResponseDrill`；
   - 落地 `ParagraphWritingDrill`（在线 `writing-eval` + `pie/map/mixed`）、`ShadowDrill`（`acousticVad`）、`DrillAudioBar`（`audioSpriteRef` + 无精灵图逐句精听）、`McqDrill/MatchingDrill/MultiQuestionDrill/GapCompletionDrill/TfngDrill/CausalChainDrill` 补洞与 `ConceptCardReviewStage`（`rawIndices` 旋转、`(reps + aheadRound) % N`、先 `await onCommitGrade` 后跳转回炉）。
3. **`WP-2B`（全站宿主视图一次性切流、预热瘦身与单测适配）**：
   - 一次性完成 `GrammarStudioView`、`SoundSpellingStudioView`、`VocabStudioView`、`RootsWorkshopView`、`IeltsStrategyCoursePanel`、`BenchmarkArenaHub`、`localPlannerL0`、`packPrewarmer`、`vite.config.ts`（`course_catalog_index.json` 原子预缓存）的 V10 接入，并用每域 1 讲最小黄金样板跑通 §6 全部关联 Vitest 单测——**此包合入后，前端 `web/src/**/*.tsx` 彻底冻结，Stage II 零前端改写冲突**。

### 7.2 Stage II 17 个物理隔离数据分片规格表（支持多智能体全并行生产）

- **并发铁律**：每个分片任务**仅允许创建/编辑自身唯一独占的 Python 数据分片文件**与分片独立缓存 `scripts/resources/review/cache/v10_shards/shard_<NN>.json`；自检统一运行只读校验命令 `PATH="/tmp/node22/bin:$PATH" python3 scripts/build_v10_mastery_courses.py --validate-shard <shard_path> --require-harper`，**严禁在 Stage II 写入 `web/public/packs/v8/*.json` 或 `manifest.json`**！

| 工作包编号 | 独占物理分片路径（`scripts/v10_mastery_data/` 下） | 承载章节范围 | 预估有效题/变式规模 |
| :--- | :--- | :--- | :--- |
| **`WP-3A`** | `l2_grammar/shard_01_g01_g05.py` | `G01～G05`（含 50 不规则动词表） | 5 讲 · ~105 题/变式 |
| **`WP-3B`** | `l2_grammar/shard_02_g06_g10.py` | `G06～G10`（非谓语、句界、定从、名从） | 5 讲 · ~105 题/变式 |
| **`WP-3C`** | `l2_grammar/shard_03_g11_g14.py` | `G11～G14` + `sentence_builder` 锚点映射 | 4 讲 · ~84 题/变式 |
| **`WP-4A`** | `l2_sound_spelling/shard_04_p01_p06.py` | `P01～P06` 六讲真实语流与重音专课 | 6 讲 · ~96 题/变式 |
| **`WP-4B`** | `l2_sound_spelling/shard_05_sp01_sp04_pairs.py` | `SP01～SP04` 四讲派生拼写 + 14 组三级辨音 | 4 讲 + 14 组 · ~116 题/变式 |
| **`WP-4C`** | `l2_vocab/shard_06_m00_pm00_roots_a.py` | `M00` 构词总纲 + `PM00` 六大同义机制 + 词根族 `01～20` | 2 讲 + 20 族 · ~120 题/变式 |
| **`WP-4D`** | `l2_vocab/shard_07_roots_b_annotations.py` | 词根族 `21～45` + 词块 `pitfallTip` & 精读语法锚点 | 25 族 + 批注 · ~120 题/变式 |
| **`WP-5A`** | `ielts_listening/shard_08_il01_il06.py` | `IL01～IL06`（S1 拼读格式 + 租房/校园/旅游/医疗场景） | 6 讲 · ~90 题/变式 |
| **`WP-5B`** | `ielts_listening/shard_09_il07_il12.py` | `IL07～IL12`（金融场景 + 修正排雷 + 地图/表格/同义/单选，绑 `audioSpriteRef`） | 6 讲 · ~90 题/变式 |
| **`WP-5C`** | `ielts_listening/shard_10_il13_il17.py` | `IL13～IL17`（多选配对 + P3 态度 + P4 独白 + 综合冲刺，绑 `audioSpriteRef`） | 5 讲 · ~75 题/变式 |
| **`WP-5D`** | `ielts_reading/shard_11_ir01_ir05.py` | `IR01～IR05`（同义、定位、原词/词库 Summary、`TFNG & YNNG`） | 5 讲 · ~70 题/变式 |
| **`WP-5E`** | `ielts_reading/shard_12_ir06_ir09.py` | `IR06～IR09`（Headings、固定序段落配对、观点配对、单选排雷） | 4 讲 · ~56 题/变式 |
| **`WP-5F`** | `ielts_reading/shard_13_ir10_ir13.py` | `IR10～IR13`（多选句尾、平行阅读法、综合与配速止损） | 4 讲 · ~60 题/变式 |
| **`WP-6A`** | `ielts_writing/shard_14_iw01_iw06.py` | `IW01～IW06`（Task 1 全五类图表/双图/地图/流程 + Task 2 审题破冰） | 6 讲 · ~84 题/变式 |
| **`WP-6B`** | `ielts_writing/shard_15_iw07_iw13.py` | `IW07～IW13`（Task 2 因果链、全题型与考场排雷闭环） | 7 讲 · ~98 题/变式 |
| **`WP-6C`** | `ielts_speaking/shard_16_is01_is05.py` | `IS01～IS05`（评分与 Pronunciation、Part 1、Part 2 人/地/物三母题） | 5 讲 · ~70 题/变式 |
| **`WP-6D`** | `ielts_speaking/shard_17_is06_is09.py` | `IS06～IS09`（Part 2 事件母题、Part 3 双核追问、救场与模考飞轮） | 4 讲 · ~56 题/变式 |

### 7.3 Stage III 单点确定性总装与 `10.0.0` 发版门禁（`WP-Final`）

17 个物理数据分片全部通过分片级校验后，由总控单点执行总装与发版闭环：
1. 运行总装命令并同步校准 `deploy.yml` 与 `web/package.json` & `web/package-lock.json` 版本号至 `10.0.0`；
2. 确认 `git status` 无未追踪临时文件与 `review_cache.json` 无关时间戳污染；
3. 全量跑绿以下完整发版门禁链：

```bash
export PATH="/tmp/node22/bin:$PATH"   # 若本机默认 Node < 22
python3 scripts/build_starter_pack.py
python3 scripts/build_v8_packs.py
python3 scripts/build_benchmark_packs.py
python3 scripts/build_v10_mastery_courses.py --assemble-all --strict-78
python3 scripts/build_v10_mastery_courses.py --verify-only --require-harper
python3 scripts/lint_content.py
python3 -m unittest scripts/resources/quality/test_quality_system.py scripts/resources/quality/test_pipeline.py
(cd web && npm run typecheck && npm run build && npm test)
python3 scripts/check_bundle_budget.py
```
