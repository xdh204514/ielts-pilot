#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fetch CC0 human multi-accent English clips from Mozilla Common Voice 17.0
(`fixie-ai/common_voice_17_0`, CC0-1.0) via HuggingFace datasets-server API
into git-ignored `scripts/resources/fetch/cache/common_voice/`.

Used for:
  - Stage 4 second-half real multi-accent keyword dictation (Australian, Indian, British, Canadian/Scottish)
  - Stage 1 minimal-pair single-word human coverage check (§8)
"""

from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parents[3]
OUT_DIR = ROOT / "scripts" / "resources" / "fetch" / "cache" / "common_voice"
CLIPS_DIR = OUT_DIR / "clips"

TARGET_ACCENTS = {
    "australia": ["Australian English"],
    "india": ["India and South Asia"],
    "uk": ["England English", "Scottish English", "Welsh English", "Irish English"],
    "canada_nz": ["Canadian English", "New Zealand English"],
}


def fetch_json(url: str) -> Dict[str, Any]:
    req = urllib.request.Request(url, headers={"User-Agent": "IELTS-Pilot-V7-Builder/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def classify_accent(raw: str) -> str | None:
    s = (raw or "").strip()
    if not s:
        return None
    for bucket, patterns in TARGET_ACCENTS.items():
        if any(p.lower() in s.lower() for p in patterns):
            return bucket
    return None


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    CLIPS_DIR.mkdir(parents=True, exist_ok=True)

    buckets: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    single_word_clips: List[Dict[str, Any]] = []
    max_per_bucket = 16

    # Scan offsets in validated split (100 rows/request)
    for offset in range(0, 6000, 100):
        if all(len(buckets[b]) >= max_per_bucket for b in TARGET_ACCENTS):
            break
        url = (
            "https://datasets-server.huggingface.co/rows"
            f"?dataset=fixie-ai/common_voice_17_0&config=en&split=validated&offset={offset}&length=100"
        )
        try:
            data = fetch_json(url)
        except Exception as exc:
            print(f"[cv] WARN offset={offset}: {exc}")
            time.sleep(1.0)
            continue

        for item in data.get("rows", []):
            row = item.get("row", {})
            sent = (row.get("sentence") or "").strip()
            accent_raw = (row.get("accent") or "").strip()
            up = int(row.get("up_votes") or 0)
            down = int(row.get("down_votes") or 0)
            audio_list = row.get("audio") or []
            if not audio_list or not audio_list[0].get("src"):
                continue
            if up < 2 or down > 0:
                continue

            words = re.findall(r"[A-Za-z']+", sent)
            if len(words) == 1 and len(single_word_clips) < 50:
                single_word_clips.append({
                    "word": words[0].lower(),
                    "accent": accent_raw,
                    "path": row.get("path", ""),
                    "audioSrc": audio_list[0]["src"],
                })

            b = classify_accent(accent_raw)
            if not b or len(buckets[b]) >= max_per_bucket:
                continue
            if not (6 <= len(words) <= 16):
                continue
            if not re.match(r"^[A-Z][A-Za-z0-9 ,'.?-]+[.!?]$", sent):
                continue
            if '"' in sent or ";" in sent:
                continue

            clip_id = Path(row.get("path") or f"cv_{offset}_{len(buckets[b])}.mp3").stem
            dst = CLIPS_DIR / f"{b}_{clip_id}.wav"
            src_url = audio_list[0]["src"]
            if not dst.exists() or dst.stat().st_size < 1000:
                try:
                    req = urllib.request.Request(src_url, headers={"User-Agent": "IELTS-Pilot-V7-Builder/1.0"})
                    with urllib.request.urlopen(req, timeout=30) as r, open(dst, "wb") as out:
                        out.write(r.read())
                except Exception as exc:
                    print(f"[cv] WARN audio download {clip_id}: {exc}")
                    continue

            buckets[b].append({
                "clipId": clip_id,
                "bucket": b,
                "accent": accent_raw,
                "gender": row.get("gender") or "",
                "sentence": sent,
                "wordCount": len(words),
                "upVotes": up,
                "localAudio": str(dst.relative_to(ROOT)),
                "source": {
                    "origin": "common_voice_17",
                    "id": clip_id,
                    "url": "https://commonvoice.mozilla.org/en/datasets",
                    "license": "CC0-1.0",
                    "attribution": "Mozilla Common Voice 17.0 (CC0-1.0)",
                    "audioType": "human",
                },
            })

    summary = {
        "counts": {k: len(v) for k, v in buckets.items()},
        "singleWordObservedInScan": len(single_word_clips),
        "singleWordsSample": [x["word"] for x in single_word_clips[:20]],
        "buckets": dict(buckets),
    }
    (OUT_DIR / "accent_clips_index.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print("[cv] Done:", summary["counts"], "| single-word clips seen:", len(single_word_clips))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
