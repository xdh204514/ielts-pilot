# IELTS Pilot V7 全面修复方案（合并勘误后的定稿，可直接交给开发 agent 按顺序执行）

> 依据：`ielts_pilot_v61_review.md`（下称"评审"）的全部问题、两轮源码复核（第一轮出方案，第二轮逐条对照源码和 `web/public/packs/**` 的实际数据做了勘误）。
> 本文已把第二轮的 6 处更正、约 20 处遗漏和统计口径**直接写进正文**，没有单独的附录。正文和旧版冲突的地方，以本文为准。
> 本文只是设计文档，没有改任何源码。文中行号以复核时的仓库为准，**开工前请用 grep 再确认一次**。
> 不变的约束：**零服务器成本、零强制付费 API、国内直连、PWA 离线、版权干净、面向 A2/B1 零基础和 iPad 用户。**

---

## ★ 开工前必读：给开发 agent 的执行说明

**第一件事是写内容校验脚本，不是修 bug。** 按下面顺序做，前一步没通过，不要进入下一步。

1. **通读**本文和评审 `ielts_pilot_v61_review.md`。评审文件不在仓库里，建议用户把它和本文一起复制到 `docs/v7/` 下；找不到时向用户索取，不要凭记忆补。
2. **写 A2 校验脚本 `scripts/lint_content.py`**，在**当前、未修改的数据**上运行，把输出原样贴回给用户。
3. **复现基线数字**：输出要和下表的"复核值"一致。统计口径已经写死，不能为了凑数字去改口径；对不上时，把两种口径的结果都列出来，说明差异来自哪里，再继续。

   | 指标 | 口径（写死） | 复核值 | 评审原值 |
   |---|---|---|---|
   | quickCheck 正确项最长 | 正确项长度严格大于所有干扰项（唯一最长） | 162/180 | 162/180 |
   | quickCheck 正确项在 B 位 | 静态 `correctIndex == 1` | 125/180 | 125/180 |
   | 微阅读"读懂题"正确项最长 | 唯一最长 | 60/60 | 60/60 |
   | `multi_question_passage` 正确项最长（3 选 1） | 唯一最长 | 16/26；位置分布 `{B:13, A:7, C:6}` | 评审写过"16/26"（见评审 B6） |
   | CAT 选择题正确项最长 | 唯一最长 / 含并列最长，**两个都输出** | 19/34（唯一）、22/34（含并列） | 21/34（口径不明） |
   | 连词成句"首块唯一大写" | 只统计真块，**不含干扰块** | 99/102 | 90/102（口径不明） |
   | 听写 `phoneticTip` 泄题 | 33 题共 82 个空，tip 中出现答案词（不区分大小写） | 32 处 | 32/82 |
   | 课内 TFNG 分布 | FALSE / TRUE / NG 计数 | 13 / 4 / 4 | 13 / 4 / 4 |
   | CAT 题库 | 每维度 A2/B1/B2/C1 题数 | 2/3/3/2，共 40 题（34 道选择题 + 6 道 `audio_spell`） | 同 |
   | 学时账本 | 四个来源分别输出（见 D5） | 100h / 93.25h / 150h / "实操149h" | 评审只给了两个 |
   | 第 4 阶题型 | L4.1~L4.8 中地图、单选、多选、配对题数量 | 0 | 0 |

4. **写 A1 单测框架**，把 B1 的模拟场景写成测试，确认它们在**当前代码上失败**（先证明 bug 存在）。
5. 然后按里程碑推进：**M0 → M1（与 F1 同发）→ M3 → M2 → M4/M5**，M6/M7 可穿插。每个工作项单独提交，提交信息带上工作项 ID（例如 `B3: onSolved 只在答对时触发`）。
6. 文末"未验证项"里列出的事项，**做到相关工作项时必须先实测**，不要把本文的推断当成事实写进代码。

---

## 0. 工作约定

### 0.1 工作方式
1. **先补测试和校验，再改逻辑**。M0 不做完，后面的修复无法验收。
2. **每个工作项都有"验收标准"**，全部满足才算完成，不能只做到"看起来能用"。
3. **V7 不做历史数据迁移**（用户已确认：目前没有真实用户）。V7 换一个新的 IndexedDB 库名，从空库开始；V6 及以前的本地数据、同步码和备份文件一律不兼容，也不需要写 `upgrade()` 或旧格式转换。详见第 12 节。
   - **但从 V7.0 发布起要开始承担兼容责任**：之后的任何表结构或进度语义变更，都必须写 Dexie `upgrade()`，并在第 12 节补验证用例。F1 的内容版本机制就是为 V7 之后的用户准备的，不能因为现在没人用就砍掉。
4. **数据和运行时必须同一个提交改**：例如 B2 把连词成句的 chunks 改成小写、去句号，`DualModeSentenceBuilder` 的判题必须在同一提交里改成规范化比较，否则所有题都会判错（见 B7）。
5. **不能做的事**：
   - 不引入任何必须付费的服务；
   - 不新增依赖境外网络才能工作的**默认**路径；
   - 不复制第三方仓库的代码或语料；
   - V7 把 IndexedDB 库名从 `IeltsPilotDB_V32` 改为 `IeltsPilotDB_V7`（只改这一次），schema 从 `version(1)` 重新开始，直接写成最终结构。V7.0 发布后**不能再改库名**，否则会清空用户数据。
   - 旧库 `IeltsPilotDB_V32` 不读、不迁移；启动时可以调用 `Dexie.delete('IeltsPilotDB_V32')` 释放空间（开发者本人如果想留旧数据，先在 V6.1 手动导出 JSON 自存）。

### 0.2 术语
- 文中的 "**schema `version(4)`**" 是旧写法，统一按第 10 节理解：指新库 `IeltsPilotDB_V7` 的 `this.version(1)`。它是表结构版本，**不是** Dexie 库的 4.x 版本（`package.json:13` 已是 `dexie ^4.0.11`）。
- "**唯一最长**"：正确项长度严格大于每个干扰项。"**含并列**"：正确项长度 ≥ 每个干扰项。

### 0.3 全局完成标准（Definition of Done）
- `npm run build`（即 `tsc -b && vite build`，`package.json:8`）零报错；
- `npm test`（vitest）全部通过；
- `python3 scripts/lint_content.py` 全部通过；
- 首屏 JS 包体积不超出预算（见 I2）；
- 第 13 节的 iPad 真机清单逐项打勾。

### 0.4 对评审结论的更正（已核实）

| 评审说法 | 更正 |
|---|---|
| P2-5 建议"TTS 第二级改用 `*.pages.dev` 等多个域名轮询" | **不采用**。`*.pages.dev` 和 `*.workers.dev` 在中国大陆常被 DNS 污染（未在本轮实测，见文末）。正确做法见 H1：绑定第二个自定义域名，加熔断，最后兜底用系统语音 `speechSynthesis`（`audioEngine.ts:214-217` 已有这一级）。 |
| P2-6 建议"BYOK 默认改成 DeepSeek" | DeepSeek API 要付费（虽然便宜），违反"零强制付费"。**默认是网页中继（免 Key）**，BYOK 预设顺序见 E7。 |
| "答错 B2 题送 26 分，答错 C1 题送 48 分" | 准确，对应 `catPlacementEngine.ts:173-178`。 |
| 课内跟读录音会覆盖 | 实际更糟：课内 `speaking_short_shadow` 的录音**完全不落库**，只是 blob URL（`LessonPlayerView.tsx:873-881`），刷新就没了；被覆盖的是口语模块的录音（`SpeakingView.tsx:216-224`）。 |
| 免修后进入"今日课表" | 根源有两处：`applyRoadmapAndExemptions` 把 `preferredTrack` 写成 `'arena'`（`db.ts:879-880`），`App.tsx:285-286` 又再跳一次。两处都要改。 |
| CAT"正确项最长 21/34" | 唯一最长 19/34，含并列 22/34。A2 两种口径都输出。 |
| 连词成句"首块唯一大写 90/102" | 只算真块是 99/102。不管哪个数，结论（首块大写、末块带句号泄露顺序）成立。 |
| "没跑 tsc 和构建" | 不准确。`.github/workflows/deploy.yml` 已执行 `npm run build`（含 `tsc -b`）；`web/dist/assets/app-v61-*.js`（734,080 字节）和 `tsconfig.tsbuildinfo` 都存在，说明构建跑通过。真正缺的是**自动化测试和内容校验**（A1、A2、I5）。 |

---

## 1. 问题 → 工作项总索引（保证全覆盖）

| # | 问题 | 工作项 |
|---|---|---|
| 1 | CAT 按答对比例算分、答错还给分、永远同样 12 题 | B1 |
| 2 | 正确答案几乎总是最长选项；quickCheck 正确项集中在 B 位；多题阅读同样问题 | B2、A2 |
| 3 | 连词成句：首块唯一大写、末块唯一带句号；语块顺序固定可背位置 | B2、B7 |
| 4 | 听写 `phoneticTip` 泄露答案（32 处）；CAT 的 prompt 也泄题 | B2、B1、A2 |
| 5 | 答错也触发 `onSolved` | B3 |
| 6 | 步骤标签可以随便跳；一题不做也给 1 星 | B4、B5 |
| 7 | 三星点一下就给（两处入口） | B5 |
| 8 | 课程地图没有解锁逻辑 | B6 |
| 9 | 提示可以一路点到底；拼句前就能先听示范；盲敲模式切换无效 | B7 |
| 10 | FSRS 拼错了还能自评 Good/Easy；"提前练习"污染调度 | B8 |
| 11 | 连续打卡天数从不归零 | B9 |
| 12 | 规划器不读课程进度；输出任务按时间戳奇偶决定，且永远不派 Task 2 | C1、C4 |
| 13 | 阅读永远派那 3 篇；听力只在 3 个标签里打转；错因不衰减 | C2、C3 |
| 14 | 落地页跟着上次点的 tab 漂移 | C6 |
| 15 | 侧栏 11 个入口平铺（IA 减法） | C7 |
| 16 | 导览沿用 V5 阶段编号；"五阶 / 36 课"字样残留（至少 10 处） | C8 |
| 17 | 篇幅不涨；第 2 阶太陡；副标题"40 词"与实际不符 | D1 |
| 18 | 第 4 阶没有地图/单选/多选/配对题；没有双人对话音源 | D2 |
| 19 | Summary 填空被做成四选一，还附带提示 | D3 |
| 20 | 课内 TFNG 失衡、只有单句、`step1Hint` 给答案、系统替用户定位证据句 | D4、B3 |
| 21 | 词源、语法标注、CEFR 对照、同义替换库、学时账本（四套数字）的错误 | D5 |
| 22 | 干扰项太假 | D6 |
| 23 | Earthworm 的"大量重复 + 不能偷看"被拆掉 | D7 |
| 24 | 没有长篇阅读耐力训练 | D8 |
| 25 | 写作阶一段话都不用写 | E1 |
| 26 | AI 中继：没接入主线、没附评分细则、示例 JSON 写死分数、口语没有中继 | E2、E3 |
| 27 | 录音覆盖、没有历史对比；课内跟读录音不落库；关键词保存与录音保存存在竞态 | E4 |
| 28 | 录音到时不会自动停止（已确认） | E5 |
| 29 | 口语卡只有 8 张，含程序员题材 | E6 |
| 30 | BYOK 默认 Gemini（国内不能直连）；Key 明文存储 | E7 |
| 31 | 内容迁移靠数量门槛，题库勘误到不了已安装的设备（V7 发布后的用户） | A3、F1 |
| 32 | 白屏自愈脚本可能清空离线缓存 | F2 |
| 33 | 备份不含录音；导入不做 Zod 校验；大备份可能让 iPad 崩溃 | F3 |
| 34 | iOS 上 Safari 和主屏 PWA 存储隔离 | F4 |
| 35 | `user-scalable=no` | G1 |
| 36 | `apple-touch-icon` 用了 SVG | G2 |
| 37 | 安装横幅关闭后不记忆 | G3 |
| 38 | 阅读拖选、软键盘遮挡尚未实测 | G4 |
| 39 | 音频没有运行时缓存（且现有方式在 Safari 上大概率缓存了也放不出来） | G5 |
| 40 | 镜像站 TTS 依赖主站域名 | H1 |
| 41 | 依赖有道/百度免鉴权接口 | H2 |
| 42 | 自有 `/api/tts` 是开放代理，额度可能被他人耗尽 | H3 |
| 43 | `LessonPlayerView` 约 80KB 单体组件（`App.tsx` 也有 1010 行） | I1 |
| 44 | 734KB 单包；`skipWaiting` 与代码分割冲突 | I2 |
| 45 | 遗留的 V5 脚本 | I3 |
| 46 | 没有 LICENSE；上游许可证未核对；"538/179"来源链和 4480 词库无出处 | I4 |
| 47 | 没有自动化测试；CI 只构建不测试；主站部署不受 CI 约束 | A1、I5 |
| 48 | 新 CAT 雷达分大量并列，导致 `weakestDimension` 永远是 vocab（方案自身引入的回归） | B1 |
| 49 | 3★ 按时间窗判定会让多课同时达成 | B5 |

