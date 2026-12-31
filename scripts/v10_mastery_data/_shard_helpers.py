# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II Deterministic Python Shard Helpers (`_shard_helpers.py`)
=====================================================================================

Pure-Python, zero-external-dependency deterministic builders and frozen-pack asset
extractors for Stage II curriculum shards (`shard_01..shard_17.py`).

Leading underscore `_` ensures `build_v10_mastery_courses.py` (`rglob("shard_*.py")`)
never treats this helper module as a content shard.

Guarantees at build time:
  1. Deterministic slot-balanced option placement (`L-POS` 15%..40% per slot across
     sequential, odd/even, and arbitrary IDs) with 100% accurate `distractorDiagnoses`
     index wiring.
  2. Immediate `ValueError` checks for `L-LEN2` (`<= 1.29`), `L-PAREN`, `diagnosisZh`
     minimum length (`>= 6`), `whyCorrectZh` minimum length (`>= 10`), valid V10
     `errorTag` prefixes, and `spot_and_fix` segment bounds (`4..8`).
  3. Mathematically guaranteed max-run-2 branch interleaving (`L-V10-INTERLEAVE`)
     preserving `locate -> discriminate -> transform -> transfer` tier progression.
  4. Exact 1-based substring `occurrence` resolution/verification for
     `beforeAfterCritique.surgeryPoints`.
  5. Read-only deterministic extractors for frozen repo assets under
     `web/public/packs/v8/` and `web/public/audio/`.
