# IELTS Pilot V8.3 增量规格说明书：英语基础纵深升级

> **版本定位**：V8 架构下的 Minor 增量迭代（非 V9 重构）。不改动顶栏 4+1 导航、不改动「英语基础」3 个二级 Tab、不升级 `IeltsPilotDB_V8` 数据库版本，严格遵守 [AGENTS.md](../../AGENTS.md) 与 [DEVELOPMENT_GUARDRAILS.md](../DEVELOPMENT_GUARDRAILS.md)。
>
> **实施策略**：拆分为 **V8.3a** 与 **V8.3b** 两个互相独立的子包，**分两个干净会话先后实施**，互不踩文件、极省上下文 Token。

---

## 0. 全局硬约束（V8.3a / V8.3b 共同遵守）

1. **零导航膨胀**：保持顶栏 4+1 与「英语基础」3 个二级 Tab（`分级词库` / `发音、拼写与语法` / `真实语境输入`）；**严禁再往「分级词库」增加子面板**。
2. **零数据库 schema 变更**：复用 `IeltsPilotDB_V8` 既有表：`atomProgress`（记录微课/造句/精读完成状态）、`fsrsCards`（严格遵守 ADR-08 前缀隔离：`sentence:` / `rule:` / `vocab:`）、`itemProgress`、`dailyActivity`。
3. **零前端防透题违例**：所有小测解析、造句核心词提示、句型骨架提示、双版参考答案、听写全文必须**默认隐藏（用户主动点击才展开）**，切题时严格重置。
4. **懒加载与包体红线**：新增大型子视图全部使用 `lazyWithRetry()`（禁止裸 `React.lazy()`）；不新增任何 npm 依赖；新增静态音频放 `web/public/audio/v8/immersion/`，复用 `vite.config.ts` 既有的 `globIgnores: ['**/audio/**']` + `CacheFirst` 运行时缓存（零首屏预缓存膨胀）。
5. **版权与配额纪律**：
   - 内容协议统一兼容 `CC BY-SA 4.0`（开放源仅限 `Public Domain` / `CC BY` / `CC BY-SA` / `OGL v3.0` + 原创 `self_generated`）；**严禁内置** `TED (CC BY-NC-ND)`、`The Conversation / Aeon (CC BY-ND)`、`Economist / BBC / NYT / Guardian`。
   - 既有资产清洗 0-token 直通；新生成内容采用**样板先行（Canary）+ `lint_content.py` 100% 机检 + 20% 抽检**；音频用本地 `Kokoro-82M`（Apache-2.0）合成，0 大模型 Token。

---

## 1. V8.3a（执行会话 1）：Tab 2 语法骨架系统化与汉译英输出闭环

### 1.1 问题诊断
- `web/public/packs/v8/ielts_guides.json` 中已有 36 张结构完整的 `foundationGrammarGuides`（L1.1–L2.6），但全站零界面渲染，白占 300+ KB 体积；同时原文本残留 V7 考场腔，且 `L1.2 / L1.3` 与现有音节/词根模块重复。
- 「英语基础」目前 90% 为输入/辨认/找茬，缺少「把中文意思主动组装成地道英文句子」的输出过渡台阶。

### 1.2 Tab 2 (`#/foundation/clinic`) 信息架构调整
保留 `overview`、`phonetics`、`sentences100` 原有 `sub` 参数 100% 兼容，新增平级 `sub=builder`（共 4 个平级子胶囊，零深层嵌套）：

| 子胶囊 | `sub` 参数 | 升级内容 |
| :--- | :--- | :--- |
| **拼写与改错** | `overview` | 保留现有 6 组拼写易错点 + 5 组常见中式表达纠错，增加「练完去微造句」自然引导 |
| **辨音与语流** | `phonetics` | 保留 14 组辨音 + 8 条音节重音，**新增挂载清洗后的 `L1.1`（3 张卡：连读失爆、弱读重音、`-s/-ed` 尾音）** |
| **句子骨架与长难句** | `sentences100` | **新增顶部「英语句子骨架 9 讲（L1.4–L2.6，共 27 卡）」递进微课条/展开播放器**，每讲直连对应难度的 100 句长难句实操 & 微造句分组 |
| **✍️ 核心微造句** | `builder` | **新增「60 句核心骨架汉译英主动拼装」**，补齐输入 → 理解 → 输出三步闭环 |

### 1.3 数据与清洗规格

