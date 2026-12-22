# IELTS Pilot（雅思领航舱）V2 — 深度反思打磨版实现方案与交互设计稿

> [!IMPORTANT]
> **V2 核心进化说明**：基于你的提醒，我对 V1 方案进行了**严格的自我审视与推翻重打磨**——不再停留在“借用开源项目的名字”，而是逐一拆解 GitHub 高星标项目的**底层交互细节与防挫败心理学**，修正了 V1 中 5 处不符合真实学习行为习惯的设计，并深度融入了**「细粒度行为日志（`events.jsonl`）<-> 本地 AI 教练（Antigravity / Codex）正向激励与动态方案编排」**的完整双向闭环。

---

## 一、 深度自我反思：V1 方案有哪些反习惯的缺陷？（V1 ➔ V2 打磨录）

如果把 V1 原型真拿给你连续用 7 天，有 5 个地方会违背直觉甚至制造“虚假学会感”。以下是对照 GitHub 标杆项目后的自我推翻与修正：

| 反思维度 | ❌ V1 方案的缺陷（自我批判） | 🔍 对标的 GitHub 优秀项目真实做法 | ✅ V2 打磨后的正确交互（符合真实行为习惯） |
| :--- | :--- | :--- | :--- |
| **1. iPad 听力输入形态** | V1 用了 `[Wed][nes][day]` **音节积木点选**。这会带来严重的**“虚假掌握幻觉”**——看着音节块人人都能认出来，但根本没记住 `d` 在 `n` 前面，上考场盲打照样拼错！而调 iPad 系统原生键盘又会有**顶部预测词作弊栏**和页面顶飞抖动。 | **墨墨背单词拼写模式** / **Wordle 内嵌键盘**：固定在下半屏的大键帽纯字母键盘，彻底屏蔽 iOS 自动纠错与联想候选词。 | **听力废除音节积木**，在 iPad 无外接键盘时改为**「内嵌防作弊纯拼写键盘（In-App Anti-Cheat QWERTY Pad）」**：大触控热区、零联想词剧透、页面零弹跳！（词块积木仅保留给**写作 20 词长句造句**，各司其职）。 |
| **2. 听力肌肉记忆闭环** | V1 直接把中文释义露在屏幕上，且拼错后只是弹一行红字让你点“下一词”溜走，手指根本没形成正确拼写的肌肉记忆。 | **`RealKai42/qwerty-learner`**（默写模式：`Tab` 偷看提示、**输错抖动清空并强制正确重敲一遍**）+ **`PipiTang233/wanglu-dictation-app`**（**自动连播流**、每词播报遍数与间隔配置）。 | ① 区分**「👁️ 初学跟打认词」**与**「🙈 纯盲听默写（隐藏中文）」**；② 拼错后标红差异字母（如漏 `s`），**必须在原地照着正确拼写完整重敲一遍**才自动连播下一词，双手全程零鼠标；③ 卡壳按住 `Tab` 半透明偷看 1 秒，后台记为“需辅助”。 |
| **3. FSRS 闪卡防误触与畏难情绪** | V1 在卡片**还没翻面时**就把底部 4 个评分按钮露出来了（容易盲点误触）；且**没有“撤销上一张”**；看到“待复习 80 张”容易直接劝退。 | **Anki** / **墨墨背单词** / **`leoon-hu/jiaci`**：翻面前隐藏打分栏；必备 `Cmd+Z` 撤销；微批次进度感。 | ① **两段式底栏**：正面底部只有 1 个超大热区 `[显示答案 (Space)]`，翻面后才展开 4 个带 `ts-fsrs` 预测间隔的评分键；② 顶部常驻 **`[↩️ 撤销上一张 (⌘Z)]`** 救命键；③ 拆分为 **「15 张/组 · 约 3 分钟」微批次胶囊闯关**。 |
| **4. 零基础每日启动心智负担** | V1 左侧平铺了 6 个并列菜单。没接触过雅思的新手每天下班打开 App 会陷入选择瘫痪：“今天先点哪个？练多少算够？” | **`VinceJan/ielts-claude-skills`**（教练路由驱动）+ **多邻国主航线** + **`Luxshan2000/ielts-prep`**（清晰空状态下一步指引）。 | 导航收束为 **「1 条今日主航线 + 4 科自由训练场 + 1 个 AI 私教舱」**。日常 90% 场景只需点首页 **`[▶️ 开启今日 30 分钟训练流]`**，像音乐播放列表一样自动串联“闪卡热身 ➔ 听力连播 ➔ 阅读替换 ➔ 词伙造句”，滑完全程即打卡！ |
| **5. 阅读只背孤立词对** | V1 只有单词连线消消乐（`deteriorate <-> get worse`）。很多考生单词认识，一进剑桥真题 40 词长句还是定位不到。 | **`open-lingua/ielts-mastery-hub`**（仿官方机考荧光笔 Highlight 交互）+ **`ielts-claude-skills /ielts-reading`**。 | 升级为**两阶递进**：先玩 **60s 词对消消乐**热身，再进 **「真题微距寻宝（Mini-Passage Highlight Hunt）」**——给 1 句真题题干 + 1 段 60 词原文，用鼠标或手指在原文中划荧光笔找出同义替换句！ |

