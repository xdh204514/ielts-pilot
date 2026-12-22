# IELTS Pilot（雅思领航舱）V3 — 魔鬼评审重构版完整架构与交互规范

> [!IMPORTANT]
> **V2 ➔ V3 架构范式升级摘要**：V3 彻底解决了 V2“只适合程序员单机局域网自用、iPad HTTP 沙箱无法录音与离线、教研漏掉考场核心失分点、多数据源并发裂脑”四大死穴。系统升级为 **「GitHub Pages 纯静态离线优先 PWA（`Dexie.js`） + 合规题包导入协议 + 三层可插拔 AI 私教（本地规则保底 / 自配 API / 云信箱联动教练 Mac `DuckDB` + `mlx-whisper` + `Antigravity/Codex` 无头接单）」**，让普通考生点开链接即用，同时保留教练端零 API 成本的本地旗舰 Agent 批改流水线。

---

## 一、 V2 魔鬼评审核心问题与 V3 彻底修正对照表

| 评审维度 | ❌ V2 方案的致命盲区与深坑 | ✅ V3 定稿的根治方案 |
| :--- | :--- | :--- |
| **1. 部署分发与 iPad 沙箱限制** | 依赖 Mac 常驻跑 `python3 server.py` 暴露 `http://192.168.x.x:8765`：异地朋友无法访问、校园网 AP 隔离不通；且非 HTTPS 下 **iPad Safari 直接封杀 `ServiceWorker` 离线缓存与 `getUserMedia` 页内麦克风录音**。 | 前端改为 **100% 纯静态离线优先 PWA**，免费托管于 **GitHub Pages**（自带正规 `https://` 证书，iPad 满血解锁主屏离线与页内录音）。采用**「纯净训练器空壳公开托管 + 扩展题包 `.json` 私发导入」**，零服务器成本且彻底规避商业教辅版权风险。 |
| **2. 本地存储与丢档隐患** | 纠结浏览器端 SQLite/DuckDB WASM（体积大、GitHub Pages 缺 `COOP/COEP` 响应头、OPFS 多开标签页锁死）；忽略 Safari 7 天 ITP 自动清理缓存风险。 | **前后端存储各司其职**：<br/>• **浏览器端（Web/iPad）**：采用轻量 **`Dexie.js`（原生 IndexedDB）** + 启动调用 `navigator.storage.persist()` + iPad 强引导“添加到主屏幕”防丢档；<br/>• **教练 Mac 工作站**：用 **`SQLite` (WAL)** 管多用户档案与任务状态 + **`DuckDB`** 一行 SQL 秒算学员 JSON 日志分位数喂给 AI，省 90% Token。 |
| **3. 普通用户与本地 AI 的断层** | 要求用户在终端跑 `cd ... && codex "复盘"`，非程序员 100% 无法使用；多用户共享时缺少数据隔离，且 iPad 同步等待 30 秒息屏即断连。 | 统一 `CoachProvider` 契约，提供 **三层渐进式私教引擎**：<br/>• **L0 本地确定性算法（默认零配置）**：无需 AI 即可秒算错因并重排明日保底课表；<br/>• **L1 自配模型 API（BYOK）**：内置支持 CORS 的厂商下拉预设（Gemini 免费层 / DeepSeek / OpenRouter），密钥与业务备份物理隔离；<br/>• **L2 教练端 Antigravity / Codex 接单**：同机直连 `127.0.0.1:8765`（带 Pairing Token 鉴权），异地学员走 **Supabase 免费云信箱异步队列**（顺带解决学员多端同步），教练 Mac 后台 `coach_worker.py` 自动拉单、无头只读调用 `agy -p` / `codex exec --sandbox read-only` 并回传结果。 |
| **4. 雅思四科考场致命盲区** | ① 听力用机械失真的 `speechSynthesis` 读孤立词，大小写死板判错，`Space` 重听与敲空格冲突；<br/>② 阅读预切 4 大块泄题，且漏掉 `FALSE vs NOT GIVEN` 逻辑判断；<br/>③ 写作漏掉占 1/3 分值的 **Task 1 小作文**；<br/>④ 口语只背 Part 2 串题无转写、无 Part 3 追问易被判 `Memorised`；<br/>⑤ 与《剑桥真题》整套模考脱节。 | ① **听力**：改用预缓存真人英/澳音离线音频包 + **微语境短句挖空（含字数上限审题）**；大小写宽容判分；`Tab` 重听释放空格；`jsdiff` + `ECDICT` 词形表精准归因；iPad 补齐 `空格 / - / ' / 123` 分体防作弊键盘并支持蓝牙键盘自动收起；<br/>② **阅读**：废除四选一预切片，改为**词级 Token 自由划选区间** + 必答 **`TRUE / FALSE / NOT GIVEN` 极性判断**；<br/>③ **写作**：补齐 **Task 1（图表 20m/150w）+ Task 2（议论文 40m/250w）** 双模，优先批改 TR/TA 扣题与 CC 衔接；<br/>④ **口语**：Part 2 录完**强制连考 2 道关联 Part 3 即兴追问**，`32kbps` 压缩上传经教练 Mac **`mlx-whisper`** 4 秒转写带卡顿（`>1.2s`）与时态诊断文稿；<br/>⑤ **真题衔接**：新增**「剑桥真题套题错题 3 分钟回流台」**。 |
| **5. FSRS 自欺与 AI 调课雪崩** | 听力错词卡靠“脑内默想翻面”存在严重再认幻觉；AI 随意增减卡量会打爆 FSRS 复习队列引发次日积压雪崩；AI 编造不存在的 `filterTag` 会令前端抽到 0 题。 | ① **拼写错词卡正面强制输入框校验**，回车翻面标红字符 Diff，拼错锁死 `Again`；<br/>② **FSRS 配额铁律**：已到期旧卡（Due）拥有最高优先级不可削减，AI 仅可调控每日新卡上限（0~10 张，`due > 45` 自动熔断新卡）；<br/>③ AI 注入新卡先进 `staging` 审核态，且课表必过库存 Dry-Run 校验器。 |

