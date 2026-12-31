# English Pilot V10.1「聚焦排版 × 物理级丝滑交互」全站前端重构实施方案

- **规格版本**：`v10.1.0` Authoritative Implementation Specification
- **基线版本与 Commit**：`main` `@ 5cd95a2`（`v10.0.1`，首屏 `app-v8` `237.3 KB` raw / `75.0 KB` gzip，`vendor-react-client` `198.9 KB` raw，`75 / 75` Vitest 套 / `383 / 383` 用例全绿，`34 / 34` 内容门禁全绿）
- **交互物理基准样板（用户拍板验收通过）**：[`docs/v10/silky_motion_reference.html`](./silky_motion_reference.html)（亦可参考远端试水分支 `origin/trial/v95-fluid-focus`）
- **对齐仓库护栏**：[`AGENTS.md`](../../AGENTS.md)、[`docs/DEVELOPMENT_GUARDRAILS.md`](../DEVELOPMENT_GUARDRAILS.md)、[`design-system/english-pilot/MASTER.md`](../../design-system/english-pilot/MASTER.md)
- **数据层硬冻结声明**：本次 `v10.1.0` 为**纯前端信息密度减法、焦点字阶重塑与物理弹簧交互升级**，**严禁修改** `web/public/packs/**/*.json`、`scripts/v10_mastery_data/**` 及 `scripts/resources/review/cache/review_cache.json`（数据包保持 `0` 字节差异）。

---

## 一、V10.0.1 现网 UI 四大病灶根因诊断

基于 `main @ 5cd95a2` 逐文件源码审计，当前前端“杂乱拥挤、无视觉焦点、切换生硬”由以下 4 类具体工程结构问题造成：

| 序号 | 病灶现象 | 真实源码位置（`main @ 5cd95a2`） | V10.1 根治方案 |
| :---: | :--- | :--- | :--- |
| **1** | **头顶 3×6 宫格大药柜墙 + 上宽下窄断头台** | `IeltsStrategyCoursePanel.tsx:419-495`（17 讲 6 排截断小框）、`GrammarStudioView.tsx:240-318`（14 讲 5 排小框）、`SoundSpellingStudioView.tsx:254-322`（连读 6 讲/拼写 4 讲）均在页面正上方铺满 `1152px` 宽 `grid-cols-3` `12px truncate` 按钮墙，吃掉首屏 `400px+` 高度，而下方 `<MasteryUnitPlayer>` 却骤缩为 `max-w-3xl (768px)`，造成“头重脚窄、正文沉到屏幕下半截”。 | 新建共享壳 **`<MasteryCourseWorkspaceShell>`**：桌面端（`md: >= 768px`）统一改为 **`256–272px` 可折叠左侧垂直大纲栏 + 右侧等高宽幅书卷主舞台**（一键 `272px ↔ 0px` 弹簧收拢变纯居中专注书页）；移动端（`< md`）收为顶部单行当前讲抽屉条。 |
| **2** | **5～7 层横条与四重方框 Tab 套娃叠床架屋** | `BenchmarkArenaHub.tsx:1025-1930` 顶部连续堆叠：① 独立标尺状态大横卡（与全局左上角标尺胶囊重复）→ ② 灰色胶囊科目栏 → ③ 灰色胶囊子模式栏 → ④ `Section 1` 填表基本功大横卡 → ⑤ 17 讲宫格墙 → ⑥ `MasteryUnitPlayer:332` 4 个带边框 Stage 方框 → ⑦ `Stage2MechanismPanel:130` 又一排带边框切片方框。 | **封顶 2 层主次顶栏 + 主次分明分段轨**：`BenchmarkArenaHub` 砍掉独立标尺横幅（右侧同行内联收纳校准芯片与 `.details-popover` 标尺菜单），第 1 层用 **光学双层裁剪胶囊 `<OpticalClipTabs>`**，第 2 层用 **`2px` 牛津墨蓝底线弹簧游标 `<SpringUnderlineTabs>`**；`Section 1` 基本功下沉至左目录底部 `sidebarFooter`；`MasteryUnitPlayer` 四阶轨升级为紧凑一体式 `<OpticalClipTabs>`，`Stage 2` 切片条降噪为无框底线游标。 |
| **3** | **句内塞满带框 `<sup>` 割裂语流 & 字阶扁平偏小** | `courseShared.tsx:106` `renderHighlightedText()` 在句子中间直接插入 `px-1.5 py-0.5 rounded-md border bg-[var(--surface-card)]` 的 `<sup>` 小方框，把英文长句切碎并撑乱行距；`Stage1/Stage2` 切片标题仅 `18px`、正文 `14–15px`；多处宿主容器挂载父级 `text-xs` 继承毒药。 | **英文语流零碎框 + 强焦点书卷字阶（`1.25x+`）**：英文展示句内仅保留轻量语义底色/下划线与角标序号，语法批注统一移至**句下词块图例行**；拉升字阶至 **单元主标题 `22–26px Bold` / 切片焦点标题 `19–21px Semibold` / 讲解正文 `15.5–16px`（行高 `1.78`） / 英文核心例句与题干 `17.5–19.5px Crimson Pro`**；彻底清除容器级 `text-xs`。 |
| **4** | **全站 `0ms` 硬切、外框高度瞬跳、收起瞬灭、刷卡死板** | 切路由、切单元、切 `Stage 1..4`、切 `Stage 2` 切片、切 `Stage 3/4` 题目全为 `0ms` 瞬时 DOM 替换，外层 `.surface-card` 高度咔哒硬跳；`ReferenceTableDrawer`、`Task 1` 词伙表、`ContextualTutorDrawer`、查词浮层关闭时 `0ms` `return null` 瞬灭；FSRS 刷卡原地换字无牌堆物理反馈。 | **接入 `240Hz` 子步物理弹簧内核（零第三方库，`~3.5 KB`）**：落地 `<LiquidMorphBox>`（外框弹簧呼吸测高 + `0ms` 零死区同拍 `4px` 光学微焦流转）、`<OpticalClipTabs>` 像素同步变色滑块、`<HydraulicCollapse>` 双向液压收拢、查词卡单词像素原位 `transform-origin` 生长收缩、FSRS `<TactileCardDeck>` `1:1` 跟手拖拽 + Apple 指数速度投射三层实体叠卡。 |

---

