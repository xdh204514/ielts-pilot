# 🧭 IELTS Pilot（雅思领航舱）V7.1

零付费服务器依赖、离线优先（Offline-First PWA）、融合可商用开源语言资源与自动化质量保障体系的雅思学习应用（适配 Mac 桌面机考端与 iPadOS 主屏幕全屏端）。

- **主站（Cloudflare Pages）**：https://ielts.204514.xyz/
- **镜像站（GitHub Pages 相对路径自适应）**：https://xdh204514.github.io/ielts-pilot/

---

## 一、核心设计：三入口闭环（今天 · 课程 · 我的）

### 1. 🧭 今天 — 自适应每日执行清单
- **按时长预算自动配餐**：支持 `30 / 60 / 90+` 分钟档位（总时长控制在预算 `±15%` 内），打开即落到今日清单，无需纠结先背词还是先看课。
- **主线与复习自动联动**：
  1. **`ts-fsrs@6.0.1`（FSRS-6）到期记忆卡片硬锁定优先复习**：听力拼写卡与整句组装卡正面强制盲敲防自欺，支持 **3 阶渐进拼写梯度**（Tier 1 提示首尾 → Tier 2 半隐 → Tier 3 全盲拼，拼错自动回退），拼错或首键反应 `> 8s` 自动约束自评档位；
  2. 自动推进下一节未达 `1★` 的六阶主线课（若有待确认的免修阶段，优先派发 5 题免修抽检）；
  3. 自动派发已拿 `2★` 课程对应的课后三星实操任务（自带 `lessonId` 归属，达标自动点亮第 `3★`）；
  4. 基于近 30 天 `exp(-ageDays / 7)` 衰减错因权重与未练优先池（`itemPicker`）派发专项靶向题，并在进入高阶后按「最久未练」自动轮换小作文、大作文与口语。
- **透明推荐理由**：清单每一项均展示具体派发依据（如到期卡数、近期高频错因或关联课节）。

### 2. 🗺️ 课程 — 6 阶 60 课系统带教与渐进靶场
- **Stage 0 入门导览 + 48 题阶梯式摸底定级**：3 分钟看懂雅思四科规则、0.25/0.75 进位机制与算分策略；非补偿阶梯式 CEFR 测评（词汇、句法、听力辨音、阅读逻辑四维独立定级，固定附带「不确定 / 没听清」防瞎猜项，免修需经 80% 正确率抽检确认）。
- **四步互动课（60 课全覆盖）**：
  - **Step 1 原理拆解卡**：带色彩语法角色高亮与随堂快检（运行时按尝试种子打乱选项）；
  - **Step 2 音节与词根拼读**：451 个核心词元音切音节与词源助记，一键入库 FSRS；
  - **Step 3 按阶递进微阅读**：词数中位数严格递进（第一阶 `60` 词 ➔ 第二阶 `95` 词 ➔ 第三阶 `172` 词 ➔ 第四阶听力原文 `187` 词 ➔ 第五阶范文段落 `143` 词 ➔ 第六阶全篇 `832` 词）；
  - **Step 4 多题型高密度微练**：首答锁定，「答错一次不揭晓答案」引导二次思考，未一次做对的题自动进入课末重练队列，做对的连词成句在课末强制键盘盲敲复现并生成 `sentence_build` 记忆卡。
- **诚实三星机制**：必须完整走完四步且一次解决率达标才授予 `1★`（≥ 50%）/ `2★`（≥ 80% 且清空重练队列）；第 `3★` 仅在完成归属本课的专项实操达标后点亮。支持软锁切换与任意课预览模式。

### 3. 👤 我的 — 档案、词库、资料夹、备份与个性化
- **真实练习打卡与四维剖面**：凌晨 `04:00` 换日，仅实际完成做题/复习才计入连续打卡天数与 28 天热力图；随时重测定级或录入模考错题回流。
- **外部学习资料夹**：一键粘贴 B 站、抖音、小红书、公众号或网页分享口令，本地自动清洗链接并推荐挂载到对应阶段或具体单课，上课页内随手调阅。
- **双格式可靠备份（`IeltsPilotDB_V7`）**：
  - **轻量同步码**：剪贴板跨设备快速同步学习进度；
  - **完整备份文件（`.json`）**：包含口语录音 Base64 数据，经 Zod 逐表校验、按时间戳智能合并（FSRS-6 完整向后兼容旧版卡片与备份字段），内置 50MB 内存保护与录音选择器，支持 iPad Safari `navigator.share` 存入系统「文件」App 跨沙箱恢复。
