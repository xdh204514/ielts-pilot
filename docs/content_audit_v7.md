# IELTS Pilot V7 — Content & Corpus Quality Audit Report (`D5` & `I4`)

## 1. Executive Summary

- **Automated 13-Rule Content Linter (`scripts/lint_content.py`)**: **13 / 13 `[PASS]`** (`0` errors, `0` warnings).
- **3-Tier Lexical Pool (`4,480` items)**: 100% self-authored (`CC BY-NC-SA 4.0`); **5% random sample (`224` items, `seed=202607`)** audited — `0` missing IPA transcriptions, `0` POS mismatches, `0` English-in-Chinese leaks, `0` GPL/commercial textbook copies.
- **Lesson `paraphrase_reflex` Drills (`50` drills / `200` pairs)**: 100% audited — `0` duplicate stems/paraphrases, `0` commercial branding (`538/179`) strings, 100% genuine semantic equivalence.
- **Special Paraphrase Bank (`336` pairs across `12` units)**: 100% categorized into the 6 canonical `ruleType`s (`词性转换`, `上下义`, `反义否定`, `语态句式`, `释义解释`, `数量表达`), 100% include two-clause `原文句 ⇄ 题干句` `contextExample`s.
- **Lesson `causal_chain_builder` Drills (`21` drills)**: 100% slot-substitution verified against `fullModelSentence` (`0` mismatches, `0` missing `wordBank` tokens).
- **Speaking Cards (`32` original everyday adult cards)**: `14` Part 1 daily topics + `18` Part 2+3 cue cards across `person`/`place`/`object`/`event`/`experience`; programmer incident card removed.

## 2. `D5` Specific Errata Verification Checklist

| Item | V6.1 Defect | V7 Verified Resolution | Status |
|---|---|---|---|
| `alternative` `morphemeTip` | Folk etymology (`alter + native`) | Corrected to Latin *alternus* (`alter` + `-ative`), explicitly noting unrelated to *native* | PASS |
| `Little did...` (`S080`, formerly `S084`) | `"Little did"` merged as single `modifier` | Split into `"Little"` (`modifier`) + `"did"` (`verb`) + `"suspect"` (`verb`) | PASS |
| `studyHoursLedger.cefrNote` | Rigid `B1 = 4.5, B2 = 6.5` | Updated to `B1 ≈ 4.0~5.0，B2 ≈ 5.5~6.5（通行参考口径，仅供参考）` | PASS |
| 4 conflicting study-hours totals | `100h` vs `93.25h` vs `150h` vs hardcoded `149h` | Computed dynamically in `build_v6_curriculum.py`; `L-LEDGER` `0/79` hits | PASS |
| `compelling` paraphrase pair | Example & gloss sense mismatch | Unified under persuasive/convincing sense (`persuasive enough to convince experts`, `释义解释`) | PASS |
| `drop-in session` category | Misclassified as `反义否定` | Reclassified as `释义解释` | PASS |
| `quadruple` / `on a daily basis` | Misclassified as `词性转换` | Reclassified as `数量表达` and `语态句式` respectively | PASS |
| Speaking Card #1 programmer outage | Niche software engineer topic | Deleted and replaced by 32 everyday adult Part 1 & Part 2+3 cards | PASS |

## 3. All `21` `causal_chain_builder` Drills Audit

| Lesson#Drill | Theme | Slots | Verified Reconstructed Model Sentence | Status |
|---|---|---|---|---|
| `L1.3#d2` | 生态保护与清洁能源前缀派生造句 | `3` | Cities must never underestimate forest loss, while wetlands purify river water alongside renewable solar power. | PASS |
| `L1.4#d4` | 大学选课与作业提交流程 | `3` | Freshmen register core courses online, confirm their weekly schedule, and submit every assignment on time. | PASS |
| `L1.5#d4` | 城郊通勤与公共设施升级 | `3` | With a convenient train station on the outskirts, residents commute smoothly to the central district. | PASS |
| `L1.6#d1` | 图表趋势与三大时态精准匹配 | `2` | In 2016, clean power overtook coal, and wind farms have expanded steadily over the past decade. | PASS |
| `L2.2#d4` | 学术文章“质疑旧假设 ➔ 调查求证 ➔ 达成新共识”逻辑链 | `3` | Scholars remain skeptical about the old assumption, investigate whether screens harm focus, and reach a new consensus. | PASS |
| `L2.3#d1` | 大作文双边让步转折高分造句 | `3` | Although green facilities require high initial investment, they cut maintenance costs and prove highly beneficial. | PASS |
| `L2.4#d1` | 科技自动化高分分词浓缩造句 | `3` | Firms adopt innovative systems designed by local teams, eliminating manual errors and boosting productivity. | PASS |
| `L2.5#d1` | 口语大白话一键升级剑桥客观学术句 | `3` | It is widely acknowledged that daily reading benefits children, after national surveys were conducted and significant evidence was gathered. | PASS |
| `L2.6#d4` | 环境议论文“工业排污加速退化 + 协同政策减轻风险”多层复合句逻辑链 | `3` | Although industrial growth seems inevitable, unchecked waste can accelerate habitat loss and jeopardize marine wildlife, so green policies must mitigate ecological risks. | PASS |
| `L5.1#d3` | Task 1 零碎数字 Overall 极值与趋势概括 | `2` | Overall, renewable power generation followed an upward trajectory, with hydropower remaining the predominant energy source throughout. | PASS |
| `L5.2#d3` | 动态图『先小幅波动 ➔ 再骤降企稳』拐点句 | `2` | Landline ownership fluctuated mildly around 75% initially before figures plummeted and plateaued at roughly 12%. | PASS |
| `L5.3#d3` | 静态表格『悬殊落差 + 极小占比』横向对比句 | `2` | The table reveals a stark disparity in educational spending, as rural tutoring expenditure remains almost negligible at 2%. | PASS |
| `L5.4#d3` | 地图题『旧机动车路改为步行区 + 原设施搬迁』空间衔接句 | `2` | The former main road has been converted into a pedestrian zone, whereas the bus station was relocated to the eastern outskirts. | PASS |
| `L5.5#d3` | 自然水循环（主动）与自来水处理（被动）混合流程图衔接 | `2` | After rising vapour begins to condense into rainfall, reservoir water is purified and distributed to urban households. | PASS |
| `L5.6#d3` | 大作文『破除单一绝对词 + 权重对比』核心表态句 | `2` | Despite minor technical shortcomings, the long-term educational equity gains of digital classrooms far outweigh these initial drawbacks. | PASS |
| `L5.7#d3` | 校园体育与青少年身心正向因果链 | `2` | Preserving daily outdoor sports classes helps alleviate academic anxiety while helping schools foster teamwork and resilience. | PASS |
| `L5.8#d3` | Agree/Disagree『先退一步承认 ➔ 当场拆穿盲区』辩证反驳链 | `2` | Admittedly, blanket street surveillance deters petty theft; however, this argument overlooks the severe risks of personal data abuse. | PASS |
| `L5.9#d3` | 双边讨论『经济发展 vs 遗产保护』归因与调和立场 | `2` | While some planners remain skeptical of costly preservation, adaptive reuse projects can reconcile urban growth with cultural heritage. | PASS |
| `L5.10#d3` | 利弊权重题『过渡阵痛可控 vs 空前红利碾压』标准骨架 | `2` | Although global e-commerce entails transitional challenges for local shops, these hurdles are overshadowed by unprecedented consumer convenience. | PASS |
| `L5.11#d3` | 报告类大作文『网络诈骗成因 ⇄ 立法威慑对策』闭环 | `2` | Since cyber fraud is largely attributable to weak data protection, heavy corporate fines must serve as a strict legal deterrent. | PASS |
| `L5.12#d3` | 十大母题跨界迁移：城乡教育资源公平分配引擎 | `2` | Choosing to allocate state funding toward rural digital classrooms helps bridge the urban-rural divide and ensures equitable educational access. | PASS |

