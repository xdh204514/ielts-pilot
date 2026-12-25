# Quality Baseline / Evaluation Summary: `stage4_v71_r1`

- **Rubric fingerprint**: `8ed8f2669fe709b8`
- **Lint 13 rules**: `17/17` PASS
- **Harper (British)**: `481` issues across `1330` English texts
- **cmudict syllables / stress mismatches**: `7` / `17` (out of `447` covered)
- **Morpheme whitelist violations**: `183` / `388` splits
- **9.1 3-Reviewer First-Pass Rate (overall)**: `80.0%` (`124/155`)
- **9.2 Options-Only Guess Rate (overall)**: `65.3%` vs random `31.2%` (threshold ≤ `41.2%`), 3/3 leaked units: `29`
- **9.2 Solvability (2 solvers + evidence agree)**: `99.1%` (both correct: `100.0%`)
- **9.2 Ambiguity Rate**: `1.8%` (`2/113`)
- **9.2 Level-Match Pass Rate**: `100.0%` (`92/92`)
- **9.3 Back-Translation Consistency**: `100.0%` (`8/8`)

## Per-Stage Breakdown

| Stage | Drills | mrWC (med) | sentLen | 9.1 Pass | ObjCov ≥2 | OptOnly (rand+10%) | 3/3 Leak | Solv+Ev | Ambig | LvlMatch | BackTr | Harper | CEFR Unglossed | Syl/Str | MorphViol |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| stage_1 | 40 | 60.0 | 13.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 6 | 17.0% (≤2%) | 2/4 | 23 |
| stage_2 | 62 | 95.0 | 19 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 9 | 16.3% (≤4%) | 2/3 | 52 |
| stage_3 | 67 | 172.0 | 23 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 177 | 17.8% (≤5%) | 2/3 | 47 |
| stage_4 | 60 | 184.5 | 16 | 80.0% | 22/24 | 65.3% (41.2%) | 29 | 99.1% | 2 | 100.0% | 100.0% | 0 | 2.0% (≤5%) | 0/0 | 0 |
| stage_5 | 72 | 143.0 | 28 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 18 | 14.6% (≤5%) | 0/7 | 32 |
| stage_6 | 51 | 832.0 | 28.0 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 267 | 12.0% (≤5%) | 1/0 | 29 |
| placement | 48 | — | — | N/A | — | N/A (10.0%) | 0 | N/A | 0 | — | — | 4 | — | — | — |
