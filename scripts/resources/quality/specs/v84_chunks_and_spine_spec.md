# Generation & QA Spec: V8.4c General Chunks, G10–G12 Grammar Spine & 20 Micro Sentence Builder Items

> Spec ID: `v84_chunks_and_spine_spec`
> Version: `1.0` (V8.4c / App `8.4.2`)
> Scope:
> 1. `web/public/packs/v8/general_chunks.json` (144 chunks across 4 functional groups)
> 2. `web/public/packs/v8/foundation_spine.json` (+9 new cards: `G10`, `G11`, `G12`, total 39 cards)
> 3. `web/public/packs/v8/sentence_builder.json` (+20 new items: `sb_modals_valency`, `sb_cond_compare`, total 80 items)

---

## 1. Upstream Open-Source Grounding & License Hygiene

| Asset | Verified Upstream Sources | License | Audit Note |
| :--- | :--- | :--- | :--- |
| **General Chunks (144)** | `monolithpl/fraze-finder`, `monolithpl/verb.forms.dictionary`, `NGSL-1.01.csv`, `Tatoeba` (`eng_sentences_detailed.tsv.bz2`), `CEFR-J` | `MIT` / `CC BY-SA 4.0` / `CC BY 2.0 FR` / `CEFR-J-Citation` | `WithEnglishWeCan/generated-english-phrasal-verbs` was checked via GitHub API and found to have **no LICENSE file (`license: None`)**; per Guardrails §4.2 it was **excluded** and replaced 100% by MIT `monolithpl/fraze-finder` + `Tatoeba` (128 verified sentences) + 16 clean original `CC BY-SA 4.0` examples. |
| **G10–G12 Spine (9 cards)** | Aligned with `CEFR-J Grammar Profile` (`openlanguageprofiles/olp-en-cefrj`); authored originally in Simplified Chinese & British English | `CC-BY-SA-4.0` (aligned with `CEFR-J-Citation`) | Strictly uses `G10 / G11 / G12` (`atom:clinic:spine_g10..g12`), zero overlap with IELTS listening `L2.7–L2.9`. |
| **Micro Sentence Builder (+20)** | 60 existing items exported 0-token verbatim from `sentence_builder.json`; 20 new items authored originally aligned with `G10–G12` | `CC BY-SA 4.0` | Unified single source `scripts/resources/build/v83_sentence_builder_source.json`. |

---

## 2. Objective 0-Token Gates (100% Coverage Before Any LLM Calls)

1. **Automattic Harper (`harper_check.mjs`, British dialect)**:
   - 0 errors across all 144 `general_chunks` `exampleEn` sentences;
   - 0 errors across all 27 `G10–G12` English strings (`visualExample.sentence`, `audioCompare.sayLeft`, `audioCompare.sayRight`);
   - 0 errors across all 40 new `sentence_builder` reference sentences (`naturalRef` + `formalRef`).
2. **Anti-Spoiler Cloze Gate (`L-CHUNKS`)**:
   - Every chunk has explicit `clozeSentence` containing `________`;
   - Zero core content words (including inflected verb forms via `verb.forms.dictionary`) leak into `clozeSentence`.
3. **Dual-Reference Self-Match Gate (`L-SENTENCE-BUILDER`)**:
   - Every item's `requiredPatterns` compiles cleanly and matches **both** `naturalRef` and `formalRef`;
   - Zero duplicate `itemId`, `zhPrompt`, or normalized `naturalRef`.
4. **Cross-Pack Cleanliness & Balance Gate (`L-FOUNDATION-CLEAN`, `L-POS`, `L-PAREN`, `L-LEN2`)**:
   - Zero exam jargon (`雅思 / 考官 / 扣分 / Task 1 / 7 分` etc.) in `foundation_spine.json`;
   - Zero ID overlap between `foundation_spine.json` and `ielts_guides.json`;
   - Zero parenthetical self-explanations in MCQ options (`L-PAREN = 0`);
   - `foundation_spine_quickCheck` option positions balanced within `[15%, 40%]`.

---

## 3. Risk-Tiered `pipeline.py` Review Policy (Strict Token Budget)

1. **High-Risk (`G10–G12`, 9 cards)**:
   - 3 independent perspectives (`examiner`, `native_editor`, `learner`) via `QualityPipeline` (`risk_level="high"`).
   - Evaluates grammatical rigor, naturalness of British English examples, zero exam jargon, Chinese pedagogy clarity, and MCQ distractor plausibility.
2. **Medium-Risk — Micro Sentence Builder (+20 new items)**:
   - Single batched combined review (`risk_level="medium"`, `model="flash"`, 1 call for all 20 items).
   - Evaluates prompt-to-reference fidelity, natural vs. formal register differentiation, regex fairness, and pitfall tip accuracy.
3. **Medium-Risk — General Chunks (144 items, 18% Stratified Sample = 26 items)**:
   - Stratified deterministically across all 4 groups (`gchunk_phrasal_verbs`, `gchunk_core_verbs`, `gchunk_verb_patterns`, `gchunk_workplace_daily`) and CEFR levels (`A2/B1/B2`), prioritizing edited overrides + separated patterns (`take ... for granted`, `take ... into account`, `keep ... from doing`, etc.).
   - Batched combined review (`risk_level="medium"`, `model="flash"`, 1–2 calls max). NEVER per-item LLM review.
