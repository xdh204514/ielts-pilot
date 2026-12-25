# Quality Baseline / Evaluation Summary: `old_v7`

- **Rubric fingerprint**: `8ed8f2669fe709b8`
- **Lint 13 rules**: `13/13` PASS
- **Harper (British)**: `515` issues across `1317` English texts
- **cmudict syllables / stress mismatches**: `7` / `19` (out of `447` covered)
- **Morpheme whitelist violations**: `213` / `435` splits
- **9.1 3-Reviewer First-Pass Rate (overall)**: `67.8%` (`736/1085`)
- **9.2 Options-Only Guess Rate (overall)**: `84.8%` vs random `30.0%` (threshold ≤ `40.0%`), 3/3 leaked units: `313`
- **9.2 Solvability (2 solvers + evidence agree)**: `96.2%` (both correct: `99.6%`)
- **9.2 Ambiguity Rate**: `5.0%` (`45/900`)
- **9.2 Level-Match Pass Rate**: `89.9%` (`527/586`)
- **9.3 Back-Translation Consistency**: `96.1%` (`98/102`)

## Per-Stage Breakdown

| Stage | Drills | mrWC (med) | sentLen | 9.1 Pass | ObjCov ≥2 | OptOnly (rand+10%) | 3/3 Leak | Solv+Ev | Ambig | LvlMatch | BackTr | Harper | CEFR Unglossed | Syl/Str | MorphViol |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| stage_1 | 40 | 60.0 | 13.5 | 62.6% | 21/24 | 87.5% (43.3%) | 28 | 97.2% | 7 | 86.1% | 92.3% | 6 | 17.0% (≤2%) | 2/4 | 23 |
| stage_2 | 62 | 95.0 | 19 | 69.9% | 32/36 | 92.4% (43.3%) | 41 | 96.5% | 5 | 86.4% | 100.0% | 9 | 16.3% (≤4%) | 2/3 | 52 |
| stage_3 | 67 | 172.0 | 23 | 66.8% | 33/36 | 84.1% (40.7%) | 71 | 96.4% | 13 | 85.2% | 83.3% | 177 | 17.8% (≤5%) | 2/3 | 47 |
| stage_4 | 54 | 187.0 | 23.5 | 63.1% | 16/24 | 76.4% (41.2%) | 32 | 95.5% | 4 | 89.5% | 100.0% | 34 | 13.1% (≤5%) | 0/2 | 30 |
| stage_5 | 72 | 143.0 | 28 | 74.0% | 33/36 | 93.8% (43.3%) | 45 | 99.4% | 4 | 96.7% | 100.0% | 18 | 14.6% (≤5%) | 0/7 | 32 |
| stage_6 | 51 | 832.0 | 28.0 | 59.7% | 19/24 | 79.6% (35.8%) | 63 | 92.5% | 9 | 95.2% | 93.3% | 267 | 12.0% (≤5%) | 1/0 | 29 |
| placement | 48 | — | — | 89.6% | — | 84.9% (35.0%) | 33 | 100.0% | 3 | — | — | 4 | — | — | — |
