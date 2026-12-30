# IELTS Pilot 工程与交互避坑指南（Development Guardrails）

> 本文档沉淀自 **IELTS Pilot（雅思领航舱）V1 → V9.4** 历次真实迭代与真机（Mac / iPad Safari / PWA）测试中踩过的坑。
> **任何新功能设计、前端交互改造、内容生成或重构开工前，必须先逐条核对本文档，避免重复犯错。**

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

### 1.3 语境例句展示前必须兜底遮罩目标词
- **踩过的坑**：
  - 模考错题回流（`CambridgeReflowModal`）或外部导入卡片可能把含原词的整句存入 `snapshot.contextSentence`，FSRS 复习翻面前直接渲染会泄露拼写答案。
- **硬性规则**：
  - 凡拼写类 / 词伙类卡片在未翻面（`!flipped`）时渲染 `contextSentence`，**必须经由 `maskAnswerInContextSentence()` 统一遮罩目标词与所有可接受答案**，翻面后再还原完整原句。

### 1.4 测验/答题组件必须核对全量数据字段、随机种子与 `x / y` 进度
- **踩过的坑**：
  - `FirstDayPlacementCard` 漏渲染 `currentCatQ.subText`（48/48 道定级题的英文语境句全部消失）和选择题的 `speakText` 原音按钮。
  - `FirstDayPlacementCard` 误将 `preparedCatChoices?.correctDisplayIndex` 当作第 3 参数传给 `evaluateCatQuestionInput(q, input, sessionSeed)`，导致判分时使用错误种子重洗选项，选择题大面积误判。
  - 定级页仅写「第 1 题」不写总数，用户不知道还要做多久。
- **硬性规则**：
  1. 新建题型渲染器前，**先抽样检查数据包中所有非空字段**（如 `subText`、`speakText`、`zhPrompt`、`options`），确保无字段被静默丢弃。
  2. 凡「先洗牌展示、后按种子判分」的函数，**展示与判分必须共享同一个 `sessionSeed` / `attemptSeed`**，并写单测断言选中正确选项后 100% 判对。
  3. 一切多题测试/流程组件必须显示清晰的 **`x / y` 进度与进度条**（自适应题库如 CAT 使用 `getCatSessionProgress()` 显示区间并在收敛时自动收紧）。

### 1.5 音频播放、宽屏布局与微交互细节
- **踩过的坑**：
  - iPad Safari 对非同步用户手势触发的音频播放拦截极严，导致点击「听例句朗读」无声。
  - 宽屏外接显示器下容器 `max-w` 过窄造成两侧大面积留白；长标题截断后没有 Hover Tooltip 看不到全名。
- **硬性规则**：
  - 播放触发尽量保持在点击事件同步调用链内，切换步骤/题目时及时调用 `stopAllAudio()` 防止串音。
  - 任何 `truncate` / `line-clamp-*` 截断的课程名、题目标题、进度标签，必须配 `Tooltip` 或 `title` 悬浮显示全称。

### 1.6 Editorial Studio 视觉与排版设计系统铁律（V9.4 `MASTER.md`）
- **权威规范源**：所有新增与重构 UI 界面必须严格遵循 [`design-system/english-pilot/MASTER.md`](../design-system/english-pilot/MASTER.md)（若 `design-system/english-pilot/pages/` 下存在页面级覆写规范则优先适用），并由 [`web/tests/v94EditorialStudioContract.test.ts`](../web/tests/v94EditorialStudioContract.test.ts) 通过 TypeScript AST 静态门禁锁死：
  1. **纸墨色温与单色克制纪律**：全局画布统一采用暖石纸浅色（`--surface-canvas: #F8F7F4`）与黑曜石深色（`--surface-canvas: #111214`），全站唯一主 CTA 实底与激活主色锁定牛津深海墨蓝（浅色 `#1E3A5F` / 深色实底 `#2B4F81`、文字 `#93B4F8`），明暗双态正文对比度均须 `>= 4.5:1`。常驻顶栏状态（连续天数、云端已同步、标尺快切胶囊、工坊序号）全面退回中性 `--surface-inset` 去彩；`SEMANTIC_TOKENS` 严守 **`6px` 语义微圆点法则**（卡片保持纯净 `--surface-card`，严禁四色浅底整卡染色，仅用 `6px` 实心圆点区分四类知识）；FSRS 背面评分四键取消红黄蓝绿糖果色块，保持克制单色卡片质感。
  2. **100% 离线双字体体系与字号/字重纪律**：内置本地 SIL OFL 1.1 开源字体 `Crimson Pro` WOFF2（`web/src/assets/fonts/crimson-pro-latin*.woff2`，`font-display: swap`），**严禁引入任何外部 Google Fonts CDN 请求**（`fonts.googleapis.com` / `fonts.gstatic.com`）。英文阅读正文统一 `17px`（`leading-[1.75]`）衬线体，词卡与查词卡主词头 `28px–34px` 衬线体；做题题干与选项统一 `15px–16px` + 触控行高 `min-h-[44px]` + 前置 `6px` 圆角键帽（`A/B/C/D`）；说明标签严守 **`12px`（`text-xs`）硬下限**；常规导航、按钮、标签统一降噪为 `font-medium (500)`，禁用泛滥 `font-extrabold` 与冗长括号说明书副标。
  3. **视口自适应单/双栏铁律**：一屏可完整容纳的短练习、词卡及短篇阅读（原文 `<= 180` 词且单题）统一走 `max-w-3xl` 居中单流书页（Centered Monograph），不硬拆空旷窄栏；长篇多段阅读、段落信息匹配、选词填空等跨屏对照题型在桌面宽屏（`lg: >= 1024px`）启用 `lg:grid-cols-12` 的 **`7:5` 左文右题独立滚动双栏台**（`lg:col-span-7` 原文 + `lg:col-span-5` 题组），移动端自然回退单流。
  4. **单层去套娃几何、三级圆角、零功能性 Emoji 与移动端安全区**：单一视觉模块最多 1 层 `.surface-card`，内部严禁多层描边套娃框，解析与录音原文统一采用学术左竖线（`border-l-2`）或 `1px` 发丝分割线；严守 `16px / 10px / 6px` 三级圆角（淘汰泛滥 `rounded-full` 胶囊，仅纯数字角标与 `6px` 状态点保留圆形）；全站业务与渲染代码**功能性 Emoji 100% 清零**（统一 `lucide-react` `stroke-[1.75]`）；移动端固定底栏必须具备 `pb-[env(safe-area-inset-bottom)]` 安全区留白，全局保留 `@media (prefers-reduced-motion: reduce)` 动效降级保护。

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

