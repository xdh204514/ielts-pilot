# V9.4 Editorial Studio 全站视觉精修实施规格书（`V9_4_EDITORIAL_STUDIO_SPEC.md`）

- **基线版本**：`main`（`v9.3.0`，Commit `512a8c7`）
- **权威规格分支**：`docs/v9-4-editorial-studio-spec`
- **目标实现分支**：`feat/v9-4-editorial-studio`（在 PR-5 收官时递增版本号至 `9.4.0`，**禁止主动 push 远端**，交付后等待独立评审会话执行 `ui-ux-pro-max` 终审）
- **权威设计系统源文档**：`design-system/english-pilot/MASTER.md`、`design-system/english-pilot/tokens.css`、`design-system/english-pilot/tokens.json`
- **视觉参考样板分支（只读一手参考源，严禁合入主线）**：`proto/v9-editorial-studio`（可执行 `git show proto/v9-editorial-studio:web/src/features/prototype/VariantEditorial.tsx` 查看用户肉眼拍板定稿的 Editorial Studio 标准卡片、顶栏、去套娃选项、左竖线解析与 6px 语义微圆点词卡实现；**严禁**将 `PrototypeSwitcher` 或 `DevPrototypeHost` 等一次性样板代码带入 `feat/v9-4-editorial-studio`）

---

## 一、核心诊断与 9 项已锁定设计裁决（不可偏离）

基于 `ui-ux-pro-max` 十大优先级规则与用户两轮决策树确认，当前 `v9.3.0`“AI 模板塑料感 / 说不出的廉价感”由 5 类系统性视觉噪音造成，本次重构必须在**不破坏任何现有业务逻辑、零透题防线、路由兼容与包体积预算**的前提下，全站彻底根治：

### 1.1 美学锚点：**Editorial Studio（智识书卷 × 现代精密工具）**
- **参考标杆**：*Readwise Reader × Apple Books × Notion*。
- **核心气质**：外层导航与控件极度安静、单色克制；内层承载英文语料、真题、例句与词卡的区域呈现温润纸墨感与出版级英文衬线排版张力。

### 1.2 纸墨色温与唯一主色（根治冷灰蓝 `#F6F8FB` + 刺眼塑料蓝 `#2563EB`）
所有颜色通过 `web/src/index.css` 语义 CSS 变量驱动，明暗双态所有正文字色对比度均须 `>= 4.5:1`（主/次文字 `>= 6.8:1`）：

| 语义变量 | 浅色模式（Warm Alabaster 暖石纸） | 深色模式（Warm Obsidian 黑曜石墨） | 用途与硬约束 |
| :--- | :--- | :--- | :--- |
| `--surface-canvas` | `#F8F7F4` | `#111214` | 全局页面画布底色（**必须同步修复 `web/src/App.tsx:929` 外层硬编码 `bg-slate-50/50 dark:bg-slate-950` 覆盖画布的 Bug**，改为 `bg-[var(--surface-canvas)] text-[var(--ink-primary)]`） |
| `--surface-card` | `#FFFFFF` | `#18191C` | 单层主卡片底色 |
| `--surface-inset` | `#F1F0EC` | `#222429` | 内嵌凹槽、分段开关底槽、音标/键帽/中性标签底色 |
| `--surface-popover` | `#FFFFFF` | `#1E2025` | 查词浮层、标尺快切菜单、抽屉底色 |
| `--ink-primary` | `#18181B` | `#F4F4F5` | 页面主标题、英文正文、核心词头 |
| `--ink-secondary` | `#52525B` | `#A1A1AA` | 常规说明、未选中导航、选项文字 |
| `--ink-muted` | `#71717A` | `#8E8E98` | 次要元数据、题号、键帽字（严禁低于 `4.5:1`） |
| `--brand-primary` | `#1E3A5F`（牛津深海墨蓝） | `#2B4F81`（按钮实底）/ `--brand-text: #93B4F8`（文字高亮） | **全站唯一主 CTA 实底色与激活态主色**；全面替换刺眼的 `bg-blue-600` / `text-blue-600` |
| `--brand-primary-hover` | `#162C49` | `#355E96` | 主 CTA 悬停色 |
| `--brand-subtle` | `rgba(30, 58, 95, 0.08)` | `rgba(147, 180, 248, 0.12)` | 选中导航项、当前选中题项的轻柔底色 |
| `--border-hairline` | `rgba(24, 24, 27, 0.08)` | `rgba(244, 244, 245, 0.08)` | 卡片外边框与内部 `1px` 分割发丝线 |
| `--border-strong` | `rgba(24, 24, 27, 0.16)` | `rgba(244, 244, 245, 0.16)` | 浮层边框、输入框聚焦前强化边、卡片悬停边 |
| `--status-success` | `#15803D` | `#4ADE80` | **仅限**答对、掌握、完成态反馈 |
| `--status-danger` | `#B91C1C` | `#F87171` | **仅限**答错、危险删除操作反馈 |
| `--status-warning` | `#B45309` | `#FBBF24` | **仅限**重试提醒、凭证过期圆点提醒 |
| `--ai-accent` | `#4338CA` | `#A5B4FC` | **仅限** `<AiEngineBadge />` 与未登录「登录享 AI」微标点缀 |

