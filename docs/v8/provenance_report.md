# IELTS Pilot V8.0–V8.4 Content Provenance & Licensing Report

> Spec References:
> - `docs/v8/english_os_architecture_proposal.md` (§5, §8.1, ADR-06, ADR-09)
> - `docs/v8/v83_foundation_depth_spec.md`
> - `docs/v8/v84_foundation_separation_and_atlas_spec.md` (§6)
> Updated for: **V8.4c (`8.4.2`)** — Full V8.0–V8.4 Open-Source Audit & QA Sync

---

## 1. Full V8.0–V8.4 License Matrix (100% MIT Code / CC BY-SA 4.0 Content Compatible)

| Release | Asset / Pack | Path | Upstream Provenance | License | QA & Build Notes |
|---|---|---|---|---|---|
| **V8.0** | Starter Listening / Reading / Writing / Speaking | `web/public/packs/starter_public.json` | NGSL 1.01, NAWL 1.0, CEFR-J 1.5, Octanove C1/C2, ipa-dict, cmudict, ECDICT (metadata only), Simple English Wikipedia, VOA Learning English, self-generated | `CC BY-SA 4.0` / `Public Domain` / `MIT` / `BSD-2-Clause` | Unified 9-value `topicTag`; `examScope: 'ielts'` on `wcolloc_d01` (V8.4a). |
| **V8.0** | Core Reading Vocab Ladder (2,953 words) | `web/public/packs/reading_vocab_core.json` | NGSL 1.01 + NAWL 1.0 + CEFR-J 1.5 + Octanove C1/C2 + ipa-dict + self-generated Chinese glosses | `CC BY-SA 4.0` | Rehab (1,596) → Core (922) → Mastery (435). |
| **V8.0** | Repackaged V7 High-Value Assets | `web/public/packs/v8/{cat_placement,ielts_guides,ielts_drills,paraphrase_bank,sentences_100,clinic_spelling_units}.json` | Verified V7.7 sources + Tatoeba (`CC BY 2.0 FR`) + Kokoro-82M (`Apache-2.0`) audio sprites | `CC BY-SA 4.0` / `CC BY 2.0 FR` / `Apache-2.0` | Losslessly repackaged (0 LLM tokens); 319 verified audio sprite cues. |
| **V8.0** | Root Lookup Index & Root Family Drills | `web/public/packs/v8/root_lookup_index.json`, `roots_drills.json` | English Wiktionary via **Kaikki.org** (`CC BY-SA 4.0`) + `affix_whitelist.json` | `CC BY-SA 4.0` | Strictly zero Etymonline (ADR-06); 499 words across 45 families (`23.5 KB` ≤ 30 KB); 45/45 passed `pipeline.py`. |
| **V8.0 / V8.4a** | Chinese-Output Redline Clinic Cards | `web/public/packs/v8/clinic_output_cards.json` | Self-generated original general/workplace diagnostics + 50-row irregular verb table (`v8_clinic_output_staging.json`) | `CC BY-SA 4.0` | `high` risk 3-perspective review (5/5 passed, 35 Qs + 10 `rule:` cards); de-IELTS-ified in V8.4a with deterministic rebuild. |
| **V8.1** | Graded Academic Reading Bank | `web/public/packs/v8/graded_reading.json` | **OpenStax** (`CC BY 4.0`), **Simple English Wikipedia** (`CC BY-SA 4.0`), **VOA Learning English** (`Public Domain`), self-generated Chinese scaffolding | `CC BY 4.0` / `CC BY-SA 4.0` / `Public Domain` | Passed `v81_reading_workflow.py` + Automattic Harper en-GB (`0` issues); archived in `scripts/resources/review/v81_graded_reading_*`. |
| **V8.2** | Phonetics Minimal-Pair & Stress Clinic | `web/public/packs/v8/clinic_phonetics.json` | Verified against **CMUdict** (`BSD-2-Clause`) & **ipa-dict en_UK** (`MIT`) + **Kokoro-82M** (`Apache-2.0`) audio sprite | `CC BY-SA 4.0` / `Apache-2.0` | Passed `v82_phonetics_workflow.py` + audio QC (`WER <= 5%`); archived in `review/v82_phonetics_v8`. |
| **V8.2** | Academic Listening Part 3/4 Bank | `web/public/packs/v8/academic_listening.json` | Self-authored Part 3/4 academic dialogues & lectures + **Kokoro-82M** (`Apache-2.0`) synthetic audio sprites | `CC BY-SA 4.0` / `Apache-2.0` | Passed `v82_listening_workflow.py` + Whisper/audio QC; archived in `review/v82_listening_*`. |
| **V8.3a / V8.4c** | Core Micro Sentence Builder (60 → **80 items**) | `web/public/packs/v8/sentence_builder.json` | Single source `v83_sentence_builder_source.json`: 60 existing items (0-token exported) + 20 new V8.4c items (`sb_modals_valency`, `sb_cond_compare`) aligned with **CEFR-J Grammar Profile** | `CC BY-SA 4.0` | 100% dual-reference regex self-match (`L-SENTENCE-BUILDER`); Automattic Harper en-GB `0` issues; 20 new items reviewed via `v84c_content_workflow.py` (`medium` batch). |
| **V8.3b** | Multi-Genre Graded Immersion Library (16 articles) | `web/public/packs/v8/immersion_library.json` | **OpenStax** (`CC BY 4.0`), **Project Gutenberg** (`Public Domain`), **Global Voices** (`CC BY 3.0`), **U.S. NIH / Public Domain Speeches** (`Public Domain`), **VOA Learning English** (`Public Domain`), **Simple English Wikipedia** (`CC BY-SA 4.0`) + **Kokoro-82M** (`Apache-2.0`) sentence-synced MP3s | `CC BY 4.0` / `CC BY 3.0` / `CC BY-SA 4.0` / `Public Domain` / `Apache-2.0` | 4 genres × 4 CEFR levels (A2–C1), strictly zero `NC`/`ND` licenses (`L-IMMERSION-LIBRARY`). |
| **V8.4a / V8.4c** | Foundation Grammar & Phonetics Spine (30 → **39 cards**) | `web/public/packs/v8/foundation_spine.json` | Physically split from `ielts_guides.json` in V8.4a (L1.1 3 cards + L1.4–L2.6 27 cards); extended in V8.4c with **`G10 / G11 / G12`** (`v84_extra_spine_source.json`, 9 cards, aligned with **CEFR-J Grammar Profile**) | `CC-BY-SA-4.0` (`CEFR-J-Citation` aligned) | Zero `L2.7–L2.9` collision (`L-FOUNDATION-CLEAN`); Automattic Harper en-GB `0` issues; `G10–G12` audited under `high` risk 3-perspective review (`examiner`, `native_editor`, `learner`). |
| **V8.4b** | Offline Rich Word Usage Index (270 words) | `web/public/packs/v8/word_usage_index.json` | **English Wiktionary via Kaikki.org / Wiktextract** (`CC BY-SA 4.0`), **`monolithpl/verb.forms.dictionary`** (`MIT`), **`kbatsuren/MorphyNet`** (`CC BY-SA 3.0` → derived `CC BY-SA 4.0`), **`monolithpl/fraze-finder`** (`MIT`), **Tatoeba** (`CC BY 2.0 FR`), **CEFR-J Grammar/Vocab Profile** (`CEFR-J-Citation`), **NGSL 1.01** (`CC BY-SA 4.0`) | `CC BY-SA 4.0` / `MIT` / `CC BY 2.0 FR` / `CEFR-J-Citation` | `58.7 KB` raw (strictly ≤ 60 KB); 100% `lookup_dict.json` headword match (`L-WORD-USAGE`); Harper `0` issues; 20% stratified `pipeline.py` review archived in `review/v84_word_usage_v1`. |
| **V8.4c** | **General High-Frequency Chunks (144 items)** | `web/public/packs/v8/general_chunks.json` | **`monolithpl/fraze-finder`** (`MIT`), **`monolithpl/verb.forms.dictionary`** (`MIT`), **NGSL 1.01** (`CC BY-SA 4.0`), **Tatoeba** (`CC BY 2.0 FR`, 128 verified sentences), **CEFR-J** (`CEFR-J-Citation`), + 16 original `CC BY-SA 4.0` examples & Chinese glosses (`v84_general_chunks_source.json`) | `CC BY-SA 4.0` / `MIT` / `CC BY 2.0 FR` | 4 groups (`40+36+34+34=144`), explicit anti-spoiler `clozeSentence` (`0` core-word leaks, `L-CHUNKS`), Harper en-GB `0` issues, 18% stratified sample (26/144) passed 26/26 (100%) in `v84c_content_workflow.py`. |

