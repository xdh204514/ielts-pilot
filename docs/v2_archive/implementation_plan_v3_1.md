# IELTS Pilot（雅思领航舱）V3.1 — 红蓝双会话交叉评审终版定稿（架构规范与 4 晚铁血 P0 实施蓝图）

> [!IMPORTANT]
> **V2 ➔ V3 ➔ V3.1 收敛摘要**：
> - **V3 核心升级**：彻底解决 V2 局域网 HTTP 死穴（iPad Safari 禁 `ServiceWorker` 与 `getUserMedia`、异地朋友无法访问、商业教辅版权风险、多数据源裂脑），升级为 **「纯静态离线优先 PWA（`Dexie.js`） + 空壳与题包分离 + 四科考场全闭环（补齐 Task 1 / TFNG / Part 3 追问 / 真题回流） + 三层可插拔 AI 私教（L0 本地规则保底 / L1 通用 BYOK / L2 云信箱联动教练 Mac `DuckDB` + `mlx-whisper` + 无头只读 Agent）」**。
> - **V3.1 红蓝双会话交叉定稿补丁**（主线开发会话与 `Ielts App Architecture Red-Team Review` 直接对话 100% 达成共识）：堵死了 **Workbox 缓存无 CORS 音频触发 `7MB/条` Opaque 配额炸库**、**iPad Safari 标签页与主屏 PWA 双沙箱丢档**、**Supabase 低熵短码拖库与算力洪泛**、**无头 Agent 只读沙箱宿主机文件外带**、**多端未导题包幽灵孤儿卡崩溃**、**FSRS 拼写卡在 iPad 调原生键盘破功与长词伙死板误杀** 等实战暗坑，并将 P0 压窄为 **4 个晚上 ~14 个核心文件稳拿上线** 的铁血边界。

---

## 一、 历次魔鬼评审核心问题与 V3.1 终版根治对照表