- 同步更新 `web/src/engine/theme.ts:62` 动态 `<meta name="theme-color">`（深色 `#111214` / 浅色 `#F8F7F4`）、`web/index.html` 与 `web/vite.config.ts` PWA Manifest 的 `theme_color: '#1E3A5F'`、`background_color: '#F8F7F4'`（**严禁触碰 `vite.config.ts` 中的 `manualChunks` 分包配置！**）。

### 1.3 单色克制纪律（根治“彩虹糖丸综合征”）
- **常驻状态全面去彩**：顶栏连续学习火苗（`7d`）、云端已同步（`已同步`）、标尺快切胶囊（`雅思 · 7.0`）、工坊序号（`01`~`05`）、题号进度（`1 / 5`）、未激活筛选片一律退回中性 `--surface-inset` 底 + `--ink-secondary` 文字 + 单色矢量图标（零常驻琥珀底、零常驻翠绿底、零常驻天蓝底）。
- **FSRS 评分四按钮降噪**：`FsrsReviewStage` / `ConceptCardReviewStage` 背面的 4 个记忆评分按钮（遗忘/吃力/记得/熟练）取消刺眼的红黄蓝绿四色糖果底块，统一采用干净的 `--surface-card` + `--border-hairline` 按钮配键盘快捷键微标与中性间隔天数，仅在悬停/聚焦或极细微底部/左侧指示上克制区分。

### 1.4 `SEMANTIC_TOKENS`「6px 语义微圆点法则」（根治四色整卡染色）
- 改造 `web/src/engine/semanticTokens.ts`（必须保留 `SEMANTIC_TOKENS` 的 4 个键名与 `SemanticTokenSpec` 接口字段以兼容 `v8PacksAndTutorM1.test.ts`）：
  - `surfaceCls` 统一改为纯净卡片底色 `'bg-[var(--surface-card)]'`（严禁再把整张卡染成 `bg-emerald-50/60` 或 `bg-amber-50/60`）；
  - `borderCls` 统一改为 `'border-[var(--border-hairline)]'`；
  - `badgeCls` 统一改为中性微方标签 `'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'`；
  - 仅靠 `dotCls`（`w-1.5 h-1.5 rounded-full` 6px 实心圆点）承载四类知识色彩编码：
    - `core_word`（核心词）：`bg-[#1E3A5F] dark:bg-[#93B4F8]`
    - `collocation`（固定搭配）：`bg-[#0F766E] dark:bg-[#2DD4BF]`
    - `sentence_pattern`（实用句型）：`bg-[#B45309] dark:bg-[#FBBF24]`
    - `syntax_breakdown`（长难句拆解）：`bg-[#4338CA] dark:bg-[#A5B4FC]`
