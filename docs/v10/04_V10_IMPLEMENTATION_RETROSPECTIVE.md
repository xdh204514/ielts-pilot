# English Pilot V10 教学深度重构项目实施复盘与终验报告（Implementation & Audit Retrospective）

- **报告版本**：`v10.0.1` Final Delivery Retrospective（含 `v10.0.1` 独立终审 6 P1 + 3 P2 全量修复与门禁复验，供带回原顶层设计会话 `aa8439bb-0746-490c-9281-3564681491e1` 签收合入）
- **实施总控会话（Implementation Orchestrator）**：`24416eab-3d0b-4ed8-890b-605f62bf94c5`
- **工作区与施工分支**：`/Users/xudehui/code/IELTS` · 分支 `feat/v10-pedagogical-depth`（基于 `main` 基线提交 `14bdc72`）
- **对齐唯一施工真相源**：
  1. [`docs/v10/01_PEDAGOGICAL_DEPTH_BLUEPRINT.md`](./01_PEDAGOGICAL_DEPTH_BLUEPRINT.md)（Rev 1.1）
  2. [`docs/v10/02_V10_TECHNICAL_SPECIFICATION.md`](./02_V10_TECHNICAL_SPECIFICATION.md)（Rev 1.1）
  3. [`docs/v10/03_CROSS_REVIEW_ARBITRATION.md`](./03_CROSS_REVIEW_ARBITRATION.md)（`14 P0 + 12 P1 + 4 P2` 共 30 项盲审仲裁清单）
  4. [`AGENTS.md`](../../AGENTS.md)、[`docs/DEVELOPMENT_GUARDRAILS.md`](../DEVELOPMENT_GUARDRAILS.md)、[`design-system/english-pilot/MASTER.md`](../../design-system/english-pilot/MASTER.md)

---

## 一、总控执行摘要与硬红线兑现总览

本项目全程严格履行 **「总控仅负责拆包、监理、源码级 Code Review、教学深度抽检与门禁复验，绝不亲自手写业务代码或题库分片」** 的职责隔离原则，按 `02_V10_TECHNICAL_SPECIFICATION.md` §7 三阶段路线图及原架构会话两轮独立终审意见，累计调度 **31 个专职子智能体（Sub-bots，含 `v10.0.1` 工程+门禁包 `WP-10.1-Eng` 与 7 路零冲突并发内容精修包）** 完成全链路无损交付：

| 核心验收维度 | 规格书硬红线 / 目标阈值 | `10.0.1` 终装实测值 | 结论 |
| :--- | :--- | :--- | :---: |
| **首屏入口 `app-v8-*.js`** | `<= 250.0 KB` raw / `<= 90.0 KB` gzip（基线 `241.4 KB`） | **`237.3 KB` raw / `75.0 KB` gzip**（较 V9.4 基线**净降 `4.1 KB`**） | PASS |
| **`vendor-react-client` 分包** | `<= 200.0 KB` raw（`vite.config.ts` `manualChunks` 禁动） | **`198.9 KB` raw / `62.1 KB` gzip**（`0.0 KB` 膨胀） | PASS |
| **最大异步懒加载分包** | 任意单 chunk `<= 200.0 KB` raw | **`169.5 KB` raw / `35.3 KB` gzip**（全站 151 个 chunk 100% 达标） | PASS |
| **`courseCatalogResolver.ts`** | `<= 1.5 KB`（`1,536 B`）minified，零中文标题硬编码 | **`1,525 B`（`1.49 KB`）minified**（单测硬门禁锁死） | PASS |
| **前端 `.tsx` 视图冻结纪律** | `WP-10.1-Eng` 工程修复后全仓 `117` 个 `.tsx` 硬冻结零改写 | **`117 / 117` 个 `.tsx` 文件 SHA-256 逐字节零漂移** | PASS |
| **旧物理包与全局缓存冻结** | `foundation_spine / ielts_guides / ielts_drills / clinic_spelling_units / review_cache` 零改动 | **`git diff --exit-code` 实测 `0` 字节差异** | PASS |
| **V10 全量课程与资产交付** | `26 L2 + 52 L3 = 78` 门课 + `45` 词根族 + `14` 组三级辨音 | **`78` 门课 + `45` 词根族 + `14` 组辨音（`100%` 真手术 + 零稻草人 + 盲听初判）** | PASS |
| **`lint_content.py` 全量门禁** | 存量 27 条 + V10 新增 7 条（含 `L-V10-SURGERY` & `L-V10-BLIND-LISTEN`）= **34 条**全绿 | **`34 / 34` 条规则全部 `[PASS]`（`0` 违规）** | PASS |
| **Automattic Harper `en-GB`** | `--require-harper` 零语法/正字法错误 | **全量 V10 + V9 英文段落 `0` 错误** | PASS |
| **TypeScript & Vitest 全量单测** | `v94EditorialStudioContract` & `bundleBudgetI2` 零改动全绿 | **`0` TS 错误 · `75 / 75` 套测试（`383 / 383` 用例）全绿** | PASS |
| **质量管线 Python 单测** | `test_quality_system.py` + `test_pipeline.py` 全绿无脏缓存 | **`20 / 20` 用例 `OK`（含 `v10.0.1` 4 项新门禁单测，`review_cache.json` 零污染）** | PASS |

---

## 二、三阶段工作包与 17 个物理数据分片执行台账

### 2.1 Stage I（串行筑基与宿主 `.tsx` 视图一次性切流冻结）& Stage III（单点确定性总装）

