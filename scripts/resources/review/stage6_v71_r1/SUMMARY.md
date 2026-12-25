# Quality Baseline / Evaluation Summary: `stage6_v71_r1`

- **Rubric fingerprint**: `8ed8f2669fe709b8`
- **Lint 13 rules**: `17/17` PASS
- **Harper (British)**: `248` issues across `1369` English texts
- **cmudict syllables / stress mismatches**: `6` / `19` (out of `448` covered)
- **Morpheme whitelist violations**: `184` / `403` splits
- **9.1 3-Reviewer First-Pass Rate (overall)**: `83.0%` (`122/147`)
- **9.2 Options-Only Guess Rate (overall)**: `56.6%` vs random `26.4%` (threshold ≤ `36.4%`), 3/3 leaked units: `46`
- **9.2 Solvability (2 solvers + evidence agree)**: `96.0%` (both correct: `99.5%`)
- **9.2 Ambiguity Rate**: `2.0%` (`4/202`)
- **9.2 Level-Match Pass Rate**: `100.0%` (`91/91`)
- **9.3 Back-Translation Consistency**: `93.3%` (`14/15`)

## Per-Stage Breakdown

| Stage | Drills | mrWC (med) | sentLen | 9.1 Pass | ObjCov ≥2 | OptOnly (rand+10%) | 3/3 Leak | Solv+Ev | Ambig | LvlMatch | BackTr | Harper | CEFR Unglossed | Syl/Str | MorphViol |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| stage_1 | 40 | 60.0 | 13.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 6 | 17.0% (≤2%) | 2/4 | 23 |
| stage_2 | 62 | 95.0 | 19 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 9 | 16.3% (≤4%) | 2/3 | 52 |
| stage_3 | 67 | 172.0 | 23 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 177 | 17.8% (≤5%) | 2/3 | 47 |
| stage_4 | 54 | 187.0 | 23.5 | N/A | 0/24 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 34 | 13.1% (≤5%) | 0/2 | 30 |
| stage_5 | 72 | 143.0 | 28 | N/A | 0/36 | N/A (10.0%) | 0 | N/A | 0 | N/A | N/A | 18 | 14.6% (≤5%) | 0/7 | 32 |
| stage_6 | 59 | 828.5 | 24 | 83.0% | 17/24 | 56.6% (36.4%) | 46 | 96.0% | 4 | 100.0% | 93.3% | 0 | 1.9% (≤5%) | 0/0 | 0 |
| placement | 48 | — | — | N/A | — | N/A (10.0%) | 0 | N/A | 0 | — | — | 4 | — | — | — |
