# V8.1 分级中长篇阅读库（10 篇 MVP）生成规格卡（§5 / §8.1 / ADR-07 / ADR-11）

> 适用范围：IELTS Pilot V8.1 `web/public/packs/v8/graded_reading.json`
> - **6 篇中篇双题型（`medium_450`）**：420–480 词，4 段（A–D），建议 10 分钟，每篇 7 题（4 道 TFNG + 3 道 Gap Completion 或 MCQ）；
> - **4 篇真题级全篇限时（`full_800`）**：750–850 词，6 段（A–F），限时 18–20 分钟，每篇 11 题（4 道 TFNG + 4 道 Matching Headings（含 2 个干扰标题共 6 项）+ 3 道 Gap Completion 或 MCQ）；
> - **总计**：10 篇原创英式学术阅读（40 道 TFNG + 16 道 Matching Headings + 15 道 Gap Completion + 15 道 MCQ = 86 题）。
>
> **质量管线与配额护栏（§8.1）**：
> 1. 绝不重审 V7 / V8.0 老资产（0 Token）；
> 2. 风险分级：`high`（3 视角独立强评审 `examiner` / `native_editor` / `learner`）+ 0-Token 客观门禁 + Automattic Harper en-GB 零错误；
> 3. **强制 2 篇样板先行**：先跑通 `gr_med_01`（450 词）与 `gr_full_01`（800 词）全链路，把驳回点回写规格卡与客观门禁后，再批量生产其余 8 篇；
> 4. 阶段末抽检按小批次高风险护栏执行（20% / 最少 3 篇），开跑前先执行 `--budget` 核算调用次数。

---

## 1. 10 篇主题规划（对齐统一 9 值 `topicTag`，原创非真题雷同）

| ID | 级别 | topicTag | 英文主题 | 题型组合 | TFNG 配比 (T/F/NG) |
|---|---|---|---|---|---|
| `gr_med_01` ★样板 | `medium_450` | `environment` | Urban Sponge Parks and Stormwater Resilience | 4 TFNG + 3 Gap (1 word) | 2 / 1 / 1 |
| `gr_med_02` | `medium_450` | `technology` | Passive Cooling Architecture and Traditional Windcatchers | 4 TFNG + 3 MCQ (4-opt) | 1 / 2 / 1 |
| `gr_med_03` | `medium_450` | `health` | Circadian Lighting in Night-Shift Hospital Wards | 4 TFNG + 3 Gap (1 word) | 1 / 1 / 2 |
| `gr_med_04` | `medium_450` | `education` | Retrieval Practice and Spaced Recall in Adult Learning | 4 TFNG + 3 MCQ (4-opt) | 2 / 1 / 1 |
| `gr_med_05` | `medium_450` | `work_economy` | Community Repair Cafes and Product Longevity | 4 TFNG + 3 Gap (1 word) | 1 / 2 / 1 |
| `gr_med_06` | `medium_450` | `transport_travel` | The Revival of Overnight Sleeper Trains in Europe | 4 TFNG + 3 MCQ (4-opt) | 1 / 1 / 2 |
| `gr_full_01` ★样板 | `full_800` | `environment` | Kelp Forests, Sea Otters, and Coastal Carbon Storage | 4 TFNG + 4 Headings + 3 Gap (≤2 words) | 2 / 1 / 1 |
| `gr_full_02` | `full_800` | `city_housing` | Cross-Laminated Timber Towers in Urban Housing | 4 TFNG + 4 Headings + 3 MCQ (4-opt) | 1 / 2 / 1 |
| `gr_full_03` | `full_800` | `society_culture` | Acoustic Archaeology and Ancient Performance Spaces | 4 TFNG + 4 Headings + 3 Gap (≤2 words) | 1 / 1 / 2 |
| `gr_full_04` | `full_800` | `technology` | Biomimetic Surfaces Inspired by Desert Beetles and Moths | 4 TFNG + 4 Headings + 3 MCQ (4-opt) | 2 / 1 / 1 |

> 合计 40 道 TFNG：TRUE = 14 (35.0%)，FALSE = 13 (32.5%)，NOT GIVEN = 13 (32.5%)，严格位于 `L-TFNG` 25%–42% 区间中心。

