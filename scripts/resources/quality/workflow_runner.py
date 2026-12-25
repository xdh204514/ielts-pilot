"""
Dynamic workflow script for IELTS Pilot V7.x Quality Assurance System (§9.1, §9.2, §9.3, §9.7).
Executed via the `run_workflow` tool. Self-contained (stdlib + run_workflow primitives only).

Args (passed via run_workflow Args dict):
  label:       snapshot label, e.g. "old_v7" (required)
  stages:      list of stageIds to process, e.g. ["stage_1"] or ["stage_1",...,"stage_6","placement"]
  phases:      subset of ["affix_review", "review_9_1", "sim_options_only", "sim_solvability",
                          "sim_ambiguity", "sim_level_match", "backtranslate", "audit_9_7"]
  wave_size:   concurrent agents per wave (default 12)
  force:       bool, ignore cached review files on disk (default False)
  model_overrides: optional dict overriding config.json models
"""

import json
import math
import random
from pathlib import Path

ROOT = Path(WORKSPACES[0])
QUALITY_DIR = ROOT / "scripts" / "resources" / "quality"
CACHE_DIR = ROOT / "scripts" / "resources" / "fetch" / "cache"
REVIEW_ROOT = ROOT / "scripts" / "resources" / "review"

LABEL = args["label"]
STAGES = args.get("stages", [f"stage_{i}" for i in range(1, 7)] + ["placement"])
PHASES = args.get(
    "phases",
    ["review_9_1", "sim_options_only", "sim_solvability", "sim_ambiguity", "sim_level_match", "backtranslate"],
)
WAVE_SIZE = int(args.get("wave_size", 12))
FORCE = bool(args.get("force", False))

CFG = json.loads((QUALITY_DIR / "config.json").read_text(encoding="utf-8"))
MODELS = dict(CFG["models"])
MODELS.update(args.get("model_overrides") or {})

SNAP_DIR = CACHE_DIR / "snapshots" / LABEL
OUT_DIR = REVIEW_ROOT / LABEL

ALL_ITEMS = json.loads((SNAP_DIR / "items.json").read_text(encoding="utf-8"))
ALL_LESSONS = json.loads((SNAP_DIR / "lessons.json").read_text(encoding="utf-8"))
ITEMS_BY_ID = {it["itemId"]: it for it in ALL_ITEMS}

RUBRICS = {
    "examiner": (QUALITY_DIR / "rubrics" / "examiner.md").read_text(encoding="utf-8"),
    "native_editor": (QUALITY_DIR / "rubrics" / "native_editor.md").read_text(encoding="utf-8"),
    "learner": (QUALITY_DIR / "rubrics" / "learner.md").read_text(encoding="utf-8"),
}
SIM_PROMPTS = {
    "options_only": (QUALITY_DIR / "simulation" / "options_only.md").read_text(encoding="utf-8"),
    "solvability": (QUALITY_DIR / "simulation" / "solvability.md").read_text(encoding="utf-8"),
    "ambiguity": (QUALITY_DIR / "simulation" / "ambiguity.md").read_text(encoding="utf-8"),
    "level_match": (QUALITY_DIR / "simulation" / "level_match.md").read_text(encoding="utf-8"),
    "backtranslate": (QUALITY_DIR / "simulation" / "backtranslate.md").read_text(encoding="utf-8"),
}

NO_TOOLS_GUARD = (
    "\n\n[EXECUTION CONSTRAINT]\n"
    "Do NOT call any tools other than `finish`. Do NOT read or inspect any workspace files. "
    "Evaluate strictly from the JSON data provided below, and return the result directly via `finish`.\n"
)


