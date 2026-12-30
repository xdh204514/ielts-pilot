# V9 前端信息架构、五槽位导航、视觉系统、设置收敛与新手引导终版实施方案（Final Specification）

- **基线版本**：`main`（`v9.2.0`，Commit `d739fe3`）
- **决策来源**：基于独立盲审方案 A（`ec3c5b1`）、方案 B（`66212ff`）、方案 C（`fb565e2`）的中立交叉评审、`main` 全量源码与单测事实核验、以及生产包体预算实测后的优中选优融合终稿
- **文档定位**：可直接交付工程排期与逐 PR 编码落地的唯一权威规格说明书（Single Source of Truth）
- **拍板状态**：**已 100% 定案锁定（零待定项）** —— 主品牌正式锁定为 **`English Pilot`**（中文副标：**`领航英语`**）；一级导航第 4 槽位正式锁定为桌面端 **`复习库`** / 移动端底栏 **`复习`**。
- **不可妥协的工程红线**：
  1. **主导航严格 ≤ 5 槽位**（从现状「4 Tab + `?` + `⚙️`」实质 6 入口收敛为桌面/移动 100% 对称的 5 槽位），每个核心功能保持**唯一权威入口**；
  2. **`Router.tsx` 100% 向下兼容**：全量保留 V8 / V8.4a / V9.0–V9.2 全部 16 类历史 `#/...` Hash 自动无损重定向与参数透传；
  3. **零透题铁律（Zero Upfront Spoilers）**：一切提示、线索、支架、微助教及查词语境 AI 在未作答/未揭晓前严格默认隐藏或禁用，切题/切词必重置，入库备注仅写词卡背面；
  4. **离线优先与包体红线**：未登录/断网时核心学习闭环 100% 纯本地可用；全站懒加载一律使用 `lazyWithRetry()`；严守 `app-v8-*.js <= 250KB raw / <= 90KB gzip`、任意单 chunk `<= 200KB raw`；所有 `truncate / line-clamp-*` 100% 配齐 `title` 或 `<Tooltip>`。

---

## 0. 源码与生产构建事实核验基线（评审勘误与硬约束）

在融合 A / B / C 三份方案前，经回查 `main`（`d739fe3`）真实源码、`web/tests/` 69 个测试文件与真实生产构建产物，确认以下 **6 项关键工程事实**（纠正了单份方案中的盲区或误判）：

1. **生产构建包体真实余量极紧（三份方案均未实测构建数字）**：
   - 实测 `main` 当前生产构建：首屏入口 `app-v8-*.js` 为 **`227.6 KB` raw / `70.6 KB` gzip**（距 `250.0 KB` raw 红线仅剩 **`22.4 KB`** 余量，并非“远低于红线”）；
   - **`vendor-react-client`（`chunk-v8-*.js`）已达 `198.9 KB` raw**（距 `200.0 KB` 硬门禁仅差 **`1.1 KB`**，已处于 `⚠️ NEAR-CAP` 临界态）；`vendor-harper` 为 `169.5 KB` raw；`BenchmarkArenaHub + PracticalWorkplaceBench` 合包为 `131.1 KB` raw；`word_usage_index.json` 为 `57.9 KB` raw（上限 `60 KB`）。
   - **架构推论**：顶栏新增微件严禁同步引入 `aiGateway`（1658 行）或 `AccountSyncPanel`（938 行）；原页快捷登录抽屉与新视图必须 100% 走 `lazyWithRetry()`；`GlobalWordLookupLayer.tsx`（本身已是懒加载 chunk）内部调用 `aiGateway.explainWordInContext` 必须使用动态 `import('../services/aiGateway')`。
2. **AI 通道优先级源码真相与 `WritingView.tsx:417` 劫持 Bug**：
   - `aiGateway.ts:1586`（`syncAiGatewayTransportWithAuth`）在用户登录云账号后，默认将 `activeTransport` 切换为官方云端 `BackendApiTransport`（仅在云端失败/离线时回退 `defaultLocalTransport` -> BYOK -> 本地引擎）。
   - **源码 Bug**：`WritingView.tsx:417` 却硬编码了 `const useByok = isByokConfigured(); const useCloud = !useByok && isCloudAuthenticated();`——导致曾配置过 BYOK 的用户即使登录了官方云账号（且本次会话未输入口令解锁 BYOK），点批改也会绕过官方云端直接触发 `vault_locked` 降级！
   - **勘误**：方案 C 将优先级写为 `BYOK > 官方云端` 既违背 `aiGateway.ts` 现状，也会令配过纯文本 BYOK 的云账号用户丧失口语真音频发音诊断；应采纳方案 B 的显式路由策略（**默认 `cloud_first` 官方云端优先，高级用户可在 BYOK 折叠区手动切换 `byok_first`**）。
3. **后端 AI 接口真实边界（共 6 个端点支撑 7 大用户场景，不存在 `coach-plan` 云接口）**：
   - `web/functions/api/v1/ai/` 真实端点有且仅有 6 个：`speaking-eval.js`、`writing-eval.js`、`sentence-eval.js`（同时支撑「四六级 15 分制段落翻译」与「80 句微造句 minimalDiff」两大场景）、`tutor.js`、`word-context.js`、`split-exam-notes.js`。
   - **勘误**：`CoachReviewPanel.tsx` 调用的 `runDirectApiCoachPlan()` 仅存在于旧 BYOK 客户端逻辑中，并无官方云端接口。方案 C 虚构“云端 AI 诊断近 30 天错因并刷新课表”按钮、方案 B 将其引导至云登录页均会踩空；应采纳方案 A 对 `CoachReviewPanel` 做务实瘦身（聚焦本地 30 天衰减雷达 + 一键重排今日清单 + 免 Key 剪贴板导出）。
4. **未交卷题干的查词语境 AI 透题隐患**：
   - 核查 `ReadingView.tsx:674`、`ListeningView.tsx` 与 `PassageExamPlayer.tsx` 确认：阅读/听力做题区在提交前**并未设置 `data-no-lookup="true"`**（允许查单个生词的离线基础词义）。
   - 若如方案 A / B 仅凭 `data-no-lookup` 放行 `/api/v1/ai/word-context`，考生在交卷前双击题干生词点「AI 解析本句语境义」，`contextSentence` 会把整句题干发给大模型完成句意翻译，构成实质透题。必须采纳方案 C 的 **`data-no-context-ai="true"` 未揭晓测验题干隔离守卫**。
5. **11 个既有单测存在强 DOM / 路由 / 文案契约耦合**：
   - 包括 `v9RouterBenchmark.test.ts`（断言 4 Tab 数量、第 3 槽位索引 `[2]`、首日 Step 1 `[data-onboarding-exam-date]` 与 `[data-onboarding-reminder-time]`）、`firstDayExperienceFC.test.ts`（断言完成页零 `FSRS|CEFR` 行话）、`v9AiTokenAndCostAnalytics.test.ts`（断言管理员看板挂载即含用户排行 DOM）、`aiCoachE2E7.test.ts`、`v9SchemaV3Migration.test.ts`、`v9FiveStudiosRouting.test.ts`（按物理路径扫描 `SystemGuideAboutPanel.tsx`）等 11 个测试文件，必须在对应 PR 中精准同步或采用原生 `<details>` 保持 DOM 可达性。

---

## 1. 一级导航架构、弹性品牌外壳与唯一权威入口治理

### 1.1 左上角弹性品牌与 PWA 外壳去单轨化

> **架构裁决**：**综合采纳方案 B（弹性品牌胶囊 + 动态 `document.title` + 版本号下沉）+ 方案 C（`English Pilot · 领航英语` 命名延续 + `vite.config.ts` PWA Manifest 全链路同步）**。  
> **放弃原因**：放弃现状写死 `IELTS Pilot`（对四六级与日常英语用户造成强烈排斥）；补齐方案 A / B 遗漏的 `vite.config.ts` PWA 清单改造，避免用户添加到 iPad/桌面主屏后图标仍显示旧名。

1. **品牌呈现（非沉浸式主壳层）**：
   - **左段（主品牌，点击回 `#/today`）**：`[Compass 图标] English Pilot`（桌面端可辅以轻量副标或 Tooltip；原顶栏常驻的工程版本号胶囊 `{APP_VERSION_TAG}` 下沉至 `#/me/guide` 页脚，消除“工程测试版”粗糙感）。
   - **右段（动态标尺快切胶囊 Track Pill，`data-header-track-pill="true"`）**：实时显示当前标尺与目标分，如 `雅思 · 6.5 ▾` / `四级 · 500+ ▾` / `六级 · 500+ ▾` / `综合 · B2 ▾`。点击展开轻量 Popover 一键切换 4 大标尺（调用 `buildDualAxisProfilePatch()` 并刷新计划，底部注明「词库与记忆进度跨标尺 100% 共享」）。
2. **HTML 启动壳、动态标题与 PWA 清单同步**：
   - `web/index.html`：静态 `<title>`、`apple-mobile-web-app-title` 与 `.boot-shell` 更新为 `English Pilot — 领航英语`，初始化提示语更新为 `正在加载离线英语底座与多标尺题库...`；
   - `web/src/App.tsx`：根据 `activeTrack` 动态同步 `document.title = "English Pilot · " + activeTrack.navLabelZh`；
   - `web/vite.config.ts`：`VitePWA` `manifest.name` 更新为 `English Pilot — 领航英语`，`short_name` 更新为 `English Pilot`，`description` 更新为多标尺通用描述。

---

### 1.2 对称五槽位一级主导航（桌面顶栏 = 移动端底栏）

> **架构裁决**：**采纳方案 A / C 的槽位顺序（锁定 `1 今天 · 2 英语基础 · 3 {动态标尺} · 4 复习库 · 5 我的`）+ 方案 C 的无误导琥珀提醒点与顶栏极简状态区 + 方案 B 的非跳页云登录承接**。  
> **放弃原因**：
> - **放弃方案 B 将「复习」插到第 2 槽的排序**：把复习插到第 2 槽会将老用户熟悉的第 2 槽 `英语基础` 和第 3 槽 `{动态标尺}` 整体右移，既破坏肌肉记忆，又无谓击穿 `v9RouterBenchmark.test.ts` 对「第 3 槽位（index `2`）= 动态标尺」的契约；
> - **放弃方案 A / C 对第 1、2 槽的改名（`今日计划`/`今日`、`英语工坊`）**：桌面端保留成熟的 `今天` 与 `英语基础` 文案，移动端底栏采用紧凑 2 字短名（`今天 / 基础 / {雅思|四级|六级|综合} / 复习 / 我的`），兼顾老用户零陌生感与小屏防挤压；
> - **放弃方案 A 在「我的」常驻在线绿点**：导航栏常驻绿点易被误认为“有未读消息需要点消”，状态感知归口到顶栏右侧云状态胶囊。

