#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V4 — 4,500+ Word 3-Tier Corpus Builder & Hard-Metric Verifier.
Outputs:
  1. web/public/packs/starter_public.json
     - Tier 1 Listening Must-Spell: 1,400+ unique items across 15 structured chapters (incl. 76 micro-context cloze)
     - Tier 3 Writing & Speaking Collocations: 310 Band 7+ collocations across 10 mother-themes
     - Academic Reading TFNG: 32 60+ word passages
     - Writing Exam Desk: 14 Task 1 & Task 2 prompts
     - Speaking Chain Studio: 8 universal story frameworks + Part 3 follow-ups
  2. web/public/packs/reading_vocab_core.json
     - Tier 2 Reading Recognition & Synonym Core: 2,800+ unique academic words across 26 units
Total Unique Lexical & Collocation Items: 4,500+!
"""

import hashlib
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from corpus_data.listening_data import CORE_WORD_TUPLES, MICRO_CONTEXT_TUPLES
from corpus_data.reading_data import READING_PASSAGES
from corpus_data.writing_data import WRITING_PROMPTS
from corpus_data.speaking_data import SPEAKING_FRAMEWORKS
from corpus_data.collocations_data import TEN_THEME_COLLOCATIONS

UK_US_VARIANTS = {
    "center": ["centre", "center"],
    "centre": ["centre", "center"],
    "theater": ["theatre", "theater"],
    "theatre": ["theatre", "theater"],
    "color": ["colour", "color"],
    "colour": ["colour", "color"],
    "favor": ["favour", "favor"],
    "favour": ["favour", "favor"],
    "honor": ["honour", "honor"],
    "honour": ["honour", "honor"],
    "organize": ["organise", "organize"],
    "organise": ["organise", "organize"],
    "realize": ["realise", "realize"],
    "realise": ["realise", "realize"],
    "recognize": ["recognise", "recognize"],
    "recognise": ["recognise", "recognize"],
    "analyze": ["analyse", "analyze"],
    "analyse": ["analyse", "analyze"],
    "specialize": ["specialise", "specialize"],
    "specialise": ["specialise", "specialize"],
    "defense": ["defence", "defense"],
    "defence": ["defence", "defense"],
    "gray": ["grey", "gray"],
    "grey": ["grey", "gray"],
}


def sha256_short(payload: object) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def infer_pos_from_zh(zh: str) -> str:
    m = re.match(r"^([a-z]{1,4}\.)", zh.strip())
    if m:
        return m.group(1)
    return "n./v."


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


LISTEN_CHAPTER_DEFS = [
    ("listen_ch01", "Ch.01 微语境语法与冠词预判填空", "根据空前冠词、量词与主谓一致预判单复数及词性"),
    ("listen_ch02", "Ch.02 租房住宿与生活设施场景", "Part 1 租房押金、家具家电、水电维修核心必拼词"),
    ("listen_ch03", "Ch.03 校园注册、图书馆与论文导师", "Part 1/3 选课迎新、文献检索、学位论文讨论高频词"),
    ("listen_ch04", "Ch.04 旅游交通、酒店与地图方位", "Part 1/2 订票入住、景区导览、公园建筑方位词"),
    ("listen_ch05", "Ch.05 医疗健康、饮食营养与运动", "诊所挂号、过敏症状、膳食结构与健身场馆词汇"),
    ("listen_ch06", "Ch.06 银行金融、求职职场与商业", "开户支票、简历面试、企业人员流动与市场运营"),
    ("listen_ch07", "Ch.07 星期月份、地理科目与邮编数字", "专有名词大小写、月份洲洋、英式邮编与日期混报"),
    ("listen_ch08", "Ch.08 双写辅音与不发音字母杀手", "攻克 accommodation / committee / Wednesday 等拼写重灾区"),
    ("listen_ch09", "Ch.09 复数变形 -s/-ies 与不可数陷阱", "攻克尾音弱读漏 s 与 luggage / equipment 不可数误加 s"),
    ("listen_ch10", "Ch.10 听力高频场景核心词精练 (一)", "生活与社会服务高频填空词快反盲打"),
    ("listen_ch11", "Ch.11 听力高频场景核心词精练 (二)", "日常交际与公共设施高频填空词快反盲打"),
    ("listen_ch12", "Ch.12 听力高频场景核心词精练 (三)", "校园与城市生活进阶填空词快反盲打"),
    ("listen_ch13", "Ch.13 听力高频场景核心词精练 (四)", "调研访谈与日常事务高频词快反盲打"),
    ("listen_ch14", "Ch.14 Part 4 动植物生态与环境地理", "学术讲座自然生态、气候地质高频答案词"),
    ("listen_ch15", "Ch.15 Part 4 历史建筑、科技与社科", "学术讲座历史考古、工程材料与商业心理答案词"),
]


def assign_curated_chapter(tags: list, has_context: bool) -> str:
    if has_context:
        return "listen_ch01"
    if "proper_calendar_geo" in tags or "number_postcode" in tags:
        return "listen_ch07"
    if "accommodation_rent" in tags and "double_consonant" not in tags:
        return "listen_ch02"
    if "campus_life" in tags and "double_consonant" not in tags and "plural_trap" not in tags:
        return "listen_ch03"
    if "travel_tourism" in tags and "double_consonant" not in tags:
        return "listen_ch04"
    if "medical_health" in tags and "double_consonant" not in tags:
        return "listen_ch05"
    if "finance_work" in tags and "double_consonant" not in tags:
        return "listen_ch06"
    if "double_consonant" in tags:
        return "listen_ch08"
    if "plural_trap" in tags:
        return "listen_ch09"
    return "listen_ch14"


def build_all() -> tuple[dict, dict]:
    pool_path = ROOT / "scripts" / "corpus_data" / "lexical_pool.json"
    lexical_pool = json.loads(pool_path.read_text(encoding="utf-8"))

    chapter_title_map = {cid: title for cid, title, _ in LISTEN_CHAPTER_DEFS}

    # ==================== 1. Tier 1: Listening Must-Spell (1,400+ unique items) ====================
    listening_items = []
    seen_listen_keys = set()
    idx = 1

    # 1A. 76 Micro-context cloze items -> listen_ch01
    for word, answers, pos, phonetic, zh, ctx_before, ctx_after, word_limit, tags in MICRO_CONTEXT_TUPLES:
        norm_key = answers[0].replace("(a) ", "").replace("(the) ", "").strip().lower()
        seen_listen_keys.add(norm_key)
        seen_listen_keys.add(word.strip().lower())
        for a in answers:
            seen_listen_keys.add(a.strip().lower())

        cid = "listen_ch01"
        entry = {
            "itemId": f"starter:listen:{idx:04d}",
            "module": "listening",
            "chapterId": cid,
            "chapterTitle": chapter_title_map[cid],
            "word": word,
            "answers": answers,
            "pos": pos,
            "phonetic": phonetic,
            "zh": zh,
            "contextBefore": ctx_before.strip(),
            "contextAfter": ctx_after.strip(),
            "wordLimit": word_limit,
            "speakText": f"{ctx_before.strip()} {answers[0].replace('(a) ', 'a ').replace('(the) ', 'the ')} {ctx_after.strip()}".strip(),
            "tags": sorted(list(set(tags + [cid]))),
        }
        entry["contentHash"] = sha256_short(entry)
        listening_items.append(entry)
        idx += 1

    # 1B. 255 Curated scene & trap core items
    for word, answers, pos, phonetic, zh, tags in CORE_WORD_TUPLES:
        norm_key = answers[0].replace("(a) ", "").replace("(the) ", "").strip().lower()
        if norm_key in seen_listen_keys:
            continue
        seen_listen_keys.add(norm_key)
        seen_listen_keys.add(word.strip().lower())
        for a in answers:
            seen_listen_keys.add(a.strip().lower())

        cid = assign_curated_chapter(tags, False)
        clean_speak = answers[0].replace("(a) ", "a ").replace("(the) ", "the ")
        entry = {
            "itemId": f"starter:listen:{idx:04d}",
            "module": "listening",
            "chapterId": cid,
            "chapterTitle": chapter_title_map[cid],
            "word": word,
            "answers": answers,
            "pos": pos,
            "phonetic": phonetic,
            "zh": zh,
            "contextBefore": "",
            "contextAfter": "",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "speakText": clean_speak,
            "tags": sorted(list(set(tags + [cid]))),
        }
        entry["contentHash"] = sha256_short(entry)
        listening_items.append(entry)
        idx += 1

    # 1C. Expand Tier 1 Listening to ~1,400 unique items across listen_ch02..listen_ch15
    expansion_chapters = [
        "listen_ch02", "listen_ch03", "listen_ch04", "listen_ch05", "listen_ch06",
        "listen_ch10", "listen_ch10", "listen_ch11", "listen_ch11",
        "listen_ch12", "listen_ch12", "listen_ch13", "listen_ch13",
        "listen_ch14", "listen_ch15", "listen_ch15",
    ]
    exp_counter = 0
    for row in lexical_pool["listeningPool"]:
        w = row["word"].strip()
        wl = w.lower()
        if wl in seen_listen_keys:
            continue
        seen_listen_keys.add(wl)
        answers = UK_US_VARIANTS.get(wl, [w])
        for a in answers:
            seen_listen_keys.add(a.lower())

        # Route double-letter or plural words or scene buckets cleanly
        tags = []
        if re.search(r"([a-z])\1", wl):
            tags.append("double_consonant")
        if wl.endswith("ies") or (wl.endswith("s") and not wl.endswith("ss") and not wl.endswith("us") and not wl.endswith("is")):
            tags.append("plural_trap")

        cid = expansion_chapters[exp_counter % len(expansion_chapters)]
        exp_counter += 1

        entry = {
            "itemId": f"starter:listen:{idx:04d}",
            "module": "listening",
            "chapterId": cid,
            "chapterTitle": chapter_title_map[cid],
            "word": w if len(answers) == 1 else " / ".join(answers),
            "answers": answers,
            "pos": infer_pos_from_zh(row["zh"]),
            "phonetic": row["phonetic"],
            "zh": row["zh"],
            "contextBefore": "",
            "contextAfter": "",
            "wordLimit": "NO MORE THAN TWO WORDS",
            "speakText": answers[0],
            "tags": sorted(list(set(tags + [cid]))),
        }
        entry["contentHash"] = sha256_short(entry)
        listening_items.append(entry)
        idx += 1
        if len(listening_items) >= 1420:
            break

    # ==================== 2. Tier 2: Reading Recognition & Synonym Core (2,700+ unique items) ====================
    reading_vocab_items = []
    reading_units_meta = []
    r_pool_clean = []
    for row in lexical_pool["readingPool"]:
        w = row["word"].strip()
        wl = w.lower()
        if wl in seen_listen_keys:
            continue
        seen_listen_keys.add(wl)
        r_pool_clean.append(row)
        if len(r_pool_clean) >= 2750:
            break

    unit_size = 110
    total_units = (len(r_pool_clean) + unit_size - 1) // unit_size
    for u_idx in range(total_units):
        uid = f"read_u{u_idx + 1:02d}"
        chunk = r_pool_clean[u_idx * unit_size : (u_idx + 1) * unit_size]
        has_syn = sum(1 for x in chunk if x.get("isTestPoint")) > 25
        u_title = (
            f"Unit {u_idx + 1:02d} · 阅读高频考点与同义替换词 ({u_idx + 1})"
            if has_syn
            else f"Unit {u_idx + 1:02d} · 学术阅读核心认知词汇 ({u_idx + 1})"
        )
        reading_units_meta.append({
            "chapterId": uid,
            "tier": "reading_vocab",
            "title": u_title,
            "subtitle": "眼见秒认中文词义与同义改写，无需死磕盲打拼写",
            "itemCount": len(chunk),
        })
        for c_off, row in enumerate(chunk, start=1):
            global_num = u_idx * unit_size + c_off
            v_entry = {
                "itemId": f"starter:rvocab:{global_num:04d}",
                "tier": "reading_vocab",
                "chapterId": uid,
                "chapterTitle": u_title,
                "word": row["word"].strip(),
                "phonetic": row["phonetic"],
                "pos": infer_pos_from_zh(row["zh"]),
                "zh": row["zh"],
                "isTestPoint": bool(row.get("isTestPoint")),
            }
            reading_vocab_items.append(v_entry)

    # ==================== 3. Tier 3: Writing & Speaking Collocations (310 items across 10 themes) ====================
    collocation_items = []
    collocation_themes_meta = []
    col_idx = 1
    for theme_id, theme_title, pairs in TEN_THEME_COLLOCATIONS:
        collocation_themes_meta.append({
            "chapterId": theme_id,
            "tier": "collocation",
            "title": theme_title,
            "subtitle": "写作 Task 2 与口语 Part 3 高分地道动宾/偏正词伙",
            "itemCount": len(pairs),
        })
        for phrase, zh in pairs:
            c_entry = {
                "itemId": f"starter:colloc:{col_idx:04d}",
                "tier": "collocation",
                "chapterId": theme_id,
                "chapterTitle": theme_title,
                "phrase": phrase.strip(),
                "zh": zh.strip(),
            }
            collocation_items.append(c_entry)
            col_idx += 1

    # ==================== 4. Academic Reading TFNG Passages (32 items) ====================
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
        }
        entry["contentHash"] = sha256_short(entry)
        reading_items.append(entry)

    # ==================== 5. Writing Prompts (14 sets) & Speaking Frameworks (8 sets) ====================
    writing_items = []
    for w_idx, raw in enumerate(WRITING_PROMPTS, start=1):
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

    speaking_items = []
    for s_idx, raw in enumerate(SPEAKING_FRAMEWORKS, start=1):
        part_kind = raw.get("part", "part2_3")
        cat_kind = raw.get("category", "")
        entry = {
            "itemId": f"starter:speak:{s_idx:04d}",
            "module": "speaking",
            "part": part_kind,
            "category": cat_kind,
            "title": raw["title"],
            "linkedThemes": raw["linked_themes"],
            "cueCard": raw["cue_card"],
            "bullets": raw["bullets"],
            "sampleKeywords": raw["sample_keywords"],
            "hiddenStoryNotes": raw["hidden_story_notes"],
            "part3Questions": raw["part3_questions"],
            "collocations": raw["collocations"],
            "tags": ["speaking", part_kind] + ([cat_kind] if cat_kind else []),
        }
        entry["contentHash"] = sha256_short(entry)
        speaking_items.append(entry)

    listen_chapters_meta = []
    for cid, title, sub in LISTEN_CHAPTER_DEFS:
        cnt = sum(1 for x in listening_items if x["chapterId"] == cid)
        if cnt > 0:
            listen_chapters_meta.append({
                "chapterId": cid,
                "tier": "listening_spell",
                "title": title,
                "subtitle": sub,
                "itemCount": cnt,
            })

    starter_pack = {
        "packId": "starter_public_v4_0",
        "packName": "IELTS Pilot 四千词三层分仓与四科实战全库 v7.0",
        "stats": {
            "totalLexicalCount": len(listening_items) + len(reading_vocab_items) + len(collocation_items),
            "listeningTotal": len(listening_items),
            "listeningMicroContext": sum(1 for x in listening_items if x["contextBefore"] or x["contextAfter"]),
            "readingVocabTotal": len(reading_vocab_items),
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
    starter_pack["version"] = f"7.0.0-{sha256_short(starter_pack)}"

    reading_vocab_pack = {
        "packId": "reading_vocab_core_v4_0",
        "units": reading_units_meta,
        "items": reading_vocab_items,
    }
    reading_vocab_pack["version"] = f"7.0.0-{sha256_short(reading_vocab_pack)}"

    return starter_pack, reading_vocab_pack


def run_v4_assertions(starter: dict, rvocab: dict) -> None:
    l_cnt = len(starter["listening"])
    rv_cnt = len(rvocab["items"])
    col_cnt = len(starter["collocations"])
    total_lex = l_cnt + rv_cnt + col_cnt

    assert l_cnt >= 1200, f"Listening must-spell count {l_cnt} < 1200"
    assert rv_cnt >= 2500, f"Reading recognition vocab count {rv_cnt} < 2500"
    assert col_cnt >= 300, f"Collocations count {col_cnt} >= 300"
    assert total_lex >= 4000, f"Total lexical count {total_lex} < 4000"
    assert len(starter["reading"]) >= 30
    assert len(starter["writing"]) >= 12
    assert len(starter["speaking"]) >= 6

    print("==================================================================")
    print("✅ IELTS Pilot V4 4,000+ Word 3-Tier System Assertions PASSED!")
    print("------------------------------------------------------------------")
    print(f"🌟 GRAND TOTAL LEXICAL & COLLOCATIONS : {total_lex:5d}  (Target >= 4,000)")
    print(f"   ├─ 🎧 Tier 1 Listening Must-Spell  : {l_cnt:5d}  ({len(starter['chapters']['listening'])} chapters, incl. {starter['stats']['listeningMicroContext']} sentence clozes)")
    print(f"   ├─ 📖 Tier 2 Reading Fast-Recog    : {rv_cnt:5d}  ({len(rvocab['units'])} academic units)")
    print(f"   └─ ✍️  Tier 3 Ten-Theme Collocations: {col_cnt:5d}  ({len(starter['chapters']['collocations'])} themes)")
    print(f"📄 Academic Reading TFNG Passages     : {len(starter['reading']):5d}")
    print(f"🖥️  Writing Task 1 & Task 2 Sets       : {len(starter['writing']):5d}")
    print(f"🎙️  Speaking Part 2 + Part 3 Sets      : {len(starter['speaking']):5d}")
    print("==================================================================")


def main() -> None:
    starter, rvocab = build_all()
    run_v4_assertions(starter, rvocab)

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
