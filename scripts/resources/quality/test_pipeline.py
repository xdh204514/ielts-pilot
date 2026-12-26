#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Comprehensive mocked unit tests for the §9 v2 Unified Quality Pipeline (`pipeline.py`)
and the refactored `writing_dictogloss_workflow.py` (ZERO real model calls).

Covers all §9.10 required test cases:
  1. Objective check first (fails bounce before any reviewer call)
  2. Graded routing & model selection (low/medium -> 1 flash combined; high -> 3 inherit independent)
  3. Batch splitting (short items 20..30, long texts 3..5)
  4. Tool `error` vs content `reject` classification, split-batch retry, stats exclusion & >20% halt
  5. ContentHash cache hit skip (including F-B's 14 seeded essays = 0 model calls)
  6. In-batch sampling switch (>=90% on first 30 -> 30% sampling) & fallback to 100% on failure
  7. Small-sample (<50: veto count & systemic check) vs large-sample (>=50: 5% rate) verdict rules
  8. Max 2 rewrite rounds cap & selective re-review of ONLY the vetoing perspective
  9. Pre-run call budget, post-run consolidated records, and F-B old-vs-new call reduction (<1/5)
"""

from __future__ import annotations

import asyncio
import json
import sys
import tempfile
import unittest
from pathlib import Path
from typing import Any, Dict, List, Tuple

QDIR = Path(__file__).resolve().parent
sys.path.insert(0, str(QDIR))

import pipeline as pl  # noqa: E402
import writing_dictogloss_workflow as wdw  # noqa: E402


def _ok_review_response(batch: List[pl.ReviewItem]) -> Dict[str, Any]:
    return {
        "items": [
            {"id": it.item_id, "verdict": "pass", "reasons": [], "fix": ""}
            for it in batch
        ]
    }


class TestPipelinePureHelpers(unittest.TestCase):
    def test_graded_routing_and_model_tiers(self):
        self.assertEqual(pl.get_perspectives_for_risk("low"), ["combined"])
        self.assertEqual(pl.get_perspectives_for_risk("medium"), ["combined"])
        self.assertEqual(pl.get_perspectives_for_risk("high"), ["examiner", "native_editor", "learner"])

        self.assertEqual(pl.get_model_for_risk("low"), "flash")
        self.assertEqual(pl.get_model_for_risk("medium"), "flash")
        self.assertEqual(pl.get_model_for_risk("high"), "inherit")

    def test_batch_splitting_short_and_long(self):
        short_bs = pl.get_batch_size(is_long_text=False)
        long_bs = pl.get_batch_size(is_long_text=True)
        self.assertTrue(20 <= short_bs <= 30)
        self.assertTrue(3 <= long_bs <= 5)

        short_batches = pl.split_into_batches(list(range(60)), short_bs)
        self.assertEqual([len(b) for b in short_batches], [25, 25, 10])

        long_batches = pl.split_into_batches(list(range(14)), long_bs)
        self.assertEqual([len(b) for b in long_batches], [5, 5, 4])

    def test_detect_tool_error_patterns(self):
        # 1. Unparseable JSON
        is_err, reasons = pl.detect_tool_error("{bad json", ["a1"], mode="review")
        self.assertTrue(is_err)
        self.assertTrue(any("invalid_json" in r for r in reasons))

        # 2. Schema missing `items`
        is_err, _ = pl.detect_tool_error({"wrong": []}, ["a1"], mode="review")
        self.assertTrue(is_err)

        # 3. JSON fragment leaked inside simulation answer (exact F-B flash failure case!)
        corrupted_sim = {
            "items": [
                {
                    "id": "starter:write:0001",
                    "answers": [
                        {"blankNum": 1, "guess": "Overall", "competingAlternative": ""},
                        {
                            "blankNum": 2,
                            "guess": ",hasCompetingAlternative:false}],paraId:",
                            "competingAlternative": "",
                        },
                    ],
                }
            ]
        }
        is_err, reasons = pl.detect_tool_error(corrupted_sim, ["starter:write:0001"], mode="simulation")
        self.assertTrue(is_err)
        self.assertTrue(any("json_fragment" in r for r in reasons))

        # 4. >50% empty simulation answers
        mostly_empty_sim = {
            "items": [
                {
                    "id": "w1",
                    "expectedCount": 10,
                    "answers": [
                        {"blankNum": 1, "guess": "Overall"},
                        {"blankNum": 2, "guess": ""},
                        {"blankNum": 3, "guess": ""},
                    ],
                }
            ]
        }
        is_err, reasons = pl.detect_tool_error(mostly_empty_sim, ["w1"], mode="simulation")
        self.assertTrue(is_err)
        self.assertTrue(any("more_than_half_answers_empty" in r for r in reasons))

        # 5. Timeout / truncated flag
        is_err, _ = pl.detect_tool_error({"truncated": True, "items": []}, ["a1"], mode="review")
        self.assertTrue(is_err)

        # 6. Clean response passes error detector
        is_err, reasons = pl.detect_tool_error(
            {"items": [{"id": "a1", "verdict": "reject", "reasons": ["collocation issue"], "fix": "use X"}]},
            ["a1"],
            mode="review",
        )
        self.assertFalse(is_err)
        self.assertEqual(reasons, [])

    def test_small_sample_and_large_sample_verdict_rules(self):
        # < 50 items: 1 isolated veto -> PASS (rewrite single item, do NOT full re-review!)
        outcomes_1_isolated = [{"verdict": "pass"} for _ in range(13)] + [
            {"verdict": "reject", "reasons": ["isolated typo in item 14"]}
        ]
        sv1 = pl.evaluate_sample_verdict(outcomes_1_isolated)
        self.assertTrue(sv1.passed)
        self.assertEqual(sv1.action, "rewrite_single_item")
        self.assertEqual(sv1.veto_count, 1)

        # < 50 items: 2 vetoes -> FAIL (trigger full_rereview)
        outcomes_2_vetoes = [{"verdict": "pass"} for _ in range(12)] + [
            {"verdict": "reject", "reasons": ["issue A"]},
            {"verdict": "reject", "reasons": ["issue B"]},
        ]
        sv2 = pl.evaluate_sample_verdict(outcomes_2_vetoes)
        self.assertFalse(sv2.passed)
        self.assertEqual(sv2.action, "full_rereview")

        # < 50 items: 1 systemic veto -> FAIL (trigger full_rereview)
        outcomes_1_sys = [{"verdict": "pass"} for _ in range(13)] + [
            {"verdict": "reject", "reasons": ["[systemic] template prompt leakage"]}
        ]
        sv_sys = pl.evaluate_sample_verdict(outcomes_1_sys)
        self.assertFalse(sv_sys.passed)
        self.assertTrue(sv_sys.is_systemic)
        self.assertEqual(sv_sys.action, "full_rereview")

        # Errors are excluded from small-sample count and denominator
        outcomes_with_errors = (
            [{"verdict": "pass"} for _ in range(10)]
            + [{"verdict": "error"} for _ in range(5)]
            + [{"verdict": "reject", "reasons": ["isolated wording"]}]
        )
        sv_err = pl.evaluate_sample_verdict(outcomes_with_errors)
        self.assertTrue(sv_err.passed)
        self.assertEqual(sv_err.non_error_count, 11)
        self.assertEqual(sv_err.error_count, 5)
        self.assertEqual(sv_err.veto_count, 1)

        # >= 50 items: 2/50 (4%) passes, 3/50 (6%) fails
        sv_50_pass = pl.evaluate_sample_verdict(
            [{"verdict": "pass"} for _ in range(48)]
            + [{"verdict": "reject", "reasons": ["r1"]}, {"verdict": "reject", "reasons": ["r2"]}]
        )
        self.assertTrue(sv_50_pass.passed)
        self.assertAlmostEqual(sv_50_pass.veto_rate, 0.04)

        sv_50_fail = pl.evaluate_sample_verdict(
            [{"verdict": "pass"} for _ in range(47)]
            + [{"verdict": "reject", "reasons": [f"r{i}"]} for i in range(3)]
        )
        self.assertFalse(sv_50_fail.passed)
        self.assertEqual(sv_50_fail.action, "full_rereview")

    def test_stage_audit_sampler_rules(self):
        # V8 §8.1 guardrail #3: High risk < 20 that already completed 100% 3-perspective review
        # (in_batch_sampling_used=False) -> sample 20% (min 3), NOT 100% duplicate audit
        high_14 = [f"w{i}" for i in range(14)]
        self.assertEqual(len(pl.select_stage_audit_sample(high_14, "high")), 3)
        high_18 = [f"w{i}" for i in range(18)]
        self.assertEqual(len(pl.select_stage_audit_sample(high_18, "high")), 4)
        high_2 = [f"w{i}" for i in range(2)]
        self.assertEqual(len(pl.select_stage_audit_sample(high_2, "high")), 2)

        # Only if in-batch sampling had been used does high risk < 20 fall back to 100% audit
        self.assertEqual(
            len(pl.select_stage_audit_sample(high_14, "high", in_batch_sampling_used=True)),
            14,
        )

        # High risk >= 20 -> 10% clamped to [5, 50]
        high_30 = [f"w{i}" for i in range(30)]
        self.assertEqual(len(pl.select_stage_audit_sample(high_30, "high")), 5)

        # Medium 600 items -> 10% = 60 -> clamped to 50
        med_600 = [f"m{i}" for i in range(600)]
        self.assertEqual(len(pl.select_stage_audit_sample(med_600, "medium")), 50)


class TestPipelineOrchestration(unittest.TestCase):
    def test_objective_gate_bounces_before_model_call(self):
        calls: List[Tuple[str, str, int]] = []

        def mock_reviewer(batch, perspective, model, is_audit):
            calls.append((perspective, model, len(batch)))
            return _ok_review_response(batch)

        items = [
            pl.ReviewItem(item_id="bad_obj", content={"text": "bad"}, risk_level="high"),
            pl.ReviewItem(item_id="good_obj", content={"text": "good"}, risk_level="low"),
        ]

        def obj_check(it: pl.ReviewItem) -> pl.ObjectiveResult:
            if it.item_id == "bad_obj":
                return pl.ObjectiveResult(passed=False, errors=["harper: 2 errors"])
            return pl.ObjectiveResult(passed=True)

        pipe = pl.QualityPipeline(
            batch_name="test_obj",
            reviewer_caller=mock_reviewer,
            objective_checker=obj_check,
        )
        outcomes, report = asyncio.run(pipe.run(items, save_records=False))

        self.assertEqual(len(calls), 1)
        self.assertEqual(calls[0], ("combined", "flash", 1))
        self.assertEqual(outcomes[0].verdict, "reject")
        self.assertFalse(outcomes[0].objective_passed)
        self.assertEqual(outcomes[1].verdict, "pass")
        self.assertEqual(report.objective_rejected_first_round, 1)

    def test_graded_routing_and_batch_calls(self):
        calls: List[Tuple[str, str, List[str]]] = []

        def mock_reviewer(batch, perspective, model, is_audit):
            calls.append((perspective, model, [it.item_id for it in batch]))
            return _ok_review_response(batch)

        items = (
            [pl.ReviewItem(item_id=f"low_{i}", content=f"l{i}", risk_level="low", category="vocab") for i in range(28)]
            + [pl.ReviewItem(item_id=f"med_{i}", content=f"m{i}", risk_level="medium", category="drill") for i in range(10)]
            + [
                pl.ReviewItem(
                    item_id=f"high_{i}", content=f"h{i}", risk_level="high", category="essay", is_long_text=True
                )
                for i in range(7)
            ]
        )
        pipe = pl.QualityPipeline(batch_name="test_tiers", reviewer_caller=mock_reviewer)
        outcomes, report = asyncio.run(pipe.run(items, save_records=False))

        self.assertTrue(all(o.passed for o in outcomes))
        low_calls = [c for c in calls if c[2][0].startswith("low_")]
        med_calls = [c for c in calls if c[2][0].startswith("med_")]
        high_calls = [c for c in calls if c[2][0].startswith("high_")]

        # Low: 28 items -> 2 batches (25 + 3) x 1 combined call on flash
        self.assertEqual(len(low_calls), 2)
        self.assertTrue(all(p == "combined" and m == "flash" for p, m, _ in low_calls))

        # Medium: 10 items -> 1 batch x 1 combined call on flash
        self.assertEqual(len(med_calls), 1)
        self.assertEqual((med_calls[0][0], med_calls[0][1]), ("combined", "flash"))

        # High long text: 7 items -> 2 batches (5 + 2) x 3 independent perspectives on inherit = 6 calls
        self.assertEqual(len(high_calls), 6)
        self.assertEqual({p for p, _, _ in high_calls}, {"examiner", "native_editor", "learner"})
        self.assertTrue(all(m == "inherit" for _, m, _ in high_calls))
        self.assertEqual(report.calls_by_model["flash"], 3)
        self.assertEqual(report.calls_by_model["inherit"], 6)

    def test_error_retry_splits_batch_and_separates_from_reject(self):
        seen_batch_sizes: List[int] = []

        def flaky_reviewer(batch, perspective, model, is_audit):
            seen_batch_sizes.append(len(batch))
            # Fail full 4-item batch with truncated JSON, succeed once split into 2+2!
            if len(batch) == 4:
                return "{truncated_json"
            return _ok_review_response(batch)

        items = [pl.ReviewItem(item_id=f"e_{i}", content=f"c{i}", risk_level="low") for i in range(4)]
        pipe = pl.QualityPipeline(batch_name="test_retry_ok", reviewer_caller=flaky_reviewer)
        outcomes, report = asyncio.run(pipe.run(items, save_records=False))

        self.assertEqual(seen_batch_sizes, [4, 2, 2])
        self.assertTrue(all(o.verdict == "pass" for o in outcomes))
        self.assertEqual(report.error_count, 0)

        # Now test persistent error: stays `error`, NEVER counted as `reject`, halts >20%
        def always_broken(batch, perspective, model, is_audit):
            return {"items": [{"id": batch[0].item_id, "verdict": "pass", "reasons": ["{paraId:corrupt}"]}]}

        items2 = [pl.ReviewItem(item_id=f"b_{i}", content=f"x{i}", risk_level="low") for i in range(4)]
        pipe2 = pl.QualityPipeline(batch_name="test_retry_fail", reviewer_caller=always_broken)
        outcomes2, report2 = asyncio.run(pipe2.run(items2, save_records=False))

        self.assertTrue(all(o.verdict == "error" for o in outcomes2))
        self.assertEqual(report2.rejected_count, 0)
        self.assertEqual(report2.error_count, 4)
        self.assertTrue(report2.halted_high_error_rate)
        self.assertIsNone(report2.overall_first_pass_rate)  # errors excluded from pass-rate denominator

    def test_cache_hit_skips_review_and_content_change_re_reviews(self):
        with tempfile.TemporaryDirectory() as td:
            cache_path = Path(td) / "review_cache.json"
            out_dir = Path(td) / "reviews"
            cache = pl.ReviewCache(cache_path)

            call_count = {"n": 0}

            def mock_reviewer(batch, perspective, model, is_audit):
                call_count["n"] += 1
                return _ok_review_response(batch)

            items = [
                pl.ReviewItem(item_id="c1", content={"v": 1}, risk_level="low"),
                pl.ReviewItem(item_id="c2", content={"v": 1}, risk_level="low"),
            ]

            # First run: 1 batched call, populates cache + consolidated files
            pipe1 = pl.QualityPipeline(
                batch_name="b1", reviewer_caller=mock_reviewer, cache=cache, review_output_dir=out_dir
            )
            out1, rep1 = asyncio.run(pipe1.run(items, save_records=True))
            self.assertEqual(call_count["n"], 1)
            self.assertEqual(rep1.cache_hits, 0)
            self.assertTrue((out_dir / "b1" / "c1.json").exists())
            self.assertTrue((out_dir / "b1" / "pipeline_report.json").exists())

            # Second run with identical content: 100% cache hit, ZERO reviewer calls!
            cache_reloaded = pl.ReviewCache(cache_path)
            pipe2 = pl.QualityPipeline(batch_name="b2", reviewer_caller=mock_reviewer, cache=cache_reloaded)
            out2, rep2 = asyncio.run(pipe2.run(items, save_records=False))
            self.assertEqual(call_count["n"], 1)  # unchanged!
            self.assertEqual(rep2.cache_hits, 2)
            self.assertTrue(all(o.cache_hit and o.passed for o in out2))

            # Third run with c2 modified: c1 hits cache, only c2 reviewed!
            items_mod = [
                pl.ReviewItem(item_id="c1", content={"v": 1}, risk_level="low"),
                pl.ReviewItem(item_id="c2", content={"v": 2}, risk_level="low"),
            ]
            pipe3 = pl.QualityPipeline(batch_name="b3", reviewer_caller=mock_reviewer, cache=cache_reloaded)
            out3, rep3 = asyncio.run(pipe3.run(items_mod, save_records=False))
            self.assertEqual(call_count["n"], 2)
            self.assertEqual(rep3.cache_hits, 1)
            self.assertTrue(out3[0].cache_hit)
            self.assertFalse(out3[1].cache_hit)

    def test_in_batch_sampling_switch_and_fallback(self):
        # Case A: 70 items, all clean -> after 30 warmup items (>=90%), switches to 30% sampling
        reviewed_ids_a: List[str] = []

        def all_pass(batch, perspective, model, is_audit):
            reviewed_ids_a.extend(it.item_id for it in batch)
            return _ok_review_response(batch)

        items_a = [pl.ReviewItem(item_id=f"s_{i:02d}", content=f"ok_{i}", risk_level="low", category="catA") for i in range(70)]
        pipe_a = pl.QualityPipeline(batch_name="sample_pass", reviewer_caller=all_pass, seed=42)
        out_a, rep_a = asyncio.run(pipe_a.run(items_a, save_records=False))

        stat_a = rep_a.sampling_stats["catA:low:short"]
        self.assertTrue(stat_a["switchedToSampling"])
        self.assertFalse(stat_a["fallbackTriggered"])
        self.assertGreater(stat_a["unsampledCount"], 15)
        self.assertLess(len(reviewed_ids_a), 55)  # significantly fewer than 70!
        self.assertEqual(len(out_a), 70)
        self.assertTrue(all(o.passed for o in out_a))

        # Case B: first 30 pass (triggers 30% sampling), then sampled items have >=2 vetoes -> FALLBACK to 100%!
        reviewed_ids_b: List[str] = []

        def fail_after_30(batch, perspective, model, is_audit):
            reviewed_ids_b.extend(it.item_id for it in batch)
            resp = []
            for it in batch:
                idx = int(it.item_id.split("_")[1])
                if idx >= 30:
                    resp.append({"id": it.item_id, "verdict": "reject", "reasons": ["quality drift"], "fix": "fix"})
                else:
                    resp.append({"id": it.item_id, "verdict": "pass", "reasons": [], "fix": ""})
            return {"items": resp}

        items_b = [pl.ReviewItem(item_id=f"f_{i:02d}", content=f"c_{i}", risk_level="low", category="catB") for i in range(60)]
        pipe_b = pl.QualityPipeline(batch_name="sample_fallback", reviewer_caller=fail_after_30, seed=42)
        out_b, rep_b = asyncio.run(pipe_b.run(items_b, save_records=False))

        stat_b = rep_b.sampling_stats["catB:low:short"]
        self.assertTrue(stat_b["switchedToSampling"])
        self.assertTrue(stat_b["fallbackTriggered"])
        self.assertEqual(stat_b["unsampledCount"], 0)
        # Every single one of the 60 items was reviewed once fallback back-filled unsampled items!
        self.assertEqual(len(set(reviewed_ids_b)), 60)
        self.assertEqual(rep_b.passed_count, 30)
        self.assertEqual(rep_b.rejected_count, 30)

    def test_selective_rereview_and_2_round_rewrite_cap(self):
        # Item 1 ("fixable"): Round 0 examiner & learner PASS, native_editor REJECTS -> Round 1 re-reviews ONLY native_editor & passes!
        # Item 2 ("unfixable"): Always rejected by examiner -> stops strictly at rewrite round 2 (NEVER round 3!).
        review_log: List[Tuple[str, List[str]]] = []
        rewrite_rounds_seen: Dict[str, List[int]] = {"fixable": [], "unfixable": []}

        def mock_reviewer(batch, perspective, model, is_audit):
            review_log.append((perspective, [it.item_id for it in batch]))
            out = []
            for it in batch:
                if it.item_id == "fixable":
                    if perspective == "native_editor" and it.content.get("ver", 0) == 0:
                        out.append({"id": it.item_id, "verdict": "reject", "reasons": ["bad collocation"], "fix": "fix"})
                    else:
                        out.append({"id": it.item_id, "verdict": "pass", "reasons": [], "fix": ""})
                else:
                    if perspective == "examiner":
                        out.append({"id": it.item_id, "verdict": "reject", "reasons": ["off topic"], "fix": "rewrite"})
                    else:
                        out.append({"id": it.item_id, "verdict": "pass", "reasons": [], "fix": ""})
            return {"items": out}

        def mock_rewriter(it: pl.ReviewItem, feedback: List[str], round_idx: int):
            rewrite_rounds_seen[it.item_id].append(round_idx)
            return {"ver": round_idx}

        items = [
            pl.ReviewItem(item_id="fixable", content={"ver": 0}, risk_level="high", is_long_text=True),
            pl.ReviewItem(item_id="unfixable", content={"ver": 0}, risk_level="high", is_long_text=True),
        ]
        pipe = pl.QualityPipeline(batch_name="test_rw", reviewer_caller=mock_reviewer, rewriter=mock_rewriter)
        outcomes, report = asyncio.run(pipe.run(items, save_records=False))

        by_id = {o.item_id: o for o in outcomes}
        self.assertTrue(by_id["fixable"].passed)
        self.assertEqual(by_id["fixable"].rounds_used, 1)
        self.assertFalse(by_id["unfixable"].passed)
        self.assertEqual(by_id["unfixable"].verdict, "reject")
        self.assertEqual(by_id["unfixable"].rounds_used, 2)  # strictly capped at 2!
        self.assertEqual(rewrite_rounds_seen["unfixable"], [1, 2])  # NEVER 3!

        # Verify selective re-review: `learner` was called ONLY ONCE (in Round 0), NEVER re-called in Round 1 or 2!
        learner_calls = [ids for p, ids in review_log if p == "learner"]
        self.assertEqual(len(learner_calls), 1)
        # `native_editor` re-reviewed ONLY `fixable` in Round 1 (NOT `unfixable`)!
        editor_calls = [ids for p, ids in review_log if p == "native_editor"]
        self.assertEqual(editor_calls, [["fixable", "unfixable"], ["fixable"]])
        # `examiner` re-reviewed ONLY `unfixable` in Rounds 1 and 2 (NOT `fixable`)!
        examiner_calls = [ids for p, ids in review_log if p == "examiner"]
        self.assertEqual(examiner_calls, [["fixable", "unfixable"], ["unfixable"], ["unfixable"]])

    def test_fb_seeded_cache_zero_calls_and_cold_run_under_one_fifth(self):
        # 1. Verify committed F-B cache skips all 14 approved essays with ZERO model calls!
        def must_never_be_called(*args, **kwargs):
            raise AssertionError("Model caller must NOT be invoked when contentHash cache hits!")

        items = wdw.build_writing_review_items()
        self.assertEqual(len(items), 14)
        cache = pl.ReviewCache(pl.DEFAULT_CACHE_PATH)
        pipe_cached = wdw.create_writing_pipeline(
            reviewer_caller=must_never_be_called,
            simulator_caller=must_never_be_called,
            cache=cache,
            run_harper=False,
            review_output_dir=None,
        )
        out_cached, rep_cached = asyncio.run(pipe_cached.run(items, include_simulation=True, run_stage_audit=True, save_records=False))
        self.assertEqual(rep_cached.cache_hits, 14)
        self.assertEqual(rep_cached.passed_count, 14)
        self.assertEqual(sum(rep_cached.actual_calls.values()), 0)

        # 2. Simulate a cold run of F-B's 14 essays (reproducing the exact 5 genuinely defective essays from F-B Round 1:
        #    0001 native_editor, 0003 sim, 0005 sim, 0006 examiner, 0007 native_editor, 0012 sim -> 6 essays;
        #    excluding the 2 pure JSON-error false rejections 0010 & 0013 which v2 auto-retries instead of rewriting)
        real_r1_vetoes = {
            "starter:write:0001": {"native_editor"},
            "starter:write:0003": {"simulation"},
            "starter:write:0005": {"simulation"},
            "starter:write:0006": {"examiner"},
            "starter:write:0007": {"native_editor"},
            "starter:write:0012": {"simulation"},
        }
        rewritten: set = set()

        def sim_reviewer(batch, perspective, model, is_audit):
            resp = []
            for it in batch:
                if (not is_audit) and (it.item_id not in rewritten) and (perspective in real_r1_vetoes.get(it.item_id, set())):
                    resp.append({"id": it.item_id, "verdict": "reject", "reasons": [f"{perspective} defect"], "fix": "patch"})
                else:
                    resp.append({"id": it.item_id, "verdict": "pass", "reasons": [], "fix": ""})
            return {"items": resp}

        def sim_student(batch, model, is_audit):
            entries = []
            for it in batch:
                is_bad = (not is_audit) and (it.item_id not in rewritten) and ("simulation" in real_r1_vetoes.get(it.item_id, set()))
                paras = []
                flat_ans = []
                for p in it.content:
                    p_ans = []
                    for idx, b in enumerate(p["blanks"], start=1):
                        guess = "wrong_synonym" if (is_bad and idx == 1 and p["role"] == "body2") else b["answer"]
                        a = {"blankNum": idx, "guess": guess, "hasCompetingAlternative": False, "competingAlternative": ""}
                        p_ans.append(a)
                        flat_ans.append(a)
                    paras.append({"paraId": p["paraId"], "answers": p_ans})
                entries.append(
                    {
                        "id": it.item_id,
                        "paragraphs": paras,
                        "answers": flat_ans,
                        "expectedCount": len(flat_ans),
                    }
                )
            return {"items": entries}

        def sim_rewriter(it: pl.ReviewItem, feedback: List[str], round_idx: int):
            rewritten.add(it.item_id)
            return it.content

        pipe_cold = wdw.create_writing_pipeline(
            reviewer_caller=sim_reviewer,
            simulator_caller=sim_student,
            rewriter=sim_rewriter,
            cache=None,
            run_harper=False,
            review_output_dir=None,
        )
        out_cold, rep_cold = asyncio.run(
            pipe_cold.run(items, include_simulation=True, run_stage_audit=True, save_records=False)
        )
        self.assertEqual(rep_cold.passed_count, 14)
        self.assertTrue(rep_cold.audit_verdict["passed"])

        # Old F-B recorded review+sim+audit calls = 128 (75 review + 25 sim + 28 audit; or 100 without audit).
        # Verify new v2 review+sim calls (excl. author) <= 1/5 of old 100 (<= 20) AND incl. audit <= 1/5 of old 128 (<= 25)!
        review_and_sim_calls = (
            rep_cold.actual_calls.get("review", 0)
            + rep_cold.actual_calls.get("simulation", 0)
            + rep_cold.actual_calls.get("rewrite_review", 0)
        )
        audit_calls = rep_cold.actual_calls.get("audit", 0)
        self.assertLessEqual(review_and_sim_calls, 20)  # 15 vs old 100 (15.0% < 20% = 1/5)
        self.assertLessEqual(review_and_sim_calls + audit_calls, 25)  # 24 vs old 128 (18.8% < 20% = 1/5)


if __name__ == "__main__":
    unittest.main()
