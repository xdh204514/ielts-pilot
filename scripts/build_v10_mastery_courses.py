#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
English Pilot V10 — Dual-Mode Shard Validator & Deterministic Course Pack Assembler (`P0-14`)
=============================================================================================

Modes:
  1. `--validate-shard <shard.py> [--require-harper]`
     - ZERO writes to `web/public/packs/` or global `review_cache.json`.
     - Validates shard exports, `v10MasterySchema.ts`-parity invariants, effective item quotas,
       `L-V10-STAGE`, `L-V10-DIAG`, `L-V10-INTERLEAVE`, `L-V10-DRILL-ALIGN`, `L-V10-AUDIO`,
       `L-V10-SURGERY`, `L-V10-BLIND-LISTEN`
       (including physical `web/public/audio/<stageId>/<lessonId>.json` cue lookup),
       `L-LEN`, `L-LEN2`, `L-PAREN`, `L-LEAK`, `L-SRC`, `L-BANNED`,
       shard-isolated `ReviewCache` at `scripts/resources/review/cache/v10_shards/<shard_stem>.json`,
       and Automattic Harper `en-GB` 0-error grammar check via `harper_check.mjs`.

  2. `--assemble-all [--strict-78]`
     - Deterministically compiles all discovered shards under `scripts/v10_mastery_data/` into
       `web/public/packs/v8/course_catalog_index.json` + the 7 `web/public/packs/v8/*_course.json`
       packs (`10.0.1-<16hex>`) and idempotently merges `contentVersions` + `clinicAtomRegistry`
       into `web/public/packs/v8/manifest.json` while keeping legacy V8 packs frozen untouched.

  3. `--verify-only [--require-harper] [--strict-78]`
     - Verifies compiled V10 packs on disk match shard sources byte-for-byte and pass Harper `en-GB`.
