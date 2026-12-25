#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Section 9.5 No-Regression Gate Comparator.

Compares a candidate stage (or all stages) against the committed old-content baseline
(`scripts/resources/review/old_v7/summary.json`) and absolute §9.1-§9.7 thresholds.

Exit code:
  0 = ALL gates PASSED (eligible for release)
  1 = ONE OR MORE gates FAILED (keep old content for this stage; do NOT lower thresholds!)

Usage:
  python3 scripts/resources/quality/gate.py --baseline scripts/resources/review/old_v7/summary.json \
      --candidate scripts/resources/review/<label>/summary.json --stage stage_1
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path
from typing import Any, Dict, List, Tuple

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qlib import STAGE_IDS, load_json  # noqa: E402


def check_stage(base: Dict[str, Any], cand: Dict[str, Any], sid: str, require_audio: bool) -> List[Tuple[str, bool, str]]:
    checks: List[Tuple[str, bool, str]] = []

    bq = base["objective"]["quantityAndGradient"]["byStage"][sid]
    cq = cand["objective"]["quantityAndGradient"]["byStage"][sid]

    # 1. Quantity: every lesson drill count >= baseline & total drills >= baseline
    less_lessons = [
        f"{lid}({cq['drillsPerLesson'].get(lid, 0)}<{cnt})"
        for lid, cnt in bq["drillsPerLesson"].items()
        if cq["drillsPerLesson"].get(lid, 0) < cnt
    ]
    qty_ok = (cq["totalDrills"] >= bq["totalDrills"]) and (len(less_lessons) == 0)
    checks.append((
        "9.5 题量 (drills ≥ baseline)",
        qty_ok,
        f"cand={cq['totalDrills']} vs base={bq['totalDrills']}" + (f" | regressions: {less_lessons}" if less_lessons else ""),
    ))

    # 2. Objective coverage: every objective covered by >= 2 items
    cov = cand["review_9_1"]["byStage"].get(sid, {}).get("objectiveCoverage") or {}
    cov_ok = (cov.get("totalObjectives", 0) > 0) and (cov.get("coveredAtLeast2", 0) == cov.get("totalObjectives", 0))
    checks.append((
        "9.5 考点覆盖 (每目标 ≥ 2 题)",
        cov_ok,
        f"{cov.get('coveredAtLeast2', 0)}/{cov.get('totalObjectives', 0)} objectives (base={base['review_9_1']['byStage'].get(sid, {}).get('objectiveCoverage', {}).get('coveredAtLeast2', 0)}/{base['review_9_1']['byStage'].get(sid, {}).get('objectiveCoverage', {}).get('totalObjectives', 0)})",
    ))

    # 3. Options-only leak rate <= baseline AND <= random + 10% AND 3/3 leaked == 0
    boo = base["sim_9_2"]["options_only"]["byStage"].get(sid, {})
    coo = cand["sim_9_2"]["options_only"]["byStage"].get(sid, {})
    cg = coo.get("guessRate")
    bg = boo.get("guessRate")
    cthr = coo.get("thresholdMax", 1.0)
    cleak = coo.get("leaked3of3Count", 0)
    oo_ok = (cg is not None) and (cg <= cthr) and (bg is None or cg <= bg) and (cleak == 0)
    checks.append((
        "9.5 泄题率 (≤旧版 & ≤随机+10% & 0单题3/3)",
        oo_ok,
        f"cand={cg} (thr≤{cthr}, 3/3={cleak}) vs base={bg} (3/3={boo.get('leaked3of3Count')})",
    ))

    # 4. Language quality: Harper == 0 AND 9.1 first-pass rate >= 80%
    ch = cand["objective"]["harper"]["byStage"][sid]["totalIssues"]
    bh = base["objective"]["harper"]["byStage"][sid]["totalIssues"]
    checks.append(("9.5 Harper 语法错误 = 0", ch == 0, f"cand={ch} vs base={bh}"))

    c91 = cand["review_9_1"]["byStage"].get(sid, {})
    b91 = base["review_9_1"]["byStage"].get(sid, {})
    cp91 = c91.get("passAll3Rate")
    checks.append((
        "9.5 9.1 一次通过率 ≥ 80%",
        (cp91 is not None) and (cp91 >= 0.80),
        f"cand={cp91} vs base={b91.get('passAll3Rate')}",
    ))

    # 5. Student simulation (9.2): solvability + evidence, ambiguity == 0, level-match == 0 fails
    csol = cand["sim_9_2"]["solvability"]["byStage"].get(sid, {})
    bsol = base["sim_9_2"]["solvability"]["byStage"].get(sid, {})
    cs_rate = csol.get("bothCorrectAndEvidenceAgreeRate")
    checks.append((
        "9.2 可解性 (2答题者均对且证据一致 = 100%)",
        (cs_rate is not None) and (cs_rate >= 1.0),
        f"cand={cs_rate} vs base={bsol.get('bothCorrectAndEvidenceAgreeRate')}",
    ))

    camb = cand["sim_9_2"]["ambiguity"]["byStage"].get(sid, {})
    bamb = base["sim_9_2"]["ambiguity"]["byStage"].get(sid, {})
    checks.append((
        "9.2 歧义题 = 0",
        camb.get("ambiguousCount", 1) == 0,
        f"cand={camb.get('ambiguousCount')} vs base={bamb.get('ambiguousCount')}",
    ))

    clm = cand["sim_9_2"]["level_match"]["byStage"].get(sid, {})
    blm = base["sim_9_2"]["level_match"]["byStage"].get(sid, {})
    checks.append((
        "9.2 水平匹配超纲卡点 = 0",
        clm.get("failCount", 1) == 0,
        f"cand_fails={clm.get('failCount')} vs base_fails={blm.get('failCount')}",
    ))

    # 6. Objective 9.3: cmudict, morpheme whitelist, CEFR, back-translation, lint13
    css = cand["objective"]["syllablesAndStress"]["byStage"][sid]
    bss = base["objective"]["syllablesAndStress"]["byStage"][sid]
    checks.append((
        "9.3 音节与重音 (cmudict 偏差 = 0)",
        css["syllableMismatches"] == 0 and css["stressMismatches"] == 0,
        f"cand syl={css['syllableMismatches']}/str={css['stressMismatches']} vs base syl={bss['syllableMismatches']}/str={bss['stressMismatches']}",
    ))

    cmw = cand["objective"]["morphemeWhitelist"]["byStage"][sid]
    bmw = base["objective"]["morphemeWhitelist"]["byStage"][sid]
    checks.append((
        "9.3 词根词缀白名单违规 = 0",
        cmw["violations"] == 0,
        f"cand={cmw['violations']} vs base={bmw['violations']}",
    ))

    ccefr = cand["objective"]["cefr"][sid]
    bcefr = base["objective"]["cefr"][sid]
    cefr_ok = ccefr["allPassUnglossedCount"] == ccefr["allTotalTexts"]
    checks.append((
        f"9.3/L-CEFR 超纲词未注释率 ≤ {ccefr['threshold']*100:.0f}%",
        cefr_ok,
        f"cand={ccefr['allPassUnglossedCount']}/{ccefr['allTotalTexts']} (mean={ccefr['microReadingUnglossedMean']*100:.1f}%) vs base={bcefr['allPassUnglossedCount']}/{bcefr['allTotalTexts']} (mean={bcefr['microReadingUnglossedMean']*100:.1f}%)",
    ))

    cbt = cand["backtranslate_9_3"]["byStage"].get(sid)
    if cbt:
        checks.append((
            "9.3 中译英回译不一致 = 0",
            cbt.get("inconsistentCount", 1) == 0,
            f"cand={cbt.get('inconsistentCount')}/{cbt.get('coveredItems')}",
        ))

    checks.append((
        "9.3 lint_content.py 全量通过",
        bool(cand["objective"]["lint13"]["allPassed"]),
        f"{cand['objective']['lint13']['passedCount']}/{cand['objective']['lint13']['totalRules']}",
    ))

    # 7. Progression gradient
    cg_chk = cand["objective"]["quantityAndGradient"]["gradientChecks"]
    checks.append((
        "9.5 难度坡度 (篇幅与句长递增无倒退)",
        bool(cg_chk["microReadingMonotonic"] and cg_chk["sentenceLenNonDecreasing"]),
        f"mrWC={cg_chk['microReadingMedian_S1_S2_S3_S6']}, sentLen={cg_chk['sentenceLenMedian_S1_S2_S3_S6']}",
    ))

    # 8. Audio QC (9.4)
    if require_audio:
        aq_root = cand["objective"].get("audioQC") or {}
        aq = (aq_root.get("byStage") or {}).get(sid) or aq_root
        a_ok = (
            bool(aq.get("allPassed", True))
            and aq.get("wer") is not None
            and aq["wer"] <= 0.05
            and aq.get("answerWordAccuracy") == 1.0
            and aq.get("boundaryCuts", 0) == 0
        )
        checks.append(("9.5/9.4 听力音频质检 (WER ≤ 5%, 答案词 100%)", a_ok, f"audioQC={aq}"))

    # 9. Stage-end 10% fresh audit (9.7)
    a97 = (cand.get("audit_9_7") or {}).get(sid)
    if a97:
        checks.append((
            "9.7 阶段末 10% 抽检否决率 ≤ 5%",
            bool(a97.get("passed")),
            f"vetoed={a97.get('vetoedCount')}/{a97.get('sampledCount')} ({a97.get('vetoRate')})",
        ))

    return checks


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--baseline", required=True)
    ap.add_argument("--candidate", required=True)
    ap.add_argument("--stage", default="all", help="stage_1..stage_6 or all")
    ap.add_argument("--require-audio", action="store_true")
    a = ap.parse_args()

    base = load_json(Path(a.baseline))
    cand = load_json(Path(a.candidate))

    if base.get("rubricFingerprint") != cand.get("rubricFingerprint"):
        print(
            f"[WARN] rubricFingerprint differs: baseline={base.get('rubricFingerprint')} vs candidate={cand.get('rubricFingerprint')}"
        )

    stages = STAGE_IDS if a.stage == "all" else [a.stage]
    any_fail = False
    for sid in stages:
        print(f"\n==================== NO-REGRESSION GATE: {sid} ====================")
        results = check_stage(base, cand, sid, a.require_audio)
        st_pass = sum(1 for _, ok, _ in results if ok)
        for name, ok, detail in results:
            badge = "PASS" if ok else "FAIL"
            if not ok:
                any_fail = True
            print(f"  [{badge}] {name:<44} | {detail}")
        print(f"  --> {sid}: {st_pass}/{len(results)} gates passed {'✅' if st_pass == len(results) else '❌ (KEEP OLD CONTENT)'}")

    return 1 if any_fail else 0


if __name__ == "__main__":
    sys.exit(main())
