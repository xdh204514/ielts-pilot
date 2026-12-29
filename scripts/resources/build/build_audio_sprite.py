#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Build single-file MP3 audio sprites + JSON sentence-level timestamp indices for lessons using
the §9.4 automatically selected voices (`scripts/resources/build/tts_voice_selection.json`).

Guarantees:
  - Every dialogue has at least one British English (UK) speaker (§2 Stage 4)
  - Clean 350ms silence padding between turns so cue boundaries never slice words
  - Output: web/public/audio/<stageId>/<lessonId>.mp3 + <lessonId>.json
  - Automatically runs §9.4 Whisper + UTMOS + boundary QC (`audio_qc_and_select.py --verify-sprite`)

Usage:
  python3 scripts/resources/build/build_audio_sprite.py --stage stage_4 --lesson L4.1
  python3 scripts/resources/build/build_audio_sprite.py --stage stage_4 --all
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import struct
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any, Dict, List, Tuple

ROOT = Path(__file__).resolve().parents[3]
CACHE = ROOT / "scripts" / "resources" / "fetch" / "cache"
TOOLS = ROOT / "scripts" / "resources" / "fetch" / "tools"
BUILD_DIR = ROOT / "scripts" / "resources" / "build"
AUDIO_ROOT = ROOT / "web" / "public" / "audio"

NODE_BIN = (
    "/tmp/node22/bin/node"
    if Path("/tmp/node22/bin/node").exists()
    else (shutil.which("node") or "/Users/xudehui/.local/node/bin/node")
)
FFMPEG_BIN = str(TOOLS / "node_modules" / "ffmpeg-static" / "ffmpeg")
AUDIO_PYTHON = str(TOOLS / "audio_venv" / "bin" / "python")


def split_turn_sentences(text: str) -> List[str]:
    """Split a long spoken turn into sentence cues for §2 Stage 4 sentence-by-sentence intensive listening."""
    t = re.sub(r"\s+", " ", (text or "").strip())
    if not t:
        return []
    parts = [p.strip() for p in re.split(r"(?<=[.!?])\s+(?=[A-Z\"“])", t) if p.strip()]
    return parts or [t]


def wav_duration(p: Path) -> float:
    """Return WAV duration in seconds; supports both PCM (tag 1) and IEEE float (tag 3)."""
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
    """Convert any WAV (including Kokoro IEEE float WAV) to 24kHz mono pcm_s16le so ffmpeg concat is exact."""
    subprocess.run(
        [FFMPEG_BIN, "-y", "-i", str(src), "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le", str(dst)],
        check=True,
        capture_output=True,
    )
    return dst