---

## 二、 核心新增：全量行为日志 + 本地 AI 私教（Antigravity / Codex）正向反馈与动态方案闭环

### 1. 为什么直接联动本地 Antigravity / Codex 是降维打击？

你电脑上本身就有 **Antigravity**（以及 `codex` 等本地 Agent 工具），而项目就建在本地 `/Users/xudehui/code/ielts-pilot`！
参考 GitHub 上近期备受欢迎的 **`VinceJan/ielts-claude-skills`**（通过本地 `events.jsonl` 记录学习轨迹 + `SKILL.md` 把本地 Coding Agent 变成私人雅思教练），我们可以做到**连“复制粘贴长 Prompt”都省掉**——**本地 AI 直接读你的日志目录，分析完直接改写你的明日计划 JSON 文件，App 界面无缝刷新生效！**

```mermaid
flowchart LR
    subgraph App["📱💻 IELTS Pilot (Web & iPad)"]
        Flow["今日训练流 & 四科练习<br/>毫秒级采集行为特征"]
        MicroWin["✨ 第一层：即时微正向反馈<br/>每次结算自动对比历史基线报喜"]
        CoachUI["🤖 AI 私教复盘舱页面<br/>展示私教鼓励信 / 弱项雷达 / 明日新方案"]
    end

    subgraph Disk["🗄️ 本地项目数据目录 (/Users/xudehui/code/ielts-pilot/data/)"]
        JSONL[("logs/events.jsonl<br/>全量原子行为事件流")]
        Digest[("logs/daily_digest.md<br/>自动聚合的轻量日报/周报摘要")]
        PlanJSON[("ai_coach/study_plan.json<br/>动态任务权重与专项词单")]
        FeedbackJSON[("ai_coach/coach_feedback.json<br/>正向激励信 + 作文/口语精批结果")]
    end

    subgraph LocalAgent["🧠 本地 AI 教练 (Antigravity / Codex / Claude Code)"]
        Rules["项目内置 AGENTS.md + GEMINI.md<br/>+ .agents/skills/ielts-coach/SKILL.md"]
    end

    Flow -->|"实时触发"| MicroWin
    Flow -->|"自动落盘 (iPad通过局域网同步落盘)"| JSONL
    JSONL -->|"server.py 自动汇总"| Digest
    Digest & JSONL -->|"你在 Antigravity / Codex 说一句:<br/>'复盘今日学习并更新计划'"| Rules
    Rules -->|"1. 挖掘进步证据给正向反馈<br/>2. 诊断错因规律(如漏复数/超时)<br/>3. 动态重排明日任务与注入新卡"| PlanJSON & FeedbackJSON
    PlanJSON & FeedbackJSON -->|"前端自动感知加载"| CoachUI
```

