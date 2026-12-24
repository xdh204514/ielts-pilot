# IELTS Pilot（雅思领航舱）V4 — 四千词三层分仓与商业级产品体验重构定稿

> [!TIP]
> **V3.2 ➔ V4 产品化蜕变摘要（彻底告别“工程师后台表单感”）**：
> 1. **词库规模从 `331` 词扩至 `4,480` 词三层科学分仓**：① **听力必拼核心词 `1,420` 条**（分 15 章闯关，含 76 条微语境单复数语法填空）；② **阅读核心认知与同义考点词 `2,750` 条**（分 25 个学术单元，后台流式落盘零首屏阻塞，走闪卡快速认词免盲打）；③ **说写十大母题高分词伙 `310` 组**。
> 2. **补齐完整软件系统骨架与档案资产层**：新增「领航总览仪表盘（目标考试倒计时 + 近 28 天学习热力图 + 四科掌握进度条 + 可持久化打勾推进的心流闯关）」、「听力 15 章闯关地图 & 阅读 32 篇通关目录」、「四千词搜索与分单元选词浏览器」以及「历史作文与口语录音档案柜」。
> 3. **物理手感与考场卷面重塑**：听力舱升级为 **`qwerty-learner` 式大号逐字母实时比对舞台 + Web Audio 合成清脆机械键音与过关和弦 + 拼错微震动效 + 首键反应秒数统计**；阅读舱升级为 **1:1 仿剑桥机考左右双栏衬线体卷面**；iPad 防作弊软键盘补齐**双手左右分体拇指布局切换**。
> 4. **100% 清零界面技术黑话**：彻底移除界面上一切底层术语与原生丑陋 `<select>` 下拉框，统一为克制耐看的桌面/iPad 应用视觉体系。

