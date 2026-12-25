#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Normalise a content snapshot (lesson packs) into canonical *items* and *units* for the quality system.

  item  = one reviewable thing (a slide quickCheck, a vocab entry, a micro-reading, a drill ...)
  unit  = one auto-gradable answer slot inside an item (an MCQ question, a blank, a matching row ...)

Output (default: scripts/resources/fetch/cache/snapshots/<label>/):
  items.json    every item with raw payload, units (with keys) and English texts
  lessons.json  per-lesson packet: objectives (slides), vocab, item ids, previous lesson summary

Usage:
  python3 scripts/resources/quality/extract_items.py --label old_v7 [--packs-dir web/public/packs]
"""

from __future__ import annotations

import argparse
import copy
import hashlib
import json
import random
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qlib import CACHE_DIR, PACKS_DIR, STAGE_IDS, dump_json, has_cjk, load_json, sha256_text, strip_cjk_parens  # noqa: E402

TFNG = ["TRUE", "FALSE", "NOT GIVEN"]

# Keys that carry the answer or the reasoning; removed from every "blinded" view shown to simulated students.
ANSWER_KEYS = {
    "correctIndex", "answer", "answers", "expectedWords", "expectedSlots", "fullSentence", "fullModelSentence",
    "acceptedAnswers", "answerLetter", "explanation", "why", "evidencePhrase", "targetIndices", "modelParagraph",
    "step1Hint", "analysisTip", "grammarHint", "checklist",
}


def seeded_rng(*parts: str) -> random.Random:
    return random.Random(int(hashlib.sha256("|".join(parts).encode()).hexdigest()[:12], 16))


def blind(obj: Any) -> Any:
    if isinstance(obj, dict):
        return {k: blind(v) for k, v in obj.items() if k not in ANSWER_KEYS}
    if isinstance(obj, list):
        return [blind(x) for x in obj]
    return obj


def choice_unit(uid: str, options: List[str], key: int, prompt: str = "", options_only: bool = True,
                solvable: bool = True, label: str = "") -> Dict[str, Any]:
    return {"unitId": uid, "type": "choice", "prompt": prompt, "label": label, "options": options, "key": key,
            "optionsOnly": options_only, "solvable": solvable}


def en_prose_of(*vals: Any) -> List[str]:
    """Extract genuine English prose sentences/passages for grammar checking (skips fragments & syllable demos)."""
    out: List[str] = []
    for v in vals:
        if isinstance(v, str) and v.strip():
            s = strip_cjk_parens(v)
            if not s or has_cjk(s):
                continue
            if "·" in s or "[0]" in s or "___" in s:
                continue
            if s.startswith("...") or s.startswith("…"):
                continue
            if len(s.split()) < 3:
                continue
            out.append(s)
        elif isinstance(v, list):
            out.extend(en_prose_of(*v))
    return out


def en_texts_of(*vals: Any) -> List[str]:
    return en_prose_of(*vals)


def drill_units(kind: str, d: Dict[str, Any], iid: str) -> Dict[str, Any]:
    """Return {'units': [...], 'english': [...], 'material': blinded view, 'skillNote': str}."""
    units: List[Dict[str, Any]] = []
    english: List[str] = []
    material: Any = blind(d)
    note = ""

    if kind == "sentence_dictation":
        units = [{"unitId": f"blank{i}", "type": "text", "key": [w], "solvable": False, "optionsOnly": False}
                 for i, w in enumerate(d.get("expectedWords", []))]
        english = en_texts_of(d.get("speakText"))
        note = "listening spelling: transcript contains the answer, solvability test not applicable"
    elif kind == "guided_listening_cloze":
        units = [{"unitId": f"blank{i}", "type": "text", "key": [w], "solvable": False, "optionsOnly": False}
                 for i, w in enumerate(d.get("answers", []))]
        english = en_texts_of(d.get("speakText"))
        note = "listening spelling: transcript contains the answer, solvability test not applicable"
    elif kind == "dual_mode_sentence_builder":
        pool = list(d.get("chunks", [])) + list(d.get("distractorChunks", []))
        seeded_rng(iid).shuffle(pool)
        material = {"kind": kind, "zhPrompt": d.get("zhPrompt", ""), "chunkPool": pool,
                    "instruction": "从下列词块中选出所需词块（含干扰项），按正确语序拼出与中文提示一致的完整英文句子。"}
        units = [{"unitId": "sentence", "type": "order", "key": d.get("fullSentence", ""), "solvable": True,
                  "optionsOnly": False}]
        english = en_texts_of(d.get("fullSentence"))
    elif kind == "speaking_short_shadow":
        english = en_texts_of([s.get("en") for s in d.get("shortSentences", [])])
    elif kind == "svo_spotter":
        units = [{"unitId": "indices", "type": "indices", "key": sorted(d.get("targetIndices", [])), "solvable": True,
                  "optionsOnly": False}]
        english = en_texts_of(" ".join(d.get("tokens", [])))
    elif kind == "paraphrase_reflex":
        pairs = d.get("pairs", [])
        paras = [p.get("paraphrase", "") for p in pairs]
        order = list(range(len(paras)))
        seeded_rng(iid).shuffle(order)
        shuffled = [paras[j] for j in order]
        material = {"kind": kind, "instruction": "将每个原词或短语与对应的同义改写配对。",
                    "stems": [p.get("stem", "") for p in pairs], "paraphraseOptions": shuffled}
        for i, p in enumerate(pairs):
            units.append(choice_unit(f"pair{i}", shuffled, order.index(i), prompt=p.get("stem", ""),
                                     options_only=False))
        english = en_texts_of(
            [part.strip() for p in pairs for part in (p.get("contextExample") or "").split("⇄") if part.strip()]
        )
    elif kind == "causal_chain_builder":
        units = [{"unitId": f"slot{i}", "type": "text", "key": [w], "solvable": True, "optionsOnly": False}
                 for i, w in enumerate(d.get("expectedSlots", []))]
        english = en_texts_of(d.get("fullModelSentence"))
    elif kind == "tfng_guided":
        units = [choice_unit("tfng", TFNG, TFNG.index(d.get("answer", "TRUE")), prompt=d.get("statement", ""),
                             options_only=False)]
        english = en_texts_of(d.get("passageSnippet"), d.get("statement"))
    elif kind == "gap_completion":
        units = [{"unitId": f"gap{i}", "type": "text", "key": list(acc), "solvable": d.get("source") == "reading" or bool(d.get("audioScript")),
                  "optionsOnly": False, "wordLimit": d.get("wordLimit")} for i, acc in enumerate(d.get("answers", []))]
        english = en_texts_of(d.get("passage"), d.get("template"),
                              [s.get("text") for s in d.get("audioScript", []) or []])
    elif kind in ("reading_endurance_sprint", "multi_question_passage"):
        english = en_texts_of([p.get("text") for p in d.get("paragraphs", [])])
        for q in d.get("questions", []):
            qid = q.get("qId", f"q{len(units)}")
            sub = q.get("subKind") or q.get("qType") or "mcq"
            if sub == "tfng" and "options" not in q:
                units.append(choice_unit(qid, TFNG, TFNG.index(q.get("answer", "TRUE")), prompt=q.get("prompt", q.get("statement", "")),
                                         options_only=False))
                english += en_texts_of(q.get("prompt"), q.get("statement"))
            elif sub == "gap":
                units.append({"unitId": qid, "type": "text", "key": q.get("acceptedAnswers", []), "solvable": True,
                              "optionsOnly": False, "wordLimit": q.get("wordLimit")})
                english += en_texts_of(q.get("promptTemplate"))
            else:
                opts = q.get("options", [])
                is_tf = opts == TFNG or sub == "tfng"
                units.append(choice_unit(qid, opts, q.get("correctIndex", 0), prompt=q.get("prompt", ""),
                                         options_only=not is_tf, label=sub))
                english += en_texts_of(q.get("prompt"), [] if is_tf else [o for o in opts if o and o[0].isupper()])
    elif kind == "matching_headings" or kind == "matching":
        opts = d.get("options", [])
        for i, (it, ans) in enumerate(zip(d.get("items", []), d.get("answer", []))):
            units.append(choice_unit(f"item{i}", opts, ans, prompt=it, options_only=True, label=kind))
        english = en_texts_of([p.get("text") for p in d.get("paragraphs", []) or []], opts,
                              [s.get("text") for s in d.get("audioScript", []) or []])
    elif kind == "map_labelling":
        letters = [s.get("letter") for s in d.get("slots", [])]
        for i, q in enumerate(d.get("questions", [])):
            if q.get("answerLetter") in letters:
                units.append(choice_unit(f"place{i}", letters, letters.index(q["answerLetter"]), prompt=q.get("place", ""),
                                         options_only=False, label="map"))
        english = en_texts_of([s.get("text") for s in d.get("audioScript", [])])
    elif kind == "mcq_single":
        for i, q in enumerate(d.get("questions", [])):
            units.append(choice_unit(f"mcq{i}", q.get("options", []), q.get("correctIndex", 0), prompt=q.get("prompt", "")))
            english += en_texts_of(q.get("prompt"), q.get("options"))
        english += en_texts_of([s.get("text") for s in d.get("audioScript", [])])
    elif kind == "mcq_multi":
        ans = d.get("answer") or d.get("correctIndices") or []
        units = [{"unitId": "multi", "type": "multi_choice", "prompt": d.get("prompt", ""), "options": d.get("options", []),
                  "key": sorted(ans), "solvable": True, "optionsOnly": True}]
        english = en_texts_of(d.get("prompt"), d.get("options"), [s.get("text") for s in d.get("audioScript", [])])
    elif kind == "minimal_pair":
        units = [
            {
                "unitId": f"pair{i}",
                "type": "choice",
                "options": [it.get("wordA", ""), it.get("wordB", "")],
                "key": int(it.get("targetSide", 0)),
                "solvable": False,
                "optionsOnly": False,
            }
            for i, it in enumerate(d.get("items", []))
        ]
        english = []
        note = "minimal pair audio discrimination: audio required, text-only solvability not applicable"
    elif kind == "paragraph_writing":
        english = en_texts_of(d.get("modelParagraph"))
    else:
        english = []
        note = f"unknown kind {kind}"
    return {"units": units, "english": english, "material": material, "note": note}


def lesson_items(lesson: Dict[str, Any]) -> List[Dict[str, Any]]:
    lid = lesson["lessonId"]
    sid = lesson["stageId"]
    items: List[Dict[str, Any]] = []

    def add(item_id: str, kind: str, section: str, payload: Any, units: List[Dict[str, Any]], english: List[str],
            material: Any, note: str = "") -> None:
        items.append({
            "itemId": item_id, "stageId": sid, "lessonId": lid, "kind": kind, "section": section,
            "payload": payload, "material": material, "units": units, "english": english, "note": note,
            "contentHash": sha256_text(json.dumps(payload, ensure_ascii=False, sort_keys=True))[:16],
        })

    for s in lesson.get("slides", []):
        qc = s.get("quickCheck")
        ve = s.get("visualExample") or {}
        if qc:
            opts = qc.get("options", [])
            ci = qc.get("correctIndex", 0)
            correct_opt = opts[ci] if 0 <= ci < len(opts) else ""
            units = [choice_unit("qc", opts, ci, prompt=qc.get("question", ""))]
            material = {"teaching": {"headline": s.get("headline"), "explanation": s.get("explanation"),
                                     "example": ve.get("sentence")},
                        "question": qc.get("question"), "options": opts}
            # Only grammar-check the correct option in quickCheck (wrong options may be intentional spelling/grammar traps)
            qc_en = [correct_opt] if (correct_opt and correct_opt[0].isupper() and correct_opt.rstrip()[-1:] in ".?!") else []
            add(f"{lid}/slide/{s['slideId']}", "quick_check", "board", s, units,
                en_texts_of(ve.get("sentence"), qc_en), material)

    for v in lesson.get("vocabDrills", []):
        add(f"{lid}/vocab/{v.get('itemId', v.get('word'))}", "vocab_entry", "vocab", v, [], [], v)

    mr = lesson.get("microReading") or {}
    if mr:
        text = " ".join(seg.get("text", "") for seg in mr.get("segments", []))
        cc = mr.get("comprehensionCheck")
        units = []
        if cc:
            units = [choice_unit("cc", cc.get("options", []), cc.get("correctIndex", 0), prompt=cc.get("question", ""))]
        material = {"text": text, "question": (cc or {}).get("question"), "options": (cc or {}).get("options")}
        add(f"{lid}/microReading", "micro_reading", "micro_reading", mr, units,
            en_texts_of(text, (cc or {}).get("options", [])), material)

    for d_idx, d in enumerate(lesson.get("scaffoldedDrills", [])):
        kind = d.get("kind", "?")
        iid = f"{lid}/drill/{d_idx}:{kind}"
        r = drill_units(kind, d, iid)
        add(iid, kind, "practice", d, r["units"], r["english"], r["material"], r["note"])
    return items


def objectives_of(lesson: Dict[str, Any]) -> List[Dict[str, str]]:
    """Teaching objectives. Uses explicit `objectives` if a pack provides them, else one per board slide."""
    if lesson.get("objectives"):
        return [{"objectiveId": o["objectiveId"], "text": o["text"]} for o in lesson["objectives"]]
    return [{"objectiveId": s["slideId"], "text": f"{s.get('badge', '')} {s.get('headline', '')}".strip()}
            for s in lesson.get("slides", [])]


def placement_items(manifest: Dict[str, Any]) -> List[Dict[str, Any]]:
    out = []
    for q in manifest.get("placementBank", []):
        units = []
        if q.get("kind") == "choice":
            units = [choice_unit("cat", q.get("options", []), q.get("correctIndex", 0), prompt=q.get("prompt", ""))]
        else:
            units = [{"unitId": "spell", "type": "text", "key": q.get("expectedSpellings", []), "solvable": False,
                      "optionsOnly": False}]
        out.append({"itemId": f"placement/{q['questionId']}", "stageId": "placement", "lessonId": "placement",
                    "kind": f"cat_{q.get('kind')}", "section": "placement", "payload": q, "material": blind(q),
                    "units": units, "english": en_texts_of(q.get("subText")), "note": "",
                    "contentHash": sha256_text(json.dumps(q, ensure_ascii=False, sort_keys=True))[:16]})
    return out


def extract(packs_dir: Path) -> Dict[str, Any]:
    v6 = packs_dir / "v6"
    manifest = load_json(v6 / "manifest.json")
    items: List[Dict[str, Any]] = []
    lessons: List[Dict[str, Any]] = []
    prev: Optional[Dict[str, Any]] = None
    for sid in STAGE_IDS:
        sp = load_json(v6 / f"{sid}.json")
        for lesson in sp.get("lessons", []):
            li = lesson_items(lesson)
            items.extend(li)
            lessons.append({
                "lessonId": lesson["lessonId"], "stageId": sid, "order": lesson.get("order"),
                "title": lesson.get("title"), "subtitle": lesson.get("subtitle"),
                "objectives": objectives_of(lesson),
                "targetVocab": [v.get("word") for v in lesson.get("vocabDrills", [])],
                "itemIds": [it["itemId"] for it in li],
                "previous": None if prev is None else {"lessonId": prev["lessonId"], "title": prev.get("title"),
                                                         "objectives": objectives_of(prev)},
            })
            prev = lesson
    items.extend(placement_items(manifest))
    return {"items": items, "lessons": lessons}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--label", required=True)
    ap.add_argument("--packs-dir", default=str(PACKS_DIR))
    ap.add_argument("--out-dir", default="")
    a = ap.parse_args()
    res = extract(Path(a.packs_dir))
    out = Path(a.out_dir) if a.out_dir else CACHE_DIR / "snapshots" / a.label
    dump_json(out / "items.json", res["items"])
    dump_json(out / "lessons.json", res["lessons"])
    n_units = sum(len(i["units"]) for i in res["items"])
    print(f"[extract] {len(res['items'])} items, {n_units} units, {len(res['lessons'])} lessons -> {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
