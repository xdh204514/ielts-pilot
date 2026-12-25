#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Aggregate objective metrics (§9.3/§9.5) + all agent review & simulation records (§9.1/§9.2/§9.3/§9.7)
into a canonical `scripts/resources/review/<label>/summary.json` and `SUMMARY.md`.

Usage:
  python3 scripts/resources/quality/aggregate_scores.py --label old_v7
"""

from __future__ import annotations

import argparse
import json
import math
import re
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qlib import (  # noqa: E402
    CACHE_DIR,
    REVIEW_DIR,
    STAGE_IDS,
    dump_json,
    evidence_agree,
    load_config,
    load_json,
    normalize_for_compare,
    rubric_fingerprint,
)

ALL_SCOPES = STAGE_IDS + ["placement"]


def parse_choice_int(val: Any) -> Optional[int]:
    if isinstance(val, int):
        return val
    s = str(val or "").strip()
    if re.fullmatch(r"-?\d+", s):
        return int(s)
    m = re.match(r"^([A-Ha-h])(?:[.)\s:]|$)", s)
    if m:
        return ord(m.group(1).upper()) - ord("A")
    return None


def parse_int_list(val: Any) -> Optional[List[int]]:
    if isinstance(val, list):
        out = [parse_choice_int(x) for x in val]
        return sorted(x for x in out if x is not None) if all(x is not None for x in out) else None
    s = str(val or "").strip().strip("[]()")
    if not s:
        return []
    parts = [p.strip() for p in re.split(r"[,\s]+", s) if p.strip()]
    out = [parse_choice_int(p) for p in parts]
    if all(x is not None for x in out):
        return sorted(x for x in out if x is not None)
    return None


def grade_unit(u: Dict[str, Any], raw_ans: Any) -> bool:
    utype = u["type"]
    key = u["key"]
    if utype == "choice":
        got = parse_choice_int(raw_ans)
        return got == key
    if utype in ("multi_choice", "indices"):
        got = parse_int_list(raw_ans)
        return got == sorted(key)
    if utype == "text":
        norm_got = normalize_for_compare(str(raw_ans or ""))
        accepted = [normalize_for_compare(k) for k in (key if isinstance(key, list) else [key])]
        return bool(norm_got) and norm_got in accepted
    if utype == "order":
        return normalize_for_compare(str(raw_ans or "")) == normalize_for_compare(str(key or ""))
    return False


def aggregate_9_1(
    review_dir: Path, items: List[Dict[str, Any]], lessons: List[Dict[str, Any]], min_score: int
) -> Dict[str, Any]:
    items_by_id = {it["itemId"]: it for it in items}
    role_verdicts: Dict[str, Dict[str, Dict[str, Any]]] = {r: {} for r in ("examiner", "native_editor", "learner")}
    lesson_learner_meta: Dict[str, Dict[str, Any]] = {}

    for role in ("examiner", "native_editor", "learner"):
        rdir = review_dir / "9_1" / role
        if not rdir.exists():
            continue
        for fp in sorted(rdir.glob("*.json")):
            doc = load_json(fp)
            res = doc.get("result") or {}
            for row in res.get("items", []):
                iid = row.get("itemId")
                if iid:
                    role_verdicts[role][iid] = row
            if role == "learner" and "lesson" in res and doc.get("unitId"):
                lesson_learner_meta[doc["unitId"]] = res["lesson"]

    def passed(row: Optional[Dict[str, Any]]) -> Optional[bool]:
        if not row:
            return None
        scores = row.get("scores") or {}
        vetoes = [v for v in (row.get("vetoes") or []) if v]
        if vetoes:
            return False
        if not scores:
            return False
        return min(scores.values()) >= min_score

    by_stage: Dict[str, Any] = {}
    overall_tot = overall_rev3 = overall_pass3 = 0
    overall_vetoes: Counter = Counter()

    for scope in ALL_SCOPES:
        sc_items = [it for it in items if it["stageId"] == scope]
        if not sc_items:
            continue
        role_pass = Counter()
        role_cov = Counter()
        role_dim_sums: Dict[str, Dict[str, List[int]]] = defaultdict(lambda: defaultdict(list))
        vetoes_c: Counter = Counter()
        rev_all3 = 0
        pass_all3 = 0
        failed_examples = []

        for it in sc_items:
            iid = it["itemId"]
            flags = {}
            item_vetoes = []
            for role in ("examiner", "native_editor", "learner"):
                row = role_verdicts[role].get(iid)
                p = passed(row)
                if p is not None:
                    role_cov[role] += 1
                    if p:
                        role_pass[role] += 1
                    for dk, dv in (row.get("scores") or {}).items():
                        role_dim_sums[role][dk].append(int(dv))
                    for v in (row.get("vetoes") or []):
                        if v:
                            vetoes_c[v] += 1
                            overall_vetoes[v] += 1
                            item_vetoes.append(f"{role}:{v}")
                flags[role] = p
            if all(flags[r] is not None for r in ("examiner", "native_editor", "learner")):
                rev_all3 += 1
                if all(flags[r] is True for r in ("examiner", "native_editor", "learner")):
                    pass_all3 += 1
                else:
                    if len(failed_examples) < 15:
                        failed_examples.append({
                            "itemId": iid,
                            "kind": it["kind"],
                            "flags": flags,
                            "vetoes": item_vetoes,
                        })

        overall_tot += len(sc_items)
        overall_rev3 += rev_all3
        overall_pass3 += pass_all3

        # Lesson-level learner grammar check for this stage
        sc_lessons = [l for l in lessons if l["stageId"] == scope]
        two_plus_grammar = [
            {"lessonId": l["lessonId"], "newGrammarPoints": lesson_learner_meta[l["lessonId"]].get("newGrammarPoints", [])}
            for l in sc_lessons
            if l["lessonId"] in lesson_learner_meta
            and (
                "L-TWO-NEW-GRAMMAR" in (lesson_learner_meta[l["lessonId"]].get("vetoes") or [])
                or len(lesson_learner_meta[l["lessonId"]].get("newGrammarPoints") or []) >= 2
            )
        ]

        # Objective coverage matrix from Examiner's objectiveIds
        obj_total = 0
        obj_covered_ge2 = 0
        lessons_full_cov = 0
        under_covered = []
        for l in sc_lessons:
            lid = l["lessonId"]
            objs = l.get("objectives", [])
            counts = {o["objectiveId"]: 0 for o in objs}
            for iid in l.get("itemIds", []):
                erow = role_verdicts["examiner"].get(iid) or {}
                for oid in erow.get("objectiveIds") or []:
                    if oid in counts:
                        counts[oid] += 1
            obj_total += len(objs)
            ok_l = True
            for o in objs:
                c = counts[o["objectiveId"]]
                if c >= 2:
                    obj_covered_ge2 += 1
                else:
                    ok_l = False
                    under_covered.append({"lessonId": lid, "objectiveId": o["objectiveId"], "count": c})
            if objs and ok_l:
                lessons_full_cov += 1

        by_stage[scope] = {
            "totalItems": len(sc_items),
            "reviewedByAll3": rev_all3,
            "passAll3Count": pass_all3,
            "passAll3Rate": round(pass_all3 / rev_all3, 4) if rev_all3 else None,
            "rolePassRates": {
                r: round(role_pass[r] / role_cov[r], 4) if role_cov[r] else None
                for r in ("examiner", "native_editor", "learner")
            },
            "roleReviewedCounts": dict(role_cov),
            "roleMeanScores": {
                r: {dk: round(statistics.mean(vals), 2) for dk, vals in dmap.items()}
                for r, dmap in role_dim_sums.items()
            },
            "vetoCounts": dict(vetoes_c),
            "lessonsWithTwoPlusNewGrammar": len(two_plus_grammar),
            "twoPlusNewGrammarLessons": two_plus_grammar,
            "objectiveCoverage": {
                "totalObjectives": obj_total,
                "coveredAtLeast2": obj_covered_ge2,
                "coverageRate": round(obj_covered_ge2 / obj_total, 4) if obj_total else None,
                "lessonsFullCoverage": lessons_full_cov,
                "totalLessons": len(sc_lessons),
                "underCoveredSample": under_covered[:15],
            },
            "failedItemsSample": failed_examples,
        }

    return {
        "overall": {
            "totalItems": overall_tot,
            "reviewedByAll3": overall_rev3,
            "passAll3Count": overall_pass3,
            "passAll3Rate": round(overall_pass3 / overall_rev3, 4) if overall_rev3 else None,
            "vetoCounts": dict(overall_vetoes),
        },
        "byStage": by_stage,
    }


def aggregate_options_only(review_dir: Path, items: List[Dict[str, Any]]) -> Dict[str, Any]:
    units_meta: Dict[str, Tuple[str, Dict[str, Any]]] = {}
    for it in items:
        for u in it["units"]:
            if u.get("optionsOnly"):
                units_meta[f"{it['itemId']}::{u['unitId']}"] = (it["stageId"], u)

    attempts_by_unit: Dict[str, Dict[int, List[int]]] = defaultdict(dict)
    oodir = review_dir / "9_2" / "options_only"
    if oodir.exists():
        for fp in sorted(oodir.glob("*attempt_*_batch_*.json")):
            doc = load_json(fp)
            att = int(doc.get("attempt", 0))
            for g in (doc.get("result") or {}).get("guesses", []):
                uk = g.get("unitKey")
                if uk in units_meta:
                    attempts_by_unit[uk][att] = sorted(int(x) for x in (g.get("choice") or []))

    def eval_scope(unit_keys: List[str]) -> Dict[str, Any]:
        tot_attempts = 0
        tot_hits = 0
        rand_probs: List[float] = []
        leaked_3_of_3: List[str] = []
        covered_units = 0
        for uk in unit_keys:
            _sid, u = units_meta[uk]
            n = len(u.get("options", []))
            if u["type"] == "multi_choice":
                k = len(u["key"])
                rp = 1.0 / math.comb(n, k) if n >= k > 0 else 0.0
                expected = sorted(u["key"])
            else:
                rp = 1.0 / n if n > 0 else 0.0
                expected = [u["key"]]
            att_map = attempts_by_unit.get(uk, {})
            if not att_map:
                continue
            covered_units += 1
            rand_probs.append(rp)
            hits = 0
            for _att, ch in att_map.items():
                tot_attempts += 1
                if ch == expected:
                    tot_hits += 1
                    hits += 1
            if len(att_map) >= 3 and hits == len(att_map):
                leaked_3_of_3.append(uk)
        rand_base = statistics.mean(rand_probs) if rand_probs else 0.0
        guess_rate = (tot_hits / tot_attempts) if tot_attempts else None
        return {
            "totalUnits": len(unit_keys),
            "coveredUnits": covered_units,
            "totalAttempts": tot_attempts,
            "totalHits": tot_hits,
            "randomBaseline": round(rand_base, 4),
            "thresholdMax": round(rand_base + 0.10, 4),
            "guessRate": round(guess_rate, 4) if guess_rate is not None else None,
            "marginOverRandom": round(guess_rate - rand_base, 4) if guess_rate is not None else None,
            "passedThreshold": (guess_rate <= rand_base + 0.10) if guess_rate is not None else None,
            "leaked3of3Count": len(leaked_3_of_3),
            "leaked3of3Sample": leaked_3_of_3[:25],
        }

    by_stage = {}
    for scope in ALL_SCOPES:
        uks = [uk for uk, (sid, _) in units_meta.items() if sid == scope]
        if uks:
            by_stage[scope] = eval_scope(uks)
    return {"overall": eval_scope(list(units_meta.keys())), "byStage": by_stage}


def aggregate_solvability(review_dir: Path, items: List[Dict[str, Any]]) -> Dict[str, Any]:
    units_meta: Dict[str, Tuple[str, Dict[str, Any]]] = {}
    for it in items:
        for u in it["units"]:
            if u.get("solvable"):
                units_meta[f"{it['itemId']}::{u['unitId']}"] = (it["stageId"], u)

    solvers: Dict[str, Dict[int, Dict[str, Any]]] = defaultdict(dict)
    sdir = review_dir / "9_2" / "solvability"
    if sdir.exists():
        for fp in sorted(sdir.glob("solver_*.json")):
            doc = load_json(fp)
            snum = int(doc.get("solver", 0))
            for a in (doc.get("result") or {}).get("answers", []):
                uk = a.get("unitKey")
                if uk in units_meta:
                    solvers[uk][snum] = a

    def eval_scope(uks: List[str]) -> Dict[str, Any]:
        cov = both_ok = both_ev_ok = 0
        fails = []
        for uk in uks:
            _sid, u = units_meta[uk]
            sm = solvers.get(uk, {})
            if 1 not in sm or 2 not in sm:
                continue
            cov += 1
            ok1 = grade_unit(u, sm[1].get("answer"))
            ok2 = grade_unit(u, sm[2].get("answer"))
            ev_ok = evidence_agree(sm[1].get("evidence", ""), sm[2].get("evidence", ""))
            if ok1 and ok2:
                both_ok += 1
                if ev_ok:
                    both_ev_ok += 1
                elif len(fails) < 15:
                    fails.append({"unitKey": uk, "reason": "evidence_disagree", "ev1": sm[1].get("evidence", "")[:80], "ev2": sm[2].get("evidence", "")[:80]})
            elif len(fails) < 15:
                fails.append({"unitKey": uk, "reason": f"wrong(s1={ok1},s2={ok2})", "key": u["key"], "s1": sm[1].get("answer"), "s2": sm[2].get("answer")})
        return {
            "totalSolvableUnits": len(uks),
            "coveredBothSolvers": cov,
            "bothCorrectCount": both_ok,
            "bothCorrectRate": round(both_ok / cov, 4) if cov else None,
            "bothCorrectAndEvidenceAgreeCount": both_ev_ok,
            "bothCorrectAndEvidenceAgreeRate": round(both_ev_ok / cov, 4) if cov else None,
            "failuresSample": fails,
        }

    by_stage = {sc: eval_scope([uk for uk, (sid, _) in units_meta.items() if sid == sc])
                for sc in ALL_SCOPES if any(sid == sc for sid, _ in units_meta.values())}
    return {"overall": eval_scope(list(units_meta.keys())), "byStage": by_stage}


def aggregate_ambiguity(review_dir: Path, items: List[Dict[str, Any]]) -> Dict[str, Any]:
    units_meta = {f"{it['itemId']}::{u['unitId']}": it["stageId"]
                  for it in items for u in it["units"] if u.get("solvable")}
    verdicts: Dict[str, Dict[str, Any]] = {}
    adir = review_dir / "9_2" / "ambiguity"
    if adir.exists():
        for fp in sorted(adir.glob("*.json")):
            doc = load_json(fp)
            for v in (doc.get("result") or {}).get("verdicts", []):
                uk = v.get("unitKey")
                if uk in units_meta:
                    verdicts[uk] = v

    def eval_scope(uks: List[str]) -> Dict[str, Any]:
        cov = [uk for uk in uks if uk in verdicts]
        amb = [verdicts[uk] for uk in cov if verdicts[uk].get("ambiguous")]
        return {
            "totalUnits": len(uks),
            "coveredUnits": len(cov),
            "ambiguousCount": len(amb),
            "ambiguousRate": round(len(amb) / len(cov), 4) if cov else None,
            "ambiguousSample": [{"unitKey": a["unitKey"], "alt": a.get("alternativeAnswer", ""), "arg": a.get("counterArgument", "")[:100]} for a in amb[:15]],
        }

    by_stage = {sc: eval_scope([uk for uk, sid in units_meta.items() if sid == sc])
                for sc in ALL_SCOPES if any(sid == sc for sid in units_meta.values())}
    return {"overall": eval_scope(list(units_meta.keys())), "byStage": by_stage}


def aggregate_level_match(review_dir: Path, items: List[Dict[str, Any]]) -> Dict[str, Any]:
    item_stage = {it["itemId"]: it["stageId"] for it in items if it["kind"] != "vocab_entry" and it["stageId"] != "placement"}
    verdicts: Dict[str, Dict[str, Any]] = {}
    ldir = review_dir / "9_2" / "level_match"
    if ldir.exists():
        for fp in sorted(ldir.glob("*.json")):
            doc = load_json(fp)
            for r in (doc.get("result") or {}).get("items", []):
                iid = r.get("itemId")
                if iid in item_stage:
                    verdicts[iid] = r

    def eval_scope(iids: List[str]) -> Dict[str, Any]:
        cov = [iid for iid in iids if iid in verdicts]
        bt_counts = Counter(verdicts[iid].get("blockerType", "unknown") for iid in cov)
        ok = sum(1 for iid in cov if verdicts[iid].get("blockerType") in ("none", "target_skill"))
        stuck = Counter(w.lower() for iid in cov for w in (verdicts[iid].get("stuckWords") or []) if w)
        return {
            "totalItems": len(iids),
            "coveredItems": len(cov),
            "passCount": ok,
            "passRate": round(ok / len(cov), 4) if cov else None,
            "failCount": len(cov) - ok,
            "byBlockerType": dict(bt_counts),
            "topStuckWords": stuck.most_common(15),
        }

    by_stage = {sc: eval_scope([iid for iid, sid in item_stage.items() if sid == sc]) for sc in STAGE_IDS}
    return {"overall": eval_scope(list(item_stage.keys())), "byStage": by_stage}


def aggregate_backtranslate(review_dir: Path, items: List[Dict[str, Any]]) -> Dict[str, Any]:
    bt_stage = {it["itemId"]: it["stageId"] for it in items if it["kind"] == "dual_mode_sentence_builder"}
    checks: Dict[str, Dict[str, Any]] = {}
    bdir = review_dir / "9_3" / "backtranslate"
    if bdir.exists():
        for fp in sorted(bdir.glob("*batch_*.json")):
            doc = load_json(fp)
            for c in (doc.get("result") or {}).get("checks", []):
                iid = c.get("itemId")
                if iid in bt_stage:
                    checks[iid] = c

    def eval_scope(iids: List[str]) -> Dict[str, Any]:
        cov = [iid for iid in iids if iid in checks]
        ok = [iid for iid in cov if checks[iid].get("consistent")]
        bad = [checks[iid] for iid in cov if not checks[iid].get("consistent")]
        return {
            "totalItems": len(iids),
            "coveredItems": len(cov),
            "consistentCount": len(ok),
            "consistentRate": round(len(ok) / len(cov), 4) if cov else None,
            "inconsistentCount": len(bad),
            "inconsistentSample": [{"itemId": b["itemId"], "backTranslation": b.get("backTranslation", ""), "reason": b.get("mismatchReason", "")[:100]} for b in bad[:15]],
        }

    by_stage = {sc: eval_scope([iid for iid, sid in bt_stage.items() if sid == sc])
                for sc in STAGE_IDS if any(sid == sc for sid in bt_stage.values())}
    return {"overall": eval_scope(list(bt_stage.keys())), "byStage": by_stage}


def aggregate_audit_9_7(review_dir: Path, min_score: int) -> Dict[str, Any]:
    adir = review_dir / "9_7_audit"
    if not adir.exists():
        return {}
    out = {}
    for sdir in sorted(adir.iterdir()):
        if not sdir.is_dir():
            continue
        sid = sdir.name
        sample_file = sdir / "sample_ids.json"
        if not sample_file.exists():
            continue
        sample_ids = load_json(sample_file).get("sampleIds", [])
        vetoed = set()
        for role in ("examiner", "native_editor", "learner"):
            rf = sdir / f"9_1_{role}.json"
            if not rf.exists():
                continue
            for row in (load_json(rf).get("result") or {}).get("items", []):
                iid = row.get("itemId")
                scores = row.get("scores") or {}
                if (row.get("vetoes") or []) or (scores and min(scores.values()) < min_score):
                    vetoed.add(iid)
        amb_f = sdir / "9_2_ambiguity.json"
        if amb_f.exists():
            for v in (load_json(amb_f).get("result") or {}).get("verdicts", []):
                if v.get("ambiguous"):
                    vetoed.add(v.get("unitKey", "").split("::", 1)[0])
        rate = round(len(vetoed) / len(sample_ids), 4) if sample_ids else None
        out[sid] = {
            "sampledCount": len(sample_ids),
            "vetoedCount": len(vetoed),
            "vetoRate": rate,
            "passed": (rate <= 0.05) if rate is not None else None,
        }
    return out


def render_markdown(summary: Dict[str, Any]) -> str:
    obj = summary["objective"]
    r91 = summary["review_9_1"]
    oo = summary["sim_9_2"]["options_only"]
    sol = summary["sim_9_2"]["solvability"]
    amb = summary["sim_9_2"]["ambiguity"]
    lm = summary["sim_9_2"]["level_match"]
    bt = summary["backtranslate_9_3"]

    def pct(v: Optional[float]) -> str:
        return "N/A" if v is None else f"{v * 100:.1f}%"

    lines = [
        f"# Quality Baseline / Evaluation Summary: `{summary['label']}`",
        "",
        f"- **Rubric fingerprint**: `{summary['rubricFingerprint']}`",
        f"- **Lint 13 rules**: `{obj['lint13']['passedCount']}/{obj['lint13']['totalRules']}` PASS",
        f"- **Harper (British)**: `{obj['harper']['totalIssues']}` issues across `{obj['harper']['checkedTexts']}` English texts",
        f"- **cmudict syllables / stress mismatches**: `{obj['syllablesAndStress']['syllableMismatchesCount']}` / `{obj['syllablesAndStress']['stressMismatchesCount']}` (out of `{obj['syllablesAndStress']['inCmudict']}` covered)",
        f"- **Morpheme whitelist violations**: `{obj['morphemeWhitelist']['violationsCount']}` / `{obj['morphemeWhitelist']['withMorphemeSplit']}` splits",
        f"- **9.1 3-Reviewer First-Pass Rate (overall)**: `{pct(r91['overall']['passAll3Rate'])}` (`{r91['overall']['passAll3Count']}/{r91['overall']['reviewedByAll3']}`)",
        f"- **9.2 Options-Only Guess Rate (overall)**: `{pct(oo['overall']['guessRate'])}` vs random `{pct(oo['overall']['randomBaseline'])}` (threshold ≤ `{pct(oo['overall']['thresholdMax'])}`), 3/3 leaked units: `{oo['overall']['leaked3of3Count']}`",
        f"- **9.2 Solvability (2 solvers + evidence agree)**: `{pct(sol['overall']['bothCorrectAndEvidenceAgreeRate'])}` (both correct: `{pct(sol['overall']['bothCorrectRate'])}`)",
        f"- **9.2 Ambiguity Rate**: `{pct(amb['overall']['ambiguousRate'])}` (`{amb['overall']['ambiguousCount']}/{amb['overall']['coveredUnits']}`)",
        f"- **9.2 Level-Match Pass Rate**: `{pct(lm['overall']['passRate'])}` (`{lm['overall']['passCount']}/{lm['overall']['coveredItems']}`)",
        f"- **9.3 Back-Translation Consistency**: `{pct(bt['overall']['consistentRate'])}` (`{bt['overall']['consistentCount']}/{bt['overall']['coveredItems']}`)",
        "",
        "## Per-Stage Breakdown",
        "",
        "| Stage | Drills | mrWC (med) | sentLen | 9.1 Pass | ObjCov ≥2 | OptOnly (rand+10%) | 3/3 Leak | Solv+Ev | Ambig | LvlMatch | BackTr | Harper | CEFR Unglossed | Syl/Str | MorphViol |",
        "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
    ]
    for sid in STAGE_IDS:
        q = obj["quantityAndGradient"]["byStage"][sid]
        c = obj["cefr"][sid]
        h = obj["harper"]["byStage"][sid]["totalIssues"]
        ss = obj["syllablesAndStress"]["byStage"][sid]
        mw = obj["morphemeWhitelist"]["byStage"][sid]
        s91 = r91["byStage"].get(sid, {})
        soo = oo["byStage"].get(sid, {})
        ssol = sol["byStage"].get(sid, {})
        samb = amb["byStage"].get(sid, {})
        slm = lm["byStage"].get(sid, {})
        sbt = bt["byStage"].get(sid, {})
        oc = s91.get("objectiveCoverage") or {}
        lines.append(
            f"| {sid} | {q['totalDrills']} | {q['microReadingWC']['median']} | {q['sentenceLengthWC']['median']} | "
            f"{pct(s91.get('passAll3Rate'))} | {oc.get('coveredAtLeast2', 0)}/{oc.get('totalObjectives', 0)} | "
            f"{pct(soo.get('guessRate'))} ({pct(soo.get('thresholdMax'))}) | {soo.get('leaked3of3Count', 0)} | "
            f"{pct(ssol.get('bothCorrectAndEvidenceAgreeRate'))} | {samb.get('ambiguousCount', 0)} | "
            f"{pct(slm.get('passRate'))} | {pct(sbt.get('consistentRate'))} | {h} | "
            f"{c['microReadingUnglossedMean']*100:.1f}% (≤{c['threshold']*100:.0f}%) | "
            f"{ss['syllableMismatches']}/{ss['stressMismatches']} | {mw['violations']} |"
        )
    if "placement" in r91["byStage"]:
        p91 = r91["byStage"]["placement"]
        poo = oo["byStage"].get("placement", {})
        psol = sol["byStage"].get("placement", {})
        pamb = amb["byStage"].get("placement", {})
        ph = obj["harper"]["byStage"]["placement"]["totalIssues"]
        lines.append(
            f"| placement | 48 | — | — | {pct(p91.get('passAll3Rate'))} | — | "
            f"{pct(poo.get('guessRate'))} ({pct(poo.get('thresholdMax'))}) | {poo.get('leaked3of3Count', 0)} | "
            f"{pct(psol.get('bothCorrectAndEvidenceAgreeRate'))} | {pamb.get('ambiguousCount', 0)} | — | — | {ph} | — | — | — |"
        )
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--label", required=True)
    a = ap.parse_args()

    cfg = load_config()
    min_score = int(cfg["thresholds"]["review_pass_min_dim_score"])
    snap_dir = CACHE_DIR / "snapshots" / a.label
    rev_dir = REVIEW_DIR / a.label

    items = load_json(snap_dir / "items.json")
    lessons = load_json(snap_dir / "lessons.json")
    objective = load_json(snap_dir / "objective_metrics.json")

    r91 = aggregate_9_1(rev_dir, items, lessons, min_score)
    sim92 = {
        "options_only": aggregate_options_only(rev_dir, items),
        "solvability": aggregate_solvability(rev_dir, items),
        "ambiguity": aggregate_ambiguity(rev_dir, items),
        "level_match": aggregate_level_match(rev_dir, items),
    }
    bt93 = aggregate_backtranslate(rev_dir, items)
    audit97 = aggregate_audit_9_7(rev_dir, min_score)

    summary = {
        "label": a.label,
        "rubricFingerprint": rubric_fingerprint(),
        "configThresholds": cfg["thresholds"],
        "objective": objective,
        "review_9_1": r91,
        "sim_9_2": sim92,
        "backtranslate_9_3": bt93,
        "audit_9_7": audit97,
    }
    dump_json(rev_dir / "summary.json", summary)
    md = render_markdown(summary)
    (rev_dir / "SUMMARY.md").write_text(md, encoding="utf-8")
    print(md)
    print(f"Saved -> {rev_dir / 'summary.json'} & {rev_dir / 'SUMMARY.md'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
