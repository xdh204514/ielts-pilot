# V9 Multi-Track Benchmark Packs Specification (`track_cet4` / `track_cet6` / `track_general`)

- **Version**: `v9.0` (`PR-3.1`)
- **License & Provenance**: 100% original self-authored educational materials (`"origin": "self_generated"`, `"license": "CC-BY-SA-4.0"`), accompanied by pre-generated multi-speaker UK/US Kokoro-82M neural audio sprites (`"origin": "kokoro_82m"`, `"license": "Apache-2.0"`). Zero commercial past papers (`真题`) or copyrighted textbook materials are copied or adapted.
- **Quality Pipeline Gate**: Routed through `scripts/resources/quality/pipeline.py` (`ReviewItem` + `ObjectiveResult`), Automattic Harper (`harper_check.mjs` == 0 issues), Whisper + UTMOS sprite verification (`WER <= 5%`, `answerWordAccuracy == 100%`, `boundaryCuts == 0`, `UTMOS >= 3.80`), and `scripts/lint_content.py` (`L-BANKED-CLOZE`, `L-MATCHING`, `L-TRACK-AUDIO`, `L-AUDIO`, `L-SRC`, `L-BANNED`).

## 1. Track Structural Quotas & Anti-Spoiler Rules

1. **`track_cet4.json` (`cet4_15pt_v1`, CEFR B1–B2)**:
   - `listening`: Short News (`short_news`) + Long Conversation (`long_conversation`) + Passage Listening (`passage_listening`), backed by `audio/v8/cet_cet4_listening.{mp3,json}`. Zero transcript sentences in question stems.
   - `bankedCloze`: 2 passages × 10 blanks (`[1]..[10]`) × 15 distinct bank words (`A..O`), explicit POS & morphological pre-judgment hints (`morphHintZh`, `slotSyntaxHintZh`, default-collapsed in UI), unique answer per blank, zero answer-word leak in `passageText`.
   - `paragraphMatching`: 2 sets × 10 labeled paragraphs (`A..J`) × 10 statements (`1..10`), 2 unmatched distractor paragraphs (20% distractor ratio), verbatim `evidenceQuote` in target paragraph.
   - `carefulReading`: 2 passages × 5 four-option MCQs compatible with `PassageExamPlayer`.
   - `writing`: 2 prompts (120–180 words: practical letter + SVG-illustrated outline essay), default-collapsed `outlineScaffold` and `collocations`.
   - `translation`: 2 authentic Chinese culture / social development paragraphs, strictly **140–160 Chinese characters** (both Hanzi count and trimmed string length within `[140, 160]`), with sentence-aligned `segments` and full `referenceParagraphEn`.
   - `speaking`: 2 campus/social topic prompts.

2. **`track_cet6.json` (`cet6_15pt_v1`, CEFR B2–C1)**:
   - `listening`: Long Conversation + Passage Listening + Academic Lecture (`academic_lecture`), backed by `audio/v8/cet_cet6_listening.{mp3,json}`.
   - `bankedCloze`: 2 academic passages × 10 blanks × 15 bank words.
   - `paragraphMatching`: 2 academic sets × 11 labeled paragraphs (`A..K`) × 10 statements, 2–3 unmatched distractor paragraphs (18%–27% distractor ratio).
   - `carefulReading`: 2 in-depth academic reading passages × 5 four-option MCQs compatible with `PassageExamPlayer`.
   - `writing`: 2 philosophical / analytical commentary essay prompts (150–200 words).
   - `translation`: 2 advanced history / economy / sci-tech paragraphs, strictly **180–200 Chinese characters** (both Hanzi count and trimmed string length within `[180, 200]`), sentence-aligned `segments`.
   - `speaking`: 2 analytical discussion prompts.

3. **`track_general.json` (`cefr_practical_v1`, CEFR B1–C1)**:
   - `listening`: Multi-accent workplace meeting (`workplace_meeting`) + daily service logistics (`daily_service`), backed by `audio/v8/cet_general_listening.{mp3,json}`.
   - `carefulReading`: 2 long-form passages (international tech/business commentary + practical workplace operations document) × 5 questions compatible with `PassageExamPlayer`.
   - `writing`: Cross-departmental workplace email + blameless project post-mortem prompts (120–200 words).
   - `speaking`: 2-minute work status report (`status_report_2min`) + workplace scenario negotiation (`scenario_response`).