- 在 `FsrsReviewStage.tsx`、`TopicPersonalLexiconPanel.tsx`、`ByocCorpusPanels.tsx`、`FsrsDeckExplorer.tsx` 中统一渲染为 `[6px 圆点] + 分类名`。

### 1.5 离线双字体体系、字号拉升与字重/文案减噪
1. **100% 离线出版级英文衬线体（零外部 CDN 请求）**：
   - 分支已内置 SIL OFL 1.1 开源授权字体 `web/src/assets/fonts/crimson-pro-latin.woff2`（`47.0 KB` 可变字重 `400..700`）与 `crimson-pro-latin-italic.woff2`（`18.6 KB`）。
   - 在 `web/src/index.css` 声明 `@font-face`（使用相对路径 `url("./assets/fonts/crimson-pro-latin.woff2")` 兼容 Vite `base: './'`，`font-display: swap`），并将 `.font-academic-serif` / `.font-editorial-serif` 统一指向 `"Crimson Pro", Charter, "Iowan Old Style", "Palatino Linotype", Georgia, serif`。
   - **适用范围**：所有英文阅读篇章、英文题干与长句选项、FSRS/概念卡主词头（`28px–34px`）与英文例句、`GlobalWordLookupLayer` 查词卡主词头与英文例句、100 句长难句英文原句。中文 UI 导航、设置表单与按钮继续使用无衬线 `--font-ui-sans`。
2. **做题与阅读字号松绑（严禁 `12px` 局促做题框）**：
   - 所有刷题器（`features/drills/*`）与实战工作台题干、选项、阅读正文统一从 `text-xs (12px)` 拉升至 **`15px–17px`（阅读正文 `text-[17px] leading-[1.75]`，题干与选项 `text-[15px] leading-[1.6]`）**；所有选项行最小高度 `min-h-[44px]`（推荐 `46px–48px`），前置 `6px` 圆角的 `A / B / C / D` 键帽微标。
   - 全站说明文字与标签设置 **`12px (text-xs)` 硬下限**，清理 `text-[9px]` / `text-[10px]` 说明文字（仅导航右上角纯数字徽标 `dueCount` 可用 `10px–11px tabular-nums`）。
3. **全局字重降噪与说明书废话清理**：
   - 常规导航、按钮、标签、副标统一由 `font-bold` / `font-extrabold` 降为清爽的 **`font-medium (500)`**；卡片/区块标题用 `font-semibold (600)`；`font-bold (700)` 仅留给每页唯一的 `h1` 大标题与核心大号指标数字；全站禁用 `font-extrabold` 泛滥。
   - 精简各工坊/面板标题旁冗长的括号说明书副标（如 `（跨雅思 / 四六级 / 综合实战 100% 共享记忆库）` 等重复口号），让留白说话（**注意：精简文案前必须核对 §4 耦合单测表，凡单测断言的关键字予以保留**）。

### 1.6 视口自适应版式铁律（居中单流书页 vs. 桌面 `7:5` 左文右题双栏台）
严格遵循 `MASTER.md` §4.0 的 **“一屏放得下走单流书页，一屏放不下走桌面左右分屏”** 准则：
1. **单屏可完整容纳的场景 → 居中单流书页（Centered Monograph，`max-w-3xl` / `max-w-4xl`）**：
   - 适用：`FlowRunnerView`（今天）、`FsrsReviewStage`、`ConceptCardReviewStage`、`SentenceBuilderView`、全部短句/短对话练习（`features/drills/*`）、单段短阅读。
   - 若 `ReadingView.tsx` 当前题目原文词数 `<= 180` 词且仅含单道题（一屏内可同时看清原文与选项），桌面端亦采用 `max-w-3xl` 居中单流书页，不硬拆成两半空旷窄栏。