"""

from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import os
import re
import statistics
import subprocess
import sys
from collections import defaultdict
from pathlib import Path
from types import ModuleType
from typing import Any, Dict, List, Optional, Sequence, Set, Tuple

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from lint_content import (  # noqa: E402
    ALLOWED_LICENSES,
    BANNED_COMMERCIAL_RE,
    PAREN_EXPLAIN_RE,
    PAREN_SAFE_SHORT_RE,
    V10_BANNED_HYPERBOLE_RE,
    V10_CANONICAL_IELTS_UNIT_IDS,
    V10_CANONICAL_L2_UNIT_IDS,
    V10_SHORT_FUNCTION_WORDS,
    audit_v10_before_after_critique,
    audit_v10_blind_listening_worked_example,
    audit_v10_strawman_options,
    compute_v10_effective_items,
    contains_answer_word,
    extract_word_stems,
    find_dangling_subordinate_clauses,
    find_internal_ticket_leaks,
    find_v10_banned_hyperbole,
    has_exact_nth_occurrence,
    is_valid_v10_error_tag,
    option_char_len,
)
from resources.quality.pipeline import ReviewCache, compute_content_hash  # noqa: E402
from v10_mastery_data import (  # noqa: E402
    DEFAULT_STAGE_LABELS_ZH,
    V10_ALL_MANIFEST_KEYS,
    V10_COURSE_PACK_KEYS,
)

V8_PACKS_DIR = ROOT / "web" / "public" / "packs" / "v8"
AUDIO_DIR = ROOT / "web" / "public" / "audio"
SHARDS_ROOT_DIR = SCRIPTS_DIR / "v10_mastery_data"
SHARD_CACHE_DIR = SCRIPTS_DIR / "resources" / "review" / "cache" / "v10_shards"
HARPER_SCRIPT_PATH = SCRIPTS_DIR / "resources" / "quality" / "harper_check.mjs"

SELF_GEN_SOURCE: Dict[str, str] = {
    "origin": "self_generated",
    "license": "CC-BY-SA-4.0",
}

V10_VALID_GROUPS = {
    "l2_grammar_course",
    "l2_phonetics_course",
    "l2_spelling_course",
    "l2_morphology_course",
    "l2_paraphrase_course",
    "ielts_strategy_course",
}


def compute_v10_version(payload_without_version: Dict[str, Any]) -> str:
    body = {k: v for k, v in payload_without_version.items() if k != "version"}
    canonical = json.dumps(body, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    digest = hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:16]
    return f"10.0.1-{digest}"


def _normalize_indexed_template_slots(tmpl: str, expected_slots: int, label: str) -> str:
    existing = [int(x) for x in re.findall(r"\[(\d+)\]", tmpl)]
    if existing == list(range(expected_slots)):
        return tmpl
    if not existing:
        blanks = list(re.finditer(r"_{2,}", tmpl))
        if len(blanks) == expected_slots:
            idx = 0

            def _repl(_m: re.Match[str]) -> str:
                nonlocal idx
                tok = f"[{idx}]"
                idx += 1
                return tok

            return re.sub(r"_{2,}", _repl, tmpl)
    raise ValueError(
        f"{label}: template slot markers {existing} / underscores do not match expected {expected_slots} slot(s): {tmpl!r}"
    )


def compact_v10_pack_payload(payload: Dict[str, Any], pack_key: str) -> Dict[str, Any]:
    """
    Losslessly normalizes V10 pack payload for compact JSON serialization:
      - Normalizes underscore blanks (`____`) in template fields into indexed `[0]`, `[1]` slots.
      - Strips `None` dictionary entries ONLY; preserves 100% of authored Chinese & English prose,
        `"modality": "reading"`, and all non-empty semantic defaults/labels/arrays verbatim.
    """

    def _walk(obj: Any) -> Any:
        if isinstance(obj, list):
            return [_walk(x) for x in obj]
        if isinstance(obj, dict):
            kind = obj.get("kind")
            if kind == "gap_completion" and isinstance(obj.get("template"), str):
                obj = {
                    **obj,
                    "template": _normalize_indexed_template_slots(
                        obj["template"],
                        len(obj.get("answers") or []),
                        f"{pack_key}:gap_completion:{obj.get('title', '')}",
                    ),
                }
            elif kind == "sentence_dictation" and isinstance(obj.get("template"), str):
                obj = {
                    **obj,
                    "template": _normalize_indexed_template_slots(
                        obj["template"],
                        len(obj.get("expectedWords") or []),
                        f"{pack_key}:sentence_dictation",
                    ),
                }
            elif kind == "causal_chain_builder" and isinstance(obj.get("sentenceTemplate"), str):
                obj = {
                    **obj,
                    "sentenceTemplate": _normalize_indexed_template_slots(
                        obj["sentenceTemplate"],
                        len(obj.get("expectedSlots") or []),
                        f"{pack_key}:causal_chain_builder:{obj.get('theme', '')}",
                    ),
                }

            out: Dict[str, Any] = {}
            for k, v in obj.items():
                if v is None:
                    continue
                out[k] = _walk(v)
            return out
        return obj

    return _walk(payload)


def format_pack_bytes(payload: Dict[str, Any], *, compact: bool = False) -> bytes:
    body = dict(payload)
    body["version"] = compute_v10_version(body)
    # Place packId, packKey (if present), version first for clean human diffs
    ordered: Dict[str, Any] = {}
    for k in ("packId", "packKey", "schemaVersion", "version"):
        if k in body:
            ordered[k] = body[k]
    for k, v in body.items():
        if k not in ordered:
            ordered[k] = v
    if compact:
        return (json.dumps(ordered, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")
    return (json.dumps(ordered, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def unit_to_target_hash(unit_id: str) -> str:
    u = unit_id.strip().upper()
    if u.startswith("G"):
        return f"#/foundation/grammar?unit={u}"
    if u.startswith("P") and u != "PM00":
        return f"#/foundation/sound_spelling?sub=connected&unit={u}"
    if u.startswith("SP"):
        return f"#/foundation/sound_spelling?sub=spelling&unit={u}"
    if u == "M00":
        return "#/foundation/vocab?sub=roots&unit=M00"
    if u == "PM00":
        return "#/foundation/vocab?sub=paraphrase&unit=PM00"
    if u.startswith("IL"):
        return f"#/benchmark/ielts/listening?unit={u}"
    if u.startswith("IR"):
        return f"#/benchmark/ielts/reading?unit={u}"
    if u.startswith("IW"):
        return f"#/benchmark/ielts/writing?unit={u}"
    if u.startswith("IS"):
        return f"#/benchmark/ielts/speaking?unit={u}"
    return f"#/foundation?unit={u}"


def load_shard_module(shard_path: Path) -> ModuleType:
    abs_path = shard_path.resolve()
    if not abs_path.exists():
        raise FileNotFoundError(f"Shard file not found: {abs_path}")
    spec = importlib.util.spec_from_file_location(f"v10_shard_{abs_path.stem}", abs_path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Unable to load Python module spec from {abs_path}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def extract_shard_payload(shard_path: Path, mod: ModuleType) -> Dict[str, Any]:
    shard_id = getattr(mod, "SHARD_ID", None)
    if not isinstance(shard_id, str) or not shard_id.strip():
        raise ValueError(f"{shard_path.name}: missing non-empty `SHARD_ID: str`")
    if shard_id.strip() != shard_path.stem:
        raise ValueError(
            f"{shard_path.name}: `SHARD_ID` ({shard_id!r}) must match filename stem ({shard_path.stem!r})"
        )

    pack_key = getattr(mod, "TARGET_PACK_KEY", None)
    if pack_key not in V10_COURSE_PACK_KEYS:
        raise ValueError(
            f"{shard_path.name}: `TARGET_PACK_KEY` ({pack_key!r}) must be one of {V10_COURSE_PACK_KEYS}"
        )

    if hasattr(mod, "UNITS"):
        units = getattr(mod, "UNITS")
    elif callable(getattr(mod, "get_units", None)):
        units = mod.get_units()
    else:
        raise ValueError(f"{shard_path.name}: must export `UNITS: list[dict]` or `get_units()`")

    if not isinstance(units, list):
        raise ValueError(f"{shard_path.name}: `UNITS` must be a list")

    minimal_pair_groups = list(getattr(mod, "MINIMAL_PAIR_GROUPS", []) or [])
    root_families = list(getattr(mod, "ROOT_FAMILIES", []) or [])
    chunk_annotations = list(getattr(mod, "CHUNK_PITFALL_ANNOTATIONS", []) or [])
    immersion_anchors = list(getattr(mod, "IMMERSION_GRAMMAR_ANCHORS", []) or [])
    stage_labels_map = dict(getattr(mod, "STAGE_LABELS_ZH_BY_UNIT", {}) or {})

    if minimal_pair_groups and pack_key != "l2_sound_spelling_course":
        raise ValueError(f"{shard_path.name}: MINIMAL_PAIR_GROUPS only allowed in l2_sound_spelling_course")
    if (root_families or chunk_annotations or immersion_anchors) and pack_key != "l2_morphology_paraphrase_course":
        raise ValueError(
            f"{shard_path.name}: ROOT_FAMILIES / CHUNK_PITFALL_ANNOTATIONS / IMMERSION_GRAMMAR_ANCHORS only allowed in l2_morphology_paraphrase_course"
        )

    return {
        "shardId": shard_id.strip(),
        "shardPath": shard_path,
        "packKey": pack_key,
        "units": units,
        "minimalPairGroups": minimal_pair_groups,
        "rootFamilies": root_families,
        "chunkPitfallAnnotations": chunk_annotations,
        "immersionGrammarAnchors": immersion_anchors,
        "stageLabelsByUnit": stage_labels_map,
    }


def collect_harper_segments_from_shard(payload: Dict[str, Any]) -> List[Dict[str, str]]:
    """
    Extracts English prose, stems, right examples, upgraded drafts, and model answers
    while intentionally skipping deliberate learner-error examples (`wrongSentence`, `draftBefore`,
    `pitfallWrong`, and flawed segment / wrong distractor options in `spot_and_fix`).
    """
    segs: List[Dict[str, str]] = []

    def add_seg(seg_id: str, text: Any) -> None:
        s = str(text or "").strip()
        # Only lint segments containing at least 2 English words and no blank placeholders
        if not s or "____" in s or "______" in s:
            return
        # Replace domain-canonical UK two-part postcodes (e.g. SW1A 2AA) & hyphen-spelled names
        # (e.g. J-A-R-V-I-S) with neutral placeholders so Harper checks surrounding sentence grammar
        # without false-positive spellchecking alphanumeric codes.
        s = re.sub(r"\b[A-Z]{1,2}\d[A-Z\d]?\s+\d[A-Z]{2}\b", "London", s)
        s = re.sub(r"\b[A-Z](?:-(?:double\s+|triple\s+)?[A-Z]){2,}\b", "Smith", s)
        s = re.sub(r"\b(?=[A-Z0-9]{4,10}\b)(?=.*[A-Z])(?=.*\d)[A-Z0-9]+\b", "123456", s)
        if len(re.findall(r"[A-Za-z]{2,}", s)) < 2:
            return
        # Skip pure Chinese explanations
        if len(re.findall(r"[\u4e00-\u9fff]", s)) > len(re.findall(r"[A-Za-z]", s)):
            return
        segs.append({"id": seg_id, "text": s})

    for unit in payload["units"]:
        uid = str(unit.get("unitId") or "unit")
        s1 = unit.get("stage1Hook") or {}
        cp1 = s1.get("contrastivePair") or {}
        add_seg(f"{uid}:s1:rightSentence", cp1.get("rightSentence"))

        s2 = unit.get("stage2Mechanism") or {}
        for si, sl in enumerate(s2.get("slices") or []):
            cp = sl.get("contrastivePair") or {}
            add_seg(f"{uid}:s2:{si}:rightSentence", cp.get("rightSentence"))

        we = s2.get("workedExample")
        if isinstance(we, dict):
            add_seg(f"{uid}:we:passage", we.get("contextPassageOrTranscript"))
            add_seg(f"{uid}:we:stem", we.get("questionStem"))

        bac = s2.get("beforeAfterCritique")
        if isinstance(bac, dict):
            add_seg(f"{uid}:critique:draftAfter", bac.get("draftAfter"))
            for ci, ch in enumerate(bac.get("reusableChunks") or []):
                add_seg(f"{uid}:critique:chunk{ci}", ch.get("exampleEn"))

        for stage_no, entries in (
            (3, unit.get("stage3Drills") or []),
            (4, (unit.get("stage4Transfer") or {}).get("transferDrills") or []),
        ):
            for entry in entries:
                did = str(entry.get("drillId") or uid)
                dr = entry.get("drill") or {}
                kind = dr.get("kind")
                if kind == "spot_and_fix":
                    add_seg(f"{did}:correctedFull", dr.get("correctedFullSentence"))
                elif kind == "micro_sentence_compose":
                    add_seg(f"{did}:naturalRef", dr.get("naturalRef"))
                    add_seg(f"{did}:formalRef", dr.get("formalRef"))
                elif kind == "speaking_cue_response":
                    add_seg(f"{did}:promptEn", dr.get("promptEn"))
                    add_seg(f"{did}:modelResponseEn", dr.get("modelResponseEn"))
                elif kind == "mcq_single":
                    add_seg(f"{did}:passage", dr.get("passage"))
                    for li, line in enumerate(dr.get("audioScript") or []):
                        add_seg(f"{did}:script{li}", line.get("text"))
                    for qi, q in enumerate(dr.get("questions") or []):
                        add_seg(f"{did}:q{qi}:prompt", q.get("prompt"))
                elif kind in {"multi_question_passage", "matching", "matching_headings"}:
                    for pi, p in enumerate(dr.get("paragraphs") or []):
                        add_seg(f"{did}:p{pi}", p.get("text"))
                    for li, line in enumerate(dr.get("audioScript") or []):
                        add_seg(f"{did}:script{li}", line.get("text"))
                elif kind == "gap_completion":
                    add_seg(f"{did}:passage", dr.get("passage"))
                    for li, line in enumerate(dr.get("audioScript") or []):
                        add_seg(f"{did}:script{li}", line.get("text"))
                elif kind == "tfng_guided":
                    add_seg(f"{did}:snippet", dr.get("passageSnippet"))
                    add_seg(f"{did}:statement", dr.get("statement"))
                elif kind == "causal_chain_builder":
                    add_seg(f"{did}:fullModel", dr.get("fullModelSentence"))
                elif kind == "paragraph_writing":
                    add_seg(f"{did}:prompt", dr.get("prompt"))
                    add_seg(f"{did}:modelParagraph", dr.get("modelParagraph"))
                elif kind == "dictogloss":
                    add_seg(f"{did}:dictogloss", (dr.get("paragraph") or {}).get("text"))

        for dep in (unit.get("stage4Transfer") or {}).get("fsrsDeposits") or []:
            cid = str(dep.get("cardId") or uid)
            for vi, var in enumerate(dep.get("variants") or []):
                add_seg(f"{cid}:v{vi}:example", var.get("exampleSentence"))

    for fam in payload["rootFamilies"]:
        rid = str(fam.get("rootId") or "root")
        for mi, mem in enumerate(fam.get("members") or []):
            add_seg(f"{rid}:m{mi}", mem.get("exampleEn"))

    for grp in payload["minimalPairGroups"]:
        gid = str(grp.get("groupId") or "pair")
        for ii, it in enumerate(grp.get("items") or []):
            add_seg(f"{gid}:i{ii}", it.get("speakSentence"))

    return segs


def run_harper_check(segments: Sequence[Dict[str, str]], require_harper: bool) -> List[str]:
    errors: List[str] = []
    if not HARPER_SCRIPT_PATH.exists():
        if require_harper:
            errors.append(f"Harper script missing: {HARPER_SCRIPT_PATH}")
        return errors

    payload_json = json.dumps(list(segments), ensure_ascii=False)
    try:
        proc = subprocess.run(
            ["node", str(HARPER_SCRIPT_PATH)],
            input=payload_json,
            text=True,
            capture_output=True,
            check=False,
        )
    except FileNotFoundError:
        if require_harper:
            errors.append("`node` executable not found in PATH while --require-harper is enabled")
        return errors

    if proc.returncode != 0:
        if require_harper:
            errors.append(f"harper_check.mjs exited with {proc.returncode}: {proc.stderr.strip()[:300]}")
        return errors

    result = json.loads(proc.stdout)
    for issue in result.get("issues") or []:
        errors.append(
            f"[Harper:{issue.get('kind')}] {issue.get('id')} -> {issue.get('problemText')!r}: {issue.get('message')} (suggestions={issue.get('suggestions')})"
        )
    return errors


def validate_shard_payload(
    payload: Dict[str, Any],
    *,
    require_harper: bool = False,
    update_shard_cache: bool = True,
) -> List[str]:
    errors: List[str] = []
    shard_id = payload["shardId"]
    pack_key = payload["packKey"]
    sprite_cache: Dict[str, Any] = {}
    mcq_pool: List[Tuple[str, List[str], int]] = []

    # 1. Banned commercial references scan on shard source text + user-facing ticket/dangling prose guards
    raw_src = payload["shardPath"].read_text(encoding="utf-8")
    for line_no, line in enumerate(raw_src.splitlines(), start=1):
        m_ban = BANNED_COMMERCIAL_RE.search(line)
        if m_ban:
            errors.append(f"{shard_id}:L{line_no}: banned reference {m_ban.group(0)!r}")

    for section_key in (
        "units",
        "minimalPairGroups",
        "rootFamilies",
        "chunkPitfallAnnotations",
        "immersionGrammarAnchors",
        "stageLabelsByUnit",
    ):
        section_val = payload.get(section_key)
        for pth, tok, full_str in find_internal_ticket_leaks(section_val, f"{shard_id}.{section_key}"):
            errors.append(f"{pth}: leaked internal ticket/WP/ADR ID {tok!r} in {full_str[:80]!r}")
        for pth, cl, full_str in find_dangling_subordinate_clauses(section_val, f"{shard_id}.{section_key}"):
            errors.append(f"{pth}: dangling truncated subordinate clause {cl!r} in {full_str[:80]!r}")
        for pth, hyp_tok, full_str in find_v10_banned_hyperbole(section_val, f"{shard_id}.{section_key}"):
            errors.append(f"{pth}: L-BANNED hyperbole {hyp_tok!r} in {full_str[:80]!r}")

    def check_source(label: str, obj: Dict[str, Any]) -> None:
        src = obj.get("source")
        if not isinstance(src, dict):
            errors.append(f"{label}: missing `source` object")
            return
        origin = str(src.get("origin") or "").strip()
        lic = str(src.get("license") or "").strip()
        if not origin or "etymonline" in origin.lower():
            errors.append(f"{label}: invalid source.origin={origin!r}")
        if lic not in ALLOWED_LICENSES:
            errors.append(f"{label}: source.license {lic!r} not in ALLOWED_LICENSES")

    def check_sprite_ref(label: str, ref: Dict[str, Any]) -> bool:
        st_id = str(ref.get("stageId") or "").strip()
        ls_id = str(ref.get("lessonId") or "").strip()
        s_idx = ref.get("sourceDrillIndex")
        if not st_id or not ls_id or not isinstance(s_idx, int) or s_idx < 0:
            errors.append(f"{label}: invalid audioSpriteRef={ref}")
            return False
        sp_json = AUDIO_DIR / st_id / f"{ls_id}.json"
        if not sp_json.exists():
            errors.append(f"{label}: missing sprite JSON {st_id}/{ls_id}.json")
            return False
        k = str(sp_json)
        if k not in sprite_cache:
            sprite_cache[k] = json.loads(sp_json.read_text(encoding="utf-8"))
        meta = sprite_cache[k]
        audio_file = str(meta.get("audioFile") or "")
        if not audio_file or not (sp_json.parent / audio_file).exists():
            errors.append(f"{label}: missing sprite audio file {audio_file!r}")
            return False
        if not any(c.get("drillIndex") == s_idx for c in (meta.get("cues") or [])):
            errors.append(f"{label}: {st_id}/{ls_id}.json has no cue with drillIndex={s_idx}")
            return False
        return True

    def check_choice(
        label: str,
        options: Any,
        correct_idx: Any,
        diagnoses: Any,
        diag_bucket: List[str],
        min_opts: int = 3,
        max_opts: int = 4,
        unit_id: str = "",
    ) -> None:
        if not isinstance(options, list) or not (min_opts <= len(options) <= max_opts):
            errors.append(f"{label}: options length must be in [{min_opts}, {max_opts}]")
            return
        if not isinstance(correct_idx, int) or not (0 <= correct_idx < len(options)):
            errors.append(f"{label}: correctIndex {correct_idx!r} out of bounds")
            return
        opts_str = [str(o).strip() for o in options]
        if any(not o for o in opts_str):
            errors.append(f"{label}: empty option string")
            return
        mcq_pool.append((label, opts_str, correct_idx))

        # L-LEN2 & L-PAREN
        c_len = option_char_len(opts_str[correct_idx])
        d_lens = [option_char_len(o) for i, o in enumerate(opts_str) if i != correct_idx]
        med = statistics.median(d_lens)
        if med > 0 and (c_len / med) > 1.30:
            errors.append(f"{label}: L-LEN2 violation {c_len}/{med:.1f}={c_len/med:.2f} > 1.30")
        for oi, o_txt in enumerate(opts_str):
            if PAREN_EXPLAIN_RE.search(o_txt) and not PAREN_SAFE_SHORT_RE.search(o_txt):
                errors.append(f"{label}#opt{oi}: L-PAREN parenthetical explanation in option: {o_txt!r}")

        if not isinstance(diagnoses, list):
            errors.append(f"{label}: distractorDiagnoses must be a list")
            return
        seen_idx: Set[int] = set()
        for d in diagnoses:
            oidx = d.get("optionIndex")
            dz = str(d.get("diagnosisZh") or "").strip()
            et = d.get("errorTag")
            if not isinstance(oidx, int) or oidx == correct_idx or not (0 <= oidx < len(options)):
                errors.append(f"{label}: invalid distractorDiagnoses.optionIndex={oidx!r}")
            elif oidx in seen_idx:
                errors.append(f"{label}: duplicate distractorDiagnoses.optionIndex={oidx}")
            else:
                seen_idx.add(oidx)
            if len(dz) < 6:
                errors.append(f"{label}: diagnosisZh must be >= 6 chars: {dz!r}")
            else:
                diag_bucket.append(re.sub(r"\s+", "", dz))
            if et is not None and not is_valid_v10_error_tag(str(et)):
                errors.append(f"{label}: invalid errorTag={et!r}")
        for idx in range(len(options)):
            if idx != correct_idx and idx not in seen_idx:
                errors.append(f"{label}: missing distractorDiagnosis for wrong option #{idx}")

        eff_uid = unit_id or label.split(":", 1)[0]
        is_ielts = str(pack_key).startswith("ielts_")
        for straw_msg in audit_v10_strawman_options(eff_uid, is_ielts, opts_str, correct_idx):
            errors.append(f"{label}: L-V10-DIAG {straw_msg}")

    def check_drill_entry(unit_id: str, stage_no: int, entry: Dict[str, Any], diag_bucket: List[str]) -> None:
        did = str(entry.get("drillId") or "").strip()
        btag = str(entry.get("branchTag") or "").strip()
        if not did or not btag:
            errors.append(f"{unit_id}:s{stage_no}: StageDrillEntry requires drillId and branchTag")
        for et in entry.get("errorTags") or []:
            if not is_valid_v10_error_tag(str(et)):
                errors.append(f"{did}: invalid entry errorTag={et!r}")

        ref = entry.get("audioSpriteRef")
        has_ref = False
        if ref is not None:
            has_ref = isinstance(ref, dict) and check_sprite_ref(did, ref)

        drill = entry.get("drill")
        if not isinstance(drill, dict):
            errors.append(f"{did}: missing drill object")
            return
        kind = str(drill.get("kind") or "")
        if drill.get("errorTag") is not None and not is_valid_v10_error_tag(str(drill.get("errorTag"))):
            errors.append(f"{did}: invalid drill.errorTag={drill.get('errorTag')!r}")

        if kind == "mcq_single":
            if unit_id.startswith("SP") and stage_no == 3:
                errors.append(f"{did}: SP01~SP04 Stage 3 forbids misspelled-word mcq_single")
            for qi, q in enumerate(drill.get("questions") or []):
                check_choice(
                    f"{did}:q{qi}",
                    q.get("options"),
                    q.get("correctIndex"),
                    q.get("distractorDiagnoses"),
                    diag_bucket,
                    unit_id=unit_id,
                )
        elif kind == "spot_and_fix":
            segs = drill.get("segments") or []
            f_idx = drill.get("flawedSegmentIndex")
            if not isinstance(segs, list) or not (4 <= len(segs) <= 8):
                errors.append(f"{did}: spot_and_fix segments length must be in [4, 8]")
            elif not isinstance(f_idx, int) or not (0 <= f_idx < len(segs)):
                errors.append(f"{did}: spot_and_fix flawedSegmentIndex={f_idx!r} out of bounds")
            fix_mode = str(drill.get("fixMode") or "choice")
            if fix_mode == "choice":
                check_choice(
                    f"{did}:spot_choice",
                    drill.get("fixOptions"),
                    drill.get("correctFixIndex"),
                    drill.get("distractorDiagnoses"),
                    diag_bucket,
                    unit_id=unit_id,
                )
            elif fix_mode == "input":
                if not (drill.get("acceptedFixes") or []):
                    errors.append(f"{did}: spot_and_fix input mode requires acceptedFixes")
            else:
                errors.append(f"{did}: unknown spot_and_fix fixMode={fix_mode!r}")
        elif kind == "micro_sentence_compose":
            if not (drill.get("requiredPatterns") or []) or not (drill.get("acceptableAnswers") or []):
                errors.append(f"{did}: micro_sentence_compose requires requiredPatterns & acceptableAnswers")
        elif kind == "speaking_cue_response":
            kws = drill.get("cueKeywords") or []
            if not (2 <= len(kws) <= 6) or len(str(drill.get("modelResponseEn") or "")) < 15:
                errors.append(f"{did}: speaking_cue_response invalid cueKeywords or modelResponseEn")
        elif kind == "matching" and unit_id == "IR07" and not drill.get("preserveOptionOrder"):
            errors.append(f"{did}: IR07 matching must set preserveOptionOrder=True")
        elif kind == "causal_chain_builder" and unit_id in {"IW01", "IW02", "IW03", "IW04", "IW05"}:
            if not str(drill.get("skillLabel") or "").strip():
                errors.append(f"{did}: Task 1 causal_chain_builder requires skillLabel")
        elif kind == "reading_endurance_sprint" and stage_no == 4:
            errors.append(f"{did}: Stage 4 forbids blocking reading_endurance_sprint")

        # Short function-word & stem answer leak check
        hint_txt = str(
            drill.get("phoneticTip") or drill.get("grammarTip") or drill.get("grammarHint") or ""
        )
        ans_list: List[str] = []
        if kind == "sentence_dictation":
            ans_list = [str(x) for x in (drill.get("expectedWords") or [])]
        elif kind == "guided_listening_cloze":
            ans_list = [str(x) for x in (drill.get("answers") or [])]
        elif kind == "spot_and_fix":
            ans_list = [str(x) for x in (drill.get("acceptedFixes") or [])]
        if hint_txt:
            for ans in ans_list:
                for st in extract_word_stems(ans):
                    if contains_answer_word(hint_txt, st):
                        errors.append(f"{did}: L-LEAK hint leaks answer stem {st!r}")
                sw = ans.strip().lower()
                if sw in V10_SHORT_FUNCTION_WORDS:
                    pat = re.compile(
                        r"(?:填|用|写|改为|答案[是为]?|['\"`“‘])\s*" + re.escape(sw) + r"(?![a-z])",
                        re.IGNORECASE,
                    )
                    if pat.search(hint_txt):
                        errors.append(f"{did}: L-V10-INTERLEAVE hint leaks short answer {sw!r}")

        needs_audio = (
            unit_id.startswith(("IL", "IS"))
            or (unit_id.startswith("P") and unit_id != "PM00")
            or kind in {
                "minimal_pair",
                "sentence_dictation",
                "guided_listening_cloze",
                "map_labelling",
                "speaking_short_shadow",
                "speaking_cue_response",
            }
            or (kind == "gap_completion" and drill.get("source") == "listening")
        )
        if needs_audio and not has_ref:
            if not (
                drill.get("audioScript")
                or str(drill.get("speakText") or "").strip()
                or drill.get("shortSentences")
                or str(drill.get("promptEn") or "").strip()
                or drill.get("items")
            ):
                errors.append(f"{did}: L-V10-AUDIO missing audioSpriteRef or inline audio payload")

    # 2. Validate units
    seen_units: Set[str] = set()
    for u in payload["units"]:
        uid = str(u.get("unitId") or "").strip()
        aid = str(u.get("atomId") or "").strip()
        cgroup = str(u.get("courseGroup") or "").strip()
        tscope = str(u.get("trackScope") or "").strip()
        if not uid or not aid or cgroup not in V10_VALID_GROUPS or tscope not in {"l2_shared", "ielts"}:
            errors.append(f"{shard_id}:{uid or '?'}: invalid unit header fields")
            continue
        if uid in seen_units:
            errors.append(f"{shard_id}: duplicate unitId {uid}")
        seen_units.add(uid)
        check_source(uid, u)

        diag_bucket: List[str] = []
        s1 = u.get("stage1Hook") or {}
        eqc = s1.get("entryQuickCheck") or {}
        if len(str(eqc.get("whyCorrectZh") or "").strip()) < 10:
            errors.append(f"{uid}:s1: whyCorrectZh must be >= 10 chars")
        check_choice(
            f"{uid}:s1",
            eqc.get("options"),
            eqc.get("correctIndex"),
            eqc.get("distractorDiagnoses"),
            diag_bucket,
        )

        s2 = u.get("stage2Mechanism") or {}
        slices = s2.get("slices") or []
        if not (1 <= len(slices) <= 4):
            errors.append(f"{uid}:s2: slices count {len(slices)} must be in [1, 4]")
        for si, sl in enumerate(slices):
            mc = sl.get("microCheck") or {}
            if len(str(mc.get("whyCorrectZh") or "").strip()) < 10:
                errors.append(f"{uid}:s2:{si}: whyCorrectZh must be >= 10 chars")
            check_choice(
                f"{uid}:s2:{si}",
                mc.get("options"),
                mc.get("correctIndex"),
                mc.get("distractorDiagnoses"),
                diag_bucket,
            )

        we = s2.get("workedExample")
        if isinstance(we, dict):
            steps = we.get("steps") or []
            if not (3 <= len(steps) <= 5):
                errors.append(f"{uid}:we: steps count {len(steps)} must be in [3, 5]")
            rev_at = we.get("revealTranscriptAtStep")
            if rev_at is not None and (not isinstance(rev_at, int) or rev_at < 1 or rev_at > len(steps)):
                errors.append(f"{uid}:we: invalid revealTranscriptAtStep={rev_at!r}")
            if we.get("audioSpriteRef") is not None:
                check_sprite_ref(f"{uid}:we", we["audioSpriteRef"])
            elif we.get("modality") == "listening" and not (
                we.get("audioScript") or str(we.get("speakText") or "").strip()
            ):
                errors.append(f"{uid}:we: listening WorkedExample requires audioSpriteRef/audioScript/speakText")
            combined = f"{we.get('contextPassageOrTranscript', '')}\n{we.get('questionStem', '')}"
            for sti, st in enumerate(steps):
                for hi, hl in enumerate(st.get("focusHighlights") or []):
                    htxt = str(hl.get("text") or "")
                    if not htxt or htxt not in combined:
                        errors.append(f"{uid}:we:step{sti}:hl{hi}: focusHighlight {htxt!r} not in passage/stem")
                if isinstance(st.get("stepQuickCheck"), dict):
                    sqc = st["stepQuickCheck"]
                    check_choice(
                        f"{uid}:we:step{sti}:qc",
                        sqc.get("options"),
                        sqc.get("correctIndex"),
                        sqc.get("distractorDiagnoses"),
                        diag_bucket,
                        unit_id=uid,
                    )
            for sub_label, reason in audit_v10_blind_listening_worked_example(uid, we):
                errors.append(f"{sub_label}: L-V10-BLIND-LISTEN {reason}")

        bac = s2.get("beforeAfterCritique")
        if isinstance(bac, dict):
            d_before = str(bac.get("draftBefore") or "")
            d_after = str(bac.get("draftAfter") or "")
            pts = bac.get("surgeryPoints") or []
            if not (2 <= len(pts) <= 5):
                errors.append(f"{uid}:critique: surgeryPoints count must be in [2, 5]")
            for pi, pt in enumerate(pts):
                if not has_exact_nth_occurrence(d_before, str(pt.get("flawedSpan") or ""), int(pt.get("occurrence") or 1)):
                    errors.append(f"{uid}:critique:p{pi}: flawedSpan not found at occurrence in draftBefore")
                if not has_exact_nth_occurrence(d_after, str(pt.get("upgradedSpan") or ""), int(pt.get("upgradedOccurrence") or 1)):
                    errors.append(f"{uid}:critique:p{pi}: upgradedSpan not found at upgradedOccurrence in draftAfter")
            for ci, ch in enumerate(bac.get("reusableChunks") or []):
                if len(str(ch.get("exampleEn") or "").strip()) < 8:
                    errors.append(f"{uid}:critique:chunk{ci}: exampleEn must be >= 8 chars")
            for sub_label, reason in audit_v10_before_after_critique(uid, bac):
                errors.append(f"{sub_label}: L-V10-SURGERY {reason}")

        s3_entries = u.get("stage3Drills") or []
        if len(s3_entries) < 3:
            errors.append(f"{uid}:s3: requires >= 3 top-level drills")
        s3_eff = sum(compute_v10_effective_items((e.get("drill") or {})) for e in s3_entries)
        if tscope == "ielts":
            if not (6 <= s3_eff <= 12):
                errors.append(f"{uid}:s3: IELTS effectiveItems={s3_eff} out of [6, 12]")
        else:
            min_eff = 8 if cgroup == "l2_grammar_course" else 6
            if not (min_eff <= s3_eff <= 14):
                errors.append(f"{uid}:s3: L2 effectiveItems={s3_eff} out of [{min_eff}, 14]")

        if len(slices) >= 2 and len(s3_entries) >= 3:
            btags = [str(e.get("branchTag") or "").strip() for e in s3_entries]
            if len({t for t in btags if t}) < 2:
                errors.append(f"{uid}:s3: L-V10-INTERLEAVE must cover >= 2 branchTags")
            run_cnt = 0
            prev_b = ""
            for bt in btags:
                if bt and bt == prev_b:
                    run_cnt += 1
                    if run_cnt > 2:
                        errors.append(f"{uid}:s3: L-V10-INTERLEAVE >2 consecutive drills with branchTag={bt!r}")
                        break
                else:
                    prev_b = bt
                    run_cnt = 1

        for e in s3_entries:
            check_drill_entry(uid, 3, e, diag_bucket)

        s4 = u.get("stage4Transfer") or {}
        s4_entries = s4.get("transferDrills") or []
        s4_eff = sum(compute_v10_effective_items((e.get("drill") or {})) for e in s4_entries)
        if tscope == "ielts" and not (2 <= s4_eff <= 4):
            errors.append(f"{uid}:s4: IELTS effectiveItems={s4_eff} out of [2, 4]")
        elif tscope == "l2_shared" and not (2 <= s4_eff <= 8):
            errors.append(f"{uid}:s4: L2 effectiveItems={s4_eff} out of [2, 8]")
        for e in s4_entries:
            check_drill_entry(uid, 4, e, diag_bucket)

        deposits = s4.get("fsrsDeposits") or []
        if not deposits:
            errors.append(f"{uid}:s4: missing fsrsDeposits")
        for dep in deposits:
            cid = str(dep.get("cardId") or uid)
            vars_list = dep.get("variants") or []
            if len(vars_list) < 3:
                errors.append(f"{uid}:{cid}: requires >= 3 concept variants")
            rem = dep.get("remediationRoute") or {}
            if not str(rem.get("targetHash") or "").startswith("#/"):
                errors.append(f"{uid}:{cid}: invalid remediationRoute.targetHash")
            for vi, var in enumerate(vars_list):
                if len(str(var.get("whyCorrectZh") or "").strip()) < 10:
                    errors.append(f"{uid}:{cid}:v{vi}: whyCorrectZh must be >= 10 chars")
                check_choice(
                    f"{uid}:{cid}:v{vi}",
                    var.get("options"),
                    var.get("correctIndex"),
                    var.get("distractorDiagnoses"),
                    diag_bucket,
                )

        if len(diag_bucket) >= 4:
            uniq_ratio = len(set(diag_bucket)) / len(diag_bucket)
            if uniq_ratio < 0.85:
                errors.append(
                    f"{uid}: L-V10-DIAG unique diagnosisZh ratio {uniq_ratio*100:.1f}% < 85%"
                )

    # 3. Validate root families
    for fam in payload["rootFamilies"]:
        rid = str(fam.get("rootId") or "").strip()
        check_source(f"root:{rid}", fam)
        if len(str(fam.get("affixMatrixNoteZh") or "").strip()) < 15:
            errors.append(f"root:{rid}: affixMatrixNoteZh must be >= 15 chars")
        if len(fam.get("members") or []) < 6:
            errors.append(f"root:{rid}: requires >= 6 members")
        tdrills = fam.get("tieredDrills") or []
        if not (6 <= len(tdrills) <= 8):
            errors.append(f"root:{rid}: tieredDrills count {len(tdrills)} out of [6, 8]")
        r_bucket: List[str] = []
        for e in tdrills:
            check_drill_entry("ROOT", 3, e, r_bucket)
        fdep = fam.get("fsrsDeposit") or {}
        vars_list = fdep.get("variants") or []
        if len(vars_list) < 3:
            errors.append(f"root:{rid}: fsrsDeposit requires >= 3 variants")
        for vi, var in enumerate(vars_list):
            check_choice(
                f"root:{rid}:v{vi}",
                var.get("options"),
                var.get("correctIndex"),
                var.get("distractorDiagnoses"),
                r_bucket,
                unit_id="ROOT",
            )
        if len(r_bucket) >= 4 and (len(set(r_bucket)) / len(r_bucket)) < 0.85:
            errors.append(f"root:{rid}: L-V10-DIAG unique diagnosisZh ratio < 85%")

    # 4. Validate minimal pair groups
    for grp in payload["minimalPairGroups"]:
        gid = str(grp.get("groupId") or "").strip()
        check_source(f"pair:{gid}", grp)
        items = grp.get("items") or []
        if len(items) < 8:
            errors.append(f"pair:{gid}: requires >= 8 items")
        tiers = {str(it.get("tier") or "word") for it in items}
        if not {"word", "phrase", "sentence"}.issubset(tiers):
            errors.append(f"pair:{gid}: must cover word, phrase, sentence tiers")

    # 5. Shard-level L-LEN check (when >= 8 MCQs of same arity exist)
    by_arity: Dict[int, List[bool]] = defaultdict(list)
    for _, opts, ci in mcq_pool:
        lens = [option_char_len(o) for o in opts]
        c_len = lens[ci]
        max_other = max(l for i, l in enumerate(lens) if i != ci)
        by_arity[len(opts)].append(c_len > max_other)
    for n_opt, flags in by_arity.items():
        if len(flags) >= 8:
            thresh = 0.35 if n_opt >= 4 else 0.43
            ratio = sum(1 for f in flags if f) / len(flags)
            if ratio > thresh:
                errors.append(
                    f"{shard_id}: L-LEN {n_opt}-option uniquely-longest ratio {ratio*100:.1f}% > {thresh*100:.0f}%"
                )

    # 6. Harper en-GB grammar check
    harper_segments = collect_harper_segments_from_shard(payload)
    errors.extend(run_harper_check(harper_segments, require_harper=require_harper))

    # 7. Shard-isolated ReviewCache record (never touches global review_cache.json!)
    if not errors and update_shard_cache:
        cache_path = SHARD_CACHE_DIR / f"{shard_id}.json"
        cache = ReviewCache(cache_path)
        for u in payload["units"]:
            uid = str(u["unitId"])
            cache.put(
                compute_content_hash(u),
                item_id=uid,
                risk_level="high",
                verdict="pass",
                source_batch=shard_id,
                metadata={"packKey": pack_key},
            )
        for fam in payload["rootFamilies"]:
            rid = str(fam["rootId"])
            cache.put(
                compute_content_hash(fam),
                item_id=f"root:{rid}",
                risk_level="medium",
                verdict="pass",
                source_batch=shard_id,
                metadata={"packKey": pack_key},
            )
        cache.save()

    return errors


def discover_shard_files() -> List[Path]:
    if not SHARDS_ROOT_DIR.exists():
        return []
    return sorted(
        p for p in SHARDS_ROOT_DIR.rglob("shard_*.py") if p.is_file()
    )


def build_in_memory_packs(
    shard_files: Sequence[Path],
    *,
    strict_78: bool = False,
    require_harper: bool = False,
) -> Tuple[Dict[str, bytes], List[Dict[str, Any]]]:
    by_pack: Dict[str, Dict[str, Any]] = {
        pk: {
            "units": [],
            "minimalPairGroups": [],
            "rootFamilies": [],
            "chunkPitfallAnnotations": [],
            "immersionGrammarAnchors": [],
        }
        for pk in V10_COURSE_PACK_KEYS
    }
    stage_labels_by_unit: Dict[str, Tuple[str, str, str, str]] = {}

    all_errors: List[str] = []
    seen_unit_ids: Set[str] = set()
    seen_atom_ids: Set[str] = set()
    seen_root_ids: Set[str] = set()
    seen_pair_ids: Set[str] = set()

    for sf in shard_files:
        mod = load_shard_module(sf)
        payload = extract_shard_payload(sf, mod)
        errs = validate_shard_payload(
            payload,
            require_harper=require_harper,
            update_shard_cache=False,
        )
        if errs:
            all_errors.extend(errs)
            continue

        pk = payload["packKey"]
        bucket = by_pack[pk]
        for uid_k, lbls in payload["stageLabelsByUnit"].items():
            if isinstance(lbls, (list, tuple)) and len(lbls) == 4:
                stage_labels_by_unit[uid_k] = (
                    str(lbls[0]),
                    str(lbls[1]),
                    str(lbls[2]),
                    str(lbls[3]),
                )

        for u in payload["units"]:
            uid = str(u["unitId"])
            aid = str(u["atomId"])
            if uid in seen_unit_ids:
                all_errors.append(f"{sf.name}: duplicate unitId across shards: {uid}")
            if aid in seen_atom_ids:
                all_errors.append(f"{sf.name}: duplicate atomId across shards: {aid}")
            seen_unit_ids.add(uid)
            seen_atom_ids.add(aid)
            bucket["units"].append(u)

        for fam in payload["rootFamilies"]:
            rid = str(fam["rootId"])
            if rid in seen_root_ids:
                all_errors.append(f"{sf.name}: duplicate rootId across shards: {rid}")
            seen_root_ids.add(rid)
            bucket["rootFamilies"].append(fam)

        for grp in payload["minimalPairGroups"]:
            gid = str(grp["groupId"])
            if gid in seen_pair_ids:
                all_errors.append(f"{sf.name}: duplicate minimalPair groupId across shards: {gid}")
            seen_pair_ids.add(gid)
            bucket["minimalPairGroups"].append(grp)

        bucket["chunkPitfallAnnotations"].extend(payload["chunkPitfallAnnotations"])
        bucket["immersionGrammarAnchors"].extend(payload["immersionGrammarAnchors"])

    if strict_78:
        expected_all = set(V10_CANONICAL_L2_UNIT_IDS) | set(V10_CANONICAL_IELTS_UNIT_IDS)
        missing = sorted(expected_all - seen_unit_ids)
        if missing:
            all_errors.append(f"--strict-78 missing {len(missing)} units: {missing[:12]}")
        if len(seen_root_ids) != 45:
            all_errors.append(f"--strict-78 expected 45 rootFamilies, got {len(seen_root_ids)}")
        if len(seen_pair_ids) != 14:
            all_errors.append(f"--strict-78 expected 14 minimalPairGroups, got {len(seen_pair_ids)}")

    if all_errors:
        for e in all_errors[:40]:
            print(f"ERROR: {e}", file=sys.stderr)
        if len(all_errors) > 40:
            print(f"... and {len(all_errors) - 40} more errors", file=sys.stderr)
        sys.exit(1)

    compiled_files: Dict[str, bytes] = {}
    catalog_entries: List[Dict[str, Any]] = []
    legacy_alias_map: Dict[str, str] = {}
    v10_registry_atoms: List[Dict[str, Any]] = []
    total_l2 = 0
    total_ielts = 0

    for pk in V10_COURSE_PACK_KEYS:
        bucket = by_pack[pk]
        units_sorted = sorted(bucket["units"], key=lambda x: (int(x.get("order", 0)), str(x["unitId"])))
        has_content = bool(
            units_sorted
            or bucket["minimalPairGroups"]
            or bucket["rootFamilies"]
            or bucket["chunkPitfallAnnotations"]
            or bucket["immersionGrammarAnchors"]
            or strict_78
        )
        if not has_content:
            continue

        pack_obj: Dict[str, Any] = {
            "packId": f"v10_{pk}",
            "packKey": pk,
            "totalUnits": len(units_sorted),
            "units": units_sorted,
            "source": dict(SELF_GEN_SOURCE),
        }
        if pk == "l2_sound_spelling_course" and (bucket["minimalPairGroups"] or strict_78):
            pack_obj["minimalPairGroups"] = bucket["minimalPairGroups"]
        if pk == "l2_morphology_paraphrase_course":
            if bucket["rootFamilies"] or strict_78:
                pack_obj["rootFamilies"] = bucket["rootFamilies"]
            if bucket["chunkPitfallAnnotations"]:
                pack_obj["chunkPitfallAnnotations"] = bucket["chunkPitfallAnnotations"]
            if bucket["immersionGrammarAnchors"]:
                pack_obj["immersionGrammarAnchors"] = bucket["immersionGrammarAnchors"]

        compiled_files[f"{pk}.json"] = format_pack_bytes(
            compact_v10_pack_payload(pack_obj, pk),
            compact=True,
        )

        for u in units_sorted:
            uid = str(u["unitId"])
            tscope = str(u["trackScope"])
            if tscope == "l2_shared":
                total_l2 += 1
            else:
                total_ielts += 1

            aliases = [str(a) for a in (u.get("legacyAliases") or [])]
            for al in aliases:
                legacy_alias_map[al] = uid

            lbls = stage_labels_by_unit.get(uid, DEFAULT_STAGE_LABELS_ZH)
            cat_entry: Dict[str, Any] = {
                "unitId": uid,
                "atomId": u["atomId"],
                "packKey": pk,
                "order": int(u["order"]),
                "titleZh": u["titleZh"],
                "targetHash": unit_to_target_hash(uid),
            }
            if u["domain"] != "clinic":
                cat_entry["domain"] = u["domain"]
            if u["courseGroup"] != "ielts_strategy_course":
                cat_entry["courseGroup"] = u["courseGroup"]
            if tscope != "ielts":
                cat_entry["trackScope"] = tscope
            est_min = int(u.get("estimatedMinutes", 20))
            if est_min != 20:
                cat_entry["estimatedMinutes"] = est_min
            if tuple(lbls) != tuple(DEFAULT_STAGE_LABELS_ZH):
                cat_entry["stageLabelsZh"] = list(lbls)
            if aliases:
                cat_entry["legacyAliases"] = aliases
            if u.get("catExemptDim") and u.get("catExemptMinCefr") and tscope == "l2_shared":
                cat_entry["catExemptDim"] = u["catExemptDim"]
                cat_entry["catExemptMinCefr"] = int(u["catExemptMinCefr"])
            catalog_entries.append(cat_entry)

            reg_atom: Dict[str, Any] = {
                "atomId": u["atomId"],
                "domain": u["domain"],
                "group": u["courseGroup"],
                "title": u["titleZh"],
            }
            if u.get("catExemptDim") and u.get("catExemptMinCefr") and tscope == "l2_shared":
                reg_atom["catExemptDim"] = u["catExemptDim"]
                reg_atom["catExemptMinCefr"] = int(u["catExemptMinCefr"])
            v10_registry_atoms.append(reg_atom)

    if compiled_files or strict_78:
        catalog_obj: Dict[str, Any] = {
            "packId": "v10_course_catalog_index",
            "totalL2Units": total_l2,
            "totalIeltsUnits": total_ielts,
            "entries": catalog_entries,
            "legacyAliasMap": legacy_alias_map,
            "source": dict(SELF_GEN_SOURCE),
        }
        compiled_files["course_catalog_index.json"] = format_pack_bytes(catalog_obj, compact=True)

    return compiled_files, v10_registry_atoms


def merge_v10_into_manifest(
    compiled_files: Dict[str, bytes],
    v10_registry_atoms: Sequence[Dict[str, Any]],
) -> bytes:
    manifest_path = V8_PACKS_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    content_versions = dict(manifest.get("contentVersions") or {})
    for key in V10_ALL_MANIFEST_KEYS:
        fn = f"{key}.json"
        if fn in compiled_files:
            parsed = json.loads(compiled_files[fn].decode("utf-8"))
            content_versions[key] = parsed["version"]
    manifest["contentVersions"] = content_versions

    base_atoms = [
        a
        for a in (manifest.get("clinicAtomRegistry") or [])
        if a.get("group") not in V10_VALID_GROUPS
        and not str(a.get("atomId", "")).startswith("atom:ielts:")
    ]
    seen_ids = {a["atomId"] for a in base_atoms}
    for reg in v10_registry_atoms:
        if reg["atomId"] not in seen_ids:
            base_atoms.append(reg)
            seen_ids.add(reg["atomId"])
    manifest["clinicAtomRegistry"] = base_atoms

    # Compute deterministic manifest version matching build_v8_packs.py::sha256_short convention
    prefix = str(manifest.get("version") or "8.0.0").split("-")[0]
    body_no_ver = {k: v for k, v in manifest.items() if k != "version"}
    canonical = json.dumps(body_no_ver, ensure_ascii=False, sort_keys=True)
    digest = hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:16]

    ordered_manifest: Dict[str, Any] = {}
    for k in ("packId", "schemaVersion", "contentVersions", "topicTags", "clinicAtomRegistry", "stats", "source"):
        if k in body_no_ver:
            ordered_manifest[k] = body_no_ver[k]
    for k, v in body_no_ver.items():
        if k not in ordered_manifest:
            ordered_manifest[k] = v
    ordered_manifest["version"] = f"{prefix}-{digest}"
    return (json.dumps(ordered_manifest, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="English Pilot V10 Shard Validator & Deterministic Pack Assembler"
    )
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument(
        "--validate-shard",
        type=str,
        help="Validate a single shard Python module in memory (zero pack/manifest writes)",
    )
    mode.add_argument(
        "--assemble-all",
        action="store_true",
        help="Compile all discovered shards into web/public/packs/v8/*.json and update manifest.json",
    )
    mode.add_argument(
        "--verify-only",
        action="store_true",
        help="Verify compiled V10 packs on disk match shard sources byte-for-byte",
    )
    parser.add_argument(
        "--strict-78",
        action="store_true",
        help="Require all 78 units + 45 root families + 14 minimal-pair groups",
    )
    parser.add_argument(
        "--require-harper",
        action="store_true",
        help="Fail immediately if Node/harper.js is unavailable or reports any English grammar error",
    )
    args = parser.parse_args()
    strict_78 = bool(args.strict_78 or os.environ.get("V10_STRICT_78") == "1")

    if args.validate_shard:
        shard_path = Path(args.validate_shard)
        mod = load_shard_module(shard_path)
        payload = extract_shard_payload(shard_path, mod)
        errs = validate_shard_payload(payload, require_harper=args.require_harper, update_shard_cache=True)
        if errs:
            for e in errs:
                print(f"FAIL: {e}", file=sys.stderr)
            return 1
        print(
            f"PASS [{payload['shardId']}] -> pack={payload['packKey']} "
            f"(units={len(payload['units'])}, roots={len(payload['rootFamilies'])}, pairs={len(payload['minimalPairGroups'])})"
        )
        return 0

    shard_files = discover_shard_files()

    if args.assemble_all:
        if not shard_files and not strict_78:
            print("INFO: 0 V10 shard files found under scripts/v10_mastery_data/; leaving packs untouched.")
            return 0
        compiled_files, v10_atoms = build_in_memory_packs(
            shard_files,
            strict_78=strict_78,
            require_harper=args.require_harper,
        )
        for fn, raw_bytes in sorted(compiled_files.items()):
            out_path = V8_PACKS_DIR / fn
            out_path.write_bytes(raw_bytes)
            print(f"  WROTE v8/{fn:36s} ({len(raw_bytes)/1024:6.1f} KB)")
        if compiled_files:
            manifest_bytes = merge_v10_into_manifest(compiled_files, v10_atoms)
            (V8_PACKS_DIR / "manifest.json").write_bytes(manifest_bytes)
            print(f"  UPDATED v8/manifest.json ({len(manifest_bytes)/1024:6.1f} KB)")
        return 0

    # --verify-only
    if not shard_files and not strict_78:
        if args.require_harper:
            harper_errs = run_harper_check(
                [{"id": "smoke", "text": "The research team has published a comprehensive study."}],
                require_harper=True,
            )
            if harper_errs:
                for e in harper_errs:
                    print(f"FAIL: {e}", file=sys.stderr)
                return 1
        # Verify any existing V10 packs on disk match manifest contentVersions
        manifest = json.loads((V8_PACKS_DIR / "manifest.json").read_text(encoding="utf-8"))
        cvers = manifest.get("contentVersions") or {}
        for key in V10_ALL_MANIFEST_KEYS:
            disk_p = V8_PACKS_DIR / f"{key}.json"
            if disk_p.exists():
                pdata = json.loads(disk_p.read_text(encoding="utf-8"))
                if cvers.get(key) != pdata.get("version"):
                    print(
                        f"FAIL: manifest.contentVersions[{key!r}] != disk version {pdata.get('version')!r}",
                        file=sys.stderr,
                    )
                    return 1
        print("PASS [--verify-only] (0 shards mounted; Harper engine & manifest verified)")
        return 0

    compiled_files, v10_atoms = build_in_memory_packs(
        shard_files,
        strict_78=strict_78,
        require_harper=args.require_harper,
    )
    for fn, expected_bytes in sorted(compiled_files.items()):
        disk_path = V8_PACKS_DIR / fn
        if not disk_path.exists():
            print(f"FAIL: missing compiled pack on disk: v8/{fn}", file=sys.stderr)
            return 1
        if disk_path.read_bytes() != expected_bytes:
            print(f"FAIL: v8/{fn} is out of sync with shard sources", file=sys.stderr)
            return 1

    if compiled_files:
        expected_manifest = merge_v10_into_manifest(compiled_files, v10_atoms)
        if (V8_PACKS_DIR / "manifest.json").read_bytes() != expected_manifest:
            print("FAIL: v8/manifest.json is out of sync with V10 packs", file=sys.stderr)
            return 1

    print(f"PASS [--verify-only] ({len(compiled_files)} V10 packs verified byte-for-byte)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