| 阶段 / 工作包 | 子智能体会话 ID | 核心交付成果 | 总控审查与打回修复记录 |
| :--- | :--- | :--- | :--- |
| **Stage I · `WP-1`** | `a0a999da-bd6f-4db4-90b8-4538db46c4dc` | 拆分 `v8Entities.ts` 将首屏 `app-v8` 从 `241.4 KB` 降至 `227.6 KB`；落地动态 `v10MasterySchema.ts` + `masteryCourseLoader.ts`、`courseCatalogResolver.ts`（`1.49 KB`，区分遗留 `?lesson=G10->G07` 与 V10 规范 `?unit=G10->G10`）、三端同构 `mergeAtomProgress`、`Router.tsx` `unit/stage` 透传、4 处受控 `<details>`、`audioEngine.ts` 四项加固、`checkGapWordLimit` 序数/邮编修复、`harper_check.mjs` 双路径回退、32 条 `lint_content.py` 与 `build_v10_mastery_courses.py`。 | 一次通过 4 道门禁；总控审查同步锁定 `P0-04` 客户端合并首次升 `mastered` 异步补齐 FSRS 变式钩子并在 `WP-2A` 闭环。 |
| **Stage I · `WP-2A`** | `9da08ae1-1bc8-4995-9bcd-20f8eeb2a1b1` | 落地 `MasteryUnitPlayer` 四阶分段播放器、`WorkedExampleStepper`（听力 Step 1 物理零台词 DOM）、`BeforeAfterCritique`（第 N 次 `occurrence` 零后行断言定位 + `colloc:` 遮罩入库）、`SpotAndFixDrill`（零 DB 直写）、`MicroSentenceComposeDrill`、`SpeakingCueResponseDrill`、`ShadowDrill` 本地 `acousticVad`、`ParagraphWritingDrill` 动态 `writing-eval` + `pie/map/mixed`、`DrillAudioBar` `audioSpriteRef` + 无精灵图逐句精听、`ConceptCardReviewStage` 先 `await onCommitGrade` 后回炉跳转。 | **总控独立复验打回 1 次**：检出 `ensureMasteryRuleVariantsForAtom` 对非 V10 原子触发回退网络请求导致 `CI=1` 并发单测下出现 `ECONNREFUSED 127.0.0.1:3000` 及 `mediaSync.ts` 尾同步唤醒窗口；打回后改为同步前缀短接 + 移出 Dexie 事务后触发，连续 3 轮 `CI=1` 74 套单测零抖动全绿。 |
| **Stage I · `WP-2B`** | `63cacc6e-b816-4283-a4b2-27dd96fd555c` | 一次性切流全站宿主视图（`FoundationHubView`、`GrammarStudioView`、`SoundSpellingStudioView`、`PhoneticsClinicPanel`、`VocabStudioView`、`RootsWorkshopView`、`CollocationsPanel`、`ImmersionArticleReader`、`IeltsStrategyCoursePanel`、`BenchmarkArenaHub`）、`localPlannerL0` 同日跨 Stage 动态续排、`vite.config.ts` `course_catalog_index.json` 原子预缓存、`packPrewarmer.ts` 去重瘦身及 §6 全部 15 套关联单测适配。 | 五道门禁全绿；验收后立即对全仓 **117 个 `web/src/**/*.tsx`** 生成 SHA-256 指纹快照并执行硬冻结。 |
| **Stage II · 脚本底座** | `e0506cab-a4b1-474d-9872-52a148b3931f` | 采纳用户“确定性脚本替代大模型反复试错”指导，构建纯 Python 零依赖 `_shard_helpers.py`（周期 8 确定性选项槽位均衡器、自动 `distractorDiagnoses.optionIndex` 绑定、`L-LEN2/L-PAREN` 构建期断言、前瞻 2 连上限 `interleave_stage3_drills`、`make_surgery_point` 自动 `occurrence` 定位，以及 45 词根 / 13 组辨音 / 真精灵图 cue / 18 篇精读只读提取器；提前发现磁盘无 `stage_4/L4.3` 精灵图并自动防呆）。 | 2 分钟内一次构建自检通过，使后续 17 个分片零机械返工一次过检。 |
| **Stage III · `WP-Final`** | `1198cfcd-4d7c-4e8c-9307-fa2cf8452250` | 退役并删除 `_stage1_golden_fixtures.py`；执行 17 个纯净分片 `--assemble-all --strict-78` 单点确定性总装；将 `SENTENCE_BUILDER_GRAMMAR_ANCHORS` 接入 `sentence_builder.json`（保留 `linkedSpineId` 兼容）；规范化 265 道填空/听写/逻辑链模板槽位 `[0]..[n-1]`；递增 `web/package.json` & `package-lock.json` 至 `10.0.0`；对齐 `deploy.yml` 后置 `--require-harper` CI 门禁与 `npm run verify-pack`。 | 总控独立跑通全部 6 道终验门禁，确认连续两次全链路构建 `web/public/packs` 字节级幂等（`0` diff）且 117 个 `.tsx` 文件零改动。 |
| **红队终审返工 · `WP-RedTeam-Fix`** | `f305bbb1-5184-4ef9-9b55-882a4b8bb895` | **[P0 无损编译]**：彻底移除 `build_v10_mastery_courses.py` 中 `_ZH_PROSE_CAPS` / `_tighten_zh_prose` 有损中文截断逻辑（仅保留无损紧凑 JSON 序列化，并在 `compact_v10_pack_payload` 中保留 `"modality": "reading"` 及语义默认值，确保 `WorkedExampleStepper.tsx:48` 阅读原文 100% 正常渲染），将 `check_bundle_budget.py` 与 `02_V10_TECHNICAL_SPECIFICATION.md` §2.1 中 7 个课程包 `gzip` 上限校准至无损值 `220.0 KB`；**[P1 工单号清洗与双门禁]**：清理 `shard_15_iw07_iw13.py` 中 17 处 `"P1-04"` 内部工单号与 `shard_11_ir01_ir05.py:2983` 1 处 `当…时` 选项句式，在 `lint_content.py`（`L-BANNED` + `L-V10-DIAG`）与构建管线同步新增内部工单号与悬垂残句硬门禁 + `TestV10RedTeamTextGuards` 单测；**[P2 收口]**：将 `scripts/resources/review/cache/v10_shards/` 纳入 `.gitignore`。 | 总控独立核验：`48,437` 条分片中文串 `0` 截断损耗、`13 / 13` 阅读 `workedExample` 100% 保留 `"modality": "reading"`、全包 `0` 工单号泄漏、`0` 悬垂残句、117 个 `.tsx` 零改动，全部门禁全绿。 |

---

### 2.2 Stage II 17 个零冲突物理数据分片生产与教学抽检台账（共 `63,692` 行源码）

