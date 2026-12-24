#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V6 — Stage-Chunked 60-Lesson Curriculum, 538/179 Paraphrase Bank & 100 Long Sentences Builder.
Outputs into `web/public/packs/v6/`:
  - manifest.json         (~55KB fast-boot directory: 6 stages + 180h ledger + Stage 0 + 40 CAT + 60 lesson index)
  - stage_1.json .. stage_6.json (6 lazy-loaded stage lesson bundles, precached offline by Workbox)
  - paraphrase_bank.json  (320+ curated Reading 538 & Listening 179 English <-> English synonym pairs)
  - sentences_100.json    (100 Cambridge-isomorphic annotated long sentences with SVO & Dual-Mode chunks)
"""

import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from v6_data.manifest_data import (
    CAT_PLACEMENT_BANK_V6,
    STAGE_META_V6,
    STAGE_ZERO_GUIDE_V6,
    STUDY_HOURS_LEDGER_V6,
)
from v6_data.stage1_2 import LESSONS_STAGE_1_2_V6
from v6_data.stage3_4 import LESSONS_STAGE_3_4_V6
from v6_data.stage5_6 import LESSONS_STAGE_5_6_V6
from v6_data.special_banks import HUNDRED_SENTENCES_V6, PARAPHRASE_BANK_V6


def sha256_short(payload: object) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def load_existing_word_id_map() -> tuple[dict[str, dict], str, str]:
    word_map: dict[str, dict] = {}
    packs_dir = ROOT / "web" / "public" / "packs"
    starter_path = packs_dir / "starter_public.json"
    rvocab_path = packs_dir / "reading_vocab_core.json"
    starter_ver = ""
    rvocab_ver = ""

    if starter_path.exists():
        starter = json.loads(starter_path.read_text(encoding="utf-8"))
        starter_ver = starter.get("version", "")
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
        rvocab_ver = rvocab.get("version", "")
        for item in rvocab.get("items", []):
            w = item["word"].strip().lower()
            if w and w not in word_map:
                word_map[w] = {
                    "itemId": item["itemId"],
                    "phonetic": item.get("phonetic", ""),
                    "pos": item.get("pos", "n."),
                }
    assert starter_ver and rvocab_ver, (
        "Missing version in starter_public.json or reading_vocab_core.json — run build_starter_pack.py first!"
    )
    return word_map, starter_ver, rvocab_ver


def normalize_sentence_for_check(raw: str) -> str:
    return " ".join(raw.strip().rstrip(".?!").split()).lower()


def validate_drill(lid: str, d: dict) -> None:
    kind = d["kind"]
    allowed = {
        "dual_mode_sentence_builder",
        "paraphrase_reflex",
        "sentence_dictation",
        "multi_question_passage",
        "svo_spotter",
        "guided_listening_cloze",
        "tfng_guided",
        "causal_chain_builder",
        "speaking_short_shadow",
    }
    assert kind in allowed, f"{lid} unknown drill kind: {kind}"

    if kind == "dual_mode_sentence_builder":
        assert len(d["chunks"]) >= 4, f"{lid} dual_mode_sentence_builder <4 chunks"
        joined = " ".join(d["chunks"])
        assert normalize_sentence_for_check(joined) == normalize_sentence_for_check(d["fullSentence"]), (
            f"{lid} dual_mode_sentence_builder chunks mismatch:\n  {joined!r}\n  != {d['fullSentence']!r}"
        )
    elif kind == "paraphrase_reflex":
        assert len(d["pairs"]) == 4, f"{lid} paraphrase_reflex must have 4 pairs"
        stems = {p["stem"].strip().lower() for p in d["pairs"]}
        paras = {p["paraphrase"].strip().lower() for p in d["pairs"]}
        assert len(stems) == 4 and len(paras) == 4, f"{lid} duplicate stem/paraphrase in paraphrase_reflex"
    elif kind == "sentence_dictation":
        for i in range(len(d["expectedWords"])):
            assert f"[{i}]" in d["template"], f"{lid} sentence_dictation missing [{i}] in {d['template']!r}"
    elif kind == "multi_question_passage":
        assert len(d["paragraphs"]) >= 2, f"{lid} multi_question_passage <2 paragraphs"
        assert len(d["questions"]) >= 3, f"{lid} multi_question_passage <3 questions"
        for q in d["questions"]:
            assert 0 <= q["correctIndex"] < len(q["options"]), f"{lid} invalid multi_question_passage correctIndex"
    elif kind == "svo_spotter":
        for tidx in d["targetIndices"]:
            assert 0 <= tidx < len(d["tokens"]), f"{lid} svo_spotter index out of range"
    elif kind == "causal_chain_builder":
        for i, exp in enumerate(d["expectedSlots"]):
            assert f"[{i}]" in d["sentenceTemplate"], f"{lid} causal_chain_builder missing [{i}]"
            assert exp in d["wordBank"], f"{lid} causal_chain_builder {exp!r} missing from wordBank"
    elif kind == "tfng_guided":
        assert d["answer"] in {"TRUE", "FALSE", "NOT GIVEN"}, f"{lid} invalid tfng answer"


def compile_all_v6() -> tuple[dict, dict[str, dict], dict, dict]:
    word_id_map, starter_ver, rvocab_ver = load_existing_word_id_map()
    raw_lessons = LESSONS_STAGE_1_2_V6 + LESSONS_STAGE_3_4_V6 + LESSONS_STAGE_5_6_V6
    raw_lessons.sort(key=lambda x: x["order"])

    assert len(raw_lessons) == 60, f"Expected 60 V6 lessons, got {len(raw_lessons)}"

    expected_stage_counts = {
        "stage_1": 8,
        "stage_2": 12,
        "stage_3": 12,
        "stage_4": 8,
        "stage_5": 12,
        "stage_6": 8,
    }
    stage_buckets: dict[str, list[dict]] = {k: [] for k in expected_stage_counts}
    lesson_index: list[dict] = []
    seen_ids: set[str] = set()

    total_slides = 0
    total_vocab = 0
    total_drills = 0
    drill_type_counts: dict[str, int] = {}

    for expected_order, raw in enumerate(raw_lessons, start=1):
        lid = raw["lessonId"]
        sid = raw["stageId"]
        assert raw["order"] == expected_order, f"Order mismatch at {lid}: {raw['order']} != {expected_order}"
        assert lid not in seen_ids, f"Duplicate lessonId: {lid}"
        seen_ids.add(lid)
        assert sid in stage_buckets, f"Invalid stageId {sid} in {lid}"

        slides = raw.get("slides", [])
        assert len(slides) >= 2, f"{lid} has <2 slides"
        for s in slides:
            if s.get("visualExample"):
                for h in s["visualExample"].get("highlights", []):
                    assert h["role"] in {"subject", "verb", "object", "modifier", "signal"}
            if s.get("quickCheck"):
                qc = s["quickCheck"]
                assert 0 <= qc["correctIndex"] < len(qc["options"])
        total_slides += len(slides)

        raw_vocabs = raw.get("vocabWords", [])
        assert len(raw_vocabs) >= 6, f"{lid} has <6 vocabWords"
        vocab_drills = []
        for v_idx, v in enumerate(raw_vocabs, start=1):
            w = v["word"].strip()
            assert " " not in w, f"{lid} vocab word has space: {w!r}"
            joined_syl = "".join(v["syllables"]).lower()
            clean_w = w.lower().replace("-", "").replace("'", "")
            assert joined_syl == clean_w, f"{lid} syllable mismatch for {w!r}: {v['syllables']}"
            matched = word_id_map.get(w.lower())
            item_id = matched["itemId"] if matched else f"v6:vocab:{lid}:{v_idx:02d}"
            vocab_drills.append({
                "itemId": item_id,
                "word": w,
                "syllables": v["syllables"],
                "morphemeTip": v.get("morphemeTip", ""),
                "phonetic": v.get("phonetic") or (matched["phonetic"] if matched else ""),
                "pos": v.get("pos") or (matched["pos"] if matched else "n."),
                "zh": v["zh"],
            })
        total_vocab += len(vocab_drills)

        mr = raw["microReading"]
        segs = mr["segments"]
        roles_present = {seg["grammarRole"] for seg in segs}
        assert "subject" in roles_present and "verb" in roles_present and "modifier" in roles_present, (
            f"{lid} microReading missing core roles: {roles_present}"
        )
        assert sum(1 for seg in segs if seg.get("isTargetVocab")) >= 3, f"{lid} <3 target vocab in microReading"

        drills = raw["scaffoldedDrills"]
        assert len(drills) >= 5, f"{lid} has fewer than 5 drills ({len(drills)})"
        for d in drills:
            validate_drill(lid, d)
            drill_type_counts[d["kind"]] = drill_type_counts.get(d["kind"], 0) + 1
        total_drills += len(drills)

        est_mins = raw.get("estimatedMinutes", 30)
        prac_mins = raw.get("practiceMinutes", 90)
        star3_hw = raw.get("star3Homework", "完成本课关联专项词库或真题靶场训练任务")
        jump_mod = raw.get("arenaJumpModule")

        compiled = {
            "lessonId": lid,
            "stageId": sid,
            "order": raw["order"],
            "skillTag": raw.get("skillTag", "grammar_vocab"),
            "title": raw["title"],
            "subtitle": raw["subtitle"],
            "estimatedMinutes": est_mins,
            "practiceMinutes": prac_mins,
            "star3Homework": star3_hw,
            "arenaJumpModule": jump_mod,
            "slides": slides,
            "vocabDrills": vocab_drills,
            "microReading": mr,
            "scaffoldedDrills": drills,
            "optionalSearchKeywords": raw.get("optionalSearchKeywords", []),
        }
        stage_buckets[sid].append(compiled)

        lesson_index.append({
            "lessonId": lid,
            "stageId": sid,
            "order": raw["order"],
            "skillTag": compiled["skillTag"],
            "title": compiled["title"],
            "subtitle": compiled["subtitle"],
            "estimatedMinutes": est_mins,
            "practiceMinutes": prac_mins,
            "vocabCount": len(vocab_drills),
            "drillCount": len(drills),
            "slideHeadlines": [s["headline"] for s in slides],
            "vocabPreview": ["·".join(v["syllables"]) for v in vocab_drills],
            "microReadingTitle": mr["title"],
            "star3Homework": star3_hw,
            "arenaJumpModule": jump_mod,
        })

    for sid, exp_cnt in expected_stage_counts.items():
        assert len(stage_buckets[sid]) == exp_cnt, f"{sid} has {len(stage_buckets[sid])} != {exp_cnt}"

    # Validate Paraphrase Bank (Reading 538 + Listening 179 core pairs)
    para_units = PARAPHRASE_BANK_V6["units"]
    assert len(para_units) >= 12, f"Expected >=12 paraphrase units, got {len(para_units)}"
    total_para_pairs = sum(len(u["pairs"]) for u in para_units)
    assert total_para_pairs >= 300, f"Expected >=300 paraphrase pairs, got {total_para_pairs}"

    # Validate 100 Long Sentences Bank
    assert len(HUNDRED_SENTENCES_V6) == 100, f"Expected 100 sentences, got {len(HUNDRED_SENTENCES_V6)}"
    for idx, sent in enumerate(HUNDRED_SENTENCES_V6, start=1):
        assert sent["sentenceId"] == f"S{idx:03d}"
        assert " ".join(s["text"] for s in sent["segments"]) == sent["fullSentence"], (
            f"{sent['sentenceId']} segments join mismatch"
        )
        assert normalize_sentence_for_check(" ".join(sent["chunks"])) == normalize_sentence_for_check(
            sent["fullSentence"]
        ), f"{sent['sentenceId']} chunks join mismatch"
        assert 4 <= len(sent["chunks"]) <= 9

    valid_ids_set = {x["lessonId"] for x in lesson_index}
    for q in CAT_PLACEMENT_BANK_V6:
        assert q["diagnosticTag"] in valid_ids_set, (
            f"CAT diagnosticTag {q['diagnosticTag']} not in 60 V6 lessonIds"
        )

    stage_packs: dict[str, dict] = {}
    for sid, lessons in stage_buckets.items():
        sp_payload = {
            "packId": f"curriculum_v6_{sid}",
            "stageId": sid,
            "lessons": lessons,
        }
        sp_payload["version"] = f"7.0.0-{sha256_short(sp_payload)}"
        stage_packs[sid] = sp_payload

    paraphrase_pack: dict = {
        "packId": "paraphrase_538_179_v6",
        "totalPairs": total_para_pairs,
        "units": para_units,
    }
    paraphrase_pack["version"] = f"7.0.0-{sha256_short(paraphrase_pack)}"

    sentences_pack: dict = {
        "packId": "hundred_long_sentences_v6",
        "sentences": HUNDRED_SENTENCES_V6,
    }
    sentences_pack["version"] = f"7.0.0-{sha256_short(sentences_pack)}"

    content_versions = {
        "starter_public": starter_ver,
        "reading_vocab_core": rvocab_ver,
        "stage_1": stage_packs["stage_1"]["version"],
        "stage_2": stage_packs["stage_2"]["version"],
        "stage_3": stage_packs["stage_3"]["version"],
        "stage_4": stage_packs["stage_4"]["version"],
        "stage_5": stage_packs["stage_5"]["version"],
        "stage_6": stage_packs["stage_6"]["version"],
        "paraphrase_bank": paraphrase_pack["version"],
        "sentences_100": sentences_pack["version"],
    }

    manifest: dict = {
        "packId": "curriculum_v6_manifest",
        "contentVersions": content_versions,
        "studyHoursLedger": STUDY_HOURS_LEDGER_V6,
        "stages": STAGE_META_V6,
        "stageZeroGuide": STAGE_ZERO_GUIDE_V6,
        "placementBank": CAT_PLACEMENT_BANK_V6,
        "lessonIndex": lesson_index,
        "specialBanksMeta": {
            "paraphraseTotalPairs": total_para_pairs,
            "paraphraseUnitCount": len(para_units),
            "hundredSentencesCount": len(HUNDRED_SENTENCES_V6),
        },
    }
    manifest["version"] = f"7.0.0-{sha256_short(manifest)}"

    print("=========================================================================")
    print("✅ IELTS Pilot V6 (8-Open-Source Fusion · 180-Hour System) Assertions PASSED!")
    print("-------------------------------------------------------------------------")
    print(f"🗺️  6-Stage Full-Coverage Lessons      : {len(lesson_index):4d}  (8 + 12 + 12 + 8 + 12 + 8)")
    print(f"   ├─ 💡 Interactive Teaching Slides   : {total_slides:4d}")
    print(f"   ├─ 🧩 Syllable & Morpheme Vocab     : {total_vocab:4d}")
    print(f"   ├─ 🦴 Annotated Micro-Readings      : {len(lesson_index):4d}")
    print(f"   └─ 🪜 High-Density Progressive Drills: {total_drills:4d}  (avg {total_drills/len(lesson_index):.1f}/lesson)")
    for dk, dcnt in sorted(drill_type_counts.items()):
        print(f"        • {dk:28s}: {dcnt:4d}")
    print(f"⚡ Reading 538 & Listening 179 Pairs  : {total_para_pairs:4d}  ({len(para_units)} units)")
    print(f"🦴 Cambridge 100 Long Sentences       : {len(HUNDRED_SENTENCES_V6):4d}  (SVO + Dual-Mode Chunks)")
    print(f"🧭 Pure-Local CAT Placement Questions : {len(CAT_PLACEMENT_BANK_V6):4d}")
    print("=========================================================================")

    return manifest, stage_packs, paraphrase_pack, sentences_pack


def main() -> None:
    manifest, stage_packs, paraphrase_pack, sentences_pack = compile_all_v6()
    out_dir = ROOT / "web" / "public" / "packs" / "v6"
    out_dir.mkdir(parents=True, exist_ok=True)

    def write_minified(path: Path, data: object) -> None:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        print(f"📦 Wrote v6/{path.name:22s}: {os.path.getsize(path)/1024:6.1f} KB")

    write_minified(out_dir / "manifest.json", manifest)
    for sid, sp in stage_packs.items():
        write_minified(out_dir / f"{sid}.json", sp)
    write_minified(out_dir / "paraphrase_bank.json", paraphrase_pack)
    write_minified(out_dir / "sentences_100.json", sentences_pack)

    # Remove obsolete monolithic V5 pack so PWA precache stays lean
    legacy_v5 = ROOT / "web" / "public" / "packs" / "curriculum_v5.json"
    if legacy_v5.exists():
        legacy_v5.unlink()
        print("🧹 Removed obsolete packs/curriculum_v5.json")

    # Run A2 content linter (strictly enforce all M0+M1 anti-leak & option-balance rules!)
    lint_cmd = [
        sys.executable,
        str(ROOT / "scripts" / "lint_content.py"),
        "--only-rules",
        "L-LEN,L-LEN2,L-POS,L-PAREN,L-CHUNK,L-LEAK,L-HINT,L-STAGE,L-ANS",
        "--max-hits",
        "5",
    ]
    res = subprocess.run(lint_cmd, cwd=str(ROOT))
    if res.returncode != 0:
        sys.exit(res.returncode)


if __name__ == "__main__":
    main()