---

## 2. 里程碑与依赖

```
M0 基础设施（A1-A3）
 └─> M1 测评可信（B1-B9）        ← 依赖 A1 单测、A2 内容校验
      └─> M2 学习闭环（C1-C8）   ← 依赖 B5 的真实进度数据
 └─> M3 数据可靠（F1-F4）        ← 可与 M1 并行；F1 依赖 A3
M1 + M3 ─> M4 内容修订（D1-D8） ← 依赖 A2 校验；F1 让 V7 发布后的内容修订能推送到已安装的设备
M2 ─> M5 产出训练（E1-E7）
任意阶段可插入：M6 平台与工程（G、H、I1-I2）、M7 合规清理（I3-I5）
```

| 里程碑 | 预估工作量 | 能否单独发版 |
|---|---|---|
| M0 | 2~3 天 | 可以（对用户不可见） |
| M1 | 6~8 天 | 可以（没有历史用户，不必等 F1；但 V7.0 首发前 F1 必须完成） |
| M2 | 5~7 天 | 可以 |
| M3 | 3~5 天 | 可以 |
| M4 | 10~15 天（以内容生产为主） | 可以分阶段发（每修完一阶发一次） |
| M5 | 6~8 天 | 可以 |
| M6 | 5~7 天 | 可以 |
| M7 | 2~3 天（不含 I4 的人工比对） | 可以 |

**V7.0 最小可发布集合 = M0 + M1 + M2 + M3 + G1/G2/G3 + H3 + I4。** M4/M5 作为 V7.1、V7.2 发布。H3 工作量小，但不做的话主站声音随时可能被他人耗尽额度，所以放进 V7.0。I4 中如果发现成批照搬的数据，按第 14 节处理，不带着侵权风险发版。

---

## 3. M0 基础设施

### A1 引入单元测试
- **现状**：`package.json` 没有 test 脚本，也没有测试框架。类型检查已经包含在 `npm run build` 里（`tsc -b && vite build`），不需要另加。
- **改法**：
  1. devDependencies 加 `vitest`、`fake-indexeddb`（给 Dexie 测试用）、`@testing-library/react`（可选）。
  2. 加脚本：`"test": "vitest run"`；可以另加 `"typecheck": "tsc -b --noEmit"` 方便本地使用。
  3. 必须覆盖的引擎层：`catPlacementEngine`、`localPlannerL0`、`spellDiff`、`fsrsScheduler`、新的 `lesson/grading.ts`（I1）、`streak`（B9）、`backupSchema`（F3）、`shuffle`（B2）、`itemPicker`（C2）、`writingCheck`（E1）。
- **验收**：`npm test` 能跑；B1 的模拟场景写成测试，并在当前代码上失败。

### A2 内容校验脚本 `scripts/lint_content.py`
读 `web/public/packs/**` 的产物，**以及** `web/src/**`、`web/vite.config.ts`（文案类规则需要扫前端）。任何规则不通过就以非零码退出。接入位置：`build_v6_curriculum.py` 末尾，以及 CI（I5）。

每条规则的输出要包含：命中数 / 总数、每个命中的文件和 itemId，方便逐条修。

| 规则 ID | 检查内容 | 扫描范围 | 阈值 |
|---|---|---|---|
| L-LEN | 正确项是唯一最长选项的比例；**同时输出含并列口径**；统计时**排除 CAT 固定的"不确定 / 没听清"选项** | quickCheck、comprehensionCheck、`multi_question_passage`、CAT 选择题 | 按选项数设阈值：阈值 = 随机水平 1/n + 10 个百分点。4 选 1 ≤ 35%，3 选 1（`multi_question_passage` 只有 A/B/C）≤ 43%，2 选 1 ≤ 60%；L-POS 同样排除"不确定"项，并按 n 判断位置是否均匀 |
| L-LEN2 | 正确项长度 ÷ 干扰项长度中位数 | 同上 | 单题 ≤ 1.3 |
| L-POS | 静态 `correctIndex` 分布（运行时打乱失效时的兜底） | 同上 | 每个位置占 15%~40% |
| L-PAREN | 选项里出现括号解析，例如 `（因为…）` 或 `(…)` | 所有选择题 | 0 处 |
| L-CHUNK | 连词成句：真块和干扰块中出现首字母大写或末尾标点 | 102 道连词成句 | 0 处（专有名词和 `I` 加白名单） |
| L-LEAK | 提示类字段里包含答案词（不区分大小写，含常见词形变化） | 听写 `phoneticTip`、TFNG `step1Hint`、填空题干、**CAT 的 `prompt` 和 `subText`** | 0 处 |
| L-HINT | 题干里出现 `(Hint:` 或"找…原词" | 全部 | 0 处 |
| L-TFNG | 每一阶 TRUE/FALSE/NG 各自占比 | 课内 TFNG + 多题 TFNG | 25%~42% |
| L-WC | 微阅读词数中位数按阶递增（目标见 D1） | stage 包 | 单调递增，并落在区间内 |
| L-STAGE | 过时阶段说法：`五阶`、`36 课`、`36 节`、`第四阶.*因果`、`第五阶.*模考`、`前四阶` | packs、**`web/src/**`、`web/vite.config.ts`**、`scripts/**/*_data/**` | 0 处 |
| L-KIND | 第 4 阶每课至少 2 道和标题承诺一致的题型（D2） | stage_4 | 满足 |
| L-LEDGER | 学时数字一致：账本 `deliberatePracticeHours`、各课 `practiceMinutes` 合计、各阶 `practiceHours` / `coreHours`、`recommendedPeriod` 字符串；并扫描前端是否有写死的学时文案（如 `CurriculumMapView.tsx:253` 的"正课31h+实操149h"） | manifest、stage 包、`web/src/**` | 数字互相一致，误差 ≤ 1h；前端写死的学时文案 0 处 |
| L-ANS | 填空题答案必须原样出现在原文，且满足字数限制 | `gap_completion`（D3） | 100% |

- **基线验收**：在当前数据上运行，输出必须能复现开头"执行说明"表格里的数字。先证明规则真能抓到问题，再去修数据。
- **分阶段启用**：M4 期间，规则先以警告模式合入，每修完一阶，再把那一阶切到报错模式（见第 14 节）。

### A3 内容版本号 `contentVersion`
- **生成位置**（`deploy.yml:26-27` 先跑 starter，再跑 v6）：
  - `starter_public.json` 和 `reading_vocab_core.json` 由 `scripts/build_starter_pack.py` 生成（`:6-13`、`:399`、`:424`、`:470-472`）。该脚本已有 `sha256_short()`（`:61-63`），直接复用：对规范化 JSON 算哈希，写进各自的 `version` 字段。
  - 第 1~6 阶包、`paraphrase_bank`、`sentences_100` 由 `build_v6_curriculum.py` 生成，同样写 `version`。
  - `build_v6_curriculum.py` 生成 `manifest.json` 时，**读取** starter 和 reading_vocab 两个文件已写好的 `version`，连同自己生成的包一起写进 `contentVersions: {starter_public, reading_vocab_core, stage_1..6, paraphrase_bank, sentences_100}`。
- E6 修改的口语题卡在 `scripts/corpus_data/speaking_data.py`，属于 starter 包，改完要确认 starter 的哈希随之变化。
- F1 的迁移逻辑靠它判断要不要更新。

---

## 4. M1 测评可信

### B1 重写 CAT 定级
**现状证据**：
- `catPlacementEngine.ts:159-181`：按答对比例计分，答错 B2/C1 还给部分分（`:173-178`）；
- `:66`：用 `bank.find` 取题，永远是第一道；
- `:192-212`：均分 ≥ 78 就免修第 1~4 阶；
- `db.ts:879-880`：6.5+ 会被直接送去 arena。

**题库现状**：每个维度（vocab、grammar、listening、logic）A2 2 / B1 3 / B2 3 / C1 2，共 40 题，其中 34 道选择题、6 道 `audio_spell`（全在 listening）。目标是扩充到每维度每级至少 3 题，共 48 题。

**新算法（阶梯式 + 不补偿）**：
```ts
// 每个维度：从 B1 开始，最多 4 题，最少 3 题
// 答对 → 升一级；答错 → 降一级；同一级连续答对 2 次或答错 2 次后可以提前结束
type Level = 0 | 1 | 2 | 3 | 4; // 0=未达 A2, 1=A2, 2=B1, 3=B2, 4=C1
// 注意：阶梯算法答对就升级，全对的人每一级通常只经过 1 次。
// 所以"B2+ 至少答对 2 题"必须按【该级及更高级别累计】计算，不能只看本级，
// 否则全对用户会因为 B2 只答过 1 题而被卡在 B1（上一稿的严重 bug）。
const MIN_CORRECT_CUM: Record<Level, number> = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 2 };
function estimateLevel(ans: CatAnswerRecord[]): Level {
  const real = ans; // "不确定"不剔除：它的 isCorrect=false，照常计入 bad
  let level: Level = 0;
  for (const [i, tier] of TIER_ORDER.entries()) {
    const rows = real.filter(a => a.tier === tier);
    if (rows.length === 0) continue;               // 没考到这一级：既不认定也不阻断
    const ok = rows.filter(r => r.isCorrect).length;
    const bad = rows.length - ok;
    const target = (i + 1) as Level;
    const okCum = real.filter(r => r.isCorrect && TIER_ORDER.indexOf(r.tier) >= i).length; // 本级及以上累计答对
    if (ok > bad && okCum >= MIN_CORRECT_CUM[target]) level = target;  // 本级 1 对 1 错不算达到
    else break;                                    // 某一级失守，就不再往上认定
  }
  return level;
}
```
- 阈值（本级 `ok > bad`、B2+ 本级及以上累计答对 ≥ 2）是初始值，**最终以下面的"选最长"蒙特卡洛验收为准**来调。不要靠提高题数上限去补救，那样无效：答对后会继续往上走，不会回到 B2。
- `CatAnswerRecord` 新增 `isUnsure: boolean` 字段；选"不确定"一律 `isCorrect=false`。
- **取题**：用带种子的随机数（种子 = 本次测评的 `assessedAt`），从"目标维度 + 目标级别 + 没用过"的题里随机选，不再用 `bank.find`。
- **选项**：运行时打乱（B2）。选择题每题加一个固定选项"不确定 / 没听清"，**选它算答错**，但单独记录。`audio_spell` 是拼写输入题，不加这个选项，空着提交即算答错。
- **CAT 题目本身的泄题**：例如 `cat_lis_a2_1` 的 prompt 写着"注意不发音字母 d"。CAT 的 `prompt` 和 `subText` 纳入 L-LEAK 扫描并重写。
- **删除部分分**：删掉 `:173-178`。雷达图分数改为 `level × 25`（0~100），不再显示百分比。
- **弱项并列的处理（必须做，否则是新回归）**：`level × 25` 会造成大量并列，而 `weakestDimension`（`:224-231`）取第一个最小值，并列时永远是 `vocab`；规划器靠 `weakestDimension === 'listening' / 'logic'` 派题（`localPlannerL0.ts:82, 91`）。并列时按以下顺序再排：① 该维度答错题数多者更弱；② 答错过的最低级别更低者更弱；③ 仍并列时按"不确定"选择次数。
- **等级到分数的对照**：0 →`<4.0`，1(A2) → `4.0`，2(B1) → `4.5-5.0`，3(B2) → `5.5-6.5`，4(C1) → `7.0+`。`PersonalizedStudyRoadmap['estimatedBand']` 的枚举直接替换成这 5 个值，旧值删除。
- **`remainingTotalHours` 和 `highlightedLessonIds`**（`:190-211`、`:214-221`）：
  - `remainingTotalHours` = 入口阶及以后、**未确认免修**的各阶学时之和，学时从 manifest 读（与 D5 的 L-LEDGER 同一数据源），不再写死；
  - `highlightedLessonIds` 原来来自 V5 `diagnosticTag` 重映射（`manifest_data.py:97`）。改为：入口阶中，`arenaJumpModule` 对应最弱维度的课（映射表：listening → listening；vocab → fsrs_review / paraphrase；grammar → sentences100；logic → reading）。映射表放在一个常量里，配单测。这是建议方案，实施时可以调整，但必须写明规则并去掉 V5 依赖。
