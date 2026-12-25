#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Section 9.3 + 9.5 Objective Metrics Evaluator (zero agent judgement).

Computes deterministic quality metrics for any content snapshot:
  1. Existing 13 V7 lint rules (via scripts/lint_content.py)
  2. Syllable count & primary stress alignment vs cmudict
  3. Morpheme / affix split audit vs affix_whitelist.json
  4. English grammar & spelling check via Automattic Harper (British dialect)
  5. CEFR out-of-range vocabulary ratio (CEFR-J 1.5 + Octanove C1/C2) per text & stage
  6. Quantity & difficulty-gradient metrics (drills/lesson, reading WC, sentence length, new vocab)
  7. Audio QC placeholder (populated starting Step 3 Kokoro pilot)

Usage:
  python3 scripts/resources/quality/objective_metrics.py --label old_v7 [--packs-dir web/public/packs]
"""

from __future__ import annotations

import argparse
import csv
import json
import os
import re
import statistics
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))  # scripts/
from qlib import (  # noqa: E402
    CACHE_DIR,
    PACKS_DIR,
    QUALITY_DIR,
    STAGE_IDS,
    count_en_words,
    dump_json,
    en_words,
    load_config,
    load_json,
    split_sentences,
)

CEFR_ORDER = {"A1": 1, "A2": 2, "B1": 3, "B2": 4, "C1": 5, "C2": 6}

# High-frequency British -> American equivalences for CEFR-J / cmudict lookup
UK_TO_US_EXACT = {
    "grey": "gray", "tyre": "tire", "tyres": "tires", "kerb": "curb", "kerbs": "curbs",
    "aluminium": "aluminum", "aeroplane": "airplane", "aeroplanes": "airplanes",
    "artefact": "artifact", "artefacts": "artifacts", "cheque": "check", "cheques": "checks",
    "draught": "draft", "draughts": "drafts", "enquire": "inquire", "enquiries": "inquiries",
    "enquiry": "inquiry", "fulfil": "fulfill", "enrol": "enroll", "enrolment": "enrollment",
    "instil": "instill", "skilful": "skillful", "wilful": "willful", "jewellery": "jewelry",
    "mould": "mold", "plough": "plow", "pyjamas": "pajamas", "sceptical": "skeptical",
    "scepticism": "skepticism", "storey": "story", "storeys": "stories", "sulphur": "sulfur",
    "woollen": "woolen", "ageing": "aging", "judgement": "judgment",
    "acknowledgement": "acknowledgment", "programme": "program", "programmes": "programs",
    "catalogue": "catalog", "catalogues": "catalogs", "dialogue": "dialog", "dialogues": "dialogs",
    "analogue": "analog", "metre": "meter", "metres": "meters", "kilometre": "kilometer",
    "kilometres": "kilometers", "centimetre": "centimeter", "centimetres": "centimeters",
    "millimetre": "millimeter", "millimetres": "millimeters", "litre": "liter", "litres": "liters",
    "centre": "center", "centres": "centers", "theatre": "theater", "theatres": "theaters",
    "fibre": "fiber", "fibres": "fibers", "defence": "defense", "offence": "offense",
    "licence": "license", "practise": "practice", "practised": "practiced", "practising": "practicing",
    "marvellous": "marvelous", "counselling": "counseling", "travelling": "traveling",
    "travelled": "traveled", "traveller": "traveler", "travellers": "travelers",
    "cancelled": "canceled", "cancelling": "canceling", "labelled": "labeled", "labelling": "labeling",
    "modelled": "modeled", "modelling": "modeling", "levelled": "leveled", "levelling": "leveling",
    "pedalling": "pedaling", "fuelling": "fueling", "fuelled": "fueled", "signalled": "signaled",
    "panelled": "paneled", "tunnelled": "tunneled", "tunnelling": "tunneling",
    "café": "cafe", "cafés": "cafes", "naïve": "naive",
}

IRREGULAR_LEMMAS = {
    "was": "be", "were": "be", "been": "be", "am": "be", "is": "be", "are": "be",
    "had": "have", "has": "have", "did": "do", "does": "do", "done": "do",
    "went": "go", "gone": "go", "came": "come", "saw": "see", "seen": "see",
    "took": "take", "taken": "take", "gave": "give", "given": "give", "made": "make",
    "got": "get", "gotten": "get", "said": "say", "told": "tell", "found": "find",
    "thought": "think", "knew": "know", "known": "know", "felt": "feel", "left": "leave",
    "brought": "bring", "began": "begin", "begun": "begin", "kept": "keep", "held": "hold",
    "wrote": "write", "written": "write", "stood": "stand", "heard": "hear", "meant": "mean",
    "met": "meet", "ran": "run", "paid": "pay", "sat": "sit", "spoke": "speak", "spoken": "speak",
    "led": "lead", "grew": "grow", "grown": "grow", "lost": "lose", "fell": "fall", "fallen": "fall",
    "sent": "send", "built": "build", "understood": "understand", "drew": "draw", "drawn": "draw",
    "broke": "break", "broken": "break", "spent": "spend", "rose": "rise", "risen": "rise",
    "drove": "drive", "driven": "drive", "bought": "buy", "wore": "wear", "worn": "wear",
    "chose": "choose", "chosen": "choose", "flew": "fly", "flown": "fly", "caught": "catch",
    "taught": "teach", "sold": "sell", "fought": "fight", "slept": "sleep", "won": "win",
    "hid": "hide", "hidden": "hide", "forgave": "forgive", "shook": "shake", "shaken": "shake",
    "froze": "freeze", "frozen": "freeze", "stole": "steal", "stolen": "steal",
    "swam": "swim", "swum": "swim", "sank": "sink", "sunk": "sink", "shrank": "shrink",
    "hung": "hang", "dug": "dig", "stuck": "stick", "struck": "strike", "swept": "sweep",
    "wept": "weep", "leapt": "leap", "burnt": "burn", "learnt": "learn", "dreamt": "dream",
    "spelt": "spell", "smelt": "smell", "spoilt": "spoil", "dealt": "deal",
    "children": "child", "men": "man", "women": "woman", "people": "person", "feet": "foot",
    "teeth": "tooth", "mice": "mouse", "geese": "goose", "phenomena": "phenomenon",
    "criteria": "criterion", "data": "datum", "analyses": "analysis", "crises": "crisis",
    "hypotheses": "hypothesis", "theses": "thesis", "diagnoses": "diagnosis", "bases": "basis",
    "indices": "index", "appendices": "appendix", "fungi": "fungus", "stimuli": "stimulus",
    "alumni": "alumnus", "bacteria": "bacterium", "media": "medium", "curricula": "curriculum",
    "better": "good", "best": "good", "worse": "bad", "worst": "bad", "further": "far",
    "furthest": "far", "farther": "far", "farthest": "far", "less": "little", "least": "little",
    "more": "much", "most": "much", "elder": "old", "eldest": "old", "fewer": "few", "fewest": "few",
    "lives": "life", "knives": "knife", "wives": "wife", "leaves": "leaf", "halves": "half",
    "wolves": "wolf", "shelves": "shelf", "thieves": "thief", "loaves": "loaf", "calves": "calf",
}

STOP_WORDS_A1 = {
    "a", "an", "the", "i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them",
    "my", "your", "his", "its", "our", "their", "mine", "yours", "hers", "ours", "theirs",
    "myself", "yourself", "himself", "herself", "itself", "ourselves", "themselves",
    "this", "that", "these", "those", "who", "whom", "whose", "which", "what", "where", "when",
    "why", "how", "and", "or", "but", "so", "if", "as", "at", "by", "for", "from", "in", "into",
    "of", "off", "on", "out", "over", "to", "up", "with", "no", "not", "yes", "ok", "okay",
    "january", "february", "march", "april", "may", "june", "july", "august", "september",
    "october", "november", "december", "monday", "tuesday", "wednesday", "thursday", "friday",
    "saturday", "sunday", "ielts", "uk", "us", "usa", "eu", "un", "dr", "mr", "mrs", "ms", "prof",
    "co2", "tv", "ai", "it", "id", "phd", "led", "gps", "wifi", "pdf", "app", "am", "pm",
    "km", "cm", "mm", "kg", "ml", "hr", "hrs", "min", "mins", "sec", "etc", "eg", "ie", "vs",
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen",
    "nineteen", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety",
    "hundred", "thousand", "million", "billion", "first", "second", "third", "fourth", "fifth",
    "sixth", "seventh", "eighth", "ninth", "tenth", "twentieth", "thirtieth", "fiftieth",
}


# ---------------------------------------------------------------------------
# 1. Load reference lexicons (cmudict, CEFR-J, affix whitelist)
# ---------------------------------------------------------------------------

def load_cmudict() -> Dict[str, List[Tuple[int, int]]]:
    """Return word -> list of (syllable_count, primary_stress_syllable_idx)."""
    path = CACHE_DIR / "cmudict.dict"
    if not path.exists():
        raise FileNotFoundError(f"Missing {path}; run fetch first.")
    res: Dict[str, List[Tuple[int, int]]] = defaultdict(list)
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = line.strip()
        if not line or line.startswith(";;;"):
            continue
        parts = line.split()
        if len(parts) < 2:
            continue
        raw_w = parts[0].lower()
        w = re.sub(r"\(\d+\)$", "", raw_w)
        phones = [p for p in parts[1:] if not p.startswith("#")]
        vowels = [p for p in phones if p and p[-1] in "012"]
        if not vowels:
            continue
        prim_idxs = [idx for idx, p in enumerate(vowels) if p[-1] == "1"]
        prim = prim_idxs[0] if prim_idxs else 0
        pair = (len(vowels), prim)
        if pair not in res[w]:
            res[w].append(pair)
    return dict(res)


def load_cefr_map() -> Dict[str, str]:
    """Return lowercase headword -> lowest CEFR level (A1..C2)."""
    cefr: Dict[str, str] = {w: "A1" for w in STOP_WORDS_A1}
    for fname in ("cefrj-vocabulary-profile-1.5.csv", "octanove-vocabulary-profile-c1c2-1.0.csv"):
        p = CACHE_DIR / fname
        if not p.exists():
            continue
        with p.open("r", encoding="utf-8-sig", newline="") as fh:
            reader = csv.DictReader(fh)
            for row in reader:
                lvl = (row.get("CEFR") or "").strip().upper()
                if lvl not in CEFR_ORDER:
                    continue
                hw = (row.get("headword") or "").strip()
                # Headwords sometimes have slash variants like "a.m./A.M./am/AM" or parentheticals
                for variant in re.split(r"/", hw):
                    v = re.sub(r"\([^)]*\)", "", variant).strip().lower()
                    for tok in re.findall(r"[a-z]+(?:['’-][a-z]+)*", v):
                        prev = cefr.get(tok)
                        if prev is None or CEFR_ORDER[lvl] < CEFR_ORDER[prev]:
                            cefr[tok] = lvl
    return cefr


def uk_to_us_candidates(w: str) -> List[str]:
    cands = [w]
    if w in UK_TO_US_EXACT:
        cands.append(UK_TO_US_EXACT[w])
    if "our" in w and len(w) >= 5:
        cands.append(re.sub(r"our\b", "or", w))
        cands.append(w.replace("our", "or"))
    if w.endswith(("ise", "ised", "ises", "ising", "isation", "isations")):
        cands.append(w.replace("is", "iz", 1))
        cands.append(re.sub(r"is(e|ed|es|ing|ation|ations)$", r"iz\1", w))
    if w.endswith(("yse", "ysed", "yses", "ysing")):
        cands.append(re.sub(r"ys(e|ed|es|ing)$", r"yz\1", w))
    return list(dict.fromkeys(cands))


def lookup_cefr(word: str, cefr_map: Dict[str, str]) -> Optional[str]:
    """Lookup lowest CEFR level for an English word token using inflectional stripping & UK/US spelling."""
    w = word.lower().replace("’", "'")
    if w.endswith("'s"):
        w = w[:-2]
    elif w.endswith("n't"):
        w = w[:-3]
    elif "'" in w:
        w = w.split("'")[0]

    # Try hyphenated compounds as whole first, then by highest-level component
    if "-" in w:
        if w in cefr_map:
            return cefr_map[w]
        parts = [p for p in w.split("-") if p]
        lvls = [lookup_cefr(p, cefr_map) for p in parts]
        if all(l is not None for l in lvls) and lvls:
            return max(lvls, key=lambda l: CEFR_ORDER[l])  # type: ignore[arg-type]
        return None

    def direct(tok: str) -> Optional[str]:
        for c in uk_to_us_candidates(tok):
            if c in cefr_map:
                return cefr_map[c]
            if c in IRREGULAR_LEMMAS and IRREGULAR_LEMMAS[c] in cefr_map:
                return cefr_map[IRREGULAR_LEMMAS[c]]
        return None

    hit = direct(w)
    if hit:
        return hit

    # Inflectional stems
    stems: List[str] = []
    if len(w) >= 4:
        if w.endswith("ies"):
            stems.append(w[:-3] + "y")
        if w.endswith("ied"):
            stems.append(w[:-3] + "y")
        if w.endswith("ier"):
            stems.append(w[:-3] + "y")
        if w.endswith("iest"):
            stems.append(w[:-4] + "y")
        if w.endswith("ily"):
            stems.append(w[:-3] + "y")
        if w.endswith("es"):
            stems.append(w[:-2])
            stems.append(w[:-1])
        if w.endswith("s") and not w.endswith("ss"):
            stems.append(w[:-1])
        if w.endswith("ed"):
            base = w[:-2]
            stems.extend([base, base + "e"])
            if len(base) >= 3 and base[-1] == base[-2]:
                stems.append(base[:-1])
        if w.endswith("ing"):
            base = w[:-3]
            stems.extend([base, base + "e"])
            if len(base) >= 3 and base[-1] == base[-2]:
                stems.append(base[:-1])
        if w.endswith("er") and len(w) >= 5:
            base = w[:-2]
            stems.extend([base, base + "e"])
            if len(base) >= 3 and base[-1] == base[-2]:
                stems.append(base[:-1])
        if w.endswith("est") and len(w) >= 5:
            base = w[:-3]
            stems.extend([base, base + "e"])
            if len(base) >= 3 and base[-1] == base[-2]:
                stems.append(base[:-1])
        if w.endswith("ly") and len(w) >= 5:
            stems.extend([w[:-2], w[:-2] + "e", w[:-1] + "e"])
        if w.endswith("al") and len(w) >= 6:
            stems.append(w[:-2])
    for st in stems:
        hit = direct(st)
        if hit:
            return hit
    return None


# ---------------------------------------------------------------------------
# 2. Syllable & primary stress check vs cmudict
# ---------------------------------------------------------------------------

IPA_NUCLEUS_RE = re.compile(
    r"(?:eɪ|aɪ|ɔɪ|əʊ|oʊ|aʊ|ɪə|eə|ʊə|ɛə|uə|"
    r"[iɪeɛæaɑɒɔoʊuʌɜəɐ]+ː?|"
    r"[lmn]̩|"
    r"(?<=[ptkbdgfvszʃʒmnŋ])l(?=$|[ptkbdgfvszʃʒmnŋˈˌ]))"
)


def ipa_primary_stress_index(phonetic: str) -> Optional[int]:
    """Count vowel nuclei occurring before the primary stress mark ˈ in an IPA transcription."""
    if not phonetic or "ˈ" not in phonetic:
        return None
    # Take first variant if separated by / or ,
    s = phonetic.strip().strip("/")
    if "," in s:
        s = s.split(",")[0]
    if "/" in s:
        s = s.split("/")[0]
    before = s.split("ˈ", 1)[0]
    return len(IPA_NUCLEUS_RE.findall(before))


def check_syllables_and_stress(packs_dir: Path, cmu: Dict[str, List[Tuple[int, int]]]) -> Dict[str, Any]:
    v6 = packs_dir / "v6"
    total = 0
    in_cmu = 0
    syl_mismatch: List[Dict[str, Any]] = []
    stress_mismatch: List[Dict[str, Any]] = []
    by_stage: Dict[str, Dict[str, int]] = {}

    for sid in STAGE_IDS:
        sp = load_json(v6 / f"{sid}.json")
        st_tot = st_in = st_syl = st_str = 0
        for lesson in sp.get("lessons", []):
            lid = lesson["lessonId"]
            for v in lesson.get("vocabDrills", []):
                total += 1
                st_tot += 1
                w = (v.get("word") or "").strip().lower()
                # Check UK or US spelling in cmudict
                variants: List[Tuple[int, int]] = []
                for cand in uk_to_us_candidates(w):
                    if cand in cmu:
                        variants.extend(cmu[cand])
                if not variants:
                    continue
                in_cmu += 1
                st_in += 1
                syls = v.get("syllables") or []
                n_syl = len(syls)
                cmu_syls = {x[0] for x in variants}
                if n_syl not in cmu_syls:
                    st_syl += 1
                    syl_mismatch.append({
                        "stageId": sid, "lessonId": lid, "word": w,
                        "declared": n_syl, "syllables": syls, "cmuSyllables": sorted(cmu_syls),
                    })
                ipa_idx = ipa_primary_stress_index(v.get("phonetic", ""))
                cmu_stress = {x[1] for x in variants}
                if ipa_idx is not None and ipa_idx not in cmu_stress:
                    st_str += 1
                    stress_mismatch.append({
                        "stageId": sid, "lessonId": lid, "word": w,
                        "phonetic": v.get("phonetic"), "ipaStressIdx": ipa_idx,
                        "cmuStressIdx": sorted(cmu_stress),
                    })
        by_stage[sid] = {
            "total": st_tot, "inCmudict": st_in,
            "syllableMismatches": st_syl, "stressMismatches": st_str,
        }

    return {
        "totalVocab": total,
        "inCmudict": in_cmu,
        "syllableMismatchesCount": len(syl_mismatch),
        "stressMismatchesCount": len(stress_mismatch),
        "byStage": by_stage,
        "syllableMismatchesSample": syl_mismatch[:30],
        "stressMismatchesSample": stress_mismatch[:30],
    }


# ---------------------------------------------------------------------------
# 3. Morpheme / affix whitelist check
# ---------------------------------------------------------------------------

def check_morpheme_whitelist(
    packs_dir: Path, cmu: Dict[str, List[Tuple[int, int]]], cefr: Dict[str, str]
) -> Dict[str, Any]:
    wl = load_json(QUALITY_DIR / "affix_whitelist.json")
    prefixes = {p.rstrip("-").lower() for p in wl.get("prefixes", [])}
    suffixes = {s.lstrip("-").lower() for s in wl.get("suffixes", [])}
    roots = {r.lower() for r in wl.get("roots", [])}
    known_words = set(cmu.keys()) | set(cefr.keys())

    v6 = packs_dir / "v6"
    total = 0
    with_split = 0
    violations: List[Dict[str, Any]] = []
    by_stage: Dict[str, Dict[str, int]] = {}

    for sid in STAGE_IDS:
        sp = load_json(v6 / f"{sid}.json")
        st_tot = st_split = st_bad = 0
        for lesson in sp.get("lessons", []):
            lid = lesson["lessonId"]
            for v in lesson.get("vocabDrills", []):
                total += 1
                st_tot += 1
                tip = v.get("morphemeTip", "") or ""
                # Only inspect the structural breakdown before the first arrow
                head = re.split(r"➔|→|=>", tip, maxsplit=1)[0]
                if "+" not in head:
                    continue
                # Strip parenthetical Chinese explanations before splitting on +
                cleaned = re.sub(r"（[^）]*）|\([^)]*\)", "", head)
                raw_parts = [p.strip() for p in cleaned.split("+") if p.strip()]
                # Extract purely Latin-letter fragments per piece
                tokens: List[str] = []
                for p in raw_parts:
                    m = re.findall(r"[A-Za-z]+", p)
                    if m:
                        tokens.append(m[-1].lower())
                if len(tokens) < 2:
                    continue
                with_split += 1
                st_split += 1

                bad_parts: List[str] = []
                for idx, tok in enumerate(tokens):
                    is_first = idx == 0
                    is_last = idx == len(tokens) - 1
                    ok = False
                    if is_first and tok in prefixes:
                        ok = True
                    elif is_last and tok in suffixes:
                        ok = True
                    elif tok in roots:
                        ok = True
                    elif len(tok) >= 3 and tok in known_words:
                        ok = True
                    elif not is_first and not is_last and (tok in prefixes or tok in suffixes):
                        ok = True
                    if not ok:
                        bad_parts.append(tok)
                if bad_parts:
                    st_bad += 1
                    violations.append({
                        "stageId": sid, "lessonId": lid, "word": v.get("word"),
                        "parsedParts": tokens, "disallowedParts": bad_parts,
                        "morphemeTip": tip[:100],
                    })
        by_stage[sid] = {"total": st_tot, "withSplit": st_split, "violations": st_bad}

    return {
        "whitelistVersion": wl.get("version"),
        "whitelistReviewStatus": wl.get("reviewStatus"),
        "totalVocab": total,
        "withMorphemeSplit": with_split,
        "violationsCount": len(violations),
        "byStage": by_stage,
        "violationsSample": violations[:40],
    }


# ---------------------------------------------------------------------------
# 4. Harper grammar check (British dialect)
# ---------------------------------------------------------------------------

def find_node_bin() -> str:
    for cand in ("/Users/xudehui/.local/node/bin/node", "/opt/homebrew/bin/node", "/usr/local/bin/node", "node"):
        if cand == "node" or Path(cand).exists():
            return cand
    return "node"


def run_harper(items: List[Dict[str, Any]]) -> Dict[str, Any]:
    records: List[Dict[str, str]] = []
    item_stage: Dict[str, str] = {}
    for it in items:
        iid = it["itemId"]
        item_stage[iid] = it["stageId"]
        for t_idx, txt in enumerate(it.get("english", [])):
            # Skip single-word tokens or obvious chunk/fill-in templates containing [0] / ____
            clean = txt.strip()
            if not clean or "[0]" in clean or "___" in clean:
                continue
            if len(clean.split()) < 3:
                continue
            records.append({"id": f"{iid}#t{t_idx}", "text": clean})

    node_bin = find_node_bin()
    script = str(QUALITY_DIR / "harper_check.mjs")
    proc = subprocess.run(
        [node_bin, script],
        input=json.dumps(records, ensure_ascii=False),
        capture_output=True,
        text=True,
        check=True,
    )
    res = json.loads(proc.stdout)

    by_stage: Dict[str, Counter] = defaultdict(Counter)
    by_kind: Counter = Counter()
    for iss in res.get("issues", []):
        base_id = iss["id"].split("#t", 1)[0]
        sid = item_stage.get(base_id, "unknown")
        by_stage[sid]["issues"] += 1
        by_stage[sid][f"kind:{iss['kind']}"] += 1
        by_kind[iss["kind"]] += 1

    stage_summary = {}
    for sid in STAGE_IDS + ["placement"]:
        c = by_stage.get(sid, Counter())
        stage_summary[sid] = {
            "totalIssues": c.get("issues", 0),
            "byKind": {k.split(":", 1)[1]: v for k, v in c.items() if k.startswith("kind:")},
        }

    return {
        "engine": res.get("engine"),
        "dialect": res.get("dialect"),
        "checkedTexts": res.get("checkedCount", 0),
        "rawIssues": res.get("rawIssues", 0),
        "exemptedCount": res.get("exemptedCount", 0),
        "totalIssues": res.get("totalIssues", 0),
        "byKind": dict(by_kind),
        "byStage": stage_summary,
        "issuesSample": res.get("issues", [])[:40],
        "allIssues": res.get("issues", []),
    }


# ---------------------------------------------------------------------------
# 5. CEFR out-of-range check (L-CEFR)
# ---------------------------------------------------------------------------

def eval_text_cefr(
    text: str, ceiling: str, cefr_map: Dict[str, str], glossed: Set[str]
) -> Dict[str, Any]:
    """Compute raw and unglossed out-of-ceiling ratio for one English passage."""
    ceil_ord = CEFR_ORDER[ceiling]
    sents = split_sentences(text)
    total_tokens = 0
    raw_oor: List[str] = []
    unglossed_oor: List[str] = []

    for sent in sents:
        words = en_words(sent)
        for idx, w in enumerate(words):
            if len(w) == 1 and w.lower() not in ("a", "i"):
                continue
            total_tokens += 1
            # Heuristic: capitalized mid-sentence word is likely a proper noun (London, Copenhagen, Dr.)
            if idx > 0 and w[0].isupper() and not w.isupper():
                continue
            wl = w.lower()
            lvl = lookup_cefr(wl, cefr_map)
            # Treat unknown words that are capitalized sentence-initially only if not in dictionary? Keep conservative.
            is_oor = (lvl is None) or (CEFR_ORDER[lvl] > ceil_ord)
            if is_oor:
                raw_oor.append(wl)
                # Check if glossed (exact or stem)
                g_hit = (wl in glossed) or any(wl.startswith(g) and len(g) >= 4 for g in glossed)
                if not g_hit:
                    unglossed_oor.append(wl)

    denom = max(total_tokens, 1)
    return {
        "tokens": total_tokens,
        "rawOorCount": len(raw_oor),
        "rawOorRatio": round(len(raw_oor) / denom, 4),
        "unglossedOorCount": len(unglossed_oor),
        "unglossedOorRatio": round(len(unglossed_oor) / denom, 4),
        "uniqueUnglossed": sorted(set(unglossed_oor))[:25],
    }


def check_cefr_all(packs_dir: Path, cefr_map: Dict[str, str], cfg: Dict[str, Any]) -> Dict[str, Any]:
    v6 = packs_dir / "v6"
    ceilings = cfg["thresholds"]["cefr_stage_ceiling"]
    max_ratios = cfg["thresholds"]["cefr_out_of_range_max"]
    by_stage: Dict[str, Any] = {}

    for sid in STAGE_IDS:
        sp = load_json(v6 / f"{sid}.json")
        ceil = ceilings[sid]
        thr = max_ratios[sid]
        mr_rows = []
        drill_rows = []
        for lesson in sp.get("lessons", []):
            lid = lesson["lessonId"]
            glossed = {v.get("word", "").strip().lower() for v in lesson.get("vocabDrills", []) if v.get("word")}
            mr = lesson.get("microReading") or {}
            mr_text = " ".join(seg.get("text", "") for seg in mr.get("segments", []))
            for seg in mr.get("segments", []):
                if seg.get("vocabWord"):
                    glossed.add(seg["vocabWord"].strip().lower())
            mr_res = eval_text_cefr(mr_text, ceil, cefr_map, glossed)
            mr_res["lessonId"] = lid
            mr_res["passRaw"] = mr_res["rawOorRatio"] <= thr
            mr_res["passUnglossed"] = mr_res["unglossedOorRatio"] <= thr
            mr_rows.append(mr_res)

            for d_idx, d in enumerate(lesson.get("scaffoldedDrills", [])):
                k = d.get("kind")
                txt = ""
                if k == "tfng_guided":
                    txt = d.get("passageSnippet", "")
                elif k == "gap_completion" and d.get("source") == "reading":
                    txt = d.get("passage", "")
                elif k in ("multi_question_passage", "matching_headings", "reading_endurance_sprint"):
                    txt = " ".join(p.get("text", "") for p in d.get("paragraphs", []))
                if txt.strip():
                    dr = eval_text_cefr(txt, ceil, cefr_map, glossed)
                    dr["drillId"] = f"{lid}#d{d_idx}:{k}"
                    dr["passRaw"] = dr["rawOorRatio"] <= thr
                    dr["passUnglossed"] = dr["unglossedOorRatio"] <= thr
                    drill_rows.append(dr)

        all_rows = mr_rows + drill_rows
        by_stage[sid] = {
            "ceiling": ceil,
            "threshold": thr,
            "microReadingCount": len(mr_rows),
            "readingDrillPassageCount": len(drill_rows),
            "microReadingRawMean": round(statistics.mean(r["rawOorRatio"] for r in mr_rows), 4) if mr_rows else 0.0,
            "microReadingUnglossedMean": round(statistics.mean(r["unglossedOorRatio"] for r in mr_rows), 4) if mr_rows else 0.0,
            "microReadingPassRawCount": sum(1 for r in mr_rows if r["passRaw"]),
            "microReadingPassUnglossedCount": sum(1 for r in mr_rows if r["passUnglossed"]),
            "allPassRawCount": sum(1 for r in all_rows if r["passRaw"]),
            "allPassUnglossedCount": sum(1 for r in all_rows if r["passUnglossed"]),
            "allTotalTexts": len(all_rows),
            "worstMicroReadings": sorted(mr_rows, key=lambda r: -r["unglossedOorRatio"])[:3],
        }
    return by_stage


# ---------------------------------------------------------------------------
# 6. Quantity & difficulty gradient (§9.5)
# ---------------------------------------------------------------------------

def compute_quantity_and_gradient(packs_dir: Path, items: List[Dict[str, Any]]) -> Dict[str, Any]:
    v6 = packs_dir / "v6"
    seen_vocab: Set[str] = set()
    by_stage: Dict[str, Any] = {}

    items_by_stage: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    for it in items:
        items_by_stage[it["stageId"]].append(it)

    for sid in STAGE_IDS:
        sp = load_json(v6 / f"{sid}.json")
        lessons = sp.get("lessons", [])
        drills_per_lesson: Dict[str, int] = {}
        mr_wcs: List[int] = []
        passage_wcs: List[int] = []
        sent_lens: List[int] = []
        vocab_per_lesson: List[int] = []
        new_vocab_per_lesson: List[int] = []

        for l in lessons:
            lid = l["lessonId"]
            drills = l.get("scaffoldedDrills", [])
            drills_per_lesson[lid] = len(drills)

            mr_text = " ".join(seg.get("text", "") for seg in (l.get("microReading") or {}).get("segments", []))
            mr_wcs.append(count_en_words(mr_text))
            for s in split_sentences(mr_text):
                wc = count_en_words(s)
                if wc > 0:
                    sent_lens.append(wc)

            for d in drills:
                k = d.get("kind")
                ptxt = ""
                if k in ("multi_question_passage", "matching_headings", "reading_endurance_sprint"):
                    ptxt = " ".join(p.get("text", "") for p in d.get("paragraphs", []))
                elif k == "gap_completion" and d.get("source") == "reading":
                    ptxt = d.get("passage", "")
                if ptxt.strip():
                    passage_wcs.append(count_en_words(ptxt))
                    for s in split_sentences(ptxt):
                        wc = count_en_words(s)
                        if wc > 0:
                            sent_lens.append(wc)

            vwords = [v.get("word", "").strip().lower() for v in l.get("vocabDrills", []) if v.get("word")]
            vocab_per_lesson.append(len(vwords))
            new_cnt = sum(1 for w in set(vwords) if w not in seen_vocab)
            seen_vocab.update(vwords)
            new_vocab_per_lesson.append(new_cnt)

        st_items = items_by_stage[sid]
        by_stage[sid] = {
            "lessonCount": len(lessons),
            "totalItems": len(st_items),
            "totalUnits": sum(len(i["units"]) for i in st_items),
            "totalDrills": sum(drills_per_lesson.values()),
            "drillsPerLesson": drills_per_lesson,
            "minDrillsPerLesson": min(drills_per_lesson.values()) if drills_per_lesson else 0,
            "microReadingWC": {
                "median": statistics.median(mr_wcs) if mr_wcs else 0,
                "mean": round(statistics.mean(mr_wcs), 1) if mr_wcs else 0,
                "min": min(mr_wcs) if mr_wcs else 0,
                "max": max(mr_wcs) if mr_wcs else 0,
            },
            "readingPassageWC": {
                "count": len(passage_wcs),
                "median": statistics.median(passage_wcs) if passage_wcs else 0,
                "mean": round(statistics.mean(passage_wcs), 1) if passage_wcs else 0,
                "min": min(passage_wcs) if passage_wcs else 0,
                "max": max(passage_wcs) if passage_wcs else 0,
            },
            "sentenceLengthWC": {
                "count": len(sent_lens),
                "median": statistics.median(sent_lens) if sent_lens else 0,
                "mean": round(statistics.mean(sent_lens), 1) if sent_lens else 0,
            },
            "vocabPerLessonMean": round(statistics.mean(vocab_per_lesson), 2) if vocab_per_lesson else 0,
            "newVocabTotal": sum(new_vocab_per_lesson),
            "newVocabPerLessonMean": round(statistics.mean(new_vocab_per_lesson), 2) if new_vocab_per_lesson else 0,
        }

    # Check gradient chains
    mr_chain = [by_stage[s]["microReadingWC"]["median"] for s in ("stage_1", "stage_2", "stage_3", "stage_6")]
    sl_chain = [by_stage[s]["sentenceLengthWC"]["median"] for s in ("stage_1", "stage_2", "stage_3", "stage_6")]
    return {
        "byStage": by_stage,
        "gradientChecks": {
            "microReadingMedian_S1_S2_S3_S6": mr_chain,
            "microReadingMonotonic": all(a < b for a, b in zip(mr_chain, mr_chain[1:])),
            "sentenceLenMedian_S1_S2_S3_S6": sl_chain,
            "sentenceLenNonDecreasing": all(a <= b for a, b in zip(sl_chain, sl_chain[1:])),
        },
    }


# ---------------------------------------------------------------------------
# 7. Existing lint_content.py rules capture
# ---------------------------------------------------------------------------

def run_existing_lint() -> Dict[str, Any]:
    import lint_content  # type: ignore

    manifest, stage_packs, extra_packs = lint_content.load_all_packs()
    mcq_items = lint_content.collect_mcq_items(manifest, stage_packs)
    reports = lint_content.evaluate_all_rules(manifest, stage_packs, extra_packs, mcq_items)
    out = {}
    for rep in reports:
        out[rep.rule_id] = {
            "passed": rep.passed,
            "hitCount": rep.hit_count,
            "totalCount": rep.total_count,
            "summary": rep.summary_note,
        }
    return {
        "allPassed": all(r.passed for r in reports),
        "passedCount": sum(1 for r in reports if r.passed),
        "totalRules": len(reports),
        "rules": out,
    }


def collect_audio_qc(packs_dir: Path) -> Dict[str, Any]:
    """Aggregate §9.4 sprite QC results from web/public/audio/<stageId>/*.json."""
    audio_root = packs_dir.parent / "audio"
    if not audio_root.exists():
        return {"status": "no_audio_sprites", "wer": None, "answerWordAccuracy": None, "byStage": {}}

    by_stage: Dict[str, Any] = {}
    all_wers: List[float] = []
    all_ans_tot = 0
    all_ans_hit = 0
    all_passed = True
    total_sprites = 0

    for sid in STAGE_IDS:
        sdir = audio_root / sid
        if not sdir.exists():
            continue
        jsons = sorted(sdir.glob("*.json"))
        if not jsons:
            continue
        st_wers: List[float] = []
        st_ans_tot = 0
        st_ans_hit = 0
        st_cuts = 0
        st_passed = True
        for jf in jsons:
            meta = load_json(jf)
            qc = meta.get("qc") or {}
            total_sprites += 1
            if not qc.get("passed"):
                st_passed = False
                all_passed = False
            if qc.get("wer") is not None:
                w = float(qc["wer"])
                st_wers.append(w)
                all_wers.append(w)
            t = int(qc.get("answerWordsTotal", 0))
            m = len(qc.get("answerWordsMissed") or [])
            st_ans_tot += t
            st_ans_hit += max(0, t - m)
            all_ans_tot += t
            all_ans_hit += max(0, t - m)
            st_cuts += len(qc.get("boundaryCuts") or [])
        by_stage[sid] = {
            "spriteCount": len(jsons),
            "wer": round(max(st_wers), 4) if st_wers else None,
            "meanWer": round(statistics.mean(st_wers), 4) if st_wers else None,
            "answerWordsHit": st_ans_hit,
            "answerWordsTotal": st_ans_tot,
            "answerWordAccuracy": round(st_ans_hit / st_ans_tot, 4) if st_ans_tot else 1.0,
            "boundaryCuts": st_cuts,
            "allPassed": st_passed,
        }

    if total_sprites == 0:
        return {"status": "no_audio_sprites", "wer": None, "answerWordAccuracy": None, "byStage": {}}
    return {
        "status": "passed" if all_passed else "failed",
        "spriteCount": total_sprites,
        "wer": round(max(all_wers), 4) if all_wers else None,
        "answerWordAccuracy": round(all_ans_hit / all_ans_tot, 4) if all_ans_tot else 1.0,
        "allPassed": all_passed,
        "byStage": by_stage,
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--label", required=True)
    ap.add_argument("--packs-dir", default=str(PACKS_DIR))
    ap.add_argument("--snapshot-dir", default="")
    ap.add_argument("--out", default="")
    a = ap.parse_args()

    packs_dir = Path(a.packs_dir)
    snap_dir = Path(a.snapshot_dir) if a.snapshot_dir else CACHE_DIR / "snapshots" / a.label
    items_path = snap_dir / "items.json"
    if not items_path.exists():
        raise FileNotFoundError(f"Run extract_items.py --label {a.label} first (missing {items_path})")
    items = load_json(items_path)
    cfg = load_config()

    print("[obj] Loading cmudict & CEFR-J...")
    cmu = load_cmudict()
    cefr = load_cefr_map()

    print("[obj] Checking syllables & primary stress vs cmudict...")
    syl_stress = check_syllables_and_stress(packs_dir, cmu)

    print("[obj] Checking morpheme splits vs affix_whitelist...")
    morpheme = check_morpheme_whitelist(packs_dir, cmu, cefr)

    print("[obj] Running Automattic Harper (British dialect)...")
    harper = run_harper(items)

    print("[obj] Computing CEFR out-of-range ratios...")
    cefr_res = check_cefr_all(packs_dir, cefr, cfg)

    print("[obj] Computing quantity & gradient metrics...")
    qty = compute_quantity_and_gradient(packs_dir, items)

    print("[obj] Running lint_content.py rules...")
    lint_res = run_existing_lint()

    audio_qc = collect_audio_qc(packs_dir)

    harper_compact = {k: v for k, v in harper.items() if k != "allIssues"}
    report = {
        "label": a.label,
        "lint13": lint_res,
        "syllablesAndStress": syl_stress,
        "morphemeWhitelist": morpheme,
        "harper": harper_compact,
        "cefr": cefr_res,
        "quantityAndGradient": qty,
        "audioQC": audio_qc,
    }

    out_path = Path(a.out) if a.out else snap_dir / "objective_metrics.json"
    dump_json(out_path, report)
    dump_json(snap_dir / "harper_issues_full.json", harper["allIssues"])

    print(f"\n=== Objective Metrics Summary ({a.label}) ===")
    print(f"  lint13           : {lint_res['passedCount']}/{lint_res['totalRules']} PASS")
    print(f"  cmudict coverage : {syl_stress['inCmudict']}/{syl_stress['totalVocab']} | syl mismatches: {syl_stress['syllableMismatchesCount']} | stress mismatches: {syl_stress['stressMismatchesCount']}")
    print(f"  morpheme splits  : {morpheme['withMorphemeSplit']}/{morpheme['totalVocab']} | whitelist violations: {morpheme['violationsCount']}")
    print(f"  Harper (British) : {harper['totalIssues']} issues across {harper['checkedTexts']} texts | byKind: {harper['byKind']}")
    for sid in STAGE_IDS:
        c = cefr_res[sid]
        q = qty["byStage"][sid]
        print(
            f"  {sid}: drills={q['totalDrills']} ({q['lessonCount']}L), mrWC={q['microReadingWC']['median']}, "
            f"sentLen={q['sentenceLengthWC']['median']}, newVocab={q['newVocabTotal']}, "
            f"CEFR(≤{c['ceiling']},thr={c['threshold']*100:.0f}%) mr_raw={c['microReadingRawMean']*100:.1f}% "
            f"mr_unglossed={c['microReadingUnglossedMean']*100:.1f}% pass_unglossed={c['allPassUnglossedCount']}/{c['allTotalTexts']}"
        )
    print(f"Saved -> {out_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