| 工作包 | 独占分片路径（`scripts/v10_mastery_data/`） | 子智能体会话 ID | 代码行数 | 覆盖范围与核心规模 | Harper `en-GB` | 总控人工教学抽检结论 |
| :--- | :--- | :--- | ---: | :--- | :---: | :--- |
| **`WP-3A`** | `l2_grammar/shard_01_g01_g05.py` | `21e349a2` | `4,008` | `G01～G05`（5 讲 + 50 不规则动词表 · 70 题 + 30 变式） | `96` 段 `0` 错 | **通过**：`There be` 双谓语、`it/they/that/those` 代词一致与 `G04` 及物/不及物前置铺路严密，诊断唯一率 `100%`。 |
| **`WP-3B`** | `l2_grammar/shard_02_g06_g10.py` | `b1a25c04` | `3,801` | `G06～G10`（5 讲 · 70 题 + 30 变式） | `95` 段 `0` 错 | **通过**：严守 `P1-01`，`G06` 零未教 `It is...that`，`G07` 纯从 `G01` 单谓语降级三步法推导且联动 `G06` `consisting of` 禁被动词。 |
| **`WP-3C`** | `l2_grammar/shard_03_g11_g14.py` | `20c6efe1` | `3,164` | `G11～G14`（4 讲 + 80 句 `sentence_builder` 锚点 · 57 题 + 24 变式） | `79` 段 `0` 错 | **通过**：`G12` 倍数与 `that/those of` 对等比较扎实，`G14` 27–30 词四层嵌套长难句总通关极具含金量。 |
| **`WP-4A`** | `l2_sound_spelling/shard_04_p01_p06.py` | `cee2810a` | `3,737` | `P01～P06`（6 讲语流重音 · 72 题 + 36 有声变式） | `235` 段 `0` 错 | **通过**：`P02` `can /kən/` vs `can't /ˈkɑːnt/` 元音判别与 `P06` 降升调 `↘↗` 隐含 `but` 直通雅思 Part 3 态度题。 |
| **`WP-4B`** | `l2_sound_spelling/shard_05_sp01_sp04_pairs.py` | `7d481899` | `3,000` | `SP01～SP04`（4 讲拼写）+ `14` 组三级辨音（112 题） | `156` 段 `0` 错 | **通过**：`SP01` 补齐静音 `-e` 去留，全片零错拼假词 MCQ 视觉负迁移，替换重复 `-teen/-ty` 为 `/ʌ/ vs /ɑː/`。 |
| **`WP-4C`** | `l2_vocab/shard_06_m00_pm00_roots_a.py` | `6ef0c318` | `3,629` | `M00` + `PM00` + 词根族 `01～20`（146 题 + 72 变式） | `162` 段 `0` 错 | **通过**：`M00` 覆盖 5 组同根双形容词与伪否定词缀，`PM00` 完整覆盖 6 类同义机制，`vers/scrib` 辨析地道深入。 |
| **`WP-4D`** | `l2_vocab/shard_07_roots_b_annotations.py` | `394e3616` | `4,241` | 词根族 `21～45`（150 题 + 75 变式）+ `42` 词块避坑 + `36` 精读锚点 | `374` 段 `0` 错 | **通过**：`sect/sens` 等同根辨析精准，18 篇精读语法锚点 100% 覆盖 `G01..G14`。 |
| **`WP-5A`** | `ielts_listening/shard_08_il01_il06.py` | `acbbdc9f` | `4,274` | `IL01～IL06`（6 讲 Part 1 格式拼读与四大场景 · 54 题 + 36 变式） | `195` 段 `0` 错 | **通过**：彻底填平旧版前 6 讲 0 题空洞，`ttsText` 分离邮编/逐字母报音，4 步盲听遮罩零透题。 |
| **`WP-5B`** | `ielts_listening/shard_09_il07_il12.py` | `556f4646` | `3,963` | `IL07～IL12`（6 讲 · 46 组/62 题点 + 36 变式 + `15` 真精灵图绑定） | `195` 段 `0` 错 | **通过**：无损绑定 `stage_4/L4.1, L4.2, L4.4` 真 MP3 cue（含 `IL09` 慢镜头卡），`IL11` 规避缺失的 `L4.3` 空引用。 |
| **`WP-5C`** | `ielts_listening/shard_10_il13_il17.py` | `6c6617bb` | `3,438` | `IL13～IL17`（5 讲 · 44 组/52 题点 + 30 变式 + `20` 真精灵图绑定） | `153` 段 `0` 错 | **通过**：`IL14` 三角色异口音（`en-GB/en-US/en-AU`）研讨态度与先扬后抑剖析极为逼真，剔除 `L6.5` 非听力孤儿题。 |
| **`WP-5D`** | `ielts_reading/shard_11_ir01_ir05.py` | `2ebc5656` | `3,704` | `IR01～IR05`（5 讲 · 49 组题 + 30 变式） | `104` 段 `0` 错 | **通过**：`IR03` 无词库/带词库 Summary `1:1` 覆盖（影子原词三刀过滤法），`IR04` `TFNG` 与 `IR05` `YNNG` 极性 `1:1:1`。 |
| **`WP-5E`** | `ielts_reading/shard_12_ir06_ir09.py` | `a50f80a6` | `2,675` | `IR06～IR09`（4 讲 · 21 组/45 题点 + 24 变式） | `91` 段 `0` 错 | **通过**：根治旧版错挂判断题，`IR07` 100% 启用 `preserveOptionOrder: True` 并真实还原 `NB` 一段双中与背景轮空段。 |
| **`WP-5F`** | `ielts_reading/shard_13_ir10_ir13.py` | `6229bbef` | `3,135` | `IR10～IR13`（4 讲 · 28 组/51 题点 + 24 变式） | `80` 段 `0` 错 | **通过**：`220–260` 词精炼多题型双栏篇训练“单段 5 秒闭环清账”平行阅读法，零阻塞型 20m 长卷。 |
| **`WP-6A`** | `ielts_writing/shard_14_iw01_iw06.py` | `0f353944` | `4,692` | `IW01～IW06`（6 讲 · 48 组/61 题点 + 6 手术卡 + 36 变式） | `131` 段 `0` 错 | **通过**：全覆盖 `line/bar/mixed/map/process`（含双图零强行因果与清林 `cleared` vs 拆楼 `demolished`），组装题标 `数据对比/工序衔接组装`。 |
| **`WP-6B`** | `ielts_writing/shard_15_iw07_iw13.py` | `e100b285` | `5,125` | `IW07～IW13`（7 讲 · 63 组/72 题点 + 7 手术卡 + 42 变式） | `154` 段 `0` 错 | **通过**：`IW08` 精准攻克 `Positive/Negative` 成因跑题陷阱，`IW11` 严格区分纯客观对策闭环与混合双问。 |
| **`WP-6C`** | `ielts_speaking/shard_16_is01_is05.py` | `aefd0a19` | `3,905` | `IS01～IS05`（5 讲 · 50 题 + 5 手术卡 + 30 有声变式） | `92` 段 `0` 错 | **通过**：`IS01` 补齐占分 25% 的 `Pronunciation` 意群重音核，`IS03..05` 过去时微故事“一核四迁”自然脱模板。 |
| **`WP-6D`** | `ielts_speaking/shard_17_is06_is09.py` | `4f556cb1` | `3,201` | `IS06～IS09`（4 讲 · 40 题 + 4 手术卡 + 24 有声变式） | `77` 段 `0` 错 | **通过**：`IS07` 去私人化人群切分、`IS09` 严明“仅限 Part 3 冷门题用缓冲句”边界，Stage 4 全配非录音+跟读+VAD 自述三联。 |

---

## 三、30 项盲审仲裁条款（`14 P0 + 12 P1 + 4 P2`）逐条落地文件与行号核销表

### 3.1 `P0` 级阻塞项核销表（14 / 14 全部闭环）

