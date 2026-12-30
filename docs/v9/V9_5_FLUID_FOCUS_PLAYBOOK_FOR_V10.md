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
   - **切页与切 Tab 双向衔接**：`:root { view-transition-name: none; }` 保持顶栏与滑块活体不冻结，仅对 `route / hub / sub / card` 当前变化舞台启用方向性双快照交叉滑移。
   - **所有展开与收起必须双向渐进**：通过 `useDelayedPresence` 与 `details:not(.details-popover)::details-content` 确保点击“收起/关闭”完整播放 `145–240ms` 高度收拢与渐隐动画后再卸载 DOM。

---

## 2. 四条实战排雷铁律（60fps 帧采样验证）

1. **禁止在 `ViewTransition` 结束时动态撤销外层容器的 `animation: none`**：动态切换 `html[data-vt-running]` 的 `animation: none` 会导致 `vt.finished` 瞬间整个 `<main>` 重新触发 `opacity: 0 → 1` 二次闪动；应在支持原生 VT 的浏览器下让 `FluidStage` 渲染无内层 keyframe 的纯净容器，并用静态 `@supports (view-transition-name: none)` 永久抑制直接子节点的 `.animate-fade-up`。
2. **兼顾真机延迟退场与 Vitest 同步断言**：`useDelayedPresence` 在 `import.meta.env?.VITEST` 下保持 `0ms` 同步卸载，浮层退场残影剥离业务 `data-*` 选择器并设 `pointer-events-none aria-hidden="true"`。
3. **浮动菜单 `<details>` 必加 `.details-popover`**：避免被全局内联手风琴 `details::details-content { overflow: hidden }` 裁剪绝对定位下拉框。
4. **暖石纸交叉溶解必配 `mix-blend-mode: normal` & 严守包体预算**：防止默认 `plus-lighter` 混合泛白，且全套动效零外部依赖以稳守 `app-v8 <= 250.0 KB` raw / `vendor-react-client <= 200.0 KB` raw。

---

## 3. V10 合入后的三批次推广清单

- **PR-1（全局灵动底座）**：合入 `FluidMotion.tsx`、`index.css`、`Router.tsx`、`App.tsx` 空闲预热与顶栏滑块、`GlobalWordLookupLayer.tsx`、`ContextualTutorDrawer.tsx`、`QuickCloudAuthSheet.tsx`。
- **PR-2（多讲课程与题库工作台大减法）**：将 A+B 双层滑块、`272px` 可折叠大纲栏与 `24px/16px/20px` 字阶推广至 V10 课程播放器、`BenchmarkArenaHub`、`GrammarSpinePanel`、`PhoneticsClinicPanel`、`HundredSentencesView`、`VocabLadderPanel` 与 `ByocCorpusPanels`。
- **PR-3（口语/写作去表单化与刷卡手感统一）**：配合 `impeccable`（`distill`）与 `interface-design` 提纯 `SpeakingView` / `WritingView` 主舞台，并将 `FsrsReviewStage` 实体叠卡与微物理推卡覆盖至全部复习与刷题流转。