| 评审维度 | ❌ V2 / V3 初稿暴露的盲区与深坑 | ✅ V3.1 终版锁死的根治方案 |
| :--- | :--- | :--- |
| **1. 国内托管与离线音频炸库坑** | • V2 局域网 HTTP 在 iPad 上被封杀离线与麦克风；<br/>• V3 单靠 `*.github.io` 在国内易受 DNS 污染卡白屏；若把第三方无 CORS 词典音频（`status: 0` Opaque 响应）塞进 Workbox `Cache Storage`，浏览器按 **`~7MB/条` 惩罚计费**，刷 150 词即撑爆 1GB 配额并锁死同源 `Dexie.js`！ | • **双托管**：主力部署 **Cloudflare Pages（绑自定义域名，国内直连稳）**，GitHub Pages 作镜像备份；采用 `vite-plugin-pwa` 自动管理 SW 更新；<br/>• **音频铁律**：① 自建/扩展真人音频放 **Cloudflare R2 免费桶（10GB 免流量费，开 `Access-Control-Allow-Origin: *`）** 或 `.zip` 题包用 `fflate` 解压写入 `Cache Storage`（正规 `status: 200`，`12KB` 实算 `12KB`）；② 若直连无 CORS 第三方词典音频，**严禁在 SW 中缓存 `status: 0`**（仅缓存 `statuses: [200]`，靠浏览器原生 HTTP 磁盘缓存 + 离线 `speechSynthesis` 兜底）。 |
| **2. iPad 双沙箱丢档与题包演进坑** | • iPadOS 普通 Safari 标签页与“添加到主屏幕”后的 standalone PWA 是**两个完全物理隔离的 IndexedDB**（先在 Safari 导包刷两天再加主屏会变空号）；<br/>• 电脑导了扩展包但 iPad 没导就同步 `reviewLogs` 会产生无题面的“幽灵孤儿卡”白屏；<br/>• 用单词文本 `lemmaHash` 做主键会在 `v1.1` 勘误改错别字时造成新旧卡分裂；用 UTC 日期切天会导致国内每晚 `20:00` 刷题中途课表被重置。 | • **iPad 主屏前置防呆 + 迁移码双保险**：iPad 非 `standalone` 打开时在导包前强提醒“先添加到主屏幕”，同时提供**「一键复制压缩进度迁移码」**随时无损搬家进主屏 PWA；<br/>• **自包含轻快照 `fsrsCards`**：每张进入复习队列的卡冗余携带 `~300B` 最小可渲染题面（`word / prompt / answer[] / phonetic / hint`），iPad 未导扩展包也能照常翻卡；<br/>• **永久语义主键 `itemId` + `contentHash`**：题包勘误原地更新题面并保留 FSRS 熟练度，答案变更标 `errataUpdated`；<br/>• **本地凌晨 `04:00` 切日**（`getStudyDayKey`）+ Replay 时间戳严格单调钳位 `Math.max(lastReviewTs + 1, clientTs)`。 |
| **3. 云信箱 RLS 拖库与教练端越狱风险** | • 前端用公开 `anon key` 直连 Supabase，若仅靠 `alice-8829` 低熵短码过滤，存在控制台一行代码全量拖库、暴力枚举和灌垃圾任务打爆教练 Mac AI 配额漏洞；<br/>• `codex exec --sandbox read-only` 仍可读宿主机文件（恶意作文可诱导读取本机敏感文件写进评语回传外带），且在非 Git 空目录运行会报错退出。 | • **高熵令牌 + `SECURITY DEFINER` RPC**：签发 `st_alice_<24位随机Base62>`（支持 `#token=...` 链接一键绑定），库内仅存 `sha256(token)` 白名单；彻底关闭 `anon` 裸表读写，全走 RPC 校验 Header Token；<br/>• **SQL 硬限流 + 防休眠**：单令牌每日 `pending <= 3` 单、作文 `<= 4000` 字符、音频**单段 `<= 1.5MB`（或整单 `<= 3.0MB`）**；配 5 天定时 ping 防 Supabase Free 7 天休眠；<br/>• **空目录零工具隔离**：`coach_worker.py` 切入 `/tmp/ielts_empty_jail` 空目录，显式传 `--skip-git-repo-check` 并禁用 MCP 与文件读取工具，纯 `stdin/stdout` 喂 DuckDB 浓缩摘要。 |
| **4. 雅思四科实战与原型交互摩擦** | • FSRS 拼写卡在原型里用了原生 `<input>`（iPad 弹系统预测词破功），且对 4 词长词伙做死板 `===` 比对锁死 `Again` 会误杀同义词；<br/>• 阅读题干双划线提前剧透 `NOT GIVEN`，点第 2 下即判死刑无反悔，短词 IoU 易误判；<br/>• `computeCharDiff` 带全局计数副作用；口语 32kbps AAC 糊掉 `-s/-ed` 尾音导致 Whisper 冤枉漏变过去时，且 2 分钟独白易息屏断录。 | • **FSRS**：iPad 触屏态**与听力舱共用 `<AntiCheatKeyboard />`**；正面强制整词拼写**仅限 1~2 词听力卡**（进卡自动播音+给词性/语境防同音歧义），长词伙改首字母挖空/自评；拼错**仅高亮推荐 `Again` 绝不硬禁用 `Good`**；废除 `staging` 状态机，改为批改页手动点 `[+ 加入记忆库]`；<br/>• **听力**：纯函数无副作用 `spellDiff.ts`；`answer: string[]` + 自动展开剑桥括号可选语法（如 `"(the) youth hostel"`）；拼错触发重敲时**立即自动重播正确读音**；软键盘独立 `memo` 挂载支持长按退格；<br/>• **阅读**：取消题干划线剧透；支持拖拽/点击自由调整高亮预览，点 `T/F/NG` 时一次性结算**核心锚点覆盖率（Recall ≥ 0.7 且未乱涂整段）+ 逻辑极性**；<br/>• **说写**：写作补 20m/40m 计时器 + `Dexie` 2s 自动存草稿，Task 1 支持 `image | markdownTable | svg`；口语动态适配 `webm/mp4` 提至 **`48~64kbps`** 保齿音，加 `navigator.wakeLock` 防息屏，分 3 段独立落盘并支持**本机即刻回放**，Whisper 加逐字忠实 `initial_prompt`。 |

---

## 二、 V3.1 总体技术架构