2. **一屏放不下的长篇材料 + 多题对照场景 → 桌面端 `7:5` 左文右题独立滚动双栏台（`lg:grid-cols-12`）**：
   - 适用：`PassageExamPlayer.tsx`（长篇阅读）、`ParagraphMatchingPlayer.tsx`（段落信息匹配）、`BankedClozePlayer.tsx`（选词填空）、`ReadingView.tsx`（原文 `> 180` 词或多题组）、`GradedReadingPlayer.tsx`（长文展开做阅读理解题组时）。
   - 行为：在桌面宽屏（`lg: >= 1024px`）左栏 `lg:col-span-7` 承载 `17px Crimson Pro` 衬线原文独立滚动，右栏 `lg:col-span-5` 承载题干选项独立滚动（避免上下往返滚屏找证据句）；移动端（`< 1024px`）自然回退为上下单流。

### 1.7 单层去套娃几何、`16px / 10px / 6px` 三级圆角与移动端安全区
- **单层容器铁律**：一个视觉模块最多 **1 层** `.surface-card`（`16px` `rounded-2xl` + `1px` `--border-hairline`）。卡片内部严禁再套灰底描边题框 + 白底描边小框 + 绿底描边解析框（典型反例 `McqDrill.tsx`）；内部统一用留白（`space-y-5` / `p-6`）、`1px` 发丝分割线（`divide-y` / `border-t border-[var(--border-hairline)]`）以及 **学术左竖线批注框**（`border-l-2 border-[var(--brand-primary)] pl-4`）承载题目解析与录音原文。
- **三级圆角纪律**：外卡/弹窗 `16px`（`rounded-2xl`）→ 按钮/输入框/选项行 `10px`（`rounded-[10px]` / `rounded-xl`）→ 分类标签/状态片/键帽 `6px`（`rounded-md`，全面淘汰满屏圆胖 `rounded-full` 胶囊，仅纯数字角标与 `6px` 状态点保留 `rounded-full`）。
- **移动端安全区与动效无障碍**：`App.tsx` 底部五槽位导航栏补齐 `pb-[env(safe-area-inset-bottom)] box-content`；`index.css` 写入全局 `@media (prefers-reduced-motion: reduce)` 降级保护；键盘焦点统一使用 `focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]`。

### 1.8 全站功能性 Emoji 100% 清零（统一 `lucide-react` `1.75px` 矢量图标）
- 全站 `web/src/**/*.{ts,tsx}` 现存 72 个含 Emoji 的源码文件中，所有导航、标题前缀、按钮、状态胶囊、解析提示（`💡 📜 🔥 ✨ 🚀 ✅ ❌ 📌 📖 🧩 🎯 ⚙️ ☀️ 🌙 🖥️ 🔊 🎙️ ⚠️` 等）的 UI Emoji **100% 替换为 `lucide-react` 矢量图标**（统一 `stroke-[1.75]`，与可见文字并列时加 `aria-hidden="true"`；纯图标按钮必配 `aria-label` 与 `title`）。

---

## 二、PR-1 ~ PR-5 原子提交路线图（精确到文件级）

每个阶段必须在 `feat/v9-4-editorial-studio` 分支上独立完成、通过全量 4 条门禁后再进入下一阶段 Commit：