## 4. All `50` `paraphrase_reflex` Drills Audit

| Lesson#Drill | Title | Sample Pair (`Stem ⇄ Paraphrase`) | Pairs | Status |
|---|---|---|---|---|
| `L1.2#d4` | 核心英英同义改写四连配 | `affordable ⇄ reasonably priced` (负担得起的 ⇄ 价格合理亲民的) | `4` | PASS |
| `L1.3#d1` | 核心英英同义改写四连配 | `insufficient ⇄ not enough` (不足的 ⇄ 数量不够的) | `4` | PASS |
| `L2.1#d4` | 核心英英同义改写四连配 | `preserve habitats ⇄ protect natural homes from damage` (保护栖息地 ⇄ 守护自然家园免遭破坏) | `4` | PASS |
| `L2.3#d4` | 核心英英同义改写四连配 | `deteriorate ⇄ become progressively worse` (恶化 ⇄ 状况持续变糟) | `4` | PASS |
| `L2.4#d4` | 核心英英同义改写四连配 | `eliminate ⇄ completely remove` (消除/根除 ⇄ 彻底移除) | `4` | PASS |
| `L2.5#d4` | 核心英英同义改写四连配 | `demonstrate ⇄ clearly prove or show` (证明/证实 ⇄ 清晰地证实或展示) | `4` | PASS |
| `L2.6#d5` | 核心英英同义改写四连配 | `inevitable ⇄ bound to happen` (不可避免的 ⇄ 必然会发生的) | `4` | PASS |
| `L2.12#d5` | 核心英英同义改写四连配 | `top priority ⇄ the most important issue` (头号优先事项 ⇄ 最重要核心的议题) | `4` | PASS |
| `L3.1#d0` | 阅读高频核心英英同义改写四连配（四大变形总览） | `indigenous species ⇄ native wildlife` (本土物种 / 当地野生生物) | `4` | PASS |
| `L3.1#d1` | 阅读高频高频生态与程度同义快反（进阶组） | `abundant resources ⇄ plentiful supplies` (充裕的资源 / 丰富的供应) | `4` | PASS |
| `L3.2#d2` | 阅读高频定位后考点词改写四连配（科技航运篇） | `became obsolete ⇄ fell out of use` (变得过时被淘汰 / 不再被使用) | `4` | PASS |
| `L3.3#d0` | 阅读高频摘要填空高频同义浓缩四连配 | `unearthed by researchers ⇄ excavated by archaeologists` (被研究人员发掘出土) | `4` | PASS |
| `L3.4#d0` | 阅读高频判断题程度与极性同义四连配 | `predominantly relies on ⇄ depends mainly on` (主要依赖于（留有余地，非唯一）) | `4` | PASS |
| `L3.5#d0` | 阅读高频比较天平与市政经济同义四连配 | `reluctant to abandon ⇄ unwilling to give up` (不情愿放弃) | `4` | PASS |
| `L3.6#d1` | 阅读高频Heading 抽象概括词四连配 | `prevailing belief ⇄ widespread traditional assumption` (普遍盛行的观念 / 广泛流传的传统假设) | `4` | PASS |
| `L3.7#d0` | 阅读高频抽象概括题干 ⇄ 原文具象画面四连配 | `initial capital expenditure ⇄ upfront investment of £45 million` (初期资本开支 ⇄ 四千五百万英镑前期投入) | `4` | PASS |
| `L3.8#d0` | 阅读高频学者态度极性动词四连配 | `publicly endorse the plan ⇄ express official support for the scheme` (公开支持赞同该计划) | `4` | PASS |
| `L3.9#d0` | 阅读高频单选题正确项同义换装四连配 | `tended to overlook ⇄ failed to pay attention to` (往往忽视了 / 未能留意到) | `4` | PASS |
| `L3.10#d0` | 阅读高频多选与句尾配对核心四连配 | `detrimental to wildlife ⇄ harmful for local fauna` (对野生动物有害) | `4` | PASS |
| `L3.11#d0` | 阅读高频平行阅读跨题型高频四连配 | `a major energy bottleneck ⇄ a severe power constraint` (重大能源瓶颈 / 严峻电力制约) | `4` | PASS |
| `L3.12#d1` | 第三阶收官验收：阅读高频C1 高阶同义四连配 | `substantiate the claim ⇄ back up the assertion with evidence` (用事实证据证实该说法) | `4` | PASS |
| `L4.1#d0` | 听力核心地图题方位描述同义四连配 | `immediately adjacent to ⇄ right next door to` (同侧紧挨着隔壁) | `4` | PASS |
| `L4.2#d0` | 听力核心流程图与表格表头同义四连配 | `in the next step ⇄ during the subsequent stage` (在下一步 / 在随后的工序阶段) | `4` | PASS |
| `L4.3#d0` | 听力核心卷面题干 ⇄ 耳机口语释义四连配（第一组） | `complimentary refreshments ⇄ snacks provided free of charge` (免费茶点 / 不额外收费提供的小吃) | `4` | PASS |
| `L4.3#d1` | 听力核心卷面题干 ⇄ 耳机口语释义四连配（第二组） | `postpone the opening ceremony ⇄ put the launch back by a week` (推迟开幕式 / 将启动时间延后一周) | `4` | PASS |
| `L4.4#d0` | 听力核心单选题正确项同义换装四连配 | `our immediate priority ⇄ what we must tackle first` (眼下的当务之急 / 我们必须最先处理的事) | `4` | PASS |
| `L4.5#d0` | 听力核心配对题选项箱 A–G 高度改写四连配 | `written in accessible language ⇄ easy for beginners to understand` (语言通俗易懂 / 初学者容易理解) | `4` | PASS |
| `L4.6#d0` | 听力核心Part 3 学术语气与潜台词四连配 | `sounds overly ambitious ⇄ the scope is too broad to finish in time` (听起来过于激进庞大 ⇄ 范围太宽无法按期完成) | `4` | PASS |
| `L4.7#d0` | 听力核心Part 4 卷面大纲 ⇄ 教授独白四连配 | `a major disadvantage ⇄ one significant drawback` (一个主要缺点 / 一项显著弊端) | `4` | PASS |
| `L4.8#d0` | 第四阶通关大考：听力核心高频必考四连配 | `a municipal government scheme ⇄ a new city-wide initiative` (市政当局计划方案 / 全市新倡议) | `4` | PASS |
| `L5.1#d4` | 核心英英同义改写四连配 | `shows changes in ⇄ illustrates shifts in` (清晰展示…的变化) | `4` | PASS |
| `L5.2#d4` | 核心英英同义改写四连配 | `increased sharply ⇄ witnessed a dramatic surge` (经历了急剧增长) | `4` | PASS |
| `L5.3#d4` | 核心英英同义改写四连配 | `makes up 36% of ⇄ constitutes 36% of` (占…的 36%) | `4` | PASS |
| `L5.4#d4` | 核心英英同义改写四连配 | `knocked down completely ⇄ demolished` (（建筑物）被拆除推倒) | `4` | PASS |
| `L5.5#d4` | 核心英英同义改写四连配 | `consists of eight stages ⇄ comprises eight stages` (包含八个阶段) | `4` | PASS |
| `L5.6#d4` | 核心英英同义改写四连配 | `only treats surface symptoms ⇄ offers a superficial fix` (仅提供治标不治本的权宜之计) | `4` | PASS |
| `L5.7#d4` | 核心英英同义改写四连配 | `reduce heavy pressure ⇄ alleviate the burden` (缓解沉重负担) | `4` | PASS |
| `L5.8#d4` | 核心英英同义改写四连配 | `I strongly believe that ⇄ I firmly contend that` (我坚定主张…) | `4` | PASS |
| `L5.9#d4` | 核心英英同义改写四连配 | `people who support ⇄ proponents of` (…的支持者/倡导者) | `4` | PASS |
| `L5.10#d4` | 核心英英同义改写四连配 | `inevitably bring certain costs ⇄ entail certain costs` (不可避免地伴随一定代价) | `4` | PASS |
| `L5.11#d4` | 核心英英同义改写四连配 | `is mainly caused by ⇄ is primarily attributable to` (主要归因于…) | `4` | PASS |
| `L5.12#d4` | 核心英英同义改写四连配 | `assign government money to ⇄ allocate public funds toward` (将公共资金划拨给…) | `4` | PASS |
| `L6.1#d4` | 核心英英同义改写四连配 | `In conclusion, it helped me ⇄ Looking back, it felt rewarding` (回想起来，这很有成就感) | `4` | PASS |
| `L6.2#d4` | 核心英英同义改写四连配 | `very busy and fast-paced ⇄ hectic` (忙碌紧凑的) | `4` | PASS |
| `L6.3#d4` | 核心英英同义改写四连配 | `a lucky unexpected discovery ⇄ pure serendipity` (纯粹的机缘巧合/意外惊喜) | `4` | PASS |
| `L6.4#d4` | 核心英英同义改写四连配 | `money left to spend freely ⇄ disposable income` (可支配收入) | `4` | PASS |
| `L6.5#d2` | 核心英英同义改写四连配 | `compulsory prior requirement ⇄ mandatory prerequisite` (强制性的先决条件) | `4` | PASS |
| `L6.6#d0` | 核心英英同义改写四连配 | `confirm with solid new data ⇄ corroborate` (（用实证）证实，印证) | `4` | PASS |
| `L6.7#d3` | 核心英英同义改写四连配 | `brief and free of wordiness ⇄ concise` (简明扼要的，精炼的) | `4` | PASS |
| `L6.8#d1` | 核心英英同义改写四连配 | `carrying the exact same meaning ⇄ synonymous` (同义的，等同的) | `4` | PASS |

