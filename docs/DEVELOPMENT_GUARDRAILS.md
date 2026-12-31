# English Pilot 工程与交互避坑指南（Development Guardrails）

> 本文档沉淀自 **English Pilot（领航英语，覆盖综合实用 / 雅思 / 四级 / 六级四标尺，原 IELTS Pilot）V1 → V9.4** 历次真实迭代与真机（Mac / iPad Safari / PWA）测试中踩过的坑。
> **任何新功能设计、前端交互改造、AI/云同步接入、内容生成或重构开工前，必须先逐条核对本文档；涉及界面样式、色温 Token、排版、图标或版式改动时，须同时遵循 [`design-system/english-pilot/MASTER.md`](../design-system/english-pilot/MASTER.md)。**

---

## 一、防透题、练习交互与 Editorial Studio 视觉铁律（Practice UX & Design System）

### 1.1 所有提示、线索、解析与辅助拼写一律「默认隐藏，用户主动点开」
- **踩过的坑**：
  - `DualModeSentenceBuilder` 的 `💡 句法线索`（`grammarHint`）直接把完整英文句印在题干下方；键盘盲敲模式 `placeholder` 默认露出首字母。
  - `FsrsView` 1 档建形卡把完整单词（如 `appliances`）直接印在输入框上方；`ListeningView` 三档爬坡 1 档默认展示完整字母。
  - `Step2Syllables` 在拼词前展示 `🧬 助记线索`（直接写出音节拆拼）；`DictationDrill`、`ListeningClozeDrill`、`TfngDrill`、`MinimalPairDrill` 均在作答前平铺提示框。
  - `HundredSentencesView` 点击「遮住原句回译」后，上方原句和拆解心法依然可见；`WritingView` 默认展开审题要点与段落骨架。
- **硬性规则**：
  1. **做题前只展示必要题干与作答区**；任何提示条（句法线索、词根助记、听辨要点、审题预判、定位线索、首字母提示、跟打完整拼写、作文骨架）**初始态必须为 `false`**，提供明确按钮供用户按需展开。
  2. 切换题目、切换卡片或进入下一轮重试时，**所有提示展开状态必须重置为 `false`**。
  3. 仅在用户**答对、用完机会揭晓、或主动放弃**后，才自动展开完整解析与标准答案。
  4. 「遮住原句」「盲敲」等模式文案必须名副其实——进入该模式时，界面上不能同时残留原文或答案。

### 1.2 预览模式与「已通关复习」绝不能预填答案
- **踩过的坑**：
  - `useLessonAttempt.ts` 曾把 `previewOnly` 的 `stepsDoneMask` 设为全部已完成，导致从课程地图点「预览」进入 L1.2 第 2 步音节破词时，所有单词直接显示 `🎉 音节拼装成功`，用户根本无法体验练习。
- **硬性规则**：
  1. **导航解锁与答题状态严格解耦**：自由跳转标签页由 `freeNavigation` 控制，**禁止**通过伪造「已完成掩码」来解锁跳转。
  2. 即使在「已通关课程再复习（`isStepAlreadyDone === true`）」中，第 1 步快问快答、第 2 步音节破词、第 3 步微阅读验证也**必须保持未作答可交互状态**，仅放宽「下一题/下一步」的拦截限制。

### 1.3 语境例句遮罩与查词语境 AI 五重防透题防线
- **踩过的坑**：
  - 模考错题回流（`ExamReflowModal` / `CambridgeReflowModal`）或外部导入卡片可能把含原词的整句存入 `snapshot.contextSentence`，FSRS 复习翻面前直接渲染会泄露拼写答案。
  - 阅读/听力/段落匹配（`ReadingView`、`ListeningView`、`PassageExamPlayer`、`ParagraphMatchingPlayer`）在交卷前允许离线查生词（未挂 `data-no-lookup="true"`），若此时开放整句语境 AI 解析，大模型会直接翻译题干与选项变相透题。
  - `<LookupText />` 单击查词在组件内直接调用 `openGlobalWordLookup()`，会**绕过** `GlobalWordLookupLayer.tsx` 的全局 `dblclick` 监听；若只在全局层做 DOM 属性拦截，单击 `<LookupText />` 仍会漏出语境 AI 按钮。
