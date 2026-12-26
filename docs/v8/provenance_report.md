# IELTS Pilot V8.0 Content Provenance & Licensing Report

> Frozen Spec Reference: `docs/v8/english_os_architecture_proposal.md` (§5, §8.1, ADR-06, ADR-09)
> Generated for: Phase 1 (V8.0) Clean Break Release

---

## 1. License Matrix (100% MIT Code / CC BY-SA 4.0 Content Compatible)

| Asset / Pack | Path | Upstream Provenance | License | Notes |
|---|---|---|---|---|
| Starter Listening / Reading / Writing / Speaking | `web/public/packs/starter_public.json` | NGSL 1.01, NAWL 1.0, CEFR-J 1.5, Octanove C1/C2, ipa-dict, cmudict, ECDICT (metadata only), Simple English Wikipedia, VOA Learning English, self-generated | CC BY-SA 4.0 / Public Domain / MIT / BSD-2 | Re-tagged with V8 unified 9-value `topicTag`; `archetypeTag` preserved on Writing. |
| Core Reading Vocab Ladder (2,953 words) | `web/public/packs/reading_vocab_core.json` | NGSL 1.01 + NAWL 1.0 + CEFR-J + ipa-dict + self-generated Chinese glosses | CC BY-SA 4.0 | Reordered in V8 M1: Rehab (NGSL A2/B1, 1,596 words) → Core (NGSL B2 + NAWL Focus, 922 words) → Mastery (NAWL Ext, 435 words). |
| Repackaged V7 High-Value Assets (0 LLM Tokens) | `web/public/packs/v8/{cat_placement,ielts_guides,ielts_drills,paraphrase_bank,sentences_100,clinic_spelling_units}.json` | Losslessly repackaged from verified V7.7 sources (including Tatoeba CC BY 2.0 FR & Kokoro-82M Apache-2.0 audio sprites) | CC BY-SA 4.0 / CC BY 2.0 FR / Apache-2.0 | **§8.1 Guardrail #1**: 0 LLM tokens spent re-auditing previously approved assets; 130/130 audio sprite cues verified aligned. |
| **V8.0 Net-New Root Lookup Index** | `web/public/packs/v8/root_lookup_index.json` | **English Wiktionary via Kaikki.org Extract** (`scripts/resources/fetch/cache/wiktionary_etymologies_v8.json`) + `affix_whitelist.json` | **CC BY-SA 4.0** | **ADR-06**: Strictly ZERO Etymonline. 499 verified words across 45 transparent Latin/Greek root families in **`23.46 KB` raw** (strictly ≤ 30 KB cap). |
| **V8.0 Net-New Root Family Drills** | `web/public/packs/v8/roots_drills.json` | English Wiktionary (CC BY-SA 4.0) + self-generated Chinese breakdown drills | **CC BY-SA 4.0** | **§8.1 Guardrail #2**: 0-Token Wiktionary + whitelist objective gate; 90 drills + 45 `root:` consolidation rules reviewed under `medium` tier (`flash`, 25/batch) + Automattic Harper en-GB. 45/45 passed, stage audit 5/5 (0% veto). |
| **V8.0 Net-New Chinese-Output Redline Clinic Cards** | `web/public/packs/v8/clinic_output_cards.json` | Self-generated original IELTS academic examples & diagnostics + verified 50-row irregular verb table | **CC BY-SA 4.0** | **§8.1 Guardrail #2 & #3**: `high` risk tier with 3 independent strong reviewers (`examiner`, `native_editor`, `learner`) + Automattic Harper en-GB (0 issues) + small-batch stage audit (20% / min 3). 5/5 cards (35 questions + 10 `rule:` cards) passed. |

---

## 2. Etymology & Anti-Folk-Etymology Gate (ADR-06)

- **Zero Etymonline**: Checked statically across `web/src/**`, `web/public/packs/**`, and `scripts/**` by `lint_content.py` (`L-BANNED` & `L-ROOT-WHITELIST`).
- **Two-Layer Objective Gate (0 LLM Tokens)**:
  1. Every candidate word's live `===Etymology===` / `etymology_text` from English Wiktionary / Kaikki.org (CC BY-SA 4.0) was matched against the family's canonical Latin/Greek etymon stem regex (e.g., `portāre` for `port`, `specere` for `spect`, `dūcere` for `duct`, `prōiciō` for `ject`, `capābilis` for `cap`), eliminating false friends and substring blind matches.
  2. Every root and morpheme formula (`prefix + root + suffix`) passed `scripts/resources/quality/affix_whitelist.json` with **0 violations**.

---

## 3. §8.1 QA Quota Guardrails Audit Log

1. **Old assets 0-Token skip**: `cat_placement`, `ielts_guides` (180 slides + 180 tutorGuides), `ielts_drills` (130 drills), `paraphrase_bank` (336 pairs), `sentences_100` (100 sentences), and `clinic_spelling_units` (6 units) were repackaged deterministically via `scripts/build_v8_packs.py` with **0 LLM calls**.
2. **Pre-run `--budget` execution**: Both `v8_roots_workflow.py --budget` (est. 9 QA calls) and `v8_clinic_cards_workflow.py --budget` (est. 8 QA calls) were executed prior to invoking any workflow models.
3. **Small-batch high-risk stage audit**: `config.json` & `pipeline.py` sampled 3/5 cards (min 3 / 20%) rather than 100% re-review on the `< 20` high-risk clinic batch.
4. **Machine-readable review records**: Stored under `scripts/resources/review/v8_roots_v1/` and `scripts/resources/review/v8_clinic_output_cards_v1/`.