- **免修规则（不补偿，即一项强不能抵另一项弱）**：
  - 免修第 1 阶：vocab、grammar、listening **都 ≥ B1**；
  - 免修第 2 阶：grammar ≥ B2 **并且** listening ≥ B2；
  - **CAT 不能免修第 3 阶及以后**，入口最多到 `stage_3`。
- **待确认免修与"免修验证小测"**：
  - 定级后免修先写成 `pendingExemptStageIds`，不直接生效。
  - 不再用 L1.8 / L2.12 的 Step 4 做验证——L2.12 是纯听力课（"干扰项排雷总决战"），通过它不能证明第 2 阶 L2.1~L2.6 的语法内容。改为**独立的"免修验证小测"**：从被免修阶每课的 Step 4 各随机抽 1 题，不受 B4 门控限制，正确率 ≥ 80% 才把该阶转入 `exemptStageIds`；不通过则撤销该阶免修，并提示"建议从第 N 阶开始"。
  - **待确认期间的流程**：规划器把"免修验证小测"作为今日清单的第一项主线任务；在小测通过前，"当前课"按**未免修**计算（即从第一个待确认阶的第一课开始）。小测通过或撤销后调用 C5 的刷新。
- **删掉"6.5+ 直接进 arena"**：去掉 `db.ts:879-880` 写 `preferredTrack`，以及 `App.tsx:285-286` 的 `goArena` 分支。

**历史数据**：不处理（新库从空开始），不需要 `needsReassess` 字段和"建议重新定级"横幅。

**验收（写成 vitest，用真实题库模拟）**：

| 答题方式 | 期望结果 |
|---|---|
| A2/B1 全对，B2/C1 全错 | 各维度都是 B1；最多待确认免修第 1 阶；入口 ≤ stage_2 |
| A2~B2 全对，C1 全错 | 各维度都是 B2；待确认免修 1~2 阶；入口 = stage_3 |
| **全部答对**（路径 B1✓→B2✓→C1✓→C1✓） | 各维度都是 **C1**，不能被卡在 B1；待确认免修 1~2 阶；入口 = stage_3 |
| B1✓→B2✓→C1✗→B2✗ | 该维度 B1（B2 本级 1 对 1 错，不算达到） |
| 永远选最长的选项（选项已打乱），跑 1000 个随机种子 | **单维度**判定 ≥ B2 的比例 ≤ 10%；**免修第 2 阶**（grammar 和 listening 同时 ≥ B2）的比例 ≤ 3% |
| 全部选"不确定"、`audio_spell` 空提交 | 各维度 level 0，入口 stage_1 |
| 同一用户连测两次 | 两次抽到的题不完全相同 |
| 四个维度 level 相同 | `weakestDimension` 按并列规则决定，不恒为 vocab |
| 免修验证小测正确率 79% / 80% | 撤销 / 转正 |

### B2 选项与提示泄题（运行时 + 内容两条线一起改）
**运行时**：
- 新建 `engine/shuffle.ts`，提供 `shuffleOptions(options, correctIndex, seed) → {options, correctIndex, map}`。
- 种子 = `questionId + attemptId`：同一次作答里顺序固定，每次重做都换。
- 适用范围：slide `quickCheck`、`comprehensionCheck`、`multi_question_passage`、CAT 选择题、paraphrase 配对右栏、连词成句语块池（见 B7）。TFNG 不需要打乱。

**内容**（由 A2 校验强制，修改落在 `scripts/v6_data/*.py`；CAT 题在其所在的数据文件里）：
1. 逐题重写干扰项（规则见 D6），正确项不能是唯一最长：180 道 quickCheck、60 道读懂题、**26 道 `multi_question_passage` 小题**、34 道 CAT 选择题。
2. 选项里的括号解析全部挪进 `why` 或 `explanation` 字段。
3. 连词成句的 102 道题：
   - `chunks`（含干扰块）一律小写开头（专有名词和 `I` 除外），去掉末尾句号；
   - 句号和首字母大写在**拼完之后**再由组件渲染；
   - 构建脚本 `validate_drill` 原规则 `" ".join(chunks) == fullSentence` 改成：先把 `fullSentence` 规范化（首字母转小写、去掉末尾标点）再比较；
   - **前端判题必须同一提交修改**，见 B7。
4. 听写 82 个空的 `phoneticTip`：只描述语音现象，不出现答案词。例如"注意 *walked* 的 -ed 读 /t/"改成"注意过去式词尾 -ed 在清辅音后读 /t/"。
5. 21 道 TFNG 的 `step1Hint`：只给定位线索（如"找到原文中提到年份的那句"），不给判断方向。
6. 删掉全部 `(Hint: …)`。
- **验收**：A2 中 L-LEN、L-LEN2、L-POS、L-PAREN、L-CHUNK、L-LEAK、L-HINT 全部为 0 或达标。

### B3 `onSolved` 改成"结果回调"，并统一"先作答、后揭晓"
**现状证据**：
- 答错或无条件调用 `onSolved`：`LessonPlayerView.tsx` 第 322（听写）、403、502（SVO 答错也调用）、566、589、698、833、880/888（麦克风被拒也算解决）、941 行。
- **第一次答错就直接揭晓答案**，导致"允许重做"失去意义：
  - 听写 `sentence_dictation`：一核对就显示"标准填词：…"和原文（`:330-338`）；
  - 因果链：答错后立刻显示 `fullModelSentence`（`:841-853`），而且**还没填就能点"🔊 听高分示范句"**（`:753-759`）；
  - 多题阅读 `multi_question_passage`：点一下就高亮正确项，而且还能**改选**（`:386-405`）；
  - TFNG：点"第一步"后系统**直接替用户高亮证据句**（`:646-653`、`:663-673`），把被考的"定位"技能替用户做了。

**新接口**：
```ts
export interface DrillResult {
  correct: boolean;          // 最终是否独立答对
  attempts: number;          // 提交次数
  hintsUsed: number;         // 用了几次提示
  revealed: boolean;         // 是否看了答案
  skipped?: 'no_mic' | 'self_report' | 'user_skip';
}
onResult: (r: DrillResult) => void;
```

**统一的作答流程（所有题型）**：
1. **首答锁定**：提交后不能改选（多题阅读去掉改选）。
2. **答错只标错，不揭晓**：不显示正确项、标准答案、原文或示范句，允许重做。
3. **第 2 次答错（或用户主动点"放弃"）才揭晓**，并标记 `revealed = true`；这道题本次不计分，在本课末尾**再出一次**（重练队列）。
4. **示范音频**（因果链"听高分示范句"、连词成句"听示范"）：作答完成或揭晓之后才能点。
5. **TFNG**：用户先自己点选或拖选证据句（复用 ReadingView 的拖选和 G4 的"两次点击"模式），选对之后才开放 TRUE/FALSE/NG 判断；选错 2 次后系统高亮证据句，记 `hintsUsed + 1`。

**判定规则**（集中在 `lesson/grading.ts`，配单测）：
- `solved = correct && !revealed && hintsUsed <= floor(总块数/3)`（非连词成句题型，提示上限按题型定义，写在 grading.ts 里）。
- **口语跟读**：麦克风被拒返回 `skipped: 'no_mic'`，不计入"已解决"，但也不拦住结算（从分母里扣掉）。录音时长必须 ≥ 示范句朗读估计时长的 60%（按 2.5 词/秒估算）。
- **"不便开麦 · 已出声跟读3遍 ✓"自报按钮**（`:936-946`）：返回 `skipped: 'self_report'`，同样从分母扣掉，但**每课最多扣 1 题**，超出部分按未解决计，防止整课靠自报通过。
- **paraphrase 配对**：每次错配记一次 attempt；`attempts > pairs + 2` 判为未解决。
- **验收**：每种题型各写两个测试——"答错一次、然后提交 → `solved === false`"；"答错一次 → 界面上不出现正确答案"。另测自报上限。

### B4 步骤门控
- 每一步完成的条件：
  - Step 1：所有 `quickCheck` 都已答对（允许重试）；
  - Step 2：所有词都拼完（用"提示下一音节"超过一半的词，会在本步末尾再出一次）；
  - Step 3：读懂题已作答；
  - Step 4：前三步完成后才可进入。
- `LessonPlayerView.tsx:1135-1142` 的步骤标签：没解锁时 `disabled`，点击时提示"先完成第 N 步"。
- **复习模式**：本课已 ≥ 1★ 后，所有标签自由切换；复习模式下星级只能更高，不能更低。
- 进度落库：`lessonProgress` 增加 `stepsDone: number`（位掩码），每完成一步写一次，`status = 'in_progress'`。中途退出再回来时，从上次的步骤继续。

### B5 星级由真实数据计算
**现状证据**：
- `handleFinishLesson` 不论做没做题都至少给 1★（`LessonPlayerView.tsx:1074-1079`）；
- `completeInteractiveLesson` 默认参数 `earnedStars = 2`，并直接写 `completed` 和 `completedSteps: 4`（`db.ts:777-835`）；
- `markLessonStar3Achieved` 点一下就写 3★（`db.ts:852-868`），调用处有**两处**：`CurriculumMapView.tsx:184`（课后按钮）和 `:476`（地图预览面板"直达 3 星靶场"，只要 ≥1★ 点一下就写 3★）。

**新规则**：

| 星级 | 条件 |
|---|---|
| 1★ 懂方法 | 前三步完成 + Step 4 中 solved ≥ 50%（分母扣除 skipped，自报最多扣 1 题） |
| 2★ 熟句型 | Step 4 中 solved ≥ 80%，并且重练队列已清空 |
| 3★ 能运用 | 拿到 2★ 之后，**归属于本课**的课后练习达标（见下表），由系统自动判定 |

**3★ 的归属规则（防止重复计数）**：不能按"本课完成之后的练习数据"判定——例如连续学完 L2.7~L2.11（都是 listening）后做一次听力练习，5 课会同时达成 3★。改为：
- 从"去完成三星任务"按钮（或今日清单中 C1 第 3 类条目）进入练习时，带上 `lessonId` 和本课指定的标签或 `itemIds`；
- 练习产生的记录（`itemProgress`、`reviewLogs`、`writingDrafts`、`speakingTakes`）写入 `lessonId`；
- **只有带本课 `lessonId` 的记录**才计入本课 3★；没带 `lessonId` 的自由练习不计入任何课。

3★ 达标条件，按 `arenaJumpModule` 区分：

| 模块 | 达标条件 |
|---|---|
| listening | ≥ 15 词，正确率 ≥ 80% |
| reading | ≥ 2 篇，定位正确 |
| writing_task1 / writing_task2 | 1 篇草稿，达到最低词数，并通过本地自检（E1） |
| speaking | 1 组完整录音（每段 ≥ 60% 时长） |
| paraphrase | 1 个单元正确率 ≥ 80% |
| sentences100 | 5 句回译成功 |
| fsrs_review | 本课录入的卡片都至少复习过一次，并且评分 ≥ Good |
| cambridge | 外部资源无法验证：允许用户自报，但星级旁显示"自报"标记 |

- **API 改造**：
  - `completeInteractiveLesson(lesson, summary: LessonAttemptSummary)`，删掉默认参数；
  - 新增 `evaluateStar3(lessonId)`，在带 `lessonId` 的练习落库后由 `recordItemOutcome` 等函数异步触发；
  - 删掉 `markLessonStar3Achieved`，**两处调用都改**：原按钮只负责带上 `lessonId` 跳转到对应练习。