- **硬性规则**：
  1. 凡拼写类 / 词伙类卡片在未翻面（`!flipped`）时渲染 `contextSentence`，**必须经由 `maskAnswerInContextSentence()` 统一遮罩目标词与所有可接受答案**，翻面后再还原完整原句。
  2. 纯词汇/拼写测验继续使用 `data-no-lookup="true"` 物理封锁查词；允许交卷前查词的题干与选项区**必须标记 `data-no-context-ai={!isRevealed ? 'true' : undefined}`**，且 **`LookupText.tsx`（单击）与 `GlobalWordLookupLayer.tsx`（双击/长按/选区）双路径均须向上检查 `.closest('[data-no-context-ai="true"]')`**，未揭晓前彻底隐藏「解析本句语境」AI 入口。
  3. 查词语境 AI（`/api/v1/ai/word-context`）**严禁打开查词卡即自动发请求**，必须由用户显式点击触发，并通过动态 `import('../services/aiGateway')` 按需加载。
  4. 切词或关闭查词浮层时，必须立即递增请求序号（如 `contextReqIdRef`）并清空上一词的语境 AI 状态，防止慢请求竞态串词。
  5. 点击「收入复习库」时，AI 语境义与搭配点拨**仅允许追加至 FSRS 词卡背面 `snapshot.detail`（`[本句语境]`）**，严禁写入词卡正面提示区。

### 1.4 测验/答题组件必须核对全量数据字段、随机种子与 `x / y` 进度
- **踩过的坑**：
  - `FirstDayPlacementCard` 漏渲染 `currentCatQ.subText`（48/48 道定级题的英文语境句全部消失）和选择题的 `speakText` 原音按钮。
  - `FirstDayPlacementCard` 误将 `preparedCatChoices?.correctDisplayIndex` 当作第 3 参数传给 `evaluateCatQuestionInput(q, input, sessionSeed)`，导致判分时使用错误种子重洗选项，选择题大面积误判。
  - 定级页仅写「第 1 题」不写总数，用户不知道还要做多久。
- **硬性规则**：
  1. 新建题型渲染器前，**先抽样检查数据包中所有非空字段**（如 `subText`、`speakText`、`zhPrompt`、`options`），确保无字段被静默丢弃。
  2. 凡「先洗牌展示、后按种子判分」的函数，**展示与判分必须共享同一个 `sessionSeed` / `attemptSeed`**，并写单测断言选中正确选项后 100% 判对。
  3. 一切多题测试/流程组件必须显示清晰的 **`x / y` 进度与进度条**（自适应题库如 CAT 使用 `getCatSessionProgress()` 显示区间并在收敛时自动收紧）。

### 1.5 音频播放、Safari 正则兼容与 Editorial Studio 视觉排版铁律
- **踩过的坑**：
  - iPad Safari 对非同步用户手势触发的音频播放拦截极严，导致点击「听例句朗读」无声；旧版 iOS / iPadOS Safari 遇到 JS 正则后行断言（lookbehind）会直接解析失败白屏。
  - `App.tsx` 最外层根容器曾硬编码 `bg-slate-50/50 dark:bg-slate-950`，直接覆盖 `index.css` 的 `--surface-canvas`；顶栏同屏堆叠琥珀/翠绿/紫靛/电光蓝多种浅色胶囊，以及 `SEMANTIC_TOKENS` 将整张卡片染成彩色浅底，造成明显的“彩虹糖丸 / AI 模板塑料感”。
  - 深层刷题器（如 `McqDrill.tsx`）把英文题干和选项塞进 `12px (text-xs)` 容器并连套 3~4 层描边盒，选项高度不足 `38px`，且混用 `💡 / 📜 / 🔥 / 🔊` 等功能性 Emoji 导致跨系统渲染风格撕裂。
  - 长标题截断后缺少 Tooltip 看不到全名；短语料被硬拆成半空双栏，而长篇阅读单栏又迫使用户上下往返滚屏找原文；首日完成页裸露 `FSRS` / `CEFR` 缩写劝退零基础用户。
