# IELTS Pilot V9 最终唯一可执行架构与开发蓝图（Final Implementation Plan）

- **代码基线**：Git Commit `2db98055410514d65bcfc666dde085d77301f4bf`（`v8.4.3`，`2026-12-29`）
- **仲裁依据**：[`03_cross_review_arbitration.md`](./03_cross_review_arbitration.md)（已完成 A/B 双盲审全量源码与 21 个 JSON 数据包逐条对质）
- **工程铁律**：全程严守 [`docs/DEVELOPMENT_GUARDRAILS.md`](../../docs/DEVELOPMENT_GUARDRAILS.md)（防透题默认折叠、4+1 一级导航零新增顶层 Tab、全站懒加载统一走 `lazyWithRetry()`、首屏 `<= 250KB raw / <= 90KB gzip`、单异步 chunk `<= 200KB`、数据库原位无损演进）。

---

## 一、V9 全局目标架构与闭环反馈机制

### 1.1 分层系统架构图（Local-First 客户端 × 多标尺插件层 × 自有后端平滑演进）

```mermaid
flowchart TB
  subgraph Shell["客户端应用壳层 (Desktop & iPad Safari PWA · 严守 4+1 导航)"]
    Nav["4+1 导航壳层<br/>今天 | 英语基础 (L2 五工坊) | 实战标尺 (L3 多态) | 我的档案 + 系统设置"]
    Lookup["全站防透题查词与 Word Passport<br/>25k+ 离线词典 + [cardType+headword] O(1) 索引 + 语境 AI 兜底"]
  end

  subgraph L1["L1 每日自适应调度与记忆内核 (跨标尺 100% 共享)"]
    CAT["CAT v2 四维真实语流/语篇定级<br/>Pre-A2 ~ C1 加权单调评估 + 审慎免修边界"]
    Planner["快照锁定今日排课器 (localPlanner)<br/>baseCefr × activeTrackId 整块轮换 + newCardsQuota 阀门"]
    FSRS["FSRS v6 记忆引擎 (enable_fuzz + 三阶真拼写舞台)<br/>vocab | spell | colloc | root | rule | sentence"]
    Reflow["错因 7 天指数衰减回流引擎<br/>开放命名空间 core:* / ielts:* / cet:* + mastered 水位过滤"]
  end

  subgraph L2["L2 通用成人英语能力底座 (A2+ -> B2+/C1 · 12 门课收敛为 5 大工作室)"]
    W1["1. 词汇与词块工坊 (#/foundation/vocab)<br/>快筛词梯(含预览) | 通用+学术真句词块 | 45 词根 | 336 同义替换"]
    W2["2. 语音与拼写工坊 (#/foundation/sound_spelling)<br/>14 组辨音 + L1.1 语流连读归位 + 纯净通用拼写规律"]
    W3["3. 语法骨架与纠错工坊 (#/foundation/grammar)<br/>12 讲句子骨架 + 35 道高频中式病句通关实战检"]
    W4["4. 句子工坊 (#/foundation/sentences)<br/>80 句汉译英主动微造句 (双层判分) | 100 句长难句拆解回译"]
    W5["5. 分级精读与视听馆 (#/foundation/immersion)<br/>多体裁专栏精读(带核验) | 走遍美国离线剧场 | BYOC 语料工作台"]
  end

  subgraph L3["L3 可插拔实战标尺层 (#/benchmark/:trackId/:skill · TrackDescriptor 注册表)"]
    T_Gen["general · 日常实用综合标尺<br/>多口音职场/生活听力 | 外刊文档阅读 | 职场邮件写作 | 情景汇报口语"]
    T_Ielts["ielts · 雅思学术实战标尺<br/>P1-P4 精听 & S1 格式听写 | 21 篇分级/长文阅读 | 消毒 SVG 小作文+大作文二稿 | P1-P3 口语"]
    T_Cet4["cet4 · 大学英语四级实战标尺<br/>新闻/长对话/短文听力 | 15选10 + 段落匹配 + 仔细阅读 | 15分制写作 + 段落汉译英"]
    T_Cet6["cet6 · 大学英语六级实战标尺<br/>长对话/篇章/学术讲座听力 | 15选10 + 快速匹配 + 深度阅读 | 评论写作 + 高阶汉译英"]
  end

  subgraph Infra["横向技术基建与单轨存储层 (IeltsPilotDB_V8 version(3))"]
    Grade["统一判分与安全内核<br/>gradeEnglishInput (弯撇号/英美拼写/多答案) + sanitizeSvgMarkup"]
    Speech["统一录音与声学流利度内核<br/>useAudioRecorder (卸载必关麦) + WebAudio RMS VAD 真实停顿检测"]
    AiGW["统一 AiGateway 强类型网关<br/>造句/汉译英精批 | 多标尺写作二稿 | 口语诊断 | 自适应意群微助教"]
    DB["Dexie V8->v3 云同步就绪存储 (零 localStorage 进度孤岛)<br/>业务表(deviceId+updatedAt+revokedAt) | dailyActivityShards | audioBlobs"]
  end

  subgraph Backend["Phase 4 自有后端与官方多模态服务 (Transport 无缝切换 · UI 零返工)"]
    SyncSvc["账号认领与幂等增量同步<br/>POST /api/v1/sync/push & GET /pull"]
    MediaSvc["预签名对象存储 (R2 / OSS)<br/>口语录音漫游 + 受控 FAUSA/神经听力音频分发"]
    ModelSvc["官方大模型与语音网关 (/api/v1/ai/*)<br/>分级 LLM 路由 + SenseVoice/Whisper 逐词含语气词转写与发音诊断"]
  end

  Nav --> L1 & L2 & L3
  Lookup --> DB & AiGW
  CAT --> Planner
  Planner --> L2 & L3
  L2 <--> FSRS & Reflow
  L3 <--> FSRS & Reflow
  L2 & L3 --> Grade & Speech & AiGW & DB
  DB -. "Phase 4 启用 syncOutbox 增量同步" .-> SyncSvc
  Speech -. "Phase 4 audioBlobs 预签名直传" .-> MediaSvc
  AiGW -. "Phase 1-3: BYOK/Edge/Clipboard -> Phase 4: BackendApiTransport" .-> ModelSvc
```

### 1.2 「通用底座 ⇄ 多实战标尺」双向能力反馈环

```mermaid
flowchart LR
  C1["1. CAT v2 客观基线定级<br/>(真实整句语音 + 纯英文语篇逻辑)"] -->|"输出 baseCefr + 审慎被动免修"| C2["2. 快照锁定今日排课<br/>(30m 防碎片块 + newCardsQuota + 积压保护)"]
  C2 -->|"通用能力建构"| C3["3. L2 五大通用英语工作室<br/>(词块 · 音拼 · 语法 · 造句/拆句 · 精读视听)"]
  C3 -->|"单一词库多考纲折算 & 能力迁移"| C4["4. L3 可插拔实战标尺检验<br/>(general / ielts / cet4 / cet6)"]
  C4 -->|"TrackDescriptor.mapMistakeToFoundationAtoms"| C5["5. 跨标尺精准归因与资产沉淀<br/>(L2 技能原子加权 + 完整原句 FSRS 卡 + V1/V2 改写对比)"]
  C5 -->|"7天半衰期回流 + FSRS v6 Fuzz 排期"| C2
  C4 -->|"Day 1 / 30 / 60 同模式裸测"| C6["6. 时光机纵向指标核验<br/>(Root-TTR · VAD 真实停顿率 · B2/C1 词块命中)"]
  C6 -->|"动态校准阶段目标与标尺切换"| C2
```

---

## 二、四大核心工程契约（TypeScript & Dexie Schema 规范）

### 2.1 双轴多标尺用户画像与多态路由契约

在 [`web/src/types/v8.ts`](../../web/src/types/v8.ts) 与 [`web/src/types/pack.ts`](../../web/src/types/pack.ts) 引入正交双轴字段（保留旧 `targetLevel` / `pureEnglishMode` 可选读取并自动向上迁移）：

```ts
export type BaseCefrLevel = 'Pre-A2' | 'A2' | 'B1' | 'B2' | 'C1';
export type BenchmarkTrackId = 'general' | 'ielts' | 'cet4' | 'cet6';

export interface TrackEnrollment {
  trackId: BenchmarkTrackId;
  /** 如 ielts: '6.5' | '7.0'; cet4/cet6: '425' | '550'; general: 'B2' */
  targetScoreLabel: string;
  examDate?: string; // YYYY-MM-DD（仅考试标尺可选展示，从不连带隐藏 reminderTime）
  updatedAt: number;
}

export interface UserProfileV9Fields {
  userId?: string; // 未登录态默认 'local_default'，Phase 4 登录后绑定账号 UUID
  deviceId: string; // 本机首次启动持久化生成的 UUIDv4，支撑 dailyActivityShards 分片
  baseCefr: BaseCefrLevel;
  activeTrackId: BenchmarkTrackId;
  enrolledTracks: Partial<Record<BenchmarkTrackId, TrackEnrollment>>;
  accent: 'en-GB' | 'en-US' | 'en-AU';
  updatedAt: number;
}
```