## 二、物理级丝滑交互引擎与共享布局原语规格（Phase 1 核心底座）

> **包体积铁律**：当前首屏 `app-v8` 为 `237.3 KB` raw（上限 `250.0 KB`，余量 `12.7 KB`），`vendor-react-client` 为 `198.9 KB` raw（上限 `200.0 KB`）。**严禁引入 `framer-motion` / `motion` / `gsap` 等任何外部 npm 动效包**。全套物理引擎采用 [`docs/v10/silky_motion_reference.html`](./silky_motion_reference.html) 已验证的纯原生 TypeScript + GPU WAAPI 实现。

### 2.1 `web/src/engine/springPhysics.ts`（`240Hz` 帧率无关子步弹簧内核，`<= 100` 行）

1. **运行环境与无障碍门控**：
   - `export function isTestRuntime(): boolean`：**必须且只能**写为 `import.meta.env.MODE === 'test' || (typeof globalThis !== 'undefined' && '__vitest_worker__' in globalThis)`（注：Vite 默认 `envPrefix` 会剥离客户端代码中的 `import.meta.env.VITEST`，禁止写 `import.meta.env?.VITEST`！）。
   - `export function prefersReducedMotion(): boolean`：检测 `window.matchMedia('(prefers-reduced-motion: reduce)').matches`。
   - 当 `isTestRuntime() || prefersReducedMotion()` 为真时，所有弹簧 `setTarget(t)` 直接执行 `snap(t)` 同步到位，零异步残留。
2. **半隐式欧拉 `240Hz` 固定子步积分器（`Spring` 类 + 单例按需 `requestAnimationFrame` 调度器）**：
   - 固定积分步长 `STEP = 1 / 240` 秒，单帧 `dt` 上限钳制为 `0.064` 秒（防止浏览器切后台再切回时数值爆冲），确保 `60Hz` 与 `120Hz ProMotion` 屏幕物理速度 100% 一致：
     - `a = -k * (x - target) - c * v`
     - `v += a * h; x += v * h`
   - **中途打断速度继承**：调用 `setTarget(nextTarget, boostVelocity = 0)` 时**绝不清零 `this.v`**，仅更新 `this.target`（并叠加可选初速度脉冲 `boostVelocity`），使快速连点或半途折返沿平滑物理曲线连续转向。
   - **零空闲功耗**：收敛判据 `Math.abs(target - x) < 0.08 && Math.abs(v) < 0.8` 达成后自动 `snap` 至精确目标值；当全局 `subscribers` 集合无活跃弹簧时立即停掉 `rAF`（`rafId = 0`，静止态 **`0%` CPU 占用**）。
3. **全站唯一标准物理常数 Token（禁止在业务组件手捏随机刚度/阻尼）**：
   - `SPRING_PRESETS.shell`：`{ stiffness: 420, damping: 38 }`（临界阻尼 $\zeta \approx 0.97$，用于 `<LiquidMorphBox>` 容器高度呼吸与侧栏收拢，零果冻过冲）；
   - `SPRING_PRESETS.glider`：`{ stiffness: 460, damping: 38 }`（用于 `<OpticalClipTabs>` 与 `<SpringUnderlineTabs>` 游标跟随）；
   - `SPRING_PRESETS.spatial`：`{ stiffness: 390, damping: 34 }`（用于浮层与卡片空间变形）；
   - `SPRING_PRESETS.tactileDeck`：`{ stiffness: 350, damping: 26 }`（用于 FSRS / 概念卡牌堆拖拽回弹与飞出承接）。
   - 辅助物理函数：
     - `rubberband(offset, dimension, constant = 0.55)`：越界渐进阻尼 `(offset * dimension * constant) / (dimension + constant * Math.abs(offset))`；
     - `projectMomentum(velocityPxPerSec, decel = 0.9965)`：Apple WWDC 指数动量投射 `(velocityPxPerSec / 1000) * decel / (1 - decel)`。

---

### 2.2 `web/src/components/FluidMotion.tsx`（五大声明式交互组件）

#### 1. `<LiquidMorphBox stageKey={string} direction?: 1 | -1 | 0>`（解决切章节/切阶/切题断拍与外框硬跳）
- **适用位置**：`MasteryUnitPlayer`（切换 `unitId` 与 `Stage 1..4`）、`Stage2MechanismPanel`（切换切片 / 带做 / 手术卡）、`Stage3LadderPanel`（推进下一道 drill 或进入错题重修轮）、`BenchmarkArenaHub`（切换科目与子模式）、`VocabStudioView` / `SoundSpellingStudioView` / `RootsWorkshopView` / `PhoneticsClinicPanel` / `ReviewHubView` / `MeHubView` 内容区。
- **物理机制（对应 [`silky_motion_reference.html`](./silky_motion_reference.html) Demo 01）**：
  1. **外层液体高度壳**：外层容器设 `position: relative`（动画进行中挂载 `overflow: hidden` 与精确 `style.height = "${shellSpring.x}px"`；当 `shellSpring.settled` 收敛后立即恢复 `style.height = ''` 与 `overflow: visible`，确保内部下拉框、焦点环与窗口缩放自适应完全不受裁剪！）。同时通过 `ResizeObserver` 监听内层实时内容高度变化（例如用户在同页点击选项弹出错项诊断或展开步骤时，外框同样平滑呼吸撑开！）。
  2. **同拍零死区 `4px` 微焦交叉滑移（`0ms` 延迟，绝不用 `ease-in`）**：
     - 当 `stageKey` 变化且 `!isTestRuntime() && !prefersReducedMotion()` 时：
       - 将切换前旧 DOM 子树克隆至一层绝对定位残影层（`position: absolute; top: 0; left: 0; right: 0; pointer-events: none`，`aria-hidden="true"`；**必须递归移除克隆节点及其全部后代上的 `id`、`data-*`、`role`、`tabIndex` 属性**，且舞台内最多保留 `2` 个残影节点防止狂点堆积），立即调用 GPU 原生 WAAPI `ghost.animate([{ opacity: 1, transform: 'translate3d(0,0,0) scale(1)', filter: 'blur(0px)' }, { opacity: 0, transform: 'translate3d(' + (-dir * 22) + 'px, 0, 0) scale(0.982)', filter: 'blur(4px)' }], { duration: 190, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' })`，结束后 `ghost.remove()`；
       - 新内容同步渲染测得 `offsetHeight` → `shellSpring.setTarget(nextHeight)`，同时对新内容层执行 `liveEl.animate([{ opacity: 0, transform: 'translate3d(' + (dir * 22) + 'px, 0, 0) scale(0.988)', filter: 'blur(4px)' }, { opacity: 1, transform: 'translate3d(0,0,0) scale(1)', filter: 'blur(0px)' }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' })`（若 `dir === 0` 则改用 `±12px` 纵向微浮）。
     - **Vitest 确定性保障**：在 `isTestRuntime()` 下直接渲染 `<div>{children}</div>`，`0` 克隆残影、`0` 异步延迟，既有单测同步 `querySelector` 100% 零改动通过。