- **新表 `lessonAttempts`**：字段 `attemptId, lessonId, startedAt, finishedAt, drillResults[]`，用来回溯和调试。
- **历史星级**：不处理（新库从空开始），不需要 `legacyStars` 字段和"旧版星级"角标。

### B6 课程地图解锁（软锁）
- **课**：上一课 ≥ 1★ 后，下一课才可以"正式学习"。没解锁的课可以"预览"，预览不产生星级，也不录入 FSRS。
- **阶**：上一阶 ≥ 70% 的课 ≥ 1★，或者上一阶免修已确认，才解锁下一阶。待确认免修不算。
- 定级给出的入口阶之前的阶，若已确认免修，视为已解锁。
- **验收**：新用户只能正式学 L1.1；免修 1~2 阶确认后，可以从 L3.1 开始。

### B7 连词成句：提示、示范、判题与模式切换
- **判题规范化（与 B2 数据改动同一提交）**：现在是 `assembledSentence.trim() === fullSentence.trim()`（`DualModeSentenceBuilder.tsx:108-109`）。改成双方都规范化后比较：首字母转小写、去掉末尾标点、合并多余空格。显示时再把首字母大写和句号补回来。
- **语块池顺序**：现在是 `deterministicShuffle(…, fullSentence)`（`:86-93`），同一句每次顺序都一样，重做时可以靠记位置。改为用 B2 的 `shuffle.ts`，种子含 `attemptId`。
- **键盘模式的重试**：现在每个词可以无限重试（`:121-145`），每次错误输入都要计入 `attempts`。
- **"💡提示下一块"**：每用一次 `hintsUsed + 1`；超过 1/3 的块数就不算 solved，并进入重练队列（B3）。
- **"🔊 听示范"**：拼完之后，或者答错 2 次之后，才可以点（与 B3 第 4 条一致）。
- **盲敲模式默认值**：修复 `DualModeSentenceBuilder.tsx:58` 的 `navigator.maxTouchPoints > 1 ? 'chunks' : 'chunks'`，改成触屏设备 → `chunks`，其他 → `keyboard`。`App.tsx` 检测到外接键盘时（已有 `setUseSoftKeyboard(false)` 的逻辑），推荐切换到 `keyboard` 模式。
- 干扰块的形态必须和真块一致（同样小写开头、同样没有标点），由 L-CHUNK 校验。
- **验收**：单测"小写无标点的 chunks 正确拼完 → 判对"；"同一题两次 attempt 的语块顺序不同"；"键盘模式错 3 次 → attempts = 4"。

### B8 FSRS 自评约束
**现状证据**：`FsrsView.tsx:219-232` 不管拼写对错都可以点任意评分；`:150-152` 的"提前练习"会给没到期的卡评分，污染调度。

**改法**：

| 情况 | 允许的评分 |
|---|---|
| 拼写错误（`spellOk === false`） | 只开放 Again（1）和 Hard（2），默认 Again |
| 拼写正确，但首键反应时间 > 8s | 最高到 Good（3） |
| 不打字直接翻面（`handleFlipRecall`） | `listening_spell` 和 `sentence_build`（D7）类卡片禁止走这条路（必须打字）；其他卡片允许 1~4 |
| "提前练习"中的未到期卡 | 评分**不写入** FSRS 调度字段，只记一条练习日志 |

- **验收**：单测断言"拼错 → `gradeFsrsCard` 只能收到 1 或 2"；"提前练习评分后，卡片的 `due`、`stability` 不变"。

### B9 连续打卡天数
**现状证据**：`db.ts:550-555` 只要不是今天就 +1，从不归零。

**改法**：
- 不再存储连续天数，改为由 `dailyActivity` 现算：从今天往回数，统计连续"有学习行为"（任意计数 > 0）的天数；今天还没学时从昨天开始数。
- `profile.streakDays` 保留字段，只作为缓存。
- 打开 App 本身**不算**学习。
- **验收**：单测覆盖"隔一天没学 → 归零到 1"、"跨凌晨 4 点的学习日边界"（`getStudyDayKey`）。

---

## 5. M2 学习闭环

### C1 规划器读取课程进度（真正合并两条主线）
**现状证据**：`localPlannerL0.ts` 没有读取 `lessonProgress`。

**新的今日清单结构**（按 `dailyMinutes` 分配时间）：
1. **复习**：FSRS 到期卡片（沿用现有逻辑，到期 > 45 张时不发新卡）。
2. **主线课**：
   - 有待确认免修时，先派"免修验证小测"（B1）；
   - 否则当前课 = 入口阶及以后、第一节还不到 1★ 的课（已确认免修的阶跳过）；有 `in_progress` 的课就继续那一课。
3. **课后练习**：最近一节已到 2★、但还没到 3★ 的课的 `arenaJumpModule` 练习，**下发时带上该课 `lessonId`**（B5 归属规则）。
4. **按阶段派发的专项练习**：

| 当前阶 | 专项练习 |
|---|---|
| 1~2 | 听写 + 百句（不派写作 Task 2 和口语 Part 2/3） |
| 3 | 阅读（C2 轮换）+ 同义替换 |
| 4 | 听力新题型（D2） |
| 5 | 段落写作（E1） |
| 6 | 限时模考（D8），四科轮换 |

- `dailyMinutes = 30` 时只派 1 + 2；60 分钟派 1~3；90 分钟及以上全部派。
- 时间预算 = 各项 `estimatedMinutes` 之和，误差 ±15%。
- `PlaylistStep` 新增字段：`lessonId?`、`itemIds?: string[]`、`reason: string`（例如"你在 TFNG 未提及上最近错了 3 次"），并在界面上展示。

### C2 阅读和听力的题目轮换
**现状证据**：
- 阅读陷阱只在两个标签里选（`localPlannerL0.ts:90-96`）；
- `comparative_unmentioned` 在 32 篇里只有 3 篇；
- `ReadingView.tsx:56-60` 每次都从 `idx = 0` 开始。

**改法**：
- 新建 `engine/itemPicker.ts`：
  ```ts
  pickItems(pool, progressMap, n, now): 优先级 = 没做过 > 错题且距上次 ≥ 2 天 > 已掌握中最久没做的
  ```
- 陷阱标签从**全部可用标签**（`getAvailableTagInventory()`）里按弱项权重抽，不再写死两个。补齐错因标签 → 题目标签的映射表，例如 `tfng_overinference → [comparative_unmentioned, polarity_contradiction, …]`、`reading_anchor_miss → [synonym_paraphrase, …]`。
- 规划器直接下发 `itemIds`。`ReadingView` 和 `ListeningView` 收到 `itemIds` 后**只**做这些题，按顺序推进，不再用 `filterTag + idx = 0`。
- `aiOverride.focusReadingTrap` 依然有效，但只作为加权。
- 弱项来源使用 B1 的并列规则之后的 `weakestDimension`。
- **验收**：模拟 14 天（每天完成计划），阅读覆盖 ≥ 20 篇不同文章，听力覆盖 ≥ 4 个不同标签。

### C3 错因计数随时间衰减
- `summarizeMistakeLedger` 改成：
  - 每条错误的权重 = `exp(-ageDays / 7)`；
  - 只统计最近 30 天；
  - 同一题同一天多次出错，只算一次。
- 听力标签：按权重最高的选，但连续 3 天同一标签之后，强制换成第二高的。
- **验收**：单测"30 天前的 10 次复数错误 vs 昨天的 1 次双写错误 → 选双写"。

### C4 输出任务的选择
- **现状**：`localPlannerL0.ts:99` 用 `nowMs % 2` 在 `writing_task1` 和 `speaking` 之间二选一，**默认永远不会派 `writing_task2`**。
- **改法**：删掉 `nowMs % 2`。候选集合为 `writing_task1`、`writing_task2`、`speaking` 三者，先按阶段过滤（C1 的表），在允许的范围里选"最近一次做的时间最早"的那项（读 `writingDrafts.updatedAt`，区分 task1/task2，以及 `speakingTakes.recordedAt`）；结果写进当天计划，当天保持不变。
- **验收**：模拟第 5~6 阶连续 6 天，三种输出任务各至少出现一次。

### C5 计划刷新时机
- 计划按天缓存（沿用现有逻辑）。
- 课程完成、免修确认或撤销、导入备份之后，调用 `buildOrUpdateDailyPlan()` 让 `version + 1`，并保留当天已完成的步骤。

### C6 落地页不再漂移
**现状证据**：`App.tsx:264-268` 点任何其他 tab 都会改写 `preferredTrack`；`:224-228` 下次打开据此跳转。

**改法**：
- 删掉 `handleSelectTab` 里写 `preferredTrack` 的代码。
- IA 改完（C7）之后，固定落到「今天」。首次进入且没定级时，落到导览页。
- 从 profile 类型和新库 schema 中直接删除 `preferredTrack` 字段。

### C7 IA 减法：三个入口
**现状**：`NAV_META`（`App.tsx:48-104`）有 11 个平铺入口。

**新结构**：

| 新入口 | 内容 |
|---|---|
| **今天** | 规划器生成的一张清单（C1），每项点进去全屏做题，做完自动回到清单 |
| **课程** | 六阶地图 → 课 → 四步。专项练习收在各阶页面底部的"本阶练习"里，按解锁状态显示 |
| **我的** | 打卡热力图、雷达图、重新定级、错题本、记忆库浏览、资料夹、剑桥回流、AI 复盘、备份与同步、设置（音色、语速、键盘、音源）、关于与许可证 |

**练习模块的解锁规则（数据驱动，不写死阶段）**：某个练习模块，在**任意一节 `arenaJumpModule` 指向它、且已 ≥ 1★ 的课**之后解锁。原因：manifest `lessonIndex` 中 L1.3 的 `arenaJumpModule = paraphrase`，L1.4/L1.5 = `sentences100`；如果写死"L3.1 后才出现同义替换"，第 1 阶这些课就永远拿不到 3★，和 B5 冲突。

原有 11 个入口的去向：

| 原入口 | 去向 | 何时出现 |
|---|---|---|
| curriculum | 课程 | 始终 |
| vault（资料夹） | 课程→课内"本课资料"按钮；我的→资料夹 | 始终 |
| paraphrase | 课程→所在阶"本阶练习" | 按上面的解锁规则（当前数据下是 L1.3 ≥ 1★ 后） |
| sentences100 | 课程→所在阶"本阶练习" | 按上面的解锁规则（当前数据下是 L1.4 ≥ 1★ 后） |
| flow | 今天 | 始终 |
| fsrs | 今天的第一项；我的→记忆库浏览 | 始终 |
| listening | 今天里的条目；课程→相应阶练习 | 按解锁规则 |
| reading | 今天里的条目；课程→相应阶练习 | 按解锁规则 |
| writing | 今天里的条目；课程→相应阶练习 | 按解锁规则 |
| speaking | 今天里的条目；课程→相应阶练习 | 按解锁规则（课内跟读不受影响） |
| sync | 我的 | 始终 |

- **路由**：hash 路由（`#/today`、`#/course/stage_3/L3.2`、`#/me/backup`、`#/practice/reading?ids=…&lessonId=…`），不新增依赖，自己写一个约 40 行的小路由。这也是 I2 代码分割的前提。
- **iPad**：竖屏用底部三个 tab；横屏用左侧窄栏，只放三个图标。
- 隐藏"高级模式"：我的→设置 里打开"显示全部练习入口"，给想自由刷题的用户（自由练习不计 3★）。
- **验收**：单测"L1.3 达到 1★ → paraphrase 入口出现"；"从三星按钮进入的练习 URL 带 `lessonId`"。

### C8 导览和阶段编号统一
**现状证据**（已知全部位置，改完后由 L-STAGE 守住）：
- `scripts/v5_data/stage0_and_cat.py:109/135/147/152`：写着"第四阶因果链""第五阶模考""前四阶"等 V5 说法；
- `StageZeroAndCatModal.tsx:244/248`："五阶通关"；`:29-34` 写死的阶段映射，其中 `:32` 写第四阶是"听力进阶选择/配对"，但实际没有这些题型（D2）；
- `LessonPlayerView.tsx:1106`："← 五阶地图"；
- `BookmarkVaultView.tsx:37-39, 181, 231, 303`："36 课""按五阶课程树看""36 节五阶互动课"；
- `BookmarkDrawerModal.tsx:31`；
- `db.ts:962`：导出资料单标题含"五阶"；
- `vite.config.ts:31`：PWA manifest 描述含"五阶"。

