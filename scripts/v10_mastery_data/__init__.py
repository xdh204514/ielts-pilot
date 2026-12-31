# -*- coding: utf-8 -*-
"""
English Pilot V10 — Physical Content Shard Export Contract (`P0-14` · Stage II 17-Shard Spec)
=============================================================================================

Each Stage II shard author owns **one exclusive Python file** under `scripts/v10_mastery_data/<domain>/`:
  - `l2_grammar/shard_01_g01_g05.py`
  - `l2_grammar/shard_02_g06_g10.py`
  - `l2_grammar/shard_03_g11_g14.py`
  - `l2_sound_spelling/shard_04_p01_p06.py`
  - `l2_sound_spelling/shard_05_sp01_sp04_pairs.py`
  - `l2_vocab/shard_06_m00_pm00_roots_a.py`
  - `l2_vocab/shard_07_roots_b_annotations.py`
  - `ielts_listening/shard_08_il01_il06.py`
  - `ielts_listening/shard_09_il07_il12.py`
  - `ielts_listening/shard_10_il13_il17.py`
  - `ielts_reading/shard_11_ir01_ir05.py`
  - `ielts_reading/shard_12_ir06_ir09.py`
  - `ielts_reading/shard_13_ir10_ir13.py`
  - `ielts_writing/shard_14_iw01_iw06.py`
  - `ielts_writing/shard_15_iw07_iw13.py`
  - `ielts_speaking/shard_16_is01_is05.py`
  - `ielts_speaking/shard_17_is06_is09.py`

Required Module-Level Exports in Every `shard_*.py`
---------------------------------------------------
1. `SHARD_ID: str`
   Exact stem of the shard file, e.g. `"shard_01_g01_g05"`.

2. `TARGET_PACK_KEY: str`
   Must be one of the 7 `V10CoursePackKey` values in `V10_COURSE_PACK_KEYS`:
   - `"l2_grammar_course"`
   - `"l2_sound_spelling_course"`
   - `"l2_morphology_paraphrase_course"`
   - `"ielts_listening_course"`
   - `"ielts_reading_course"`
   - `"ielts_writing_course"`
   - `"ielts_speaking_course"`

3. `UNITS: list[dict[str, Any]]` (or callable `get_units() -> list[dict[str, Any]]`)
   List of `MasteryUnit` dicts conforming 100% to `web/src/types/v10MasterySchema.ts::MasteryUnitSchema`.
   May be `[]` for pure root/annotation shards (e.g. `shard_07_roots_b_annotations.py`).

Optional Domain-Specific Module-Level Exports (default `[]` / `{}` when omitted)
--------------------------------------------------------------------------------
- `MINIMAL_PAIR_GROUPS: list[dict[str, Any]]`
  (`TARGET_PACK_KEY == "l2_sound_spelling_course"` only)
  14 3-tier (`word -> phrase -> sentence`) minimal-pair groups conforming to `V10MinimalPairGroupSchema`.

- `ROOT_FAMILIES: list[dict[str, Any]]`
  (`TARGET_PACK_KEY == "l2_morphology_paraphrase_course"` only)
  Upgraded root-family practice items conforming to `V10RootFamilyPracticeSchema`.

- `CHUNK_PITFALL_ANNOTATIONS: list[dict[str, Any]]`
  (`TARGET_PACK_KEY == "l2_morphology_paraphrase_course"` only)
  Conforming to `V10ChunkPitfallAnnotationSchema`.

- `IMMERSION_GRAMMAR_ANCHORS: list[dict[str, Any]]`
  (`TARGET_PACK_KEY == "l2_morphology_paraphrase_course"` only)
  Conforming to `V10ImmersionGrammarAnchorSchema` (`grammarUnitId` in `G01..G14`).

- `STAGE_LABELS_ZH_BY_UNIT: dict[str, tuple[str, str, str, str] | list[str]]`
  Optional custom 4-stage short titles for `course_catalog_index.json` (defaults to
  `("破冰感知", "核心机制", "梯度排雷", "迁移通关")`).

Zero-Conflict Stage II Self-Check Command
-----------------------------------------
```bash
export PATH="/tmp/node22/bin:$PATH"
python3 scripts/build_v10_mastery_courses.py --validate-shard scripts/v10_mastery_data/<domain>/<shard>.py --require-harper
```
Stage II workers MUST NOT write to `web/public/packs/v8/*.json` or `manifest.json`.
"""

from __future__ import annotations

from typing import Tuple

V10_COURSE_PACK_KEYS: Tuple[str, ...] = (
    "l2_grammar_course",
    "l2_sound_spelling_course",
    "l2_morphology_paraphrase_course",
    "ielts_listening_course",
    "ielts_reading_course",
    "ielts_writing_course",
    "ielts_speaking_course",
)

V10_ALL_MANIFEST_KEYS: Tuple[str, ...] = (
    "course_catalog_index",
    *V10_COURSE_PACK_KEYS,
)

DEFAULT_STAGE_LABELS_ZH: Tuple[str, str, str, str] = (
    "破冰感知",
    "核心机制",
    "梯度排雷",
    "迁移通关",
)