#### 2. `<OpticalClipTabs>`（光学双层 `clip-path` 像素级同步变色分段胶囊 — 对应 Demo 02）
- **适用位置**：顶栏桌面 5 槽位主导航（`App.tsx`）、`BenchmarkArenaHub` 第 1 层主科目栏、`MasteryUnitPlayer` 四阶掌握度导航轨（`Stage 1..4`）、`RootsWorkshopView`（`M00 ↔ 45 词根族`）、`VocabStudioView`（`PM00 ↔ 336 组闪电配对`）、`PhoneticsClinicPanel` 分段切换、`ReviewHubView` 与 `MeHubView` 一级分区切换。
- **物理与契约机制**：
  - **底层真实交互层**：渲染真实的 `<button>` 数组，完整保留所有 `onClick`、`role="tab"`、`aria-selected`、`disabled` 及业务 `data-*` 属性（如 `data-top-nav-tab`、`data-benchmark-skill-tab`、`data-ielts-skill-tab`、`data-mastery-stage-tab`、`data-stage-passed`、`data-stage-check-icon`）。
  - **顶层光学裁剪镜像层**：`aria-hidden="true"` + `pointer-events-none`，仅渲染纯视觉标签文本与图标镜像（**严禁在镜像层挂载任何 `data-*`、`id` 或 `role="tab"` 属性**，确保 `querySelectorAll('[data-...]')` 计数永远精确等于真实按钮数！）。
  - 由 `clipLeft` 与 `clipRight` 两根 `Spring(460, 38)` 实时驱动镜像层 `clip-path: inset(0px ${right}px 0px ${left}px round 10px)`（支持两种视觉变体：`'solid-brand'` 牛津墨蓝底白字 / `'elevated-card'` 微浮白卡底墨蓝字），实现滑块划过半个汉字时那半个字像素级同步变色。

#### 3. `<SpringUnderlineTabs>`（弹簧驱动 `2px` 墨蓝底线游标 — 用于二级子模式降噪）
- **适用位置**：`BenchmarkArenaHub` 第 2 层子模式栏（`系统方法课 | Part 3/4 学术精听 | 真题型互动 | 语境拼写听写`）、`Stage2MechanismPanel` 切片条（`1. 切片 1 | 2. 切片 2 | 慢镜头带做 / 升格解剖`）、`SoundSpellingStudioView` 顶部三标签、`VocabStudioView` 顶部四标签。
- **机制**：无灰底框，仅底部一条 `1px border-[var(--border-hairline)]` 发丝线 + 一根由 `leftSpring` 与 `widthSpring`（`Spring(460, 38)`）驱动的 `2px` `bg-[var(--brand-primary)] dark:bg-[var(--brand-text)]` 墨蓝游标；激活按钮文字使用 `text-[var(--brand-text)] font-semibold`。

#### 4. `<HydraulicCollapse open={boolean} itemKey?: string>` + 全局原生 `<details>` 阻尼增强
- **机制**：
  - `useDelayedPresence(open, 230)`（`isTestRuntime()` 下 `0ms` 同步卸载）配合 CSS `grid-template-rows: 0fr ↔ 1fr` + `opacity` + `-4px` 微收位移（`230ms cubic-bezier(0.22, 1, 0.36, 1)`），使展开与收起双向丝滑且支持半途连点反向。
  - **防透题 `itemKey` 铁律**：凡包裹单题/单卡防透题内容（如 `ReferenceTableDrawer`、译文、解析）时必传 `key={itemKey}`，确保同题点收起有 `230ms` 渐隐，而切题/切卡瞬间立即归零绝不向下一题泄露答案。
  - 在 `index.css` 启用 `:root { interpolate-size: allow-keywords; }` 与 `details:not(.details-popover)::details-content` 双向高度/透明度过渡；所有内含绝对定位弹出菜单的 `<details>` 统一加 `.details-popover` 类名豁免 `overflow: hidden` 裁剪。

#### 5. 全局微触觉与顶层路由平滑衔接（`index.css` + `Router.tsx` + `App.tsx`）
- **按下瞬时响应（Pointer-Down Press）**：所有按钮、题卡选项、目录项统一在 `:active` 触发 `transform: scale(0.975)`（大选项行 `scale(0.992)`，`130ms cubic-bezier(0.22, 1, 0.36, 1)`），消除等待松手才有反馈的迟钝感。
- **顶层五槽位与工坊钻取过渡**：`App.tsx` `<main>` 内容舞台接入方向感知过渡（顶栏 5 槽位按槽位序号左右微滑，基础书架 ↔ 工坊采用 `depth-in` / `depth-out` 空间纵深过渡），同时在 `!isTestRuntime()` 下于首屏空闲 `600ms` 后静默预热五大主入口懒加载分包，消灭首次点击顶栏的 `<Suspense>` 空白闪跳。

---

### 2.3 `web/src/features/course/MasteryCourseWorkspaceShell.tsx`（统一可折叠左大纲栏 + 右书卷台）

为 `IeltsStrategyCoursePanel`（52 讲）、`GrammarStudioView`（14 讲）、`SoundSpellingStudioView`（连读 6 讲 + 拼写 4 讲）提供**唯一共享布局外壳**，彻底消灭头顶 3×6 宫格按钮墙：

1. **零套娃 `.surface-card` 结构（严守 `v10Wp2bHostViewsCutover.test.ts` `.surface-card .surface-card === 0` 红线！）**：
   - 外层为纯排版网格 `<div className="grid ... items-start">`，**绝不加 `.surface-card`**；
   - 左列 `<aside className="surface-card rounded-2xl ...">`（第 1 张独立 `.surface-card`）；
   - 右列直接渲染 `<MasteryUnitPlayer>`（其内部自带唯一的第 2 张独立 `.surface-card`），两张卡严格为兄弟关系，零嵌套！
