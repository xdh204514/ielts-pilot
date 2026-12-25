#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Shared helpers for the V7.x automatic quality system (handoff doc §9).

The quality system has four layers:
  9.1  independent multi-agent review       -> rubrics/*.md, run by workflow_agents.py
  9.2  student simulation tests             -> simulation/*.md, run by workflow_agents.py
  9.3  objective metrics (no agent judgement)-> objective_metrics.py
  9.5  no-regression gate                   -> gate.py

Everything here is deterministic and offline. Raw third-party downloads live in
scripts/resources/fetch/cache/ (git-ignored); only derived scores and review logs are committed.
"""

from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Tuple

ROOT = Path(__file__).resolve().parents[3]
PACKS_DIR = ROOT / "web" / "public" / "packs"
V6_DIR = PACKS_DIR / "v6"
RES_DIR = ROOT / "scripts" / "resources"
QUALITY_DIR = RES_DIR / "quality"
REVIEW_DIR = RES_DIR / "review"
CACHE_DIR = RES_DIR / "fetch" / "cache"
CONFIG_PATH = QUALITY_DIR / "config.json"

STAGE_IDS = [f"stage_{i}" for i in range(1, 7)]


def load_json(p: Path) -> Any:
    return json.loads(p.read_text(encoding="utf-8"))


def dump_json(p: Path, data: Any) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def load_config() -> Dict[str, Any]:
    return load_json(CONFIG_PATH)


def sha256_text(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def rubric_fingerprint() -> str:
    """Hash of every rubric / simulation prompt + config, so the gate only compares like with like."""
    h = hashlib.sha256()
    for sub in ("rubrics", "simulation"):
        for p in sorted((QUALITY_DIR / sub).glob("*.md")):
            h.update(p.name.encode())
            h.update(p.read_bytes())
    cfg = load_config()
    h.update(json.dumps({k: cfg[k] for k in ("models", "batching")}, sort_keys=True).encode())
    return h.hexdigest()[:16]


# ---------------------------------------------------------------------------
# Text helpers
# ---------------------------------------------------------------------------

WORD_RE = re.compile(r"[A-Za-z]+(?:['’-][A-Za-z]+)*")
SENT_SPLIT_RE = re.compile(r"(?<=[.!?])\s+(?=[A-Z\"“(])")


def en_words(text: str) -> List[str]:
    return WORD_RE.findall(text or "")


def count_en_words(text: str) -> int:
    return len(re.findall(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*", text or ""))


def split_sentences(text: str) -> List[str]:
    t = re.sub(r"\s+", " ", (text or "").strip())
    if not t:
        return []
    return [s for s in SENT_SPLIT_RE.split(t) if s.strip()]


def has_cjk(s: str) -> bool:
    return bool(re.search(r"[\u4e00-\u9fff]", s or ""))


def strip_cjk_parens(s: str) -> str:
    """Remove trailing Chinese glosses like 'Title（中文）' so only English is linted."""
    s = re.sub(r"[（(][^）)]*[\u4e00-\u9fff][^）)]*[）)]", "", s or "")
    return s.strip()


def normalize_for_compare(s: str) -> str:
    s = (s or "").lower().replace("’", "'")
    s = re.sub(r"[^a-z0-9\u4e00-\u9fff' ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def _compare_units(norm: str) -> set:
    """Extract English word tokens + CJK character bigrams (and single CJK chars for short strings)."""
    tokens = set(re.findall(r"[a-z0-9']+", norm))
    cjk = "".join(re.findall(r"[\u4e00-\u9fff]+", norm))
    if len(cjk) >= 2:
        for i in range(len(cjk) - 1):
            tokens.add(cjk[i : i + 2])
    elif cjk:
        tokens.add(cjk)
    return tokens


def token_jaccard(a: str, b: str) -> float:
    ta, tb = _compare_units(normalize_for_compare(a)), _compare_units(normalize_for_compare(b))
    if not ta or not tb:
        return 0.0
    return len(ta & tb) / len(ta | tb)


def evidence_agree(a: str, b: str) -> bool:
    """Two solvers' evidence quotes 'agree' if one contains the other, overlap coeff >= 0.6, or Jaccard >= 0.45."""
    na, nb = normalize_for_compare(a), normalize_for_compare(b)
    if not na or not nb:
        return False
    compact_a, compact_b = na.replace(" ", ""), nb.replace(" ", "")
    if compact_a in compact_b or compact_b in compact_a:
        return True
    ta, tb = _compare_units(na), _compare_units(nb)
    if not ta or not tb:
        return False
    inter = len(ta & tb)
    if inter / min(len(ta), len(tb)) >= 0.60:
        return True
    return (inter / len(ta | tb)) >= 0.45