def save_json(path: Path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def chunked(seq, size):
    return [seq[i : i + size] for i in range(0, len(seq), size)]


def compact_item_for_review(it):
    return {
        "itemId": it["itemId"],
        "kind": it["kind"],
        "section": it["section"],
        "payload": it["payload"],
    }


def compact_item_for_solvability(it):
    return {
        "itemId": it["itemId"],
        "kind": it["kind"],
        "material": it["material"],
        "units": [
            {
                "unitKey": f"{it['itemId']}::{u['unitId']}",
                "type": u["type"],
                "prompt": u.get("prompt", ""),
                "wordLimit": u.get("wordLimit", ""),
                "optionCount": len(u.get("options", [])) if "options" in u else 0,
            }
            for u in it["units"]
            if u.get("solvable")
        ],
    }


def compact_item_for_ambiguity(it):
    return {
        "itemId": it["itemId"],
        "kind": it["kind"],
        "payload": it["payload"],
        "units": [
            {
                "unitKey": f"{it['itemId']}::{u['unitId']}",
                "type": u["type"],
                "prompt": u.get("prompt", ""),
                "standardKey": u["key"],
            }
            for u in it["units"]
            if u.get("solvable")
        ],
    }


async def run_in_waves(tasks, runner):
    """Run async tasks in bounded waves; each task catches its own error so one blip doesn't cancel the wave."""
    results = []
    for w_idx, wave in enumerate(chunked(tasks, WAVE_SIZE), 1):
        async def safe(t):
            try:
                return await runner(t)
            except Exception as exc:
                log(f"ERROR in task {t.get('tag', '?')}: {exc}")
                return {"tag": t.get("tag", "?"), "error": str(exc)}

        wave_res = await parallel(wave, safe)
        results.extend(wave_res)
        ok = sum(1 for r in wave_res if isinstance(r, dict) and not r.get("error"))
        log(f"  wave {w_idx}: {ok}/{len(wave)} succeeded")
    return results


# ---------------------------------------------------------------------------
# JSON Schemas (kept flat and strict for reliable `finish` output)
# ---------------------------------------------------------------------------

SCHEMA_EXAMINER = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "itemId": {"type": "string"},
                    "scores": {
                        "type": "object",
                        "properties": {
                            "task_fidelity": {"type": "integer"},
                            "key_correctness": {"type": "integer"},
                            "answer_uniqueness": {"type": "integer"},
                            "ielts_relevance": {"type": "integer"},
                        },
                        "required": ["task_fidelity", "key_correctness", "answer_uniqueness", "ielts_relevance"],
                    },
                    "vetoes": {"type": "array", "items": {"type": "string"}},
                    "objectiveIds": {"type": "array", "items": {"type": "string"}},
                    "comment": {"type": "string"},
                },
                "required": ["itemId", "scores", "vetoes", "objectiveIds", "comment"],
            },
        }
    },
    "required": ["items"],
}

SCHEMA_NATIVE = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "itemId": {"type": "string"},
                    "scores": {
                        "type": "object",
                        "properties": {
                            "naturalness": {"type": "integer"},
                            "grammar_accuracy": {"type": "integer"},
                            "annotation_accuracy": {"type": "integer"},
                            "translation_accuracy": {"type": "integer"},
                        },
                        "required": ["naturalness", "grammar_accuracy", "annotation_accuracy", "translation_accuracy"],
                    },
                    "vetoes": {"type": "array", "items": {"type": "string"}},
                    "comment": {"type": "string"},
                },
                "required": ["itemId", "scores", "vetoes", "comment"],
            },
        }
    },
    "required": ["items"],
}

SCHEMA_LEARNER = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "itemId": {"type": "string"},
                    "scores": {
                        "type": "object",
                        "properties": {
                            "instruction_clarity": {"type": "integer"},
                            "gloss_coverage": {"type": "integer"},
                            "gradient": {"type": "integer"},
                            "explanation_helpfulness": {"type": "integer"},
                        },
                        "required": ["instruction_clarity", "gloss_coverage", "gradient", "explanation_helpfulness"],
                    },
                    "vetoes": {"type": "array", "items": {"type": "string"}},
                    "comment": {"type": "string"},
                },
                "required": ["itemId", "scores", "vetoes", "comment"],
            },
        },
        "lesson": {
            "type": "object",
            "properties": {
                "newGrammarPoints": {"type": "array", "items": {"type": "string"}},
                "vetoes": {"type": "array", "items": {"type": "string"}},
                "comment": {"type": "string"},
            },
            "required": ["newGrammarPoints", "vetoes", "comment"],
        },
    },
    "required": ["items", "lesson"],
}

