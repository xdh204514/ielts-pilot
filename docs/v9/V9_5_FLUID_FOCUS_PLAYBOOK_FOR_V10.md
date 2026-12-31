# V9.5 → V10 前端「聚焦排版 × 物理级丝滑交互」优化蓝图与实战手册

- **归档分支**：`origin/trial/v95-fluid-focus`（与 V10 主线物理隔离；待 V10 合入 `main` 后，以本手册与 `docs/v9/silky_motion_demos.html` 为唯一动效与排版升级基准）
- **交互物理基准样板（用户拍板定稿）**：[`docs/v9/silky_motion_demos.html`](./silky_motion_demos.html)（含 240Hz 子步弹簧引擎、液体呼吸容器 + 同拍微焦流转、`clip-path` 双层光学同步滑块、5D 可打断 FLIP 空间生长、1:1 跟手速度投射叠卡）
- **前期布局试水参考文件**：
  - `web/src/features/benchmark/BenchmarkArenaHub.tsx` & `web/src/features/ielts/IeltsStrategyCoursePanel.tsx`（7 层顶栏精简为 2 层主次顶栏 + 17 颗省略号胶囊墙改为 `248–272px` 可折叠左大纲栏 + `24px / 16px / 20px Crimson Pro` 强字阶）
  - `web/src/components/FluidMotion.tsx`、`web/src/components/GlobalWordLookupLayer.tsx`（单词原位 `transform-origin` 双向生长收缩）

---

## 1. 核心诊断：为什么之前的过场“有动画，但不够丝滑”？

在 `trial/v95-fluid-focus` 试水对比中，我们定位了「普通 CSS 过场动画」与「Apple / Linear / Emil Kowalski 物理级丝滑」之间的三条本质分水岭：

| 失真现象 | 为什么普通 CSS / ViewTransition 不够丝滑 | 用户拍板定稿的物理级丝滑正解（见 `silky_motion_demos.html`） |
| :--- | :--- | :--- |
| **切章节 / 切卡有机械断拍感** | 先用 `ease-in` 退场（启动慢半拍）+ 中间留 `120ms` 空白等待 + 再进场，把一次点击拆成两拍幻灯片。 | **同拍零死区启动 + `4px` 光学微焦融化（Parallel Bokeh Glide）**：点击第 `0ms` 旧层立刻脱离文档流（`position: absolute`，`popLayout`），用强 `ease-out`（`cubic-bezier(0.22, 1, 0.36, 1)`，`195ms`）横移 `∓24px` + `scale(0.978)` + `blur(4px)` 把重复标题瞬间融化成柔和背景；新层在**同一帧（`0ms` 延迟，`265ms`）**从 `±24px` + `blur(4px)` 对焦落位。 |
| **外层白卡高度硬跳** | 内容切换时外层 `.surface-card` 高度在 `0ms` 瞬间跳变，下方模块咔哒砸上来或突然顶下去。 | **液体呼吸容器（Liquid Breathing Container）**：外层卡片壳保持挂载（`overflow: hidden`），其 `height` 由临界阻尼弹簧 `Spring(k=420, c=38)` 实时追随新内容 `offsetHeight`（静止后释放为 `auto`），长短卡片切换如容器盛水般连贯呼吸。 |
| **连点或中途反悔时跳帧重播** | CSS `@keyframes` 每次重触发都把进度归零重播，滑块与文字变色各自过渡不同步。 | **240Hz 子步速度继承弹簧 + `clip-path` 双层光学裁剪**：任何一帧连点或反向点击均保留当前坐标 `x` 与瞬时速度 `v` 平滑折返；胶囊滑块用 `clip-path: inset(0 Rpx 0 Lpx round 8px)` 裁剪高亮副本，滑块划过半个字时那半个字像素级同步变色。 |

---

## 2. V10 全站落地的四大物理动效原语（零第三方库，`~2.5 KB` 原生实现）

严守 `app-v8 <= 250.0 KB` raw 与 `vendor-react-client <= 200.0 KB` raw 红线，**不引入 `framer-motion`**，直接将 `docs/v9/silky_motion_demos.html` 中的微型物理内核封装进 `web/src/components/FluidMotion.tsx`：