---

## 2. 语言与词汇坡度铁律（95% 词汇覆盖率）

- **全篇使用地道英式学术英语（en-GB）**：拼写统一英式（`programme`, `centre`, `colour`, `behaviour`, `analyse`, `optimise`, `metres`, `litres`, `neighbourhood`）。
- **词汇坡度**：
  - `medium_450`：主体 B1–B2 词汇，每段最多 2–3 个可由上下文推断的学科实词，句长清晰，帮助成人从 200 词微短文平滑过渡到中篇；
  - `full_800`：标准雅思学术阅读 B2–C1 风格（对比论证、研究数据、学者观点、让步转折），每段主题清晰以支撑无歧义的 Matching Headings。
- **严禁商业雷同与违禁词**：100% 原创内容，严禁出现剑桥真题标题/原文、严禁出现 `538 / 179 / 1420 / 4480 / 王陆 / 刘洪波 / 顾家北 / 剑桥真题`。

---

## 3. 题目与错因/助教字段规格

每道题必须包含：
1. `evidenceParagraph`：对应原文段落字母（`A`–`D` 或 `A`–`F`）；
2. `evidenceQuote`：**必须是 `paragraphs[evidenceParagraph].text` 中逐字符精确存在的原文连续子串**（8–24 词，便于交卷后前端精准高亮）；
3. `errorTag`：从 ADR-07 合法白名单中精确选 1 个最贴合的失分标签：
   - `tfng_overinference`（过度脑补/无中生有，常见于 NOT GIVEN）
   - `absolute_modifier`（绝对化限定词陷阱，如 `all / only / exclusively / never`）
   - `subject_reversal`（主客体或比较方向颠倒）
   - `synonym_paraphrase`（高密度同义改写未识别，回流至同义替换网）
   - `reading_anchor_miss`（段落主旨或细节定位偏离）
4. `explanationZh`：简洁大白话中文解析（说明原文同义改写映射与错项为何不成立，禁止空话）；
5. `tutorGuide`：仅在交卷看解析后供 `ContextualTutorDrawer` 使用的静态答疑（`stepByStep` 2–3 步定位思路 + `commonQuestions` 2 条常见卡壳 Q&A）。

---

## 4. 0-Token 客观门禁硬指标（送模型评审前 100% 必过）

1. **词数区间**：`medium_450` 总词数 `400–510`；`full_800` 总词数 `720–880`；
2. **Automattic Harper en-GB 零错误**：正文段落 + 题干 + 选项 + 标题 + 填空还原句全部 0 错误；
3. **证据句精确命中**：100% `evidenceQuote` 精确出现在对应 `evidenceParagraph` 原文中；
4. **填空原词合规（`L-ANS`）**：`gap_completion` 的 `answer` 100% 原样出现在原文中且词数 `<= wordLimit`；
5. **反作弊指标**：
   - MCQ 4 选项长度均衡：`len(correct) / median(distractors) <= 1.30`（`L-LEN2`），且唯一最长比例 `<= 35%`（`L-LEN`）；
   - 选项 0 处括注自证解释（`L-PAREN`）；
   - 题干 0 处 `(Hint:` 或答案泄露（`L-HINT` / `L-LEAK`）；
   - Matching Headings 至少 6 个标题对应 4 个段落（2 个干扰标题），且每个目标段落对应唯一最佳主旨；
   - TFNG 严格匹配单篇配比；
   - 0 违禁词（`L-BANNED`）。

---

## 5. 2 篇样板先行（`gr_med_01` + `gr_full_01`）复盘沉淀规则（§8.1 护栏 #4）

1. **杜绝垂悬修饰语（Dangling Modifier）**：使用 `Beyond doing X, ...`、`While improving Y, ...` 等开头短语时，主句主语必须与前面动名词/分词的逻辑主语严格一致（如写 `Beyond managing floods, sponge parks...`，不可写 `Beyond managing floods, researchers...`）；
2. **地域与历史术语精准对齐**：跨国语境避免把仅属英国的断代词（如 `Victorian`）套用到泛欧洲/亚洲城市，统一使用准确通用的时代词（如 `nineteenth-century`）。