SCHEMA_OPTIONS_ONLY = {
    "type": "object",
    "properties": {
        "guesses": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "unitKey": {"type": "string"},
                    "choice": {"type": "array", "items": {"type": "integer"}},
                    "cue": {"type": "string"},
                },
                "required": ["unitKey", "choice", "cue"],
            },
        }
    },
    "required": ["guesses"],
}

SCHEMA_SOLVABILITY = {
    "type": "object",
    "properties": {
        "answers": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "unitKey": {"type": "string"},
                    "answer": {"type": "string"},
                    "evidence": {"type": "string"},
                    "note": {"type": "string"},
                },
                "required": ["unitKey", "answer", "evidence", "note"],
            },
        }
    },
    "required": ["answers"],
}

SCHEMA_AMBIGUITY = {
    "type": "object",
    "properties": {
        "verdicts": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "unitKey": {"type": "string"},
                    "ambiguous": {"type": "boolean"},
                    "alternativeAnswer": {"type": "string"},
                    "counterArgument": {"type": "string"},
                },
                "required": ["unitKey", "ambiguous", "alternativeAnswer", "counterArgument"],
            },
        }
    },
    "required": ["verdicts"],
}

SCHEMA_LEVEL_MATCH = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "itemId": {"type": "string"},
                    "blockerType": {
                        "type": "string",
                        "enum": ["none", "target_skill", "out_of_scope_vocab", "out_of_scope_grammar", "unclear_instruction"],
                    },
                    "stuckWords": {"type": "array", "items": {"type": "string"}},
                    "note": {"type": "string"},
                },
                "required": ["itemId", "blockerType", "stuckWords", "note"],
            },
        }
    },
    "required": ["items"],
}

SCHEMA_BACKTRANSLATE = {
    "type": "object",
    "properties": {
        "checks": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "itemId": {"type": "string"},
                    "backTranslation": {"type": "string"},
                    "consistent": {"type": "boolean"},
                    "mismatchReason": {"type": "string"},
                },
                "required": ["itemId", "backTranslation", "consistent", "mismatchReason"],
            },
        }
    },
    "required": ["checks"],
}

SCHEMA_AFFIX_REVIEW = {
    "type": "object",
    "properties": {
        "approved": {"type": "boolean"},
        "removePrefixes": {"type": "array", "items": {"type": "string"}},
        "removeSuffixes": {"type": "array", "items": {"type": "string"}},
        "removeRoots": {"type": "array", "items": {"type": "string"}},
        "addPrefixes": {"type": "array", "items": {"type": "string"}},
        "addSuffixes": {"type": "array", "items": {"type": "string"}},
        "comment": {"type": "string"},
    },
    "required": ["approved", "removePrefixes", "removeSuffixes", "removeRoots", "addPrefixes", "addSuffixes", "comment"],
}

# Build unit packets for selected stages
SELECTED_LESSONS = [l for l in ALL_LESSONS if l["stageId"] in STAGES]
PLACEMENT_ITEMS = [it for it in ALL_ITEMS if it["stageId"] == "placement"] if "placement" in STAGES else []