**改法**：
1. 把 `stage0_and_cat.py` 迁到 `scripts/v6_data/placement_and_guide.py`，所有阶段名称从 `STAGE_META_V6` 动态拼出，不再手写"第 N 阶"。
2. 前端的阶段名称和课数一律从 `manifest.stages` 读，删掉 `StageZeroAndCatModal.tsx:29-34` 的写死映射。
3. 全局把"五阶"改成"六阶"或"课程"，"36 课"改为从 manifest 计算的课数。
4. A2 的 L-STAGE 规则扫描 packs、`web/src/**`、`web/vite.config.ts`。

---

## 6. M3 数据可靠

### F1 内容迁移改成按版本号触发
**现状证据**：
- `db.ts:557-559`：`listenCount < 1200` 才重新导入；
- `:524-525`：`rCount >= 2500` 就直接返回；
- 勘误同步只处理听力卡片（`:456-481`）；
- `profile.importedPacks` 是**数组**（`:495-501`）；`streamReadingVocabIfNeeded`（`:523-543`）**不往 `importedPacks` 写任何记录**。

**改法**：
1. `bootstrapStarterPackIfNeeded`：读 `profile.importedPacks.find(p => p.packId === packId)?.version`，和 `manifest.contentVersions` 对比，不一致就重新拉取并 `upsertCorpusPack`。`bulkPut` 是覆盖写，不会动用户进度。
2. `streamReadingVocabIfNeeded` 用同样的方法，并且**补上**导入完成后往 `importedPacks` 写一条 `{packId: 'reading_vocab_core', packName, version, importedAt}`。`packName` 是 `types/pack.ts:324` 的必填字段，不能漏。现有事务只锁了 `[db.chapterMeta, db.readingVocabItems]`（`db.ts:533`），要么把 `db.profile` 加进事务范围，要么在事务成功提交后单独写 profile；两种都要保证"词条写入失败就不写版本记录"。没有这条记录时（例如首次安装，或上次导入中途失败），视为版本不一致，重新拉取一次。
3. 勘误同步扩展到**所有卡片类型**：
   - 课程词汇卡（`card:${vocabDrill.itemId}`）：从 stage 包里找到对应的词，更新 `snapshot`；
   - 搭配卡：从 `collocations` 里找；
   - 只改 `snapshot`，**绝不动** FSRS 的调度字段（`due`、`stability` 等）。
4. 第 1~6 阶课程包按需加载、由 Service Worker 预缓存，部署时 Workbox 按文件 revision 自动更新；但内存缓存 `cachedStagePacksV6` 在版本变化时要清空。
5. 检测到勘误时，toast 提示"题库已更新 N 处修正"。
- **验收**：fake-indexeddb 测试——先导入 v1 包，再导入只改了一个词释义的 v2 包（题目数量不变），断言释义已更新、FSRS 字段不变；另测"`importedPacks` 中没有 reading_vocab 记录的老库 → 触发一次重新导入并补记录"。

### F2 白屏自愈脚本
**现状证据**：`index.html:77-81`，3.8 秒没就绪就注销 SW、清空**所有**缓存（包括音频缓存 `ielts-cors-audio-v1`）。

**改法**：
1. 超时改为 12 秒。
2. **离线（`navigator.onLine === false`）时绝不清缓存**，只显示"重试"按钮。
3. 在线时先 `fetch('./index.html', {cache: 'no-store'})` 确认网络真的可用，再执行自愈。
4. 自愈只注销 SW，并删除 `workbox-precache-*` 开头的缓存。**保留**音频缓存和用户相关缓存。
5. `__IELTS_PILOT_READY__` 改为在 `App` 第一次 `useEffect` 时设置，而不是在模块加载时（`main.tsx:6`），这样才能检测出 App 渲染崩溃。
6. 加 React `ErrorBoundary`：显示错误信息，提供"导出备份""重新加载""清除缓存（高级）"三个按钮。
- **验收**：Chrome DevTools 选 Offline + 慢 3G 冷启动，缓存不被删；人为让 `App` 抛异常，看到 ErrorBoundary 而不是白屏。

### F3 备份完整性与 Zod 校验
**现状证据**：`exportPureProgressSnapshot`（`db.ts:641-656`）不包含 `speakingSessions`；导入只用 `extractAndRepairJson` 修脏 JSON，没有 schema 校验（`:681-684`）。

**改法**：
1. 新建 `db/backupSchema.ts`，定义 `ProgressSnapshotV7Schema`（Zod），逐表校验。只接受 V7 格式（`schemaVersion: 7`）；旧版本的同步码和备份文件直接提示"该备份来自旧版本，V7 不再支持"，不写 `upgradeSnapshot` 转换。
2. 两种备份格式：
   - **同步码**（剪贴板）：不含录音，保持体积小；
   - **完整备份文件**：`ielts-pilot-backup-YYYYMMDD.json`，录音 Blob 转 base64，用 `navigator.share({files})` 在 iPad 上存进"文件"App，或者走下载。导入用 `<input type=file>`。
3. **大文件保护**（iPad Safari 内存有限：100 段 × 1MB 录音 base64 后约 133MB 字符串，可能直接崩溃）：
   - 导出前估算体积，超过上限（初始值 50MB，需真机调整）时，让用户选择导出哪些录音（默认只导出钉住的和最近的），或者分成多个文件；
   - 逐段编码、分段写入，避免一次性拼接巨大字符串。
4. **录音格式兼容**：`SpeakingView.tsx:177-181` 优先录 `audio/webm;codecs=opus`。在电脑 Chrome 上录的 webm，到旧版 iPad Safari 上可能放不了。备份里记录 `mimeType`；导入时用 `canPlayType` 检查，不能播放的提示"该录音在本设备上无法播放"，但仍然保存。
5. 导入前先预览："将恢复 N 张卡、M 课进度、K 段录音"，用户确认后再写入。
6. 合并策略：同一主键按 `updatedAt` 或 `clientTs` 取较新的一条；`fsrsCards` 按 `last_review` 取较新的。
7. 导入事务包含 `speakingTakes`（E4）和 `lessonAttempts`（B5）。
8. 只有 schema 校验失败时才尝试 `jsonrepair`；修完还要再过一次 schema。
- **验收**：vitest 往返测试（导出→清库→导入→深比较）；构造 10 种损坏输入（少字段、类型错误、截断），都给出明确报错，不写入半截数据；超上限时出现录音选择界面。

### F4 iOS 存储隔离
- 安装横幅里的说明保留。在 Safari 标签页中检测到"有进度且不是 standalone 模式"时，主动推荐用"完整备份文件"迁移，因为同步码不含录音。
- 进入 standalone 后首次启动，如果库为空，引导用户"从文件恢复"。
- 每 7 天提醒一次"导出备份"（我的→备份里可以关掉）。

---

## 7. M4 内容修订（以数据生产为主，每一项都要过 A2 校验）

### D1 难度坡度
**现状**：微阅读六个阶段都在 48~76 词；第 2 阶已经在讲倒装；副标题写"40 词"，实际只有 22~27 词。

**目标**（写进 L-WC 规则）：

| 阶 | 微阅读词数中位数 | 句长 | 新语法点 |
|---|---|---|---|
| 1 | 50~70 | 8~14 词 | 五种基本句型、介词短语 |
| 2 | 80~110 | 15~25 词 | 定从、名从、状从、非谓语；**倒装移到第 3 阶** |
| 3 | 150~220，另加每 4 课一篇 700~900 词长文（D8） | 20~35 词 | 倒装、强调、插入语 |
| 4 | 听力原文 150~300 词 | — | — |
| 5 | 范文段落 120~180 词 | — | — |
| 6 | 全篇 800~900 词 | — | — |

- 第 2 阶副标题按实际数据生成，例如"剥开 20~30 词复合句"；或者补一批真正 35~40 词的句子放在第 2 阶末尾。
- 百句库按句长、从句层数排序，标出所属阶段。

### D2 第 4 阶补题型 + 双人对话音源
**现状**：L4.1~L4.8 的标题承诺了地图、流程图/表格、单选、多选/配对、多人讨论，但题型里一道都没有。

**新增 4 种题型**（`types/curriculum.ts` 的 discriminated union、`validate_drill`、组件三处一起加）：
```ts
z.object({ kind: z.literal('map_labelling'),
  audioScript: z.array(z.object({ speaker: z.enum(['A','B','C']), text: z.string() })),
  grid: z.object({ cols: z.number(), rows: z.number(),
    landmarks: z.array(z.object({ label: z.string(), x: z.number(), y: z.number() })) }),
  slots: z.array(z.object({ letter: z.string(), x: z.number(), y: z.number() })),
  questions: z.array(z.object({ place: z.string(), answerLetter: z.string() })) }),
z.object({ kind: z.literal('mcq_single'), audioScript: …, questions: [{prompt, options, correctIndex, explanation}] }),
z.object({ kind: z.literal('mcq_multi'),  audioScript: …, prompt, options: z.array(z.string()).min(5), correctIndices: z.array(z.number()).min(2), choose: z.number() }),
z.object({ kind: z.literal('matching'),   audioScript: …, items: z.array(z.string()), options: z.array(z.string()), answer: z.array(z.number()) }),
```
- 所有新题型遵守 B3 的"首答锁定 → 答错不揭晓"流程，选项运行时打乱（B2），并纳入 L-LEN/L-POS 扫描。
- **地图**：用 SVG 网格自己绘制（地标是文字方块），不使用任何剑桥原图。
- **多人对话音源**：`audioScript` 按说话人分段，A 用 `en-GB`，B 用 `en-AU`（复用 `playPronunciation` 的 `accent` 参数，百度 `lan=uk/en` 两种音色）；系统语音兜底时按 `speechSynthesis.getVoices()` 给不同说话人分配不同声音。按段播放，段间停 300ms。
- **工作量**：每课至少 2 道和标题一致的题。L4.1 地图 ×2，L4.2 流程图/表格填空（用 D3 题型）×2，L4.4 单选 ×2，L4.5 多选 + 配对，L4.6 三人讨论单选，L4.8 综合。
- **验收**：L-KIND 通过；iPad 上地图点选的触控目标 ≥ 44pt。

### D3 填空题改成输入原词
**现状**：L3.3 等课的 Summary 填空写着 ONE WORD ONLY，却做成了四选一，还附提示。

**新题型**：
```ts
z.object({ kind: z.literal('gap_completion'),
  variant: z.enum(['summary','sentence','note','table','flowchart']),
  source: z.enum(['reading','listening']),
  passage: z.string().optional(), audioScript: … .optional(),
  wordLimit: z.enum(['ONE WORD ONLY','NO MORE THAN TWO WORDS','ONE WORD AND/OR A NUMBER','NO MORE THAN THREE WORDS']),
  template: z.string(),  // 含 [0] [1]
  answers: z.array(z.array(z.string())) })  // 每空可接受多个答案
```
- **判分**：先检查字数（超限直接判错，并提示"超字数在考试中零分"），再用 `isAnswerAccepted` 比对拼写。
- L-ANS：阅读类答案必须原样出现在 `passage` 里。
- 现有"假填空"题全部迁过来，删掉提示。

### D4 TFNG 重做
- 每一阶 TRUE/FALSE/NG 比例控制在 25%~42%（L-TFNG）。
- 原文从单句改成 3~5 句（60~120 词），陈述句需要先定位。
- 交互按 B3：用户先自己选证据句，选对后才判断；系统不再替用户高亮。
- 第 3 阶新增"一篇多题"TFNG：扩展 `multi_question_passage`，加入 `qType: 'tfng'`，每篇 5~7 题。
- NG 覆盖 4 种典型陷阱：比较级、频率或绝对词、因果、范围扩大。
- `step1Hint` 只给定位线索（B2）；`explanation` 必须引用原文证据句。

### D5 内容勘误清单