### 2. 日志到底记什么？（绝不只是“对/错”，而是可被 AI 诊断的认知特征！）

为了让 Antigravity / Codex 分析出真正懂你的结论，我们在 `data/logs/events.jsonl` 中采集以下高价值行为信号（全部纯本地存储，隐私 100% 归你）：

```json
{"ts":"2026-12-23T21:14:08+08:00","device":"mac-web","session":"sess_04","type":"listening_dictation","chapter":"wanglu_ch5_plurals","target":"facilities","userInput":"facility","isCorrect":false,"firstKeyLatencyMs":1120,"totalDurationMs":2940,"backspaceCount":2,"peekedHint":false,"retypeCompleted":true,"errorTags":["plural_ies_omission"]}
{"ts":"2026-12-23T21:14:15+08:00","device":"mac-web","session":"sess_04","type":"listening_dictation","chapter":"wanglu_ch5_plurals","target":"accommodation","userInput":"accommodation","isCorrect":true,"firstKeyLatencyMs":780,"totalDurationMs":2150,"backspaceCount":0,"prevMistakeCount":3,"milestone":"stubborn_word_conquered"}
{"ts":"2026-12-23T21:22:40+08:00","device":"ipad-pwa","session":"sess_04","type":"reading_highlight_hunt","stemWord":"deteriorated","matchedPhrase":"got significantly worse","attempts":1,"durationMs":4300}
```

系统内置自动归类的 **6 大精细错因标签（`errorTags`）**，无需 AI 盲猜：
1. `plural_omission`：单复数漏写/错写（如 `facility` vs `facilities` —— 雅思听力头号杀手）；
2. `double_consonant`：双写辅音错误（如 `acommodation`、`embarased`）；
3. `vowel_confusion`：元音拼写混淆（如 `definate` vs `definite`）；
4. `slow_reflex`：拼写虽对，但首键反应 `> 2.0s` 或总耗时 `> 3.8s`（考场连贯音频中会漏听下一题）；
5. `synonym_blindspot`：阅读配对或句子寻宝点错的同义替换对；
6. `collocation_order`：写作词伙造句时的语序/介词搭配错误（如 `allocate funds for/to` 混淆）。

### 3. 双层“正向反馈心理学”机制（专治三分钟热度与备考挫败感）

通过内置在 `.agents/skills/ielts-coach/SKILL.md` 与 `AGENTS.md` 中的严格教练准则，强制系统与本地 AI 遵守**“先用真实数据证明你在变强，再给最小阻力的下一步微调”**：

* **第一层：App 本地毫秒级「自己与自己比」结算报喜（无需等调 AI）**
  * 每完成一组训练，本地算法扫描 `events.jsonl` 中该词/该章节的历史记录，自动弹出**有证据的微成就**：
    * 🏆 **顽固词破壁**：*“你前天连错 3 次的 `accommodation`，今天 2.1 秒零退格一次盲打通关！”*
    * ⚡ **神经反射提速**：*“Ch.5 章节平均首键反应从首次的 `1.85s` 缩短到 `1.05s`，已经达到剑桥真题 1.25x 实战标准！”*
    * 🌱 **生物钟黄金时段发现**：*“日志显示你在 `21:00~22:00` 的记忆留存率高达 91%，远高于深夜 23:30 后的 68%。”*
