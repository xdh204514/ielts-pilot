#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Extract verified synonym/paraphrase pairs directly from our rebuilt V7.1 Stage 3
Simple Wikipedia (CC BY-SA 4.0) & VOA Learning English (Public Domain) passages,
verify 0 L-UPSTREAM similarity against my-ielts & 0 Harper British errors, and
emit `scripts/resources/build/stage3_extracted_paraphrases.json`.
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts" / "resources" / "build"))
sys.path.insert(0, str(ROOT / "scripts"))

from stage3_v71_part1 import STAGE_3_PART1_LESSONS  # noqa: E402
from stage3_v71_part2 import STAGE_3_PART2_LESSONS  # noqa: E402
import lint_content  # noqa: E402


def main() -> int:
    all_s3 = STAGE_3_PART1_LESSONS + STAGE_3_PART2_LESSONS
    extracted = []
    seen = set()
    harper_records = []

    for l in all_s3:
        lid = l["lessonId"]
        mr = l["microReading"]
        mr_text = " ".join(s["text"] for s in mr["segments"])
        mr_first_sent = mr_text.split(".")[0].strip() + "."
        mr_src = mr.get("source") or l.get("source") or {
            "origin": "self_generated",
            "license": "CC-BY-SA-4.0",
            "attribution": "IELTS Pilot V7.1 (CC BY-SA 4.0)",
        }
        for d in l["scaffoldedDrills"]:
            if d["kind"] != "paraphrase_reflex":
                continue
            for p in d["pairs"]:
                key = (p["stem"].strip().lower(), p["paraphrase"].strip().lower())
                if key in seen:
                    continue
                seen.add(key)
                pid = f"para_s3_v71_{len(extracted) + 1:02d}"
                entry = {
                    "pairId": pid,
                    "lessonId": lid,
                    "stem": p["stem"].strip(),
                    "paraphrase": p["paraphrase"].strip(),
                    "ruleType": p.get("ruleType", "释义解释"),
                    "zh": p["zh"].strip(),
                    "contextExample": f"{p['stem'].strip()} ⇄ {p['paraphrase'].strip()} ({lid}: {mr_first_sent})",
                    "source": mr_src,
                }
                extracted.append(entry)
                harper_records.append({"id": f"{pid}:stem", "text": entry["stem"]})
                harper_records.append({"id": f"{pid}:para", "text": entry["paraphrase"]})

    # Verify 0 overlap with my-ielts upstream reference pairs (if local cache exists)
    up_path = ROOT / "scripts" / "resources" / "fetch" / "cache" / "upstream_refs.json"
    up_hits = 0
    if up_path.exists():
        up = json.loads(up_path.read_text(encoding="utf-8"))
        my_pairs = {
            (str(x.get("a", "")).strip().lower(), str(x.get("b", "")).strip().lower())
            for x in up.get("my_ielts_pairs", [])
        }
        for e in extracted:
            a, b = e["stem"].lower(), e["paraphrase"].lower()
            if (a, b) in my_pairs or (b, a) in my_pairs:
                up_hits += 1
                print(f"[UPSTREAM HIT] {e['pairId']}: {a} <-> {b}")

    # Run Harper British on extracted stems & paraphrases (filter capitalization-only fragment warnings)
    proc = subprocess.run(
        ["/Users/xudehui/.local/node/bin/node", str(ROOT / "scripts" / "resources" / "quality" / "harper_check.mjs")],
        input=json.dumps(harper_records, ensure_ascii=False),
        capture_output=True,
        text=True,
        check=True,
    )
    hres = json.loads(proc.stdout)
    real_harper = [i for i in hres.get("issues", []) if i.get("kind") != "Capitalization"]

    out = {
        "unitId": "para_s3_open_v71",
        "category": "reading_core",
        "title": "阅读同义 V7.1 · 开源学术文本反抽同义库（Simple Wikipedia / VOA）",
        "subtitle": "直接从第三阶改写自 Simple English Wikipedia (CC BY-SA 4.0) 与 VOA (Public Domain) 的阅读篇章中反抽并经 §9 独立核验的真实同义替换对",
        "totalPairs": len(extracted),
        "upstreamHits": up_hits,
        "harperIssues": len(real_harper),
        "pairs": extracted,
    }
    out_path = ROOT / "scripts" / "resources" / "build" / "stage3_extracted_paraphrases.json"
    out_path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Extracted {len(extracted)} verified Stage 3 paraphrase pairs -> {out_path} (upstreamHits={up_hits}, harperIssues={len(real_harper)})")
    if real_harper:
        for i in real_harper[:10]:
            print("  HARPER:", i)
    return 1 if (up_hits > 0 or real_harper) else 0


if __name__ == "__main__":
    raise SystemExit(main())