| 位置 | 问题 | 改正 |
|---|---|---|
| 词汇 `alternative` 的 `morphemeTip` | 拆成 alter + native，是民间词源 | 改为：来自拉丁语 *alternus*（"轮流的、另一个的"，与 *alter* "另一个"同源）+ 形容词后缀 *-ative*，与 native 无关 |
| 百句 S084 `Little did …` | 把 "Little did" 整体标成 modifier | `Little` 是前置的否定状语，标 modifier；`did` 是助动词，标 verb，和 `suspect` 一起组成谓语 |
| `cefrNote`（manifest 学时账本） | "B1 = 4.5 分、B2 = 6.5 分" | 改为"B1 ≈ 4.0~5.0，B2 ≈ 5.5~6.5"，注明是通行口径、仅供参考 |
| 学时数字（四套互相矛盾，见下表） | 手写、互不一致 | 全部由构建脚本从课程数据**计算**，前端从 manifest 读取，L-LEDGER 守住 |
| `stage_5.recommendedPeriod` | 写"~6.5h"，但 `coreHours = 7` | 由构建脚本从 `coreHours` 生成 |
| 同义替换：compelling | 释义和例句对不上 | 重写例句，确保用的是同一个义项 |
| 同义替换：drop-in session | 分类标错 | 按实际改写方式重新归类（固定搭配 / 释义解释） |
| 同义替换：quadruple、on a daily basis → every single day | 被标成"词性转换" | 改成"数量表达改写"和"短语改写" |
| 同义替换库整体 | 近一半是词典释义式配对 | 见下文 |
| 口语卡第 1 张"深夜排查线上故障" | 程序员题材 | 替换（E6） |

**学时数字的四个来源**（统一后只保留一个计算来源）：

| 来源 | 当前数值 |
|---|---|
| `studyHoursLedger.deliberatePracticeHours` | 100h |
| 60 课 `practiceMinutes` 合计 | 93.25h |
| 6 个阶段卡片 `practiceHours` 合计（18+28+28+20+28+28） | 150h |
| `CurriculumMapView.tsx:253` 写死的文案 | "正课31h+实操149h" |

**同义替换库的整体整改**（与 I4 的"538/179"改名同步进行）：
- 每一对都补上 `contextExample`，格式为"原文句 ⇄ 题干句"；
- 分类只用：词性转换、上下义、反义否定、语态句式、释义解释、数量表达；
- 目标 ≥ 70% 为语境改写。词典释义式的配对降级到"词汇卡"，不再放进同义替换模块。
- 人工抽检：49 道 `paraphrase_reflex`、21 道 `causal_chain_builder`，以及 4480 词库中按 5% 随机抽取的词。结果写成 `docs/content_audit_v7.md`。

### D6 干扰项写作规范（写进 `docs/content_style_guide.md`，并由 A2 校验）
1. 四个选项的长度差在 ±20% 以内，语法形式一致（都是名词短语，或都是完整句）。
2. 每个干扰项都要对应一种真实的错误来源：原词重现但意思不对、偷换范围、因果倒置、只对一半、常识正确但文中没提到。
3. 不出现"以上都对""以上都不对"。
4. 不用绝对词（always、never）作为"一眼就能排除"的线索；如果用，正确项里也要出现绝对词。
5. 正确项位置由运行时打乱（B2），静态数据里也要分布均匀（L-POS）。

### D7 补回 Earthworm 的核心：大量重复 + 不能偷看
- 连词成句做对之后，本课末尾再用**键盘盲敲**复现一次（不显示语块，只给中文）。
- 课内已做对的句子，自动生成 FSRS 卡片，卡片类型新增 `sentence_build`。复习时整句盲敲，不允许翻面（B8）。
- "听示范"的限制见 B3、B7。

### D8 长篇阅读耐力训练
- 第 3 阶每 4 课插一次，第 6 阶每课都有：700~900 词的原创学术文章，13~14 题（混合 TFNG、填空、标题配对、单选），限时 20 分钟。
- 新增标题配对题型 `matching_headings`（复用 D2 `matching` 的组件）。
- 计时器在进入时启动；可以暂停，但暂停会被记录；交卷后给出每种题型的正确率，结果写进 `itemProgress` 和错误账本。
- 所有文章必须原创（I4），文末标注"原创练习材料"。

---

## 8. M5 写作与口语产出

### E1 写作段落产出练习
**新题型**：
```ts
z.object({ kind: z.literal('paragraph_writing'),
  taskType: z.enum(['task1_overview','task1_detail','task2_intro','task2_body','task2_conclusion']),
  prompt: z.string(), chartSpec: z.any().optional(),  // 小作文用 SVG 绘制简单图表的数据，原创
  mustUse: z.array(z.string()),       // 本课目标词伙和句型
  minWords: z.number(), maxWords: z.number(),
  modelParagraph: z.string(), checklist: z.array(z.string()) })
```
- L5.1~L5.12 每课至少 1 道，放在 Step 4 最后一道。第 6 阶要求完整的 Task 1（150 词 / 20 分钟）和 Task 2（250 词 / 40 分钟）。
- **本地自检**（纯前端，不需要网络，新建 `engine/writingCheck.ts`）：
  - 字数是否在区间内；
  - 是否用到 `mustUse` 里的词伙；
  - 连接词的数量和种类（内置约 60 个连接词词表）；
  - 重复用词：同一实词出现 ≥ 4 次时提示；
  - 句长方差：所有句子都 < 10 词时，提示"尝试复合句"；
  - 常见低级错误（正则）：句首小写、`i` 小写、`a + 元音开头`、连续两个同样的词。
  - 自检通过即算 solved。**AI 批改是可选项，不影响星级。**
- 写完后才显示 `modelParagraph` 供对比。
- 草稿存进 `writingDrafts`，带上 `lessonId` 和 `taskType`，供 3★ 判定（B5）和 C4 轮换使用。

### E2 写作 AI 中继改造
**现状证据**：`aiCoach.ts:177-191` 的示例 JSON 写死了 `overallBand: '6.5'` 和 `gra: '6.0'`；提示词里没有评分细则。

**改法**：
1. 示例 JSON 只写字段说明和格式，**不写具体分数**，例如 `"overallBand": "<0-9，步长 0.5>"`。
2. 提示词附上四项评分标准（TR/TA、CC、LR、GRA）要点，**用自己的话转述**，不整段照搬官方 band descriptors；可以附官方公开页面链接。
3. 要求模型对每一项给出 `evidence`：从考生原文引用 1~2 句作为依据。
4. 界面固定显示"AI 分数仅供参考，误差可能达到 ±1 分"。
5. 接入主线：E1 每道题的提交页都有"复制批改指令"按钮，流程和现有 `WritingView.tsx:177-219` 一样（复制 → 发给豆包/Kimi/DeepSeek 网页版 → 粘贴回复）。解析结果存进草稿。
6. `AiEssayReviewSchema` 增加 `evidence` 字段，分数限制在 0~9、步长 0.5。

### E3 口语 AI 中继
- **转写**：优先用 `webkitSpeechRecognition`（需要在 iPad Safari 国内网络下实测，见第 13 节）；用不了就让用户手动输入或粘贴（例如 iOS 键盘自带的听写）。
- 提示词分析流利度（停顿词、重复）、词汇和语法，明确说明"无法根据文字评估发音"，不给 Pronunciation 打分。
- 和写作共用 `parseDirtyJsonWithSchema`，新增 `AiSpeakingReviewSchema`。

### E4 录音历史版本
**新表（schema `version(4)`，见第 10 节）**：
```ts
speakingTakes: 'takeId, topicId, slotKey, lessonId, recordedAt'
// { takeId, topicId | lessonDrillKey, slotKey, lessonId?, blob, mimeType, durationSec, recordedAt, pinned?: boolean, transcript?: string }
```
- **不迁移**：新库直接用 `speakingTakes` 存录音，删除 `speakingSessions` 里的录音段存储（会话元数据如需保留，只存关键词和时间，不存 blob）。
- 每个话题每个槽位保留最近 5 条，外加用户钉住的条目。第一次录音自动钉住，作为"起点"对比。
- **界面**："第一次 vs 最近一次"两个播放器并排；显示时长变化；有转写时显示词数变化。
- 课内跟读录音也写入 `speakingTakes`，`topicId = lessonId#drillIdx`，修复"不落库"。
- **修复竞态**：`SpeakingView.tsx:125-134` 每输入一个关键词就 `put` 一次整个 session（带着组件状态里的 `segments`），如果录音保存的同时在打字，可能用旧状态覆盖刚存的录音。改成 `update` 只写 `keywords`；录音改存 `speakingTakes` 后，session 记录里不再保存录音。
- 用 `navigator.storage.estimate()` 检查配额：剩余 < 50MB 时提示清理。

### E5 录音自动停止
- **现状（已确认）**：`SpeakingView.tsx:93-99` 只有一个每 400ms 刷新 `recSeconds` 的 interval，没有任何到时停止逻辑；`:503` 只是显示 `{recSeconds}s / {slot.maxSec}s`。
- **SpeakingView**：在该 interval 里，`recSeconds >= slot.maxSec` 时调用 `stopSlotRecording()`；最后 10 秒计时文字变色提示。
- **课内跟读**：按钮写"录 N 秒"，N 由句子长度估算（不再写死 15 秒），显示倒计时，到时自动 `stop()`。
- **验收**：单测或组件测试用假时钟，断言到 `maxSec` 时 `stop` 被调用。

### E6 口语题卡扩充
- **数据位置**：`scripts/corpus_data/speaking_data.py`（属于 starter 包，由 `build_starter_pack.py` 生成，**不在** `v6_data`）。改完后 starter 的 `version` 哈希会变化；V7 发布后再修改时，F1 会把新题卡推送到已安装的设备。
- 从 8 张扩充到 ≥ 30 张：
  - Part 1：≥ 12 个常见话题（家乡、工作或学习、住所、爱好、天气、交通、食物等）；
  - Part 2：≥ 12 张，覆盖人物、地点、物品、事件、经历五类；
  - 每张 Part 2 题卡配 2 道 Part 3 追问。
- 删除"深夜排查线上故障"，题材面向普通成年人。
- 全部原创，不使用当季真题原文。

### E7 BYOK 默认厂商与 Key 存储
**现状证据**：`aiCoach.ts:51, 62-67` 默认厂商是 `gemini`。

**改法**：
1. 没有配置时，默认模式是**网页中继**（免 Key），BYOK 只作为"高级"选项。
2. BYOK 预设列表按以下顺序：
   1. 有免费额度、且浏览器直连 CORS 实测通过的国内厂商（候选：硅基流动 SiliconFlow 的免费模型、智谱 GLM-4-Flash、Kimi/Moonshot）；
   2. DeepSeek，标注"付费，便宜"；
   3. 自定义（例如本地 Ollama）；
   4. Gemini 和 OpenRouter 放最后，标注"需要境外网络"。
   - **每个厂商的 CORS 和免费额度现状都要实测**（见第 13 节）。CORS 不通过的厂商从预设里移除，不能自建代理（会产生服务器成本）。
3. **Key 存储**：继续用 `localStorage`（不进入备份，这一点已经做到），另外提供可选的"用口令加密"：WebCrypto PBKDF2 派生密钥，AES-GCM 加密，口令只保存在当前会话内存里。设置页显示风险说明。
4. 历史 BYOK 配置不做兼容（新库从空开始，`localStorage` 里旧的 Key 和厂商配置也在首次启动 V7 时清除，避免旧 Key 残留在浏览器里）。

---

## 9. M6 平台与工程

### G1 允许缩放
- `index.html:6` 改为 `width=device-width, initial-scale=1, viewport-fit=cover`。
- 防止双击缩放：全局 CSS 加 `button, [role=button] { touch-action: manipulation; }`。
- 所有输入框 `font-size >= 16px`，避免 iOS 聚焦时自动放大。

### G2 图标
- 新增 `public/icons/apple-touch-icon-180.png`、`icon-192.png`、`icon-512.png`、`icon-maskable-512.png`（一次性从 SVG 导出后提交，不增加构建依赖）。
- `index.html:12` 改为 `<link rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon-180.png">`。
- `vite.config.ts:38-45` 的 manifest icons 补 PNG 条目，`any` 和 `maskable` 拆成两条。

### G3 安装横幅的关闭状态
- `IpadInstallBanner.tsx:17` 的 `dismissed` 改为读写 `localStorage('ielts_install_banner_snooze_until')`，关闭后 14 天内不再显示。