def extract_lesson_cues(lesson: Dict[str, Any], voices: Dict[str, str]) -> Tuple[List[Dict[str, Any]], List[str]]:
    """Collect every listening drill's spoken cues + expected answer words for one lesson."""
    lid = lesson["lessonId"]
    cues: List[Dict[str, Any]] = []
    answer_words: List[str] = []

    # Speaker rotation guaranteeing >= 1 UK speaker in every dialogue
    speaker_voice = {
        "A": voices["uk_female"],
        "B": voices["uk_male"],
        "C": voices["us_female"],
        "NARRATOR": voices["uk_male"],
    }

    for d_idx, d in enumerate(lesson.get("scaffoldedDrills", [])):
        k = d.get("kind")
        if k in ("map_labelling", "mcq_single", "mcq_multi", "matching"):
            script = d.get("audioScript") or []
            for t_idx, turn in enumerate(script):
                spk = turn.get("speaker", "A")
                v = speaker_voice.get(spk, voices["uk_female"])
                for s_idx, sent in enumerate(split_turn_sentences(turn.get("text", ""))):
                    cues.append({
                        "cueId": f"{lid}_d{d_idx}_t{t_idx}_s{s_idx}",
                        "drillIndex": d_idx,
                        "drillKind": k,
                        "turnIndex": t_idx,
                        "speaker": spk,
                        "voice": v,
                        "text": sent,
                    })
        elif k == "gap_completion" and d.get("source") == "listening":
            script = d.get("audioScript") or []
            if script:
                for t_idx, turn in enumerate(script):
                    spk = turn.get("speaker", "A")
                    v = turn.get("voice") or speaker_voice.get(spk, voices["uk_female"])
                    for s_idx, sent in enumerate(split_turn_sentences(turn.get("text", ""))):
                        cues.append({
                            "cueId": f"{lid}_d{d_idx}_t{t_idx}_s{s_idx}",
                            "drillIndex": d_idx,
                            "drillKind": k,
                            "turnIndex": t_idx,
                            "speaker": spk,
                            "voice": v,
                            "text": sent,
                        })
            elif d.get("passage"):
                for s_idx, sent in enumerate(split_turn_sentences(d["passage"])):
                    cues.append({
                        "cueId": f"{lid}_d{d_idx}_s{s_idx}",
                        "drillIndex": d_idx,
                        "drillKind": k,
                        "turnIndex": 0,
                        "speaker": "A",
                        "voice": voices["uk_female"],
                        "text": sent,
                    })
            for acc in d.get("answers", []):
                if acc:
                    answer_words.append(acc[0])
        elif k == "sentence_dictation":
            stxt = (d.get("speakText") or "").strip()
            hclip = d.get("humanAudioClip")
            if stxt:
                cue_obj: Dict[str, Any] = {
                    "cueId": f"{lid}_d{d_idx}_s0",
                    "drillIndex": d_idx,
                    "drillKind": k,
                    "turnIndex": 0,
                    "speaker": "A",
                    "voice": voices["uk_female"] if d_idx % 2 == 0 else voices["uk_male"],
                    "text": stxt,
                    "audioType": "synthetic",
                }
                if isinstance(hclip, dict) and hclip.get("localAudio"):
                    cue_obj["audioType"] = "human"
                    cue_obj["voice"] = f"common_voice:{hclip.get('clipId', 'clip')}"
                    cue_obj["accent"] = hclip.get("accent", "")
                    cue_obj["clipLabel"] = f"真人语音（Common Voice CC0 · {hclip.get('accent', 'Multi-Accent')}）"
                    cue_obj["_humanWav"] = str(ROOT / hclip["localAudio"])
                cues.append(cue_obj)
            for w in d.get("expectedWords", []):
                answer_words.append(w)
        elif k == "minimal_pair":
            carriers = (
                "The word is {w}.",
                "Say the word {w}.",
                "Target word: {w}.",
                "Next word: {w}.",
            )
            for p_idx, it in enumerate(d.get("items", [])):
                target_w = it["wordA"] if int(it.get("targetSide", 0)) == 0 else it["wordB"]
                carrier = carriers[(d_idx + p_idx) % len(carriers)]
                cues.append({
                    "cueId": f"{lid}_d{d_idx}_p{p_idx}",
                    "drillIndex": d_idx,
                    "drillKind": k,
                    "turnIndex": p_idx,
                    "speaker": "A",
                    "voice": voices["uk_female"] if (d_idx + p_idx) % 2 == 0 else voices["uk_male"],
                    "text": carrier.format(w=target_w),
                })
                answer_words.append(target_w)
        elif k == "guided_listening_cloze":
            stxt = (d.get("speakText") or "").strip()
            if stxt:
                cues.append({
                    "cueId": f"{lid}_d{d_idx}_s0",
                    "drillIndex": d_idx,
                    "drillKind": k,
                    "turnIndex": 0,
                    "speaker": "B",
                    "voice": voices["uk_male"] if d_idx % 2 == 0 else voices["uk_female"],
                    "text": stxt,
                })
            ans_list = d.get("answers") or []
            if ans_list and ans_list[0]:
                answer_words.append(ans_list[0])

    return cues, list(dict.fromkeys(w.strip() for w in answer_words if w and w.strip()))