### PR-1：设计系统底座、离线 `Crimson Pro` 衬线挂载、`6px` 语义微圆点与主品牌外壳
- **Commit 标题**：`feat(v9.4-pr1): establish Editorial Studio CSS tokens, Crimson Pro offline serif, semantic 6px dots, and brand shell`
- **涉及文件**：
  1. `web/src/index.css`（写入完整浅色暖石纸 `#F8F7F4` / 深色黑曜石 `#111214` / 牛津墨蓝 `#1E3A5F` 变量、`Crimson Pro` 本地 `@font-face`、`.surface-card` / `.btn-editorial-primary` 工具类、`prefers-reduced-motion`）
  2. `web/index.html`、`web/vite.config.ts`（仅更新启动壳底色与 PWA Manifest `theme_color`/`background_color`；**严禁修改 `manualChunks`**）
  3. `web/src/engine/theme.ts`（`THEME_OPTIONS` 移除 `☀️/🌙/🖥️` Emoji 字段或改为纯语义 ID，动态 `meta[name="theme-color"]` 对齐 `#F8F7F4` / `#111214`）
  4. `web/src/engine/semanticTokens.ts`（落地 §1.4 纯净卡底 + `6px` 语义微圆点）
  5. `web/src/engine/localPlannerL0.ts`（移除 `'📌 本周主攻'` 中的 Emoji 为 `'本周主攻'`）
  6. `web/src/services/aiGateway.ts`（移除回退文案前缀 `'⚠️ '` Emoji，交由 UI 层渲染矢量图标）
  7. `web/src/App.tsx`（修复 L929 外层画布背景覆盖 Bug；顶栏火苗、`已同步`、标尺胶囊全面单色静谧化；导航与按钮字重降为 `font-medium`；移除 SW 更新条 `✨` Emoji；移动端底栏补齐 `pb-[env(safe-area-inset-bottom)] box-content`）
  8. 全局公共浮层组件：`web/src/components/AiEngineBadge.tsx`、`QuickCloudAuthSheet.tsx`、`IpadInstallBanner.tsx`、`ErrorBoundary.tsx`、`Tooltip.tsx`（Emoji 清零 + Editorial Studio Token 对齐）
  9. 同步更新耦合单测：`web/tests/plannerM2.test.ts`、`web/tests/v9GeminiMultimodalGateway.test.ts`

### PR-2：「今天」主工作台、复习库/FSRS 书页词卡、全局查词卡与「我的」四分区换肤
- **Commit 标题**：`feat(v9.4-pr2): restyle Today monograph, ReviewHub, FSRS flashcards, GlobalWordLookupLayer, and MeHub`
- **涉及文件**：
  1. 主工作台与中枢：`web/src/modules/FlowRunnerView.tsx`（去横幅框开放式页头 + 单焦点主卡牛津墨蓝 CTA + 发丝分割后续议程列表，零套娃）、`web/src/modules/ReviewHubView.tsx`、`web/src/modules/MeHubView.tsx`
  2. 词卡与错题舞台：`web/src/features/fsrs/FsrsReviewStage.tsx`（`30px–34px Crimson Pro` 词头、`6px` 语义微圆点、单色克制四档评分键、顺手将 L1372 `#/settings/about?section=fsrs` 升级为直跳 `buildMeHash('guide', { section: 'fsrs' })`）、`FsrsDeckExplorer.tsx`、`MistakeReflowPanel.tsx`、`web/src/features/vocab/ConceptCardReviewStage.tsx`
  3. 查词与辅导抽屉：`web/src/components/GlobalWordLookupLayer.tsx`（`28px Crimson Pro` 词头、左竖线例句、Emoji 清零，**严守五重零透题防线**）、`LookupText.tsx`、`ContextualTutorDrawer.tsx`、`StageZeroAndCatModal.tsx`、`ExamReflowModal.tsx`、`CambridgeReflowModal.tsx`
  4. 首日引导与个人设置：`web/src/features/onboarding/{FirstDayExperience,Day1MissionStrip,FirstDayPlacementCard,CatPlacementRunner}.tsx`、`web/src/features/settings/{AccountSyncPanel,AiKeyVaultPanel,DataBackupPanel,SystemSettingsView,SystemGuideAboutPanel,FsrsCurveSvg}.tsx`（严守 `<details>` 原生 DOM 常驻契约）、`web/src/features/me/{TimeMachinePanel,MonthlyReviewCardModal}.tsx`、`web/src/features/coach/CoachReviewPanel.tsx`