| 槽位 | 桌面顶栏文案 | 移动端底栏文案 | 图标 (`lucide-react`) | 权威规范 Hash | 唯一权威职责边界 | 角标与状态点规则 |
| :---: | :--- | :--- | :---: | :--- | :--- | :--- |
| **1** | **今天** | **今天** | `ListChecks` | `#/today` | 每日整块任务焦点流（≥15 分钟防碎片）、7 天衰减可选补漏槽、课表内容池定制抽屉 | 无数字角标（防焦虑） |
| **2** | **英语基础** | **基础** | `BookOpen` | `#/foundation` | L2 五大跨标尺共享底座工坊（词汇词块、语音拼写、语法骨架、句子工坊、分级精读与视听/BYOC） | 无 |
| **3** | **`{track.navLabelZh}`**<br>*(雅思实战 / 四级实战 / 六级实战 / 综合实战)* | **`{2字短标}`**<br>*(雅思 / 四级 / 六级 / 综合)* | `Target` | `#/benchmark/:trackId/overview` | L3 当前标尺分科实战工作台（听/读/写/译/说 + 分科真题训练） | 无 |
| **4** | **复习库** | **复习** | `Layers` | `#/review/due` | **高频核心独立入口（1 跳直达开背）**：<br>① `到期复习`（FSRS v6 舞台）<br>② `词卡与护照`（检索 + Word Passport）<br>③ `错题与回流`（错题雷达 + 模考错题录入/AI拆卡 + 作文一二稿对比） | **桌面+移动双端同步显示 `dueCount` 蓝色数字胶囊**（`=0` 隐藏，`>99` 显示 `99+`） |
| **5** | **我的** | **我的** | `CircleUserRound` | `#/me/overview` | **个人与系统统一收口**：<br>① `成长总览` ② `云端与 AI` ③ `学习设置` ④ `上手指南` | 仅在云鉴权失效（401）或「纯离线未登录且 >14 天未备份（未关提醒）」时亮**柔和琥珀点 (`bg-amber-500`)**；彻底废除绿点 |

#### 桌面端顶栏与移动端壳层线框图

```text
桌面端顶栏 (h-14, 单行三区平衡，移除孤立 ? / ⚙️ / v9.2.0 / 误导绿点):
┌───────────────────────────────────────────────────────────────────────────────────────────────┐
│ [🧭 English Pilot] [雅思 · 6.5 ▾] │ 今天  英语基础  雅思实战  复习库(12)  我的 │ 🔥7d [☁️ 已同步] [🌗] │
└───────────────────────────────────────────────────────────────────────────────────────────────┘

移动端 (< md):
  顶栏 (h-12): [🧭 English Pilot] [雅思·6.5 ▾]                         🔥7d  [☁️]  [🌗]
  底栏 (5 槽): [ 今天 ]     [ 基础 ]     [ 雅思 ]     [ 复习(12) ]     [ 我的 ]   (pb-safe, 热区 >= 44px)
```

- **顶栏右区微件规范**：
  1. **连击火苗 `🔥 {liveStreakDays}d`**：移除 `hidden sm:inline-flex`，桌面与手机端全端可见；
  2. **云同步/AI 状态胶囊**（`data-header-cloud-pill="true"`）：已登录显示 `☁️ 已同步`（同步中微旋转，断网显示 `离线暂存`，点击跳 `#/me/account`）；未登录显示柔和胶囊 `本地离线 · 登录享 AI`（点击原页弹出懒加载 `<QuickCloudAuthSheet />`，登录成功即刻激活云端 AI，不离开当前页面）；
  3. **一键明暗主题切换按钮**：`Sun / Moon / Monitor` 三态轻触循环，高频护眼无需进三级设置；
  4. **沉浸式训练壳层（`#/practice/*`、`#/clinic/*`）**：保持现有极简 `← 返回` + 当前任务标题，隐藏主导航与底栏（修复当 `route.from === 'me' || route.from === 'review'` 时返回 `#/review/mistakes`）。

---

### 1.3 「唯一权威入口」跨页去重治理表

> **架构裁决**：**采纳方案 C §1.4 的权威入口矩阵，局部保留 `BenchmarkArenaHub` 概览页能力徽章直接唤起 `StageZeroAndCatModal` 的便捷交互**。

| 核心功能 | 唯一权威主入口 | 跨页冗余入口清理动作 |
| :--- | :--- | :--- |
| **FSRS 到期复习与词库检索** | 一级导航槽位 4 **`复习库`（`#/review/due` & `#/review/cards`）**（`#/today` 清单中的复习步骤属计划执行流，完成后按 `from=today` 自动回流） | ✕ 删除 `FlowRunnerView.tsx` 底部整排 4 张 `Quick Target Portals` 重复导航卡片；<br>✕ 删除 `FoundationShelfView.tsx` 顶部续接条旁的「复习本（N 张）」重复按钮。 |
| **模考错题录入与 AI 粘贴拆卡 (`ExamReflowModal`)** | **`复习库 → 错题与回流`（`#/review/mistakes`）页首主按钮** `+ 录入错题 / AI 批量拆卡`（支持 `?action=import` 深链自动开窗） | ✕ 移除 `MeHubView`（成长总览）中的「录入模考错题」按钮；<br>↻ `BenchmarkArenaHub` 概览页保留轻量文字跳链「线下套卷错题？去复习库粘贴智能拆卡 → (`#/review/mistakes?action=import`)」。 |
| **4D/3D 自适应水平测试 (`StageZeroAndCatModal`)** | **`我的 → 成长总览`（`#/me/overview` 双轴能力护照卡）** | ✕ 移除 `FlowRunnerView.tsx` 头部常驻的「3 分钟水平定级」按钮（为 `#/today` 首屏减噪）；`BenchmarkArenaHub` 概览卡顶部仅保留紧凑的当前双轴能力徽章（点击可重测校准）。 |
| **云账号、AI 配额、BYOK 密钥与备份** | **`我的 → 云端与 AI`（`#/me/account`）** | ✕ 废除旧 `SystemSettingsView` 独立的 `AI 模型密钥` 与 `数据备份与迁移` 顶层视图；<br>✕ 移除 `CoachReviewPanel` 右上角「配置个人密钥」入口。 |
| **系统上手指南与 FSRS 实验室** | **`我的 → 上手指南`（`#/me/guide`）** | ✕ 移除顶栏右上角孤立 `?` 图标；新用户首日 72h 内在 `#/today` 探索条提供一键直达链接。 |

---

### 1.4 `web/src/app/Router.tsx` 全量路由类型契约与 100% 历史 Hash 兼容表

> **架构裁决**：**采纳方案 C 的正交路由模型（`top: 'review'` 三子段 `due | cards | mistakes` + `top: 'me'` 四子段 `overview | account | preferences | guide`）**。  
> **放弃原因**：方案 A 将 `#/me/overview` 改名为 `#/me/growth` 增加了无谓的重定向开销；方案 B 用裸 `#/review` 混合 `mode=review|deck_list` 参数，不如 `#/review/due`（到期舞台）与 `#/review/cards`（全量词卡检索）直白正交。

```ts
export type ReviewSectionId = 'due' | 'cards' | 'mistakes';
export type MeTabId = 'overview' | 'account' | 'preferences' | 'guide';
export type PracticeOriginId = 'today' | 'foundation' | 'ielts' | 'benchmark' | 'review' | 'me';
```

| 序号 | 历史 / 外部输入 Hash | `normalizeAppHash()` 规范目标 Hash | `parseHashRoute()` 解析结果与参数透传保障 |
| :---: | :--- | :--- | :--- |
| 1 | 空、`#/`、未知非法 Hash | `#/today` | `{ top: 'today' }` |
| 2 | `#/today` | `#/today` | 原生不变 |
| 3 | `#/foundation`、`#/foundation/:5大工坊?...` | 原样保留 | 原生不变 |
| 4 | `#/foundation/:12个V8.4a旧课ID` 及 `#/foundation/clinic?sub=...` | `#/foundation/:canonicalStudio?...` | 100% 沿用现有 `resolveFoundationStudioTarget()` |
| 5 | `#/ielts`、`#/ielts/:skill?drillId=...` | `#/benchmark/ielts/:skill?drillId=...` | 100% 沿用现有 V8→V9 映射并透传 `drillId` |
| 6 | `#/benchmark/:trackId/:skill?drillId=...` | 原样保留 | 原生不变 |
| 7 | `#/review` 或 `#/review/due?from=...&type=...` | `#/review/due?...` | `{ top: 'review', section: 'due', from, cardType }` |
| 8 | `#/review/cards?type=...` | `#/review/cards?...` | `{ top: 'review', section: 'cards', cardType }` |
| 9 | `#/review/mistakes?from=...&action=import` | `#/review/mistakes?...` | `{ top: 'review', section: 'mistakes', from, action }` |
| 10 | `#/me/deck` 或 `#/me/deck?mode=review&from=...&type=...` | `#/review/due?from=...&type=...` | 历史复习本默认态无损归一化至 `到期复习` |
| 11 | `#/me/deck?mode=deck_list&type=...` | `#/review/cards?type=...` | 历史词卡列表态无损归一化至 `词卡与护照` |
| 12 | `#/practice/fsrs?from=...` | `#/review/due?from=...` | 保留 `from=today` 完成复习后自动跳回今日清单 |
| 13 | `#/me/mistakes?from=...` | `#/review/mistakes?from=...` | 历史错题本无损归一化至 `错题与回流` |
| 14 | `#/me` 或 `#/me/overview` | `#/me/overview` | `{ top: 'me', tab: 'overview' }`（原生兼容零重定向损耗） |
| 15 | `#/settings`、`#/settings/preferences`、`#/settings/unknown?...` | `#/me/preferences`（保留 `?section=...`） | 无损映射至 `我的 → 学习设置` |
| 16 | `#/settings/backup` / `#/settings/ai_keys` / `#/settings/about?section=fsrs` | `#/me/account?focus=backup` / `#/me/account?focus=byok` / `#/me/guide?section=fsrs` | 自动展开对应高级折叠区或平滑滚动高亮 FSRS 曲线沙盒（100% 兼容 `FsrsReviewStage.tsx:1372` 深链） |

