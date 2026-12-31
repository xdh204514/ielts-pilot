#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Unit tests for the §9 automatic quality system (qlib, aggregate_scores, objective_metrics, gate)."""

import copy
import sys
import unittest
from pathlib import Path

QDIR = Path(__file__).resolve().parent
sys.path.insert(0, str(QDIR))

import aggregate_scores as agg  # noqa: E402
import gate  # noqa: E402
import objective_metrics as obj  # noqa: E402
import qlib  # noqa: E402


class TestQlib(unittest.TestCase):
    def test_evidence_agree_english_and_chinese(self):
        self.assertTrue(qlib.evidence_agree(
            "先把主谓宾立稳，再按【方向/地点 ➔ 方式 ➔ 时间】依次挂在句尾！",
            "先把主谓宾立稳，再按【方向/地点 ➔ 方式 ➔ 时间】依次挂在句尾！",
        ))
        self.assertTrue(qlib.evidence_agree(
            "seasonal rainfall in the basin did not fluctuate between 1990 and 2020",
            "While seasonal rainfall in the basin did not fluctuate between 1990 and 2020, deep groundwater declined.",
        ))
        self.assertFalse(qlib.evidence_agree(
            "Rainfall remained stable over thirty years.",
            "Solar-powered ground radar locates endangered chambers.",
        ))


class TestGrading(unittest.TestCase):
    def test_grade_unit_types(self):
        self.assertTrue(agg.grade_unit({"type": "choice", "key": 2}, "2"))
        self.assertTrue(agg.grade_unit({"type": "choice", "key": 2}, "C"))
        self.assertFalse(agg.grade_unit({"type": "choice", "key": 2}, "0"))
        self.assertTrue(agg.grade_unit({"type": "multi_choice", "key": [1, 3]}, "3, 1"))
        self.assertTrue(agg.grade_unit({"type": "indices", "key": [0, 4]}, [4, 0]))
        self.assertTrue(agg.grade_unit({"type": "text", "key": ["pigments"]}, "Pigments."))
        self.assertTrue(agg.grade_unit({"type": "order", "key": "Birds fly south."}, "birds fly south"))


class TestObjectiveHelpers(unittest.TestCase):
    def test_ipa_stress_index(self):
        self.assertEqual(obj.ipa_primary_stress_index("/ˈæksent/"), 0)
        self.assertEqual(obj.ipa_primary_stress_index("/prəˌnʌnsiˈeɪʃn/"), 3)
        self.assertEqual(obj.ipa_primary_stress_index("/ˌpaɪəˈnɪə(r)/"), 2)
        self.assertEqual(obj.ipa_primary_stress_index("/ˌsɪmlˈteɪniəs/"), 2)

    def test_cefr_lookup_uk_us_and_inflections(self):
        cefr_map = {"center": "A1", "organize": "B1", "study": "A1", "run": "A1"}
        self.assertEqual(obj.lookup_cefr("centre", cefr_map), "A1")
        self.assertEqual(obj.lookup_cefr("organised", cefr_map), "B1")
        self.assertEqual(obj.lookup_cefr("studies", cefr_map), "A1")
        self.assertEqual(obj.lookup_cefr("ran", cefr_map), "A1")