### G4 iPad 触控与软键盘
- 阅读拖选改用 Pointer Events 并加 `touch-action: none`，避免和页面滚动冲突；另外提供"点首词 → 点尾词"的两次点击模式（TFNG 选证据句也用它，见 B3/D4）。
- 软键盘遮挡：监听 `visualViewport` 的 resize，输入框聚焦时 `scrollIntoView({block: 'center'})`。
- `AntiCheatKeyboard` 的按键 ≥ 44pt；横屏和竖屏都要测试。

### G5 音频运行时缓存
**现状**：
- 单词发音第一级是有道 `dict.youdao.com/dictvoice`；句子朗读第一级是**百度** `fanyi.baidu.com/gettts`（`audioEngine.ts:148, 162`）；
- 在线播放用的是不带 `crossorigin` 的 `<audio>`（`:207`），拿到的是 opaque 响应；
- `vite.config.ts:67-82` 只缓存 `audio.204514.xyz`，而且没有加 `RangeRequestsPlugin`。

**问题**：Safari 播放媒体时会发 Range 请求，Service Worker 返回的 opaque 响应或整段 200 响应无法满足 Range，常见结果是"缓存了也放不出来"。所以不能简单地把有道/百度加进缓存规则。

**改法**：
1. **只缓存支持 CORS 的来源**：同源 `/api/tts`（`functions/api/tts.js:5-9` 返回 `Access-Control-Allow-Origin`）和 R2 音频 `audio.204514.xyz`。策略 `CacheFirst`，`/api/tts` 设 `maxEntries: 1500`、有效期 90 天，`purgeOnQuotaError: true`。
2. 这两条规则都加 `RangeRequestsPlugin`（`workbox-range-requests`）；或者改为 `fetch → blob → objectURL` 播放，绕开 Range 问题。两种方案选一种，以 iPad 真机离线播放结果为准。
3. **有道和百度的 opaque 响应不缓存。**
4. 进一步（可选，零成本）：构建脚本给课程和听写里的固定句子预生成 MP3，放到 R2 免费额度（现有 `audio.204514.xyz`），由 `audioUrl` 字段直接引用。离线也有较好的音质，不退化到系统语音。
- **验收**：iPad 真机上先在线播放一批句子，再开飞行模式，同一批句子能播放（第 13 节）。

### H1 镜像站 TTS 独立化
**现状证据**：`audioEngine.ts:140-146`，只要不是主站或 `*.pages.dev`，就请求 `https://ielts.204514.xyz/api/tts`。

**改法**：
1. 把写死的地址改成构建时变量：`VITE_TTS_ENDPOINTS="./api/tts,https://tts2.204514.xyz/api/tts"`，主站和镜像站分别配置。
2. **不依赖 `*.pages.dev`**。第二个端点绑定到同一个 Cloudflare Pages 或 Worker 项目的**另一个自定义子域名**。注意：两个子域名共用同一个项目的免费额度，必须配合 H3。
3. **熔断**：某端点连续失败 2 次，本次会话跳过它 10 分钟。
4. 播放链路：
   - 单词：有道 → 百度 → 自有 TTS 端点 → 系统语音；
   - 句子和短语：百度 → 自有 TTS 端点 → 系统语音。
   - 和现状一致，单词仍保留回退到百度这一级；每一级失败都计入 H2 的 `healthy` 状态。
5. GitHub Pages 上没有 Functions，镜像站自身没有 `./api/tts`，靠第 4 步的链路兜底。

### H2 第三方语音接口的风险
- 新建 `engine/ttsProviders.ts`，把有道、百度、自有端点、系统语音抽象成 provider 列表，每个都有 `healthy` 状态（配合 H1 熔断）。
- 设置页增加"音源"选项：自动 / 仅系统语音（完全离线、不依赖任何第三方）。
- "关于"页面如实说明：使用了第三方公开发音接口，接口可能变化。

### H3 自有 TTS 端点防滥用
**现状**：`web/functions/api/tts.js` 对任何来源都返回 `Access-Control-Allow-Origin: *`，没有限速；上游是 Google `translate_tts`（client=gtx）和百度。别人可以把它当免费 TTS 代理用，耗尽 Cloudflare 免费额度后主站就没声音了。

**改法**：
1. 检查 `Origin` / `Referer` 白名单：主站、镜像站、`localhost`。不在白名单的请求返回 403。
2. `Access-Control-Allow-Origin` 改为回显白名单内的 Origin（G5 依赖同源/白名单 CORS，不受影响）。
3. 用已有的 `caches.default` 缓存同一文本的结果，减少上游请求。
4. 加简单限速（例如按 IP 每分钟上限，用免费能力实现，不引入付费服务）。
- **验收**：用 curl 带非白名单 Origin 请求返回 403；白名单 Origin 正常；同一文本第二次请求命中缓存。

### I1 拆分单体组件
**目标结构**：
```
src/features/lesson/
  LessonPlayer.tsx            // 只负责步骤编排、门控（B4）和结算（B5）
  steps/Step1Slides.tsx  Step2Syllables.tsx  Step3MicroReading.tsx  Step4Drills.tsx
  drills/registry.ts          // kind → 组件 的映射
  drills/SvoSpotterDrill.tsx  ListeningClozeDrill.tsx  TfngDrill.tsx  CausalChainDrill.tsx
        ShadowDrill.tsx  ParaphraseDrill.tsx  DictationDrill.tsx  MultiQuestionDrill.tsx
        SentenceBuilderDrill.tsx  MapLabellingDrill.tsx  McqDrill.tsx  MatchingDrill.tsx
        GapCompletionDrill.tsx  ParagraphWritingDrill.tsx
  grading.ts                  // 所有判分用纯函数实现，配 100% 分支覆盖的单测
  useLessonAttempt.ts         // 尝试状态、重练队列、落库
src/app/ (App.tsx 拆成 Router.tsx、Shell.tsx、useBoot.ts、usePlan.ts)
```
- 每个题型组件接口统一为 `DrillProps<K> = { drill: Extract<ScaffoldedDrill, {kind: K}>; onResult: (r: DrillResult) => void }`。
- **先拆分并保证行为不变，再在拆好的结构上做 B3**。也可以和 B3 同时做，但每种题型单独提交。
- 目标：任何单个组件文件 ≤ 400 行。

### I2 代码分割
**现状证据**：`vite.config.ts:11-20` 故意打成单包，注释说是为了避免"chunk 版本错位"；`vite.config.ts:52-54` 是 `skipWaiting: true` + `cleanupOutdatedCaches`，新 SW 一激活就删掉旧预缓存。

**改法**：
1. 每个路由用 `React.lazy` 加载（C7 的 hash 路由）：课程、今天、我的，以及阅读、听力、写作、口语、FSRS、百句、同义替换各自成一个 chunk。
2. **版本错位**：在 `skipWaiting` 模式下，旧页面加载旧 chunk 时文件已被删除，必然失败。处理办法：
   - 推荐改为 `registerType: 'prompt'`（去掉 `skipWaiting`），在"我的"或顶部提示"新版本可用，点击刷新"，用户确认后再激活；
   - 同时监听 `window.addEventListener('vite:preloadError', …)`：chunk 加载失败时自动刷新一次（用 sessionStorage 标记，防止无限循环），作为兜底。
3. 保留 `entryFileNames` 的版本前缀，改成 `v7`。
4. **预算**：首屏 JS ≤ 250KB（未压缩），gzip ≤ 90KB；单个 chunk ≤ 200KB。CI 里用脚本检查 `dist/assets/*.js` 的大小。
5. 检查 `lucide-react` 是否按需引入（只能具名导入，不能整包导入）。

### I3 清理遗留脚本
- 删除 `scripts/build_v5_curriculum.py`、`scripts/v5_data/lessons_stage1_2.py`、`lessons_stage3.py`、`lessons_stage4_5.py`、`__init__.py`。
- `stage0_and_cat.py` 迁到 `v6_data/placement_and_guide.py`（C8），修改 `manifest_data.py:12` 的 import。
- 删除前先 grep 确认没有其他引用。
- 版本号：`package.json` 的 `version` 从 `3.2.0` 改为 `7.0.0`；manifest 的 `version` 同步。
- `docs/` 下的 V2~V6 计划移到已有的 `docs/v2_archive/` 目录（沿用现有目录，不新建 `docs/archive/`），新写一份 `docs/ARCHITECTURE.md`，说明数据流：Python 构建 → packs → Dexie → 视图。

### I4 LICENSE、上游许可证与内容来源
- 仓库根目录新增：
  - `LICENSE`（代码，MIT）；
  - `LICENSE-CONTENT`（`web/public/packs/**` 和 `scripts/**_data`，建议 CC BY-NC-SA 4.0 或 CC BY-SA 4.0，由用户决定）；
  - `THIRD_PARTY_NOTICES.md`。
- **上游许可证核对**（来自网络检索，**开发 agent 必须打开仓库页面再确认一次**）：

| 上游 | 许可证情况 | 处理方式 |
|---|---|---|
| `cuixueshe/earthworm` | AGPL-3.0（项目自己的 `docs/implementation_plan_v6.md:37` 也这么写） | 只借鉴交互形式。grep 检查本仓库没有拷贝它的代码或课程句子（比对独特标识符和句子）。NOTICE 写"受其启发，未使用其代码" |
| `hefengxian/my-ielts` | 检索显示**没有正式许可证**，README 声明"禁止商业用途" | **最大风险点**，见下方"538/179 来源链" |
| `tinyzqh/IELTS_100_Sentence` | 检索显示**没有许可证**（默认保留全部权利） | 百句库 100 句必须原创。和上游逐句比对，相似度高的重写，标签不暗示来源 |
| 刘洪波《剑桥雅思阅读考点词真经》等商业图书 | 商业版权 | 见下方 |
| 剑桥真题和官方评分细则 | 版权受保护 | 不收录原文；评分标准用自己的话转述（E2） |
| 有道、百度、Google TTS 接口 | 服务条款属于灰色地带 | "关于"页面披露，并提供"仅系统语音"选项（H2） |

**"538/179"来源链与改名**：
- "538/179"遍布约 30 处：`App.tsx:61/558/569/578`、`ParaphraseReflexView.tsx`（11 处，包括 `reading_538` / `listening_179` 分类）、`types/curriculum.ts:118, 342, 355`（zod 枚举 `z.enum(['reading_538','listening_179'])`，注释直接写着 "my-ielts Reading 538 / Listening 179"）、`special_banks.py`（12 个单元的 category）、packId `paraphrase_538_179_v6`、`manifest_data.py:43, 55` 的阶段徽章、`BookmarkVaultView.tsx:37-38`、`StageZeroAndCatModal.tsx:31-32`、课程标题 L4.3"听力 179 核心密码"。
- `bookmarkParser.ts:124` 的关键词列表里有"刘洪波"。"538 考点词"是刘洪波商业图书的品牌说法，来源链可能是"商业图书 → my-ielts → 本仓库"。**比对对象不能只有 my-ielts，还要对照该书公开的词表**，判断有没有成批照搬。
- 逐条核查 `paraphrase_bank.json`：和上游原样一致的配对全部换成自己写的。
- **改名**（例如 `reading_core` / `listening_core`，标签改为"同义替换快反"）要同时改：zod 枚举、pack 数据、packId、`ParaphraseReflexView`、`special_banks.py`、阶段徽章、L4.3 标题。V7 是新库，**直接改名即可，不需要旧名映射**；只需保证改名在 V7.0 发布前完成。

**4480 词库的出处**：`scripts/corpus_data/lexical_pool.json`（`build_starter_pack.py:132-133` 读取）没有任何来源记录。补一份出处说明写进 `THIRD_PARTY_NOTICES.md`；如果来自第三方词表，核对其许可证；如果确认是自编的，写明"自编"。

### I5 CI（扩展已有的 deploy.yml）
**现状**：已有 `.github/workflows/deploy.yml`，其中 `npm run build` 已包含 `tsc -b`。不新建 `ci.yml`，在 deploy.yml 里扩展：
1. `npm install` 改为 `npm ci`；
2. 在 starter 和 v6 构建脚本之后、`npm run build` 之前，加入 `npm test`、`python3 scripts/lint_content.py`；
3. `npm run build` 之后加包体积检查（I2 预算）；
4. 任何一步失败都不部署镜像站。