- **老档案零损自动迁移规则**：
  - `pureEnglishMode === true` → `activeTrackId = 'general'`，`enrolledTracks.general = { trackId: 'general', targetScoreLabel: 'B2', updatedAt }`；
  - `pureEnglishMode === false` → `activeTrackId = 'ielts'`，`targetScoreLabel` 按 `rehab_55 -> '5.5'`、`ielts_65_70 -> '6.5'`、`mastery_75_plus -> '7.5'` 填充 `enrolledTracks.ielts`；
  - `baseCefr` 优先取 `catProfile` 有效测试维均值（`0 -> 'Pre-A2'`, `1 -> 'A2'`, `2 -> 'B1'`, `3 -> 'B2'`, `4 -> 'C1'`），未定级老用户按原 `targetLevel` 映射 `A2 / B1 / B2`。
- **多态路由契约（[`web/src/app/Router.tsx`](../../web/src/app/Router.tsx)）**：
  - 标准实战路由：`#/benchmark/:trackId/:skill`（支持 `?drillId=...` 并正式透传消费）；
  - 向下兼容重定向：一切旧 `#/ielts/:skill` 自动无感映射至 `#/benchmark/ielts/:skill`；旧 `#/foundation/:course` 12 课程 Hash 全量映射至新 5 大工作室对应子视图；
  - 顶栏/底栏第 3 槽位名称随 `activeTrackId` 动态显示为 **`雅思实战` / `四级实战` / `六级实战` / `综合实战`**，严守 4+1 导航绝不新增第 5 个业务 Tab。

---

### 2.2 `IeltsPilotDB_V8` 原位 `version(3)` 云同步就绪存储契约

严禁新建 `IeltsPilotDB_V9` 库名；直接在 [`web/src/db/schema.ts`](../../web/src/db/schema.ts) 的 `IeltsPilotDatabaseV8` 构造函数追加 `this.version(3).stores(...).upgrade(...)`：

```ts
this.version(3).stores({
  profile: 'id',
  fsrsCards: 'cardId, [cardType+itemId], [cardType+headword], cardType, due, state, source, updatedAt',
  reviewLogs: 'eventId, cardId, clientTs, revokedAt, synced',
  itemProgress: 'itemId, [trackId+module], module, chapterId, status, updatedAt',
  dailyActivity: 'dayKey', // 保留旧表只读兼容，升级钩子自动迁入 dailyActivityShards
  dailyActivityShards: '[dayKey+deviceId], dayKey, deviceId, updatedAt',
  mistakeLedger: 'eventId, dayKey, ts, trackId, module, itemId, revokedAt, *errorTags, *atomIds, synced',
  atomProgress: 'atomId, domain, status, lastPracticedAt, updatedAt',
  vocabScreening: 'itemId, tier, decision, updatedAt',
  writingDrafts: 'draftId, [trackId+taskType], taskType, promptId, updatedAt',
  speakingSessions: 'sessionId, updatedAt',
  speakingTakes: 'takeId, [trackId+topicId], topicId, slotKey, mediaId, recordedAt, updatedAt',
  audioBlobs: 'mediaId, byteSize, uploadStatus, createdAt',
  examAttempts: 'attemptId, [trackId+skill], itemId, createdAt, updatedAt',
  byocDocuments: 'docId, updatedAt',
  syncOutbox: '++seq, [entityTable+entityKey], createdAt', // Phase 4 登录账号后方启用写入
});
```

#### 六条核心数据一致性铁律
1. **录音元数据与二进制物理隔离**：`speakingTakes` 剥离内嵌 `blob`，改为 `mediaId: string`（默认等于 `takeId`）+ `hasLocalBlob: boolean` + `remoteAudioKey?: string` + `vadMetrics?: LocalAcousticVadMetrics` + `lastReview?: AiSpeakingReview`；二进制录音独立存入 `audioBlobs`。导入不含音频的轻量同步码时，**绝对不触碰 `audioBlobs` 表，且合并 `speakingTakes` 时自动校验 `await db.audioBlobs.get(mediaId)` 保留 `hasLocalBlob: true`**。
2. **卡片原句与正面挖空句彻底分家**：`CardSnapshot.contextSentence` **永远只存完整无下划线的英文原句**；正面需遮罩或挖空的句子一律存入 `frontClozeSentence`（或渲染期经 `maskAnswerInContextSentence` 动态遮罩）。升级钩子自动通过 `listeningItems` 反查修复历史上 `contextSentence` 含 `________` 的旧卡。
3. **单调时间戳与设备分片无损合并**：
   - 新增 `nextMonotonicTimestamp(prev?: number)`（`Math.max(Date.now(), (prev ?? 0) + 1)`）；
   - 同日活跃度写入 `dailyActivityShards`（主键 `[dayKey, profile.deviceId]`），提供统一聚合选择器 `aggregateDailyActivities(shards)`（同 `dayKey` 下四项计数求和、`completedSteps` 取 `Set` 去重并集），**并在同一 Dexie 读写事务内将该 `dayKey` 的聚合汇总行同步回写至 `dailyActivity` 表**（耗时 `<1ms`，保证全站既有 `db.dailyActivity` UI 查询与现存 44 个单测零破坏平滑兼容），彻底杜绝 Mac 与 iPad 同日学习互相覆盖；
   - `applyValidatedBackup` 默认执行**真正的时间戳智能合并**（各实体表仅当 `incoming.updatedAt > local.updatedAt` 时更新，`dailyActivityShards` 按 `[dayKey+deviceId]` 取各字段 `Math.max`，`reviewLogs/mistakeLedger` 按 `eventId` 并集且保留非空 `revokedAt`），并在 UI 提供显式二次确认的「清空本机并全量覆盖恢复」模式。
4. **撤销不物理删行（软撤销墓碑）**：`undoFsrsGrade` 改为在同事务内回滚 `fsrsCards` 并将对应 `reviewLogs` 与 `mistakeLedger` 行执行 `update(eventId, { revokedAt: Date.now() })`（绝不物理 `.delete()`）；`replayCardFromLogs` 与 `computeRealtimeAtomWeakWeights` 统一过滤 `!row.revokedAt`。
5. **彻底消灭 `localStorage` 业务孤岛**：`version(3)` 升级与首次启动钩子自动将 `localStorage['ielts_100_sentences_done_v6']`（迁入 `itemProgress(module: 'sentences100')`）、`localStorage['ielts_pilot_fausa_progress_v1']`（已完成剧幕迁入 `itemProgress(module: 'fausa')`，语速/字幕偏好迁入 `profile`）和 `localStorage['ielts_tts_source_mode']`（统一读 `profile.ttsSourceMode`）一次性无损导入 Dexie，原键重命名为 `_migrated_v8_backup_*` 保留 30 天防回退。
6. **备份 Schema 单一真相源与向下兼容**：运行时类型与备份校验共用同一份 Zod Schema（杜绝 `frontClozeSentence` 漏写），`ErrorTagSchema` 升级为开放带命名空间字符串（兼容旧 12 枚举），`parseAndValidateBackup` 同时支持导入 `schemaVersion: 8` 与 `schemaVersion: 9` 备份。

---

### 2.3 L2 五大工作室收敛映射与 L3 `TrackDescriptor` 插件契约

#### 1. L2 通用英语底座：`12 门课 → 5 大工作室` 定稿清单

