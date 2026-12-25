#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Merge 9.1-approved self-generated reading definitions (`reading_lexicon_defs.json`)
with verifiable open-source metadata (`lexicon_seed.json`) into the self-contained committed
artifact `scripts/resources/build/reading_lexicon_approved.json`.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
CACHE = ROOT / "scripts" / "resources" / "fetch" / "cache"
BUILD = ROOT / "scripts" / "resources" / "build"

CEFR_ORDER = {"A2": 1, "B1": 2, "B2": 3, "B2+": 4, "C1": 5, "C2": 6, "A1": 0}


def main() -> int:
    seed = json.loads((CACHE / "lexicon_seed.json").read_text(encoding="utf-8"))
    seed_map = {e["word"]: e for e in seed}
    defs = json.loads((BUILD / "reading_lexicon_defs.json").read_text(encoding="utf-8"))

    approved = []
    for d in defs:
        w = d["word"].strip().lower()
        sr = seed_map.get(w)
        if not sr:
            continue
        wl_id = sr["wordlist"]
        src_url = (
            "https://www.newgeneralservicelist.com/nawl-new-academic-word-list"
            if wl_id == "nawl_1.0"
            else "https://www.newgeneralservicelist.com/new-general-service-list"
        )
        approved.append({
            "word": w,
            "wordlist": wl_id,
            "cefr": sr["cefr"],
            "phonetic": sr["phonetic"],
            "pos": d["pos"],
            "zh": d["zh"],
            "exampleEn": d["exampleEn"],
            "exampleZh": d["exampleZh"],
            "ieltsFocus": bool(sr["ieltsFocus"]),
            "bnc": sr["bnc"],
            "frq": sr["frq"],
            "examTags": sr["examTags"],
            "reviewRound": d.get("reviewRound", 1),
            "source": {
                "origin": wl_id,
                "url": src_url,
                "license": "CC-BY-SA-4.0",
                "attribution": "Browne, C., Culligan, B., & Phillips, J. (NGSL 1.01 / NAWL 1.0)",
                "cefrSource": sr["cefrSource"],
                "ipaSource": sr["ipaSource"],
                "freqSource": "ecdict:MIT",
                "zhSource": "self_generated",
            },
        })

    # Sort cleanly: ieltsFocus (NAWL in project readings) first, then NAWL academic, then NGSL by CEFR & rank
    approved.sort(
        key=lambda x: (
            0 if x["ieltsFocus"] else (1 if x["wordlist"] == "nawl_1.0" else 2),
            CEFR_ORDER.get(x["cefr"], 9),
            x["word"],
        )
    )

    out = BUILD / "reading_lexicon_approved.json"
    out.write_text(json.dumps(approved, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    n_focus = sum(1 for x in approved if x["ieltsFocus"])
    n_nawl = sum(1 for x in approved if x["wordlist"] == "nawl_1.0")
    print(f"[merge] Wrote {len(approved)} approved reading entries (NAWL={n_nawl}, ieltsFocus={n_focus}) -> {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