* **第二层：Antigravity / Codex 私教深度复盘与「千人千面动态课表」**
  * 当你在 Antigravity 或终端 Codex 对本目录说 **`“复盘我的学习日志”`**（或点击 App 内一键复制的本地命令），Agent 执行 `.agents/skills/ielts-coach/SKILL.md` 标准工作流：
    1. **读取** `data/logs/daily_digest.md`、最近 200 条 `events.jsonl` 以及最新作文/口语记录；
    2. **生成正向反馈信**写入 `data/ai_coach/coach_feedback.json`：用温和坚定的私教口吻总结本周三大肉眼可见的进步、当前预估四科能力水位变化；
    3. **动态重编明日课表**写入 `data/ai_coach/study_plan.json`：
       * *减负*：准确率 `>92%` 的章节自动降低明日抽查题量，绝不浪费你时间做机械重复；
       * *精准靶向*：针对本周高频出现的 `plural_omission`（漏复数），自动把明日听力流替换为 12 个高频复数易错词特训；
       * *防疲劳保护*：若日志检测到你连续两天耗时过长或退格率飙升（疲劳信号），明日自动切换为“15分钟轻量巩固日”，保护长期打卡不断链；
       * *定向加卡*：针对你作文批改暴露的薄弱母题，自动往 `data/ai_coach/injected_cards.json` 注入 3~5 张定制词伙闪卡。
  * **iPad 独立兜底**：如果你正躺着用 iPad 且没开电脑终端，AI 私教舱同样保留**「一键复制浓缩日志摘要 + 私教分析 Prompt」**按钮，发给手机上任何免费 AI 聊天框也能拿到复盘建议！

---

## 三、 V2 升级版目录结构（新增本地 Agent Skills 与日志引擎）

```text
/Users/xudehui/code/ielts-pilot/
├── AGENTS.md                        # 🌟 Codex / 通用本地 Agent 自动加载的雅思私教规则与数据契约
├── GEMINI.md                        # 🌟 Antigravity 自动识别的工作区上下文与教练指令指引
├── .agents/
│   └── skills/
│       ├── ielts-coach/
│       │   └── SKILL.md             # 🌟 日志深度分析、正向反馈生成与明日 study_plan.json 动态编排技能
│       └── ielts-examiner/
│           └── SKILL.md             # 🌟 写作与口语官方四维精批、写入批改结果并自动提炼弱项词伙入 FSRS 技能
├── start.sh                         # 一键启动脚本（构建前端 + 启动 0.0.0.0:8765 Mac/iPad 同步服务）
├── server.py                        # Python3 标准库后端：SQLite + events.jsonl 追加流 + daily_digest 自动聚合
├── data/
│   ├── ielts_pilot.db               # 核心 SQLite 库
│   ├── logs/
│   │   ├── events.jsonl             # 全量机器可读行为遥测日志（毫秒级延迟、退格数、错因标签）
│   │   └── daily_digest.md          # 自动按天/周聚合的 Markdown 行为摘要（省 Token、人类与 AI 皆易读）
│   ├── ai_coach/
│   │   ├── coach_feedback.json      # Antigravity/Codex 回写的正向激励信、错因诊断雷达与历史里程碑
│   │   ├── study_plan.json          # Antigravity/Codex 动态编排的“今日心流”任务列表与权重
│   │   ├── reviews.json             # 写作/口语逐句精批回写记录
│   │   └── injected_cards.json      # AI 私教为你量身注入的定制补弱闪卡池
│   └── recordings/                  # 本地口语模考录音文件
├── public/                          # iPadOS PWA Manifest、桌面高清图标与离线 Service Worker
└── src/                             # React 19 + TypeScript + Tailwind CSS + 官方 ts-fsrs 前端源码
```

---

## 四、 V2 全模块极详细交互设计规范（Web 桌面端 + iPad 触控端）

### 全局导航收束（6 减至 6 的结构质变：主航线 + 自由舱 + 私教舱）

不再让零基础用户每天自己拼凑菜单：
1. **`🎯 今日心流 (Today's Flow)`** *(默认首页，含新手 3 分钟破冰算分器 + 一键连续闯关播放列表)*
2. **`🧠 FSRS 记忆库`** *(官方 `ts-fsrs` 驱动 · 15 张微批次翻卡 + `⌘Z` 撤销)*
3. **`🎧 听力盲打舱`** *(`qwerty-learner` 肌肉记忆纠偏 + 王陆连播 + iPad 内嵌防作弊纯拼写键盘)*
4. **`📖 阅读寻宝舱`** *(538 词对消消乐 + 剑桥真题微距段落荧光笔 Highlight 寻宝)*
5. **`🎙️✍️ 说写工坊`** *(口语万能故事串题 & 1+2m 强制脱稿录音 | 顾家北词伙造句 & 1:1 禁纠错机考写作台)*
6. **`🤖 AI 私教与日志`** *(正向反馈信、错因进化图表、`events.jsonl` 实时检视、Antigravity/Codex 一键联动)*