---

## 二、 V3 总体技术架构（GitHub Pages 静态端 + 云信箱 + 教练 Mac 工作站）

```mermaid
flowchart TB
    subgraph Client["🌐 纯静态离线优先 PWA (GitHub Pages · Web & iPad 主屏模式)"]
        UI["零黑话响应式界面<br/>90s 摸底定级 · 今日心流 · 四科实战 · 真题错题回流"]
        Dexie[("Dexie.js (IndexedDB)<br/>storage.persist() 防清理<br/>单用户独立日志/FSRS/题包/录音")]
        L0["⚙️ L0 本地规则自适应引擎<br/>分设备计算 P50 延迟 · 秒出明日保底课表"]
        Adapter["🔌 CoachProvider 统一网关<br/>buildCoachPayload() (<2500 Tokens) + Zod 强校验"]
    end

    subgraph Cloud["☁️ 可选免费中转层 (零服务器运维)"]
        BYOK["🔑 L1 用户自配模型 API<br/>Gemini Free / DeepSeek / OpenRouter<br/>(浏览器 CORS 直连)"]
        Supabase[("📮 Supabase 免费云信箱<br/>1. 学员多设备加密增量同步<br/>2. pending/done 异步批改任务队列")]
    end

    subgraph CoachMac["💻 教练 Mac 私教工作站 (仅需你的电脑安装 · 无需公网 IP)"]
        Worker["🐍 coach_worker.py / local_bridge.py<br/>127.0.0.1:8765 (同机Token鉴权) & 自动拉取云信箱"]
        LocalDB[("SQLite (WAL 多学员档案隔离)<br/>+ DuckDB (毫秒级聚合学员 JSON 日志)")]
        Whisper["🎙️ mlx-whisper (Apple Silicon 本地免费)<br/>32kbps 音频 -> 逐词时间戳 + >1.2s 卡顿 & WPM 诊断"]
        Agents["🧠 无头只读 Agent 调用 (零 RCE 风险)<br/>agy -p --output-format json<br/>codex exec --sandbox read-only --output-schema"]
    end

    UI <--> Dexie
    Dexie --> L0 -->|"零配置即时生效"| UI
    Dexie --> Adapter
    Adapter -->|"模式 1: 学员填了自己的 Key"| BYOK
    Adapter <-->|"模式 2A: 异地学员填专属学员码"| Supabase
    Adapter <-->|"模式 2B: 你自己同机或局域网配对"| Worker
    Supabase <-->|"Mac 开机自动向外 HTTPS 拉单 & 回写"| Worker
    Worker --> LocalDB
    Worker -->|"口语录音"| Whisper --> LocalDB
    LocalDB -->|"浓缩 20 行精准统计表 + 合法 Tag 枚举"| Agents
    Agents -->|"coach_ctl 校验库存与 FSRS 护栏"| Worker
```