| 工作室路由与组件 | 收敛吸收的原模块 | 核心改造与质量门禁 |
| :--- | :--- | :--- |
| **1. 词汇与词块工坊**<br>`#/foundation/vocab`<br>`VocabStudioView.tsx` | `vocab_ladder` + `QuickVocabScreener` + `collocations`（通用+学术） + `roots_workshop` + `ParaphraseReflexView` | 4 段清晰切换：`分级词梯与快筛` \| `语境词块` \| `45 词根族` \| `英英同义替换`。<br>- 新增**单元词表抽屉预览与手动勾选入库**；<br>- 词梯去雅思化命名，同时底层支持按 `activeTrackId` 高亮 `ieltsCore / cet4Core / cet6Core` 覆盖率；<br>- **为 `starter_public.json` 学术词伙补齐双语真句例句**，并将 `wcolloc_d01`（纯 Task 1 图表词伙）下沉至 `L3-IELTS`；<br>- 词根通关门槛从 `1/2 (50%)` 提至 **全部答对（或 ≥ 80%）**。 |
| **2. 语音与拼写工坊**<br>`#/foundation/sound_spelling`<br>`SoundSpellingStudioView.tsx` | `phonetics` + `foundation_spine` 中 3 张 `L1.1` 语流卡 + `spelling`（3 个通用拼写规律单元） | - 将散落在语法课中的 3 张 `L1.1` 连读/弱读/吞音卡归位至此；<br>- 将 3 个雅思 Section 1 专属格式单元（英式邮编/日期星期/金额号码）移入 `L3-IELTS 听力基本功`；<br>- 重构 `build_v8_packs.py` 彻底清洗拼写词表串标；辨音 14 组进度落库 `itemProgress`（完成 `>= 10/14` 组方判 `mastered`）。 |
| **3. 语法骨架与纠错工坊**<br>`#/foundation/grammar`<br>`GrammarStudioView.tsx` | `spine`（12 讲 36 卡） + `redlines`（5 组 35 题深度融合） | - **取消 `redlines` 独立课程卡**，将其 35 道中式病句改错题挂载为对应骨架讲义组的**课后通关实战检**；<br>- `quickCheck` 选项接入确定性/会话级随机洗牌，**首答正确率 `>= 80%`（或错题重做全对）方可标 `mastered`**，全卡沉淀规则入 FSRS 并写 `dailyActivityShards`；<br>- 改错错题统一记 `module: 'clinic'`，100% 接通 7 天指数衰减回流。 |
| **4. 句子工坊**<br>`#/foundation/sentences`<br>`SentenceStudioView.tsx` | `builder`（80 句汉译英主动微造句） + `s100`（100 句长难句拆解回译） | - 双模切换：`主动造句（输出与四六级翻译底座）` \| `长难句拆解（深度阅读底座）`；<br>- 微造句升级为「本地严密句法预检（拦截双谓语/主谓不一致）+ `AiGateway.evaluateSentenceOrTranslation`」双层判分；<br>- 百句进度 100% 读写 Dexie `itemProgress`，移除零交互直通放水按钮，增加长难句/核心词一键入 FSRS。 |
| **5. 分级精读与视听馆**<br>`#/foundation/immersion`<br>`ImmersionStudioView.tsx` | `ImmersionArticleReader`（拆自 BYOC） + `FamilyAlbumView` + `ByocWorkbenchView` | - **拆分 1,580 行 `ByocStudioView`**：内置专栏精读独立为 `ImmersionArticleReader.tsx`（扩充职场邮件/实用沟通体裁，修复 `i === s.index` 跳句音频错位，补 2~3 道理解核验题后点亮“已精读”）；自由导入独立为 `ByocWorkbenchView.tsx`（文档持久化至 `byocDocuments` 表，严禁无释义占位符入库 FSRS）；<br>- **修复 FAUSA**：统一走 Safari 安全媒体加载器、实时回写货架 `X / 78 幕` 进度与 `listeningCount`；<br>- **彻底移除 `BookmarkVaultView`**（仅在 `DataBackupPanel` 保留旧书签一键导出 JSON）。 |

#### 2. L3 多标尺插件注册表契约（`web/src/tracks/types.ts`）

```ts
export type SkillSlotId = 'listening' | 'reading' | 'writing' | 'translation' | 'speaking';

export interface TrackSkillSpec {
  skillId: SkillSlotId;
  labelZh: string;
  planModuleId: PlanConfigurableModuleId;
  flowStepPrefix: string; // 与 buildFlowStepId 强绑定，彻底根绝 step_output 断链
  rubricId: 'cefr_practical_v1' | 'ielts_band9_v1' | 'cet4_15pt_v1' | 'cet6_15pt_v1';
}

export interface TrackDescriptor {
  trackId: BenchmarkTrackId;
  navLabelZh: string;      // 顶栏/底栏第 3 槽位动态文案：综合实战 / 雅思实战 / 四级实战 / 六级实战
  titleZh: string;
  hasExamCountdown: boolean;
  packUrl: string;         // 按激活标尺懒加载并带内容哈希缓存
  skills: ReadonlyArray<TrackSkillSpec>;
  formatTargetScore: (label: string) => string;
  /** 将本标尺错因标签统一映射回 L2 共享技能原子，驱动跨标尺错题回流 */
  mapErrorToFoundationAtoms: (errorTag: string) => string[];
}
```

---

### 2.4 统一 `AiGateway` 与本地声学 VAD 契约

新建 `web/src/services/aiGateway.ts`，收口全站所有大模型调用，禁止任何 UI 组件直接拼 `fetch` 或裸读 `localStorage` 密钥：

```ts
export interface LocalAcousticVadMetrics {
  totalDurationSec: number;
  voicedDurationSec: number;
  voicedRatio: number;          // 0..1，识别 90 秒纯沉默（voicedRatio ≈ 0）
  pauseCountOver350Ms: number;  // >350ms 真实声学停顿次数
  maxPauseMs: number;
}

export interface AiGateway {
  evaluateSentenceOrTranslation(req: {
    trackId: BenchmarkTrackId;
    mode: 'micro_sentence' | 'cet_paragraph_translation';
    sourceZh: string;
    userEn: string;
    referenceEn: string;
    targetPatterns?: string[];
  }): Promise<AiSentenceEvalResult>; // 返回 verdict + minimalDiff + clinicAtomIds

  evaluateWriting(req: {
    trackId: BenchmarkTrackId;
    rubricId: TrackSkillSpec['rubricId'];
    taskType: string;
    promptText: string;
    visualSummary?: string;
    draftText: string;
    priorDraftText?: string; // 传入一稿做 V1->V2 提分消缺复评
  }): Promise<AiWritingEvalResult>;

  evaluateSpeaking(req: {
    trackId: BenchmarkTrackId;
    partLabel: string;
    promptText: string;
    vadMetrics: LocalAcousticVadMetrics;
    audioBlob?: Blob;        // Phase 4 直传后端 SenseVoice/Whisper/多模态模型
    transcript?: string;
  }): Promise<AiSpeakingEvalResult>;

  askContextualTutor(req: {
    scene: string;
    baseCefr: BaseCefrLevel; // A2 / B1 / B2+ 动态调节意群拆解深度，废除初一词逐词括注
    trackId: BenchmarkTrackId;
    questionStem: string;
    passageOrTranscript?: string;
    userWrongAnswer?: string;
    officialExplanation: string;
    userFollowupQuestion: string;
    priorTurn?: { q: string; a: string };
  }): Promise<{ answer: string; sourceLabel: string }>;

  explainWordInContext?(req: {
    word: string;
    sentence: string;
    baseCefr: BaseCefrLevel;
  }): Promise<{ pos: string; contextualZh: string; note: string }>;
}
```

---

## 三、四阶段 · 13 个原子 PR 可执行实施路线图

> **门禁与单测目录硬约束**：
> 1. 以下每个 PR 合入前均须执行并通过统一自动化门禁：`(cd web && npm run typecheck && npm test && npm run build) && python3 scripts/lint_content.py && python3 scripts/check_bundle_budget.py`
> 2. 仓库 [`web/vitest.config.ts`](../../web/vitest.config.ts) 当前配置为 `include: ['tests/**/*.test.ts']` 且默认 `environment: 'node'`：**所有新增测试文件必须放置在 `web/tests/*.test.ts` 下**（严禁建在 `web/src/**/__tests__/`，否则 `npm test` 会静默跳过）；涉及 `DOMParser` 或组件 DOM 渲染的单测文件首行须声明 `// @vitest-environment happy-dom`（若需使用 `.test.tsx` 后缀，须同步更新 `vitest.config.ts` 的 `include` 为 `['tests/**/*.test.{ts,tsx}']`）。

---

### Phase 1：P0 致命硬伤清零、安全加固与云同步就绪存储（6 个原子 PR）

