# V8.4b 离线「富查词用法索引」生成与质检规格卡（`v8/word_usage_index.json`）

> 适用范围：IELTS Pilot V8.4b（`8.4.1`）全站离线富查词弹窗数据包 `web/public/packs/v8/word_usage_index.json`（250~400 高频易错词，原始体积严格 **`<= 60 KB`**，gzip `< 18 KB`）。
> 严格遵循 `docs/DEVELOPMENT_GUARDRAILS.md` §4.1–§4.2 与 `docs/v8/v84_foundation_separation_and_atlas_spec.md` §3、§6、§7.2。

---

## 1. 数据来源与协议合规红线（100% 离线开源底座）

- **结构化英文硬数据（≥ 85%，0-Token Python 程序清洗）**：
  - **义项级词性、及物/不及物（`vt.`/`vi.`）、可数/不可数（`[U]`/`[C]`）与搭配**：Kaikki.org / Wiktextract 英文 Wiktionary（`CC BY-SA 4.0`）× `openlanguageprofiles/olp-en-cefrj`（`CEFR-J-Citation`）× 本地 `NGSL-1.01.csv`；
  - **词形变位与不规则动词（过去式/过去分词/现在分词/复数）**：`monolithpl/verb.forms.dictionary`（`MIT`）；
  - **同根词族与派生链**：`kbatsuren/MorphyNet`（`CC BY-SA 3.0`，派生遵循 `CC BY-SA 4.0`）× `scripts/resources/quality/affix_whitelist.json`；
  - **母语高频搭配与双语例句**：`monolithpl/fraze-finder`（`MIT`）+ 仓内 `Tatoeba`（`CC BY 2.0 FR`）+ 仓内 `lookup_dict.json`（复用音标、重音音节、基础中文释义）。
- **窄范围中文编辑层（≤ 15%，紧凑 TSV 增量补丁）**：
  - 仅对 Top 60~80 个高频中式高危坑词补充 `pitfall`（❌ 错句 / ✓ 正句 / `noteZh` 人话解释）与 `spellingNote`（双写/哑音/单双字母拼写提示），以及极少数缺失的精简中文释义；
  - 全部固化至 git 追踪的轻真源 `scripts/resources/build/v84_word_usage_source.json`，由 `scripts/build_v84_word_usage.py`（挂入 `scripts/build_v8_packs.py`）离线确定性打包，CI 阶段零联网。
- **严禁清单**：
  - 严禁引入无 `LICENSE`、`GPL`（如 `google-10000-english`）、`CC BY-NC` / `ND` 仓库或 Etymonline 伪词根；
  - 严禁修改 `web/public/packs/lookup_dict.json`；
  - 严禁让大模型手写 250~400 条完整 JSON。

---

## 2. Schema 与体量红线

- **词量范围**：250 ~ 400 个成人英语高频易错词（覆盖配价/及物性、不可数名词、不规则动词、双写辅音/拼写陷阱、高频易混形容词副词）。
- **体积红线**：`web/public/packs/v8/word_usage_index.json` 原始体积严格 **`<= 60 KB`**（`<= 61,440` 字节），由 `scripts/check_bundle_budget.py` 与 `scripts/lint_content.py`（`L-WORD-USAGE`）双重门禁锁死。
- **词头一致性**：每个 `entry.word` 唯一、全小写，且 100% 存在于 `web/public/packs/lookup_dict.json` 的 `entries` 中。
- **字段规则**：
  - `grammarTags`：必填，1~5 条简洁高频用法标签（如 `vt. 及物动词`、`vi. 不及物`、`[U] 不可数`、`+ doing`、`+ to do`、`+ that 从句`）；
  - `forms`：按需提供（≤ 4 条，优先覆盖不规则变形、双写辅音、不规则复数）；
  - `spellingNote`：按需提供，解释清楚双写/去 e/哑音/前缀同化规律；
  - `pitfall`：仅 Top 60~80 高危坑词，含 `wrong`（典型中式病句）、`right`（自然正确英文句，必须通过 Harper 0 错校验）、`noteZh`（1 句大白话避坑解释）；
  - `family`：按需提供（≤ 4 条，来自 MorphyNet 派生链并与 `lookup_dict.json` 取交集，确保点击词族可无缝跳转查词）；
  - `collocations`（≤ 3 条）与 `example`（`en` 必须通过 Harper 0 错校验，配精准简洁 `zh`）；
  - `source`：顶层包必填结构化 `SourceMeta`（含 `origin`、`license`、`url`、`attribution`），单条词条 `source` 可选（缺省继承顶层 `source`），`license` 必须在 `ALLOWED_LICENSES` 白名单内且零 `NC/ND`。

---

## 3. 质量门禁与分级评审策略

1. **100% 0-Token 客观机检先行**：
   - 全部 `pitfall.right` 与 `example.en` 过 `node scripts/resources/quality/harper_check.mjs`（**0 语法/拼写错误**）；
   - MorphyNet 派生词族过滤校验（与 `affix_whitelist.json` 及 `lookup_dict.json` 对齐）；
   - 过 `python3 scripts/lint_content.py`（含 `L-WORD-USAGE`）与 `python3 scripts/check_bundle_budget.py`。
2. **`pipeline.py` 受控抽检（`medium` 风险，严控 Token 预算）**：
   - 先运行 `--budget` 锁死评审预算；
   - 仅对编辑层补充的中文避坑与释义按 **15%~20% 分层抽检或批量聚合评审**，绝不逐条单发 LLM。

---

## 4. 正面样例

```json
{
  "word": "suggest",
  "cefr": "A2",
  "syllables": "sug·GEST",
  "grammarTags": ["vt. 及物动词", "+ doing", "+ that sb (should) do"],
  "forms": [
    { "label": "过去/过分", "value": "suggested" },
    { "label": "现分", "value": "suggesting" }
  ],
  "pitfall": {
    "wrong": "I suggest you to take a break.",
    "right": "I suggest that you take a break.",
    "noteZh": "suggest 后绝不能接 sb to do，可接 doing 或 that 从句。"
  },
  "family": [
    { "word": "suggestion", "pos": "n.", "zh": "建议，提议" }
  ],
  "collocations": [
    { "en": "suggest doing sth", "zh": "建议做某事" },
    { "en": "strongly suggest", "zh": "强烈建议" }
  ],
  "example": {
    "en": "I suggest taking the early train tomorrow.",
    "zh": "我建议明天坐早班火车。"
  },
  "source": {
    "origin": "kaikki+verbforms+morphynet+tatoeba",
    "license": "CC-BY-SA-4.0"
  }
}
```