- **辅助构建器升级**：保留 `buildDeckHash({ from, mode, cardType })` 签名，当 `mode === 'deck_list'` 时输出 `#/review/cards?...`，否则输出 `#/review/due?...`；新增语义化 `buildReviewHash(section, params)` 与 `buildMeHash(tab, params)`。

---

## 2. 个人中心与设置页大收敛（95% 云端免 Key 主路 vs 5% 极客折叠）

> **架构裁决**：**综合采纳方案 C（「我的」4 分区无跨页大横幅 + 按云登录态自适应展开离线备份 + 原生 `<details>` 账单降噪 + 0 记录隐藏旧书签）+ 方案 B（显式 `cloud_first | byok_first` AI 路由策略修复 `WritingView` 劫持 Bug）+ 方案 A（`CoachReviewPanel` 去伪存真瘦身）**。  
> **放弃原因**：
> - 放弃方案 B 在 `#/me` 所有 Tab 顶部常驻巨幅账号推广横幅（干扰查看成长数据与偏好设置，对纯离线用户形成压迫感）；
> - 放弃方案 C 写反的 `BYOK > 官方云端` 固定覆盖顺序（避免锁死口语多模态发音诊断）以及无后端接口支撑的 `CoachReviewPanel` 云端诊断按钮。

### 2.1 `#/me` 四分区职责与信息分层

#### Tab 1 · `成长总览`（`#/me/overview`）
1. **双轴能力护照卡**：展示 `通用底座 {baseCefr} × {activeTrack.navLabelZh}（目标 {targetScore}）` + 4D/3D CAT 维度条（非雅思标尺 `logic` 维度严守显示 `'未测'`，保持 `v9RedTeamUxAndTrackFixes.test.ts:770` 契约）+ **「3 分钟水平测试 / 重新校准」唯一主按钮** + 「生成本月复盘存图卡」。
2. **4 项核心积累指标卡**：连续学习天数、已牢记词卡（`stability >= 21d`）、已筛除熟词（与复习本严格隔离统计）、已达标基础专项。
3. **近 28 天学习热力图 + 英语时光机（`TimeMachinePanel`）**。
4. **近 30 天薄弱考点衰减与课表重排卡（精简 `CoachReviewPanel`）**：左列保留 6 大高频弱项时间衰减统计 + 「按最新薄弱项刷新今日清单」（纯本地瞬时重排）；右列保留零门槛「复制诊断摘要去外部网页 AI 复盘 & 粘贴导入」，彻底移除右上角过时的「配置个人密钥」链接。

#### Tab 2 · `云端与 AI`（`#/me/account`）—— 主次彻底扶正
1. **主舞台卡片（默认展开，服务 95% 用户，承载升级版 `AccountSyncPanel`）**：
   - **未登录态**：清晰传达三大核心权益——① **免填 API Key 直享官方 `gemini-3-flash` 多模态 AI 矩阵**（每日 15 次重度精批 + 80 次轻量解析）；② **Mac / iPad / 手机无损同步词卡进度与 250MB 口语录音漫游**；③ **零手机/邮箱强制绑定**（用户名+密码+12 位恢复码），且**不登录也 100% 本地离线免费可用**。右侧/下方并列简洁的 `登录 / 10 秒注册 / 恢复码找回` 表单。
   - **已登录态**：
     - 账号信息、最近同步时间、`立即同步`、`同步自建长文 (BYOC)` 开关、`退出登录`；
     - 双指标进度条：**官方 AI 今日额度**（重度 `x / 15` · 轻量 `y / 80`）+ **R2 口语录音空间**（`xx.x / 250 MB`）；
     - **个人 Token 与费用透明明细**：使用**原生 `<details data-personal-ai-usage="true">`** 默认折叠为单行摘要 `今日消耗 {tokens} Tokens（预估 {usd} ≈ {cny}）· 查看四维明细 ▾`，展开显示文本输入/音频输入/输出+思考与本月/累计折算（既消除计费数字噪音，又保持 DOM 文本完整兼容 `v9AiTokenAndCostAnalytics.test.ts:493`）。
   - **管理员全站 AI 费用看板**（仅 `meInfo?.isAdmin === true` 渲染）：
     - 使用**原生 `<details data-admin-ai-dashboard="true">`** 默认折叠！`<summary>` 单行直观显示 `📊 全站 AI 统计看板（管理员） · {monthKey} · {monthUsd} / $90 · {monthTokens} Tokens` + `刷新` 按钮；展开后呈现四宫格卡片、用户排行（保留 `data-admin-user-row` 及全部 `.truncate` 的 `title`）与按日明细切换器（`data-admin-toggle-daily`），管理员不被半屏大表喧宾夺主，且 100% 兼容现有单测选择器。
2. **高级折叠区 A · `<details>` 自定义个人模型密钥（BYOK / 本地 Ollama）**：
   - 默认收起（当 URL 含 `?focus=byok` 时自动 `open` 并平滑滚入视口）；
   - 摘要栏显示实时生效通道徽章；内部承载完整 `AiKeyVaultPanel`（WebCrypto PBKDF2 + AES-GCM 会话口令加密保险箱）；
   - **新增显式路由优先级切换器**（持久化于本地 `localStorage` `ielts_ai_transport_pref_v9`）：
     - `官方云端 AI 优先（推荐默认）`：已登录时走官方 `gemini-3-flash` 多模态网关（支持口语真音频输入），仅未登录、断网或云端配额耗尽时回退已解锁的 BYOK；
     - `个人 BYOK 密钥优先`：适合希望消耗自有 DeepSeek/百炼/本地 Ollama 额度的极客用户（明确提示：纯文本 BYOK 接口不支持口语原声发音评分，口语录音仍优先或提示使用云端多模态）。
3. **高级折叠区 B · `<details>` 本地离线备份、轻量同步码与扩展题包导入**：
   - **自适应展开策略**：`open={!isCloudLoggedIn || focus === 'backup'}`——未登录纯离线用户默认展开「导出完整备份（含 50MB 录音挑选）/ 从备份恢复（智能合并 vs 二次确认全量覆盖）」两颗核心按钮；已登录云同步用户默认收起降噪；
   - **条件隐藏历史死按钮**：`导出旧版书签 JSON` 仅在 `legacyBookmarkCount > 0` 时渲染（兼容 `v9FiveStudiosRouting.test.ts:598` 有数据时的导出测试，对 0 数据用户彻底隐藏）；
   - **修复 `backupOverdue` 误报**：在 `App.tsx` 中，若用户已登录云同步且 `Date.now() - (cloudSession?.lastSyncedAt || 0) <= 7 * 86400_000`，`backupOverdue` 恒为 `false`；仅对未登录且距上次本地导出 `> 14 天` 的活跃学习档案显示柔和**琥珀色**提醒。

#### Tab 3 · `学习设置`（`#/me/preferences`）—— 告别 11 项大杂烩，拆为 3 张清爽分组卡
1. **卡片 1 · 学习标尺与能力目标**：
   - 4 标尺选择卡（`雅思实战` / `四级实战` / `六级实战` / `综合实战`——在 `综合实战` 卡内直接副标 `日常与职场实用 · 无考期倒计时`）；
   - **正式删除冗余且与四六级冲突的「暂不备考 / 纯英语模式」独立开关按钮**（底层 `buildDualAxisProfilePatch` 已保证 `activeTrackId === 'general'` 时同步维护 `pureEnglishMode = true`，旧引擎与规划器 0 破坏）；
   - 本标尺 3 档目标分 + 通用英语底座 `CEFR`（`Pre-A2 ~ C1`，注明调控微助教与查词语境 AI 讲解深浅）+ 条件显示的考试日期（严守 `activeTrack.hasExamCountdown` 才渲染 `data-settings-exam-date="true"`）。
2. **卡片 2 · 每日专注节奏与提醒**：
   - 每日可用时长（`15 / 30 / 60 / 90 分钟`）+ 全标尺常驻每日学习提醒时间（保留 `data-settings-reminder-time="true"`）+ 一键导出 `.ics` 日历。
3. **卡片 3 · 外观、语音音源与输入体验**：
   - 浅色/深色/跟随系统 + 英/美/澳口音与语速 + 离线 TTS 音源控制 + 触屏防联想软键盘开关 + 音效开关。

#### Tab 4 · `上手指南`（`#/me/guide`）
- 承载全新 2 分钟交互式《系统上手指南》与折叠开源合规声明（详见第 4.3 节）。

---

## 3. 全站 7 大 AI 能力显性化与 `/api/v1/ai/word-context` 零透题接入

### 3.1 统一 AI 状态感知、紫靛视觉语言与原页零丢稿登录抽屉

> **架构裁决**：**融合方案 A（`useAiCapabilityStatus` Hook + 7 大场景梳理）+ 方案 B（`<AiEngineBadge />` + 原页非跳转 `<QuickCloudAuthSheet />`）+ 方案 C（未登录「云账号免 Key / 复制外部 AI / BYOK」三级非打扰引导）**。  
> **放弃原因**：放弃方案 C 未登录点 AI 时直接 `navigateHash('#/me/account')` 整页跳转——在 `WritingView`（已写百词草稿）或 `SpeakingSlotCard`（刚录完音频）或阅读查词途中整页跳走会打断心流甚至造成状态丢失风险；原页懒加载浮层 `<QuickCloudAuthSheet />` 登录即刻生效且 0 状态丢失。

1. **共享轻量 Hook `web/src/hooks/useAiCapabilityStatus.ts`**：
   - 订阅 `subscribeCloudAuth` 与 BYOK 解锁态及 `aiTransportPreference`，统一输出当前生效引擎：
     - `'cloud_official'`：已登录云账号（显示 `✨ 官方 AI · gemini-3-flash`）；
     - `'byok_unlocked'`：优先或回退至已解锁个人模型（显示 `⚡ 个人模型 · {vendor/model}`）；
     - `'byok_locked'`：未登录且本地有加密 BYOK 未输入会话口令；
     - `'local_offline'`：未登录且无 BYOK（纯本地确定性引擎 + 一键剪贴板工作流）。
2. **统一全站 AI 专属视觉标识 `<AiEngineBadge />`**：
   - 凡 AI 增强触发点统一使用 **Indigo 紫靛语义色（`indigo-600` + `Sparkles` 图标）**，与常规学习主按钮的专注蓝（`blue-600`）形成清晰肌肉记忆区分。