2. **单一单元列表 DOM 树契约（兼顾桌面侧栏、移动抽屉与 `happy-dom` 单测）**：
   - **严禁在桌面和移动端渲染两套重复的 `[data-*-unit-pill]` 按钮列表**，也**严禁在桌面收起侧栏时把单元按钮从 DOM 卸载**！
   - 移动端（`< md`）顶部显示紧凑单行当前讲切换条（`[IL01] 听力生存格式... · 1/17 讲 [展开目录 v]`），控制同一棵 `<aside>` 在 `< md` 下的展开/折叠类名；
   - 桌面端（`md: >= 768px`）采用 `md:grid-cols-[256px_minmax(0,1fr)] lg:grid-cols-[272px_minmax(0,1fr)] gap-5`（收起目录时平滑过渡为 `md:grid-cols-[0px_minmax(0,1fr)] gap-0`，`<aside>` 设 `md:opacity-0 md:-translate-x-3 md:pointer-events-none md:overflow-hidden` 但保留在 DOM 中，同时在右侧 `<MasteryUnitPlayer>` 顶栏左侧注入 `展开目录` 按钮）。
3. **左侧大纲栏信息层级**：
   - **栏头（两行清晰排版，严禁挤成三行竖排字）**：
     - 第 1 行：图标 + 课程短标题（`whitespace-nowrap truncate` + `title`）+ 右侧桌面「收起目录」图标按钮（`<Tooltip content="收起目录专注学习">`）；
     - 第 2 行：`已达标 X / Y 讲`（保留对应 `data-ielts-course-mastery-summary` / `data-grammar-mastery-summary` 属性）+ `4px` 细进度条（如有 `listeningSurvivalBypassSuggested` 提示条则以紧凑柔和提示块置于栏头下方，保留 `data-cat-listening-bypass-tip="true"`）。
   - **目录列表（`role="tablist"`，可独立滚动 `md:max-h-[calc(100vh-11rem)] overflow-y-auto`）**：
     - 支持可选分阶小标题（如听力/阅读/写作的 `第一阶 / 第二阶 / 第三阶`）；
     - 每个单元项保留 `role="tab"`, `aria-selected={isActive}`, 以及宿主传入的精确属性（`data-ielts-unit-pill={u.unitId}` / `data-grammar-unit-pill={u.unitId}` / `data-connected-unit-pill={u.unitId}` / `data-spelling-unit-pill={u.unitId}`）；
     - **可读双行标题**：左侧等宽课号徽章（`IL01` / `G01`）+ 中间 `text-[13.5px] leading-snug line-clamp-2`（**必配 `title={u.titleZh}`**）完整可读标题 + 右侧四阶微进度（已通关显示翠绿 `<Check />` `4/4`，免修显示 `<ShieldCheck />` `免修`，进行中显示 `k/4`）。
   - **栏底 `sidebarFooter` 插槽**：在雅思听力方法课下承接 `听力基本功 · Section 1 填表格式专项`（保留 `data-ielts-listening-section1-entry="true"` 与 3 个 `data-ielts-section1-btn`），使其不再横亘在页面正上方抢夺视线。

---

### 2.4 `web/src/features/fsrs/TactileCardDeck.tsx`（FSRS 与概念卡 `1:1` 跟手速度投射三层物理牌堆）

对应 [`silky_motion_reference.html`](./silky_motion_reference.html) Demo 04（按需懒加载于复习分包，零首屏体积负担）：

1. **三层实体纸堆景深**：根据当前待复习队列剩余张数（`remainingCount > 2` 渲染第 2、3 层底卡；`=== 2` 渲染第 2 层底卡；`=== 1` 无底卡，直观传达“最后一张”的收官爽感）。
2. **`1:1` 跟手拖拽 + 半空截停 + 底层牌实时联动上浮**：
   - 词卡翻开背面（`revealed === true`）后支持鼠标/触屏按住顶卡任意非按钮空白区拖拽（`setPointerCapture`），水平 `1:1` 跟随 + 微倾角 `dx * 0.035 deg` + 纵向 `rubberband(dy, 140)` 阻尼；
   - 拖拽位移 `pull = Math.min(1, Math.hypot(dx, dy) / 145)` 实时线性驱动底下第 2 张卡从 `scale(0.955), translateY(12px)` 连续浮起至 `scale(1), translateY(0)`，同时顶卡边缘浮现克制的左滑「重来 (1)」/ 右滑「掌握良好 (3)」提示印记；
   - 松手时用 `projectMomentum(vx)` 计算投射终点：越过阈值则沿真实手指速度 `vx` 顺滑飞出并提交评分，未越过阈值则将 `vx, vy` 直接注入 `Spring(350, 26)` 无缝回弹（回弹半空再次按住可原位一把截停）；
   - 点击底部 `1 / 2 / 3 / 4` 评分按钮或敲击键盘快捷键 `1 / 2 / 3 / 4` 时：立即提交评分（绝不阻塞高频连击！），并在非测试/非减动效环境下触发轻量方向性推卡过渡（`1` 向左微退、`2/3/4` 向右推进，底下卡同步浮起接位）。

---

## 三、分模块文件级精确改造清单与既有测试契约保护表

### 3.1 四阶课程内核（`web/src/features/course/*`）