#### A. 清洗激活 `foundationGrammarGuides`（既有资产低成本升级）
- **保留与映射**（在 `web/public/packs/v8/ielts_guides.json` 及生成脚本中处理）：
  - `L1.1`（3 卡）→ 标注 `placement: 'phonetics'`，挂载到 `PhoneticsClinicPanel.tsx`。
  - `L1.4 ~ L2.6`（9 讲 × 3 卡 = 27 卡）→ 标注 `placement: 'syntax_spine'`，按由浅入深编排为 1–9 讲：
    - 第 1–3 讲（基础地基）：`L1.4` 五大基本句型抓真谓语、`L1.5` 剥离介词短语挂件、`L1.6` 三大核心时态
    - 第 4–9 讲（长句组装）：`L2.1` 定语从句、`L2.2` 名词性/同位语从句、`L2.3` 让步对比、`L2.4` `-ing/-ed` 分词、`L2.5` 被动与形式主语、`L2.6` 多层复合句拆解
  - `L1.2`（切音节）、`L1.3`（前后缀）与现有 `PhoneticsClinicPanel` / `RootsWorkshopView` 重复，从 `foundationGrammarGuides` 移除以瘦身 JSON。
- **去应试化清洗**：将 30 张保留卡片中残留的“剑桥阅读密码 / 大作文万能开场白 / 考场猜词”等 V7 应试腔改为通用实用英语表述（保留原 `visualExample` 彩色成分高亮、`audioCompare` 对比朗读与 `quickCheck` 小测）。
- **状态记录**：完成一讲的 3 张卡（含完成 `quickCheck`）后，写入 `atomProgress`（`atomId: 'atom:clinic:spine_l1_4'` 等，`domain: 'clinic'`，`status: 'mastered'`）。

#### B. 新增数据包：`web/public/packs/v8/sentence_builder.json`（60 句）
- **体量与分组**：**6 组 × 10 句 = 60 句**，每组同时对应高频成人中式直译痛点与上述句子骨架：
  1. `sb_core_verbs`：核心动词 + 介词铁搭（如 `depend on`, `prevent...from`, `lead to`, `deal with`, `focus on`）
  2. `sb_tense_voice`：核心时态与自然被动（一般过去 vs 现在完成、状态被动、`used to / tend to`）
  3. `sb_clauses_mod`：定语从句与后置修饰（告别“很长的定语放前面”的中式语序）
  4. `sb_contrast_logic`：让步、因果与对比骨架（`Although/While...`, `Despite...`, `instead of`, `not only...but also`）
  5. `sb_it_patterns`：实用高频句式（`It is worth doing`, `It takes...to`, `The reason why...is that`, `end up doing`）
  6. `sb_workplace_daily`：职场与现代生活高频沟通句（委婉建议、解释原因、权衡利弊、汇报进展）
- **Zod Schema**（追加至 `web/src/types/v8.ts`）：
  ```ts
  SentenceBuilderItemSchema = {
    itemId: string;           // e.g. "sb_core_verbs_01"
    groupId: string;          // 6 组 ID 之一
    linkedSpineId?: string;   // 关联 L1.4..L2.6（可双向跳转）
    topicTag: UnifiedTopicTag;// 严守统一 9 值
    level: 'A2' | 'B1' | 'B2';
    scene: string;            // 简短语境标签，如"职场邮件 · 说明依赖条件"
    zhPrompt: string;         // 唯一默认可见的中文意图
    keySkeleton: string;      // 核心考察骨架，如 "depend on"（仅提交后或点提示可见）
    hintKeywords: string[];   // 2-3 个提示词（默认隐藏，防透题）
    requiredPatterns: string[]; // 用于本地规则匹配的关键词/词干正则组（支持同义变形）
    naturalRef: string;       // 地道日常自然版参考句（默认隐藏）
    formalRef: string;        // 书面/正式版参考句（默认隐藏）
    pitfallTip: string;       // 一句话指出常见中式直译坑（提交后展示）
    source: SourceMetaSchema; // origin: "self_generated", license: "CC BY-SA 4.0"
  }
  ```

### 1.4 交互与本地校验规格（`SentenceBuilderView.tsx`）
1. **严格防透题**：默认只显示 `scene` + `zhPrompt` + 输入框（支持实体键盘与 iPad 软键盘偏好）；提供**可选折叠按钮**「💡 提示核心词（默认隐藏）」，切题自动收起并清空输入。
2. **纯本地轻量校验（零 LLM 依赖）**：提交后对照 `requiredPatterns` 检查核心骨架是否命中（不搞死板逐字全等判错！），给出三档反馈：`核心骨架命中` / `部分接近（对照参考句微调）` / `建议复盘核心结构`；同时并排展示「日常自然版」与「正式书面版」（均带发音按钮 + 词点查）以及 `pitfallTip`。
3. **FSRS 闭环 + 按需轻助教**：提交后提供「+ 收录该句型到复习本」（写入 `fsrsCards`，`cardType: 'sentence'`，`prompt: zhPrompt`，`answers: [naturalRef, formalRef]`）以及**仅在提交后可见**的 `ContextualTutorDrawer`（供用户追问“我写的句子哪里不地道”）。
4. **学习记录**：完成整组或单题提交写入 `itemProgress`（`module: 'sentence_builder'`）并累计 `dailyActivity`。

