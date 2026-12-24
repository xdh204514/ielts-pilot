# IELTS Pilot V7 — Content & Distractor Style Guide (`D6`)

All curriculum slides, multiple-choice questions, listening/reading drills, and CAT placement items in `scripts/v6_data/**` MUST obey the following authoring invariants, enforced automatically at build and CI time by `scripts/lint_content.py`.

## 1. Multiple-Choice & Distractor Design (`L-LEN`, `L-LEN2`, `L-POS`, `L-PAREN`)

1. **Length Parity (`±20%`, `L-LEN` & `L-LEN2`)**
   - Keep all options in a question within roughly `±20%` character length of each other and in parallel grammatical form (all noun phrases, all verb phrases, or all full clauses).
   - Never let the correct option exceed `1.30x` the median distractor length (`L-LEN2`).
   - Across any question bank, the correct option must NOT be uniquely longest more often than `1/N + 10%` (`≤ 35%` for 4-option, `≤ 43%` for 3-option).
2. **Authentic IELTS Error Sources**
   - Every distractor must target a real IELTS comprehension trap rather than absurd filler:
     - **Verbatim word trap**: Repeats words from the passage/audio while reversing or distorting the predicate;
     - **Scope shift**: Broadens `"some coastal towns"` into `"most urban centres"`;
     - **Causal inversion**: Flips cause and effect (`A led to B` vs `B triggered A`);
     - **Partial truth / negated concession**: Captures the speaker's initial rejected proposal before `"However / Actually"`;
     - **Plausible background**: Real-world common sense not stated in the passage.
3. **Zero Meta-Options & Zero Embedded Parenthetical Explanations (`L-PAREN`)**
   - Never use `"以上都对"` / `"以上都不对"` / `"All of the above"`.
   - Never place parenthetical explanations inside option text (e.g., `"B. ...（因为原文没提）"`). Put all rationale strictly inside `explanation` or `why`.
4. **Absolute Quantifier Discipline**
   - Do not put giveaway absolutes (`always`, `never`, `completely`, `唯一`, `绝对`) exclusively inside wrong distractors. If a question tests degree/frequency, include comparable modifiers across options or inside the correct option as well.
5. **Balanced Static Index & Seeded Runtime Shuffle (`L-POS`, `B2`)**
   - Even though the frontend shuffles options per `attemptId`, static `correctIndex` distribution in JSON must stay balanced between `15%` and `40%` for every position (`A/B/C/D`).

## 2. Anti-Leak Rules Across All Drill Types (`L-CHUNK`, `L-LEAK`, `L-HINT`, `L-ANS`)

1. **Sentence Builder Chunks (`L-CHUNK`)**: Store all `chunks` and `distractorChunks` in lowercase without trailing sentence-final punctuation (`.`, `?`, `!`), except genuine proper nouns (`London`, `Monday`, `I`, `IELTS`).
2. **Dictation & Cloze Tips (`L-LEAK`)**: `phoneticTip` and `grammarTip` may describe connected speech or part-of-speech expectations, but must NEVER contain any expected answer word or its 4+ letter inflectional stem.
3. **TFNG Positioning Hints (`L-LEAK`, `D4`)**: `step1Hint` may point to anchor nouns/dates to scan for, never the TFNG polarity (`TRUE/FALSE/NOT GIVEN`) and never `≥ 2` consecutive words quoted from `evidencePhrase`. Every `tfng_guided` snippet must be `3–5` sentences (`60–120` words), and each stage's `TRUE / FALSE / NOT GIVEN` share must remain within `25%–42%` (`L-TFNG`).
4. **Verbatim Reading Gap Completion (`L-ANS`, `D3`)**: Every reading `gap_completion` answer must appear verbatim in `passage` and obey `wordLimit` (`ONE WORD ONLY`, `NO MORE THAN TWO WORDS`, etc.). Never include `(Hint: ...)` or `"找…原词"` in question stems (`L-HINT`).

## 3. Stage Difficulty Progression (`L-WC`, `D1`)

| Stage | Micro-Reading Median Words | Sentence Length Target | Core Grammatical Focus |
|---|---|---|---|
| Stage 1 | `50–70` words | `8–14` words | Five basic clause patterns, prepositional modifiers, core tenses |
| Stage 2 | `80–110` words | `15–25` words | Relative, noun & adverbial clauses, participles (no inversion) |
| Stage 3 | `150–220` words (+ `700–900`w sprint every 4th lesson) | `20–35` words | Inversion, cleft/emphasis, parenthetical insertion, all 8 reading types |
| Stage 4 | `150–300` words (listening transcripts) | Spoken academic | Maps, tables/flowcharts, multi-speaker MCQs, matching, lecture signposts |
| Stage 5 | `120–180` words (model essay paragraphs) | Academic prose | Task 1 four chart types & Task 2 four essay structures + paragraph production |
| Stage 6 | `800–900` words (full academic passages) | Exam density | Speaking Parts 1–3 & full timed reading/writing mock flywheels |