| 目标文件 | 精确 UI 与物理动效改造要求 | 必须 100% 保留的 DOM / 单测契约 |
| :--- | :--- | :--- |
| **`MasteryUnitPlayer.tsx`** | 1. 单元标题升至 `text-[22px] sm:text-[26px] font-bold tracking-[-0.015em] leading-[1.3]`；支持接收可选 `onExpandCatalog`（当宿主左目录收起时在顶栏左侧渲染 `展开目录` 按钮）。<br>2. 四阶导航轨（`Stage 1..4`）从 4 个独立带框灰按钮升级为一体式凹槽 **`<OpticalClipTabs variant="elevated-card">`**。<br>3. 四阶下方内容舞台包入 **`<LiquidMorphBox stageKey={`${unit.unitId}:${activeStage}`} direction={stageDir}>`**，使切单元与切 Stage 具备外框液体高度呼吸 + `0ms` 同拍 `4px` 微焦滑移。 | `data-mastery-unit-player={unit.unitId}`、`data-viewport-mode={isWideViewport ? 'split-6xl' : 'single-3xl'}`（当 `isWideViewport` 为真时根节点 `className` 仍必含 `'max-w-6xl'`！）、`data-mastery-stage-rail="true"`、`data-mastery-stage-tab={stage}`、`aria-selected`、`data-stage-passed`、`data-stage-check-icon={stage}`。 |
| **`courseShared.tsx`** | 1. **`renderHighlightedText(sentence, highlights, options?)`**：新增 `{ footnoteLegend?: boolean }`（英文例句/对比句默认开启 `footnoteLegend: true`）——句内仅渲染柔和语义底色/底线高亮与细角标序号，**移除句内带框 `<sup>` 小标签**，改为在句子正下方渲染干净的词块图例行（`[英文片段] 中文语法角色`），彻底消除英文断句与行距畸变。<br>2. **`ContrastivePairBlock`**：英文对撞句字号升至 `17.5px–19px Crimson Pro`（`leading-[1.76]`），中文解析升至 `14.5px–15px`。<br>3. **`ReferenceTableDrawer`**：将 `{open && (...)}` 硬显隐升级为 **`<HydraulicCollapse open={open} itemKey={table.tableId}>`**。<br>4. **`DiagnosticQuickCheckCard`**：题干升至 `17.5px–18.5px Crimson Pro`，选项行 `min-h-[48px] text-[15.5px]`，错项病因诊断与通关解析通过 `<HydraulicCollapse>` 平滑展开。 | `data-reference-table-toggle={table.tableId}`、`data-reference-table-body={table.tableId}`、`data-quickcheck-id={check.questionId}`、`data-no-context-ai`、`data-quickcheck-option={idx}`、`data-quickcheck-diagnosis="true"`、`data-quickcheck-why-correct="true"`。 |
| **`Stage1HookPanel.tsx`** | 破冰误区标题升至 `text-[19px] sm:text-[21px] font-semibold tracking-[-0.01em]`，情境导语与认知顿悟正文升至 `text-[15.5px] sm:text-[16px] leading-[1.78]`；通关按钮区通过 `<HydraulicCollapse open={quickCheckSolved} itemKey={resetKey}>` 平滑浮现。 | `data-mastery-stage-panel="1"`、`data-stage1-next-btn="true"`。 |
| **`Stage2MechanismPanel.tsx`** | 1. 顶部子项切换条（`1. 切片 1 | 2. 切片 2 | 慢镜头带做 / 升格解剖`）从带框方格降噪为 **`<SpringUnderlineTabs>`**（`2px` 墨蓝底线游标，与上方 Stage 胶囊轨形成清晰的一二级主次关系）。<br>2. 切片标题升至 `text-[19px] sm:text-[21px] font-semibold`，讲解正文升至 `text-[15.5px] sm:text-[16px] leading-[1.78]`，公式框升至 `text-[14px] sm:text-[15px]`。<br>3. 当前子项舞台包入 **`<LiquidMorphBox stageKey={`${unitId}:${currentItem?.key}`} direction={subDir}>`**。 | `data-mastery-stage-panel="2"`、`data-stage2-subtab={idx}`、`data-mechanism-slice-id`、`data-stage2-next-subitem="true"`、`data-stage2-finish-btn="true"`。 |
| **`Stage3LadderPanel.tsx`** & **`Stage4TransferPanel.tsx`** | 1. 进度条填充改为弹簧/平滑 `cubic-bezier(0.22, 1, 0.36, 1)` 推进。<br>2. 单题切换与进入通关小结包入 **`<LiquidMorphBox stageKey={passedScorePct !== null ? 'passed' : needsNoMicFallback ? 'nomic' : `${activeEntry?.drillId}:r${retryRound}:c${safeCursor}`} direction={1}>`**，使每做完一题点“下一题”都拥有液体高度呼吸与同拍微焦流转。 | `data-mastery-stage-panel="3" / "4"`、`data-stage-retry-banner="true"`、`data-stage-item-progress="true"`、`data-stage-passed-summary`、`data-stage-advance-btn`、`data-nomic-fallback-gate="true"`、`data-drill-entry-id`、`data-no-context-ai`、`data-no-lookup`、`data-stage-next-drill-btn="true"`、`data-stage4-fsrs-deposited="true"`、`data-stage4-deep-practice-bridge="true"`、`data-stage4-bridge-btn="true"`。 |
| **`WorkedExampleStepper.tsx`** & **`BeforeAfterCritique.tsx`** | 1. 原文与草稿英文升至 `17.5px–18.5px Crimson Pro`（`leading-[1.8]`），步骤讲解升至 `15.5px`。<br>2. 新增揭晓的步骤（`data-worked-step`）与手术点（`data-critique-point`）挂载 `@starting-style` / 轻量 `200ms ease-out` 渐入，配合外层 `<LiquidMorphBox>` `ResizeObserver` 自动平滑撑高外框。 | `data-worked-example-id`、`data-worked-example-passage="true"`（盲听步骤前严禁挂载 DOM！）、`data-worked-example-split-desk="true"`、`data-worked-step`、`data-worked-example-advance="true"`、`data-worked-example-summary="true"`、`data-critique-id`、`data-surgical-span`、`data-critique-draft-before="true"`、`data-critique-draft-after="true"`、`data-critique-play-after="true"`、`data-critique-point`、`data-critique-reveal-next="true"`、`data-critique-reusable-chunks="true"`、`data-critique-enroll-chunk`。 |

---

### 3.2 四标尺实战总台与雅思方法课（`web/src/features/benchmark/*` & `web/src/features/ielts/*`）