### PR-3：16 种基础刷题器（`drills/*`）与五大英语基础工坊全面去套娃、拉字号与 Emoji 清零
- **Commit 标题**：`feat(v9.4-pr3): de-box all 16 drills and Foundation 5 Studios with 15-16px typography and zero emojis`
- **涉及文件**：
  1. 全部刷题器：`web/src/features/drills/{McqDrill,TfngDrill,GapCompletionDrill,ListeningClozeDrill,DictationDrill,DictoglossDrill,MatchingDrill,MapLabellingDrill,MinimalPairDrill,MultiQuestionDrill,CausalChainDrill,ParaphraseDrill,ParagraphWritingDrill,SentenceBuilderDrill,ShadowDrill,SvoSpotterDrill,DrillAudioBar}.tsx`（彻底消除 `text-xs` 局促做题框与 3~4 层套娃框；题干/选项拉升至 `15px–16px` + `min-h-[44px]` + `A/B/C/D` `6px` 键帽；解析与录音原文统一改用学术左竖线批注或干净折叠区；Emoji 100% 换 `lucide-react`）
  2. 五大英语基础工坊与视听剧场：`web/src/features/foundation/{AtomUnitPlayer,ByocCorpusPanels,ByocStudioView,ByocWorkbenchView,CollocationsPanel,CourseStudioShell,FoundationHubView,FoundationShelfView,GrammarSpinePanel,GrammarStudioView,ImmersionArticleReader,ImmersionLibraryShelf,ImmersionStudioView,PhoneticsClinicPanel,QuickVocabScreener,RedlinesStudioPanel,RootsWorkshopView,SentenceBuilderView,SentenceStudioView,SoundSpellingStudioView,SpellingStudioPanel,VocabLadderPanel,VocabStudioView}.tsx`、`web/src/features/fausa/{FamilyAlbumView,FamilyAlbumStage,FamilyAlbumTransportBar}.tsx`
  3. 基础交互子组件：`web/src/components/{AntiCheatKeyboard,DualModeSentenceBuilder,InlineShadowRecorder,LocalGrammarHintsPanel,TopicPersonalLexiconPanel}.tsx`
  4. 同步更新耦合单测：`web/tests/v84dShadowRecorder.test.ts`（`'🔊 再听原声'` → `'再听原声'`，`'🎙️ 跟读本句'` → `'跟读本句'`）

### PR-4：四标尺实战工作台与专项训练模块（落地自适应单/双栏法则与出版级阅读质感）
- **Commit 标题**：`feat(v9.4-pr4): apply viewport-fit adaptive layout and Editorial Studio polish across Benchmark and Practice views`
- **涉及文件**：
  1. 四标尺工作台：`web/src/features/benchmark/{BenchmarkArenaHub,BankedClozePlayer,ParagraphMatchingPlayer,ParagraphTranslationBench,PracticalWorkplaceBench}.tsx`（`PracticalWorkplaceBench.tsx` 内 24 处 Emoji 全量清零；`ParagraphMatchingPlayer` 与 `BankedClozePlayer` 在 `lg:` 宽屏启用 `7:5` 左文右题独立滚动书卷台）
  2. 阅读器：`web/src/features/reading/{PassageExamPlayer,GradedReadingPlayer}.tsx`、`web/src/modules/ReadingView.tsx`（落地 §1.6 自适应单/双栏逻辑：单屏可容纳的短篇 `<= 180` 词单题走 `max-w-3xl` 居中单流书页，长文/多题走 `lg:grid-cols-12` `7:5` 左文右题独立滚动双栏台，英文正文统一 `17px Crimson Pro` 衬线）
  3. 听/写/说/句法专项：`web/src/modules/{ListeningView,WritingView,SpeakingView,HundredSentencesView,ParaphraseReflexView}.tsx`、`web/src/features/ielts/{IeltsHubView,AcademicListeningPanel,IeltsStrategyCoursePanel}.tsx`、`web/src/features/speaking/{SpeakingSlotCard,Part2TopicTreePanel,Fluency432Modal}.tsx`、`web/src/features/writing/{DictoglossPlayer,WritingRevisionLoopPanel,WritingRevisionDiffGroup}.tsx`（严守 `SpeakingSlotCard` 双 `textarea` 与录音前零透题契约）
  4. 同步更新耦合单测：`web/tests/v84IeltsCourseRevival.test.ts`、`web/tests/v9RedTeamUxAndTrackFixes.test.ts`、`web/tests/writingDictoglossAndRevisionFB.test.ts`

