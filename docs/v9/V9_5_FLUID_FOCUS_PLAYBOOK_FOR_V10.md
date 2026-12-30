# V9.5 → V10 前端「聚焦排版 × 灵动交互」优化蓝图与实战经验手册

- **参考样板分支**：`trial/v95-fluid-focus`（可通过 `git diff main..trial/v95-fluid-focus` 查阅完整可运行原语与组件改造对比）
- **核心新增/改造参考文件**：
  - `web/src/components/FluidMotion.tsx`（`FluidGliderTrack` A/B 主次滑块、`runScopedViewTransition` 四层方向性视图过渡、`useDelayedPresence` 延迟卸载、`HydraulicCollapse` 双向液压折叠）
  - `web/src/index.css`（Emil Kowalski 三大缓动曲线、Scoped View Transitions 双向帧动画、原生 `details::details-content` 双向渐隐）
  - `web/src/app/Router.tsx`（基于槽位顺序与层级深度的 `forward / back / depth-in / depth-out` 路由方向判定）
  - `web/src/components/GlobalWordLookupLayer.tsx`（被点单词像素级 `transform-origin` 生长 + `closingGhost` `145ms` 原路收缩退场）
  - `web/src/features/benchmark/BenchmarkArenaHub.tsx` & `web/src/features/ielts/IeltsStrategyCoursePanel.tsx`（7 层顶栏砍为 2 层 A+B 滑块 + 消灭 17 颗省略号胶囊墙改为 `272px` 可折叠左大纲栏 + `24px/16px/20px` 强焦点字阶）
  - `web/src/features/fsrs/FsrsReviewStage.tsx`（随剩余张数变薄的实体双层卡纸底边 + 微物理推卡承接）

---

## 1. 两大系统性病灶与根治范式

1. **排版失焦与小字混乱根治**：
   - **封顶 2 层顶栏**：一级分区采用样式 A（凹槽微浮白卡滑块 `variant="pill"`），二级子模式采用样式 B（`2px` 牛津墨蓝底线游标 `variant="underline"`），消除重复标尺大横卡与“灰框套灰框”；附属专项条下沉至目录栏底部附项或单行抽屉。
   - **消灭头顶多排省略号胶囊墙**：`>= 6` 讲/话题统一收纳进 `248px–272px` 可一键渐进折叠（`272px ↔ 0px`）的左侧垂直大纲栏（窄屏自动收为顶部单行章节抽屉），保证章节名双行完整可读。
   - **废除父容器 `text-xs` 继承毒药**：确立主标题 `21px–24px Bold`、正文/选项 `15.5px–16px`（触控高度 `>= 48px`）、英文例句 `18.5px–20px Crimson Pro`（句内禁塞小灰框批注，统一移至句下图例行），确保核心互动首屏同屏可见。
2. **全站灵动空间连续性（零第三方动效库）**：
   - **切页、切章节与切卡采用「旧页先退隐 → 新页再浮现」顺序编排（`Sequence / mode="wait"`）**：`:root { view-transition-name: none; }` 保持顶栏、滑块与左目录栏活体不冻结，仅对 `route / hub / sub / card` 当前变化舞台启用方向性视图过渡；显式关闭 `::view-transition-group(active-stage) { animation: none; }` 消除高度差位图拉伸，并让 `::view-transition-old` 在 `0→135ms` 带 `2–2.5px` 光学微虚化先退隐至全透明、`::view-transition-new` 在 `115–125ms` 延迟后再以 `210–220ms var(--ease-out)` 清晰浮现（总耗时 `~345ms`），彻底消除含重复标题/标签文本在原地重叠跳变的鬼影感。
   - **所有展开与收起必须双向渐进（单题防透题块加 `key={itemId}`）**：通过 `useDelayedPresence` 与 `details:not(.details-popover)::details-content` 确保同页点击“收起/关闭”完整播放 `145–240ms` 高度收拢与渐隐动画后再卸载 DOM；包裹单题/单卡译文或解析的 `<HydraulicCollapse key={activeCard.guideId}>` 必须带题目 `key`，使同卡收起保持丝滑、切卡瞬间立即重置不向新页快照泄露下一卡答案。

---

## 2. 五条实战排雷铁律（60fps 帧采样验证）

1. **高密度文本页/章节切换禁用同时重叠交叉溶解（Crossfade）与默认 Group 盒变形**：两个章节若共享相似结构文字（如 `听力生存底盘 (一)/(二)`、`结构图解例句`），同时交叉溶解会产生 `125ms+` 的重影跳字，而默认 `::view-transition-group` 动画会把不同高度的文字位图上下橡皮拉伸。必须声明 `::view-transition-group(active-stage) { animation: none; }`，并采用 **旧页先退隐（`0..135ms` + `blur(2.5px)`）→ 新页延迟进入（`125ms delay` + `220ms var(--ease-out)` 去虚化浮现）** 的顺序过渡。
2. **禁止在 `ViewTransition` 结束时动态撤销外层容器的 `animation: none`**：动态切换 `html[data-vt-running]` 的 `animation: none` 会导致 `vt.finished` 瞬间整个 `<main>` 重新触发 `opacity: 0 → 1` 二次闪动；应在支持原生 VT 的浏览器下让 `FluidStage` 渲染无内层 keyframe 的纯净容器，并用静态 `@supports (view-transition-name: none)` 永久抑制直接子节点的 `.animate-fade-up`。
3. **兼顾真机延迟退场、防透题切卡与 Vitest 同步断言**：通过 `import.meta.env.MODE === 'test' || '__vitest_worker__' in globalThis`（切勿写会被 Vite `envPrefix` 剥离的 `import.meta.env?.VITEST`）在单测下保持 `0ms` 同步卸载；单卡译文/解析折叠器挂 `key={cardId}` 防止切卡时新卡内容在 `240ms` 收拢期内闪现透题；浮层退场残影剥离业务 `data-*` 选择器并设 `pointer-events-none aria-hidden="true"`。
4. **浮动菜单 `<details>` 必加 `.details-popover`**：避免被全局内联手风琴 `details::details-content { overflow: hidden }` 裁剪绝对定位下拉框。
5. **暖石纸过渡必配 `mix-blend-mode: normal` & 严守包体预算**：防止默认 `plus-lighter` 混合泛白，且全套动效零外部依赖以稳守 `app-v8 <= 250.0 KB` raw / `vendor-react-client <= 200.0 KB` raw。

---

## 3. V10 合入后的三批次推广清单

- **PR-1（全局灵动底座）**：合入 `FluidMotion.tsx`、`index.css`、`Router.tsx`、`App.tsx` 空闲预热与顶栏滑块、`GlobalWordLookupLayer.tsx`、`ContextualTutorDrawer.tsx`、`QuickCloudAuthSheet.tsx`。
- **PR-2（多讲课程与题库工作台大减法）**：将 A+B 双层滑块、`272px` 可折叠大纲栏与 `24px/16px/20px` 字阶推广至 V10 课程播放器、`BenchmarkArenaHub`、`GrammarSpinePanel`、`PhoneticsClinicPanel`、`HundredSentencesView`、`VocabLadderPanel` 与 `ByocCorpusPanels`。
- **PR-3（口语/写作去表单化与刷卡手感统一）**：配合 `impeccable`（`distill`）与 `interface-design` 提纯 `SpeakingView` / `WritingView` 主舞台，并将 `FsrsReviewStage` 实体叠卡与微物理推卡覆盖至全部复习与刷题流转。