### 2.1 帧率无关 `240Hz` 子步物理弹簧内核（`Spring` + 单例按需 `rAF` 调度器）
- **数学模型**：以固定 `STEP = 1 / 240` 秒做半隐式欧拉子步积分（`dt` 上限钳制 `0.064s` 防切后台爆冲）：
  - `a = -k * (x - target) - c * v`；`v += a * h`；`x += v * h`；
  - 保证 `60Hz` 普通屏与 `120Hz ProMotion` 高刷屏物理速度 100% 一致；
  - 当所有活动弹簧满足 `|target - x| < 0.08 && |v| < 0.8` 时自动取消 `requestAnimationFrame`（静止态 **`0%` CPU 占用**）。
- **标准阻尼常数表（全站统一 Token，禁止手捏随机数）**：
  - **容器高度呼吸（Liquid Shell）**：`stiffness: 420, damping: 38`（临界阻尼 $\zeta \approx 0.97$，零过冲回弹，干脆沉稳）；
  - **光学裁剪滑块（Optical Clip Pill）**：`stiffness: 460, damping: 38`；
  - **共享元素空间展开（5D Spatial Morph）**：`stiffness: 390, damping: 34`；
  - **1:1 拖拽回弹与牌堆推进（Tactile Card Stack）**：`stiffness: 350, damping: 26`（承接手指初速度时保留微妙物理缓冲）。
  - **按下瞬时反馈（Pointer-Down Press）**：所有可点击控件挂载 `:active { transform: scale(0.965); }`（`140ms cubic-bezier(0.22, 1, 0.36, 1)`），按下瞬间响应而非松手响应。

### 2.2 原语一：`<LiquidMorphBox stageKey={...} direction={1 | -1}>`（用于 V10 四阶课程切换、章节切换、题卡切换）
- **结构**：外层 `<div className="overflow-hidden">` 由 `Spring(420, 38)` 驱动高度；内层切换 `stageKey` 时：
  1. 将上一帧 DOM 快照（或前序节点，剥离 `data-*` 测试选择器并设 `aria-hidden="true" pointer-events-none`，最多保留 2 层残影防狂点堆积）设为 `position: absolute; inset: 0 0 auto 0`，立即调用原生 GPU WAAPI `el.animate()` 执行 `195ms cubic-bezier(0.22, 1, 0.36, 1)`（`translate3d(∓24px, 0, 0) scale(0.978)` + `blur(4px)` + `opacity: 0`）；
  2. 新内容节点同步渲染测高 → `shellHeight.setTarget(newHeight)`，并立即调用 `el.animate()` 执行 `265ms cubic-bezier(0.22, 1, 0.36, 1)`（`translate3d(±24px → 0, 0, 0) scale(0.985 → 1)` + `blur(4px → 0px)` + `opacity: 0 → 1`）。

### 2.3 原语二：`<OpticalClipTabs>`（用于顶栏、科目栏与分段开关）
- 渲染底层常规文字按钮行（携带真实点击事件、`aria-selected` 与全部 `data-*` 契约）+ 顶层 `aria-hidden="true" pointer-events-none` 的激活态克隆行（`bg-[var(--brand-primary)] text-white` 或 `bg-[var(--surface-card)] text-[var(--brand-text)]`）；
- 用两根弹簧驱动 `clip-path: inset(0px ${right}px 0px ${left}px round 10px)`，彻底消灭滑块与文字变色不同步的割裂感。

### 2.4 原语三 & 四：5D 空间生长（`SpatialMorphCard`）与 1:1 速度投射牌堆（`TactileCardDeck`）
- **书架进工坊 / 概览卡展开**：记录触发卡片 `getBoundingClientRect()`，用 `(x, y, w, h, progress)` 5 根弹簧连续生长至目标容器，遮罩 `opacity` 与 `backdrop-filter: blur()` 严格线性绑定 `progress`，支持半空随时打断原路折返。
- **FSRS 背词卡与概念卡刷卡**：支持鼠标/触屏 `pointerdown`（`setPointerCapture`，支持半空一把接住正在回弹的卡片）`1:1` 拖拽 + 纵向 `rubberband` 阻尼；底层第 2、3 张叠卡按拖拽距离 `hypot(dx, dy) / 145` 实时连续上浮放大；松手时用 Apple 指数投射公式 `project(v) = (v / 1000) * 0.9965 / (1 - 0.9965)` 判定飞出或回弹，并将手指真实瞬时速度 `vx, vy (px/s)` 直接注入 `spring.v`（键盘 `1/2/3/4` 快捷键仍保持零延迟高吞吐响应）。

---

## 3. 页面视觉减法与焦点排版规范（配合 V10 新课程架构同步落地）