# ===========================================================================
# PHASE 0: Affix Whitelist 9.1 Review (one-time)
# ===========================================================================
if "affix_review" in PHASES:
    phase("Affix Whitelist 9.1 Review")
    wl_text = (QUALITY_DIR / "affix_whitelist.json").read_text(encoding="utf-8")
    affix_tasks = [
        {
            "tag": f"affix_{role}",
            "role": role,
            "model": MODELS[f"reviewer_{role}"],
            "out": REVIEW_ROOT / "affix_whitelist_review" / f"{role}.json",
        }
        for role in ("examiner", "native_editor")
    ]

    async def run_affix(t):
        if t["out"].exists() and not FORCE:
            return {"tag": t["tag"], "cached": True}
        prompt = (
            f"You are reviewing the built-in English affix & root whitelist (`affix_whitelist.json`) for IELTS Pilot V7.x (§9.3).\n"
            f"Role: {t['role']}. Only standard, dictionary-recognized English prefixes, suffixes, and established neoclassical roots should remain.\n"
            f"Flag any non-standard, overly obscure, or folk-etymology-prone entries in remove* arrays, and any glaring missing common affixes in add* arrays."
            f"{NO_TOOLS_GUARD}\n```json\n{wl_text}\n```"
        )
        res = await agent(prompt, schema=SCHEMA_AFFIX_REVIEW, role=f"Affix {t['role']}", model=t["model"])
        save_json(t["out"], {"role": t["role"], "model": t["model"], "result": res})
        return {"tag": t["tag"], "ok": True}

    await run_in_waves(affix_tasks, run_affix)


# ===========================================================================
# PHASE 1: 9.1 Independent Multi-Agent Review (Examiner / Native Editor / Learner)
# ===========================================================================
if "review_9_1" in PHASES:
    phase("9.1 Independent Multi-Agent Review")
    r_tasks = []
    for lesson in SELECTED_LESSONS:
        lid = lesson["lessonId"]
        l_items = [compact_item_for_review(ITEMS_BY_ID[iid]) for iid in lesson["itemIds"]]
        for role in ("examiner", "native_editor", "learner"):
            out = OUT_DIR / "9_1" / role / f"{lid}.json"
            if out.exists() and not FORCE:
                continue
            r_tasks.append({
                "tag": f"9_1:{role}:{lid}",
                "role": role,
                "unitId": lid,
                "stageId": lesson["stageId"],
                "meta": {
                    "lessonId": lid,
                    "stageId": lesson["stageId"],
                    "title": lesson["title"],
                    "subtitle": lesson["subtitle"],
                    "objectives": lesson["objectives"],
                    "targetVocab": lesson["targetVocab"],
                    "previous": lesson["previous"],
                },
                "items": l_items,
                "out": out,
                "model": MODELS[f"reviewer_{role}"],
            })

    if PLACEMENT_ITEMS:
        for b_idx, batch in enumerate(chunked(PLACEMENT_ITEMS, 24), 1):
            uid = f"placement_b{b_idx}"
            b_items = [compact_item_for_review(it) for it in batch]
            for role in ("examiner", "native_editor", "learner"):
                out = OUT_DIR / "9_1" / role / f"{uid}.json"
                if out.exists() and not FORCE:
                    continue
                r_tasks.append({
                    "tag": f"9_1:{role}:{uid}",
                    "role": role,
                    "unitId": uid,
                    "stageId": "placement",
                    "meta": {"lessonId": uid, "stageId": "placement", "title": "CAT Placement Bank", "objectives": []},
                    "items": b_items,
                    "out": out,
                    "model": MODELS[f"reviewer_{role}"],
                })

    log(f"9.1 tasks to run: {len(r_tasks)}")

    async def run_9_1(t):
        role = t["role"]
        schema = SCHEMA_EXAMINER if role == "examiner" else (SCHEMA_NATIVE if role == "native_editor" else SCHEMA_LEARNER)
        payload = {"context": t["meta"], "items": t["items"]}
        prompt = (
            f"{RUBRICS[role]}\n"
            f"IMPORTANT: You MUST return one verdict object for EVERY `itemId` in `items` ({len(t['items'])} items total). "
            f"Copy each `itemId` verbatim."
            f"{NO_TOOLS_GUARD}\n```json\n{json.dumps(payload, ensure_ascii=False)}\n```"
        )
        res = await agent(prompt, schema=schema, role=f"9.1 {role} {t['unitId']}", model=t["model"])
        save_json(t["out"], {"unitId": t["unitId"], "stageId": t["stageId"], "role": role, "model": t["model"], "result": res})
        return {"tag": t["tag"], "ok": True}

    await run_in_waves(r_tasks, run_9_1)


