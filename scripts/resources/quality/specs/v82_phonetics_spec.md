# V8.2 Phonetics Depth & Stress Quick-Reference Spec Card

## 1. Scope & Pedagogical Boundary (V8 §2.2, §4.2, ADR-04)
- **Target Learners**: Adult learners rebuilding from ~1,500 active words toward IELTS 6.5–7.5+.
- **Atom Budget**: Registered as 1 unified clinic micro-unit `atom:clinic:phonetics_minimal_pairs` (keeping total clinic micro-units strictly ≤ 20 per ADR-04).
- **Content**:
  1. **14 Minimal Pair Groups** (reusing existing `MinimalPairDrill`, 4 pairs per group = 56 pairs total), covering high-impact IELTS listening & L1-Chinese confusion contrasts:
     - `mp_01`: `/iː/ vs /ɪ/` (long vs short front vowel)
     - `mp_02`: `/æ/ vs /e/` (open vs mid front vowel)
     - `mp_03`: `/θ/ vs /s/` (voiceless dental fricative vs alveolar)
     - `mp_04`: `/v/ vs /w/` (labiodental vs bilabial approximant)
     - `mp_05`: `/l/ vs /r/` (lateral vs rhotic approximant)
     - `mp_06`: `/n/ vs /ŋ/` (alveolar vs velar nasal)
     - `mp_07`: `-teen vs -ty` (IELTS Part 1 number stress & ending)
     - `mp_08`: `/uː/ vs /ʊ/` (tense vs lax back vowel)
     - `mp_09`: `/eɪ/ vs /e/` (diphthong vs monophthong)
     - `mp_10`: `/ɔː/ vs /əʊ/` (UK open-mid rounded vs diphthong)
     - `mp_11`: `/ʃ/ vs /s/` (postalveolar vs alveolar sibilant)
     - `mp_12`: `/ð/ vs /d/` & `/z/` (voiced dental fricative)
     - `mp_13`: `/p/ vs /b/` (final voiceless vs voiced bilabial stop)
     - `mp_14`: `/t/ vs /d/` (final voiceless vs voiced alveolar stop)
  2. **4 Static Syllable & Stress Quick-Reference Cards** (`stressCards` — static reference + audio comparison ONLY; strictly NO redundant isolated `stress_tap` drills per §2.2):
     - `stress_01`: Two-syllable Noun (front stress) vs Verb (back stress) homographs (`REcord / reCORD`, `PREsent / preSENT`, `EXport / exPORT`, `INcrease / inCREASE`)
     - `stress_02`: `-tion / -sion / -ic` penultimate stress rule (`in·for·MA·tion`, `de·CI·sion`, `e·co·NO·mic`, `scien·TI·fic`)
     - `stress_03`: `-ty / -cy / -phy / -gy` antepenultimate stress rule (`u·ni·VER·si·ty`, `de·MO·cra·cy`, `pho·TO·gra·phy`, `bi·O·lo·gy`)
     - `stress_04`: `-teen vs -ty` numbers & Compound Noun vs Adjective+Noun phrase stress (`thir·TEEN / THIR·ty`, `BLACK·board / black BOARD`, `GREEN·house / green HOUSE`)

## 2. Objective Quality Gates (0 AI Tokens — Must Pass 100%)
1. **CMUdict Phoneme Contrast Gate** (`scripts/resources/fetch/cache/cmudict.dict`):
   - Every `wordA` and `wordB` must exist in `cmudict.dict`.
   - For standard phoneme contrasts (`mp_01`–`mp_06`, `mp_08`–`mp_14`), phoneme edit distance between at least one pronunciation of `wordA` and `wordB` (ignoring stress digits) MUST equal `1` (true minimal pair!).
   - For `mp_07` (`-teen vs -ty`), pairs must match `teen` vs `ty` number pairs with verified CMUdict stress shift.
2. **UK IPA Verification Gate** (`scripts/resources/fetch/cache/ipa_en_UK.txt`):
   - Every `ipaA` and `ipaB` must be valid `/.../` UK IPA verified against `ipa_en_UK.txt`.
3. **Anti-Spoiler & Linter Compliance**:
   - Zero leaked answers in tips (`tip` defaults hidden in `MinimalPairDrill`).
   - Balanced `targetSide` (`0` vs `1` balanced 50%/50% across items).
   - Zero banned commercial tokens (`L-BANNED`), valid CC BY-SA 4.0 / self-authored provenance (`L-SRC`).

## 3. §8.1 Risk Tier & Quota Guardrail
- Risk Tier = **`low`** (`flash` single combined reviewer, 1 batch of 14 items = 1 model call).
- Must execute `--budget` first and persist approved staging to `scripts/resources/build/v82_phonetics_staging.json`.
- Audio synthesis runs via local Kokoro-82M (`kokoro_gen.mjs` + `build_audio_sprite.py`, 0 AI tokens) and Whisper QC (`audio_qc_and_select.py`, WER ≤ 5%, 100% answer words, 0 boundary cuts).
