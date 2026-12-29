#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V7.1 — Open-Resource 3-Tier Corpus Builder & Verifier.

Replaces legacy lexical_pool.json / Ch.01~Ch.15 with 100% license-clean, §9.1-reviewed datasets:
  1. web/public/packs/starter_public.json
     - Tier 1 Listening Spelling Core: 10 Examiner-approved scenarios x 11 spelling rules (100% matrix coverage)
     - Tier 3 Writing & Speaking Collocations: 304 self_generated collocations across 8 original IELTS writing domains
     - Academic Reading TFNG: 32 self_generated passages
     - Writing Exam Desk: 14 Task 1 & Task 2 prompts
     - Speaking Chain Studio: 32 Part 1 / Part 2+3 sets
  2. web/public/packs/reading_vocab_core.json
     - Tier 2 Academic & Core Reading Vocabulary: NGSL 1.01 + NAWL 1.0 (CC BY-SA 4.0) + CEFR-J 1.5 +
       ipa-dict en_UK (MIT) + ECDICT freq/POS metadata (MIT) + §9.1-reviewed self_generated definitions.
     - `ieltsFocus`: true iff word is in NAWL AND appears in this project's own reading texts.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from corpus_data.collocations_data import (
    COLLOCATIONS_SOURCE_META,
    WRITING_COLLOCATION_DOMAINS,
    build_collocation_bilingual_example,
)
from corpus_data.reading_data import READING_PASSAGES
from corpus_data.speaking_data import SPEAKING_FRAMEWORKS
from corpus_data.writing_data import WRITING_PROMPTS

BUILD_DIR = ROOT / "scripts" / "resources" / "build"

SELF_GEN_SOURCE = {
    "origin": "self_generated",
    "license": "CC-BY-SA-4.0",
    "attribution": "IELTS Pilot Project (self_generated)",
}

# Unified V8 TopicTag enum (9 core topics shared across listening, collocations, writing, speaking)
V8_TOPIC_TAGS = (
    "environment",
    "education",
    "technology",
    "health",
    "work_economy",
    "city_housing",
    "transport_travel",
    "society_culture",
    "data_process",
)

LISTEN_SCENE_TO_TOPIC: dict[str, str] = {
    "scene_accommodation": "city_housing",
    "scene_travel_transport": "transport_travel",
    "scene_leisure_community": "society_culture",
    "scene_employment": "work_economy",
    "scene_campus_research": "education",
    "scene_health_psychology": "health",
    "scene_environment_wildlife": "environment",
    "scene_history_architecture": "society_culture",
    "scene_science_technology": "technology",
    "scene_business_economics": "work_economy",
}

COLLOC_DOMAIN_TO_TOPIC: dict[str, str] = {
    "wcolloc_d01": "data_process",
    "wcolloc_d02": "city_housing",
    "wcolloc_d03": "environment",
    "wcolloc_d04": "education",
    "wcolloc_d05": "technology",
    "wcolloc_d06": "work_economy",
    "wcolloc_d07": "health",
    "wcolloc_d08": "society_culture",
}

WRITING_ARCHETYPE_TO_TOPIC: dict[str, str] = {
    "transport_trends": "transport_travel",
    "energy_comparison": "environment",
    "household_spending": "work_economy",
    "education_digital": "education",
    "media_demographics": "technology",
    "process_diagram": "data_process",
    "map_redevelopment": "city_housing",
    "government_spending": "work_economy",
    "work_technology": "work_economy",
    "higher_education": "education",
    "environment_policy": "environment",
    "urban_heritage": "city_housing",
    "crime_justice": "society_culture",
    "media_algorithms": "technology",
}