3. **懒加载原页云登录抽屉 `<QuickCloudAuthSheet />`**：
   - 未登录用户在查词浮层、写作台、口语卡、微助教点击「10 秒登录免 Key 解锁官方 AI」时，以轻量 Bottom-Sheet / Modal 浮层完成登录或注册（复用 `authClient`），成功后自动触发 `syncAiGatewayTransportWithAuth()` 与后台增量同步，用户留在原题原句无缝继续调用 AI！

---

### 3.2 `GlobalWordLookupLayer.tsx` 挂载 `/api/v1/ai/word-context` 五重防线设计

> **架构裁决**：**融合方案 B（动态 `import` 保包体、`>=12` 字符有效原句守门、竞态防护、背面沉淀）+ 方案 C（`data-no-context-ai="true"` 未揭晓题干防透题隔离）**。  
> **放弃原因**：放弃方案 A / B 仅依赖 `data-no-lookup="true"` 的单层防线（彻底堵住未提交阅读/听力题干通过语境 AI 变相整句翻译透题的漏洞）。

```text
┌────────────────────────────────────────────────────────────────┐
│ accommodate  [v. · B2]  /əˈkɒm.ə.deɪt/           [🔊] [🐢0.7x] │
├────────────────────────────────────────────────────────────────┤
│ 核心释义：v. 容纳；为……提供住宿；适应，迎合                      │
│ ┌────────────────────────────────────────────────────────────┐ │
│ │ 原句："The new urban plan aims to accommodate diverse..."  │ │
│ │ [ ✨ AI 解析本句语境义 ]          适配 B1 底座 · 缓存 0 扣费 │ │
│ └────────────────────────────────────────────────────────────┘ │
│ ▼ 点击后原地展开（切词/关层立即销毁重置）：                      │
│ ┌────────────────────────────────────────────────────────────┐ │
│ │ ✨ 本句语境精解                              [v. 本句词性]   │ │
│ │ 本句贴切义：兼顾；满足（多元需求）                           │ │
│ │ 💡 搭配点拨：此处非“提供住宿”；accommodate needs/demands     │ │
│ │    是写作高频词伙，表“照顾、顺应不同诉求”。                   │ │
│ └────────────────────────────────────────────────────────────┘ │
│ ...（词形变化 / 中式误区 / MorphyNet 同根词族 / 双语例句）...   │
├────────────────────────────────────────────────────────────────┤
│ 离线源：Kaikki/MorphyNet (CC-BY-SA-4.0)  [+ 连同当前语境收入复习库]│
└────────────────────────────────────────────────────────────────┘
```

#### 五条硬性工程与零透题守则
1. **第 1 防线（禁查区物理隔离）**：完整保留 `isInsideForbiddenLookupZone` 对 `[data-no-lookup="true"]`（FSRS 翻面前正面、拼写框、CAT 测验题、选词填空交卷前）的物理拦截。
2. **第 2 防线（未揭晓测验题干禁语境 AI，`data-no-context-ai="true"`）**：
   - 在 `GlobalWordLookupLayer.tsx` 的 `extractContextMetaFromNode` / `extractWordAtPoint` 中同步检测点击目标祖先是否包含 `[data-no-context-ai="true"]`，记录 `activeQuery.forbidContextAi: boolean`；
   - 在 `ReadingView.tsx`、`ListeningView.tsx`、`PassageExamPlayer.tsx` 等未交卷/未揭晓的题干与选项容器上绑定 `data-no-context-ai={!isRevealed ? 'true' : undefined}`——**未交卷时允许离线查单字词典基础义，但自动隐藏「✨ AI 解析本句语境义」按钮；交卷揭晓后立即开放！**
3. **第 3 防线（显式按需触发，零自动请求）**：
   - 仅当 `!activeQuery.forbidContextAi`、`activeQuery.contextSentence` 去空白长度 `>= 12`、且 `!isMisspellingLookupEntry(result)` 时渲染按钮（`data-lookup-ai-context-btn="true"`）；
   - **严禁打开查词卡时自动发请求**，必须用户显式点击才触发，保护每日 80 次轻量配额（后端 `word-context.js` 已有 7 天 Edge Cache，命中缓存 0 扣费）。
4. **第 4 防线（动态导入、竞态隔离与离线优雅兜底）**：
   - 点击时通过 `const { aiGateway } = await import('../services/aiGateway')` 动态加载，调用 `aiGateway.explainWordInContext({ word: result.headword, sentence: activeQuery.contextSentence, baseCefr: hydratedProfile.baseCefr })`；
   - 使用递增 `contextReqIdRef` 校验回调，并在 `useEffect([activeQuery?.word, activeQuery?.contextSentence])` 中立即重置 `contextAiState = { status: 'idle' }`，彻底杜绝快速切词串词；
   - 若用户未登录且未配 BYOK：`aiGateway` 返回本地语境兜底结果，卡片底部温和附 1 行 `登录免费云账号可获结合本句的 Gemini 3 Flash 精准一词多义拆解 · [立即登录]`（点击唤起 `<QuickCloudAuthSheet />`，绝不弹红框报错）。
5. **第 5 防线（入库仅写词卡背面 `snapshot.detail`）**：
   - 用户获取语境精解后点击「+ 连同当前语境收入复习库」时，`contextualZh` 与 `note` **仅追加写入背面 `snapshot.detail`**（格式示例：`[本句语境] {pos} {contextualZh}（{note}）`），严禁写入正面 `prompt` 或未遮罩例句，确保 FSRS 复习正面 100% 零透题。

---

### 3.3 其余 6 大 AI 场景的显性化与主次归位改造表

| 序号 | AI 能力（对应后端接口） | 严格零透题触发守门 | 现状交互症结 | 终版改造规范（含单测兼容处理） |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **口语真音频多模态诊断**<br>`/api/v1/ai/speaking-eval` | **完成录音并生成 `latestTake` 后**（开口前零范文/零提示） | 真音频诊断埋在 `showAiPanel` 折叠按钮内，未登录直接隐藏按钮，黑底「复制指令」占主视觉。 | ① 录完音后在回放条下方直接置顶一级主动作：**`✨ AI 听录音一步诊断（发音纠错 + 逐词转写）`** + `<AiEngineBadge />`（未登录点击展开「10 秒原页登录免 Key 直连」与「复制转写去网页 AI」双选面板）；<br>② 次级折叠按钮保留文案包含 `文字转写与 AI 口语诊断` 及内部双 `textarea` 结构（离线用户手动转写/粘贴 JSON 零退化，且 100% 兼容 `v9SchemaV3Migration.test.ts:756`）。 |
| **2** | **四标尺作文精批 & 一二稿对比**<br>`/api/v1/ai/writing-eval` | 审题支架默认关闭（切题重置）；**正文 ≥ 30 词主动点击提交后** | 顶栏双按钮并列，且 `WritingView.tsx:417` 存在 BYOK 静默覆盖官方云端 Bug。 | ① 修复 L417 路由逻辑，遵循 `aiTransportPreference`（默认已登录优先官方云端）；<br>② 顶栏合并为单一主 CTA **`✨ AI 考官四维精批`** + `<AiEngineBadge />`（未登录点开提供「原页登录一键直批」或「免 Key 网页 AI 剪贴板面板」）；批完高亮推荐「进入二稿逐句改写对比」。 |
| **3** | **四六级 15 分制段落翻译**<br>`/api/v1/ai/sentence-eval` | 参考译文与提示默认隐藏；**提交译文后** | 本地初筛与云端 AI 15 分制点评混杂，通道不透明。 | 提交后的反馈卡头部挂载 `<AiEngineBadge />`，上层展示 `<1ms` 本地关键词与语法红线初筛，下层清晰呈现官方云端 15 分档位精批与最小词级 Diff（未登录底部附 1 行轻解锁入口）。 |
| **4** | **80 句微造句最小差异精批**<br>`/api/v1/ai/sentence-eval` | 词性槽位/提示默认隐藏（切题重置）；**提交造句后** | 缺乏官方云端直连状态提示。 | 结果卡挂载 `<AiEngineBadge />`，已登录直接高亮 `minimalDiff` 最小差异润色与工坊补洞芯片；未登录无感保留本地句法红线 + 外部 AI 复制 + 1 行原页登录轻提示。 |
| **5** | **随堂 AI 微助教**<br>`/api/v1/ai/tutor` | **仅在交卷/错题揭晓后或讲义理解节点挂载**，切题必清空 | 未配置兜底只教用户去填百炼/DeepSeek API Key，只字未提官方云账号每日 80 次免费额度。 | 在 `[data-tutor-error="unconfigured"]` 面板中升级为三级清晰指引：**首选按钮 `☁️ 10 秒登录云账号 · 免 Key 直享官方助教`** + 并列按钮 `📋 一键复制讲义与问题去外部 AI`，辅助小字保留“当前未登录云端助教且尚未配置个人 API Key”（既主推大众云账号，又兼容 `aiCoachE2E7.test.ts:307` 断言）。 |
| **6** | **模考错题笔记自动拆卡**<br>`/api/v1/ai/split-exam-notes` | 用户主动在 `#/review/mistakes` 打开录入弹窗；备注严格只写背面 `detail` | 入口错放在档案总览，且默认落单条录入 Tab，智能粘贴拆卡深藏不露。 | 归位至 **`复习库 → 错题与回流`** 页首主按钮 `+ 录入错题 / AI 批量拆卡`；打开 `ExamReflowModal` 默认高亮推荐「✨ 粘贴整段错题笔记自动拆卡（官方 AI / 离线秒拆双引擎）」。 |

---

## 4. 首日体验减负、情境式微引导与新版《2 分钟交互式上手指南》

### 4.1 首日 4 步极简启动流（`FirstDayExperience.tsx`）

> **架构裁决**：**融合方案 B（Step 1 核心决策 7 压 2 + 原生 `<details>` 轻折叠 + Step 3 点不认识时复习计数器 `+1` 动效）+ 方案 C（Step 2「3 分钟精准摸底 vs 5 秒自选基础起点」双通道 + Step 4 每日 3 步闭环图与非强制云登录轻入口），并严守 `firstDayExperienceFC.test.ts` 完成页零缩写行话契约**。  
> **放弃原因**：
> - 放弃方案 C 将 `examDate` / `reminderTime` 彻底移出 Step 1 的做法（改用原生 `<details>` 默认折叠留在 Step 1 底部，既把首屏压缩 40%，又保证 `[data-onboarding-exam-date]` 与 `[data-onboarding-reminder-time]` 仍在 Step 1 DOM 内，100% 兼容 `v9RouterBenchmark.test.ts:361-374`）；
> - 放弃方案 C 在 Step 4 完成页直接写 `FSRS` / `CEFR` 英文缩写（违反 `firstDayExperienceFC.test.ts:128` 针对零基础用户的零术语红线）。

