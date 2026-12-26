# V8.2 IELTS Academic Listening Part 3/4 Coherent Passages Spec Card

## 1. Scope & Pedagogical Goal (V8 §5.2, §9 Phase 3)
- **MVP Scale**: **6 coherent academic listening passages** (`web/public/packs/v8/academic_listening.json`):
  - **3 × Part 3 Academic Dialogues** (`al_p3_01`, `al_p3_02`, `al_p3_03`): Two-speaker university tutorial / project discussion (Student A + Student B / Tutor), featuring **attitude shifts, self-corrections, and classic IELTS distractors** (e.g., Speaker A proposes X → Speaker B questions it → both agree on Y).
  - **3 × Part 4 Academic Monologues** (`al_p4_01`, `al_p4_02`, `al_p4_03`): Coherent university lecture monologue (1 Lecturer speaker), featuring **explicit discourse signposts** (contrasts, enumerations, cause-effect transitions) and **verbatim ONE WORD ONLY gap completion + 4-option MCQ**.
- **Voice & Accent Guarantee**:
  - Every dialogue guarantees ≥ 1 British English (`UK`) speaker (`bf_isabella` / `bm_george` from `tts_voice_selection.json`).
  - Part 4 monologues use verified `UK` voices (`bm_george` / `bf_isabella`).
  - Frontend explicitly labels audio as **「合成语音（Kokoro）」** (Apache-2.0, Kokoro-82M).

## 2. Passage & Question Structure
Each passage contains:
- `passageId`: `al_p3_01`..`al_p3_03`, `al_p4_01`..`al_p4_03`
- `part`: `"part3"` | `"part4"`
- `topicTag`: aligned to V8 unified 9-value topic registry (`environment`, `technology`, `education`, `health`, `society`, `urban`)
- `title`, `subtitle`, `recommendedMinutes` (5–7 min)
- `speakers`: array of `{ id, role, accent }` (2 speakers for Part 3, 1 lecturer for Part 4)
- `script`: array of `{ turnId, speaker, text }`
  - Total spoken word count: **Part 3: 240–360 words** (8–12 crisp turns); **Part 4: 260–380 words** (6–10 lecture segments).
  - Clean British English (`en-GB`) spelling, natural spoken rhythm, zero awkward punctuation or unpronounceable symbols (so Kokoro-82M + Whisper WER stays ≤ 5%).
- `questions`: **5 questions per passage** (30 questions total across 6 passages):
  - **Part 3**: 3 × 3-option MCQ (attitude / agreement / distractor elimination) + 2 × ONE WORD ONLY gap completion (verbatim from script!).
  - **Part 4**: 3 × ONE WORD ONLY gap completion (verbatim from script, clear signpost cue!) + 2 × 4-option MCQ.
  - Every question includes:
    - `questionId`, `qType` (`mcq` | `gap_completion`), `prompt`, `wordLimit` (1 for gap), `options` (3 or 4 balanced options for MCQ), `answer` (exact option string for MCQ, exact verbatim single word from script for gap)
    - `evidenceTurnIndex` (0-based index into `script`), `evidenceQuote` (exact verbatim substring of that turn!)
    - `distractorNoteZh` (explains the distractor/trap for post-submission review ONLY)
    - `errorTag`: one of `listening_distractor`, `listening_wordlimit`, `plural_omission`, `double_consonant`, `silent_letter`, `synonym_paraphrase`
    - `explanationZh`, `tutorGuide` (`plainAnalogy`, `stepByStep`, `commonQuestions`)

## 3. Objective Quality Gates (0 AI Tokens — Must Pass 100%)
1. **Word Count & Turn Count**: Part 3: 220–390 words (≥ 6 turns, 2 speakers); Part 4: 240–410 words (≥ 5 turns, 1 speaker).
2. **Harper `en-GB` Grammar Gate**: `0` errors across all script turns, prompts, options, and answers (`harper_check.mjs --dialect British`).
3. **Verbatim Evidence & Answer Gate**:
   - Every `evidenceQuote` must match a verbatim case-insensitive substring of `script[evidenceTurnIndex].text`.
   - Every `gap_completion` `answer` must be a single English word (`1` word, no digits/symbols that confuse Whisper) appearing verbatim in `script[evidenceTurnIndex].text` AND `evidenceQuote`.
4. **L-LEN / L-LEN2 / L-PAREN / L-HINT / L-BANNED / L-POS**:
   - MCQ correct option length ≤ 1.30 × median distractor length (no giveaway longest option!).
   - Zero parenthetical self-explanation in options (`L-PAREN`).
   - Zero hint leaks (`L-HINT`) and zero banned tokens (`L-BANNED`).
   - Balanced `correctIndex` distribution across A/B/C(/D).
5. **Whisper Audio QC Gate (Block B2 — 0 AI Tokens)**:
   - Every synthesized Kokoro sprite (`web/public/audio/v8/<passageId>.mp3` + `.json`) must pass `audio_qc_and_select.py --verify-sprite`:
     - **WER ≤ 5.0%**
     - **Answer-word accuracy = 100%**
     - **Boundary word cuts = 0**

## 4. §8.1 Quota Guardrails (Mandatory)
1. **Zero re-auditing of legacy assets**.
2. **Pre-run `--budget` check before any LLM call**.
3. **MANDATORY 2-Sample Pilot First**: Author & review ONLY `al_p3_01` + `al_p4_01` (1 Part 3 + 1 Part 4) through `high` tier 3-perspective review (`examiner`, `native_editor`, `learner`) + Harper `en-GB` first. Fix any systemic issues in spec/objective gate BEFORE generating the remaining 4 passages!
4. **Guardrail #3 Small-Batch Audit**: Stage-end audit runs 20% / min 3 passages (3 passages instead of 100% double audit).

## 5. Pilot Lessons Applied Before Batching Remaining 4 Passages
- **Pilot Lesson #1 (from `al_p3_01` native_editor)**: Part 3 peer/tutorial dialogues MUST sound like genuine spoken British university conversation (natural turn openings, spoken contractions/hedging like `actually`, `fair enough`, `mind you`, `I hadn't thought of that`, `shall we`), NEVER stiff written-essay prose read aloud.

