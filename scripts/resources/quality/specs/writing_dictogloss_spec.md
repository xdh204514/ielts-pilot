# 写作范文复原（Dictogloss）生成规格卡（§9.2）

> 适用范围：雅思 Task 1（图表 / 流程 / 地图）与 Task 2（议论文）Band 7.5+ 英式学术范文及挖空练习。
> 所有写作范文生成提示词**必须附上本规格卡**，提交评审前先运行本地客观检查（结构解析 + 词数/挖空数 + Automattic Harper en-GB 零错误）。

---

## 1. 结构与篇幅规格

- **段落数量与角色**：固定 4 段，严格对应题目的 `scaffold[0..3]`：
  - Task 1：`["intro", "overview", "body1", "body2"]`
  - Task 2：`["intro", "body1", "body2", "conclusion"]`
- **词数范围（纯英文词数）**：
  - `intro` / `overview` / `conclusion`：**50 ~ 90 词**（符合考场真实段长，禁止为了凑字数加空洞的“该图便于对比”类套话）。
  - `body1` / `body2`：**120 ~ 180 词**（建议 125 ~ 165 词，4 ~ 6 句，推进清晰）。
- **单句长度**：**每句 ≤ 34 词**（Harper 对 ≥ 40 词长句会报警，严格留在 34 词以内可避免 90% 的句长返工）。
- **语域与拼写（CEFR B2–C1 英式学术英语）**：
  - 全篇统一 **British English**（`summarise`, `sterilisation`, `favour`, `programme`, `urbanisation`, `labour`, `centre`, `travelled`, `downwards`）；
  - 列表统一使用 **Oxford comma**（`A, B, and C`）；
  - Task 1 **严禁主观原因推测**，严禁把两时间点快照数据写成“稳步上升”（`climbed steadily` 仅适用于连续多年折线图，两年份柱状图应写 `rose by 19 percentage points`）。

---

## 2. 挖空与中文提纲规则

- **行内标记格式**：`{{answer|kind|zh}}`，单段 **8 ~ 10 个空**，在各句间均匀分布（禁止把一半空挤在第一句）。
- **类型配比**：
  - `cohesion`：每段 **≥ 2 空**；
  - `collocation`：每段 **≥ 2 空命中本题 `collocations`（允许屈折变化）**，未命中本题 `collocations` 的一般搭配一律标 `cohesion`（不入词库）；
  - `data`：仅限 Task 1 数值/倍数/比例数据表达（Task 2 及无数据流程图/地图题的名词短语禁用 `data`），**禁止单挖裸数字/百分数**（如 `68%`）。
- **单空长度**：**1 ~ 4 词**（严格上限 ≤ 5 词）；同一段内被挖空的短语**不得在同段其他位置原样裸露**（防段内泄题）。
- **中文提纲 `zhSummary`**：**纯中文（禁止夹杂任何 ≥ 4 字母英文词）**，55 ~ 110 汉字，准确覆盖本段全部核心论点、对比与逻辑转折。
- **单空中文释义 `zh`**：贴合语境，例如逗号后的 `whereas` 释义必须写 `而`（禁写 `然而`，防止诱导学生写逗号拼接句）。
- **盲测唯一性**：学生模拟只看题目、图表、`zhSummary` 与 `首字母 + 下划线 + (词数)` 提示。挖空词不得存在**同首字母 + 逐词等长 + 语法语境皆通**的竞争同义词。

---

## 3. 禁用写法与常见雷区（禁止进入初稿）

1. **禁止中式直译与统计拟人**：
   - ❌ `patronage witnessed` / `reliance experienced a trajectory` / `lorry car park` / `travelling by rail networks` / `repurposed into` / `modernised high-density flats`（新建公寓不能用 `modernised`）
   - ✅ `rail usage rose sharply` / `lorry park` / `travelling by rail, private car, and local bus` / `repurposed as` / `converted into` / `modern high-density flats`
2. **禁止高冲突同首字母等长挖空词对**：
   - ❌ `around` (6) vs `almost` (6) · `sharp` (5) vs `stark` (5) · `edged` (5) vs `eased` (5) · `heritage` (8) vs `historic` (8) · `Following this` vs `Following that` · `homogeneous` (11) vs `homogenised` (11) · `distinct` (8) vs `discrete` (8) · `exceeded` (8) vs `eclipsed` (8)
   - ✅ 优先挖无歧义衔接词（`Overall`, `However`, `whereas`, `By contrast`, `Consequently`, `Furthermore`, `For instance`, `In addition`, `In conclusion`, `On the other hand`, `respectively`）与固定搭配。
3. **禁止 Harper 已知触发词**：
   - 用 `time frame`（不用 `timeframe`）、`homeworking`（不用 `home working`）、`newsfeeds`（不用 `news feeds`）、`all the`（不用 `all of the`）、`vicious circle`（不用 `vicious cycle`）、`culminating in`（不用 `culminating at`）、`Türkiye`（不用 `Turkey`）。
4. **禁止违禁词**：不得出现 `lint_content.py`（`L-BANNED` 规则）禁止的商业图书/作者名或特定来源暗示数字。

---

## 4. 常见错误 Top 5（来自 F-B 14 篇首轮 43% 通过率复盘）

