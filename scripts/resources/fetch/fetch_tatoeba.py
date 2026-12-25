#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fetch official Tatoeba English (detailed with author) + Chinese sentences + translation links
into git-ignored `scripts/resources/fetch/cache/tatoeba/`, and build filtered candidate pools:
  1. `stage1_a1_a2_candidates.json`: 5-10 words, 100% CEFR-J A1-A2 vocabulary, clean punctuation,
     with exact Tatoeba ID, URL, author attribution (CC BY 2.0 FR), and Chinese translation.
  2. `stage2_complex_candidates.json`: 15-26 words, complex clauses for Stage 2 reference.

Zero raw Tatoeba dumps are committed to git; only approved curriculum items with full `source`
metadata enter `scripts/v6_data/` and `web/public/packs/`.
"""

from __future__ import annotations

import bz2
import csv
import json
import re
import tarfile
import urllib.request
from pathlib import Path
from typing import Dict, List, Set

ROOT = Path(__file__).resolve().parents[3]
CACHE = ROOT / "scripts" / "resources" / "fetch" / "cache"
TATOEBA_DIR = CACHE / "tatoeba"

URLS = {
    "eng_sentences_detailed.tsv.bz2": "https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences_detailed.tsv.bz2",
    "cmn_sentences.tsv.bz2": "https://downloads.tatoeba.org/exports/per_language/cmn/cmn_sentences.tsv.bz2",
    "links.tar.bz2": "https://downloads.tatoeba.org/exports/links.tar.bz2",
}


def download_if_needed(name: str, url: str) -> Path:
    TATOEBA_DIR.mkdir(parents=True, exist_ok=True)
    dst = TATOEBA_DIR / name
    if dst.exists() and dst.stat().st_size > 10000:
        print(f"[tatoeba] Cached {name} ({dst.stat().st_size/1e6:.1f} MB)")
        return dst
    print(f"[tatoeba] Downloading {name}...")
    req = urllib.request.Request(url, headers={"User-Agent": "IELTS-Pilot-V7-Builder/1.0"})
    with urllib.request.urlopen(req, timeout=180) as resp, open(dst, "wb") as out:
        while True:
            chunk = resp.read(1024 * 512)
            if not chunk:
                break
            out.write(chunk)
    print(f"[tatoeba] Saved {name} ({dst.stat().st_size/1e6:.1f} MB)")
    return dst


def load_cefr_a1_a2() -> Set[str]:
    """Load CEFR-J A1+A2 words plus basic inflections and function words."""
    cefr_path = CACHE / "cefrj-vocabulary-profile-1.5.csv"
    words: Set[str] = {
        "i", "me", "my", "mine", "you", "your", "yours", "he", "him", "his",
        "she", "her", "hers", "it", "its", "we", "us", "our", "ours",
        "they", "them", "their", "theirs", "am", "is", "are", "was", "were",
        "be", "been", "being", "do", "does", "did", "done", "have", "has", "had",
        "a", "an", "the", "to", "of", "in", "on", "at", "for", "with", "from",
        "by", "about", "as", "into", "like", "through", "after", "over", "between",
        "out", "against", "during", "without", "before", "under", "around", "among",
        "and", "or", "but", "if", "because", "so", "that", "which", "who", "what",
        "where", "when", "why", "how", "not", "no", "yes", "very", "too", "also",
        "can", "could", "will", "would", "shall", "should", "may", "might", "must",
        "this", "that", "these", "those", "there", "here", "one", "two", "three",
        "four", "five", "six", "seven", "eight", "nine", "ten", "monday", "tuesday",
        "wednesday", "thursday", "friday", "saturday", "sunday", "london", "english",
        "don't", "doesn't", "didn't", "can't", "won't", "isn't", "aren't", "i'm",
    }
    if cefr_path.exists():
        with open(cefr_path, encoding="utf-8") as f:
            for row in csv.DictReader(f):
                lvl = (row.get("CEFR") or "").strip().upper()
                if lvl in ("A1", "A2"):
                    hw = (row.get("headword") or "").strip().lower()
                    for part in hw.split("/"):
                        p = part.strip()
                        if p:
                            words.add(p)
                            # simple regular inflections
                            if re.match(r"^[a-z]{3,}$", p):
                                words.add(p + "s")
                                words.add(p + "es")
                                words.add(p + "ed")
                                words.add(p + "d")
                                words.add(p + "ing")
                                if p.endswith("y") and len(p) > 3:
                                    words.add(p[:-1] + "ies")
                                    words.add(p[:-1] + "ied")
                                if p.endswith("e") and len(p) > 3:
                                    words.add(p[:-1] + "ing")
    # Common irregular past/plural A1-A2 forms
    words.update({
        "went", "came", "saw", "made", "took", "gave", "got", "knew", "thought", "told",
        "became", "left", "felt", "brought", "began", "kept", "held", "wrote", "stood",
        "heard", "met", "ran", "paid", "sat", "spoke", "read", "spent", "grew", "won",
        "bought", "sent", "built", "understood", "drawn", "driven", "eaten", "fallen",
        "forgotten", "given", "gone", "known", "seen", "spoken", "taken", "written",
        "men", "women", "children", "people", "feet", "teeth", "mice", "better", "best",
        "worse", "worst", "more", "most", "less", "least", "older", "oldest", "bigger",
        "smaller", "faster", "slower", "earlier", "later", "easier", "harder",
    })
    return words


def main() -> int:
    eng_bz2 = download_if_needed("eng_sentences_detailed.tsv.bz2", URLS["eng_sentences_detailed.tsv.bz2"])
    cmn_bz2 = download_if_needed("cmn_sentences.tsv.bz2", URLS["cmn_sentences.tsv.bz2"])
    links_tar = download_if_needed("links.tar.bz2", URLS["links.tar.bz2"])

    a1_a2 = load_cefr_a1_a2()
    print(f"[tatoeba] Loaded {len(a1_a2)} CEFR-J A1-A2 word forms")

    # 1. Load Simplified Chinese sentences
    cmn: Dict[int, str] = {}
    with bz2.open(cmn_bz2, "rt", encoding="utf-8", errors="replace") as f:
        for line in f:
            parts = line.rstrip("\n").split("\t")
            if len(parts) >= 3:
                sid = int(parts[0])
                txt = parts[2].strip()
                # Prefer natural Chinese without odd ASCII markup
                if 2 <= len(txt) <= 80 and not re.search(r"[A-Za-z]{4,}", txt):
                    cmn[sid] = txt
    print(f"[tatoeba] Loaded {len(cmn)} Chinese sentences")

    # 2. Load English detailed sentences matching length/cleanliness criteria
    # Columns: id, lang, text, username, date_added, date_modified
    eng_short: Dict[int, Dict[str, str]] = {}
    eng_long: Dict[int, Dict[str, str]] = {}
    banned_names = {"tom", "mary", "sami", "layla", "john", "bob", "alice"}  # avoid repetitive Tatoeba Tom/Mary sentences!

    with bz2.open(eng_bz2, "rt", encoding="utf-8", errors="replace") as f:
        for line in f:
            parts = line.rstrip("\n").split("\t")
            if len(parts) < 4:
                continue
            sid = int(parts[0])
            text = parts[2].strip()
            author = parts[3].strip()
            if not author or author == "\\N":
                continue
            if not re.match(r"^[A-Z][A-Za-z0-9 ,'.?-]+[.!?]$", text):
                continue
            if '"' in text or ";" in text or "(" in text:
                continue
            words = re.findall(r"[A-Za-z']+", text)
            wc = len(words)
            low_words = [w.lower() for w in words]
            if any(w in banned_names for w in low_words):
                continue
            if 5 <= wc <= 10:
                if all(w in a1_a2 for w in low_words):
                    eng_short[sid] = {"id": str(sid), "text": text, "author": author, "wc": str(wc)}
            elif 15 <= wc <= 26:
                if any(k in low_words for k in ("although", "because", "which", "that", "while", "unless", "whereas", "whether")):
                    eng_long[sid] = {"id": str(sid), "text": text, "author": author, "wc": str(wc)}

    print(f"[tatoeba] Filtered EN short A1-A2={len(eng_short)}, long complex={len(eng_long)}")

    # 3. Scan links.tar.bz2 to match EN -> CMN pairs
    short_matched: List[Dict[str, object]] = []
    long_matched: List[Dict[str, object]] = []
    seen_short: Set[int] = set()
    seen_long: Set[int] = set()

    with tarfile.open(links_tar, "r:bz2") as tf:
        member = next((m for m in tf.getmembers() if m.name.endswith("links.csv")), None)
        if not member:
            raise RuntimeError("links.csv not found in links.tar.bz2")
        f = tf.extractfile(member)
        assert f is not None
        for raw in f:
            line = raw.decode("utf-8", errors="ignore").strip()
            if not line:
                continue
            a_s, b_s = line.split("\t")[:2]
            a, b = int(a_s), int(b_s)
            if a in eng_short and b in cmn and a not in seen_short:
                seen_short.add(a)
                rec = eng_short[a]
                short_matched.append({
                    "id": int(rec["id"]),
                    "en": rec["text"],
                    "zh": cmn[b],
                    "author": rec["author"],
                    "wc": int(rec["wc"]),
                    "url": f"https://tatoeba.org/en/sentences/show/{rec['id']}",
                    "license": "CC-BY-4.0",
                    "tatoebaLicense": "CC BY 2.0 FR",
                })
            elif a in eng_long and b in cmn and a not in seen_long:
                seen_long.add(a)
                rec = eng_long[a]
                long_matched.append({
                    "id": int(rec["id"]),
                    "en": rec["text"],
                    "zh": cmn[b],
                    "author": rec["author"],
                    "wc": int(rec["wc"]),
                    "url": f"https://tatoeba.org/en/sentences/show/{rec['id']}",
                    "license": "CC-BY-4.0",
                    "tatoebaLicense": "CC BY 2.0 FR",
                })

    # Deduplicate by normalized English text
    def dedup(rows: List[Dict[str, object]]) -> List[Dict[str, object]]:
        out = []
        seen_txt: Set[str] = set()
        for r in rows:
            k = str(r["en"]).lower()
            if k not in seen_txt:
                seen_txt.add(k)
                out.append(r)
        return out

    short_matched = dedup(short_matched)
    long_matched = dedup(long_matched)
    (TATOEBA_DIR / "stage1_a1_a2_candidates.json").write_text(
        json.dumps(short_matched, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (TATOEBA_DIR / "stage2_complex_candidates.json").write_text(
        json.dumps(long_matched, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"[tatoeba] Done: stage1_a1_a2={len(short_matched)}, stage2_complex={len(long_matched)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
