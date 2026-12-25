# Quality Baseline / Evaluation Summary: `stage1_v71_r1`

- **Rubric fingerprint**: `8ed8f2669fe709b8`
- **Lint 13 rules**: `17/17` PASS
- **Harper (British)**: `509` issues across `1313` English texts
- **cmudict syllables / stress mismatches**: `5` / `15` (out of `447` covered)
- **Morpheme whitelist violations**: `190` / `392` splits
- **9.1 3-Reviewer First-Pass Rate (overall)**: `86.3%` (`120/139`)
- **9.2 Options-Only Guess Rate (overall)**: `66.7%` vs random `33.3%` (threshold ≤ `43.3%`), 3/3 leaked units: `19`
- **9.2 Solvability (2 solvers + evidence agree)**: `93.0%` (both correct: `95.8%`)
- **9.2 Ambiguity Rate**: `8.5%` (`6/71`)
- **9.2 Level-Match Pass Rate**: `100.0%` (`80/80`)
- **9.3 Back-Translation Consistency**: `93.8%` (`15/16`)

## Per-Stage Breakdown

| Stage | Drills | mrWC (med) | sentLen | 9.1 Pass | ObjCov ≥2 | OptOnly (rand+10%) | 3/3 Leak | Solv+Ev | Ambig | LvlMatch | BackTr | Harper | CEFR Unglossed | Syl/Str | MorphViol |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| stage_1 | 48 | 56.5 | 12 | 86.3% | 19/24 | 66.7% (43.3%) | 19 | 93.0% | 6 | 100.0% | 93.8% | 0 | 0.8% (≤2%) | 0/0 | 0 |
| stage_2 | 62 | 95.0 | 19 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 9 | 16.3% (≤4%) | 2/3 | 52 |
| stage_3 | 67 | 172.0 | 23 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 177 | 17.8% (≤5%) | 2/3 | 47 |
| stage_4 | 54 | 187.0 | 23.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 34 | 13.1% (≤5%) | 0/2 | 30 |
| stage_5 | 72 | 143.0 | 28 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 18 | 14.6% (≤5%) | 0/7 | 32 |
| stage_6 | 51 | 832.0 | 28.0 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 267 | 12.0% (≤5%) | 1/0 | 29 |
| placement | 48 | — | — | N/A | — | N/A (10.0%) | 0 | N/A | 0 | — | — | 4 | — | — | — |