---

### 核心界面 V2 交互细节详述

#### 1. 「🎯 今日心流」—— 零决策负担的播放列表模式（Playlist Runner）
```text
+-------------------------------------------------------------------------------+
| 💌 AI 私教今日寄语 (由本地 Antigravity 分析昨日 62 条日志生成 · 2分钟前同步)   |
| “昨天你的听力双写辅音准确率从 50% 跃升到 88%，且连续 4 天在 21:30 前打卡！     |
|  已为你下调已掌握的基础名词，今天重点攻克 10 个复数 -ies 陷阱词与环境类词伙。”|
+-------------------------------------------------------------------------------+
|  [ ▶️ 一键开启今日 28 分钟沉浸训练流 (共 4 节 · 自动无缝衔接) ]                |
|   ① 热身: FSRS 到期闪卡(15张) ➔ ② 听力: 复数陷阱连播(10词) ➔                   |
|   ③ 阅读: 真题荧光笔寻宝(5题) ➔ ④ 输出: 顾家北环境词伙造句(4句)               |
+-------------------------------------------------------------------------------+
| 👋 雅思零基础算分模拟器与规则速查 [点击随时展开/折叠 ▼]                        |
+-------------------------------------------------------------------------------+
```
* **交互心流**：点击 `[▶️ 一键开启今日沉浸训练流]` 后，顶部导航退隐为极简沉浸进度条（像多邻国闯关一样），做完第 1 节自动丝滑切入第 2 节，中途随时按 `Esc` 可保存进度暂离；4 节全通后弹出**「今日正向成长结算卡」**，直观展示今天消灭了几个顽固词、反应快了多少毫秒。

#### 2. 「🧠 FSRS 记忆库」—— 严格遵循 Anki / 墨墨两段式防误触交互
```text
[阶段 A：正面主动提取期 —— 绝不提前展示 4 个打分按钮！]
+-------------------------------------------------------------------------------+
| [↩️ 撤销上一张 (⌘Z)]       微批次闯关: ●●●●●●●●●○○○○○○ (9/15)     [退出本组] |
+-------------------------------------------------------------------------------+
|                         [🎧 听力错词重塑 · 曾漏写复数]                        |
|                                                                               |
|                            (( 🔊 点击重播英音 ))                              |
|                              提示：n. 各项设施                                |
|                         _ _ _ _ _ _ _ _ _ _ (10字母)                          |
|                                                                               |
+-------------------------------------------------------------------------------+
|                  [ 👀 我已在脑中拼出，显示答案 (Space / 点击此处) ]           |
+-------------------------------------------------------------------------------+

          👇👇👇 点击或按 Space 后，底部按钮原地切换为四档 FSRS 评分 👇👇👇

[阶段 B：背面核对与打分期]
+-------------------------------------------------------------------------------+
|   < 10 分钟          1 天后             4 天后             11 天后            |
| [1 忘了重来]       [2 有点吃力]       [3 记得良好]       [4 瞬间秒答]         |
+-------------------------------------------------------------------------------+
```

#### 3. 「🎧 听力盲打舱」—— `qwerty-learner` 肌肉纠偏 + iPad 内嵌防作弊纯拼写键盘