#### PR-1.1：Dexie `version(3)` 云同步就绪升级、`localStorage` 孤岛入库与备份无损合并
- **闭环问题**：`P0-02`、`P0-03`、`P1-05`、`P1-07`、`P1-11`
- **改动文件**：
  - [`web/src/types/v8.ts`](../../web/src/types/v8.ts)、[`web/src/types/pack.ts`](../../web/src/types/pack.ts)
  - [`web/src/db/schema.ts`](../../web/src/db/schema.ts)、[`web/src/db/fsrsStore.ts`](../../web/src/db/fsrsStore.ts)、[`web/src/db/atomStore.ts`](../../web/src/db/atomStore.ts)、[`web/src/db/backupV8.ts`](../../web/src/db/backupV8.ts)
  - [`web/src/engine/fsrsScheduler.ts`](../../web/src/engine/fsrsScheduler.ts)、[`web/src/engine/ttsProviders.ts`](../../web/src/engine/ttsProviders.ts)
  - [`web/src/modules/HundredSentencesView.tsx`](../../web/src/modules/HundredSentencesView.tsx)、[`web/src/features/fausa/fausaStore.ts`](../../web/src/features/fausa/fausaStore.ts)、[`web/src/features/foundation/FoundationHubView.tsx`](../../web/src/features/foundation/FoundationHubView.tsx)、[`web/src/features/speaking/SpeakingSlotCard.tsx`](../../web/src/features/speaking/SpeakingSlotCard.tsx)、[`web/src/features/settings/DataBackupPanel.tsx`](../../web/src/features/settings/DataBackupPanel.tsx)
- **实施要点**：
  1. 在 `IeltsPilotDatabaseV8` 新增 `this.version(3)`：落地 `[cardType+headword]` 索引（升级自动回填 `headword`）、`audioBlobs` 拆表、`dailyActivityShards`（`[dayKey+deviceId]`，每次写入同事务同步回写聚合汇总行至 `dailyActivity` 以保持全站 UI 与旧单测 100% 兼容）、`reviewLogs/mistakeLedger.revokedAt` 软撤销、以及 `s100` / `fausa` / `ttsSourceMode` 从 `localStorage` 自动迁入 Dexie；
  2. 修复 `fsrsStore.ts#L303`、`ListeningView.tsx#L306`、`dictoglossEngine.ts#L482`：拼写/听写卡 `contextSentence` 永存完整原句，正面挖空写入 `frontClozeSentence`，升级钩子反查修复历史 `________` 卡；
  3. `SpeakingTakeRecord` 增加 `lastReview` 与 `vadMetrics` 持久化，`SpeakingSlotCard` 批改完成即落盘；
  4. `CardSnapshotV8Schema` 补齐 `frontClozeSentence` 并与运行时共享同一 Zod 源；`applyValidatedBackupV8` 保护本机 `audioBlobs` 不被轻量同步码抹空，全表按 `updatedAt` / 分片并集合并（合并分片后同步刷新受影响日期的 `dailyActivity` 汇总行），新增可选“清空并全量覆盖恢复”开关。
- **自动化验收**：
  - `cd web && npx vitest run tests/backupSchemaF3.test.ts tests/dbV8Schema.test.ts tests/v9SchemaV3Migration.test.ts`
  - 断言：① 含本地录音时导入 `exportCompactMigrationCode()`，录音二进制 100% 保留可播；② Mac 与 iPad 同日不同 `deviceId` 的 `dailyActivityShards` 合并后计数精确相加零覆盖；③ `undoFsrsGrade` 标记 `revokedAt` 后 `replayCardFromLogs` 与弱项衰减结果与撤回前完全一致；④ `gchunk:*` 与 `spell:*` 卡备份恢复后正面遮罩、背面完整原句与「听例句」按钮 100% 正常。

#### PR-1.2：SVG 导入型 XSS 消毒、BYOK 密文保护、超时透传与 JSON 解析直通
- **闭环问题**：`P0-04`、`P0-05`、`A-03`、`A-17(P2-6)`
- **改动文件**：
  - `web/src/engine/sanitizeSvg.ts`（新增纯白名单 SVG 消毒器）
  - [`web/src/modules/WritingView.tsx`](../../web/src/modules/WritingView.tsx)
  - [`web/src/providers/aiCoach.ts`](../../web/src/providers/aiCoach.ts)、[`web/src/features/settings/AiKeyVaultPanel.tsx`](../../web/src/features/settings/AiKeyVaultPanel.tsx)
  - [`web/src/engine/parseDirtyAiJson.ts`](../../web/src/engine/parseDirtyAiJson.ts)、[`web/src/components/ContextualTutorDrawer.tsx`](../../web/src/components/ContextualTutorDrawer.tsx)
- **实施要点**：
  1. 实现零外部重依赖的 `DOMParser` 白名单 `sanitizeSvgMarkup(rawSvg)`：仅放行安全 SVG 几何/文本标签与属性，剥离一切 `<script>`、`<foreignObject>`、`<iframe>`、`on*` 事件处理器及 `javascript:/data:text/html` URI，在 `WritingView.tsx` 渲染与 `upsertCorpusPack` 入库双端强制执行；
  2. 在 `aiCoach.ts` 拆分 `updateVaultEndpointMeta({ vendor, baseUrl, model })` 与 `savePlaintextApiKey()`：当 `encryptedPayload` 存在时，修改厂商或模型**只更新元数据字段，严禁覆写 `encryptedPayload` 或把 `sessionUnlockedApiKey` 明文落盘**；
  3. 为 `callOpenAiCompatible` 增加 `25s AbortController` 超时；`ContextualTutorDrawer` 区分“已配 Key 调用报错（直接展示真实 401/429/超时原因 + 一键复制兜底）”与“未配 Key 引导”；
  4. `extractAndRepairJson` 先执行 `try { return JSON.parse(candidate); } catch {}` 原生直通，仅在原生解析失败时才进入全角标点清洗与 `jsonrepair`。
- **自动化验收**：
  - `cd web && npx vitest run tests/v9SanitizeSvg.test.ts tests/aiCoachE2E7.test.ts tests/v9ParseDirtyAiJson.test.ts` （注：`v9SanitizeSvg.test.ts` 首行声明 `// @vitest-environment happy-dom`）
  - 断言：① `<svg onload="alert(1)"><foreignObject><script>evil()</script></foreignObject><rect width="10" height="10"/></svg>` 消毒后仅剩安全 `<svg><rect .../></svg>`；② 锁定与解锁两态下切换模型，`localStorage` 中 `encryptedPayload` 原封不动且 `apiKey === ""`；③ `{"comment": "忌写“优点：省时，缺点：费钱”"}` 100% 无损解析。

#### PR-1.3：CAT v2 定级防剧透、真实整句音频配齐、单调算法与免修边界收窄
- **闭环问题**：`P0-01`、`P0-06`、`B-07(CAT logic)`
- **改动文件**：
  - [`web/public/packs/v8/cat_placement.json`](../../web/public/packs/v8/cat_placement.json)、[`web/public/packs/v8/manifest.json`](../../web/public/packs/v8/manifest.json)、`scripts/v6_data/manifest_data.py`、`scripts/build_v8_packs.py`
  - [`web/src/engine/catPlacementEngine.ts`](../../web/src/engine/catPlacementEngine.ts)（同时删除 L483-L825 V6/V7 死代码）
  - `web/src/features/onboarding/CatPlacementRunner.tsx`（抽离首日与重测共用组件）、[`web/src/features/onboarding/FirstDayPlacementCard.tsx`](../../web/src/features/onboarding/FirstDayPlacementCard.tsx)、[`web/src/components/StageZeroAndCatModal.tsx`](../../web/src/components/StageZeroAndCatModal.tsx)
  - [`web/src/features/drills/DrillAudioBar.tsx`](../../web/src/features/drills/DrillAudioBar.tsx)、[`web/src/features/ielts/IeltsHubView.tsx`](../../web/src/features/ielts/IeltsHubView.tsx)
  - [`scripts/lint_content.py`](../../scripts/lint_content.py)
- **实施要点**：
  1. 重写无音频的 `cat_lis_b1_2` 与 `cat_lis_c1_3`，将 12 道听力定级题升级为 100% 配有预生成多角色整句音频的真实听辨题（连读弱读关键槽位听写 + 信息自我修正单选 + 学术态度转折单选），`subText` 仅放场景提示，作答态严禁渲染任何录音台词；将 `logic` 维 5 道中文雅思规则题替换为纯英文语篇衔接、指代消解与论证漏洞识别题（修复 `cat_log_b1_3` 双句号）；
  2. 重构 `estimateDimensionLevel` 为难度加权单调计分（修复 `B1✗→A2✓→B1✓→B2✓` 锁死 A2），`cefrLevelToTier(0)` 独立返回 `'Pre-A2'`；未测维度显式记录 `untestedDimensions: ['logic']` 绝不伪造均值；收窄 `manifest.json` 免修规则（取消全部 45 个 `root_family` 与全部 5 个 `output_redline` 的直接免修）；
  3. `DrillAudioBar` 新增 `allowTranscriptReveal = false` 默认门控（仅题目结算后置 `true`），并在 `[lessonId, drillIndex]` 变化时强制重置 `showIntensive = false` 与 `showTranscript = false`；
  4. `IeltsHubView` 仅在终态（`res.correct || res.revealed`）解锁 `ContextualTutorDrawer`，传入完整题干+原文+用户错答+标准解析，并在失败终态调用 `recordItemOutcome(..., isCorrect: false)` 与 `recordMistakeEvent`；
  5. `lint_content.py` 新增 `L-CAT-VALIDITY` 硬门禁（校验全部 `dimension == "listening"` 题目必有音频且 `subText` 与 `speakText` 词重叠率 `< 25%`、无答案词泄漏）。
