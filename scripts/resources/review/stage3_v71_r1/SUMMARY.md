# Quality Baseline / Evaluation Summary: `stage3_v71_r1`

- **Rubric fingerprint**: `8ed8f2669fe709b8`
- **Lint 13 rules**: `17/17` PASS
- **Harper (British)**: `338` issues across `1318` English texts
- **cmudict syllables / stress mismatches**: `5` / `16` (out of `449` covered)
- **Morpheme whitelist violations**: `166` / `370` splits
- **9.1 3-Reviewer First-Pass Rate (overall)**: `77.3%` (`167/216`)
- **9.2 Options-Only Guess Rate (overall)**: `81.5%` vs random `30.0%` (threshold ≤ `40.0%`), 3/3 leaked units: `70`
- **9.2 Solvability (2 solvers + evidence agree)**: `98.7%` (both correct: `100.0%`)
- **9.2 Ambiguity Rate**: `3.9%` (`9/232`)
- **9.2 Level-Match Pass Rate**: `99.2%` (`119/120`)
- **9.3 Back-Translation Consistency**: `100.0%` (`12/12`)

## Per-Stage Breakdown

| Stage | Drills | mrWC (med) | sentLen | 9.1 Pass | ObjCov ≥2 | OptOnly (rand+10%) | 3/3 Leak | Solv+Ev | Ambig | LvlMatch | BackTr | Harper | CEFR Unglossed | Syl/Str | MorphViol |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| stage_1 | 40 | 60.0 | 13.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 6 | 17.0% (≤2%) | 2/4 | 23 |
| stage_2 | 62 | 95.0 | 19 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 9 | 16.3% (≤4%) | 2/3 | 52 |
| stage_3 | 72 | 175.0 | 19 | 77.3% | 34/36 | 81.5% (40.0%) | 70 | 98.7% | 9 | 99.2% | 100.0% | 0 | 1.4% (≤5%) | 0/0 | 0 |
| stage_4 | 54 | 187.0 | 23.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 34 | 13.1% (≤5%) | 0/2 | 30 |
| stage_5 | 72 | 143.0 | 28 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 18 | 14.6% (≤5%) | 0/7 | 32 |
| stage_6 | 51 | 832.0 | 28.0 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 267 | 12.0% (≤5%) | 1/0 | 29 |
| placement | 48 | — | — | N/A | — | N/A (10.0%) | 0 | N/A | 0 | — | — | 4 | — | — | — |