````carousel
```text
💻 Web 桌面端（物理键盘零鼠标连播流）
+-------------------------------------------------------------------------------+
| 模式: [👁️ 初学跟打] [● 🙈 纯盲听默写]   连播间隔: [1.5s]   语速: [●1.2x] 🇬🇧  |
+-------------------------------------------------------------------------------+
|                        (( 🔊 音频已播报 · 计时 1.62s ))                       |
|                                                                               |
|                     f  a  c  i  l  i  t  y  ❌                                |
|         ⚠️ 漏听复数变形！正确拼写为：f a c i l i t i e s                      |
|         👉 肌肉记忆纠偏：请立刻照着上方正确字母完整重敲一遍以继续连播！       |
|                     f  a  c  i  l  _  _  _  _  _                              |
|                                                                               |
|  快捷键: [Space/Ctrl+R] 重听   [按住 Tab] 半透明偷看1秒   [自动记录退格与延迟] |
+-------------------------------------------------------------------------------+
```
<!-- slide -->
```text
📱 iPad 触控端（无外接键盘时：下半屏固定「内嵌防作弊纯拼写键盘」，零联想剧透、零页面抖动！）
+-------------------------------------------------------------------------------+
| [🙈 纯盲听默写]   Ch.8 星期月份地名特训 (4/15)    语速: [●1.2x]    [🔊 重听]  |
+-------------------------------------------------------------------------------+
|                                                                               |
|                    W  e  d  n  e  s  _  _  _   (9字母)                        |
|                    [按住偷看 1 秒]          ⏱️ 2.05s                          |
|                                                                               |
+-------------------------------------------------------------------------------+
|  [ Q ] [ W ] [ E ] [ R ] [ T ] [ Y ] [ U ] [ I ] [ O ] [ P ]   (内嵌大键帽    |
|     [ A ] [ S ] [ D ] [ F ] [ G ] [ H ] [ J ] [ K ] [ L ]       无系统预测词  |
|   [⇧大写]  [ Z ] [ X ] [ C ] [ V ] [ B ] [ N ] [ M ]  [ ⌫ ]     不顶飞页面!)  |
|              [ 🔊 再听一遍 ]        [ ⏎ 确认拼写判分 ]                        |
+-------------------------------------------------------------------------------+
```
````

#### 4. 「📖 阅读寻宝舱」—— 词对消消乐 + 剑桥真题微距段落荧光笔寻宝
* **第一关（反应关）**：左 5 右 5 高频 538 同义词连线消消乐。
* **第二关（实战定位关 · V2 新增！）**：
  * 顶部展示剑桥阅读真题题干，并将核心考点词标蓝：
    `题干：Air quality in industrialised cities 【declined rapidly】 over the decade.`
  * 下方展示一段 50~70 词的真题原文切片（切分为可点击/拖拽高亮的语义短语）：
    `While economic output soared, municipal records indicate that 【environmental conditions deteriorated at an alarming rate】 across urban manufacturing hubs...`
  * 你用鼠标或 iPad 手指在原文里点中对应的同义替换短语，该短语即刻染上**仿机考明黄色荧光笔高亮**，并弹出替换拆解：`declined <-> deteriorated`、`rapidly <-> at an alarming rate`，点击 `[收入 FSRS]` 一键归档！

#### 5. 「🤖 AI 私教与日志舱」—— 看得见的成长轨迹与本地 Agent 联动台
```text
+-------------------------------------------------------------------------------+
| 🤖 本地 AI 私教联动 (原生兼容 Antigravity / Codex / Claude Code)              |
|  • 方式1 (推荐): 用 Antigravity 打开本项目或终端运行 codex，输入："复盘今日"  |
|  • 方式2: [📋 复制一行终端命令]   [🔄 重新加载 AI 写入的最新方案]             |
+-----------------------------------+-------------------------------------------+
| 🏆 本周正向成长证据 (只和自己比)  | 🎯 错因雷达与动态方案调整对比             |
| • 听力平均首键反应: 1.9s ➔ 1.2s  | • 漏复数(-s/-ies): 占比 42% (明日重点加练) |
| • 已攻克顽固错词: 14 个           | • 双写辅音错误:   占比 21% (已注入4张新卡)|
| • 阅读同义定位一次命中率: 86% ↑   | • 反应超时(>3.5s): 占比 19% (集中在数字章)|
+-----------------------------------+-------------------------------------------+
| 📜 实时行为日志流检视器 (data/logs/events.jsonl · 最近记录)                   |
| [21:14:15] ✅ listening | accommodation | 2.15s | 🏆 攻克曾连错3次的顽固词!   |
| [21:14:08] ❌ listening | facilities    | 2.94s | 标签: plural_ies_omission   |
+-------------------------------------------------------------------------------+
```

