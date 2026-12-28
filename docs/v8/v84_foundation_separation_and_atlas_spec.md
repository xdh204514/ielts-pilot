# IELTS Pilot V8.4 技术方案：英语基础「书架→专注页」重构、去雅思化、富查词卡片与通用能力闭环（定稿）

> **文档基线**：commit `f1b5697`（2026-12-27，前端当前版本 `8.3.2`）  
> **版本定位**：V8 架构下的 Minor 增量演进（**不新增一级导航、不做破坏性数据库重建、不引入付费或境外网络依赖**），严格遵守 [DEVELOPMENT_GUARDRAILS.md](../DEVELOPMENT_GUARDRAILS.md)。  
> **定稿演进说明**：经 5 角色红队对照实时代码核验 + 交互原型 3 轮评审拍板：
> 1. **取消嵌套套娃 Tab**：「英语基础」升级为 **「4 组课程书架大厅 → 点击进入独立专注学习页」**，将语法骨架、中式改错、语音、拼写、微造句、长难句彻底拆为独立专注页，顶部仅留 1 行 `← 返回`；
> 2. **砍掉独立「速查图谱抽屉」**：不增加顶栏额外入口与 18 张手写图谱卡，改为**做厚既有全局查词弹窗（`GlobalWordLookupLayer`）**，通过开源词典管线一站式提供词性配价、词形变形/双写、中式避坑红线、MorphyNet 同根词族与高频词块；
> 3. **4 包渐进交付**：拆分为 **V8.4a / V8.4b / V8.4c / V8.4d** 四个边界清晰、单会话可保质交付的独立工作包，每包均可独立构建、测试与发布。

---

## 0. 背景、核心定位与架构原则

### 0.1 问题诊断（基于 `f1b5697` 实时代码核查与原型验证）
系统演进到 V8.3 后已抽象出独立的「英语基础（L2）」与「雅思实战（L3）」及 `pureEnglishMode`，但对照「成人通用英语基础底座 → 多考试验收标尺（雅思 / 未来四六级）」的目标定位，存在 6 处明确短板：

1. **信息架构套娃与页面拥挤**：现行 `FoundationHubView.tsx` 在「英语基础」下堆叠了 3~4 层横排标签（3 个二级 Tab → 4~5 个子胶囊 → 内部再套子标签与筛选条），且把「语法骨架微课」与「5 组中式表达纠错」上下硬塞在同一滚动页，学习焦点分散、视觉杂乱。
2. **调度断层与存量免修滞后**：`web/src/engine/localPlannerL0.ts` 中的 `pickNextUnmasteredClinicAtom()` 显式排除了 `group === 'phonetics_clinic'` 与 `group === 'syntax_tree'`；`ERROR_TAG_TO_ATOM_IDS` 未接入语流微课；`GrammarSpinePanel.tsx` 完课后未沉淀 `rule:` FSRS 巩固卡；且 `atomStore.ts` 已把老用户的 CAT `exempt_by_cat` 固化在 IndexedDB，仅改 `manifest.json` 门槛无法自动解封存量 B2 用户。
3. **路由回跳缺陷与 L2/L3 包体耦合**：`IeltsHubView.tsx` 未解构 `onOpenClinicAtom`，`App.tsx` 的 `AtomUnitPlayer.onExit` 对 `from === 'ielts'` 硬编码跳回 `#/ielts/writing`；`GrammarSpinePanel.tsx` 当前直接 `loadV8IeltsGuides()` 加载 `947 KB` 的 `v8/ielts_guides.json`，纯英语模式也被迫下载全量雅思攻略。
4. **雅思基因仍残留在基础层**：`starter_public.json` 的 304 组搭配全部为雅思学术搭配（第 1 章 `wcolloc_d01` 为 Task 1 图表趋势）；`clinic_spelling_units.json` 前 3 组为 Section 1 填表格式；`clinic_output_cards.json` 仍有大量以 Task 1 折线图/流程图和“考官扣分”为情境的题干与说明；多处组件残留应试文案与 `60 句` / `9 讲` / `304` 硬编码数字；缺少日常高频短语动词与核心小词词块。
5. **点词查词信息单薄**：现有 `GlobalWordLookupLayer.tsx` 仅展示基础释义与音标，用户在看句、造句、做改错时遇到 `suggest` / `equipment` / `occur` / `recommend` 等高频易错词，看不到**及物/不及物（`vt./vi.`）、可数性（`[U]/[C]`）、动词配价（`+ doing` vs `+ to do`）、词形双写、中式避坑红线、同根词族与固定搭配**。
6. **基础层缺少「说」的最小闭环**：`FamilyAlbumStage.tsx`（《走遍美国》）与 `SentenceBuilderView.tsx` 均无轻量单句跟读录音对比能力，开启 `pureEnglishMode` 后完全脱离口语产出。

### 0.2 核心架构原则（4 条红线）

1. **「课程书架大厅 → 独立专注学习页」，零套娃 Tab**：
   - 保持极简 **4+1 一级导航**（`今天` / `英语基础` / `雅思实战` / `我的档案` + 设置入口），**不新增顶栏按钮、不做独立速查抽屉**；
   - 进入「英语基础」默认展示 **顶部 1 条「继续上次学习」横幅 + 4 组清爽课程书架**（`01 词汇与词块` / `02 语音与拼写` / `03 语法与表达输出` / `04 真实语境输入`，共 12 张课程卡）；
   - 点击任意课程卡进入**全宽专注学习页**（顶栏仅 1 行：`← 返回英语基础` 或从今天跳转时的 `← 返回今天` + 课程名）；语法骨架 12 讲、中式改错 5 组、语音与语流、高频拼写规律、核心微造句、100 句长难句全部拆为独立专注页，绝不上下堆叠；
   - **完全兼容既有全部深链路由**（`#/foundation/vocab?sub=...`、`#/foundation/clinic?sub=...`、`#/foundation/immersion?sub=...` 均精准映射到对应专注课程页）。
2. **「富查词卡片」取代冗余图谱抽屉**：
   - 聚焦强化全站随时可点开的 `GlobalWordLookupLayer.tsx`，通过独立轻量离线索引 **`v8/word_usage_index.json`**（≤ 60 KB，不改动 `1.6 MB` `lookup_dict.json`），一站式提供音标重音、及物/可数/配价标签、词形变形与拼写规律、中式避坑红线（❌ vs ✓）、MorphyNet 同根词族、高频搭配与双语例句，以及一键连同语境收入 FSRS；
   - 相比维护独立 18 卡图谱抽屉，彻底省去双浮层 `z-index` / `Escape` 冲突与顶栏视觉噪音，实现“在阅读和做题现场 1 秒解惑”。
3. **基础层去雅思化，真正做到「1 个通用底座 → N 个考试验收出口」**：
   - 保持 L2（`foundation`）零反向依赖 L3（`ielts`）；考试特化资产（Section 1 填表听写、Task 1 图表搭配）归位 L3 或在 `pureEnglishMode` 下自动隐藏；100% 保护老用户 FSRS 卡片与进度。
4. **严格遵守既定工程与开源数据红线**：
   - **理性拆包（以实测体积为准）**：当前 `FoundationHubView` 编译 chunk 仅 `31.2 KB` raw，真正逼近 `200 KB` 上限的是 `vendor-react-client`（`198.9 KB` ⚠️ NEAR-CAP）与 `vendor-harper`（`169.5 KB`），入口 `app-v8` 为 `154.8 KB`。`FoundationHubView` 拆分为大厅壳 + 各专注页子组件（既有懒加载模块继续用 `lazyWithRetry()`，新增 `InlineShadowRecorder` 用 `lazyWithRetry()`），严防 `app-v8` 入口膨胀；
   - **物理切断 L2 对 L3 大包依赖**：将基础微课从 `947 KB` `v8/ielts_guides.json` 独立拆成 **`v8/foundation_spine.json`**（~85 KB），同步迁移 `lint_content.py` 全部 4 处规则与 3 套 Vitest 断言；
   - **开源数据清洗为主 + 单向离线确定性构建**：新增英文词性、变形、词族、短语动词与例句统一由脚本从**已核证开源 GitHub 数据集**抽取，每个产出 JSON 保持单向真源、CI 零外网请求、零原地自我改写；明确隔离线下质检（`harper_check.mjs` + `pipeline.py`）与 CI 门禁（`lint_content.py`）；
   - **防透题与缓存一致性**：提示、解析在答题前严格隐藏且切题重置；通用词块强制显式 `clozeSentence` 遮罩杜绝短语变位/占位符透题；`wordLookup.ts` 补齐 `?v=${__APP_VERSION__}` 版本戳。