---

## 三、 存储、同步与防坏账安全护栏规范

### 1. 前端 `Dexie.js` 表结构与防丢档铁律
```typescript
// src/db/schema.ts (Dexie.js IndexedDB 核心表，彻底与 API Key 凭证物理隔离)
export interface IeltsLocalDB {
  profile: 'singleton';          // 昵称、目标分(总分+四科小分)、考试日期、当前语速档位、学员同步码
  decks: 'deckId, category';     // 内置公版词包 + 用户导入的扩展题包 JSON
  audioCache: 'audioKey';        // 离线缓存的真人英音/澳音 MP3 Blob
  fsrsCards: 'cardId, due, state, source, stagingStatus, lemmaHash'; // ts-fsrs 状态 + AI 注入审核态
  reviewLogs: 'eventId, cardId, clientTs, synced';                   // UUIDv7 事件溯源日志 (防多端覆盖丢进度)
  telemetryEvents: 'eventId, ts, module, deviceType, isIdle, synced';// 行为遥测 (区分 physical-kb 与 touch-pad)
  submissions: 'subId, type, status, createdAt';                     // Task1/Task2 作文与口语 32kbps 录音及批改回执
  studyPlans: 'planDate, source';                                    // L0 本地保底课表 / AI 升级课表
}
```
* **API Key 物理隔离**：用户自配的 `apiKey` 仅存于独立 `localStorage['ielts_pilot_vault_v3']`，任何“导出备份 / 上传云信箱”函数硬编码只读取 `Dexie` 表，从根源杜绝分享进度时泄露密钥。
* **多端 FSRS 事件溯源合并**：同一学员在电脑与 iPad 切换时，同步层仅追加合并 `reviewLogs`（按 `UUIDv7` 幂等去重）；若同一 `cardId` 存在双端离线并发复习，按 `clientTs` 排序重放（Replay）`ts-fsrs` 计算最新卡片状态，绝不粗暴覆盖。

### 2. AI 私教调课与卡片注入的 4 道硬编码护栏（`coachGuardrails.ts` & `coach_ctl.py`）
1. **多学员物理沙箱防串台**：教练端 Mac 目录严格按 `coach_workspace/users/<student_code>/` 分桶；每次调用 `agy -p` 或 `codex exec` 均为**无状态独立进程**（严禁传 `-c` 续接会话），头部显式注入该学员个人画像。
2. **FSRS 防雪崩配额锁**：
   * 今日 `dueCards`（已到期旧卡）全部进入心流第 1 节（按 15 张微批次切分），**AI 无权调低到期旧卡复习数**；
   * AI 仅被允许输出 `newCardsQuota`（范围 `0 ~ 10`）；当系统检测到 `dueCards.length > 45` 时，自动强制覆写 `newCardsQuota = 0`，优先清库存。
3. **`filterTag` 库存 Dry-Run 校验**：在 `buildCoachPayload()` 输入给 AI 时，显式附上当前题库可用标签及未掌握余量（如 `{"plural_ies": 34, "number_postcode": 28, "tfng_comparison": 19}`）；回写时若 AI 编造了不存在的标签或余量不足，校验器自动降级回退至 L0 最高错因标签，确保前端永远不会抽到空列表。
4. **Local Bridge 零 RCE 安全锁**：`local_bridge.py` 默认仅监听 `127.0.0.1:8765`（开启局域网扫码时强制校验随机 32 位 `Bearer Pairing Token` + 严格 CORS 白名单）；服务端锁死系统 Prompt 模板，且调用 `codex exec --sandbox read-only` / `agy -p` 纯标准输入输出流，不授予文件写入与任意 Shell 权限。

---

## 四、 V3 全模块交互设计规范（去极客黑话 + 双端人体工学 + 考场真闭环）

### 0. 首次 90 秒破冰摸底向导（替代 V2 首屏常驻的静态算分器）
* 新用户首次打开不弹任何 API 配置框，只做 3 步轻量定级：
  1. **选目标总分与小分底线**（如 `总分 6.5 / 单科不低于 6.0`，算分进位规则浓缩为一行动态提示，随时可在顶部 `?` 查看）；
  2. **5 词梯度盲听快测**（从基础 `library`、`Wednesday` 到 `accommodation`、`SW1A 2AA`）+ **1 道真题阅读替换定位**；
  3. **自动定档**：基础薄弱者初始化为 `1.0x 跟打辅助 + 20分钟轻量流`；有底子者直接进入 `1.2x 纯盲听 + 真题微距 TFNG + 28分钟标准流`，立刻开启第 1 节正反馈体验。

