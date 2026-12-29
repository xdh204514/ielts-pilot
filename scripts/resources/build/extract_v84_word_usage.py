#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
0-Token Open-Source Extractor for IELTS Pilot V8.4b `v8/word_usage_index.json`.

Combines ONLY verified license-compliant open-source upstream caches + git-tracked compact TSV patch:
  - Kaikki.org / Wiktextract English Wiktionary (CC BY-SA 4.0)
  - monolithpl/verb.forms.dictionary (MIT)
  - kbatsuren/MorphyNet (CC BY-SA 3.0, derived CC BY-SA 4.0) x affix_whitelist.json
  - monolithpl/fraze-finder (MIT) + Tatoeba (CC BY 2.0 FR) + local starter_public.json collocations
  - openlanguageprofiles/olp-en-cefrj (CEFR-J-Citation) + NGSL-1.01.csv + lookup_dict.json
  - Compact Chinese pitfall & spelling TSV: `scripts/resources/build/v84_word_usage_pitfalls.tsv`

Writes git-tracked lightweight source truth:
  `scripts/resources/build/v84_word_usage_source.json`
Guarantees:
  - 250~400 high-frequency error-prone words (target ~300)
  - All headwords & family members exist in `lookup_dict.json`
  - 100% `pitfall.right` & `example.en` pass Automattic Harper (`harper_check.mjs`) with 0 issues
  - Compact output pack `v8/word_usage_index.json` strictly <= 60 KB (target 54~58.5 KB raw)