- **外观、离线音源与开源致谢**：支持 **`☀️ 白天` / `🌙 黑夜` / `🖥️ 跟随系统`** 三档零闪屏主题切换；支持优先播放预生成 Kokoro MP3 sprite 或 **「仅系统离线语音」**；内置内容许可（CC BY-SA 4.0）、数据溯源与合成语音披露说明。

---

## 二、开源融合词库、离线音频与四科实战规模（V7.1）

全部词库、题库与音频均严格带有 `source` 溯源与许可证白名单校验，**零商业教材抄录、零 GPL/AGPL 代码或数据引入、线上零第三方运行时依赖**（完整清单见 [`ATTRIBUTION.md`](./ATTRIBUTION.md) 与 [`docs/v7/provenance_report.md`](./docs/v7/provenance_report.md)）：

| 模块 | 内置规模 | 开源来源与核心机制 |
|---|---|---|
| **统一词库** | **3,768** 词/词伙 | **听力拼写词**（10 大雅思场景 × 11 项易错拼写规则覆盖，带微语境 + 3 阶拼写梯度）<br>**阅读学术词 `2,953` 词**（28 单元，源自 `NGSL 1.01` + `NAWL 1.0` + `CEFR-J 1.5` + `ipa-dict en_UK` + `ECDICT` 频次/词性元数据 + 原创释义，标注 `522` 个 `ieltsFocus` 课内高频学术词）<br>**原创 8 领域写作口语词伙 `304` 组**（覆盖 Task 1 图表/地图/流程与 7 大 Task 2 议题，英式拼写 Harper `0` 错误） |
| **预生成听力音频 Sprite** | **10** 课 / **130** 句索引 | 构建机离线采用自动选定的 `Kokoro-82M`（Apache-2.0）4 组英/美主音色生成（[`docs/v7/tts_selection_report.md`](./docs/v7/tts_selection_report.md)），上线第 4 阶 `7` 课与第 6 阶 `3` 课逐句切分 MP3，全量通过 Whisper `WER ≤ 5%`、答案词 `100%`、UTMOS `≥ 3.80` 与 `0` 切词边界质检；UI 明确标注「合成语音（Kokoro）」，未覆盖课节自动降级至浏览器语音 |
| **Harper WASM 本地语法提示** | **19 MB** 按需懒加载 | 集成 Automattic `harper.js`（Apache-2.0），排除出 Workbox 首屏预缓存并按需 `CacheFirst` 缓存；接入段落写作、写作机考台与键盘连词成句错题提示，**仅提供可执行语法/拼写建议，绝不输出分数或预估 band**，低内存设备自动降级提示 |
| **英英同义替换快反** | **336** 组（12 单元） | 归入六大考场改写类别，100% 配备「原文句 ⇄ 题干句」双句语境，经本地上游防雷同校验（`L-UPSTREAM` 零命中） |
| **学术长难句剥洋葱** | **100** 句（按难度分级） | 按从句层数与词数排序并标注对应阶段，支持一键高亮主谓宾主干 + 触屏点选 / 键盘盲敲双模回译 |
| **阅读全题型与耐力实战** | **32** 篇专项 + **11** 篇长文 | 证据句先行划选的 TFNG 判断、原词填空（超字数直接判零分）、段落标题配对，以及 **11 篇 700~900 词 20 分钟限时混合长文实战** |
| **写作自检与机考台** | **15** 道课内 + **14** 套机考 | 覆盖 Task 1 四大图型与 Task 2 四大问法（显式题型标签）；纯前端 `writingCheck` 六维自检 + 可选本地 Harper WASM 语法提示，提交后解锁范文 |
| **口语多版本录音室与本地指标** | **32** 张生活化题卡 | `14` 张 Part 1（30s 自动停录）+ `18` 张 Part 2+3（60s 白板 + 120s/45s 自动停录）+ 首版起点对比回听；新增纯本地流利度统计（**语速 WPM、填充词频次、重复实词**，支持手动粘贴转写文本兜底，明确不做发音打分） |

---

## 三、自动化质量保障体系（§9 零人工介入与不退步门禁）