- **硬性规则**（完整参数以 [`design-system/english-pilot/MASTER.md`](../design-system/english-pilot/MASTER.md) 及 `pages/` 页面覆写规范为唯一权威源，并由 [`web/tests/v94EditorialStudioContract.test.ts`](../web/tests/v94EditorialStudioContract.test.ts) 通过 TypeScript AST 静态门禁锁死）：
  1. **音频与 Safari 兼容**：播放触发尽量保持在点击事件同步调用链内，切换步骤/题目时及时调用 `stopAllAudio()` 防止串音；**`web/src/` 全仓严禁使用正则后行断言（`(?<=` 或 `(?<!`）**，统一改用捕获组或前后缀切分。
  2. **暖纸/黑曜石表面与单色克制**：全站背景、卡片与强调色统一绑定 `web/src/index.css` 的 `--surface-canvas`（浅色 `#F8F7F4` / 深色 `#111214`）、`--surface-card/inset/popover`、`--ink-primary/secondary/muted` 与唯一主色 `--brand-primary`（浅色牛津深海墨蓝 `#1E3A5F` / 深色实底 `#2B4F81`、文字 `#93B4F8`，明暗双态正文对比度 `>= 4.5:1`，根容器禁写死 `bg-slate-*` 覆盖画布）；顶栏常驻指标（连学天数、已同步、标尺胶囊）与 FSRS 背面四档评分键保持克制中性色，红/绿/琥珀语义色仅用于答题正误与异常告警；`SEMANTIC_TOKENS` 四类知识卡保持纯净卡底，**仅用 `6px` 语义圆点（`dotCls`）+ 中性文字区分**，单屏仅保留单一高权重主操作按钮（Primary CTA）。
  3. **离线双字体体系、阅读字号下限与去套娃几何**：英文阅读篇章（`17px`）、英文题干、词卡/查词主词头（`28px–34px`）与经典例句挂载本地离线 SIL OFL 1.1 `Crimson Pro` 衬线栈（`web/src/assets/fonts/crimson-pro-latin*.woff2`，`font-display: swap`，**严禁引入 `fonts.googleapis.com` 等境外字体 CDN**）；做题题干与选项字号 `>= 15px`、最小触控行高 `>= 44px`（配 `A/B/C/D` 键帽微标），说明标签严守 `12px (text-xs)` 硬下限，常规控件字重使用 `font-medium (500)` 替代满屏 `font-bold/extrabold`；严格执行**单层卡片去套娃**（单模块最多一层 `.surface-card`，内部用留白、`1px` 发丝分割线与 `border-l-2` 左竖线解析替代多层描边框）与 **`16px` 外卡 / `10px` 控件 / `6px` 标签**三级圆角。
  4. **视口自适应单/双栏法则**：一屏可完整容纳的短语料（原文 `<= ~180` 词且单题）、单题练习（`drills/*`）、今日主台与 FSRS 词卡采用 **`max-w-3xl` 居中单流书页**；一屏放不下的长篇多段阅读 + 多题对照场景（如 `PassageExamPlayer`、`ParagraphMatchingPlayer`、`BankedClozePlayer`、长篇 `ReadingView`）在桌面宽屏（`lg: >= 1024px`）启用 **`7:5` 左文右题独立滚动双栏台**（`lg:grid-cols-12`，窄屏自动回退上下单流）。
  5. **零功能性 Emoji、截断防呆与移动端安全区**：全站 UI 禁用 Emoji 充当结构图标或按钮前缀，100% 统一为 `lucide-react` 矢量图标（`stroke-[1.75]`，装饰图标加 `aria-hidden="true"`，纯图标按钮配 `aria-label`）；**任何 `truncate` / `line-clamp-*` 元素**必须 100% 配 `<Tooltip>` 或原生 `title`；移动端固定底栏必须带 `pb-[env(safe-area-inset-bottom)]`，动效遵守 `prefers-reduced-motion`；面向新用户的首日完成页避免裸露 `FSRS` / `CEFR` 等英文缩写行话。