### 1. 「🎯 今日心流（Today's Flow）」—— 双引擎无缝接力的播放列表
* **顶部私教卡**：采用真实可验证的进步指标（如 *“近 3 日名词复数漏听率从 40% 降至 14%，已彻底攻克 9 个曾错顽固词”*），杜绝小样本虚标百分比；清晰标注当前课表来源（`⚙️ 本地自适应引擎已就绪` 或 `✨ 教练 AI 深度定制已同步`）。
* **4 节连贯闯关流**：`① FSRS 到期闪卡（含拼写强校验）` ➔ `② 听力靶向连播（孤立高频词 + 微语境短句挖空）` ➔ `③ 阅读真题微距寻宝 + TFNG 逻辑判断` ➔ `④ 输出微练（Task 1/2 句子与机考写作 或 口语 Part 2+3 连考）`。

### 2. 「🧠 FSRS 记忆库」—— 强制拼写破除再认幻觉 + AI 补弱卡审核
* **差异化正面校验**：
  * **阅读替换卡**：正面看核心词想同义改写，支持两段式 `[显示答案 (Space)]` ➔ `[1~4 档间隔评分]` + 左上角 `[↩️ 撤销上一张 (⌘Z)]`。
  * **听力拼写错词卡 / 核心词伙卡**：正面**直接内嵌拼写输入框**，敲完按 `Enter` 自动翻面并展示**字符级红绿对比 Diff**（如 `ac[c]ommodation` 精准标出漏掉的第一个 `c`）；**只要拼写有误，系统自动高亮推荐 `[1 忘了重来]`**，彻底消灭“脑子里以为自己拼对了”的虚假熟练度。
* **Staging 审核横幅**：若是 AI 私教根据作文/错题新注入的卡片，首次亮相顶部带柔和标签 `[✨ 私教定制补弱卡 · 采纳进记忆库 | ✕ 无需此卡]`。

### 3. 「🎧 听力盲打舱」—— 真人多口音 + 语境语法预判 + iPad 双态人体工学键盘
* **音源与题型升级**：采用离线缓存的真人英音/澳音音频（单例 `<audio>` 预解锁连播，设置 `preservesPitch = true`）；每个章节由 **70% 核心词快反 + 30% 真题微语境填空（带 `ONE WORD AND/OR A NUMBER` 审题约束与单复数语法线索）** 组成。
* **考场对齐判分与无冲突快捷键**：
  * **大小写宽容**：输入 `wednesday`、`Wednesday` 或机考推荐的全大写 `WEDNESDAY` 均直接判对（专有名词小写仅弹非阻塞浅黄提示，不打断连播）；拼错则触发 `qwerty-learner` 式**原地对照正确词形重敲一遍**覆盖错误肌肉记忆。
  * **快捷键修正**：桌面端聚焦输入框时，`Space` 正常输入词组空格（如 `youth hostel`），**单击 `Tab` 重播音频**，**`Shift + Tab` 半透明偷看 1.2 秒**，`Enter` 提交判分。
* **iPad 端满血适配**：
  * **外接蓝牙/妙控键盘自动感知**：一旦捕获物理键盘按键事件，立刻折叠屏幕软键盘释放全屏视野；
  * **分体式防作弊大键帽触控键盘**：无系统联想词剧透、零页面顶跳；绑 `onPointerDown` 零延迟防双拇指吞字；完整配备 **`空格`、连字符 `-`、撇号 `'`、`123` 数字键盘切换、长按连续退格 `⌫`**；横屏支持切换**「左右分体拇指布局」**；且触屏输入延迟单独记为 `touch-pad` 设备分桶，绝不与桌面机械键盘混算超时。

### 4. 「📖 阅读寻宝舱」—— 词级自由荧光笔 + `T / F / NG` 二段逻辑锤炼
* 废除 V2 预先切成 4 大块暴露边界的假荧光笔交互，改为**两步连贯实战**：
  * **第一步（词级定位）**：真题 60~80 词原文按**独立单词 Token** 渲染。桌面端鼠标拖拽（或点首词+点尾词）、iPad 端手指“点选首词 ➔ 点选尾词”染上仿机考明黄荧光笔（规避 iOS 原生长按弹出系统翻译菜单作弊），按与标准答案区间 **词级交并比（IoU ≥ 0.6）** 判定定位成功。
  * **第二步（逻辑极性必答）**：定位命中后，当场展开追问：**「对比这句原文，上方题干陈述属于 `TRUE` / `FALSE` / `NOT GIVEN`？」** 选错立刻拆解逻辑陷阱（如：*“原文只说工业区空气恶化，从未比较‘铁路与公路谁污染更大’——属于典型的比较关系未提及 `NOT GIVEN`，切忌脑补成 `FALSE`！”*）。