## 5. 5% Random Sample Audit of 4,480 Lexical Items (`224` items, `seed=202607`)

| # | Tier | Item ID | Headword / Collocation | IPA | POS | Chinese Gloss | Status |
|---|---|---|---|---|---|---|---|
| 1 | Tier 2 Reading | `starter:rvocab:2335` | `meta-analysis` | `/ˌmetə əˈnæləsɪs/` | `n.` | n. 多项研究荟萃综合分析 | PASS |
| 2 | Tier 1 Listening | `starter:listen:0387` | `stool` | `/stuːl/` | `n.` | n. 凳子 | PASS |
| 3 | Tier 2 Reading | `starter:rvocab:2286` | `double-blind` | `/ˌdʌbl ˈblaɪnd/` | `adj.` | adj. 双盲对照实验设计的 | PASS |
| 4 | Tier 1 Listening | `starter:listen:0423` | `letterbox` | `/ˈletəbɒks/` | `n.` | n. 信箱投递口 | PASS |
| 5 | Tier 2 Reading | `starter:rvocab:0866` | `metamorphosis` | `/ˌmetəˈmɔːfəsɪs/` | `n.` | n. 昆虫变态发育；质变 | PASS |
| 6 | Tier 2 Reading | `starter:rvocab:1087` | `nomad` | `/ˈnəʊmæd/` | `n.` | n. 游牧民 | PASS |
| 7 | Tier 2 Reading | `starter:rvocab:1248` | `phobia` | `/ˈfəʊbiə/` | `n.` | n. 恐惧症 | PASS |
| 8 | Tier 3 Collocation | `starter:colloc:0238` | `promote legal awareness in secondary schools` | `—` | `phrase` | 在中学普及法治意识 | PASS |
| 9 | Tier 3 Collocation | `starter:colloc:0208` | `cultivate constructive civil online dialogue` | `—` | `phrase` | 倡导建设性的理性网络对话 | PASS |
| 10 | Tier 2 Reading | `starter:rvocab:2298` | `extrapolation` | `/ɪkˌstræpəˈleɪʃn/` | `n.` | n. 数据趋势外推预测 | PASS |
| 11 | Tier 2 Reading | `starter:rvocab:1582` | `infrared` | `/ˌɪnfrəˈred/` | `adj.` | adj. 红外线波段的 | PASS |
| 12 | Tier 1 Listening | `starter:listen:1164` | `magician` | `/məˈdʒɪʃn/` | `n.` | n. 魔术师 | PASS |
| 13 | Tier 2 Reading | `starter:rvocab:1240` | `optimistic` | `/ˌɒptɪˈmɪstɪk/` | `adj.` | adj. 乐观的 | PASS |
| 14 | Tier 2 Reading | `starter:rvocab:2330` | `margin` | `/ˈmɑːdʒɪn/` | `n.` | n. 统计误差幅度；边缘空间 | PASS |
| 15 | Tier 2 Reading | `starter:rvocab:1447` | `magistrate` | `/ˈmædʒɪstreɪt/` | `n.` | n. 地方法官，治安推事 | PASS |
| 16 | Tier 2 Reading | `starter:rvocab:1448` | `malpractice` | `/ˌmælˈpræktɪs/` | `n.` | n. 渎职违规操作 | PASS |
| 17 | Tier 2 Reading | `starter:rvocab:1339` | `commodity` | `/kəˈmɒdəti/` | `n.` | n. 大宗贸易商品 | PASS |
| 18 | Tier 2 Reading | `starter:rvocab:2402` | `unbiased` | `/ʌnˈbaɪəst/` | `adj.` | adj. 客观无偏倚的 | PASS |
| 19 | Tier 2 Reading | `starter:rvocab:1662` | `turbulence` | `/ˈtɜːbjələns/` | `n.` | n. 气流湍流；动荡 | PASS |
| 20 | Tier 2 Reading | `starter:rvocab:0614` | `freshwater` | `/ˈfreʃwɔːtə(r)/` | `adj.` | adj. 淡水的 | PASS |
| 21 | Tier 1 Listening | `starter:listen:0318` | `methodology` | `/ˌmeθəˈdɒlədʒi/` | `n.` | 研究方法论（Part 3 导师讨论必考） | PASS |
| 22 | Tier 2 Reading | `starter:rvocab:2709` | `doubtful` | `/ˈdaʊtfl/` | `adj.` | adj. 存疑难以预料未定的 | PASS |
| 23 | Tier 2 Reading | `starter:rvocab:0331` | `transmit` | `/trænzˈmɪt/` | `v.` | v. 传播，传输 | PASS |
| 24 | Tier 2 Reading | `starter:rvocab:1237` | `nostalgia` | `/nɒˈstældʒə/` | `n.` | n. 怀旧情结 | PASS |
| 25 | Tier 2 Reading | `starter:rvocab:2399` | `theoretical` | `/ˌθɪəˈretɪkl/` | `adj.` | adj. 纯理论推导层面的 | PASS |
| 26 | Tier 2 Reading | `starter:rvocab:1489` | `redistribution` | `/ˌriːdɪstrɪˈbjuːʃn/` | `n.` | n. 财富再分配 | PASS |
| 27 | Tier 1 Listening | `starter:listen:0789` | `police station` | `/pəˈliːs steɪʃn/` | `n.` | n. 警察局 | PASS |
| 28 | Tier 2 Reading | `starter:rvocab:1594` | `magnetism` | `/ˈmæɡnətɪzəm/` | `n.` | n. 磁力现象 | PASS |
| 29 | Tier 2 Reading | `starter:rvocab:1947` | `sewerage` | `/ˈsuːərɪdʒ/` | `n.` | n. 市政地下排污管网系统 | PASS |
| 30 | Tier 2 Reading | `starter:rvocab:0065` | `confront` | `/kənˈfrʌnt/` | `v.` | v. 面临，正视 | PASS |
| 31 | Tier 2 Reading | `starter:rvocab:1515` | `alloy` | `/ˈælɔɪ/` | `n.` | n. 金属合金 | PASS |
| 32 | Tier 2 Reading | `starter:rvocab:1795` | `rhetorical` | `/rɪˈtɒrɪkl/` | `adj.` | adj. 修辞设问性质的 | PASS |
| 33 | Tier 1 Listening | `starter:listen:1083` | `employee` | `/ɪmˈplɔɪiː/` | `n.` | n. 雇员，员工 | PASS |
| 34 | Tier 2 Reading | `starter:rvocab:0604` | `extinct` | `/ɪkˈstɪŋkt/` | `adj.` | adj. 已灭绝的；死火山的 | PASS |
| 35 | Tier 3 Collocation | `starter:colloc:0108` | `take a constructive gap year before university` | `—` | `phrase` | 在大学前度过有建设性的间隔年 | PASS |
| 36 | Tier 2 Reading | `starter:rvocab:1727` | `grammatical` | `/ɡrəˈmætɪkl/` | `adj.` | adj. 语法结构规则的 | PASS |
| 37 | Tier 2 Reading | `starter:rvocab:2594` | `authoritative` | `/ɔːˈθɒrɪtətɪv/` | `adj.` | adj. 权威详实可信的 | PASS |
| 38 | Tier 1 Listening | `starter:listen:0401` | `refrigerator` | `/rɪˈfrɪdʒəreɪtə(r)/` | `n.` | n. 电冰箱 | PASS |
| 39 | Tier 2 Reading | `starter:rvocab:1055` | `industrialisation` | `/ɪnˌdʌstriəlaɪˈzeɪʃn/` | `n.` | n. 工业化进程 | PASS |
| 40 | Tier 2 Reading | `starter:rvocab:0807` | `epigenetic` | `/ˌepɪdʒəˈnetɪk/` | `adj.` | adj. 表观遗传学的 | PASS |
| 41 | Tier 2 Reading | `starter:rvocab:2299` | `fallacious` | `/fəˈleɪʃəs/` | `adj.` | adj. 逻辑谬误站不住脚的 | PASS |
| 42 | Tier 2 Reading | `starter:rvocab:1050` | `imperialism` | `/ɪmˈpɪəriəlɪzəm/` | `n.` | n. 帝国扩张主义 | PASS |
| 43 | Tier 1 Listening | `starter:listen:0805` | `tennis court` | `/ˈtenɪs kɔːt/` | `n.` | n. 网球场 | PASS |
| 44 | Tier 1 Listening | `starter:listen:1383` | `cheetah` | `/ˈtʃiːtə/` | `n.` | n. 猎豹 | PASS |
| 45 | Tier 1 Listening | `starter:listen:0555` | `invigilator` | `/ɪnˈvɪdʒɪleɪtə(r)/` | `n.` | n. 监考老师 | PASS |
| 46 | Tier 2 Reading | `starter:rvocab:0445` | `inferior` | `/ɪnˈfɪəriə(r)/` | `adj.` | adj. 较差的，次等的 | PASS |
| 47 | Tier 1 Listening | `starter:listen:0530` | `lab coat` | `/ˈlæb kəʊt/` | `n.` | n. 实验白大褂 | PASS |
| 48 | Tier 2 Reading | `starter:rvocab:0659` | `mitigation` | `/ˌmɪtɪˈɡeɪʃn/` | `n.` | n. 气候减缓行动，减轻 | PASS |
| 49 | Tier 2 Reading | `starter:rvocab:2519` | `dissolution` | `/ˌdɪsəˈluːʃn/` | `n.` | n. 机构解散；溶解 | PASS |
| 50 | Tier 1 Listening | `starter:listen:1122` | `sponsor` | `/ˈspɒnsə(r)/` | `n.` | n. 赞助商 | PASS |
| 51 | Tier 1 Listening | `starter:listen:0425` | `socket` | `/ˈsɒkɪt/` | `n.` | n. 电源插座 | PASS |
| 52 | Tier 2 Reading | `starter:rvocab:2555` | `flexibility` | `/ˌfleksəˈbɪləti/` | `n.` | n. 灵活变通适应性 | PASS |
| 53 | Tier 2 Reading | `starter:rvocab:2527` | `dynamism` | `/ˈdaɪnəmɪzəm/` | `n.` | n. 蓬勃创新活力 | PASS |
| 54 | Tier 1 Listening | `starter:listen:0980` | `aubergine` | `/ˈəʊbəʒiːn/` | `n.` | n. 茄子 | PASS |
| 55 | Tier 2 Reading | `starter:rvocab:1326` | `capitalism` | `/ˈkæpɪtəlɪzəm/` | `n.` | n. 资本主义经济体制 | PASS |
| 56 | Tier 2 Reading | `starter:rvocab:2524` | `drawback` | `/ˈdrɔːbæk/` | `n.` | n. 弊端缺陷 | PASS |
| 57 | Tier 2 Reading | `starter:rvocab:1372` | `disbursement` | `/dɪsˈbɜːsmənt/` | `n.` | n. 公共资金拨付支出 | PASS |
| 58 | Tier 2 Reading | `starter:rvocab:1532` | `centrifugal` | `/ˌsentrɪˈfjuːɡl/` | `adj.` | adj. 离心力的 | PASS |
| 59 | Tier 2 Reading | `starter:rvocab:1770` | `orthography` | `/ɔːˈθɒɡrəfi/` | `n.` | n. 文字正字拼写法规范 | PASS |
| 60 | Tier 2 Reading | `starter:rvocab:2152` | `diagnose` | `/ˈdaɪəɡnəʊz/` | `v.` | v. 临床诊断出疾病 | PASS |
| 61 | Tier 3 Collocation | `starter:colloc:0280` | `counteract a sedentary desk-bound lifestyle` | `—` | `phrase` | 抵消久坐伏案生活方式的危害 | PASS |
| 62 | Tier 2 Reading | `starter:rvocab:1898` | `joist` | `/dʒɔɪst/` | `n.` | n. 楼板承重小木梁或钢搁栅 | PASS |
| 63 | Tier 2 Reading | `starter:rvocab:1541` | `cosmic` | `/ˈkɒzmɪk/` | `adj.` | adj. 宇宙射线的，外太空的 | PASS |
| 64 | Tier 1 Listening | `starter:listen:0195` | `philosophy` | `/fɪˈlɒsəfi/` | `n.` | 哲学（两个 ph） | PASS |
| 65 | Tier 2 Reading | `starter:rvocab:0821` | `gene` | `/dʒiːn/` | `n.` | n. 基因 | PASS |
| 66 | Tier 1 Listening | `starter:listen:1397` | `peacock` | `/ˈpiːkɒk/` | `n.` | n. 孔雀 | PASS |
| 67 | Tier 2 Reading | `starter:rvocab:0194` | `incorporate` | `/ɪnˈkɔːpəreɪt/` | `v.` | v. 纳入，把……并入 | PASS |
| 68 | Tier 1 Listening | `starter:listen:0714` | `chapel` | `/ˈtʃæpl/` | `n.` | n. 小礼拜堂 | PASS |
| 69 | Tier 2 Reading | `starter:rvocab:1493` | `remuneration` | `/rɪˌmjuːnəˈreɪʃn/` | `n.` | n. 薪资酬劳报酬 | PASS |
| 70 | Tier 1 Listening | `starter:listen:1230` | `blizzard` | `/ˈblɪzəd/` | `n.` | n. 暴风雪 | PASS |
| 71 | Tier 2 Reading | `starter:rvocab:0372` | `benign` | `/bɪˈnaɪn/` | `adj.` | adj. 良性的，无害温和的 | PASS |
| 72 | Tier 2 Reading | `starter:rvocab:1046` | `hominin` | `/ˈhɒmɪnɪn/` | `n.` | n. 古人类族物种 | PASS |
| 73 | Tier 2 Reading | `starter:rvocab:1509` | `tribunal` | `/traɪˈbjuːnl/` | `n.` | n. 特别仲裁法庭 | PASS |
| 74 | Tier 2 Reading | `starter:rvocab:2459` | `complementarity` | `/ˌkɒmplɪmenˈtærəti/` | `n.` | n. 优势互补关系 | PASS |
| 75 | Tier 2 Reading | `starter:rvocab:1908` | `minimalism` | `/ˈmɪnɪməlɪzəm/` | `n.` | n. 极简主义设计风潮 | PASS |
| 76 | Tier 1 Listening | `starter:listen:0285` | `medieval` | `/ˌmediˈiːvl/` | `adj.` | 中世纪的（medi + eval） | PASS |
| 77 | Tier 2 Reading | `starter:rvocab:1286` | `stressor` | `/ˈstresə(r)/` | `n.` | n. 心理压力源 | PASS |
| 78 | Tier 2 Reading | `starter:rvocab:2360` | `probability` | `/ˌprɒbəˈbɪləti/` | `n.` | n. 发生概率，可能性 | PASS |
| 79 | Tier 2 Reading | `starter:rvocab:0716` | `stratosphere` | `/ˈstrætəsfɪə(r)/` | `n.` | n. 平流层 | PASS |
| 80 | Tier 1 Listening | `starter:listen:0140` | `allergies` | `/ˈælədʒiz/` | `n.` | 过敏史（夏令营/医疗登记表常考复数） | PASS |
| 81 | Tier 2 Reading | `starter:rvocab:0996` | `cuneiform` | `/ˈkjuːnɪfɔːm/` | `n.` | n. 美索不达米亚楔形文字 | PASS |
| 82 | Tier 2 Reading | `starter:rvocab:0291` | `resemble` | `/rɪˈzembl/` | `v.` | v. 像，与……类似 | PASS |
| 83 | Tier 1 Listening | `starter:listen:0301` | `habitat` | `/ˈhæbɪtæt/` | `n.` | 栖息地 | PASS |
| 84 | Tier 2 Reading | `starter:rvocab:0326` | `thrive` | `/θraɪv/` | `v.` | v. 兴旺发达，繁盛 | PASS |
| 85 | Tier 1 Listening | `starter:listen:1210` | `windsurfing` | `/ˈwɪndsɜːfɪŋ/` | `n.` | n. 帆板冲浪 | PASS |
| 86 | Tier 2 Reading | `starter:rvocab:0290` | `repudiate` | `/rɪˈpjuːdieɪt/` | `v.` | v. 否定，批驳 | PASS |
| 87 | Tier 1 Listening | `starter:listen:1059` | `instalment` | `/ɪnˈstɔːlmənt/` | `n.` | n. 分期付款的一期 | PASS |
| 88 | Tier 2 Reading | `starter:rvocab:1705` | `dichotomy` | `/daɪˈkɒtəmi/` | `n.` | n. 二元对立划分 | PASS |
| 89 | Tier 1 Listening | `starter:listen:0533` | `warden` | `/ˈwɔːdn/` | `n.` | n. 宿舍管理员；巡视员 | PASS |
| 90 | Tier 2 Reading | `starter:rvocab:0753` | `biochemist` | `/ˌbaɪəʊˈkemɪst/` | `n.` | n. 生物化学家 | PASS |
| 91 | Tier 3 Collocation | `starter:colloc:0194` | `erode public trust in mainstream institutions` | `—` | `phrase` | 侵蚀公众对主流机构的信任 | PASS |
| 92 | Tier 1 Listening | `starter:listen:1238` | `frostbite` | `/ˈfrɒstbaɪt/` | `n.` | n. 冻伤 | PASS |
| 93 | Tier 2 Reading | `starter:rvocab:0328` | `tolerate` | `/ˈtɒləreɪt/` | `v.` | v. 容忍；耐受恶劣条件 | PASS |
| 94 | Tier 2 Reading | `starter:rvocab:1222` | `mindfulness` | `/ˈmaɪndflnəs/` | `n.` | n. 正念专注练习 | PASS |
| 95 | Tier 1 Listening | `starter:listen:0955` | `lobster` | `/ˈlɒbstə(r)/` | `n.` | n. 龙虾 | PASS |
| 96 | Tier 2 Reading | `starter:rvocab:2416` | `adversity` | `/ədˈvɜːsəti/` | `n.` | n. 逆境与艰难困苦 | PASS |
| 97 | Tier 2 Reading | `starter:rvocab:0960` | `aristocratic` | `/ˌærɪstəˈkrætɪk/` | `adj.` | adj. 贵族统治的 | PASS |
| 98 | Tier 2 Reading | `starter:rvocab:2294` | `estimate` | `/ˈestɪmət/` | `n.` | n. 统计估算数值 | PASS |
| 99 | Tier 1 Listening | `starter:listen:0528` | `test tube` | `/ˈtest tjuːb/` | `n.` | n. 试管 | PASS |
| 100 | Tier 1 Listening | `starter:listen:0035` | `equipment` | `/ɪˈkwɪpmənt/` | `n.` | 设备，器材（经典不可数名词！加 s 直接零分！） | PASS |
| 101 | Tier 2 Reading | `starter:rvocab:1976` | `algorithmic` | `/ˌælɡəˈrɪðmɪk/` | `adj.` | adj. 算法推荐驱动的 | PASS |
| 102 | Tier 1 Listening | `starter:listen:1279` | `quartz` | `/kwɔːts/` | `n.` | n. 石英 | PASS |
| 103 | Tier 1 Listening | `starter:listen:0977` | `cauliflower` | `/ˈkɒliflaʊə(r)/` | `n.` | n. 花椰菜，菜花 | PASS |
| 104 | Tier 1 Listening | `starter:listen:1211` | `snorkelling` | `/ˈsnɔːkəlɪŋ/` | `n.` | n. 浮潜 | PASS |
| 105 | Tier 2 Reading | `starter:rvocab:1747` | `lexicography` | `/ˌleksɪˈkɒɡrəfi/` | `n.` | n. 词典编纂学 | PASS |
| 106 | Tier 2 Reading | `starter:rvocab:0079` | `cooperate` | `/kəʊˈɒpəreɪt/` | `v.` | v. 合作，配合 | PASS |
| 107 | Tier 2 Reading | `starter:rvocab:0610` | `flora` | `/ˈflɔːrə/` | `n.` | n. 某地区植物群 | PASS |
| 108 | Tier 2 Reading | `starter:rvocab:0244` | `overcome` | `/ˌəʊvəˈkʌm/` | `v.` | v. 克服，战胜 | PASS |
| 109 | Tier 2 Reading | `starter:rvocab:0226` | `mobilise` | `/ˈməʊbəlaɪz/` | `v.` | v. 动员，调动资源 | PASS |
| 110 | Tier 2 Reading | `starter:rvocab:2426` | `alternation` | `/ˌɔːltəˈneɪʃn/` | `n.` | n. 周期交替轮换 | PASS |
| 111 | Tier 2 Reading | `starter:rvocab:0369` | `authentic` | `/ɔːˈθentɪk/` | `adj.` | adj. 真实的，正宗的 | PASS |
| 112 | Tier 1 Listening | `starter:listen:0447` | `brickwork` | `/ˈbrɪkwɜːk/` | `n.` | n. 砖墙结构 | PASS |
| 113 | Tier 2 Reading | `starter:rvocab:2384` | `speculation` | `/ˌspekjuˈleɪʃn/` | `n.` | n. 缺乏实据的揣测；投机 | PASS |
| 114 | Tier 1 Listening | `starter:listen:0773` | `borough` | `/ˈbʌrə/` | `n.` | n. 自治市镇，行政区 | PASS |
| 115 | Tier 2 Reading | `starter:rvocab:0305` | `scrutinise` | `/ˈskruːtənaɪz/` | `v.` | v. 仔细审查，细察 | PASS |
| 116 | Tier 1 Listening | `starter:listen:0247` | `flavour / flavor` | `/ˈfleɪvə(r)/` | `n.` | 风味，口味（英美双拼） | PASS |
| 117 | Tier 1 Listening | `starter:listen:0837` | `painkiller` | `/ˈpeɪnkɪlə(r)/` | `n.` | n. 止痛药 | PASS |
| 118 | Tier 3 Collocation | `starter:colloc:0244` | `penalise environmental dumping severely` | `—` | `phrase` | 严惩非法倾倒污染环境行为 | PASS |
| 119 | Tier 2 Reading | `starter:rvocab:0422` | `feasible` | `/ˈfiːzəbl/` | `adj.` | adj. 可行的，行得通的 | PASS |
| 120 | Tier 1 Listening | `starter:listen:0159` | `handouts` | `/ˈhændaʊts/` | `n.` | 课堂讲义资料（连写复数） | PASS |
| 121 | Tier 1 Listening | `starter:listen:1369` | `dolphin` | `/ˈdɒlfɪn/` | `n.` | n. 海豚 | PASS |
| 122 | Tier 2 Reading | `starter:rvocab:1816` | `syntactic` | `/sɪnˈtæktɪk/` | `adj.` | adj. 句法结构层面的 | PASS |
| 123 | Tier 2 Reading | `starter:rvocab:2024` | `flywheel` | `/ˈflaɪwiːl/` | `n.` | n. 储能惯性飞轮 | PASS |
| 124 | Tier 2 Reading | `starter:rvocab:1775` | `pedagogy` | `/ˈpedəɡɒdʒi/` | `n.` | n. 教育学，教学方法论 | PASS |
| 125 | Tier 2 Reading | `starter:rvocab:2558` | `futility` | `/fjuːˈtɪləti/` | `n.` | n. 徒劳无功状态 | PASS |
| 126 | Tier 2 Reading | `starter:rvocab:0385` | `consistent` | `/kənˈsɪstənt/` | `adj.` | adj. 始终如一的，相吻合的 | PASS |
| 127 | Tier 2 Reading | `starter:rvocab:0329` | `transcend` | `/trænˈsend/` | `v.` | v. 超越界限 | PASS |
| 128 | Tier 2 Reading | `starter:rvocab:0581` | `dispersal` | `/dɪˈspɜːsl/` | `n.` | n. 种子或种群散布 | PASS |
| 129 | Tier 2 Reading | `starter:rvocab:1672` | `accentuate` | `/əkˈsentʃueɪt/` | `v.` | v. 突显，重读强调 | PASS |
| 130 | Tier 2 Reading | `starter:rvocab:0901` | `prehensile` | `/prɪˈhensaɪl/` | `adj.` | adj. 尾巴或脚趾能抓握的 | PASS |
| 131 | Tier 2 Reading | `starter:rvocab:1413` | `humanitarian` | `/hjuːˌmænɪˈteəriən/` | `adj.` | adj. 人道主义援助的 | PASS |
| 132 | Tier 1 Listening | `starter:listen:0616` | `cancellation` | `/ˌkænsəˈleɪʃn/` | `n.` | n. 取消，退订 | PASS |
| 133 | Tier 1 Listening | `starter:listen:1271` | `boulder` | `/ˈbəʊldə(r)/` | `n.` | n. 巨砾，大圆石 | PASS |
| 134 | Tier 3 Collocation | `starter:colloc:0223` | `act as a visible legal deterrent against crime` | `—` | `phrase` | 充当遏制犯罪的明确法律威慑 | PASS |
| 135 | Tier 3 Collocation | `starter:colloc:0279` | `experience genuine cultural serendipity` | `—` | `phrase` | 收获不期而遇的文化惊喜 | PASS |
| 136 | Tier 1 Listening | `starter:listen:0559` | `reservation` | `/ˌrezəˈveɪʃn/` | `n.` | n. 预约，预订 | PASS |
| 137 | Tier 1 Listening | `starter:listen:1087` | `receptionist` | `/rɪˈsepʃənɪst/` | `n.` | n. 前台接待员 | PASS |
| 138 | Tier 1 Listening | `starter:listen:1056` | `overdraft` | `/ˈəʊvədrɑːft/` | `n.` | n. 银行透支额 | PASS |
| 139 | Tier 2 Reading | `starter:rvocab:0482` | `precise` | `/prɪˈsaɪs/` | `adj.` | adj. 精确无误的 | PASS |
| 140 | Tier 1 Listening | `starter:listen:0833` | `syringe` | `/sɪˈrɪndʒ/` | `n.` | n. 注射器 | PASS |
| 141 | Tier 2 Reading | `starter:rvocab:2580` | `appreciable` | `/əˈpriːʃəbl/` | `adj.` | adj. 相当可观易察觉的 | PASS |
| 142 | Tier 1 Listening | `starter:listen:0501` | `folder` | `/ˈfəʊldə(r)/` | `n.` | n. 文件夹 | PASS |
| 143 | Tier 2 Reading | `starter:rvocab:2276` | `credibility` | `/ˌkredəˈbɪləti/` | `n.` | n. 学术证据可信度 | PASS |
| 144 | Tier 2 Reading | `starter:rvocab:2134` | `cholera` | `/ˈkɒlərə/` | `n.` | n. 霍乱传染病 | PASS |
| 145 | Tier 2 Reading | `starter:rvocab:1225` | `motive` | `/ˈməʊtɪv/` | `n.` | n. 行为动机 | PASS |
| 146 | Tier 2 Reading | `starter:rvocab:2455` | `downfall` | `/ˈdaʊnfɔːl/` | `n.` | n. 政权或机构垮台衰败 | PASS |
| 147 | Tier 2 Reading | `starter:rvocab:0039` | `cease` | `/siːs/` | `v.` | v. 停止，终止 | PASS |
| 148 | Tier 2 Reading | `starter:rvocab:0319` | `succumb` | `/səˈkʌm/` | `v.` | v. 屈服于，死于 | PASS |
| 149 | Tier 1 Listening | `starter:listen:0536` | `bursary` | `/ˈbɜːsəri/` | `n.` | n. 助学金 | PASS |
| 150 | Tier 2 Reading | `starter:rvocab:2592` | `auspicious` | `/ɔːˈspɪʃəs/` | `adj.` | adj. 预兆吉利开端良好的 | PASS |
| 151 | Tier 3 Collocation | `starter:colloc:0027` | `reduce reliance on private automobiles` | `—` | `phrase` | 降低对私家车的依赖 | PASS |
| 152 | Tier 2 Reading | `starter:rvocab:2430` | `anticipation` | `/ænˌtɪsɪˈpeɪʃn/` | `n.` | n. 预先期盼与防范 | PASS |
| 153 | Tier 1 Listening | `starter:listen:1263` | `lagoon` | `/ləˈɡuːn/` | `n.` | n. 潟湖，浅水海湾 | PASS |
| 154 | Tier 2 Reading | `starter:rvocab:2302` | `falsify` | `/ˈfɔːlsɪfaɪ/` | `v.` | v. 证伪假说；篡改数据 | PASS |
| 155 | Tier 2 Reading | `starter:rvocab:2386` | `spurious` | `/ˈspjʊəriəs/` | `adj.` | adj. 伪相关的，似是而非的 | PASS |
| 156 | Tier 1 Listening | `starter:listen:0683` | `traffic light` | `/ˈtræfɪk laɪt/` | `n.` | n. 交通红绿灯 | PASS |
| 157 | Tier 2 Reading | `starter:rvocab:0253` | `pioneer` | `/ˌpaɪəˈnɪə(r)/` | `v.` | v. 开创，倡导 | PASS |
| 158 | Tier 3 Collocation | `starter:colloc:0029` | `create inclusive civic third spaces` | `—` | `phrase` | 创造包容性的城市第三公共空间 | PASS |
| 159 | Tier 1 Listening | `starter:listen:0139` | `accessories` | `/əkˈsesəriz/` | `n.` | 配件，饰品（双写 cc + 双写 ss + ies！） | PASS |
| 160 | Tier 1 Listening | `starter:listen:0941` | `dairy` | `/ˈdeəri/` | `n.` | n. 乳制品 | PASS |
| 161 | Tier 1 Listening | `starter:listen:0642` | `handlebar` | `/ˈhændlbɑː(r)/` | `n.` | n. 自行车车把 | PASS |
| 162 | Tier 2 Reading | `starter:rvocab:2034` | `hardware` | `/ˈhɑːdweə(r)/` | `n.` | n. 计算机物理硬件设备 | PASS |
| 163 | Tier 2 Reading | `starter:rvocab:0831` | `gill` | `/ɡɪl/` | `n.` | n. 鱼鳃 | PASS |
| 164 | Tier 1 Listening | `starter:listen:1113` | `freight` | `/freɪt/` | `n.` | n. 货运 | PASS |
| 165 | Tier 3 Collocation | `starter:colloc:0161` | `prevent chronic occupational burnout` | `—` | `phrase` | 预防长期的职业倦怠 | PASS |
| 166 | Tier 2 Reading | `starter:rvocab:1841` | `blueprint` | `/ˈbluːprɪnt/` | `n.` | n. 工程设计蓝图 | PASS |
| 167 | Tier 2 Reading | `starter:rvocab:1560` | `eruption` | `/ɪˈrʌpʃn/` | `n.` | n. 火山喷发；突然爆发 | PASS |
| 168 | Tier 2 Reading | `starter:rvocab:0562` | `contaminant` | `/kənˈtæmɪnənt/` | `n.` | n. 污染物 | PASS |
| 169 | Tier 2 Reading | `starter:rvocab:1176` | `dyslexia` | `/dɪsˈleksiə/` | `n.` | n. 阅读读写障碍症 | PASS |
| 170 | Tier 1 Listening | `starter:listen:1344` | `washable` | `/ˈwɒʃəbl/` | `adj.` | adj. 可水洗的 | PASS |
| 171 | Tier 2 Reading | `starter:rvocab:2064` | `miniaturisation` | `/ˌmɪnətʃəraɪˈzeɪʃn/` | `n.` | n. 电子元件微型化趋势 | PASS |
| 172 | Tier 2 Reading | `starter:rvocab:2224` | `relapse` | `/rɪˈlæps/` | `n.` | n. 旧病复发 | PASS |
| 173 | Tier 2 Reading | `starter:rvocab:0596` | `equilibrium` | `/ˌiːkwɪˈlɪbriəm/` | `n.` | n. 动态平衡，均衡 | PASS |
| 174 | Tier 2 Reading | `starter:rvocab:2638` | `conceivable` | `/kənˈsiːvəbl/` | `adj.` | adj. 可想而知想得到的 | PASS |
| 175 | Tier 1 Listening | `starter:listen:0079` | `bulletin` | `/ˈbʊlətɪn/` | `n.` | 公告，简报（双写 ll + etin，校园通知高频词） | PASS |
| 176 | Tier 2 Reading | `starter:rvocab:1514` | `aerodynamics` | `/ˌeərəʊdaɪˈnæmɪks/` | `n.` | n. 空气动力学 | PASS |
| 177 | Tier 1 Listening | `starter:listen:1015` | `casserole` | `/ˈkæsərəʊl/` | `n.` | n. 砂锅炖菜 | PASS |
| 178 | Tier 2 Reading | `starter:rvocab:0726` | `toxicity` | `/tɒkˈsɪsəti/` | `n.` | n. 毒性程度 | PASS |
| 179 | Tier 1 Listening | `starter:listen:0176` | `species` | `/ˈspiːʃiːz/` | `n.` | 物种（单复数同形！永远带 s） | PASS |
| 180 | Tier 2 Reading | `starter:rvocab:1492` | `regulatory` | `/ˈreɡjələtəri/` | `adj.` | adj. 监管职能的 | PASS |
| 181 | Tier 2 Reading | `starter:rvocab:2157` | `efficacy` | `/ˈefɪkəsi/` | `n.` | n. 药物或疫苗临床有效性 | PASS |
| 182 | Tier 1 Listening | `starter:listen:0645` | `gearbox` | `/ˈɡɪəbɒks/` | `n.` | n. 变速箱 | PASS |
| 183 | Tier 1 Listening | `starter:listen:1248` | `volcano` | `/vɒlˈkeɪnəʊ/` | `n.` | n. 火山 | PASS |
| 184 | Tier 2 Reading | `starter:rvocab:0791` | `cytoplasm` | `/ˈsaɪtəʊplæzəm/` | `n.` | n. 细胞质 | PASS |
| 185 | Tier 2 Reading | `starter:rvocab:1659` | `trajectory` | `/trəˈdʒektəri/` | `n.` | n. 飞行轨道；演变轨迹 | PASS |
| 186 | Tier 2 Reading | `starter:rvocab:1127` | `siege` | `/siːdʒ/` | `n.` | n. 围城战役 | PASS |
| 187 | Tier 2 Reading | `starter:rvocab:2264` | `comparative` | `/kəmˈpærətɪv/` | `adj.` | adj. 跨样本对比研究的 | PASS |
| 188 | Tier 2 Reading | `starter:rvocab:2615` | `characteristic` | `/ˌkærəktəˈrɪstɪk/` | `adj.` | adj. 独具代表性特征的 | PASS |
| 189 | Tier 2 Reading | `starter:rvocab:0002` | `abolish` | `/əˈbɒlɪʃ/` | `v.` | v. 废除，取消 | PASS |
| 190 | Tier 2 Reading | `starter:rvocab:2326` | `limitation` | `/ˌlɪmɪˈteɪʃn/` | `n.` | n. 研究方法局限性 | PASS |
| 191 | Tier 3 Collocation | `starter:colloc:0200` | `distinguish objective reporting from paid promotion` | `—` | `phrase` | 区分客观报道与软文推广 | PASS |
| 192 | Tier 1 Listening | `starter:listen:0482` | `vacation` | `/vəˈkeɪʃn/` | `n.` | n. 大学假期 | PASS |
| 193 | Tier 2 Reading | `starter:rvocab:2488` | `curiosity` | `/ˌkjʊəriˈɒsəti/` | `n.` | n. 求知好奇心；珍奇之物 | PASS |
| 194 | Tier 2 Reading | `starter:rvocab:2621` | `coercive` | `/kəʊˈɜːsɪv/` | `adj.` | adj. 强迫高压威逼的 | PASS |
| 195 | Tier 2 Reading | `starter:rvocab:1505` | `surplus` | `/ˈsɜːpləs/` | `n.` | n. 贸易顺差，财政盈余 | PASS |
| 196 | Tier 2 Reading | `starter:rvocab:0441` | `incompatible` | `/ˌɪnkəmˈpætəbl/` | `adj.` | adj. 不相容的，矛盾的 | PASS |
| 197 | Tier 2 Reading | `starter:rvocab:1009` | `egalitarian` | `/ɪˌɡælɪˈteəriən/` | `adj.` | adj. 平等主义社会的 | PASS |
| 198 | Tier 2 Reading | `starter:rvocab:0778` | `colonisation` | `/ˌkɒlənaɪˈzeɪʃn/` | `n.` | n. 物种定殖；殖民 | PASS |
| 199 | Tier 2 Reading | `starter:rvocab:2091` | `simulation` | `/ˌsɪmjuˈleɪʃn/` | `n.` | n. 计算机仿真模拟实验 | PASS |
| 200 | Tier 2 Reading | `starter:rvocab:1269` | `recall` | `/rɪˈkɔːl/` | `v.` | v. 回忆检索出信息 | PASS |
| 201 | Tier 3 Collocation | `starter:colloc:0037` | `safeguard personal data privacy` | `—` | `phrase` | 保障个人数据隐私 | PASS |
| 202 | Tier 1 Listening | `starter:listen:0708` | `fortress` | `/ˈfɔːtrəs/` | `n.` | n. 堡垒，要塞 | PASS |
| 203 | Tier 1 Listening | `starter:listen:1093` | `retirement` | `/rɪˈtaɪəmənt/` | `n.` | n. 退休 | PASS |
| 204 | Tier 1 Listening | `starter:listen:0698` | `fountain` | `/ˈfaʊntən/` | `n.` | n. 喷泉 | PASS |
| 205 | Tier 2 Reading | `starter:rvocab:0181` | `hypothesise` | `/haɪˈpɒθəsaɪz/` | `v.` | v. 提出假说，假设 | PASS |
| 206 | Tier 2 Reading | `starter:rvocab:0310` | `speculate` | `/ˈspekjuleɪt/` | `v.` | v. 推测，思索 | PASS |
| 207 | Tier 2 Reading | `starter:rvocab:2481` | `convention` | `/kənˈvenʃn/` | `n.` | n. 传统惯例；国际公约 | PASS |
| 208 | Tier 2 Reading | `starter:rvocab:0407` | `elaborate` | `/ɪˈlæbərət/` | `adj.` | adj. 精巧复杂的，详尽的 | PASS |
| 209 | Tier 2 Reading | `starter:rvocab:1949` | `skyline` | `/ˈskaɪlaɪn/` | `n.` | n. 城市高楼天际线轮廓 | PASS |
| 210 | Tier 2 Reading | `starter:rvocab:0869` | `microbiome` | `/ˌmaɪkrəʊˈbaɪəʊm/` | `n.` | n. 微生物群系 | PASS |
| 211 | Tier 1 Listening | `starter:listen:0065` | `retail` | `/ˈriːteɪl/` | `n.` | 零售业 | PASS |
| 212 | Tier 2 Reading | `starter:rvocab:1206` | `inhibition` | `/ˌɪnhɪˈbɪʃn/` | `n.` | n. 心理拘谨与自我抑制 | PASS |
| 213 | Tier 1 Listening | `starter:listen:0271` | `rush hour` | `/ˈrʌʃ aʊə(r)/` | `n.` | 交通高峰期 | PASS |
| 214 | Tier 1 Listening | `starter:listen:0662` | `quay` | `/kiː/` | `n.` | n. 顺岸码头 | PASS |
| 215 | Tier 2 Reading | `starter:rvocab:1628` | `proton` | `/ˈprəʊtɒn/` | `n.` | n. 质子 | PASS |
| 216 | Tier 2 Reading | `starter:rvocab:2087` | `schematic` | `/skiːˈmætɪk/` | `n.` | n. 电路或机械原理示意图 | PASS |
| 217 | Tier 2 Reading | `starter:rvocab:0322` | `surpass` | `/səˈpɑːs/` | `v.` | v. 超越，优于 | PASS |
| 218 | Tier 1 Listening | `starter:listen:0188` | `Antarctica` | `/ænˈtɑːktɪkə/` | `n.` | 南极洲（注意中间第一个 c：Ant-arc-tica！） | PASS |
| 219 | Tier 2 Reading | `starter:rvocab:1016` | `engraving` | `/ɪnˈɡreɪvɪŋ/` | `n.` | n. 版画；石刻铭文 | PASS |
| 220 | Tier 3 Collocation | `starter:colloc:0224` | `address the socio-economic roots of delinquency` | `—` | `phrase` | 解决青少年犯罪的社会经济根源 | PASS |
| 221 | Tier 1 Listening | `starter:listen:0767` | `boulevard` | `/ˈbuːləvɑːd/` | `n.` | n. 林荫大道 | PASS |
| 222 | Tier 1 Listening | `starter:listen:0889` | `stomach` | `/ˈstʌmək/` | `n.` | n. 胃，腹部 | PASS |
| 223 | Tier 2 Reading | `starter:rvocab:1417` | `impartiality` | `/ˌɪmpɑːʃiˈæləti/` | `n.` | n. 司法不偏不倚与公正 | PASS |
| 224 | Tier 2 Reading | `starter:rvocab:0059` | `concur` | `/kənˈkɜː(r)/` | `v.` | v. 同意，意见一致 | PASS |