> 注：F-B 首轮 8 篇未过中，有 **4 篇（`0001 / 0010 / 0012 / 0013`）叠加或纯属 `flash` 模拟器 JSON 截断/串字段工具错误**（v2 管线已按 §9.6 拆分为 `error` 自动分批重试，不再误判为内容否决）。剔除工具错误后，真实内容与客观层面的 Top 5 打回原因如下：

| 排名 | 打回原因类别 | 实际命中案例 | 规格卡预防要求 |
|---|---|---|---|
| 1 | **挖空同首字母等长同义冲突**（盲测歧义） | `0003` (`around/almost`, `sharp/stark`)、`0005` (`edged/eased`)、`0012` (`heritage/historic`, `homogeneous/homogenised`)、`0006` (`Following this/that`) | 生成后自检每个挖空的首字母与词长，避开常见等长近义副词/形容词/指示词 |
| 2 | **提交前客观/Harper 规则未自检**（7/14 篇需额外修复） | `0002 / 0003 / 0006 / 0007 / 0008 / 0012 / 0013`（长句 >39 词、拼写或标点习惯、复合词连写） | 严格控制单句 ≤ 34 词、Oxford comma、英式拼写，提交前必跑 `run_objective_gate` |
| 3 | **不地道英式搭配与介词/语义错配** | `0001` (`travelling by rail networks`)、`0007` (`lorry car park`, `repurposed into`)、`0006` (`cloudiness are retained`)、`0012` (`modernised` 修饰新建房与 `facade retention`) | 遵守“by + 裸单数交通方式”、动词与物理/抽象宾语分别配对、不直译中文复合词 |
| 4 | **Task 1 图表/流程阶段事实错归** | `0006`（把 5 步流程的第 5 步终端供水归入“净化阶段”，且把第 1 步檐沟集水归入“机械筛滤”） | 写 Overview 前先逐项核对图表数值、起止年份、流程节点职责，严禁跨阶段合并归类 |
| 5 | **逻辑连词极性错用** | `0012`（用转折词 `yet` 连接两个同向缺陷分句，而非并列词 `and`） | 核对每个 `yet / however / whereas / as a result` 前后分句的真实逻辑关系（并列 vs 转折 vs 因果） |

---

## 5. 已通过正面样例（参考结构与挖空粒度）

### 样例 A：Task 1 Overview（`starter:write:0002#p2`，首轮一次通过，65 词 / 9 空）
- **zhSummary**：总体而言，2010至2024年间四国可再生能源发电占比均显著上升，尽管相对排名不变。挪威始终保持压倒性的领先地位，而波兰显著落后于其他欧洲对比国。与此同时，德国和西班牙均翻倍有余并过半，德国录得最大百分点增幅。
- **markedText**：
  > `{{Overall|cohesion|总体而言}}`, the share of renewable electricity `{{rose markedly|collocation|显著上升}}` across all four nations between 2010 and 2024, `{{although|cohesion|尽管}}` their relative ranking remained unchanged. Norway `{{maintained an overwhelming lead|collocation|保持压倒性的领先地位}}` in both years, `{{whereas|cohesion|而}}` Poland consistently `{{lagged considerably behind|collocation|显著落后于}}` its European counterparts. Germany and Spain, `{{meanwhile|cohesion|与此同时}}`, both `{{more than doubled|data|翻倍有余}}` their respective shares to exceed half of total output, with Germany recording the `{{largest increase|data|最大增幅}}` in percentage points.

### 样例 B：Task 2 Body Paragraph（`starter:write:0008#p2`，首轮一次通过，135 词 / 10 空）
- **zhSummary**：一方面，在主要通勤干线优先投资铁路有充分的经济与环保理由。单条电气化铁路运力堪比多车道高速且占地更少、拥堵更轻。因此，引导通勤者改乘高铁可缓解城际拥堵。此外，电动列车降低人均碳足迹。例如欧洲快线减轻城市空气污染，密集需求下投资铁路带来持久效益。
- **markedText**：
  > `{{On the one hand|cohesion|一方面}}`, there are compelling economic and environmental reasons to `{{prioritise rail investment|collocation|优先投资铁路}}` along major commuting routes. A single electrified railway line can move as many passengers as a multi-lane motorway while requiring `{{far less land|collocation|少得多的土地}}` and generating fewer traffic bottlenecks. `{{Consequently|cohesion|因此}}`, shifting daily commuters from private cars onto high-speed trains helps `{{alleviate intercity gridlock|collocation|缓解城际拥堵}}`, enabling workers to travel reliably and boosting regional productivity. `{{Furthermore|cohesion|此外}}`, modern electric trains can draw upon renewable energy far more readily than petrol vehicles, substantially reducing `{{carbon footprints|collocation|碳足迹}}` per passenger across populated regions. `{{For instance|cohesion|例如}}`, heavily used express lines between European capitals absorb millions of annual journeys that would otherwise require costly motorway widening and intensify `{{urban air pollution|collocation|城市空气污染}}`. Directing state capital towards modern railways delivers `{{lasting benefits|collocation|持久效益}}` wherever dense commuter demand justifies the heavy initial construction costs.
