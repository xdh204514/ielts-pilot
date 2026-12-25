#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Merge 100% self-generated offline learner dictionary (`web/public/packs/lookup_dict.json`)
and 180 zero-jargon `tutorGuide` breakdowns into `web/public/packs/v6/stage_1..6.json`.

Provenance & License Compliance:
  - Chinese definitions (`zh`) & usage notes (`note`): 100% `self_generated` (zero ECDICT translations copied)
  - UK IPA phonetics: `ipa-dict` en_UK.txt (MIT) + fallback phonetic metadata
  - Syllable & stress hints: `cmudict.dict` (BSD-2-Clause) + orthographic vowel-nucleus syllabifier
  - CEFR tags: `CEFR-J 1.5` + `Octanove C1/C2 1.0` (CC BY-SA 4.0)
  - Morphological inflection links (`exchange` metadata only): `ECDICT` (MIT)
"""

from __future__ import annotations

import csv
import json
import re
import sqlite3
from pathlib import Path
from typing import Any, Dict, List, Tuple

ROOT = Path(__file__).resolve().parents[3]
CACHE = ROOT / "scripts" / "resources" / "fetch" / "cache"
STAGING = ROOT / "scripts" / "resources" / "build" / "lookup_staging"
PACKS_DIR = ROOT / "web" / "public" / "packs"

EXCHANGE_LABELS = {
    "p": "过去式",
    "d": "过去分词",
    "i": "现在分词 / 动名词",
    "3": "第三人称单数",
    "r": "形容词/副词比较级",
    "t": "形容词/副词最高级",
    "s": "名词复数",
}


def load_uk_ipa_map() -> Dict[str, str]:
    """Load standard MIT ipa-dict en_UK.txt clean British IPA pronunciations."""
    ipa_map: Dict[str, str] = {}
    ipa_path = CACHE / "ipa_en_UK.txt"
    if not ipa_path.exists():
        return ipa_map
    for line in ipa_path.read_text(encoding="utf-8", errors="ignore").splitlines():
        if "\t" not in line:
            continue
        w_raw, p_raw = line.split("\t", 1)
        w = w_raw.strip().lower()
        first_p = p_raw.split(",")[0].strip()
        if w and first_p and w not in ipa_map:
            ipa_map[w] = first_p
    return ipa_map


def normalize_ipa(raw_ipa: str) -> str:
    """Normalize legacy Cyrillic/ASCII phonetic glyphs to clean standard British IPA."""
    s = raw_ipa.strip()
    if not s:
        return ""
    s = (
        s.replace("ә:", "ɜː")
        .replace("ə:", "ɜː")
        .replace("ɒ:", "ɔː")
        .replace("ɔ:", "ɔː")
        .replace("ɑ:", "ɑː")
        .replace("i:", "iː")
        .replace("u:", "uː")
        .replace("ә", "ə")
        .replace("є", "e")
        .replace(":", "ː")
        .replace("'", "ˈ")
    )
    return s


def infer_fallback_pos(word: str, zh: str) -> str:
    """Infer learner-friendly POS tag for entries lacking explicit POS metadata."""
    if "常见拼写错误" in zh or "错拼" in zh:
        return "错拼提示"
    if "后缀" in zh or "前缀" in zh:
        return "affix"
    if "缩写" in zh or (len(word) <= 3 and word.isalpha() and "字母" not in zh and "（" in zh and any(c.isupper() for c in zh)):
        return "abbr."
    if word in ("a", "an", "the"):
        return "art."
    first_clause = re.split(r"[；;（(]", zh)[0].strip()
    if first_clause.endswith("地") and not first_clause.endswith(("基地", "土地", "场地", "领地", "湿地", "盆地", "草地", "极地")):
        return "adv."
    if first_clause.endswith("的") or word.endswith(("-based", "-like", "-free", "-proof", "-friendly", "-oriented", "-driven", "-scale")):
        return "adj."
    if first_clause.startswith(("使", "把", "进行", "实施", "取消", "重新")):
        return "v."
    return "n."


def load_cmu_stress_map() -> Dict[str, List[int]]:
    """Return word -> list of stress digits per vowel nucleus (1=primary, 2=secondary, 0=unstressed)."""
    stress_map: Dict[str, List[int]] = {}
    cmu_path = CACHE / "cmudict.dict"
    if not cmu_path.exists():
        return stress_map
    for line in cmu_path.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = line.strip()
        if not line or line.startswith(";;;"):
            continue
        parts = line.split()
        raw_w = re.sub(r"\(\d+\)$", "", parts[0]).lower()
        if raw_w in stress_map:
            continue
        stresses = []
        for ph in parts[1:]:
            m = re.search(r"([012])$", ph)
            if m:
                stresses.append(int(m.group(1)))
        if stresses:
            stress_map[raw_w] = stresses
    return stress_map


def syllabify_with_stress(word: str, stresses: List[int] | None) -> str:
    """Split English word into readable orthographic syllables and uppercase primary stress."""
    if "-" in word or len(word) <= 4:
        return word
    # Orthographic vowel-group splitter for clean learner display
    chunks = re.findall(r"[^aeiouy]*[aeiouy]+(?:[^aeiouy](?![aeiouy]))*", word, flags=re.I)
    if not chunks or len(chunks) <= 1:
        return word
    # Merge trailing silent 'e'
    if len(chunks) >= 2 and chunks[-1].lower() == "e":
        chunks[-2] += chunks[-1]
        chunks.pop()
    if len(chunks) <= 1:
        return word
    if stresses and len(stresses) == len(chunks) and 1 in stresses:
        p_idx = stresses.index(1)
        chunks[p_idx] = chunks[p_idx].upper()
    return "·".join(chunks)


def main() -> None:
    # 1. Verify all 4 lexicon batches & all 3 slide tutor batches exist
    known: Dict[str, Dict[str, Any]] = json.loads(
        (STAGING / "known_base.json").read_text(encoding="utf-8")
    )

    todo_all: List[Dict[str, Any]] = []
    done_lex: Dict[str, Dict[str, str]] = {}
    for i in range(1, 5):
        t_path = STAGING / f"todo_lex_batch_{i}.json"
        d_path = STAGING / f"done_lex_batch_{i}.json"
        if not d_path.exists():
            raise FileNotFoundError(f"Missing {d_path}")
        t_list = json.loads(t_path.read_text(encoding="utf-8"))
        d_map = json.loads(d_path.read_text(encoding="utf-8"))
        todo_all.extend(t_list)
        done_lex.update(d_map)

    cmu_stress = load_cmu_stress_map()
    uk_ipa = load_uk_ipa_map()
    homograph_enrichment: Dict[str, Dict[str, str]] = json.loads(
        (STAGING / "homograph_enrichment.json").read_text(encoding="utf-8")
    )

    phantom_exclude = {
        "blankete",
        "octopuse",
        "plateaue",
        "affordances",
        "bioplastics",
        "bioswales",
    }

    entries: Dict[str, Dict[str, Any]] = {}
    for w, meta in known.items():
        w_low = w.lower().strip()
        if not w_low or not re.match(r"^[a-z]", w_low) or w_low in phantom_exclude:
            continue
        syl = meta.get("s") or syllabify_with_stress(w_low, cmu_stress.get(w_low))
        zh_val = str(meta.get("zh") or "").strip()
        row: Dict[str, Any] = {"zh": zh_val}
        raw_p = str(meta.get("p") or "")
        clean_p = uk_ipa.get(w_low) if ("ә" in raw_p or ":" in raw_p or not raw_p) else raw_p
        clean_p = normalize_ipa(clean_p or raw_p)
        if clean_p:
            row["p"] = clean_p
        if syl and syl != w_low:
            row["s"] = syl
        pos_val = str(meta.get("pos") or "").strip() or infer_fallback_pos(w_low, zh_val)
        row["pos"] = pos_val
        if meta.get("cefr"):
            row["cefr"] = meta["cefr"]
        if meta.get("note"):
            row["note"] = meta["note"]
        entries[w_low] = row

    for item in todo_all:
        w = item["word"].lower().strip()
        if not w or not re.match(r"^[a-z]", w) or w in phantom_exclude:
            continue
        authored = done_lex.get(w)
        if not authored or not str(authored.get("zh", "")).strip():
            raise ValueError(f"Missing authored definition for {w!r}")
        zh = str(authored["zh"]).strip()
        note = str(authored.get("note") or "").strip()
        syl = syllabify_with_stress(w, cmu_stress.get(w))
        row = {"zh": zh}
        raw_p = str(item.get("ipa") or "")
        clean_p = uk_ipa.get(w) if ("ә" in raw_p or ":" in raw_p or not raw_p) else raw_p
        clean_p = normalize_ipa(clean_p or raw_p)
        if clean_p:
            row["p"] = clean_p
        if syl and syl != w:
            row["s"] = syl
        pos_val = str(item.get("pos") or "").strip() or infer_fallback_pos(w, zh)
        row["pos"] = pos_val
        if item.get("cefr"):
            row["cefr"] = item["cefr"]
        if note:
            row["note"] = note
        entries[w] = row

    # Apply multi-POS homograph enrichments and missing singular lemmas
    for hw, patch in homograph_enrichment.items():
        base = entries.get(hw, {})
        syl = base.get("s") or syllabify_with_stress(hw, cmu_stress.get(hw))
        p_val = patch.get("p") or base.get("p") or normalize_ipa(uk_ipa.get(hw, ""))
        merged: Dict[str, Any] = {"zh": patch["zh"], "pos": patch["pos"]}
        if p_val:
            merged["p"] = p_val
        if syl and syl != hw:
            merged["s"] = syl
        if patch.get("cefr") or base.get("cefr"):
            merged["cefr"] = patch.get("cefr") or base.get("cefr")
        if patch.get("note") or base.get("note"):
            merged["note"] = patch.get("note") or base.get("note")
        entries[hw] = merged

    # 2. Build morphological inflection table pointing to our clean `entries`
    inflections: Dict[str, Tuple[str, str]] = {}
    conn = sqlite3.connect(str(CACHE / "stardict.db"))
    cur = conn.cursor()
    for head in list(entries.keys()):
        r = cur.execute(
            "SELECT exchange FROM stardict WHERE word = ? COLLATE NOCASE LIMIT 1", (head,)
        ).fetchone()
        if not r or not r[0]:
            continue
        tag_map: Dict[str, List[str]] = {}
        for seg in str(r[0]).split("/"):
            if ":" not in seg:
                continue
            k, val = seg.split(":", 1)
            val_low = val.strip().lower()
            if k in EXCHANGE_LABELS and val_low and val_low != head and val_low not in entries:
                lbl = EXCHANGE_LABELS[k]
                arr = tag_map.setdefault(val_low, [])
                if lbl not in arr:
                    arr.append(lbl)
        for inf_word, lbls in tag_map.items():
            if re.fullmatch(r"[a-z][a-z'-]{1,28}", inf_word):
                inflections[inf_word] = (head, " / ".join(lbls[:2]))

    # Explicit inflection links for irregular/domain plurals & participles
    extra_inflections = {
        "blanketed": ("blanket", "过去式 / 过去分词"),
        "blanketing": ("blanket", "现在分词 / 动名词"),
        "octopuses": ("octopus", "名词复数"),
        "plateaued": ("plateau", "过去式 / 过去分词"),
        "plateaus": ("plateau", "第三人称单数 / 名词复数"),
        "affordances": ("affordance", "名词复数"),
        "bioplastics": ("bioplastic", "名词复数"),
        "bioswales": ("bioswale", "名词复数"),
    }
    for inf_w, target_pair in extra_inflections.items():
        if target_pair[0] in entries and inf_w not in entries:
            inflections[inf_w] = target_pair

    dict_pack = {
        "version": "7.2.0",
        "source": {
            "origin": "self_generated",
            "license": "CC-BY-SA-4.0",
        },
        "entries": dict(sorted(entries.items())),
        "inflections": {k: list(v) for k, v in sorted(inflections.items())},
    }

    dict_json = json.dumps(dict_pack, ensure_ascii=False, separators=(",", ":"))

    out_dict_path = PACKS_DIR / "lookup_dict.json"
    out_dict_path.write_text(dict_json, encoding="utf-8")
    print(
        f"[OK] Wrote {out_dict_path.relative_to(ROOT)}: "
        f"{len(entries)} headwords, {len(inflections)} inflections, "
        f"{len(dict_json.encode('utf-8')) / 1024:.1f} KB raw"
    )

    # 3. Merge all 180 Slide `tutorGuide` entries into stage_1..6.json
    tutor_map: Dict[str, Dict[str, Any]] = {}
    for pair in ("s1_2", "s3_4", "s5_6"):
        p = STAGING / f"done_slides_{pair}.json"
        if not p.exists():
            raise FileNotFoundError(f"Missing {p}")
        tutor_map.update(json.loads(p.read_text(encoding="utf-8")))

    if len(tutor_map) != 180:
        raise ValueError(f"Expected 180 tutorGuide entries, got {len(tutor_map)}")

    injected = 0
    for sn in range(1, 7):
        sp_path = PACKS_DIR / "v6" / f"stage_{sn}.json"
        sp = json.loads(sp_path.read_text(encoding="utf-8"))
        for les in sp["lessons"]:
            lid = les["lessonId"]
            for sl in les["slides"]:
                key = f"{lid}::{sl['slideId']}"
                tg = tutor_map.get(key)
                if not tg:
                    raise ValueError(f"Missing tutorGuide for {key}")
                # Basic schema assertions
                assert isinstance(tg.get("plainAnalogy"), str) and len(tg["plainAnalogy"]) >= 30, key
                assert isinstance(tg.get("stepByStep"), list) and len(tg["stepByStep"]) >= 2, key
                assert isinstance(tg.get("commonQuestions"), list) and len(tg["commonQuestions"]) >= 2, key
                sl["tutorGuide"] = tg
                injected += 1
        out_txt = json.dumps(sp, ensure_ascii=False, indent=2)
        sp_path.write_text(out_txt + "\n", encoding="utf-8")

    print(f"[OK] Injected {injected}/180 bespoke tutorGuide objects across stage_1..6.json!")


if __name__ == "__main__":
    main()