1. **Step 1 · 15 秒选定方向与节奏**：
   - 顶栏更新为 `🧭 English Pilot · 领航英语` + 3 枚去单轨化白话价值胶囊（`四标尺共享词库：换考不重背` · `防透题动态抗遗忘：只复快忘的词` · `离线免费可用：登录免 Key 享 AI 考官`）+ 右上角「跳过引导」与「30 秒了解学习原理」；
   - **首屏仅保留 2 项零阻力选择**：① **选学习方向**（4 张高辨识度卡片：`雅思实战` / `四级实战` / `六级实战` / `综合实战 [日常与职场 · 无考期]`，彻底删除重复的「暂不备考 / 纯英语模式」开关）；② **选每日专注时长**（`15 / 30 [推荐] / 60 / 90 分钟`）；
   - **底部原生 `<details>` 轻折叠**：`微调目标分、考期与提醒时间（可选，已按推荐设好）`——内部包含 3 档目标分、条件显示的考试日期（`data-onboarding-exam-date`）与全标尺常驻每日提醒时间（`data-onboarding-reminder-time`）。
2. **Step 2 · 3 分钟精准摸底 vs 5 秒自选起点**：
   - 主推主卡：**`开始 3 分钟自适应水平测试（推荐 · 自动免修已掌握基础）`**；
   - 快速通道次卡（取代原先盲目赋予单一默认档的“直接跳过”）：**`我清楚自己的基础，选个起点直接开始`**，内含 4 颗白话起点胶囊（`零基础恢复` / `四级相当基础` / `六级或雅思 6.0 基础` / `高阶流利进阶`，底层对应写入 `A2 / B1 / B2 / C1` `baseCefr` 与免修基线）。
3. **Step 3 · 60 秒零透题 10 词极速首胜**：
   - 保留中文遮罩主动回忆 + 1 秒防误触撤回条；右上角增加微型「复习库词卡 `+1`」轻跳反馈，直观建立“点不认识 → 自动收进复习库抗遗忘”的因果联结。
4. **Step 4 · 每日 3 步闭环锚定页（零术语行话）**：
   - 展示首胜成果（已筛除熟词数 + 已收入复习库待巩固词数）；
   - **可视化「以后每天只需这 3 步」**：`① 先去「复习库」清空到期词卡（3~5 分钟）` → `② 在「今天」完成 1 个整块主任务（≥15 分钟）` → `③ 阅读随时双击查词，练完口语/写作唤起 AI 精批`；
   - 主按钮 **`开启今日学习 →`**，底部并列两个完全可选的轻入口：`☁️ 10 秒登录云账号（开启多端同步与免 Key 官方 AI）` + `📅 添加日历提醒 (.ics)`。

---

### 4.2 非打扰情境式新手引导（零遮罩弹窗、老用户零打扰）

> **架构裁决**：**融合方案 B 的 72h 可关闭「首日 3 步探索条（Day-1 Mission Strip）」+ 方案 C 的「首次精读双击查词内联提示」+ BYOC 书架常驻显性入口**。  
> **放弃原因**：放弃传统全屏黑色遮罩漫游气泡（打断心流且易被连点跳过）；已有学习记录或词卡的老档案自动标记已读，100% 零打扰。

1. **`#/today` 首日探索轻横条（`Day1MissionStrip`，位于主任务卡下方，绝不压主 CTA）**：
   - 仅对新完成首日引导 `72 小时` 内且未点关闭的用户显示，含 3 个自动打勾微目标：
     - `[ ] 完成今日第 1 个主任务`（完成任意主任务自动勾选）
     - `[ ] 在任意英文词上双击（触屏长按）体验离线查词与语境精解`（触发 `GlobalWordLookupLayer` 一次自动勾选）
     - `[ ] 浏览 2 分钟《上手指南》或连接云端 AI`（访问 `#/me/guide` 或登录云账号自动勾选）
   - 3 项全满展示 3 秒微庆祝后永久自动收起，也可随时点 `×` 永久关闭（可在 `#/me/guide` 一键重播）。
2. **首次进入精读/复盘原文的查词手势微提示**：
   - 仅在用户从未触发过 `GlobalWordLookupLayer` 且首次进入「分级精读馆文章」或「已揭晓答案的阅读/听力原文复盘区」（**做题计时中绝不出现**）时，在正文首段上方渲染 1 行柔和内联提示：`💡 双击（手机/iPad 长按）文中任意英文单词，可离线秒查词族、听 0.7x 慢读、调用 AI 本句语境义并连同原句收入复习库`；用户查词 1 次后永久退场。
3. **自建语料工作台（BYOC）书架显性化**：
   - 在 `05 分级精读与视听馆` 书架顶栏右侧常驻轻量入口卡片 `导入我的外刊 / 职场邮件 / 论文精读 (BYOC)`，解决优质自建语料能力深藏三级页签无人知晓的问题。

---

### 4.3 全新《2 分钟交互式上手指南》（原地重构 `SystemGuideAboutPanel.tsx`）

> **架构裁决**：**采纳方案 C 的四幕交互式沙盒架构 + 方案 B 的零透题翻转微体验，且严格保留原物理文件路径 `web/src/features/settings/SystemGuideAboutPanel.tsx`**。  
> **放弃原因**：放弃方案 B 新建重命名 `InteractiveGuideView.tsx` 替换原文件的做法——因为 `web/tests/v9FiveStudiosRouting.test.ts:695` 按精确物理路径读取 `features/settings/SystemGuideAboutPanel.tsx` 校验零正则后行断言与零 RAF 循环；原地重构既保持独立懒加载 chunk，又零摩擦通过静态扫描门禁！

整页文字量较旧版 625 行静态说明书**精简 55% 以上**，重构为 **120 秒可读完、可现场试玩的四幕交互页**：

1. **第一幕（30 秒）· 动态每日 3 步闭环地图**：
   - 自动读取用户当前 `{activeTrack.navLabelZh}` 与实时 IndexedDB 待复习数，直观展示五槽位协作流（`今天` 整块排课 → `复习库` 清到期词卡 → `英语基础` 五大共享工坊补洞 → `{当前标尺}` 分科实战 → 7 天衰减错因自动回流），每节点配 `直达 →` 按钮 + 右上角「重播新手微提示」。
2. **第二幕（30 秒）· 双轴四标尺 × 五大共享工坊互动透视卡**：
   - 内置 `雅思 | 四级 | 六级 | 综合实用` 预览切换胶囊：点击即切换预览各标尺专属题型与评分制（如四六级 `15选10 / 长篇匹配 / 15分制翻译`、雅思 `Band 9 四维`、综合 `职场邮件与汇报`），下方五大通用工坊与 FSRS 词库保持高亮锁定「跨标尺 100% 共享，换考零浪费」。
3. **第三幕（45 秒）· 三大核心神技「现场动手试一次」沙盒**：
   - **沙盒 ① · 真·双击/长按查词与 Word Passport 试玩卡**：内嵌精选英文真句（目标高频词带柔和虚线下划线），指引用户**当场双击/长按**直接唤起真实的 `GlobalWordLookupLayer`，亲手体验音标、慢读、词族、`✨ AI 解析本句语境义` 与收卡入库；
   - **沙盒 ② · 精简版 FSRS v6 记忆曲线推演器**（完整保留高口碑 `<FsrsCurveSvg>` + `忘记/模糊/记得/秒答` 四键模拟沙盒 + 实时 IndexedDB 卡片状态条，**100% 保留 `?section=fsrs` 自动平滑滚动与高亮锚点**，将旧版冗长学术论述浓缩为 3 条直白金句）；
   - **沙盒 ③ · 7 大 AI 能力地图 &「纯离线本地 vs 云账号免 Key AI」双栏透明对照表**：左栏列明未登录/断网 100% 永久可用的全部本地引擎（五大工坊、四标尺题库、FSRS v6、离线词典、Harper WASM 语法检、本地声学 VAD、外部 AI 剪贴板），右栏列明登录免费云账号额外解锁的 7 大 `gemini-3-flash` 能力与 250MB 录音跨端漫游（附当前激活状态与一键前往 `#/me/account` 按钮）。
4. **第四幕（页脚收敛）· 版本构建信息、PWA 更新自检与折叠开源致谢**：
   - 单行展示 `English Pilot {APP_VERSION_TAG} · #{APP_GIT_HASH}（{APP_BUILD_TIME}）` + `[检查新版本]`；
   - 原生 `<details>` 默认折叠完整的 `MIT` / `CC BY-SA 4.0` 许可证与上游开源词典/语料/组件署名清单（100% 严守合规红线）。

---

## 5. 现代视觉设计系统与核心页面减法规范

> **架构裁决**：**融合方案 B（`Academic Editorial × Calm Precision` 三层 Surface Token、正文 `text-sm leading-6` 字号阶梯、全站去系统 Emoji 统一 `lucide-react`、`BenchmarkArenaHub` 三层水平导航降噪）+ 方案 C（去“俄罗斯套娃边框”铁律、清除 10 色彩虹徽章、`FlowRunnerView` 已完成项折叠 + 当前第 1 项唯一实心主 CTA 焦点流）**。  
> **放弃原因**：放弃方案 B 彻底删除 `BenchmarkArenaHub` 内标尺提示的做法（改为紧凑单行当前标尺状态条，保障小屏与独立组件挂载时的上下文清晰）；放弃方案 C 将拼写/音标区也去 `font-mono` 的倾向（单词卡主词条用清晰高辨识无衬线体，音标、快捷键、计时器与拼写输入继续保留 `font-mono`）。

### 5.1 零运行时开销的三层表面海拔 Token（`web/src/index.css`，`< 2KB` 纯 CSS）

