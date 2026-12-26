# V7.7 F-B Writing Dictogloss Model Paragraphs — §9 Automated Quality Summary

- **Total Writing Prompts**: 14
- **Approved Prompts (100% §9.1 + §9.2 + §9.3 pass)**: 14 / 14
- **Skipped Prompts (failed 3-round gate)**: None (0)
- **Total Approved Paragraphs**: 56
- **Total Approved Unambiguous Blanks**: 529
- **Round-1 Pass Rate**: 6/14 (42.9%)
- **Automattic Harper Grammar/Spelling Errors**: 0
- **§9.7 10% Independent Final Audit**: 3/3 full essays (12/56 paragraphs, 21.4%) passed (veto rate 0.0%)
- **Spec Revision & Deviation Note (V7.7.1)**:
  - **Word-count deviation from initial V7.7 draft**: The initial `v77_new_features.md` draft stated a flat `120~180 words` for all paragraphs; however, forcing IELTS Task 1 `intro`/`overview` and Task 2 `intro`/`conclusion` to 120+ words introduces unnatural exam padding. Per IELTS Examiner guidance, the specification in `docs/v7/v77_new_features.md` was formally revised to **50~90 words for `intro` / `overview` / `conclusion`** and **120~180 words for `body1` / `body2`**.
  - **Incremental §9 v2 Patch (`v77_writing_dictogloss_patch_v2`)**: Enforced ≥ 2 prompt-collocation hits (allowing inflection) per paragraph across all 56 paragraphs, retagged non-matching `collocation` blanks to `cohesion`, retagged `0006`/`0007` noun-phrase `data` blanks to `collocation`, and re-reviewed ONLY the modified paragraphs under §9 v2 (25 unchanged-text paragraphs retagged deterministically with 0 model calls; 0 Harper errors across all 56 paragraphs).

## Per-Prompt Breakdown

| Item ID | Passed | Rounds | Word Counts (p1..p4) | Blank Counts (p1..p4) |
|---|---|---|---|---|
| `starter:write:0001` | ✅ | 2 | [58, 73, 139, 138] | [9, 10, 10, 10] |
| `starter:write:0002` | ✅ | 1 | [65, 65, 140, 135] | [9, 9, 10, 10] |
| `starter:write:0003` | ✅ | 2 | [70, 74, 139, 137] | [9, 9, 10, 10] |
| `starter:write:0004` | ✅ | 1 | [62, 66, 144, 142] | [9, 10, 10, 10] |
| `starter:write:0005` | ✅ | 2 | [64, 67, 153, 146] | [9, 9, 10, 10] |
| `starter:write:0006` | ✅ | 3 | [66, 69, 128, 129] | [9, 9, 10, 10] |
| `starter:write:0007` | ✅ | 3 | [65, 64, 139, 136] | [9, 8, 8, 8] |
| `starter:write:0008` | ✅ | 1 | [70, 135, 135, 68] | [10, 10, 10, 9] |
| `starter:write:0009` | ✅ | 1 | [64, 137, 131, 65] | [9, 9, 10, 9] |
| `starter:write:0010` | ✅ | 2 | [73, 135, 137, 72] | [9, 9, 9, 9] |
| `starter:write:0011` | ✅ | 1 | [78, 136, 135, 71] | [9, 10, 10, 9] |
| `starter:write:0012` | ✅ | 3 | [70, 136, 139, 70] | [10, 10, 10, 9] |
| `starter:write:0013` | ✅ | 2 | [76, 138, 138, 67] | [9, 10, 10, 9] |
| `starter:write:0014` | ✅ | 1 | [64, 137, 135, 67] | [10, 10, 10, 9] |