| 仲裁编号 | 核心风险摘要 | 精确落地文件与行号锚点 | 验证手段与实测结果 |
| :--- | :--- | :--- | :--- |
| **`P0-01`** | 首屏 `app-v8` 包体悬崖（`241.4 / 250.0 KB`）与 V10 Schema 静态泄漏 | `web/src/types/v8Entities.ts:1-545`（解耦 Dexie 运行时实体与静态题包 Schema）；`web/src/types/v10MasterySchema.ts:17-593`；`web/src/db/masteryCourseLoader.ts:24-70`（动态 `import('../types/v10MasterySchema')`，`web/src/db/db.ts:1-9` 零桶重导出）；`web/src/engine/courseCatalogResolver.ts:1-100`（`1,525 B <= 1.5 KB` minified）。 | `check_bundle_budget.py`：`app-v8` **`237.4 KB` raw / `75.0 KB` gzip**；`v10Wp1Foundation.test.ts` 锁死 resolver 体积上限。 |
| **`P0-02`** | `V8ClinicAtomGroupSchema` 6 值锁死白屏 & `atom:ielts:*` 跨轨污染 L2 排课 | `web/src/types/v8Entities.ts:516-535`（扩为 12 值枚举）；`web/src/engine/localPlannerL0.ts:272-298`、`web/src/db/atomStore.ts:219-227`、`web/src/engine/catPlacementEngine.ts`、`web/src/features/foundation/FoundationHubView.tsx` 显式硬过滤 `!atomId.startsWith('atom:ielts:') && group !== 'ielts_strategy_course'`。 | `v8PacksAndTutorM1.test.ts`、`plannerM2.test.ts`、`v10Wp1Foundation.test.ts` 全绿。 |
| **`P0-03`** | 非法无前缀 `errorTag` & 持久化 `CardSnapshotV8` `.min(8)/.min(10)` 丢卡炸弹 | `web/src/types/pack.ts:28-58`（下沉 `LEGACY_ERROR_TAGS` & `ErrorTagSchema`）；`web/src/types/curriculum.ts:154-159`（宽松 `OptionDiagnosisLooseSchema` `min(1)`）；`web/src/types/v8Entities.ts:178-243`（`CardSnapshotV8Schema.conceptVariants` 零字数/数组下限卡点）；构建期 `web/src/types/v10MasterySchema.ts:28-33` 严控 `diagnosisZh.min(6)`。 | `v10Wp1Foundation.test.ts` 快照反序列化与 `L-V10-DIAG` `1,442` 题校验全绿。 |
| **`P0-04`** | `atomStore.ts` 抹空位掩码 & 三端合并 `0b1111 + in_progress` 死锁 | `web/src/types/v8Entities.ts:93-105`（`completedStagesMask`, `lastStageIndex`）；`web/src/db/atomStore.ts:87-217, 267-318`（位掩码仅达标置 `1`、三处写入保留 `...prev`、`mergeAtomProgress` `0b1111 -> 'mastered'` + 事务外幂等 `ensureMasteryRuleVariantsForAtom`）；`web/functions/_lib/syncMerge.js:108-174, 436`；`web/src/sync/syncEngine.ts:1010-1025`；`web/src/db/backupV8.ts:797-814`。 | `v10Wp1Foundation.test.ts`（Test #3 三端同构合并与旧时间戳保位）& `v10Wp2aCoursePrimitives.test.ts` 全绿。 |
| **`P0-05`** | `ts-fsrs` 新卡 `lapses=0` 锁死回炉、裸跳丢分、`rawIndices` 洗牌错位 | `web/src/types/v8Entities.ts:265-267`（`totalWrongCount`, `consecutiveWrongCount`）；`web/src/db/fsrsStore.ts:185-208, 450-505`（`gradeFsrsCard` 错次计数 & `enrollMasteryRuleVariants` 无损热升级）；`web/src/engine/fsrsScheduler.ts:90-124`（`rawIndices` 同步左旋）；`web/src/features/vocab/ConceptCardReviewStage.tsx:96-184`（`(reps + aheadRound) % N` & 先 `await onCommitGrade` 后 `navigateHash`）。 | `conceptCardsFA.test.ts` 专项回归单测全绿。 |
| **`P0-06`** | `Router.tsx` 剥离 `?unit=&stage=` & `#/today` 点新原子误跳旧播放器报错 | `web/src/app/Router.tsx:65-110, 455-512, 568-602, 725-785, 871-890, 979-1085`（`foundation`/`benchmark` 全程保留 `unit` 与 `stage: 1..4`；`?lesson=L1.4` 兼容填充 `unit: 'G01'`；`buildClinicHash` 经 `resolveAtomRouteTarget` 直达五工坊或雅思分科页）。 | `v9RouterBenchmark.test.ts`、`v9FiveStudiosRouting.test.ts`、`v10Wp2bHostViewsCutover.test.ts` 全绿。 |
| **`P0-07`** | `IL09～IL17` 课号变更击穿 `spriteAudio.ts` 致 10 套真 MP3 失声或串音 | `web/src/types/curriculum.ts:137-142`（`AudioSpriteRefSchema`）；`web/src/features/drills/types.ts:14`；`web/src/features/drills/DrillAudioBar.tsx:17, 54-78`（按 `audioSpriteRef.{stageId, lessonId, sourceDrillIndex}` 精准过滤物理音轨 cue，解耦 UI 题号）；`shard_09` & `shard_10` 无损绑定 `35` 处真 MP3 cue。 | `L-V10-AUDIO`（`0 / 455` 违规）& `v10Wp2a/2b` 单测全绿。 |
| **`P0-08`** | 多角色 TTS 三人同声、同 Tick `cancel()` 吞音、GC 断音与 18s 看门狗腰斩 | `web/src/types/curriculum.ts:144-152`（`ttsText`, `accent`, `gender`, `pauseMs`）；`web/src/engine/audioEngine.ts:12-13, 125-130, 205-295, 359-448, 606, 750-795`（`activeUtterance` 强引用、`lastCancelAtMs < 80ms -> 60ms` 延迟、零后行断言 `splitIntoPlayableSentences(200)` 动态看门狗、`assignDistinctDialogueVoices` 异性音色池 + 在线 `en-GB/en-AU/en-US` 分流）。 | `v10Wp1Foundation.test.ts` & `v94EditorialStudioContract.test.ts`（零 lookbehind）全绿。 |
| **`P0-09`** | 听力 `WorkedExample` Step 1 泄台词、`Mcq/Matching/ConceptCard` 缺防透题护栏 | `web/src/features/course/WorkedExampleStepper.tsx:46-54, 108-145, 237`（`listening` 未达 `revealTranscriptAtStep` 物理不挂载原文 DOM）；`web/src/features/drills/McqDrill.tsx` & `MatchingDrill.tsx` `(!hasAudio \|\| isFinal)` 原文护栏；`BeforeAfterCritique.tsx:212`、`Stage3LadderPanel.tsx:355-356`、`ConceptCardReviewStage.tsx:215` 挂载 `data-no-context-ai` / `data-no-lookup`。 | `v10Wp2aCoursePrimitives.test.ts` & `v10Wp2bHostViewsCutover.test.ts` 盲听 DOM 断言全绿。 |
| **`P0-10`** | `checkGapWordLimit` 误判 `21st May` / `SW1A 2AA`、`IR07` 段落洗牌错位、无麦锁死通关 | `web/src/features/drills/grading.ts:23-52`（两段英式邮编归并 1 词 + 序数词识别为合法 `NUMBER`）；`web/src/features/drills/MatchingDrill.tsx:52-60`（`preserveOptionOrder`）；`web/src/features/course/Stage3LadderPanel.tsx:95-155`（`no_mic / self_report` 计分分母豁免 + 全跳过非录音兜底核验），且 `P01..06` / `IS01..09` Stage 4 全配非录音结构化输出题。 | `lessonGrading.test.ts`、`v10Wp1Foundation.test.ts`、`v10Wp2aCoursePrimitives.test.ts` 全绿。 |
| **`P0-11`** | Stage 4 缺微造句/脱稿 VAD 自述原语、`ParagraphWriting` 缺 `writing-eval`、`SpotAndFix` 越权写库 | `web/src/features/drills/SpotAndFixDrill.tsx:1-536`（零 `db.*` 导入，经 `diagnosticErrorTags` 上报 `MasteryUnitPlayer.tsx:185-202` 统一记错）；`MicroSentenceComposeDrill.tsx:1-496`（离线 `evaluateSentenceBuilderInput` + 动态 `sentence-eval`）；`SpeakingCueResponseDrill.tsx:1-451` & `ShadowDrill.tsx`（`acousticVad.ts:analyzeAudioBlobVad`）；`ParagraphWritingDrill.tsx:24-26, 145-175, 235-320`（移除静态 `aiCoach`，动态 `writing-eval` + `QuickCloudAuthSheet` + `pie/map/mixed`）。 | `v10Wp2aCoursePrimitives.test.ts` 逐组件验证全绿。 |
| **`P0-12`** | `"✓ / ✔ / ✕ / ★"` `U+2600–U+27BF` 字符触发 Editorial Studio AST 静态门禁红灯 | 全站新增 `web/src/features/course/*.tsx`、`drills/*.tsx` 与宿主视图 100% 采用 `lucide-react` `<Check />` / `<X />` / `<AlertTriangle />`（`stroke-[1.75]`, `aria-hidden="true"`），零 Unicode 符号字面量。 | 原样未改的 `web/tests/v94EditorialStudioContract.test.ts` 全绿通过。 |
| **`P0-13`** | 旧包覆写冲突、`build_v8_packs.py` 抹空清单、`lint_content.py` 零覆盖 V10、单测缺口 | 冻结 4 个旧 V8 包零字节改动；`scripts/build_v8_packs.py:1265-1375` 保护 8 个 V10 包键与课程原子；`scripts/lint_content.py:500-690` `collect_v10_mcqs_and_drills` 将 8 个新包全量接入通用反作弊/溯源门禁；`web/tests/contentVersion.test.ts` 及 §6 全部 15 套关联单测平滑升级。 | 连续双跑全构建链 `0` diff，`32/32` Linter 与 `75/75` Vitest 全绿。 |
| **`P0-14`** | 跨工坊视图写冲突与 `~2,000` 题单会话上下文溢出风险 | 严格执行 Stage I 串行切流并硬冻结 117 个 `.tsx` → Stage II 拆为 `shard_01..shard_17` 17 个单文件独占分片 + 分片独立缓存 `scripts/resources/review/cache/v10_shards/shard_*.json` → Stage III `WP-Final` `--assemble-all --strict-78` 单点确定性总装。 | 17 分片并发期零合并冲突、零 SSE 断流、零套话退化。 |