- **自动化验收**：
  - `python3 scripts/build_v8_packs.py && python3 scripts/lint_content.py`
  - `cd web && npx vitest run tests/catPlacementEngine.test.ts tests/v9DrillAudioBarSpoiler.test.ts`

#### PR-1.4：今日计划快照锁定与全路径打卡焊死、错因回流接通、微课真达标与写作/时光机竞态修复
- **闭环问题**：`P0-07`、`P0-08`、`P0-10`、`P0-12(写作防抖与时光机)`、`P2-03(quickCheck 洗牌)`、`P2-04`
- **改动文件**：
  - [`web/src/engine/localPlannerL0.ts`](../../web/src/engine/localPlannerL0.ts)、[`web/src/db/atomStore.ts`](../../web/src/db/atomStore.ts)、[`web/src/engine/spellDiff.ts`](../../web/src/engine/spellDiff.ts)、[`web/src/App.tsx`](../../web/src/App.tsx)、[`web/src/modules/FlowRunnerView.tsx`](../../web/src/modules/FlowRunnerView.tsx)
  - [`web/src/modules/WritingView.tsx`](../../web/src/modules/WritingView.tsx)、[`web/src/engine/writingRevisionLoop.ts`](../../web/src/engine/writingRevisionLoop.ts)、[`web/src/features/writing/DictoglossPlayer.tsx`](../../web/src/features/writing/DictoglossPlayer.tsx)
  - [`web/src/modules/SpeakingView.tsx`](../../web/src/modules/SpeakingView.tsx)、[`web/src/features/speaking/Fluency432Modal.tsx`](../../web/src/features/speaking/Fluency432Modal.tsx)
  - [`web/src/features/reading/GradedReadingPlayer.tsx`](../../web/src/features/reading/GradedReadingPlayer.tsx)、[`web/src/modules/FsrsView.tsx`](../../web/src/modules/FsrsView.tsx)
  - [`web/src/features/foundation/AtomUnitPlayer.tsx`](../../web/src/features/foundation/AtomUnitPlayer.tsx)、[`web/src/components/CambridgeReflowModal.tsx`](../../web/src/components/CambridgeReflowModal.tsx)
  - [`web/src/features/foundation/GrammarSpinePanel.tsx`](../../web/src/features/foundation/GrammarSpinePanel.tsx)、[`web/src/features/ielts/IeltsStrategyCoursePanel.tsx`](../../web/src/features/ielts/IeltsStrategyCoursePanel.tsx)、[`web/src/features/foundation/RootsWorkshopView.tsx`](../../web/src/features/foundation/RootsWorkshopView.tsx)、[`web/src/features/foundation/PhoneticsClinicPanel.tsx`](../../web/src/features/foundation/PhoneticsClinicPanel.tsx)
  - [`web/src/features/me/TimeMachinePanel.tsx`](../../web/src/features/me/TimeMachinePanel.tsx)、[`web/src/engine/monthlyReviewCard.ts`](../../web/src/engine/monthlyReviewCard.ts)
- **实施要点**：
  1. 全局清除 `'step_output'`，统一调 `buildFlowStepId`；补齐 `DictoglossPlayer`、`Fluency432Modal`（第 3 轮完成时）、`GradedReadingPlayer` 交卷、以及 `dueCount === 0`（进入复习页确认或快筛/入库满 10 词时）自动打卡；
  2. `buildOrUpdateDailyPlan` 默认启用 `preserveTodaySnapshot = true`：同一 `dayKey` 已存在计划时，中途 `refreshPlan` 绝不偷换主步骤 `atomId/itemIds`、绝不把 `L1_API/L1_CLIPBOARD` 覆盖回 `L0_LOCAL`（仅用户主动点击「重新生成今日清单」时传 `forceRebuild: true`），诊所步骤 ID 精确编码 `step_clinic_${atomId}_${dayKey}`；
  3. 焊死 4 处错因回流线：`AtomUnitPlayer` 改记 `module: 'clinic'` 并在拼写诊所接入 `computePureCharDiff`；`ERROR_TAG_TO_ATOM_IDS` 补齐 `vowel_order -> ['atom:clinic:spell_silent_suffixes']`；`CambridgeReflowModal` 第 6 项修正为 `'synonym_paraphrase'`、备注仅放背面、非拼写短语走 `cardType: 'colloc'` 防单字词头碰撞丢提示；`computeRealtimeAtomWeakWeights` 过滤该原子最近一次 `status === 'mastered'`（`lastPracticedAt`）之前的历史旧错；
  4. `GrammarSpinePanel` 与 `IeltsStrategyCoursePanel` 接入 `quickCheck` 随机洗牌且强制要求本讲正确率 `>= 80%`（或错题重答通过）才授 `mastered`；`RootsWorkshopView` 提至全对达标；`PhoneticsClinicPanel` 分组通过态写入 `itemProgress`（`>= 10/14` 组达标）；
  5. `WritingView` 切题/卸载清理防抖定时器，保存草稿时通过读取既有或状态引用保留 `revision / parentDraftId / revisions`；`TimeMachinePanel` 补齐 `data-no-lookup="true"`、裸测中隐藏下方旧快照、到时锁输入、切换 `rootTtr` 展示、`monthlyReviewCard.ts` 按相同 `mode` 计算快照差值。
- **自动化验收**：
  - `cd web && npx vitest run tests/plannerM2.test.ts tests/v9AtomReflowAndMastery.test.ts tests/writingDictoglossAndRevisionFB.test.ts`

#### PR-1.5a：拼写数据包去污、25k+ 离线词典升级与全站统一英文判分器 `gradeEnglishInput`
- **闭环问题**：`P0-09`、`P0-11`、`P1-08`、`P1-12(填空判分)`
- **改动文件**：
  - [`scripts/build_v8_packs.py`](../../scripts/build_v8_packs.py)、`scripts/resources/build/merge_lookup_and_tutors.py`、[`scripts/lint_content.py`](../../scripts/lint_content.py)、[`ATTRIBUTION.md`](../../ATTRIBUTION.md)
  - `web/src/engine/gradeEnglishInput.ts`（新增全站统一英文填空判分器）、[`web/src/engine/spellDiff.ts`](../../web/src/engine/spellDiff.ts)、[`web/src/features/ielts/AcademicListeningPanel.tsx`](../../web/src/features/ielts/AcademicListeningPanel.tsx)、[`web/src/features/reading/GradedReadingPlayer.tsx`](../../web/src/features/reading/GradedReadingPlayer.tsx)、[`web/src/components/DualModeSentenceBuilder.tsx`](../../web/src/components/DualModeSentenceBuilder.tsx)
  - [`web/src/components/GlobalWordLookupLayer.tsx`](../../web/src/components/GlobalWordLookupLayer.tsx)、[`web/src/engine/byocEngine.ts`](../../web/src/engine/byocEngine.ts)、[`web/src/features/foundation/ByocStudioView.tsx`](../../web/src/features/foundation/ByocStudioView.tsx)
- **实施要点**：
  1. 重构 `build_v8_packs.py` 6 个拼写单元互斥过滤规则（邮编单元剔除 `days_months`，数字金额剔除日期与邮编，`silent_suffixes` 剔除数字项与辅音+`ies$` 普通复数），在 `lint_content.py` 新增 `L-SPELLING-PURITY`；
  2. 以现存 `web/public/packs/lookup_dict.json`（8,322 词）为存量种子，增量融合 MIT 协议开源 ECDICT + `cmudict` IPA 重音对齐，扩编 `lookup_dict.json` 至 **25,000~30,000 高频通用词**（Gzip `< 950 KB`，移出每次发版按 `__APP_VERSION__` 强刷，改纳入 `manifest.contentVersions` 内容哈希寻址），清洗 `word_usage_index` 伪同根词与 `root_lookup_index` 伪词缀；`GlobalWordLookupLayer` 拦截 `pos === '错拼提示'` 入库，BYOC 拦截无释义 OOV 占位文案入库；
  3. 上线 `gradeEnglishInput` 并接入听写、学术精听、分级长文与百句拼打：统一归一化 iPad 智能弯撇号 `’ -> '`、连字符、可选括号冠词、多可接受答案数组 `acceptedAnswers` 与核心英美拼写等价对（`centre/center`、`travelling/traveling`、`behaviour/behavior` 等）。