```css
:root {
  --surface-canvas: #f6f8fb;        /* L0 页面画布：微暖雾灰蓝，确立与主卡的清爽底面温差 */
  --surface-card: #ffffff;          /* L1 主内容卡：纯白承载核心学习内容 */
  --surface-inset: #f1f5f9;         /* L2 卡内分组槽：无外框线纯色底块，终结套娃边框 */
  --surface-popover: #ffffff;       /* L3 浮层/下拉/查词卡 */
  --border-hairline: rgba(15, 23, 42, 0.08);
  --border-strong: rgba(15, 23, 42, 0.14);
  --shadow-card: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
  --shadow-focus: 0 6px 20px -4px rgba(37, 99, 235, 0.14);
  --shadow-popover: 0 12px 32px -4px rgba(15, 23, 42, 0.12), 0 4px 12px -2px rgba(15, 23, 42, 0.06);
}

:root.dark {
  --surface-canvas: #070b14;        /* L0 深邃墨蓝画布 */
  --surface-card: #0f1624;          /* L1 清晰抬升暗卡 */
  --surface-inset: rgba(30, 41, 59, 0.52); /* L2 无框沉降暗槽 */
  --surface-popover: #161f33;       /* L3 高层级浮层 */
  --border-hairline: rgba(248, 250, 252, 0.08);
  --border-strong: rgba(248, 250, 252, 0.15);
  --shadow-card: 0 1px 3px rgba(0, 0, 0, 0.35);
  --shadow-focus: 0 8px 24px -4px rgba(59, 130, 246, 0.24);
  --shadow-popover: 0 16px 40px rgba(0, 0, 0, 0.55);
}
```

### 5.2 五大视觉硬纪律

1. **去套娃边框铁律（No Box-in-Box Borders）**：L1 主卡片采用 `1px solid var(--border-hairline)` + `--shadow-card`；卡片内部的统计格、例句引用块、说明区一律采用**无边框 `--surface-inset` 纯色圆角底块**或 `divide-y` 细线分割，仅交互输入框与可点击单选卡保留描边。
2. **克制五色语义系统（清理 `FlowRunnerView` 10 色彩虹徽章）**：
   - `blue-600`（专注蓝）：单屏唯一主行动 CTA、当前激活导航/Tab、主进度条；
   - `indigo-600`（AI 紫靛）：**全站 AI 增强专属识别色**（配 `Sparkles` 图标）；
   - `emerald-600`（掌握翠绿）：已完成、已牢记 `>=21d`、云端已同步、作答正确（**严禁用于未备份警告**）；
   - `amber-600`（诊断琥珀）：7 天衰减可选补漏、连击火苗、填充词标注、纯离线 >14 天未备份温和提示；
   - `rose-600`（警示玫红）：错因红线、录音进行中、全量覆盖二次确认；普通模块分类标签统一回归中性灰蓝（`slate-100 / slate-700`）。
3. **单屏唯一实心主按钮法则（`1 Primary : N Secondary : M Ghost`）**：每个视图核心焦点区至多 **1 颗实心 Primary 按钮**（常规用 `blue-600`，AI 主推操作用 `indigo-600`）；并列辅助动作用细描边浅面（Secondary）；低频工具动作用无框轻文字/图标（Ghost）。
4. **排印呼吸感与去系统 Emoji**：
   - 正文与卡片说明全面回升至 `text-sm leading-6`（14px），消除满屏 `text-xs` 密排与滥用的 `font-extrabold`（仅页级主标题与核心统计大字用 `800` 字重）；所有指标数字、计时器、分数、Token 数统一加 `tabular-nums`；长文英文阅读保持 `.font-academic-serif max-w-[68ch]`；
   - 导航栏、Tab 栏、核心按钮前缀全面统一为 `lucide-react` 线性矢量图标（`w-4 h-4 stroke-[1.85]`），清理跨 OS 观感割裂的彩色系统 Emoji。
5. **100% 截断文本 Tooltip / `title` 防护**：全量审计并补齐所有 `truncate` 与 `line-clamp-*` 节点的 `title` 属性或 `<Tooltip>`（重点覆盖 `FoundationShelfView.tsx:167`、`GlobalWordLookupLayer.tsx:660,788`、`DataBackupPanel.tsx:196,222`、`SystemSettingsView.tsx:177`、`BenchmarkArenaHub.tsx` 目录项）。

### 5.3 核心页面减法改造清单

- **`FlowRunnerView.tsx`（「今天」焦点流瘦身）**：
  1. 删除底部与主导航重复的 4 张 `Quick Target Portals` 卡片；
  2. 移除头部「3 分钟 4D 定级」按钮，将「调整内容池」与「重新生成今日清单」收拢为右上角单一轻量「定制课表」抽屉入口，头部统计标签精简为单行轨迹条；
  3. 任务列表改为**单焦点流**：**已完成步骤**自动折叠为单行紧凑绿勾摘要（右侧配 Ghost `再练一遍`）；**当前待做第 1 项**高亮展开并承载全屏**唯一实心蓝主按钮**；**后续待做项**采用次级描边按钮；底部 7 天衰减补漏槽保持温和琥珀虚线卡。
- **`BenchmarkArenaHub.tsx`（「实战」三层导航降噪）**：
  1. 顶部厚重的四标尺大卡片收敛为紧凑单行双轴状态栏（标尺主切换已上移至顶栏 Track Pill，保留 `data-benchmark-track-switcher` 轻量胶囊供小屏/独立挂载无缝快切）；
  2. 分科 Tab 下方的子模式切换改为紧凑 Segmented Pill，消除三层水平卡片堆叠，首屏释放 ~140px 纵向空间。
- **`FoundationShelfView.tsx`（「英语基础」专一化）**：
  1. 移除顶部续接栏旁重复的「复习本」按钮；
  2. 为五大工坊卡片赋予清晰序号、统一线性图标与细进度条，补齐 `metaText` 截断 `title`。

---

## 6. 工程红线保障、包体预算锁与受影响单测全量清单

### 6.1 生产包体预算精确控制方案（应对 `app-v8 = 227.6KB` 与 `vendor-react-client = 198.9KB`）

1. **`app-v8-*.js` 首屏主包防膨胀（硬上限 `250.0 KB` raw / `90.0 KB` gzip，当前 `227.6 KB` raw）**：
   - `App.tsx` 移除原顶栏多余的状态拼装后，仅增加极轻量的 Track Pill 下拉与主题切换（复用已同步导入的 `tracks/registry` 与 `engine/theme`，净增 `< 2.5 KB` raw）；
   - 新建的 `ReviewHubView.tsx`、`QuickCloudAuthSheet.tsx`、`Day1MissionStrip.tsx` **100% 通过 `lazyWithRetry()` 异步分包加载**，严禁静态打入 `App.tsx` 主包。
2. **单懒加载 / Vendor Chunk 防爆仓（硬上限 `200.0 KB` raw）**：
   - **`vendor-react-client`（`198.9 KB` raw）零触碰铁律**：严禁修改 `vite.config.ts` 中 `vendor-react-client` 的 `manualChunks` 匹配范围，不往其中并入任何新依赖；
   - **`ReviewHubView.tsx` 二级拆包**：内部对 `FsrsView`（含 `FsrsReviewStage` + `FsrsDeckExplorer`）、`MistakeReflowPanel`、`WritingRevisionDiffGroup`、`ExamReflowModal` 继续保持 `lazyWithRetry()`，确保每个业务 chunk 稳定在 `20~98 KB` 安全区间；
   - **`GlobalWordLookupLayer.tsx` 动态网关导入**：点击语境 AI 按钮时才执行 `import('../services/aiGateway')`，避免将 `aiGateway.ts` + `zod` Schema 静态合并进查词卡 chunk。

### 6.2 受影响的 11 个既有单测核查与同步迁移清单（工程落地必改对照表）

> [!IMPORTANT]
> 三份初稿方案均未完整盘点既有 Vitest 单测耦合点。工程实施每个 PR 时，**必须按本表同步更新或验证以下 11 个单测文件**，确保每次提交 `(cd web && npm test)` 100% 全绿！