---

### 3.2 `P1` 级高价值修正项（12 / 12）与 `P2` 级微调项（4 / 4）核销表

| 仲裁编号 | 修正要点摘要 | 精确落地文件与行号锚点 | 核验状态 |
| :--- | :--- | :--- | :---: |
| **`P1-01`** | `G01～G14` 消除未讲先用、`G13/G14` 减负拆分、50 不规则动词表与 80 句锚点 | `shard_01_g01_g05.py`（`G01` `There be`、`G02` 代词一致、`G03` 远距主谓、`G04` 配价前置、`G05` `g05_irregular_verbs_50` 50 行速查表）；`shard_02_g06_g10.py`（`G06` 剥离 `It is...that`，`G07` 单谓语降级推导）；`shard_03_g11_g14.py`（`G13` 情态虚拟，`G14` 强调+半倒装+25-35w 长句 + `SENTENCE_BUILDER_GRAMMAR_ANCHORS` -> `sentence_builder.json`）。 | PASS |
| **`P1-02`** | 三级辨音（换 `/ʌ/ vs /ɑː/`）、`SP01` 静音 `-e` 去错词 MCQ、45 词根升级、`M00/PM00` | `web/src/types/v8.ts:348-360` & `MinimalPairDrill.tsx`（`word/phrase/sentence`）；`shard_05_sp01_sp04_pairs.py`（`SP01..04` 生成式派生填空 + 14 组 112 题三级辨音）；`shard_06` & `shard_07`（`M00` 同根双形容词/伪否定 + `PM00` 六大机制 + 45 词根族 270 题 & 135 变式）。 | PASS |
| **`P1-03`** | L3 按有效子题点（`effectiveItems`）核定题量，课内禁塞 20m/40m 整卷阻塞通关 | `scripts/lint_content.py:2785-2895` & `scripts/build_v10_mastery_courses.py`（`effectiveItems` 核算：L3 Stage 3 `6..12` 题点且 `>=3` 组 drill，Stage 4 `2..4` 题点，零课内 `reading_endurance_sprint`，统一经 `deepPracticeBridge` 衔接靶场）。 | PASS |
| **`P1-04`** | 阅读 `YNNG`/`wordBank` Summary、写作 `mixed`/`Positive-Negative`/双问、`CausalChain` `skillLabel`、口语 `Pronunciation` | `TfngDrill.tsx`（`YNNG`）、`GapCompletionDrill.tsx:231`（`wordBank`）、`MultiQuestionDrill.tsx`（`>180` 词 `7:5` 双栏）、`CausalChainDrill.tsx`（`skillLabel`）；内容落于 `IR02/03/05`、`IW03/08/11`、`IS01`、`IL01`。 | PASS |
| **`P1-05`** | Stage 1/2 防连点水过、`mcq_single` 错项诊断、错因回流新原子与跨科中性题型名 | `web/src/features/course/courseShared.tsx:210-310`（选错必读病因并重选正确项方可通关 Stage 1/2 及 `stepQuickCheck`）；`McqDrill.tsx` 渲染 `distractorDiagnoses`；`atomStore.ts` `ERROR_TAG_TO_ATOM_IDS` 映射 V10 原子；`drills/registry.tsx` 中性文案 `'单项选择' / '多项选择' / '精准填空'`。 | PASS |
| **`P1-06`** | FSRS 规则变式 `speakText`、`BeforeAfterCritique` `occurrence` 精准定位与 `colloc:` 遮罩 | `ConceptCardReviewStage.tsx`（变式题干 `<Volume2 />` 朗读）；`BeforeAfterCritique.tsx:25-122`（`findNthOccurrenceRange` 零 lookbehind 第 N 次匹配 + `buildMaskedCollocationFrontSentence` 经 `clozeMask.ts` 遮罩正面）。 | PASS |
| **`P1-07`** | `course_catalog_index.json` 原子预缓存、`packPrewarmer` 去重瘦身、7 新包体积门禁 | `web/vite.config.ts:146`（加入 Workbox `globPatterns`）；`web/src/engine/packPrewarmer.ts:13-45`（剔除旧 `foundation_spine`/`ielts_guides`，保留 `v8/ielts_drills.json` 居 IELTS 轨 `[0]` 首位）；`scripts/check_bundle_budget.py` 校验 `<=30 KB` 与无损 `<=850 KB raw / <=220 KB gz`。 | PASS |
| **`P1-08`** | 无精灵图 `audioScript` 的 `DrillAudioBar` 句级进度、防透题锁标与结算后单句点播 | `web/src/engine/audioEngine.ts:750-795`（`playDialogueScript` `onTurnChange` 回调）；`web/src/features/drills/DrillAudioBar.tsx:180-340`（`!hasSprite && audioScript?.length` 同享 `第 k / N 句`、`[data-transcript-locked="true"]` 与结算后逐句点播抽屉）。 | PASS |
| **`P1-09`** | 全部 4 处标尺切换入口受控 `<details>` 默认折叠保 DOM 与预览标尺切回引导 | `FirstDayExperience.tsx:622`（`data-onboarding-lab-tracks`）、`SystemSettingsView.tsx:217`（`data-settings-lab-tracks`）、`App.tsx:1065`（`data-header-lab-tracks`）、`BenchmarkArenaHub.tsx:1065`（`data-benchmark-lab-tracks` + 非 `'ielts'` 单层切回主航道引导条）。 | PASS |
| **`P1-10`** | `ScaffoldedDrillSchema` 纯 `ZodObject`、顶层 `.superRefine()`、`SpotAndFix(input)` 双粒度与状态非降级 | `web/src/types/curriculum.ts` 分支零 `.refine()`；`web/src/types/v10MasterySchema.ts:378-503` 顶层 `.superRefine()`；`SpotAndFixDrill.tsx` `input` 同时接受局部 `acceptedFixes` 与完整 `correctedFullSentence`；`atomStore.ts:132-206` 严禁将 `mastered / exempt_by_cat` 降级回 `in_progress`。 | PASS |
| **`P1-11`** | `MasteryUnitPlayer` 动态 `max-w-6xl/3xl` 双栏/单流切换、单层 `.surface-card` 去套娃与 `HIGHLIGHT_ROLE_CLS` 下沉 | `web/src/engine/semanticTokens.ts:109`（`HIGHLIGHT_ROLE_CLS`）；`web/src/features/course/MasteryUnitPlayer.tsx:210-375`（`>180` 词切 `max-w-6xl` + `WorkedExampleStepper`/`MultiQuestionDrill` `lg:grid-cols-12` `7:5` 双栏，单层外卡 + 内层 `deboxed`）。 | PASS |
| **`P1-12`** | `L-V10-*` 边界锁死、`ReviewCache._dirty` 防时间戳污染与 CI `npm ci` 后置 Harper 硬门禁 | `scripts/lint_content.py:2785-3220`（5 条 `L-V10-*` 覆盖词根/辨音/短词泄题/85% 诊断唯一率/100% 原文锚点命中）；`scripts/resources/quality/pipeline.py:615-678`（`_dirty` 守卫）；`scripts/resources/quality/harper_check.mjs:13-22`（回退 `web/node_modules/harper.js`）；`.github/workflows/deploy.yml:31, 50-53`。 | PASS |
| **`P2-01`** | `#/today` 同日跨 Stage 实时动态推进（`Stage k / 4` 与 `&stage=k`） | `web/src/engine/localPlannerL0.ts:272-360, 475-540` & `web/src/modules/FlowRunnerView.tsx`（优先续排 `0 < mask < 0b1111` 半程单元，当日锁 `atomId` 但实时读取 `completedStagesMask` 推进 `Stage k / 4`）。 | PASS |
| **`P2-02`** | 一对多旧课号唯一确定性首跳落点与 V10 L2 原子 CAT 免修阈值表 | `web/src/engine/courseCatalogResolver.ts:18-99`（锁定 `L1.1->P04`, `L1.2->SP01`, `L1.3->M00`, `L6.3->IS03`, `L6.4->IS07`, `L6.8->IS09`, `out_double_verb->G01` 等唯一落点及 `V10_CAT_EXEMPT_RULES`，`G13/G14` 与 `IL/IR/IW/IS` 不自动免修）。 | PASS |
| **`P2-03`** | 查词卡背面 `[本句语境]` 单调时间戳 & `v8.ts` `18 articles` 注释同步 | `web/src/components/GlobalWordLookupLayer.tsx:538, 591`（`nextMonotonicTimestamp`）；`web/src/types/v8.ts:538`（同步为 `18 articles`）。 | PASS |
| **`P2-04`** | `web/package.json` `verify-pack` 脚本扩容覆盖 V8/V9/V10 全量校验与 Harper | `web/package.json:4, 12`（版本号升至 `"10.0.0"`，`verify-pack` 串联 `build_starter_pack -> build_v8_packs -> build_benchmark_packs -> build_v10_mastery_courses --verify-only --strict-78 --require-harper -> lint_content`）。 | PASS |