class TestRegressionGate(unittest.TestCase):
    def _mock_summary(self, *, drills=40, cov=24, guess=0.35, leak=0, harper=0, pass91=0.90,
                      solv=1.0, amb=0, lm_fail=0, syl=0, stress=0, morph=0, cefr_pass=8, bt_bad=0):
        return {
            "rubricFingerprint": "abc",
            "objective": {
                "lint13": {"allPassed": True, "passedCount": 13, "totalRules": 13},
                "harper": {"byStage": {"stage_1": {"totalIssues": harper}}},
                "syllablesAndStress": {"byStage": {"stage_1": {"syllableMismatches": syl, "stressMismatches": stress}}},
                "morphemeWhitelist": {"byStage": {"stage_1": {"violations": morph}}},
                "cefr": {"stage_1": {"threshold": 0.02, "allPassUnglossedCount": cefr_pass, "allTotalTexts": 8, "microReadingUnglossedMean": 0.01}},
                "quantityAndGradient": {
                    "byStage": {"stage_1": {"totalDrills": drills, "drillsPerLesson": {"L1.1": drills}}},
                    "gradientChecks": {
                        "microReadingMonotonic": True,
                        "sentenceLenNonDecreasing": True,
                        "microReadingMedian_S1_S2_S3_S6": [60, 95, 172, 832],
                        "sentenceLenMedian_S1_S2_S3_S6": [13.5, 19, 23, 28],
                    },
                },
                "audioQC": {"wer": 0.02, "answerWordAccuracy": 1.0},
            },
            "review_9_1": {
                "byStage": {"stage_1": {
                    "passAll3Rate": pass91,
                    "objectiveCoverage": {"totalObjectives": 24, "coveredAtLeast2": cov},
                }}
            },
            "sim_9_2": {
                "options_only": {"byStage": {"stage_1": {"guessRate": guess, "thresholdMax": 0.4333, "leaked3of3Count": leak}}},
                "solvability": {"byStage": {"stage_1": {"bothCorrectAndEvidenceAgreeRate": solv}}},
                "ambiguity": {"byStage": {"stage_1": {"ambiguousCount": amb}}},
                "level_match": {"byStage": {"stage_1": {"failCount": lm_fail}}},
            },
            "backtranslate_9_3": {"byStage": {"stage_1": {"inconsistentCount": bt_bad, "coveredItems": 13}}},
            "audit_9_7": {"stage_1": {"sampledCount": 14, "vetoedCount": 0, "vetoRate": 0.0, "passed": True}},
        }

    def test_gate_passes_clean_candidate(self):
        base = self._mock_summary(guess=0.875, leak=28, harper=6, pass91=0.626)
        cand = self._mock_summary()
        results = gate.check_stage(base, cand, "stage_1", require_audio=True)
        self.assertTrue(all(ok for _, ok, _ in results), [r for r in results if not r[1]])

    def test_gate_rejects_regression_or_threshold_breach(self):
        base = self._mock_summary(drills=40, guess=0.40)
        cand = self._mock_summary(drills=39, guess=0.41, harper=1, pass91=0.79)
        results = dict((name, ok) for name, ok, _ in gate.check_stage(base, cand, "stage_1", require_audio=False))
        self.assertFalse(results["9.5 题量 (drills ≥ baseline)"])
        self.assertFalse(results["9.5 泄题率 (≤旧版 & ≤随机+10% & 0单题3/3)"])
        self.assertFalse(results["9.5 Harper 语法错误 = 0"])
        self.assertFalse(results["9.5 9.1 一次通过率 ≥ 80%"])


class TestV10RedTeamTextGuards(unittest.TestCase):
    def test_internal_ticket_and_dangling_clause_guards(self):
        import json as _json

        scripts_dir = QDIR.parent.parent
        if str(scripts_dir) not in sys.path:
            sys.path.insert(0, str(scripts_dir))
        import lint_content as lc

        # Guard 1: Synthetic internal ticket / WP / ADR leaks must be caught
        bad_tickets = {
            "subtitleZh": "攻克 P1-04 价值判断跑题重灾区",
            "badge": "价值判断核（P0-09）",
            "notes": ["参见 WP-5F 与 WP-Final 总装", "遵循 ADR-06 词源白名单", "修补 P2-01 排课"],
        }
        ticket_hits = lc.find_internal_ticket_leaks(bad_tickets)
        self.assertEqual(len(ticket_hits), 5)
        # Valid unit codes (P01..P06, G01..G14, IW08) must NOT false-positive
        clean_codes = {
            "unitId": "P04",
            "labelZh": "回看 G01 单谓语切片与 IW08 价值判断核心",
        }
        self.assertEqual(lc.find_internal_ticket_leaks(clean_codes), [])

        # Guard 2: Synthetic dangling truncated subordinate clauses must be caught
        bad_dangling = {
            "a": "当原文使用准否定词（rarely / seldom）时。",
            "b": "讨论你不完全认同的那一方（通常放主体段一）时。",
            "c": "如果题干只问趋势好坏而非原因时",
            "d": "前一句完整结束。当“旧缺陷段”与“新对策段”共享同一话题词时。",
            "e": "第一分句正常；一旦考生在第二段擅自改提政府立法对策时。",
        }
        dangling_hits = lc.find_dangling_subordinate_clauses(bad_dangling)
        self.assertEqual(len(dangling_hits), 5)

        good_sentences = {
            "a": "当原文使用准否定词时，必须同步反转极性。",
            "b": "讨论你不完全认同的那一方时，先作一分让步再转折反驳。",
            "c": "前一句完整结束。当两个段落共享同一话题词时，优先抓转折后的主旨。",
        }
        self.assertEqual(lc.find_dangling_subordinate_clauses(good_sentences), [])

        # Verify 0 hits across all compiled V10 JSON packs on disk
        v8_dir = scripts_dir.parent / "web" / "public" / "packs" / "v8"
        for pack_file in lc.V10_ALL_PACK_FILES:
            p = v8_dir / pack_file
            if p.exists():
                data = _json.loads(p.read_text(encoding="utf-8"))
                self.assertEqual(lc.find_internal_ticket_leaks(data), [], f"Ticket leak in {pack_file}")
                self.assertEqual(lc.find_dangling_subordinate_clauses(data), [], f"Dangling clause in {pack_file}")


if __name__ == "__main__":
    unittest.main()