def infer_speaking_topic_tag(raw: dict) -> str:
    text = " ".join([
        str(raw.get("title", "")),
        " ".join(raw.get("linked_themes", [])),
        str(raw.get("cue_card", "")),
    ])
    if any(k in text for k in ("环保", "湿地", "天气", "季节", "自然", "园艺", "公园", "绿地", "郊外", "山脊")):
        return "environment"
    if any(k in text for k in ("通勤", "公共交通", "地铁", "高铁", "火车", "旅行", "古镇", "出行", "旅途")):
        return "transport_travel"
    if any(k in text for k in ("工作", "职业", "匠人", "学业", "购物", "省钱")):
        return "work_economy"
    if any(k in text for k in ("图书馆", "阅读", "书籍", "学习")):
        return "education"
    if any(k in text for k in ("平板", "断网", "屏幕", "电子", "数码")):
        return "technology"
    if any(k in text for k in ("锻炼", "健身", "睡眠", "熬夜", "游泳", "健康", "作息", "早起", "烹饪", "美食", "咖啡")):
        return "health"
    if any(k in text for k in ("房屋", "街区", "家乡", "城市", "邻里", "社区")):
        return "city_housing"
    return "society_culture"


def sha256_short(payload: object) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def slug_word(w: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", w.strip().lower()).strip("_") or "item"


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


def build_all() -> tuple[dict, dict, dict]:
    listen_data = json.loads((BUILD_DIR / "listening_lexicon_approved.json").read_text(encoding="utf-8"))
    reading_approved = json.loads((BUILD_DIR / "reading_lexicon_approved.json").read_text(encoding="utf-8"))
    exam_tags_map_path = BUILD_DIR / "v9_exam_tags_map.json"
    vocab_exam_tags_map: dict[str, list[str]] = (
        json.loads(exam_tags_map_path.read_text(encoding="utf-8")).get("vocabExamTags", {})
        if exam_tags_map_path.exists()
        else {}
    )

    # ==================== 1. Tier 1: Listening Spelling Core (§9.6 Scenario x 11-Rule Matrix) ====================
    listening_items = []
    listen_chapters_meta = []
    seen_item_ids: set[str] = set()

    for sc in listen_data["scenes"]:
        sid = sc["sceneId"]
        title = f"{sc['titleZh']}（{' / '.join(sc['ieltsParts'])}）"
        sub = sc["subtitleZh"]
        scene_items = sc["items"]
        scene_topic = LISTEN_SCENE_TO_TOPIC[sid]

        listen_chapters_meta.append({
            "chapterId": sid,
            "tier": "listening_spell",
            "title": title,
            "subtitle": sub,
            "topicTag": scene_topic,
            "itemCount": len(scene_items),
        })

        for idx_in_scene, raw in enumerate(scene_items, start=1):
            base_id = f"lex:listen:{sid}:{slug_word(raw['word'])}"
            item_id = base_id if base_id not in seen_item_ids else f"{base_id}_{idx_in_scene:02d}"
            seen_item_ids.add(item_id)

            tags = sorted(set(list(raw.get("rules", [])) + [sid] + (["context_cloze"] if (raw.get("contextBefore") or raw.get("contextAfter")) else [])))
            entry = {
                "itemId": item_id,
                "module": "listening",
                "chapterId": sid,
                "chapterTitle": title,
                "topicTag": scene_topic,
                "word": raw["word"],
                "answers": raw["answers"],
                "pos": raw["pos"],
                "phonetic": raw.get("phonetic", ""),
                "zh": raw["zh"],
                "contextBefore": raw.get("contextBefore", ""),
                "contextAfter": raw.get("contextAfter", ""),
                "wordLimit": raw.get("wordLimit", "NO MORE THAN TWO WORDS"),
                "speakText": raw.get("speakText", raw["answers"][0]),
                "rules": raw.get("rules", []),
                "tags": tags,
                "source": raw["source"],
            }
            entry["contentHash"] = sha256_short(entry)
            listening_items.append(entry)

    # ==================== 2. Tier 2: Academic & Core Reading Vocabulary (V8 Reordered: NGSL A2/B1 -> NGSL B2 -> NAWL) ====================
    # ADR-05: Adult rehab path puts NGSL A2 (739) + B1 (857) = 1,596 words FIRST (Unit 01..15),
    # followed by Core tier NGSL B2 (400) + NAWL Focus (522) = 922 words (Unit 16..24),
    # and Mastery tier NAWL Extended (435) (Unit 25..28). Zero-token lossless reorder.
    buckets = [
        ("ngsl_a2", "rehab", "基础核心词（NGSL · A2）", "NGSL 通用高频 A2 词表，支持 30 秒快筛唤醒沉睡词汇",
         [x for x in reading_approved if x["wordlist"] != "nawl_1.0" and x["cefr"] == "A2"]),
        ("ngsl_b1", "rehab", "日常进阶词（NGSL · B1）", "NGSL 通用高频 B1 词表，打通 1,500→3,000 词日常与职场阅读底座",
         [x for x in reading_approved if x["wordlist"] != "nawl_1.0" and x["cefr"] == "B1"]),
        ("ngsl_b2", "core", "通用高阶桥梁词（NGSL · B2+）", "NGSL 通用 B2+ 进阶阅读词，衔接通用英语与高阶学术语篇",
         [x for x in reading_approved if x["wordlist"] != "nawl_1.0" and x["cefr"] not in ("A1", "A2", "B1")]),
        ("nawl_focus", "core", "学术阅读核心词（NAWL · 高频复现）", "NAWL 学术词表中在课内阅读文本高频复现的核心认知词",
         [x for x in reading_approved if x["ieltsFocus"]]),
        ("nawl_ext", "mastery", "高阶学术拓展词（NAWL · 原版进阶）", "NAWL 学术词表扩展高频词，支撑高阶学术与原版长文自由阅读",
         [x for x in reading_approved if not x["ieltsFocus"] and x["wordlist"] == "nawl_1.0"]),
    ]

    reading_vocab_items = []
    reading_units_meta = []
    unit_size = 110
    unit_seq = 1

    for b_key, ladder_tier, b_title, b_sub, rows in buckets:
        if not rows:
            continue
        n_chunks = (len(rows) + unit_size - 1) // unit_size
        for c_i in range(n_chunks):
            chunk = rows[c_i * unit_size : (c_i + 1) * unit_size]
            uid = f"rv_{b_key}_{c_i + 1:02d}"
            u_title = f"Unit {unit_seq:02d} · {b_title}" + (f" ({c_i + 1}/{n_chunks})" if n_chunks > 1 else "")
            unit_ielts_cnt = 0
            unit_cet4_cnt = 0
            unit_cet6_cnt = 0
            for row in chunk:
                word_key = row["word"].strip().lower()
                if word_key in vocab_exam_tags_map:
                    canonical_exam_tags = [
                        t for t in ("ielts", "cet4", "cet6") if t in vocab_exam_tags_map[word_key]
                    ]
                else:
                    raw_tags = set(row.get("examTags") or [])
                    is_c4_fb = "cet4" in raw_tags
                    is_c6_fb = is_c4_fb or ("cet6" in raw_tags)
                    is_ie_fb = bool("ielts" in raw_tags or row.get("ieltsFocus"))
                    canonical_exam_tags = [
                        t
                        for t, ok in (("ielts", is_ie_fb), ("cet4", is_c4_fb), ("cet6", is_c6_fb))
                        if ok
                    ]
                exam_tags_set = set(canonical_exam_tags)
                is_ielts_core = "ielts" in exam_tags_set
                is_cet4_core = "cet4" in exam_tags_set
                is_cet6_core = "cet6" in exam_tags_set
                if is_ielts_core:
                    unit_ielts_cnt += 1
                if is_cet4_core:
                    unit_cet4_cnt += 1
                if is_cet6_core:
                    unit_cet6_cnt += 1
                v_entry = {
                    "itemId": f"lex:read:{slug_word(row['word'])}",
                    "tier": "reading_vocab",
                    "ladderTier": ladder_tier,
                    "chapterId": uid,
                    "chapterTitle": u_title,
                    "word": row["word"],
                    "phonetic": row.get("phonetic", ""),
                    "pos": row["pos"],
                    "zh": row["zh"],
                    "cefr": row["cefr"],
                    "exampleEn": row.get("exampleEn", ""),
                    "exampleZh": row.get("exampleZh", ""),
                    "examTags": canonical_exam_tags,
                    "ieltsFocus": bool(row.get("ieltsFocus")),
                    "ieltsCore": is_ielts_core,
                    "cet4Core": is_cet4_core,
                    "cet6Core": is_cet6_core,
                    "source": row["source"],
                }
                reading_vocab_items.append(v_entry)
            reading_units_meta.append({
                "chapterId": uid,
                "tier": "reading_vocab",
                "ladderTier": ladder_tier,
                "title": u_title,
                "subtitle": b_sub,
                "itemCount": len(chunk),
                "ieltsCoreCount": unit_ielts_cnt,
                "cet4CoreCount": unit_cet4_cnt,
                "cet6CoreCount": unit_cet6_cnt,
            })
            unit_seq += 1

    # ==================== 3. Tier 3: Writing & Speaking Collocations ====================
    collocation_items = []
    collocation_themes_meta = []
    col_idx = 1
    for theme_id, theme_title, pairs in WRITING_COLLOCATION_DOMAINS:
        col_topic = COLLOC_DOMAIN_TO_TOPIC[theme_id]
        exam_scope = "ielts" if theme_id == "wcolloc_d01" else "general"
        collocation_themes_meta.append({
            "chapterId": theme_id,
            "tier": "collocation",
            "title": theme_title,
            "subtitle": "图表趋势与流程表达高频搭配（雅思 Task 1 专项）"
            if theme_id == "wcolloc_d01"
            else "书面与正式口语高频地道搭配",
            "topicTag": col_topic,
            "examScope": exam_scope,
            "itemCount": len(pairs),
        })
        for p_idx, (phrase, zh) in enumerate(pairs):
            ex = build_collocation_bilingual_example(theme_id, p_idx, phrase, zh)
            c_entry = {
                "itemId": f"lex:colloc:{col_idx:04d}",
                "tier": "collocation",
                "chapterId": theme_id,
                "chapterTitle": theme_title,
                "topicTag": col_topic,
                "examScope": exam_scope,
                "phrase": phrase.strip(),
                "zh": zh.strip(),
                "exampleEn": ex["exampleEn"],
                "exampleZh": ex["exampleZh"],
                "clozeSentence": ex["clozeSentence"],
                "source": dict(COLLOCATIONS_SOURCE_META),
            }
            collocation_items.append(c_entry)
            col_idx += 1

    # ==================== 4. Academic Reading TFNG Passages ====================
    reading_items = []
    for r_idx, raw in enumerate(READING_PASSAGES, start=1):
        tokens = [tok for tok in raw["passage"].strip().split(" ") if tok]
        assert 60 <= len(tokens) <= 95, f"Reading passage #{r_idx} length {len(tokens)} outside 60~95"
        anchor_indices = find_anchor_indices(tokens, raw["anchor_phrase"])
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
            "source": dict(SELF_GEN_SOURCE),
        }
        entry["contentHash"] = sha256_short(entry)
        reading_items.append(entry)

    # ==================== 5. Writing Prompts & Speaking Frameworks ====================
    model_para_path = BUILD_DIR / "writing_model_paragraphs.json"
    model_para_map = (
        json.loads(model_para_path.read_text(encoding="utf-8"))
        if model_para_path.exists()
        else {}
    )

    writing_items = []
    for w_idx, raw in enumerate(WRITING_PROMPTS, start=1):
        item_id = f"starter:write:{w_idx:04d}"
        arch_tag = raw["topic_tag"]
        unified_topic = WRITING_ARCHETYPE_TO_TOPIC[arch_tag]
        entry = {
            "itemId": item_id,
            "module": "writing",
            "taskType": raw["task_type"],
            "title": raw["title"],
            "archetypeTag": arch_tag,
            "topicTag": unified_topic,
            "prompt": raw["prompt"],
            "visualKind": raw["visual_kind"],
            "visualData": raw["visual_data"],
            "trTrapAlert": raw["tr_trap_alert"],
            "scaffold": raw["scaffold"],
            "collocations": raw["collocations"],
            "modelParagraphs": model_para_map.get(item_id, []),
            "tags": ["writing", raw["task_type"], unified_topic, arch_tag],
            "source": dict(SELF_GEN_SOURCE),
        }
        entry["contentHash"] = sha256_short(entry)
        writing_items.append(entry)

    speaking_items = []
    for s_idx, raw in enumerate(SPEAKING_FRAMEWORKS, start=1):
        part_kind = raw.get("part", "part2_3")
        cat_kind = raw.get("category", "")
        sp_topic = infer_speaking_topic_tag(raw)
        entry = {
            "itemId": f"starter:speak:{s_idx:04d}",
            "module": "speaking",
            "part": part_kind,
            "category": cat_kind,
            "topicTag": sp_topic,
            "title": raw["title"],
            "linkedThemes": raw["linked_themes"],
            "cueCard": raw["cue_card"],
            "bullets": raw["bullets"],
            "sampleKeywords": raw["sample_keywords"],
            "hiddenStoryNotes": raw["hidden_story_notes"],
            "part3Questions": raw["part3_questions"],
            "collocations": raw["collocations"],
            "tags": ["speaking", part_kind, sp_topic] + ([cat_kind] if cat_kind else []),
            "source": dict(SELF_GEN_SOURCE),
        }
        entry["contentHash"] = sha256_short(entry)
        speaking_items.append(entry)

    starter_pack = {
        "packId": "starter_public_v4_0",
        "packName": "IELTS Pilot 开源融合词库与四科实战全库 v7.1",
        "stats": {
            "totalLexicalCount": len(listening_items) + len(reading_vocab_items) + len(collocation_items),
            "listeningTotal": len(listening_items),
            "listeningMicroContext": sum(1 for x in listening_items if x["contextBefore"] or x["contextAfter"]),
            "readingVocabTotal": len(reading_vocab_items),
            "ieltsFocusTotal": sum(1 for x in reading_vocab_items if x["ieltsFocus"]),
            "collocationsTotal": len(collocation_items),
            "readingTfngTotal": len(reading_items),
            "writingTotal": len(writing_items),
            "speakingTotal": len(speaking_items),
        },
        "chapters": {
            "listening": listen_chapters_meta,
            "readingVocab": reading_units_meta,
            "collocations": collocation_themes_meta,
        },
        "listening": listening_items,
        "collocations": collocation_items,
        "reading": reading_items,
        "writing": writing_items,
        "speaking": speaking_items,
    }
    starter_pack["version"] = f"8.0.0-{sha256_short(starter_pack)}"

    reading_vocab_pack = {
        "packId": "reading_vocab_core_v4_0",
        "units": reading_units_meta,
        "items": reading_vocab_items,
    }
    reading_vocab_pack["version"] = f"8.0.0-{sha256_short(reading_vocab_pack)}"

    return starter_pack, reading_vocab_pack, listen_data