---

## 2. License Exclusion & Compliance Audit Log

- **Zero Etymonline (ADR-06)**: Enforced statically across `web/src/**`, `web/public/packs/**`, and `scripts/**` by `L-BANNED` & `L-ROOT-WHITELIST`.
- **Zero Unlicensed / NC / ND / GPL Upstream Data**:
  - `WithEnglishWeCan/generated-english-phrasal-verbs` was verified via GitHub API during V8.4c build and found to have **no `LICENSE` file (`license: None`)**. Per `DEVELOPMENT_GUARDRAILS.md §4.2`, it was **excluded completely** (zero examples or descriptions copied) and replaced 100% with verified-MIT `monolithpl/fraze-finder` + `monolithpl/verb.forms.dictionary` + `CC BY 2.0 FR` `Tatoeba` + original `CC BY-SA 4.0` examples.
  - Unlicensed / GPL / commercial-textbook repos (`google-10000-english`, `cuixueshe/earthworm`, `qwerty-learner`, `danilobatistaqueiroz/common-english-phrasal-verbs`, `little-brother/english-phrasal-verbs`, `mahavivo/logical-grammar`, `removeif/english-learn`, `PILIHU2022/English-Notes-Md`) remain strictly excluded.

---

## 3. QA Pipeline & Token-Budget Audit Trail