### PR-5：全仓 AST 零 Emoji / 截断防呆回归测试、护栏同步与 `v9.4.0` 收官
- **Commit 标题**：`feat(v9.4-pr5): add Editorial Studio AST visual contract tests, sync guardrails, and bump v9.4.0`
- **涉及文件**：
  1. 新建 `web/tests/v94EditorialStudioContract.test.ts`：用自动化静态扫描锁死：
     - `web/src/**/*.{ts,tsx}` 业务渲染代码中零功能性 Emoji（排除纯代码注释）；
     - `web/src/` 与 `web/index.html` 中零 `fonts.googleapis.com` / `fonts.gstatic.com` 外部字体请求，且本地 `crimson-pro-latin.woff2` 文件存在并在 `index.css` 中注册；
     - `SEMANTIC_TOKENS` 4 分类保持 `surfaceCls` 无彩色浅底污染且 `dotCls` 非空；
     - `App.tsx` 根容器使用 `--surface-canvas` 且移动端底栏含 `safe-area-inset-bottom`；
     - 全仓 `truncate` / `line-clamp-*` 节点 100% 具备 `title` 或 `<Tooltip>`，全仓零裸 `React.lazy`，全仓零正则 lookbehind（`(?<=` / `(?<!`）。
  2. `docs/DEVELOPMENT_GUARDRAILS.md`：新增指向 `design-system/english-pilot/MASTER.md` 的 UI 视觉规范章节索引（零功能性 Emoji、单色克制、视口自适应单/双栏、离线 `Crimson Pro` 衬线与去套娃卡片纪律）。
  3. `web/package.json`、`web/package-lock.json`：版本号由 `9.3.0` 递增至 `9.4.0`。

---

## 三、全仓仅有的 7 个耦合单测同步清单（严禁暴力删断言）

| 单测文件 | 既有耦合断言位置 | V9.4 同步更新规则 |
| :--- | :--- | :--- |
| `web/tests/plannerM2.test.ts` | L447, L584：`toContain('📌 本周主攻')` | 随 `localPlannerL0.ts:700` 去 Emoji 同步更新为 `toContain('本周主攻')` |
| `web/tests/v9GeminiMultimodalGateway.test.ts` | L773：`toContain('⚠️ 云端 AI 暂未调通')` | 随 `aiGateway.ts` 去 Emoji 同步更新为 `toContain('云端 AI 暂未调通')` |
| `web/tests/writingDictoglossAndRevisionFB.test.ts` | L552, L625：`includes('⚠️ 云端 AI 暂未调通')` | 随 `WritingView.tsx` / `aiGateway.ts` 同步更新为 `includes('云端 AI 暂未调通')` |
| `web/tests/v84dShadowRecorder.test.ts` | L418, L612：`'🔊 再听原声'`；L585：`'🎙️ 跟读本句'` | 随 `InlineShadowRecorder.tsx` 换 Lucide 图标同步更新为 `toContain('再听原声')` / `toContain('跟读本句')` |
| `web/tests/v84IeltsCourseRevival.test.ts` | L338, L361, L367, L387：`text-blue-600`；L391：`bg-emerald-600` | 随子标签激活态迁移至牛津墨蓝语义类（如 `--brand-primary` / 激活态类名）同步更新类名断言 |
| `web/tests/v9RedTeamUxAndTrackFixes.test.ts` | L481：`expect(activeCrBtn?.className).toContain('bg-blue-600')` | 随激活按钮迁移至牛津墨蓝主色类同步更新类名断言 |
| `web/tests/v9BankedClozePlayer.test.ts` | L155：`expect(firstBankBtn.className).toContain('opacity-50')` | 词库已选词按钮保留 `opacity-50` 类名，单测原生通过 |

> **其余全部 63 个单测文件**（含 `v9RouterBenchmark.test.ts` 16 类路由、`v84bWordUsageLookup.test.ts` 五重查词防透题、`v9AiTransportPriority.test.ts`、`firstDayExperienceFC.test.ts` 零行话红线、`SpeakingSlotCard` 双 `textarea`、`AccountSyncPanel` `<details>` 常驻 DOM 等）**必须 100% 原样全绿通过！**

