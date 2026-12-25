# Quality Baseline / Evaluation Summary: `stage6_v71_r2`

- **Rubric fingerprint**: `8ed8f2669fe709b8`
- **Lint 13 rules**: `17/17` PASS
- **Harper (British)**: `248` issues across `1377` English texts
- **cmudict syllables / stress mismatches**: `6` / `19` (out of `448` covered)
- **Morpheme whitelist violations**: `184` / `403` splits
- **9.1 3-Reviewer First-Pass Rate (overall)**: `92.2%` (`141/153`)
- **9.2 Options-Only Guess Rate (overall)**: `29.5%` vs random `26.4%` (threshold ≤ `36.4%`), 3/3 leaked units: `16`
- **9.2 Solvability (2 solvers + evidence agree)**: `94.2%` (both correct: `99.5%`)
- **9.2 Ambiguity Rate**: `1.4%` (`3/208`)
- **9.2 Level-Match Pass Rate**: `100.0%` (`97/97`)
- **9.3 Back-Translation Consistency**: `89.5%` (`17/19`)

## Per-Stage Breakdown

| Stage | Drills | mrWC (med) | sentLen | 9.1 Pass | ObjCov ≥2 | OptOnly (rand+10%) | 3/3 Leak | Solv+Ev | Ambig | LvlMatch | BackTr | Harper | CEFR Unglossed | Syl/Str | MorphViol |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| stage_1 | 40 | 60.0 | 13.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 6 | 17.0% (≤2%) | 2/4 | 23 |
| stage_2 | 62 | 95.0 | 19 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 9 | 16.3% (≤4%) | 2/3 | 52 |
| stage_3 | 67 | 172.0 | 23 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 177 | 17.8% (≤5%) | 2/3 | 47 |
| stage_4 | 54 | 187.0 | 23.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 34 | 13.1% (≤5%) | 0/2 | 30 |
| stage_5 | 72 | 143.0 | 28 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 18 | 14.6% (≤5%) | 0/7 | 32 |
| stage_6 | 65 | 828.0 | 24 | 92.2% | 16/24 | 29.5% (36.4%) | 16 | 94.2% | 3 | 100.0% | 89.5% | 0 | 1.9% (≤5%) | 0/0 | 0 |
| placement | 48 | — | — | N/A | — | N/A (10.0%) | 0 | N/A | 0 | — | — | 4 | — | — | — |