> [!IMPORTANT]
> **V3.1 ➔ V3.2 无妥协修正摘要（零放水铁血定稿）**：
> 1. **自有域名 `204514.xyz` + GitHub Pages 子路径双活兼容**：已购入专属纯数字域名 **`204514.xyz`**（主力绑定 Cloudflare Pages **`https://ielts.204514.xyz`** 国内直连稳，并预留 **`https://audio.204514.xyz`** 挂载 Cloudflare R2 免费 CORS 音频桶）；同时保持全站静态资源、PWA `manifest`（`start_url: './'`, `scope: './'`）与题包 `fetch` 采用相对路径 / `import.meta.env.BASE_URL`，使 GitHub Pages 镜像（`https://<user>.github.io/<repo>/`）零改动同步可用；App Shell 与内置题包走 Workbox **Precache 本地秒开**（严禁 `NetworkFirst` 阻塞首屏）。
> 2. **四科完整闭环重回 P0**：绝不把第一版阉割成“背单词+记事本”——纯前端零后端依赖的 **`ReadingView.tsx`（无划线剧透 + 自由荧光笔预览 + 点 `T/F/NG` 一次性结算锚点覆盖率与极性）** 与 **`SpeakingView.tsx`（60s 藏稿白板 + `wakeLock` + Part 2 & 2 道 Part 3 本地 `48~64kbps` 分 3 段录音 + 当场本机回放）** 全部在 P0 首版交付！（仅把远程 Supabase 云信箱与教练 Mac `mlx-whisper` 自动转写留在 P1）。
> 3. **厚实耐刷的 2 周起步语料包（严禁 10 道 Demo 假题）**：P0 落地 `scripts/build_starter_pack.py` + Schema 强校验，交付 **`>=300` 听力高频词（含 `>=60` 条语法线索微语境挖空句）、`>=30` 组阅读微段落 TFNG、`>=12` 套 Task 1/2 写作母题与图表、`>=6` 组口语串题与 Part 3 追问**。
> 4. **小白脏 JSON 容错 + 撕掉 `/tmp` 伪沙箱幻觉**：剪贴板回填与导包必过代码块抽提 + **`jsonrepair`** 容错修复再入 Zod；诚实界定 `chdir('/tmp')` 防不住 `agy` 按绝对路径读 `$HOME`，规定 P1 `coach_worker.py` 必须套 macOS 内核级 **`sandbox-exec` profile** 物理封禁读取 `$HOME` 私人目录（或对外部文本改走无工具纯 LLM API）。
> 5. **规范与原型 100% 同步**：[interactive_ux_prototype.html](file:///Users/xudehui/code/IELTS/docs/interactive_ux_prototype.html) 同步移除旧版摸底弹窗、`staging` 审核栏、题干双划线剧透与二次点击即报错逻辑，实现图文与代码行为完全一致。

---

## 一、 V2 / V3 / V3.1 盲区与 V3.2 无妥协根治对照表

| 评审维度 | ❌ 之前版本的致命盲区或妥协放水 | ✅ V3.2 无妥协终版方案 |
| :--- | :--- | :--- |
| **1. 无个人域名部署、子路径 404 与离线炸库坑** | • 假设有个人域名绑 Cloudflare Pages；若直接上 `https://<user>.github.io/<repo>/`，硬编码 `/packs/...` 或 `start_url: "/"` 会全量 404，iPad 添加主屏点开即跳根域名 404；<br/>• 导航若配 `NetworkFirst`，国内晚高峰 `github.io` 抽风会导致主屏打开卡白屏 20 秒；<br/>• Workbox 若缓存无 CORS 第三方词典音（`status: 0` Opaque 响应），每条按 **`~7MB` 惩罚计入配额**，刷 150 词即撑爆存储锁死同源 `Dexie.js`！ | • **子路径自适应**：Vite `base: './'`，`manifest.webmanifest` 设 `start_url: './'`, `scope: './'`，所有题包/资源加载统一基于 `import.meta.env.BASE_URL` 拼接；<br/>• **Precache 秒开**：App Shell 与 `starter_public.json` 全部进 Workbox **Precache 本地优先秒开**（后台静默检查更新，绝不阻塞首屏）；<br/>• **音频缓存铁律**：SW 运行时缓存**严禁包含 `status: 0`**（仅限 `statuses: [200]` 的 CORS 音源，如 Cloudflare R2 免费桶或本地 `.zip` 解压音频；无 CORS 词典音仅走浏览器原生 HTTP 磁盘缓存 + 断网 `speechSynthesis` 兜底）。 |
| **2. iPad 双沙箱丢档与多端题包演进坑** | • iPad 普通 Safari 标签页与“添加到主屏幕”后的 standalone PWA 是**两个物理隔离的 IndexedDB**（先在 Safari 刷两天再加主屏会变空号）；<br/>• 电脑导了扩展包但 iPad 没导就同步 `reviewLogs` 会渲染出无题面的“幽灵孤儿卡”崩溃；<br/>• 拿单词拼写 `lemmaHash` 当主键，题包 `v1.1` 勘误改错别字时会引发新旧卡分裂；用 UTC 日期切天导致国内每晚 `20:00` 刷题中途课表被重置。 | • **iPad 主屏前置防呆 + 迁移码双保险**：iPad 非 `standalone` 模式在导包前显著提示“先添加到主屏幕”，并配**「一键复制压缩存档迁移码」**支持随时无损搬家进主屏 PWA；<br/>• **自包含轻快照 `fsrsCards`**：进入复习队列的卡冗余携带 `~300B` 最小题面快照（`word / prompt / answers[] / phonetic / zhHint / contextSentence`），未导扩展包设备照常复习；<br/>• **永久语义主键 `itemId` + `contentHash`**：勘误升级原地更新题面并 100% 继承 FSRS 记忆参数，答案变更标 `errataUpdated`；<br/>• **本地凌晨 `04:00` 切日**（`getStudyDayKey`）+ Replay 时间戳严格单调钳位 `Math.max(lastReviewTs + 1, clientTs)`。 |
| **3. 小白复制脏 JSON 报错 & 云信箱/宿主机真安全边界** | • 非程序员朋友从豆包/Kimi/ChatGPT 网页复制回来的批改结果常含前后废话、Markdown 围栏、中文弯引号与尾逗号，原生 `JSON.parse` 直接报错劝退；<br/>• Supabase 仅靠 `alice-8829` 低熵短码会被枚举拖库与灌爆算力；<br/>• 误以为 `chdir('/tmp/ielts_empty_jail')` 能防数据外带——实则 `agy` CLI 无禁用绝对路径 `read_file` 的参数，恶意 Prompt Injection 仍可按绝对路径读取 `$HOME/.ssh` 写进评语回传！ | • **前端必接 `jsonrepair`**：所有剪贴板回填与外部 JSON 导入先抽提代码块、经 **`jsonrepair`** 自动修复语法瑕疵后再过 `zod` Schema 校验与库存 Dry-Run；<br/>• **高熵令牌 + `SECURITY DEFINER` RPC**：仅对熟人签发 `st_alice_<24位Base62>`（支持 `#token=...` 免敲绑定），库内只存 `sha256` 白名单；禁绝 `anon` 裸表读写，RPC 硬限流 `pending <= 3/日`、作文 `<= 4000` 字、音频**单段 `<= 1.5MB`（整单 `<= 3.0MB`）**，配 5 天 cron ping 防休眠；<br/>• **macOS `sandbox-exec` 内核级隔离**：P1 `coach_worker.py` 调用本地 Agent CLI 时必须外包 **`sandbox-exec -p coach_jail.sb`** 物理封禁读取 `$HOME` 私人目录（`codex exec` 另加 `--skip-git-repo-check --sandbox read-only`），或对外部不可信文本直接走无工具纯 LLM API。 |
| **4. 四科考场完整度与原型交互摩擦** | • V3.1 曾把阅读 TFNG 与口语本地录音砍去 P1，导致首版丧失四科闭环灵魂；<br/>• FSRS 拼写卡在 iPad 调原生 `<input>` 重新露出系统联想词，且对 4 词长词伙做死板 `===` 比对锁死 `Again`；<br/>• 阅读题干双划线提前剧透 `NOT GIVEN`，点第 2 下即报错扣分；<br/>• 口语 32kbps AAC 糊掉 `-s/-ed` 齿音误导语法诊断，2 分钟独白易息屏断录。 | • **四科全部在 P0 闭环上线**（含厚实 2 周起步语料包 `starter_public.json`）；<br/>• **FSRS**：iPad 触屏态**复用 `<AntiCheatKeyboard />`**；正面整词强拼写**仅限 1~2 词听力卡**（进卡自动播音+词性/语境），3+ 词写作词伙改首字母提示/主动提取翻面；拼错**仅高亮推荐 `Again` 绝不禁用 `Good`**；废除 `staging`，改为批改报告内手动点 `[+ 加入记忆库]`；<br/>• **听力**：无副作用纯函数 `spellDiff.ts`，`answers: string[]` + 自动展开剑桥 `(the)` 括号可选词，拼错**立即自动重播语音**并原地重敲，软键盘 `memo` 挂载支持长按退格；<br/>• **阅读（P0）**：题干零划线剧透；自由拖拽/点击调整高亮预览，点 `T/F/NG` 一次性结算**锚点覆盖率（Recall ≥ 0.7 且未乱涂整段）+ 逻辑极性拆解**；<br/>• **说写（P0）**：写作补 20m/40m 计时器 + `Dexie` 2s 自动存稿，Task 1 支持 `svg | markdownTable | image`；口语加 `navigator.wakeLock` 防息屏，动态适配 `webm/mp4` `48~64kbps` 分 3 段独立录制落盘 + **当场本机原生回放**。 |

---

## 二、 V3.2 总体技术架构（无域名子路径兼容 + 四科本地全闭环 + 三层私教）

```mermaid
flowchart TB
    subgraph Client["🌐 纯静态离线优先 PWA (GitHub Pages /<repo>/ 子路径原生兼容 + Precache 秒开)"]
        UI["零黑话四科全闭环响应式界面<br/>今日心流 · FSRS · 听力盲打 · 阅读TFNG · 写作Task1&2 · 口语Part2+3本地录音 · 真题回流"]
        Dexie[("Dexie.js (IndexedDB)<br/>自包含快照 fsrsCards · UUIDv7 reviewLogs · 3段口语录音Blob<br/>本地 04:00 切日 · iPad 主屏防呆 + 一键压缩迁移码")]
        SW[("Workbox Precache + 安全音频缓存<br/>App Shell & starter_public.json 本地秒开<br/>严禁缓存 status:0 Opaque 音频防 7MB/条炸库")]
        L0["⚙️ L0 本地确定性排课引擎<br/>锁死到期旧卡防雪崩 + Top 错因靶向抽题"]
        Adapter["🔌 CoachProvider 网关<br/>1 个通用 OpenAI-Compatible 客户端<br/>+ 剪贴板免 Key 回填 (内置代码块抽提 & jsonrepair 容错)"]
    end

    subgraph Cloud["☁️ 可选免费云端能力"]
        BYOK["🔑 L1 个人 API 直连 (P0 就绪)<br/>Gemini 官方兼容端点 / DeepSeek / OpenRouter<br/>(密钥物理隔离于独立 localStorage)"]
        Supabase[("📮 L2 Supabase 熟人云信箱 (P1 接入 · 5天保活)<br/>sha256(高熵Token) 白名单 + SECURITY DEFINER RPC<br/>硬限流: pending<=3/日 · 作文<=4k字 · 音频单段<=1.5MB")]
    end

    subgraph CoachMac["💻 教练 Mac 私教工作站 (P1 接入 · 无需公网 IP)"]
        Worker["🐍 coach_worker.py<br/>自动拉取云信箱 & 本机 127.0.0.1:8765 配对桥"]
        LocalDB[("SQLite (WAL 多学员隔离)<br/>+ DuckDB (0.05s 聚合日志省 90% Token)")]
        Whisper["🎙️ mlx-whisper (Apple Silicon 本地免费)<br/>48~64kbps 分段音频 -> 逐字忠实转写 + >1.2s 卡顿标注"]
        MacSandbox["🔒 macOS sandbox-exec 内核级沙箱 (coach_jail.sb)<br/>物理封禁读取 $HOME 私人目录 + /tmp 空目录<br/>codex exec --skip-git-repo-check --sandbox read-only / 无工具 LLM"]
    end

    UI <--> Dexie
    UI <--> SW
    Dexie --> L0 -->|"零配置即时生效"| UI
    Dexie --> Adapter
    Adapter -->|"L1: 直连或网页 AI 脏 JSON 粘贴"| BYOK
    Adapter <-->|"L2 (P1): #token=st_xxx"| Supabase
    Supabase <--> Worker
    Worker --> LocalDB
    Worker --> Whisper --> LocalDB
    LocalDB --> MacSandbox -->|"coach_ctl 库存 Dry-Run & FSRS 护栏"| Worker
```

---

## 三、 存储、路径、语料规格与安全护栏铁律

### 1. 无个人域名 `github.io/<repo>/` 子路径零 404 规范
1. **Vite 与 PWA Manifest 相对路径锁死**：
   * `vite.config.ts` 统一配置 `base: './'`（或通过环境变量注入 `/<repo>/`），`vite-plugin-pwa` 的 `manifest` 显式设置 `start_url: './'`, `scope: './'`，图标路径统一使用相对路径 `'icons/icon-192.png'`。
   * 代码内所有 `fetch` 内置题包或静态资源必须写为 ``fetch(`${import.meta.env.BASE_URL}packs/starter_public.json`)``，**全仓禁止出现 `fetch('/...')` 硬编码根路径**。
2. **国内晚高峰离线秒开策略**：
   * `workbox.globPatterns` 将编译后的 JS/CSS/HTML 与 `packs/starter_public.json` 全部纳入 **Precache**；用户只要成功打开过 1 次，后续无论在地铁断网还是晚高峰 `github.io` 超时，点开 iPad 主屏图标均在 **`< 50ms` 本地直接渲染完备界面**。
   * 跨域音频运行时缓存严格限定 `cacheableResponse: { statuses: [200] }`，**绝不包含 `0`**。

### 2. 前端 `Dexie.js` 核心表结构（`web/src/db/db.ts`）
```typescript
export interface CardSnapshot {
  word: string;
  cardKind: 'listening_spell' | 'reading_synonym' | 'writing_collocation';
  prompt: string;
  answers: string[];        // 支持英美双拼数组与剑桥括号可选语法，如 ["(a) youth hostel", "travelling", "traveling"]
  phonetic?: string;
  pos?: string;             // 词性提示，消除 principal/principle 等同音盲打歧义
  zhHint?: string;
  clozePattern?: string;    // 3+ 词长词伙首字母挖空提示，如 "a________ urban traffic c_________"
  contextSentence?: string; // 挖空微语境
  audioUrl?: string;
}

export interface IeltsLocalDB {
  profile: 'id';                                   // singleton: 目标分档位、默认倍速、口音偏好
  items: 'itemId, packId, module, *tags';          // 永久语义主键 itemId (如 starter:listen:0042) + contentHash
  fsrsCards: 'cardId, itemId, due, state, source'; // 内嵌自包含 CardSnapshot (~300B) + errataUpdated 标记，防孤儿卡白屏
  reviewLogs: 'eventId, cardId, clientTs, synced'; // UUIDv7 事件日志 (Replay 钳位: Math.max(lastTs + 1, clientTs))
  mistakeLedger: 'eventId, dayKey, module, *errorTags, synced'; // 无副作用纯函数归因账本
  submissions: 'subId, module, taskType, status, createdAt';    // 写作草稿/精批 & 口语 3 段独立录音 Blob (part2, part3_q1, part3_q2)
  studyPlans: 'dayKey, source';                    // 按本地时区凌晨 04:00 切日的 dayKey 主键
}
```

### 3. P0 内置公版起步题包 `starter_public.json` 最低内容硬指标（够刷 2 周，拒绝玩具数据）
由 `scripts/build_starter_pack.py` 生成并通过强类型 Schema 校验（零商业教辅原文抄袭，基于公版高频学术词表与原创考场同构题编写）：
* **🎧 听力语料（`>= 300` 条）**：
  * 分类覆盖：`plural_trap`（复数 `-s/-es/-ies` 变形）、`double_consonant`（双写辅音高频错词）、`proper_calendar_geo`（星期/月份/洲名/常见学术场景词）、`number_postcode`（英式邮编/电话/日期金额混报）、`academic_core`（Part 3/4 学术高频词）；
  * 必须原生包含英美双拼别名（如 `["centre", "center"]`）与括号可选词（如 `["(the) reception desk"]`）；
  * 其中 **`>= 60` 条必须带有微语境挖空短句（`contextBefore / contextAfter / wordLimitHint`）**，训练冠词 `a/an`、量词 `various/several` 与主谓一致的单复数语法预判。
* **📖 阅读微距寻宝 + TFNG（`>= 30` 组）**：
  * 每组含 `60 ~ 85` 词原创学术微段落（涵盖环境生态、城市交通、心理认知、工业历史、教育科技、生物演化等剑桥高频题材）+ 1 条无划线剧透的命题陈述；
  * 答案均衡分布于 `TRUE`（10 组同义改写）、`FALSE`（10 组因果倒置/绝对词偷换/极性反义）、`NOT GIVEN`（10 组比较级对象未提及/主观目的未提及）；
  * 每组精确标注 `anchorTokenIndices`（供 Recall ≥ 0.7 定位结算）、`paraphrasePairs`（题干⇄原文词伙对照，支持一键转入 FSRS）与中文考场逻辑拆解。
* **✍️ 机考写作题库（`>= 12` 套）**：
  * **Task 1（`>= 6` 套）**：覆盖动态多折线 SVG 图、分组柱状 SVG 图、静态对比 Markdown 数据表、生命周期/生产工序结构表，每套配 `Overall` 总体趋势与极值踩分要点 + 3~4 个地道数据趋势词伙；
  * **Task 2（`>= 6` 套）**：覆盖政府预算取舍（`rather than`）、科技利弊比较（`outweigh`）、教育职责双边讨论、环保经济平衡、城市化与犯罪预防，每套配防跑题审题警示 + 4~5 个高分学术词伙（可直接点 `[+ 加入记忆库]`）。
* **🎙️ 口语串题与 Part 2+3 连考库（`>= 6` 组）**：
  * 6 个高复用度个人经历串题骨架（解决棘手技术/生活难题、难忘的跨城出行、帮助他人的经历、坚持掌握的新技能、受启发的人物、闹中取静的场所），每个骨架列出可串联的 Part 2 题卡要求 + **2 道强关联抽象社会层面 Part 3 考官追问** + 地道口语地道表达词伙。

### 4. 小白脏 JSON 容错与教练端真沙箱护栏
1. **脏 JSON 提取与自动修复管线（`parseDirtyAiJson.ts`）**：
   * 用户从任意网页版免费 AI 粘贴回来的文本，依次执行：① 正则剥离 ` ```json ... ``` ` 代码围栏或定位最外层 `{ ... }`；② 经 **`jsonrepair`** 自动修复中文全角引号、尾随逗号、未转义换行与单引号；③ `zod` 强类型校验；④ `filterTag` 题库库存 Dry-Run 与 FSRS 到期旧卡锁定护栏覆写。即便小白多复制了“好的，以下是为你生成的复盘结果：”也能一次静默成功！
2. **教练端 macOS `sandbox-exec` 物理隔离（P1 铁律）**：
   * 明确承认单纯 `chdir('/tmp/ielts_empty_jail')` 防不住 `agy` CLI 调绝对路径读文件工具。
   * P1 落地 `coach_station/` 时：一方面云信箱仅接受预授信熟人的 `sha256` 高熵令牌并由 Postgres `SECURITY DEFINER` RPC 限流；另一方面 `coach_worker.py` 在 macOS 上必须通过 `sandbox-exec -f coach_jail.sb` 启动子进程（在内核层 `(deny file-read* (subpath "/Users/<user>"))` 仅白名单放行二进制依赖与 `/tmp/ielts_empty_jail` 单次输入输出文件，对 `codex exec` 同步传 `--skip-git-repo-check --sandbox read-only`），或直接调用零工具纯文本 API。

---

## 四、 V3.2 全模块交互定稿规范（已与 HTML 原型 100% 对齐）

1. **顶栏与导航**：
   * 6 大一级导航：**`🎯 今日心流` · `🧠 记忆库` · `🎧 听力盲打` · `📖 阅读TFNG` · `✍️🎙️ 说写工坊` · `📮 私教与题包`**；
   * 顶栏内联快捷切换 **`目标分档位（6.0 / 6.5 / 7.0+）`** 与 **`记真题错题`**（彻底移除一次性 90s 摸底弹窗）；iPad 非 standalone 态顶部展示主屏安装指引与**「一键复制存档迁移码」**。
2. **🧠 FSRS 记忆库**：
   * **无 `staging` 干扰**：所有入库卡片均来自用户真实错题、真题错题回流或用户在批改/解析页主动点击 `[+ 加入记忆库]`；
   * **1~2 词听力拼写卡**：进卡自动播音并给词性/释义或微语境；桌面端自动聚焦输入框（`Enter` 翻面看红绿字符级 Diff ➔ 数字键 `1~4` 或 `Space` 选推荐档秒切下一张）；**iPad 触屏态直接唤出底部共用 `<AntiCheatKeyboard />`**（绝不弹系统原生联想键盘！）；拼错仅高亮推荐 `[1 忘了重来]`，不硬禁用 `[3 记得良好]`；
   * **阅读同义卡 / 3+ 词写作词伙卡**：正面展示核心词或首字母挖空提示，两段式主动回忆翻面打分；左上角常驻 `[↩️ 撤销上一张 (⌘Z)]`（同步回滚错因计数）。
3. **🎧 听力盲打舱**：
   * 支持英/美(澳)音与 `1.0x / 1.2x / 1.4x`（`preservesPitch = true`），融合孤立核心词与微语境短句挖空；
   * `Space` 正常敲空格，`Tab` 重播音频，`Shift+Tab` 偷看 1.2s，`Enter` 判分；`normalizeAnswers` 原生支持大小写宽容、英美双拼与 `(the)` 括号可选词；拼错时**立即自动重播正确读音**并强制原地对照重敲一遍；
   * iPad `<AntiCheatKeyboard />` 独立 `memo` 挂载（全字符含空格/`-`/`'`/`123`、长按连续退格 `⌫`、检测到物理蓝牙键盘按键立即自动收起）。
4. **📖 阅读与 TFNG 舱（P0 首版交付）**：
   * 题干**零人工划线剧透**；原文按独立 Token 渲染（保留标点可读性，无前导空格脏数据）；
   * 用户通过鼠标拖拽或点选首尾词自由调整明黄色荧光笔选区预览（点已选锚点可取消重选，**绝不在第 2 次点击时立即报错扣分**）；
   * 用户选好定位区间后，直接点击下方 **`[TRUE] / [FALSE] / [NOT GIVEN]`** 提交，系统**一次性合并结算**：“① 荧光笔选区对核心锚点词的覆盖率（`Recall ≥ 0.7` 且选区未超过全文 45% 乱涂） + ② `T/F/NG` 逻辑极性正误”，当场给出对比拆解并支持一键将同义替换词伙 `[+ 加入记忆库]`。
5. **✍️🎙️ 说写工坊（P0 首版交付）**：
   * **1:1 机考写作台**：`Task 1 (20m/150w · SVG图表/Markdown表格)` 与 `Task 2 (40m/250w)` 双模切换；带**可暂停/重置倒计时器**、禁拼写红线、`Dexie` 2 秒节流自动存草稿（局部状态更新字数零丢焦）；精批报告按 `TR/TA ➔ CC ➔ LR ➔ GRA` 排序，好词伙带 `[+ 加入记忆库]` 按钮。
   * **口语 Part 2+3 本地脱稿连考舱**：① **60s 准备期**强制隐藏参考思路，仅允许敲 `<=15` 词白板提纲；② **Part 2 (120s) + Part 3 抽象追问 × 2 (各 45s)** 开启 `navigator.wakeLock` 防息屏，动态探测 `audio/webm;codecs=opus` 或 `audio/mp4` (`48~64kbps`) **分 3 段独立录制并即时落盘 `Dexie`**；③ **当场本机原生音频回放条 + 自检清单**（支持单段重录，不依赖任何后端即可每日完成脱稿卡顿自查）。

---

## 五、 V3.2 项目工程目录结构

```text
/Users/xudehui/code/IELTS/
├── docs/
│   ├── implementation_plan.md         # 本 V3.2 无妥协终版规范
│   ├── interactive_ux_prototype.html  # 与 V3.2 100% 行为对齐的可交互 HTML 原型
│   └── v2_archive/                    # V2 / V3 / V3.1 历史版本归档
├── scripts/
│   └── build_starter_pack.py          # 产出并强校验厚实公版题包 (300+听力/30+阅读TFNG/12+写作/6+口语)
├── web/                               # 🌐 P0 完整四科离线优先 PWA (相对路径适配 github.io/<repo>/)
│   ├── index.html
│   ├── package.json                   # react 19, dexie, ts-fsrs, jsonrepair, zod, lucide-react, vite-plugin-pwa
│   ├── vite.config.ts                 # base: './', Precache App Shell & starter_public.json, 严禁缓存 status:0
│   ├── public/
│   │   └── packs/starter_public.json  # 够刷 2 周的厚实四科公版起步语料包
│   └── src/
│       ├── types/pack.ts              # 题包、卡片快照与 AI 契约 Zod Schema
│       ├── db/db.ts                   # Dexie 存储、04:00 切日、自包含快照、压缩迁移码 & 题包导入导出
│       ├── engine/
│       │   ├── fsrsScheduler.ts       # ts-fsrs 封装 + 到期旧卡锁定护栏 + 单调时间戳重放
│       │   ├── spellDiff.ts           # 纯函数 LCS 字符对齐 + (the) 括号可选词展开 + 错因分类
│       │   ├── localPlannerL0.ts      # L0 零配置四科闭环自适应排课器
│       │   └── parseDirtyAiJson.ts    # 代码块提取 + jsonrepair 脏 JSON 修复 + Zod & 库存 Dry-Run
│       ├── components/
│       │   ├── AntiCheatKeyboard.tsx  # memo 稳定挂载防作弊全字符软键盘 (听力舱 & FSRS 拼写卡共用)
│       │   ├── IpadInstallBanner.tsx  # iPad 非主屏防丢档横幅 + 一键复制/粘贴存档迁移码
│       │   └── CambridgeReflowModal.tsx # 剑桥真题套题错题 30 秒回流弹窗
│       ├── providers/
│       │   └── aiCoach.ts             # 通用 OpenAI-Compatible 客户端 + 网页免费 AI 剪贴板复制/脏 JSON 回填
│       └── modules/
│           ├── FlowRunnerView.tsx     # 今日心流四科连贯闯关主页
│           ├── FsrsView.tsx           # FSRS 记忆库 (1-2词强拼写复用软键盘 + ⌘Z 幂等回滚 + 全键盘流)
│           ├── ListeningView.tsx      # 听力盲打舱 (安全音频播放 + 微语境挖空 + 输错重播重敲)
│           ├── ReadingView.tsx        # [拉回P0] 阅读无剧透自由荧光笔预览 + T/F/NG 一次性双结算舱
│           ├── WritingView.tsx        # Task 1/2 禁红线机考写作台 (含倒计时器 + 2s 自动存稿 + 词伙入库)
│           ├── SpeakingView.tsx       # [拉回P0] 口语 60s 藏稿 + WakeLock + Part2&3 分3段录音与本机即刻回放
│           └── SyncSettingsView.tsx   # 三层私教配置、剪贴板交互台、题包导入与备份中心
└── coach_station/                     # 💻 [P1 第2周接入] 教练 Mac 自动化私教工作站
    ├── supabase_schema_rpc.sql        # sha256 高熵令牌白名单 + SECURITY DEFINER 限流 RPC
    ├── coach_jail.sb                  # macOS sandbox-exec 内核级配置文件 (封禁读取 $HOME 私人目录)
    ├── coach_worker.py                # 拉单 + DuckDB 0.05s 聚合 + sandbox-exec 调 codex (--skip-git-repo-check)
    └── whisper_transcribe.py          # mlx-whisper 逐字忠实转写与 >1.2s 卡顿标注
```

---

## 六、 P0 / P1 / P2 无妥协实施路线图

### 🚀 P0：完整四科离线 PWA + 厚实 2 周公版题包 + L0/L1 私教闭环（首版一次到位）
1. **厚实语料生产与校验**：编写并运行 `scripts/build_starter_pack.py`，生成并通过 Schema 校验的 `web/public/packs/starter_public.json`（`>=300` 听力词含 `>=60` 微语境句、`>=30` 阅读微段落 TFNG、`>=12` Task 1/2 写作题、`>=6` 口语串题与 Part 3 追问）。
2. **子路径兼容离线工程底座**：搭建 `web/`（`base: './'` + `vite-plugin-pwa` Precache 秒开 + 禁缓存 `status: 0` 音频 + GitHub Actions 自动发布 GitHub Pages 工作流）；实现 `db.ts`（自包含 `CardSnapshot`、`04:00` 切日、iPad 主屏防呆与一键压缩迁移码、`.json` 扩展题包导入）。
3. **四科全真训练模块全量落地**：
   * **`FsrsView` + `<AntiCheatKeyboard />`**：1~2 词听力卡进卡自动播音、桌面全键盘流、iPad 复用防作弊软键盘、长词伙首字母提示、`⌘Z` 幂等撤销；
   * **`ListeningView` + `spellDiff`**：括号可选词与英美双拼宽容、`Tab` 重听、输错自动重播并原地重敲、长按连续退格；
   * **`ReadingView`**：零划线剧透、自由拖拽/点选荧光笔预览、点 `T/F/NG` 一次性结算锚点覆盖率与逻辑极性、同义词伙一键入库；
   * **`WritingView` & `SpeakingView`**：Task 1/2 倒计时 + 2 秒自动存草稿 + 批改好词伙一键入库；口语 60s 藏稿白板 + `wakeLock` + `48~64kbps` 动态 `webm/mp4` 3 段独立录音落盘 + 当场本机回放自查；
   * **`FlowRunnerView` & `CambridgeReflowModal`**：锁死到期旧卡的四科连贯闯关播放列表 + 剑桥模考错题 30 秒回流。
4. **L0 本地排课 + L1 通用 OpenAI 兼容直连 & `jsonrepair` 剪贴板免 Key 闭环**：零后端即可跑通每日自动靶向调课、网页免费 AI 脏 JSON 粘贴回填与作文四维精批。

### ⚡ P1：跨网云信箱与教练 Mac 本地算力自动化（备考第 2 周平滑接入）
1. **Supabase `SECURITY DEFINER` RPC 云信箱**：签发 `st_<name>_<24位Base62>` 熟人令牌，解锁多设备自动事件溯源同步与口语/作文异步投递（单段音频 `<= 1.5MB`，配 5 天保活 Action）；
2. **教练 Mac `coach_station/`**：`DuckDB` 毫秒级日志聚合 + `mlx-whisper` 口语逐字卡顿转写 + `sandbox-exec -f coach_jail.sb` 内核级隔离调用无头 Agent 自动回传；
3. **Cloudflare R2 CORS 真人双口音离线音频扩展包（`.zip` `fflate` 流式导入）** 与 iPad 软键盘横屏分体拇指开关。

### 🔪 P2：明确砍掉（坚决不碰）
* 首屏静态算分滑块、一次性 90s 摸底弹窗、FSRS `staging` 卡片审核状态机、阅读连线消消乐、写作词块拼句积木、前端打包庞大的 `ECDICT`、手写原生 `sw.js`、前台暴露原始 `events.jsonl` 检视器、浏览器端 SQLite/DuckDB WASM。