### 0.3 目标架构总览

```mermaid
flowchart TD
    subgraph L1["L1 · 每日调度与记忆闭环"]
        Today["今天计划 (localPlannerL0.ts · clinic 交错调度)"]
        FSRS["FSRS 复习本 (6 类隔离卡 · 含骨架 rule 卡与显式挖空词块)"]
        Mistake["错题衰减回流 (atomStore.ts · 同步勾选补漏步骤)"]
    end

    subgraph L2["L2 · 英语基础：4 组课程书架大厅 → 独立专注学习页"]
        Shelf["英语基础书架大厅 (#/foundation)\n上次续学条 + 4 组共 12 张清爽课程卡 (零套娃 Tab)"]
        G1["01 词汇与词块 (3 独立专注页)\n分级词表与筛词 · 词根词缀工坊 · 短语词块与搭配(日常145+学术304)"]
        G2["02 语音与拼写 (2 独立专注页)\n语音与真实语流 · 高频拼写规律(通用3组)"]
        G3["03 语法与表达输出 (4 独立专注页)\n语法骨架 12 讲 · 中式表达纠错 5 组 · 核心微造句 80 句 · 100 句长难句"]
        G4["04 真实语境输入 (3 独立专注页)\n走遍美国(单句锁定跟读) · 16 篇精读与自带材料 · 个人英文书签"]
    end

    subgraph LookupLayer["全站随点即查层 (无额外顶栏按钮)"]
        Lookup["升级版全局富查词弹窗 (GlobalWordLookupLayer)\n+ 独立 word_usage_index.json (250~400 高频易错词)\n音标重音 · vt/vi/[U]/配价 · 变形双写 · 中式避坑 · MorphyNet 词族 · 搭配例句"]
    end

    subgraph L3["L3 · 考试验收标尺 (1 对 N 出口)"]
        Ielts["雅思实战 (IeltsHubView)\n+ Section 1 听写格式入口(精确回跳听力)\n+ Task 1/2 学术搭配"]
        FutureExam["未来可扩展验收模块\n(如四六级 / 托福 · 预留 examScope)"]
    end

    Today --> G1
    Today --> G2
    Today --> G3
    Today --> G4
    Today --> Ielts
    Shelf --> G1
    Shelf --> G2
    Shelf --> G3
    Shelf --> G4
    G1 --> FSRS
    G2 --> FSRS
    G3 --> FSRS
    G4 --> FSRS
    Mistake --> Today

    G1 -. "点任意英文词" .-> Lookup
    G3 -. "点任意英文词" .-> Lookup
    G4 -. "点任意英文词" .-> Lookup
    Lookup -. "一键连语境收录" .-> FSRS
    L2 --> L3
```

---

## 1. 跨包通用契约、兼容边界与 CI 规范

### 1.1 路由、书架钻取与返回链契约（`Router.tsx` + `App.tsx` + `FoundationHubView.tsx`）
- **一级导航零变更**：保持 `today` / `foundation` / `ielts` / `me` / `settings`（4+1 极简结构，不在顶栏新增速查抽屉或模式切换按钮，`pureEnglishMode` 维持位于设置与档案页）。
- **「英语基础」书架 ↔ 专注页路由映射（100% 向后兼容旧链接）**：
  - `#/foundation`（无 `course` 与 `sub` 时）→ 默认展示 **4 组课程书架大厅**（12 张课程卡 + 上次续学条）；
  - 新增规范化专注页路由 `#/foundation/<courseId>`（或沿用 `tab` + `sub` 并无感映射），12 张课程卡与既有 `tab`/`sub` 映射表：
    | 书架分组 | 课程卡 (`courseId`) | 兼容旧路由映射 | 专注学习页内容 |
    | :--- | :--- | :--- | :--- |
    | **01 词汇与词块** | `vocab_ladder` | `#/foundation/vocab` (`sub=ladder\|screener`) | 三档分级词表 + 快速筛词 |
    | | `roots_workshop` | `#/foundation/vocab?sub=roots` | 45 词根词缀工坊 |
    | | `collocations` | `#/foundation/vocab?sub=collocations\|paraphrase` | 日常通用词块 (145) / 学术写作搭配 (304) + 同义替换 |
    | **02 语音与拼写** | `phonetics` | `#/foundation/clinic?sub=phonetics` | 辨音易混对 + 音节重音 + L1.1 语流（不再混杂拼写） |
    | | `spelling` | `#/foundation/clinic?sub=spelling` | 3 组通用拼写规律（`!pureEnglishMode` 底部折叠 Section 1 捷径） |
    | **03 语法与表达输出** | `spine` | `#/foundation/clinic?sub=spine&lesson=<id>` | 语法骨架 12 讲（L1.4–L2.6 + G10–G12，独立专注，无底部改错堆叠） |
    | | `redlines` | `#/foundation/clinic?sub=overview\|redlines` | 5 组去备考化中式表达纠错（左目录 + 右零剧透改错台） |
    | | `builder` | `#/foundation/clinic?sub=builder` | 80 句核心微造句 + 提交后折叠行内跟读 |
    | | `s100` | `#/foundation/clinic?sub=sentences100` | 100 句长难句拆解 + 1 行轻量骨架联动条 |
    | **04 真实语境输入** | `fausa` | `#/foundation/immersion?sub=fausa` | 《走遍美国》情景对话 + 单句锁定行内跟读 |
    | | `byoc` | `#/foundation/immersion?sub=byoc` | 16 篇 i+1 精读库 + 自由导入音视频字幕 |
    | | `vault` | `#/foundation/immersion?sub=vault` | 个人英文书签 |
  - **专注页统一返回条**：专注页顶部仅显示 1 行简洁顶栏：`← 返回英语基础`（若 `from === 'today'` 则显示 `← 返回今天`）+ `分组名 / 课程名`；
  - **双向对称解析**：`Router.tsx` 的 `buildClinicHash` 与 `parseHashRoute` 必须**双向对称**处理 `atom:clinic:spine_*`（映射到 `course=spine&lesson=<id>`）、`atom:clinic:phonetics_l1_1`（`course=phonetics&ptab=connected`）、`atom:clinic:phonetics_minimal_pairs`（`course=phonetics&ptab=pairs`），确保从复习本、错题本或收藏链接直接访问 `#/clinic/atom:clinic:spine_l1_4` 也能精准落入对应专注页，绝不落入 `AtomUnitPlayer` 报“未找到”；
  - **修复 `AtomUnitPlayer.onExit` 错跳**：为 `top: 'clinic'` 增加可选 `ieltsSkill?: IeltsSkillTabId`，从 `雅思实战 → 听力` 点击 Section 1 听写格式退出后精准返回 `#/ielts/listening`，不再硬编码跳到 `#/ielts/writing`。

### 1.2 数据库与老档案兼容（`web/src/db/schema.ts`）
- **零 IndexedDB Schema 版本升级**：沿用 `IeltsPilotDB_V8`（version 2），不新增表、不删字段：
  - 新增 3 讲语法骨架使用独立 ID **`G10 / G11 / G12`**（严禁复用已被雅思听力课占用的 `L2.7–L2.9`！），`atomId` 为 `atom:clinic:spine_g10..g12`（`domain: 'clinic'`）；
  - 通用词块沿用 `fsrsCards`（`cardType: 'colloc'`，`itemId: 'gchunk:<chunkId>'`），自带显式 `clozeSentence` 防透题；
  - 骨架微课完课调用 `enrollClinicRuleCards()` 写入 `cardType: 'rule'` 巩固卡；
  - 单句跟读录音采用纯内存 `MediaRecorder` + `URL.createObjectURL`，**绝不写入 `speakingTakes` 或 IndexedDB**；
  - **老用户 CAT 免修动态校准**：`App.tsx` 启动加载 `manifest` 后，若 `profile.catProfile?.mode === 'cat_assessed'`，检查 `db.atomProgress` 中状态为 `exempt_by_cat` 的记录——若当前 `catProfile.dimLevels[entry.catExemptDim] < entry.catExemptMinCefr`（如听力 B2=3 不再满足新门槛 C1=4），自动将其降回 `not_started`（**绝不覆盖 `mastered`**）。