1. **封顶 2 层主次顶栏**：
   - 第 1 层（主科目/主分区）用 **样式 A 光学裁剪滑块胶囊**，右侧同行收纳低频辅助入口（定级校准、`.details-popover` 标尺切换）；删除与全局左上角重复的独立标尺横幅；
   - 第 2 层（子模式）用 **样式 B `2px` 牛津墨蓝底线弹簧游标**（无灰底套娃框）；附属工具条下沉至目录底部附项或按需折叠抽屉。
2. **头顶多排胶囊墙一律改「`248–272px` 可折叠左大纲栏 + 右宽幅书页」**：
   - 凡 `>= 6` 讲/单元的课程（含 V10 全部 78 门 L2/L3 课程与方法课），桌面端采用 `md:grid-cols-[248px_minmax(0,1fr)] lg:grid-cols-[272px_minmax(0,1fr)]`，章节标题支持双行完整显示（`line-clamp-2` + `title`），且支持 `272px ↔ 0px` 弹簧收拢变纯居中书页；窄屏自动收为顶部单行章节抽屉。
3. **废除父容器 `text-xs` 继承毒药，确立 `1.25x+` 焦点字阶**：
   - 焦点主标题 `21px–24px Bold`；正文与选项 `15.5px–16px`（行高 `1.75–1.8`，选项触控高 `>= 48px`）；英文核心例句 `18.5px–20px Crimson Pro`（句内禁塞中文小灰框，统一移至句下图例行），确保核心互动首屏同屏可见。

---

## 4. 五条血泪工程护栏（V10 实施必查）

1. **绝不在 `ViewTransition` 结束瞬间动态翻转父容器 `animation: none`**：动态增删 `html[data-vt-running]` 的 `animation: none` 会导致 `vt.finished` 时 `<main>` 内所有祖先节点重播 `opacity: 0 → 1` 全屏闪动；若局部使用原生 VT，只允许静态 `@supports (view-transition-name: none)` 规则。
2. **真机丝滑退场与 Vitest 同步断言双赢契约**：
   - 测试环境检测必须写 `import.meta.env.MODE === 'test' || '__vitest_worker__' in globalThis`（Vite 默认 `envPrefix` 会剥离客户端代码中的 `import.meta.env.VITEST`），在 Vitest 下自动走 `0ms` 同步快照更新、不生成异步残影；
   - 真机退场残影（`ghost` / `closingGhost`）必须递归剥离业务 `data-*` 与 `id` 属性并标记 `aria-hidden="true" pointer-events-none`；
   - 包裹单卡/单题译文或解析的折叠器必须绑定题目 `key={itemId}`，确保同题收起有 `240ms` 液体折叠、切题瞬间归零绝不透题。
3. **浮动下拉 `<details>` 必加 `.details-popover`**：豁免全局内联手风琴 `details:not(.details-popover)::details-content { overflow: hidden }` 的裁剪。
4. **高频键盘操作零动画阻塞 & 无障碍降级**：拼写打字、快捷键切题不阻塞输入；`@media (prefers-reduced-motion: reduce)` 下自动关闭位移与弹簧，仅保留短时透明度过渡。
5. **严守仓库全部既有门禁**：零功能性 Emoji（全 `lucide-react` `stroke-[1.75]`）、零外部字体 CDN、100% `lazyWithRetry()`、零 JS 正则 lookbehind、`truncate / line-clamp-*` 100% 配 `title` 或 `<Tooltip>`、通过全部 4 条强制 CI 门禁。

---

## 5. V10 合入 `main` 后的三步实施路线图

1. **PR-1 · 240Hz 物理弹簧内核与全局丝滑外壳**：将 `Spring` 调度器、`LiquidMorphBox`、`OpticalClipTabs`、`HydraulicCollapse` 写入 `FluidMotion.tsx`，升级顶栏、全局查词原位生长卡、AI 助教抽屉与路由过渡。
2. **PR-2 · V10 课程播放器与刷题总台聚焦化改造**：将「2 层顶栏 + `272px` 可折叠大纲栏 + `LiquidMorphBox` 液体呼吸卡片 + `24px/16px/20px` 字阶」全面铺开至 V10 四阶课程播放器、`BenchmarkArenaHub` 与英语基础五大工坊。
3. **PR-3 · FSRS 1:1 物理叠卡、共享元素生长与写说主舞台提纯**：将 `TactileCardDeck` 接入 `FsrsReviewStage` / `ConceptCardReviewStage`，在基础书架与概览卡片接入 `SpatialMorphCard`，并用 `impeccable (distill)` 提纯口语与写作主舞台。
