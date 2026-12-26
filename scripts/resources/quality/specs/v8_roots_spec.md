# V8.0 高透明词根家族与词根拆解练习生成规格卡（§8.1 / ADR-06）

> 适用范围：IELTS Pilot V8.0 英语基础底座 `v8/root_lookup_index.json`（≤ 30 KB 轻量查词索引）与 `v8/roots_drills.json`（45 组高透明拉丁/希腊词根家族与拆解练习）。
> 所有词根练习均遵循 §8.1 质检配额 4 条护栏：
> 1. 词根归属与词素切分 100% 由 **Wiktionary (CC BY-SA 4.0) 词源数据 + `affix_whitelist.json` 白名单**客观门禁验证（0 Token，禁用 Etymonline，禁用子串盲匹配与民间词源）；
> 2. 词根拆解选择题与巩固卡走 **`medium` 风险分级**（`flash` 单合并评审，25 题/批）；
> 3. 开跑前必须先运行 `--budget` 核算调用量，严禁越级放大。

---

## 1. 数据来源与合规红线（ADR-06）

- **唯一允许词源上游**：English Wiktionary（MediaWiki API 抓取 `===Etymology===` 原文与 Revision ID，许可证 **CC BY-SA 4.0**），本地缓存在 `scripts/resources/fetch/cache/wiktionary_etymologies_v8.json`。
- **绝对禁止**：
  - 严禁抓取或引用 Etymonline（专有版权，无 CC 许可）；
  - 严禁子串盲匹配伪词根（例如把 `important` / `sport` 以外的 `airport` 以外无关词、把 `understand` 拆成 `under + stand` 物理站立、把 `carpet` 拆成 `car + pet`、把 `department` 强行归入 `port`、把 `hospital` 误拆、把 `alternative` 拆成 `alter + native`）；
  - 每个词根及其派生词构词公式 `formula` 中所有前缀、词根、后缀必须 100% 通过 `scripts/resources/quality/affix_whitelist.json` 校验。

---

## 2. 45 组词根家族与成员词规格

- **家族数量**：45 组高透明、高产出拉丁/希腊词根（如 `spect`, `duct/duc`, `port`, `struct`, `tract`, `rupt`, `ject`, `vers/vert`, `scrib/script`, `vis/vid`, `fer`, `mit/miss`, `ven/vent`, `press`, `form`, `dict`, `aud`, `bio`, `geo`, `chron`, `log`, `graph`, `gen`, `grad/gress`, `cred`, `flu`, `plic`, `pend`, `tend`, `voc`, `solv`, `cap/cept`, `ced/cess`, `clud/clus`, `cur/curr`, `fac/fact`, `fin`, `flect/flex`, `man`, `mob/mot`, `pel/puls`, `pon/pos`, `sect`, `sens/sent`, `stat/sist`）。
- **每组家族成员数**：**8 ~ 16 个高频核心词**（优先命中 `reading_vocab_core.json` / `lookup_dict.json`），总覆盖词数约 **450 ~ 550 词**（确保 `v8/root_lookup_index.json` 原始体积严格 **≤ 30 KB**，即平均每词 ≤ 55~60 字节 compact JSON）。
- **同形词防撞规范（ADR-02）**：
  - 凡词根与独立英文单词同形（如 `port`, `act`, `form`, `sign`, `press`, `fin`, `man`），入 FSRS 时 `cardType = 'root'`，`cardId = 'root:<rootId>'`，与 `vocab:<word>` 严格隔离。
- **构词公式格式 `formula`**：
  - 标准加号分隔：`in- + spect`、`trans- + port`、`con- + struct + -ion`、`re- + ject`、`sub- + mit`、`de- + duct + -ion`；
  - 禁止在公式中夹杂括号解释、中文或非白名单臆造片段。

---

## 3. 练习题与巩固卡规格（`medium` 风险分级）

- **每家族产出**：
  - `drills`：**2 道词根拆解/语义推理 3 选 1 题**（共 90 题），考查通过前缀 + 词根推导出 IELTS/学术词核心语义，或辨别同根派生词；
  - `consolidationRule`：**1 张规则巩固卡**（进入 FSRS `root:<rootId>`，复用 `ConceptCardReviewStage`），含 3 选项与清晰 `why` 解析。
- **反作弊与公平性铁律（必须 100% 通过 `lint_content.py`）**：
  - `L-LEN`：3 选 1 正确项为唯一最长项的比例 **≤ 43%**（目标 ≤ 25%）；
  - `L-LEN2`：单题正确项长度 ÷ 干扰项长度中位数 **≤ 1.30**；
  - `L-POS`：静态 `correctIndex`（0 / 1 / 2）分布均匀，每位置占比 **25% ~ 40%**；
  - `L-PAREN`：选项中**严禁任何括注自证解释**（如 `（表示向内看）`）；
  - `L-HINT` / `L-LEAK`：题干与 `hint` 严禁直接泄露答案词或把答案原词写进提示里；
  - `L-BANNED`：严禁出现任何商业教辅书名、人名或暗示数字。
- **纯正中英文表达**：
  - 中文解析简洁直白，禁用晦涩语言学术语（不写“拉丁语第四变位完成被动分词词干”），用“看/携带/建造/打破/扔”等日常核心意象说明前缀如何改变方向或词性；
  - 英文题干/例句遵循 British English 并通过 Automattic Harper 客观检查（零语法拼写错误）。

---

## 4. 正面样例

```json
{
  "atomId": "atom:root:spect",
  "rootId": "spect",
  "root": "spect",
  "originLang": "Latin",
  "coreMeaningZh": "看、观察",
  "title": "spect（看、观察）",
  "overviewZh": "来自拉丁语 specere（看）。搭配不同方向前缀，即可推导出 inspect（向里看=检查）、retrospect（向后看=回顾）、perspective（穿透看=视角）等一整串高频学术词。",
  "members": [
    { "word": "inspect", "formula": "in- + spect", "pos": "v.", "zh": "检查，视察" },
    { "word": "respect", "formula": "re- + spect", "pos": "v./n.", "zh": "尊重，方面" },
    { "word": "perspective", "formula": "per- + spect + -ive", "pos": "n.", "zh": "视角，观点" }
  ],
  "drills": [
    {
      "questionId": "root_spect_d1",
      "prompt": "词根 spect 表示“看”，前缀 retro- 表示“向后”。句子 'In retrospect, the policy proved costly.' 中 retrospect 最贴切的意思是？",
      "hint": "把“向后”与“看”合起来理解时间方向。",
      "options": ["事后回顾", "提前预测", "现场视察"],
      "correctIndex": 0,
      "explanation": "retro-（向后）+ spect（看）= 回头看过去，即“事后回顾”。"
    }
  ],
  "consolidationRule": {
    "ruleIdx": 1,
    "headline": "spect = 看、观察",
    "question": "根据词根 spect（看）与前缀含义，下列哪组拆解与词义完全匹配？",
    "options": [
      "in-（向内）+ spect → 仔细检查",
      "per-（向后）+ spect → 事后回顾",
      "pro-（向下）+ spect → 当场怀疑"
    ],
    "correctIndex": 0,
    "why": "in- 表示“向内”，inspect 字面即“往里面看”→ 检查；per- 表示“穿透”（perspective 视角），pro- 表示“向前”（prospect 前景）。"
  }
}
```