# ===========================================================================
# PHASE 2a: 9.2 Options-Only Guessing (3 independent attempts)
# ===========================================================================
if "sim_options_only" in PHASES:
    phase("9.2 Options-Only Guessing")
    oo_units = []
    for it in ALL_ITEMS:
        if it["stageId"] not in STAGES:
            continue
        for u in it["units"]:
            if u.get("optionsOnly"):
                oo_units.append({
                    "stageId": it["stageId"],
                    "unitKey": f"{it['itemId']}::{u['unitId']}",
                    "type": u["type"],
                    "selectCount": len(u["key"]) if u["type"] == "multi_choice" else 1,
                    "options": u["options"],
                })
    batch_size = int(CFG["batching"]["options_only_batch_size"])
    attempts = int(CFG["batching"]["options_only_attempts"])
    oo_tasks = []
    total_oo_units = 0
    for sid in STAGES:
        s_units = [u for u in oo_units if u["stageId"] == sid]
        if not s_units:
            continue
        total_oo_units += len(s_units)
        s_batches = chunked([{k: v for k, v in u.items() if k != "stageId"} for u in s_units], batch_size)
        for att in range(1, attempts + 1):
            for b_idx, batch in enumerate(s_batches, 1):
                out = OUT_DIR / "9_2" / "options_only" / f"{sid}_attempt_{att}_batch_{b_idx}.json"
                if out.exists() and not FORCE:
                    continue
                oo_tasks.append({
                    "tag": f"oo:{sid}:a{att}:b{b_idx}",
                    "stageId": sid,
                    "attempt": att,
                    "batchIdx": b_idx,
                    "units": batch,
                    "out": out,
                    "model": MODELS["options_only"],
                })

    log(f"9.2 options_only tasks to run: {len(oo_tasks)} ({total_oo_units} units x {attempts} attempts)")

    async def run_oo(t):
        prompt = (
            f"{SIM_PROMPTS['options_only']}\n"
            f"For each item, set `choice` to an array of 0-based integers of length `selectCount` (e.g., [2] for single choice, [1, 3] for 2-choice). "
            f"You MUST include all {len(t['units'])} unitKeys verbatim."
            f"{NO_TOOLS_GUARD}\n```json\n{json.dumps(t['units'], ensure_ascii=False)}\n```"
        )
        res = await agent(prompt, schema=SCHEMA_OPTIONS_ONLY, role=f"OptionsOnly a{t['attempt']} b{t['batchIdx']}", model=t["model"])
        save_json(t["out"], {"attempt": t["attempt"], "batchIdx": t["batchIdx"], "model": t["model"], "result": res})
        return {"tag": t["tag"], "ok": True}

    await run_in_waves(oo_tasks, run_oo)


# ===========================================================================
# PHASE 2b: 9.2 Independent Solvability (2 independent solvers per lesson)
# ===========================================================================
if "sim_solvability" in PHASES:
    phase("9.2 Independent Solvability")
    n_solvers = int(CFG["batching"]["solvers"])
    sol_tasks = []

    unit_groups = []
    for lesson in SELECTED_LESSONS:
        s_items = [compact_item_for_solvability(ITEMS_BY_ID[iid]) for iid in lesson["itemIds"]]
        s_items = [x for x in s_items if x["units"]]
        if s_items:
            unit_groups.append((lesson["lessonId"], lesson["stageId"], s_items))
    if PLACEMENT_ITEMS:
        for b_idx, batch in enumerate(chunked(PLACEMENT_ITEMS, 24), 1):
            s_items = [compact_item_for_solvability(it) for it in batch]
            s_items = [x for x in s_items if x["units"]]
            if s_items:
                unit_groups.append((f"placement_b{b_idx}", "placement", s_items))

    for uid, sid, s_items in unit_groups:
        for s_num in range(1, n_solvers + 1):
            out = OUT_DIR / "9_2" / "solvability" / f"solver_{s_num}_{uid}.json"
            if out.exists() and not FORCE:
                continue
            sol_tasks.append({
                "tag": f"solv:s{s_num}:{uid}",
                "solver": s_num,
                "unitId": uid,
                "stageId": sid,
                "items": s_items,
                "out": out,
                "model": MODELS["solver"],
            })

    log(f"9.2 solvability tasks to run: {len(sol_tasks)}")

    async def run_solv(t):
        expected_u = sum(len(x["units"]) for x in t["items"])
        prompt = (
            f"{SIM_PROMPTS['solvability']}\n"
            f"Format of `answer` string: for `choice`, write 0-based index e.g. \"2\"; "
            f"for `multi_choice` or `indices`, comma-separated sorted 0-based indices e.g. \"1,3\"; "
            f"for `text` or `order`, write the exact English answer string.\n"
            f"You MUST return an entry for ALL {expected_u} unitKeys verbatim."
            f"{NO_TOOLS_GUARD}\n```json\n{json.dumps(t['items'], ensure_ascii=False)}\n```"
        )
        res = await agent(prompt, schema=SCHEMA_SOLVABILITY, role=f"Solver{t['solver']} {t['unitId']}", model=t["model"])
        save_json(t["out"], {"solver": t["solver"], "unitId": t["unitId"], "stageId": t["stageId"], "model": t["model"], "result": res})
        return {"tag": t["tag"], "ok": True}

    await run_in_waves(sol_tasks, run_solv)