| 序号 | 测试文件路径 | 既有耦合断言定位（基于 `d739fe3`） | 终版兼容策略与测试同步要求 | 归属 PR |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `web/tests/v9RouterBenchmark.test.ts` | ① L316–325 断言 `desktopTabs.length === 4`、`mobileTabs.length === 4`、`desktopTabs[2]` 为动态标尺；<br>② L361–407 断言首日引导与 `SystemSettingsView` 的 `[data-onboarding-exam-date]`、`[data-onboarding-reminder-time]`、`[data-settings-exam-date]`、`[data-settings-reminder-time]`。 | ① PR-2 将 Tab 数量断言更新为 `5`，验证 `tabs[2]` 仍为动态标尺、`tabs[3]` 为复习库（桌面+移动双端含 `dueCount` 角标）、`tabs[4]` 为我的，并新增全部旧 Hash 重定向断言；<br>② Step 1 采用原生 `<details>` 保留 `data-onboarding-*` 属性，`#/me/preferences` 保留 `data-settings-*` 属性。 | PR-2 / PR-3 / PR-5 |
| 2 | `web/tests/courseAndVocabCr.test.ts` | L75–96 断言 `parseHashRoute('#/me/deck?from=today')`、`parseHashRoute('#/settings/backup')`、`parseHashRoute('#/settings/about?section=fsrs')` 返回旧 `top: 'me' | 'settings'` 结构。 | PR-2 同步更新期望值为归一化后的 `{ top: 'review', section: 'due', from: 'today' }`、`{ top: 'me', tab: 'account', focus: 'backup' }`、`{ top: 'me', tab: 'guide', section: 'fsrs' }`。 | PR-2 |
| 3 | `web/tests/v82RedTeamFixes.test.ts` | L538–540 断言 `buildDeckHash({ mode: 'deck_list', cardType: 'rule' })` 等于 `'#/me/deck?mode=deck_list&type=rule'`。 | PR-2 同步更新期望值为新权威 Hash `'#/review/cards?type=rule'`，同时新增断言旧 `'#/me/deck?mode=deck_list&type=rule'` 仍无损解析为同一路由对象。 | PR-2 |
| 4 | `web/tests/appInstallBanner.test.ts` | L201–204 断言首屏导航包含 `'今天'`、`'英语基础'`、`'雅思实战'`、`'我的档案'`。 | 因桌面保留 `'今天'` 与 `'英语基础'`，PR-2 仅需将 `'我的档案'` 更新为 `'复习库'` + `'我的'`。 | PR-2 |
| 5 | `web/tests/v9ColdStartAndPrewarmer.test.ts` | L254–257 断言冷启动首帧渲染 `'今天'`、`'英语基础'`、`'雅思实战'`、`'我的档案'`。 | 同上，PR-2 将 `'我的档案'` 更新为 `'复习库'` + `'我的'`。 | PR-2 |
| 6 | `web/tests/harperBrowser.test.ts` | L316–330 直接挂载 `<MeHubView section="mistakes" />` 验证 `WritingRevisionDiffGroup`。 | PR-2 抽离 `<ReviewHubView section="mistakes" />` 后，同步将该测试更新为挂载 `ReviewHubView`（或保留 `MeHubView` 兼容转发层）。 | PR-2 |
| 7 | `web/tests/v9RedTeamUxAndTrackFixes.test.ts` | L770–795 直接挂载 `<MeHubView />` 验证非雅思标尺 3D CAT 显示 CEFR 徽章与 `logic: '未测'`。 | PR-3 重构 `MeHubView`（`成长总览`）时，100% 保留 Props 兼容签名与 3D CAT `'未测'` 渲染契约。 | PR-3 |
| 8 | `web/tests/v9AiTokenAndCostAnalytics.test.ts` | L493–498 断言 `[data-personal-ai-usage="true"]` 文本；L590–616 断言 `[data-admin-ai-dashboard="true"]` 含 `$0.0420 / $90`、`[data-admin-user-row]`、`.truncate[title]` 与 `[data-admin-toggle-daily]`。 | PR-3 使用**原生 `<details>`** 折叠个人四维明细与管理员看板（DOM 节点始终挂载且 `.truncate` 均带 `title`），无需破坏测试即可实现默认视觉收起！ | PR-3 |
| 9 | `web/tests/aiCoachE2E7.test.ts` | L306–307 断言 `[data-tutor-error="unconfigured"]` 包含 `'尚未配置个人 API Key'`。 | PR-4 在升级未登录云账号引导按钮的同时，辅助说明文案自然保留“当前未登录云端助教且尚未配置个人 API Key”，平滑通过既有断言并新增云登录引导单测。 | PR-4 |
| 10 | `web/tests/v9SchemaV3Migration.test.ts` | L756–764 在 `SpeakingSlotCard` 查找含 `'文字转写与 AI 口语诊断'` 按钮并向 `textareas[1]` 注入 JSON。 | PR-4 在置顶真音频诊断主按钮的同时，保留折叠按钮文案包含 `'文字转写与 AI 口语诊断'` 及展开后的双 `textarea` 顺序，零回归风险。 | PR-4 |
| 11 | `web/tests/firstDayExperienceFC.test.ts` & `web/tests/v9FiveStudiosRouting.test.ts` | ① `firstDayExperienceFC.test.ts:108,128` 断言旧纯英语模式文案与完成页 `not.toMatch(/FSRS|CEFR|arena|3★/i)`；<br>② `v9FiveStudiosRouting.test.ts:695` 按物理路径扫描 `features/settings/SystemGuideAboutPanel.tsx`。 | ① PR-5 更新首日欢迎页文案断言（验证移除冗余纯英语开关、4 标尺选择与 3 步闭环），严守完成页零 `FSRS|CEFR` 缩写；<br>② 原地升级 `SystemGuideAboutPanel.tsx`，不改物理路径，严禁引入正则 lookbehind 或 RAF 死循环。 | PR-5 |

---

## 7. 精确到文件级的 PR-1 ~ PR-5 落地路线图

每个 PR 必须独立可编译、可回滚，并在提交前 100% 跑通以下 4 项强制门禁：
```bash
python3 scripts/lint_content.py
python3 -m unittest scripts/resources/quality/test_quality_system.py
(cd web && npm run typecheck && npm run build && npm test)
python3 scripts/check_bundle_budget.py
```

### PR-1：轻量视觉设计系统 Token、弹性品牌/PWA 外壳、截断防呆与 AI 状态基础微件
- **目标**：零路由破坏、零既有单测破坏地完成视觉底座、多标尺品牌去单轨化与通用 AI/云登录微件准备。
- **修改 / 新增文件**：
  - 修改 `web/src/index.css`（写入三层 Surface 海拔、边框与阴影 CSS 变量，暗色模式层次校准）
  - 修改 `web/index.html`、`web/vite.config.ts`（品牌标题、启动壳文案与 PWA Manifest 更新为 `English Pilot — 领航英语`）
  - 新增 `web/src/hooks/useAiCapabilityStatus.ts`（统一云端/BYOK/本地状态与 `aiTransportPreference` 读写）
  - 新增 `web/src/components/AiEngineBadge.tsx`（`< 1.5KB` 紫靛 AI 通道胶囊）
  - 新增 `web/src/components/QuickCloudAuthSheet.tsx`（供 `lazyWithRetry()` 加载的原页零丢稿云登录/注册浮层）
  - 修改 `web/src/features/foundation/FoundationShelfView.tsx`、`web/src/components/GlobalWordLookupLayer.tsx`、`web/src/features/settings/DataBackupPanel.tsx`（补齐既有裸 `truncate` / `line-clamp-*` 的 `title` 属性）
- **验收重点**：`app-v8-*.js` 增量 `< 2.5 KB` raw；69 个既有单测 100% 原生通过。

### PR-2：对称五槽位主导航、全量历史 Hash 无损兼容、独立「复习库」与工程护栏同步
- **目标**：完成「4 Tab + `?` + `⚙️` → 对称 5 槽位」架构切换，扶正高频「复习库」1 跳开背，补齐移动端 `dueCount` 角标，同步更新仓库护栏文档。
- **修改 / 新增文件**：
  - 修改 `AGENTS.md`（更新第 4 条导航守则：明确主导航严格锁定对称 5 槽位 `今天 / 英语基础 / {动态标尺} / 复习库 / 我的`，严禁新增第 6 槽位）
  - 修改 `docs/DEVELOPMENT_GUARDRAILS.md`（更新 §2.1 从旧 V7/V8 `4+1` 表述升级为 V9 对称 5 槽位与单一权威入口规范；更新 §3.2 `app-v7` 表述为 `app-v8 <= 250 KB raw / <= 90 KB gzip`）
  - 修改 `web/src/app/Router.tsx`（新增 `top: 'review'`、`MeTabId`、`buildReviewHash`、`buildMeHash`，实现第 1.4 节全部 16 类历史 Hash 无损重定向）
  - 新增 `web/src/modules/ReviewHubView.tsx`（通过 `lazyWithRetry()` 加载，承载 `到期复习` / `词卡与护照` / `错题与回流` + 页首 `+ 录入错题 / AI 批量拆卡` 权威主按钮）
  - 修改 `web/src/App.tsx`（左上角 `English Pilot` + 动态 Track Pill Popover；桌面顶栏与移动底栏 5 槽位对称 + 双端 `dueCount` 角标；顶栏右侧全端 `🔥` 连击 + 云状态胶囊 + 明暗主题切换；移除孤立 `?`、`⚙️`、`v9.2.0` 与误导绿点；修复云同步用户 `backupOverdue` 误报）
  - 同步更新单测：`web/tests/v9RouterBenchmark.test.ts`、`web/tests/courseAndVocabCr.test.ts`、`web/tests/v82RedTeamFixes.test.ts`、`web/tests/appInstallBanner.test.ts`、`web/tests/v9ColdStartAndPrewarmer.test.ts`、`web/tests/harperBrowser.test.ts`。
- **验收重点**：全部 16 类旧 Hash（含 `#/me/deck`、`#/me/mistakes`、`#/settings/*`、`#/ielts/*`、12 个 V8.4a 课程 Hash、`?section=fsrs`）100% 自动归一化且参数零丢失；双端 `dueCount` 一致。

### PR-3：「我的」四分区大收敛（云账号与官方 AI 置顶、极客折叠、路由优先级修复与偏好分组）
- **目标**：彻底扭转「95% 云端主路被藏、5% 极客配置霸屏」的主次颠倒，消除冗余开关与无效噪音。
- **修改文件**：
  - 修改 `web/src/modules/MeHubView.tsx`（整合为 `成长总览 / 云端与 AI / 学习设置 / 上手指南` 4 分段中枢；将 4D CAT 定级确立为成长总览主入口，移除错位的错题录入按钮）
  - 修改 `web/src/features/settings/AccountSyncPanel.tsx`（突出登录免 Key 享官方 `gemini-3-flash` AI 权益；个人四维 Token 账单与管理员全站看板改用原生 `<details>` 默认折叠摘要态）
  - 修改 `web/src/features/settings/AiKeyVaultPanel.tsx`、`web/src/services/aiGateway.ts`（收纳进 `#/me/account` 高级折叠区 A，支持 `?focus=byok` 自动展开；落地 `cloud_first` [默认] vs `byok_first` 显式路由优先级）
  - 修改 `web/src/features/settings/DataBackupPanel.tsx`（收纳进 `#/me/account` 高级折叠区 B，按未登录/已登录自适应展开，支持 `?focus=backup`；`legacyBookmarkCount === 0` 时隐藏旧书签导出按钮）
  - 修改 `web/src/features/settings/SystemSettingsView.tsx`（重构为 `#/me/preferences` 3 张清爽分组卡片，删除冗余的「暂不备考 / 纯英语模式」开关按钮）
  - 修改 `web/src/features/coach/CoachReviewPanel.tsx`（精简为本地 30 天薄弱考点衰减雷达 + 一键刷新今日清单 + 剪贴板复盘，移除「配置个人密钥」链接）
  - 验证 / 补充单测：`web/tests/v9AiTokenAndCostAnalytics.test.ts`、`web/tests/v9RedTeamUxAndTrackFixes.test.ts`、`web/tests/v9RouterBenchmark.test.ts`（偏好页双轴契约）及新增云端/BYOK 优先级单测。

