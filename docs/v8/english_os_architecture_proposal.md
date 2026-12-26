# V8 架构设计定稿：英语底座 × 雅思实战（Clean Break 方案）

> **文档状态**：V8.0 冻结定稿（Frozen — 已完成两轮红队三视角审查并补齐全部 P1/P2 缺口，可直接进入 V8.0 工程实施）
> **替代版本**：取代 `v7.7.2` 的 60 课线性六阶体系与 `IeltsPilotDB_V7`
> **日期**：2026-12-26
> **核心前提（已对齐拍板）**：
> 1. **核心人群基线**：面向所有水平，**核心起点为高中/大学底子生锈、活跃词汇退化至 ~1,500 词（CEFR A2 边缘）的在职成年学习者**，目标指向雅思 6.5~7.5+ 及考后终身实用英语（中高阶学习者经 4D CAT 定级直通免修，不强迫刷基础）。
> 2. **零历史包袱（Clean Break）**：当前无存量用户数据迁移负担，直接启用全新 **`IeltsPilotDB_V8` + `schemaVersion: 8`**，一次性拆除老 60 课 4 步硬壳、3★ 归因锁、阶段 70% 解锁链及旧版过时规则，不保留过渡期双体系并存。
> 3. **克制的单向解耦**：坚持 **「L2 英语基础不反向依赖雅思」** 的数据洁净度，但**砍掉 `LearningTrack` 多考试插件协议、顶栏目标切换器、`general_immersion` 假舱与托福/PTE/职场舱画饼**，聚焦打透「英语基础 × 雅思实战 × BYOC 终身吸收」。
> 4. **工程红线继承**：严格遵守 [`docs/DEVELOPMENT_GUARDRAILS.md`](../DEVELOPMENT_GUARDRAILS.md)（离线优先 PWA、零强制付费 API、4+1 固定导航、防透题、零民间词源、新内容走 `scripts/resources/quality/pipeline.py`、包体预算与 CI 构建链一致）。

---

## 目录

