#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V7 — Content & Curriculum Linter (Work Item A2)

Scans `web/public/packs/**`, `web/src/**`, `web/vite.config.ts`, and `scripts/**/*_data/**`.
Enforces all 13 V7 content/pedagogy/consistency rules:
  L-LEN, L-LEN2, L-POS, L-PAREN, L-CHUNK, L-LEAK, L-HINT,
  L-TFNG, L-WC, L-STAGE, L-KIND, L-LEDGER, L-ANS
and prints the 11 locked baseline verification metrics from `docs/v7/ielts_pilot_v7_fix_plan.md`.
"""

import argparse
import json
import re
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

ROOT = Path(__file__).resolve().parent.parent
PACKS_DIR = ROOT / "web" / "public" / "packs"
V6_DIR = PACKS_DIR / "v6"
WEB_SRC_DIR = ROOT / "web" / "src"
VITE_CONFIG_PATH = ROOT / "web" / "vite.config.ts"
SCRIPTS_DIR = ROOT / "scripts"

# Whitelist for L-CHUNK proper nouns & pronoun "I"
PROPER_NOUN_PREFIXES: Set[str] = {
    "I",
    "I'm",
    "I've",
    "I'd",
    "I'll",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
    "IELTS",
    "UK",
    "US",
    "USA",
    "EU",
    "UN",
    "UNESCO",
    "WHO",
    "OECD",
    "GDP",
    "CO2",
    "AI",
    "IT",
    "TV",
    "DNA",
    "PhD",
    "Dr",
    "Dr.",
    "Mr",
    "Mr.",
    "Mrs",
    "Mrs.",
    "Ms",
    "Ms.",
    "Prof",
    "Prof.",
    "Britain",
    "British",
    "England",
    "English",
    "Scotland",
    "Scottish",
    "London",
    "Oxford",
    "Cambridge",
    "Australia",
    "Australian",
    "Sydney",
    "Melbourne",
    "Canada",
    "Canadian",
    "Europe",
    "European",
    "Asia",
    "Asian",
    "Africa",
    "African",
    "Antarctica",
    "Antarctic",
    "Arctic",
    "Greenland",
    "Helsinki",
    "Pacific",
    "Atlantic",
    "Mediterranean",
    "Thames",
    "Roman",
    "Victorian",
    "Latin",
}

# Stage micro-reading target word-count ranges (D1)
STAGE_WC_TARGETS: Dict[str, Tuple[int, int]] = {
    "stage_1": (50, 70),
    "stage_2": (80, 110),
    "stage_3": (150, 220),
    "stage_4": (150, 300),
    "stage_5": (120, 180),
    "stage_6": (800, 900),
}

# Stage 4 promised drill kinds per lesson (D2)
STAGE_4_EXPECTED_KINDS: Dict[str, Set[str]] = {
    "L4.1": {"map_labelling"},
    "L4.2": {"gap_completion"},
    "L4.4": {"mcq_single"},
    "L4.5": {"mcq_multi", "matching"},
    "L4.6": {"mcq_single"},
    "L4.8": {"map_labelling", "gap_completion", "mcq_single", "mcq_multi", "matching"},
}


def rel_path(p: Path) -> str:
    try:
        return str(p.relative_to(ROOT))
    except ValueError:
        return str(p)


def is_cat_unsure_option(opt: str) -> bool:
    s = opt.strip()
    return ("不确定" in s and "没听清" in s) or s in {"不确定", "不确定 / 没听清", "不确定/没听清"}


def word_variants(word: str) -> Set[str]:
    """Generate lowercase word + common inflectional stems/forms for L-LEAK detection."""
    w = re.sub(r"^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$", "", word.strip().lower())
    if not w:
        return set()
    forms = {w}
    if len(w) >= 4:
        for suf in ("ies", "es", "s", "ed", "ing", "ly", "tion", "ation"):
            if w.endswith(suf) and len(w) - len(suf) >= 4:
                base = w[: -len(suf)]
                forms.add(base)
                if suf == "ies":
                    forms.add(base + "y")
                if suf in ("ed", "ing"):
                    forms.add(base + "e")
                    if len(base) >= 4 and base[-1] == base[-2]:
                        forms.add(base[:-1])
        forms.add(w + "s")
        forms.add(w + "ed")
        forms.add(w + "ing")
    return {f for f in forms if len(f) >= 2}


def contains_word_ci(haystack: str, needle: str) -> bool:
    nl = needle.strip().lower()
    if not nl:
        return False
    hl = haystack.lower()
    if re.match(r"^[a-z0-9'-]+$", nl):
        return bool(re.search(r"(?<![a-z0-9])" + re.escape(nl) + r"(?![a-z0-9])", hl))
    return nl in hl


def count_en_words(text: str) -> int:
    tokens = re.findall(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*", text)
    return len(tokens)


class RuleReport:
    def __init__(self, rule_id: str, title: str, threshold_desc: str) -> None:
        self.rule_id = rule_id
        self.title = title
        self.threshold_desc = threshold_desc
        self.passed = True
        self.hit_count = 0
        self.total_count = 0
        self.summary_note = ""
        self.hits: List[Tuple[str, str, str]] = []  # (file, itemId, detail)

    def add_hit(self, file_rel: str, item_id: str, detail: str) -> None:
        self.hits.append((file_rel, item_id, detail))


def load_all_packs() -> Tuple[Dict[str, Any], List[Tuple[Path, Dict[str, Any]]], Dict[str, Tuple[Path, Any]]]:
    manifest_path = V6_DIR / "manifest.json"
    if not manifest_path.exists():
        print(f"ERROR: Missing {rel_path(manifest_path)}", file=sys.stderr)
        sys.exit(2)
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    stage_packs: List[Tuple[Path, Dict[str, Any]]] = []
    for i in range(1, 7):
        sp_path = V6_DIR / f"stage_{i}.json"
        if not sp_path.exists():
            print(f"ERROR: Missing {rel_path(sp_path)}", file=sys.stderr)
            sys.exit(2)
        stage_packs.append((sp_path, json.loads(sp_path.read_text(encoding="utf-8"))))

    extra_packs: Dict[str, Tuple[Path, Any]] = {}
    for p in [
        V6_DIR / "paraphrase_bank.json",
        V6_DIR / "sentences_100.json",
        PACKS_DIR / "starter_public.json",
        PACKS_DIR / "reading_vocab_core.json",
    ]:
        if p.exists():
            extra_packs[p.name] = (p, json.loads(p.read_text(encoding="utf-8")))

    return manifest, stage_packs, extra_packs


def collect_mcq_items(
    manifest: Dict[str, Any], stage_packs: List[Tuple[Path, Dict[str, Any]]]
) -> List[Dict[str, Any]]:
    """
    Collects all multiple-choice questions across:
      - quickCheck (lesson slides)
      - comprehensionCheck (lesson microReading)
      - multi_question_passage (non-TFNG questions)
      - mcq_single (D2 listening single MCQ)
      - cat_choice (manifest.placementBank kind == 'choice')
    """
    items: List[Dict[str, Any]] = []
    manifest_rel = rel_path(V6_DIR / "manifest.json")

    for sp_path, sp in stage_packs:
        f_rel = rel_path(sp_path)
        stage_id = sp.get("stageId", "")
        for lesson in sp.get("lessons", []):
            lid = lesson["lessonId"]
            for slide in lesson.get("slides", []):
                qc = slide.get("quickCheck")
                if qc and isinstance(qc.get("options"), list):
                    items.append(
                        {
                            "category": "quickCheck",
                            "stageId": stage_id,
                            "file": f_rel,
                            "itemId": f"{lid}#{slide['slideId']}",
                            "prompt": qc.get("question", ""),
                            "rawOptions": qc["options"],
                            "rawCorrectIndex": qc["correctIndex"],
                            "isCat": False,
                        }
                    )
            mr = lesson.get("microReading", {})
            cc = mr.get("comprehensionCheck")
            if cc and isinstance(cc.get("options"), list):
                items.append(
                    {
                        "category": "comprehensionCheck",
                        "stageId": stage_id,
                        "file": f_rel,
                        "itemId": f"{lid}#microReading",
                        "prompt": cc.get("question", ""),
                        "rawOptions": cc["options"],
                        "rawCorrectIndex": cc["correctIndex"],
                        "isCat": False,
                    }
                )
            for d_idx, drill in enumerate(lesson.get("scaffoldedDrills", [])):
                kind = drill.get("kind")
                if kind == "multi_question_passage":
                    for q in drill.get("questions", []):
                        opts = q.get("options", [])
                        if q.get("qType") == "tfng" or opts == ["TRUE", "FALSE", "NOT GIVEN"]:
                            continue
                        items.append(
                            {
                                "category": "multi_question_passage",
                                "stageId": stage_id,
                                "file": f_rel,
                                "itemId": f"{lid}#d{d_idx}:{q.get('qId', 'q')}",
                                "prompt": q.get("prompt", ""),
                                "rawOptions": opts,
                                "rawCorrectIndex": q["correctIndex"],
                                "isCat": False,
                            }
                        )
                elif kind == "mcq_single":
                    for q_idx, q in enumerate(drill.get("questions", [])):
                        items.append(
                            {
                                "category": "mcq_single",
                                "stageId": stage_id,
                                "file": f_rel,
                                "itemId": f"{lid}#d{d_idx}:mcq{q_idx}",
                                "prompt": q.get("prompt", ""),
                                "rawOptions": q["options"],
                                "rawCorrectIndex": q["correctIndex"],
                                "isCat": False,
                            }
                        )
                elif kind == "reading_endurance_sprint":
                    for q in drill.get("questions", []):
                        if q.get("subKind") == "mcq":
                            items.append(
                                {
                                    "category": "endurance_mcq",
                                    "stageId": stage_id,
                                    "file": f_rel,
                                    "itemId": f"{lid}#d{d_idx}:{q.get('qId', 'mcq')}",
                                    "prompt": q.get("prompt", ""),
                                    "rawOptions": q["options"],
                                    "rawCorrectIndex": q["correctIndex"],
                                    "isCat": False,
                                }
                            )

    for q in manifest.get("placementBank", []):
        if q.get("kind") == "choice" and isinstance(q.get("options"), list):
            items.append(
                {
                    "category": "cat_choice",
                    "stageId": "manifest",
                    "file": manifest_rel,
                    "itemId": q["questionId"],
                    "prompt": q.get("prompt", ""),
                    "rawOptions": q["options"],
                    "rawCorrectIndex": q["correctIndex"],
                    "isCat": True,
                }
            )

    # Compute filtered options (excluding CAT fixed "不确定 / 没听清" option)
    for it in items:
        raw_opts: List[str] = it["rawOptions"]
        raw_ci: int = it["rawCorrectIndex"]
        if it["isCat"]:
            filtered_opts: List[str] = []
            new_ci = raw_ci
            for idx, opt in enumerate(raw_opts):
                if is_cat_unsure_option(opt):
                    if idx < raw_ci:
                        new_ci -= 1
                else:
                    filtered_opts.append(opt)
            it["options"] = filtered_opts
            it["correctIndex"] = new_ci
        else:
            it["options"] = raw_opts
            it["correctIndex"] = raw_ci

    return items


def print_baseline_section(
    manifest: Dict[str, Any],
    stage_packs: List[Tuple[Path, Dict[str, Any]]],
    mcq_items: List[Dict[str, Any]],
) -> None:
    print("=" * 92)
    print("SECTION 1: ★ 开工前必读 · 11 项基线指标复核输出（未修改数据原样统计）")
    print("=" * 92)

    by_cat: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    for it in mcq_items:
        by_cat[it["category"]].append(it)

    def strict_and_tied(group: List[Dict[str, Any]]) -> Tuple[int, int, int]:
        strict_cnt = 0
        tied_cnt = 0
        for it in group:
            opts = it["options"]
            ci = it["correctIndex"]
            cl = len(opts[ci])
            dl = [len(o) for j, o in enumerate(opts) if j != ci]
            if dl:
                if cl > max(dl):
                    strict_cnt += 1
                if cl >= max(dl):
                    tied_cnt += 1
        return strict_cnt, tied_cnt, len(group)

    qc_s, qc_t, qc_n = strict_and_tied(by_cat["quickCheck"])
    qc_b = sum(1 for it in by_cat["quickCheck"] if it["correctIndex"] == 1)

    mr_s, mr_t, mr_n = strict_and_tied(by_cat["comprehensionCheck"])

    mq_all: List[Dict[str, Any]] = []
    for _sp_path, sp in stage_packs:
        for lesson in sp.get("lessons", []):
            for drill in lesson.get("scaffoldedDrills", []):
                if drill.get("kind") == "multi_question_passage":
                    for q in drill.get("questions", []):
                        mq_all.append({"options": q.get("options", []), "correctIndex": q["correctIndex"]})

    mq_s, mq_t, mq_n = strict_and_tied(mq_all)
    mq_pos = Counter(it["correctIndex"] for it in mq_all)
    mq_mcq_s, _mq_mcq_t, mq_mcq_n = strict_and_tied(by_cat["multi_question_passage"])
    mq_mcq_pos = Counter(it["correctIndex"] for it in by_cat["multi_question_passage"])

    cat_s, cat_t, cat_n = strict_and_tied(by_cat["cat_choice"])

    # Sentence builder: true chunks only, first chunk uniquely capitalized
    sb_total = 0
    sb_first_unique_cap = 0
    sb_last_unique_dot = 0
    # Sentence dictation: 33 drills, 82 blanks, tip contains answer word (case-insensitive)
    sd_drills = 0
    sd_blanks = 0
    sd_leaks = 0
    # TFNG distribution
    tfng_counter: Counter = Counter()
    # Stage 4 promised drill counts
    s4_new_kinds = {"map_labelling", "mcq_single", "mcq_multi", "matching"}
    s4_new_count = 0
    # Practice minutes sum
    total_practice_minutes = 0

    for _sp_path, sp in stage_packs:
        sid = sp.get("stageId", "")
        for lesson in sp.get("lessons", []):
            total_practice_minutes += lesson.get("practiceMinutes", 0)
            for drill in lesson.get("scaffoldedDrills", []):
                k = drill.get("kind")
                if sid == "stage_4" and k in s4_new_kinds:
                    s4_new_count += 1
                if k == "dual_mode_sentence_builder":
                    sb_total += 1
                    true_chunks = drill.get("chunks", [])
                    cap_indices = [i for i, c in enumerate(true_chunks) if c and c[0].isupper()]
                    if cap_indices == [0]:
                        sb_first_unique_cap += 1
                    dot_indices = [
                        i for i, c in enumerate(true_chunks) if c and c.rstrip()[-1:] in {".", "?", "!"}
                    ]
                    if true_chunks and dot_indices == [len(true_chunks) - 1]:
                        sb_last_unique_dot += 1
                elif k == "sentence_dictation":
                    sd_drills += 1
                    tip = drill.get("phoneticTip", "")
                    for ans_w in drill.get("expectedWords", []):
                        sd_blanks += 1
                        if contains_word_ci(tip, ans_w):
                            sd_leaks += 1
                elif k == "tfng_guided":
                    tfng_counter[drill.get("answer", "")] += 1

    # CAT bank breakdown
    pb = manifest.get("placementBank", [])
    cat_total = len(pb)
    cat_choice_cnt = sum(1 for q in pb if q.get("kind") == "choice")
    cat_spell_cnt = sum(1 for q in pb if q.get("kind") == "audio_spell")
    dim_tier_str = []
    for dim in ("vocab", "grammar", "listening", "logic"):
        counts = [
            sum(1 for q in pb if q.get("dimension") == dim and q.get("tier") == tier)
            for tier in ("A2", "B1", "B2", "C1")
        ]
        dim_tier_str.append(f"{dim}:{'/'.join(map(str, counts))}")

    # Study hours ledger 4 sources
    ledger_delib = manifest.get("studyHoursLedger", {}).get("deliberatePracticeHours")
    lessons_practice_h = round(total_practice_minutes / 60.0, 2)
    stages_practice_h = sum(st.get("practiceHours", 0) for st in manifest.get("stages", []))
    cmap_path = WEB_SRC_DIR / "modules" / "CurriculumMapView.tsx"
    hardcoded_ledger_matches: List[str] = []
    if cmap_path.exists():
        cmap_txt = cmap_path.read_text(encoding="utf-8")
        hardcoded_ledger_matches = re.findall(r"正课\s*\d+\s*h\s*\+\s*实操\s*\d+\s*h", cmap_txt)
    hardcoded_str = hardcoded_ledger_matches[0] if hardcoded_ledger_matches else "(无硬编码)"

    print(f" 1. quickCheck 正确项最长 (唯一最长)        : {qc_s}/{qc_n}  (含并列: {qc_t}/{qc_n})")
    print(f" 2. quickCheck 正确项在 B 位 (index==1)     : {qc_b}/{qc_n}")
    print(f" 3. 微阅读读懂题 正确项最长 (唯一最长)      : {mr_s}/{mr_n}  (含并列: {mr_t}/{mr_n})")
    print(
        f" 4. multi_question_passage 正确项最长       : {mq_s}/{mq_n}  "
        f"(位置分布: {{B:{mq_pos[1]}, A:{mq_pos[0]}, C:{mq_pos[2]}}}; "
        f"剔除4道TFNG子题后纯选择: {mq_mcq_s}/{mq_mcq_n}, {{B:{mq_mcq_pos[1]}, A:{mq_mcq_pos[0]}, C:{mq_mcq_pos[2]}}})"
    )
    print(f" 5. CAT 选择题正确项最长                    : {cat_s}/{cat_n} (唯一最长) / {cat_t}/{cat_n} (含并列)")
    print(
        f" 6. 连词成句“首块唯一大写”（仅统计真块）    : {sb_first_unique_cap}/{sb_total}  "
        f"(附：末块唯一带句末标点 {sb_last_unique_dot}/{sb_total})"
    )
    print(f" 7. 听写 phoneticTip 泄题                   : {sd_drills} 题共 {sd_blanks} 个空，命中 {sd_leaks} 处")
    print(
        f" 8. 课内 TFNG 分布 (FALSE / TRUE / NG)      : "
        f"{tfng_counter['FALSE']} / {tfng_counter['TRUE']} / {tfng_counter['NOT GIVEN']}"
    )
    print(
        f" 9. CAT 题库结构                            : 共 {cat_total} 题 "
        f"({cat_choice_cnt} 选择 + {cat_spell_cnt} audio_spell) | {', '.join(dim_tier_str)}"
    )
    print(
        f"10. 学时账本四个来源                        : "
        f"ledger={ledger_delib}h / 60课合计={lessons_practice_h}h / "
        f"6阶卡片合计={stages_practice_h}h / 前端硬编码=\"{hardcoded_str}\""
    )
    print(f"11. 第 4 阶 L4.1~L4.8 地图/单选/多选/配对数 : {s4_new_count}")
    print()


def evaluate_all_rules(
    manifest: Dict[str, Any],
    stage_packs: List[Tuple[Path, Dict[str, Any]]],
    extra_packs: Dict[str, Tuple[Path, Any]],
    mcq_items: List[Dict[str, Any]],
) -> List[RuleReport]:
    reports: List[RuleReport] = []

    # -------------------------------------------------------------------------
    # 1. L-LEN: Correct option uniquely longest ratio <= 1/n + 10% (4->35%, 3->43%, 2->60%)
    # -------------------------------------------------------------------------
    r_len = RuleReport(
        "L-LEN",
        "正确项唯一最长比例（同时输出含并列口径；排除 CAT 固定不确定项）",
        "4选1 ≤ 35%, 3选1 ≤ 43%, 2选1 ≤ 60%",
    )
    r_len.total_count = len(mcq_items)
    thresholds_by_n = {4: 0.35, 3: 0.43, 2: 0.60}
    by_cat_n: Dict[Tuple[str, int], List[Dict[str, Any]]] = defaultdict(list)
    for it in mcq_items:
        n = len(it["options"])
        if n >= 2:
            by_cat_n[(it["category"], n)].append(it)

    group_summaries: List[str] = []
    for (cat, n), grp in sorted(by_cat_n.items()):
        thr = thresholds_by_n.get(n, 1.0 / n + 0.10)
        strict_hits = 0
        tied_hits = 0
        for it in grp:
            opts = it["options"]
            ci = it["correctIndex"]
            cl = len(opts[ci])
            dl = [len(o) for j, o in enumerate(opts) if j != ci]
            if cl >= max(dl):
                tied_hits += 1
            if cl > max(dl):
                strict_hits += 1
                r_len.add_hit(
                    it["file"],
                    it["itemId"],
                    f"[{cat} {n}选1] 正确项长 {cl} > 最长干扰项 {max(dl)}",
                )
        ratio = strict_hits / len(grp)
        tied_ratio = tied_hits / len(grp)
        ok = ratio <= thr
        if not ok:
            r_len.passed = False
        group_summaries.append(
            f"{cat}({n}选1): 唯一最长 {strict_hits}/{len(grp)} ({ratio:.1%}, 阈值≤{thr:.0%}{'' if ok else ' ❌'}), "
            f"含并列 {tied_hits}/{len(grp)} ({tied_ratio:.1%})"
        )
    r_len.hit_count = len(r_len.hits)
    r_len.summary_note = " | ".join(group_summaries)
    reports.append(r_len)

    # -------------------------------------------------------------------------
    # 2. L-LEN2: len(correct) / median(distractor_lens) <= 1.3 per question
    # -------------------------------------------------------------------------
    r_len2 = RuleReport(
        "L-LEN2",
        "单题正确项长度 ÷ 干扰项长度中位数",
        "单题比值 ≤ 1.30",
    )
    r_len2.total_count = len(mcq_items)
    for it in mcq_items:
        opts = it["options"]
        ci = it["correctIndex"]
        cl = len(opts[ci])
        dl = [len(o) for j, o in enumerate(opts) if j != ci]
        if not dl:
            continue
        med = statistics.median(dl)
        ratio = (cl / med) if med > 0 else float("inf")
        if ratio > 1.3 + 1e-9:
            r_len2.add_hit(
                it["file"],
                it["itemId"],
                f"正确项长 {cl} / 干扰中位数 {med:.1f} = {ratio:.2f} (> 1.30)",
            )
    r_len2.hit_count = len(r_len2.hits)
    r_len2.passed = r_len2.hit_count == 0
    r_len2.summary_note = f"超标 {r_len2.hit_count}/{r_len2.total_count} 题"
    reports.append(r_len2)

    # -------------------------------------------------------------------------
    # 3. L-POS: Static correctIndex distribution (15% ~ 40% per position)
    # -------------------------------------------------------------------------
    r_pos = RuleReport(
        "L-POS",
        "静态 correctIndex 位置分布均匀度",
        "各位置占比在 15% ~ 40% 之间",
    )
    r_pos.total_count = len(mcq_items)
    pos_notes: List[str] = []
    letters = "ABCDEFGH"
    for (cat, n), grp in sorted(by_cat_n.items()):
        if n < 3 or len(grp) == 0:
            continue
        cnt = Counter(it["correctIndex"] for it in grp)
        dist_parts = []
        cat_bad = False
        for pos in range(n):
            c = cnt[pos]
            pct = c / len(grp)
            flag = ""
            if pct < 0.15 or pct > 0.40:
                cat_bad = True
                flag = "❌"
                r_pos.add_hit(
                    grp[0]["file"],
                    f"{cat}({n}选1):pos_{letters[pos]}",
                    f"位置 {letters[pos]} 占比 {c}/{len(grp)} ({pct:.1%}) 超出 [15%, 40%]",
                )
            dist_parts.append(f"{letters[pos]}:{c}({pct:.0%}){flag}")
        if cat_bad:
            r_pos.passed = False
        pos_notes.append(f"{cat}({n}选1, 共{len(grp)}): " + ", ".join(dist_parts))
    r_pos.hit_count = len(r_pos.hits)
    r_pos.summary_note = " | ".join(pos_notes)
    reports.append(r_pos)

    # -------------------------------------------------------------------------
    # 4. L-PAREN: Parenthetical explanations inside MCQ options (0 allowed)
    # -------------------------------------------------------------------------
    r_paren = RuleReport(
        "L-PAREN",
        "选择题选项内夹带括号解析（如 （因为…） 或 (...) ）",
        "0 处",
    )
    paren_re = re.compile(r"（[^）]{2,}）|\([^)]{2,}\)")
    total_opts = 0
    for it in mcq_items:
        for opt_idx, opt in enumerate(it["rawOptions"]):
            if it["isCat"] and is_cat_unsure_option(opt):
                continue
            total_opts += 1
            m_p = paren_re.search(opt)
            if m_p:
                r_paren.add_hit(
                    it["file"],
                    f"{it['itemId']}#opt{opt_idx}",
                    f"选项含括号内容: {m_p.group(0)!r}",
                )
    # Also scan mcq_multi if present
    for sp_path, sp in stage_packs:
        f_rel = rel_path(sp_path)
        for lesson in sp.get("lessons", []):
            lid = lesson["lessonId"]
            for d_idx, drill in enumerate(lesson.get("scaffoldedDrills", [])):
                if drill.get("kind") == "mcq_multi":
                    for opt_idx, opt in enumerate(drill.get("options", [])):
                        total_opts += 1
                        m_p = paren_re.search(opt)
                        if m_p:
                            r_paren.add_hit(
                                f_rel,
                                f"{lid}#d{d_idx}:opt{opt_idx}",
                                f"多选选项含括号内容: {m_p.group(0)!r}",
                            )
    r_paren.total_count = total_opts
    r_paren.hit_count = len(r_paren.hits)
    r_paren.passed = r_paren.hit_count == 0
    r_paren.summary_note = f"扫描 {total_opts} 个选项，命中 {r_paren.hit_count} 处"
    reports.append(r_paren)

    # -------------------------------------------------------------------------
    # 5. L-CHUNK: Sentence builder chunks (true + distractor) capitalization & trailing punctuation
    # -------------------------------------------------------------------------
    r_chunk = RuleReport(
        "L-CHUNK",
        "连词成句真块与干扰块首字母大写或末尾标点泄题",
        "0 处（专有名词与 I 白名单除外）",
    )
    sb_drill_count = 0
    for sp_path, sp in stage_packs:
        f_rel = rel_path(sp_path)
        for lesson in sp.get("lessons", []):
            lid = lesson["lessonId"]
            for d_idx, drill in enumerate(lesson.get("scaffoldedDrills", [])):
                if drill.get("kind") != "dual_mode_sentence_builder":
                    continue
                sb_drill_count += 1
                all_chunks = [
                    ("chunk", i, c) for i, c in enumerate(drill.get("chunks", []))
                ] + [
                    ("distractor", i, c) for i, c in enumerate(drill.get("distractorChunks", []))
                ]
                issues: List[str] = []
                for c_type, c_idx, c_text in all_chunks:
                    s = c_text.strip()
                    if not s:
                        continue
                    first_token = re.split(r"[\s/]+", s)[0].strip("“”\"'()[]")
                    first_clean = first_token.rstrip(",.;:!?")
                    if s[0].isupper() and first_token not in PROPER_NOUN_PREFIXES and first_clean not in PROPER_NOUN_PREFIXES:
                        issues.append(f"{c_type}[{c_idx}]首字母大写({first_token!r})")
                    if s[-1] in {".", "?", "!"}:
                        issues.append(f"{c_type}[{c_idx}]末尾句号/标点({s[-1]!r})")
                if issues:
                    r_chunk.add_hit(
                        f_rel,
                        f"{lid}#d{d_idx}",
                        "; ".join(issues[:4]) + (f" 等{len(issues)}处" if len(issues) > 4 else ""),
                    )
    r_chunk.total_count = sb_drill_count
    r_chunk.hit_count = len(r_chunk.hits)
    r_chunk.passed = r_chunk.hit_count == 0
    r_chunk.summary_note = f"扫描 {sb_drill_count} 道连词成句，违规 {r_chunk.hit_count} 题"
    reports.append(r_chunk)

    # -------------------------------------------------------------------------
    # 6. L-LEAK: Hint/prompt fields leaking answer words or spelling clues
    # -------------------------------------------------------------------------
    r_leak = RuleReport(
        "L-LEAK",
        "提示或题干字段泄露答案词（听写 phoneticTip、TFNG step1Hint、填空提示、CAT prompt/subText）",
        "0 处",
    )
    leak_checked = 0
    tfng_answer_leak_re = re.compile(
        r"\b(TRUE|FALSE|NOT\s+GIVEN)\b|选\s*(TRUE|FALSE|NG)|还算不算没提|终极绝对词检验|终极强加比较检验",
        re.I,
    )
    for sp_path, sp in stage_packs:
        f_rel = rel_path(sp_path)
        for lesson in sp.get("lessons", []):
            lid = lesson["lessonId"]
            for d_idx, drill in enumerate(lesson.get("scaffoldedDrills", [])):
                kind = drill.get("kind")
                if kind == "sentence_dictation":
                    tip = drill.get("phoneticTip", "")
                    for w_idx, ans_w in enumerate(drill.get("expectedWords", [])):
                        leak_checked += 1
                        matched_form = None
                        if contains_word_ci(tip, ans_w):
                            matched_form = ans_w.strip()
                        else:
                            for vf in word_variants(ans_w):
                                if len(vf) >= 4 and contains_word_ci(tip, vf):
                                    matched_form = vf
                                    break
                        if matched_form:
                            r_leak.add_hit(
                                f_rel,
                                f"{lid}#d{d_idx}:blank{w_idx}",
                                f"phoneticTip 出现答案词/词干 {matched_form!r} (答案={ans_w!r})",
                            )
                elif kind == "tfng_guided":
                    leak_checked += 1
                    hint = drill.get("step1Hint", "")
                    ev = drill.get("evidencePhrase", "").strip()
                    leaked_reasons: List[str] = []
                    m_tf = tfng_answer_leak_re.search(hint)
                    if m_tf:
                        leaked_reasons.append(f"暗示判断方向({m_tf.group(0)!r})")
                    # Check if >=2 consecutive English words from evidencePhrase are quoted verbatim in step1Hint
                    ev_words = re.findall(r"[A-Za-z]{3,}", ev)
                    for j in range(len(ev_words) - 1):
                        bigram = f"{ev_words[j]} {ev_words[j + 1]}"
                        if bigram.lower() in hint.lower():
                            leaked_reasons.append(f"直接摘抄证据原词({bigram!r})")
                            break
                    if leaked_reasons:
                        r_leak.add_hit(
                            f_rel,
                            f"{lid}#d{d_idx}",
                            "step1Hint 泄题: " + ", ".join(leaked_reasons),
                        )
                elif kind == "guided_listening_cloze":
                    leak_checked += 1
                    gtip = drill.get("grammarTip", "")
                    for ans_w in drill.get("answers", []):
                        for vf in word_variants(ans_w):
                            if len(vf) >= 4 and contains_word_ci(gtip, vf):
                                r_leak.add_hit(
                                    f_rel,
                                    f"{lid}#d{d_idx}",
                                    f"grammarTip 出现答案词/词干 {vf!r} (答案={ans_w!r})",
                                )
                                break
                elif kind == "gap_completion":
                    leak_checked += 1
                    tmpl = drill.get("template", "")
                    for b_idx, acc_list in enumerate(drill.get("answers", [])):
                        for ans_w in acc_list:
                            if len(ans_w.strip()) >= 4 and contains_word_ci(tmpl, ans_w):
                                r_leak.add_hit(
                                    f_rel,
                                    f"{lid}#d{d_idx}:gap{b_idx}",
                                    f"填空题干出现答案词 {ans_w!r}",
                                )
                                break

    # CAT prompt & subText leak scan
    manifest_rel = rel_path(V6_DIR / "manifest.json")
    cat_spell_clue_re = re.compile(r"不发音字母|双写|的复数|变形|注意中间元音")
    for q in manifest.get("placementBank", []):
        leak_checked += 1
        qid = q["questionId"]
        prompt_and_sub = f"{q.get('prompt', '')} {q.get('subText', '')}"
        if q.get("kind") == "audio_spell":
            targets = [q.get("speakText", "")] + q.get("expectedSpellings", [])
            leaked = None
            for t in targets:
                for vf in word_variants(t):
                    if len(vf) >= 4 and contains_word_ci(prompt_and_sub, vf):
                        leaked = f"出现答案词/词根 {vf!r}"
                        break
                if leaked:
                    break
            if not leaked:
                m_clue = cat_spell_clue_re.search(q.get("prompt", ""))
                if m_clue:
                    leaked = f"prompt 提示拼写细节({m_clue.group(0)!r})"
            if leaked:
                r_leak.add_hit(manifest_rel, qid, f"CAT 听写题泄题: {leaked}")
        elif q.get("kind") == "choice":
            opts = q.get("options", [])
            ci = q.get("correctIndex", 0)
            if 0 <= ci < len(opts):
                ans_opt = opts[ci].strip()
                if len(ans_opt) >= 3 and ans_opt.lower() in q.get("prompt", "").lower():
                    r_leak.add_hit(manifest_rel, qid, f"CAT 选择题题干包含正确项 {ans_opt!r}")

    r_leak.total_count = leak_checked
    r_leak.hit_count = len(r_leak.hits)
    r_leak.passed = r_leak.hit_count == 0
    r_leak.summary_note = f"检查 {leak_checked} 处提示/题干，泄题 {r_leak.hit_count} 处"
    reports.append(r_leak)

    # -------------------------------------------------------------------------
    # 7. L-HINT: Question stems containing "(Hint:" or "找…原词"
    # -------------------------------------------------------------------------
    r_hint = RuleReport(
        "L-HINT",
        "题干出现 `(Hint:` 或 `找…原词` 直接喂答案线索",
        "0 处",
    )
    hint_re = re.compile(r"\(\s*Hint\s*:|（\s*Hint\s*[：:]|找[^，。；\n\"']{0,12}原词", re.I)
    stems_checked = 0
    for it in mcq_items:
        stems_checked += 1
        m_h = hint_re.search(it["prompt"])
        if m_h:
            r_hint.add_hit(it["file"], it["itemId"], f"题干含提示语: {m_h.group(0)!r}")
    for sp_path, sp in stage_packs:
        f_rel = rel_path(sp_path)
        for lesson in sp.get("lessons", []):
            lid = lesson["lessonId"]
            for d_idx, drill in enumerate(lesson.get("scaffoldedDrills", [])):
                for field in ("prompt", "zhPrompt", "statement", "template", "sentenceTemplate"):
                    val = drill.get(field)
                    if isinstance(val, str):
                        stems_checked += 1
                        m_h = hint_re.search(val)
                        if m_h:
                            r_hint.add_hit(f_rel, f"{lid}#d{d_idx}:{field}", f"题干含提示语: {m_h.group(0)!r}")
    r_hint.total_count = stems_checked
    r_hint.hit_count = len(r_hint.hits)
    r_hint.passed = r_hint.hit_count == 0
    r_hint.summary_note = f"扫描 {stems_checked} 条题干，命中 {r_hint.hit_count} 处"
    reports.append(r_hint)

    # -------------------------------------------------------------------------
    # 8. L-TFNG: Each stage's TRUE / FALSE / NOT GIVEN share within 25% ~ 42%
    # -------------------------------------------------------------------------
    r_tfng = RuleReport(
        "L-TFNG",
        "各阶课内 TFNG（含多题 TFNG）TRUE / FALSE / NOT GIVEN 比例均衡",
        "每项占比 25% ~ 42%",
    )
    tfng_by_stage: Dict[str, Tuple[str, Counter]] = {}
    total_tfng = 0
    for sp_path, sp in stage_packs:
        f_rel = rel_path(sp_path)
        sid = sp.get("stageId", "")
        cnt: Counter = Counter()
        for lesson in sp.get("lessons", []):
            for drill in lesson.get("scaffoldedDrills", []):
                if drill.get("kind") == "tfng_guided":
                    cnt[drill.get("answer", "")] += 1
                elif drill.get("kind") == "multi_question_passage":
                    for q in drill.get("questions", []):
                        opts = q.get("options", [])
                        if q.get("qType") == "tfng" or opts == ["TRUE", "FALSE", "NOT GIVEN"]:
                            ci = q.get("correctIndex", -1)
                            if 0 <= ci < len(opts):
                                cnt[opts[ci]] += 1
                elif drill.get("kind") == "reading_endurance_sprint":
                    for q in drill.get("questions", []):
                        if q.get("subKind") == "tfng":
                            cnt[q.get("answer", "")] += 1
        stage_tot = sum(cnt.values())
        if stage_tot > 0:
            tfng_by_stage[sid] = (f_rel, cnt)
            total_tfng += stage_tot

    tfng_notes: List[str] = []
    for sid, (f_rel, cnt) in sorted(tfng_by_stage.items()):
        st_tot = sum(cnt.values())
        parts = []
        for label in ("TRUE", "FALSE", "NOT GIVEN"):
            c = cnt[label]
            pct = c / st_tot
            parts.append(f"{label}={c}({pct:.0%})")
            if pct < 0.25 or pct > 0.42:
                r_tfng.add_hit(
                    f_rel,
                    f"{sid}:{label}",
                    f"{sid} 中 {label} 占比 {c}/{st_tot} ({pct:.1%}) 超出 [25%, 42%]",
                )
        tfng_notes.append(f"{sid}(共{st_tot}): " + ", ".join(parts))

    r_tfng.total_count = total_tfng
    r_tfng.hit_count = len(r_tfng.hits)
    r_tfng.passed = r_tfng.hit_count == 0
    r_tfng.summary_note = " | ".join(tfng_notes) if tfng_notes else "无 TFNG 题目"
    reports.append(r_tfng)

    # -------------------------------------------------------------------------
    # 9. L-WC: Micro-reading median word count progression & target bands (D1)
    # -------------------------------------------------------------------------
    r_wc = RuleReport(
        "L-WC",
        "各阶微阅读词数中位数按阶达标并形成难度坡度",
        "S1:50~70, S2:80~110, S3:150~220, S4:150~300, S5:120~180, S6:800~900",
    )
    wc_notes: List[str] = []
    stage_medians: Dict[str, float] = {}
    lesson_total = 0
    for sp_path, sp in stage_packs:
        f_rel = rel_path(sp_path)
        sid = sp.get("stageId", "")
        wcs: List[int] = []
        for lesson in sp.get("lessons", []):
            lesson_total += 1
            segs = lesson.get("microReading", {}).get("segments", [])
            full_text = " ".join(s.get("text", "") for s in segs)
            wcs.append(count_en_words(full_text))
        med = statistics.median(wcs) if wcs else 0.0
        stage_medians[sid] = med
        lo, hi = STAGE_WC_TARGETS.get(sid, (50, 900))
        in_band = lo <= med <= hi
        wc_notes.append(f"{sid}: 中位 {med:.0f}词 (目标 {lo}~{hi}{'' if in_band else ' ❌'})")
        if not in_band:
            r_wc.add_hit(
                f_rel,
                sid,
                f"微阅读词数中位数 {med:.1f} 未落在目标区间 [{lo}, {hi}] (当前范围 {min(wcs)}~{max(wcs)})",
            )
    # Check reading progression S1 < S2 < S3 < S6
    prog_chain = ["stage_1", "stage_2", "stage_3", "stage_6"]
    for a, b in zip(prog_chain, prog_chain[1:]):
        if stage_medians.get(a, 0) >= stage_medians.get(b, 0):
            r_wc.add_hit(
                rel_path(V6_DIR / f"{b}.json"),
                f"{a}->{b}",
                f"词数中位数未递增: {a}({stage_medians.get(a, 0):.1f}) >= {b}({stage_medians.get(b, 0):.1f})",
            )
    r_wc.total_count = lesson_total
    r_wc.hit_count = len(r_wc.hits)
    r_wc.passed = r_wc.hit_count == 0
    r_wc.summary_note = " | ".join(wc_notes)
    reports.append(r_wc)

    # -------------------------------------------------------------------------
    # 10. L-STAGE: Legacy V5 stage terminology across packs, web/src, vite.config.ts, scripts/*_data
    # -------------------------------------------------------------------------
    r_stage = RuleReport(
        "L-STAGE",
        "过时阶段文案残留（五阶、36课/36节、第四阶…因果、第五阶…模考、前四阶）",
        "0 处",
    )
    legacy_re = re.compile(
        r"(?<!第)五阶|36\s*课|36\s*节|第[四4]阶[^\n。；]{0,20}因果|第[五5]阶[^\n。；]{0,20}模考|前四阶"
    )
    scan_files: List[Path] = []
    scan_files.extend(sorted(PACKS_DIR.rglob("*.json")))
    scan_files.extend(sorted(WEB_SRC_DIR.rglob("*.ts")))
    scan_files.extend(sorted(WEB_SRC_DIR.rglob("*.tsx")))
    if VITE_CONFIG_PATH.exists():
        scan_files.append(VITE_CONFIG_PATH)
    for data_dir in sorted(SCRIPTS_DIR.glob("*_data")):
        if data_dir.is_dir():
            scan_files.extend(sorted(data_dir.rglob("*.py")))

    for fp in scan_files:
        f_rel = rel_path(fp)
        text = fp.read_text(encoding="utf-8")
        for line_no, line in enumerate(text.splitlines(), start=1):
            for m_leg in legacy_re.finditer(line):
                snippet = line.strip()
                if len(snippet) > 72:
                    pos = m_leg.start()
                    start = max(0, pos - 20)
                    snippet = "..." + line[start : start + 68].strip() + "..."
                r_stage.add_hit(
                    f_rel,
                    f"L{line_no}",
                    f"命中 {m_leg.group(0)!r}: {snippet}",
                )
    r_stage.total_count = len(scan_files)
    r_stage.hit_count = len(r_stage.hits)
    r_stage.passed = r_stage.hit_count == 0
    r_stage.summary_note = f"扫描 {len(scan_files)} 个文件，命中 {r_stage.hit_count} 处旧阶段表述"
    reports.append(r_stage)

    # -------------------------------------------------------------------------
    # 11. L-KIND: Stage 4 lessons have >= 2 drills matching promised listening question types
    # -------------------------------------------------------------------------
    r_kind = RuleReport(
        "L-KIND",
        "第 4 阶每课至少 2 道与标题承诺一致的进阶听力题型（地图/流程表格/单选/多选/配对）",
        "目标课每课 ≥ 2 道对应题型",
    )
    s4_pair = next(((p, sp) for p, sp in stage_packs if sp.get("stageId") == "stage_4"), None)
    if s4_pair:
        s4_path, s4_pack = s4_pair
        s4_rel = rel_path(s4_path)
        s4_lessons = s4_pack.get("lessons", [])
        r_kind.total_count = len(STAGE_4_EXPECTED_KINDS)
        for lesson in s4_lessons:
            lid = lesson["lessonId"]
            if lid not in STAGE_4_EXPECTED_KINDS:
                continue
            expected_set = STAGE_4_EXPECTED_KINDS[lid]
            matched_cnt = sum(
                1 for d in lesson.get("scaffoldedDrills", []) if d.get("kind") in expected_set
            )
            if matched_cnt < 2:
                r_kind.add_hit(
                    s4_rel,
                    lid,
                    f"期望题型 {sorted(expected_set)} 至少 2 道，实际 {matched_cnt} 道",
                )
    r_kind.hit_count = len(r_kind.hits)
    r_kind.passed = r_kind.hit_count == 0
    r_kind.summary_note = f"核查 {r_kind.total_count} 节第 4 阶核心课，未达标 {r_kind.hit_count} 节"
    reports.append(r_kind)

    # -------------------------------------------------------------------------
    # 12. L-LEDGER: Study-hours consistency across ledger, stages, lessons & frontend source
    # -------------------------------------------------------------------------
    r_ledger = RuleReport(
        "L-LEDGER",
        "学时账本一致性（manifest 账本 / 60课分钟合计 / 6阶卡片 / recommendedPeriod / 前端零硬编码）",
        "各来源误差 ≤ 1h，前端写死学时文案 0 处",
    )
    manifest_rel = rel_path(V6_DIR / "manifest.json")
    ledger = manifest.get("studyHoursLedger", {})
    ledger_core = float(ledger.get("coreLessonsHours", 0))
    ledger_prac = float(ledger.get("deliberatePracticeHours", 0))

    lessons_core_min = 0
    lessons_prac_min = 0
    per_stage_min: Dict[str, Tuple[int, int, int]] = {}  # sid -> (lesson_cnt, core_min, prac_min)
    for _sp_path, sp in stage_packs:
        sid = sp.get("stageId", "")
        l_list = sp.get("lessons", [])
        c_m = sum(l.get("estimatedMinutes", 0) for l in l_list)
        p_m = sum(l.get("practiceMinutes", 0) for l in l_list)
        per_stage_min[sid] = (len(l_list), c_m, p_m)
        lessons_core_min += c_m
        lessons_prac_min += p_m

    lessons_core_h = lessons_core_min / 60.0
    lessons_prac_h = lessons_prac_min / 60.0
    stages_core_h = sum(float(st.get("coreHours", 0)) for st in manifest.get("stages", []))
    stages_prac_h = sum(float(st.get("practiceHours", 0)) for st in manifest.get("stages", []))

    ledger_checks = 4  # global checks + per-stage checks + frontend files
    if abs(ledger_prac - lessons_prac_h) > 1.0:
        r_ledger.add_hit(
            manifest_rel,
            "studyHoursLedger.deliberatePracticeHours",
            f"账本 {ledger_prac}h vs 60课 practiceMinutes 合计 {lessons_prac_h:.2f}h (差 {abs(ledger_prac - lessons_prac_h):.2f}h > 1h)",
        )
    if abs(ledger_prac - stages_prac_h) > 1.0:
        r_ledger.add_hit(
            manifest_rel,
            "stages.practiceHours",
            f"账本 {ledger_prac}h vs 6阶 practiceHours 合计 {stages_prac_h:.2f}h (差 {abs(ledger_prac - stages_prac_h):.2f}h > 1h)",
        )
    if abs(ledger_core - lessons_core_h) > 1.0:
        r_ledger.add_hit(
            manifest_rel,
            "studyHoursLedger.coreLessonsHours",
            f"账本 {ledger_core}h vs 60课 estimatedMinutes 合计 {lessons_core_h:.2f}h",
        )
    if abs(ledger_core - stages_core_h) > 1.0:
        r_ledger.add_hit(
            manifest_rel,
            "stages.coreHours",
            f"账本 {ledger_core}h vs 6阶 coreHours 合计 {stages_core_h:.2f}h",
        )

    for st in manifest.get("stages", []):
        ledger_checks += 1
        sid = st["stageId"]
        st_core = float(st.get("coreHours", 0))
        st_prac = float(st.get("practiceHours", 0))
        rec_period = st.get("recommendedPeriod", "")
        _l_cnt, c_m, p_m = per_stage_min.get(sid, (0, 0, 0))
        if abs(st_core - c_m / 60.0) > 0.5:
            r_ledger.add_hit(
                manifest_rel,
                f"{sid}.coreHours",
                f"卡片 coreHours={st_core}h vs 本阶课合计 {c_m / 60.0:.2f}h",
            )
        if abs(st_prac - p_m / 60.0) > 0.5:
            r_ledger.add_hit(
                manifest_rel,
                f"{sid}.practiceHours",
                f"卡片 practiceHours={st_prac}h vs 本阶课合计 {p_m / 60.0:.2f}h",
            )
        # Check recommendedPeriod embedded hours numbers
        m_rec = re.search(r"正课\s*~?([\d.]+)h.*?(?:实操|练习)\s*~?([\d.]+)h", rec_period)
        if m_rec:
            rec_c, rec_p = float(m_rec.group(1)), float(m_rec.group(2))
            if abs(rec_c - st_core) > 0.1 or abs(rec_p - st_prac) > 0.1:
                r_ledger.add_hit(
                    manifest_rel,
                    f"{sid}.recommendedPeriod",
                    f"文案 {rec_period!r} 与 coreHours={st_core} / practiceHours={st_prac} 不一致",
                )

    hardcoded_hours_re = re.compile(r"正课\s*\d+\s*h|实操\s*\d+\s*h|\b180\s*h\s*体系")
    for fp in sorted(WEB_SRC_DIR.rglob("*.tsx")) + sorted(WEB_SRC_DIR.rglob("*.ts")):
        ledger_checks += 1
        txt = fp.read_text(encoding="utf-8")
        for line_no, line in enumerate(txt.splitlines(), start=1):
            m_hh = hardcoded_hours_re.search(line)
            if m_hh:
                r_ledger.add_hit(
                    rel_path(fp),
                    f"L{line_no}",
                    f"前端写死学时文案: {m_hh.group(0)!r}",
                )

    r_ledger.total_count = ledger_checks
    r_ledger.hit_count = len(r_ledger.hits)
    r_ledger.passed = r_ledger.hit_count == 0
    r_ledger.summary_note = (
        f"ledger={ledger_prac}h, 60课={lessons_prac_h:.2f}h, 6阶={stages_prac_h:.1f}h | 不一致项 {r_ledger.hit_count} 处"
    )
    reports.append(r_ledger)

    # -------------------------------------------------------------------------
    # 13. L-ANS: Reading gap_completion answers appear verbatim in passage & obey wordLimit
    # -------------------------------------------------------------------------
    r_ans = RuleReport(
        "L-ANS",
        "阅读填空题 (gap_completion) 答案必须原样出现在原文且满足字数上限",
        "100% 满足",
    )
    word_limit_max = {
        "ONE WORD ONLY": 1,
        "ONE WORD AND/OR A NUMBER": 2,
        "NO MORE THAN TWO WORDS": 2,
        "NO MORE THAN THREE WORDS": 3,
    }
    gap_blanks_total = 0
    for sp_path, sp in stage_packs:
        f_rel = rel_path(sp_path)
        for lesson in sp.get("lessons", []):
            lid = lesson["lessonId"]
            for d_idx, drill in enumerate(lesson.get("scaffoldedDrills", [])):
                if drill.get("kind") == "reading_endurance_sprint":
                    passage = " ".join(p.get("text", "") for p in drill.get("paragraphs", []))
                    for q in drill.get("questions", []):
                        if q.get("subKind") != "gap":
                            continue
                        gap_blanks_total += 1
                        max_w = word_limit_max.get(q.get("wordLimit", "ONE WORD ONLY"), 1)
                        for ans_str in q.get("acceptedAnswers", []):
                            wc = len(ans_str.strip().split())
                            if wc > max_w:
                                r_ans.add_hit(
                                    f_rel,
                                    f"{lid}#d{d_idx}:{q.get('qId', 'gap')}",
                                    f"答案 {ans_str!r} 词数 {wc} 超过上限 {q.get('wordLimit')} ({max_w})",
                                )
                            if ans_str.strip() not in passage:
                                r_ans.add_hit(
                                    f_rel,
                                    f"{lid}#d{d_idx}:{q.get('qId', 'gap')}",
                                    f"长篇阅读填空答案 {ans_str!r} 未原样出现在 passage 中",
                                )
                    continue
                if drill.get("kind") != "gap_completion":
                    continue
                max_w = word_limit_max.get(drill.get("wordLimit", "ONE WORD ONLY"), 1)
                passage = drill.get("passage", "") or ""
                is_reading = drill.get("source") == "reading"
                for b_idx, acc_list in enumerate(drill.get("answers", [])):
                    gap_blanks_total += 1
                    for ans_str in acc_list:
                        wc = len(ans_str.strip().split())
                        if wc > max_w:
                            r_ans.add_hit(
                                f_rel,
                                f"{lid}#d{d_idx}:gap{b_idx}",
                                f"答案 {ans_str!r} 词数 {wc} 超过上限 {drill.get('wordLimit')} ({max_w})",
                            )
                        if is_reading and ans_str.strip() not in passage:
                            r_ans.add_hit(
                                f_rel,
                                f"{lid}#d{d_idx}:gap{b_idx}",
                                f"阅读填空答案 {ans_str!r} 未原样出现在 passage 中",
                            )
    r_ans.total_count = gap_blanks_total
    r_ans.hit_count = len(r_ans.hits)
    r_ans.passed = r_ans.hit_count == 0
    r_ans.summary_note = (
        f"共 {gap_blanks_total} 个 gap_completion 空位，违规 {r_ans.hit_count} 处"
        if gap_blanks_total > 0
        else "当前尚无 gap_completion 题型 (0/0，待 D3 迁入)"
    )
    reports.append(r_ans)

    # -------------------------------------------------------------------------
    # 14. L-SRC: Every content & external entry has valid `source` + whitelisted license (§6)
    # -------------------------------------------------------------------------
    r_src = RuleReport(
        "L-SRC",
        "全部词库与题库条目带合法 source 字段且许可证在白名单内",
        "100% 合法 source（白名单：CC0 / CC BY / CC BY-SA / MIT / Apache-2.0 / 公有领域 / CEFR-J）",
    )
    allowed_licenses = {
        "CC0", "CC0-1.0",
        "CC BY", "CC-BY-4.0", "CC BY 4.0",
        "CC BY-SA", "CC-BY-SA-4.0", "CC BY-SA 4.0",
        "MIT", "Apache-2.0",
        "Public-Domain", "公有领域",
        "CEFR-J-Citation",
    }
    src_checked = 0

    def check_source_obj(file_rel: str, item_id: str, obj: Dict[str, Any]) -> None:
        nonlocal src_checked
        src_checked += 1
        src = obj.get("source")
        if isinstance(src, str):
            # gap_completion uses `source` for 'reading'|'listening'; provenance lives in `contentSource`
            src = obj.get("contentSource")
        if not isinstance(src, dict):
            r_src.add_hit(file_rel, item_id, "缺少结构化 source 溯源字段")
            return
        origin = str(src.get("origin") or "").strip()
        lic = str(src.get("license") or "").strip()
        if not origin:
            r_src.add_hit(file_rel, item_id, "source.origin 为空")
        if lic not in allowed_licenses:
            r_src.add_hit(file_rel, item_id, f"source.license 不在白名单内: {lic!r}")
        if origin and origin != "self_generated":
            if not (src.get("url") or src.get("id")):
                r_src.add_hit(file_rel, item_id, f"外部条目 {origin!r} 缺少 url 或 id")
            if lic in {"CC BY", "CC-BY-4.0", "CC BY 4.0", "CC BY-SA", "CC-BY-SA-4.0", "CC BY-SA 4.0", "CEFR-J-Citation"} and not src.get("attribution"):
                r_src.add_hit(file_rel, item_id, f"外部条目 {origin!r} ({lic}) 缺少署名 attribution")

    for sp_path, sp in stage_packs:
        f_rel = rel_path(sp_path)
        for lesson in sp.get("lessons", []):
            lid = lesson["lessonId"]
            check_source_obj(f_rel, lid, lesson)
            for d_idx, d in enumerate(lesson.get("scaffoldedDrills", [])):
                check_source_obj(f_rel, f"{lid}#d{d_idx}:{d.get('kind')}", d)

    for q in manifest.get("placementBank", []):
        check_source_obj(manifest_rel, q.get("questionId", "cat"), q)

    if "paraphrase_bank.json" in extra_packs:
        p_path, p_data = extra_packs["paraphrase_bank.json"]
        p_rel = rel_path(p_path)
        for u in p_data.get("units", []):
            for pair in u.get("pairs", []):
                check_source_obj(p_rel, pair.get("pairId", pair.get("stem", "?")), pair)

    if "sentences_100.json" in extra_packs:
        s_path, s_data = extra_packs["sentences_100.json"]
        s_rel = rel_path(s_path)
        for sent in s_data.get("sentences", []):
            check_source_obj(s_rel, sent.get("sentenceId", "?"), sent)

    if "starter_public.json" in extra_packs:
        st_path, st_data = extra_packs["starter_public.json"]
        st_rel = rel_path(st_path)
        for bucket in ("listening", "collocations", "reading", "writing", "speaking"):
            for row in st_data.get(bucket, []):
                check_source_obj(st_rel, row.get("itemId", bucket), row)

    if "reading_vocab_core.json" in extra_packs:
        rv_path, rv_data = extra_packs["reading_vocab_core.json"]
        rv_rel = rel_path(rv_path)
        for row in rv_data.get("items", []):
            check_source_obj(rv_rel, row.get("itemId", row.get("word", "?")), row)

    if "lookup_dict.json" in extra_packs:
        ld_path, ld_data = extra_packs["lookup_dict.json"]
        check_source_obj(rel_path(ld_path), "lookup_dict_pack", ld_data)

    r_src.total_count = src_checked
    r_src.hit_count = len(r_src.hits)
    r_src.passed = r_src.hit_count == 0
    r_src.summary_note = f"核查 {src_checked} 条内容/词库条目，source 违规 {r_src.hit_count} 处"
    reports.append(r_src)

    # -------------------------------------------------------------------------
    # 15. L-BANNED: Zero banned numbers / commercial book / author references (§6)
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
        f_resolved = py_f.resolve()
        if f_resolved == self_path:
            continue
        rel_str = rel_path(py_f)
        # Skip raw fetch cache, committed audit trail of old_v7, and quality prompt/validator scripts
        if rel_str.startswith(("scripts/resources/fetch/", "scripts/resources/review/", "scripts/resources/quality/")):
            continue
        banned_files.append(py_f)

    for fp in banned_files:
        f_rel = rel_path(fp)
        text = fp.read_text(encoding="utf-8", errors="replace")
        for line_no, line in enumerate(text.splitlines(), start=1):
            for m_b in banned_re.finditer(line):
                pos = m_b.start()
                # Ignore pure JSON character-offset integers (`"start": 179` / `"end": 179` / `"start": 538`)
                prefix_ctx = line[max(0, pos - 12) : pos]
                if re.search(r'"(?:start|end)"\s*:\s*$', prefix_ctx):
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
    # 16. L-UPSTREAM: Normalized similarity check vs local-only upstream references (§6)
    # -------------------------------------------------------------------------
    r_up = RuleReport(
        "L-UPSTREAM",
        "百句/同义替换/连词成句与受限上游（IELTS_100_Sentence、my-ielts、earthworm）相似度防雷同校验",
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
        up_ew = up_refs.get("earthworm_sentences", [])

        if "sentences_100.json" in extra_packs:
            s_path, s_data = extra_packs["sentences_100.json"]
            s_rel = rel_path(s_path)
            for sent in s_data.get("sentences", []):
                up_checked += 1
                ns = norm_up(sent.get("fullSentence", ""))
                best = max((tok_jacc(ns, u) for u in up_100), default=0.0)
                if best >= 0.55:
                    r_up.add_hit(s_rel, sent.get("sentenceId", "?"), f"与 IELTS_100_Sentence 相似度 {best:.2f} >= 0.55")

        if "paraphrase_bank.json" in extra_packs:
            p_path, p_data = extra_packs["paraphrase_bank.json"]
            p_rel = rel_path(p_path)
            for u in p_data.get("units", []):
                for pair in u.get("pairs", []):
                    up_checked += 1
                    a, b = norm_up(pair.get("stem", "")), norm_up(pair.get("paraphrase", ""))
                    if a and b and (min(a, b), max(a, b)) in up_pairs:
                        r_up.add_hit(p_rel, pair.get("pairId", a), f"与 my-ielts 词对完全重合: {a!r} <-> {b!r}")

        for sp_path, sp in stage_packs:
            f_rel = rel_path(sp_path)
            for lesson in sp.get("lessons", []):
                lid = lesson["lessonId"]
                for d_idx, d in enumerate(lesson.get("scaffoldedDrills", [])):
                    k = d.get("kind")
                    if k == "dual_mode_sentence_builder":
                        up_checked += 1
                        ns = norm_up(d.get("fullSentence", ""))
                        best = max((tok_jacc(ns, u) for u in up_ew), default=0.0)
                        if best >= 0.70:
                            r_up.add_hit(f_rel, f"{lid}#d{d_idx}", f"与 earthworm 句库相似度 {best:.2f} >= 0.70")
                    elif k == "paraphrase_reflex":
                        for pair in d.get("pairs", []):
                            up_checked += 1
                            a, b = norm_up(pair.get("stem", "")), norm_up(pair.get("paraphrase", ""))
                            if a and b and (min(a, b), max(a, b)) in up_pairs:
                                r_up.add_hit(f_rel, f"{lid}#d{d_idx}", f"课内同义对与 my-ielts 重合: {a!r} <-> {b!r}")

        r_up.total_count = up_checked
        r_up.hit_count = len(r_up.hits)
        r_up.passed = r_up.hit_count == 0
        r_up.summary_note = (
            f"对照本地上游基准（100句={len(up_100)}, my-ielts={len(up_pairs)}对, earthworm={len(up_ew)}句）"
            f"核查 {up_checked} 条，雷同 {r_up.hit_count} 处"
        )
    else:
        r_up.total_count = 0
        r_up.hit_count = 0
        r_up.passed = True
        r_up.summary_note = "未检测到本地 upstream_refs.json（运行 scripts/resources/fetch/fetch_upstream_refs.py 后开启比对）"
    reports.append(r_up)

    # -------------------------------------------------------------------------
    # 17. L-AUDIO: Audio sprite index, duration, size (<=25MB), file count (<=20k) & Whisper QC (§6)
    # -------------------------------------------------------------------------
    r_audio = RuleReport(
        "L-AUDIO",
        "音频 sprite 索引、时长、单文件体积（≤25MB）、部署总文件数（≤20,000）与 Whisper 回转写质检",
        "全部 sprite 完整有效、时间戳不重叠、单文件 ≤ 25MB、总文件数 ≤ 20,000、WER ≤ 5% 且 0 切词边界",
    )
    public_dir = ROOT / "web" / "public"
    audio_dir = public_dir / "audio"
    total_public_files = sum(1 for p in public_dir.rglob("*") if p.is_file()) if public_dir.exists() else 0
    if total_public_files > 20000:
        r_audio.add_hit("web/public", "file_count", f"静态部署总文件数 {total_public_files} 超过 Cloudflare Pages 上限 20,000")

    sprite_jsons = sorted(audio_dir.rglob("*.json")) if audio_dir.exists() else []
    max_mb = 25 * 1024 * 1024
    total_cues = 0
    for sj in sprite_jsons:
        f_rel = rel_path(sj)
        try:
            meta = json.loads(sj.read_text(encoding="utf-8"))
        except Exception as exc:
            r_audio.add_hit(f_rel, sj.stem, f"JSON 解析失败: {exc}")
            continue

        lid = meta.get("lessonId", sj.stem)
        audio_file = meta.get("audioFile", "")
        audio_path = sj.parent / audio_file if audio_file else None
        if not audio_path or not audio_path.exists():
            r_audio.add_hit(f_rel, lid, f"缺失对应音频文件 {audio_file!r}")
        else:
            sz = audio_path.stat().st_size
            if sz <= 256:
                r_audio.add_hit(f_rel, lid, f"音频文件异常过小 ({sz} bytes)")
            elif sz > max_mb:
                r_audio.add_hit(f_rel, lid, f"音频文件 {sz / (1024*1024):.2f} MB 超过 25 MB 上限")

        dur = float(meta.get("durationSec") or 0)
        if dur <= 0:
            r_audio.add_hit(f_rel, lid, f"durationSec 无效 ({dur})")

        cues = meta.get("cues") or []
        total_cues += len(cues)
        if not cues:
            r_audio.add_hit(f_rel, lid, "cues 列表为空")
        prev_end = -1.0
        for idx, cue in enumerate(cues):
            st = float(cue.get("startSec", -1))
            en = float(cue.get("endSec", -1))
            if st < 0 or en <= st or en > dur + 0.15:
                r_audio.add_hit(f_rel, f"{lid}#cue{idx}", f"时间戳越界: [{st}, {en}] vs duration={dur}")
            if prev_end >= 0 and st < prev_end - 0.02:
                r_audio.add_hit(f_rel, f"{lid}#cue{idx}", f"时间戳重叠: start={st} < prev_end={prev_end}")
            prev_end = en

        qc = meta.get("qc")
        if not isinstance(qc, dict):
            r_audio.add_hit(f_rel, lid, "缺少 §9.4 Whisper 回转写 qc 字段")
        else:
            if not qc.get("passed"):
                r_audio.add_hit(f_rel, lid, f"音频 QC 未通过: wer={qc.get('wer')}, missed={qc.get('answerWordsMissed')}, cuts={len(qc.get('boundaryCuts') or [])}")
            if float(qc.get("wer", 1.0)) > 0.05:
                r_audio.add_hit(f_rel, lid, f"Whisper WER {qc.get('wer')} > 0.05")
            if float(qc.get("answerWordAccuracy", 0.0)) < 1.0:
                r_audio.add_hit(f_rel, lid, f"答案词回转写准确度 {qc.get('answerWordAccuracy')} < 100%")
            if qc.get("boundaryCuts"):
                r_audio.add_hit(f_rel, lid, f"切分边界截断词 {len(qc.get('boundaryCuts'))} 处")

        src = meta.get("source")
        if not isinstance(src, dict) or not src.get("origin") or not src.get("license"):
            r_audio.add_hit(f_rel, lid, "音频 sprite 缺少 source 溯源")

    r_audio.total_count = len(sprite_jsons)
    r_audio.hit_count = len(r_audio.hits)
    r_audio.passed = r_audio.hit_count == 0
    r_audio.summary_note = (
        f"核查 {len(sprite_jsons)} 个音频 sprite（共 {total_cues} 句索引），部署总文件数 {total_public_files}/20,000，违规 {r_audio.hit_count} 处"
    )
    reports.append(r_audio)

    return reports


def main() -> int:
    parser = argparse.ArgumentParser(description="IELTS Pilot V7 Content & Pedagogy Linter (A2)")
    parser.add_argument(
        "--warn-only",
        action="store_true",
        help="Print all failures as warnings and exit 0 (used during staged M4 migration).",
    )
    parser.add_argument(
        "--max-hits",
        type=int,
        default=10,
        help="Max offending items printed per rule (pass 0 to print every single hit).",
    )
    parser.add_argument(
        "--only-rules",
        type=str,
        default="",
        help="Comma-separated rule IDs to enforce (e.g. L-STAGE,L-LEDGER); empty = all 13 rules.",
    )
    args = parser.parse_args()

    manifest, stage_packs, extra_packs = load_all_packs()
    mcq_items = collect_mcq_items(manifest, stage_packs)

    print_baseline_section(manifest, stage_packs, mcq_items)

    reports = evaluate_all_rules(manifest, stage_packs, extra_packs, mcq_items)
    enforced_ids = (
        {r.strip() for r in args.only_rules.split(",") if r.strip()}
        if args.only_rules
        else {r.rule_id for r in reports}
    )

    print("=" * 92)
    print(f"SECTION 2: 全量 {len(reports)} 条校验规则汇总与命中明细")
    print("=" * 92)

    failed_enforced = 0
    for rep in reports:
        is_enforced = rep.rule_id in enforced_ids
        if rep.passed:
            badge = "PASS"
        elif args.warn_only or not is_enforced:
            badge = "WARN"
        else:
            badge = "FAIL"
            failed_enforced += 1

        print(f"[{badge}] {rep.rule_id:<8} | 命中 {rep.hit_count:>3}/{rep.total_count:<4} | {rep.title}")
        print(f"       阈值: {rep.threshold_desc}")
        print(f"       统计: {rep.summary_note}")
        if rep.hits:
            limit = len(rep.hits) if args.max_hits <= 0 else min(len(rep.hits), args.max_hits)
            for f_rel, item_id, detail in rep.hits[:limit]:
                print(f"         - {f_rel} :: {item_id} -> {detail}")
            if len(rep.hits) > limit:
                print(f"         ... 另有 {len(rep.hits) - limit} 处命中（传 --max-hits 0 查看完整列表）")
        print("-" * 92)

    if failed_enforced > 0:
        print(f"❌ 内容校验未通过：{failed_enforced} 条强制规则失败。")
        return 1

    print("✅ 内容校验通过！")
    return 0


if __name__ == "__main__":
    sys.exit(main())
