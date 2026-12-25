#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Mine authentic single-phoneme minimal pairs from cmudict (BSD-2-Clause) + ipa-dict en_UK (MIT)
filtered to CEFR-J A1-B1 everyday words for Stage 1 `minimal_pair` drills.
"""

from __future__ import annotations

import csv
import json
import re
from collections import defaultdict
from pathlib import Path
from typing import Dict, List, Set, Tuple

ROOT = Path(__file__).resolve().parents[3]
CACHE = ROOT / "scripts" / "resources" / "fetch" / "cache"
OUT = ROOT / "scripts" / "resources" / "select" / "minimal_pairs_pool.json"

TARGET_CONTRASTS: List[Tuple[str, str, str, str]] = [
    ("IH", "IY", "短元音 /ɪ/ vs 长元音 /iː/", "IH_IY"),
    ("EH", "AE", "前元音 /e/ vs 大口 /æ/", "EH_AE"),
    ("TH", "S", "咬舌清辅音 /θ/ vs 齿龈音 /s/", "TH_S"),
    ("TH", "T", "咬舌音 /θ/ vs 爆破音 /t/", "TH_T"),
    ("V", "W", "咬唇音 /v/ vs 圆唇音 /w/", "V_W"),
    ("L", "R", "边音 /l/ vs 卷舌音 /r/", "L_R"),
    ("L", "N", "边音 /l/ vs 鼻音 /n/", "L_N"),
    ("UH", "UW", "短圆唇 /ʊ/ vs 长圆唇 /uː/", "UH_UW"),
    ("P", "B", "清爆破 /p/ vs 浊爆破 /b/", "P_B"),
    ("T", "D", "清爆破 /t/ vs 浊爆破 /d/", "T_D"),
    ("K", "G", "清爆破 /k/ vs 浊爆破 /g/", "K_G"),
    ("SH", "S", "卷舌擦音 /ʃ/ vs 平舌擦音 /s/", "SH_S"),
    ("S", "Z", "清擦音 /s/ vs 浊擦音 /z/", "S_Z"),
]


def strip_stress(ph: str) -> str:
    return re.sub(r"[012]$", "", ph)


def load_ipa_uk() -> Dict[str, str]:
    ipa: Dict[str, str] = {}
    p = CACHE / "ipa_en_UK.txt"
    for line in p.read_text(encoding="utf-8", errors="replace").splitlines():
        parts = line.split("\t")
        if len(parts) >= 2:
            w = parts[0].strip().lower()
            v = parts[1].split(",")[0].strip()
            if w and v and w not in ipa:
                ipa[w] = v
    return ipa


def load_cefr_a1_b1() -> Dict[str, str]:
    out: Dict[str, str] = {}
    with open(CACHE / "cefrj-vocabulary-profile-1.5.csv", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            lvl = (row.get("CEFR") or "").strip().upper()
            if lvl in ("A1", "A2", "B1"):
                hw = (row.get("headword") or "").strip().lower()
                for part in hw.split("/"):
                    w = re.sub(r"\([^)]*\)", "", part).strip()
                    if re.match(r"^[a-z]{2,10}$", w) and w not in out:
                        out[w] = lvl
    return out


def load_cmudict_phones(allowed: Set[str]) -> Dict[str, Tuple[str, ...]]:
    out: Dict[str, Tuple[str, ...]] = {}
    for line in (CACHE / "cmudict.dict").read_text(encoding="utf-8", errors="replace").splitlines():
        line = line.strip()
        if not line or line.startswith(";;;"):
            continue
        parts = line.split()
        w = re.sub(r"\(\d+\)$", "", parts[0].lower())
        if w not in allowed or w in out:
            continue
        phs = tuple(strip_stress(p) for p in parts[1:] if not p.startswith("#"))
        out[w] = phs
    return out


def main() -> int:
    ipa_uk = load_ipa_uk()
    cefr = load_cefr_a1_b1()
    allowed = {w for w in cefr if w in ipa_uk and len(w) >= 3}
    cmu = load_cmudict_phones(allowed)

    # Index by masked phoneme template (one slot replaced by '*')
    by_slot: Dict[Tuple[int, Tuple[str, ...]], List[Tuple[str, str]]] = defaultdict(list)
    for w, phs in cmu.items():
        if len(phs) < 2 or len(phs) > 5:
            continue
        for idx in range(len(phs)):
            key = (idx, phs[:idx] + ("*",) + phs[idx + 1 :])
            by_slot[key].append((w, phs[idx]))

    contrast_lookup = {}
    for a, b, label, cid in TARGET_CONTRASTS:
        contrast_lookup[(a, b)] = (cid, label, True)
        contrast_lookup[(b, a)] = (cid, label, False)

    pairs_by_cid: Dict[str, List[Dict[str, object]]] = defaultdict(list)
    seen_pairs: Set[Tuple[str, str]] = set()

    for (slot_idx, _tmpl), entries in by_slot.items():
        if len(entries) < 2:
            continue
        for i in range(len(entries)):
            for j in range(i + 1, len(entries)):
                w1, p1 = entries[i]
                w2, p2 = entries[j]
                if (p1, p2) not in contrast_lookup:
                    continue
                cid, label, forward = contrast_lookup[(p1, p2)]
                if not forward:
                    w1, w2 = w2, w1
                    p1, p2 = p2, p1
                pair_key = (min(w1, w2), max(w1, w2))
                if pair_key in seen_pairs or ipa_uk[w1] == ipa_uk[w2]:
                    continue
                seen_pairs.add(pair_key)
                rank_score = (0 if cefr[w1] == "A1" else 1 if cefr[w1] == "A2" else 2) + (
                    0 if cefr[w2] == "A1" else 1 if cefr[w2] == "A2" else 2
                )
                pairs_by_cid[cid].append({
                    "contrastId": cid,
                    "contrastLabel": label,
                    "wordA": w1,
                    "ipaA": ipa_uk[w1],
                    "cefrA": cefr[w1],
                    "phonemeA": p1,
                    "wordB": w2,
                    "ipaB": ipa_uk[w2],
                    "cefrB": cefr[w2],
                    "phonemeB": p2,
                    "slotIndex": slot_idx,
                    "rank": rank_score,
                    "source": {
                        "origin": "cmudict_ipa_dict",
                        "id": f"mp:{cid}:{w1}_{w2}",
                        "url": "https://github.com/cmusphinx/cmudict",
                        "license": "MIT",
                        "attribution": "CMU Pronouncing Dictionary (BSD-2-Clause) & ipa-dict en_UK (MIT)",
                    },
                })

    selected: Dict[str, List[Dict[str, object]]] = {}
    total = 0
    for cid, rows in sorted(pairs_by_cid.items()):
        rows.sort(key=lambda r: (r["rank"], len(str(r["wordA"])) + len(str(r["wordB"])), str(r["wordA"])))
        selected[cid] = rows[:20]
        total += len(selected[cid])
        sample = [(r["wordA"], r["wordB"]) for r in selected[cid][:5]]
        print(f"  {cid:<8}: {len(rows):3d} mined (kept {len(selected[cid]):2d}) -> {sample}")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"totalSelected": total, "byContrast": selected}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[mp] Wrote {total} minimal pairs -> {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