### 1.3 单向离线构建链与 CI / 线下质检边界（硬约束）
根据 `.github/workflows/deploy.yml`，CI 在构建前端前运行：
```bash
python3 scripts/build_starter_pack.py
python3 scripts/build_v8_packs.py
python3 scripts/lint_content.py
python3 -m unittest scripts/resources/quality/test_quality_system.py scripts/resources/quality/test_pipeline.py
```
必须严守以下两条边界：
1. **单向真源，禁止原地自我改写**：
   - `v8/foundation_spine.json` 由 `scripts/build_v8_packs.py` 从 `v6_data/stage1_2.py` + `v8_tutor_guides_180.json` + V8.4c 新增真源 `scripts/resources/build/v84_extra_spine_source.json` 确定性生成；
   - `v8/clinic_output_cards.json` 由 `scripts/build_v8_packs.py` 从单向真源 `scripts/resources/build/v8_clinic_output_staging.json`（含清洗后的题干与解析）确定性生成，严禁原地读写最终 JSON；
   - `v8/sentence_builder.json` 固化真源 `scripts/resources/build/v83_sentence_builder_source.json`（先导出既有 60 句，V8.4c 追加 20 句），由 `scripts/build_v8_packs.py` 确定性生成；
   - `v8/word_usage_index.json`、`v8/general_chunks.json` 均由各自独立构建脚本读取 git 追踪的轻量源码/种子文件确定性产出，并由 `scripts/build_v8_packs.py` 统一调用注册至 `v8/manifest.json`。
2. **严格隔离线下生产门禁与 CI 门禁**：
   - **线下入库门禁**（在开发机/会话中生成新内容时执行）：`scripts/resources/quality/harper_check.mjs`（依赖线下 `scripts/resources/fetch/tools/node_modules/harper.js`）+ `scripts/resources/quality/pipeline.py`；
   - **CI 门禁**（GitHub Actions 每次推送必跑）：`scripts/lint_content.py` + `unittest` + `npm run typecheck && npm test && npm run build` + `check_bundle_budget.py`。**严禁在 `lint_content.py` 或 `deploy.yml` 中引入对 `scripts/resources/fetch/tools/node_modules` 或任何外网请求的依赖。**

---

## 2. Work Package V8.4a（会话 1）：`foundation_spine` 拆包、「书架→专注页」重构、交错调度修复与去雅思化

> **目标**：完成「英语基础」信息架构去套娃重构（4 组书架大厅 → 12 独立专注页）、物理切断 L2 对 947 KB `ielts_guides.json` 的依赖、修复 `clinic` 交错调度与老用户 CAT 豁免、补齐路由/退出/补漏打勾断链并彻底清理基础层雅思残留。不新增大型内容题库，风险最低。  
> **建议发版版本号**：`8.4.0`

### 2.1 物理拆分 `v8/foundation_spine.json`（同步更新全部 6 处耦合点）
1. **构建层（`scripts/build_v8_packs.py`）**：
   - 将 `foundationGrammarGuides`（L1.1 3 卡 + L1.4–L2.6 27 卡，共 30 卡）独立输出为 **`web/public/packs/v8/foundation_spine.json`**（预计 `~85 KB`），在 `v8/manifest.json` 的 `contentVersions` 注册 `foundation_spine`；
   - `v8/ielts_guides.json` 保留空数组 `foundationGrammarGuides: []` 兼容旧 Schema；
   - `v8/manifest.json` 的 `clinicAtomRegistry` 中将 `atom:clinic:phonetics_l1_1` 与 `atom:clinic:phonetics_minimal_pairs` 的 `catExemptMinCefr` 从 `3`（B2）提高至 **`4`（C1）**。
2. **Schema 与前端加载层（`web/src/types/v8.ts` + `web/src/db/schema.ts` + `GrammarSpinePanel.tsx`）**：
   - 新增 `V8FoundationSpinePackSchema` 与 `loadV8FoundationSpine()`（并在 `clearV8MemoryCaches()` 注册）；
   - `GrammarSpinePanel.tsx` 改读 `loadV8FoundationSpine()`，纯英语路径零请求 `947 KB` `ielts_guides.json`。
3. **Linter 与单测耦合同步（P0 必改，防 CI 全红）**：
   - `scripts/lint_content.py`：
     - 将 `V8_DIR / "foundation_spine.json"` 加入 `required` 列表；
     - `collect_v8_mcqs()` 同步采集 `foundation_spine.json` 中全部卡片的 `quickCheck`（保住 `L-LEN` / `L-LEN2` / `L-POS` / `L-PAREN` / `L-HINT` 质检）；
     - `L-SRC`、`L-ATOM-REF`、`L-FOUNDATION-CLEAN` 全部迁移至校验 `foundation_spine.json`（确认 30 卡 = 3 phonetics + 27 syntax_spine，零应试腔，零 L1.2/L1.3）；
     - 新增 `foundation_spine.json` 与 `ielts_guides.json` 的 `sourceLessonId` / `guideId` 互斥校验。
   - 同步更新 3 套单测读取 `foundation_spine.json`：`web/tests/v8PacksAndTutorM1.test.ts`、`web/tests/v83aFoundationDepth.test.ts`、`web/tests/conceptCardsFA.test.ts`。

### 2.2 修复 `clinic` 交错调度、老用户免修校准与完课沉淀闭环
1. **老用户 CAT 免修启动校准（`web/src/db/atomStore.ts` + `web/src/App.tsx`）**：
   - 新增 `reconcileCatExemptionsWithRegistry(dimLevels, registry)`：遍历 `registry`，若 `db.atomProgress` 中某项为 `exempt_by_cat` 但 `dimLevels[entry.catExemptDim] < entry.catExemptMinCefr`，将其降回 `not_started`（绝不触碰 `mastered` / `in_progress`）；在 `App.tsx` 启动加载 `manifest` 后执行一次。
2. **`pickNextFoundationClinicStep()` 交错调度（替代原 `pickNextUnmasteredClinicAtom`，防饿死高 ROI 纠错）**：
   - 保持 `PLAN_FOUNDATION_MODULE_IDS` 6 项不变，不破坏既有用户 `mutedPlanModules` / `pinnedPlanModule`；
   - 定义 `IELTS_ONLY_SPELLING_ATOMS = new Set(['atom:clinic:spell_numbers_currency', 'atom:clinic:spell_dates_days', 'atom:clinic:spell_letters_postcodes'])`；
   - **分层交错策略**（跳过 `mastered` 与 `exempt_by_cat`）：
     1. **起步地基（最多 2 步前置）**：若 `pureEnglishMode || targetLevel === 'rehab_55' || (catProfile?.dimLevels.listening ?? 0) < 4`，先推 `atom:clinic:phonetics_l1_1`；若语法未达标，再推骨架第 1 讲 `atom:clinic:spine_l1_4`；
     2. **交错主循环（1 讲骨架 ↔ 1 组实用纠错/通用拼写）**：按已完成数奇偶交替从「剩余骨架课队列（`spine_l1_5..`）」与「剩余实用诊所队列（5 组中式表达纠错 + 3 组通用拼写 + `phonetics_minimal_pairs`）」取下一项，彻底杜绝 30 分钟轨道里 5 组纠错被饿死 3~5 个月；
     3. **考试格式听写**：仅 `!pureEnglishMode` 且上述两队列消化完毕（或听力错题回流触发）时调度 `IELTS_ONLY_SPELLING_ATOMS`；
     4. **兜底**：全掌握后按最近 30 天最久未练项回退 1 组核心纠错或通用拼写巩固。
   - **步骤文案与目标数真实对齐**：`makeStepForModule('clinic')` 按 `atomId` 类型动态设置文案与 `targetCount`（语流微课 3 卡 / 辨音 4 组 / 骨架微课 3 卡 / 拼写与纠错 6~8 题）。