### 1.6 V10.1 聚焦排版与物理级丝滑交互铁律（Fluid Focus）
- **踩过的坑**：多讲课程页正上方铺满 `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` 单元胶囊墙吃掉首屏 `400px+`；`BenchmarkArenaHub` 顶部 5～7 层横条套娃；全站 `0ms` 硬切、外框高度咔哒瞬跳、浮层 `return null` 瞬灭；连点切换时动画速度清零重播。
- **硬性规则**（由 [`web/tests/v101FluidFocusContract.test.ts`](../web/tests/v101FluidFocusContract.test.ts) 以数学积分、源码扫描与 `happy-dom` DOM 断言锁死）：
  1. **唯一物理内核**：动效只允许使用 `web/src/engine/springPhysics.ts`（`240Hz` 固定子步半隐式欧拉、`dt <= 64ms` 钳制、`setTarget` 绝不清零速度、静止即停 `rAF`）与 `SPRING_PRESETS.shell / glider / spatial / tactileDeck` 四组常数；**严禁引入 `framer-motion` / `motion` / `gsap` 等外部动效包**，严禁在业务组件手捏刚度/阻尼。
  2. **测试态零异步**：测试环境检测统一写 `import.meta.env.MODE === 'test' || '__vitest_worker__' in globalThis`（`isTestRuntime()`，禁止 `import.meta.env.VITEST`）；测试态与 `prefers-reduced-motion` 下所有弹簧 `snap` 同步到位、`<LiquidMorphBox>` 零残影、`useDelayedPresence` / `<HydraulicCollapse>` `0ms` 卸载。
  3. **声明式原语优先**：切单元/切阶/切题用 `<LiquidMorphBox stageKey>`；一级分段用 `<OpticalClipTabs>`，二级子模式用 `<SpringUnderlineTabs>`；可收起内容用 `<HydraulicCollapse open itemKey>`（防透题内容必传 `itemKey`，切题瞬间归零）；绝对定位下拉的 `<details>` 必加 `.details-popover` 豁免高度裁剪。
  4. **镜像/残影纯净**：`<OpticalClipTabs>` 裁剪镜像层与 `<LiquidMorphBox>` 退场残影必须 `aria-hidden="true"` + `pointer-events-none`，且递归剥离 `id` / `data-*` / `role` / `tabindex` / `name` / `for`，保证 `querySelectorAll('[data-*]')` 计数永远等于真实按钮数。
  5. **多讲课程统一外壳**：`IeltsStrategyCoursePanel` / `GrammarStudioView` / `SoundSpellingStudioView` 必须接入 `<MasteryCourseWorkspaceShell>`（`256–272px` 可弹簧折叠左大纲 + 右书卷台；单一单元按钮 DOM 树，收起目录不卸载；外层网格零 `.surface-card`），**禁止复活顶部 3 列单元胶囊墙**。
  6. **首屏包体**：`FluidMotionCore.tsx`（顶栏所需 `OpticalClipTabs` / `useDelayedPresence` / `RouteTransitionStage`）随入口加载，其余重型原语留在 `FluidMotion.tsx` 懒加载共享分包；`App.tsx` 五大主入口预热复用同一 `loadXxx()` 动态导入工厂。

---

## 二、架构、导航与状态边界铁律（Architecture & State）

### 2.1 严守一级导航结构，禁止概念杂糅与多入口分叉
- **踩过的坑**：
  - 主线课程、专项题库、外部课程、词库、引导提示曾混在同一页面，词库出现多处入口且路由跳转回错页面（如 `Router.tsx` 残留 `explore` 旧映射）。
- **硬性规则**：
  - 严守 V9 对称 **5 槽位一级主导航**（桌面端 `今天` / `英语基础` / `{动态标尺}` / `复习库` / `我的`；移动端 `今天` / `基础` / `{2字短标}` / `复习` / `我的`），**严禁新增第 6 个一级槽位**。
  - 每个核心功能保持**唯一权威入口**：FSRS 到期复习、词卡与护照、错题与回流统一归口 `复习库`（`#/review/{due,cards,mistakes}`）；成长总览、云端与 AI、学习设置、上手指南统一归口 `我的`（`#/me/{overview,account,preferences,guide}`）；删除或迁移旧路由后，`Router.tsx` 必须保持 **100% 历史 Hash 自动无损重定向与参数透传**。
  - 界面上的统计数字（题数、已完成数、关联课程）**必须从真实数据实时计算，禁止手写硬编码**。

### 2.2 体验态、练习态与主线正式数据严格隔离
- **踩过的坑**：
  - 首日体验课（`recordFirstDayTrialLesson`）最初写入了 `stars` 和 `stepsDone`，导致规划器误判 L1.1 已学完而跳过主线第 1 课。
  - 同义替换进度把 `para_batch:*`（按组）和 `para:*`（按配对）混在一起计数，导致分子虚高。
  - 首日安装横幅未用 `sessionStorage` 区分同会话与新会话，导致首日完成当场弹出干扰横幅。