### PR-4：7 大 AI 能力擦亮与 `GlobalWordLookupLayer` 零透题挂载 `/api/v1/ai/word-context`
- **目标**：打通后端已就绪的查词语境 AI 接口，将深埋的真音频口语诊断等王牌 AI 能力显性化，并严守五重零透题红线。
- **修改文件**：
  - 修改 `web/src/components/GlobalWordLookupLayer.tsx`（按第 3.2 节接入按需点击的 `✨ AI 解析本句语境义`：动态 `import('../services/aiGateway')`、`data-no-context-ai` 拦截、切词竞态重置、未登录原页拉起 `<QuickCloudAuthSheet />` 温和兜底、入库仅写背面 `snapshot.detail`）
  - 修改 `web/src/modules/ReadingView.tsx`、`web/src/modules/ListeningView.tsx`、`web/src/features/benchmark/PassageExamPlayer.tsx`（在未提交/未揭晓的题干与选项区标记 `data-no-context-ai={!isRevealed ? 'true' : undefined}`）
  - 修改 `web/src/features/speaking/SpeakingSlotCard.tsx`（录后一级置顶真音频多模态诊断主 CTA + `<AiEngineBadge />`，保留次级转写/JSON 折叠面板兼容离线与既有单测）
  - 修改 `web/src/modules/WritingView.tsx`（修复 L417 BYOK 劫持官方云端 Bug，合并顶栏单一 `✨ AI 考官四维精批` 主入口 + `<AiEngineBadge />`）
  - 修改 `web/src/components/ContextualTutorDrawer.tsx`、`web/src/features/benchmark/ParagraphTranslationBench.tsx`、`web/src/features/foundation/SentenceBuilderView.tsx`、`web/src/components/ExamReflowModal.tsx`（统一紫靛 `<AiEngineBadge />` 与未登录三级非阻断承接）
  - 验证 / 新增单测：扩展 `web/tests/v84bWordUsageLookup.test.ts`（新增 `word-context` 按需触发、`data-no-context-ai` 防透题、切词重置、仅写背面单测），验证 `web/tests/aiCoachE2E7.test.ts`、`web/tests/v9SchemaV3Migration.test.ts`、`web/tests/v9CrossTrackReflow.test.ts`。

### PR-5：首日 4 步极简引导、核心页面焦点流减法与 2 分钟交互式《系统上手指南》
- **目标**：打通新用户前 3 分钟首胜到每日闭环的最后一公里，完成核心学习页视觉降噪与交互式指南升级。
- **修改 / 新增文件**：
  - 修改 `web/src/features/onboarding/FirstDayExperience.tsx`（Step 1 删冗余纯英语开关 + `<details>` 收纳微调项；Step 2 增加 5 秒四档白话起点自评；Step 3 增加复习库 `+1` 微动效；Step 4 增加零行话每日 3 步闭环预告与非强制云登录轻入口）
  - 新增 `web/src/features/onboarding/Day1MissionStrip.tsx`（`lazyWithRetry()` 加载，新用户 72h 可关闭的 3 格渐进探索条）
  - 修改 `web/src/modules/FlowRunnerView.tsx`（删除底部 4 张重复快捷卡、右上角收敛为定制课表抽屉、任务列表升级为「已完成单行折叠 + 当前第 1 项唯一实心主 CTA」焦点流、清理 10 色彩虹标签与多余 Emoji）
  - 修改 `web/src/features/benchmark/BenchmarkArenaHub.tsx`、`web/src/features/foundation/FoundationShelfView.tsx`、`web/src/features/foundation/ImmersionStudioView.tsx`（消除三层导航堆叠、移除重复复习本按钮、增加首次精读双击查词内联提示与 BYOC 书架显性入口）
  - 原地重构 `web/src/features/settings/SystemGuideAboutPanel.tsx`（四幕 2 分钟交互式指南：动态 3 步闭环 + 四标尺互动透视 + **现场真实双击查词沙盒** + 精简 `<FsrsCurveSvg>` 四键推演器 [保留 `?section=fsrs`] + 离线/云端透明对照 + 折叠合规声明）
  - 版本号同步（Guardrails §3.3）：面向用户的架构升级完成后，同步将 `web/package.json` 与 `web/package-lock.json` 版本号递增至 `9.3.0`
  - 同步更新单测：`web/tests/firstDayExperienceFC.test.ts`，全量验证 `web/tests/v9FiveStudiosRouting.test.ts` 与 `scripts/check_bundle_budget.py`。

---

## 8. 已拍板产品定案与总控 Bot / 子 Bot 协同执行协议（Orchestrator Execution Protocol）

### 8.1 已正式拍板锁定的产品定案（零分叉，子 Bot 严禁自行改名）

1. **主品牌与副标**：英文主品牌锁定为 **`English Pilot`**，中文副标锁定为 **`领航英语`**（全量覆盖 `App.tsx` 顶栏、`web/index.html` 启动壳与 `<title>`、动态 `document.title`、`web/vite.config.ts` PWA Manifest、`FirstDayExperience.tsx` 与 `SystemGuideAboutPanel.tsx`）。
2. **对称五槽位导航文案**：
   - 桌面顶栏：`今天` · `英语基础` · `{track.navLabelZh}` · `复习库` · `我的`
   - 移动端底栏：`今天` · `基础` · `{2字标尺短名}` · `复习` · `我的`
   - 第 4 槽位桌面与移动双端同步展示实时 `dueCount` 蓝色数字胶囊（`=0` 隐藏，`>99` 显示 `99+`）。

### 8.2 总控 Bot 派工编排与子 Bot 文件写锁隔离规范

实现会话采用「总控 Bot 统筹监督 + 子 Bot 分工执行」架构时，**必须严守阶段边界与单文件单写者原则**，杜绝并发覆盖冲突：

1. **工作分支约定**：基于 `docs/v9-ux-ia-redesign-final` 切出统一实现分支 `feat/v9-ux-ia-redesign`，严格按 **PR-1 → PR-2 → PR-3 → PR-4 → PR-5** 顺序生成 **5 个独立、原子、可回溯的 Git Commit**（每完成一个阶段先跑通全量 4 项门禁再 commit 进入下一阶段）。
2. **阶段内可安全并行派工的独立切面**（文件集合 100% 不重叠时方可并行派给多个子 Bot）：
   - **PR-1 内并行切面**：Worker A 负责 `index.css` + `index.html` + `vite.config.ts` + 既有 `truncate` `title` 补齐；Worker B 负责 `useAiCapabilityStatus.ts` + `AiEngineBadge.tsx` + `QuickCloudAuthSheet.tsx`。
   - **PR-2 建议单核心 Worker 串行完成**：因 `Router.tsx`、`App.tsx`、`ReviewHubView.tsx` 与 6 个路由/导航单测强耦合，禁止拆给两个子 Bot 同时改 `App.tsx` 与 `Router.tsx`。
   - **PR-3 内并行切面**：Worker A 负责 `AccountSyncPanel.tsx` + `AiKeyVaultPanel.tsx` + `aiGateway.ts`（`cloud_first` 优先级）+ `DataBackupPanel.tsx`；Worker B 负责 `SystemSettingsView.tsx`（3 卡分组 + 删纯英语冗余开关）+ `CoachReviewPanel.tsx`；最后由集成 Worker 或总控合并挂载进 `MeHubView.tsx` 并跑通单测。
   - **PR-4 内并行切面**：Worker A 专属攻坚 `GlobalWordLookupLayer.tsx` 语境 AI 五重防线 + `ReadingView.tsx` / `ListeningView.tsx` / `PassageExamPlayer.tsx` 的 `data-no-context-ai` 标记 + `v84bWordUsageLookup.test.ts`；Worker B 负责 `SpeakingSlotCard.tsx`、`WritingView.tsx`（修复 L417）、`ContextualTutorDrawer.tsx`、`ParagraphTranslationBench.tsx`、`SentenceBuilderView.tsx`、`ExamReflowModal.tsx`。
   - **PR-5 内并行切面**：Worker A 负责 `FirstDayExperience.tsx` + `Day1MissionStrip.tsx` + `firstDayExperienceFC.test.ts`；Worker B 负责 `FlowRunnerView.tsx` + `BenchmarkArenaHub.tsx` + `FoundationShelfView.tsx` + `ImmersionStudioView.tsx`；Worker C 原地重构 `SystemGuideAboutPanel.tsx`（严禁改文件路径）。

### 8.3 总控 Bot 验收子 Bot 的「十条一票否决红线」（Review Checklist）

总控 Bot 在每个阶段合入子 Bot 代码前，以及全部 5 个阶段完成后提交最终交付前，必须逐条核验：

1. **包体硬红线**：`python3 scripts/check_bundle_budget.py` 全绿——`app-v8-*.js <= 250.0 KB raw / <= 90.0 KB gzip`，**任意单个 `chunk-v8-*.js`（特别盯紧 `198.9 KB` 的 `vendor-react-client`）严格 `<= 200.0 KB raw`**。
2. **禁裸 `React.lazy`**：全仓搜索无任何 `React.lazy(` 或 `import { lazy } from 'react'`，新增异步组件 100% 使用 `lazyWithRetry()`。
3. **路由 100% 向下兼容**：第 1.4 节全部 16 类历史 Hash（含 `#/me/deck`、`#/me/mistakes`、`#/settings/{preferences,backup,ai_keys,about}`、`#/ielts/*`、12 个 V8.4a 课程 Hash、`?section=fsrs`）均经单测断言无损重定向。
4. **查词语境 AI 五重零透题**：`data-no-lookup` 物理禁查、未交卷题干 `data-no-context-ai="true"` 隐藏语境 AI 按钮、零自动发请求（必须点击触发）、切词/关层立即重置防串词、入库仅追加背面 `snapshot.detail`。
5. **全站零透题守恒**：没有任何练习页、提示条、微助教、首日快筛或指南示例在作答/翻面前提前泄露答案，切题必重置，预览/重练绝不预填已完成态。
6. **AI 路由优先级正确**：已登录云账号默认 `cloud_first` 走官方 `gemini-3-flash`（`WritingView.tsx:417` 旧 BYOK 静默劫持已修复），未登录/断网 100% 无报错优雅降级本地引擎或剪贴板。
7. **原生 `<details>` 保 DOM 契约**：首日 Step 1 微调项、个人四维 Token 明细、管理员全站 AI 看板均使用原生 `<details>` 默认折叠，既视觉清爽又 100% 兼容既有单测 DOM 选择器。
8. **100% 截断防呆与无正则后行断言**：所有新增或改动的 `truncate` / `line-clamp-*` 均配 `title` 或 `<Tooltip>`；全仓 `web/src/` 零正则 lookbehind（`(?<=` / `(?<!`）保障旧版 Safari 兼容。
9. **11 个既有耦合单测全绿 + 新功能单测补齐**：第 6.2 节列出的 11 个既有单测全部平滑适配通过，且为五槽位路由、`word-context` 防透题、`cloud_first/byok_first` 优先级补齐了回归单测。
10. **护栏文档与版本号同步**：`AGENTS.md`、`docs/DEVELOPMENT_GUARDRAILS.md` 已按五槽位架构同步更新，`web/package.json` 与 `web/package-lock.json` 版本号已递增至 `9.3.0`。