```mermaid
flowchart TB
    subgraph Client["🌐 纯静态离线优先 PWA (Cloudflare Pages 主力 + GitHub Pages 镜像)"]
        UI["零黑话响应式界面 (Web 全键盘流 & iPad 主屏防呆)<br/>今日心流 · FSRS · 听力盲打 · 阅读TFNG · 说写Task1&2 · 真题回流"]
        Dexie[("Dexie.js (IndexedDB)<br/>自包含轻快照 fsrsCards · UUIDv7 reviewLogs<br/>本地 04:00 切日 · 一键迁移码导入导出")]
        AudioCache[("Cache Storage API (仅缓存 status:200)<br/>R2 CORS 真人音频 / .zip 解压音频<br/>无 CORS 词典音走浏览器缓存 + TTS 兜底")]
        L0["⚙️ L0 本地确定性排课引擎<br/>锁定到期旧卡防雪崩 + Top 错因靶向抽题"]
        Adapter["🔌 CoachProvider 统一网关<br/>1 个 60 行通用 OpenAI-Compatible 客户端 + 剪贴板免 Key 兜底"]
    end

    subgraph Cloud["☁️ 可选免费中转层 (零服务器运维)"]
        BYOK["🔑 L1 通用 OpenAI 兼容直连<br/>Gemini 官方兼容端点 / DeepSeek / OpenRouter<br/>(密钥仅存独立 localStorage 物理隔离)"]
        Supabase[("📮 L2 Supabase 免费云信箱 (5天保活)<br/>sha256(高熵Token) 白名单 + SECURITY DEFINER RPC<br/>硬限流: pending<=3/日 · 作文<=4k字 · 音频分段<=1.5MB")]
    end

    subgraph CoachMac["💻 教练 Mac 私教工作站 (仅需你的电脑安装 · 无需公网 IP)"]
        Worker["🐍 coach_worker.py<br/>开机自动 HTTPS 拉取云信箱 & 本机 127.0.0.1:8765 配对桥"]
        LocalDB[("SQLite (WAL 多学员分桶隔离)<br/>+ DuckDB (0.05s 聚合学员日志省 90% Token)")]
        Whisper["🎙️ mlx-whisper (Apple Silicon 本地免费)<br/>48~64kbps 分段音频 -> 逐字忠实转写 + >1.2s 卡顿 & WPM"]
        Jail["🔒 /tmp/ielts_empty_jail 空目录零工具沙箱<br/>codex exec --sandbox read-only --skip-git-repo-check / agy -p<br/>(禁 MCP / 禁读宿主机文件 / 纯 stdin->JSON Schema)"]
    end

    UI <--> Dexie
    UI <--> AudioCache
    Dexie --> L0 -->|"零配置即时生效"| UI
    Dexie --> Adapter
    Adapter -->|"L1: 用户自填 Key 或剪贴板回填"| BYOK
    Adapter <-->|"L2: #token=st_xxx 高熵令牌 Header"| Supabase
    Supabase <-->|"拉取 pending & 回写结果"| Worker
    Worker --> LocalDB
    Worker -->|"口语分段音频"| Whisper --> LocalDB
    LocalDB -->|"浓缩统计表 + 可用 filterTag 余量"| Jail
    Jail -->|"coach_ctl 校验库存与 FSRS 护栏"| Worker
```

---

## 三、 存储、同步与防坏账安全护栏规范

### 1. 前端 `Dexie.js` 核心表结构（`web/src/db/db.ts`）
```typescript
export interface CardSnapshot {
  word: string;
  prompt: string;
  answers: string[];        // 支持英美双拼与括号可选语法展开，如 ["(the) youth hostel"]
  phonetic?: string;
  zhHint?: string;
  pos?: string;             // 词性提示，消除同音词盲打歧义
  contextSentence?: string; // 挖空微语境
  audioUrl?: string;
}

export interface IeltsLocalDB {
  profile: 'id';                                   // singleton: 目标分、语速、口音偏好、上次切日标识
  items: 'itemId, packId, module, *tags';          // 不可变语义主键 itemId (如 core_listen:ch3:0142) + contentHash
  fsrsCards: 'cardId, itemId, due, state, source'; // 冗余内嵌 CardSnapshot (~300B) + errataUpdated 标记，彻底杜绝孤儿卡崩溃
  reviewLogs: 'eventId, cardId, clientTs, synced'; // UUIDv7 事件溯源日志 (按 Math.max(lastTs+1, clientTs) 严格单调重放)
  mistakeLedger: 'eventId, dayKey, module, *errorTags, synced'; // 纯函数归因后的错题与延迟账本
  submissions: 'subId, type, status, createdAt';   // Task1/Task2 草稿与批改报告、口语 3 段独立录音 Blob
  studyPlans: 'dayKey, source';                    // 按本地凌晨 04:00 切日的 dayKey 主键 (如 "2026-12-23")
}
```
* **凭证物理隔离**：L1 `apiKey` 与 L2 `studentToken` 仅存于独立 `localStorage['ielts_pilot_vault_v3']`；任何进度导出备份与迁移码生成函数硬编码只序列化 `Dexie` 业务表，零密钥泄露风险。
* **答案归一化判分器（`normalizeAnswers`）**：统一支持大小写不敏感、首尾与多空格折叠、连字符宽容，并自动展开剑桥真题官方括号可选词语法——例如配置 `"(the) youth hostel"` 自动生成合法集合 `{"youth hostel", "the youth hostel"}`，结合 `answers: string[]` 原生兼容英美双拼（`["travelling", "traveling"]`）。