### 5. 「🎙️✍️ 说写工坊」—— Task 1+2 全真机考台 & 口语 Part 2+3 防背诵连考
* **1:1 无纠错机考写作台（新增 Task 1 小作文同台支持）**：
  * 顶部切换 **`Task 1 图表小作文 (20min / 150词 · 支持动态折线/柱状图、静态表格、流程图、地图题展示与客观数据极值句型脚手架)`** 与 **`Task 2 议论文大作文 (40min / 250词 · Simon 四段式可开关脚手架)`**。
  * 作答区严格锁定无拼写红线纠错，独立局部状态更新字数（彻底修复 V2 输入重绘丢光标 Bug）。
  * AI 批改报告严格按官方四维权重输出：**`TR/TA（是否跑题/漏掉 rather than 比较或遗漏图表极值）` ➔ `CC（句间逻辑与指代）` ➔ `LR（地道词伙替换建议，可一键收入 FSRS Staging）` ➔ `GRA（语法错误逐句对照）`**。
* **口语串题矩阵 & `Part 2 + Part 3` 强制脱稿连考舱**：
  * **阶段 1（60s 准备）**：强制隐藏完整串题范文，仅允许在关键词白板输入不超过 15 个英文提示词；
  * **阶段 2（120s Part 2 独白录音）**：页内 HTTPS 原生 `MediaRecorder`（`32kbps` 高压缩人声，2 分钟仅 `~480KB`），边看自己的关键词白板边脱稿讲；
  * **阶段 3（新增！Part 3 抽象即兴追问 × 2 题）**：独白结束立刻语音播报 2 道与刚才话题强关联的 Part 3 考官追问（无准备期，每题录 45s），专治“Part 2 背得溜、Part 3 秒露馅被判 Memorised”；
  * **阶段 4（`mlx-whisper` 转写与流利度体检报告）**：连接教练端后自动返回逐词转写稿，直观标红 **`>1.2s` 异常停顿点、WPM 语速、口头禅填充词（`um/like`）密度、以及过去经历一般过去时漏变错误**。

### 6. 「📓 真题错题回流 & 私教同步中心」（打通《剑桥雅思 15-19》最后一公里）
* **剑桥套题 3 分钟错题录入抽屉**：做完线下/PDF 剑桥整套模考后，快速选择：`剑18 Test 2` ➔ 错题类型（`听力拼写/字数超限`、`Part2/3转折干扰项`、`阅读同义替换盲区`、`TFNG逻辑脑补`）➔ 填入错词或替换词对 ➔ **一键拆解生成 FSRS 闪卡并写入错因账本**，让明日心流立刻针对真题暴露的短板加练。
* **零黑话设置与同步面板**：清晰展示三种私教连接状态（`本地自适应引擎运行中` / `已配置个人模型 API` / `已绑定私教学员码自动投递教练端`），支持一键导入 `.json` 题包与手动备份导出。

---

## 五、 V3 项目工程目录结构（前端静态仓 + 教练端工作站分离）