**主站的部署约束**：主站（Cloudflare Pages）走的是 CF 自己的 Git 集成，GitHub Actions 卡不住它。要做到"CI 通过才部署主站"，二选一：
- 关闭 CF 的自动 Git 部署，在 Actions 里用 `wrangler pages deploy`（免费）在全部检查通过后部署；
- 或者在 CF Pages 的构建命令里也跑 `npm test` 和 `lint_content.py`。

---

## 10. 关键数据结构变更汇总（新库 `IeltsPilotDB_V7`，schema `version(1)`）

```ts
// 新库名，从空库开始，不写 upgrade()
class IeltsPilotDB extends Dexie {
  constructor() {
    super('IeltsPilotDB_V7');
    this.version(1).stores({
      // …V6.1 version(3) 中仍然需要的表，直接按最终结构声明…
      speakingTakes: 'takeId, topicId, slotKey, lessonId, recordedAt',
      lessonAttempts: 'attemptId, lessonId, finishedAt',
    });
  }
}
// 启动时：Dexie.delete('IeltsPilotDB_V32')，并清掉 V6 的 localStorage 键（BYOK、横幅状态等）
```
- 下文中出现的 "schema `version(4)`" 一律指这个新库的 `version(1)`。
- 借这次重建，顺手删掉不再使用的表和字段（例如 `speakingSessions` 的录音段、`preferredTrack`），不要为"兼容"保留。
- `LessonProgressRecord` 新增：`stepsDone`、`bestSolvedRatio`、`star3EvidenceAt?`。
- `PersonalizedStudyRoadmap` 新增：`pendingExemptStageIds`、`levels: Record<AssessmentDimension, Level>`；`estimatedBand` 直接替换为新的 5 个枚举值。
- 练习记录（`itemProgress`、`reviewLogs`、`writingDrafts`、`speakingTakes`）新增可选 `lessonId`（B5 归属）；`writingDrafts` 记录 `taskType`（C4）。
- FSRS 卡片类型新增 `sentence_build`（D7）。
- 内容包新增 `version` 字段；manifest 新增 `contentVersions`（A3）。

---

## 11. 每个工作项的测试要求速查

| 工作项 | 必须有的自动化测试 |
|---|---|
| A2 | 当前数据上复现基线数字表 |
| B1 | 第 4 节表格的 7 个场景（含"选最长"蒙特卡洛两项概率、并列弱项、免修小测阈值） |
| B2 | 打乱后 `correctIndex` 映射正确；同一 `attemptId` 下顺序固定，不同 attempt 不同 |
| B3 | 每种题型"答错后提交 → 未解决"、"答错一次 → 不揭晓答案"；"超量提示 → 未解决"；自报每课最多扣 1 题 |
| B4/B5 | 跳步不能结算；0 题完成 → 不产生星级；`evaluateStar3` 各模块各一个正例和一个反例；"5 课同模块，一次无 `lessonId` 的练习 → 0 课达成 3★" |
| B7 | 规范化判题；语块顺序随 attempt 变化；键盘模式 attempts 计数 |
| B8 | 拼错时评分受限；提前练习不改调度字段 |
| B9 | 中断归零；跨学习日边界 |
| C1~C4 | 14 天模拟的覆盖率；错因衰减；三种输出任务轮换；待确认免修时先派验证小测 |
| C7 | 数据驱动的模块解锁 |
| E5 | 到 `maxSec` 自动停止 |
| F1 | 题目数量不变时也能更新释义；FSRS 字段不变；缺失 reading_vocab 记录时重新导入 |
| F3 | 往返测试；10 种损坏输入；超体积上限时的选择流程 |
| E1 | `writingCheck` 每条规则一个正例和一个反例 |
| I2 | 包体积预算 |

---

## 12. 数据策略：V7 全新起步 + 发布后的兼容验证

**V7.0 不做任何历史迁移**（用户已确认目前没有真实用户）。只需要验证下面几项：

| 场景 | 预期 |
|---|---|
| 设备上残留 V6.1 的 `IeltsPilotDB_V32` 和 localStorage | 被删除；V7 从空库启动，进入导览和新版 CAT，没有报错 |
| 导入 V6 及以前的同步码或备份文件 | 明确提示"来自旧版本，不支持"，不崩溃、不写入任何数据 |
| 旧 Service Worker 还在控制页面 | 更新到 V7 后能正常加载（见 G 系列的 SW 更新策略），不会卡在旧包 |

**从 V7.0 发布起，以下用例是每次发版的回归项**（届时开始有真实用户）：

| 场景 | 预期 |
|---|---|
| 有 FSRS 卡片，且题库这次有勘误（题目数量不变） | 释义更新，调度字段不变；toast 提示修正了几处（F1） |
| 首次导入 reading_vocab 中途失败 | 下次启动重新导入并补上 `importedPacks` 记录（F1） |
| V7.x 的备份文件导入到更新版本 | 成功导入（之后改备份格式时必须写 `upgradeSnapshot`） |
| 表结构变更 | 写了 Dexie `upgrade()`，旧版本数据升级后进度不丢 |

---

## 13. iPad 真机验收清单（每次发版前）

- [ ] 主屏 PWA 离线冷启动：不白屏，缓存不被清空（F2）
- [ ] 主屏图标正常显示，不是截图或空白（G2）
- [ ] 双指缩放可用，双击按钮不会放大页面（G1）
- [ ] 安装横幅关闭后，重新打开不再出现（G3）
- [ ] 阅读拖选证据句，以及"两次点击"模式；TFNG 先选证据句再判断（G4、B3）
- [ ] 软键盘不遮挡输入框，竖屏和横屏都测（G4）
- [ ] 外接键盘时，连词成句自动推荐盲敲模式（B7）
- [ ] 跟读倒计时到时自动停止，录音可回放，刷新后仍在；口语模块到 `maxSec` 自动停止（E4/E5）
- [ ] 在线播放一批句子后开飞行模式，同一批句子仍能播放（G5）
- [ ] 第 4 阶地图题的点选和双人对话音色（D2）
- [ ] `webkitSpeechRecognition` 在国内网络下能否转写（E3，用不了就确认手动输入的降级路径正常）
- [ ] BYOK 各预设厂商在浏览器直连时是否通过 CORS（E7）
- [ ] 完整备份文件经 `navigator.share` 存进"文件"App，再从 standalone 模式导入；大量录音时不崩溃（F3/F4）
- [ ] 导入在电脑 Chrome 上录的 webm 录音，能播放或给出明确提示（F3）
- [ ] 镜像站在主站不可用时（hosts 屏蔽主站）仍然有声音（H1）
- [ ] 用"只答对 B1 题"的方式走一遍 CAT，结果不超过第 4 节表格的预期（B1）
- [ ] 发布新版本后，已打开的旧页面出现"新版本可用"提示，切换路由不报 chunk 加载错误（I2）

---

## 14. 风险与取舍

| 风险 | 应对 |
|---|---|
| 门控和真实星级让新用户觉得"太难、被卡住" | 软锁而不是硬锁；复习模式自由切换；预览模式可以看所有课 |
| 内容重写（M4）工作量最大，容易拖期 | 按阶分批发布；A2 校验先合入但设为警告模式，每修完一阶再切到报错模式 |
| 代码分割重新带来 chunk 错位 | `registerType: 'prompt'` + `vite:preloadError` 自动刷新一次；首发后观察一周 |
| 音频缓存在 Safari 上放不出来，或撑爆配额 | 只缓存 CORS 来源 + Range 支持；`purgeOnQuotaError`；真机验证不通过就退回"不缓存，在线播放 + 系统语音兜底" |
| 自有 TTS 被他人滥用，主站没声音 | H3 白名单 + 缓存 + 限速；H1 熔断后兜底系统语音 |
| 浏览器直连 BYOK 厂商被 CORS 拦截 | 网页中继始终是默认路径，BYOK 只是可选项；不自建代理 |
| 新 CAT 阈值过严或过松 | 阈值由蒙特卡洛验收决定；保留重新定级入口 |
| 上游许可证核查后发现大面积照搬的数据 | 先把相关模块下线或改名，再在 V7.x 用原创内容替换；**不带着侵权风险发版** |
| 完整备份在 iPad 上内存溢出 | 体积上限 + 录音选择 + 分段编码 |

---

## 15. 未验证项（集中列表，做到相关工作项时必须先实测或确认）

以下内容在两轮复核中**没有实测**，本文中的相关写法是推断或建议，不能当成事实直接写进代码。

**网络与平台**
1. `*.pages.dev` / `*.workers.dev` 在中国大陆被 DNS 污染的程度（H1 的前提；未在国内网络实测）。
2. Cloudflare 免费套餐下，同一 Pages/Worker 项目绑定第二个自定义子域名的可行性和额度共享方式（H1、H3）。
3. BYOK 各厂商（硅基流动、智谱 GLM-4-Flash、Kimi、DeepSeek）的浏览器直连 CORS 是否放行，免费额度现状（E7）。
4. `webkitSpeechRecognition` 在 iPad Safari + 国内网络下是否可用（E3）。
5. Safari 对 Service Worker 缓存音频的 Range 行为、opaque 响应的配额放大程度（G5 的推断基于通用知识，未在本项目真机复现）。
6. `RangeRequestsPlugin` 和"blob → objectURL"两种方案哪个在 iPad 离线下可用（G5）。
7. 电脑 Chrome 录的 webm/opus 在目标 iPad 系统版本上能否播放（F3）。
8. iPad Safari 能承受的完整备份体积上限；本文 50MB 是初始值（F3）。
9. `/api/tts` 是否已被第三方滥用（H3 是风险预防，没有看到实际滥用记录）。

**算法与数据**
10. 新 CAT 在"一直选最长"策略下单维度判到 ≥ B2 的概率：旧条件 `ok >= bad` 估算约 15%，是手算估计，未模拟；新阈值（`ok > bad`、B2+ 至少 2 题）是否满足 ≤10% / ≤3%，必须用蒙特卡洛确认（B1）。
11. `highlightedLessonIds` 的"维度 → 模块"映射、"待确认免修期间先派验证小测"的流程，是本文提出的方案，未经用户确认（B1、C1）。
12. quickCheck 162/180 的统计口径：复核确认数字一致，但评审原文是否也用"唯一最长"未核对。评审中 CAT 21/34、连词成句 90/102 的口径不明，无法复现（见开头基线表）。
13. （已不需要：V7 从新库起步，538/179 改名不涉及旧进度映射。）
14. `SpeakingView.tsx:125-134` 的保存竞态是读代码推断的，未实际复现（E4）。
15. 3★ 重复计数（B5）是按代码逻辑推断的场景，未实际复现。
16. 各里程碑工作量是粗估。

**版权与来源**
17. 上游许可证（earthworm AGPL-3.0、my-ielts 无许可证且禁止商用、IELTS_100_Sentence 无许可证）来自网络检索，需要打开仓库页面再确认（I4）。
18. "538 考点词"来源链（刘洪波商业图书 → my-ielts → 本仓库）是根据命名和 `bookmarkParser.ts:124` 的关键词推断的，未比对实际词表（I4）。
19. `scripts/corpus_data/lexical_pool.json`（4480 词库）的来源完全未知（I4）。

**其他**
20. 全文行号来自复核时的仓库状态，开工前需要 grep 再确认。
21. 评审文件 `ielts_pilot_v61_review.md` 不在仓库里；由用户复制到 `docs/v7/`，找不到时向用户索取。

**本文自己提出、需要用户拍板的设计决定（都只是建议，不是已确认的事实）**
22. H3（自有 TTS 防滥用）放进 V7.0 最小发布集合（第 2 节）。
23. CAT 弱项并列时的三级排序规则：答错数 → 答错过的最低级别 → "不确定"次数（B1）。
24. CAT 认定规则：本级 `ok > bad` **并且**本级及以上累计答对 ≥ 2。这比最初附录里的"或"更严，改用累计计算后不会再误伤全对用户；如果蒙特卡洛显示太严，先放宽成"或"再测。
25. L-LEN 按选项数设阈值，公式为随机水平 + 10 个百分点（第 3 节）。