| 目标文件 | 精确 UI 与物理动效改造要求 | 必须 100% 保留的 DOM / 单测契约 |
| :--- | :--- | :--- |
| **`BenchmarkArenaHub.tsx`** | 1. **顶栏 5 层砍为 2 层**：<br>   - **第 1 层**：左侧为 **`<OpticalClipTabs variant="elevated-card">`** 主科目栏（`测试与概览 | 听力 | 阅读 | 写作 | 口语`）；同一行右侧内联放置 `算分指南` 轻量按钮、`底座校准` 胶囊（`data-benchmark-capability-badge="true"`）以及一个紧凑的 `.details-popover` 目标与标尺下拉器（内部完整承载 `data-benchmark-status-bar`、`data-benchmark-track-switcher="true"`、4 个 `data-benchmark-track-btn` 与受控 `details[data-benchmark-lab-tracks="true"]`），彻底消灭横跨全宽的冗余标尺大白卡！<br>   - **第 2 层**：将原本套灰盒的 `data-ielts-submode-bar` 改造为无框 **`<SpringUnderlineTabs>`**（`2px` 墨蓝底线游标）。<br>2. **清理插队横幅**：<br>   - `听力 Section 1 填表格式专项`：当 `skillMode === 'course'` 时作为 `sidebarFooter` 传入 `IeltsStrategyCoursePanel` 左目录栏底部（非 `course` 子模式下保留为紧凑单行工具条）；<br>   - `写作 Task 1 词伙表`：删除冗余说明副标题，压缩为单行工具条，词伙列表区包入 **`<HydraulicCollapse open={showTask1Collocs && task1CollocItems.length > 0}>`**。<br>3. **移除父级 `text-xs` 污染**，并将科目切换与子模式切换舞台包入 `<LiquidMorphBox>`。 | `data-benchmark-arena-hub`、`data-benchmark-status-bar`、`data-benchmark-track-switcher="true"`、全部 4 个 `data-benchmark-track-btn` & `data-benchmark-track-pill`、`details[data-benchmark-lab-tracks="true"]`、`data-benchmark-preview-banner="true"`、`data-benchmark-capability-badge="true"`、`data-ielts-skill-tab`、`data-benchmark-skill-tab`、`data-ielts-submode-bar`、`data-ielts-submode-btn`（激活态保持 `text-[var(--brand-text)]`）、`data-ielts-listening-section1-entry="true"`、`data-ielts-section1-btn`、`data-ielts-writing-task1-collocs="true"`、`data-task1-colloc-batch-enroll="true"`、`data-task1-colloc-toggle="true"`、`data-task1-colloc-list="true"`、`data-overview-skill-card`、`data-overview-jump`。 |
| **`IeltsStrategyCoursePanel.tsx`** | 彻底移除顶部 6 排 `grid-cols-3` 单元按钮墙 `<section>`，整体接入 **`<MasteryCourseWorkspaceShell>`**（按听力/阅读/写作/口语自然分阶展示在左侧 `256–272px` 可折叠大纲栏，双行完整显示每讲标题，右侧并列渲染 `<MasteryUnitPlayer>`）。保留导出函数 `cleanLegacyLessonTitle` 与 `groupIeltsGuidesByTier` 签名不变。 | `data-ielts-strategy-course={skill}`、`data-cat-listening-bypass-tip="true"`、`data-ielts-course-mastery-summary={skill}`、`data-ielts-unit-pill={u.unitId}`、`role="tab"`、`aria-selected`，且 `.surface-card .surface-card` 嵌套数严格为 `0`！ |
| **`PracticalWorkplaceBench.tsx`** | 职场实战子标签切换升级为 `<OpticalClipTabs>` + `<LiquidMorphBox>`，清理父容器小字号拥挤排版。 | 保持既有全部 `data-*` 与离线评估/AI 批改行为不变。 |

---

### 3.3 英语基础五大工坊（`web/src/features/foundation/*`）

| 目标文件 | 精确 UI 与物理动效改造要求 | 必须 100% 保留的 DOM / 单测契约 |
| :--- | :--- | :--- |
| **`FoundationShelfView.tsx`** & **`CourseStudioShell.tsx`** | 书架卡片微提质感（悬浮轻描边与按压回弹）；从书架点击进入五大工坊或点 `返回英语基础` 触发 `depth-in / depth-out` 空间纵深过渡；移除 `CourseStudioShell` 写死的 `.animate-fade-up` 防止与路由过渡双重叠加。 | `data-course-studio-shell`、`data-studio-back-btn="true"` 及书架全部工坊入口选择器。 |
| **`GrammarStudioView.tsx`** | 移除顶部 14 讲 `grid-cols-3` 宫格按钮墙 `<section>`，接入 **`<MasteryCourseWorkspaceShell>`**（左侧 `256–272px` 可折叠大纲栏展示 `G01..G14` 双行完整标题与 `k/4` 进度，右侧渲染 `<MasteryUnitPlayer>`）。 | `data-foundation-studio="grammar"`、`data-grammar-mastery-summary="true"`、`data-grammar-unit-pill={u.unitId}`、`role="tab"`、`aria-selected`，`.surface-card .surface-card` 严格为 `0`。 |
| **`SoundSpellingStudioView.tsx`** & **`PhoneticsClinicPanel.tsx`** | 1. `SoundSpellingStudioView` 顶部 3 标签升级为 **`<SpringUnderlineTabs>`**，标签下方内容区接入 **`<LiquidMorphBox>`**；`connected`（`P01..P06`）与 `spelling`（`SP01..SP04`）均移除顶部 `grid-cols-3` 按钮墙，统一接入 **`<MasteryCourseWorkspaceShell>`**。<br>2. `PhoneticsClinicPanel`：合并原本上下堆叠的 2 张头部说明卡 + 散落音标胶囊堆，改为紧凑单行分段工具栏（`<OpticalClipTabs>` 切换 `易混音辨听 | 音节与重音规律`）+ 左侧 `240px` 14 组音标对导航栏（窄屏横滑胶囊条）+ 右侧 `<LiquidMorphBox>` 驱动的 `MinimalPairDrill` 主舞台，彻底移除容器级 `text-xs`。 | `data-foundation-studio="sound_spelling"`、`data-sound-spelling-tab`、`data-connected-unit-pill`、`data-spelling-unit-pill`、`data-spelling-wordbank-drawer="true"`、`data-phonetics-clinic="true"`、`data-phonetics-connected-tab="true"`、`data-minimal-pair-tier="word"\|"phrase"\|"sentence"`，`.surface-card .surface-card` 严格为 `0`。 |
| **`VocabStudioView.tsx`**、`RootsWorkshopView.tsx`、`CollocationsPanel.tsx`、`VocabLadderPanel.tsx` | 1. `VocabStudioView` 顶部 4 标签升级为 **`<SpringUnderlineTabs>`** + `<LiquidMorphBox>`；`paraphrase` 分区顶部 `PM00 ↔ 336 组闪电配对` 精简为紧凑单行工具条 + `<OpticalClipTabs>`。<br>2. `RootsWorkshopView`：顶部 `M00 构词总纲母课 ↔ 45 词根族实战` 与 `全部 / 拉丁 / 希腊` 筛选升级为 `<OpticalClipTabs>`；左侧词根栏精炼为 `256–272px` sticky 滚动目录栏，右侧词根详情与 `Stage3LadderPanel` 包入 `<LiquidMorphBox stageKey={activeFamily.rootId}>`，词根派生词例句升至 `16.5px Crimson Pro`。<br>3. `CollocationsPanel` / `VocabLadderPanel`：分段开关接入 `<OpticalClipTabs>`，清除小字拥挤容器。 | `data-foundation-studio="vocab"`、`data-vocab-studio-tab`、`data-paraphrase-master-guide-bar="true"`、`data-paraphrase-mode-btn`、`data-roots-workshop`、`data-roots-mode-btn`、`data-roots-open-m00="true"`、`data-root-family-pill`、`data-v10-root-tiered-ladder`、`data-chunk-pitfall`。 |
| **`SentenceStudioView.tsx`** & **`ImmersionStudioView.tsx`** | 内部二级子标签（`80 句微造句 ↔ 100 句长难句`、`分级专栏精读 ↔ 走遍美国 ↔ 个人语料台`）接入 `<SpringUnderlineTabs>` + `<LiquidMorphBox>` 平滑流转。 | 保持 `ImmersionArticleReader` `data-immersion-grammar-anchor` 等全部契约不变。 |