- **硬性规则**：
  1. 体验/试用态使用独立标记字段（如 `trialStar` / `trialCompleted`），**绝不覆盖正式的 `status === 'completed'`、`stars`、`stepsDone`**。
  2. 共享表（如 `itemProgress`、`fsrsCards`）聚合统计时，**必须按明确的 ID 前缀或类型字段过滤**（如只数 `para_batch:`），避免混算。
  3. 跨会话才触发的引导/横幅，必须结合持久化计数 + `sessionStorage` 本会话去重标记，并补 `<App />` 级集成单测。
  4. 零基础用户视角友好：避免直接展示「`已做 0 / 1400+`」这类劝退分母，优先显示当前已解锁范围或本周完成数。

### 2.3 队列稳定性、并发编辑锁与查询性能
- **踩过的坑**：
  - 概念卡每次作答都重新混排队列导致卡片跳变；概念卡误进词汇撤销栈；写作改写闭环打开期间主编辑框仍可编辑，且多稿 ID 覆盖。
- **硬性规则**：
  - 批次练习队列在**开批时一次性生成并存入 state**，批内按序出队；不支持撤销的卡型（如概念卡）不得压入 `undoStack`。
  - 进入子任务闭环（如逐句改写）时锁定上游草稿输入框，快照 ID 带递增序号防覆盖。
  - Dexie 频繁查询（如到期卡数 `dueStats`）必须走索引（`.where('due').belowOrEqual(...)`），禁止无索引全表 `.toArray().filter(...)`。

### 2.4 老档案兼容与非阻塞副作用
- **硬性规则**：
  - 新增档案字段（如 `onboardingStage`、`postOnboardingOpens`）时，**必须显式处理老用户缺失字段的迁移/默认值**（已有 `lessonProgress` 或 `fsrsCards` 的老档案直接视为已完成首日引导）。
  - 非核心副作用（如范文复原错词自动入词库、音频统计上报）必须 `try / catch` 隔离，**失败绝不能阻塞主流程回调（`onResult` / `onCompleted`）**。
  - 触发下载/导出的 `Blob`（如 `.ics` 日历、备份文件）须遵守标准格式（`.ics` 按 75 字节折行），并**延迟调用 `URL.revokeObjectURL`**（兼容 Safari）。

### 2.5 云端/BYOK 混合 AI 路由优先级、真实接口边界与原生 `<details>` 折叠契约
- **踩过的坑**：
  - `WritingView.tsx` 早期直接按 `isByokConfigured()` 分流，导致本地残留旧 BYOK 配置的已登录云端用户被静默劫持，无法默认走官方 `gemini-3-flash`；未登录用户在练习页点 AI 若强跳设置页还会丢失未提交草稿。
  - `CoachReviewPanel.tsx` 曾容易被误加「直连云端生成计划」按钮，但后端 `/api/v1/ai/` 并不存在 `coach-plan` 端点。
  - 用 React 条件渲染卸载低频高级面板，会导致既有集成单测依赖的 `data-*` 选择器在默认折叠态下找不到节点。
- **硬性规则**：
  1. **统一引擎状态判定**：所有 AI 交互入口统一通过 `useAiCapabilityStatus()` / `getAiCapabilityStatusSnapshot()` 决定路由——默认策略为 `cloud_first`（已登录优先走官方云端 `cloud_official`，仅当用户显式切换为 `byok_first` 且本地密钥已解锁时才优先走个人模型；BYOK 未解锁时平滑回退云端或提示解锁）。未登录且无可用 BYOK 时，在当前页就地拉起 `<QuickCloudAuthSheet />`，**严禁整页跳走导致草稿丢失**。
  2. **严守真实后端接口契约**：云端生成式 AI 仅对接既有 6 个真实接口（`/api/v1/ai/sentence-eval`、`writing-eval`、`speaking-eval`、`tutor`、`word-context`、`split-exam-notes`；离线语法检查 Harper 为本地 WASM），**严禁虚构不存在的后端端点**（如教练 30 天衰减雷达保持纯本地计算 + 一键重排今日清单 + 剪贴板提示词导出）。
  3. **原生 `<details>` 保 DOM 与受保护物理路径**：首日引导底部微调区（`data-onboarding-exam-date` / `data-onboarding-reminder-time`）、个人四维 Token 明细（`data-personal-ai-usage`）、管理员看板（`data-admin-ai-dashboard`）等次级面板，统一使用**原生 `<details>` 默认折叠**而非条件卸载；受架构路由单测按物理路径扫描的模块（如 `web/src/features/settings/SystemGuideAboutPanel.tsx`）须原地演进，禁止随意改名或搬迁目录。