### 1.5 V8.3a 验收标准
- `ielts_guides.json` 清洗后保留 30 张卡（`L1.1` 3 卡 + `L1.4–L2.6` 27 卡），前端全部可交互渲染，零旧考场违和措辞；
- `sentence_builder.json` 含 60 句且通过 `scripts/lint_content.py` 新增校验规则（防重复、9 值 `topicTag`、非空双版参考、`requiredPatterns` 必须能匹配 `naturalRef` 或 `formalRef` 自身！）；
- 补齐本地校验函数与新组件单元测试；4 条强制验证命令全部绿灯。

---

## 2. V8.3b（执行会话 2）：Tab 3 多层次多体裁精读库 + BYOC 音视频字幕升级

### 2.1 问题诊断
- Tab 3「真实语境输入」中《走遍美国》仅覆盖 90 年代日常美式家庭对话（单一体裁、单一难度）；`BYOC` 引擎强大但存在严重冷启动摩擦（默认示例文仅 1 篇 C1 论文风文本，用户须自行去外网找文章）。
- 用户有精听 TED / 播客 / 演讲的真实高阶需求，但受版权协议（`CC BY-NC-ND`）限制绝不能硬编码内置，需要通过“合法内置多体裁矩阵 + 工具端支持拖入本地音频字幕”两条腿解决。

### 2.2 Tab 3 (`#/foundation/immersion`) 信息架构调整
严格保持现有 3 个平级子胶囊，将第 2 项从 `✨ 导入自己的文章` 升级为 **`✨ 精选精读库与自由导入`**（路由 `sub=byoc` 100% 兼容）：
- 顶部提供极简双视图切换：
  1. **`📚 精选分级精读库（16 篇）`**（默认首屏，消除冷启动空窗！）
  2. **`📋 自由导入（粘贴文章 / 拖入本地音频与字幕）`**（完整保留原 BYOC 粘贴与听写能力，新增本地音频+字幕联动）

### 2.3 内置 16 篇「4 体裁 × 4 难度」合规精读库规格

数据包：`web/public/packs/v8/immersion_library.json`（预计原始体积 < 120 KB）；音频：`web/public/audio/v8/immersion/<articleId>.mp3`（单篇 1.5–3 分钟，64kbps，按需 `fetch` 懒加载）。

| 体裁 (`genre`) | 覆盖难度（各 1 篇，共 4 篇） | 合法开放版权来源规范（强制 `source` 溯源） |
| :--- | :--- | :--- |
| **`workplace_life`**<br>现代职场与实用生活 | A2 / B1 / B2 / C1 | `Public Domain`（美国 NIH / 实用生活健康指南改编）+ `self_generated`（现代职场协作、沟通、决策、习惯短文，`CC BY-SA 4.0`） |
| **`science_society`**<br>科技、心理与社会观察 | A2 / B1 / B2 / C1 | `VOA Learning English (Public Domain)` / `Simple English Wikipedia (CC BY-SA 4.0)` / `OpenStax 开源教材节选 (CC BY 4.0)` / `Global Voices (CC BY 3.0)` |
| **`speeches_opinion`**<br>经典演讲与深度观点（合法平替 TED） | A2 / B1 / B2 / C1 | A2/B1：`self_generated` 现代 2 分钟结构化观点短讲；B2/C1：`Public Domain` 经典名篇核心段（如 JFK 1962 登月演说核心段、FDR / 富兰克林 / 罗素公有领域核心段） |
| **`stories_essays`**<br>经典短篇与人文随笔 | A2 / B1 / B2 / C1 | `Project Gutenberg (Public Domain)` 名家短篇节选（如欧·亨利、王尔德、杰克·伦敦；A2/B1 为控词精简改写并注明 `adapted_from`，B2/C1 保留原味节选） |