### 2. 云信箱 RLS 与教练端无头 Agent 的 5 道安全铁律
1. **高熵令牌与零裸表暴露**：数据库表开启 RLS 且对 `anon` 角色不开放任何直接 `SELECT / INSERT / UPDATE / DELETE` Policy；所有同步与投递必须调用 `SECURITY DEFINER` Postgres RPC（如 `rpc_sync_pull`、`rpc_submit_job`），内部读取 `current_setting('request.headers', true)::json->>'x-student-token'` 计算 `sha256` 匹配 `student_tokens` 授信表。
2. **数据库层配额硬熔断**：`rpc_submit_job` 内强制校验：同一 `token_hash` 当日创建的任务 `<= 3` 条且当前 `pending <= 2` 条；作文文本 `<= 4000` 字符；口语音频按分段独立上传（单段 `<= 1.5MB`，或整单总计 `<= 3.0MB`），防 `48~64kbps` 210 秒录音 Base64 后超限，也防恶意灌爆 500MB 免费库。
3. **教练端空目录零工具沙箱（防 Prompt Injection 外带）**：`coach_worker.py` 在 `/tmp/ielts_empty_jail/` 空目录下启动子进程（对 `codex exec` 显式传 `--sandbox read-only --skip-git-repo-check --output-schema ...`，对 `agy -p` 显式关闭工作区文件工具与 MCP），仅通过标准输入传入 DuckDB 聚合后的统计文本与待批作文。
4. **FSRS 到期旧卡防雪崩锁**：每日 `dueCards` 全部锁定进入心流第 1 节（按 15 张微批次切分），AI 严禁削减到期复习量；AI 仅可调节 `newCardsQuota (0~10)`，且当 `dueCards.length > 45` 时系统强制熔断 `newCardsQuota = 0`。
5. **`filterTag` 库存 Dry-Run 降级**：AI 返回的专项标签若不在当前已导入题包标签池中或未掌握余量 `< 5`，校验器自动回退至 L0 本地最高错因标签，确保播放列表永不抽空。

---

## 四、 V3.1 全模块交互规范精要（已剔除全部原型 Bug）

1. **🎯 今日心流（Today's Flow）**：
   * 进门零配置直接由 L0 引擎按本地 `04:00` 切日生成 3~4 节闯关流；顶栏直接提供 `目标分档位 / 默认倍速` 快捷切换（砍掉一次性 90s 摸底弹窗累赘）；支持沉浸式按节推进与中途秒存暂离。
2. **🧠 FSRS 记忆库**：
   * **1~2 词听力拼写卡**：进卡**自动播音**并展示词性/中文或挖空微语境；桌面端自动 `focus` 输入框（`Enter` 翻面展示字符级红绿 LCS Diff ➔ 数字键 `1~4` 或 `Space` 选高亮推荐项直接切下一张，全程零鼠标）；**iPad 触屏态直接复用底部 `<AntiCheatKeyboard />`**，彻底封死 iOS 原生输入框预测词漏题。拼写有误时**高亮推荐 `[1 忘了重来]`，但保留 `[3 记得良好]` 可点击**。
   * **阅读替换卡 / 3 词以上写作词伙卡**：采用首字母提示或主动回忆翻面自评，不做死板全句字符串相等惩罚。
   * 左上角常驻 **`[↩️ 撤销上一张 (⌘Z)]`**（连同错因账本幂等回滚）。
3. **🎧 听力盲打舱 & 共用 `<AntiCheatKeyboard />`**：
   * 支持英音/美(澳)音与 `1.0x / 1.2x / 1.4x`（`preservesPitch = true`），含核心词快反与真题微语境挖空（带 `ONE WORD AND/OR A NUMBER` 审题提示）。
   * 桌面快捷键：`Space` 正常敲词组空格，**`Tab` 重播音频**，**`Shift+Tab` 半透明偷看 1.2s**，`Enter` 判分；拼错时**立即自动重播一遍正确语音**并要求原地对照正确词形重敲一遍覆盖错误肌肉记忆。
   * iPad `<AntiCheatKeyboard />`：React `memo` 稳定挂载（击键绝不销毁重建键盘 DOM，保障双拇指每秒 6 击零吞字）；配备 `空格 / - / ' / 123数字层`；`⌫` 基于 `onPointerDown/Up/Cancel` 实现长按连续退格；一旦监听到物理蓝牙/妙控键盘按键即自动收起软键盘。