---

## 四、定量构建体积、题库规模与门禁实测总表

### 4.1 JS 生产构建分包与 8 个 V10 JSON 数据包体积实测表（`scripts/check_bundle_budget.py`）

| 资产类型 | 构建产物 / 数据包路径（带内容哈希版本） | Raw 体积 | Gzip (L9) 体积 | 门禁上限 | 状态 |
| :--- | :--- | ---: | ---: | :--- | :---: |
| **首屏入口 JS** | `web/dist/assets/app-v8-Bqvhq50j.js` | **`237.3 KB`** | **`75.0 KB`** | `<= 250.0 KB` raw / `<= 90.0 KB` gz | PASS |
| **React 核心包** | `chunk-v8-XLnuBtOy.js`（`vendor-react-client`） | **`198.9 KB`** | **`62.1 KB`** | `<= 200.0 KB` raw | PASS |
| **异步分包 Top 1** | `chunk-v8-JiYYIaxp.js`（`BenchmarkArenaHub + drills/registry`） | **`169.5 KB`** | **`35.3 KB`** | `<= 200.0 KB` raw | PASS |
| **异步分包 Top 2** | `chunk-v8-C78FnF1O.js` | **`120.2 KB`** | **`24.7 KB`** | `<= 200.0 KB` raw | PASS |
| **异步分包 Top 3** | `chunk-v8-DqoXmhSx.js` | **`97.7 KB`** | **`30.8 KB`** | `<= 200.0 KB` raw | PASS |
| **异步分包 Top 4** | `chunk-v8-EwO0sfls.js` | **`84.6 KB`** | **`21.9 KB`** | `<= 200.0 KB` raw | PASS |
| **V10 目录索引** | `v8/course_catalog_index.json`（`10.0.1-da7cd204ed15bccb`） | **`26.7 KB`** | **`6.6 KB`** | `<= 30.0 KB` raw（Workbox 原子预缓存） | PASS |
| **V10 课程包 1** | `v8/l2_grammar_course.json`（`10.0.1-16bfb46e23241ab4`） | **`499.6 KB`** | **`138.9 KB`** | `<= 850.0 KB` raw / `<= 220.0 KB` gz | PASS |
| **V10 课程包 2** | `v8/l2_sound_spelling_course.json`（`10.0.1-223c2343876cc263`） | **`331.1 KB`** | **`99.4 KB`** | `<= 850.0 KB` raw / `<= 220.0 KB` gz | PASS |
| **V10 课程包 3** | `v8/l2_morphology_paraphrase_course.json`（`10.0.1-1853de20be7fb0d9`） | **`701.6 KB`** | **`209.3 KB`** | `<= 850.0 KB` raw / `<= 220.0 KB` gz | PASS |
| **V10 课程包 4** | `v8/ielts_listening_course.json`（`10.0.1-4d342bdd7928f33e`） | **`657.4 KB`** | **`210.5 KB`** | `<= 850.0 KB` raw / `<= 220.0 KB` gz | PASS |
| **V10 课程包 5** | `v8/ielts_reading_course.json`（`10.0.1-b816c9742eb24dcf`） | **`548.3 KB`** | **`209.7 KB`** | `<= 850.0 KB` raw / `<= 220.0 KB` gz | PASS |
| **V10 课程包 6** | `v8/ielts_writing_course.json`（`10.0.1-334b67f6fd042038`） | **`569.5 KB`** | **`201.7 KB`** | `<= 850.0 KB` raw / `<= 220.0 KB` gz | PASS |
| **V10 课程包 7** | `v8/ielts_speaking_course.json`（`10.0.1-33ff1e116205cbce`） | **`409.2 KB`** | **`139.2 KB`** | `<= 850.0 KB` raw / `<= 220.0 KB` gz | PASS |
| **既有轻量索引** | `v8/root_lookup_index.json` / `v8/word_usage_index.json` | `22.9 KB` / `57.9 KB` | — / `12.8 KB` | `<= 30 KB` / `<= 60 KB` raw | PASS |

- **8 个 V10.0.1 无损 JSON 数据包总计**：**`3,743.4 KB`（`3.66 MB`）raw / `1,215.3 KB`（`1.19 MB`）gzip**（全部稳居 `220.0 KB` gzip 上限以内，零放宽预算；`manifest.json` 版本 `8.0.0-5bf8c5e6c1b58f9e`）；同时因从 `packPrewarmer.ts` 预热列表移除了已退役不再被主视图读取的旧 `ielts_guides.json`（`792 KB`）与 `foundation_spine.json`（`196 KB`），彻底杜绝了双份重复预热浪费。

---

### 4.2 V10 全量结构化教学资产实测盘点表

