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

    def test_v10_0_1_hyperbole_surgery_blind_listen_and_strawman_guards(self):
        scripts_dir = QDIR.parent.parent
        if str(scripts_dir) not in sys.path:
            sys.path.insert(0, str(scripts_dir))
        import lint_content as lc

        # 1. V10_BANNED_HYPERBOLE_RE & find_v10_banned_hyperbole
        hyp_hits = lc.find_v10_banned_hyperbole(
            {
                "titleZh": "告别万能模板与秒杀口诀",
                "note": "一键通杀所有长难句，达成完美衔接",
                "clean": "借助介词边界切分主干与修饰成分",
                "source": {"origin": "完美豁免元数据"},
            }
        )
        self.assertEqual([tok for _, tok, _ in hyp_hits], ["万能", "秒杀", "一键", "通杀", "完美"])

        # 2. L-V10-SURGERY: cartoon cliche, place swap, conclusion->concession, missing stance, C2 stuffing
        bad_critique = {
            "title": "太空探索开头首段手术",
            "promptContextZh": "Task 2 开头与结论立场对位",
            "draftBefore": (
                "With the rapid development of modern society, space exploration is a double-edged sword. "
                "Riverside Library in my city centre has many quiet wooden desks and history books. "
                "In a nutshell, governments should spend tax money carefully."
            ),
            "draftAfter": (
                "Escalating fiscal pressures have prompted intense scrutiny over orbital research budgets. "
                "Converted canal brick warehouses feature tall arched skylights across upstairs balconies. "
                "Nevertheless, satellite meteorology observation generates indispensable spillover benefits."
            ),
            "surgeryPoints": [
                {
                    "pointId": "p1",
                    "flawedSpan": "With the rapid development of modern society, space exploration is a double-edged sword.",
                    "occurrence": 1,
                    "upgradedSpan": "Escalating fiscal pressures have prompted intense scrutiny over orbital research budgets.",
                    "upgradedOccurrence": 1,
                },
                {
                    "pointId": "p2",
                    "flawedSpan": "In a nutshell, governments should spend tax money carefully.",
                    "occurrence": 1,
                    "upgradedSpan": "Nevertheless, satellite meteorology observation generates indispensable spillover benefits.",
                    "upgradedOccurrence": 1,
                },
            ],
        }
        surg_issues = lc.audit_v10_before_after_critique("IW12", bad_critique)
        surg_reasons = "\n".join(r for _, r in surg_issues)
        self.assertIn("恶俗模板套话", surg_reasons)
        self.assertIn("结尾总结句被篡改为非结尾", surg_reasons)
        self.assertIn("核心话题词干保留率", surg_reasons)
        self.assertIn("缺少显式立场标记", surg_reasons)
        self.assertIn("scrutiny over", surg_reasons)
        self.assertIn("连续堆砌 >=4 个长词", surg_reasons)

        clean_critique = {
            "title": "太空探索与民生拨款首段手术",
            "promptContextZh": "Task 2 首段显式立场升格",
            "draftBefore": (
                "Many people argue governments should fund space research instead of public hospitals. "
                "In conclusion, public funds should support earth welfare first while keeping satellite research."
            ),
            "draftAfter": (
                "While critics argue that governments should prioritise underfunded public hospitals over space programmes, "
                "I contend that modest satellite budgets and domestic welfare ought to be funded in tandem. "
                "In conclusion, fiscal policy should protect essential healthcare first while funding practical satellite work."
            ),
            "surgeryPoints": [
                {
                    "pointId": "p1",
                    "flawedSpan": "Many people argue governments should fund space research instead of public hospitals.",
                    "occurrence": 1,
                    "upgradedSpan": "While critics argue that governments should prioritise underfunded public hospitals over space programmes,",
                    "upgradedOccurrence": 1,
                },
                {
                    "pointId": "p2",
                    "flawedSpan": "In conclusion, public funds should support earth welfare first while keeping satellite research.",
                    "occurrence": 1,
                    "upgradedSpan": "In conclusion, fiscal policy should protect essential healthcare first while funding practical satellite work.",
                    "upgradedOccurrence": 1,
                },
            ],
        }
        self.assertEqual(lc.audit_v10_before_after_critique("IW12", clean_critique), [])

        # 3. L-V10-BLIND-LISTEN: Step 1 quickCheck requirement + 5-gram & hyphenated spelling leak guards
        bad_listening_we = {
            "exampleId": "il01_we",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "contextPassageOrTranscript": (
                "Receptionist: Could you spell your surname?\n"
                "Caller: Yes, it is B-R-A-I-T-H-W-A-I-T-E, and our minimum of four students applies on weekdays."
            ),
            "steps": [
                {"stepId": "s1", "stepBadge": "盲听初判", "instructionZh": "先听整段录音抓主干。"},
                {
                    "stepId": "s2",
                    "stepBadge": "拼写核对",
                    "instructionZh": "注意来电者逐字母拼出了 B-R-A-I-T-H-W-A-I-T-E。",
                    "eliminatedDistractors": [
                        {
                            "label": "4 students",
                            "trapTypeZh": "人数限定",
                            "reasonZh": "录音原话 minimum of four students applies on weekdays 仅针对工作日。",
                        }
                    ],
                },
                {"stepId": "s3", "stepBadge": "终审", "instructionZh": "锁定周末班人数。"},
                {"stepId": "s4", "stepBadge": "台词揭晓", "instructionZh": "对照完整台词 B-R-A-I-T-H-W-A-I-T-E。"},
            ],
        }
        blind_issues = lc.audit_v10_blind_listening_worked_example("IL01", bad_listening_we)
        blind_labels = [lbl for lbl, _ in blind_issues]
        self.assertIn("IL01:we:step1", blind_labels)
        self.assertIn("IL01:we:step2:instructionZh", blind_labels)
        self.assertIn("IL01:we:step2:elim0.reasonZh", blind_labels)
        self.assertFalse(any("step4" in lbl for lbl in blind_labels))

        clean_listening_we = {
            "exampleId": "il01_we_ok",
            "modality": "listening",
            "revealTranscriptAtStep": 3,
            "contextPassageOrTranscript": (
                "Receptionist: Could you spell your surname?\n"
                "Caller: Yes, it is B-R-A-I-T-H-W-A-I-T-E, and our minimum of four students applies on weekdays."
            ),
            "steps": [
                {
                    "stepId": "s1",
                    "stepBadge": "盲听作答",
                    "instructionZh": "不看台词盲听第一遍，先选出你听到的姓氏拼写与人数门槛。",
                    "stepQuickCheck": {
                        "questionId": "q1",
                        "question": "What weekday group threshold did the speaker mention?",
                        "options": ["At least 3 learners", "At least 4 learners", "At least 6 learners"],
                        "correctIndex": 1,
                        "whyCorrectZh": "说话人明确区分了工作日团报的最低人数。",
                        "distractorDiagnoses": [
                            {"optionIndex": 0, "diagnosisZh": "混淆了周末小班人数与工作日门槛。"},
                            {"optionIndex": 2, "diagnosisZh": "把下午场上限误听成最低成团人数。"},
                        ],
                    },
                },
                {"stepId": "s2", "stepBadge": "定位信号", "instructionZh": "第二遍重点抓长姓氏中间的双辅音摩擦音与重读音节。"},
                {"stepId": "s3", "stepBadge": "台词揭晓", "instructionZh": "现已揭晓台词：核对 B-R-A-I-T-H-W-A-I-T-E 拼写。"},
            ],
        }
        self.assertEqual(lc.audit_v10_blind_listening_worked_example("IL01", clean_listening_we), [])

        # 4. Strawman distractor guard (cartoon cliches, broken-tense in L3 IELTS, and extreme length collapse)
        straw_hits = lc.audit_v10_strawman_options(
            "IS07",
            True,
            [
                "Long commutes and compact flat kitchens leave young urban workers little energy to cook on weeknights.",
                "My cousin takes a bus for one hour yesterday so he is tired to wash his bowl.",
                "Yes, sometimes.",
            ],
            0,
        )
        self.assertTrue(any("wash his bowl" in h for h in straw_hits))
        self.assertTrue(any("低级时态病句" in h for h in straw_hits))
        self.assertTrue(any("词数失衡" in h for h in straw_hits))


if __name__ == "__main__":
    unittest.main()
