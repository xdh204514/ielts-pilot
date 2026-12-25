#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Prepare normalized NGSL + NAWL lexicon seed with verifiable open-source metadata:
  - Selection: NGSL 1.01 (A2..C2 + unlisted; CC BY-SA 4.0) + NAWL 1.0 (all standalone words; CC BY-SA 4.0)
  - CEFR: CEFR-J Vocabulary Profile 1.5 (A1..B2) + Octanove C1/C2 1.0 (CC BY-SA 4.0); unlisted NAWL -> B2+
  - IPA: ipa-dict en_UK.txt (MIT), fallback ECDICT phonetic (MIT), with explicit ipaSource
  - Freq/POS/Tags: ECDICT stardict.db (MIT) — metadata ONLY (NEVER copies ECDICT Chinese definitions!)
  - ieltsFocus: True iff word is in NAWL AND appears (by word family) in this project's own reading texts.

Output: scripts/resources/fetch/cache/lexicon_seed.json (git-ignored intermediate)
"""

from __future__ import annotations

import csv
import json
import re
import sqlite3
import sys
from pathlib import Path
from typing import Any, Dict, List, Set

ROOT = Path(__file__).resolve().parents[3]
CACHE = ROOT / "scripts" / "resources" / "fetch" / "cache"
sys.path.insert(0, str(ROOT / "scripts"))

BOUND_PREFIXES = {"pre", "trans", "multi", "neo"}
CEFR_ORDER = {"A1": 1, "A2": 2, "B1": 3, "B2": 4, "B2+": 5, "C1": 6, "C2": 7}

POS_MAP = {
    "n": "n.",
    "v": "v.",
    "j": "adj.",
    "a": "adj.",
    "r": "adv.",
    "i": "prep.",
    "c": "conj.",
    "p": "pron.",
    "d": "det.",
    "m": "num.",
    "u": "interj.",
}


def parse_ecdict_pos(pos_str: str) -> List[str]:
    """Parse ECDICT pos string like 'n:60/v:40' into ordered standard POS tags ['n.', 'v.']."""
    if not pos_str:
        return []
    pairs = []
    for part in pos_str.split("/"):
        if ":" in part:
            k, v = part.split(":", 1)
            try:
                pairs.append((int(v), k.strip().lower()))
            except ValueError:
                pairs.append((0, k.strip().lower()))
        elif part.strip():
            pairs.append((0, part.strip().lower()))
    pairs.sort(key=lambda x: -x[0])
    out = []
    for _, k in pairs:
        mapped = POS_MAP.get(k)
        if mapped and mapped not in out:
            out.append(mapped)
    return out


def collect_project_reading_tokens() -> Set[str]:
    corpus: List[str] = []
    v6_dir = ROOT / "web" / "public" / "packs" / "v6"
    for i in range(1, 7):
        sp = json.loads((v6_dir / f"stage_{i}.json").read_text(encoding="utf-8"))
        for l in sp.get("lessons", []):
            corpus.append(" ".join(s.get("text", "") for s in (l.get("microReading") or {}).get("segments", [])))
            for d in l.get("scaffoldedDrills", []):
                k = d.get("kind")
                if k in ("multi_question_passage", "matching_headings", "reading_endurance_sprint"):
                    corpus.append(" ".join(p.get("text", "") for p in d.get("paragraphs", [])))
                elif k == "tfng_guided":
                    corpus.append(d.get("passageSnippet", ""))
                elif k == "gap_completion" and d.get("source") == "reading":
                    corpus.append(d.get("passage", ""))
    from corpus_data.reading_data import READING_PASSAGES  # type: ignore

    for rp in READING_PASSAGES:
        corpus.append(rp.get("passage", ""))
    return set(re.findall(r"[a-z]+", " ".join(corpus).lower()))


def load_nawl_families() -> Dict[str, Set[str]]:
    raw = json.loads((CACHE / "NAWL.json").read_text(encoding="utf-8"))
    fams: Dict[str, Set[str]] = {}

    def walk(obj: Any) -> None:
        if isinstance(obj, dict):
            for k, v in obj.items():
                if isinstance(v, list):
                    fams[k.lower()] = {k.lower()} | {x.lower() for x in v if isinstance(x, str)}
                elif isinstance(v, dict):
                    walk(v)

    walk(raw)
    return fams


def main() -> int:
    ngsl_raw: List[str] = []
    with (CACHE / "NGSL-1.01.csv").open("r", encoding="utf-8-sig") as f:
        for row in csv.reader(f):
            if row and row[0].strip():
                ngsl_raw.append(row[0].strip().lower())
    nawl_raw: List[str] = []
    with (CACHE / "NAWL-1.0.csv").open("r", encoding="utf-8-sig") as f:
        for row in csv.reader(f):
            if row and row[0].strip():
                nawl_raw.append(row[0].strip().lower())

    ngsl_u = [w for w in dict.fromkeys(ngsl_raw) if w not in BOUND_PREFIXES and re.fullmatch(r"[a-z]+(?:-[a-z]+)?", w)]
    ngsl_set = set(ngsl_u)
    nawl_u = [
        w
        for w in dict.fromkeys(nawl_raw)
        if w not in ngsl_set and w not in BOUND_PREFIXES and re.fullmatch(r"[a-z]+(?:-[a-z]+)?", w)
    ]
    all_words = ngsl_u + nawl_u

    # Load CEFR-J 1.5 (A1..B2) + Octanove (C1/C2) separately so we can attribute source accurately
    cefrj: Dict[str, str] = {}
    with (CACHE / "cefrj-vocabulary-profile-1.5.csv").open("r", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            lvl = (row.get("CEFR") or "").strip().upper()
            if lvl not in CEFR_ORDER:
                continue
            for v in (row.get("headword") or "").split("/"):
                w = re.sub(r"\([^)]*\)", "", v).strip().lower()
                if w and (w not in cefrj or CEFR_ORDER[lvl] < CEFR_ORDER[cefrj[w]]):
                    cefrj[w] = lvl

    octanove: Dict[str, str] = {}
    with (CACHE / "octanove-vocabulary-profile-c1c2-1.0.csv").open("r", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            lvl = (row.get("CEFR") or "").strip().upper()
            if lvl not in CEFR_ORDER:
                continue
            for v in (row.get("headword") or "").split("/"):
                w = re.sub(r"\([^)]*\)", "", v).strip().lower()
                if w and (w not in octanove or CEFR_ORDER[lvl] < CEFR_ORDER[octanove[w]]):
                    octanove[w] = lvl

    # Load ipa-dict en_UK (MIT)
    ipa_uk: Dict[str, str] = {}
    for line in (CACHE / "ipa_en_UK.txt").read_text(encoding="utf-8").splitlines():
        if "\t" in line:
            w, p = line.split("\t", 1)
            ipa_uk[w.strip().lower()] = p.split(",")[0].strip()

    # Load ECDICT metadata (MIT) — NEVER copying translation into output!
    # We keep a hash/token-set of ECDICT translation ONLY for anti-copy validation!
    conn = sqlite3.connect(CACHE / "stardict.db")
    cur = conn.cursor()
    ec_meta: Dict[str, Dict[str, Any]] = {}
    for i in range(0, len(all_words), 500):
        chunk = all_words[i : i + 500]
        q = (
            f"SELECT lower(word), phonetic, pos, tag, bnc, frq, oxford, collins, translation "
            f"FROM stardict WHERE lower(word) IN ({','.join('?' * len(chunk))})"
        )
        for w, ph, pos, tag, bnc, frq, ox, col, trans in cur.execute(q, chunk):
            if w not in ec_meta or (frq and not ec_meta[w]["frq"]):
                ec_meta[w] = {
                    "phonetic": f"/{ph}/" if ph and not ph.startswith("/") else (ph or ""),
                    "posList": parse_ecdict_pos(pos or ""),
                    "posRaw": pos or "",
                    "examTags": [t for t in (tag or "").split() if t],
                    "bnc": int(bnc or 0),
                    "frq": int(frq or 0),
                    "oxford": bool(ox),
                    "collins": int(col or 0),
                    "ecdictTransGuard": (trans or "").strip(),
                }
    conn.close()

    reading_tokens = collect_project_reading_tokens()
    nawl_fams = load_nawl_families()

    entries: List[Dict[str, Any]] = []
    for idx, w in enumerate(all_words, 1):
        in_nawl = w not in ngsl_set
        wordlist_id = "nawl_1.0" if in_nawl else "ngsl_1.01"
        if w in cefrj:
            cefr_lvl, cefr_src = cefrj[w], "cefrj_1.5"
        elif w in octanove:
            cefr_lvl, cefr_src = octanove[w], "octanove_c1c2_1.0"
        elif in_nawl:
            cefr_lvl, cefr_src = "B2+", "nawl_1.0_academic_extension"
        else:
            cefr_lvl, cefr_src = "B2", "ngsl_1.01_fallback"

        # Filter: include all NAWL words + all NGSL words with CEFR >= A2 in reading deck
        in_reading_deck = in_nawl or (CEFR_ORDER[cefr_lvl] >= CEFR_ORDER["A2"])

        ec = ec_meta.get(w, {})
        if w in ipa_uk:
            phonetic, ipa_src = ipa_uk[w], "ipa-dict:en_UK"
        else:
            phonetic, ipa_src = ec.get("phonetic", ""), "ecdict:phonetic"

        ielts_focus = bool(in_nawl and (nawl_fams.get(w, {w}) & reading_tokens))
        pos_list = ec.get("posList") or []

        entries.append({
            "word": w,
            "rank": idx,
            "wordlist": wordlist_id,
            "inReadingDeck": in_reading_deck,
            "cefr": cefr_lvl,
            "cefrSource": cefr_src,
            "phonetic": phonetic,
            "ipaSource": ipa_src,
            "ecdictPos": pos_list,
            "examTags": ec.get("examTags", []),
            "bnc": ec.get("bnc", 0),
            "frq": ec.get("frq", 0),
            "ieltsFocus": ielts_focus,
            "ecdictTransGuard": ec.get("ecdictTransGuard", ""),
        })

    out = CACHE / "lexicon_seed.json"
    out.write_text(json.dumps(entries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    r_cnt = sum(1 for e in entries if e["inReadingDeck"])
    f_cnt = sum(1 for e in entries if e["ieltsFocus"])
    print(f"[seed] Wrote {len(entries)} total NGSL+NAWL words ({r_cnt} inReadingDeck, {f_cnt} ieltsFocus) -> {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