1. [现状审计与核心诊断（基于 v7.7.2 实测数据）](#1-现状审计与核心诊断基于-v772-实测数据)
2. [产品定位、教研原则与双轨解耦架构](#2-产品定位教研原则与双轨解耦架构)
3. [顶层信息架构（IA）与极简交互规范](#3-顶层信息架构ia与极简交互规范)
4. [L2「英语基础」体系设计（三大动作型子页）](#4-l2英语基础体系设计三大动作型子页)
5. [L3「雅思实战」提纯与核心短板补强](#5-l3雅思实战提纯与核心短板补强)
6. [L1「个人语言内核」：DB_V8、FSRS 隔离、高信噪比回流与调度](#6-l1个人语言内核db_v8fsrs-隔离高信噪比回流与调度)
7. [现有 v7.7.2 资产重排与废弃清理清单](#7-现有-v772-资产重排与废弃清理清单)
8. [工程护栏、版权红线、质量管线与已知技术债修复](#8-工程护栏版权红线质量管线与已知技术债修复)
9. [3 期务实 MVP 演进路线图（V8.0 → V8.2）](#9-3-期务实-mvp-演进路线图v80--v82)
10. [架构决策记录（ADR — 全部定案）](#10-架构决策记录adr--全部定案)

---

## 1. 现状审计与核心诊断（基于 v7.7.2 实测数据）

IELTS Pilot `v7.7.2` 具备优秀的离线工程底座（Dexie、`ts-fsrs`、Harper 本地语法引擎、Kokoro-82M/TTS 离线语音、4D CEFR CAT 定级、写作 Dictogloss + v1→v2 改写闭环、`speakingMetrics`、FAUSA《走遍美国》剧场及自动质量管线），但教研与信息组织存在 **5 个实测硬伤**：

1. **核心词库严重倒挂（最高痛点）**：`web/public/packs/reading_vocab_core.json`（2,953 词）将 **B2+/C1 级的 NAWL 放成了 Unit 01~09（957 词：聚焦 522 + 扩展 435）**，却把 **NGSL A2（739 词）与 B1（857 词）共 1,596 词埋在 Unit 10~24**。活跃词汇 ~1,500 词的成年人打开第一单元直接撞墙。
2. **60 课大一统模具导致“广而不深”**：6 阶 60 课全部硬套 `3 板书 + 7~8 词 + 1 短文 + 5~7 题` 模板，底层语言能力被压成科普，而应试课被迫塞满凑数题。
3. **教与练严重错位**：全库 358 道随堂题中，`dual_mode_sentence_builder`（102 题）、`paraphrase_reflex`（50 题）、`svo_spotter`（30 题）占过半；`L1.3`（词根词缀课）0 道构词专属题，`L3.6`（Heading）仅 1 道主旨题，`L6.1~L6.4` 口语课内大量填充拼句题。
4. **阅读长度与口语训练量严重偏薄**：Stage 3 阅读微短文平均仅 **173.8 词**，专项阅读库仅 **32 题**；口语仅占 4 课，缺少高密度开口复述闭环。
5. **已有高质量机械标签未激活**：`starter_public.json` 的 672 条听力词已标注 11 类高价值机械标签（`double_consonant: 121`, `numbers: 103`, `ei_ie: 99`, `silent_letter: 94`, `plural: 83`, `days_months: 77`, `ance_ence: 70`, `letter_spelling: 69`, `able_ible: 57`, `dates: 41`, `currency_time: 39`），但前端仅按 10 个场景分章，未透出为基础拼写/辨音红线单元。

---

## 2. 产品定位、教研原则与双轨解耦架构

### 2.1 产品定位
> **面向在职成年人的离线英语复健与雅思实战工作台**：
> 以 **「英语基础（词汇复健 + 听辨句法诊所 + 真实语境输入）」** 打通可持续复用的语言能力，以 **「雅思实战（四科提纯工坊 + 限时拉练 + 错因体检）」** 实现分数转化，并在考后通过 **BYOC 个人语料吸收台** 延续终身英语学习。

### 2.2 核心教研铁律（严防“语法百科全书陷阱”）
1. **Nation's Four Strands（四股均衡原则）**：
   - **孤立语言规则/构词/纠错训练总占比严格 ≤ 25%**；
   - **真实可理解听读输入 + 真实写作/口语输出 + 流畅度训练 ≥ 75%**。
   - 坚决砍掉对 ~1,500 词成年人 ROI 极低的启蒙零部件模块：**70 音图自然拼读（`phonics_decode`）、独立重音点选（`stress_tap`）、独立 20 空间介词画图题（`preposition_scene`）、独立不规则动词 5 音变题（`verb_form_drill`，降级为写作/复习内静态速查表）、独立初级词性/五大句型入门课**。
2. **利用成人「再学习加速效应（Savings Effect）」**：
   - 退化至 ~1,500 词的成年人并非白纸，面对 NGSL A2/B1 词表时可一眼唤醒 40%~60% 的沉睡词汇。用「30 秒快筛唤醒器」过滤已知词，将宝贵的 FSRS 配额集中投入真正遗忘的 600~800 词。
3. **95% 词汇覆盖率坡度铁律**：
   - 任何输入材料若生词率 > 10% 必导致认知崩溃。必须严守阶梯坡度：
     - **阅读**：`180~250 词短文热身`（复健期）→ `450 词中篇双题型` → `800 词真题级全篇限时`；
     - **听力**：`微语境单句 + 672 词机械红线` → `FAUSA 情景对话 / 雅思 Part 1~2` → `雅思 Part 3~4 学术独白`。
4. **动词与介词归位真实语境**：
   - 介词搭配并入「词汇阶梯 · 词伙」；介词短语括号剥离并入「百句长难句树」；动词核心（时态/被动/双谓语/非谓语）融入「句法诊所 + 长难句树 + 写作改写」。

### 2.3 三层克制架构（保留数据解耦，砍掉平台化壳子）

```text
┌─────────────────────────────────────────────────────────────────────────┐
│  L3 · 雅思实战（IELTS Arena — 检验与分数转化）                            │
│  · 4D CAT 定级 & 模考登记 · 四科极简考法卡 · 听力/阅读/写作/口语实战工坊  │
└───────────────────────────────▲────────────────────│────────────────────┘
                   共享底座资产 │                    │ 高置信客观错因回流
                                │                    ▼ (白名单 + 7天冷却)
┌───────────────────────────────│─────────────────────────────────────────┐
│  L2 · 英语基础（Universal Core — 数据不反向依赖雅思，三大动作型子页）     │
│  ┌────────────────────┐ ┌──────────────────────┐ ┌───────────────────┐  │
│  │ 1. 词汇阶梯         │ │ 2. 听辨与句法诊所     │ │ 3. 真实语境输入    │  │
│  │ · 30秒快筛唤醒器    │ │ (严控 ~15~20 微单元)  │ │ · FAUSA 走遍美国   │  │
│  │ · NGSL→NAWL三阶主线 │ │ · 672词11机械红线    │ │ · 个人书签库       │  │
│  │ · 336同义+304词伙   │ │ · 12~15组最小对立音   │ │ · BYOC 个人语料台  │  │
│  │ · 40~50族词根挂件   │ │ · 百句6级剥壳树      │ │   (Phase 3)       │  │
│  │                    │ │ · 5张中式输出排雷卡   │ │                   │  │
│  └────────────────────┘ └──────────────────────┘ └───────────────────┘  │
└───────────────────────────────────────▲─────────────────────────────────┘
                                        │ 统一读写本地数据
┌───────────────────────────────────────▼─────────────────────────────────┐
│  L1 · 个人语言内核（IeltsPilotDB_V8 — 纯本地离线，4 模块拆分）            │
│  · schema.ts / fsrsStore.ts / atomStore.ts / backupV8.ts (schemaV8)    │
│  · FSRS 命名空间严格隔离 · mistakeLedger(*atomIds) 实时算衰减            │
│  · localPlannerL0（最小有效块 ≥15m，30m档跨天轮换防碎片化）               │
│  · 公共引擎（离线音频/TTS · Harper · 全站查词+轻词根索引 · 受控微助教）  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. 顶层信息架构（IA）与极简交互规范

### 3.1 固定 4+1 一级导航（永不动态改名或隐藏）

| 一级入口 | 路由 | 核心职责 | 内部子页 |
|---|---|---|---|
| **今天** | `#/today` | 唯一每日执行航行台 | 今日计划清单（最小有效块 ≥15m）+ 目标快捷入口 + 1 条非侵入补漏位 |
| **英语基础** | `#/foundation` | 通用英语复健与底座（全量选词与学习“进水口”） | **严格 3 个动作型子页**：`词汇阶梯`（唯一全量词表浏览/快筛/词根/同义/词伙）｜ `听辨与句法诊所` ｜ `真实语境输入` |
| **雅思实战** | `#/ielts` | 四科考法、限时拉练与体检 | `体检与概览`（4D CAT / 算分指南 / 模考）｜ `听力` ｜ `阅读` ｜ `写作` ｜ `口语` |
| **我的档案** | `#/me` | 个人资产中心（已入库卡片“蓄水池”） | `能力总览`（含 V8.1 英语时光机裸测快照对比 & V8.2 右上角月度成长复盘存图卡，不单开 Tab）｜ `复习牌组`（仅管已入库 FSRS 卡片的到期复习、主题筛选与掌握度检索，不再重复挂未加入总词库）｜ `错题诊断` |
| **系统设置** | `#/settings` | 偏好与数据主权 | 学习目标与时长 / 离线音频 / 同步与备份（V8）/ BYOK AI 教练 / 关于 |

> **极简路由策略（Clean Break）**：全面启用 `#/today`、`#/foundation/:tab`、`#/ielts/:skill`、`#/me/:section`、`#/settings/:tab` 以及全屏练习路由 `#/practice/:module`、`#/clinic/:atomId`，**不背负 V7 旧 hash 兼容表与重定向历史包袱**。

### 3.2 全局单一目标选择器（降低心智负担）
砍掉原方案的“4 档模式 × 多模块 Lv1/Lv2/Lv3 自助菜单”，收敛为**设置/首日引导里只选 1 次**：
- **目标档位（3 选 1）**：
  1. `rehab_55`（复健实用 · 对应 ~5.5）：聚焦词汇复健层（1,500→3,000）+ 基础红线 + FAUSA/短文；
  2. `ielts_65_70`（雅思通关 · 6.5~7.0，默认）：覆盖复健层 + 核心层（→5,000 词）+ 诊所核心项 + 四科全题型实战；
  3. `mastery_75_plus`（高分精通 · 7.5+ / 原版自由）：全三阶词汇 + 800 词阅读限时 + 写作高阶改写 + BYOC。
- **独立开关**：`暂不备考 / 纯英语模式`（boolean）：开启后**仅隐藏考试倒计时并把「今天」排课权重切至基础与真实语境**；顶栏 `雅思实战` 原地不动、随时可点。

### 3.3 4D CAT 定级直连底座 & 去劝退进度展示
- **CAT 定级结果直通免修**：用户完成 4D CAT 定级后，系统直接将已达标的「听辨与句法诊所」微单元与低阶词组标记为 `exempt_by_cat`（支持手动点开重练，但不占用「今天」主线）。
- **禁止展示劝退分母**：前端绝不渲染 `已学 0 / 2,953` 类大数字，一律展示**当前所在阶段小组进度**（如「复健层 · 第 1 组 18 / 50 词」）或本周完成数。

### 3.4 首日极简体验流程（替代原 `LiteFirstLessonPlayer`，总时长 ≤ 8 分钟）
Clean Break 拆除 `stage_1.json` 与 `LiteFirstLessonPlayer` 后，新用户首日流程收敛为独立无课程依赖的 4 步轻闭环：
1. **30 秒目标设定**：选择全局单一目标档位（`rehab_55 / ielts_65_70 / mastery_75_plus`）+ 是否开启纯英语模式 + 每日可用时长（15/30/60/90 分钟）；
2. **3 分钟 4D CAT 定级（可选跳过）**：直接读取 `v8/cat_placement.json`（48 题）完成四维定位并自动标注已达标诊所项为 `exempt_by_cat`；
3. **3~4 分钟“第一次成功”微体验**：复健/通关档体验 **10 词快筛唤醒 + 1 个 3 分钟诊所微练**（经 CAT 免修直通的高阶用户改为直入 1 篇短文定位热身）；
4. **落地 `#/today`**：展示明日复健/备考预告与 `.ics` 日历提醒导出，标记 `onboardingStage === 'done'`（首日完成前仍严守不弹出安装横幅与备份提醒）。

---

## 4. L2「英语基础」体系设计（三大动作型子页）

### 4.1 子页一：`词汇阶梯`（全站唯一选词“进水口” · 最高 ROI 改造）

> **边界铁律（进水口 vs 蓄水池）**：原 `FsrsView` 内臃肿的“全部词目录浏览器”彻底迁入本页。`词汇阶梯` 是全站浏览未加入词表、执行快筛唤醒、浏览同义/词伙与词根的**唯一入口**；`我的档案 → 复习牌组` 仅聚焦已入库 FSRS 卡片的复习与掌握度盘点，二者零重叠。

#### A. 重排 `reading_vocab_core.json` 唯一三阶主线
修正现有 NAWL 倒挂，按真实词频与成人复健路径重排 2,953 词并串联现有词伙与同义对：

| 阶梯层 | 词汇量目标 | 收录内容（精准复用现有资产） | 对应目标刻度 |
|---|---|---|---|
| **第 1 阶 · 复健层** | 1,500 → 3,000 词 | **NGSL A2（739 词）+ NGSL B1（857 词）= 1,596 词**（原 Unit 10~24 提前至 Unit 01~15） | `rehab_55` 达标线 |
| **第 2 阶 · 核心层** | 3,000 → 5,000 词 | **NGSL B2（400 词）+ NAWL 学术聚焦（522 词）= 922 词** ＋ **336 英英同义对** ＋ **304 学术词伙（含核心介词搭配）** | `ielts_65_70` 达标线 |
| **第 3 阶 · 高阶层** | 5,000+ 词 | **NAWL 学术扩展（435 词）** ＋ **易混形近学术词辨析**（如 `affect/effect`, `economic/economical`）＋ **BYOC 个人生词** | `mastery_75_plus` 达标线 |

#### B. 复健层专属：「30 秒快速筛词唤醒器」（含防面熟幻觉护栏）
- **交互机制**：在复健层（NGSL A2/B1）每组 30~50 词支持进入快筛模式——仅展示英文词 + 音标 + 一键发音（中文默认遮挡，防透题），底部双大键 / 键盘左右键快速判定：
  - **`秒认 (Known)`**：直接标记为 `screened_known`（初筛跳过），**不进入今日 FSRS 队列**，不浪费复习配额；
  - **`忘了 / 模糊 (Forgot)`**：展示中文与例句确认后，精准压入 FSRS 复健队列集中唤醒。
- **防成人“面熟幻觉（False Familiarity）”护栏**：
  1. 点击 `Known` 切到下一词的同时，底部轻提示条**自动闪现上一词 1 秒简明中文释义 + 一键「记错了，撤回入库」（快捷键 `Z`）**——既保住 ~1.5 秒/词的流畅节奏，又能即时抓出形近/记串意词（如 `adapt/adopt`、`confirm/conform`）；
  2. **统计口径严格隔离**：`screened_known`（初筛跳过）与 FSRS `mastered`（经间隔提取真正稳定掌握）在进度条和能力总览中**分开计数展示**，绝不混算虚高掌握率。
- **教研收益**：1,500 词成年人 10 分钟即可筛完 200~300 词，把真正的遗忘缺口（通常 600~800 词）精准捞出，快速跨过 A2→B1 门槛。

#### C. 词根降格为「40~50 族透明高频辅助挂件」
- **严格克制规模**：定死 **40~50 个语义最透明、雅思学术构词力最强的拉丁/希腊词根家族**（如 `spect`, `duct`, `port`, `struct`, `tract`, `rupt`, `ject`, `vers/vert`, `scrib/script`, `vis/vid`, `fer`, `mit/miss`, `ven/vent`, `press`, `form`, `dict`, `aud`, `bio`, `geo`, `chron`, `log`, `graph`, `gen`, `grad/gress`, `cred`, `flu`, `plic`, `pend`, `tend`, `voc`, `solv` 等），**覆盖 ~500~700 高频学术词**，绝不扩到 100/150 族（规避高语义漂移区），绝不追求 8,289 全词典覆盖。
- **产品定位**：作为词汇阶梯内的轻量辅助入口（「核心构词速览与拆词微练」）+ **两处无处不在的顺手脚手架**：
  1. **全站划词查词卡（`GlobalWordLookupLayer.tsx`）**：点击任意命中的词，直接显示构词拆解 + 2~4 个常见同根词；
  2. **FSRS 词卡背面**：**仅在翻面后（`flipped === true`）** 显示词根公式与同根词（正面严格隐藏，遵守防透题铁律）。
- **包体拆分（防查词层拖慢首屏）**：
  - `web/public/packs/v8/root_lookup_index.json`（目标 **≤ 30 KB raw**）：仅存 `word -> { rootId, formula, siblings[] }` 轻索引，供全站查词与词卡背面秒载；
  - `web/public/packs/v8/roots_drills.json`：存 40~50 族完整图解、例句与拆词/猜义微练，仅打开词根工坊时按需懒加载。

#### D. 统一主题标签、4 色语义色标与多语境“单词护照”
- **统一主题标签（`topicTag`）**：V8.0 重打包数据时，为词伙、听力场景、写作与口语母题统一对齐 **8~10 个高频 `topicTag` 枚举**（如环境、教育、科技、健康、工作经济、城市住房、交通旅行、社会文化等）；V8.1 在「词汇阶梯」与「复习牌组」支持按主题筛选，横向串联输入积累与写作/口语输出。
- **全站 4 色语义色标**：确立统一的 4 色视觉编码（**核心词 / 固定搭配 / 实用句型 / 长难句拆解**），贯穿词表、诊所、阅读与复习牌组。
- **多语境“单词护照”与可选造句**：V8.0 在 `FsrsCardRecord.snapshot` 预留 `encounters`（最近 5 条真实偶遇出处）与 `mySentence`；V8.2 落地跨模块查词/加词命中已有词卡时自动追加偶遇语境（翻面后展示，严守防透题），并在牌组详情/翻面支持可选「顺手造一句」+ 一键触发本地 Harper 语法检查。

### 4.2 子页二：`听辨与句法诊所`（总规模严控 ~15~20 个高杠杆微单元）

不做语法百科全书，只保留对在职成年人提分杠杆最高的 **3 组实战诊所**：

1. **听辨与拼写红线诊所（激活已有 672 词 + 补齐最小对立音）**
   - **拼写与符号红线（V8.0 零新增内容直接激活）**：把 `starter_public.json` 已有 11 类机械标签收束为 **6 个高命中红线微单元**：
     - 数字与金额时间（`numbers` 103 + `currency_time` 39）
     - 日期与星期月份（`dates` 41 + `days_months` 77）
     - 字母拼读与地址邮编（`letter_spelling` 69）
     - 复数尾音与单复数陷阱（`plural` 83）
     - 高频双写与词尾变形（`double_consonant` 121，**明确区分拉丁前缀同化双写如 `accommodation` vs CVC 1-1-1 词尾双写如 `stopped/referred`**）
     - 哑音字母与高频易错后缀（`silent_letter` 94 + `ei_ie` 99 + `ance_ence` 70 + `able_ible` 57）
   - **辨音微练（V8.2 补齐）**：**12~15 组最小对立音**（`/i:/ vs /ɪ/`、`/æ/ vs /e/`、`/θ/ vs /s/`、`/v/ vs /w/`、`-teen vs -ty` 等，直接复用现有 `minimal_pair` 题型）+ **4 条音节与重音速查律**（静态速查 + 朗读对比，不做冗余独立点选题）。

2. **长难句剥壳树（`sentences_100` 6 级实战）**
   - 直接以现有的 [sentences_100.json](file:///Users/xudehui/code/IELTS/web/public/packs/v6/sentences_100.json)（100 句，已按 6 大句法分类）为主轴，融合原 Stage 1~2 精华语法图解：
     1. 简单句主干与介词短语括号剥离（15 句）
     2. 定语从句与同位语（18 句）
     3. 让步转折与条件对比（9 句）
     4. 非谓语分词浓缩结构（12 句）
     5. 被动语态与学术论证（22 句）
     6. 倒装强调与多重嵌套（24 句）
   - 每句支持「划主干/剥介词括号 → 遮原句汉译英回译」，在真实学术长句里一次练透介词修饰、动词主干与复合句法；**仅在拆解结果揭晓后**按需展示 `ContextualTutorDrawer` 局部微助教入口。

3. **中式输出排雷急救箱（严控仅 5 张高价值诊所卡）**
   专治 1,500 词成年人写作/口语最高频的 5 类致命硬伤（每张卡 1 屏规则 + 6~8 道改错/选正题）：
   - 卡 1：**动词时态与被动语态**（含高频不规则动词静态速查表抽屉，不单开音变刷题）
   - 卡 2：**双谓语与及物/不及物红线**（专治 `I am agree`、`was happened`、`There have...`）
   - 卡 3：**冠词与不可数名词红线**（专治单数裸奔、`equipments / advices / informations`）
   - 卡 4：**英文标点铁律**（专治中文逗号拼接完整句 Comma Splice、分号/冒号/连字符）
   - 卡 5：**语篇逻辑与态度限定信号词**（转折/让步重心 + `merely / exclusively / arguably` 等极性词，通吃阅读 T/F/NG、听力 Part 3 与写作 CC）

#### `AtomUnitPlayer` 闭环强制规范（防“刷完即忘”与受控微助教边界）
所有诊所微单元使用轻量 3 步 `AtomUnitPlayer`（5~10 分钟）：
1. **1 屏核心图解**（反例 ❌ vs 正例 ✅ + 发音；支持展开 `ContextualTutorDrawer` 局部微助教）；
2. **6~8 道纯靶向练**（初始隐藏全部提示/解析，切题重置，共享 `attemptSeed`，展示 `x / y` 进度；**作答中严禁展示提问入口，仅在答错揭晓后允许呼出 `ContextualTutorDrawer`**）；
3. **结算与 FSRS 沉淀**：除答错词条入库外，**每次完成微单元自动沉淀 1~2 张核心概念/识别巩固卡进入 FSRS（`cardType: 'rule'`）**，确保显性规律进入长期间隔重复。`cardType: 'root' | 'rule'` 在复习时**直接复用现有 `ConceptCardReviewStage`**，严禁另造重复的复习播放器（FSRS 翻面前同样严禁展示助教提问入口）。

> **全站受控上下文微助教铁律（`ContextualTutorDrawer`）**：**不做全局常驻侧边栏聊天机器人**；仅允许在 **4 个理解/事后复盘节点**按需弹出（① 诊所 Step 1 图解卡与答错揭晓后；② 百句长难句拆解揭晓后；③ 雅思阅读/听力交卷看错题解析后；④ V8.2 BYOC 选中长难句拆解）。**任何作答中、盲听中、FSRS 翻面前严禁展示提问入口**。坚持「静态常见卡壳 Q&A 先行 → 1~2 轮有界追问（回答 ≤180 字、严格基于当前上下文、切题即销毁、不存聊天记录）」。

### 4.3 子页三：`真实语境输入`（满足 ≥75% 真实输入占比）
1. **FAUSA《走遍美国》情景剧场**：完整承接现有 `features/fausa`，作为 B1 级真实生活口语/连读精听与跟读核心场；
2. **个人书签库（`BookmarkVaultView`）**：收纳用户外部英文学习资源；
3. **BYOC 个人语料吸收台（Phase 3 / V8.2）**：
   - 用户粘贴任意英文文章、技术文档、论文段落、播客/美剧字幕（纯本地处理，零后端、零版权风险）；
   - 本地结合 `lookup_dict` + `root_lookup_index` + 用户 FSRS 已掌握词，自动标出生词与词根亲戚、标出长句、一键生成 **Dictogloss 挖空复原** 与 **生词入 FSRS**（若命中已有词卡则自动追加至其“单词护照”偶遇记录），实现考后终身英语学习闭环；
   - BYOC 与 AI 复盘面板显式区分 **「原文例句 vs AI 拓展表达」** 视觉标签，避免原生语料与生成内容混淆；选中长难句拆解时可按需呼出 `ContextualTutorDrawer` 局部微助教（节点 ④，严格遵循 1~2 轮有界追问、切题即销毁、不存聊天记录）。

---

## 5. L3「雅思实战」提纯与核心短板补强

一次性拆除原 60 课 4 步大壳，同时**在 V8.0 通过纯数据重打包（零新内容生成）无损保留现有高价值资产**，拆分为 3 个轻量独立包供「雅思实战」直接消费：
- `web/public/packs/v8/cat_placement.json`：无损迁移原 `v6/manifest.json` 的 48 道 4D CAT 定级题；
- `web/public/packs/v8/ielts_guides.json`：无损迁移原 `stageZeroGuide`（雅思算分与田忌赛马指南）+ 从原 180 Slides 中提纯出的四科极简考法卡（1 屏 1 招，按需展开）；
- `web/public/packs/v8/ielts_drills.json`：无损保留原 `stage_3~6.json` 中已过质检的高价值真题型 `scaffoldedDrills`（包括 Stage 4 听力 `map_labelling / mcq_single / mcq_multi / matching / gap_completion`，以及 Stage 3/6 阅读 `matching_headings / multi_question_passage / reading_endurance_sprint` 800 词短冲等），仅剔除原课内凑数拼句和 4 步外壳。

基于上述无损底座，将「雅思实战」彻底提纯为 **「体检与概览 + 四科独立工坊」**：

| 科目 | V8.0 无损保留与重打包的精华资产 | 砍掉的冗余 | V8.1 / V8.2 重点增量补强 |
|---|---|---|---|
| **体检与概览** | 4D CEFR CAT 定级（`v8/cat_placement.json`）+ `stageZeroGuide` 算分指南 + 线下套题模考登记 | 阶段 70% 锁链、3★ 强制归因锁 | CAT 结果直通「英语基础」诊所免修（`exempt_by_cat`）；展示 4 科真实练习量与弱项直达 |
| **听力工坊** | 10 大场景 672 词微语境精听盲打（三档爬坡）+ 从 Stage 2/4 提纯的 Part 1~4 考法卡与已有 `map_labelling / mcq / matching / gap_completion` 真题型互动题 | 原课内凑数的拼句与 `svo_spotter` 题 | **V8.2** 补齐 Part 3 双人学术态度讨论 & Part 4 学术独白连贯语段（区分「考场盲听」与「四步精听复盘」；**盲听/作答中严禁呼出助教，仅交卷看错题解析后开放 `ContextualTutorDrawer`**） |
| **阅读工坊** | 4 大题型族考法卡 + 现有 32 题定位练习 + 原 Stage 3/6 已有的 `matching_headings / multi_question_passage / reading_endurance_sprint` | 删除原 Stage 3 中 12 课凑数的拼句与 `svo_spotter` | **V8.1 核心攻坚**：新写**分级中长篇阅读库**（严守 95% 覆盖率坡度：`180~250 词短文热身` → `450 词中篇双题型` → `800 词真题级全篇 18~20m 限时`），每题支持记录错因标签；**仅在交卷查看错题解析后开放 `ContextualTutorDrawer`（作答中严禁展示）** |
| **写作工坊** | 完整保留原 Stage 5 考法精华 + 14 题写作台 + **Dictogloss 范文复原 + Harper 本地体检 + v1→v2 强制改写闭环** | 去除课内重复拼句 | 在写作改写闭环旁挂接「5 张中式输出排雷卡」被动直达链接（不自动插队次日清单）；**V8.1** 新增**默认折叠（防透题）**的「调出本主题已学个人词伙与同义表达」面板（按统一 `topicTag` 匹配）；后续按需扩充母题库 |
| **口语工坊** | 保留 32 题库 + `speakingMetrics` 音频指标 + 录音回放 + 原 Stage 6 考法卡 | 彻底砍掉原 `L6.1~L6.4` 中的拼句和同义替换凑数题 | **V8.1 核心攻坚**：落地 **Part 1 20 秒限时快答**（关键词提示默认折叠防透题）+ **Part 2 四大母题串题树**（人物/地点/物品/事件）+ **4-3-2 提速复述法**（3 轮递减时长录音对比停顿率与语速）+ **默认折叠**的本主题个人词伙/同义调用面板 |

---

## 6. L1「个人语言内核」：DB_V8、FSRS 隔离、高信噪比回流与调度

### 6.1 Clean Break 数据库设计：`IeltsPilotDB_V8`（模块化拆分）
放弃在 2,110 行的单文件 `web/src/db/db.ts` 上打补丁，直接启用全新数据库 **`IeltsPilotDB_V8`**（首启自动清理旧 `IeltsPilotDB_V7`）+ **`schemaVersion: 8`**，并将数据层拆分为 4 个清晰模块（每文件严控 ≤ 400~500 行）：
- `web/src/db/schema.ts`：Dexie 表定义、索引与初始化清理；
- `web/src/db/fsrsStore.ts`：FSRS 卡片读写、命名空间隔离、到期索引查询、复习结算；
- `web/src/db/atomStore.ts`：`atomProgress` 状态管理、CAT 免修写入、词表快筛状态、高信噪比错因实时聚合；
- `web/src/db/backupV8.ts`：Zod `schemaVersion: z.literal(8)` 导入导出与同步码编解码。

#### 关键表与索引调整
1. **`atomProgress`（新增，无冗余衍生字段）**：
   ```ts
   export interface AtomProgressRecord {
     atomId: string;        // PK: 'atom:clinic:double_consonant' | 'atom:root:spect' | 'atom:syntax:s100_l1'
     domain: 'vocab' | 'clinic' | 'immersion'; // Indexed
     status: 'not_started' | 'in_progress' | 'mastered' | 'exempt_by_cat'; // Indexed
     masteryScore: number;  // 0 ~ 100
     attempts: number;
     lastPracticedAt: number; // Indexed
     cooldownUntil?: number;  // 错因回流完成或主动忽略后的 7 天冷却截止时间戳
   }
   ```
   - **明确删除**原方案中的 `diagnosticWeakWeight` 持久化字段，避免与 `mistakeLedger` 产生双写漂移；薄弱权重统一从 `mistakeLedger` 实时按 7 天指数衰减计算。
2. **`mistakeLedger`（新增 `*atomIds` 多值索引）**：
   - 索引升级为 `'eventId, dayKey, ts, module, itemId, *errorTags, *atomIds, synced'`，支持 O(log n) 精准查询近 14 天各 `atomId` 错题事件。
3. **`vocabScreening`（新增，支撑 30 秒快筛唤醒器）**：
   - 索引 `'itemId, tier, decision, updatedAt'`，记录 `decision: 'known' | 'forgot'`，将秒认的词与 FSRS 活跃复习队列彻底解耦。
4. **`profile`（极简配置）**：
   - `targetLevel: 'rehab_55' | 'ielts_65_70' | 'mastery_75_plus'`
   - `pureEnglishMode: boolean`
   - `dailyMinutes: 15 | 30 | 60 | 90`
5. **废弃表清理与联动校验**：不再新建旧 60 课强耦合的 `lessonProgress` / `lessonAttempts`（原考法卡阅览状态如需要，复用极简 `itemProgress` 前缀 `guide:` 即可）。**注意联动切换**：废弃 `lessonProgress` 后，`App.tsx` 的 7 天未备份角标提醒 `backupOverdue` 须由原先的 `completedLessonSet.size >= 1` 改为基于 `dailyActivity.length >= 1 || totalFsrsCardsCount >= 1` 判定，避免提醒静默失效。

### 6.2 FSRS 卡型命名空间严格隔离与“单词护照”字段预留
现有词库中存在 `port`、`act`、`form`、`sign`、`press`、`part`、`plan` 等既是独立英文单词、又是拉丁词根的重合词形。V8 强制执行 `(cardType, key)` 前缀隔离规范：
- `cardId` 统一前缀：`vocab:<itemId>` ｜ `spell:<itemId>` ｜ `colloc:<itemId>` ｜ `root:<rootId>` ｜ `rule:<atomId>:<ruleIdx>` ｜ `sentence:<sentenceId>`；
- `fsrsCards` 索引改为 `'cardId, [cardType+itemId], cardType, due, state, source'`；
- 全站查词层（`GlobalWordLookupLayer`）与牌组聚合统计严格按 `cardType` 过滤，彻底消除词卡与词根卡撞名或混算；
- **多语境“单词护照”与可选造句字段预留（V8.0 落 Schema，V8.2 落交互）**：在 `FsrsCardRecord.snapshot` 预留轻量字段：
  - `encounters?: Array<{ sourceLabel: string; sentence: string; addedAt: number }>`（上限保留最近 5 条真实偶遇语境，如 NGSL / 阅读长篇 / FAUSA / BYOC；翻面后展示，严守防透题）；
  - `mySentence?: string`（用户可选自造例句，牌组详情/翻面支持「顺手造一句」并一键触发本地 Harper 检查）；
- **复习 UI 复用红线**：`cardType: 'root' | 'rule'` **直接复用现有 `web/src/features/vocab/ConceptCardReviewStage.tsx`**（快问快答/翻面提取），严禁为新卡型另造重复的 FSRS 复习播放器，严格控制 `FsrsView` chunk 体积。

### 6.3 高信噪比错因回流规范（反误报、反打断）
1. **自动回流白名单（仅高置信客观信号）**：
   - 听力盲打/拼写：`plural_omission`、`double_consonant`（区分拉丁前缀同化 vs 词尾 CVC 双写）、`silent_letter`、`numbers/dates/wordlimit`；
   - 阅读定位：`tfng_overinference`、`absolute_modifier`、`subject_reversal`、`reading_anchor_miss` 回流至对应句法/逻辑诊所；**`synonym_paraphrase` 严格仅回流至「词汇阶梯 · 同义替换网（`paraphrase_bank`）」**（绝不强行归因到词根家族，因为 70%+ 阅读同义替换是语义/上下义改写而非同根词）；
   - 诊所自测错误：直接回记对应 `atomId`。
2. **明确排除项（禁止自动插队）**：
   - **禁止把 Harper 泛化的 `lint_kind_pretty()` 错误自动插队进次日「今天」清单**（规避误报与噪声），仅在写作改写面板旁提供被动点击直达对应排雷卡的链接。
3. **触发硬门槛 + 冷却 + 每日上限**：
   - **触发条件**：近 **14 天内**，同一 `atomId` 满足 **(a) 跨 ≥2 个不同 `dayKey` 或 ≥2 个不同 `itemId`**，且 **(b) 7 天指数衰减权重 `Σ exp(-ageDays / 7) ≥ 1.8`**；
   - **冷却期**：用户完成对应诊所补漏或主动点击“暂不需要”后，写入 `cooldownUntil = now + 7 天`，7 天内绝不重复推送；
   - **每日上限**：最多 **1 条（≤5 分钟）**；在 `30 分钟` 轻节奏档位下，仅以非侵入式推荐条展示，不挤占当日唯一主任务块。

### 6.4 每日调度引擎（`localPlannerL0.ts`）：最小有效块防碎片化
遵循 **「每个认知模块最小有效投入 ≥ 15 分钟」** 铁律，彻底杜绝把 30 分钟拆成 `10m + 14m + 6m` 的碎片拼盘：

| 每日时长档位 | 当日排课结构 | 跨天轮换策略（非纯英语模式） |
|---|---|---|
| **15 分钟（极简保活）** | `8m FSRS 复习` + `7m 快筛词 / 1 张诊所微练` | 不硬塞耗时实战 |
| **30 分钟（在职主力档）** | `8~10m FSRS 复习` + **`20m 单一完整任务块`** | **跨天按比例轮换**（例：`rehab_55` 按 4 天基础 : 1 天雅思轻测；`ielts_65_70` 按 2 天基础 : 3 天雅思四科轮换；`pureEnglishMode` 100% 轮换词汇/诊所/FAUSA/BYOC） |
| **60 分钟（标准推进档）** | `15m FSRS 复习` + `20m 英语基础任务` + `25m 雅思实战任务` | 基础与实战同日双推进，错因补漏占基础槽前 5m |
| **90 分钟（冲刺档）** | `15m FSRS 复习` + `15m 错因补漏/精修` + `60m 雅思双科/全真限时实战` | 深度实战为主，严格保证整段计时体验 |

### 6.5 受控上下文微助教（`ContextualTutorDrawer`）与零账单三层降级
沿用并泛化现有 `SlideTutorDrawer` + `askSlideTutor()` + `/api/tutor` 底座，严守**不做全局常驻聊天机器人、静态常见卡壳 Q&A 先行、1~2 轮有界追问（回答 ≤180 字、严格绑定当前 `{ scene, title, content, userAnswer?, officialExplanation? }` 上下文、切题即销毁、不存聊天记录）**，并保持严格的三层零账单风险降级：
1. **Layer 1 · 个人 BYOK 直连（主力推荐）**：V8.0 在 `web/src/providers/aiCoach.ts` 新增国内直连预设 **阿里云百炼 `dashscope` / `qwen-plus`**，与 `DeepSeek` 并列主力推荐；境外网络可选 `Gemini Flash`；Key 仍物理隔离于 `localStorage` 独立保险库，不随备份导出；
2. **Layer 2 · 0 元永久免费 Edge 转发（免配 Key 兜底）**：未配置个人 Key 时，经 Cloudflare Pages `/api/tutor`（`web/functions/api/tutor.js`）转发 **0 元永久免费模型**（在现有硅基流动免费白名单 / Workers AI 基础上，可升级接入智谱 `GLM-4.7-Flash` 永久免费档，由 Edge 服务端转发避开浏览器 CORS），严格执行 Origin 白名单 + IP 滑动窗口限流 + 上下文锁定，**严禁将任何平台付费 API 裸接公开前端**；
3. **Layer 3 · 剪贴板一键兜底**：离线、超时或触发限流时，自动退回一键复制完整上下文 Prompt，供用户粘贴至外部 AI，保证学习流零阻塞。

---

## 7. 现有 v7.7.2 资产重排与废弃清理清单

### 7.1 资产重排与升级
| 现有资产 | 规模 | V8 去向与动作 |
|---|---|---|
| `reading_vocab_core.json` | 2,953 词（28 单元） | **修复倒挂重排**：NGSL A2(739)+B1(857) 置顶为复健层 → NGSL B2(400)+NAWL 聚焦(522) 为核心层 → NAWL 扩展(435) 为高阶层；支持 30 秒快筛唤醒器 |
| `starter_public.json`（听力） | 672 词 | 一鱼两吃：按 **11 类机械标签** 直接挂入「听辨与句法诊所」6 个红线微单元；按 **10 大场景** 保留在「雅思实战 · 听力工坊」 |
| `starter_public.json`（词伙） | 304 组 | 迁入「词汇阶梯 · 核心层」，标注高频介词搭配与功能主题 |
| `paraphrase_bank.json` | 336 同义对 | 迁入「词汇阶梯 · 核心层」，与阅读定位联动 |
| `sentences_100.json` | 100 长难句（6 类） | 迁入「听辨与句法诊所 · 百句 6 级剥壳树」，融合原 Stage 1~2 语法图解 |
| `affix_whitelist.json` | 229 词根 / 88 前缀 / 105 后缀 | 精选 **40~50 族透明高频词根**，配合 Wiktionary/Kaikki（CC BY-SA 4.0）产出轻索引 + 懒载微练 |
| `lookup_dict.json` | 8,289 词条 | 保持主体不变，运行时与 `v8/root_lookup_index.json`（≤30 KB）合流展示词根脚手架 |
| `starter_public.json`（写/说/读） | 写 14 / 说 32 / 读 32 | 全部迁入「雅思实战」四科工坊；V8.1 重点加厚阅读 450/800 词长篇与口语 4-3-2 复述 |
| `features/fausa` + `BookmarkVault` | 剧场 + 书签 | 迁入「英语基础 · 真实语境输入」 |
| 原 `v6/manifest.json`（`placementBank` + `stageZeroGuide`） | 48 道 CAT 题 + 算分指南 | **V8.0 无损拆出**至 `v8/cat_placement.json` 与 `v8/ielts_guides.json`，严禁随 `v6/manifest.json` 误删 |
| 原 Stage 1~6 精华板书（180 Slides） | 180 张 | **V8.0 无损拆出**：语言规律类 → 进「诊所 5 张排雷卡 / 句法树」；考法类 → 提纯进 `v8/ielts_guides.json`（雅思四科极简考法卡） |
| 原 Stage 3~6 真题型 `scaffoldedDrills` | `map_labelling / mcq / matching / matching_headings / reading_endurance_sprint` 等 | **V8.0 无损提取**至 `v8/ielts_drills.json` 挂入雅思四科工坊，仅丢弃凑数拼句题与 4 步硬壳 |
| 现有上下文微助教底座（`SlideTutorDrawer.tsx`、`aiCoach.ts` 中 `askSlideTutor()`、`web/functions/api/tutor.js`） | 前端抽屉 + AI 调用层 + Edge Function | **V8.0 明确保留并剥离泛化**：拆除 `LessonPlayer` 前，将 `web/src/features/lesson/steps/SlideTutorDrawer.tsx` 剥离并泛化为通用组件 `web/src/components/ContextualTutorDrawer.tsx`（接收 `{ scene, title, content, userAnswer?, officialExplanation? }`），同步保留 `askSlideTutor()` 与 `/api/tutor`，**严禁随旧课程播放器误删** |

### 7.2 一次性废弃与清理清单（Clean Break 减负）
- 废弃 `web/public/packs/v6/stage_1.json` ~ `stage_6.json` 的 60 课 4 步硬壳编排、`LessonPlayer`、`CurriculumMapView` 6 阶锁链地图、`ExemptionQuizModal` 70% 阶段免修锁、依赖 L1.1 的旧版 `LiteFirstLessonPlayer` 及旧版 3★ 归因逻辑（以上均在无损提取 §7.1 高价值资产**且完成 `SlideTutorDrawer.tsx` 剥离泛化为 `ContextualTutorDrawer.tsx`、确认 `askSlideTutor()` 与 `web/functions/api/tutor.js` 完好保留**之后执行清理）；
- 废弃旧版 `IeltsPilotDB_V7` 初始化代码与 `V6/V7` 历史路由兼容代码；
- 清理 `scripts/lint_content.py` 中与 60 课强耦合的过时规则：`L-WC`、`L-STAGE`、`L-KIND`、`L-LEDGER`（并改造 `L-TFNG` 适配新版阅读库）。

---

## 8. 工程护栏、版权红线、质量管线与已知技术债修复

### 8.1 版权与内容质量红线
1. **词源数据源合规**：**明确禁用 Etymonline（版权受限）**。40~50 族词根数据严格基于 **Wiktionary / Kaikki（CC BY-SA 4.0）** 提取与人工/模型整理，并按规定登记至 `ATTRIBUTION.md` 与 `docs/v7/provenance_report.md`（或 V8 溯源报告）。
2. **全量接入质量管线**：所有新生成内容（40~50 族词根与微练、5 张输出排雷卡、450/800 词分级阅读长篇、12~15 组最小对立音、Part 3/4 连贯语段）均先写规格卡并跑通 `scripts/resources/quality/pipeline.py`，**民间词源 = 0**。
3. **`scripts/lint_content.py` V8 规则更新**：
   - 完整保留全部 12 条通用红线：`L-LEN`、`L-LEN2`、`L-POS`、`L-PAREN`、`L-CHUNK`、`L-LEAK`、`L-HINT`、`L-ANS`、**`L-SRC`（许可证溯源）**、**`L-BANNED`（商业违禁词）**、**`L-UPSTREAM`（防雷同相似度）**、**`L-AUDIO`（音频 sprite 与 Whisper WER ≤ 5% QC）**；
   - 改造 `L-TFNG` 为校验新版阅读库极性均衡；
   - 移除 60 课强耦合过时规则：`L-WC / L-STAGE / L-KIND / L-LEDGER`；
   - 新增 **`L-ROOT-WHITELIST`**（词根/词缀 100% 过白名单，禁止子串盲匹配与民间词源）与 **`L-ATOM-REF`**（错因表与题库引用的 `atomId` 零悬空）。
4. **质检配额控制 4 条护栏（沿用 Antigravity 内置 `flash` / `inherit` 模型，防止无谓消耗主模型额度）**：
   - **旧资产 0 Token 免重审**：V8.0 重打包的老资产（2,953 词、672 听力词、100 长难句、336 同义、304 词伙、48 CAT 题、Stage 3~6 拆出的真题型题）直接继承 V7 通过状态，严禁重新送审；
   - **严格风险分级（不滥用 `high` 三强模型）**：词根归属走 Wiktionary + 白名单 0-Token 客观门禁，词根微练题与口语串题归 `medium`（`flash` 25 条/批）；最小对立音归 `low`（`flash`）；仅「5 张排雷卡、分级中长篇阅读、听力 Part 3/4 长段」进 `high` 档；
   - **取消小批次重复 100% 二次全审**：调整 `scripts/resources/quality/config.json` / `pipeline.py` 的阶段末自检逻辑——对初审已 100% 走完三视角全审（未开启批内 30% 抽样）的 `<20` 条高风险小批次，阶段末自检改为抽检 **20%（最少 3 条）**，避免调用量直接翻倍；每次开跑前必先执行 `--budget` 核对预估次数；
   - **长文本强制「2 篇样板先行」**：V8.1 阅读长篇与 V8.2 听力长段均先生成 2 篇样板跑通全链路，把驳回点沉淀进 `specs/` 和 0-Token 客观门禁后，再批量生成其余篇目，杜绝多轮返工。

### 8.2 V8.0 同步修复的 6 项工程技术债与安全边界
1. **Workbox 缓存容量扩容**（`web/vite.config.ts`）：更新 precache `globPatterns` 为 V8 manifest；将 runtimeCaching `ielts-data-packs-v8` 的 `maxEntries` 从 **`32` 提升至 `64`**，防止 V8 新增轻量包被过早淘汰。
2. **`vendor-react-client` 包体贴顶预警**（`web/vite.config.ts` & `scripts/check_bundle_budget.py`）：当前 `vendor-react-client` 已达 ~198.9 KB（距 200 KB 单 chunk 红线仅余 ~1.1 KB）；V8.0 须排查 React client 打包边界并确保所有新模块与 `roots_drills.json` 严守 `lazyWithRetry()` + 懒加载，绝不突破预算。
3. **Safari 导出链接同步释放 Bug 修复**：修复 `web/src/features/settings/DataBackupPanel.tsx:71` 与 `web/src/modules/BookmarkVaultView.tsx:91` 同步调用 `URL.revokeObjectURL(url)` 的隐患，统一改为 `setTimeout(() => URL.revokeObjectURL(url), 1000)`（对齐守则 §2.4）。
4. **CI 构建链同步**：所有 V8 词库重排与词根构建脚本同步写入 `.github/workflows/deploy.yml`，保证 CI 产物与本地 100% 一致。
5. **7 天未备份提醒 `backupOverdue` 判定迁移**（`web/src/App.tsx`）：废弃 `lessonProgress` 后，须将 `backupOverdue` 的活跃用户触发前提由 `completedLessonSet.size >= 1` 切换为 `dailyActivity.length >= 1 || totalFsrsCardsCount >= 1`，防止备份角标提醒静默失效。
6. **微助教剥离与零账单模型接入边界**（`aiCoach.ts` & `web/functions/api/tutor.js`）：V8.0 拆除 `LessonPlayer` 前完成 `ContextualTutorDrawer.tsx` 剥离，并在 `aiCoach.ts` 新增 **阿里云百炼 `dashscope` / `qwen-plus`** 国内直连预设（与 `DeepSeek` 并列主力，境外可选 `Gemini Flash`）；`/api/tutor` 严守 0 元永久免费白名单（可升级接入智谱 `GLM-4.7-Flash` 永久免费档由 Edge 服务端转发避开 CORS）+ Origin 白名单 + IP 限流 + 上下文锁定，**严禁平台付费 API 裸接公开前端**。

### 8.3 全量验收命令（每期交付必过）
```bash
python3 scripts/lint_content.py
python3 -m unittest scripts/resources/quality/test_quality_system.py
(cd web && npm run typecheck && npm run build && npm test)
python3 scripts/check_bundle_budget.py
```

---

## 9. 3 期务实 MVP 演进路线图（V8.0 → V8.2）

### Phase 1（V8.0）：干净底座 + 最高 ROI 成年人复健引擎 + 现有雅思资产无损重打包
- **范围**：
  1. **Clean Break 架构底座**：全新 `IeltsPilotDB_V8`（拆 4 模块；`FsrsCardRecord.snapshot` 预留 `encounters` 与 `mySentence` 字段）+ `schemaVersion: 8` + 拆除 60 课硬壳、旧版 `LiteFirstLessonPlayer` 与过时 Linter 规则 + 固定 4+1 导航（严格区分「英语基础 · 词汇阶梯」进水口 vs「我的档案 · 复习牌组」蓄水池）+ 全局单一目标选择器 + **新版 ≤8 分钟首日极简体验** + 4D CAT 直连 `atomProgress` 免修；
  2. **现有高价值资产无损重打包（零新内容生成，保障 V8.0 雅思实战完整可用）**：拆出 `v8/cat_placement.json`（48 题）、`v8/ielts_guides.json`（`stageZeroGuide` + 提纯的四科极简考法卡）、`v8/ielts_drills.json`（原 Stage 3~6 已过质检的真题型 `map_labelling / mcq / matching / matching_headings / reading_endurance_sprint` 等，剔除凑数拼句）；**同步为词伙、听力场景、写作与口语母题统一对齐 8~10 个高频 `topicTag` 枚举，并确立全站固定 4 色语义色标（核心词 / 固定搭配 / 实用句型 / 长难句拆解）**；
  3. **词汇重排与唤醒**：修复 `reading_vocab_core.json` 顺序倒挂（NGSL A2/B1 置顶）+ 上线 **30 秒快筛唤醒器（含 1 秒上一词中文闪现 + `Z` 撤回入库 + `screened_known` / `mastered` 口径分离）**；
  4. **零新增内容激活基础资产**：激活 672 词 11 机械标签（6 个拼写/符号红线单元）、`sentences_100` 6 级剥壳树、336 同义对、304 词伙、FAUSA 剧场；
  5. **轻量核心内容新增**：上线 **40~50 族透明高频词根（Wiktionary CC BY-SA + 轻索引 ≤30 KB 全站查词与词卡背面联动）** + **5 张中式输出排雷卡** + `AtomUnitPlayer`（强制沉淀 1~2 张 FSRS 巩固卡，复用 `ConceptCardReviewStage`）；
  6. **受控上下文微助教剥离与三层降级**：拆除 `LessonPlayer` 前将 `SlideTutorDrawer.tsx` 剥离泛化为 `web/src/components/ContextualTutorDrawer.tsx`（保留 `askSlideTutor()` 与 `/api/tutor`），严格限定仅在理解/解析揭晓后弹出（不做全局聊天机器人、作答/盲听/翻面前严禁展示，静态 Q&A 优先 + 1~2 轮 ≤180 字追问 + 切题销毁）；`aiCoach.ts` 新增 **阿里云百炼 `dashscope` / `qwen-plus`** 国内直连预设，`/api/tutor` 严守 0 元永久免费转发（可升级智谱 `GLM-4.7-Flash` 免费档避 CORS）+ 剪贴板兜底；
  7. **30 分钟档防碎片调度 & 技术债修复**：`localPlannerL0` 落地跨天轮换 + 修复 Workbox `maxEntries: 64`、延迟 `revokeObjectURL`、`backupOverdue` 判定迁移与 `vendor-react-client` 监控。
- **验收**：新用户从 ≤8 分钟首日流程（目标设定 → CAT 定级 → 10 词快筛 + 诊所微练）落入 `#/today`、进入「英语基础」与「雅思实战」（考法卡 + 真题型互动题完整可用）、全站查词看词根、理解/错题解析后呼出 `ContextualTutorDrawer` 三层降级可用（作答中无入口）、FSRS 复习全链路跑通；4 条校验命令全绿。

### Phase 2（V8.1）：补齐雅思核心提分短板（阅读长篇 + 口语闭环）+ 错因回流 + 主题串连与英语时光机
- **范围**：
  1. **阅读加厚**：新写并交付分级中长篇阅读库（`450 词中篇双题型` + `800 词真题级全篇限时`）与错因标注；
  2. **口语加厚**：交付 **Part 1 20s 快答（关键词默认折叠）** + **Part 2 四大母题串题树** + **4-3-2 提速复述法**（联动 `speakingMetrics`）；
  3. **高信噪比错因回流闭环**：基于 `mistakeLedger`（`*atomIds` 索引）实时计算 7 天衰减，落地“跨 ≥2 天/项且衰减权 ≥1.8 + 7 天冷却 + 每日上限 1 条 + 排除 Harper 自动插队 + `synonym_paraphrase` 专回同义替换网”精准回流；
  4. **统一主题横向串连**：在「词汇阶梯」与「复习牌组」支持按 `topicTag` 筛选；在「雅思实战 · 写作/口语工坊」新增**默认折叠（防透题）**的「调出本主题已学个人词伙与同义表达」面板；
  5. **「英语时光机」月度 10 分钟裸测快照**（归口 `我的档案 → 能力总览`，不单开 Tab）：使用固定母题不查词典/不修改裸写或裸说，基于现有 `writingCheck`、`lookup_dict` CEFR 标注与 `speakingMetrics` 计算纯确定性客观指标（词汇多样性 TTR、平均句长、B2/C1 词占比、目标词伙命中数、语速/停顿率——明确非 AI 主观打分），支持并排对比 Day 1 / Day 30 / Day 60 原文与原声。
- **验收**：阅读 800 词限时与口语 4-3-2 端到端单测与真机（Mac/iPad）实测通过；错因回流阈值与冷却期单测 100% 覆盖；时光机纯本地确定性指标与主题词伙调用防透题单测通过。

### Phase 3（V8.2）：补全辨音纵深 + 释放 BYOC 终身英语生态与多语境单词护照
- **范围**：
  1. **辨音与学术听力加厚**：补齐 **12~15 组最小对立音辨音**（复用现有 `minimal_pair` 题型）+ 4 条音节重音速查卡 + 雅思听力 **Part 3/4 连贯语段精听**；
  2. **BYOC 个人语料吸收台**：在「英语基础 · 真实语境输入」上线本地语料透视器（支持粘贴英文文章/技术文档/字幕 → 实时标出生词与词根亲戚、标记长句 → 一键生成 Dictogloss 挖空练与 FSRS 词卡），并在 BYOC / AI 复盘面板显式标注**「原文例句 vs AI 拓展表达」**视觉区隔，选中长难句拆解接入 `ContextualTutorDrawer`（第 4 个允许节点），打通“1,500 词复健 → 雅思实战通关 → 考后终身吸收”的完整闭环；
  3. **多语境“单词护照”与可选造句**：跨模块查词/加词命中已有词卡时自动追加真实偶遇出处（`encounters` 保留最近 5 条，翻面后展示）；牌组详情/翻面支持可选「顺手造一句」并一键触发本地 Harper 检查；
  4. **月度成长复盘存图卡**：在 `我的档案 → 能力总览` 右上角新增「生成本月成长复盘卡（支持存图）」按钮，纯本地导出极简复盘图。
- **验收**：BYOC 纯离线零请求运行、防透题与大文本性能达标；单词护照防透题与 Harper 造句检查通过；所有新音频/题库过 `pipeline.py` 与包体预算。

---

## 10. 架构决策记录（ADR — 全部定案）

以下 11 项核心设计决策已完成红队评审并正式拍板，后续开发一律以此为准，不再反复摇摆：

| 编号 | 决策主题 | 最终定案 | 核心理由 |
|---|---|---|---|
| **ADR-01** | **老 60 课与历史数据迁移** | **Clean Break**：新建 `IeltsPilotDB_V8` + `schemaVersion: 8`，一次性拆除老 60 课硬壳与 V7 兼容层 | 当前无存量用户包袱；彻底避免过渡期“老 60 课 vs 新诊所”双体系并存带来的产品割裂与维护泥潭 |
| **ADR-02** | **多考试插件平台化取舍** | **保留 L2 数据单向解耦，砍掉 `LearningTrack` 多舱协议与顶栏切换器** | 避免提前为不存在的托福/PTE 写抽象壳子；聚焦把「英语基础 × 雅思实战 × BYOC」做到极致 |
| **ADR-03** | **顶层导航与纯英语模式** | 固定 4+1 导航：`今天 / 英语基础 / 雅思实战 / 我的档案 + 设置`；纯英语开关仅影响排课与倒计时，不隐藏/改名 Tab | 保证导航心智零漂移；随时可点开「雅思实战」检验英语水平 |
| **ADR-04** | **「英语基础」内容收敛** | 严格收敛为 3 个动作型子页（`词汇阶梯` / `听辨与句法诊所` / `真实语境输入`），诊所总规模 ≤ 20 微单元 | 严守 Nation's Four Strands（孤立规则 ≤ 25%，真实输入输出 ≥ 75%），彻底杜绝语法百科全书陷阱 |
| **ADR-05** | **词库主线与快筛唤醒** | 修复 `reading_vocab_core` 倒挂（NGSL A2/B1 置顶），新增 30 秒 Known/Forgot 快筛唤醒器 | 精准匹配 ~1,500 词生锈成年人画像，利用 Savings Effect 避免 FSRS 被已认熟词淹没 |
| **ADR-06** | **词根规模、定位与版权** | 定死 **40~50 族透明高频词根**作为辅助挂件，**禁用 Etymonline，仅用 Wiktionary/Kaikki（CC BY-SA 4.0）**，拆轻索引（≤30 KB）+ 懒载微练 | 避开 50 族后的拉丁词根语义漂移陷阱；严守开源内容许可证合规与查词性能 |
| **ADR-07** | **错因回流信噪比与计算方式** | 删除 `diagnosticWeakWeight` 冗余字段，从 `mistakeLedger(*atomIds)` 实时计算；白名单高置信信号 + 阈值(≥1.8 & 跨≥2天/项) + 7 天冷却 + 每日上限 1 条；**排除 Harper 自动插队** | 杜绝双写漂移与语法检查误报带来的烦人插队，确保每一次补漏都精准可信 |
| **ADR-08** | **FSRS 隔离、UI 复用与每日防碎片化** | FSRS 强制 `(cardType, key)` 前缀命名空间；`root/rule` 复用 `ConceptCardReviewStage`；30 分钟轻节奏档采用 `8~10m FSRS + 20m 单一完整任务（跨天轮换）` | 彻底消除 `port/act/form/sign` 撞名 Bug，控住 `FsrsView` chunk 体积，保障在职成年人每次学习具备完整认知心流 |
| **ADR-09** | **词汇“进水口”与牌组“蓄水池”边界** | `英语基础 → 词汇阶梯` 唯一承接全量词表浏览/快筛/词根/同义/词伙；`我的档案 → 复习牌组` 仅管已入库 FSRS 卡片复习与掌握度盘点 | 彻底消除“双词库入口”心智打架，延续“一个概念只放一个地方”的 IA 铁律 |
| **ADR-10** | **V8.0 无损重打包与新首日体验** | V8.0 直接无损拆出 `cat_placement / ielts_guides / ielts_drills` 三个包保留全部现有高价值资产；废弃 `LiteFirstLessonPlayer`，改用 ≤8 分钟首日极简体验 | 确保 V8.0 上线即拥有完整的「雅思实战」与首日闭环，不误删已有质检通过的真题型互动题，不出现半空壳阶段 |
| **ADR-11** | **上下文 AI 助教形态与成本边界** | 拒绝全局常驻聊天机器人与平台付费兜底；复用并泛化 `SlideTutorDrawer` 为仅在理解/解析后出现的 1~2 轮局部上下文微助教（静态 Q&A 优先 + BYOK / 0 元 Edge / 剪贴板三层降级） | 严守防透题与合意困难原则（防 AI 拐杖依赖与幻觉），零服务器账单风险且几乎零新增工程成本 |