- **自动化验收**：
  - `python3 scripts/build_v8_packs.py && python3 scripts/lint_content.py`
  - `cd web && npx vitest run tests/v9GradeEnglishInput.test.ts tests/v84bWordUsageLookup.test.ts tests/wordLookupAndTutor.test.ts`

#### PR-1.5b：全站录音器 + 本地声学 VAD 收口、TTS 口音/离线缓存修复与 Harper Web Worker 加固
- **闭环问题**：`P0-12(录音/WASM)`、`P1-09`、`P1-10`
- **改动文件**：
  - [`web/src/engine/useAudioRecorder.ts`](../../web/src/engine/useAudioRecorder.ts)、`web/src/engine/acousticVad.ts`（新增 ~75 行 WebAudio RMS VAD）、[`web/src/engine/speakingMetrics.ts`](../../web/src/engine/speakingMetrics.ts)
  - [`web/src/modules/SpeakingView.tsx`](../../web/src/modules/SpeakingView.tsx)、[`web/src/features/speaking/Fluency432Modal.tsx`](../../web/src/features/speaking/Fluency432Modal.tsx)、[`web/src/features/drills/ShadowDrill.tsx`](../../web/src/features/drills/ShadowDrill.tsx)、[`web/src/features/me/TimeMachinePanel.tsx`](../../web/src/features/me/TimeMachinePanel.tsx)
  - [`web/src/engine/ttsProviders.ts`](../../web/src/engine/ttsProviders.ts)
  - [`web/src/engine/harperBrowser.ts`](../../web/src/engine/harperBrowser.ts)、[`web/src/features/writing/WritingRevisionLoopPanel.tsx`](../../web/src/features/writing/WritingRevisionLoopPanel.tsx)、[`web/src/features/writing/WritingRevisionDiffGroup.tsx`](../../web/src/features/writing/WritingRevisionDiffGroup.tsx)
- **实施要点**：
  1. 废除 `SpeakingView`、`Fluency432Modal`、`ShadowDrill`、`TimeMachinePanel` 4 处手写 `MediaRecorder` 与并发 `webkitSpeechRecognition`，全部收口至强化版 `useAudioRecorder`（组件卸载必停 tracks、内置 `acousticVad.ts` 实时采集真实发声占比与 `>350ms` 停顿次数；`ShadowDrill` 改为纯内存瞬态回听不写爆 IndexedDB；`TimeMachinePanel` 用 `draftTextRef` 修复转写保存并仅在封存快照时钉住录音）；从 `speakingMetrics.ts` 移除裸 `'like'` 并消除后行断言 `(?<=`；
  2. 扩展口音枚举为 `'en-GB' | 'en-US' | 'en-AU'`：将有道 `type=2` / 百度 `lan=en` 归位给 `'en-US'`，`'en-AU'` 优先走 CORS `/api/tts` 或系统原生 `en-AU` 语音；将可缓存 CORS `/api/tts` 排在 opaque 音源之前恢复离线 TTS 缓存；
  3. `harperBrowser.ts` 切换至 Web Worker `WorkerLinter`、移除 `text.trim()` 修复偏移、允许失败后重试；`WritingRevisionLoopPanel` 在 `!aiReview` 时自动按需唤起 Worker 检查；正式将孤儿组件 `WritingRevisionDiffGroup` 挂载至「写作历史对比」与「我的档案 → 错题本」。
- **自动化验收**：
  - `cd web && npx vitest run tests/v9AcousticVad.test.ts tests/speakingMetrics.test.ts tests/ttsProtectionH3.test.ts tests/harperBrowser.test.ts`

---

### Phase 2：L2 五大工作室收敛、多标尺插件解耦与冷启动真离线提速（3 个原子 PR）

#### PR-2.1：双轴多标尺用户档案、`TrackDescriptor` 插件注册表与 `AiGateway` 服务层
- **闭环问题**：`P1-01`、`P1-04`、`P1-14(微助教提示词)`
- **改动文件**：
  - `web/src/tracks/{types.ts, registry.ts, generalTrack.ts, ieltsTrack.ts, cet4Track.ts, cet6Track.ts}`（新增标尺插件层）
  - `web/src/services/aiGateway.ts`（新增统一网关，封装 BYOK / Edge / Clipboard 三级本地适配器与 Phase 4 `BackendApiTransport` 插槽）
  - [`web/src/app/Router.tsx`](../../web/src/app/Router.tsx)、[`web/src/App.tsx`](../../web/src/App.tsx)、`web/src/features/benchmark/BenchmarkArenaHub.tsx`（由 `IeltsHubView.tsx` 升级拆分，消费 `route.drillId`）
  - [`web/src/features/onboarding/FirstDayExperience.tsx`](../../web/src/features/onboarding/FirstDayExperience.tsx)、[`web/src/engine/icsReminder.ts`](../../web/src/engine/icsReminder.ts)、[`web/src/engine/localPlannerL0.ts`](../../web/src/engine/localPlannerL0.ts)、[`web/functions/api/tutor.js`](../../web/functions/api/tutor.js)
- **实施要点**：
  1. 落地 §2.1 双轴档案（`baseCefr × activeTrackId + enrolledTracks`）与 `#/benchmark/:trackId/:skill` 多态路由（`#/ielts/*` 自动重定向）；
  2. 首日引导与设置页将 `examDate`（仅 `track.hasExamCountdown` 显示）与 `reminderTime`（全人群常驻显示）彻底解耦；`.ics` 日历、月度复盘海报与今日排课标题按 `activeTrackId` 动态生成，`general` 标尺彻底零雅思文案泄漏；
  3. 升级 `/api/tutor.js` 与 `AiGateway.askContextualTutor` 系统提示词：按 `baseCefr`（`A2 / B1 / B2+`）动态输出意群分块讲解，彻底废除“零基础初一词逐词括注中文”；
  4. `SentenceBuilderView` 接入双层混合判分（新增本地双谓语/主谓不一致语法红线拦截 + `AiGateway.evaluateSentenceOrTranslation`）。
- **自动化验收**：
  - `cd web && npx vitest run tests/v9RouterBenchmark.test.ts tests/v9TrackRegistry.test.ts tests/v9AiGateway.test.ts`

#### PR-2.2：L2 `12 → 5` 工作室合并、FSRS 三阶真拼写舞台/Fuzz/配额落地与巨石组件拆分
- **闭环问题**：`P1-03`、`P1-06`、`P1-13(学术词伙例句)`、`P1-14(BYOC 跳句)`、`P2-01`、`P2-02`、`P2-03(词表预览)`、`P2-05`、`P2-06`
- **改动文件**：
  - `web/src/features/foundation/{VocabStudioView.tsx, SoundSpellingStudioView.tsx, GrammarStudioView.tsx, SentenceStudioView.tsx, ImmersionStudioView.tsx, ImmersionArticleReader.tsx, ByocWorkbenchView.tsx}`
  - 删除 [`web/src/modules/BookmarkVaultView.tsx`](../../web/src/modules/BookmarkVaultView.tsx)、`BookmarkDrawerModal.tsx`、`bookmarkParser.ts` 及 `drills/grading.ts` 废弃 V6/V7 逻辑（在 `DataBackupPanel.tsx` 保留旧书签导出按钮）
  - 拆分 [`web/src/modules/FsrsView.tsx`](../../web/src/modules/FsrsView.tsx)（拆出 `FsrsReviewStage.tsx`、`FsrsDeckExplorer.tsx`、`MistakeReflowPanel.tsx`）
  - 懒加载并精简 [`web/src/features/settings/SystemGuideAboutPanel.tsx`](../../web/src/features/settings/SystemGuideAboutPanel.tsx)（`SystemSettingsView` 改用 `lazyWithRetry()` 按需加载，静态 SVG 图解替代 60fps 动画循环）
  - [`web/src/engine/fsrsScheduler.ts`](../../web/src/engine/fsrsScheduler.ts)、[`web/src/components/AntiCheatKeyboard.tsx`](../../web/src/components/AntiCheatKeyboard.tsx)、[`web/src/engine/writingCheck.ts`](../../web/src/engine/writingCheck.ts)
