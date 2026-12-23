#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V5 — Self-Contained 5-Stage (36-Lesson) Interactive Curriculum & Pure-Local CAT Builder.
Compiles and strictly validates:
  - Stage 0 Panoramic IELTS Guide & Tianji Target Band Strategies
  - 40-Question Pure-Local CAT Adaptive Placement Bank (4 dimensions x 4 CEFR tiers)
  - 5 Stages / 36 Self-Contained Interactive Lessons (L1.1 .. L5.6):
    * 2-3 Interactive Teaching Slides with visual highlights & quickCheck per lesson
    * 6-8 Syllable Block Vocabulary Drills linked to 4,480-word corpus itemIds where matched
    * Annotated Micro-Reading Passage (with Subject/Verb/Object/Modifier roles & embedded target vocab)
    * 2+ Progressive Scaffolded Drills per lesson
Outputs:
  - web/public/packs/curriculum_v5.json
"""

import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from v5_data.stage0_and_cat import CAT_PLACEMENT_BANK, STAGE_META, STAGE_ZERO_GUIDE
from v5_data.lessons_stage1_2 import LESSONS_STAGE_1_2
from v5_data.lessons_stage3 import LESSONS_STAGE_3
from v5_data.lessons_stage4_5 import LESSONS_STAGE_4_5


def load_existing_word_id_map() -> dict[str, dict]:
    """Maps lowercase word -> existing V4 itemId/phonetic/pos so FSRS unifies seamlessly across Track A & Track B."""
    word_map: dict[str, dict] = {}
    packs_dir = ROOT / "web" / "public" / "packs"
    starter_path = packs_dir / "starter_public.json"
    rvocab_path = packs_dir / "reading_vocab_core.json"

    if starter_path.exists():
        starter = json.loads(starter_path.read_text(encoding="utf-8"))
        for item in starter.get("listening", []):
            primary = item["answers"][0].replace("(a) ", "").replace("(the) ", "").strip().lower()
            if primary and " " not in primary:
                word_map[primary] = {
                    "itemId": item["itemId"],
                    "phonetic": item.get("phonetic", ""),
                    "pos": item.get("pos", "n."),
                }
    if rvocab_path.exists():
        rvocab = json.loads(rvocab_path.read_text(encoding="utf-8"))
        for item in rvocab.get("items", []):
            w = item["word"].strip().lower()
            if w and w not in word_map:
                word_map[w] = {
                    "itemId": item["itemId"],
                    "phonetic": item.get("phonetic", ""),
                    "pos": item.get("pos", "n."),
                }
    return word_map


def compile_and_validate() -> dict:
    word_id_map = load_existing_word_id_map()
    raw_lessons = LESSONS_STAGE_1_2 + LESSONS_STAGE_3 + LESSONS_STAGE_4_5
    raw_lessons.sort(key=lambda x: x["order"])

    assert len(raw_lessons) == 36, f"Expected 36 lessons, got {len(raw_lessons)}"

    expected_stage_counts = {
        "stage_1": 6,
        "stage_2": 8,
        "stage_3": 8,
        "stage_4": 8,
        "stage_5": 6,
    }
    stage_counter = {k: 0 for k in expected_stage_counts}
    seen_lesson_ids = set()

    compiled_lessons = []
    total_slides = 0
    total_vocab_drills = 0
    linked_v4_vocab = 0
    total_scaffolded_drills = 0

    for expected_order, raw in enumerate(raw_lessons, start=1):
        lid = raw["lessonId"]
        sid = raw["stageId"]
        assert raw["order"] == expected_order, f"Order mismatch at {lid}: {raw['order']} != {expected_order}"
        assert lid not in seen_lesson_ids, f"Duplicate lessonId: {lid}"
        seen_lesson_ids.add(lid)
        assert sid in stage_counter, f"Invalid stageId {sid} in {lid}"
        stage_counter[sid] += 1

        # Validate slides
        slides = raw.get("slides", [])
        assert len(slides) >= 2, f"{lid} has fewer than 2 slides"
        for s in slides:
            assert s.get("headline") and s.get("explanation"), f"{lid} slide missing headline/explanation"
            if s.get("visualExample"):
                for h in s["visualExample"].get("highlights", []):
                    assert h["role"] in {"subject", "verb", "object", "modifier", "signal"}, (
                        f"Invalid slide highlight role {h['role']} in {lid}"
                    )
            if s.get("quickCheck"):
                qc = s["quickCheck"]
                assert 0 <= qc["correctIndex"] < len(qc["options"]), f"Invalid quickCheck index in {lid}"
        total_slides += len(slides)

        # Compile & validate vocabWords -> vocabDrills
        raw_vocabs = raw.get("vocabWords", [])
        assert len(raw_vocabs) >= 6, f"{lid} has fewer than 6 vocabWords ({len(raw_vocabs)})"
        vocab_drills = []
        for v_idx, v in enumerate(raw_vocabs, start=1):
            w = v["word"].strip()
            assert " " not in w, f"{lid} vocab word contains space: {w!r}"
            joined_syl = "".join(v["syllables"]).lower()
            clean_w = w.lower().replace("-", "").replace("'", "")
            assert joined_syl == clean_w, (
                f"{lid} syllable mismatch for {w!r}: {v['syllables']} -> {joined_syl!r} != {clean_w!r}"
            )

            matched = word_id_map.get(w.lower())
            if matched:
                item_id = matched["itemId"]
                linked_v4_vocab += 1
            else:
                item_id = f"v5:vocab:{lid}:{v_idx:02d}"

            vocab_drills.append({
                "itemId": item_id,
                "word": w,
                "syllables": v["syllables"],
                "morphemeTip": v.get("morphemeTip", ""),
                "phonetic": v.get("phonetic") or (matched["phonetic"] if matched else ""),
                "pos": v.get("pos") or (matched["pos"] if matched else "n."),
                "zh": v["zh"],
            })
        total_vocab_drills += len(vocab_drills)

        # Validate microReading
        mr = raw["microReading"]
        segs = mr["segments"]
        assert len(segs) >= 4, f"{lid} microReading has too few segments"
        roles_present = {seg["grammarRole"] for seg in segs}
        for seg in segs:
            assert seg["grammarRole"] in {
                "subject", "verb", "object", "modifier", "connector", "normal"
            }, f"Invalid grammarRole {seg['grammarRole']} in {lid}"
        assert "subject" in roles_present and "verb" in roles_present, (
            f"{lid} microReading missing subject/verb roles: {roles_present}"
        )
        assert "modifier" in roles_present, f"{lid} microReading missing modifier role for SVO toggle"
        target_seg_cnt = sum(1 for seg in segs if seg.get("isTargetVocab"))
        assert target_seg_cnt >= 3, f"{lid} microReading embeds only {target_seg_cnt} target vocab segments (<3)"
        passage_word_cnt = len(" ".join(seg["text"] for seg in segs).split())
        assert passage_word_cnt >= 32, f"{lid} microReading word count too short ({passage_word_cnt})"
        cc = mr["comprehensionCheck"]
        assert 0 <= cc["correctIndex"] < len(cc["options"]), f"{lid} invalid comprehensionCheck correctIndex"

        # Validate scaffoldedDrills
        drills = raw["scaffoldedDrills"]
        assert len(drills) >= 2, f"{lid} has fewer than 2 scaffoldedDrills"
        for d in drills:
            kind = d["kind"]
            assert kind in {
                "svo_spotter",
                "guided_listening_cloze",
                "tfng_guided",
                "causal_chain_builder",
                "speaking_short_shadow",
            }, f"Unknown drill kind {kind} in {lid}"
            if kind == "svo_spotter":
                for tidx in d["targetIndices"]:
                    assert 0 <= tidx < len(d["tokens"]), f"{lid} svo_spotter index out of range"
            elif kind == "causal_chain_builder":
                for s_i, expected_word in enumerate(d["expectedSlots"]):
                    assert f"[{s_i}]" in d["sentenceTemplate"], (
                        f"{lid} causal_chain_builder missing placeholder [{s_i}] in {d['sentenceTemplate']!r}"
                    )
                    assert expected_word in d["wordBank"], (
                        f"{lid} causal_chain_builder expected word {expected_word!r} missing from wordBank"
                    )
            elif kind == "tfng_guided":
                assert d["answer"] in {"TRUE", "FALSE", "NOT GIVEN"}, f"{lid} invalid tfng answer"
        total_scaffolded_drills += len(drills)

        compiled_lessons.append({
            "lessonId": lid,
            "stageId": sid,
            "order": raw["order"],
            "skillTag": raw.get("skillTag", "grammar_vocab"),
            "title": raw["title"],
            "subtitle": raw["subtitle"],
            "estimatedMinutes": raw.get("estimatedMinutes", 15),
            "arenaJumpModule": raw.get("arenaJumpModule"),
            "slides": slides,
            "vocabDrills": vocab_drills,
            "microReading": mr,
            "scaffoldedDrills": drills,
            "optionalSearchKeywords": raw.get("optionalSearchKeywords", []),
        })

    for sid, exp_cnt in expected_stage_counts.items():
        assert stage_counter[sid] == exp_cnt, f"Stage {sid} count {stage_counter[sid]} != {exp_cnt}"

    # Validate 40-question CAT Placement Bank coverage across all (dimension, tier) cells
    assert len(CAT_PLACEMENT_BANK) >= 36, f"CAT bank too small: {len(CAT_PLACEMENT_BANK)}"
    for dim in ["vocab", "grammar", "listening", "logic"]:
        for tier in ["A2", "B1", "B2", "C1"]:
            cell_cnt = sum(
                1 for q in CAT_PLACEMENT_BANK if q["dimension"] == dim and q["tier"] == tier
            )
            assert cell_cnt >= 2, f"CAT bank cell ({dim}, {tier}) has only {cell_cnt} questions (<2)"

    pack = {
        "packId": "curriculum_v5_self_contained",
        "version": "5.0.0",
        "stages": STAGE_META,
        "stageZeroGuide": STAGE_ZERO_GUIDE,
        "placementBank": CAT_PLACEMENT_BANK,
        "lessons": compiled_lessons,
    }

    print("==================================================================")
    print("✅ IELTS Pilot V5 Self-Contained 5-Stage Curriculum Assertions PASSED!")
    print("------------------------------------------------------------------")
    print(f"📘 Stage 0 Guide Cards & Band Combos : 4 cards · {len(STAGE_ZERO_GUIDE['tianjiStrategies'])} target band strategies")
    print(f"🧭 Pure-Local CAT Placement Questions: {len(CAT_PLACEMENT_BANK):4d}  (4 dims × 4 CEFR tiers A2..C1)")
    print(f"🗺️  Guided Interactive Lessons        : {len(compiled_lessons):4d}  (Stages 1..5: 6 + 8 + 8 + 8 + 6)")
    print(f"   ├─ 💡 Interactive Teaching Slides : {total_slides:4d}")
    print(f"   ├─ 🧩 Syllable & Morpheme Drills  : {total_vocab_drills:4d}  ({linked_v4_vocab} linked directly to V4 corpus IDs)")
    print(f"   ├─ 🦴 SVO Annotated Micro-Readings: {len(compiled_lessons):4d}")
    print(f"   └─ 🪜 Scaffolded Practice Drills  : {total_scaffolded_drills:4d}")
    print("==================================================================")
    return pack


def main() -> None:
    pack = compile_and_validate()
    out_path = ROOT / "web" / "public" / "packs" / "curriculum_v5.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(pack, f, ensure_ascii=False, separators=(",", ":"))
    print(f"📦 Wrote {out_path.name}: {os.path.getsize(out_path)/1024:.1f} KB (minified)")


if __name__ == "__main__":
    main()
