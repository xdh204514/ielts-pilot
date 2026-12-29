#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V8 — Content, Pedagogy, Copyright & Atom Integrity Linter (§8.1 #3)

Retains all 12 universal V7 redlines, adapts L-TFNG for V8 reading packs, removes
legacy 60-lesson rules (L-WC / L-STAGE / L-KIND / L-LEDGER), and adds 2 V8 rules:
  1.  L-LEN            - MCQ correct option uniquely longest ratio <= 1/n + 10%
  2.  L-LEN2           - MCQ len(correct) / median(distractor_lens) <= 1.30
  3.  L-POS            - Static correctIndex distribution 15% ~ 40% per slot
  4.  L-PAREN          - Zero parenthetical explanations inside MCQ options
  5.  L-CHUNK          - Sentence chunk capitalization & trailing punctuation hygiene
  6.  L-LEAK           - Hints / stems never leak answers or spelling clues
  7.  L-HINT           - Zero `(Hint:` or `找…原词` answer giveaways
  8.  L-TFNG           - TRUE / FALSE / NOT GIVEN polarity balance (25% ~ 42%)
  9.  L-ANS            - Reading gap_completion answers appear verbatim & obey wordLimit
  10. L-SRC            - 100% valid `source` / `contentSource` + whitelisted license
  11. L-BANNED         - Zero banned commercial numbers / book / author references
  12. L-UPSTREAM       - Similarity check vs local git-ignored upstream_refs.json
  13. L-AUDIO          - Audio sprite integrity, size <=25MB, files <=20k, Whisper QC
  14. L-ROOT-WHITELIST - Roots/affixes 100% pass affix_whitelist.json, zero Etymonline
  15. L-ATOM-REF       - Zero dangling `atomId` references across packs & atomStore.ts