---

### 3.4 顶栏壳、今日主页、复习牌堆与全局浮层（`App.tsx` / `FlowRunnerView` / `Fsrs*` / `components/*`）

| 目标文件 | 精确 UI 与物理动效改造要求 | 必须 100% 保留的 DOM / 单测契约 |
| :--- | :--- | :--- |
| **`App.tsx`** & **`Router.tsx`** | 1. 桌面顶栏 5 槽位主导航升级为 **`<OpticalClipTabs variant="subtle-pill">`**；左上角动态标尺下拉面板（`trackMenuOpen`）接入 `useDelayedPresence(trackMenuOpen, 150)` 实现原位缩回渐隐（不再 `0ms` 瞬灭）。<br>2. `Router.tsx` 根据一级槽位索引与子路由深度计算过渡方向（`forward / back / depth-in / depth-out`），驱动 `<main>` 舞台平滑切换。<br>3. 首屏挂载 `600ms` 后（仅在 `!isTestRuntime()` 下！）后台静默动态 `import()` 预热五大主入口视图 chunk。 | `data-desktop-top-nav="true"`、`data-top-nav-tab`、`data-nav-due-badge="true"`、`data-nav-me-amber-dot="true"`、`data-header-track-pill="true"`、`data-header-track-option`、`details[data-header-lab-tracks="true"]`、`data-mobile-bottom-nav="true"`（含 `safe-area-inset-bottom`）。 |
| **`FlowRunnerView.tsx`**、`ReviewHubView.tsx`、`MeHubView.tsx` | `FlowRunnerView` 焦点任务卡切换接入 `<LiquidMorphBox>`；`ReviewHubView`（记忆复习本 / 错题回流本）与 `MeHubView`（四分区标签）接入 `<OpticalClipTabs>` / `<SpringUnderlineTabs>` + `<LiquidMorphBox>`。 | `data-flow-step-state="focus"`、`data-remediation-banner="true"` 及完成页零 `FSRS\|CEFR` 行话契约（`firstDayExperienceFC.test.ts`）。 |
| **`FsrsReviewStage.tsx`** & **`ConceptCardReviewStage.tsx`** | 接入 **`<TactileCardDeck>`** 三层实体叠卡景深、`1:1` 跟手拖拽 + Apple 速度投射飞出/回弹 + 按钮/键盘方向性推卡微物理反馈。 | 严格保留翻面前 `maskAnswerInContextSentence()` 遮罩、`ConceptCardReviewStage` 先 `await onCommitGrade` 后回炉跳转、以及全部评分按钮 `data-*` 选择器。 |
| **`GlobalWordLookupLayer.tsx`**、`ContextualTutorDrawer.tsx`、`QuickCloudAuthSheet.tsx` | 1. **全局查词浮层**：根据被点单词 `anchorRect` 实时计算相对于浮层卡片的像素级 `transformOrigin: "${ox}px ${oy}px"`，打开时从单词坐标 `scale(0.94) → 1` 弹开，关闭/切页关闭时由剥离了 `data-word-lookup-card` 属性的 `closingGhost` 在 `145ms` 内原路缩回单词坐标。<br>2. **AI 助教抽屉**：`{open && ...}` 升级为 **`<HydraulicCollapse open={open}>`**。<br>3. **快捷云登录抽屉**：接入 `useDelayedPresence(open, 175)` 实现遮罩与面板双向阻尼进退。 | 100% 严守查词语境 AI 五重零透题防线（`v84bWordUsageLookup.test.ts` 全部同步断言全绿）及 `ContextualTutorDrawer` 未配置提示契约。 |

---

## 四、省 Token 极简总控 + 双子 Bot + 100% 脚本化验真协议（严禁烧 Token 巡检）

> **低配额硬约束（最高优先级）**：
> 1. **凡能用确定性脚本（Python / Node / TypeScript AST / Vitest DOM 断言）验证的事项，一律用脚本验证，严禁让大模型逐文件肉眼复读，严禁启动高消耗 `browser` 视觉截图子智能体！**
> 2. **零外部 Skill 重复读取**：所有物理常数、阻尼曲线与完整参考实现已 100% 内联在本规格书与 `docs/v10/silky_motion_reference.html` 中，总控与子 Bot **无需再读取任何外部 UI `SKILL.md`**（首轮直省 ~30k Token）。
> 3. **最少子会话启动税（1 总控直写底座 + 仅 2 路粗粒度零重叠子 Bot）**：避免拆出 4～6 个细碎子 Bot 反复支付冷启动上下文税；子 Bot 严禁盲目全仓搜索，直接按第三章文件表批量 `apply_edits`（每轮合并修改 4～6 个文件减少对话轮次），回报控制在 `<= 20` 行纯文本摘要。