3. **骨架微课与辨音完课闭环（`GrammarSpinePanel.tsx` + `PhoneticsClinicPanel.tsx` + `atomStore.ts`）**：
   - `GrammarSpinePanel.tsx` 完成任意一讲全部 3 张卡时，除 `recordAtomProgress()` 外：
     - 调用 `enrollClinicRuleCards()` 将本讲最后 1 张含 `quickCheck` 的卡片沉淀为 1 张 `cardType: 'rule'` 的 FSRS 巩固卡（兑现“主线必入 FSRS”）；
     - 调用 `markFlowStepDone('step_clinic_' + getStudyDayKey())`；若当前完成的是 `atom:clinic:phonetics_l1_1` 且今日存在对应补漏，同步调用 `markFlowStepDone('step_remediation_' + getStudyDayKey())`；
   - `PhoneticsClinicPanel.tsx` 完成 4 组辨音时同步调用 `markFlowStepDone('step_clinic_' + getStudyDayKey())`。
4. **错因回流补齐（`web/src/db/atomStore.ts`）**：
   - `ERROR_TAG_TO_ATOM_IDS` 新增 `listening_distractor: ['atom:clinic:phonetics_l1_1']`（受 7 天冷却 + `>= 2` 项 + 权重 `>= 1.8` 门禁保护）。

### 2.3 「英语基础」4 组课程书架大厅 → 独立专注学习页重构、路由修复与彻底去雅思化
1. **双向路由与 `IeltsHubView` 入口修复**：
   - `Router.tsx`：`buildClinicHash` 与 `parseHashRoute` 双向支持 `atom:clinic:spine_*`、`atom:clinic:phonetics_l1_1`、`atom:clinic:phonetics_minimal_pairs`；`AppRoute` 的 `clinic` 分支支持 `ieltsSkill?: IeltsSkillTabId`；
   - `IeltsHubView.tsx`：解构 `onOpenClinicAtom`，在「听力」面板顶部新增轻入口卡片「Section 1 填表格式红线（数字金额 / 日期星期 / 英式邮编）」，点击透传 `ieltsSkill='listening'`；
   - `App.tsx`：修复 `AtomUnitPlayer.onExit`，当 `route.from === 'ielts'` 时按 `route.ieltsSkill` 返回对应 `#/ielts/<skill>`（默认 `overview`），不再硬编码 `#/ielts/writing`。
2. **`FoundationHubView.tsx` 重构为「书架大厅 → 专注学习页」**：
   - 抽离同步子组件：`FoundationShelfView.tsx`（4 组 12 卡书架 + 上次续学条）、`CourseStudioShell.tsx`（统一 1 行返回顶栏）、`VocabLadderPanel.tsx`、`CollocationsPanel.tsx`、`SpellingStudioPanel.tsx`、`RedlinesStudioPanel.tsx`；
   - **零套娃 Tab**：默认大厅只显示 4 组规整课程卡（附真实进度条与数量）；点击任一课程进入独立全宽专注页；
   - **独立拆开原 Tab 2 堆叠内容**：
     - `语法骨架`（`spine`）：专注 12 讲横条 + 3 卡讲解 + 随堂自测（彻底移除底部 5 组改错卡）；
     - `中式表达纠错`（`redlines`）：左 5 组目录 + 右零剧透改错台 + 一键启动 5 分钟诊所；
     - `语音与真实语流`（`phonetics`）：专注辨音/音节/语流 3 子项；
     - `高频拼写规律`（`spelling`）：3 组通用拼写规律（`!pureEnglishMode` 时底部附 1 行轻量折叠「雅思听力 Section 1 专练」捷径）；
     - `100 句长难句`（`s100`）：移除顶部嵌套的 `GrammarSpinePanel`，改为 1 行轻量关联条「关联语法骨架课：第 X 讲 → 去回顾」。
3. **彻底去雅思化与硬编码清零**：
   - `ChapterMetaSchema` 新增可选 `examScope?: 'general' | 'ielts' | 'cet'`；`scripts/build_starter_pack.py` 将 `wcolloc_d01` 标为 `examScope: 'ielts'`；`CollocationsPanel.tsx` 在 `pureEnglishMode === true` 时默认过滤 `examScope === 'ielts'`；
   - **`clinic_output_cards.json` 单向重建与完整清洗**：在 `scripts/resources/build/v8_clinic_output_staging.json` 中系统改写含雅思 Task 1 折线图/流程图/“考官扣分”的 `subtitle`、`diagram`、`questions` 题干与 `consolidationRules`（改为通用数据报告、工作流程、日常书面语境），并由 `scripts/build_v8_packs.py` 确定性构建产出 `v8/clinic_output_cards.json`；
   - 清理 `HundredSentencesView.tsx`、`FoundationHubView.tsx`、`FlowRunnerView.tsx`、`GrammarSpinePanel.tsx`、`SentenceBuilderView.tsx` 中全部 `60 句` / `9 讲` / `304` 硬编码数字，改为动态读取数据包长度或去数字表述。

### 2.4 V8.4a 验收标准
- 「英语基础」呈现清爽 4 组书架大厅，点任意课程进独立专注页且顶部仅 1 行返回条，所有既有深链路由 100% 兼容；
- `GrammarSpinePanel` 仅请求 `v8/foundation_spine.json`（< 100 KB），纯英语路径零加载 `v8/ielts_guides.json`；
- `lint_content.py` 全部规则与 3 套 Vitest 单测 100% 绿灯；
- 老 B2 用户升级后 `reconcileCatExemptionsWithRegistry` 自动解封语音项；30 分钟计划交错推送语音、骨架、中式改错与通用拼写，骨架完课自动沉淀 1 张 `rule:` FSRS 巩固卡；
- 从「雅思听力」进 Section 1 拼写退出精准回到 `#/ielts/listening`。

---

## 3. Work Package V8.4b（会话 2）：升级版离线「富查词卡片」（`GlobalWordLookupLayer` + `v8/word_usage_index.json`）

> **目标**：不新增顶栏抽屉，直接把全站随时可点开的查词弹窗升级为「一站式离线富词典用法卡」，覆盖 **250~400 个成人高频易错核心词**，全量结构化属性由已核证开源词典脚本自动抽取，让学习者在阅读、做题、造句、看剧现场点词即解惑并一键收进 FSRS。  
> **建议发版版本号**：`8.4.1`

### 3.1 新增轻量数据包：`web/public/packs/v8/word_usage_index.json`（≤ 60 KB）