"""

from __future__ import annotations

import argparse
import gzip
import json
import re
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Dict, List, Set, Tuple

ROOT = Path(__file__).resolve().parent.parent
PACKS_DIR = ROOT / "web" / "public" / "packs"
V8_DIR = PACKS_DIR / "v8"
WEB_SRC_DIR = ROOT / "web" / "src"
SCRIPTS_DIR = ROOT / "scripts"
AFFIX_WHITELIST_PATH = SCRIPTS_DIR / "resources" / "quality" / "affix_whitelist.json"

CAT_UNSURE_LABEL = "不确定 / 没听清"

PROPER_NOUN_WHITELIST = {
    "I", "I'm", "I've", "I'd", "I'll",
    "IELTS", "UK", "US", "USA", "EU", "UN", "UNESCO", "WHO", "OECD", "BBC", "AI", "GDP", "CO2", "GPS", "CEO", "IT",
    "English", "British", "Australian", "American", "European", "Asian", "Chinese", "Japanese", "French", "German",
    "London", "Oxford", "Cambridge", "Edinburgh", "Manchester", "Sydney", "Melbourne", "Tokyo", "Paris", "Beijing",
    "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
    "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
    "Task", "Part", "Section", "Band", "Stage", "Overall", "Table", "Figure", "Chart", "Graph", "Map", "Diagram",
}

ALLOWED_LICENSES = {
    "CC0", "CC0-1.0",
    "CC BY", "CC-BY-2.0-FR", "CC BY 2.0 FR", "CC-BY-3.0", "CC BY 3.0", "CC-BY-4.0", "CC BY 4.0",
    "CC BY-SA", "CC-BY-SA-4.0", "CC BY-SA 4.0",
    "OGL v3.0",
    "MIT", "Apache-2.0",
    "Public-Domain", "Public Domain", "公有领域",
    "CEFR-J-Citation",
}

PAREN_EXPLAIN_RE = re.compile(
    r"(?:（[^）]{2,}）|\([^)]{3,}\))$"
)
PAREN_SAFE_SHORT_RE = re.compile(
    r"(?:\((?:n\.|v\.|adj\.|adv\.|prep\.|conj\.|pron\.|pl\.|sing\.|UK|US|Task\s*[12]|Part\s*[1-4]|A[12]|B[12]|C[12]|True|False|NG|≈[^)]{1,10})\)"
    r"|（(?:名词|动词|形容词|副词|单数|复数|不可数|可数|例[:：][^）]{1,14})）)$",
    re.IGNORECASE,
)


def rel_path(p: Path) -> str:
    try:
        return str(p.resolve().relative_to(ROOT))
    except Exception:
        return str(p)


def option_char_len(text: str) -> int:
    s = re.sub(r"\s+", " ", (text or "").strip())
    return len(s)


def extract_word_stems(word: str) -> List[str]:
    clean = re.sub(r"^\([^)]+\)\s*", "", (word or "").strip()).lower()
    clean = re.sub(r"[^a-z0-9'-]+", " ", clean).strip()
    if not clean:
        return []
    out: List[str] = [clean]
    for tok in clean.split():
        if len(tok) >= 4 and tok not in out:
            out.append(tok)
    return out


def contains_answer_word(haystack: str, needle: str) -> bool:
    nl = (needle or "").strip().lower()
    if len(nl) < 4:
        return False
    hl = (haystack or "").lower()
    if re.match(r"^[a-z0-9'-]+$", nl):
        return bool(re.search(r"(?<![a-z0-9])" + re.escape(nl) + r"(?![a-z0-9])", hl))
    return nl in hl


def count_en_words(text: str) -> int:
    return len(re.findall(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*", text or ""))


class RuleReport:
    def __init__(self, rule_id: str, title: str, threshold_desc: str) -> None:
        self.rule_id = rule_id
        self.title = title
        self.threshold_desc = threshold_desc
        self.passed = True
        self.hit_count = 0
        self.total_count = 0
        self.summary_note = ""
        self.hits: List[Tuple[str, str, str]] = []

    def add_hit(self, file_rel: str, item_id: str, detail: str) -> None:
        self.hits.append((file_rel, item_id, detail))


def load_v8_packs() -> Dict[str, Tuple[Path, Any]]:
    required = [
        PACKS_DIR / "starter_public.json",
        PACKS_DIR / "reading_vocab_core.json",
        PACKS_DIR / "lookup_dict.json",
        V8_DIR / "manifest.json",
        V8_DIR / "cat_placement.json",
        V8_DIR / "foundation_spine.json",
        V8_DIR / "ielts_guides.json",
        V8_DIR / "ielts_drills.json",
        V8_DIR / "paraphrase_bank.json",
        V8_DIR / "sentences_100.json",
        V8_DIR / "clinic_spelling_units.json",
        V8_DIR / "track_cet4.json",
        V8_DIR / "track_cet6.json",
        V8_DIR / "track_general.json",
    ]
    optional = [
        V8_DIR / "root_lookup_index.json",
        V8_DIR / "roots_drills.json",
        V8_DIR / "clinic_output_cards.json",
        V8_DIR / "clinic_phonetics.json",
        V8_DIR / "graded_reading.json",
        V8_DIR / "academic_listening.json",
        V8_DIR / "sentence_builder.json",
        V8_DIR / "immersion_library.json",
        V8_DIR / "word_usage_index.json",
        V8_DIR / "general_chunks.json",
    ]
    packs: Dict[str, Tuple[Path, Any]] = {}
    for p in required:
        if not p.exists():
            print(f"ERROR: Missing required V8 pack: {rel_path(p)}", file=sys.stderr)
            sys.exit(2)
        packs[p.name] = (p, json.loads(p.read_text(encoding="utf-8")))
    for p in optional:
        if p.exists():
            packs[p.name] = (p, json.loads(p.read_text(encoding="utf-8")))
    return packs


def collect_v8_mcqs(packs: Dict[str, Tuple[Path, Any]]) -> List[Dict[str, Any]]:
    items: List[Dict[str, Any]] = []

    # 1. CAT Placement MCQs
    cat_path, cat_data = packs["cat_placement.json"]
    cat_rel = rel_path(cat_path)
    for q in cat_data.get("questions", []):
        if q.get("kind") == "choice" and isinstance(q.get("options"), list):
            items.append({
                "category": "cat_choice",
                "file": cat_rel,
                "itemId": q["questionId"],
                "prompt": q.get("prompt", ""),
                "rawOptions": q["options"],
                "rawCorrectIndex": q["correctIndex"],
                "isCat": True,
            })

    # 2. IELTS Guides & Foundation Spine quickChecks
    g_path, g_data = packs["ielts_guides.json"]
    g_rel = rel_path(g_path)
    all_guides = list(g_data.get("foundationGrammarGuides", []))
    for skill_list in g_data.get("skillGuides", {}).values():
        all_guides.extend(skill_list)
    for g in all_guides:
        qc = g.get("quickCheck")
        if qc and isinstance(qc.get("options"), list):
            items.append({
                "category": "guide_quickCheck",
                "file": g_rel,
                "itemId": g["guideId"],
                "prompt": qc.get("question", ""),
                "rawOptions": qc["options"],
                "rawCorrectIndex": qc["correctIndex"],
                "isCat": False,
            })

    fs_path, fs_data = packs["foundation_spine.json"]
    fs_rel = rel_path(fs_path)
    for g in fs_data.get("cards", []):
        qc = g.get("quickCheck")
        if qc and isinstance(qc.get("options"), list):
            items.append({
                "category": "foundation_spine_quickCheck",
                "file": fs_rel,
                "itemId": g["guideId"],
                "prompt": qc.get("question", ""),
                "rawOptions": qc["options"],
                "rawCorrectIndex": qc["correctIndex"],
                "isCat": False,
            })

    # 3. IELTS Drills MCQs (multi_question_passage, mcq_single, endurance_mcq)
    d_path, d_data = packs["ielts_drills.json"]
    d_rel = rel_path(d_path)
    for skill_list in d_data.get("drills", {}).values():
        for entry in skill_list:
            did = entry["drillId"]
            drill = entry["drill"]
            kind = drill.get("kind")
            if kind == "multi_question_passage":
                for q in drill.get("questions", []):
                    opts = q.get("options", [])
                    if q.get("qType") == "tfng" or opts == ["TRUE", "FALSE", "NOT GIVEN"]:
                        continue
                    items.append({
                        "category": "multi_question_passage",
                        "file": d_rel,
                        "itemId": f"{did}:{q.get('qId', 'q')}",
                        "prompt": q.get("prompt", ""),
                        "rawOptions": opts,
                        "rawCorrectIndex": q["correctIndex"],
                        "isCat": False,
                    })
            elif kind == "mcq_single":
                for qi, q in enumerate(drill.get("questions", [])):
                    items.append({
                        "category": "mcq_single",
                        "file": d_rel,
                        "itemId": f"{did}:mcq{qi}",
                        "prompt": q.get("prompt", ""),
                        "rawOptions": q["options"],
                        "rawCorrectIndex": q["correctIndex"],
                        "isCat": False,
                    })
            elif kind == "reading_endurance_sprint":
                for q in drill.get("questions", []):
                    if q.get("subKind") == "mcq" and isinstance(q.get("options"), list):
                        items.append({
                            "category": "endurance_mcq",
                            "file": d_rel,
                            "itemId": f"{did}:{q.get('qId', 'q')}",
                            "prompt": q.get("prompt", ""),
                            "rawOptions": q["options"],
                            "rawCorrectIndex": q["correctIndex"],
                            "isCat": False,
                        })

    # 4. Clinic Output Cards MCQs (M3+)
    if "clinic_output_cards.json" in packs:
        c_path, c_data = packs["clinic_output_cards.json"]
        c_rel = rel_path(c_path)
        for card in c_data.get("cards", []):
            for q in card.get("questions", []):
                items.append({
                    "category": "clinic_output_mcq",
                    "file": c_rel,
                    "itemId": f"{card['atomId']}:{q['questionId']}",
                    "prompt": q.get("prompt", ""),
                    "rawOptions": q["options"],
                    "rawCorrectIndex": q["correctIndex"],
                    "isCat": False,
                })

    # 5. Roots Drills MCQs (M3+)
    if "roots_drills.json" in packs:
        r_path, r_data = packs["roots_drills.json"]
        r_rel = rel_path(r_path)
        for fam in r_data.get("families", []):
            for q in fam.get("drills", []):
                items.append({
                    "category": "roots_mcq",
                    "file": r_rel,
                    "itemId": f"{fam['atomId']}:{q['questionId']}",
                    "prompt": q.get("prompt", ""),
                    "rawOptions": q["options"],
                    "rawCorrectIndex": q["correctIndex"],
                    "isCat": False,
                })

    # 6. V8.1 Graded Academic Reading MCQs
    if "graded_reading.json" in packs:
        gr_path, gr_data = packs["graded_reading.json"]
        gr_rel = rel_path(gr_path)
        for p in gr_data.get("passages", []):
            for q in p.get("questions", []):
                if q.get("qType") == "mcq" and isinstance(q.get("options"), list):
                    try:
                        cidx = int(q.get("answer", 0))
                    except ValueError:
                        cidx = 0
                    items.append({
                        "category": "graded_reading_mcq",
                        "file": gr_rel,
                        "itemId": f"{p['passageId']}:{q['questionId']}",
                        "prompt": q.get("prompt", ""),
                        "rawOptions": q["options"],
                        "rawCorrectIndex": cidx,
                        "isCat": False,
                    })

    # 7. V8.2 Academic Listening Part 3/4 MCQs
    if "academic_listening.json" in packs:
        al_path, al_data = packs["academic_listening.json"]
        al_rel = rel_path(al_path)
        for p in al_data.get("passages", []):
            for q in p.get("questions", []):
                if q.get("qType") == "mcq" and isinstance(q.get("options"), list):
                    try:
                        cidx = int(q.get("answer", 0))
                    except ValueError:
                        cidx = 0
                    items.append({
                        "category": "academic_listening_mcq",
                        "file": al_rel,
                        "itemId": f"{p['passageId']}:{q['questionId']}",
                        "prompt": q.get("prompt", ""),
                        "rawOptions": q["options"],
                        "rawCorrectIndex": cidx,
                        "isCat": False,
                    })

    # 8. V9 Immersion Library Comprehension Check MCQs
    if "immersion_library.json" in packs:
        im_path, im_data = packs["immersion_library.json"]
        im_rel = rel_path(im_path)
        for art in im_data.get("articles", []):
            for q in art.get("comprehensionQuestions", []):
                if isinstance(q.get("options"), list):
                    items.append({
                        "category": "immersion_comprehension_mcq",
                        "file": im_rel,
                        "itemId": f"{art['articleId']}:{q.get('questionId', 'q')}",
                        "prompt": q.get("prompt", ""),
                        "rawOptions": q["options"],
                        "rawCorrectIndex": int(q.get("correctIndex", 0)),
                        "isCat": False,
                    })

    # 9. V9 Multi-Track Benchmark Packs (track_cet4 / track_cet6 / track_general) MCQs
    for tk_file in ("track_cet4.json", "track_cet6.json", "track_general.json"):
        if tk_file not in packs:
            continue
        tk_path, tk_data = packs[tk_file]
        tk_rel = rel_path(tk_path)
        tk_sec = tk_data.get("sections", {})
        for sec_name in ("listening", "carefulReading"):
            for p in tk_sec.get(sec_name, []):
                for q in p.get("questions", []):
                    if q.get("qType") == "mcq" and isinstance(q.get("options"), list):
                        try:
                            cidx = int(q.get("answer", 0))
                        except ValueError:
                            cidx = (
                                q["options"].index(q["answer"])
                                if q.get("answer") in q["options"]
                                else 0
                            )
                        items.append({
                            "category": f"{tk_data.get('trackId', 'track')}_{sec_name}_mcq",
                            "file": tk_rel,
                            "itemId": f"{p['passageId']}:{q['questionId']}",
                            "prompt": q.get("prompt", ""),
                            "rawOptions": q["options"],
                            "rawCorrectIndex": cidx,
                            "isCat": False,
                        })

    return items


def run_all_rules() -> List[RuleReport]:
    packs = load_v8_packs()
    mcqs = collect_v8_mcqs(packs)
    reports: List[RuleReport] = []

    # -------------------------------------------------------------------------
    # 1. L-LEN: Correct option uniquely longest ratio <= 1/n + 10%
    # -------------------------------------------------------------------------
    r_len = RuleReport(
        "L-LEN",
        "正确项唯一最长比例（排除 CAT 固定不确定项）",
        "4选1 ≤ 35%, 3选1 ≤ 43%, 2选1 ≤ 60%",
    )
    by_cat_len: Dict[str, List[Tuple[int, bool, bool, Dict[str, Any], int, int]]] = defaultdict(list)
    for it in mcqs:
        opts = [o for o in it["rawOptions"] if not (it["isCat"] and o.strip() == CAT_UNSURE_LABEL)]
        ci = it["rawCorrectIndex"]
        if not (0 <= ci < len(opts)) or len(opts) < 2:
            continue
        lens = [option_char_len(o) for o in opts]
        c_len = lens[ci]
        other_lens = [l for i, l in enumerate(lens) if i != ci]
        max_other = max(other_lens)
        strict_longest = c_len > max_other
        tied_longest = c_len >= max_other
        by_cat_len[it["category"]].append((len(opts), strict_longest, tied_longest, it, c_len, max_other))
        if strict_longest:
            r_len.add_hit(it["file"], it["itemId"], f"[{it['category']} {len(opts)}选1] 正确项长 {c_len} > 最长干扰项 {max_other}")

    len_notes = []
    for cat, rows in sorted(by_cat_len.items()):
        n_opt = rows[0][0]
        thresh = 0.35 if n_opt >= 4 else (0.43 if n_opt == 3 else 0.60)
        strict_cnt = sum(1 for r in rows if r[1])
        ratio = strict_cnt / max(1, len(rows))
        if ratio > thresh:
            r_len.passed = False
        len_notes.append(f"{cat}: {strict_cnt}/{len(rows)} ({ratio*100:.1f}%, 阈值≤{thresh*100:.0f}%)")
    r_len.total_count = len(mcqs)
    r_len.hit_count = len(r_len.hits)
    r_len.summary_note = " | ".join(len_notes)
    reports.append(r_len)

    # -------------------------------------------------------------------------
    # 2. L-LEN2: len(correct) / median(distractor_lens) <= 1.30
    # -------------------------------------------------------------------------
    r_len2 = RuleReport(
        "L-LEN2",
        "单题正确项长度 ÷ 干扰项长度中位数",
        "单题比值 ≤ 1.30",
    )
    for it in mcqs:
        opts = [o for o in it["rawOptions"] if not (it["isCat"] and o.strip() == CAT_UNSURE_LABEL)]
        ci = it["rawCorrectIndex"]
        if not (0 <= ci < len(opts)) or len(opts) < 2:
            continue
        c_len = option_char_len(opts[ci])
        d_lens = [option_char_len(o) for i, o in enumerate(opts) if i != ci]
        med = statistics.median(d_lens)
        if med > 0 and (c_len / med) > 1.30:
            r_len2.add_hit(it["file"], it["itemId"], f"[{it['category']}] {c_len}/{med:.1f} = {c_len/med:.2f} > 1.30")
    r_len2.total_count = len(mcqs)
    r_len2.hit_count = len(r_len2.hits)
    r_len2.passed = r_len2.hit_count == 0
    r_len2.summary_note = f"超标 {r_len2.hit_count}/{len(mcqs)} 题"
    reports.append(r_len2)

    # -------------------------------------------------------------------------
    # 3. L-POS: Static correctIndex distribution 15% ~ 40%
    # -------------------------------------------------------------------------
    r_pos = RuleReport(
        "L-POS",
        "静态 correctIndex 位置分布均匀度",
        "各位置占比在 15% ~ 40% 之间（样本数 ≥ 12 的题类）",
    )
    pos_by_cat: Dict[str, Tuple[int, Counter]] = {}
    for it in mcqs:
        opts = [o for o in it["rawOptions"] if not (it["isCat"] and o.strip() == CAT_UNSURE_LABEL)]
        n_opt = len(opts)
        if n_opt < 3:
            continue
        cat = it["category"]
        if cat not in pos_by_cat:
            pos_by_cat[cat] = (n_opt, Counter())
        pos_by_cat[cat][1][it["rawCorrectIndex"]] += 1

    pos_notes = []
    for cat, (n_opt, cnt) in sorted(pos_by_cat.items()):
        tot = sum(cnt.values())
        dist_parts = []
        for idx in range(n_opt):
            c = cnt[idx]
            pct = c / max(1, tot)
            lbl = chr(ord("A") + idx)
            dist_parts.append(f"{lbl}:{c}({pct*100:.0f}%)")
            if tot >= 12 and (pct < 0.15 or pct > 0.40):
                r_pos.add_hit("packs/v8", f"{cat}#{lbl}", f"占比 {pct*100:.1f}% 超出 [15%, 40%]")
        pos_notes.append(f"{cat}(共{tot}): {', '.join(dist_parts)}")
    r_pos.total_count = len(mcqs)
    r_pos.hit_count = len(r_pos.hits)
    r_pos.passed = r_pos.hit_count == 0
    r_pos.summary_note = " | ".join(pos_notes)
    reports.append(r_pos)

    # -------------------------------------------------------------------------
    # 4. L-PAREN: Zero parenthetical explanations inside MCQ options
    # -------------------------------------------------------------------------
    r_paren = RuleReport(
        "L-PAREN",
        "选择题选项内禁止括注自证解释",
        "0 处",
    )
    opt_checked = 0
    for it in mcqs:
        for oi, opt in enumerate(it["rawOptions"]):
            opt_checked += 1
            s = (opt or "").strip()
            if PAREN_EXPLAIN_RE.search(s) and not PAREN_SAFE_SHORT_RE.search(s):
                # Allow concise English glosses in CAT vocab/grammar options if <= 4 words in parens
                m_en = re.search(r"\(([A-Za-z\s'-]{1,28})\)$", s)
                if m_en and len(m_en.group(1).split()) <= 3:
                    continue
                r_paren.add_hit(it["file"], f"{it['itemId']}#opt{oi}", f"选项尾含括注: {s[:60]}")
    r_paren.total_count = opt_checked
    r_paren.hit_count = len(r_paren.hits)
    r_paren.passed = r_paren.hit_count == 0
    r_paren.summary_note = f"检查 {opt_checked} 个选项，命中 {r_paren.hit_count} 处"
    reports.append(r_paren)

    # -------------------------------------------------------------------------
    # 5. L-CHUNK: sentences_100 chunk hygiene (no unique-capital first chunk / trailing punctuation leak)
    # -------------------------------------------------------------------------
    r_chunk = RuleReport(
        "L-CHUNK",
        "长难句回译块大小写与句末标点卫生",
        "0 处唯一首块大写/句末标点泄漏",
    )
    s100_path, s100_data = packs["sentences_100.json"]
    s100_rel = rel_path(s100_path)
    sent_list = s100_data.get("sentences", [])
    for sent in sent_list:
        chunks = sent.get("chunks", [])
        if not chunks:
            continue
        last_c = chunks[-1].strip()
        if re.search(r"[.?!]$", last_c):
            r_chunk.add_hit(s100_rel, sent["sentenceId"], f"末块含句末标点: {last_c!r}")
    r_chunk.total_count = len(sent_list)
    r_chunk.hit_count = len(r_chunk.hits)
    r_chunk.passed = r_chunk.hit_count == 0
    r_chunk.summary_note = f"核查 {len(sent_list)} 条长难句回译块，违规 {r_chunk.hit_count} 处"
    reports.append(r_chunk)

    # -------------------------------------------------------------------------
    # 6. L-LEAK: Hint/prompt fields never leak answers
    # -------------------------------------------------------------------------
    r_leak = RuleReport(
        "L-LEAK",
        "提示或题干字段泄露答案词（听写 phoneticTip、TFNG step1Hint、CAT prompt/subText）",
        "0 处",
    )
    leak_checked = 0
    d_path, d_data = packs["ielts_drills.json"]
    d_rel = rel_path(d_path)
    for skill_list in d_data.get("drills", {}).values():
        for entry in skill_list:
            did = entry["drillId"]
            drill = entry["drill"]
            kind = drill.get("kind")
            if kind == "sentence_dictation":
                tip = drill.get("phoneticTip", "")
                if tip:
                    leak_checked += 1
                    for ans in drill.get("expectedWords", []):
                        for st in extract_word_stems(ans):
                            if contains_answer_word(tip, st):
                                r_leak.add_hit(d_rel, did, f"phoneticTip 泄露答案词 {st!r}")
            elif kind == "tfng_guided":
                h1 = drill.get("step1Hint", "")
                if h1:
                    leak_checked += 1
                    if re.search(r"\b(TRUE|FALSE|NOT GIVEN)\b", h1):
                        r_leak.add_hit(d_rel, did, f"step1Hint 泄露极性答案: {h1[:50]}")

    cat_path, cat_data = packs["cat_placement.json"]
    cat_rel = rel_path(cat_path)
    for q in cat_data.get("questions", []):
        if q.get("kind") == "audio_spell":
            leak_checked += 1
            hay = f"{q.get('prompt', '')} {q.get('subText', '')}"
            for ans in (q.get("expectedSpellings") or q.get("acceptedAnswers") or []):
                for st in extract_word_stems(ans):
                    if contains_answer_word(hay, st):
                        r_leak.add_hit(cat_rel, q["questionId"], f"audio_spell 题干泄露答案词 {st!r}")

    r_leak.total_count = leak_checked
    r_leak.hit_count = len(r_leak.hits)
    r_leak.passed = r_leak.hit_count == 0
    r_leak.summary_note = f"检查 {leak_checked} 处提示/题干，泄题 {r_leak.hit_count} 处"
    reports.append(r_leak)

    # -------------------------------------------------------------------------
    # 7. L-HINT: Question stems containing `(Hint:` or `找…原词`
    # -------------------------------------------------------------------------
    r_hint = RuleReport(
        "L-HINT",
        "题干出现 `(Hint:` 或 `找…原词` 直接喂答案线索",
        "0 处",
    )
    hint_re = re.compile(r"\(\s*Hint\s*:|找[^\n。；]{0,12}原词", re.IGNORECASE)
    for it in mcqs:
        if hint_re.search(it.get("prompt", "")):
            r_hint.add_hit(it["file"], it["itemId"], f"题干含喂答案提示: {it['prompt'][:60]}")
    r_hint.total_count = len(mcqs)
    r_hint.hit_count = len(r_hint.hits)
    r_hint.passed = r_hint.hit_count == 0
    r_hint.summary_note = f"扫描 {len(mcqs)} 条题干，命中 {r_hint.hit_count} 处"
    reports.append(r_hint)

    # -------------------------------------------------------------------------
    # 8. L-TFNG: Adapted for V8 reading packs (starter_public reading + v8/ielts_drills reading TFNG)
    # -------------------------------------------------------------------------
    r_tfng = RuleReport(
        "L-TFNG",
        "新版阅读库（专项 32 题 + V8 真题型 TFNG/长篇冲刺）TRUE / FALSE / NOT GIVEN 比例均衡",
        "每项占比在 25% ~ 42% 之间",
    )
    tfng_counts = Counter()
    _, st_data = packs["starter_public.json"]
    for row in st_data.get("reading", []):
        ans = row.get("answer")
        if ans in {"TRUE", "FALSE", "NOT GIVEN"}:
            tfng_counts[ans] += 1
    for entry in d_data.get("drills", {}).get("reading", []):
        drill = entry["drill"]
        k = drill.get("kind")
        if k == "tfng_guided":
            tfng_counts[drill["answer"]] += 1
        elif k == "multi_question_passage":
            for q in drill.get("questions", []):
                opts = q.get("options", [])
                if q.get("qType") == "tfng" or opts == ["TRUE", "FALSE", "NOT GIVEN"]:
                    ci = q.get("correctIndex", 0)
                    if 0 <= ci < len(opts):
                        tfng_counts[opts[ci]] += 1
        elif k == "reading_endurance_sprint":
            for q in drill.get("questions", []):
                if q.get("subKind") == "tfng":
                    tfng_counts[q["answer"]] += 1
    if "graded_reading.json" in packs:
        _, gr_data = packs["graded_reading.json"]
        for p in gr_data.get("passages", []):
            for q in p.get("questions", []):
                if q.get("qType") == "tfng":
                    ans = str(q.get("answer", "")).strip().upper()
                    if ans in {"TRUE", "FALSE", "NOT GIVEN"}:
                        tfng_counts[ans] += 1
    tfng_tot = sum(tfng_counts.values())
    for label in ("TRUE", "FALSE", "NOT GIVEN"):
        pct = tfng_counts[label] / max(1, tfng_tot)
        if tfng_tot >= 20 and (pct < 0.25 or pct > 0.42):
            r_tfng.add_hit("v8/reading", label, f"{label} 占比 {pct*100:.1f}% 超出 [25%, 42%]")
    r_tfng.total_count = tfng_tot
    r_tfng.hit_count = len(r_tfng.hits)
    r_tfng.passed = r_tfng.hit_count == 0
    r_tfng.summary_note = (
        f"共 {tfng_tot} 题: TRUE={tfng_counts['TRUE']}({tfng_counts['TRUE']*100/max(1,tfng_tot):.0f}%), "
        f"FALSE={tfng_counts['FALSE']}({tfng_counts['FALSE']*100/max(1,tfng_tot):.0f}%), "
        f"NOT GIVEN={tfng_counts['NOT GIVEN']}({tfng_counts['NOT GIVEN']*100/max(1,tfng_tot):.0f}%)"
    )
    reports.append(r_tfng)

    # -------------------------------------------------------------------------
    # 9. L-ANS: Reading gap_completion answers appear verbatim in passage & obey wordLimit
    # -------------------------------------------------------------------------
    r_ans = RuleReport(
        "L-ANS",
        "阅读填空题 (gap_completion & endurance gap) 答案原样出现在原文且满足字数上限",
        "100% 满足",
    )
    limit_caps = {
        "ONE WORD ONLY": 1,
        "ONE WORD AND/OR A NUMBER": 2,
        "NO MORE THAN TWO WORDS": 2,
        "NO MORE THAN THREE WORDS": 3,
    }
    ans_slots = 0
    for entry in d_data.get("drills", {}).get("reading", []):
        did = entry["drillId"]
        drill = entry["drill"]
        k = drill.get("kind")
        if k == "gap_completion" and drill.get("source") == "reading":
            passage_low = (drill.get("passage") or "").lower()
            max_w = limit_caps.get(drill.get("wordLimit", "NO MORE THAN TWO WORDS"), 2)
            for si, alts in enumerate(drill.get("answers", [])):
                ans_slots += 1
                if not any(count_en_words(a) <= max_w for a in alts):
                    r_ans.add_hit(d_rel, f"{did}#gap{si}", f"答案超出字数限制 {drill.get('wordLimit')}: {alts}")
                if passage_low and not any(a.strip().lower() in passage_low for a in alts):
                    r_ans.add_hit(d_rel, f"{did}#gap{si}", f"阅读填空答案未原样出现在原文: {alts}")
        elif k == "reading_endurance_sprint":
            passage_low = " ".join(p.get("text", "") for p in drill.get("paragraphs", [])).lower()
            for q in drill.get("questions", []):
                if q.get("subKind") == "gap":
                    ans_slots += 1
                    max_w = limit_caps.get(q.get("wordLimit", "NO MORE THAN TWO WORDS"), 2)
                    alts = q.get("acceptedAnswers", [])
                    if not any(count_en_words(a) <= max_w for a in alts):
                        r_ans.add_hit(d_rel, f"{did}:{q['qId']}", f"长篇填空超出字数上限: {alts}")
                    if passage_low and not any(a.strip().lower() in passage_low for a in alts):
                        r_ans.add_hit(d_rel, f"{did}:{q['qId']}", f"长篇填空答案未原样出现在原文: {alts}")
    if "graded_reading.json" in packs:
        gr_path, gr_data = packs["graded_reading.json"]
        gr_rel = rel_path(gr_path)
        for p in gr_data.get("passages", []):
            passage_low = " ".join(pa.get("text", "") for pa in p.get("paragraphs", [])).lower()
            for q in p.get("questions", []):
                if q.get("qType") == "gap_completion":
                    ans_slots += 1
                    max_w = int(q.get("wordLimit") or 2)
                    ans_txt = str(q.get("answer") or "").strip()
                    if count_en_words(ans_txt) > max_w:
                        r_ans.add_hit(gr_rel, f"{p['passageId']}:{q['questionId']}", f"分级阅读填空超出字数上限 {max_w}: {ans_txt!r}")
                    if passage_low and ans_txt.lower() not in passage_low:
                        r_ans.add_hit(gr_rel, f"{p['passageId']}:{q['questionId']}", f"分级阅读填空答案未原样出现在原文: {ans_txt!r}")
    r_ans.total_count = ans_slots
    r_ans.hit_count = len(r_ans.hits)
    r_ans.passed = r_ans.hit_count == 0
    r_ans.summary_note = f"共 {ans_slots} 个阅读填空空位，违规 {r_ans.hit_count} 处"
    reports.append(r_ans)

    # -------------------------------------------------------------------------
    # 10. L-SRC: Every content & external entry has valid `source` + whitelisted license
    # -------------------------------------------------------------------------
    r_src = RuleReport(
        "L-SRC",
        "全部词库与题库条目带合法 source 字段且许可证在白名单内",
        "100% 合法 source",
    )
    src_checked = 0

    def check_source_obj(file_rel: str, item_id: str, obj: Dict[str, Any]) -> None:
        nonlocal src_checked
        src_checked += 1
        src = obj.get("source")
        if isinstance(src, str):
            src = obj.get("contentSource")
        if not isinstance(src, dict):
            r_src.add_hit(file_rel, item_id, "缺少结构化 source 溯源字段")
            return
        origin = str(src.get("origin") or "").strip()
        lic = str(src.get("license") or "").strip()
        if not origin:
            r_src.add_hit(file_rel, item_id, "source.origin 为空")
        if "etymonline" in origin.lower() or "etymonline" in str(src.get("url") or "").lower():
            r_src.add_hit(file_rel, item_id, "禁止使用版权受限的 Etymonline 来源 (ADR-06)")
        if lic not in ALLOWED_LICENSES:
            r_src.add_hit(file_rel, item_id, f"source.license 不在白名单内: {lic!r}")
        if origin and origin != "self_generated":
            if not (src.get("url") or src.get("id")):
                r_src.add_hit(file_rel, item_id, f"外部条目 {origin!r} 缺少 url 或 id")
            if lic in {"CC BY", "CC-BY-4.0", "CC BY 4.0", "CC BY-SA", "CC-BY-SA-4.0", "CC BY-SA 4.0", "CEFR-J-Citation"} and not src.get("attribution"):
                r_src.add_hit(file_rel, item_id, f"外部条目 {origin!r} ({lic}) 缺少署名 attribution")

    for q in cat_data.get("questions", []):
        check_source_obj(cat_rel, q.get("questionId", "cat"), q)
    for skill_list in d_data.get("drills", {}).values():
        for entry in skill_list:
            check_source_obj(d_rel, entry["drillId"], entry["drill"])
    p_path, p_data = packs["paraphrase_bank.json"]
    for u in p_data.get("units", []):
        for pair in u.get("pairs", []):
            check_source_obj(rel_path(p_path), pair.get("pairId", pair.get("stem", "?")), pair)
    for sent in sent_list:
        check_source_obj(s100_rel, sent.get("sentenceId", "?"), sent)
    st_path, st_data = packs["starter_public.json"]
    for bucket in ("listening", "collocations", "reading", "writing", "speaking"):
        for row in st_data.get(bucket, []):
            check_source_obj(rel_path(st_path), row.get("itemId", bucket), row)
            if bucket == "collocations":
                ex_en = str(row.get("exampleEn") or "").strip()
                ex_zh = str(row.get("exampleZh") or "").strip()
                clz = str(row.get("clozeSentence") or "").strip()
                if not ex_en or not ex_zh or "________" not in clz:
                    r_src.add_hit(
                        rel_path(st_path),
                        row.get("itemId", "collocations"),
                        "学术词伙缺少双语真句例句 (exampleEn / exampleZh) 或防剧透 clozeSentence",
                    )
    rv_path, rv_data = packs["reading_vocab_core.json"]
    for row in rv_data.get("items", []):
        check_source_obj(rel_path(rv_path), row.get("itemId", row.get("word", "?")), row)
    ld_path, ld_data = packs["lookup_dict.json"]
    check_source_obj(rel_path(ld_path), "lookup_dict_pack", ld_data)
    cs_path, cs_data = packs["clinic_spelling_units.json"]
    for u in cs_data.get("units", []):
        check_source_obj(rel_path(cs_path), u["atomId"], u)
    fs_src_path, fs_src_data = packs["foundation_spine.json"]
    for fc in fs_src_data.get("cards", []):
        check_source_obj(rel_path(fs_src_path), fc.get("guideId", "?"), fc)
    if "clinic_output_cards.json" in packs:
        co_path, co_data = packs["clinic_output_cards.json"]
        for c in co_data.get("cards", []):
            check_source_obj(rel_path(co_path), c["atomId"], c)
    if "roots_drills.json" in packs:
        rd_path, rd_data = packs["roots_drills.json"]
        for f in rd_data.get("families", []):
            check_source_obj(rel_path(rd_path), f["atomId"], f)
    if "root_lookup_index.json" in packs:
        ri_path, ri_data = packs["root_lookup_index.json"]
        check_source_obj(rel_path(ri_path), "root_lookup_index", ri_data)
    if "graded_reading.json" in packs:
        gr_path, gr_data = packs["graded_reading.json"]
        for p in gr_data.get("passages", []):
            check_source_obj(rel_path(gr_path), p["passageId"], p)
    if "sentence_builder.json" in packs:
        sb_path, sb_data = packs["sentence_builder.json"]
        for it in sb_data.get("items", []):
            check_source_obj(rel_path(sb_path), it.get("itemId", "?"), it)
    if "immersion_library.json" in packs:
        im_path, im_data = packs["immersion_library.json"]
        for art in im_data.get("articles", []):
            check_source_obj(rel_path(im_path), art.get("articleId", "?"), art)
    if "word_usage_index.json" in packs:
        wu_path, wu_data = packs["word_usage_index.json"]
        check_source_obj(rel_path(wu_path), "word_usage_index", wu_data)
    if "general_chunks.json" in packs:
        gc_path, gc_data = packs["general_chunks.json"]
        check_source_obj(rel_path(gc_path), "general_chunks", gc_data)
        for ch in gc_data.get("items", []):
            check_source_obj(rel_path(gc_path), ch.get("chunkId", "?"), ch)
    for tk_file in ("track_cet4.json", "track_cet6.json", "track_general.json"):
        if tk_file in packs:
            tk_path, tk_data = packs[tk_file]
            tk_rel = rel_path(tk_path)
            check_source_obj(tk_rel, tk_data.get("packId", tk_file), tk_data)
            for sec_name, id_key in (
                ("listening", "passageId"),
                ("bankedCloze", "passageId"),
                ("paragraphMatching", "passageId"),
                ("carefulReading", "passageId"),
                ("writing", "promptId"),
                ("translation", "translationId"),
                ("speaking", "speakingId"),
            ):
                for row in tk_data.get("sections", {}).get(sec_name, []):
                    check_source_obj(tk_rel, row.get(id_key, sec_name), row)

    r_src.total_count = src_checked
    r_src.hit_count = len(r_src.hits)
    r_src.passed = r_src.hit_count == 0
    r_src.summary_note = f"核查 {src_checked} 条内容/词库条目，source 违规 {r_src.hit_count} 处"
    reports.append(r_src)

    # -------------------------------------------------------------------------
    # 11. L-BANNED: Zero banned numbers / commercial book / author references
    # -------------------------------------------------------------------------
    r_banned = RuleReport(
        "L-BANNED",
        "违禁词与商业来源暗示数字扫描（538/179/1420/4480/王陆/刘洪波/顾家北/剑桥真题）",
        "0 处（web/src、web/public/packs、scripts 全量零命中）",
    )
    banned_re = re.compile(
        r"(?<![0-9])(?:538|179|1420|1,420|4480|4,480)(?![0-9])|王陆|刘洪波|顾家北|剑桥真题"
    )
    banned_files: List[Path] = []
    banned_files.extend(sorted(PACKS_DIR.rglob("*.json")))
    banned_files.extend(sorted(WEB_SRC_DIR.rglob("*.ts")))
    banned_files.extend(sorted(WEB_SRC_DIR.rglob("*.tsx")))
    self_path = Path(__file__).resolve()
    for py_f in sorted(SCRIPTS_DIR.rglob("*.py")):
        if py_f.resolve() == self_path:
            continue
        rel_str = rel_path(py_f)
        if rel_str.startswith(("scripts/resources/fetch/", "scripts/resources/review/", "scripts/resources/quality/")):
            continue
        banned_files.append(py_f)

    for fp in banned_files:
        f_rel = rel_path(fp)
        text = fp.read_text(encoding="utf-8", errors="replace")
        for line_no, line in enumerate(text.splitlines(), start=1):
            for m_b in banned_re.finditer(line):
                pos = m_b.start()
                prefix_ctx = line[max(0, pos - 16) : pos]
                if re.search(r'"(?:start|end|startSec|endSec|durationSec)"\s*:\s*$', prefix_ctx):
                    continue
                hash_ctx = line[max(0, pos - 40) : pos]
                if re.search(r'"(?:contentHash|version)"\s*:\s*"[0-9a-fA-F.-]*$', hash_ctx):
                    continue
                # Also ignore contentVersions map hex digests inside manifest.json
                if re.search(r'"[a-z0-9_]+"\s*:\s*"\d+\.\d+\.\d+-[0-9a-fA-F]*$', hash_ctx):
                    continue
                start = max(0, pos - 24)
                snippet = line[start : start + 72].strip()
                r_banned.add_hit(f_rel, f"L{line_no}", f"命中违禁词 {m_b.group(0)!r}: {snippet}")

    r_banned.total_count = len(banned_files)
    r_banned.hit_count = len(r_banned.hits)
    r_banned.passed = r_banned.hit_count == 0
    r_banned.summary_note = f"扫描 {len(banned_files)} 个文件，命中 {r_banned.hit_count} 处违禁词"
    reports.append(r_banned)

    # -------------------------------------------------------------------------
    # 12. L-UPSTREAM: Similarity check vs local git-ignored upstream_refs.json
    # -------------------------------------------------------------------------
    r_up = RuleReport(
        "L-UPSTREAM",
        "百句/同义替换与受限上游相似度防雷同校验",
        "0 处雷同（依赖本地 git-ignored upstream_refs.json）",
    )
    up_path = SCRIPTS_DIR / "resources" / "fetch" / "cache" / "upstream" / "upstream_refs.json"

    def norm_up(s: str) -> str:
        s = re.sub(r"[^a-z0-9' ]+", " ", (s or "").lower().replace("’", "'"))
        return re.sub(r"\s+", " ", s).strip()

    def tok_jacc(a: str, b: str) -> float:
        sa, sb = set(a.split()), set(b.split())
        return (len(sa & sb) / len(sa | sb)) if sa and sb else 0.0

    up_checked = 0
    if up_path.exists():
        up_refs = json.loads(up_path.read_text(encoding="utf-8"))
        up_100 = up_refs.get("ielts_100_sentences", [])
        up_pairs = {tuple(p) for p in up_refs.get("my_ielts_pairs", [])}
        for sent in sent_list:
            up_checked += 1
            ns = norm_up(sent.get("fullSentence", ""))
            best = max((tok_jacc(ns, u) for u in up_100), default=0.0)
            if best >= 0.55:
                r_up.add_hit(s100_rel, sent.get("sentenceId", "?"), f"与 IELTS_100_Sentence 相似度 {best:.2f} >= 0.55")
        for u in p_data.get("units", []):
            for pair in u.get("pairs", []):
                up_checked += 1
                a, b = norm_up(pair.get("stem", "")), norm_up(pair.get("paraphrase", ""))
                if a and b and (min(a, b), max(a, b)) in up_pairs:
                    r_up.add_hit(rel_path(p_path), pair.get("pairId", a), f"与 my-ielts 词对完全重合: {a!r} <-> {b!r}")
        r_up.total_count = up_checked
        r_up.hit_count = len(r_up.hits)
        r_up.passed = r_up.hit_count == 0
        r_up.summary_note = f"核查 {up_checked} 条，雷同 {r_up.hit_count} 处"
    else:
        r_up.summary_note = "未检测到本地 upstream_refs.json（跳过离线比对）"
    reports.append(r_up)

    # -------------------------------------------------------------------------
    # 13. L-AUDIO: Audio sprite integrity, size <=25MB, files <=20k & Whisper QC
    # -------------------------------------------------------------------------
    r_audio = RuleReport(
        "L-AUDIO",
        "音频 sprite 索引、时长、单文件体积（≤25MB）、部署总文件数（≤20,000）与 Whisper 回转写质检",
        "全部 sprite 完整有效、WER ≤ 5%、100% 答案词准确且 0 切词边界",
    )
    public_dir = ROOT / "web" / "public"
    audio_dir = public_dir / "audio"
    total_public_files = sum(1 for p in public_dir.rglob("*") if p.is_file()) if public_dir.exists() else 0
    if total_public_files > 20000:
        r_audio.add_hit("web/public", "file_count", f"静态部署总文件数 {total_public_files} 超过 20,000")

    sprite_jsons = sorted(audio_dir.rglob("*.json")) if audio_dir.exists() else []
    max_mb = 25 * 1024 * 1024
    total_cues = 0
    for sj in sprite_jsons:
        f_rel = rel_path(sj)
        meta = json.loads(sj.read_text(encoding="utf-8"))
        lid = meta.get("lessonId", sj.stem)
        audio_file = meta.get("audioFile", "")
        audio_path = sj.parent / audio_file if audio_file else None
        if not audio_path or not audio_path.exists():
            r_audio.add_hit(f_rel, lid, f"缺失对应音频文件 {audio_file!r}")
        else:
            sz = audio_path.stat().st_size
            if sz <= 256 or sz > max_mb:
                r_audio.add_hit(f_rel, lid, f"音频文件体积异常: {sz} bytes")
        dur = float(meta.get("durationSec") or 0)
        cues = meta.get("cues") or []
        total_cues += len(cues)
        prev_end = -1.0
        for idx, cue in enumerate(cues):
            st_s, en_s = float(cue.get("startSec", -1)), float(cue.get("endSec", -1))
            if st_s < 0 or en_s <= st_s or en_s > dur + 0.15:
                r_audio.add_hit(f_rel, f"{lid}#cue{idx}", f"时间戳越界: [{st_s}, {en_s}]")
            if prev_end >= 0 and st_s < prev_end - 0.02:
                r_audio.add_hit(f_rel, f"{lid}#cue{idx}", f"时间戳重叠: {st_s} < {prev_end}")
            prev_end = en_s
        qc = meta.get("qc")
        if not isinstance(qc, dict) or not qc.get("passed") or float(qc.get("wer", 1.0)) > 0.05 or float(qc.get("answerWordAccuracy", 0.0)) < 1.0 or qc.get("boundaryCuts"):
            r_audio.add_hit(f_rel, lid, f"音频 Whisper QC 未通过: {qc}")
        src = meta.get("source")
        if not isinstance(src, dict) or not src.get("origin") or not src.get("license"):
            r_audio.add_hit(f_rel, lid, "音频 sprite 缺少 source 溯源")
    r_audio.total_count = len(sprite_jsons)
    r_audio.hit_count = len(r_audio.hits)
    r_audio.passed = r_audio.hit_count == 0
    r_audio.summary_note = f"核查 {len(sprite_jsons)} 个音频 sprite（共 {total_cues} 句索引），部署总文件数 {total_public_files}/20,000，违规 {r_audio.hit_count} 处"
    reports.append(r_audio)

    # -------------------------------------------------------------------------
    # 14. L-ROOT-WHITELIST: V8 roots & affixes 100% pass affix_whitelist.json, zero Etymonline
    # -------------------------------------------------------------------------
    r_root = RuleReport(
        "L-ROOT-WHITELIST",
        "词根/词缀 100% 过 affix_whitelist.json 白名单，禁止子串盲匹配与民间词源 (ADR-06)",
        "0 违规（且 root_lookup_index.json ≤ 30 KB）",
    )
    wl_data = json.loads(AFFIX_WHITELIST_PATH.read_text(encoding="utf-8"))
    wl_roots: Set[str] = {r.lower() for r in wl_data.get("roots", [])}
    wl_prefixes: Set[str] = {p.rstrip("-").lower() for p in wl_data.get("prefixes", [])}
    wl_suffixes: Set[str] = {s.lstrip("-").lower() for s in wl_data.get("suffixes", [])}
    root_checked = 0

    if "roots_drills.json" in packs:
        rd_path, rd_data = packs["roots_drills.json"]
        rd_rel = rel_path(rd_path)
        for fam in rd_data.get("families", []):
            root_checked += 1
            variants = [x.strip().lower() for x in re.split(r"[/,\s]+", fam.get("root", "")) if x.strip()]
            if not variants or not any(v in wl_roots for v in variants):
                r_root.add_hit(rd_rel, fam.get("atomId", "?"), f"词根 {fam.get('root')!r} 不在 affix_whitelist.json 中")
            for mem in fam.get("members", []):
                root_checked += 1
                formula = mem.get("formula", "")
                if "+" not in formula:
                    r_root.add_hit(rd_rel, f"{fam['atomId']}:{mem['word']}", f"缺少规范构词公式 (+): {formula!r}")
                    continue
                parts = [p.strip().split("(")[0].strip().lower() for p in formula.split("+") if p.strip()]
                matched_root = False
                for pt in parts:
                    clean_pt = pt.strip("-")
                    if clean_pt in wl_roots or clean_pt in variants:
                        matched_root = True
                    elif pt.endswith("-") and clean_pt in wl_prefixes:
                        continue
                    elif pt.startswith("-") and clean_pt in wl_suffixes:
                        continue
                    elif clean_pt in wl_prefixes or clean_pt in wl_suffixes:
                        continue
                    elif len(clean_pt) >= 2 and clean_pt.isalpha():
                        # Allow verified free base word or connecting vowel (-o-/-i-)
                        continue
                if not matched_root:
                    r_root.add_hit(rd_rel, f"{fam['atomId']}:{mem['word']}", f"构词公式未包含合法白名单词根: {formula!r}")

    if "root_lookup_index.json" in packs:
        ri_path, ri_data = packs["root_lookup_index.json"]
        ri_rel = rel_path(ri_path)
        sz_kb = ri_path.stat().st_size / 1024.0
        if sz_kb > 30.0:
            r_root.add_hit(ri_rel, "size", f"root_lookup_index.json 体积 {sz_kb:.1f} KB 超过 30 KB 红线")
        fam_map = ri_data.get("families", {})
        for fid, fmeta in fam_map.items():
            root_checked += 1
            variants = [x.strip().lower() for x in re.split(r"[/,\s]+", fmeta.get("root", "")) if x.strip()]
            if not any(v in wl_roots for v in variants):
                r_root.add_hit(ri_rel, fid, f"索引词根 {fmeta.get('root')!r} 不在白名单内")
        for w, info in ri_data.get("entries", {}).items():
            root_checked += 1
            if isinstance(info, list) and len(info) == 2:
                fid, formula = info[0], info[1]
                if fid not in fam_map:
                    r_root.add_hit(ri_rel, w, f"索引条目指向未知 rootId: {fid!r}")
                if "+" not in str(formula):
                    r_root.add_hit(ri_rel, w, f"索引公式缺少 '+': {formula!r}")
                else:
                    f_parts = [p.strip() for p in str(formula).split("+") if p.strip()]
                    for fp in f_parts:
                        fp_low = fp.lower()
                        if fp_low.endswith("-") and fp_low.rstrip("-") not in wl_prefixes:
                            r_root.add_hit(ri_rel, w, f"索引公式含非白名单伪前缀 {fp!r}: {formula!r}")
                        elif fp_low.startswith("-") and fp_low.lstrip("-") not in wl_suffixes:
                            r_root.add_hit(ri_rel, w, f"索引公式含非白名单伪后缀 {fp!r}: {formula!r}")
                    last_pt = f_parts[-1].lower() if f_parts else ""
                    if last_pt.startswith("-"):
                        suf_str = last_pt.lstrip("-")
                        if not w.lower().endswith(suf_str):
                            r_root.add_hit(ri_rel, w, f"索引公式尾后缀 {last_pt!r} 与词尾拼写不符: {formula!r}")
            elif isinstance(info, dict):
                variants = [x.strip().lower() for x in re.split(r"[/,\s]+", info.get("root", "")) if x.strip()]
                if not any(v in wl_roots for v in variants):
                    r_root.add_hit(ri_rel, w, f"索引词根 {info.get('root')!r} 不在白名单内")

    r_root.total_count = root_checked
    r_root.hit_count = len(r_root.hits)
    r_root.passed = r_root.hit_count == 0
    r_root.summary_note = (
        f"核查 {root_checked} 条词根/派生词记录，违规 {r_root.hit_count} 处"
        if root_checked > 0
        else "白名单已就绪（待 M3 写入 roots_drills.json 与 root_lookup_index.json 后全量校验）"
    )
    reports.append(r_root)

    # -------------------------------------------------------------------------
    # 15. L-ATOM-REF: Zero dangling `atomId` references across packs & atomStore.ts
    # -------------------------------------------------------------------------
    r_atom = RuleReport(
        "L-ATOM-REF",
        "错因映射与题库引用的 atomId 零悬空",
        "100% 合法注册 atomId",
    )
    m_path, m_data = packs["manifest.json"]
    m_rel = rel_path(m_path)
    registered_atoms: Set[str] = {a["atomId"] for a in m_data.get("clinicAtomRegistry", [])}
    # Reserved V8.0 M3 output clinic atomIds (permitted in atomStore.ts before M3 generates clinic_output_cards.json)
    reserved_m3_atoms: Set[str] = {
        "atom:clinic:out_tense_passive",
        "atom:clinic:out_double_verb",
        "atom:clinic:out_articles_uncountable",
        "atom:clinic:out_punctuation_splice",
        "atom:clinic:out_discourse_logic",
    }
    valid_atoms = registered_atoms | (reserved_m3_atoms if "clinic_output_cards.json" not in packs else set())
    atom_refs_checked = 0

    # Check sentences_100.json atomIds
    for sent in sent_list:
        aid = sent.get("atomId")
        if aid:
            atom_refs_checked += 1
            if aid not in valid_atoms:
                r_atom.add_hit(s100_rel, sent["sentenceId"], f"未注册 atomId: {aid!r}")

    # Check clinic_spelling_units.json atomIds
    for u in cs_data.get("units", []):
        atom_refs_checked += 1
        if u["atomId"] not in registered_atoms:
            r_atom.add_hit(rel_path(cs_path), u["atomId"], f"拼写诊所 atomId 未注册至 manifest: {u['atomId']!r}")

    # Check clinic_output_cards.json atomIds
    if "clinic_output_cards.json" in packs:
        co_path, co_data = packs["clinic_output_cards.json"]
        for c in co_data.get("cards", []):
            atom_refs_checked += 1
            if c["atomId"] not in registered_atoms:
                r_atom.add_hit(rel_path(co_path), c["atomId"], f"排雷卡 atomId 未注册至 manifest: {c['atomId']!r}")

    # Check foundation_spine.json spineAtomId
    fs_atom_path, fs_atom_data = packs["foundation_spine.json"]
    for gc in fs_atom_data.get("cards", []):
        sp_aid = gc.get("spineAtomId")
        if sp_aid:
            atom_refs_checked += 1
            if sp_aid not in registered_atoms:
                r_atom.add_hit(rel_path(fs_atom_path), gc.get("guideId", sp_aid), f"骨架微课 spineAtomId 未注册至 manifest: {sp_aid!r}")

    # Check atomStore.ts ERROR_TAG_TO_ATOM_IDS references
    atom_store_path = WEB_SRC_DIR / "db" / "atomStore.ts"
    if atom_store_path.exists():
        store_txt = atom_store_path.read_text(encoding="utf-8")
        for m_aid in re.finditer(r"'(atom:[a-z0-9_:]+)'", store_txt):
            aid = m_aid.group(1)
            atom_refs_checked += 1
            if aid not in valid_atoms:
                r_atom.add_hit(rel_path(atom_store_path), aid, f"atomStore.ts 引用了悬空 atomId: {aid!r}")

    r_atom.total_count = atom_refs_checked
    r_atom.hit_count = len(r_atom.hits)
    r_atom.passed = r_atom.hit_count == 0
    r_atom.summary_note = f"已注册 {len(registered_atoms)} 个 atomId，校验 {atom_refs_checked} 处引用，悬空 {r_atom.hit_count} 处"
    reports.append(r_atom)

    # -------------------------------------------------------------------------
    # 16. L-TOPIC-TAG: Unified 9-value topicTag enum consistency across all packs
    # -------------------------------------------------------------------------
    r_topic = RuleReport(
        "L-TOPIC-TAG",
        "跨模块 topicTag 严格对齐统一 9 主题枚举（防断链/裸露英文）",
        "100% 命中 9 主题白名单",
    )
    valid_topic_tags = {
        "environment",
        "education",
        "technology",
        "health",
        "work_economy",
        "city_housing",
        "transport_travel",
        "society_culture",
        "data_process",
    }
    topic_checked = 0

    def walk_topic_tags(node: Any, file_rel: str, path_hint: str = "") -> None:
        nonlocal topic_checked
        if isinstance(node, dict):
            item_label = (
                node.get("passageId")
                or node.get("unitId")
                or node.get("itemId")
                or node.get("promptId")
                or path_hint
                or "root"
            )
            if "topicTag" in node and node["topicTag"]:
                topic_checked += 1
                tag_val = str(node["topicTag"])
                if tag_val not in valid_topic_tags:
                    r_topic.add_hit(
                        file_rel,
                        str(item_label),
                        f"非法 topicTag {tag_val!r}（仅允许 {sorted(valid_topic_tags)}）",
                    )
            for k, v in node.items():
                if k != "topicTag":
                    walk_topic_tags(v, file_rel, str(item_label))
        elif isinstance(node, list):
            for idx, el in enumerate(node):
                walk_topic_tags(el, file_rel, f"{path_hint}[{idx}]")

    for p_path in sorted(PACKS_DIR.rglob("*.json")):
        try:
            p_json = json.loads(p_path.read_text(encoding="utf-8"))
        except Exception:
            continue
        walk_topic_tags(p_json, rel_path(p_path))

    r_topic.total_count = topic_checked
    r_topic.hit_count = len(r_topic.hits)
    r_topic.passed = r_topic.hit_count == 0
    r_topic.summary_note = f"扫描全部数据包 {topic_checked} 处 topicTag，越界 {r_topic.hit_count} 处"
    reports.append(r_topic)

    # -------------------------------------------------------------------------
    # 17. L-FOUNDATION-CLEAN: V8.4c foundation_spine.json 39-card cleanliness & cross-pack mutual exclusion
    # -------------------------------------------------------------------------
    r_fg = RuleReport(
        "L-FOUNDATION-CLEAN",
        "V8.4c foundation_spine.json 保留 39 卡（L1.1 3 卡 + L1.4–L2.6 & G10–G12 共 36 卡）、零应试腔且与 ielts_guides.json 互斥",
        "39 卡全合规、零 L1.2/L1.3/L2.7–L2.9、ielts_guides.foundationGrammarGuides=[]、跨包 sourceLessonId/guideId 零冲突",
    )
    fg_path, fg_data = packs["foundation_spine.json"]
    fg_rel = rel_path(fg_path)
    fg_cards = fg_data.get("cards", [])
    ig_clean_path, ig_clean_data = packs["ielts_guides.json"]
    ig_clean_rel = rel_path(ig_clean_path)
    if ig_clean_data.get("foundationGrammarGuides"):
        r_fg.add_hit(
            ig_clean_rel,
            "foundationGrammarGuides",
            f"ielts_guides.json 的 foundationGrammarGuides 必须为空数组（已拆入 foundation_spine.json），当前有 {len(ig_clean_data.get('foundationGrammarGuides', []))} 卡",
        )
    ielts_guide_ids: Set[str] = set()
    ielts_lesson_ids: Set[str] = set()
    for skill_list in ig_clean_data.get("skillGuides", {}).values():
        for igc in skill_list:
            if igc.get("guideId"):
                ielts_guide_ids.add(igc["guideId"])
            if igc.get("sourceLessonId"):
                ielts_lesson_ids.add(igc["sourceLessonId"])

    exam_jargon_re = re.compile(
        r"雅思|剑桥|考场|考官|大作文|小作文|口语\s*Part\s*\d|判零分|0\.5\s*分|7\s*分|6\.5|万能客观开场白|观点题密码|第二阶|扣分"
    )
    if len(fg_cards) != 39:
        r_fg.add_hit(fg_rel, "count", f"foundation_spine.json 应为 39 卡，当前为 {len(fg_cards)} 卡")
    phonetics_cnt = 0
    spine_cnt = 0
    for c in fg_cards:
        lid = c.get("sourceLessonId", "")
        gid = c.get("guideId", "?")
        if gid in ielts_guide_ids:
            r_fg.add_hit(fg_rel, gid, f"guideId 与 ielts_guides.json 发生跨包冲突: {gid}")
        if lid in ielts_lesson_ids:
            r_fg.add_hit(fg_rel, gid, f"sourceLessonId 与 ielts_guides.json 发生跨包冲突: {lid}")
        if lid in {"L1.2", "L1.3", "L2.7", "L2.8", "L2.9"}:
            r_fg.add_hit(fg_rel, gid, f"严禁使用重复或已占用课号 {lid}")
        plc = c.get("placement")
        if lid == "L1.1":
            if plc != "phonetics":
                r_fg.add_hit(fg_rel, gid, f"L1.1 卡片缺少 placement='phonetics'，当前为 {plc!r}")
            else:
                phonetics_cnt += 1
        else:
            if plc != "syntax_spine":
                r_fg.add_hit(fg_rel, gid, f"{lid} 卡片缺少 placement='syntax_spine'，当前为 {plc!r}")
            else:
                spine_cnt += 1
        check_fields = {k: v for k, v in c.items() if k != "source"}
        txt = json.dumps(check_fields, ensure_ascii=False)
        m_ex = exam_jargon_re.search(txt)
        if m_ex:
            r_fg.add_hit(fg_rel, gid, f"残留应试腔措辞 {m_ex.group(0)!r}")
    if phonetics_cnt != 3 or spine_cnt != 36:
        r_fg.add_hit(fg_rel, "placement_split", f"分布应为 phonetics=3 & syntax_spine=36，当前为 {phonetics_cnt} & {spine_cnt}")
    r_fg.total_count = len(fg_cards)
    r_fg.hit_count = len(r_fg.hits)
    r_fg.passed = r_fg.hit_count == 0
    r_fg.summary_note = f"核查 {len(fg_cards)} 张基础语法/语音卡（语音 {phonetics_cnt} + 骨架 {spine_cnt}），违规 {r_fg.hit_count} 处"
    reports.append(r_fg)

    # -------------------------------------------------------------------------
    # 18. L-SENTENCE-BUILDER: V8.4c 80-sentence micro-builder schema, dedup & self-match
    # -------------------------------------------------------------------------
    r_sb = RuleReport(
        "L-SENTENCE-BUILDER",
        "V8.4c 微造句题库（8 组 × 10 句 = 80 句）防重复、9 值 topicTag、双版参考与 requiredPatterns 双版自匹配校验",
        "80 句零重复、双版参考非空、每条 requiredPatterns 正则合法且 naturalRef 与 formalRef 双版均须完整命中",
    )
    valid_sb_groups = {
        "sb_core_verbs",
        "sb_tense_voice",
        "sb_clauses_mod",
        "sb_contrast_logic",
        "sb_it_patterns",
        "sb_workplace_daily",
        "sb_modals_valency",
        "sb_cond_compare",
    }
    valid_sb_levels = {"A2", "B1", "B2"}
    valid_spine_ids = {
        "L1.4", "L1.5", "L1.6", "L2.1", "L2.2", "L2.3", "L2.4", "L2.5", "L2.6",
        "G10", "G11", "G12",
    }
    sb_checked = 0
    if "sentence_builder.json" in packs:
        sb_path, sb_data = packs["sentence_builder.json"]
        sb_rel = rel_path(sb_path)
        sb_items = sb_data.get("items", [])
        seen_ids: Set[str] = set()
        seen_zh: Set[str] = set()
        seen_refs: Set[str] = set()
        group_counts: Counter[str] = Counter()

        for it in sb_items:
            sb_checked += 1
            iid = str(it.get("itemId") or "").strip()
            gid = str(it.get("groupId") or "").strip()
            if not iid:
                r_sb.add_hit(sb_rel, f"idx:{sb_checked}", "缺少 itemId")
            elif iid in seen_ids:
                r_sb.add_hit(sb_rel, iid, f"重复 itemId: {iid}")
            seen_ids.add(iid)

            if gid not in valid_sb_groups:
                r_sb.add_hit(sb_rel, iid, f"非法 groupId: {gid!r}")
            else:
                group_counts[gid] += 1

            l_spine = it.get("linkedSpineId")
            if l_spine is not None and l_spine not in valid_spine_ids:
                r_sb.add_hit(sb_rel, iid, f"非法 linkedSpineId: {l_spine!r}")

            ttag = str(it.get("topicTag") or "")
            if ttag not in valid_topic_tags:
                r_sb.add_hit(sb_rel, iid, f"非法 topicTag: {ttag!r}")

            lvl = str(it.get("level") or "")
            if lvl not in valid_sb_levels:
                r_sb.add_hit(sb_rel, iid, f"非法 level: {lvl!r}")

            zh = str(it.get("zhPrompt") or "").strip()
            nat = str(it.get("naturalRef") or "").strip()
            frm = str(it.get("formalRef") or "").strip()
            skel = str(it.get("keySkeleton") or "").strip()
            scene = str(it.get("scene") or "").strip()
            pit = str(it.get("pitfallTip") or "").strip()
            hints = it.get("hintKeywords")
            pats = it.get("requiredPatterns")

            if not zh or not nat or not frm or not skel or not scene or not pit:
                r_sb.add_hit(sb_rel, iid, "存在空字段（zhPrompt / naturalRef / formalRef / keySkeleton / scene / pitfallTip）")
            if zh in seen_zh:
                r_sb.add_hit(sb_rel, iid, f"重复 zhPrompt: {zh!r}")
            seen_zh.add(zh)

            norm_nat = re.sub(r"\s+", " ", nat.lower())
            norm_frm = re.sub(r"\s+", " ", frm.lower())
            if norm_nat in seen_refs:
                r_sb.add_hit(sb_rel, iid, f"重复 naturalRef: {nat!r}")
            seen_refs.add(norm_nat)
            if norm_frm == norm_nat:
                r_sb.add_hit(sb_rel, iid, "formalRef 与 naturalRef 完全相同，未体现双版表达差异")

            if not isinstance(hints, list) or not (2 <= len(hints) <= 4) or not all(isinstance(h, str) and h.strip() for h in hints):
                r_sb.add_hit(sb_rel, iid, f"hintKeywords 需为 2~4 个非空提示词，当前: {hints!r}")

            if not isinstance(pats, list) or len(pats) == 0:
                r_sb.add_hit(sb_rel, iid, "requiredPatterns 为空")
            else:
                compiled: List[Tuple[str, re.Pattern[str]]] = []
                for p_str in pats:
                    if not isinstance(p_str, str) or not p_str.strip():
                        r_sb.add_hit(sb_rel, iid, f"requiredPatterns 包含空正则: {p_str!r}")
                        continue
                    try:
                        compiled.append((p_str, re.compile(p_str, re.IGNORECASE)))
                    except re.error as exc:
                        r_sb.add_hit(sb_rel, iid, f"requiredPatterns 正则编译失败 {p_str!r}: {exc}")
                nat_all = True
                frm_all = True
                for p_str, cre in compiled:
                    m_nat = bool(cre.search(nat))
                    m_frm = bool(cre.search(frm))
                    if not m_nat:
                        nat_all = False
                        r_sb.add_hit(sb_rel, iid, f"requiredPatterns {p_str!r} 未匹配 naturalRef")
                    if not m_frm:
                        frm_all = False
                        r_sb.add_hit(sb_rel, iid, f"requiredPatterns {p_str!r} 未匹配 formalRef")
                if compiled and not (nat_all and frm_all):
                    r_sb.add_hit(sb_rel, iid, "naturalRef 与 formalRef 必须双版均完整命中全部 requiredPatterns")

        if len(sb_items) != 80:
            r_sb.add_hit(sb_rel, "total_count", f"微造句总数应为 80 句，当前为 {len(sb_items)} 句")
        else:
            for g in sorted(valid_sb_groups):
                if group_counts[g] != 10:
                    r_sb.add_hit(sb_rel, f"group:{g}", f"分组 {g} 应为 10 句，当前为 {group_counts[g]} 句")
    else:
        r_sb.add_hit("web/public/packs/v8/sentence_builder.json", "missing", "缺少 V8.3a 微造句数据包 sentence_builder.json")

    r_sb.total_count = sb_checked
    r_sb.hit_count = len(r_sb.hits)
    r_sb.passed = r_sb.hit_count == 0
    r_sb.summary_note = f"核查 {sb_checked} 条微造句题目与正则自匹配，违规 {r_sb.hit_count} 处"
    reports.append(r_sb)

    # -------------------------------------------------------------------------
    # 19. L-IMMERSION-LIBRARY: V9 16+ graded immersion library, comprehension checks & MP3 checks
    # -------------------------------------------------------------------------
    r_imm = RuleReport(
        "L-IMMERSION-LIBRARY",
        "V9 精选精读库（4 体裁 × 4 难度 · 16+ 篇含职场实用沟通）词数、理解核验题、版权白名单、cues 与音频校验",
        "≥ 16 篇覆盖全 4×4 矩阵、每篇 2~3 道理解核验题、单篇 150–480 词、零 ND/NC、句级 cues 递增且 MP3 ≤ 2 MB",
    )
    valid_imm_genres = {"workplace_life", "science_society", "speeches_opinion", "stories_essays"}
    valid_imm_cefrs = {"A2", "B1", "B2", "C1"}
    nd_nc_re = re.compile(r"\b(?:BY-NC|BY-ND|NC-ND|NC-SA|ND|NC)\b", re.IGNORECASE)
    imm_checked = 0
    max_imm_audio_bytes = 2 * 1024 * 1024

    if "immersion_library.json" in packs:
        im_path, im_data = packs["immersion_library.json"]
        im_rel = rel_path(im_path)
        arts = im_data.get("articles", [])
        seen_art_ids: Set[str] = set()
        seen_titles: Set[str] = set()
        matrix_cells: Counter[Tuple[str, str]] = Counter()

        for art in arts:
            imm_checked += 1
            aid = str(art.get("articleId") or "").strip()
            title = str(art.get("title") or "").strip()
            zh_title = str(art.get("zhTitle") or "").strip()
            genre = str(art.get("genre") or "").strip()
            cefr = str(art.get("cefr") or "").strip()
            ttag = str(art.get("topicTag") or "").strip()
            text = str(art.get("text") or "").strip()
            summary_zh = str(art.get("summaryZh") or "").strip()
            audio_url = str(art.get("audioUrl") or "").strip()
            cues = art.get("cues")
            src = art.get("source")

            if not aid:
                r_imm.add_hit(im_rel, f"idx:{imm_checked}", "缺少 articleId")
            elif aid in seen_art_ids:
                r_imm.add_hit(im_rel, aid, f"重复 articleId: {aid}")
            seen_art_ids.add(aid)

            if not title or not zh_title or not summary_zh:
                r_imm.add_hit(im_rel, aid or f"idx:{imm_checked}", "缺少 title / zhTitle / summaryZh")
            elif title.lower() in seen_titles:
                r_imm.add_hit(im_rel, aid, f"重复标题: {title!r}")
            seen_titles.add(title.lower())

            if genre not in valid_imm_genres:
                r_imm.add_hit(im_rel, aid, f"非法 genre: {genre!r}")
            if cefr not in valid_imm_cefrs:
                r_imm.add_hit(im_rel, aid, f"非法 cefr: {cefr!r}")
            if genre in valid_imm_genres and cefr in valid_imm_cefrs:
                matrix_cells[(genre, cefr)] += 1

            if ttag not in valid_topic_tags:
                r_imm.add_hit(im_rel, aid, f"非法 topicTag: {ttag!r}")

            wc = count_en_words(text)
            if not (150 <= wc <= 480):
                r_imm.add_hit(im_rel, aid, f"词数 {wc} 超出 [150, 480] 范围")
            declared_wc = art.get("wordCount")
            if not isinstance(declared_wc, int) or abs(declared_wc - wc) > 5:
                r_imm.add_hit(im_rel, aid, f"wordCount ({declared_wc}) 与实际词数 ({wc}) 偏差过大")

            if not isinstance(src, dict):
                r_imm.add_hit(im_rel, aid, "缺少结构化 source 溯源")
            else:
                lic = str(src.get("license") or "").strip()
                origin = str(src.get("origin") or "").strip()
                attrib = str(src.get("attribution") or "").strip()
                if not origin or not attrib:
                    r_imm.add_hit(im_rel, aid, "source.origin 或 source.attribution 为空")
                if lic not in ALLOWED_LICENSES:
                    r_imm.add_hit(im_rel, aid, f"source.license 不在白名单内: {lic!r}")
                if nd_nc_re.search(lic) or nd_nc_re.search(attrib):
                    r_imm.add_hit(im_rel, aid, f"严禁使用 ND/NC 协议素材: {lic!r}")

            if not isinstance(cues, list) or len(cues) < 4:
                r_imm.add_hit(im_rel, aid, f"cues 句级时间戳不完整（当前 {len(cues) if isinstance(cues, list) else 0} 条）")
            else:
                prev_end = -1.0
                for c_idx, cue in enumerate(cues):
                    st_s = float(cue.get("startSec", -1))
                    en_s = float(cue.get("endSec", -1))
                    c_txt = str(cue.get("text") or "").strip()
                    if not c_txt or st_s < 0 or en_s <= st_s:
                        r_imm.add_hit(im_rel, f"{aid}#cue{c_idx}", f"无效 cue: start={st_s}, end={en_s}")
                    if prev_end >= 0 and st_s < prev_end - 0.02:
                        r_imm.add_hit(im_rel, f"{aid}#cue{c_idx}", f"cue 时间戳重叠: {st_s} < {prev_end}")
                    prev_end = en_s

            comp_qs = art.get("comprehensionQuestions")
            if not isinstance(comp_qs, list) or not (2 <= len(comp_qs) <= 3):
                r_imm.add_hit(
                    im_rel,
                    aid,
                    f"每篇精读须配备 2~3 道理解核验题，当前为 {len(comp_qs) if isinstance(comp_qs, list) else 0} 道",
                )
            else:
                for q_i, cq in enumerate(comp_qs):
                    opts = cq.get("options")
                    cidx = cq.get("correctIndex")
                    expl = str(cq.get("explanation") or "").strip()
                    q_prompt = str(cq.get("prompt") or "").strip()
                    if (
                        not q_prompt
                        or not isinstance(opts, list)
                        or not (3 <= len(opts) <= 4)
                        or not isinstance(cidx, int)
                        or not (0 <= cidx < len(opts))
                        or not expl
                    ):
                        r_imm.add_hit(im_rel, f"{aid}#q{q_i}", "理解核验题缺少有效题干、选项、correctIndex 或解析")

            if not audio_url.startswith("audio/v8/immersion/") or not audio_url.endswith(".mp3"):
                r_imm.add_hit(im_rel, aid, f"非法 audioUrl 路径: {audio_url!r}")
            else:
                mp3_path = public_dir / audio_url
                if not mp3_path.exists():
                    r_imm.add_hit(im_rel, aid, f"缺失对应音频文件: {audio_url}")
                else:
                    sz = mp3_path.stat().st_size
                    if sz <= 1024 or sz > max_imm_audio_bytes:
                        r_imm.add_hit(im_rel, aid, f"MP3 体积越界 ({sz} bytes，要求 1 KB ~ 2 MB)")

        if len(arts) < 16:
            r_imm.add_hit(im_rel, "total_count", f"精读库至少应有 16 篇，当前为 {len(arts)} 篇")
        for g in sorted(valid_imm_genres):
            for c in ("A2", "B1", "B2", "C1"):
                if matrix_cells[(g, c)] < 1:
                    r_imm.add_hit(im_rel, f"matrix:{g}:{c}", f"矩阵单元 ({g}, {c}) 至少应为 1 篇，当前 {matrix_cells[(g, c)]} 篇")
    else:
        r_imm.add_hit("web/public/packs/v8/immersion_library.json", "missing", "缺少 V8.3b 精读库数据包 immersion_library.json")

    r_imm.total_count = imm_checked
    r_imm.hit_count = len(r_imm.hits)
    r_imm.passed = r_imm.hit_count == 0
    r_imm.summary_note = f"核查 {imm_checked} 篇精读文章、版权白名单、cues 与 MP3 体积，违规 {r_imm.hit_count} 处"
    reports.append(r_imm)

    # -------------------------------------------------------------------------
    # 20. L-WORD-USAGE: V8.4b word_usage_index.json (<= 60 KB, schema, lookup_dict consistency & licenses)
    # -------------------------------------------------------------------------
    r_wu = RuleReport(
        "L-WORD-USAGE",
        "V8.4b 离线富查词用法索引（250~400 词、<= 60 KB、Schema、lookup_dict 一致性与许可白名单）",
        "原始体积 <= 60 KB、250~400 词头唯一且存在于 lookup_dict.json、pitfall.right/example.en 非空、许可合规零 NC/ND",
    )
    wu_checked = 0
    max_wu_bytes = 60 * 1024
    valid_wu_cefr = {"A1", "A2", "B1", "B2", "C1"}

    if "word_usage_index.json" in packs:
        wu_path, wu_data = packs["word_usage_index.json"]
        wu_rel = rel_path(wu_path)
        wu_size = wu_path.stat().st_size
        if wu_size > max_wu_bytes:
            r_wu.add_hit(wu_rel, "file_size", f"体积 {wu_size / 1024:.1f} KB 超过 60 KB 上限 ({wu_size} bytes)")

        dict_path = public_dir / "packs" / "lookup_dict.json"
        dict_entries: Set[str] = set()
        if dict_path.exists():
            raw_ld_bytes = dict_path.read_bytes()
            ld_parsed = json.loads(raw_ld_bytes.decode("utf-8"))
            dict_entries = set(ld_parsed.get("entries", {}).keys())
            if not (25000 <= len(dict_entries) <= 30000):
                r_wu.add_hit(
                    "web/public/packs/lookup_dict.json",
                    "headword_count",
                    f"lookup_dict.json 词头规模须在 25,000~30,000 之间，当前为 {len(dict_entries)}",
                )
            ld_gz_kb = len(gzip.compress(raw_ld_bytes, compresslevel=9)) / 1024.0
            if ld_gz_kb >= 950.0:
                r_wu.add_hit(
                    "web/public/packs/lookup_dict.json",
                    "gzip_budget",
                    f"lookup_dict.json Gzip 体积 {ld_gz_kb:.1f} KB 超过 950 KB 红线",
                )
            if m_data.get("contentVersions", {}).get("lookup_dict") != ld_parsed.get("version"):
                r_wu.add_hit(
                    m_rel,
                    "contentVersions.lookup_dict",
                    f"manifest.contentVersions.lookup_dict ({m_data.get('contentVersions', {}).get('lookup_dict')!r}) 与 lookup_dict.version ({ld_parsed.get('version')!r}) 不一致",
                )
        else:
            r_wu.add_hit(wu_rel, "lookup_dict", "缺少 web/public/packs/lookup_dict.json 无法核对词头一致性")

        # Pack-level source check
        pack_src = wu_data.get("source")
        if not isinstance(pack_src, dict):
            r_wu.add_hit(wu_rel, "pack.source", "缺少顶层 source 溯源字段")
        else:
            p_lic = str(pack_src.get("license") or "").strip()
            p_org = str(pack_src.get("origin") or "").strip()
            if not p_org or p_lic not in ALLOWED_LICENSES or nd_nc_re.search(p_lic):
                r_wu.add_hit(wu_rel, "pack.source", f"非法顶层许可或来源: origin={p_org!r}, license={p_lic!r}")

        entries_list = wu_data.get("entries", [])
        if not isinstance(entries_list, list) or not (250 <= len(entries_list) <= 400):
            r_wu.add_hit(
                wu_rel,
                "total_count",
                f"词条数量应为 250~400，当前为 {len(entries_list) if isinstance(entries_list, list) else 0}",
            )
        if wu_data.get("totalWords") != len(entries_list):
            r_wu.add_hit(wu_rel, "totalWords", f"totalWords ({wu_data.get('totalWords')}) 与 entries 长度 ({len(entries_list)}) 不一致")

        seen_words: Set[str] = set()
        for entry in entries_list:
            wu_checked += 1
            word = str(entry.get("word") or "").strip()
            if not word or word != word.lower():
                r_wu.add_hit(wu_rel, f"idx:{wu_checked}", f"词头必须为非空小写: {word!r}")
                continue
            if word in seen_words:
                r_wu.add_hit(wu_rel, word, f"重复词头: {word}")
            seen_words.add(word)
            if dict_entries and word not in dict_entries:
                r_wu.add_hit(wu_rel, word, "词头不存在于 lookup_dict.json 中")

            cefr = entry.get("cefr")
            if cefr is not None and cefr not in valid_wu_cefr:
                r_wu.add_hit(wu_rel, word, f"非法 cefr: {cefr!r}")

            gtags = entry.get("grammarTags")
            if not isinstance(gtags, list) or not (1 <= len(gtags) <= 5) or any(not str(t).strip() for t in gtags):
                r_wu.add_hit(wu_rel, word, "grammarTags 必须为 1~5 个非空字符串")

            forms = entry.get("forms")
            if forms is not None:
                if not isinstance(forms, list) or len(forms) > 4:
                    r_wu.add_hit(wu_rel, word, "forms 最多 4 项")
                else:
                    for fm in forms:
                        if not str(fm.get("label") or "").strip() or not str(fm.get("value") or "").strip():
                            r_wu.add_hit(wu_rel, word, "forms 条目缺少 label 或 value")

            pitfall = entry.get("pitfall")
            if pitfall is not None:
                if (
                    not isinstance(pitfall, dict)
                    or not str(pitfall.get("wrong") or "").strip()
                    or not str(pitfall.get("right") or "").strip()
                    or not str(pitfall.get("noteZh") or "").strip()
                ):
                    r_wu.add_hit(wu_rel, word, "pitfall 必须包含非空 wrong / right / noteZh")

            fam = entry.get("family")
            forbidden_wu_pairs = {
                ("afford", "forth"),
                ("attend", "tend"),
                ("ban", "banner"),
                ("bear", "berth"),
                ("belong", "long"),
                ("bite", "bitter"),
                ("important", "import"),
                ("let", "letter"),
                ("likely", "like"),
                ("offer", "off"),
                ("refuse", "fuse"),
                ("show", "shower"),
                ("stand", "understand"),
                ("stop", "top"),
                ("understand", "stand"),
            }
            if fam is not None:
                if not isinstance(fam, list) or len(fam) > 4:
                    r_wu.add_hit(wu_rel, word, "family 最多 4 项")
                else:
                    for fm in fam:
                        fw = str(fm.get("word") or "").strip().lower()
                        if (
                            not fw
                            or not str(fm.get("pos") or "").strip()
                            or not str(fm.get("zh") or "").strip()
                        ):
                            r_wu.add_hit(wu_rel, word, "family 条目缺少 word / pos / zh")
                        elif (word, fw) in forbidden_wu_pairs or (fw, word) in forbidden_wu_pairs:
                            r_wu.add_hit(wu_rel, word, f"family 含伪同根词对: {word} <-> {fw}")
                        elif dict_entries and fw not in dict_entries:
                            r_wu.add_hit(wu_rel, word, f"family 成员 {fw!r} 不存在于 lookup_dict.json")

            colls = entry.get("collocations")
            if colls is not None:
                if not isinstance(colls, list) or len(colls) > 3:
                    r_wu.add_hit(wu_rel, word, "collocations 最多 3 项")
                else:
                    for c in colls:
                        if not str(c.get("en") or "").strip() or not str(c.get("zh") or "").strip():
                            r_wu.add_hit(wu_rel, word, "collocations 条目缺少 en 或 zh")

            ex = entry.get("example")
            if ex is not None:
                if not isinstance(ex, dict) or not str(ex.get("en") or "").strip() or not str(ex.get("zh") or "").strip():
                    r_wu.add_hit(wu_rel, word, "example 必须包含非空 en 与 zh")

            esrc = entry.get("source")
            if esrc is not None:
                if not isinstance(esrc, dict):
                    r_wu.add_hit(wu_rel, word, "entry.source 必须为结构化对象")
                else:
                    elic = str(esrc.get("license") or "").strip()
                    eorg = str(esrc.get("origin") or "").strip()
                    if not eorg or elic not in ALLOWED_LICENSES or nd_nc_re.search(elic):
                        r_wu.add_hit(wu_rel, word, f"非法词条许可或来源: origin={eorg!r}, license={elic!r}")
    else:
        r_wu.add_hit("web/public/packs/v8/word_usage_index.json", "missing", "缺少 V8.4b 富查词索引包 word_usage_index.json")

    r_wu.total_count = wu_checked
    r_wu.hit_count = len(r_wu.hits)
    r_wu.passed = r_wu.hit_count == 0
    wu_kb_str = (
        f"{packs['word_usage_index.json'][0].stat().st_size / 1024:.1f} KB"
        if "word_usage_index.json" in packs
        else "missing"
    )
    r_wu.summary_note = f"核查 {wu_checked} 条富查词索引（{wu_kb_str}）、lookup_dict 一致性与许可白名单，违规 {r_wu.hit_count} 处"
    reports.append(r_wu)

    # -------------------------------------------------------------------------
    # 21. L-CHUNKS: V8.4c general_chunks.json (120~150 chunks, anti-spoiler cloze, dedup & licenses)
    # -------------------------------------------------------------------------
    r_gc = RuleReport(
        "L-CHUNKS",
        "V8.4c 日常通用词块库（120~150 组、4 功能分组、显式防透题 clozeSentence 与许可白名单）",
        "120~150 组零重复、合法 groupId/level、clozeSentence 必含 ________ 且不泄露 phrase 核心实词、许可合规零 NC/ND",
    )
    gc_checked = 0
    valid_gc_groups = {
        "gchunk_phrasal_verbs",
        "gchunk_core_verbs",
        "gchunk_verb_patterns",
        "gchunk_workplace_daily",
    }
    valid_gc_levels = {"A2", "B1", "B2"}
    gc_stopwords = {
        "a", "an", "the", "to", "of", "in", "on", "at", "for", "from", "by", "up", "out",
        "off", "down", "over", "into", "with", "as", "or", "and", "it", "be", "do", "doing",
        "sb", "sth", "one's", "ones", "not", "no", "so", "too",
    }

    if "general_chunks.json" in packs:
        gc_path, gc_data = packs["general_chunks.json"]
        gc_rel = rel_path(gc_path)
        gc_groups = gc_data.get("groups", [])
        gc_items = gc_data.get("items", [])

        if len(gc_groups) != 4 or {g.get("groupId") for g in gc_groups} != valid_gc_groups:
            r_gc.add_hit(gc_rel, "groups", f"分组必须为 4 个固定功能分组，当前: {[g.get('groupId') for g in gc_groups]}")
        if not (120 <= len(gc_items) <= 150):
            r_gc.add_hit(gc_rel, "total_count", f"通用词块总数应为 120~150 组，当前为 {len(gc_items)} 组")
        if gc_data.get("totalItems") != len(gc_items):
            r_gc.add_hit(gc_rel, "totalItems", f"totalItems ({gc_data.get('totalItems')}) 与 items 长度 ({len(gc_items)}) 不一致")

        p_src = gc_data.get("source")
        if not isinstance(p_src, dict):
            r_gc.add_hit(gc_rel, "pack.source", "缺少顶层 source 溯源字段")
        else:
            p_lic = str(p_src.get("license") or "").strip()
            p_org = str(p_src.get("origin") or "").strip()
            if not p_org or p_lic not in ALLOWED_LICENSES or nd_nc_re.search(p_lic):
                r_gc.add_hit(gc_rel, "pack.source", f"非法顶层许可或来源: origin={p_org!r}, license={p_lic!r}")

        seen_gc_ids: Set[str] = set()
        seen_gc_phrases: Set[str] = set()
        seen_gc_examples: Set[str] = set()
        for ch in gc_items:
            gc_checked += 1
            cid = str(ch.get("chunkId") or "").strip()
            gid = str(ch.get("groupId") or "").strip()
            phrase = str(ch.get("phrase") or "").strip()
            zh = str(ch.get("zh") or "").strip()
            lvl = str(ch.get("level") or "").strip()
            note = str(ch.get("patternNote") or "").strip()
            ex_en = str(ch.get("exampleEn") or "").strip()
            cloze = str(ch.get("clozeSentence") or "").strip()
            ex_zh = str(ch.get("exampleZh") or "").strip()
            csrc = ch.get("source")

            if not cid or cid in seen_gc_ids:
                r_gc.add_hit(gc_rel, cid or f"idx:{gc_checked}", f"缺失或重复 chunkId: {cid!r}")
            seen_gc_ids.add(cid)

            if gid not in valid_gc_groups:
                r_gc.add_hit(gc_rel, cid, f"非法 groupId: {gid!r}")
            if lvl not in valid_gc_levels:
                r_gc.add_hit(gc_rel, cid, f"非法 level: {lvl!r}")

            norm_p = re.sub(r"\s+", " ", phrase.lower())
            if not norm_p or norm_p in seen_gc_phrases:
                r_gc.add_hit(gc_rel, cid, f"缺失或重复 phrase: {phrase!r}")
            seen_gc_phrases.add(norm_p)

            norm_ex = re.sub(r"\s+", " ", ex_en.lower())
            if norm_ex in seen_gc_examples:
                r_gc.add_hit(gc_rel, cid, f"重复 exampleEn: {ex_en!r}")
            seen_gc_examples.add(norm_ex)

            if not (zh and note and ex_en and cloze and ex_zh):
                r_gc.add_hit(gc_rel, cid, "存在空字段（zh / patternNote / exampleEn / clozeSentence / exampleZh）")

            if "________" not in cloze:
                r_gc.add_hit(gc_rel, cid, f"clozeSentence 缺少显式挖空 ________: {cloze!r}")
            else:
                core_words = {
                    tok
                    for tok in re.findall(r"[a-z']+", norm_p)
                    if tok not in gc_stopwords and len(tok) >= 3
                }
                cloze_tokens = set(re.findall(r"[a-z']+", cloze.lower()))
                leaked = sorted(core_words & cloze_tokens)
                if leaked:
                    r_gc.add_hit(gc_rel, cid, f"clozeSentence 泄露词块核心实词 {leaked}: {cloze!r}")

            if not isinstance(csrc, dict):
                r_gc.add_hit(gc_rel, cid, "缺少结构化 source 溯源")
            else:
                clic = str(csrc.get("license") or "").strip()
                corg = str(csrc.get("origin") or "").strip()
                if not corg or clic not in ALLOWED_LICENSES or nd_nc_re.search(clic):
                    r_gc.add_hit(gc_rel, cid, f"非法词块许可或来源: origin={corg!r}, license={clic!r}")
    else:
        r_gc.add_hit("web/public/packs/v8/general_chunks.json", "missing", "缺少 V8.4c 通用词块数据包 general_chunks.json")

    r_gc.total_count = gc_checked
    r_gc.hit_count = len(r_gc.hits)
    r_gc.passed = r_gc.hit_count == 0
    r_gc.summary_note = f"核查 {gc_checked} 组日常通用词块、显式防透题挖空与许可白名单，违规 {r_gc.hit_count} 处"
    reports.append(r_gc)

    # -------------------------------------------------------------------------
    # 25. L-CAT-VALIDITY: V9 PR-1.3 CAT v2 Listening Real Audio, Anti-Spoiler & Logic Purity
    # -------------------------------------------------------------------------
    r_cat_val = RuleReport(
        "L-CAT-VALIDITY",
        "CAT v2 听力整句预生成音频/防透题重叠率 (<25%)/零答案词泄漏与 Logic 纯正性硬门禁",
        "12 道听力题 100% 挂载真实音频且词重叠率 < 25%、零答案泄漏、Logic 零考试规则八股/双句号",
    )
    cat_qs = cat_data.get("questions", [])
    cat_val_checked = 0
    ielts_trivia_re = re.compile(
        r"(小作文|大作文|Task\s*[12]|Overall\s*概述|Part\s*[1234]|压到\s*\d\s*分|\d\.\d\+|任务回应|让步反驳段|报告类|审题)",
        re.IGNORECASE,
    )
    cjk_re = re.compile(r"[\u4e00-\u9fff]")
    pure_en_logic_count = 0
    sprite_json_cache: Dict[str, Dict[str, Any]] = {}

    for q in cat_qs:
        qid = str(q.get("questionId") or "?")
        dim = str(q.get("dimension") or "")
        prompt_txt = str(q.get("prompt") or "").strip()
        sub_txt = str(q.get("subText") or "").strip()
        opts_list = [str(o) for o in (q.get("options") or [])]

        for field_name, field_val in [("prompt", prompt_txt), ("subText", sub_txt)] + [
            (f"options[{ idx }]", ov) for idx, ov in enumerate(opts_list)
        ]:
            if ".." in field_val.replace("...", ""):
                r_cat_val.add_hit(cat_rel, qid, f"{field_name} 含双句号 '..' 拼写瑕疵: {field_val!r}")

        if dim == "listening":
            cat_val_checked += 1
            speak_txt = str(q.get("speakText") or "").strip()
            if count_en_words(speak_txt) < 8:
                r_cat_val.add_hit(
                    cat_rel,
                    qid,
                    f"听力定级题必须配备完整自然整句音频台词 (>=8 词)，当前词数={count_en_words(speak_txt)}: {speak_txt!r}",
                )

            sp_ref = q.get("audioSprite")
            if not isinstance(sp_ref, dict):
                r_cat_val.add_hit(cat_rel, qid, "缺少预生成多角色音频引用字段 audioSprite")
            else:
                st_id = str(sp_ref.get("stageId") or "").strip()
                les_id = str(sp_ref.get("lessonId") or "").strip()
                a_url = str(sp_ref.get("audioUrl") or "").strip()
                cue_ids = sp_ref.get("cueIds") or []
                mp3_file = ROOT / "web" / "public" / a_url if a_url else Path("")
                sp_json_file = ROOT / "web" / "public" / "audio" / st_id / f"{les_id}.json"
                if not (a_url and mp3_file.is_file() and mp3_file.stat().st_size > 10_000):
                    r_cat_val.add_hit(cat_rel, qid, f"预生成音频文件不存在或过小: {a_url!r}")
                if not sp_json_file.is_file():
                    r_cat_val.add_hit(cat_rel, qid, f"音频时间戳索引文件不存在: {rel_path(sp_json_file)}")
                else:
                    cache_key = str(sp_json_file)
                    if cache_key not in sprite_json_cache:
                        sprite_json_cache[cache_key] = json.loads(sp_json_file.read_text(encoding="utf-8"))
                    cue_map = {c["cueId"]: c for c in sprite_json_cache[cache_key].get("cues", [])}
                    if not isinstance(cue_ids, list) or len(cue_ids) == 0:
                        r_cat_val.add_hit(cat_rel, qid, "audioSprite.cueIds 不能为空")
                    else:
                        for cid in cue_ids:
                            c_obj = cue_map.get(cid)
                            if not c_obj or float(c_obj.get("endSec", 0)) <= float(c_obj.get("startSec", 0)):
                                r_cat_val.add_hit(cat_rel, qid, f"audioSprite 引用了无效 cueId: {cid!r}")

            if not sub_txt:
                r_cat_val.add_hit(cat_rel, qid, "听力定级题 subText 必须提供简短场景提示")
            elif speak_txt:
                en_sub = set(re.findall(r"[a-z0-9']+", sub_txt.lower()))
                en_speak = set(re.findall(r"[a-z0-9']+", speak_txt.lower()))
                all_sub = set(re.findall(r"[a-z0-9']+|[\u4e00-\u9fff]", sub_txt.lower()))
                all_speak = set(re.findall(r"[a-z0-9']+|[\u4e00-\u9fff]", speak_txt.lower()))
                overlap_speak = len(en_sub & en_speak) / max(1, len(en_speak))
                overlap_sub_en = (len(en_sub & en_speak) / len(en_sub)) if en_sub else 0.0
                overlap_all = len(all_sub & all_speak) / max(1, min(len(all_sub), len(all_speak)))
                max_overlap = max(overlap_speak, overlap_sub_en, overlap_all)
                if max_overlap >= 0.25:
                    r_cat_val.add_hit(
                        cat_rel,
                        qid,
                        f"subText 与 speakText 词重叠率 {max_overlap*100:.1f}% >= 25%（剧透台词）",
                    )

            hay_low = f"{prompt_txt} {sub_txt}".lower()
            hay_tokens = set(re.findall(r"[a-z0-9']+", hay_low))
            if q.get("kind") == "audio_spell":
                for ans in (q.get("expectedSpellings") or q.get("acceptedAnswers") or []):
                    ans_clean = str(ans).strip().lower()
                    if ans_clean and (ans_clean in hay_tokens or contains_answer_word(hay_low, ans_clean)):
                        r_cat_val.add_hit(cat_rel, qid, f"听力拼写题 prompt/subText 泄漏答案词 {ans!r}")
                    for st in extract_word_stems(ans_clean):
                        if st in hay_tokens or contains_answer_word(hay_low, st):
                            r_cat_val.add_hit(cat_rel, qid, f"听力拼写题 prompt/subText 泄漏答案词干 {st!r}")
            elif q.get("kind") == "choice":
                ci = int(q.get("correctIndex") or 0)
                if 0 <= ci < len(opts_list):
                    corr_opt = opts_list[ci].strip()
                    if corr_opt and corr_opt.lower() in hay_low:
                        r_cat_val.add_hit(cat_rel, qid, f"听力选择题 prompt/subText 直接包含正确选项 {corr_opt!r}")
                    for tok in re.findall(r"[a-z0-9]{2,}", corr_opt.lower()):
                        if tok in hay_tokens:
                            r_cat_val.add_hit(cat_rel, qid, f"听力选择题 prompt/subText 泄漏答案标记 {tok!r}")

        elif dim == "logic":
            cat_val_checked += 1
            joined_logic = " ".join([prompt_txt, sub_txt, *opts_list])
            if ielts_trivia_re.search(joined_logic):
                r_cat_val.add_hit(cat_rel, qid, f"Logic 题残留中文雅思考试规则八股题面: {prompt_txt[:48]!r}")
            if not cjk_re.search(joined_logic) and count_en_words(sub_txt) >= 12:
                pure_en_logic_count += 1

    if pure_en_logic_count < 5:
        r_cat_val.add_hit(
            cat_rel,
            "logic_pure_english",
            f"Logic 维度纯英文语篇衔接/指代消解/论证漏洞题不足 5 道（当前 {pure_en_logic_count} 道）",
        )

    for entry in m_data.get("clinicAtomRegistry", []):
        if entry.get("group") in {"root_family", "output_redline"}:
            if entry.get("catExemptDim") is not None or entry.get("catExemptMinCefr") is not None:
                r_cat_val.add_hit(
                    m_rel,
                    str(entry.get("atomId")),
                    f"禁止为 {entry.get('group')} 原子配置直接 CAT 免修",
                )

    r_cat_val.total_count = cat_val_checked
    r_cat_val.hit_count = len(r_cat_val.hits)
    r_cat_val.passed = r_cat_val.hit_count == 0
    r_cat_val.summary_note = (
        f"核查 {cat_val_checked} 道 CAT 听力/逻辑题与免修边界（纯英文 Logic 题={pure_en_logic_count} 道），违规 {r_cat_val.hit_count} 处"
    )
    reports.append(r_cat_val)

    # -------------------------------------------------------------------------
    # 26. L-SPELLING-PURITY: V9 PR-1.5a 6 Spelling Clinic Units Mutual Exclusion & Zero Cross-Pollution
    # -------------------------------------------------------------------------
    r_sp_pure = RuleReport(
        "L-SPELLING-PURITY",
        "6 大拼写诊所单元 100% 互斥零串标（邮编禁星期月份、数字禁日期/邮编、哑音后缀禁数字与辅音+ies 复数）",
        "6 单元两两 itemId 零交集、各单元 >= 30 词且 100% 符合分类纯净红线",
    )
    cs_rel = rel_path(cs_path)
    lis_by_id = {it["itemId"]: it for it in st_data.get("listening", [])}
    sp_units = cs_data.get("units", [])
    expected_sp_atoms = {
        "atom:clinic:spell_numbers_currency",
        "atom:clinic:spell_dates_days",
        "atom:clinic:spell_letters_postcodes",
        "atom:clinic:spell_plurals",
        "atom:clinic:spell_double_consonant",
        "atom:clinic:spell_silent_suffixes",
    }
    day_month_re = re.compile(
        r"\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|"
        r"january|february|march|april|may|june|july|august|september|october|november|december)\b",
        re.IGNORECASE,
    )
    postcode_code_re = re.compile(
        r"^(?:[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}|[A-Z]{1,4}-?\d{2,4})$",
        re.IGNORECASE,
    )
    consonant_ies_re = re.compile(r"[bcdfghjklmnpqrstvwxz]ies$", re.IGNORECASE)

    seen_unit_atoms: Set[str] = set()
    claimed_item_to_unit: Dict[str, str] = {}
    sp_checked = 0

    for u in sp_units:
        aid = str(u.get("atomId") or "")
        seen_unit_atoms.add(aid)
        iids = u.get("itemIds") or []
        if len(iids) < 30:
            r_sp_pure.add_hit(cs_rel, aid, f"拼写单元词数不足 30 条: {len(iids)}")
        if u.get("itemCount") != len(iids):
            r_sp_pure.add_hit(cs_rel, aid, f"itemCount ({u.get('itemCount')}) != len(itemIds) ({len(iids)})")

        for iid in iids:
            sp_checked += 1
            if iid in claimed_item_to_unit:
                r_sp_pure.add_hit(
                    cs_rel,
                    f"{aid}::{iid}",
                    f"跨拼写单元重复串标（已被 {claimed_item_to_unit[iid]} 收录）",
                )
            else:
                claimed_item_to_unit[iid] = aid

            it = lis_by_id.get(iid)
            if not it:
                r_sp_pure.add_hit(cs_rel, f"{aid}::{iid}", "引用了不存在于 starter_public.listening 的 itemId")
                continue

            word = str(it.get("word") or "").strip()
            rs = set(it.get("rules") or [])
            has_digit = any(ch.isdigit() for ch in word)
            has_dm = bool(day_month_re.search(word)) or bool(rs & {"dates", "days_months"})
            is_postcode_or_code = bool(postcode_code_re.match(word)) or ("letter_spelling" in rs and not has_dm)

            if aid == "atom:clinic:spell_letters_postcodes":
                if has_dm:
                    r_sp_pure.add_hit(cs_rel, f"{aid}::{iid}", f"邮编/字母拼读单元严禁混入日期星期月份: {word!r}")
            elif aid == "atom:clinic:spell_numbers_currency":
                if has_dm or is_postcode_or_code:
                    r_sp_pure.add_hit(cs_rel, f"{aid}::{iid}", f"数字金额时间单元严禁混入日期星期或邮编编号: {word!r}")
            elif aid == "atom:clinic:spell_dates_days":
                if not has_dm:
                    r_sp_pure.add_hit(cs_rel, f"{aid}::{iid}", f"日期星期月份单元混入非日期星期月份词条: {word!r}")
            elif aid == "atom:clinic:spell_silent_suffixes":
                if has_digit or has_dm or is_postcode_or_code or (rs & {"numbers", "currency_time"}):
                    r_sp_pure.add_hit(cs_rel, f"{aid}::{iid}", f"哑音后缀单元严禁混入数字/编号/日期星期: {word!r}")
                if consonant_ies_re.search(word):
                    r_sp_pure.add_hit(cs_rel, f"{aid}::{iid}", f"哑音后缀单元严禁混入普通辅音+ies 复数名词: {word!r}")
            elif aid in {"atom:clinic:spell_plurals", "atom:clinic:spell_double_consonant"}:
                if has_digit or has_dm or is_postcode_or_code or (rs & {"numbers", "currency_time"}):
                    r_sp_pure.add_hit(cs_rel, f"{aid}::{iid}", f"通用词汇拼写单元严禁混入数字/专名邮编/日期: {word!r}")

    missing_sp_atoms = sorted(expected_sp_atoms - seen_unit_atoms)
    if missing_sp_atoms:
        r_sp_pure.add_hit(cs_rel, "units", f"缺失拼写诊所单元: {missing_sp_atoms}")

    r_sp_pure.total_count = sp_checked
    r_sp_pure.hit_count = len(r_sp_pure.hits)
    r_sp_pure.passed = r_sp_pure.hit_count == 0
    r_sp_pure.summary_note = (
        f"核查 {len(sp_units)} 个拼写单元共 {sp_checked} 条互斥词项，串标违规 {r_sp_pure.hit_count} 处"
    )
    reports.append(r_sp_pure)

    # -------------------------------------------------------------------------
    # L-TASK1-SVG: All Writing Task 1 items use clean, XML-valid, anti-spoiler SVG diagrams
    # -------------------------------------------------------------------------
    import xml.etree.ElementTree as ET

    r_t1_svg = RuleReport(
        "L-TASK1-SVG",
        "写作 Task 1 全部采用合法无脚本无剧透高清 SVG 图表/地图",
        "0 处纯文字表格残留、XML 解析失败、XSS 危险标签或答案词剧透",
    )
    allowed_svg_tags = {
        "svg", "g", "path", "rect", "circle", "ellipse", "line",
        "polyline", "polygon", "text", "tspan", "defs", "lineargradient",
        "radialgradient", "stop", "clippath", "mask", "pattern", "marker",
        "symbol", "use", "title", "desc",
    }
    spoiler_re = re.compile(
        r"\b(overtake|threefold|surge|plummet|quadruple|rebound|supplant|lion's share|"
        r"de-industrialisation|repurposed|demolished|stark generational divide)\b",
        re.IGNORECASE,
    )
    t1_checked = 0
    for w_row in st_data.get("writing", []):
        if w_row.get("taskType") != "task1":
            continue
        t1_checked += 1
        wid = str(w_row.get("itemId") or "writing_task1")
        vkind = str(w_row.get("visualKind") or "")
        vdata = str(w_row.get("visualData") or "").strip()
        if vkind != "svg" or not vdata.startswith("<svg"):
            r_t1_svg.add_hit(rel_path(st_path), wid, f"Task 1 必须为 visualKind='svg'，当前为 {vkind!r}")
            continue
        try:
            root_el = ET.fromstring(vdata)
        except ET.ParseError as exc:
            r_t1_svg.add_hit(rel_path(st_path), wid, f"Task 1 SVG XML 解析失败: {exc}")
            continue
        all_svg_text: List[str] = []
        for elem in root_el.iter():
            local_tag = elem.tag.split("}")[-1].lower()
            if local_tag not in allowed_svg_tags:
                r_t1_svg.add_hit(rel_path(st_path), wid, f"SVG 含非白名单标签 <{local_tag}>")
            for attr_k, attr_v in elem.attrib.items():
                ak = attr_k.split("}")[-1].lower()
                if ak.startswith("on") or "javascript:" in attr_v.lower():
                    r_t1_svg.add_hit(rel_path(st_path), wid, f"SVG 含危险属性 {ak}={attr_v!r}")
            if elem.text and elem.text.strip():
                all_svg_text.append(elem.text.strip())
        joined_svg_txt = " ".join(all_svg_text)
        sp_m = spoiler_re.search(joined_svg_txt)
        if sp_m:
            r_t1_svg.add_hit(
                rel_path(st_path),
                wid,
                f"Task 1 SVG 文本疑似泄露高分趋势解析词: {sp_m.group(0)!r}",
            )

    r_t1_svg.total_count = t1_checked
    r_t1_svg.hit_count = len(r_t1_svg.hits)
    r_t1_svg.passed = r_t1_svg.hit_count == 0
    r_t1_svg.summary_note = f"核查 {t1_checked} 道 Task 1 SVG 图表/地图，违规 {r_t1_svg.hit_count} 处"
    reports.append(r_t1_svg)

    # -------------------------------------------------------------------------
    # L-BANKED-CLOZE: V9 PR-3.1 15-choose-10 Banked Cloze slot/POS uniqueness & anti-spoiler
    # -------------------------------------------------------------------------
    r_bc = RuleReport(
        "L-BANKED-CLOZE",
        "四六级 15 选 10 选词填空词库唯一性、词性预判标注、[1]..[10] 槽位对齐与防剧透校验",
        "每标尺 >= 2 篇、15 个不重复词库项（A..O 带词性与形态提示）、10 个空一一唯一映射且正文零答案泄漏",
    )
    bc_checked = 0
    expected_bc_letters = [chr(ord("A") + i) for i in range(15)]
    for tk_file in ("track_cet4.json", "track_cet6.json"):
        tk_path, tk_data = packs[tk_file]
        tk_rel = rel_path(tk_path)
        bc_list = tk_data.get("sections", {}).get("bankedCloze", [])
        if len(bc_list) < 2:
            r_bc.add_hit(tk_rel, "sections.bankedCloze", f"至少需要 2 篇 15 选 10 篇章，当前 {len(bc_list)} 篇")
        for bc in bc_list:
            bc_checked += 1
            pid = str(bc.get("passageId") or "banked_cloze")
            ptext = str(bc.get("passageText") or "")
            bank = bc.get("wordBank") or []
            blanks = bc.get("blanks") or []

            if [w.get("letter") for w in bank] != expected_bc_letters:
                r_bc.add_hit(tk_rel, pid, f"wordBank 字母编号必须严格为 A..O，当前 {[w.get('letter') for w in bank]}")
            bank_words = [str(w.get("word") or "").strip().lower() for w in bank]
            if len(bank_words) != 15 or any(not w for w in bank_words) or len(set(bank_words)) != 15:
                r_bc.add_hit(tk_rel, pid, "wordBank 必须包含 15 个互不重复的非空英文单词")
            for w in bank:
                if not (str(w.get("pos") or "").strip() and str(w.get("morphHintZh") or "").strip() and str(w.get("zh") or "").strip()):
                    r_bc.add_hit(tk_rel, f"{pid}:{w.get('letter')}", "词库项缺少 pos / morphHintZh / zh")

            slots = [int(x) for x in re.findall(r"\[(\d+)\]", ptext)]
            if slots != list(range(1, 11)):
                r_bc.add_hit(tk_rel, pid, f"正文占位符必须按顺序唯一出现 [1]..[10]，当前为 {slots}")
            if [b.get("blankNumber") for b in blanks] != list(range(1, 11)):
                r_bc.add_hit(tk_rel, pid, "blanks 编号必须为 1..10")

            bank_by_letter = {w.get("letter"): w for w in bank}
            passage_tokens = set(re.findall(r"[a-z]+", re.sub(r"\[\d+\]", " ", ptext.lower())))
            used_letters: List[str] = []
            for b in blanks:
                bno = b.get("blankNumber")
                let = str(b.get("answerLetter") or "")
                aw = str(b.get("answerWord") or "").strip()
                epos = str(b.get("expectedPos") or "").strip()
                shint = str(b.get("slotSyntaxHintZh") or "").strip()
                used_letters.append(let)
                bw = bank_by_letter.get(let)
                if not bw or bw.get("word") != aw:
                    r_bc.add_hit(tk_rel, f"{pid}[{bno}]", f"答案 {let}:{aw!r} 与词库不匹配")
                elif str(bw.get("pos") or "").strip() != epos:
                    r_bc.add_hit(tk_rel, f"{pid}[{bno}]", f"槽位词性 {epos!r} 与词库词性 {bw.get('pos')!r} 不一致")
                if aw.lower() in passage_tokens:
                    r_bc.add_hit(tk_rel, f"{pid}[{bno}]", f"正文泄露目标答案词 {aw!r}")
                if aw and aw.lower() in shint.lower():
                    r_bc.add_hit(tk_rel, f"{pid}[{bno}]", f"槽位语法提示泄露答案词 {aw!r}")
            if len(set(used_letters)) != 10:
                r_bc.add_hit(tk_rel, pid, f"10 个空必须映射 10 个互不重复词库字母，当前: {used_letters}")

    r_bc.total_count = bc_checked
    r_bc.hit_count = len(r_bc.hits)
    r_bc.passed = r_bc.hit_count == 0
    r_bc.summary_note = f"核查 {bc_checked} 篇四六级 15 选 10 篇章（{bc_checked * 10} 个空位），违规 {r_bc.hit_count} 处"
    reports.append(r_bc)

    # -------------------------------------------------------------------------
    # L-MATCHING: V9 PR-3.1 Long-Passage Paragraph Information Matching (A-J/K+)
    # -------------------------------------------------------------------------
    r_pm = RuleReport(
        "L-MATCHING",
        "四六级长篇段落信息匹配（A–J/K+ >= 10 段、10 题定位、干扰段比例 15%~40% 与原文证据句校验）",
        "每篇 >= 10 段连续编号、10 道题、未命中干扰段占比 15%~40%、单段最多复选 2 次且 evidenceQuote 原文精确命中",
    )
    pm_checked = 0
    for tk_file in ("track_cet4.json", "track_cet6.json"):
        tk_path, tk_data = packs[tk_file]
        tk_rel = rel_path(tk_path)
        pm_list = tk_data.get("sections", {}).get("paragraphMatching", [])
        if len(pm_list) < 1:
            r_pm.add_hit(tk_rel, "sections.paragraphMatching", "缺少长篇段落信息匹配题组")
        for pm in pm_list:
            pm_checked += 1
            pid = str(pm.get("passageId") or "paragraph_matching")
            paras = pm.get("paragraphs") or []
            stmts = pm.get("statements") or []
            if len(paras) < 10:
                r_pm.add_hit(tk_rel, pid, f"段落数必须 >= 10（A–J+），当前 {len(paras)} 段")
            labels = [str(p.get("label") or p.get("id") or "") for p in paras]
            expected_labels = [chr(ord("A") + i) for i in range(len(paras))]
            if labels != expected_labels:
                r_pm.add_hit(tk_rel, pid, f"段落编号必须为连续 A..{expected_labels[-1] if expected_labels else '?'}，当前 {labels}")
            para_map = {str(p.get("label") or p.get("id") or ""): str(p.get("text") or "") for p in paras}

            if len(stmts) != 10 or [s.get("statementNumber") for s in stmts] != list(range(1, 11)):
                r_pm.add_hit(tk_rel, pid, "必须包含严格编号 1..10 的 10 条信息匹配陈述")

            hit_counter: Counter[str] = Counter()
            ans_order: List[str] = []
            for s in stmts:
                sid = str(s.get("statementId") or "stmt")
                ap = str(s.get("answerParagraph") or "")
                eq = str(s.get("evidenceQuote") or "").strip()
                ans_order.append(ap)
                hit_counter[ap] += 1
                if ap not in para_map:
                    r_pm.add_hit(tk_rel, f"{pid}:{sid}", f"answerParagraph {ap!r} 不存在于段落列表中")
                elif not eq or eq not in para_map[ap]:
                    r_pm.add_hit(tk_rel, f"{pid}:{sid}", f"evidenceQuote 未在段落 {ap} 原文中精确命中: {eq!r}")

            unmatched = sorted(set(para_map.keys()) - set(hit_counter.keys()))
            declared_dist = sorted(pm.get("distractorParagraphs") or [])
            if unmatched != declared_dist:
                r_pm.add_hit(tk_rel, pid, f"distractorParagraphs ({declared_dist}) 与实际未匹配段落 ({unmatched}) 不一致")
            dist_ratio = len(unmatched) / max(1, len(paras))
            if not (0.15 <= dist_ratio <= 0.40):
                r_pm.add_hit(tk_rel, pid, f"干扰段落占比 {dist_ratio:.2%} 超出合理区间 [15%, 40%]")
            if max(hit_counter.values(), default=0) > 2:
                r_pm.add_hit(tk_rel, pid, f"单一自然段被匹配超过 2 次: {dict(hit_counter)}")
            if ans_order == sorted(ans_order):
                r_pm.add_hit(tk_rel, pid, "匹配答案呈单调字母顺序，缺乏真实乱序定位挑战")

    r_pm.total_count = pm_checked
    r_pm.hit_count = len(r_pm.hits)
    r_pm.passed = r_pm.hit_count == 0
    r_pm.summary_note = f"核查 {pm_checked} 套长篇段落信息匹配（{pm_checked * 10} 道定位题），违规 {r_pm.hit_count} 处"
    reports.append(r_pm)

    # -------------------------------------------------------------------------
    # L-TRACK-AUDIO: V9 PR-3.1 Multi-Track Listening Sprite & Anti-Spoiler Gate
    # -------------------------------------------------------------------------
    r_ta = RuleReport(
        "L-TRACK-AUDIO",
        "多标尺（cet4 / cet6 / general）听力 Sprite 文件存在性、cueId 时间戳对齐与题干零台词剧透",
        "100% 绑定有效 web/public/audio/v8/*.{mp3,json}、endSec > startSec > 0 且题干零台词原句泄漏",
    )
    ta_checked = 0
    sprite_cache: Dict[str, Dict[str, Any]] = {}
    for tk_file in ("track_cet4.json", "track_cet6.json", "track_general.json"):
        tk_path, tk_data = packs[tk_file]
        tk_rel = rel_path(tk_path)
        lis_list = tk_data.get("sections", {}).get("listening", [])
        if not lis_list:
            r_ta.add_hit(tk_rel, "sections.listening", "听力模块为空")
        for lp in lis_list:
            pid = str(lp.get("passageId") or "listening")
            audio_rel = str(lp.get("audioUrl") or "").lstrip("/")
            json_rel = str(lp.get("spriteJsonUrl") or "").lstrip("/")
            mp3_p = public_dir / audio_rel if audio_rel else None
            js_p = public_dir / json_rel if json_rel else None

            if not mp3_p or not mp3_p.exists() or mp3_p.stat().st_size <= 1024:
                r_ta.add_hit(tk_rel, pid, f"缺失或损坏的听力 MP3 文件: {audio_rel!r}")
            if not js_p or not js_p.exists():
                r_ta.add_hit(tk_rel, pid, f"缺失听力 Sprite JSON 索引文件: {json_rel!r}")
                continue

            if json_rel not in sprite_cache:
                sprite_cache[json_rel] = json.loads(js_p.read_text(encoding="utf-8"))
            sp_meta = sprite_cache[json_rel]
            sp_cues = {c.get("cueId"): c for c in sp_meta.get("cues", [])}

            lp_cues = {c.get("cueId"): c for c in lp.get("cues", [])}
            for cid, lc in lp_cues.items():
                sc = sp_cues.get(cid)
                if not sc:
                    r_ta.add_hit(tk_rel, f"{pid}:{cid}", f"cueId {cid!r} 在 {json_rel} 中不存在")
                    continue
                st_s = float(sc.get("startSec", 0))
                en_s = float(sc.get("endSec", 0))
                if not (en_s > st_s > 0):
                    r_ta.add_hit(tk_rel, f"{pid}:{cid}", f"非法 cue 时间戳 [{st_s}, {en_s}]")
                if abs(float(lc.get("startSec", -1)) - st_s) > 0.01 or abs(float(lc.get("endSec", -1)) - en_s) > 0.01:
                    r_ta.add_hit(tk_rel, f"{pid}:{cid}", f"题包 cue 时间戳与 Sprite JSON 不一致")

            for q in lp.get("questions", []):
                ta_checked += 1
                qid = str(q.get("questionId") or "q")
                ev_cid = str(q.get("evidenceCueId") or "")
                prompt_txt = str(q.get("prompt") or "").strip()
                prompt_low = prompt_txt.lower()
                if ev_cid not in sp_cues or ev_cid not in lp_cues:
                    r_ta.add_hit(tk_rel, f"{pid}:{qid}", f"evidenceCueId {ev_cid!r} 未命中有效 Sprite cue")
                else:
                    cue_text = str(sp_cues[ev_cid].get("text") or "")
                    ev_quote = str(q.get("evidenceQuote") or "")
                    if not ev_quote or ev_quote not in cue_text:
                        r_ta.add_hit(tk_rel, f"{pid}:{qid}", f"evidenceQuote 未在 {ev_cid} 台词中精确命中")
                for sc_c in lp_cues.values():
                    ct = str(sc_c.get("text") or "").strip()
                    if len(ct) >= 20 and ct.lower() in prompt_low:
                        r_ta.add_hit(tk_rel, f"{pid}:{qid}", f"题干直接泄露完整录音台词: {ct!r}")
                if q.get("qType") == "gap_completion":
                    ans_w = str(q.get("answer") or "").strip().lower()
                    if ans_w and re.search(r"(?<![a-z0-9])" + re.escape(ans_w) + r"(?![a-z0-9])", prompt_low):
                        r_ta.add_hit(tk_rel, f"{pid}:{qid}", f"填空题干泄露目标答案词: {ans_w!r}")

    r_ta.total_count = ta_checked
    r_ta.hit_count = len(r_ta.hits)
    r_ta.passed = r_ta.hit_count == 0
    r_ta.summary_note = (
        f"核查 3 套标尺题包共 {ta_checked} 道听力真音频题（绑定 {len(sprite_cache)} 个 Kokoro Sprite），违规 {r_ta.hit_count} 处"
    )
    reports.append(r_ta)

    return reports


def main() -> int:
    parser = argparse.ArgumentParser(description="IELTS Pilot V8 Content, Copyright & Atom Integrity Linter")
    parser.add_argument("--warn-only", action="store_true")
    parser.add_argument("--max-hits", type=int, default=10)
    parser.add_argument("--rules", type=str, default="")
    args = parser.parse_args()

    selected = {r.strip().upper() for r in args.rules.split(",") if r.strip()} if args.rules else None
    reports = run_all_rules()

    print("=" * 92)
    print(f"IELTS Pilot V8 全量 {len(reports)} 条内容与合规校验规则报告")
    print("=" * 92)

    failed_rules: List[str] = []
    for rep in reports:
        if selected is not None and rep.rule_id not in selected:
            continue
        status = "PASS" if rep.passed else "FAIL"
        if not rep.passed:
            failed_rules.append(rep.rule_id)
        print(f"[{status}] {rep.rule_id:<16s} | 命中 {rep.hit_count:4d}/{rep.total_count:<4d} | {rep.title}")
        print(f"       阈值: {rep.threshold_desc}")
        print(f"       统计: {rep.summary_note}")
        if rep.hits and (not rep.passed or rep.rule_id == "L-LEN"):
            limit = len(rep.hits) if args.max_hits <= 0 else args.max_hits
            for f_rel, iid, det in rep.hits[:limit]:
                print(f"         - {f_rel} :: {iid} -> {det}")
            if len(rep.hits) > limit:
                print(f"         ... 另有 {len(rep.hits) - limit} 处命中")
        print("-" * 92)

    if failed_rules and not args.warn_only:
        print(f"❌ V8 内容校验未通过：{len(failed_rules)} 条规则失败 ({', '.join(failed_rules)})。")
        return 1

    print(f"✅ IELTS Pilot V8 全量 {len(reports)} 条内容校验通过！")
    return 0


if __name__ == "__main__":
    sys.exit(main())