---

## 三、PWA、部署、Safari/iPad 兼容与包体铁律（PWA & Delivery）

### 3.1 禁止裸写 `React.lazy()`，全站统一使用 `lazyWithRetry()`
- **踩过的坑**：
  - 发版更新 chunk hash 后，iPad Safari / PWA 缓存的旧 `index.html` 拉取旧分包直接抛出 `TypeError: Importing a module script failed.` 落入红屏报错。
  - `main.tsx` 早期在 `sessionStorage` 写死 `'1'` 防死循环，导致同标签页第二次发版时自动刷新彻底失效。
- **硬性规则**：
  1. 任何新增的路由级或组件级懒加载，**一律使用 [`web/src/app/lazyWithRetry.ts`](../web/src/app/lazyWithRetry.ts) 的 `lazyWithRetry()`**，禁止直接从 `react` 引入 `lazy`。
  2. 自动刷新防抖必须使用 **时间戳冷却（15s）**，禁止永久布尔锁；`ErrorBoundary` 识别到 chunk 加载异常时应自动恢复并展示友好升级提示，而非恐吓式报错。

### 3.2 离线优先、大媒体外置与包体悬崖红线
- **踩过的坑**：
  - `vendor-react-client` 分包在生产构建中已达 **`198.9 KB` raw**（距 `200.0 KB` 硬上限仅余 **`1.1 KB`**）；同时若在 `App.tsx` 顶层静态引入 `authClient` / `syncEngine` / `aiGateway`，会把整套鉴权同步与 AI 网关打进首屏 `app-v8-*.js`，直接冲破首屏体积预算。
- **硬性规则**：
  - **不引入付费服务，不新增依赖境外网络的默认路径**（所有核心课程、词库、语法检查 Harper、拼写纠错、FSRS 均 100% 纯本地运行）。
  - 大体积拓展音频（如《走遍美国》）统一托管至 Cloudflare R2，禁止塞入 Git 仓库与前端构建产物。
  - 严守 `scripts/check_bundle_budget.py` 体积预算：**首屏 `app-v8` ≤ 250 KB raw / ≤ 90 KB gzip，任意懒加载 chunk ≤ 200 KB**：
    1. **严禁触碰或扩大 `web/vite.config.ts` 中 `vendor-react-client` 的 `manualChunks` 范围**；
    2. `App.tsx` 与常驻全局浮层（如 `GlobalWordLookupLayer.tsx`）**严禁顶层静态 `import`** `sync/authClient`、`sync/syncEngine`、`providers/aiCoach`、`services/aiGateway`，必须在首屏渲染后或用户显式交互时用动态 `import()` 加载；
    3. 新增二级页面、抽屉或引导横幅（如 `ReviewHubView`、`QuickCloudAuthSheet`、`Day1MissionStrip`）一律走 `lazyWithRetry()` 拆出独立异步分包。

### 3.3 面向用户的发版必须同步递增版本号并确保 CI 全链路一致
- 每次修复线上问题或发布新功能时，同步递增 `web/package.json` 与 `web/package-lock.json` 的 `version`（语义化版本），确保用户在侧边栏 / 顶栏一眼能核对线上已更新到最新构建。
- **CI 构建链同步红线**：若新增数据后处理脚本（如 `scripts/apply_v77_writing_dictogloss.py`），必须同步接入 `.github/workflows/deploy.yml`，严禁只在本地手动生成 JSON 而遗漏 CI 重建步骤（否则 CI 执行 `build_v6_curriculum.py` 会把后处理产物覆盖回旧版导致单测失败、线上停滞）。
- 推送后务必核查 GitHub Actions 最新一次 workflow 运行状态为 `success`，不能假设 `git push` 即等于线上生效。

---

## 四、内容生产、判分与质量管线铁律（Content & Grading）

