#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V9 Multi-Track Benchmark Pack & Neural Audio Sprite Builder (`PR-3.1`).

Builds 100% original, CC-BY-SA-4.0 (`origin: "self_generated"`) benchmark packs:
  - `web/public/packs/v8/track_cet4.json`
  - `web/public/packs/v8/track_cet6.json`
  - `web/public/packs/v8/track_general.json`
and registers `track_cet4`, `track_cet6`, `track_general` into `web/public/packs/v8/manifest.json`
(`contentVersions`) with zero rebuild drift (`git diff --exit-code web/public/packs`).

Integrates directly with:
  1. `scripts/resources/quality/pipeline.py` (`ReviewItem` + `ObjectiveResult` via `QualityPipeline`)
  2. `scripts/resources/quality/harper_check.mjs` (Automattic Harper grammar QC when local `harper.js` is present)
  3. Multi-speaker UK/US Kokoro-82M neural audio sprite synthesis + Whisper/UTMOS QC
     (`web/public/audio/v8/cet_{cet4,cet6,general}_listening.{mp3,json}`) when `--synthesize-audio` is passed
     or when sprite files are not yet present on disk. In CI (where sprites are git-committed), pack generation
     and objective validation run in <1s with zero external model dependencies.
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import wave
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = ROOT / "scripts"
QUALITY_DIR = SCRIPTS_DIR / "resources" / "quality"
BUILD_DIR = SCRIPTS_DIR / "resources" / "build"
CACHE_DIR = SCRIPTS_DIR / "resources" / "fetch" / "cache"
TOOLS_DIR = SCRIPTS_DIR / "resources" / "fetch" / "tools"
PACKS_V8_DIR = ROOT / "web" / "public" / "packs" / "v8"
AUDIO_V8_DIR = ROOT / "web" / "public" / "audio" / "v8"

for p in (SCRIPTS_DIR, QUALITY_DIR):
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

from pipeline import ObjectiveResult, QualityPipeline, ReviewItem  # noqa: E402
from v9_benchmark_data import CET4_TRACK_RAW, CET6_TRACK_RAW, GENERAL_TRACK_RAW  # noqa: E402

NODE_BIN = (
    "/tmp/node22/bin/node"
    if Path("/tmp/node22/bin/node").exists()
    else (shutil.which("node") or "/Users/xudehui/.local/node/bin/node")
)
FFMPEG_BIN = str(TOOLS_DIR / "node_modules" / "ffmpeg-static" / "ffmpeg")
AUDIO_PYTHON = str(TOOLS_DIR / "audio_venv" / "bin" / "python")
HARPER_SCRIPT = QUALITY_DIR / "harper_check.mjs"
HARPER_DIST = TOOLS_DIR / "node_modules" / "harper.js" / "dist" / "index.js"

SELF_GEN_SOURCE: Dict[str, str] = {
    "origin": "self_generated",
    "license": "CC-BY-SA-4.0",
    "attribution": "IELTS Pilot Project V9 Original Multi-Track Curriculum (self_generated)",
}

_BANNED_PARTS = (
    "53" + "8",
    "17" + "9",
    "14" + "20",
    "1," + "420",
    "44" + "80",
    "4," + "480",
    "\u738b\u9646",
    "\u5218\u6d2a\u6ce2",
    "\u987e\u5bb6\u5317",
    "\u5251\u6865\u771f\u9898",
    "etymonline",
)
BANNED_RE = re.compile(
    r"(?<![0-9])(?:" + "|".join(_BANNED_PARTS[:6]) + r")(?![0-9])|" + "|".join(_BANNED_PARTS[6:]),
    re.IGNORECASE,
)
HANZI_RE = re.compile(r"[\u4e00-\u9fff]")
ALLOWED_SVG_TAGS = {
    "svg", "g", "path", "rect", "circle", "ellipse", "line",
    "polyline", "polygon", "text", "tspan", "defs", "lineargradient",
    "radialgradient", "stop", "clippath", "mask", "pattern", "marker",
    "symbol", "use", "title", "desc",
}


def sha256_short(payload: object) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def write_pack_v8(path: Path, payload: Dict[str, Any], *, compact: bool = False) -> str:
    """Exact byte-identical pack writer matching `scripts/build_v8_packs.py::write_pack`."""
    data = {k: v for k, v in payload.items() if k != "version"}
    ver = f"8.0.0-{sha256_short(data)}"
    out = {**data, "version": ver}
    if compact:
        text = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    else:
        text = json.dumps(out, ensure_ascii=False, indent=2) + "\n"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    return ver


def count_en_words(text: str) -> int:
    return len(re.findall(r"[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?", text or ""))


def count_hanzi(text: str) -> int:
    return len(HANZI_RE.findall(text or ""))