def build_lesson_sprite(
    stage_id: str,
    lesson: Dict[str, Any],
    sel: Dict[str, Any],
    verify: bool = True,
    audio_root: Path = AUDIO_ROOT,
) -> Path:
    lid = lesson["lessonId"]
    selected = sel["selected"]
    voices = {
        "uk_female": selected["uk_female"]["id"],
        "uk_male": selected["uk_male"]["id"],
        "us_female": selected["us_female"]["id"],
        "us_male": selected["us_male"]["id"],
    }
    voice_engine = {selected[slot]["id"]: selected[slot].get("engine", "kokoro-82m") for slot in voices}
    cues, answer_words = extract_lesson_cues(lesson, voices)
    if not cues:
        raise ValueError(f"No listening cues found in {lid}")

    work_dir = CACHE / "sprite_work" / stage_id / lid
    work_dir.mkdir(parents=True, exist_ok=True)

    # 1. Generate individual turn/sentence WAVs with Kokoro (or Piper if selected)
    import hashlib
    kokoro_jobs = []
    piper_jobs = []
    for c in cues:
        if c.get("_humanWav"):
            c["_wav"] = c["_humanWav"]
            continue
        chash = hashlib.sha256(f"{c['voice']}|{c['text']}".encode("utf-8")).hexdigest()[:8]
        wav_p = work_dir / f"{c['cueId']}_{chash}.wav"
        c["_wav"] = str(wav_p)
        eng = voice_engine.get(c["voice"], "kokoro-82m")
        if eng == "piper":
            piper_jobs.append({"id": c["cueId"], "voice": c["voice"], "text": c["text"], "outWav": str(wav_p)})
        else:
            kokoro_jobs.append({
                "id": c["cueId"],
                "voice": c["voice"],
                "text": c["text"],
                "speed": 0.96,
                "outWav": str(wav_p),
            })

    if kokoro_jobs:
        jobs_path = work_dir / "_jobs.json"
        jobs_path.write_text(json.dumps(kokoro_jobs, ensure_ascii=False), encoding="utf-8")
        subprocess.run([NODE_BIN, str(BUILD_DIR / "kokoro_gen.mjs"), "--in", str(jobs_path)], check=True)

    if piper_jobs:
        piper_script = (
            "import json, sys, wave, subprocess\n"
            "from pathlib import Path\n"
            "from piper.voice import PiperVoice\n"
            "jobs = json.loads(Path(sys.argv[1]).read_text())\n"
            "models_dir = Path(sys.argv[2])\n"
            "ffmpeg = sys.argv[3]\n"
            "loaded = {}\n"
            "for j in jobs:\n"
            "    out = Path(j['outWav'])\n"
            "    if out.exists() and out.stat().st_size > 1000: continue\n"
            "    vid = j['voice']\n"
            "    if vid not in loaded:\n"
            "        loaded[vid] = PiperVoice.load(str(models_dir / f'{vid}.onnx'), config_path=str(models_dir / f'{vid}.onnx.json'))\n"
            "    raw = out.with_suffix('.raw.wav')\n"
            "    with wave.open(str(raw), 'wb') as wf:\n"
            "        loaded[vid].synthesize_wav(j['text'], wf)\n"
            "    subprocess.run([ffmpeg, '-y', '-i', str(raw), '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', str(out)], check=True, capture_output=True)\n"
            "    raw.unlink(missing_ok=True)\n"
        )
        pjobs_path = work_dir / "_piper_jobs.json"
        pjobs_path.write_text(json.dumps(piper_jobs, ensure_ascii=False), encoding="utf-8")
        subprocess.run([AUDIO_PYTHON, "-c", piper_script, str(pjobs_path), str(CACHE / "models" / "piper"), FFMPEG_BIN], check=True)

    # 2. Generate 0.50s silence spacer WAV (24kHz mono, matching normalized cues)
    sil_wav = work_dir / "_silence_500ms.wav"
    subprocess.run(
        [FFMPEG_BIN, "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "0.50", "-c:a", "pcm_s16le", str(sil_wav)],
        check=True,
        capture_output=True,
    )
    sil_dur = wav_duration(sil_wav)

    # 3. Compute exact cue timestamps and build ffmpeg concat list
    concat_lines = []
    cursor = 0.0
    # Add 0.25s leading & trailing pad so playback/MP3 frame delay never clips syllables
    lead_wav = work_dir / "_silence_250ms.wav"
    subprocess.run(
        [FFMPEG_BIN, "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "0.25", "-c:a", "pcm_s16le", str(lead_wav)],
        check=True,
        capture_output=True,
    )
    lead_dur = wav_duration(lead_wav)
    concat_lines.append(f"file '{lead_wav}'")
    cursor += lead_dur

    final_cues = []
    for idx, c in enumerate(cues):
        wp_raw = Path(c["_wav"])
        wp = ensure_pcm16_24k(wp_raw, wp_raw.with_suffix(".pcm16.wav"))
        dur = wav_duration(wp)
        # Include 50ms silence margin on both sides inside the inter-cue 500ms gap
        start_s = round(max(0.0, cursor - 0.05), 3)
        end_s = round(cursor + dur + 0.05, 3)
        concat_lines.append(f"file '{wp}'")
        cursor += dur
        if idx < len(cues) - 1:
            concat_lines.append(f"file '{sil_wav}'")
            cursor += sil_dur
        else:
            concat_lines.append(f"file '{lead_wav}'")
            cursor += lead_dur
        cue_entry: Dict[str, Any] = {
            "cueId": c["cueId"],
            "drillIndex": c["drillIndex"],
            "drillKind": c["drillKind"],
            "turnIndex": c["turnIndex"],
            "speaker": c["speaker"],
            "voice": c["voice"],
            "text": c["text"],
            "startSec": start_s,
            "endSec": end_s,
            "audioType": c.get("audioType", "synthetic"),
        }
        if c.get("accent"):
            cue_entry["accent"] = c["accent"]
        if c.get("clipLabel"):
            cue_entry["clipLabel"] = c["clipLabel"]
        final_cues.append(cue_entry)

    concat_txt = work_dir / "_concat.txt"
    concat_txt.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")

    out_dir = audio_root / stage_id
    out_dir.mkdir(parents=True, exist_ok=True)
    mp3_name = f"{lid}.mp3"
    mp3_path = out_dir / mp3_name
    json_path = out_dir / f"{lid}.json"

    subprocess.run(
        [
            FFMPEG_BIN, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-ar", "24000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "96k", str(mp3_path),
        ],
        check=True,
        capture_output=True,
    )

    sprite_meta = {
        "lessonId": lid,
        "stageId": stage_id,
        "audioFile": mp3_name,
        "audioUrl": f"audio/{stage_id}/{mp3_name}",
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
    print(f"[sprite] Built {mp3_path.relative_to(ROOT)} ({mp3_path.stat().st_size/1024:.1f} KB, {len(final_cues)} cues, {cursor:.1f}s)")

    if verify:
        subprocess.run(
            [AUDIO_PYTHON, str(ROOT / "scripts" / "resources" / "quality" / "audio_qc_and_select.py"), "--verify-sprite", str(json_path)],
            check=True,
        )
    return json_path


def build_v8_phonetics_sprite(sel: Dict[str, Any], audio_root: Path = AUDIO_ROOT) -> Path:
    pack_path = ROOT / "web" / "public" / "packs" / "v8" / "clinic_phonetics.json"
    pack = json.loads(pack_path.read_text(encoding="utf-8"))
    synthetic_lesson = {
        "lessonId": pack.get("spriteLessonId", "clinic_minimal_pairs"),
        "scaffoldedDrills": [
            {
                "kind": "minimal_pair",
                "title": g["title"],
                "contrastLabel": g["contrastLabel"],
                "items": g["items"],
            }
            for g in pack.get("groups", [])
        ],
    }
    return build_lesson_sprite(
        pack.get("spriteStageId", "v8"),
        synthetic_lesson,
        sel,
        verify=False,
        audio_root=audio_root,
    )


def build_v8_academic_listening_sprites(
    sel: Dict[str, Any],
    passage_filter: str = "",
    audio_root: Path = AUDIO_ROOT,
) -> List[Path]:
    pack_path = ROOT / "web" / "public" / "packs" / "v8" / "academic_listening.json"
    pack = json.loads(pack_path.read_text(encoding="utf-8"))
    selected = sel["selected"]
    default_uk_f = selected["uk_female"]["id"]
    default_uk_m = selected["uk_male"]["id"]
    built: List[Path] = []

    for p in pack.get("passages", []):
        pid = p["passageId"]
        if passage_filter and pid != passage_filter:
            continue
        spk_voice = {}
        for sp in p.get("speakers", []):
            spk_voice[sp["id"]] = sp.get("voice") or (default_uk_f if sp["id"] == "A" else default_uk_m)
        cues: List[Dict[str, Any]] = []
        for t_idx, turn in enumerate(p.get("script", [])):
            spk = turn.get("speaker", "NARRATOR")
            voice = spk_voice.get(spk, default_uk_m)
            for s_idx, sent in enumerate(split_turn_sentences(turn.get("text", ""))):
                cues.append({
                    "cueId": f"{pid}_t{t_idx}_s{s_idx}",
                    "drillIndex": 0,
                    "drillKind": f"academic_{p.get('part', 'part4')}",
                    "turnIndex": t_idx,
                    "speaker": spk,
                    "voice": voice,
                    "text": sent,
                })
        answer_words = [
            str(q["answer"]).strip()
            for q in p.get("questions", [])
            if q.get("qType") == "gap_completion" and str(q.get("answer", "")).strip()
        ]
        # Reuse the exact sprite pipeline by building directly from extracted cues
        synthetic_lesson = {
            "lessonId": pid,
            "scaffoldedDrills": [
                {
                    "kind": "gap_completion",
                    "source": "listening",
                    "audioScript": p.get("script", []),
                    "answers": [[w] for w in answer_words],
                }
            ],
        }
        # Override speaker voices cleanly if passage specifies explicit voices
        sel_copy = json.loads(json.dumps(sel))
        for sp in p.get("speakers", []):
            if sp["id"] == "A" and sp.get("voice"):
                sel_copy["selected"]["uk_female"]["id"] = sp["voice"]
            elif sp["id"] == "B" and sp.get("voice"):
                sel_copy["selected"]["uk_male"]["id"] = sp["voice"]
            elif sp["id"] == "NARRATOR" and sp.get("voice"):
                sel_copy["selected"]["uk_male"]["id"] = sp["voice"]
        jp = build_lesson_sprite(
            p.get("spriteStageId", "v8"),
            synthetic_lesson,
            sel_copy,
            verify=False,
            audio_root=audio_root,
        )
        built.append(jp)
    return built


def build_v8_cat_listening_sprite(sel: Dict[str, Any], audio_root: Path = AUDIO_ROOT) -> Path:
    """Build web/public/audio/v8/cat_listening.{mp3,json} for all 12 CAT v2 listening items."""
    sys.path.insert(0, str(ROOT / "scripts"))
    from v6_data.placement_and_guide import CAT_PLACEMENT_BANK_V7

    listening_qs = [q for q in CAT_PLACEMENT_BANK_V7 if q.get("dimension") == "listening"]
    if len(listening_qs) != 12:
        raise ValueError(f"Expected 12 CAT listening questions, found {len(listening_qs)}")

    drills: List[Dict[str, Any]] = []
    for q in listening_qs:
        script = q.get("audioScript") or [
            {"speaker": "A", "voice": sel["selected"]["uk_female"]["id"], "text": q.get("speakText", "")}
        ]
        ans = [[w] for w in (q.get("expectedSpellings") or [])[:1]]
        drills.append(
            {
                "kind": "gap_completion",
                "source": "listening",
                "audioScript": script,
                "answers": ans,
            }
        )

    synthetic_lesson = {
        "lessonId": "cat_listening",
        "scaffoldedDrills": drills,
    }
    return build_lesson_sprite(
        "v8",
        synthetic_lesson,
        sel,
        verify=False,
        audio_root=audio_root,
    )


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--stage", default="")
    ap.add_argument("--lesson", default="")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--v8-phonetics", action="store_true")
    ap.add_argument("--v8-academic-listening", action="store_true")
    ap.add_argument("--v8-cat-listening", action="store_true")
    ap.add_argument("--passage", default="")
    ap.add_argument("--no-verify", action="store_true")
    ap.add_argument("--packs-dir", default=str(ROOT / "web" / "public" / "packs" / "v6"))
    ap.add_argument("--audio-root", default=str(AUDIO_ROOT))
    a = ap.parse_args()

    sel = json.loads((BUILD_DIR / "tts_voice_selection.json").read_text(encoding="utf-8"))
    built_jsons: List[Path] = []
    audio_root_abs = Path(a.audio_root).resolve()

    if a.v8_phonetics:
        built_jsons.append(build_v8_phonetics_sprite(sel, audio_root=audio_root_abs))
    elif a.v8_academic_listening:
        built_jsons.extend(
            build_v8_academic_listening_sprites(sel, passage_filter=a.passage, audio_root=audio_root_abs)
        )
    elif a.v8_cat_listening:
        built_jsons.append(build_v8_cat_listening_sprite(sel, audio_root=audio_root_abs))
    else:
        if not a.stage:
            raise SystemExit("Pass --stage <id>, --v8-phonetics, or --v8-academic-listening")
        sp = json.loads((Path(a.packs_dir) / f"{a.stage}.json").read_text(encoding="utf-8"))
        lessons = sp.get("lessons", [])
        if a.lesson:
            lessons = [l for l in lessons if l["lessonId"] == a.lesson]
        elif not a.all:
            raise SystemExit("Pass --lesson L4.1 or --all")
        for l in lessons:
            jp = build_lesson_sprite(a.stage, l, sel, verify=False, audio_root=audio_root_abs)
            built_jsons.append(jp)

    if not a.no_verify and built_jsons:
        subprocess.run(
            [
                AUDIO_PYTHON,
                str(ROOT / "scripts" / "resources" / "quality" / "audio_qc_and_select.py"),
                "--verify-sprites",
                *[str(p) for p in built_jsons],
            ],
            check=True,
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