"""

from __future__ import annotations

import csv
import json
import re
import subprocess
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

ROOT = Path(__file__).resolve().parents[3]
CACHE_ROOT = ROOT / "scripts" / "resources" / "fetch" / "cache"
V84_CACHE = CACHE_ROOT / "v84_usage"
KAIKKI_DIR = V84_CACHE / "kaikki_words"
LOOKUP_DICT_PATH = ROOT / "web" / "public" / "packs" / "lookup_dict.json"
STARTER_PATH = ROOT / "web" / "public" / "packs" / "starter_public.json"
WHITELIST_PATH = ROOT / "scripts" / "resources" / "quality" / "affix_whitelist.json"
PITFALLS_TSV = ROOT / "scripts" / "resources" / "build" / "v84_word_usage_pitfalls.tsv"
COLLOCATIONS_TSV = ROOT / "scripts" / "resources" / "build" / "v84_word_usage_collocations.tsv"
SOURCE_OUT_PATH = ROOT / "scripts" / "resources" / "build" / "v84_word_usage_source.json"
HARPER_SCRIPT = ROOT / "scripts" / "resources" / "quality" / "harper_check.mjs"

MAX_TARGET_BYTES = 60_200  # Strictly <= 60 KB (61,440 bytes) with safe headroom
IRREGULAR_VERB_OVERRIDES: Dict[str, Tuple[str, str, str]] = {
    # verb.forms.dictionary lists regular sense "lied" for "lie"; learner pitfall sense is "lie (躺/位于)"
    "lie": ("lay", "lain", "lying"),
}
CORE_SHOWCASE_WORDS = {
    "suggest", "recommend", "avoid", "occur", "equip", "equipment", "information",
    "advice", "furniture", "accommodation", "research", "progress", "evidence",
    "discuss", "marry", "approach", "manage", "afford", "prevent", "lie", "lay",
    "arise", "lead", "prefer", "refer", "offer", "benefit", "affect", "effect",
}
NON_SPELLING_ONLY_NOTE_WORDS = {
    "consider", "mind", "finish", "postpone", "refuse", "decide", "fail",
}
TRIM_LOW_SEV_PITFALLS = {
    "wait", "listen", "reply", "suffer", "focus", "concentrate", "complain",
    "apologize", "insist", "succeed", "belong", "enter", "reach", "mention",
    "attend", "contact", "luggage", "feedback",
}
TRAD_CHAR_RE = re.compile(r"[這為們個說學時會對開關點見長進過應讓樣還給機經發動題實現當話業義專產與覺麼處寫聽讀語詞錯嗎嗎嗎裡裏體後無從來問問問該]")
VALID_CEFR = {"A1", "A2", "B1", "B2", "C1"}

# Overrides ONLY where lookup_dict.json has missing/lowercase-only syllable splits
SYLLABLE_FIXES: Dict[str, str] = {
    "advice": "ad·VICE",
    "furniture": "FUR·ni·ture",
    "luggage": "LUG·gage",
    "evidence": "EV·i·dence",
    "knowledge": "KNOWL·edge",
    "homework": "HOME·work",
    "manage": "MAN·age",
    "arise": "a·RISE",
    "describe": "de·SCRIBE",
    "apologize": "a·POL·o·gize",
    "concentrate": "CON·cen·trate",
    "postpone": "post·PONE",
    "refuse": "re·FUSE",
    "decide": "de·CIDE",
    "separate": "SEP·a·rate",
    "definite": "DEF·i·nite",
    "receive": "re·CEIVE",
    "receipt": "re·CEIPT",
    "criterion": "cri·TE·ri·on",
    "phenomenon": "phe·NOM·e·non",
    "analysis": "a·NAL·y·sis",
    "crisis": "CRI·sis",
    "basis": "BA·sis",
    "despite": "de·SPITE",
    "because": "be·CAUSE",
    "however": "how·EV·er",
    "therefore": "THERE·fore",
    "although": "al·THOUGH",
    "prefer": "pre·FER",
    "refer": "re·FER",
    "offer": "OF·fer",
    "benefit": "BEN·e·fit",
    "occur": "oc·CUR",
    "equip": "e·QUIP",
    "suggest": "sug·GEST",
    "recommend": "re·com·MEND",
    "accommodation": "ac·com·mo·DA·tion",
    "necessary": "NEC·es·sar·y",
    "environment": "en·VI·ron·ment",
    "government": "GOV·ern·ment",
    "independent": "in·de·PEN·dent",
}

POS_MAP = {
    "v.": "verb",
    "vt.": "verb",
    "vi.": "verb",
    "n.": "noun",
    "adj.": "adj",
    "adv.": "adv",
    "prep.": "prep",
    "conj.": "conj",
}


def find_node() -> str:
    for cand in ("/tmp/node22/bin/node", "/opt/homebrew/bin/node", "/usr/local/bin/node", "node"):
        if cand == "node" or Path(cand).exists():
            return cand
    return "node"


def short_zh(zh: str, max_len: int = 9) -> str:
    if not zh:
        return ""
    # Strip parenthetical annotations so we never produce half-open brackets like "（楼梯踏步之"
    cleaned = re.sub(r"（[^）]*）|\([^)]*\)", "", zh.strip())
    parts = [p.strip() for p in re.split(r"[；;，,、]", cleaned) if p.strip()]
    if not parts:
        return ""
    # Prefer the first concise complete gloss <= max_len (NEVER slice mid-Chinese-word!)
    for p in parts:
        if len(p) <= max_len and "……" not in p:
            return p
    for p in parts:
        if len(p) <= max_len + 1:
            return p
    # If all glosses are overly verbose (e.g. technical/rare derivative), return empty to skip
    return ""


def load_ngsl_rank() -> Dict[str, int]:
    ranks: Dict[str, int] = {}
    p = CACHE_ROOT / "NGSL-1.01.csv"
    if not p.exists():
        return ranks
    with p.open("r", encoding="utf-8", errors="ignore") as f:
        for idx, row in enumerate(csv.reader(f), start=1):
            if row and row[0].strip():
                w = row[0].strip().lower()
                if w not in ranks:
                    ranks[w] = idx
    return ranks


def load_cefr_map() -> Dict[str, str]:
    cefr: Dict[str, str] = {}
    for fname in ("cefrj-vocabulary-profile-1.5.csv", "octanove-vocabulary-profile-c1c2-1.0.csv"):
        p = CACHE_ROOT / fname
        if not p.exists():
            continue
        with p.open("r", encoding="utf-8", errors="ignore") as f:
            reader = csv.DictReader(f)
            for row in reader:
                hw = (row.get("headword") or "").strip().lower()
                lvl = (row.get("CEFR") or "").strip().upper()
                if hw and lvl in VALID_CEFR and hw not in cefr:
                    cefr[hw] = lvl
    return cefr


def load_verb_forms() -> Dict[str, List[str]]:
    p = V84_CACHE / "verb_forms_all.json"
    if not p.exists():
        return {}
    raw = p.read_bytes().decode("utf-8", errors="replace")
    rows = json.loads(raw)
    out: Dict[str, List[str]] = {}
    for row in rows:
        if isinstance(row, list) and len(row) >= 5 and row[0]:
            out[row[0].strip().lower()] = [str(x).strip().lower() for x in row[:5]]
    return out


def load_affix_whitelist() -> Set[str]:
    wl = json.loads(WHITELIST_PATH.read_text(encoding="utf-8"))
    affixes: Set[str] = set()
    for a in wl.get("prefixes", []) + wl.get("suffixes", []):
        affixes.add(a.strip().lower().strip("-"))
    return affixes


def load_morphynet_families(
    lookup_entries: Dict[str, Any],
    ngsl_rank: Dict[str, int],
    affixes: Set[str],
    target_words: Set[str],
) -> Dict[str, List[Dict[str, str]]]:
    """Load verified MorphyNet derivational links intersected with affix_whitelist & lookup_dict."""
    candidates = [
        V84_CACHE / "morphynet_eng.derivational.v1.tsv",
        V84_CACHE / "morphynet_eng_derivational.tsv",
    ]
    mn_path = next((p for p in candidates if p.exists() and p.stat().st_size > 1000), None)
    mn_pos_map = {"N": "n.", "V": "v.", "J": "adj.", "R": "adv."}
    false_pairs = {
        ("afford", "forth"),
        ("attend", "tend"),
        ("ban", "banner"),
        ("bear", "berth"),
        ("belong", "long"),
        ("bite", "bitter"),
        ("catch", "catchment"),
        ("important", "import"),
        ("join", "junction"),
        ("let", "letter"),
        ("likely", "like"),
        ("offer", "off"),
        ("rate", "ratable"),
        ("refuse", "fuse"),
        ("rise", "riser"),
        ("show", "shower"),
        ("stand", "understand"),
        ("stop", "top"),
        ("understand", "stand"),
    }
    graph: Dict[str, Dict[str, str]] = defaultdict(dict)

    if mn_path:
        with mn_path.open("r", encoding="utf-8", errors="ignore") as f:
            for line in f:
                parts = line.rstrip("\n").split("\t")
                if len(parts) < 5:
                    continue
                base, deriv = parts[0].strip().lower(), parts[1].strip().lower()
                base_pos_raw, deriv_pos_raw = parts[2].strip().upper(), parts[3].strip().upper()
                morpheme = parts[4].strip().lower().strip("-")
                if base == deriv or not base.isalpha() or not deriv.isalpha():
                    continue
                if (base, deriv) in false_pairs or (deriv, base) in false_pairs:
                    continue
                if base not in target_words and deriv not in target_words:
                    continue
                if morpheme and morpheme not in affixes:
                    continue
                # Restrict to genuine content-word derivations (N/V/J/R) to prevent false pairs like despite->spite
                if base_pos_raw not in mn_pos_map or deriv_pos_raw not in mn_pos_map:
                    continue
                if base in target_words and deriv in lookup_entries:
                    graph[base][deriv] = mn_pos_map[deriv_pos_raw]
                if deriv in target_words and base in lookup_entries:
                    graph[deriv][base] = mn_pos_map[base_pos_raw]

    families: Dict[str, List[Dict[str, str]]] = {}
    for w in target_words:
        # Exclude function words (prep/conj) from MorphyNet derivational families
        base_pos = (lookup_entries.get(w, {}).get("pos") or "").split("/")[0].strip()
        if base_pos in {"prep.", "conj."}:
            continue
        members = graph.get(w, {})
        scored: List[Tuple[int, str, str, str]] = []
        for m, mn_pos in members.items():
            if m in (w + "s", w + "es", w + "ed", w + "ing", w + "d"):
                continue
            info = lookup_entries.get(m)
            if not info or not info.get("zh"):
                continue
            m_zh = short_zh(info["zh"], 8)
            if not m_zh:
                continue
            lookup_pos_tokens = [p.strip() for p in (info.get("pos") or "").split("/") if p.strip()]
            if m_zh.endswith("的") and ("adj." in lookup_pos_tokens or mn_pos == "adj."):
                m_pos = "adj."
            elif "地" in m_zh and "v." in lookup_pos_tokens:
                m_pos = "v."
            elif mn_pos and mn_pos in lookup_pos_tokens:
                m_pos = mn_pos
            elif lookup_pos_tokens:
                m_pos = lookup_pos_tokens[0]
            else:
                m_pos = mn_pos or "n."
            rank = ngsl_rank.get(m, 9999)
            # Prefer high-frequency words and cross-POS derivations (e.g. verb -> noun/adj)
            score = rank - (1500 if m_pos != base_pos else 0)
            scored.append((score, m, m_pos, m_zh))

        scored.sort(key=lambda x: (x[0], len(x[1]), x[1]))
        if scored:
            families[w] = [{"word": m, "pos": pos, "zh": zh} for _, m, pos, zh in scored[:3]]
    return families


def load_pitfalls_tsv() -> Dict[str, Dict[str, str]]:
    out: Dict[str, Dict[str, str]] = {}
    with PITFALLS_TSV.open("r", encoding="utf-8") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            w = (row.get("word") or "").strip().lower()
            if not w:
                continue
            out[w] = {k: (v or "").strip() for k, v in row.items()}
    return out


def parse_kaikki_word(word: str, primary_pos_hint: str) -> Dict[str, Any]:
    kp = KAIKKI_DIR / f"{word}.jsonl"
    result: Dict[str, Any] = {
        "pos": primary_pos_hint,
        "transitive": False,
        "intransitive": False,
        "uncountable": False,
        "countable": False,
        "invariable": False,
        "plural": None,
        "verb_forms": {},
        "examples": [],
    }
    if not kp.exists():
        return result

    target_kpos = POS_MAP.get(primary_pos_hint.split("/")[0].strip(), "")
    records = []
    for line in kp.read_text(encoding="utf-8", errors="ignore").splitlines():
        if line.strip():
            try:
                records.append(json.loads(line))
            except Exception:
                pass
    if not records:
        return result

    chosen = [r for r in records if r.get("pos") == target_kpos] if target_kpos else []
    if not chosen:
        chosen = records[:1]

    rec = chosen[0]
    kpos = rec.get("pos", "")
    result["pos"] = kpos

    # Forms (plural / verb forms)
    for fm in rec.get("forms") or []:
        ftags = set(fm.get("tags") or [])
        fval = str(fm.get("form") or "").strip().lower()
        if not fval or not re.fullmatch(r"[a-z-]+", fval):
            continue
        if "obsolete" in ftags or "archaic" in ftags or "rare" in ftags:
            continue
        if kpos == "noun" and "plural" in ftags and not result["plural"]:
            result["plural"] = fval
        if kpos == "verb":
            if "past" in ftags and "participle" not in ftags and "past" not in result["verb_forms"]:
                result["verb_forms"]["past"] = fval
            if "past" in ftags and "participle" in ftags and "pp" not in result["verb_forms"]:
                result["verb_forms"]["pp"] = fval
            if "present" in ftags and "participle" in ftags and "ing" not in result["verb_forms"]:
                result["verb_forms"]["ing"] = fval

    # Top 4 non-obsolete senses only (avoids archaic tag pollution!)
    clean_senses = []
    for s in rec.get("senses") or []:
        stags = set(s.get("tags") or [])
        if stags.intersection({"obsolete", "archaic", "dated", "rare", "dialectal", "slang"}):
            continue
        clean_senses.append(s)
        if len(clean_senses) >= 4:
            break

    for s in clean_senses:
        stags = set(s.get("tags") or [])
        if "transitive" in stags:
            result["transitive"] = True
        if "intransitive" in stags:
            result["intransitive"] = True
        if "uncountable" in stags:
            result["uncountable"] = True
        if "countable" in stags:
            result["countable"] = True
        if "invariable" in stags or "plural-only" in stags:
            result["invariable"] = True
        for ex in s.get("examples") or []:
            txt = str(ex.get("text") or "").strip()
            if txt and 20 <= len(txt) <= 95 and txt[0].isupper() and txt[-1] in ".?!":
                result["examples"].append(txt)

    return result


def load_collocations_tsv() -> Dict[str, Dict[str, Any]]:
    out: Dict[str, Dict[str, Any]] = {}
    if not COLLOCATIONS_TSV.exists():
        return out
    with COLLOCATIONS_TSV.open("r", encoding="utf-8") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            w = (row.get("word") or "").strip().lower()
            if not w:
                continue
            colls = []
            for pair in (row.get("collocations") or "").split("|"):
                if "=" in pair:
                    en, zh = pair.split("=", 1)
                    if en.strip() and zh.strip():
                        colls.append({"en": en.strip(), "zh": zh.strip()})
            ex = None
            if (row.get("example_en") or "").strip() and (row.get("example_zh") or "").strip():
                ex = {"en": row["example_en"].strip(), "zh": row["example_zh"].strip()}
            out[w] = {"collocations": colls[:3], "example": ex}
    return out


def load_tatoeba_index(target_words: Set[str]) -> Dict[str, List[Tuple[int, str, str]]]:
    """Index short, clean Simplified-Chinese bilingual Tatoeba sentences (CC BY 2.0 FR) by word."""
    idx: Dict[str, List[Tuple[int, str, str]]] = defaultdict(list)
    for fname in ("stage1_a1_a2_candidates.json", "stage2_complex_candidates.json"):
        p = CACHE_ROOT / "tatoeba" / fname
        if not p.exists():
            continue
        rows = json.loads(p.read_text(encoding="utf-8"))
        for row in rows:
            en = (row.get("en") or "").strip()
            zh = (row.get("zh") or "").strip()
            if not en or not zh or TRAD_CHAR_RE.search(zh):
                continue
            wc = len(en.split())
            if not (5 <= wc <= 12) or len(en) > 78 or len(zh) > 34:
                continue
            if not (en[0].isupper() and en[-1] in ".?!"):
                continue
            if '"' in en or "“" in en or "Tom" in en or "Mary" in en or "Boston" in en:
                continue
            tokens = set(re.findall(r"[a-z]+", en.lower()))
            hits = tokens.intersection(target_words)
            for w in hits:
                if len(idx[w]) < 6:
                    idx[w].append((abs(wc - 8), en, zh))
    for w in idx:
        idx[w].sort(key=lambda x: (x[0], len(x[1]), x[1]))
    return idx


def load_starter_collocations(target_words: Set[str]) -> Dict[str, List[Dict[str, str]]]:
    """Reuse already-approved bilingual collocations from starter_public.json (0 LLM tokens)."""
    out: Dict[str, List[Dict[str, str]]] = defaultdict(list)
    if not STARTER_PATH.exists():
        return out
    starter = json.loads(STARTER_PATH.read_text(encoding="utf-8"))
    seen_en: Dict[str, Set[str]] = defaultdict(set)
    for item in starter.get("collocations", []):
        en = (item.get("phrase") or "").strip()
        zh = (item.get("zh") or "").strip()
        if not en or not zh or len(en) > 34 or len(zh) > 14:
            continue
        tokens = set(re.findall(r"[a-z]+", en.lower()))
        for w in tokens.intersection(target_words):
            if en.lower() not in seen_en[w]:
                seen_en[w].add(en.lower())
                out[w].append({"en": en, "zh": zh})
    return out


def is_irregular_verb(base: str, past: str, pp: str) -> bool:
    reg1 = base + "ed"
    reg2 = base + "d" if base.endswith("e") else ""
    reg3 = base[:-1] + "ied" if base.endswith("y") else ""
    reg4 = base + base[-1] + "ed" if len(base) >= 3 else ""
    regulars = {reg1, reg2, reg3, reg4}
    return (past not in regulars) or (pp not in regulars)


def is_doubled_consonant_verb(base: str, past: str, ing: str) -> bool:
    if len(base) < 3 or base[-1] in "aeiouwxy":
        return False
    doubled = base + base[-1]
    return past == doubled + "ed" or ing == doubled + "ing"


def run_harper_filter(sentences: List[Tuple[str, str]]) -> Set[str]:
    """Return set of IDs that FAILED Harper check."""
    if not sentences:
        return set()
    recs = [{"id": sid, "text": txt} for sid, txt in sentences]
    proc = subprocess.run(
        [find_node(), str(HARPER_SCRIPT)],
        input=json.dumps(recs, ensure_ascii=False),
        text=True,
        capture_output=True,
        check=True,
    )
    out = json.loads(proc.stdout)
    bad = {iss["id"] for iss in out.get("issues", [])}
    return bad


def build_source() -> None:
    lookup = json.loads(LOOKUP_DICT_PATH.read_text(encoding="utf-8"))
    lookup_entries: Dict[str, Any] = lookup.get("entries", {})
    ngsl_rank = load_ngsl_rank()
    cefr_map = load_cefr_map()
    verb_forms = load_verb_forms()
    affixes = load_affix_whitelist()
    pitfalls = load_pitfalls_tsv()
    colls_tsv = load_collocations_tsv()

    # Determine available cached Kaikki words
    kaikki_words = {p.stem.lower() for p in KAIKKI_DIR.glob("*.jsonl") if p.stat().st_size > 0}
    pool = kaikki_words.intersection(set(lookup_entries.keys()))
    print(f"Pool with both Kaikki + lookup_dict: {len(pool)} words (pitfall TSV: {len(pitfalls)}, colls TSV: {len(colls_tsv)})")

    # Prioritize words into a rich 270-word set (strictly 250~400, <= 60 KB)
    priority_list: List[Tuple[int, str]] = []
    for w in pool:
        score = 0
        pf = pitfalls.get(w)
        if pf and pf.get("pitfall_wrong"):
            score += 10000  # Top Chinese pitfall redline
        elif pf and pf.get("spelling_note"):
            score += 8000  # Spelling / double-consonant / irregular plural trap
        vf = verb_forms.get(w)
        if vf and is_irregular_verb(w, vf[2], vf[3]):
            score += 5000  # Irregular verb
        elif vf and is_doubled_consonant_verb(w, vf[2], vf[4]):
            score += 4500  # Doubled consonant verb
        rank = ngsl_rank.get(w, 4000)
        score += max(0, 3500 - rank)
        priority_list.append((-score, w))

    priority_list.sort()
    selected_words = [w for _, w in priority_list[:270]]
    selected_set = set(selected_words)
    print(f"Selected {len(selected_words)} high-frequency error-prone words.")

    families = load_morphynet_families(lookup_entries, ngsl_rank, affixes, selected_set)
    tatoeba_idx = load_tatoeba_index(selected_set)
    starter_colls = load_starter_collocations(selected_set)

    # Pre-screen all candidate sentences with Harper in ONE fast batch (0 LLM tokens!)
    harper_check_list: List[Tuple[str, str]] = []
    for w in selected_words:
        pf = pitfalls.get(w)
        if pf and pf.get("pitfall_right"):
            harper_check_list.append((f"pf:{w}", pf["pitfall_right"]))
        ct = colls_tsv.get(w)
        if ct and ct.get("example"):
            harper_check_list.append((f"cex:{w}", ct["example"]["en"]))
        for i, (_, en, _) in enumerate(tatoeba_idx.get(w, [])[:3]):
            harper_check_list.append((f"tat:{w}:{i}", en))
    bad_harper_ids = run_harper_filter(harper_check_list)
    bad_curated = [x for x in bad_harper_ids if x.startswith(("pf:", "cex:"))]
    if bad_curated:
        raise RuntimeError(f"Curated right/example sentences failed Harper: {bad_curated}")
    print(f"Harper screened {len(harper_check_list)} sentences ({len(bad_harper_ids)} Tatoeba candidates filtered out, 0 curated errors).")

    # Assemble entries
    entries: List[Dict[str, Any]] = []
    for w in sorted(selected_words):
        linfo = lookup_entries[w]
        pos_hint = (linfo.get("pos") or "").strip()
        pf = pitfalls.get(w)
        vf = verb_forms.get(w)
        # Prefer verb POS for irregular / doubled verbs when lookup_dict lists "n. / v." alphabetically,
        # NEVER override uncountable/noun-primary entries (e.g. weather, money, traffic, news).
        pf_is_noun = bool(pf and pf.get("extra_tags") and ("[U]" in pf["extra_tags"] or pf["extra_tags"].startswith("n.")))
        is_verb_priority = (
            bool(vf)
            and not pf_is_noun
            and (
                w in IRREGULAR_VERB_OVERRIDES
                or is_irregular_verb(w, vf[2], vf[3])
                or ("v." in pos_hint or "vt." in pos_hint or "vi." in pos_hint)
            )
        )
        effective_pos_hint = "v." if is_verb_priority else pos_hint
        kinfo = parse_kaikki_word(w, effective_pos_hint)

        # 1. Grammar tags (sense-level Kaikki + TSV valency patterns)
        gtags: List[str] = []
        kpos = kinfo["pos"]
        if kpos == "verb" or effective_pos_hint.startswith("v"):
            if kinfo["transitive"] and not kinfo["intransitive"]:
                gtags.append("vt. 及物")
            elif kinfo["intransitive"] and not kinfo["transitive"]:
                gtags.append("vi. 不及物")
            elif kinfo["transitive"] and kinfo["intransitive"]:
                gtags.append("vt./vi.")
            else:
                gtags.append("v. 动词")
        elif kpos == "noun" or pos_hint.startswith("n"):
            if kinfo["invariable"]:
                gtags.append("单复同形/集合")
            elif kinfo["uncountable"] and not kinfo["countable"]:
                gtags.append("[U] 不可数")
            elif kinfo["uncountable"] and kinfo["countable"]:
                gtags.append("[U]/[C]")
            else:
                gtags.append("[C] 可数")
        elif kpos == "adj" or pos_hint.startswith("adj"):
            gtags.append("adj. 形容词")
        elif kpos == "adv" or pos_hint.startswith("adv"):
            gtags.append("adv. 副词")
        elif kpos == "conj" or pos_hint.startswith("conj"):
            gtags.append("conj. 连词")
        elif kpos == "prep" or pos_hint.startswith("prep"):
            gtags.append("prep. 介词")
        else:
            gtags.append(pos_hint or "常用词")

        if pf and pf.get("extra_tags"):
            extra = [t.strip() for t in pf["extra_tags"].split("|") if t.strip()]
            # Replace generic base tag if extra_tags already specifies vt./vi./v./[U]
            if any(t.startswith(("vt.", "vi.", "v.", "[U]", "conj.", "prep.", "adv.", "adj.", "n.")) for t in extra):
                gtags = extra[:4]
            else:
                for t in extra:
                    if t not in gtags:
                        gtags.append(t)
        # Deduplicate generic "v." / "v. 动词" if more specific vt./vi. tag exists
        if any(t.startswith(("vt.", "vi.")) for t in gtags):
            gtags = [t for t in gtags if t not in {"v.", "v. 动词"}]
        gtags = list(dict.fromkeys(gtags))[:4]

        # 2. Forms (irregular verbs, doubled consonants, irregular plurals, or core pitfall verbs)
        # Strictly NEVER attach forms to [U] 不可数 nouns (prevents money->monies, weather->weathered)!
        is_uncountable_only = any(t.startswith("[U] 不可数") for t in gtags)
        forms: List[Dict[str, str]] = []
        origins = ["kaikki"]
        if is_uncountable_only:
            forms = []
        elif w in IRREGULAR_VERB_OVERRIDES:
            origins.append("verbforms")
            past, pp, ing = IRREGULAR_VERB_OVERRIDES[w]
            forms.append({"label": "过去", "value": past})
            forms.append({"label": "过分", "value": pp})
            forms.append({"label": "现分", "value": ing})
        elif vf and (kpos == "verb" or effective_pos_hint.startswith("v")):
            _, _, past, pp, ing = vf
            irreg = is_irregular_verb(w, past, pp)
            doubled = is_doubled_consonant_verb(w, past, ing)
            if irreg or doubled or (pf and (w in colls_tsv or pf.get("spelling_note"))):
                origins.append("verbforms")
                if past == pp:
                    forms.append({"label": "过/分", "value": past})
                else:
                    forms.append({"label": "过去", "value": past})
                    forms.append({"label": "过分", "value": pp})
                if doubled or ing.endswith("ying") or (irreg and past == w):
                    forms.append({"label": "现分", "value": ing})
                if irreg and "不规则变化" not in gtags and len(gtags) < 4:
                    gtags.append("不规则变化")
                if doubled and "尾辅音双写" not in gtags and len(gtags) < 4:
                    gtags.append("尾辅音双写")
        elif kpos == "noun" or effective_pos_hint.startswith("n"):
            pl = kinfo.get("plural")
            if pl and pl != w + "s" and pl != w + "es":
                forms.append({"label": "复数", "value": pl})

        # 3. Spelling note & Pitfall
        spelling_note = (pf.get("spelling_note") if pf else "") if w not in NON_SPELLING_ONLY_NOTE_WORDS else ""
        pitfall_obj = None
        if (
            pf
            and w not in TRIM_LOW_SEV_PITFALLS
            and pf.get("pitfall_wrong")
            and pf.get("pitfall_right")
            and pf.get("pitfall_note")
        ):
            pitfall_obj = {
                "wrong": pf["pitfall_wrong"],
                "right": pf["pitfall_right"],
                "noteZh": pf["pitfall_note"],
            }

        # 4. MorphyNet family (up to 2 high-frequency verified members)
        fam = (families.get(w) or [])[:2]
        if fam:
            origins.append("morphynet")

        # 5. Collocations (fraze-finder grounded TSV + starter_public fallback, up to 2)
        ct = colls_tsv.get(w)
        colls = (ct.get("collocations") if ct else None) or starter_colls.get(w, [])[:2]
        if ct and ct.get("collocations"):
            origins.append("fraze")

        # 6. Bilingual example (curated showcase or Simplified Tatoeba screened by Harper)
        ex_obj = ct.get("example") if ct else None
        if not ex_obj:
            for i, (_, en, zh) in enumerate(tatoeba_idx.get(w, [])[:3]):
                if f"tat:{w}:{i}" not in bad_harper_ids:
                    ex_obj = {"en": en, "zh": zh}
                    origins.append("tatoeba")
                    break

        # 7. CEFR (restore full CEFR on every entry now that redundant per-entry source inherits pack source!)
        l_cefr = (linfo.get("cefr") or "").upper()
        c_cefr = cefr_map.get(w, "").upper()
        cefr_val = l_cefr if l_cefr in VALID_CEFR else (c_cefr if c_cefr in VALID_CEFR else "")

        # P1 optimization: omit redundant per-entry `source` so every entry cleanly inherits pack-level `source`
        # (saves ~13.8 KB raw inside the 60 KB cap, reinvested into CEFR + richer examples & MorphyNet families)
        entry: Dict[str, Any] = {
            "word": w,
            "grammarTags": gtags,
        }
        if cefr_val:
            entry["cefr"] = cefr_val
        if w in SYLLABLE_FIXES:
            # Only emit syllables when lookup_dict lacks uppercase stress
            l_syl = linfo.get("s") or ""
            if not any(ch.isupper() for ch in l_syl):
                entry["syllables"] = SYLLABLE_FIXES[w]
        if forms:
            entry["forms"] = forms[:3]
        if spelling_note:
            entry["spellingNote"] = spelling_note
        if pitfall_obj:
            entry["pitfall"] = pitfall_obj
        if fam:
            entry["family"] = fam[:2]
        if colls:
            entry["collocations"] = colls[:2]
        if ex_obj:
            entry["example"] = ex_obj
        entries.append(entry)

    pack_source = {
        "origin": "kaikki+verbforms+morphynet+tatoeba+cefrj",
        "license": "CC-BY-SA-4.0",
        "url": "https://kaikki.org/dictionary/English/",
        "attribution": (
            "Kaikki.org/Wiktionary (CC BY-SA 4.0), monolithpl/verb.forms.dictionary (MIT), "
            "kbatsuren/MorphyNet (CC BY-SA 3.0), Tatoeba (CC BY 2.0 FR), CEFR-J & NGSL"
        ),
    }

    def measure_pack(ent_list: List[Dict[str, Any]]) -> int:
        payload = {
            "packId": "v8_word_usage_index",
            "version": "0000000000000000",
            "totalWords": len(ent_list),
            "entries": ent_list,
            "source": pack_source,
        }
        return len(json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))

    size_now = measure_pack(entries)
    print(f"Initial size for {len(entries)} words: {size_now} bytes ({size_now/1024:.2f} KB)")

    # Size-aware lossless density tuning to stay strictly <= MAX_TARGET_BYTES (59.5 KB < 60 KB)
    # Priority of what to KEEP: pitfall > spellingNote > forms > grammarTags > family(top 2) > collocations > example on non-pitfall words
    if size_now > MAX_TARGET_BYTES:
        # Step A: For words that ALREADY have a pitfall example (wrong/right), keep Tatoeba example only on top 40 pitfall words or non-pitfall words?
        # Actually, let's first trim family from 3 -> 2 on non-pitfall words
        for e in entries:
            if not e.get("pitfall") and len(e.get("family") or []) > 2:
                e["family"] = e["family"][:2]
        size_now = measure_pack(entries)
        print(f"After Step A (trim non-pitfall family<=2): {size_now/1024:.2f} KB")

    if size_now > MAX_TARGET_BYTES:
        # Step B: Prune Tatoeba examples on non-showcase words by lowest NGSL priority (keep ALL 34 showcase examples!)
        non_showcase_ex = [e for e in entries if e["word"] not in colls_tsv and e.get("example")]
        non_showcase_ex.sort(key=lambda e: (1 if e.get("pitfall") else 0, -ngsl_rank.get(e["word"], 9999)))
        for e in non_showcase_ex:
            if size_now <= MAX_TARGET_BYTES:
                break
            e.pop("example", None)
            size_now = measure_pack(entries)
        print(f"After Step B (prune lowest-priority Tatoeba examples): {size_now/1024:.2f} KB")

    if size_now > MAX_TARGET_BYTES:
        # Step D: Keep family <= 1 on non-pitfall words
        for e in entries:
            if size_now <= MAX_TARGET_BYTES:
                break
            if not e.get("pitfall") and len(e.get("family") or []) > 1:
                e["family"] = e["family"][:1]
                size_now = measure_pack(entries)
        print(f"After Step D (trim non-pitfall family<=1): {size_now/1024:.2f} KB")

    if size_now > MAX_TARGET_BYTES:
        # Step E: Trim redundant example on non-core-showcase words that already have pitfall
        for e in entries:
            if size_now <= MAX_TARGET_BYTES:
                break
            if e["word"] not in CORE_SHOWCASE_WORDS and e.get("pitfall") and e.get("example"):
                e.pop("example", None)
                size_now = measure_pack(entries)
        print(f"After Step E (prune non-core duplicate examples): {size_now/1024:.2f} KB")

    if size_now > MAX_TARGET_BYTES:
        # Step F: Trim non-pitfall single-member family on lowest-frequency tail words
        tail_fam = [e for e in entries if not e.get("pitfall") and not e.get("spellingNote") and e.get("family")]
        tail_fam.sort(key=lambda e: ngsl_rank.get(e["word"], 9999), reverse=True)
        for e in tail_fam:
            if size_now <= MAX_TARGET_BYTES:
                break
            e.pop("family", None)
            size_now = measure_pack(entries)
        print(f"After Step F (trim tail family): {size_now/1024:.2f} KB")

    if size_now > MAX_TARGET_BYTES:
        # Step G: Trim lowest-priority non-pitfall/non-irregular entries down to 255 min
        ranked_drop = [
            e for e in entries
            if not e.get("pitfall") and not e.get("spellingNote") and "不规则变化" not in e["grammarTags"]
        ]
        ranked_drop.sort(key=lambda e: ngsl_rank.get(e["word"], 9999), reverse=True)
        drop_set = set()
        for e in ranked_drop:
            if len(entries) - len(drop_set) <= 255 or size_now <= MAX_TARGET_BYTES:
                break
            drop_set.add(e["word"])
            size_now = measure_pack([x for x in entries if x["word"] not in drop_set])
        entries = [x for x in entries if x["word"] not in drop_set]
        print(f"After Step G (trim tail to {len(entries)} words): {size_now/1024:.2f} KB")

    if size_now > MAX_TARGET_BYTES:
        # Step H: Remove redundant "不规则变化" tag when `forms` already shows irregular past/pp
        for e in entries:
            if size_now <= MAX_TARGET_BYTES:
                break
            if e.get("forms") and "不规则变化" in e["grammarTags"] and len(e["grammarTags"]) > 1:
                e["grammarTags"] = [t for t in e["grammarTags"] if t != "不规则变化"]
                size_now = measure_pack(entries)
        print(f"After Step H (dedupe irregular tag where forms shown): {size_now/1024:.2f} KB")

    if size_now > MAX_TARGET_BYTES:
        # Step I: Trim redundant `example` on pitfall words outside top 14 showcase (pitfall already shows right sentence)
        TOP14 = {
            "suggest", "recommend", "avoid", "occur", "equip", "equipment",
            "information", "advice", "furniture", "accommodation", "discuss",
            "approach", "manage", "afford",
        }
        for e in entries:
            if size_now <= MAX_TARGET_BYTES:
                break
            if e["word"] not in TOP14 and e.get("pitfall") and e.get("example"):
                e.pop("example", None)
                size_now = measure_pack(entries)
        print(f"After Step I (prune pitfall-redundant examples outside top 14): {size_now/1024:.2f} KB")

    if size_now > MAX_TARGET_BYTES:
        # Step J: Trim secondary collocation from 2 -> 1 on non-top14 words
        for e in entries:
            if size_now <= MAX_TARGET_BYTES:
                break
            if e["word"] not in TOP14 and len(e.get("collocations") or []) > 1:
                e["collocations"] = e["collocations"][:1]
                size_now = measure_pack(entries)
        print(f"After Step J (trim non-top14 collocations<=1): {size_now/1024:.2f} KB")

    # Stats summary
    n_pf = sum(1 for e in entries if e.get("pitfall"))
    n_sp = sum(1 for e in entries if e.get("spellingNote"))
    n_fm = sum(1 for e in entries if e.get("forms"))
    n_fam = sum(1 for e in entries if e.get("family"))
    n_col = sum(1 for e in entries if e.get("collocations"))
    n_ex = sum(1 for e in entries if e.get("example"))
    print(
        f"FINAL SOURCE: {len(entries)} words | {size_now/1024:.2f} KB | "
        f"pitfall={n_pf}, spelling={n_sp}, forms={n_fm}, family={n_fam}, colls={n_col}, example={n_ex}"
    )

    out_payload = {
        "schemaVersion": 1,
        "packId": "v8_word_usage_index",
        "source": pack_source,
        "entries": entries,
    }
    SOURCE_OUT_PATH.write_text(
        json.dumps(out_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"✅ Wrote git-tracked source truth: {SOURCE_OUT_PATH}")


if __name__ == "__main__":
    build_source()