def run_assertions(starter: dict, rvocab: dict, listen_data: dict) -> None:
    l_cnt = len(starter["listening"])
    rv_cnt = len(rvocab["items"])
    col_cnt = len(starter["collocations"])
    total_lex = l_cnt + rv_cnt + col_cnt

    mc = listen_data["matrixCoverage"]
    s46 = listen_data["stage46BackVerification"]
    assert mc["coverageRate"] == 1.0, f"Listening matrix coverage {mc['coveredCells']}/{mc['totalCells']} < 100%"
    assert len(s46["missing"]) == 0, f"Stage 4/6 listening gap answers missing: {s46['missing']}"
    assert rv_cnt >= 2500, f"Reading recognition vocab count {rv_cnt} < 2500"
    valid_exam_tags = {"ielts", "cet4", "cet6"}
    assert all(
        isinstance(x.get("examTags"), list) and set(x["examTags"]).issubset(valid_exam_tags)
        for x in rvocab["items"]
    ), "Every reading_vocab_core item must carry canonical examTags subset of {'ielts','cet4','cet6'}"
    assert sum(1 for x in rvocab["items"] if "cet4" in x["examTags"]) >= 1800
    assert sum(1 for x in rvocab["items"] if "cet6" in x["examTags"]) >= 2200
    assert sum(1 for x in rvocab["items"] if "ielts" in x["examTags"]) >= 1500
    assert col_cnt >= 300, f"Collocations count {col_cnt} < 300"
    assert len(starter["reading"]) >= 30
    assert len(starter["writing"]) >= 12
    task1_items = [w for w in starter["writing"] if w["taskType"] == "task1"]
    assert len(task1_items) >= 7 and all(
        w["visualKind"] == "svg" and w["visualData"].strip().startswith("<svg")
        for w in task1_items
    ), "All Task 1 writing prompts must use authentic anti-spoiler SVG diagrams"
    assert len(starter["speaking"]) >= 6

    print("==================================================================")
    print("✅ IELTS Pilot V7.1 Open-Resource Corpus Assertions PASSED!")
    print("------------------------------------------------------------------")
    print(f"🌟 GRAND TOTAL LEXICAL & COLLOCATIONS : {total_lex:5d}")
    print(f"   ├─ 🎧 Tier 1 Listening Spelling    : {l_cnt:5d}  ({len(starter['chapters']['listening'])} scenes, matrix {mc['coveredCells']}/{mc['totalCells']} = 100%, Stage4/6={s46['coveredCount']}/{s46['totalRequired']})")
    print(f"   ├─ 📖 Tier 2 Academic Reading      : {rv_cnt:5d}  ({len(rvocab['units'])} units, ieltsFocus={starter['stats']['ieltsFocusTotal']})")
    print(f"   └─ ✍️  Tier 3 Topic Collocations   : {col_cnt:5d}  ({len(starter['chapters']['collocations'])} themes)")
    print(f"📄 Academic Reading TFNG Passages     : {len(starter['reading']):5d}")
    print(f"🖥️  Writing Task 1 & Task 2 Sets       : {len(starter['writing']):5d}")
    print(f"🎙️  Speaking Part 1/2/3 Sets           : {len(starter['speaking']):5d}")
    print("==================================================================")


def main() -> None:
    starter, rvocab, listen_data = build_all()
    run_assertions(starter, rvocab, listen_data)

    packs_dir = ROOT / "web" / "public" / "packs"
    packs_dir.mkdir(parents=True, exist_ok=True)

    p1 = packs_dir / "starter_public.json"
    p2 = packs_dir / "reading_vocab_core.json"

    with open(p1, "w", encoding="utf-8") as f:
        json.dump(starter, f, ensure_ascii=False, separators=(",", ":"))
    with open(p2, "w", encoding="utf-8") as f:
        json.dump(rvocab, f, ensure_ascii=False, separators=(",", ":"))

    print(f"📦 Wrote {p1.name}: {os.path.getsize(p1)/1024:.1f} KB (version={starter['version']})")
    print(f"📦 Wrote {p2.name}: {os.path.getsize(p2)/1024:.1f} KB (version={rvocab['version']})")


if __name__ == "__main__":
    main()