---

## 三、PWA、部署、Safari/iPad 兼容与包体铁律（PWA & Delivery）

### 3.1 禁止裸写 `React.lazy()`，全站统一使用 `lazyWithRetry()`
- **踩过的坑**：
  - 发版更新 chunk hash 后，iPad Safari / PWA 缓存的旧 `index.html` 拉取旧分包直接抛出 `TypeError: Importing a module script failed.` 落入红屏报错。
  - `main.tsx` 早期在 `sessionStorage` 写死 `'1'` 防死循环，导致同标签页第二次发版时自动刷新彻底失效。
- **硬性规则**：
  1. 任何新增的路由级或组件级懒加载，**一律使用 [`web/src/app/lazyWithRetry.ts`](../web/src/app/lazyWithRetry.ts) 的 `lazyWithRetry()`**，禁止直接从 `react` 引入 `lazy`。
  2. 自动刷新防抖必须使用 **时间戳冷却（15s）**，禁止永久布尔锁；`ErrorBoundary` 识别到 chunk 加载异常时应自动恢复并展示友好升级提示，而非恐吓式报错。

### 3.2 离线优先、大媒体外置与包体预算红线
- **硬性规则**：
  - **不引入付费服务，不新增依赖境外网络的默认路径**（所有核心课程、词库、语法检查 Harper、拼写纠错、FSRS 均 100% 纯本地运行）。
  - 大体积拓展音频（如《走遍美国》）统一托管至 Cloudflare R2，禁止塞入 Git 仓库与前端构建产物。
  - 严守 `scripts/check_bundle_budget.py` 体积预算：**首屏 `app-v8` ≤ 250 KB raw / ≤ 90 KB gzip，任意懒加载 chunk ≤ 200 KB**。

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
- **许可证红线**：合入任何外部词库、例句或音频前，必须先核查其上游许可证与本项目代码（MIT）/ 内容（CC BY-SA 4.0）兼容，并登记至 `ATTRIBUTION.md` 与 `docs/v7/provenance_report.md`。

---

## 五、新功能开发完成前必检清单（Definition of Done）

每次提交与发布前，**逐条打勾并跑通下方全量命令**：

- [ ] **防透题**：所有新交互页/题型的提示、线索、骨架、拼写辅助默认关闭，切题重置；无语境句泄露目标词；预览/复习态不预填答案。
- [ ] **数据与判分**：检查题库样本的所有字段均已渲染；随机洗牌与判分使用同一 seed；多题流程有 `x / y` 进度。
- [ ] **状态隔离**：体验/预览不污染主线进度；共享表聚合按前缀过滤；老用户档案缺失新字段时不崩不回退引导。
- [ ] **懒加载与异常**：所有新增懒加载均用 `lazyWithRetry()`；零 JS 正则 lookbehind（`(?<=` / `(?<!`）；非核心副作用 `try/catch` 不阻塞主流程。
- [ ] **Editorial Studio 视觉与 AST 契约**：遵循 [`design-system/english-pilot/MASTER.md`](../design-system/english-pilot/MASTER.md)；业务渲染零功能性 Emoji、零外部字体 CDN、单层去套娃与自适应单/双栏合规、所有 `truncate` / `line-clamp-*` 100% 具备 `title` 或 `<Tooltip>`（`v94EditorialStudioContract.test.ts` 全绿）。
- [ ] **单测覆盖**：为新逻辑与修复的 Bug 补齐 Vitest / Python 回归单测。
- [ ] **版本号**：面向用户发版时已同步更新 `web/package.json` 与 `web/package-lock.json` 版本号。

### 一键全量校验命令

```bash
export PATH="/tmp/node22/bin:$PATH"   # 若本机默认 Node < 22
python3 scripts/lint_content.py
python3 -m unittest scripts/resources/quality/test_quality_system.py
(cd web && npm run typecheck && npm run build && npm test)
python3 scripts/check_bundle_budget.py
```
