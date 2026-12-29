#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Deterministic Offline Builder for IELTS Pilot V8.4c `web/public/packs/v8/general_chunks.json`.

Reads ONLY git-tracked `scripts/resources/build/v84_general_chunks_source.json` (100% offline,
0 LLM tokens, deterministic SHA-256 version) and writes `web/public/packs/v8/general_chunks.json`.
"""

from __future__ import annotations

import gzip
import hashlib
import json
from pathlib import Path
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parent.parent
SOURCE_PATH = ROOT / "scripts" / "resources" / "build" / "v84_general_chunks_source.json"
OUTPUT_PATH = ROOT / "web" / "public" / "packs" / "v8" / "general_chunks.json"

VALID_GROUP_IDS = {
    "gchunk_phrasal_verbs",
    "gchunk_core_verbs",
    "gchunk_verb_patterns",
    "gchunk_workplace_daily",
}
VALID_LEVELS = {"A2", "B1", "B2"}
CANON_EXAM_TAGS = ("ielts", "cet4", "cet6")
VALID_EXAM_TAGS = set(CANON_EXAM_TAGS)


def _sha256_short(payload: object) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def build_general_chunks_pack() -> Dict[str, Any]:
    if not SOURCE_PATH.exists():
        raise FileNotFoundError(f"Missing V8.4c general chunks source truth: {SOURCE_PATH}")

    src = json.loads(SOURCE_PATH.read_text(encoding="utf-8"))
    groups: List[Dict[str, Any]] = src.get("groups", [])
    raw_items: List[Dict[str, Any]] = src.get("items", [])

    if len(groups) != 4 or {g.get("groupId") for g in groups} != VALID_GROUP_IDS:
        raise ValueError(f"Expected exactly 4 valid general_chunks groups, got {[g.get('groupId') for g in groups]}")

    seen_ids = set()
    seen_phrases = set()
    cleaned_items: List[Dict[str, Any]] = []

    for it in raw_items:
        cid = str(it.get("chunkId") or "").strip()
        gid = str(it.get("groupId") or "").strip()
        phrase = str(it.get("phrase") or "").strip()
        zh = str(it.get("zh") or "").strip()
        level = str(it.get("level") or "").strip()
        pattern_note = str(it.get("patternNote") or "").strip()
        example_en = str(it.get("exampleEn") or "").strip()
        cloze = str(it.get("clozeSentence") or "").strip()
        example_zh = str(it.get("exampleZh") or "").strip()
        raw_exam_tags = it.get("examTags")
        source = it.get("source")

        if not cid or cid in seen_ids:
            raise ValueError(f"Invalid or duplicate chunkId: {cid!r}")
        if gid not in VALID_GROUP_IDS:
            raise ValueError(f"Invalid groupId for {cid}: {gid!r}")
        if level not in VALID_LEVELS:
            raise ValueError(f"Invalid level for {cid}: {level!r}")
        if (
            not isinstance(raw_exam_tags, list)
            or not raw_exam_tags
            or not set(raw_exam_tags).issubset(VALID_EXAM_TAGS)
        ):
            raise ValueError(f"Invalid examTags on chunk {cid}: {raw_exam_tags!r}")
        exam_tags = [t for t in CANON_EXAM_TAGS if t in raw_exam_tags]
        norm_phrase = phrase.lower()
        if not phrase or norm_phrase in seen_phrases:
            raise ValueError(f"Invalid or duplicate phrase for {cid}: {phrase!r}")
        if not (zh and pattern_note and example_en and cloze and example_zh):
            raise ValueError(f"Incomplete fields on chunk {cid}")
        if "________" not in cloze:
            raise ValueError(f"clozeSentence missing ________ on chunk {cid}: {cloze!r}")
        if not isinstance(source, dict) or not source.get("origin") or not source.get("license"):
            raise ValueError(f"Missing provenance source on chunk {cid}")

        seen_ids.add(cid)
        seen_phrases.add(norm_phrase)
        cleaned_items.append(
            {
                "chunkId": cid,
                "groupId": gid,
                "phrase": phrase,
                "zh": zh,
                "level": level,
                "patternNote": pattern_note,
                "exampleEn": example_en,
                "clozeSentence": cloze,
                "exampleZh": example_zh,
                "examTags": exam_tags,
                "source": source,
            }
        )

    if not (120 <= len(cleaned_items) <= 150):
        raise ValueError(f"Expected 120~150 general chunks, got {len(cleaned_items)}")

    payload_core = {
        "packId": "v8_general_chunks",
        "totalGroups": len(groups),
        "totalItems": len(cleaned_items),
        "groups": groups,
        "items": cleaned_items,
        "source": src["source"],
    }
    version = _sha256_short(payload_core)
    payload = {
        "packId": "v8_general_chunks",
        "version": version,
        "totalGroups": len(groups),
        "totalItems": len(cleaned_items),
        "groups": groups,
        "items": cleaned_items,
        "source": src["source"],
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    raw_bytes = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    OUTPUT_PATH.write_bytes(raw_bytes)
    gz_bytes = len(gzip.compress(raw_bytes, compresslevel=9))
    return {
        "version": version,
        "totalGroups": len(groups),
        "totalItems": len(cleaned_items),
        "rawBytes": len(raw_bytes),
        "gzipBytes": gz_bytes,
    }


def main() -> None:
    stats = build_general_chunks_pack()
    print(
        f"✅ Built v8/general_chunks.json: {stats['totalItems']} chunks ({stats['totalGroups']} groups) | "
        f"raw {stats['rawBytes']/1024:.1f} KB | gzip {stats['gzipBytes']/1024:.1f} KB | version {stats['version']}"
    )


if __name__ == "__main__":
    main()
