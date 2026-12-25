#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Local-only fetcher for L-UPSTREAM similarity verification (handoff §6 L-UPSTREAM).
Downloads sentence/pair texts from restricted upstream repositories into git-ignored
`scripts/resources/fetch/cache/upstream/upstream_refs.json` SOLELY so `lint_content.py`
can verify ZERO similarity / overlap against our own content.

NEVER commit `scripts/resources/fetch/cache/` to git.
"""

from __future__ import annotations

import json
import os
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
UP_DIR = ROOT / "scripts" / "resources" / "fetch" / "cache" / "upstream"
UP_DIR.mkdir(parents=True, exist_ok=True)


def fetch_text(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "ielts-pilot-upstream-audit"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", errors="replace")


def norm_sent(s: str) -> str:
    s = re.sub(r"[^a-z0-9' ]+", " ", (s or "").lower().replace("’", "'"))
    return re.sub(r"\s+", " ", s).strip()


def main() -> int:
    refs: dict = {
        "ielts_100_sentences": [],
        "my_ielts_pairs": [],
        "my_ielts_538_words": [],
        "earthworm_sentences": [],
    }

    # 1. IELTS_100_Sentence text corpus (for sentences_100 overlap check)
    print("[upstream] Fetching IELTS 100 sentences reference...")
    try:
        js_txt = fetch_text("https://raw.githubusercontent.com/uiuy1999-ctrl/ielts-100-sentences/main/data.js")
        # Extract quoted English sentences (>= 6 words)
        cands = re.findall(r'["\']([A-Z][^"\']{30,400})["\']', js_txt)
        seen = set()
        for c in cands:
            n = norm_sent(c)
            if len(n.split()) >= 7 and n not in seen:
                seen.add(n)
                refs["ielts_100_sentences"].append(n)
        print(f"  -> {len(refs['ielts_100_sentences'])} normalized sentences")
    except Exception as e:
        print(f"  WARN ielts_100: {e}")

    # 2. my-ielts (listening179.json + 538keyword.md)
    print("[upstream] Fetching my-ielts reference...")
    pairs = set()
    try:
        l179 = json.loads(
            fetch_text("https://raw.githubusercontent.com/hefengxian/my-ielts/master/src/pages/listening/listening179.json")
        )
        for row in l179:
            w = norm_sent(row.get("word", ""))
            for rep in row.get("replace", []):
                r = norm_sent(rep)
                if w and r and w != r:
                    pairs.add((min(w, r), max(w, r)))
        print(f"  -> {len(pairs)} my-ielts 179 pairs")
    except Exception as e:
        print(f"  WARN my-ielts 179: {e}")

    try:
        md538 = fetch_text("https://raw.githubusercontent.com/hefengxian/my-ielts/master/src/pages/reading/538keyword.md")
        words538 = set()
        for line in md538.splitlines():
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if len(cells) >= 5 and cells[0].isdigit():
                a = norm_sent(cells[1])
                if a:
                    words538.add(a)
                    for syn in re.split(r"[,;/，；]", cells[4]):
                        b = norm_sent(syn)
                        if b and len(b) >= 2 and a != b:
                            pairs.add((min(a, b), max(a, b)))
        refs["my_ielts_538_words"] = sorted(words538)
        refs["my_ielts_pairs"] = [list(p) for p in sorted(pairs)]
        print(f"  -> {len(refs['my_ielts_538_words'])} 538 words, total {len(refs['my_ielts_pairs'])} my-ielts pairs")
    except Exception as e:
        print(f"  WARN my-ielts 538: {e}")

    # 3. earthworm course sentences (01..57)
    print("[upstream] Fetching earthworm course sentences reference...")
    ew_sents = set()
    try:
        tree_file = UP_DIR / "earthworm_tree.json"
        if tree_file.exists():
            tree = json.loads(tree_file.read_text(encoding="utf-8")).get("tree", [])
        else:
            tree = json.loads(fetch_text("https://api.github.com/repos/cuixueshe/earthworm/git/trees/main?recursive=1")).get("tree", [])
        c_paths = [x["path"] for x in tree if "courses/" in x["path"] and x["path"].endswith(".json")]
        for cp in c_paths:
            try:
                data = json.loads(fetch_text(f"https://raw.githubusercontent.com/cuixueshe/earthworm/main/{cp}"))
                rows = data if isinstance(data, list) else data.get("statements", [])
                for r in rows:
                    en = r.get("english") or r.get("en") or ""
                    n = norm_sent(en)
                    if len(n.split()) >= 4:
                        ew_sents.add(n)
            except Exception:
                continue
        refs["earthworm_sentences"] = sorted(ew_sents)
        print(f"  -> {len(refs['earthworm_sentences'])} earthworm sentences across {len(c_paths)} files")
    except Exception as e:
        print(f"  WARN earthworm: {e}")

    out = UP_DIR / "upstream_refs.json"
    out.write_text(json.dumps(refs, ensure_ascii=False), encoding="utf-8")
    print(f"Saved -> {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