- **实施要点**：
  1. 按 §2.3 完成 L2 五大工作室合并，下沉 3 个雅思 S1 格式拼写单元与 `wcolloc_d01` 图表词伙至 `L3-IELTS`，将 3 张 `L1.1` 语音卡归位至语音工坊，为 `starter_public.json` 其余学术词伙补齐双语真句例句，新增分级词库单元词表抽屉预览；
  2. 拆分 `ByocStudioView`：修复 `i === s.index` 短路（优先精确匹配 `cue.sentenceIndices` 或文本归一化前缀）、自由导入文档存入 `db.byocDocuments`、内置 16+ 篇专栏精读增加 2~3 道理解核验题达标闭环；
  3. FSRS 核心体验升级：① 真正落地 `L1（首尾字母与音节长度骨架）→ L2（仅词长下划线）→ L3（纯音频/纯中文全盲敲）` 三阶拼写舞台；② 开启 `enable_fuzz: true` 防同日到期雪崩；③ 真正消费 `StudyPlanRecord.newCardsQuota`（逾期积压 `> 80` 张时自动扩容复习时长并暂停当日新卡建议）；④ 概念卡选对最高判 `Good (3)`；⑤ 补齐桌面端 `Space` 翻面、`1..4` 评分、`Cmd/Ctrl+Z` 撤销（同步修正 `batchCorrect` 递减）及牌组检索分页加载；
  4. `AntiCheatKeyboard` 补齐 `:` 与 `%` 键；消除全站剩余两处 `(?<=` 正则后行断言；预编译 `writingCheck.ts` 62 条连接词正则并修正 `"e.g."` / `"a hour"` 边界；清理全站 V6/V7 遗留文案。
- **自动化验收**：
  - `cd web && npx vitest run tests/fsrsScheduler.test.ts tests/v9FsrsSpellingRampStage.test.ts tests/v9FiveStudiosRouting.test.ts`
  - `python3 scripts/check_bundle_budget.py`

#### PR-2.3：首屏非阻塞秒开、核心数据包空闲预热、Safari FAUSA 流控与 L3 雅思自身短板补齐
- **闭环问题**：`P1-02`、`P1-13(阅读双播放器与 Task 1 图表)`、`P1-14(FAUSA)`、`P2-03(阅读 14 类陷阱)`
- **改动文件**：
  - [`web/src/App.tsx`](../../web/src/App.tsx)、[`web/src/db/schema.ts`](../../web/src/db/schema.ts)、[`web/vite.config.ts`](../../web/vite.config.ts)、`web/src/engine/packPrewarmer.ts`（新增后台空闲预热器）
  - [`web/src/features/fausa/FamilyAlbumStage.tsx`](../../web/src/features/fausa/FamilyAlbumStage.tsx)、[`web/src/features/fausa/fausaStore.ts`](../../web/src/features/fausa/fausaStore.ts)
  - `web/src/features/reading/PassageExamPlayer.tsx`（合并 `GradedReadingPlayer.tsx` 10 篇 + `ReadingEnduranceDrill.tsx` 11 篇 = 共 21 篇分级/冲刺长文，删除重复播放器）、[`web/src/modules/ReadingView.tsx`](../../web/src/modules/ReadingView.tsx)
  - [`web/src/modules/WritingView.tsx`](../../web/src/modules/WritingView.tsx)、[`scripts/build_starter_pack.py`](../../scripts/build_starter_pack.py)
- **实施要点**：
  1. **首屏秒开**：`App.tsx` 启动仅同步等待 `loadV8Manifest()`（`< 20 KB`）与 `db.profile.get('singleton')` 即渲染首屏今日视图；将 `starter_public.json` 与 `reading_vocab_core.json` 的首次导入/勘误同步移入非阻塞后台任务，并在 `requestIdleCallback` 中静默预热当前激活标尺与 L2 核心 JSON 包进 CacheStorage（装完即全模块真离线可用）；
  2. **FAUSA Safari 修复**：封装 `MediaAssetLoader`（采用 `fetch(..., { mode: 'cors' }) -> Blob -> ObjectURL` 或 Workbox `RangeRequestsPlugin`），修复 iPad Safari `206 Range` 无法离线缓存问题；完成一幕自动记入 `dailyActivityShards.listeningCount` 并在工作室卡片实时展示 `X / 78 幕` 真实进度；
  3. **雅思 L3 提质**：合并两套双栏长文阅读器为通用 `PassageExamPlayer`（完整保留 6 篇 450w + 15 篇 800w 共 21 篇长文，支持多题型扩展供四六级复用）；补齐 `ReadingView.tsx` 全部 14 类 `TRAP_LABELS` 并区分 `FALSE` 矛盾错因与 `NOT GIVEN` 脑补错因；为 `starter_public.json` 写作 Task 1 的 4 道纯文字表格题（含 `0007` 海滨港口变迁地图题）补齐真正的无剧透高清 SVG 平面变迁图/饼柱图，并将机考台左栏“本题高分搭配”改为**默认折叠**（严守 Guardrails §1.1）。
- **自动化验收**：
  - `python3 scripts/build_starter_pack.py && python3 scripts/lint_content.py`
  - `cd web && npm run typecheck && npm test && npm run build && cd .. && python3 scripts/check_bundle_budget.py`

---

### Phase 3：挂载四六级（CET-4 / CET-6）与日常实用综合标尺 MVP（2 个原子 PR）

#### PR-3.1：单词库多考纲标签映射与 `cet4 / cet6 / general` 合规数据包及音频流水线
- **改动文件**：
  - `scripts/build_benchmark_packs.py`（新增多标尺题包构建脚本，接入质量管线 `scripts/resources/quality/pipeline.py` 与 `.github/workflows/deploy.yml`）
  - [`scripts/build_starter_pack.py`](../../scripts/build_starter_pack.py)、[`scripts/lint_content.py`](../../scripts/lint_content.py)
  - `web/public/packs/v8/{track_cet4.json, track_cet6.json, track_general.json}`、`web/public/audio/v8/cet_*.mp3`（Kokoro 英/美双音色多角色预生成听力 Sprite）
- **实施要点**：
  1. 在 `reading_vocab_core.json` 与 `general_chunks.json` 词条上增补 `examTags: ('ielts' | 'cet4' | 'cet6')[]`：用户在 L2 快筛和 FSRS 已掌握的词直接实时折算四级（4,500 词纲）/ 六级（6,000 词纲）/ 雅思核心词覆盖率，**零重复建卡**；
  2. 生成 100% 原创合规并通过 `lint_content.py` 校验的三套标尺首发实战包：
     - `track_cet4.json`：短篇新闻 + 长对话 + 短文听力（配预生成美/英神经语音 Sprite）、**15 选 10 选词填空（Banked Cloze）**、长篇段落信息匹配、仔细阅读单选、120–180 词应用文/图画提纲写作、**140–160 字中国文化/社会发展段落汉译英**；
     - `track_cet6.json`：长对话 + 篇章 + **学术讲座听力**、15 选 10、快速段落匹配、深度学术阅读、150–200 词哲理评论写作、**180–200 字高阶历史经济科技段落汉译英**；
     - `track_general.json`：多口音会议沟通与生活服务精听、外刊技术/商业长文阅读、职场跨部门邮件与项目复盘写作、2 分钟工作汇报与情景应对口语。
  3. 扩展 `lint_content.py`（新增 `L-BANKED-CLOZE` 15 选 10 词性槽位唯一性校验、`L-MATCHING` 段落匹配干扰比校验与 `L-TRACK-AUDIO` 听力 Sprite 引用完整性校验），并同步在 `.github/workflows/deploy.yml` 增加构建后 `git diff --exit-code web/public/packs` 一致性断言。
- **自动化验收**：
  - `python3 scripts/build_starter_pack.py && python3 scripts/build_v8_packs.py && python3 scripts/build_benchmark_packs.py && python3 scripts/lint_content.py`

#### PR-3.2：四六级与日常综合标尺专项交互工作台、错题跨标尺回流与时光机/月报全标尺适配
- **改动文件**：
  - `web/src/features/benchmark/{BankedClozePlayer.tsx, ParagraphMatchingPlayer.tsx, ParagraphTranslationBench.tsx, PracticalWorkplaceBench.tsx}`
  - `web/src/components/ExamReflowModal.tsx`（由 `CambridgeReflowModal.tsx` 升级，支持剑雅 / 四级真题 / 六级真题 / 日常实战多标尺错题录入与粘贴文本 AI 自动拆卡）
  - [`web/src/features/me/TimeMachinePanel.tsx`](../../web/src/features/me/TimeMachinePanel.tsx)、[`web/src/engine/monthlyReviewCard.ts`](../../web/src/engine/monthlyReviewCard.ts)