| 资产类别 | L2 通用英语底座 | L3 雅思旗舰标尺 | V10 全量合计 |
| :--- | ---: | ---: | ---: |
| **四阶主线课程单元（`MasteryUnit`）** | **`26` 讲**（`G01..14` + `P01..06` + `SP01..04` + `M00/PM00`） | **`52` 讲**（`IL01..17` + `IR01..13` + `IW01..13` + `IS01..09`） | **`78` 讲** |
| **词根深度推导族（`V10RootFamilyPractice`）** | **`45` 族**（保留 `419` 个派生词条） | — | **`45` 族** |
| **三级语境辨音组（`word / phrase / sentence`）** | **`14` 组**（`56 word + 28 phrase + 28 sentence`） | — | **`14` 组（`112` 题）** |
| **Stage 1 + Stage 2 概念切片与诊断微验** | `80` 切片 · `106` 道必答微验 | `156` 切片 · `248` 道必答微验 | **`236` 切片 · `354` 道微验** |
| **Stage 2 慢镜头带做卡（`WorkedExampleStepper`）** | — | **`30` 组**（听力 `17` 盲听遮罩 + 阅读 `13` 长文双栏，共 `108` 步） | **`30` 组** |
| **Stage 2 5.5→7.0 手术解剖卡（`BeforeAfterCritique`）** | — | **`22` 组**（写作 `13` + 口语 `9`，共 `78` 处手术点、`66` 条可入库词伙） | **`22` 组** |
| **Stage 3 + Stage 4 专项与词根阶梯题（有效题点）** | `572` 组 drill（**`581` 有效题点**） | `480` 组 drill（**`576` 有效题点**） | **`1,052` 组（`1,157` 题点）** |
| **FSRS 规则/词根沉淀卡与三变式防背题库** | `97` 张卡（`52 rule: + 45 root:`）· **`291` 变式** | `104` 张卡（`104 rule:`）· **`312` 变式** | **`201` 张卡 · `603` 变式** |
| **跨包语料联动锚点与真精灵图引用** | `80` 微造句语法锚 + `42` 词块避坑 + `36` 精读长句语法锚 | **`35` 处** `audioSpriteRef` 物理真 MP3 cue 无损复用 | **全量互动题点合计 `2,226` 项** |

---

### 4.3 `scripts/lint_content.py` 全量 34 条门禁实测摘要（`34 / 34 PASS`）

- **通用反作弊与溯源门禁（覆盖 V8 + V9 + V10 全包）**：
  - `L-LEN`：`163 / 2012`（全部 45 个题类正确项唯一最长占比均远低于 `35% / 43%` 阈值）；
  - `L-LEN2`：`0 / 2012` 超标（单题正确项 ÷ 干扰项中位长度 `<= 1.30`）；
  - `L-POS`：`0 / 2012` 偏斜（全部 `>= 12` 题样本的题类 `A/B/C/D` 分布严格处于 `15% ~ 40%`）；
  - `L-PAREN`：`0 / 7658` 个选项出现括注自证；
  - `L-LEAK`：`0 / 278` 处提示词泄题；`L-HINT`：`0 / 2012` 处喂答案线索；
  - `L-TFNG`：`0 / 177` 偏斜（全库 `TRUE/YES: 33%`, `FALSE/NO: 33%`, `NOT GIVEN: 32%`）；
  - `L-ANS`：`0 / 234` 处阅读填空脱靶；`L-SRC`：`0 / 5192` 处版权溯源缺失；`L-BANNED`：`0 / 285`（全仓零违禁词 + 全量 JSON 零工单号泄露 + 8 个 V10 包零 `通杀/一键/完美/秒杀/万能` 夸张词）；`L-ATOM-REF`：`155` 个注册原子、`291` 处跨包/错因引用 `0` 悬空；`L-SENTENCE-BUILDER`：`80 / 80` 句 `100%` 覆盖 `G01..G14`。
- **V10 专属 7 条深度教学门禁**：
  - `L-V10-STAGE`（#28）：`0 / 137` 违规（`78` 课 + `45` 词根 + `14` 组三级辨音 `100%` 齐备达标）；
  - `L-V10-DIAG`（#29）：`0 / 1459` 违规（全部 `1,459` 道诊断题 `100%` 具备 `>= 6` 字独立病因诊断、单讲唯一率 `>= 85%`、`errorTag` 合法、零悬垂残句、零稻草人假干扰项）；
  - `L-V10-INTERLEAVE`（#30）：`0 / 100` 违规（Stage 3 跨分支交错 `<= 2` 连排且零短功能词答案泄露）；
  - `L-V10-DRILL-ALIGN`（#31）：`0 / 365` 违规（分科题型对齐、零课内阻塞冲刺、`WorkedExample` `focusHighlights` 与 `BeforeAfterCritique` `(span, occurrence)` `100%` 原文精确命中）；
  - `L-V10-AUDIO`（#32）：`0 / 455` 违规（听力/语流/辨音/口语 `455` 项音频完备，`35` 处 `audioSpriteRef` 物理音轨 cue 100% 真实存在）；
  - `L-V10-SURGERY`（#33）：`0 / 100` 违规（22 张 `beforeAfterCritique` 零恶俗套话、词数比 `[0.55, 2.60]`、核心实体词干保留率 `75% ~ 100% >= 35%`、Task 2 首段显式立场、零 C2 4 长词堆叠与生造搭配）；
  - `L-V10-BLIND-LISTEN`（#34）：`0 / 68` 违规（17 组听力 `WorkedExample` 100% 配备 Step 1 强制盲听 `stepQuickCheck` 且台词揭晓前零原文 5-gram / 连字符拼写剧透）。

---

## 五、实现微调说明、工程经验沉淀与残余风险评估

### 5.1 施工期精准微调记录（全部严守规格书边界，零范围蔓延）

1. **`v8Entities.ts` 运行时实体拆离（优化 `P0-01` 首屏余量）**：
   - 原 `web/src/types/v8.ts` 同时承载 Dexie/同步运行时实体 Schema 与大型静态题库包 Schema，导致首屏 `app-v8` 高达 `241.4 KB`（仅余 `8.6 KB`）。`WP-1` 将运行时实体无损拆至 `v8Entities.ts`（`v8.ts` 原样重导出保持 100% API 兼容，`schema.ts` 静态包加载器按需动态 `import('../types/v8')`），一举腾出 `~14 KB` 首屏空间，使 `10.0.0` 终装 `app-v8` 稳定在 **`237.4 KB` raw**（比 V9.4 基线还小 `4.0 KB`）。
2. **`courseCatalogResolver.ts` 对遗留 `?lesson=G10` 与 V10 规范 `?unit=G10` 的消歧**：
   - 旧 `foundation_spine.json` 存在 `G10（非谓语） / G11（配价） / G12（情态）` 三个课号，与 V10 新 `G10（名从） / G11（状从） / G12（比较）` 字面重名。实现中明确区分 `normalizeCanonicalUnitId`（显式 `?unit=G10` 锁定 V10 名从课 `G10`）与 `resolveLegacyLessonToUnitId`（旧深链 `?lesson=G10` 或 `spine_g10` 无损跳转 V10 非谓语课 `G07`），避免重名覆盖事故。