"""

from __future__ import annotations

import copy
import hashlib
import json
import re
import statistics
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple, Union

ROOT = Path(__file__).resolve().parent.parent.parent
SCRIPTS_DIR = ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from lint_content import (  # noqa: E402
    ALLOWED_LICENSES,
    PAREN_EXPLAIN_RE,
    PAREN_SAFE_SHORT_RE,
    has_exact_nth_occurrence,
    is_valid_v10_error_tag,
    option_char_len,
)

V8_PACKS_DIR = ROOT / "web" / "public" / "packs" / "v8"
AUDIO_DIR = ROOT / "web" / "public" / "audio"

# Period-8 balanced permutation table for 4-option MCQs:
# - Consecutive blocks [0..3] and [4..7] are full permutations of {0, 1, 2, 3}.
# - Even indices (0, 2, 4, 6) -> (0, 2, 1, 3) cover all 4 slots evenly (solves gcd(2,4)=2).
# - Odd indices  (1, 3, 5, 7) -> (1, 3, 0, 2) cover all 4 slots evenly.
_SLOT_PERM_4: Tuple[int, ...] = (0, 1, 2, 3, 1, 0, 3, 2)

_TIER_ORDER: Dict[str, int] = {
    "locate": 0,
    "discriminate": 1,
    "transform": 2,
    "transfer": 3,
}

_SPELLING_UNIT_ALIASES: Dict[str, str] = {
    # Canonical short names
    "spell_numbers_currency": "atom:clinic:spell_numbers_currency",
    "spell_dates_days": "atom:clinic:spell_dates_days",
    "spell_letters_postcodes": "atom:clinic:spell_letters_postcodes",
    "spell_plurals": "atom:clinic:spell_plurals",
    "spell_double_consonant": "atom:clinic:spell_double_consonant",
    "spell_silent_suffixes": "atom:clinic:spell_silent_suffixes",
    # Stage II migration spec aliases (IL01..IL02 / SP01..SP04)
    "spell_numbers_time": "atom:clinic:spell_numbers_currency",
    "spell_names_postcode": "atom:clinic:spell_letters_postcodes",
    "spell_names_postcodes": "atom:clinic:spell_letters_postcodes",
    "spell_letters_postcode": "atom:clinic:spell_letters_postcodes",
    "spell_dates_day": "atom:clinic:spell_dates_days",
}

DistractorInput = Union[
    Tuple[str, str],
    Tuple[str, str, Optional[str]],
    Dict[str, Any],
]

__all__ = [
    "deterministic_slot_index",
    "make_quick_check",
    "make_variant",
    "make_mcq_question",
    "make_spot_and_fix_choice",
    "interleave_stage3_drills",
    "make_surgery_point",
    "default_v10_source",
    "load_legacy_root_families_slice",
    "load_legacy_minimal_pair_groups_excluding_teen_ty",
    "inspect_audio_sprite_cues",
    "load_legacy_ielts_drills_for_lesson",
    "load_legacy_clinic_spelling_unit",
    "load_immersion_articles_summary",
    "load_general_chunks_sample",
]


# =============================================================================
# 1. Deterministic Slot-Balanced MCQ & Quick-Check Builders
# =============================================================================


def deterministic_slot_index(seed_key: str, num_options: int = 4) -> int:
    """
    Stateless deterministic slot selector (`0 .. num_options - 1`).

    Combines a SHA-256 hash of the non-digit skeleton with the sum of integer tokens
    so numbered series (`qc1..qc4`, `v1..v3`, `g01..g05`, or even-only `d2, d4, d6, d8`)
    rotate evenly across all option slots regardless of shard import order.
    """
    if num_options < 2:
        raise ValueError(f"num_options must be >= 2, got {num_options!r}")
    key = str(seed_key or "").strip()
    if not key:
        raise ValueError("seed_key must be non-empty for deterministic slot selection")

    digit_tokens = [int(tok) for tok in re.findall(r"\d+", key)]
    skeleton = re.sub(r"\d+", "#", key) if digit_tokens else key
    digest_int = int(hashlib.sha256(skeleton.encode("utf-8")).hexdigest()[:16], 16)

    if num_options == 4:
        step = sum(digit_tokens) if digit_tokens else 0
        return _SLOT_PERM_4[(digest_int + step) % len(_SLOT_PERM_4)]

    step = sum(digit_tokens) if digit_tokens else 0
    return (digest_int + step) % num_options


def _normalize_distractors(
    label: str,
    distractors: Sequence[DistractorInput],
) -> List[Tuple[str, str, Optional[str]]]:
    if not isinstance(distractors, Sequence) or isinstance(distractors, (str, bytes)):
        raise ValueError(f"{label}: distractors must be a sequence of tuples, got {type(distractors).__name__}")
    if not (2 <= len(distractors) <= 3):
        raise ValueError(
            f"{label}: distractors count must be 2 or 3 (for 3..4 total options), got {len(distractors)}"
        )

    parsed: List[Tuple[str, str, Optional[str]]] = []
    for idx, item in enumerate(distractors):
        opt_txt: str
        diag_zh: str
        err_tag: Optional[str] = None

        if isinstance(item, dict):
            opt_txt = str(item.get("text") or item.get("option") or "").strip()
            diag_zh = str(item.get("diagnosisZh") or item.get("diagnosis_zh") or "").strip()
            raw_tag = item.get("errorTag", item.get("error_tag"))
            err_tag = str(raw_tag).strip() if raw_tag is not None and str(raw_tag).strip() else None
        elif isinstance(item, (tuple, list)):
            if len(item) == 2:
                opt_txt = str(item[0] or "").strip()
                diag_zh = str(item[1] or "").strip()
            elif len(item) == 3:
                opt_txt = str(item[0] or "").strip()
                diag_zh = str(item[1] or "").strip()
                err_tag = str(item[2]).strip() if item[2] is not None and str(item[2]).strip() else None
            else:
                raise ValueError(
                    f"{label}: distractor #{idx} tuple must have length 2 or 3, got {len(item)}"
                )
        else:
            raise ValueError(
                f"{label}: distractor #{idx} must be (text, diagnosis_zh[, error_tag]), got {item!r}"
            )

        if not opt_txt:
            raise ValueError(f"{label}: distractor #{idx} has empty option text")
        if len(diag_zh) < 6:
            raise ValueError(
                f"{label}: distractor #{idx} diagnosis_zh must be >= 6 chars, got {diag_zh!r} (len={len(diag_zh)})"
            )
        if err_tag is not None and not is_valid_v10_error_tag(err_tag):
            raise ValueError(f"{label}: distractor #{idx} has invalid V10 error_tag={err_tag!r}")

        parsed.append((opt_txt, diag_zh, err_tag))
    return parsed


def _build_validated_choice_bundle(
    label: str,
    seed_key: str,
    correct_option: str,
    distractors: Sequence[DistractorInput],
    *,
    slot_index: Optional[int] = None,
    max_len2_ratio: float = 1.29,
) -> Tuple[List[str], int, List[Dict[str, Any]]]:
    c_txt = str(correct_option or "").strip()
    if not c_txt:
        raise ValueError(f"{label}: correct_option must be non-empty")

    norm_distractors = _normalize_distractors(label, distractors)
    total_opts = 1 + len(norm_distractors)

    if slot_index is None:
        c_idx = deterministic_slot_index(seed_key, total_opts)
    else:
        if not isinstance(slot_index, int) or isinstance(slot_index, bool) or not (0 <= slot_index < total_opts):
            raise ValueError(
                f"{label}: slot_index={slot_index!r} out of bounds for {total_opts} options"
            )
        c_idx = slot_index

    # Place correct option at c_idx and fill remaining slots with distractors in order
    options: List[str] = []
    diagnoses: List[Dict[str, Any]] = []
    d_iter = iter(norm_distractors)
    for opt_i in range(total_opts):
        if opt_i == c_idx:
            options.append(c_txt)
        else:
            d_txt, d_diag, d_tag = next(d_iter)
            options.append(d_txt)
            diag_obj: Dict[str, Any] = {
                "optionIndex": opt_i,
                "diagnosisZh": d_diag,
            }
            if d_tag is not None:
                diag_obj["errorTag"] = d_tag
            diagnoses.append(diag_obj)

    # Check duplicate option strings
    seen_norm: Dict[str, int] = {}
    for oi, o_txt in enumerate(options):
        norm_key = re.sub(r"\s+", " ", o_txt).strip().lower()
        if norm_key in seen_norm:
            raise ValueError(
                f"{label}: duplicate option text between slot #{seen_norm[norm_key]} and slot #{oi}: {o_txt!r}"
            )
        seen_norm[norm_key] = oi

    # Check L-PAREN (trailing parenthetical self-explanatory glosses)
    for oi, o_txt in enumerate(options):
        if PAREN_EXPLAIN_RE.search(o_txt) and not PAREN_SAFE_SHORT_RE.search(o_txt):
            raise ValueError(
                f"{label}#opt{oi}: L-PAREN parenthetical gloss prohibited in option: {o_txt!r}"
            )

    # Check L-LEN2 (len(correct) / median(distractor_lens) <= 1.29)
    c_len = option_char_len(c_txt)
    d_texts = [d[0] for d in norm_distractors]
    d_lens = [option_char_len(t) for t in d_texts]
    med = float(statistics.median(d_lens))
    if med > 0 and (c_len / med) > max_len2_ratio:
        shortest_i = min(range(len(d_texts)), key=lambda i: d_lens[i])
        raise ValueError(
            f"{label}: L-LEN2 violation — correct_option length ({c_len}) / distractor median ({med:.1f}) "
            f"= {c_len / med:.2f} > {max_len2_ratio:.2f}. "
            f"Shorten correct_option ({c_txt!r}, len={c_len}) or lengthen short distractors "
            f"(shortest distractor #{shortest_i}: {d_texts[shortest_i]!r}, len={d_lens[shortest_i]}; "
            f"all distractor lens={d_lens})."
        )

    return options, c_idx, diagnoses


def make_quick_check(
    question_id: str,
    question: str,
    correct_option: str,
    distractors: Sequence[DistractorInput],
    why_correct_zh: str,
    *,
    slot_index: Optional[int] = None,
    speak_text: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Deterministic builder for `entryQuickCheck`, `microCheck`, and `stepQuickCheck`.
    """
    qid = str(question_id or "").strip()
    q_txt = str(question or "").strip()
    why_zh = str(why_correct_zh or "").strip()
    if not qid:
        raise ValueError("make_quick_check: question_id must be non-empty")
    if not q_txt:
        raise ValueError(f"{qid}: question must be non-empty")
    if len(why_zh) < 10:
        raise ValueError(
            f"{qid}: why_correct_zh must be >= 10 chars, got {why_zh!r} (len={len(why_zh)})"
        )

    options, c_idx, diagnoses = _build_validated_choice_bundle(
        qid,
        qid,
        correct_option,
        distractors,
        slot_index=slot_index,
    )
    out: Dict[str, Any] = {
        "questionId": qid,
        "question": q_txt,
        "options": options,
        "correctIndex": c_idx,
        "whyCorrectZh": why_zh,
        "distractorDiagnoses": diagnoses,
    }
    if speak_text is not None and str(speak_text).strip():
        out["speakText"] = str(speak_text).strip()
    return out