```mermaid
flowchart TD
  P1["Phase 1（总控亲自合并批次直写 · Commit 1）<br/>2~3 轮 apply_edits 落地 springPhysics.ts + FluidMotion.tsx<br/>+ MasteryCourseWorkspaceShell.tsx + index.css + Router.tsx + App.tsx<br/>脚本跑通 typecheck & check_bundle_budget <= 243KB"]
  P2A["Sub-Bot 1（课程与实战总台包）<br/>独占 features/course/*（除 WorkspaceShell）<br/>+ features/ielts/* + features/benchmark/*"]
  P2B["Sub-Bot 2（基础五工坊、复习叠卡与浮层包）<br/>独占 features/foundation/* + features/fsrs/*<br/>+ vocab/ConceptCard* + modules/{FlowRunner,ReviewHub,MeHub}<br/>+ components/{GlobalWordLookup,ContextualTutor,QuickCloudAuth}"]
  P3["Phase 3（100% 确定性脚本验真 · 零 Browser 视觉 Bot · Commit 2/3）<br/>v101FluidFocusContract.test.ts 一次性脚本断言：240Hz 物理数学收敛/打断速度保留、<br/>AST 零套娃/零头顶宫格墙残留/零重复 data-* 泄漏/零 Emoji + 5 道 CI 门禁全绿 + bump 10.1.0"]

  P1 --> P2A & P2B
  P2A & P2B --> P3
```

### 4.1 子 Bot 省 Token 与零返工铁律（总控派发 Brief 时原样注入）
1. **文件独占与免探索直改**：2 名 Phase 2 子 Bot 只读自己负责的目标文件（大文件先 `quick_outline` 再按行号 `read_file`），严禁跨目录改文件，严禁触碰 Phase 1 已锁定的底座文件、`vite.config.ts` 或 `web/public/packs/**`。
2. **`v94EditorialStudioContract` AST 零豁免一次过（避免返工重跑烧 Token）**：
   - 严禁写入任何运行时 Emoji 或特殊 Unicode 符号（包括 `"✕"`, `"✓"`, `"✔"`, `"★"`——关闭按钮一律用 `lucide-react` `<X className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />`！）；
   - 每一个带 `truncate` 或 `line-clamp-*` 的 JSX 元素**必须**同节点或外层具备非空 `title` 或 `<Tooltip>`；
   - 严禁裸 `React.lazy`（100% 用 `lazyWithRetry()`）、严禁 JS 正则后行断言（`(?<=` / `(?<!`）、严禁 `blue-600 / font-extrabold / slate-900`、严禁 `.surface-card` 套 `.surface-card`。
3. **镜像层与残影层纯净守则**：`<OpticalClipTabs>` 裁剪镜像层与 `<LiquidMorphBox>` 退场残影克隆节点必须 `aria-hidden="true" pointer-events-none` 且不携带任何 `data-*`、`id`、`role="tab"` 属性。

---

## 五、精简原子提交与 100% 脚本化终验门禁（DoD）

在分支 `feat/v10-1-fluid-focus`（基于 `docs/v10-1-fluid-focus-spec` 切出）上按 **3 个精简原子 Commit** 推进（减少重复全量构建次数），未获用户指令前**不 push `main`**：

1. **Commit 1 (`feat(v10.1-core): add 240Hz spring engine, FluidMotion primitives, MasteryCourseWorkspaceShell, and shell transitions`)**：总控完成 Phase 1 底座与 `App.tsx`/`Router.tsx`/`index.css`，跑通 `npm run typecheck && npm run build && python3 ../scripts/check_bundle_budget.py`。
2. **Commit 2 (`feat(v10.1-views): upgrade V10 4-stage courses, Benchmark hub, Foundation 5 studios, tactile FSRS deck, and overlays`)**：2 名子 Bot 并发完成后，总控用 `git diff --stat` 与定向单测快速校验无越界即合拢提交（不让大模型通读几千行 diff！）。
3. **Commit 3 (`test(v10.1-release): add deterministic physics & AST layout contract suite, sync docs, and bump v10.1.0`)**：
   - **纯脚本替代人工/视觉巡检**：编写确定性自动化契约测试 `web/tests/v101FluidFocusContract.test.ts`，一次性通过代码脚本锁死：
     ① **物理引擎数学验证**：断言 `Spring` 在 `60Hz (dt=1/60)` 与 `120Hz (dt=1/120)` 下位移偏差 `< 0.5px`、中途 `setTarget` 打断时瞬时速度 `v` 连续非零、收敛后全局 `rAF` 订阅清零、`isTestRuntime()` 下 `0ms` 同步到位；
     ② **全站布局减法静态扫描**：AST/源码扫描确认 `IeltsStrategyCoursePanel`、`GrammarStudioView`、`SoundSpellingStudioView` 已 100% 接入 `MasteryCourseWorkspaceShell` 且旧版顶部 `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` 单元胶囊墙残留数为 `0`；
     ③ **DOM 契约纯净度渲染校验**：在 `happy-dom` 下挂载 `<OpticalClipTabs>`、`<LiquidMorphBox>` 与 `<MasteryCourseWorkspaceShell>`，断言 `.surface-card .surface-card` 嵌套数为 `0`、`querySelectorAll('[data-...]')` 无镜像层双倍泄漏、左目录收起/展开不卸载单元按钮 DOM；
   - 同步更新 `design-system/english-pilot/MASTER.md`、`docs/DEVELOPMENT_GUARDRAILS.md` 并将 `web/package.json` & `web/package-lock.json` 递增至 `10.1.0`。

### 终验必过 5 道自动化脚本门禁（单次批量跑通全部 `exit 0` 即交付）
1. `python3 scripts/lint_content.py`（34 / 34 全绿）
2. `python3 -m unittest scripts/resources/quality/test_quality_system.py scripts/resources/quality/test_pipeline.py`（20 / 20 全绿，且 `review_cache.json` `0` 脏改动）
3. `(cd web && npm run typecheck && npm run build && CI=1 npm test)`（76 套单测 100% 全绿）
4. `python3 scripts/check_bundle_budget.py`（`app-v8 <= 250.0 KB` raw / `90.0 KB` gzip，`vendor-react-client <= 200.0 KB` raw，全部分包 `<= 200.0 KB` raw）
5. `git diff --exit-code web/public/packs/`（确认全量数据包 `0` 字节误改）