### 4.1 严禁绕过质量管线或手工拍脑袋写大批量题库
- 新生成内容必须先编写**生成规格卡**，并统一接入 `scripts/resources/quality/pipeline.py`（客观检查先行 → 风险分级路由 → 批量评审 → `contentHash` 缓存 → `error` 与 `reject` 分离重试 → 最多 2 轮重写 → 抽检与回退），严禁重审已通过内容或降低通过门槛。
- 详见 [`docs/v7/open_resources_integration_handoff.md`](./v7/open_resources_integration_handoff.md) 第 9 节与 [`docs/content_style_guide.md`](./content_style_guide.md)。

### 4.2 宽松判分边界与上游许可证核查
- **宽松判分**（如范文复原/拼写核对）：只容忍字母层面的轻微笔误，**严禁容忍时态/单复数形态错误或数字差异**（如 `13` vs `30`、`2015` vs `2016`）。
- **许可证红线**：合入任何外部词库、例句、字体或音频前，必须先核查其上游许可证与本项目代码（MIT）/ 内容（CC BY-SA 4.0）/ 本地字体（SIL OFL 1.1）兼容，并保留授权文件或登记至 `ATTRIBUTION.md` 与 `docs/v7/provenance_report.md`。

---

## 五、新功能开发完成前必检清单（Definition of Done）

每次提交与发布前，**逐条打勾并跑通下方全量命令**：

- [ ] **防透题**：所有新交互页/题型的提示、线索、骨架、拼写辅助默认关闭，切题重置；翻面前经 `maskAnswerInContextSentence()` 遮罩目标词；未揭晓题干/选项双路径（`LookupText` + `GlobalWordLookupLayer`）生效 `data-no-context-ai="true"`，AI 语境笔记仅写 FSRS 背面 `snapshot.detail`；预览/复习态不预填答案。
- [ ] **数据与判分**：检查题库样本的所有字段均已渲染；随机洗牌与判分使用同一 seed；多题流程有 `x / y` 进度。
- [ ] **导航、AI 路由与状态隔离**：严守对称 5 槽位一级导航与历史 Hash 无损重定向；AI 能力统一走 `useAiCapabilityStatus`（默认 `cloud_first` + 原页 `QuickCloudAuthSheet`），无虚构后端接口；体验/预览不污染主线进度；次级带 `data-*` 契约面板用原生 `<details>` 折叠；老档案平滑迁移。
- [ ] **Editorial Studio 视觉、排版与 AST 契约**：遵循 [`design-system/english-pilot/MASTER.md`](../design-system/english-pilot/MASTER.md)；表面与强调色绑定 `--surface-*` / `--brand-primary`（明暗对比度 `>= 4.5:1`，`SEMANTIC_TOKENS` 使用纯净卡底 + `6px` 语义圆点）；英文语料挂载本地离线 `Crimson Pro` 衬线栈（零境外字体 CDN）；做题区 `>= 15px` / `>= 44px` 且单层去套娃；短语料居中单流、长篇多题阅读 `lg:` `7:5` 独立滚动双栏；全站零功能性 UI Emoji（统一 `lucide-react`）；移动端底栏含 `safe-area-inset-bottom`，所有 `truncate` / `line-clamp-*` 100% 配 `title` 或 `<Tooltip>`（`v94EditorialStudioContract.test.ts` 全绿）。
- [ ] **懒加载、包体与 Safari 兼容**：新增懒加载 100% 用 `lazyWithRetry()`；`App.tsx` 无重服务顶层静态导入，`vendor-react-client` 分包未膨胀；`web/src/` 零正则 lookbehind（`(?<=` / `(?<!`）；非核心副作用 `try/catch` 不阻塞主流程。
- [ ] **单测覆盖与干净工作区**：为新逻辑与修复的 Bug 补齐 Vitest / Python 回归单测；若手动运行过 `test_pipeline.py`，确认已还原 `review_cache.json` 时间戳污染。
- [ ] **版本号**：面向用户发版时已同步更新 `web/package.json` 与 `web/package-lock.json` 版本号。

### 一键全量校验命令

```bash
export PATH="/tmp/node22/bin:$PATH"   # 若本机默认 Node < 22
python3 scripts/lint_content.py
python3 -m unittest scripts/resources/quality/test_quality_system.py
(cd web && npm run typecheck && npm run build && npm test)
python3 scripts/check_bundle_budget.py
```