1. **V8.0**: `v8_roots_v1` (45/45 passed, stage audit 5/5) & `v8_clinic_output_cards_v1` (5/5 passed, high-risk 3 perspectives).
2. **V8.1–V8.2**: `v81_graded_reading_*`, `v82_phonetics_v8`, `v82_listening_full_v1` — 0 Harper errors, audio WER ≤ 5%.
3. **V8.4b**: `v84_word_usage_v1` — 100% objective + Harper gate over 270 words + ~20% stratified `flash` review.
4. **V8.4c**: `v84c_content_v1` / `v84c_content_v2` (Spec: `scripts/resources/quality/specs/v84_chunks_and_spine_spec.md`):
   - **100% 0-Token Objective Gate**: 211 English strings (144 general chunk examples + 27 G10–G12 spine strings + 40 new sentence builder references) checked by Automattic Harper en-GB (**0 issues**); 100% cloze anti-spoiler & dual-regex verified.
   - **Risk-Tiered Review**:
     - `G10–G12` (9 cards): `high` risk × 3 perspectives (`examiner`, `native_editor`, `learner`). Round 1 flagged 6 concrete pedagogical/naturalness refinements; all 6 fixed and re-verified in Round 2 (with 42/55 total items served from `ReviewCache` at 0 tokens).
     - `+20` Micro Sentence Builder items: `medium` risk single batch (`flash`). Round 1 flagged 7 register/prompt-fidelity refinements; all 7 fixed and re-verified in Round 2.
     - `144` General Chunks: 18% stratified sample (26 items across all 4 groups & separated-placeholder patterns), `medium` risk (`flash`): **26/26 (100%) first-pass approval**.
