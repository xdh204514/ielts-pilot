# V8.0 中式输出高频红线排雷卡（5 张）生成规格卡（§5.2 / §8.1 / ADR-09）

> 适用范围：IELTS Pilot V8.0 英语基础底座 `v8/clinic_output_cards.json` 的 5 张精准排雷卡：
> 1. `atom:clinic:out_tense_passive` — **卡 1：时间与主被动（兼内嵌 50 个高频不规则动词静态速查表）**
> 2. `atom:clinic:out_double_verb` — **卡 2：一个简单句只准有一个谓语动词（专治双动词/缺系动词/伪动词句）**
> 3. `atom:clinic:out_articles_uncountable` — **卡 3：冠词与可数/不可数红线（专治裸单数可数名词与不可数误加 s）**
> 4. `atom:clinic:out_punctuation_splice` — **卡 4：逗号拼接与句子边界（专治 `although...but`、`because...so`、逗号连两句）**
> 5. `atom:clinic:out_discourse_logic` — **卡 5：语篇衔接与逻辑路标（专治中式万能 `because/so/but` 与转折因果混用）**
>
> 风险分级：**`high`**（3 独立强评审 `examiner` / `native_editor` / `learner` + 客观门禁 + Automattic Harper en-GB 零错误 + §8.1 护栏 #3 阶段末抽检 20%/最少 3 张）。

---

## 1. 每张排雷卡结构规格（匹配 `ClinicOutputCardSchema`）

- **单卡 5~10 分钟可闭环完成**，无废话长讲义：
  - `diagram`（1 屏红绿对照图解）：
    - `headline`：一句大白话点破中国学习者最致命误区；
    - `wrongExample`：真实高频中式错句（清晰标出病灶）；
    - `rightExample`：地道英式学术正确改写（必须通过 Harper en-GB 零错误）；
    - `explanation`：≤ 120 汉字，大白话讲清“为什么错 + 考场检查口诀”；
    - `staticGuide`（零成本静态答疑）：含 `plainAnalogy`（日常类比）、`stepByStep`（3 步排查清单）、`commonQuestions`（2~3 条学生最常追问的静态 Q&A）。
  - `irregularVerbTable`（**仅卡 1 `out_tense_passive` 必填**）：
    - 精选 **50 个高频不规则动词**（覆盖雅思读写高频：`rise/rose/risen`, `grow/grew/grown`, `fall/fell/fallen`, `spend/spent/spent`, `build/built/built`, `lead/led/led`, `choose/chose/chosen`, `write/wrote/written` 等），每行含 `{ base, past, pp, zh }`，全部拼写经字典客观核验。
  - `questions`：**每卡 7 道高区分度 3 选 1 实战改错/填空题**（5 卡共 35 题）：
    - 语境全部采用雅思读写/真实生活职场场景（英式英语，无生僻冷门词）；
    - `sentence`：提供完整待修或待填语境句；
    - `hint`：默认隐藏的启发式线索（**严禁泄露答案词或选项关键词**）；
    - `options`：3 个长度均衡、无括注自证、干扰项对应真实中式典型错因的选项；
    - `explanation`：一句话点明正确项依据与每个干扰项为什么错。
  - `consolidationRules`：**每卡 2 张规则巩固卡**（Step 3 写入 FSRS `rule:<atomId>:<ruleIdx>`，复用 `ConceptCardReviewStage`），每卡 3 选项 + 清晰 `why`。

---

## 2. 客观门禁与反作弊铁律（提交模型评审前 100% 必过）

1. **Automattic Harper en-GB 检查**：
   - 所有 `diagram.rightExample`、正确选项还原后的完整英文句、以及正确规则选项中的完整英文句，必须 **0 个 Harper 语法/拼写错误**（刻意展示的 `wrongExample` 与错误干扰项不送 Harper 报错）。
2. **`lint_content.py` 反作弊硬阈值**：
   - `L-LEN`：3 选 1 正确项唯一最长比例 **≤ 43%**（目标 ≤ 25%）；
   - `L-LEN2`：单题 `len(correct) / median(len(distractors))` **≤ 1.30**；
   - `L-POS`：5 张卡全部 `questions` + `consolidationRules` 静态 `correctIndex` 在 0 / 1 / 2 间均衡分布（每位置 25% ~ 40%）；
   - `L-PAREN`：所有选项 **0 处**括注自证解释；
   - `L-LEAK` / `L-HINT`：`prompt` 与 `hint` **0 处**泄露答案原词或出现 `(Hint:`；
   - `L-BANNED`：**0 处**违禁词与商业来源暗示数字；
   - `L-ATOM-REF`：5 张卡 `atomId` 严格匹配架构定稿注册清单。
3. **教学表达红线**：
   - 全程使用大白话 + 红绿对照，禁用堆砌拉丁语法术语（如“定语从句限制性关系副词先行词”），直接说“一句话只能有一个当家动词”“可数名词不能光着身子单数裸奔”“英文逗号扛不住两句完整的话”。

---

## 3. 5 张卡 CAT 免修阈值配置

- `atom:clinic:out_tense_passive`：`catExemptDim = "grammar"`, `catExemptMinCefr = 3` (B2)
- `atom:clinic:out_double_verb`：`catExemptDim = "grammar"`, `catExemptMinCefr = 3` (B2)
- `atom:clinic:out_articles_uncountable`：`catExemptDim = "grammar"`, `catExemptMinCefr = 4` (C1，高分仍易犯)
- `atom:clinic:out_punctuation_splice`：`catExemptDim = "grammar"`, `catExemptMinCefr = 3` (B2)
- `atom:clinic:out_discourse_logic`：`catExemptDim = "logic"`, `catExemptMinCefr = 4` (C1，逻辑衔接直通 7.0+)
