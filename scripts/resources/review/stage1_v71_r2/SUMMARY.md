# Quality Baseline / Evaluation Summary: `stage1_v71_r2`

- **Rubric fingerprint**: `8ed8f2669fe709b8`
- **Lint 13 rules**: `17/17` PASS
- **Harper (British)**: `509` issues across `1315` English texts
- **cmudict syllables / stress mismatches**: `5` / `15` (out of `447` covered)
- **Morpheme whitelist violations**: `190` / `392` splits
- **9.1 3-Reviewer First-Pass Rate (overall)**: `89.4%` (`126/141`)
- **9.2 Options-Only Guess Rate (overall)**: `26.0%` vs random `33.3%` (threshold ≤ `43.3%`), 3/3 leaked units: `6`
- **9.2 Solvability (2 solvers + evidence agree)**: `94.3%` (both correct: `100.0%`)
- **9.2 Ambiguity Rate**: `1.4%` (`1/70`)
- **9.2 Level-Match Pass Rate**: `98.8%` (`81/82`)
- **9.3 Back-Translation Consistency**: `100.0%` (`16/16`)

## Per-Stage Breakdown

| Stage | Drills | mrWC (med) | sentLen | 9.1 Pass | ObjCov ≥2 | OptOnly (rand+10%) | 3/3 Leak | Solv+Ev | Ambig | LvlMatch | BackTr | Harper | CEFR Unglossed | Syl/Str | MorphViol |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| stage_1 | 50 | 57.0 | 12 | 89.4% | 19/24 | 26.0% (43.3%) | 6 | 94.3% | 1 | 98.8% | 100.0% | 0 | 0.9% (≤2%) | 0/0 | 0 |
| stage_2 | 62 | 95.0 | 19 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 9 | 16.3% (≤4%) | 2/3 | 52 |
| stage_3 | 67 | 172.0 | 23 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 177 | 17.8% (≤5%) | 2/3 | 47 |
| stage_4 | 54 | 187.0 | 23.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 34 | 13.1% (≤5%) | 0/2 | 30 |
| stage_5 | 72 | 143.0 | 28 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 18 | 14.6% (≤5%) | 0/7 | 32 |
| stage_6 | 51 | 832.0 | 28.0 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 267 | 12.0% (≤5%) | 1/0 | 29 |
| placement | 48 | — | — | N/A | — | N/A (10.0%) | 0 | N/A | 0 | — | — | 4 | — | — | — |