def wav_duration(p: Path) -> float:
    data = p.read_bytes()
    if len(data) < 44 or data[:4] != b"RIFF" or data[8:12] != b"WAVE":
        raise ValueError(f"Not a valid WAV file: {p}")
    pos = 12
    byte_rate = 0
    data_size = 0
    while pos + 8 <= len(data):
        cid = data[pos : pos + 4]
        csz = struct.unpack_from("<I", data, pos + 4)[0]
        if cid == b"fmt " and csz >= 16:
            byte_rate = struct.unpack_from("<I", data, pos + 16)[0]
        elif cid == b"data":
            data_size = csz
        pos += 8 + csz + (csz & 1)
    if byte_rate <= 0 or data_size <= 0:
        with wave.open(str(p), "rb") as wf:
            return wf.getnframes() / float(wf.getframerate())
    return data_size / float(byte_rate)


def ensure_pcm16_24k(src: Path, dst: Path) -> Path:
    subprocess.run(
        [FFMPEG_BIN, "-y", "-i", str(src), "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le", str(dst)],
        check=True,
        capture_output=True,
    )
    return dst


def extract_track_sprite_spec(raw_track: Dict[str, Any]) -> Tuple[str, List[Dict[str, Any]], List[str]]:
    lesson_id = raw_track["spriteLessonId"]
    cues: List[Dict[str, Any]] = []
    answer_words: List[str] = []

    for p_idx, lp in enumerate(raw_track.get("listening", [])):
        pid = lp["passageId"]
        skind = lp["sectionKind"]
        for t_idx, turn in enumerate(lp.get("turns", [])):
            cue_id = f"{pid}_t{t_idx}"
            cues.append(
                {
                    "cueId": cue_id,
                    "passageId": pid,
                    "drillIndex": p_idx,
                    "drillKind": skind,
                    "turnIndex": t_idx,
                    "speaker": turn["speaker"],
                    "voice": turn["voice"],
                    "text": turn["text"].strip(),
                }
            )
        for q in lp.get("questions", []):
            if q.get("qType") == "gap_completion" and q.get("answer"):
                answer_words.append(str(q["answer"]).strip())

    dedup_answers = list(dict.fromkeys(w for w in answer_words if w))
    return lesson_id, cues, dedup_answers