# ===========================================================================
# PHASE 2c: 9.2 Adversarial Ambiguity Attack
# ===========================================================================
if "sim_ambiguity" in PHASES:
    phase("9.2 Adversarial Ambiguity")
    amb_tasks = []
    unit_groups = []
    for lesson in SELECTED_LESSONS:
        a_items = [compact_item_for_ambiguity(ITEMS_BY_ID[iid]) for iid in lesson["itemIds"]]
        a_items = [x for x in a_items if x["units"]]
        if a_items:
            unit_groups.append((lesson["lessonId"], lesson["stageId"], a_items))
    if PLACEMENT_ITEMS:
        for b_idx, batch in enumerate(chunked(PLACEMENT_ITEMS, 24), 1):
            a_items = [compact_item_for_ambiguity(it) for it in batch]
            a_items = [x for x in a_items if x["units"]]
            if a_items:
                unit_groups.append((f"placement_b{b_idx}", "placement", a_items))

    for uid, sid, a_items in unit_groups:
        out = OUT_DIR / "9_2" / "ambiguity" / f"{uid}.json"
        if out.exists() and not FORCE:
            continue
        amb_tasks.append({
            "tag": f"amb:{uid}",
            "unitId": uid,
            "stageId": sid,
            "items": a_items,
            "out": out,
            "model": MODELS["ambiguity"],
        })

    log(f"9.2 ambiguity tasks to run: {len(amb_tasks)}")

    async def run_amb(t):
        expected_u = sum(len(x["units"]) for x in t["items"])
        prompt = (
            f"{SIM_PROMPTS['ambiguity']}\n"
            f"You MUST return one verdict for ALL {expected_u} unitKeys verbatim."
            f"{NO_TOOLS_GUARD}\n```json\n{json.dumps(t['items'], ensure_ascii=False)}\n```"
        )
        res = await agent(prompt, schema=SCHEMA_AMBIGUITY, role=f"Ambiguity {t['unitId']}", model=t["model"])
        save_json(t["out"], {"unitId": t["unitId"], "stageId": t["stageId"], "model": t["model"], "result": res})
        return {"tag": t["tag"], "ok": True}

    await run_in_waves(amb_tasks, run_amb)