---

## 五、 双向数据契约规范（供本地 Antigravity / Codex 读写）

为了让本地任何 AI 工具都能稳定读写而不破坏前端渲染，定义清晰的 JSON 契约文件 **`data/ai_coach/study_plan.json`** 与 **`coach_feedback.json`**：

```typescript
// data/ai_coach/coach_feedback.json (由 Antigravity / Codex 分析日志后回写，前端直接渲染)
export interface AICoachFeedback {
  generatedAt: string;
  agentName: string;                 // 如 "Antigravity Coach" 或 "Codex CLI"
  encouragementHeadline: string;     // 一句话数据化高光肯定
  encouragementLetter: string;       // 温和有据的私教复盘段落
  evidenceWins: Array<{              // 从 events.jsonl 提取的真实进步证据
    metric: string;                  // 如 "听力首键反应延迟"
    before: string;                  // "1.88s"
    now: string;                     // "1.19s"
    deltaBadge: string;              // "⚡ 提速 36%"
  }>;
  weaknessDiagnosis: Array<{
    tag: string;                     // 如 "plural_ies_omission"
    label: string;                   // "名词复数 -s/-ies 尾音漏听"
    count: number;
    prescription: string;            // "明日已为你定向编排 10 个复数高频词连播盲打"
  }>;
}

// data/ai_coach/study_plan.json (驱动首页“今日心流”播放列表的动态配置)
export interface PersonalizedStudyPlan {
  planDate: string;
  estimatedMinutes: number;
  loadMode: 'normal' | 'light_recovery' | 'sprint'; // 支持检测到疲劳后自动降压保护连胜
  rationale: string;                 // 为什么今天这样排课
  playlist: Array<{
    stepId: string;
    module: 'fsrs' | 'listening' | 'reading' | 'writing' | 'speaking';
    title: string;
    targetCount: number;
    filterTag?: string;              // 如定向抽取 "plural_trap" 或 "environment"
    recommendedSpeed?: number;
  }>;
}
```

---

## 六、 V2 开发实施里程碑（评审通过后执行）

1. **阶段一：工程初始化、SQLite + `events.jsonl` 日志后端与 Agent Skills 预置**
   * 创建 `/Users/xudehui/code/ielts-pilot`，配置 Vite + React + TS + Tailwind + 官方 `ts-fsrs`；
   * 编写 `server.py`（托管跨端同步 API、`events.jsonl` 追加接口、`daily_digest.md` 自动聚合器、`ai_coach/*.json` 热读取接口）；
   * 编写项目级 `AGENTS.md`、`GEMINI.md` 与 `.agents/skills/ielts-coach/SKILL.md`、`.agents/skills/ielts-examiner/SKILL.md`。
2. **阶段二：精选开源雅思语料库与细粒度错因分析器**
   * 内置王陆听力五大章节、刘洪波阅读 538 词对与真题微距寻宝段落、口语当季串题库、顾家北十大话题写作词伙；
   * 实现本地拼写 Diff 错因分类算法（自动识别漏复数、双写辅音错误、元音混淆、反应超时）与即时微正向反馈生成器。
3. **阶段三：V2 六大界面与双端深度习惯适配**
   * 实现「今日心流连续闯关器」、两段式带 `⌘Z` 撤销的「FSRS 记忆库」、带跟打/盲听与输错重敲纠偏 + **iPad 内嵌防作弊纯拼写键盘**的「听力盲打舱」、带**真题荧光笔寻宝**的「阅读舱」、口语 1+2m 脱稿录音与 1:1 禁纠错双栏写作台、以及「AI 私教与实时日志检视舱」。
4. **阶段四：iPadOS 主屏全屏 PWA、扫码同步与全链路自测**
   * 完成 iPad 响应式导航切换、局域网二维码弹窗、JSON 导入导出备份与完整构建联调。