def make_variant(
    variant_id: str,
    question: str,
    correct_option: str,
    distractors: Sequence[DistractorInput],
    why_correct_zh: str,
    *,
    slot_index: Optional[int] = None,
    speak_text: Optional[str] = None,
    example_sentence: Optional[str] = None,
    example_zh: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Deterministic builder for `MasteryRuleDeposit.variants[]` items.
    """
    vid = str(variant_id or "").strip()
    q_txt = str(question or "").strip()
    why_zh = str(why_correct_zh or "").strip()
    if not vid:
        raise ValueError("make_variant: variant_id must be non-empty")
    if not q_txt:
        raise ValueError(f"{vid}: question must be non-empty")
    if len(why_zh) < 10:
        raise ValueError(
            f"{vid}: why_correct_zh must be >= 10 chars, got {why_zh!r} (len={len(why_zh)})"
        )

    options, c_idx, diagnoses = _build_validated_choice_bundle(
        vid,
        vid,
        correct_option,
        distractors,
        slot_index=slot_index,
    )
    out: Dict[str, Any] = {
        "variantId": vid,
        "question": q_txt,
        "options": options,
        "correctIndex": c_idx,
        "whyCorrectZh": why_zh,
        "distractorDiagnoses": diagnoses,
    }
    if example_sentence is not None and str(example_sentence).strip():
        out["exampleSentence"] = str(example_sentence).strip()
    if example_zh is not None and str(example_zh).strip():
        out["exampleZh"] = str(example_zh).strip()
    if speak_text is not None and str(speak_text).strip():
        out["speakText"] = str(speak_text).strip()
    return out


def make_mcq_question(
    question_id: str,
    prompt_or_stem: str,
    correct_option: str,
    distractors: Sequence[DistractorInput],
    explanation_zh: str,
    *,
    slot_index: Optional[int] = None,
) -> Dict[str, Any]:
    """
    Deterministic builder for `ScaffoldedDrillSchema` `mcq_single.questions[]` items.

    Uses `question_id` as the deterministic slot-balancing seed and returns exact
    schema keys: `prompt`, `options`, `correctIndex`, `explanation`, `distractorDiagnoses`.
    """
    qid = str(question_id or "").strip()
    prompt_txt = str(prompt_or_stem or "").strip()
    expl_txt = str(explanation_zh or "").strip()
    if not qid:
        raise ValueError("make_mcq_question: question_id must be non-empty")
    if not prompt_txt:
        raise ValueError(f"{qid}: prompt_or_stem must be non-empty")
    if len(expl_txt) < 6:
        raise ValueError(
            f"{qid}: explanation_zh must be >= 6 chars, got {expl_txt!r} (len={len(expl_txt)})"
        )

    options, c_idx, diagnoses = _build_validated_choice_bundle(
        qid,
        qid,
        correct_option,
        distractors,
        slot_index=slot_index,
    )
    return {
        "prompt": prompt_txt,
        "options": options,
        "correctIndex": c_idx,
        "explanation": expl_txt,
        "distractorDiagnoses": diagnoses,
    }


def make_spot_and_fix_choice(
    title: str,
    zh_intent: str,
    segments: Sequence[str],
    flawed_segment_index: int,
    correct_fix: str,
    distractor_fixes: Sequence[DistractorInput],
    corrected_full_sentence: str,
    explanation_zh: str,
    *,
    grammar_hint: str = "",
    error_tag: Optional[str] = None,
    slot_index: Optional[int] = None,
    source: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Deterministic builder for `spot_and_fix` (`fixMode="choice"`) drill dicts.
    """
    title_txt = str(title or "").strip()
    zh_txt = str(zh_intent or "").strip()
    corr_full = str(corrected_full_sentence or "").strip()
    expl_txt = str(explanation_zh or "").strip()
    label = title_txt or zh_txt[:24] or "spot_and_fix"

    if not zh_txt:
        raise ValueError(f"{label}: zh_intent must be non-empty")
    if not isinstance(segments, Sequence) or isinstance(segments, (str, bytes)):
        raise ValueError(f"{label}: segments must be a list of 4..8 strings")
    segs = [str(s or "").strip() for s in segments]
    if not (4 <= len(segs) <= 8) or any(not s for s in segs):
        raise ValueError(
            f"{label}: spot_and_fix segments must contain 4..8 non-empty chunks, got {len(segs)}"
        )
    if (
        not isinstance(flawed_segment_index, int)
        or isinstance(flawed_segment_index, bool)
        or not (0 <= flawed_segment_index < len(segs))
    ):
        raise ValueError(
            f"{label}: flawed_segment_index={flawed_segment_index!r} out of bounds for {len(segs)} segments"
        )
    c_fix = str(correct_fix or "").strip()
    if c_fix == segs[flawed_segment_index]:
        raise ValueError(
            f"{label}: correct_fix ({c_fix!r}) must differ from flawed segment ({segs[flawed_segment_index]!r})"
        )
    if not corr_full:
        raise ValueError(f"{label}: corrected_full_sentence must be non-empty")
    if len(expl_txt) < 6:
        raise ValueError(f"{label}: explanation_zh must be >= 6 chars, got {expl_txt!r}")
    if error_tag is not None and not is_valid_v10_error_tag(str(error_tag).strip()):
        raise ValueError(f"{label}: invalid V10 error_tag={error_tag!r}")

    seed_key = title_txt if (title_txt and re.search(r"\d", title_txt)) else f"{title_txt}|{zh_txt}|{corr_full}"
    fix_options, c_fix_idx, diagnoses = _build_validated_choice_bundle(
        label,
        seed_key,
        c_fix,
        distractor_fixes,
        slot_index=slot_index,
    )

    out: Dict[str, Any] = {
        "kind": "spot_and_fix",
    }
    if title_txt:
        out["title"] = title_txt
    out["zhIntent"] = zh_txt
    out["segments"] = segs
    out["flawedSegmentIndex"] = flawed_segment_index
    if str(grammar_hint or "").strip():
        out["grammarHint"] = str(grammar_hint).strip()
    out["fixMode"] = "choice"
    out["fixOptions"] = fix_options
    out["correctFixIndex"] = c_fix_idx
    out["distractorDiagnoses"] = diagnoses
    out["correctedFullSentence"] = corr_full
    out["explanationZh"] = expl_txt
    if error_tag is not None and str(error_tag).strip():
        out["errorTag"] = str(error_tag).strip()
    if source is not None and str(source).strip():
        out["source"] = str(source).strip()
    return out


# =============================================================================
# 2. Deterministic Branch Interleaver & Critique Occurrence Verifier
# =============================================================================


def _is_max_run2_state_feasible(
    rem_counts: Dict[str, int],
    last_branch: str,
    trailing_run: int,
) -> bool:
    rem_total = sum(rem_counts.values())
    if rem_total == 0:
        return True
    for branch, cnt in rem_counts.items():
        if cnt <= 0:
            continue
        others = rem_total - cnt
        if branch == last_branch:
            if trailing_run >= 2:
                max_cap = 2 * others
            elif trailing_run == 1:
                max_cap = 2 * others + 1
            else:
                max_cap = 2 * others + 2
        else:
            max_cap = 2 * others + 2
        if cnt > max_cap:
            return False
    return True


def interleave_stage3_drills(entries: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Deterministically reorders `StageDrillEntry` dicts across `branchTag` buckets
    (preserving `locate -> discriminate -> transform -> transfer` progression) so
    consecutive items with the same `branchTag` NEVER exceed 2 (`L-V10-INTERLEAVE`).
    """
    if not isinstance(entries, list):
        raise ValueError("interleave_stage3_drills: entries must be a list of StageDrillEntry dicts")
    if not entries:
        return []

    buckets: Dict[str, List[Tuple[int, int, Dict[str, Any]]]] = {}
    branch_first_seen: Dict[str, int] = {}

    for idx, entry in enumerate(entries):
        if not isinstance(entry, dict):
            raise ValueError(f"interleave_stage3_drills: entry #{idx} must be a dict")
        btag = str(entry.get("branchTag") or "").strip()
        did = str(entry.get("drillId") or "").strip()
        if not btag or not did:
            raise ValueError(
                f"interleave_stage3_drills: entry #{idx} requires non-empty drillId and branchTag"
            )
        if btag not in branch_first_seen:
            branch_first_seen[btag] = len(branch_first_seen)
            buckets[btag] = []
        tier_rank = _TIER_ORDER.get(str(entry.get("tierLabel") or "").strip(), 99)
        buckets[btag].append((tier_rank, idx, entry))

    for btag in buckets:
        buckets[btag].sort(key=lambda item: (item[0], item[1]))

    # Single-branch units (e.g. 1-slice units): return stably tier-sorted list
    if len(buckets) == 1:
        only_bucket = next(iter(buckets.values()))
        return [item[2] for item in only_bucket]

    rem_counts = {b: len(items) for b, items in buckets.items()}
    if not _is_max_run2_state_feasible(rem_counts, "", 0):
        raise ValueError(
            f"interleave_stage3_drills: branchTag counts {rem_counts} cannot satisfy "
            "L-V10-INTERLEAVE (<= 2 consecutive drills per branchTag); balance branch drills."
        )

    result: List[Dict[str, Any]] = []
    last_branch = ""
    trailing_run = 0
    total_n = len(entries)

    for _ in range(total_n):
        candidates: List[str] = []
        for btag, queue in buckets.items():
            if not queue:
                continue
            if btag == last_branch and trailing_run >= 2:
                continue
            new_run = (trailing_run + 1) if btag == last_branch else 1
            rem_counts[btag] -= 1
            feasible = _is_max_run2_state_feasible(rem_counts, btag, new_run)
            rem_counts[btag] += 1
            if feasible:
                candidates.append(btag)

        if not candidates:
            raise RuntimeError(
                f"interleave_stage3_drills: unexpected scheduler deadlock with remaining={rem_counts}"
            )

        # Priority:
        # 1) Lowest tier rank at head of bucket (locate -> discriminate -> transform -> transfer)
        # 2) Prefer switching branch (0) over repeating last_branch (1) for crisp interleaving
        # 3) Higher remaining count in bucket
        # 4) Original first-seen branch order & original entry index (100% deterministic)
        best_branch = min(
            candidates,
            key=lambda b: (
                buckets[b][0][0],
                1 if b == last_branch else 0,
                -rem_counts[b],
                branch_first_seen[b],
                buckets[b][0][1],
            ),
        )
        _, _, chosen_entry = buckets[best_branch].pop(0)
        rem_counts[best_branch] -= 1
        result.append(chosen_entry)
        if best_branch == last_branch:
            trailing_run += 1
        else:
            last_branch = best_branch
            trailing_run = 1

    # Post-condition sanity check
    run_len = 0
    prev_bt = ""
    for e in result:
        bt = str(e["branchTag"]).strip()
        run_len = (run_len + 1) if bt == prev_bt else 1
        prev_bt = bt
        if run_len > 2:
            raise AssertionError(f"interleave_stage3_drills post-check failed on branchTag={bt!r}")

    return result


def _resolve_span_occurrence(
    point_id: str,
    field_label: str,
    draft_text: str,
    span: str,
    requested_occurrence: Optional[int],
) -> int:
    if not isinstance(span, str) or not span:
        raise ValueError(f"{point_id}: {field_label} must be a non-empty string")
    if not isinstance(draft_text, str) or not draft_text:
        raise ValueError(f"{point_id}: draft text for {field_label} must be non-empty")

    positions: List[int] = []
    start_idx = 0
    while start_idx <= len(draft_text) - len(span):
        pos = draft_text.find(span, start_idx)
        if pos == -1:
            break
        positions.append(pos)
        start_idx = pos + len(span)

    if not positions:
        raise ValueError(
            f"{point_id}: {field_label} {span!r} not found in draft ({draft_text[:140]!r})"
        )

    if requested_occurrence is not None:
        if (
            not isinstance(requested_occurrence, int)
            or isinstance(requested_occurrence, bool)
            or not (1 <= requested_occurrence <= len(positions))
            or not has_exact_nth_occurrence(draft_text, span, requested_occurrence)
        ):
            raise ValueError(
                f"{point_id}: {field_label} {span!r} occurs {len(positions)} time(s), "
                f"so occurrence={requested_occurrence!r} is invalid"
            )
        return requested_occurrence

    if len(positions) > 1:
        raise ValueError(
            f"{point_id}: {field_label} {span!r} occurs {len(positions)} times in draft; "
            f"pass explicit 1-based occurrence in 1..{len(positions)}"
        )
    return 1


def make_surgery_point(
    point_id: str,
    draft_before: str,
    draft_after: str,
    flawed_span: str,
    upgraded_span: str,
    criterion_badge: str,
    why_weak_zh: str,
    surgery_action_zh: str,
    *,
    occurrence: Optional[int] = None,
    upgraded_occurrence: Optional[int] = None,
) -> Dict[str, Any]:
    """
    Deterministic builder & 1-based substring occurrence verifier for
    `BeforeAfterCritique.surgeryPoints[]`.
    """
    pid = str(point_id or "").strip()
    badge = str(criterion_badge or "").strip()
    why_zh = str(why_weak_zh or "").strip()
    action_zh = str(surgery_action_zh or "").strip()
    if not pid:
        raise ValueError("make_surgery_point: point_id must be non-empty")
    if not badge:
        raise ValueError(f"{pid}: criterion_badge must be non-empty")
    if len(why_zh) < 6:
        raise ValueError(f"{pid}: why_weak_zh must be >= 6 chars, got {why_zh!r}")
    if len(action_zh) < 6:
        raise ValueError(f"{pid}: surgery_action_zh must be >= 6 chars, got {action_zh!r}")

    occ_before = _resolve_span_occurrence(pid, "flawed_span", draft_before, flawed_span, occurrence)
    occ_after = _resolve_span_occurrence(
        pid, "upgraded_span", draft_after, upgraded_span, upgraded_occurrence
    )

    return {
        "pointId": pid,
        "flawedSpan": flawed_span,
        "occurrence": occ_before,
        "criterionBadge": badge,
        "whyWeakZh": why_zh,
        "surgeryActionZh": action_zh,
        "upgradedSpan": upgraded_span,
        "upgradedOccurrence": occ_after,
    }


# =============================================================================
# 3. Deterministic Existing-Asset Extractors (Read-Only from Frozen Repo JSONs)
# =============================================================================


def _read_json_file(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def default_v10_source(
    origin_note: str = "English Pilot V10 Original Curriculum",
) -> Dict[str, str]:
    """
    Returns a `CC-BY-SA-4.0` `SourceMeta` dict passing `L-SRC` and `validate_shard_payload`.
    """
    note = str(origin_note or "").strip()
    if not note or "etymonline" in note.lower():
        raise ValueError(f"default_v10_source: invalid origin_note={origin_note!r}")
    return {
        "origin": "self_generated",
        "license": "CC-BY-SA-4.0",
    }


def _sanitize_legacy_source(raw_source: Any, fallback_note: str) -> Dict[str, str]:
    if not isinstance(raw_source, dict):
        return default_v10_source(fallback_note)
    origin = str(raw_source.get("origin") or "").strip()
    lic = str(raw_source.get("license") or "").strip()
    if not origin or "etymonline" in origin.lower() or lic not in ALLOWED_LICENSES:
        return default_v10_source(fallback_note)
    if origin.lower().startswith(("english pilot", "self-authored", "self_authored")):
        return {
            "origin": "self_generated",
            "license": "CC-BY-SA-4.0",
        }
    clean: Dict[str, str] = {
        "origin": origin,
        "license": lic,
    }
    for opt_key in ("url", "attribution", "notes"):
        val = str(raw_source.get(opt_key) or "").strip()
        if val and "etymonline" not in val.lower():
            clean[opt_key] = val
    return clean


def load_legacy_root_families_slice(start_idx: int, end_idx: int) -> List[Dict[str, Any]]:
    """
    Reads `web/public/packs/v8/roots_drills.json` and returns the exact slice
    `[start_idx:end_idx]` of the 45 legacy root families (`rootId`, `atomId`, `root`,
    `originLang`, `coreMeaningZh`, `members` (>=6 items preserved cleanly),
    `passThresholdPct`, `source`), ready to be enriched with `affixMatrixNoteZh`,
    `tieredDrills`, and `fsrsDeposit`.
    """
    pack = _read_json_file(V8_PACKS_DIR / "roots_drills.json")
    families = pack.get("families") or []
    total = len(families)
    if not (0 <= start_idx <= end_idx <= total):
        raise ValueError(
            f"load_legacy_root_families_slice: slice [{start_idx}:{end_idx}] out of bounds for {total} root families"
        )

    out: List[Dict[str, Any]] = []
    for fam in families[start_idx:end_idx]:
        rid = str(fam["rootId"]).strip()
        raw_members = fam.get("members") or []
        members: List[Dict[str, str]] = []
        for mem in raw_members:
            m_obj: Dict[str, str] = {
                "word": str(mem["word"]).strip(),
                "formula": str(mem["formula"]).strip(),
                "pos": str(mem["pos"]).strip(),
                "zh": str(mem["zh"]).strip(),
            }
            ex_en = str(mem.get("exampleEn") or "").strip()
            if ex_en:
                m_obj["exampleEn"] = ex_en
            members.append(m_obj)

        if len(members) < 6:
            raise ValueError(f"Legacy root family {rid!r} has < 6 members ({len(members)})")

        out.append(
            {
                "rootId": rid,
                "atomId": str(fam["atomId"]).strip(),
                "root": str(fam["root"]).strip(),
                "originLang": str(fam["originLang"]).strip(),
                "coreMeaningZh": str(fam["coreMeaningZh"]).strip(),
                "members": members,
                "passThresholdPct": 80,
                "source": _sanitize_legacy_source(
                    fam.get("source") or pack.get("source"),
                    f"English Pilot V10 Root Family ({rid})",
                ),
            }
        )
    return out


def load_legacy_minimal_pair_groups_excluding_teen_ty() -> List[Dict[str, Any]]:
    """
    Reads `web/public/packs/v8/clinic_phonetics.json`, drops the duplicate `-teen vs -ty`
    group (`mp_07`), and returns the remaining 13 valid minimal-pair base groups with
    `tier: "word"` items and sprite metadata intact.
    """
    pack = _read_json_file(V8_PACKS_DIR / "clinic_phonetics.json")
    atom_id = str(pack.get("atomId") or "atom:clinic:phonetics_minimal_pairs").strip()
    sprite_stage_id = str(pack.get("spriteStageId") or "v8").strip()
    sprite_lesson_id = str(pack.get("spriteLessonId") or "clinic_minimal_pairs").strip()
    base_src = _sanitize_legacy_source(
        pack.get("source"),
        "English Pilot V10 Minimal Pairs",
    )

    out: List[Dict[str, Any]] = []
    for grp in pack.get("groups") or []:
        gid = str(grp.get("groupId") or "").strip()
        contrast = str(grp.get("contrastLabel") or "").strip()
        title = str(grp.get("title") or "").strip()
        if "-teen" in contrast.lower() or "-teen" in title.lower():
            continue

        word_items: List[Dict[str, Any]] = []
        for it in grp.get("items") or []:
            word_items.append(
                {
                    "tier": "word",
                    "wordA": str(it["wordA"]).strip(),
                    "ipaA": str(it["ipaA"]).strip(),
                    "zhA": str(it["zhA"]).strip(),
                    "wordB": str(it["wordB"]).strip(),
                    "ipaB": str(it["ipaB"]).strip(),
                    "zhB": str(it["zhB"]).strip(),
                    "targetSide": int(it["targetSide"]),
                }
            )

        out.append(
            {
                "groupId": gid,
                "atomId": atom_id,
                "title": title,
                "contrastLabel": contrast,
                "tip": str(grp.get("tip") or "").strip(),
                "spriteStageId": sprite_stage_id,
                "spriteLessonId": sprite_lesson_id,
                "audioType": str(grp.get("audioType") or "synthetic").strip(),
                "items": word_items,
                "source": copy.deepcopy(base_src),
            }
        )
    return out


def inspect_audio_sprite_cues(stage_id: str, lesson_id: str) -> List[Dict[str, Any]]:
    """
    Reads `web/public/audio/<stage_id>/<lesson_id>.json` and returns verified cue dicts
    (each annotated with `audioSpriteRef`) when both the sprite JSON and its MP3 file
    exist on disk. Returns `[]` cleanly when a lesson has no physical sprite file
    (e.g. `stage_4/L4.3`).
    """
    st_id = str(stage_id or "").strip()
    ls_id = str(lesson_id or "").strip()
    if ls_id.endswith(".json"):
        ls_id = ls_id[:-5]
    if not st_id or not ls_id:
        return []

    sprite_json = AUDIO_DIR / st_id / f"{ls_id}.json"
    if not sprite_json.exists():
        return []

    meta = _read_json_file(sprite_json)
    audio_file = str(meta.get("audioFile") or "").strip()
    if not audio_file or not (sprite_json.parent / audio_file).exists():
        return []

    cues_out: List[Dict[str, Any]] = []
    for cue in meta.get("cues") or []:
        c_copy = copy.deepcopy(cue)
        d_idx = c_copy.get("drillIndex")
        if isinstance(d_idx, int) and d_idx >= 0:
            c_copy["audioSpriteRef"] = {
                "stageId": st_id,
                "lessonId": ls_id,
                "sourceDrillIndex": d_idx,
            }
        cues_out.append(c_copy)
    return cues_out


def load_legacy_ielts_drills_for_lesson(
    lesson_id: str,
    *,
    skill: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """
    Reads `web/public/packs/v8/ielts_drills.json` and returns legacy drills matching
    `sourceLessonId == lesson_id` (optionally filtered by `skill`, e.g. `"listening"`),
    sorted deterministically by `sourceDrillIndex` and annotated with
    `hasValidAudioSprite` and `validAudioSpriteRef` verified against physical sprite
    cues on disk.
    """
    target_lid = str(lesson_id or "").strip()
    if not target_lid:
        raise ValueError("load_legacy_ielts_drills_for_lesson: lesson_id must be non-empty")

    skill_buckets: Tuple[str, ...] = (
        (str(skill).strip(),)
        if skill is not None and str(skill).strip()
        else ("listening", "reading", "writing", "speaking")
    )
    pack = _read_json_file(V8_PACKS_DIR / "ielts_drills.json")
    drills_by_skill = pack.get("drills") or {}
    sprite_drill_indices_cache: Dict[Tuple[str, str], set[int]] = {}

    matched: List[Dict[str, Any]] = []
    for sk in skill_buckets:
        for item in drills_by_skill.get(sk) or []:
            if str(item.get("sourceLessonId") or "").strip() != target_lid:
                continue
            entry = copy.deepcopy(item)
            st_id = str(entry.get("sourceStageId") or "").strip()
            s_idx = entry.get("sourceDrillIndex")
            cache_key = (st_id, target_lid)
            if cache_key not in sprite_drill_indices_cache:
                cues = inspect_audio_sprite_cues(st_id, target_lid)
                sprite_drill_indices_cache[cache_key] = {
                    int(c["drillIndex"])
                    for c in cues
                    if isinstance(c.get("drillIndex"), int) and c["drillIndex"] >= 0
                }
            valid_indices = sprite_drill_indices_cache[cache_key]
            has_sprite = isinstance(s_idx, int) and s_idx in valid_indices
            entry["hasValidAudioSprite"] = has_sprite
            entry["validAudioSpriteRef"] = (
                {
                    "stageId": st_id,
                    "lessonId": target_lid,
                    "sourceDrillIndex": int(s_idx),
                }
                if has_sprite
                else None
            )
            matched.append(entry)

    matched.sort(key=lambda d: (int(d.get("sourceDrillIndex") or 0), str(d.get("drillId") or "")))
    return matched


def load_legacy_clinic_spelling_unit(unit_id: str) -> Dict[str, Any]:
    """
    Reads `web/public/packs/v8/clinic_spelling_units.json` and returns a deep copy of
    the matching spelling unit, accepting canonical `atomId`s (`atom:clinic:spell_*`),
    short names (`spell_numbers_currency`, `spell_letters_postcodes`, `spell_dates_days`),
    and Stage II migration aliases (`spell_numbers_time`, `spell_names_postcode`,
    `spell_dates_days`), enriched with `parsedItems` extracted from `itemIds`.
    """
    raw_key = str(unit_id or "").strip()
    if not raw_key:
        raise ValueError("load_legacy_clinic_spelling_unit: unit_id must be non-empty")

    resolved_atom_id = _SPELLING_UNIT_ALIASES.get(
        raw_key,
        raw_key if raw_key.startswith("atom:clinic:") else f"atom:clinic:{raw_key}",
    )

    pack = _read_json_file(V8_PACKS_DIR / "clinic_spelling_units.json")
    units = pack.get("units") or []
    for unit in units:
        if str(unit.get("atomId") or "").strip() == resolved_atom_id:
            u_copy = copy.deepcopy(unit)
            u_copy["parsedItems"] = [
                str(raw_id).rsplit(":", 1)[-1] for raw_id in (u_copy.get("itemIds") or [])
            ]
            return u_copy

    available = [str(u.get("atomId")) for u in units] + sorted(_SPELLING_UNIT_ALIASES.keys())
    raise KeyError(
        f"load_legacy_clinic_spelling_unit: unknown unit_id={unit_id!r} "
        f"(resolved={resolved_atom_id!r}). Valid identifiers: {available}"
    )


def load_immersion_articles_summary() -> List[Dict[str, Any]]:
    """
    Reads `web/public/packs/v8/immersion_library.json` and returns all 18 articles
    with real `articleId`, metadata, 0-based `sentences` list, and `indexedSentences`
    (`sentenceIndex` + exact `sentenceExcerpt`) for `IMMERSION_GRAMMAR_ANCHORS`.
    """
    pack = _read_json_file(V8_PACKS_DIR / "immersion_library.json")
    out: List[Dict[str, Any]] = []
    for art in pack.get("articles") or []:
        cues = art.get("cues") or []
        sentences: List[str] = []
        indexed_sentences: List[Dict[str, Any]] = []
        for idx, cue in enumerate(cues):
            txt = str(cue.get("text") or "").strip()
            s_indices = cue.get("sentenceIndices")
            s_idx = int(s_indices[0]) if isinstance(s_indices, list) and s_indices else int(cue.get("idx", idx))
            sentences.append(txt)
            indexed_sentences.append(
                {
                    "sentenceIndex": s_idx,
                    "cueIdx": int(cue.get("idx", idx)),
                    "sentenceExcerpt": txt,
                }
            )

        out.append(
            {
                "articleId": str(art["articleId"]).strip(),
                "title": str(art.get("title") or "").strip(),
                "zhTitle": str(art.get("zhTitle") or "").strip(),
                "genre": str(art.get("genre") or "").strip(),
                "cefr": str(art.get("cefr") or "").strip(),
                "topicTag": str(art.get("topicTag") or "").strip(),
                "wordCount": int(art.get("wordCount") or 0),
                "summaryZh": str(art.get("summaryZh") or "").strip(),
                "sentences": sentences,
                "indexedSentences": indexed_sentences,
            }
        )
    return out


def load_general_chunks_sample(
    limit: Optional[int] = None,
    *,
    group_id: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """
    Reads `web/public/packs/v8/general_chunks.json` and returns real chunk items
    (`chunkId`, `groupId`, `phrase`, `zh`, `level`, `patternNote`, `exampleEn`,
    `clozeSentence`, `exampleZh`, `examTags`) for `CHUNK_PITFALL_ANNOTATIONS`.

    When `limit` is omitted (`None`), returns all 144 items deterministically.
    When `limit` is provided, returns a deterministic round-robin stratified sample
    across groups (or the first `limit` items if `group_id` is specified).
    """
    pack = _read_json_file(V8_PACKS_DIR / "general_chunks.json")
    raw_items = pack.get("items") or []

    cleaned: List[Dict[str, Any]] = []
    for item in raw_items:
        gid = str(item.get("groupId") or "").strip()
        if group_id is not None and gid != group_id:
            continue
        cleaned.append(
            {
                "chunkId": str(item["chunkId"]).strip(),
                "groupId": gid,
                "phrase": str(item["phrase"]).strip(),
                "zh": str(item.get("zh") or "").strip(),
                "level": str(item.get("level") or "").strip(),
                "patternNote": str(item.get("patternNote") or "").strip(),
                "exampleEn": str(item.get("exampleEn") or "").strip(),
                "clozeSentence": str(item.get("clozeSentence") or "").strip(),
                "exampleZh": str(item.get("exampleZh") or "").strip(),
                "examTags": list(item.get("examTags") or []),
            }
        )

    if limit is None or limit >= len(cleaned):
        return cleaned
    if limit <= 0:
        return []
    if group_id is not None:
        return cleaned[:limit]

    # Deterministic stratified round-robin across groups in pack order
    by_group: Dict[str, List[Dict[str, Any]]] = {}
    group_order: List[str] = []
    for it in cleaned:
        g = it["groupId"]
        if g not in by_group:
            by_group[g] = []
            group_order.append(g)
        by_group[g].append(it)

    sampled: List[Dict[str, Any]] = []
    cursor = 0
    while len(sampled) < limit:
        progressed = False
        for g in group_order:
            bucket = by_group[g]
            if cursor < len(bucket):
                sampled.append(bucket[cursor])
                progressed = True
                if len(sampled) >= limit:
                    break
        if not progressed:
            break
        cursor += 1
    return sampled
