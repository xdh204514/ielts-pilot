# V7.x 词库与语料来源溯源比对报告（Provenance Report）

> 生成时间：2026-12-25 · 对应交接文档 `docs/v7/open_resources_integration_handoff.md` 第 1 节第 1 步与第 8 节。

## 1. 核查对象

- `scripts/corpus_data/lexical_pool.json`（总计 4,613 词：`listeningPool` 1,568 条 + `readingPool` 3,045 条，其中 `isTestPoint: true` 533 条）
- `scripts/corpus_data/generate_clean_lexical_pool.py`（提交 `bcb8bd6` 引入的旧生成器脚本）
- `scripts/corpus_data/listening_data.py`（76 条微语境填空 + 255 条核心场景词）
- `scripts/build_starter_pack.py`（章节编排、1,420 词截断、2,750 阅读词分单元、310 词伙分 10 话题）
- 历史架构文档 `docs/v2_archive/implementation_plan_v2.md:301` 及课程文案 `scripts/v6_data/stage1_2.py`

## 2. 与商业图书公开目录及样例的比对结果

### 2.1 对照刘洪波《雅思阅读考点词真经》（538 考点词）
- **数量与标记锚定**：`lexical_pool.json` 中 `readingPool` 的 `isTestPoint: true` 条目共 **533 条**，生成器脚本中存在硬性断言 `assert 450 <= test_point_cnt <= 600`，与商业书“538 考点词”体量高度贴近；同时早期文档 `docs/v2_archive/implementation_plan_v2.md:301` 明确记载过“内置王陆听力五大章节、刘洪波阅读 538 词对……顾家北十大话题写作词伙”。
- **公开样例抽样比对**：
  - 取公开流传的刘洪波 538 第一类超高频 15 词样例（`resemble`, `recognize`, `adjust`, `approach`, `fundamental`, `rely`, `domestic`, `measure`, `trait`, `coin`, `artificial`, `prompt`, `exchange`, `underlie`, `ignore`）比对：命中 `readingPool` **6 / 15（40.0%）**，命中 `isTestPoint: true` **4 / 15（26.7%）**；
  - 进一步对照公开 120 条核心考点词清单（`538keyword.md` 第一类全量 120 词）：命中 `readingPool` **52 / 120（43.3%）**，命中 `isTestPoint: true` **30 / 120（25.0%）**，命中 `listeningPool` **3 / 120（2.5%）**，词库总计命中 **55 / 120（45.8%）**；
  - 对照 `IELTS_100_Sentence`（100 句）、`my-ielts`（179 + 538 合计 746 组同义词对）、`earthworm`（57 课共 2,756 句）做规范化相似度比对：当前 `sentences_100.json`、`paraphrase_bank.json`、`dual_mode_sentence_builder` 均 **0 命中**。
- **成因说明**：提交 `bcb8bd6` 已将最初词表替换为 `generate_clean_lexical_pool.py` 重写版本，因此当前词表条目本身并非整本照搬；但 **`isTestPoint` 标记仍保留 533 条数量锚定，且缺乏逐条可审计的开源词表出处（无 `source` 字段）**。

### 2.2 对照王陆《雅思王听力真题语料库》（Ch.01~Ch.11 编排与体量）
- **结构与章节编排风险**：
  - `scripts/build_starter_pack.py` 硬编码了 `listen_ch01`~`listen_ch15` 的 `Ch.01`~`Ch.15` 编号，并在 1,420 词处硬截断（`if len(listening_items) >= 1420: break`）；
  - `scripts/v6_data/stage1_2.py` 的 `star3Homework` 明确出现 `Ch.01`~`Ch.08`、`Ch.10` 等“听力语料库 Ch.XX”章节引用；
  - `web/src/modules/ListeningView.tsx`、`FsrsView.tsx`、`StageZeroAndCatModal.tsx` 等前端多处残留 `1,420`、`4,480` 等来源暗示数字，同时多处文案与 `bookmarkParser.ts` 保留“剑桥真题 / 《剑桥真题 15–19》”等表述。
- **词数与内容差异**：公开的《雅思王听力真题语料库》以 Ch.3 特别名词（约 1000–1200 词）、Ch.4 形容词副词（约 500–700 词）、Ch.5 吞音连读混合（约 1200–1500 条）、Ch.11 综合测试（约 800–1000 词）组织；本仓库旧词库虽已改为场景分章，但沿用 `Ch.01~Ch.11+` 编号、固定 1,420 词配额及无来源声明，仍存在**汇编作品结构与来源争议风险**。

### 2.3 许可证兼容性核查
- 旧生成器 `scripts/corpus_data/generate_clean_lexical_pool.py` 头部声明为 `CC BY-NC-SA 4.0`，与后续融合的 NGSL / NAWL / Simple English Wikipedia 所用的 **CC BY-SA 4.0** 存在许可证不兼容冲突（`BY-NC-SA` 不可与 `BY-SA` 混用）。

## 3. 结论与整改方案（阻断项清零）

无论当前词表的词面重合率高低，旧词库及其编排结构存在以下四项阻断问题：
1. 缺乏逐条 `source` 字段，无法审计许可证合规性；
2. 保留了 533 `isTestPoint`、1,420 截断、`Ch.01~Ch.15` 编号及 `4,480` 等商业书暗示结构；
3. 原脚本声明 `CC BY-NC-SA 4.0`，与 CC BY-SA 4.0 开源生态不兼容；
4. 代码与课程包残留“剑桥真题”等违禁词与作者/来源暗示文案。

**执行动作（第 1 步全量落地）**：
1. **彻底重建阅读与学术词表**：选词严格取自 **NGSL 1.01**（2,800 词，CC BY-SA 4.0）+ **NAWL 1.0**（962 词，CC BY-SA 4.0），CEFR 分级取自 **CEFR-J Vocabulary Profile 1.5** + **Octanove C1/C2 1.0**（CC BY-SA 4.0），英式音标取自 **ipa-dict `en_UK.txt`**（MIT），词性/词频/考试标签元数据取自 **ECDICT**（MIT，**零照搬中文释义**），中文释义由生成 Agent 原创撰写并经 9.1 独立评审与 ECDICT 词性一致性交叉校验（标 `self_generated`）。
2. **`isTestPoint` 全面更名为 `ieltsFocus`**：判定规则完全算法化——仅当词条属于 **NAWL 学术词表** 且实际出现在本项目自编阅读文本中时标为 `true`，彻底与 538 脱钩。
3. **重建听力拼写词表（§9.6 方法）**：由 3 个独立 Agent 分别提出雅思听力 Part 1–4 场景，取 ≥2/3 共识并经 9.1 雅思考官审核定型（彻底废除 `Ch.01~Ch.15` 编号和 1,420 定额），建立 **场景 × 11 项易错拼写规则矩阵（100% 覆盖，每格 ≥ 3 词）**，并用第 4 阶和第 6 阶听力填空答案词反证 100% 收录。
4. **删除旧数据文件与违禁文案**：从当前工作树删除 `scripts/corpus_data/lexical_pool.json` 和 `scripts/corpus_data/generate_clean_lexical_pool.py`（不改写 git 历史，由仓库所有者自行决定是否清理历史），清理全部违禁词与数字，并在 `scripts/lint_content.py` 强制启用 `L-SRC`、`L-BANNED`、`L-UPSTREAM`。