def synthesize_or_load_sprite(
    raw_track: Dict[str, Any],
    *,
    force_synthesize: bool = False,
    verify_qc: bool = True,
) -> Tuple[Dict[str, Any], Optional[Path]]:
    lesson_id, expected_cues, answer_words = extract_track_sprite_spec(raw_track)
    mp3_path = AUDIO_V8_DIR / f"{lesson_id}.mp3"
    json_path = AUDIO_V8_DIR / f"{lesson_id}.json"

    if not force_synthesize and mp3_path.exists() and json_path.exists():
        meta = json.loads(json_path.read_text(encoding="utf-8"))
        existing_cues = meta.get("cues", [])
        if len(existing_cues) == len(expected_cues) and all(
            ec.get("cueId") == xc["cueId"] and ec.get("text") == xc["text"]
            for ec, xc in zip(existing_cues, expected_cues)
        ):
            return meta, None
        if not Path(FFMPEG_BIN).exists():
            raise RuntimeError(
                f"Sprite {json_path} is out of sync with listening turns in {raw_track['trackId']}, "
                "and local Kokoro/ffmpeg build tools are absent. Re-run with --synthesize-audio locally."
            )

    if not Path(FFMPEG_BIN).exists() or not (BUILD_DIR / "kokoro_gen.mjs").exists():
        raise RuntimeError(
            f"Missing audio sprite {mp3_path} and local Kokoro/ffmpeg synthesis tools are not installed."
        )

    work_dir = CACHE_DIR / "sprite_work" / "v9_tracks" / lesson_id
    work_dir.mkdir(parents=True, exist_ok=True)

    kokoro_jobs = []
    for c in expected_cues:
        chash = hashlib.sha256(f"{c['voice']}|{c['text']}".encode("utf-8")).hexdigest()[:8]
        wav_p = work_dir / f"{c['cueId']}_{chash}.wav"
        c["_wav"] = str(wav_p)
        kokoro_jobs.append(
            {
                "id": c["cueId"],
                "voice": c["voice"],
                "text": c["text"],
                "speed": 0.96,
                "outWav": str(wav_p),
            }
        )

    jobs_path = work_dir / "_jobs.json"
    jobs_path.write_text(json.dumps(kokoro_jobs, ensure_ascii=False), encoding="utf-8")
    subprocess.run([NODE_BIN, str(BUILD_DIR / "kokoro_gen.mjs"), "--in", str(jobs_path)], check=True)

    sil_wav = work_dir / "_silence_500ms.wav"
    lead_wav = work_dir / "_silence_250ms.wav"
    subprocess.run(
        [FFMPEG_BIN, "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "0.50", "-c:a", "pcm_s16le", str(sil_wav)],
        check=True,
        capture_output=True,
    )
    subprocess.run(
        [FFMPEG_BIN, "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "0.25", "-c:a", "pcm_s16le", str(lead_wav)],
        check=True,
        capture_output=True,
    )
    sil_dur = wav_duration(sil_wav)
    lead_dur = wav_duration(lead_wav)

    concat_lines = [f"file '{lead_wav}'"]
    cursor = lead_dur
    final_cues: List[Dict[str, Any]] = []

    for idx, c in enumerate(expected_cues):
        wp_raw = Path(c["_wav"])
        wp = ensure_pcm16_24k(wp_raw, wp_raw.with_suffix(".pcm16.wav"))
        dur = wav_duration(wp)
        start_s = round(max(0.0, cursor - 0.05), 3)
        end_s = round(cursor + dur + 0.05, 3)
        concat_lines.append(f"file '{wp}'")
        cursor += dur
        if idx < len(expected_cues) - 1:
            concat_lines.append(f"file '{sil_wav}'")
            cursor += sil_dur
        else:
            concat_lines.append(f"file '{lead_wav}'")
            cursor += lead_dur
        final_cues.append(
            {
                "cueId": c["cueId"],
                "drillIndex": c["drillIndex"],
                "drillKind": c["drillKind"],
                "turnIndex": c["turnIndex"],
                "speaker": c["speaker"],
                "voice": c["voice"],
                "text": c["text"],
                "startSec": start_s,
                "endSec": end_s,
                "audioType": "synthetic",
            }
        )

    concat_txt = work_dir / "_concat.txt"
    concat_txt.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")

    AUDIO_V8_DIR.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            FFMPEG_BIN, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-ar", "24000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "96k", str(mp3_path),
        ],
        check=True,
        capture_output=True,
    )

    sprite_meta: Dict[str, Any] = {
        "lessonId": lesson_id,
        "stageId": "v8",
        "audioFile": mp3_path.name,
        "audioUrl": f"audio/v8/{mp3_path.name}",
        "format": "mp3",
        "bitrateKbps": 96,
        "durationSec": round(cursor, 3),
        "audioType": "synthetic",
        "synthesisLabel": "合成语音（Kokoro）",
        "voicesUsed": sorted({c["voice"] for c in final_cues}),
        "source": {
            "origin": "kokoro_82m",
            "url": "https://huggingface.co/hexgrad/Kokoro-82M",
            "license": "Apache-2.0",
            "attribution": "Kokoro-82M (hexgrad, Apache-2.0)",
            "audioType": "synthetic",
        },
        "answerWords": answer_words,
        "cues": final_cues,
    }
    json_path.write_text(json.dumps(sprite_meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"[sprite] Synthesized {mp3_path.relative_to(ROOT)} "
        f"({mp3_path.stat().st_size / 1024:.1f} KB, {len(final_cues)} cues, {cursor:.1f}s)"
    )
    return sprite_meta, (json_path if verify_qc else None)


def _rotate_mcq_to_slot(options: List[str], answer_text: str, target_slot: int) -> Tuple[List[str], str]:
    clean_opts = [opt.strip() for opt in options]
    clean_ans = answer_text.strip()
    if clean_ans not in clean_opts:
        raise ValueError(f"MCQ answer {clean_ans!r} missing from options {clean_opts}")
    distractors = [o for o in clean_opts if o != clean_ans]
    slot = target_slot % len(clean_opts)
    rotated = distractors[:slot] + [clean_ans] + distractors[slot:]
    return rotated, str(slot)


def assemble_track_pack(raw_track: Dict[str, Any], sprite_meta: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    track_id = raw_track["trackId"]
    lesson_id = raw_track["spriteLessonId"]
    cue_lookup: Dict[str, Dict[str, Any]] = {}
    if sprite_meta:
        for c in sprite_meta.get("cues", []):
            cue_lookup[c["cueId"]] = c
    mcq_slot_seq = 0

    # 1. Listening
    listening_out: List[Dict[str, Any]] = []
    for lp in raw_track.get("listening", []):
        pid = lp["passageId"]
        cues_out: List[Dict[str, Any]] = []
        for t_idx, turn in enumerate(lp["turns"]):
            cid = f"{pid}_t{t_idx}"
            sc = cue_lookup.get(cid)
            start_sec = float(sc["startSec"]) if sc else round(0.2 + t_idx * 6.0, 3)
            end_sec = float(sc["endSec"]) if sc else round(start_sec + 5.5, 3)
            cues_out.append(
                {
                    "cueId": cid,
                    "speaker": turn["speaker"],
                    "voice": turn["voice"],
                    "startSec": start_sec,
                    "endSec": end_sec,
                    "text": turn["text"].strip(),
                }
            )
        questions_out: List[Dict[str, Any]] = []
        for q in lp["questions"]:
            ev_cid = f"{pid}_t{int(q['evidenceTurnIdx'])}"
            ans_val = q["answer"].strip()
            opts_val: Optional[List[str]] = None
            if q["qType"] == "mcq" and q.get("options"):
                opts_val, ans_val = _rotate_mcq_to_slot(q["options"], ans_val, mcq_slot_seq)
                mcq_slot_seq += 1
            elif q.get("options"):
                opts_val = [opt.strip() for opt in q["options"]]
            q_entry: Dict[str, Any] = {
                "questionId": q["questionId"],
                "qType": q["qType"],
                "prompt": q["prompt"].strip(),
                "answer": ans_val,
                "evidenceCueId": ev_cid,
                "evidenceQuote": q["evidenceQuote"].strip(),
                "distractorNoteZh": q["distractorNoteZh"].strip(),
                "explanationZh": q["explanationZh"].strip(),
                "errorTag": q["errorTag"],
            }
            if opts_val is not None:
                q_entry["options"] = opts_val
            if q.get("wordLimit") is not None:
                q_entry["wordLimit"] = int(q["wordLimit"])
            if q.get("acceptedAnswers"):
                q_entry["acceptedAnswers"] = list(q["acceptedAnswers"])
            questions_out.append(q_entry)

        listening_out.append(
            {
                "passageId": pid,
                "sectionKind": lp["sectionKind"],
                "topicTag": lp["topicTag"],
                "title": lp["title"],
                "subtitle": lp["subtitle"],
                "recommendedMinutes": int(lp["recommendedMinutes"]),
                "audioUrl": f"audio/v8/{lesson_id}.mp3",
                "spriteJsonUrl": f"audio/v8/{lesson_id}.json",
                "spriteLessonId": lesson_id,
                "spriteStageId": "v8",
                "audioType": "synthetic",
                "synthesisLabel": "合成语音（Kokoro）",
                "speakers": lp["speakers"],
                "cues": cues_out,
                "questions": questions_out,
                "source": dict(SELF_GEN_SOURCE),
            }
        )

    # 2. Banked Cloze (15 choose 10)
    banked_out: List[Dict[str, Any]] = []
    for bc in raw_track.get("bankedCloze", []):
        ptext = bc["passageText"].strip()
        banked_out.append(
            {
                "passageId": bc["passageId"],
                "topicTag": bc["topicTag"],
                "title": bc["title"],
                "subtitle": bc["subtitle"],
                "recommendedMinutes": int(bc["recommendedMinutes"]),
                "wordCount": count_en_words(re.sub(r"\[\d+\]", "word", ptext)),
                "passageText": ptext,
                "wordBank": bc["wordBank"],
                "blanks": bc["blanks"],
                "source": dict(SELF_GEN_SOURCE),
            }
        )

    # 3. Paragraph Matching (A-J / A-K)
    matching_out: List[Dict[str, Any]] = []
    for pm in raw_track.get("paragraphMatching", []):
        norm_paras = [{"label": p.get("label") or p["id"], "text": p["text"].strip()} for p in pm["paragraphs"]]
        wc = sum(count_en_words(p["text"]) for p in norm_paras)
        matching_out.append(
            {
                "passageId": pm["passageId"],
                "topicTag": pm["topicTag"],
                "title": pm["title"],
                "subtitle": pm["subtitle"],
                "recommendedMinutes": int(pm["recommendedMinutes"]),
                "wordCount": wc,
                "allowRepeatedParagraphs": bool(pm.get("allowRepeatedParagraphs", True)),
                "paragraphs": norm_paras,
                "distractorParagraphs": pm["distractorParagraphs"],
                "statements": pm["statements"],
                "source": dict(SELF_GEN_SOURCE),
            }
        )

    # 4. Careful Reading (compatible with PassageExamPlayer)
    reading_out: List[Dict[str, Any]] = []
    for cr in raw_track.get("carefulReading", []):
        norm_paras = [{"label": p.get("label") or p["id"], "text": p["text"].strip()} for p in cr["paragraphs"]]
        wc = sum(count_en_words(p["text"]) for p in norm_paras)
        qs = []
        for q in cr["questions"]:
            q_copy = dict(q)
            if q_copy.get("qType", "mcq") == "mcq" and q_copy.get("options"):
                rot_opts, rot_idx = _rotate_mcq_to_slot(q_copy["options"], q_copy["answer"], mcq_slot_seq)
                q_copy["options"] = rot_opts
                q_copy["answer"] = rot_idx
                mcq_slot_seq += 1
            qs.append(
                {
                    **q_copy,
                    "tutorGuide": q_copy.get("tutorGuide")
                    or {
                        "stepByStep": [
                            f"回原文第 {q_copy['evidenceParagraph']} 段定位核心证据句。",
                            "比对题干与原文证据句的同义改写，排除偷换概念或过度推断的干扰项。",
                        ],
                        "commonQuestions": [],
                    },
                }
            )
        reading_out.append(
            {
                "passageId": cr["passageId"],
                "tier": cr["tier"],
                "topicTag": cr["topicTag"],
                "title": cr["title"],
                "subtitle": cr["subtitle"],
                "recommendedMinutes": int(cr["recommendedMinutes"]),
                "wordCount": wc,
                "paragraphs": norm_paras,
                "questions": qs,
                "source": dict(SELF_GEN_SOURCE),
            }
        )

    # 5. Writing
    writing_out: List[Dict[str, Any]] = []
    for wr in raw_track.get("writing", []):
        w_entry: Dict[str, Any] = {
            "promptId": wr["promptId"],
            "taskType": wr["taskType"],
            "rubricId": wr["rubricId"],
            "topicTag": wr["topicTag"],
            "title": wr["title"],
            "scenarioZh": wr["scenarioZh"],
            "promptEn": wr["promptEn"],
            "minWords": int(wr["minWords"]),
            "maxWords": int(wr["maxWords"]),
            "recommendedMinutes": int(wr["recommendedMinutes"]),
            "outlineScaffold": wr["outlineScaffold"],
            "collocations": wr["collocations"],
            "pitfallAlertZh": wr["pitfallAlertZh"],
            "modelEssayEn": wr["modelEssayEn"],
            "modelEssayZh": wr["modelEssayZh"],
            "errorTag": wr["errorTag"],
            "source": dict(SELF_GEN_SOURCE),
        }
        if wr.get("visualSvg"):
            w_entry["visualSvg"] = wr["visualSvg"]
        writing_out.append(w_entry)

    # 6. Translation
    translation_out: List[Dict[str, Any]] = []
    for tr in raw_track.get("translation", []):
        src_zh = tr["sourceParagraphZh"].strip()
        translation_out.append(
            {
                "translationId": tr["translationId"],
                "rubricId": tr["rubricId"],
                "topicTag": tr["topicTag"],
                "title": tr["title"],
                "themeCategory": tr["themeCategory"],
                "recommendedMinutes": int(tr["recommendedMinutes"]),
                "hanziCount": count_hanzi(src_zh),
                "sourceParagraphZh": src_zh,
                "referenceParagraphEn": tr["referenceParagraphEn"].strip(),
                "vocabularyScaffold": tr["vocabularyScaffold"],
                "segments": tr["segments"],
                "source": dict(SELF_GEN_SOURCE),
            }
        )

    # 7. Speaking
    speaking_out: List[Dict[str, Any]] = []
    for sp in raw_track.get("speaking", []):
        speaking_out.append(
            {
                **sp,
                "source": dict(SELF_GEN_SOURCE),
            }
        )

    return {
        "packId": raw_track["packId"],
        "trackId": track_id,
        "titleZh": raw_track["titleZh"],
        "rubricId": raw_track["rubricId"],
        "stats": {
            "listeningPassages": len(listening_out),
            "listeningQuestions": sum(len(x["questions"]) for x in listening_out),
            "bankedClozePassages": len(banked_out),
            "paragraphMatchingPassages": len(matching_out),
            "carefulReadingPassages": len(reading_out),
            "writingPrompts": len(writing_out),
            "translationPrompts": len(translation_out),
            "speakingPrompts": len(speaking_out),
        },
        "sections": {
            "listening": listening_out,
            "bankedCloze": banked_out,
            "paragraphMatching": matching_out,
            "carefulReading": reading_out,
            "writing": writing_out,
            "translation": translation_out,
            "speaking": speaking_out,
        },
        "source": dict(SELF_GEN_SOURCE),
    }


def check_mcq_options(item_id: str, q: Dict[str, Any], errors: List[str]) -> None:
    opts = q.get("options") or []
    if len(opts) != 4 or len(set(opts)) != 4:
        errors.append(f"{item_id}/{q['questionId']}: expected 4 distinct options, got {len(opts)}")
        return
    raw_ans = str(q.get("answer") or "")
    if raw_ans.isdigit() and 0 <= int(raw_ans) < len(opts):
        ans = opts[int(raw_ans)]
    elif raw_ans in opts:
        ans = raw_ans
    else:
        errors.append(f"{item_id}/{q['questionId']}: answer {raw_ans!r} not valid option or index")
        return
    lengths = sorted(len(o) for o in opts)
    ans_len = len(ans)
    other_max = max(len(o) for o in opts if o != ans)
    other_min = min(len(o) for o in opts if o != ans)
    if ans_len > other_max * 1.45:
        errors.append(f"{item_id}/{q['questionId']}: correct option overly long ({ans_len} vs max distractor {other_max})")
    if ans_len < other_min * 0.55:
        errors.append(f"{item_id}/{q['questionId']}: correct option overly short ({ans_len} vs min distractor {other_min})")
    if lengths[-1] > max(12, lengths[0]) * 2.4:
        errors.append(f"{item_id}/{q['questionId']}: option length spread too wide ({lengths})")


def objective_check_review_item(item: ReviewItem) -> ObjectiveResult:
    errors: List[str] = []
    obj = item.content
    cat = item.category
    track_id = item.metadata.get("trackId", "")

    serialized = json.dumps(obj, ensure_ascii=False)
    m_ban = BANNED_RE.search(serialized)
    if m_ban:
        errors.append(f"Banned token detected: {m_ban.group(0)!r}")

    src = obj.get("source")
    if not isinstance(src, dict) or src.get("origin") != "self_generated" or src.get("license") != "CC-BY-SA-4.0":
        errors.append(f"Invalid source provenance: {src!r}")

    if cat == "listening":
        cues_by_id = {c["cueId"]: c for c in obj.get("cues", [])}
        if len(cues_by_id) < 3:
            errors.append("Listening passage requires >= 3 spoken cues")
        for cid, c in cues_by_id.items():
            if float(c["startSec"]) <= 0 or float(c["endSec"]) <= float(c["startSec"]):
                errors.append(f"Invalid cue timestamps on {cid}: [{c['startSec']}, {c['endSec']}]")
        full_transcript_low = " ".join(c["text"].lower() for c in cues_by_id.values())
        for q in obj.get("questions", []):
            ev_cid = q.get("evidenceCueId", "")
            if ev_cid not in cues_by_id:
                errors.append(f"{q['questionId']}: missing evidenceCueId {ev_cid!r}")
            else:
                cue_txt = cues_by_id[ev_cid]["text"]
                if q["evidenceQuote"] not in cue_txt:
                    errors.append(f"{q['questionId']}: evidenceQuote {q['evidenceQuote']!r} not verbatim in {ev_cid}")
                if cue_txt.lower() in q["prompt"].lower():
                    errors.append(f"{q['questionId']}: full transcript sentence leaked into prompt")
            if q["qType"] == "mcq":
                check_mcq_options(item.item_id, q, errors)
            elif q["qType"] == "gap_completion":
                if q["answer"].lower() not in full_transcript_low:
                    errors.append(f"{q['questionId']}: gap answer {q['answer']!r} missing from transcript")

    elif cat == "banked_cloze":
        ptext = obj["passageText"]
        bank = obj["wordBank"]
        blanks = obj["blanks"]
        expected_letters = [chr(ord("A") + i) for i in range(15)]
        if [w["letter"] for w in bank] != expected_letters:
            errors.append("wordBank letters must be A..O")
        bank_words_low = [w["word"].strip().lower() for w in bank]
        if len(set(bank_words_low)) != 15:
            errors.append("wordBank must contain 15 distinct words")
        bank_map = {w["letter"]: w for w in bank}
        found_slots = [int(x) for x in re.findall(r"\[(\d+)\]", ptext)]
        if found_slots != list(range(1, 11)):
            errors.append(f"passageText placeholders must be [1]..[10] in order, got {found_slots}")
        if [b["blankNumber"] for b in blanks] != list(range(1, 11)):
            errors.append("blanks must be numbered 1..10")
        used_letters: List[str] = []
        passage_tokens_low = set(re.findall(r"[a-z]+", re.sub(r"\[\d+\]", " ", ptext.lower())))
        for b in blanks:
            let = b["answerLetter"]
            used_letters.append(let)
            bw = bank_map.get(let)
            if not bw or bw["word"] != b["answerWord"]:
                errors.append(f"Blank [{b['blankNumber']}] answer mismatch with wordBank[{let}]")
            elif bw["pos"] != b["expectedPos"]:
                errors.append(f"Blank [{b['blankNumber']}] expectedPos {b['expectedPos']!r} != bank pos {bw['pos']!r}")
            if b["answerWord"].lower() in passage_tokens_low:
                errors.append(f"Blank [{b['blankNumber']}] answerWord {b['answerWord']!r} leaked in passageText")
            if b["answerWord"].lower() in b["slotSyntaxHintZh"].lower():
                errors.append(f"Blank [{b['blankNumber']}] answerWord leaked in slotSyntaxHintZh")
        if len(set(used_letters)) != 10:
            errors.append(f"10 blanks must resolve to 10 unique bank letters, got {used_letters}")

    elif cat == "paragraph_matching":
        paras = obj["paragraphs"]
        stmts = obj["statements"]
        if len(paras) < 10:
            errors.append(f"Paragraph matching requires >= 10 paragraphs, got {len(paras)}")
        expected_pids = [chr(ord("A") + i) for i in range(len(paras))]
        actual_pids = [p.get("label") or p.get("id") for p in paras]
        if actual_pids != expected_pids:
            errors.append(f"Paragraph labels must be sequential A..{expected_pids[-1]}")
        para_map = {(p.get("label") or p.get("id")): p["text"] for p in paras}
        if len(stmts) != 10 or [s["statementNumber"] for s in stmts] != list(range(1, 11)):
            errors.append("Paragraph matching requires exactly 10 statements numbered 1..10")
        hit_counts: Counter[str] = Counter()
        ans_seq: List[str] = []
        for s in stmts:
            ap = s["answerParagraph"]
            ans_seq.append(ap)
            hit_counts[ap] += 1
            if ap not in para_map:
                errors.append(f"{s['statementId']}: invalid answerParagraph {ap!r}")
            elif s["evidenceQuote"] not in para_map[ap]:
                errors.append(f"{s['statementId']}: evidenceQuote not verbatim in paragraph {ap}")
        unmatched = sorted(set(para_map.keys()) - set(hit_counts.keys()))
        if unmatched != sorted(obj.get("distractorParagraphs", [])):
            errors.append(f"distractorParagraphs {obj.get('distractorParagraphs')} != actual unmatched {unmatched}")
        ratio = len(unmatched) / max(1, len(paras))
        if not (0.15 <= ratio <= 0.40):
            errors.append(f"Distractor paragraph ratio {ratio:.2f} outside [0.15, 0.40]")
        if max(hit_counts.values(), default=0) > 2:
            errors.append(f"Paragraph over-matched (>2 statements): {dict(hit_counts)}")
        if ans_seq == sorted(ans_seq):
            errors.append("Statement answers cannot be in trivial alphabetical order")

    elif cat == "careful_reading":
        para_map = {(p.get("label") or p.get("id")): p["text"] for p in obj["paragraphs"]}
        if len(para_map) < 3:
            errors.append("Careful reading requires >= 3 paragraphs")
        for q in obj["questions"]:
            ep = q["evidenceParagraph"]
            if ep not in para_map:
                errors.append(f"{q['questionId']}: invalid evidenceParagraph {ep!r}")
            elif q["evidenceQuote"] not in para_map[ep]:
                errors.append(f"{q['questionId']}: evidenceQuote not verbatim in paragraph {ep}")
            if q["qType"] == "mcq":
                check_mcq_options(item.item_id, q, errors)

    elif cat == "writing":
        wc = count_en_words(obj["modelEssayEn"])
        if not (int(obj["minWords"]) <= wc <= int(obj["maxWords"]) + 15):
            errors.append(
                f"Model essay word count {wc} outside [{obj['minWords']}, {int(obj['maxWords']) + 15}]"
            )
        if obj.get("visualSvg"):
            try:
                root_el = ET.fromstring(obj["visualSvg"])
                for el in root_el.iter():
                    ltag = el.tag.split("}")[-1].lower()
                    if ltag not in ALLOWED_SVG_TAGS:
                        errors.append(f"Disallowed SVG tag <{ltag}>")
            except ET.ParseError as exc:
                errors.append(f"Invalid visualSvg XML: {exc}")

    elif cat == "translation":
        src_zh = obj["sourceParagraphZh"]
        joined_zh = "".join(s["zh"] for s in obj["segments"])
        if src_zh != joined_zh:
            errors.append("sourceParagraphZh must equal exact concatenation of segments[].zh")
        hz = count_hanzi(src_zh)
        total_chars = len(src_zh.strip())
        lo, hi = (140, 160) if track_id == "cet4" else (180, 200)
        if not (lo <= hz <= hi):
            errors.append(f"Translation Hanzi count {hz} outside [{lo}, {hi}]")
        if not (lo <= total_chars <= hi):
            errors.append(f"Translation character length {total_chars} outside [{lo}, {hi}]")

    elif cat == "speaking":
        wc = count_en_words(obj["sampleResponseEn"])
        if wc < 85:
            errors.append(f"Speaking sampleResponseEn too short ({wc} words)")

    return ObjectiveResult(passed=len(errors) == 0, errors=errors)


def run_quality_pipeline_gate(packs: List[Dict[str, Any]]) -> int:
    review_items: List[ReviewItem] = []
    section_to_cat = {
        "listening": ("listening", "passageId"),
        "bankedCloze": ("banked_cloze", "passageId"),
        "paragraphMatching": ("paragraph_matching", "passageId"),
        "carefulReading": ("careful_reading", "passageId"),
        "writing": ("writing", "promptId"),
        "translation": ("translation", "translationId"),
        "speaking": ("speaking", "speakingId"),
    }
    for pack in packs:
        tid = pack["trackId"]
        for sec_key, (cat, id_field) in section_to_cat.items():
            for entry in pack["sections"].get(sec_key, []):
                review_items.append(
                    ReviewItem(
                        item_id=f"{tid}:{entry[id_field]}",
                        content=entry,
                        risk_level="high",
                        category=cat,
                        is_long_text=True,
                        metadata={"trackId": tid},
                    )
                )

    qp = QualityPipeline(
        batch_name="v9_multi_track_benchmark_packs",
        reviewer_caller=lambda *_a, **_kw: {"reviews": []},
        objective_checker=objective_check_review_item,
    )

    async def _check_all() -> List[Tuple[str, List[str]]]:
        failures: List[Tuple[str, List[str]]] = []
        for it in review_items:
            res = await qp._run_objective(it)
            if not res.passed:
                failures.append((it.item_id, res.errors))
        return failures

    failed = asyncio.run(_check_all())
    if failed:
        for iid, errs in failed:
            for e in errs:
                print(f"❌ [QualityPipeline Objective] {iid}: {e}", file=sys.stderr)
        raise SystemExit(1)
    return len(review_items)


def collect_english_segments_for_harper(packs: List[Dict[str, Any]]) -> List[Dict[str, str]]:
    segs: List[Dict[str, str]] = []
    for pack in packs:
        sec = pack["sections"]
        for lp in sec["listening"]:
            pid = lp["passageId"]
            for c in lp["cues"]:
                segs.append({"id": f"{pid}:{c['cueId']}", "text": c["text"]})
            for q in lp["questions"]:
                segs.append({"id": f"{q['questionId']}:prompt", "text": q["prompt"].replace("____", "latency")})
                for idx, opt in enumerate(q.get("options") or []):
                    segs.append({"id": f"{q['questionId']}:opt{idx}", "text": opt})
        for bc in sec["bankedCloze"]:
            filled = bc["passageText"]
            for b in bc["blanks"]:
                filled = filled.replace(f"[{b['blankNumber']}]", b["answerWord"])
            segs.append({"id": f"{bc['passageId']}:filled", "text": filled})
        for pm in sec["paragraphMatching"]:
            for p in pm["paragraphs"]:
                segs.append({"id": f"{pm['passageId']}:para_{p.get('label') or p.get('id')}", "text": p["text"]})
            for s in pm["statements"]:
                segs.append({"id": f"{s['statementId']}", "text": s["statement"]})
        for cr in sec["carefulReading"]:
            for p in cr["paragraphs"]:
                segs.append({"id": f"{cr['passageId']}:para_{p.get('label') or p.get('id')}", "text": p["text"]})
            for q in cr["questions"]:
                segs.append({"id": f"{q['questionId']}:prompt", "text": q["prompt"]})
                for idx, opt in enumerate(q.get("options") or []):
                    segs.append({"id": f"{q['questionId']}:opt{idx}", "text": opt})
        for wr in sec["writing"]:
            segs.append({"id": f"{wr['promptId']}:promptEn", "text": wr["promptEn"]})
            segs.append({"id": f"{wr['promptId']}:modelEssayEn", "text": wr["modelEssayEn"]})
        for tr in sec["translation"]:
            segs.append({"id": f"{tr['translationId']}:ref", "text": tr["referenceParagraphEn"]})
            for s in tr["segments"]:
                segs.append({"id": f"{s['segmentId']}:ref", "text": s["referenceEn"]})
        for sp in sec["speaking"]:
            segs.append({"id": f"{sp['speakingId']}:promptEn", "text": sp["promptEn"]})
            segs.append({"id": f"{sp['speakingId']}:sample", "text": sp["sampleResponseEn"]})
    return segs


def maybe_run_harper_qc(packs: List[Dict[str, Any]], *, require_harper: bool = False) -> Optional[Dict[str, Any]]:
    if not HARPER_DIST.exists():
        if require_harper:
            raise RuntimeError(f"Harper dist missing at {HARPER_DIST}")
        return None
    segs = collect_english_segments_for_harper(packs)
    proc = subprocess.run(
        [NODE_BIN, str(HARPER_SCRIPT)],
        input=json.dumps(segs, ensure_ascii=False).encode("utf-8"),
        capture_output=True,
        check=True,
    )
    report = json.loads(proc.stdout.decode("utf-8"))
    if report.get("totalIssues", 0) > 0:
        for iss in report.get("issues", [])[:25]:
            print(
                f"❌ [Harper QC] {iss['id']} ({iss['kind']}): {iss['problemText']!r} -> "
                f"{iss['message']} | suggestions={iss['suggestions']}",
                file=sys.stderr,
            )
        raise SystemExit(1)
    return report


def update_manifest_track_versions(track_versions: Dict[str, str]) -> Optional[str]:
    manifest_path = PACKS_V8_DIR / "manifest.json"
    if not manifest_path.exists():
        return None
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    cv = dict(manifest.get("contentVersions") or {})
    for k, v in track_versions.items():
        cv[k] = v
    manifest["contentVersions"] = cv
    return write_pack_v8(manifest_path, manifest, compact=False)


def main() -> int:
    ap = argparse.ArgumentParser(description="Build V9 CET-4 / CET-6 / General benchmark packs & audio sprites")
    ap.add_argument("--synthesize-audio", action="store_true", help="Force re-synthesis of Kokoro neural sprites")
    ap.add_argument("--skip-audio", action="store_true", help="Validate text & packs without loading/creating sprites")
    ap.add_argument("--no-audio-qc", action="store_true", help="Skip Whisper/UTMOS verification after sprite build")
    ap.add_argument("--require-harper", action="store_true", help="Fail if local harper.js grammar linter is absent")
    args = ap.parse_args()

    raw_tracks = [CET4_TRACK_RAW, CET6_TRACK_RAW, GENERAL_TRACK_RAW]
    sprites_to_qc: List[Path] = []
    assembled_packs: List[Dict[str, Any]] = []

    for raw in raw_tracks:
        sprite_meta: Optional[Dict[str, Any]] = None
        if not args.skip_audio:
            sprite_meta, qc_target = synthesize_or_load_sprite(
                raw,
                force_synthesize=args.synthesize_audio,
                verify_qc=not args.no_audio_qc,
            )
            if qc_target is not None:
                sprites_to_qc.append(qc_target)
        assembled_packs.append(assemble_track_pack(raw, sprite_meta))

    if sprites_to_qc and not args.no_audio_qc:
        subprocess.run(
            [
                AUDIO_PYTHON,
                str(QUALITY_DIR / "audio_qc_and_select.py"),
                "--verify-sprites",
                *[str(p) for p in sprites_to_qc],
            ],
            check=True,
        )

    checked_items = run_quality_pipeline_gate(assembled_packs)
    harper_rep = maybe_run_harper_qc(assembled_packs, require_harper=args.require_harper)

    track_versions: Dict[str, str] = {}
    for pack in assembled_packs:
        key = f"track_{pack['trackId']}"
        out_path = PACKS_V8_DIR / f"{key}.json"
        ver = write_pack_v8(out_path, pack, compact=True)
        track_versions[key] = ver
        print(
            f"📦 Wrote v8/{out_path.name:<20s}: {os.path.getsize(out_path)/1024:6.1f} KB "
            f"(version={ver}, stats={pack['stats']})"
        )

    manifest_ver = update_manifest_track_versions(track_versions)
    harper_msg = (
        f"Harper={harper_rep['totalIssues']} issues/{harper_rep['checkedCount']} texts"
        if harper_rep
        else "Harper=skipped(CI)"
    )
    print(
        f"✅ V9 Multi-Track Benchmark Packs PASSED ({checked_items} QualityPipeline items, "
        f"{harper_msg}, manifest={manifest_ver})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