本项目在 [`scripts/resources/quality/`](./scripts/resources/quality) 落地了完整的多层自动化质检与不退步门禁：
1. **多 Agent 独立评审（§9.1）**：雅思考官、母语编辑、A2/B1 学习者三角色在独立上下文按固定评分表打分（含一票否决项），完整日志留档于 [`scripts/resources/review/`](./scripts/resources/review)。
2. **四项学生模拟作答（§9.2）**：只看选项防泄题测试、双独立答题者可解性与证据一致性测试、歧义反证测试、A2/B1 水平匹配超纲卡点测试。
3. **客观硬指标（§9.3 / §9.4）**：`Automattic Harper`（英式英语）、`cmudict` 音节与主重音校验、公认词缀白名单、`CEFR-J` 超纲词占比、中译英回译一致率、Whisper + UTMOS + CommonAccent + 波形边界音频自动质检，以及 17 条 `lint_content.py` 全量校验。
4. **严格不退步门禁（§9.5 / §9.7 / §9.8）**：任何新重写阶段若经 3 轮整阶迭代仍未能 100% 通过门禁（不降阈值），一律保留旧版课程正文并如实披露（当前 V7.1 已正式上线新词库、新词伙、10 课质检音频、Harper WASM、口语本地指标、3 阶拼写梯度与 FSRS-6；第 1/3/4/5/6 阶重写正文因单项零容忍卡点暂保留旧版文本，候选脚本与三轮评测报告均已留档备续迭代）。

---

## 四、AI 辅助模式（默认免 Key · 国内直连友好）

1. **离线确定性引擎（默认常驻）**：不联网、不配任何 API Key 即可完整使用自适应排课、FSRS-6 记忆调度、写作六维自检、Harper WASM 语法提示与口语本地流利度统计。
2. **免费网页 AI 免 Key 中继（默认推荐）**：写作、口语转写与每日复盘均支持一键复制提示词（无分数锚定，强制要求引用考生原文 `evidence`，口语文字转写明确排除发音打分），粘贴给豆包 / Kimi / DeepSeek 网页版后粘回即可经 `jsonrepair` + Zod 校验生成报告。
3. **高级可选 BYOK 直连**：内置经国内浏览器 CORS 预检实测通过的厂商预设（硅基流动 SiliconFlow、Kimi/Moonshot、DeepSeek、本地 Ollama，以及标注需境外网络的 Gemini / OpenRouter）。密钥物理隔离于 `localStorage`（绝不进入导出备份），并提供 WebCrypto `PBKDF2 + AES-GCM` 会话口令加密保护。

---

## 五、本地开发、测试与构建校验

环境要求：`Python 3.9+` 与 `Node.js 22+`。

```bash
# 1. 构建 V7.1 词库与六阶课程数据包（自动写入确定性 SHA-256 版本号）
python3 scripts/build_starter_pack.py
python3 scripts/build_v6_curriculum.py

# 2. 运行全量 17 条教研防漏题、合规溯源与音频质检校验
#    (L-LEN / L-POS / L-CHUNK / L-LEAK / L-TFNG / L-WC / L-KIND / L-LEDGER / L-ANS / L-SRC / L-BANNED / L-UPSTREAM / L-AUDIO 等)
python3 scripts/lint_content.py
python3 -m unittest scripts/resources/quality/test_quality_system.py

# 3. 安装前端依赖、执行类型检查、运行 Vitest 单测套件并构建静态离线 PWA
cd web
npm ci
npm run typecheck
npm test
npm run build

# 4. 检查首屏与按需分块 JS 体积预算（首屏 <= 250KB raw / <= 90KB gzip，单 chunk <= 200KB）
cd ..
python3 scripts/check_bundle_budget.py
```

工程与质检文档索引：
- **新功能开发与交互避坑指南（开工必读）**：[`docs/DEVELOPMENT_GUARDRAILS.md`](./docs/DEVELOPMENT_GUARDRAILS.md)（含 [`AGENTS.md`](./AGENTS.md)）
- 开源资源与许可证致谢清单（自动生成）：[`ATTRIBUTION.md`](./ATTRIBUTION.md)
- 词库来源清查与重建报告：[`docs/v7/provenance_report.md`](./docs/v7/provenance_report.md)
- TTS 音色零人工自动选型报告：[`docs/v7/tts_selection_report.md`](./docs/v7/tts_selection_report.md)
- V7.1 开源融合交接与质量标准规范：[`docs/v7/open_resources_integration_handoff.md`](./docs/v7/open_resources_integration_handoff.md)
- 系统数据流与架构说明：[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- 题目与干扰项编写规范：[`docs/content_style_guide.md`](./docs/content_style_guide.md)

---

## 六、开源与内容许可

- **应用源代码（Code，`web/src/**`、`scripts/**`）**：基于 [MIT License](./LICENSE) 开源发布。
- **教育内容、词库与预生成音频（Content，`web/public/packs/**`、`web/public/audio/**`、`scripts/resources/build/**`）**：基于 [CC BY-SA 4.0](./LICENSE-CONTENT)（知识共享 署名-相同方式共享 4.0）许可发布，以完全兼容 NGSL、NAWL、Octanove C1/C2 等 CC BY-SA 4.0 上游资源。
- **第三方依赖与逐项开源致谢**：详见 [`ATTRIBUTION.md`](./ATTRIBUTION.md) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。