4. **📖 阅读与 TFNG 舱（P1 模块）**：
   * 题干**不做人工分段划线剧透**；原文按独立 Token 渲染，支持鼠标拖拽或首尾点击自由调整明黄荧光笔预览（选错起点可重选，绝不点第 2 下立即报错扣分）；用户点击下方 `TRUE / FALSE / NOT GIVEN` 提交时，一次性结算**定位锚点词覆盖率（Recall ≥ 0.7 且选区长度 ≤ 目标句 × 1.3）+ 逻辑极性拆解**。
5. **✍️🎙️ 说写工坊**：
   * **1:1 机考写作台（P0 上线）**：支持 **Task 1 图表小作文（20m / 150词，`image | markdownTable | svg` 渲染 + Overall 极值脚手架）** 与 **Task 2 议论文大作文（40m / 250词，比较级防跑题脚手架）**；内置可隐藏倒计时器、`spellcheck="false"` 禁红线、`Dexie` 2 秒节流自动存草稿；AI 按 `TR/TA ➔ CC ➔ LR ➔ GRA` 精批，好词伙由用户点击 `[+ 加入记忆库]` 主动入库。
   * **口语 Part 2+3 脱稿连考（P1 模块）**：60s 强制藏稿写 `<=15` 词白板 ➔ 开启 `navigator.wakeLock` 防息屏 ➔ 动态探测 `audio/webm;codecs=opus` / `audio/mp4` 以 `48~64kbps` 分 3 段独立录制落盘（Part 2 120s + 2 道关联 Part 3 无准备 45s 追问）➔ **录完当场支持本机原生回放**，并可异步投递教练端跑 `mlx-whisper` 逐字忠实转写与 `>1.2s` 卡顿体检。
6. **📓 剑桥真题错题 30 秒回流弹窗（P0 上线）**：
   * 线下刷完《剑 15-19》套题后，30 秒选择真题来源与考场死因（拼写漏复数/字数超限/转折干扰/TFNG 脑补/同义替换盲区），一键生成带完整快照的 `fsrsCard` 并驱动明日心流靶向加练。

---

## 五、 V3.1 工程目录结构

```text
/Users/xudehui/code/IELTS/
├── docs/
│   ├── implementation_plan.md         # 本 V3.1 红蓝交叉评审终版定稿
│   ├── interactive_ux_prototype.html  # 可交互 UX 原型参考
│   └── v2_archive/                    # V2 与 V3 初稿历史归档
├── scripts/
│   └── build_starter_pack.py          # 从开源词表一键生成无版权风险公版起步包 starter_public.json
├── web/                               # 🌐 Cloudflare Pages / GitHub Pages 纯静态离线优先 PWA (P0 主战场)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts                 # 集成 vite-plugin-pwa (严禁缓存 status:0 Opaque 音频!)
│   ├── public/
│   │   └── packs/starter_public.json  # 公版核心听力生存词 + 阅读同义替换 + Task 1/2 真题范例
│   └── src/
│       ├── db/
│       │   └── db.ts                  # Dexie 表定义、自包含快照、04:00 切日、迁移码/题包导入导出
│       ├── engine/
│       │   ├── fsrsScheduler.ts       # 官方 ts-fsrs 封装 + 到期旧卡锁定护栏 + 单调时间戳重放
│       │   ├── spellDiff.ts           # 零依赖无副作用 LCS 字符对齐 + 括号可选语法展开 + 错因归类
│       │   └── localPlannerL0.ts      # L0 零配置本地确定性排课引擎
│       ├── components/
│       │   ├── AntiCheatKeyboard.tsx  # memo 稳定挂载防作弊全字符软键盘 (听力舱 & FSRS 拼写卡共用)
│       │   ├── IpadInstallBanner.tsx  # iPad 非 standalone 主屏防丢档提醒 + 一键复制进度迁移码
│       │   └── CambridgeReflowModal.tsx # 剑桥真题模考错题 30 秒回流弹窗
│       ├── providers/
│       │   └── aiCoach.ts             # 60 行通用 OpenAI-Compatible 客户端 (Gemini/DeepSeek/OpenRouter) + 剪贴板免 Key 兜底
│       └── modules/
│           ├── FlowRunnerView.tsx     # 今日心流连续闯关主页
│           ├── FsrsView.tsx           # FSRS 两段式记忆库 (含 1-2 词听力强拼写校验 + ⌘Z + 全键盘流)
│           ├── ListeningView.tsx      # 听力盲打舱 (真人音安全缓存 + TTS 兜底 + 微语境 + 输错重播重敲)
│           └── WritingView.tsx        # Task 1 图表 + Task 2 禁红线机考写作台 (含计时器 + 2s 自动存稿)
└── coach_station/                     # 💻 [P1 第2周接入] 教练 Mac 私教工作站
    ├── supabase_schema_rpc.sql        # sha256 令牌白名单 + SECURITY DEFINER 限流 RPC
    ├── coach_worker.py                # 拉单 + DuckDB 0.05s 聚合 + /tmp 空目录禁工具调 agy/codex (--skip-git-repo-check)
    └── whisper_transcribe.py          # mlx-whisper 逐字忠实转写与 >1.2s 卡顿标注
```