- **实施要点**：
  1. 在 `#/benchmark/cet4`、`#/benchmark/cet6`、`#/benchmark/general` 下完整打通听说读写译五大实战交互器：
     - `BankedClozePlayer`：支持词库 15 词词性预判标签支架（默认折叠防透题）、点选入槽、已选词置灰与完卷词性错因复盘；
     - `ParagraphMatchingPlayer`：双栏同屏（左侧 A–J 编号长段落 + 右侧 10 道信息定位题 + 证据句一键高亮核对）；
     - `ParagraphTranslationBench`：汉译英整段输入 → 分句对齐参考译文 + `AiGateway.evaluateSentenceOrTranslation` 15 分制五档评分、句干升级建议、错因自动经 `TrackDescriptor.mapErrorToFoundationAtoms` 回流 L2 语法/词块原子，地道译句一键入库 FSRS；
  2. 时光机母题库与月度复盘 PNG 海报全面适配 `activeTrackId`（动态展示 `IELTS Band` / `CET-4·6 预估分档` / `CEFR B2 综合达成度`）。
- **自动化验收**：
  - `cd web && npx vitest run tests/v9BankedClozePlayer.test.ts tests/v9ParagraphTranslationBench.test.ts tests/v9CrossTrackReflow.test.ts`

---

### Phase 4：自有后端服务（增量云同步 + 对象存储）与官方大模型 / 多模态语音无缝切换（2 个原子 PR）

> 当前端四标尺（日常 / 雅思 / 四级 / 六级）与单轨 Dexie `version(3)` 稳定运行后，接入自有后端，**前端业务组件零重写**。

#### PR-4.1：自有后端账号鉴权、本地进度一键认领、幂等增量云同步与音频对象存储漫游
- **改动范围**：
  - `server/`（Fastify/Node 或 Axum/Rust + PostgreSQL + S3/R2/OSS 兼容存储 SDK）
  - `web/src/sync/{syncClient.ts, mediaSync.ts}`、`web/src/features/settings/AccountSyncPanel.tsx`
- **接口与协议契约**：
  1. **免登录优先 + 本地认领**：未登录用户继续 100% 纯本地运行；首次注册/登录时，将本机 `'local_default'` 下的全部卡片、分片打卡与录音一键认领合并上云，并激活 `syncOutbox` 事务钩子；
  2. **幂等增量同步**：
     - `POST /api/v1/sync/push`：批量推送 `syncOutbox` 变更（携带 `deviceId`、`schemaVersion: 9`、幂等 `eventId`），服务端按表级策略合并（`dailyActivityShards` 按 `[dayKey+deviceId]` 存储、`reviewLogs/mistakeLedger` 只追加 + `revokedAt` 合并、`fsrsCards` 支持日志重放对齐、其余状态表按 `updatedAt` LWW）并分配全局单调 `serverSeq`；
     - `GET /api/v1/sync/pull?sinceSeq={cursor}&limit=500`：单事务幂等回放远端增量并推进游标；
  3. **二进制录音与受控语料对象存储**：
     - `POST /api/v1/media/presign`：校验 `sha256` 与大小（`<= 15 MB`），签发私有桶 `PUT/GET` URL，`audioBlobs` 后台静默直传并回写 `speakingTakes.remoteAudioKey`，跨 Mac / iPad 点击即拉流回听；
     - 将《走遍美国》（FAUSA）26 集 78 幕清单与音频统一迁入自有私有桶签名下发（彻底移除 `fausaStore.ts` 中第三方个人 GitHub `cdn.jsdelivr.net` 回退源，并通过配置开关保持公开代码仓 100% 版权纯净）。
- **自动化验收**：
  - 双设备乱序离线并发同步属性测试（`fast-check` / Vitest）：模拟 Mac 与 iPad 断网各自背词、Undo 撤回、同日打卡、写二稿作文、录口语后重连 `push/pull`，断言双端最终状态 100% 字节级收敛且零计数丢失。

#### PR-4.2：官方大模型与多模态语音网关（`/api/v1/ai/*`）接入及 `BackendApiTransport` 默认切换
- **改动范围**：
  - `server/routes/{ai.ts, tts.ts}`、`web/src/services/transports/backendApiTransport.ts`
- **实施要点**：
  1. `AiGateway` 登录态默认切换至 `BackendApiTransport`（断网或未登录自动平滑回退本地层）：
     - **口语真音频诊断（`/api/v1/ai/speaking-eval`）**：前端上传压缩录音 + 本地 `vadMetrics` → 服务端调用官方 ASR（`SenseVoice / Paraformer / Whisper verbatim` 保留真实 `um/uh/er` 语气词与逐词时间戳）+ 主力大模型 → 返回真实 WPM、声学停顿与语气词密度、发音薄弱词/重音纠正及对应标尺维度评分，自动持久化至 `speakingTakes.lastReview` 并随云同步漫游；
     - **写作与段落汉译英流式精批（`/api/v1/ai/writing-eval` & `/sentence-eval`）**：服务端 Structured Outputs JSON Schema 强校验输出句级问题定位，直接驱动 `WritingRevisionLoopPanel` 生成二稿逐句改写任务与复评提分验收（此时 `19.4 MB` Harper WASM 自动退居纯离线断网兜底，在线零下载）；
     - **受控官方神经 TTS（`/api/v1/tts`）**：支持 `en-GB | en-US | en-AU` 高自然度神经语音并按文本哈希在对象存储永久缓存，彻底下线前端篡改全局 `<meta name="referrer">` 与非官方网页抓取 TTS；
  2. **分级成本路由与防刷治理**：高频轻量请求（微造句、生词本句语境释义、180 字意群微助教）路由至低延迟 Flash/Turbo 模型并启用 `(itemId, normalizedInputHash)` 缓存；重度评测（整篇作文、段落汉译英、口语多模态）路由至主力推理模型并配单用户日配额水位保护。

---

## 四、架构一致性审计与风险治理核对表

| 审计维度 | 硬性技术契约与保障机制 |
| :--- | :--- |
| **1. 数据迁移与备份兼容一致性** | ① 严守 `IeltsPilotDB_V8` 原位 `this.version(3)` 增补式升级，不删旧表、不改库名；`localStorage` 迁移前写入 `_migrated_v8_backup_*` 只读快照保底 30 天。<br>② `parseAndValidateBackup` 同时接受 `schemaVersion: 8` 与 `schemaVersion: 9` 备份文件，老用户历史 `.json` 备份永久可恢复。 |
| **2. DTO 与协议边界一致性** | ① 运行时 TypeScript 类型、IndexedDB 写入校验、本地备份导入导出与 Phase 4 前后端 API **共用同一套 Zod Schema 定义源**，彻底根除字段新增后备份剥离的分裂 Bug。<br>② 所有 AI 与后端能力均为**非阻塞增强层**：断网、后端维护或配额耗尽时，FSRS 复习、五大基础工作室、预缓存听力阅读、本地声学 VAD 与 Harper Worker 离线检查 100% 可用。 |
| **3. 配置、数据包版本与缓存策略** | ① 将 `lookup_dict.json` 及各标尺题包（`track_ielts / track_cet4 / track_cet6 / track_general`）统一纳入 `manifest.json` 的 `contentVersions` SHA-256 短哈希寻址（`?v={hash}`），既杜绝小版本发版强刷数 MB 词典，又避免 `NetworkFirst` 超时期间新代码读旧结构 JSON 崩溃。<br>② 所有懒加载视图一律使用 `lazyWithRetry()`（15s 时间戳防抖），严禁裸用 `React.lazy()`。 |
| **4. 构建、门禁与秒级回滚** | ① CI 流水线（`.github/workflows/deploy.yml`）强制串联：`数据包重建 -> git diff --exit-code 产物零漂移检查 -> lint_content.py 全量内容门禁 -> Python 质量管线单测 -> tsc typecheck -> Vitest 全量单测 -> Vite PWA 构建 -> check_bundle_budget.py 包体红线校验`。<br>② PWA 保持 `registerType: 'prompt'`，由于 Dexie `version(3)` 为纯向后兼容增补，前端静态站点异常回滚上一版本时，旧代码读写本地 IndexedDB 零崩溃。 |
| **5. 版权合规与大模型成本治理** | ① 非开源授权语料（《走遍美国》FAUSA）音频与剧集清单严禁进入 Git 树与前端构建产物包，Phase 4 收口至自有私有桶短时效签名分发并保留 `CORPUS_FAUSA_ENABLED` 一键卸载开关；R2/私有桶离线未缓存时允许一键切换内置专栏精读完成当日计划打卡。<br>② 新增开源词典（ECDICT / cmudict）与自生成题包严格核查 MIT / CC BY-SA 4.0 许可证兼容性，同步登记至 `ATTRIBUTION.md`。 |