- **单篇内容红线**：
  - 词数严格控在 **180–420 词**（对应 15–20 分钟完整精读+听写闭环，绝不塞 15 分钟超长全文）；
  - 每篇必须包含：`articleId`、`title`、`zhTitle`、`genre`、`cefr`（`A2|B1|B2|C1`）、`topicTag`（统一 9 值）、`wordCount`、`estimatedMinutes`、`summaryZh`（一句话中文导语，不剧透细节）、`text`（完整分段英文）、`audioUrl`（相对路径 `audio/v8/immersion/<articleId>.mp3`）、`synthesisLabel: '合成语音（Kokoro）'`、`cues?: Array<{ idx, startSec, endSec, text }>`（句级时间戳，用于点句跳播）、`source: { origin, license, attribution, url? }`；
  - 同步在 `web/src/features/settings/SystemGuideAboutPanel.tsx`（原关于页）底部「开源数据与组件鸣谢」中补录新增上游来源（如 OpenStax / Project Gutenberg / Global Voices）。

### 2.4 个人 `i+1` 覆盖率雷达（复用 `byocEngine.ts`）
- 书库页顶部提供二维轻筛选：**难度（全部 / A2 / B1 / B2 / C1）** + **体裁（全部 / 4 大体裁）**，并根据 `profile.targetLevel` 默认高亮推荐难度（`rehab_55` → A2/B1、`ielts_65_70` → B1/B2、`mastery_75_plus` → B2/C1）。
- 利用 `web/src/engine/byocEngine.ts` 既有的词汇覆盖率逻辑（结合用户 `vocabScreening(known)` + `fsrsCards` 掌握状态），在每张文章卡上实时计算并展示匹配徽章：
  - `92%–97% 熟悉 · 最佳精读区 (i+1)`（翠绿高亮）
  - `≥98% 熟悉 · 适合盲听流利度`（蓝灰）
  - `<92% 熟悉 · 生词较多，挑战级`（琥珀）
- 点击任意文章卡片 → 一键载入现有 `ByocStudioView` 工作台（生词标色 + 离线点词入 FSRS 护照 + 句级音频播放 + Dictogloss 听写重建），读完可标记「已精读」（写入 `itemProgress`，`module: 'immersion_library'`）。

### 2.5 音频合成与 BYOC 本地音频/字幕联动
1. **Kokoro-82M 离线音频脚本**：新增轻量脚本（复用 `scripts/resources/quality/audio_qc_and_select.py` 的 Kokoro-82M 音色配置，不同体裁选用匹配英/美男女主播声线），逐句合成并拼接为单篇 64kbps MP3 + 自动产出精确句级 `cues` 时间戳写入 `immersion_library.json`，跑一遍本地 Whisper 抽检确保 WER ≤ 5%。当本地音频不可用或离线未缓存时，前端播放条自动无缝降级到系统 TTS（不报错）。
2. **BYOC 拖入本地音频 + 字幕联动（合规承接 TED / 播客 / 美剧）**：
   - 在 `ByocStudioView` 的「自由导入」区新增可选区：「🎧 挂载本地音频（MP3/M4A/WAV）与字幕（.vtt/.srt）」；
   - 音频严格使用浏览器内存 `URL.createObjectURL(file)` 播放（**绝不上传、绝不将大音频写入 IndexedDB**，组件卸载或更换文件时必须调用 `URL.revokeObjectURL` 防内存泄漏）；
   - 在 `byocEngine.ts` 新增纯函数 `parseSubtitleCues(raw)` 解析 WebVTT / SRT 时间轴，实现**点击任意字幕句自动 seek 播放 + 单句循环 + 0.75x / 1.0x / 1.25x 调速 + 同步点词查词入复习本**（不影响现有纯文本 `cleanByocRawText` 逻辑）。

### 2.6 V8.3b 验收标准
- `web/public/packs/v8/immersion_library.json` 含 16 篇 4×4 完整矩阵，每篇均通过 `lint_content.py` 新增规则（词数 150–480、合法 `license` 白名单、严禁 `ND/NC` 协议、9 值 `topicTag`、100% 附带有效 `cues` 与 `source`）；
- `web/public/audio/v8/immersion/` 16 个 MP3 全部存在、单篇 ≤ 2 MB，且确认**未被 Workbox precache 收录**（验证 `dist/sw.js` 预缓存清单不含 `/audio/`）；
- `parseSubtitleCues` 与 `i+1` 覆盖率分级函数具备单元测试；
- 4 条仓库强制验证命令全部绿灯：
  - `python3 scripts/lint_content.py`
  - `python3 -m unittest scripts/resources/quality/test_quality_system.py`
  - `(cd web && npm run typecheck && npm run build && npm test)`
  - `python3 scripts/check_bundle_budget.py`