---

## 六、 铁血 P0（4 晚稳拿上线）与 P1 / P2 实施路线图

### 🚀 P0：4 个晚上 ~14 个核心文件交付可用产品（自己与异地朋友立刻在 Web / iPad 主屏开练）
* **Step 1（底座 + 防丢档存储 + 起步语料包）**：初始化 `web/`（Vite + React 19 + TS + Tailwind + `vite-plugin-pwa` + `Dexie.js` + `ts-fsrs`）；落地 `db.ts`（自包含 `CardSnapshot`、`04:00` 切日、题包 `.json` 导入导出、iPad 主屏防呆横幅与一键迁移码）；生成内置无版权争议的 `starter_public.json`。
* **Step 2（无副作用拼写引擎 + 共用防作弊键盘 + FSRS 舱 + 听力盲打舱）**：完成 `spellDiff.ts`（含 `string[]` 与 `(the)` 括号可选答案展开、LCS 错因分类）与 `<AntiCheatKeyboard />`；打通 FSRS 记忆库（全键盘流、`⌘Z` 撤销、单双词拼写卡复用软键盘）与听力盲打舱（安全音频缓存 + TTS 兜底、`Tab` 重听、输错自动重播并原地重敲）+ 剑桥真题错题回流弹窗。
* **Step 3（L0 今日心流连贯闯关器 + Task 1/2 机考写作台）**：实现锁定到期旧卡的 `localPlannerL0.ts` 与首页心流连续闯关进度流；完成 Task 1（图表/表格）+ Task 2 双模写作台（禁拼写红线、20m/40m 计时器、`Dexie` 2 秒自动存草稿）。
* **Step 4（通用 L1 AI 精批排课 + 构建验证与部署配置）**：实现 `aiCoach.ts`（1 个通用 OpenAI-Compatible `fetch` 通吃 Gemini / DeepSeek / OpenRouter + 免 Key 剪贴板复制回填兜底，作文四维精批支持手动点击 `[+ 加入记忆库]`）；全链路 TypeScript 构建零报错校验与静态部署配置就绪。

### ⚡ P1：备考第 2 周平滑插入（数据库与契约已在 P0 预留）
1. **阅读词级自由荧光笔 + `T / F / NG` 二段逻辑舱**（无划线剧透，点 `T/F/NG` 一次性结算锚点覆盖率与极性）；
2. **口语 `Part 2 + Part 3` 脱稿连考舱**（`navigator.wakeLock` 防息屏、`48~64kbps` 动态 `webm/mp4` 3 段独立落盘、本机即刻回放）+ iPad 软键盘横屏左右分体开关 + Cloudflare R2 CORS 双口音离线音频包；
3. **Supabase RPC 限流云信箱 + 教练 Mac `coach_worker.py`**（串联 `DuckDB` + `mlx-whisper` + `/tmp` 空目录无工具调用 `agy -p` / `codex exec --skip-git-repo-check`）。

### 🔪 P2：明确砍掉（备考期坚决不碰）
* 首屏静态算分滑块、90s 一次性摸底测试弹窗、FSRS `staging` 卡片审核状态机、阅读连线消消乐、写作词块拼句积木、前端打包庞大的 `ECDICT`、手写原生 `sw.js`、小样本伪生物钟统计、前台暴露原始 `events.jsonl` 检视器、浏览器端 SQLite/DuckDB WASM。