- **体量与加载**：覆盖 **250~400 个高频易错配价/可数性/不规则变形/易错拼写词**（如 `suggest`/`recommend`/`avoid`/`occur`/`equipment`/`information`/`advice`/`discuss`/`marry`/`approach`/`manage`/`afford`/`prevent`/`lie`/`lay`/`arise`/`lead` 等），原始体积控制 **`<= 60 KB`**（gzip `< 18 KB`），独立按需懒加载缓存，**不改写 `1.6 MB` `lookup_dict.json`**，在 `check_bundle_budget.py` 新增 `<= 60 KB` 门禁。
- **来源与生成策略**：**85% 由已核证开源数据集程序清洗产出，15% 补充精准中式避坑红线与中文 gloss**：
  - **义项级词性、及物性、可数性与动词搭配**：[`tatuylonen/wiktextract`](https://github.com/tatuylonen/wiktextract) / [Kaikki.org](https://kaikki.org/)（`CC BY-SA 4.0`）× `openlanguageprofiles/olp-en-cefrj`（`CEFR-J-Citation`）× 本地 `NGSL-1.01.csv`；
  - **词形变位与不规则动词（过去式/过去分词/现在分词/复数）**：[`monolithpl/verb.forms.dictionary`](https://github.com/monolithpl/verb.forms.dictionary)（`MIT`）；
  - **同根词族与词性转换链**：[`kbatsuren/MorphyNet`](https://github.com/kbatsuren/MorphyNet)（`CC BY-SA 3.0`）× 仓内 `affix_whitelist.json`；
  - **高频搭配与母语真实例句**：[`monolithpl/fraze-finder`](https://github.com/monolithpl/fraze-finder)（`MIT`）+ 仓内 `Tatoeba`（`CC BY 2.0 FR`）；
  - 固化轻真源 `scripts/resources/build/v84_word_usage_source.json`，由 `scripts/build_v84_word_usage.py`（挂入 `build_v8_packs.py`）离线确定性打包产出 `v8/word_usage_index.json`。

#### A. Zod Schema（追加至 `web/src/types/v8.ts`）
```ts
export const WordUsageEntrySchema = z.object({
  word: z.string().min(1),
  cefr: z.enum(['A1', 'A2', 'B1', 'B2', 'C1']).optional(),
  syllables: z.string().min(1).optional(), // 重音拆音节，如 "sug·GEST"
  grammarTags: z.array(z.string().min(1)).min(1).max(5), // 如 ['vt. 及物动词', '+ doing', '+ that sb (should) do']
  forms: z.array(z.object({
    label: z.string().min(1),
    value: z.string().min(1),
  })).max(4).optional(), // 过去式/过去分词/复数等
  spellingNote: z.string().min(1).optional(), // 双写/去e/单双字母等拼写提醒
  pitfall: z.object({
    wrong: z.string().min(1),
    right: z.string().min(1),
    noteZh: z.string().min(1),
  }).optional(), // 中式高频避坑对照
  family: z.array(z.object({
    word: z.string().min(1),
    pos: z.string().min(1),
    zh: z.string().min(1),
  })).max(4).optional(), // MorphyNet 同根词族
  collocations: z.array(z.object({
    en: z.string().min(1),
    zh: z.string().min(1),
  })).max(3).optional(), // 高频搭配
  example: z.object({
    en: z.string().min(1),
    zh: z.string().min(1),
  }).optional(),
  source: SourceMetaSchema,
});
```

### 3.2 `GlobalWordLookupLayer.tsx` 与 `wordLookup.ts` 升级
1. **缓存版本戳修复（`web/src/engine/wordLookup.ts`）**：
   - 为 `loadLookupDictionary()`、`loadRootLookupIndex()` 与新增 `loadWordUsageIndex()` 统一加上 `?v=${__APP_VERSION__}`，杜绝新版发布后旧浏览器缓存错配；
   - 支持词形回溯查表（如点到 `suggested` / `occurred` / `equipping` 时自动归一化到词元 `suggest` / `occur` / `equip` 命中富用法卡）。
2. **富查词弹窗 7 段清晰排布（`GlobalWordLookupLayer.tsx`）**：
   1. **词头与发声**：单词 + 离线发声按钮（含 IPA）+ 词性/CEFR 徽章 + 重音音节（`sug·GEST`）+ 中文核心释义；
   2. **核心词性与用法标签**：`vt.` / `vi.` / `[U] 不可数` / `+ doing` / `+ that sb (should) do`；
   3. **词形变化与拼写要点**（按需显示）：过去式/分词/复数 + 双写或单双字母提醒（如 `oc·CUR → occurred`，对比 `OF·fer → offered`）；
   4. **⚠️ 中式常见误区**（按需显示）：1 行红线错句（❌）+ 1 行正句（✓）+ 1 句人话解释；
   5. **同根词族（MorphyNet）**（按需显示）：最多 4 个高频衍生词（词 + 词性 + 中文）；
   6. **高频搭配与双语例句**（按需显示）：2~3 组常用词块 + 1 条带离线朗读的语境例句；
   7. **底部固定操作栏**：数据溯源标注 + **`+ 连同当前语境收入复习本`（FSRS）**。
   - **降级兼容**：对于不在 `word_usage_index.json` 内的其余上万词，平滑沿用既有 `lookup_dict.json` + `root_lookup_index.json` 展示，零破坏。
   - **防透题铁律**：在 `SentenceBuilderView`（提交前）、`FsrsView`（翻面前）和 `AtomUnitPlayer`（作答中）的答案遮罩区禁用点词查词，防止借查词卡反推答案。

### 3.3 Linter 扩展（`scripts/lint_content.py`）
- 新增 **`L-WORD-USAGE`**：校验 `v8/word_usage_index.json` 原始体积 `<= 60 KB`、Schema 完整、词头唯一且存在于 `lookup_dict.json`、所有 `pitfall.right` 与 `example.en` 非空且通过线下 Harper 语法校验、许可白名单合规。

### 3.4 V8.4b 验收标准
- `v8/word_usage_index.json`（250~400 词，`<= 60 KB`）全量通过线下 `harper_check.mjs` + `pipeline.py` 及 CI `lint_content.py`；
- 在《走遍美国》、100 句长难句、语法骨架例句、微造句参考句、FSRS 翻面后点选 `suggest` / `occurred` / `equipment` / `recommend` 均 1 秒弹出完整富查词卡片，且一键收入 FSRS 正常写入原句上下文；
- `check_bundle_budget.py` 全绿（`app-v8` 增量 `< 3 KB`）。

---

## 4. Work Package V8.4c（会话 3）：日常通用词块（防透题挖空）、`G10–G12` 新 3 讲骨架与 20 句微造句

> **目标**：补齐主线训练（Active Track）最核心的 3 块内容能力——日常通用词块/短语动词、3 讲实用进阶骨架与 20 句配套微造句，全部纳入单向离线构建与完整质检闭环。  
> **建议发版版本号**：`8.4.2`

### 4.1 通用高频词块与短语动词库（`web/public/packs/v8/general_chunks.json`）

- **体量与分组**：**4 组 × 30~40 条 = 120~150 组通用高频词块**，由线下脚本从已核证开源仓库 **`WithEnglishWeCan/generated-english-phrasal-verbs`（`MIT`）+ `monolithpl/fraze-finder`（`MIT`）× 本地 `NGSL-1.01.csv` 词频排序 + `Tatoeba`（`CC BY 2.0 FR`）母语例句** 程序清洗产出英文候选与例句，再补充精准中文释义、中式避坑与显式挖空 `clozeSentence`（真源 `scripts/resources/build/v84_general_chunks_source.json`，由 `scripts/build_v84_chunks.py` 挂入 `build_v8_packs.py` 离线产出，完整保留上游 `source` 溯源与署名）：
  1. `gchunk_phrasal_verbs`（40 组）：日常高频短语动词（`figure out`, `turn out`, `end up`, `put off`, `carry out`, `come up with`, `break down`, `take over`, `look into`, `work out` 等）
  2. `gchunk_core_verbs`（35 组）：核心小词实用搭配（围绕 NGSL 高频动词 `make / take / get / keep / run / set`）
  3. `gchunk_verb_patterns`（35 组）：高频动词配价句块（`avoid doing`, `manage to do`, `afford to do`, `be worth doing`, `have trouble doing`, `prevent sb from doing`）
  4. `gchunk_workplace_daily`（35 组）：职场沟通与日常交流高频表达（`follow up on`, `on the same page`, `in the long run`, `reach an agreement`）
- **FSRS 显式防透题数据结构（P0 必守）**：
  - 每条含 `chunkId`、`groupId`、`phrase`、`zh`、`level: 'A2' | 'B1' | 'B2'`、`patternNote`、`exampleEn`、**`clozeSentence`**（显式用 `________` 替换例句中该词块实际词形/分离成分的挖空句，如 `"Many people ________ their health ________."`）、`exampleZh`、`source`；
  - 写入 `fsrsCards`（`cardType: 'colloc'`，`itemId: 'gchunk:<chunkId>'`）时：
    - `snapshot.contextSentence` 存完整 `exampleEn`（翻面后展示与朗读）；
    - 新增可选字段 `snapshot.frontClozeSentence` 存 `clozeSentence`（`FsrsView.tsx` 在 `!flipped` 时优先渲染 `frontClozeSentence`，彻底杜绝 `take ... for granted` / `figured it out` 正则漏遮罩导致的透题！）；
    - 修复 `schema.ts:buildClozePattern()` 跳过 `...` / `sb` / `sth` 占位符。
- **UI 挂载与筛选栏对齐（`CollocationsPanel.tsx` 独立专注页）**：
  - 顶部简洁分段开关：**「日常通用词块（145 组）」** | **「学术与写作搭配（304 组）」**（`pureEnglishMode` 或 `rehab_55` 默认选中日常通用词块）；
  - 按数据源动态展示 1 行紧凑筛选条：
    - 「日常通用词块」态：展示 **4 大功能分组 + CEFR 难度（A2/B1/B2）**，不强套雅思 9 大作文话题；
    - 「学术与写作搭配」态：保留既有 9 大话题筛选（`pureEnglishMode` 下隐藏 `data_process` 胶囊）。

### 4.2 主线语法骨架扩至 12 讲（`G10–G12`）+ 核心微造句扩至 80 句

1. **新增 3 讲实用语法骨架（`G10 / G11 / G12`，9 张卡，彻底避开既有雅思听力课 `L2.7–L2.9`）**：
   - 真源存 `scripts/resources/build/v84_extra_spine_source.json`，由 `scripts/build_v8_packs.py` 合并写入 **`v8/foundation_spine.json`**（总计 39 卡 = 3 语音 + 36 骨架），同步注册 `atom:clinic:spine_g10` / `spine_g11` / `spine_g12`（`catExemptDim: 'grammar', catExemptMinCefr: 4`）：
     - **第 10 讲 (`G10`)**：非谓语动词全景与单句单谓语原则（`to do` / `doing` / `done` 降级分工）
     - **第 11 讲 (`G11`)**：高频动词配价与 `to do` vs `doing` 避坑（消灭 `suggest you to do` / `discuss about` / `allow do`）
     - **第 12 讲 (`G12`)**：情态委婉推测、条件假设与高频倒装强调（`could/would`、`must/might have done`、虚拟假设与强调句）
   - `GrammarSpinePanel.tsx` 在独立专注页以紧凑横向课时条呈现全部 12 讲（`L1.4–L2.6` + `G10–G12`），例句接入 `<LookupText />` 直通富查词卡片。
2. **新增 2 组核心微造句（20 句，60 → 80 句）**：
   - 固化既有 60 句 + 新增 20 句至真源 `scripts/resources/build/v83_sentence_builder_source.json`，由 `scripts/build_v8_packs.py` 确定性生成 `v8/sentence_builder.json`：
     - `sb_modals_valency`（10 句，关联 `G10`, `G11`）：非谓语与动词配价实战造句；
     - `sb_cond_compare`（10 句，关联 `G12`）：情态委婉、条件假设与比较强调造句；
   - `SentenceBuilderView.tsx`：当提交结果 `evalResult.tier !== 'hit'` 时，高亮推荐「+ 收录该句型到复习本」按钮，强化错句沉淀闭环；
   - `localPlannerL0.ts`：彻底移除 `60` 硬编码分母，动态读取 `sentence_builder.json` 实际总数或 `manifest.stats.sentenceBuilderItems`。
3. **Linter 规则升级（`scripts/lint_content.py`）**：
   - 升级 `L-FOUNDATION-CLEAN` 为 39 卡（3 phonetics + 36 syntax_spine），且断言与 `ielts_guides.json` 的 `sourceLessonId`/`guideId` 零交集；
   - 升级 `L-SENTENCE-BUILDER` 为 8 组 80 句，纳入 `sb_modals_valency`、`sb_cond_compare` 与 `G10/G11/G12`；
   - 新增 `L-CHUNKS`：校验 `v8/general_chunks.json` 去重、合法 `groupId` / `level`、`clozeSentence` 必含 `________` 且遮罩后不泄露 `phrase` 核心实词、许可白名单合规。

### 4.3 预留 L3 多考试验收扩展边界
- 保持 `TargetLevelV8` 向后兼容（`rehab_55 | ielts_65_70 | mastery_75_plus`），沿用 `ChapterMetaSchema.examScope?: 'general' | 'ielts' | 'cet'`；未来接入四六级或托福验收模块时，L2 底座零改造直接复用。

### 4.4 V8.4c 验收标准
- `general_chunks.json`（120~150 组）、`foundation_spine.json`（39 卡）、`sentence_builder.json`（80 句）均由 Python 脚本离线确定性产出，并通过线下质检与 CI `lint_content.py`；
- FSRS 复习带分离词组/占位符的通用词块时，翻面前 100% 使用 `frontClozeSentence` 遮罩无透题；
- `G10–G12` 与雅思听力课 `L2.7–L2.9` 零 ID 冲突；全仓无 `60 句` / `9 讲` 硬编码残留。

---

## 5. Work Package V8.4d（会话 4）：基础层单句跟读录音闭环（Safari 真机安全版）

> **目标**：独立高质量交付基础层「说」的最小闭环，专项攻克 iOS/iPad Safari 音频播放手势拦截、`FamilyAlbumStage` 播音切行销毁状态与真实自检焦点数据来源三大真机坑点。  
> **建议发版版本号**：`8.4.3`

### 5.1 共享录音 Hook 与轻量跟读组件
1. **抽离 `web/src/engine/useAudioRecorder.ts`**：
   - 复用 `SpeakingView.tsx` / `Fluency432Modal.tsx` 已真机验证的 MIME 探测顺序：**优先 `audio/webm;codecs=opus`，其次 `audio/mp4`，回退浏览器默认**；
   - 录音开始前自动调用 `stopAllAudio()` 防串音，默认最长 20 秒自动停止；
   - 严格内存清理：卸载或 `itemKey` 切换时立即 `recorder.stop()`、`stream.getTracks().forEach(t => t.stop())`、清除计时器并延迟安全 `URL.revokeObjectURL`（兼容 Safari）；绝不写入 IndexedDB；
   - 无麦克风或拒权时优雅降级为“未检测到麦克风权限，可直接无录音开口跟读”，绝不抛未捕获异常。
2. **新增 `web/src/components/InlineShadowRecorder.tsx`（走 `lazyWithRetry()`）**：
   - **极简 3 步交互（规避 iOS Safari 异步播放拦截）**：
     1. `🔊 听原声`（触发外部 `onPlayReference`）；
     2. `🎙️ 开始跟读` / `⏹ 停止（x s）`；
     3. 录完并排展示紧邻双键 **`🔊 再听原声`** + **`▶️ 听我的跟读`**（零异步 `onEnded` 链式 `play()`，100% 满足 iOS Safari 同步用户手势播放要求）。
   - **真实数据驱动的「1 行回听自检焦点」**：
     - 接收 `referenceText: string` 与可选 `focusTip?: string`；
     - 异步调用离线词典 `lookupWordSyllables()` 自动提取当前句中 2~3 个多音节实词的重音切分（如 `rec·om·MEND`、`sug·GEST`、`a·VOID`）作为“本句重音靶子”，引导学习者带着明确声学目标回听对比。

### 5.2 两处挂载与状态防销毁设计
1. **`FamilyAlbumStage.tsx`（《走遍美国》专注页）**：
   - 在当前激活台词行（`isCurrent === true`）右侧新增「🎙️ 跟读本句」按钮；
   - **单句锁定防卸载**：展开跟读状态（`shadowLineIdx !== null`）期间，锁定该行不随播放器自动切行卸载，并提供精确单句播放 `playSingleSegment(ln.start, ln.end)`（到达 `ln.end + 0.06s` 自动 `pause()`，不触发 `autoFollow` 滑走销毁录音）；切换幕或手动关闭跟读条时自动释放录音资源。
2. **`SentenceBuilderView.tsx`（核心微造句专注页）**：
   - **严格仅在 `submitted === true`（提交揭晓后）**，在参考卡片底部提供默认折叠的「🎙️ 顺手跟读一遍」按钮（切题自动折叠并销毁临时音频）；
   - `focusTip` 透传 `核心骨架：${currentItem.keySkeleton}`，`referenceText` 透传 `currentItem.naturalRef`；完成一次录音后非阻塞写入 `recordPracticeActivity({ field: 'outputCount', delta: 1 })`。

### 5.3 V8.4d 验收标准
- `InlineShadowRecorder` 在 happy-dom 无麦克风环境与 mock `MediaRecorder` 环境下均有完整单测覆盖（含 `itemKey` 切换与卸载时的轨道停止 + ObjectURL 回收断言）；
- `FamilyAlbumStage` 展开跟读并播完本句原声后，录音条与录音 blob 保持完整不被切行销毁；
- `SentenceBuilderView` 提交前 DOM 中严禁出现 `InlineShadowRecorder` 或任何参考句文本。

---

## 6. 内容来源、开源底座与质量生产管线（Provenance & QA Gate）

> 严格遵守 [DEVELOPMENT_GUARDRAILS.md](../DEVELOPMENT_GUARDRAILS.md) §4.1–§4.2：核心原则为 **「已核证 GitHub 开源数据集程序清洗（80%+ 英文硬数据）+ 窄范围中文翻译与中式避坑提炼（20% 编辑层）」**，绝不让大模型凭空编造词性标签、变位表或派生词族；同时严禁引入无 `LICENSE`、`CC BY-NC`/`ND` 或 `GPL` 协议仓库。

### 6.1 已实测核验的 GitHub 开源底座映射（100% 协议合规）

| V8.4 资产 | 已核证开源数据真源（线下 `scripts/resources/fetch/` 拉取缓存） | 实测协议 | 程序清洗与中文编辑分工 | 淘汰与严禁清单 |
| :--- | :--- | :--- | :--- | :--- |
| **富查词用法索引**<br>（`v8/word_usage_index.json`，250~400 词 ≤ 60 KB） | • **义项级词性/及物/可数标签**：[`tatuylonen/wiktextract`](https://github.com/tatuylonen/wiktextract) / [Kaikki.org](https://kaikki.org/) 英文 Wiktionary 预解析 JSONL<br>• **词形变位与不规则动词**：[`monolithpl/verb.forms.dictionary`](https://github.com/monolithpl/verb.forms.dictionary)<br>• **同根词族与派生链**：[`kbatsuren/MorphyNet`](https://github.com/kbatsuren/MorphyNet) × 仓内 `affix_whitelist.json`<br>• **高频搭配与母语例句**：[`monolithpl/fraze-finder`](https://github.com/monolithpl/fraze-finder) + `Tatoeba`（`fetch_tatoeba.py`）<br>• **分级与配价交集**：[`openlanguageprofiles/olp-en-cefrj`](https://github.com/openlanguageprofiles/olp-en-cefrj)（`cefrj-grammar-profile`）× 本地 `NGSL-1.01.csv` | `CC BY-SA 4.0` / `MIT` / `CC BY-SA 3.0`（派生遵循 `CC BY-SA 4.0`）/ `CC BY 2.0 FR` / `CEFR-J-Citation` | **程序清洗**：按义项过滤高频易错词的 `vt./vi.`、`[U]/[C]`、动词变位、双写标志、MorphyNet 高频衍生词族及搭配例句，并校验词头存在于 `lookup_dict.json`；<br>**编辑层**：精简中文释义、中式避坑对照（❌ vs ✓）与拼写提示 | 严禁按词头盲抽多义词笼统标签；严禁 CI 阶段联网抓取；淘汰 `GPL-3.0` 的 `google-10000-english` 与 Etymonline 伪词根 |
| **120~150 组日常通用词块**<br>（`v8/general_chunks.json`） | • **短语动词与词块主源**：[`WithEnglishWeCan/generated-english-phrasal-verbs`](https://github.com/WithEnglishWeCan/generated-english-phrasal-verbs)（`phrasal.verbs.build.json`）+ [`monolithpl/fraze-finder`](https://github.com/monolithpl/fraze-finder)<br>• **词频排序与变位挖空辅助**：`NGSL-1.01.csv` + `monolithpl/verb.forms.dictionary` + `Tatoeba` | `MIT` / `CC BY-SA 4.0` / `CC BY 2.0 FR` | **程序清洗**：按 NGSL 频次筛出前 120~150 高频短语动词与核心小词搭配，抽取原生英文释义与例句，结合动词变位表生成/校验显式挖空 `clozeSentence`；<br>**编辑层**：翻译中文释义与用法提示 | 严禁引入无 `LICENSE` 短语动词仓（`danilobatistaqueiroz/common-english-phrasal-verbs`、`little-brother/english-phrasal-verbs`）；严禁抄袭商业词典例句 |
| **新增 `G10–G12` 3 讲骨架（9 卡）+ 20 句微造句** | • **语法与例句参考底座**：`cefrj-grammar-profile` + [`luisards/l2-network`](https://github.com/luisards/l2-network) + `Tatoeba` 真实语料锚定；<br>• **中文结构参考**：[`hzpt-inet-club/english-note`](https://github.com/hzpt-inet-club/english-note)（仅参考认知顺序，不搬运原文） | `CEFR-J-Citation` / `CC BY 4.0` / `CC BY 2.0 FR` / `MIT`（产出标注 `CC BY-SA 4.0`） | 语法点与考法对齐 CEFR-J / EGP；双版参考句由 `L-SENTENCE-BUILDER` 双版正则自匹配 + Harper 机检 | 严禁复用 `L2.7–L2.9` ID；严禁引入无 `LICENSE` 笔记仓（`mahavivo/logical-grammar`、`removeif/english-learn`、`PILIHU2022/English-Notes-Md`）或 `CC BY-NC` 仓库 |

### 6.2 自动化清洗与质量生产管线（线下清洗/质检 vs. CI 门禁分离）

所有 V8.4b / V8.4c 新增数据必须按以下 **5 步闭环** 入库，并在 `scripts/resources/review/` 留档：

1. **线下开源数据拉取与程序清洗（0 LLM）**：
   - 在 `scripts/resources/fetch/` 编写一次性离线缓存脚本拉取上述已核证 GitHub 源（并同步保存各上游 `LICENSE` 副本至 `scripts/resources/fetch/cache/`）；
   - 运行确定性 Python 清洗脚本（按 NGSL / CEFR-J 频次过滤、MorphyNet × `affix_whitelist.json` 取交集、Kaikki 义项级标签筛选、`verb.forms.dictionary` 变位校验、WithEnglishWeCan + Tatoeba 例句筛选），生成结构化英文候选池。
2. **规格卡与窄范围中文编辑**：
   - 在 `scripts/resources/quality/specs/` 新增 `v84_word_usage_spec.md` 与 `v84_chunks_and_spine_spec.md`；
   - 仅基于清洗出的权威英文候选池完成中文翻译、中式避坑对照（❌ vs ✓）与显式 `clozeSentence` 挖空，固化为 git 追踪的轻量真源（`scripts/resources/build/v84_*_source.json`），确保 CI 100% 离线确定性打包。
3. **线下 0-Token 客观门禁先行**：
   - 全部英文正例、例句与双版参考句线下跑 `node scripts/resources/quality/harper_check.mjs`（Automattic Harper 0 语法错误，合法专有名词走 `harper_exemptions.json`）；
   - 构词词族过 `affix_whitelist.json`；词块 `clozeSentence` 过变位防透题校验；
   - 跑通 `python3 scripts/lint_content.py`（含升级后的 `L-FOUNDATION-CLEAN`、`L-SENTENCE-BUILDER` 与新增 `L-WORD-USAGE`、`L-CHUNKS`）。
4. **风险分级自动评审（`scripts/resources/quality/pipeline.py` · 严控 Token 预算）**：
   - **`high` 风险（3 视角独立强评：`examiner` + `native_editor` + `learner`）**：**仅针对新增 `G10–G12` 骨架（9 卡）**，先执行 `--budget` 锁死成本，最多 2 轮重写，小样本抽检零否决通过；
   - **`medium` 风险（批量/分层抽检，严禁逐条盲跑全量 LLM）**：
     - 新增 20 句微造句：按单批综合评审（1 次批量调用）；
     - 开源脚本抽取的 `word_usage_index.json`（250~400 词）与 `general_chunks.json`（120~150 组）：100% 通过 0-Token 客观机检（源词典一致 + Harper + 挖空防透题）后，仅对人工/编辑补充的中文翻译与中式避坑字段按 **15%~20% 分层抽检或每批 40~50 条聚合评审**，绝不逐条单发 LLM；
   - V8.4a 老资产去雅思化清洗采用 Python 精准抽取命中项 + 补丁脚本批量替换 + 人工抽核，不重复重审已过审旧题。
5. **全量版权溯源同步**：同步更新 `docs/v8/provenance_report.md`（顺手补登 V8.1–V8.3 历史欠账）、根目录 `ATTRIBUTION.md` 及 `web/src/features/settings/SystemGuideAboutPanel.tsx` 鸣谢区，逐一列出新增的合规开源上游及协议链接。

---

## 7. 风险治理、验证命令与跨会话交接清单

### 7.1 关键风险与治理策略

| 风险项 | 触发场景 | 防控与回滚手段 |
| :--- | :--- | :--- |
| **书架重构破坏旧深链** | FSRS 复习本、今日计划或用户收藏仍跳转旧 `#/foundation/clinic?sub=...` | `Router.tsx` 与 `FoundationHubView.tsx` 保留全量旧 `tab`/`sub` 兼容映射并覆盖路由单测。 |
| **课程 ID 碰撞** | 新骨架复用 `L2.7–L2.9` 撞上雅思听力课 | 强制使用 `G10–G12`（`atom:clinic:spine_g10..g12`）并在 `lint_content.py` 增加跨包互斥断言。 |
| **拆包引发 CI 连锁红灯** | `ielts_guides.json` 置空 `foundationGrammarGuides` 导致旧 linter/单测挂掉 | V8.4a 同步迁移 `lint_content.py` 4 处规则与 3 套 Vitest 断言，推送前跑全量校验链。 |
| **通用词块 FSRS 透题** | `take ... for granted` / `figured it out` 正则遮罩失败 | 强制显式 `clozeSentence` + `L-CHUNKS` 机检验证 + `FsrsView` 翻面前优先渲染 `frontClozeSentence`。 |
| **老用户 CAT 免修失效** | `db.atomProgress` 固化 `exempt_by_cat` 忽略新 `manifest` 门槛 | 启动执行 `reconcileCatExemptionsWithRegistry()` 自动校准，永不覆盖 `mastered`。 |
| **包体与近顶风险** | `vendor-react-client`（`198.9 KB`）越 200 KB 或富查词索引膨胀 | 数据全放 `v8/*.json` 懒加载；`word_usage_index.json` 死守 `<= 60 KB`；`InlineShadowRecorder` 用 `lazyWithRetry()`；每包必跑 `check_bundle_budget.py`。 |
| **iOS/iPad Safari 录音/播放异常** | 异步 `onEnded` 播第二音频被拦截、播音切行卸载录音条 | 紧邻双键手动回放保手势同步；`FamilyAlbumStage` 录音行锁定 + 精确单句起止暂停；`useAudioRecorder` 统一释放流与 ObjectURL。 |

### 7.2 省 Token 与 0-Token 脚本化工程规范（各阶段交接强制执行）

为避免实施会话因大文件通读、整表手写 JSON 或反复刷屏跑全量测试导致 Token 暴涨，所有实现会话必须遵守以下 **6 条硬性省 Token 纪律**：

| 常见烧 Token 陷阱 | 强制替代的 0-Token / 低 Token 脚本做法 |
| :--- | :--- |
| **1. 用 `read_file` 通读大 JSON / 超长代码文件**（如 `ielts_guides.json` 947 KB、`lookup_dict.json` 1.6 MB、`v8_clinic_output_staging.json` 或 1,100 行 `FoundationHubView.tsx`） | **严禁直接 `read_file` 读取任何大产物 JSON**；一律先用 `python3 -c` 或 `rg -n` 按正则/字段名只打印命中的 ID 与片段（几十行以内）；读大 TSX/PY 文件只读目标行号区间（50~150 行）。 |
| **2. 让大模型重写整个 JSON 文件来做局部清洗或追加**（如 V8.4a 清洗 `v8_clinic_output_staging.json`、V8.4c 导出既有 60 句微造句） | **脚本提取 + 增量补丁合并**：V8.4a 用 Python 审计脚本只拉出含 Task 1/考官词句的 key，再写小型补丁 dict 脚本回写；V8.4c 用 1 行 Python 从现有 `sentence_builder.json` 导出既有 60 句，AI **只写新增 20 句**再由脚本合并，绝不复述已有数据。 |
| **3. 让大模型手写 250~400 词完整词典 JSON 或 150 组词块完整 JSON**（单次可烧 10~30 万输出 Token） | **Python 全量抽取结构字段 + 紧凑 TSV 补丁法**：<br>• 英文词头、音标、音节、CEFR、词性、`vt./vi.`、`[U]/[C]`、动词变位、双写标志、MorphyNet 词族、基础中文释义（复用 `lookup_dict.json`）、词块例句及显式挖空 `clozeSentence` 全部由 **Python 脚本 0-Token 确定性生成**；<br>• 需要补充的少量中文释义/中式避坑（如 Top 60~80 高危坑词的 `pitfall`/`spellingNote`）只输出极简 **TSV 增量表**（`word\tnote`，省去全部重复字段与 JSON 括号），再用 Python 脚本合并回主真源。 |
| **4. 对程序抽取的大批量词典/词块盲跑 `pipeline.py` 逐条 LLM 强评** | 先跑完 **100% 0-Token 机检**（`harper_check.mjs` + `affix_whitelist.json` + 挖空校验 + `lint_content.py`）；仅 9 张新骨架卡走 `high` 3 视角强评，其余词典/词块走 `--budget` 受控的 **15%~20% 分层抽检或批量聚合审**。 |
| **5. 拆分组件时整文件重写顺带“重构样式”** | 拆分 `FoundationHubView.tsx` 子组件时，使用局部 `edit_file` 与原样平移 JSX 结构，严禁无关美化或重写无关函数，避免大 diff 与连锁修类型错误。 |
| **6. 每改两行就跑全量构建/测试刷屏上下文** | 开发期只跑**目标单测**（如 `npx vitest run tests/xxx.test.ts`）与 `npm run typecheck`；仅在阶段收尾提交前集中跑一次完整 4 条验证命令。 |

### 7.3 每个工作包完成前必跑的全量 CI 验收命令

```bash
# 1. 重建全部静态包（验证 100% 离线确定性与 CI 一致）
python3 scripts/build_starter_pack.py
python3 scripts/build_v8_packs.py

# 2. 内容、版权、防透题、ID 互斥与完整性校验
python3 scripts/lint_content.py
python3 -m unittest scripts/resources/quality/test_quality_system.py scripts/resources/quality/test_pipeline.py

# 3. TypeScript 类型检查 + 全量单测 + 生产构建
(cd web && npm run typecheck && npm test && npm run build)

# 4. 首屏、分包与轻量索引体积预算红线校验
python3 scripts/check_bundle_budget.py
```

### 7.4 后续 4 个干净会话执行顺序
1. **会话 1（V8.4a → `8.4.0`）**：`FoundationHubView` 重构为「4 组课程书架大厅 → 12 独立专注页」（含旧路由全兼容）+ `foundation_spine.json` 物理拆包（含 `lint_content.py` 4 处迁移与 3 套单测同步）+ `clinic` 交错调度 + 老档案 CAT 免修校准 + 骨架完课沉淀 `rule:` FSRS + `Router`/`App`/`IeltsHubView` 路由与退出回跳修复 + `clinic_output_cards` 单向重建去雅思化与全站硬编码数字清零。
2. **会话 2（V8.4b → `8.4.1`）**：离线开源脚本 0-Token 抽取并清洗 250~400 词 `v8/word_usage_index.json`（≤ 60 KB，仅 Top 60~80 坑词以紧凑 TSV 增量补避坑，过线下 Harper + 抽检 `pipeline.py`）+ 全面升级 `GlobalWordLookupLayer.tsx` 富查词弹窗（含词形回溯查表与防透题保护）+ `wordLookup.ts` 版本戳 + `L-WORD-USAGE`。
3. **会话 3（V8.4c → `8.4.2`）**：Python 0-Token 清洗 + 自动挖空生成 `general_chunks.json`（120~150 组，紧凑 TSV 补中文、`CollocationsPanel` 动态筛选栏）+ `G10–G12` 3 讲新骨架 + Python 导出旧 60 句再增量补 20 句微造句（固化 `v83_sentence_builder_source.json` 真源、答错高亮推荐收录）+ `L-SENTENCE-BUILDER`/`L-CHUNKS` + 版权溯源文档全量补齐。
4. **会话 4（V8.4d → `8.4.3`）**：抽离共享 `useAudioRecorder.ts` + 实现 `InlineShadowRecorder.tsx`（Safari 手势安全双键对比 + 真实重音自检焦点）+ 接入《走遍美国》（单句锁定防切行销毁）与微造句（提交后折叠展开）+ 完整双环境单测。

### 7.5 明确延后至 V8.5 的范围（防止 V8.4 范围蔓延）
1. **英语基础「毕业就绪度看板」（Foundation Readiness Milestone）**；
2. **「单句 → 3~5 句微段落」连贯输出过渡模块**；
3. **CAT 摸底题库扩充**（补入情态推测、动词配价与高频短语动词题）；
4. **L3 新考试验收模块**（如四六级 CET-4/6，基于本版 `examScope` 与纯净 L2 底座独立挂接）。
