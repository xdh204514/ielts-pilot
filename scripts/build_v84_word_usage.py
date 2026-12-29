#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Deterministic Offline Builder for IELTS Pilot V8.4b `web/public/packs/v8/word_usage_index.json`.

Reads ONLY git-tracked `scripts/resources/build/v84_word_usage_source.json` (100% offline, 0 LLM tokens,
deterministic output) and writes compact `web/public/packs/v8/word_usage_index.json` (strictly <= 60 KB).
"""

from __future__ import annotations

import gzip
import hashlib
import json
from pathlib import Path
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parent.parent
SOURCE_PATH = ROOT / "scripts" / "resources" / "build" / "v84_word_usage_source.json"
LOOKUP_DICT_PATH = ROOT / "web" / "public" / "packs" / "lookup_dict.json"
OUTPUT_PATH = ROOT / "web" / "public" / "packs" / "v8" / "word_usage_index.json"

MAX_RAW_BYTES = 60 * 1024  # Strictly <= 60 KB

# Block false cognates, opaque archaic compounds, and spurious MorphyNet splits
FALSE_DERIVATIVE_PAIRS = {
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

CURATED_FAMILY_REPLACEMENTS: Dict[str, List[Dict[str, str]]] = {
    "attend": [
        {"word": "attendance", "pos": "n.", "zh": "出勤"},
        {"word": "attention", "pos": "n.", "zh": "注意"},
    ],
    "important": [
        {"word": "importance", "pos": "n.", "zh": "重要性"},
    ],
    "refuse": [
        {"word": "refusal", "pos": "n.", "zh": "拒绝"},
    ],
}

CURATED_FAMILY_GLOSS_FIXES: Dict[tuple[str, str], str] = {
    ("allow", "allowance"): "津贴，限额",
}


def _sha256_short(payload: object) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def build_word_usage_pack() -> Dict[str, Any]:
    if not SOURCE_PATH.exists():
        raise FileNotFoundError(f"Missing V8.4b source truth: {SOURCE_PATH}")

    src = json.loads(SOURCE_PATH.read_text(encoding="utf-8"))
    lookup_entries = set()
    if LOOKUP_DICT_PATH.exists():
        lookup_entries = set(json.loads(LOOKUP_DICT_PATH.read_text(encoding="utf-8")).get("entries", {}).keys())

    raw_entries: List[Dict[str, Any]] = src.get("entries", [])
    seen = set()
    cleaned: List[Dict[str, Any]] = []
    for item in raw_entries:
        word = str(item.get("word") or "").strip().lower()
        if not word or word in seen:
            continue
        if lookup_entries and word not in lookup_entries:
            raise ValueError(f"Word '{word}' in v84_word_usage_source.json is missing from lookup_dict.json")
        seen.add(word)
        entry: Dict[str, Any] = {
            "word": word,
        }
        if item.get("cefr"):
            entry["cefr"] = item["cefr"]
        if item.get("syllables"):
            entry["syllables"] = item["syllables"]
        entry["grammarTags"] = [str(t).strip() for t in item.get("grammarTags", []) if str(t).strip()][:5]
        if not entry["grammarTags"]:
            raise ValueError(f"Word '{word}' has empty grammarTags")
        if item.get("forms"):
            entry["forms"] = [
                {"label": str(f["label"]).strip(), "value": str(f["value"]).strip()}
                for f in item["forms"][:4]
                if f.get("label") and f.get("value")
            ]
        if item.get("spellingNote"):
            entry["spellingNote"] = str(item["spellingNote"]).strip()
        if item.get("pitfall"):
            pf = item["pitfall"]
            entry["pitfall"] = {
                "wrong": str(pf["wrong"]).strip(),
                "right": str(pf["right"]).strip(),
                "noteZh": str(pf["noteZh"]).strip(),
            }
        raw_family = CURATED_FAMILY_REPLACEMENTS.get(word, item.get("family") or [])
        if raw_family:
            fam_cleaned: List[Dict[str, str]] = []
            for f in raw_family[:4]:
                fw = str(f.get("word") or "").strip().lower()
                fp = str(f.get("pos") or "").strip()
                fz = CURATED_FAMILY_GLOSS_FIXES.get((word, fw), str(f.get("zh") or "").strip())
                if not (fw and fp and fz):
                    continue
                if (word, fw) in FALSE_DERIVATIVE_PAIRS or (fw, word) in FALSE_DERIVATIVE_PAIRS:
                    continue
                if lookup_entries and fw not in lookup_entries:
                    continue
                fam_cleaned.append({"word": fw, "pos": fp, "zh": fz})
            if fam_cleaned:
                entry["family"] = fam_cleaned
        if item.get("collocations"):
            entry["collocations"] = [
                {"en": str(c["en"]).strip(), "zh": str(c["zh"]).strip()}
                for c in item["collocations"][:3]
                if c.get("en") and c.get("zh")
            ]
        if item.get("example"):
            ex = item["example"]
            entry["example"] = {
                "en": str(ex["en"]).strip(),
                "zh": str(ex["zh"]).strip(),
            }
        if item.get("source"):
            entry["source"] = item["source"]
        cleaned.append(entry)

    cleaned.sort(key=lambda e: e["word"])
    if not (250 <= len(cleaned) <= 400):
        raise ValueError(f"Expected 250~400 word usage entries, got {len(cleaned)}")

    payload_core = {
        "packId": "v8_word_usage_index",
        "totalWords": len(cleaned),
        "entries": cleaned,
        "source": src["source"],
    }
    version = _sha256_short(payload_core)
    payload = {
        "packId": "v8_word_usage_index",
        "version": version,
        "totalWords": len(cleaned),
        "entries": cleaned,
        "source": src["source"],
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    raw_text = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    raw_bytes = raw_text.encode("utf-8")
    if len(raw_bytes) > MAX_RAW_BYTES:
        raise ValueError(
            f"word_usage_index.json exceeded 60 KB cap: {len(raw_bytes)} bytes ({len(raw_bytes)/1024:.2f} KB)"
        )
    OUTPUT_PATH.write_bytes(raw_bytes)
    gz_bytes = len(gzip.compress(raw_bytes, compresslevel=9))
    return {
        "version": version,
        "totalWords": len(cleaned),
        "rawBytes": len(raw_bytes),
        "gzipBytes": gz_bytes,
    }


def main() -> None:
    stats = build_word_usage_pack()
    print(
        f"✅ Built v8/word_usage_index.json: {stats['totalWords']} words | "
        f"raw {stats['rawBytes']/1024:.2f} KB ({stats['rawBytes']} B) | "
        f"gzip {stats['gzipBytes']/1024:.2f} KB | version {stats['version']}"
    )


if __name__ == "__main__":
    main()