# ===========================================================================
# PHASE 2d: 9.2 A2/B1 Level-Match Simulation
# ===========================================================================
if "sim_level_match" in PHASES:
    phase("9.2 Level-Match Simulation")
    lm_tasks = []
    for lesson in SELECTED_LESSONS:
        lid = lesson["lessonId"]
        out = OUT_DIR / "9_2" / "level_match" / f"{lid}.json"
        if out.exists() and not FORCE:
            continue
        l_items = [
            {"itemId": ITEMS_BY_ID[iid]["itemId"], "kind": ITEMS_BY_ID[iid]["kind"], "material": ITEMS_BY_ID[iid]["material"]}
            for iid in lesson["itemIds"]
            if ITEMS_BY_ID[iid]["kind"] != "vocab_entry"
        ]
        lm_tasks.append({
            "tag": f"lm:{lid}",
            "lessonId": lid,
            "stageId": lesson["stageId"],
            "context": {
                "lessonId": lid,
                "stageId": lesson["stageId"],
                "title": lesson["title"],
                "objectives": lesson["objectives"],
                "targetVocab": lesson["targetVocab"],
                "previous": lesson["previous"],
            },
            "items": l_items,
            "out": out,
            "model": MODELS["level_match"],
        })

    log(f"9.2 level_match tasks to run: {len(lm_tasks)}")

    async def run_lm(t):
        prompt = (
            f"{SIM_PROMPTS['level_match']}\n"
            f"You MUST return one verdict for ALL {len(t['items'])} itemIds verbatim."
            f"{NO_TOOLS_GUARD}\n```json\n{json.dumps({'context': t['context'], 'items': t['items']}, ensure_ascii=False)}\n```"
        )
        res = await agent(prompt, schema=SCHEMA_LEVEL_MATCH, role=f"LevelMatch {t['lessonId']}", model=t["model"])
        save_json(t["out"], {"lessonId": t["lessonId"], "stageId": t["stageId"], "model": t["model"], "result": res})
        return {"tag": t["tag"], "ok": True}

    await run_in_waves(lm_tasks, run_lm)


# ===========================================================================
# PHASE 3: 9.3 Back-Translation Consistency Check (zh -> en)
# ===========================================================================
if "backtranslate" in PHASES:
    phase("9.3 Back-Translation Check")
    bt_items = [
        {
            "itemId": it["itemId"],
            "stageId": it["stageId"],
            "zhPrompt": it["payload"].get("zhPrompt", ""),
            "referenceEn": it["payload"].get("fullSentence", ""),
        }
        for it in ALL_ITEMS
        if it["stageId"] in STAGES and it["kind"] == "dual_mode_sentence_builder" and it["payload"].get("zhPrompt")
    ]
    bt_tasks = []
    for sid in STAGES:
        s_bt = [x for x in bt_items if x["stageId"] == sid]
        for b_idx, batch in enumerate(chunked(s_bt, 35), 1):
            out = OUT_DIR / "9_3" / "backtranslate" / f"{sid}_batch_{b_idx}.json"
            if out.exists() and not FORCE:
                continue
            bt_tasks.append({
                "tag": f"bt:{sid}:b{b_idx}",
                "stageId": sid,
                "batchIdx": b_idx,
                "items": batch,
                "out": out,
                "model": MODELS["backtranslate"],
            })

    log(f"9.3 backtranslate tasks to run: {len(bt_tasks)} ({len(bt_items)} sentence-builder items)")

    async def run_bt(t):
        prompt = (
            f"{SIM_PROMPTS['backtranslate']}\n"
            f"You MUST return one check object for ALL {len(t['items'])} itemIds verbatim."
            f"{NO_TOOLS_GUARD}\n```json\n{json.dumps(t['items'], ensure_ascii=False)}\n```"
        )
        res = await agent(prompt, schema=SCHEMA_BACKTRANSLATE, role=f"BackTranslate b{t['batchIdx']}", model=t["model"])
        save_json(t["out"], {"batchIdx": t["batchIdx"], "model": t["model"], "result": res})
        return {"tag": t["tag"], "ok": True}

    await run_in_waves(bt_tasks, run_bt)