```text
/Users/xudehui/code/IELTS/
├── docs/
│   └── implementation_plan_v3.md    # 本 V3 定稿架构与交互规范
├── web/                             # 🌐 部署至 GitHub Pages 的纯静态离线优先 PWA
│   ├── public/
│   │   ├── manifest.json            # iPadOS 主屏独立全屏配置
│   │   ├── sw.js                    # 离线静态资源与音频包缓存 Service Worker
│   │   └── packs/starter_public.json# 去商标化无版权争议的公版起步核心语料包
│   └── src/
│       ├── db/                      # Dexie.js 表定义、storage.persist()、UUIDv7 事件溯源合并
│       ├── engine/
│       │   ├── fsrsScheduler.ts     # 官方 ts-fsrs 封装 + 到期旧卡优先防雪崩护栏
│       │   ├── errorClassifier.ts   # jsdiff 字符对齐 + 词形变形精准错因归类器
│       │   └── localPlannerL0.ts    # L0 零配置本地确定性自适应排课引擎 (按设备分桶算 P50)
│       ├── providers/
│       │   ├── coachContract.ts     # buildCoachPayload() 统一打包器与 Zod 强校验器
│       │   ├── directApiProvider.ts # L1 CORS 兼容厂商直连预设 (密钥物理隔离)
│       │   └── mailboxProvider.ts   # L2 Supabase 云信箱同步 & 本机 127.0.0.1:8765 桥接器
│       └── modules/                 # 摸底向导 / 今日心流 / FSRS / 听力 / 阅读TFNG / 说写Task1&2 / 真题回流
└── coach_station/                   # 💻 仅跑在你自己 Mac 上的私教工作站 (无需发公网)
    ├── AGENTS.md & GEMINI.md        # 本地 Agent 严格只读 JSON 输出契约
    ├── .agents/skills/
    │   ├── ielts-coach/SKILL.md     # 基于 DuckDB 统计摘要的鼓励信与靶向排课规则
    │   └── ielts-examiner/SKILL.md  # 官方四维写作(Task1+2)与口语(Part2+3转写)精批细则
    ├── coach_worker.py              # 自动拉取 Supabase pending 队列 & 提供本机 Pairing Token 桥接
    ├── duckdb_digest.py             # 用 DuckDB 0.05s 将学员数千条 JSON 日志聚合为 20 行统计表
    ├── whisper_transcribe.py        # 调用 Apple Silicon mlx-whisper 输出带卡顿时间戳的口语文稿
    └── coach_ctl.py                 # Schema 校验、filterTag 库存 Dry-Run、FSRS 新卡熔断守卫
```

---

## 六、 P0 / P1 / P2 砍刀后务实实施路线图（拒绝过度工程，最快速度投入真备考）

### 🚀 P0：核心闭环上线（预计 3~4 个晚上跑通，自己与朋友即可在 Web/iPad 开练）
1. **工程底座**：初始化 `web/`（Vite + React 19 + TS + Tailwind + `ts-fsrs` + `Dexie.js` + `storage.persist()`）与 GitHub Pages 自动部署流水线 + 题包 `.json` 导入器（配脚本一键从 `qwerty-learner` 与 `ECDICT` 生成本地自用扩展题包及真人离线英音缓存）。
2. **三大高频刷题舱 + 真题回流**：
   * **FSRS 记忆库**（两段式翻卡 + `⌘Z` 撤销 + 拼写卡正面强制输入 Diff 校验）；
   * **听力盲打舱**（真人离线音频单例连播、大小写宽容、`Tab` 重听、拼错重敲、`jsdiff` 错因分类、iPad 含空格/连字符/数字的分体防作弊软键盘 & 外接键盘自动隐藏）；
   * **1:1 禁纠错机考写作台（Task 1 图表 + Task 2 议论文双模）** + **剑桥真题模考错题 3 分钟回流抽屉**。
3. **L0 本地自适应排课 + L1 API 直连 / 复盘码导入导出**：零后端即可跑通“今日心流”每日自动靶向调课与作文 AI 精批。

### ⚡ P1：阅读逻辑深化、口语本地 Whisper 与云信箱全自动接单（备考第 2 周按需迭代）
1. **阅读微距寻宝 V3**：词级 Token 自由划荧光笔 + **`TRUE / FALSE / NOT GIVEN` 逻辑极性二段必答**；
2. **口语 `Part 2 + Part 3` 强制脱稿连考** + `32kbps` 录音采集；
3. **教练端 `coach_station/` 自动化流水线**：接入 **Supabase 免费云信箱**（解锁学员跨电脑/iPad 自动同步 + 异步投递批改）+ 你 Mac 上的 `coach_worker.py`（串联 `DuckDB` 聚合 + `mlx-whisper` 口语卡顿转写 + 无头只读调用 `agy -p` / `codex exec` + `coach_ctl.py` 护栏回传）。

### 🔪 P2：明确砍掉或无限期延后（备考期坚决不碰）
* 🔪 **彻底砍掉**：首屏占位的静态算分滑块玩具、阅读 60 秒连线消消乐、写作 iPad 词块积木拼句、小样本“生物钟黄金时段”伪统计、前台暴露给普通用户的原始 `events.jsonl` 代码检视器。
* ⏸️ **考完再说**：浏览器端 SQLite/DuckDB WASM 改造、自建账号密码后台服务器。