---

## 四、总控会话与子 Agent 协作纪律 & 十条一票否决红线

### 4.1 总控 / 子 Agent 执行协议
1. **角色分工**：总控 Agent 负责分支检出（`git checkout -b feat/v9-4-editorial-studio docs/v9-4-editorial-studio-spec`）、任务派发、跨文件 diff 审查与每阶段 4 条强制门禁亲自实跑；子 Agent 按 PR-1 ~ PR-5 模块边界领任务，在 brief 中必须携带 `MASTER.md` 核心约束与 `agy-fast` 批量检索/编辑规范（若子 Agent 未挂载 `mcp_agy-fast_fast_*`，按 `GEMINI.md` 使用 `node "/Users/xudehui/.gemini/config/plugins/agy-fast/dist/mcp-server.mjs" --cli ...` 批量操作，杜绝逐文件串行慢操作）。
2. **禁止污染与禁止自动 Push**：全程严禁将 `proto/v9-editorial-studio` 上的 `PrototypeSwitcher` / `DevPrototypeHost` 混入实现分支；全部 5 个 PR 提交完成后保持工作区 `clean`，**不要 push 远端**。

### 4.2 十条一票否决红线（终审任一不达标即打回）
1. **包体积硬红线**：`app-v8-*.js <= 250.0 KB raw / 90.0 KB gzip`（当前基线 `238.2 KB` raw，仅余 `11.8 KB` 裕量，严禁往首屏入口静态塞大组件或动 `vite.config.ts` 的 `manualChunks`，保持 `vendor-react-client <= 200.0 KB`）。
2. **全站零功能性 Emoji**：`web/src/**/*.{ts,tsx}` 渲染产出的 UI 中不得残留任何 Emoji 充当图标、标题前缀或按钮装饰。
3. **100% 离线字体合规**：严禁出现任何 `fonts.googleapis.com` / `fonts.gstatic.com` 或外部 CDN 链接；英文阅读、词卡主词头、查词词头与经典例句真正挂载本地 `Crimson Pro` 衬线栈。
4. **单色克制与 `6px` 语义微圆点**：顶栏无彩虹胶囊堆叠；`SEMANTIC_TOKENS` 卡片恢复纯净底色，仅用 `6px` 语义圆点区分四类知识。
5. **做题字号与去套娃达标**：`drills/*` 与实战做题区正文/选项字号 `>= 15px`、选项触控高度 `>= 44px`，彻底消除 3~4 层描边套娃框与满屏圆胖胶囊汤。
6. **视口自适应单/双栏准确落地**：单屏可容纳的短练习/词卡/短文保持 `max-w-3xl` 居中单流书页；多段长阅读/段落匹配/选词填空在 `lg:` 桌面宽屏启用 `7:5` 左文右题独立滚动双栏台。
7. **全站零透题与路由守恒**：五槽位对称导航、16 类历史 Hash 兼容、`data-no-lookup` + `data-no-context-ai` 五重查词防透题、所有提示/支架默认隐藏切题重置 100% 零退化。
8. **禁裸 `React.lazy` & 零正则 Lookbehind & 100% 截断 `title` 防呆**：动态组件 100% 使用 `lazyWithRetry()`；所有 `truncate` / `line-clamp-*` 元素 100% 具备 `title` 或 `<Tooltip>`。
9. **明暗对比度与移动端安全区**：暖石纸浅色（`#F8F7F4`）与黑曜石深色（`#111214`）双态正文对比度 `>= 4.5:1`，移动端底栏具备 `pb-[env(safe-area-inset-bottom)]`。
10. **4 条强制 CI 门禁全绿**：
    - `python3 scripts/lint_content.py`
    - `python3 -m unittest scripts/resources/quality/test_quality_system.py`
    - `(cd web && npm run typecheck && npm run build && npm test)`
    - `python3 scripts/check_bundle_budget.py`