# ===========================================================================
# PHASE 4: 9.7 Stage-End Fresh 10% Self-Audit (on demand)
# ===========================================================================
if "audit_9_7" in PHASES:
    phase("9.7 Stage-End 10% Fresh Audit")
    seed = int(args.get("audit_seed", 2026))
    rate = float(CFG["thresholds"]["stage_audit_sample_rate"])
    audit_tasks = []
    for sid in [s for s in STAGES if s != "placement"]:
        stage_items = [it for it in ALL_ITEMS if it["stageId"] == sid]
        if not stage_items:
            continue
        k = max(1, math.ceil(len(stage_items) * rate))
        rng = random.Random(f"{LABEL}:{sid}:{seed}")
        sampled = rng.sample(stage_items, min(k, len(stage_items)))
        sample_ids = [x["itemId"] for x in sampled]
        save_json(OUT_DIR / "9_7_audit" / sid / "sample_ids.json", {"stageId": sid, "seed": seed, "sampleIds": sample_ids})
        for role in ("examiner", "native_editor", "learner"):
            out = OUT_DIR / "9_7_audit" / sid / f"9_1_{role}.json"
            if out.exists() and not FORCE:
                continue
            audit_tasks.append({
                "tag": f"audit97:{sid}:{role}",
                "kind": "9_1",
                "role": role,
                "stageId": sid,
                "items": [compact_item_for_review(x) for x in sampled],
                "out": out,
                "model": MODELS[f"reviewer_{role}"],
            })
        sol_sampled = [compact_item_for_solvability(x) for x in sampled if any(u.get("solvable") for u in x["units"])]
        if sol_sampled:
            for s_num in (1, 2):
                out = OUT_DIR / "9_7_audit" / sid / f"9_2_solver_{s_num}.json"
                if not out.exists() or FORCE:
                    audit_tasks.append({
                        "tag": f"audit97:{sid}:solver{s_num}",
                        "kind": "solv",
                        "solver": s_num,
                        "stageId": sid,
                        "items": sol_sampled,
                        "out": out,
                        "model": MODELS["solver"],
                    })
            amb_sampled = [compact_item_for_ambiguity(x) for x in sampled if any(u.get("solvable") for u in x["units"])]
            out = OUT_DIR / "9_7_audit" / sid / "9_2_ambiguity.json"
            if not out.exists() or FORCE:
                audit_tasks.append({
                    "tag": f"audit97:{sid}:amb",
                    "kind": "amb",
                    "stageId": sid,
                    "items": amb_sampled,
                    "out": out,
                    "model": MODELS["ambiguity"],
                })

    async def run_audit(t):
        if t["kind"] == "9_1":
            role = t["role"]
            schema = SCHEMA_EXAMINER if role == "examiner" else (SCHEMA_NATIVE if role == "native_editor" else SCHEMA_LEARNER)
            prompt = (
                f"{RUBRICS[role]}\n[FRESH 10% STAGE-END AUDIT for {t['stageId']}]\n"
                f"Evaluate ALL {len(t['items'])} items strictly."
                f"{NO_TOOLS_GUARD}\n```json\n{json.dumps({'context': {'stageId': t['stageId']}, 'items': t['items']}, ensure_ascii=False)}\n```"
            )
            res = await agent(prompt, schema=schema, role=f"Audit97 {role} {t['stageId']}", model=t["model"])
        elif t["kind"] == "solv":
            prompt = (
                f"{SIM_PROMPTS['solvability']}\n[FRESH 10% AUDIT]"
                f"{NO_TOOLS_GUARD}\n```json\n{json.dumps(t['items'], ensure_ascii=False)}\n```"
            )
            res = await agent(prompt, schema=SCHEMA_SOLVABILITY, role=f"Audit97 solver{t['solver']} {t['stageId']}", model=t["model"])
        else:
            prompt = (
                f"{SIM_PROMPTS['ambiguity']}\n[FRESH 10% AUDIT]"
                f"{NO_TOOLS_GUARD}\n```json\n{json.dumps(t['items'], ensure_ascii=False)}\n```"
            )
            res = await agent(prompt, schema=SCHEMA_AMBIGUITY, role=f"Audit97 amb {t['stageId']}", model=t["model"])
        save_json(t["out"], {"stageId": t["stageId"], "kind": t["kind"], "model": t["model"], "result": res})
        return {"tag": t["tag"], "ok": True}

    await run_in_waves(audit_tasks, run_audit)

log(f"Workflow completed for label={LABEL}, stages={STAGES}, phases={PHASES}")
