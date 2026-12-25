# Quality Baseline / Evaluation Summary: `stage5_v71_r2`

- **Rubric fingerprint**: `8ed8f2669fe709b8`
- **Lint 13 rules**: `17/17` PASS
- **Harper (British)**: `497` issues across `1336` English texts
- **cmudict syllables / stress mismatches**: `7` / `12` (out of `447` covered)
- **Morpheme whitelist violations**: `181` / `381` splits
- **9.1 3-Reviewer First-Pass Rate (overall)**: `91.2%` (`186/204`)
- **9.2 Options-Only Guess Rate (overall)**: `48.6%` vs random `33.3%` (threshold ≤ `43.3%`), 3/3 leaked units: `19`
- **9.2 Solvability (2 solvers + evidence agree)**: `96.7%` (both correct: `100.0%`)
- **9.2 Ambiguity Rate**: `1.3%` (`2/152`)
- **9.2 Level-Match Pass Rate**: `100.0%` (`120/120`)
- **9.3 Back-Translation Consistency**: `100.0%` (`36/36`)

## Per-Stage Breakdown

| Stage | Drills | mrWC (med) | sentLen | 9.1 Pass | ObjCov ≥2 | OptOnly (rand+10%) | 3/3 Leak | Solv+Ev | Ambig | LvlMatch | BackTr | Harper | CEFR Unglossed | Syl/Str | MorphViol |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| stage_1 | 40 | 60.0 | 13.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 6 | 17.0% (≤2%) | 2/4 | 23 |
| stage_2 | 62 | 95.0 | 19 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 9 | 16.3% (≤4%) | 2/3 | 52 |
| stage_3 | 67 | 172.0 | 23 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 177 | 17.8% (≤5%) | 2/3 | 47 |
| stage_4 | 54 | 187.0 | 23.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 34 | 13.1% (≤5%) | 0/2 | 30 |
| stage_5 | 72 | 135.0 | 26.0 | 91.2% | 28/36 | 48.6% (43.3%) | 19 | 96.7% | 2 | 100.0% | 100.0% | 0 | 1.4% (≤5%) | 0/0 | 0 |
| stage_6 | 51 | 832.0 | 28.0 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 267 | 12.0% (≤5%) | 1/0 | 29 |
| placement | 48 | — | — | N/A | — | N/A (10.0%) | 0 | N/A | 0 | — | — | 4 | — | — | — |