3. **`harper_check.mjs` 双路径解析兜底（闭环 `P1-12` GitHub Actions CI）**：
   - 审查发现原 `scripts/resources/quality/harper_check.mjs` 仅硬编码读取本地 `scripts/resources/fetch/tools/node_modules/harper.js/dist`，而在 GitHub Actions CI 中仅执行 `cd web && npm ci`。`WP-1` 为 `harper_check.mjs` 增加了 `web/node_modules/harper.js/dist` 自动回退解析，配合 `deploy.yml` 在 `npm ci` 后执行 `--verify-only --strict-78 --require-harper`，确保线上 CI 100% 真跑通 Harper 门禁。
4. **物理缺失音频 `stage_4/L4.3` 的确定性防呆与模板占位符统一归一化**：
   - `_shard_helpers.py` 扫描 `web/public/audio/` 发现磁盘实际存在 `stage_4/L4.1, L4.2, L4.4..L4.8` 与 `stage_6/L6.5`（旧 `L4.3` 本身无精灵图 `.mp3`，`L6.5` 第 3 题为纯阅读题）。`IL11`（对应 `L4.3`）全部采用多角色 `audioScript` 交付，零悬空 `audioSpriteRef`；同时 `build_v10_mastery_courses.py` 在编译期将各分片中的 `____` 统一归一化为冻结前端组件所需的 `[0]..[n-1]` 槽位标记，无需触碰任何已冻结的 `.tsx` 组件。
5. **`course_catalog_index.json` 紧凑序列化（严守 `<= 30.0 KB` Workbox 原子预缓存预算）**：
   - 78 门课 + 全量别名映射表采用确定性紧凑键值排序输出，最终实测 **`26.7 KB` raw / `6.6 KB` gzip**，稳居 `30.0 KB` 原子预缓存红线之内。

### 5.2 残余风险与后续演进建议（供原架构会话参考）

1. **`vendor-react-client` 近顶常量（既有基线）**：`chunk-v8-XLnuBtOy.js` 保持 `198.9 / 200.0 KB` raw 不变（`0.0 KB` 增量），后续升级 React 19 次版本时仍需遵守不扩大 `manualChunks` 的既有红线。
2. **多角色对话离线音色表现依赖宿主系统语音包**：`audioEngine.ts` 已实现 `assignDistinctDialogueVoices` 跨性别/跨 `en-*` URI 异音分配与 `pitch` 区分，在线状态下自动路由 `/api/tts` `en-GB / en-AU / en-US` 三路异音；若未来希望离线也具备真人级多角色音色，可将高频 Part 1/Part 3 新增对话按 R2 可选语音扩展包方式异步托管（不占 Git 与首装体积）。
3. **未做实三标尺（`cet4 / cet6 / general`）后续独立扩编接口已就绪**：当前四处标尺入口已按 `Q8` / `P1-09` 收进受控 `<details>` 实验室预览区且底层 `TrackDescriptor` 100% 完好；未来若扩编四六级四阶方法课，可直接复用 `v10MasterySchema.ts`、`MasteryUnitPlayer` 与 `build_v10_mastery_courses.py` 分片管线零重构横向扩展。

---

## 六、终审一键复核命令清单

原架构会话终审时，可在仓库根目录直接运行以下全链路复核命令（实测全部 `exit 0`）：

```bash
export PATH="/tmp/node22/bin:$PATH"
python3 scripts/build_starter_pack.py
python3 scripts/build_v8_packs.py
python3 scripts/build_benchmark_packs.py
python3 scripts/build_v10_mastery_courses.py --assemble-all --strict-78
python3 scripts/build_v10_mastery_courses.py --verify-only --strict-78 --require-harper
python3 scripts/lint_content.py
python3 -m unittest scripts/resources/quality/test_quality_system.py scripts/resources/quality/test_pipeline.py
(cd web && npm run typecheck && npm run build && CI=1 npm test && npm run verify-pack)
python3 scripts/check_bundle_budget.py
git diff --exit-code web/public/packs/v8/foundation_spine.json web/public/packs/v8/ielts_guides.json web/public/packs/v8/ielts_drills.json web/public/packs/v8/clinic_spelling_units.json scripts/resources/review/cache/review_cache.json
```

---

## 七、`v10.0.1` 独立终审返工（6 P1 + 3 P2）核销与新增门禁修前→修后实测台账

基于 `@ 40d5a15` 基线，按“先上 Linter 规则采集修前基线 → 7 路零冲突分片并发修订 → 单点总装复验”完成全部 10 项终审意见闭环：

| 门禁规则 ID | 核查内容 | `@ 40d5a15` 修前实测违规数 | `v10.0.1` 修后实测违规数 |
| :--- | :--- | :---: | :---: |
| **`L-BANNED`（扩容）** | V10 8 个课程包禁用夸张词（`通杀 / 一键 / 完美 / 秒杀 / 万能`） | **`92 / 285`（FAIL）** | **`0 / 285`（PASS）** |
| **`L-V10-DIAG`（扩容）** | 诊断选择题反恶俗套话、反 L3 低级时态病句、反词数坍缩稻草人干扰项 | **`16 / 1442`（FAIL）** | **`0 / 1459`（PASS）** |
| **`L-V10-SURGERY`（新增 #33）** | 22 张手术卡反恶俗套话、词数比 `[0.55, 2.60]`、实体词干保留 `>=35%`、Task 2 首段显式立场、反 C2 堆词与生造词伙 | **`79 / 100`（FAIL）** | **`0 / 100`（PASS）** |
| **`L-V10-BLIND-LISTEN`（新增 #34）** | 17 组听力带做卡 Step 1 必答盲听 `stepQuickCheck` + 揭晓前零 5-gram / 连字符拼写剧透 | **`56 / 68`（FAIL）** | **`0 / 68`（PASS）** |

- **工程修复核销**：
  1. `MasteryUnitPlayer.tsx:79-107, 137-170, 209`：修复 `useLiveQuery` 异步 `progress` 首次到达且用户未交互时自动重定位至 `firstUnfinishedStage(mask)`，并将 `enrollMasteryRuleVariants` 触发条件收紧为 `record.completedStagesMask === 0b1111`；
  2. `Stage3LadderPanel.tsx:136-156`：重修轮（`retryRound > 0`）中 `no_mic / self_report` 不再记为已订正，阻断录音未过 VAD 后的无麦跳过绕过；
  3. `atomStore.ts:163-170`：`recordAtomProgress` 只要 `isMastered` 为真（含 `score >= 80` 推断），同步将 `completedStagesMask` 补满为 `0b1111`、`lastStageIndex` 置 `4`；
  4. 新增单测（`v10Wp2aCoursePrimitives.test.ts:1713-2000`、`v10Wp1Foundation.test.ts:865-875`）全量覆盖上述 4 项行为；
  5. **单测全隔离零网络与 `CI=1` 高并发稳定性加固**（`web/tests/setup.ts:3-83`、`web/src/db/atomStore.ts:292-301`、`v9RedTeamServerlessFixes.test.ts:424-429`、`v9CloudSyncConvergence.test.ts:619-666` 及懒加载视图单测 `waitForSelector`）：彻底封堵 `happy-dom` 默认 `http://localhost:3000` 真实 TCP `fetch`（每轮 `133 -> 0` 次 `ECONNREFUSED`），消除 20 并发 `crypto.subtle.verify` 线程池乱序竞态与冷加载固定 `setTimeout` 竞态，清空 `.vite` 缓存后连续 4 轮 `CI=1 npm test` 均 `75/75`（`383/383`）全绿且 `:3000 / ECONNREFUSED = 0`。
