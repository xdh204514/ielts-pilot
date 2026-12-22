#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V3.2 — Starter Public Corpus Builder & Hard-Metric Verifier.
Compiles scripts/corpus_data/* into web/public/packs/starter_public.json,
computes stable itemIds & contentHashes, programmatically verifies reading anchor token indices,
and enforces strict V3.2 P0 acceptance assertions:
  - Listening >= 300 items (with Micro-Context Cloze >= 60 items)
  - Reading TFNG >= 30 academic micro-passages
  - Writing >= 12 Task 1 & Task 2 sets
  - Speaking >= 6 Part 2 + Part 3 universal story frameworks
"""

import hashlib
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from corpus_data.listening_data import CORE_WORD_TUPLES, MICRO_CONTEXT_TUPLES
from corpus_data.reading_data import READING_PASSAGES
from corpus_data.writing_data import WRITING_PROMPTS
from corpus_data.speaking_data import SPEAKING_FRAMEWORKS


def sha256_short(payload: object) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def find_anchor_indices(passage_tokens: list, anchor_phrase: str) -> list:
    anchor_tokens = anchor_phrase.strip().split()
    n = len(passage_tokens)
    m = len(anchor_tokens)

    def clean(tok: str) -> str:
        return tok.strip(".,;:?!\"'()[]{}").lower()

    cleaned_passage = [clean(t) for t in passage_tokens]
    cleaned_anchor = [clean(t) for t in anchor_tokens]

    for start in range(0, n - m + 1):
        if cleaned_passage[start : start + m] == cleaned_anchor:
            return list(range(start, start + m))
    raise ValueError(f"Anchor phrase not found verbatim in passage tokens: {anchor_phrase!r}")


def build_pack() -> dict:
    # 1. Build Listening Items
    listening_items = []
    idx = 1

    for word, answers, pos, phonetic, zh, ctx_before, ctx_after, word_limit, tags in MICRO_CONTEXT_TUPLES:
        item_id = f"starter:listen:{idx:04d}"
        idx += 1
        entry = {
            "itemId": item_id,
            "module": "listening",
            "word": word,
            "answers": answers,
            "pos": pos,
            "phonetic": phonetic,
            "zh": zh,
            "contextBefore": ctx_before.strip(),
            "contextAfter": ctx_after.strip(),
            "wordLimit": word_limit,
            "speakText": f"{ctx_before.strip()} {answers[0].replace('(a) ', 'a ').replace('(the) ', 'the ')} {ctx_after.strip()}".strip(),
            "tags": sorted(list(set(tags))),
        }
        entry["contentHash"] = sha256_short(entry)
        listening_items.append(entry)

    for word, answers, pos, phonetic, zh, tags in CORE_WORD_TUPLES:
        item_id = f"starter:listen:{idx:04d}"
        idx += 1
        clean_speak = answers[0].replace("(a) ", "a ").replace("(the) ", "the ")
        entry = {
            "itemId": item_id,
            "module": "listening",
            "word": word,
            "answers": answers,
            "pos": pos,
            "phonetic": phonetic,
            "zh": zh,
            "contextBefore": "",
            "contextAfter": "",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "speakText": clean_speak,
            "tags": sorted(list(set(tags))),
        }
        entry["contentHash"] = sha256_short(entry)
        listening_items.append(entry)

    # 2. Build Reading TFNG Items
    reading_items = []
    for r_idx, raw in enumerate(READING_PASSAGES, start=1):
        tokens = [tok for tok in raw["passage"].strip().split(" ") if tok]
        assert all(not t.startswith(" ") for t in tokens), f"Leading space in token at reading #{r_idx}"
        assert 60 <= len(tokens) <= 95, f"Reading passage #{r_idx} length {len(tokens)} outside 60~95 target range"
        anchor_indices = find_anchor_indices(tokens, raw["anchor_phrase"])
        assert len(anchor_indices) >= 3, f"Anchor indices too short in reading #{r_idx}"
        assert raw["answer"] in ("TRUE", "FALSE", "NOT GIVEN"), f"Invalid TFNG answer in #{r_idx}"

        entry = {
            "itemId": f"starter:read:{r_idx:04d}",
            "module": "reading",
            "topic": raw["topic"],
            "tokens": tokens,
            "anchorTokenIndices": anchor_indices,
            "statement": raw["statement"].strip(),
            "answer": raw["answer"],
            "trapType": raw["trap_type"],
            "explanation": raw["explanation"],
            "paraphrases": raw["paraphrases"],
            "tags": ["reading_tfng", raw["trap_type"]],
        }
        entry["contentHash"] = sha256_short(entry)
        reading_items.append(entry)

    # 3. Build Writing Prompts (Task 1 & Task 2)
    writing_items = []
    for w_idx, raw in enumerate(WRITING_PROMPTS, start=1):
        assert raw["task_type"] in ("task1", "task2")
        assert len(raw["collocations"]) >= 4
        entry = {
            "itemId": f"starter:write:{w_idx:04d}",
            "module": "writing",
            "taskType": raw["task_type"],
            "title": raw["title"],
            "topicTag": raw["topic_tag"],
            "prompt": raw["prompt"],
            "visualKind": raw["visual_kind"],
            "visualData": raw["visual_data"],
            "trTrapAlert": raw["tr_trap_alert"],
            "scaffold": raw["scaffold"],
            "collocations": raw["collocations"],
            "tags": ["writing", raw["task_type"], raw["topic_tag"]],
        }
        entry["contentHash"] = sha256_short(entry)
        writing_items.append(entry)

    # 4. Build Speaking Part 2 + Part 3 Universal Story Frameworks
    speaking_items = []
    for s_idx, raw in enumerate(SPEAKING_FRAMEWORKS, start=1):
        assert len(raw["part3_questions"]) >= 2, f"Speaking #{s_idx} must have >=2 Part 3 follow-ups"
        entry = {
            "itemId": f"starter:speak:{s_idx:04d}",
            "module": "speaking",
            "title": raw["title"],
            "linkedThemes": raw["linked_themes"],
            "cueCard": raw["cue_card"],
            "bullets": raw["bullets"],
            "sampleKeywords": raw["sample_keywords"],
            "hiddenStoryNotes": raw["hidden_story_notes"],
            "part3Questions": raw["part3_questions"],
            "collocations": raw["collocations"],
            "tags": ["speaking", "part2_part3_chain"],
        }
        entry["contentHash"] = sha256_short(entry)
        speaking_items.append(entry)

    pack = {
        "packId": "starter_public_v3_2",
        "packName": "IELTS Pilot 公版四科全闭环核心语料包 v3.2",
        "version": "3.2.0",
        "license": "CC0 / Original Exam-Isomorphic Public Starter Pack (Zero Copyright Infringement)",
        "generatedBy": "scripts/build_starter_pack.py",
        "stats": {
            "listeningTotal": len(listening_items),
            "listeningMicroContext": sum(1 for x in listening_items if x["contextBefore"] or x["contextAfter"]),
            "readingTfngTotal": len(reading_items),
            "writingTotal": len(writing_items),
            "speakingTotal": len(speaking_items),
        },
        "listening": listening_items,
        "reading": reading_items,
        "writing": writing_items,
        "speaking": speaking_items,
    }
    return pack


def run_hard_assertions(pack: dict) -> None:
    listening = pack["listening"]
    reading = pack["reading"]
    writing = pack["writing"]
    speaking = pack["speaking"]

    micro_ctx = [x for x in listening if x["contextBefore"] or x["contextAfter"]]
    all_ids = [x["itemId"] for group in (listening, reading, writing, speaking) for x in group]
    assert len(all_ids) == len(set(all_ids)), "Duplicate itemId detected!"
    unique_listen_words = {x["word"].strip().lower() for x in listening}
    assert len(unique_listen_words) == len(listening), "Duplicate listening word detected!"

    # Enforce hard V3.2 P0 acceptance counts
    assert len(listening) >= 300, f"FAIL: Listening count {len(listening)} < 300"
    assert len(micro_ctx) >= 60, f"FAIL: Listening micro-context count {len(micro_ctx)} < 60"
    assert len(reading) >= 30, f"FAIL: Reading TFNG count {len(reading)} < 30"
    assert len(writing) >= 12, f"FAIL: Writing count {len(writing)} < 12"
    assert len(speaking) >= 6, f"FAIL: Speaking count {len(speaking)} < 6"

    # Additional pedagogical assertions
    tfng_dist = {k: sum(1 for r in reading if r["answer"] == k) for k in ("TRUE", "FALSE", "NOT GIVEN")}
    assert all(v >= 10 for v in tfng_dist.values()), f"Unbalanced TFNG distribution: {tfng_dist}"
    t1_count = sum(1 for w in writing if w["taskType"] == "task1")
    t2_count = sum(1 for w in writing if w["taskType"] == "task2")
    assert t1_count >= 6 and t2_count >= 6, f"Task 1 ({t1_count}) and Task 2 ({t2_count}) must each be >= 6"

    optional_bracket_count = sum(1 for x in listening if any("(" in a and ")" in a for a in x["answers"]))
    dual_spelling_count = sum(1 for x in listening if len(x["answers"]) >= 2)
    assert optional_bracket_count >= 6, "Must include Cambridge optional bracket items"
    assert dual_spelling_count >= 20, "Must include UK/US dual spelling items"

    print("============================================================")
    print("✅ IELTS Pilot V3.2 Starter Corpus Hard Assertions PASSED!")
    print("------------------------------------------------------------")
    print(f"🎧 Listening Total         : {len(listening):4d}  (Required >= 300)")
    print(f"   ├─ Micro-Context Cloze  : {len(micro_ctx):4d}  (Required >=  60)")
    print(f"   ├─ UK/US Multi-Answers  : {dual_spelling_count:4d}")
    print(f"   └─ Optional Brackets    : {optional_bracket_count:4d}")
    print(f"📖 Reading TFNG Passages   : {len(reading):4d}  (Required >=  30) -> {tfng_dist}")
    print(f"✍️  Writing Task 1 + Task 2 : {len(writing):4d}  (Required >=  12) -> Task1={t1_count}, Task2={t2_count}")
    print(f"🎙️  Speaking Part 2+3 Sets  : {len(speaking):4d}  (Required >=   6)")
    print("============================================================")


def main() -> None:
    pack = build_pack()
    run_hard_assertions(pack)
    out_path = ROOT / "web" / "public" / "packs" / "starter_public.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(pack, f, ensure_ascii=False, indent=2)
    size_kb = os.path.getsize(out_path) / 1024.0
    print(f"📦 Wrote verified starter pack to: {out_path} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
