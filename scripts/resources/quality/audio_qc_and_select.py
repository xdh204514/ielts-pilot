#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
§9.4 Automated Audio Quality Control & TTS Voice Selection (zero human listening required).

Models (all verified permissive open-source licenses; local build-machine only):
  - Intelligibility & Word Alignment : faster-whisper (MIT)
  - Naturalness (MOS 1-5)            : tarepan/SpeechMOS utmos22_strong (MIT)
  - Accent Classification            : Jzuluaga/accent-id-commonaccent_ecapa via SpeechBrain (MIT / Apache-2.0)

Usage:
  # 1. Run full voice benchmark across Kokoro UK/US + license-clean Piper en_GB -> docs/v7/tts_selection_report.md
  audio_venv/bin/python scripts/resources/quality/audio_qc_and_select.py --select

  # 2. Verify a merged lesson sprite (.mp3 + .json) for WER <= 5%, answer words 100%, boundary integrity
  audio_venv/bin/python scripts/resources/quality/audio_qc_and_select.py --verify-sprite web/public/audio/stage_4/L4.1.json
"""

from __future__ import annotations

import argparse
import json
import os
import re
import statistics
import subprocess
import sys
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ROOT = Path(__file__).resolve().parents[3]
CACHE = ROOT / "scripts" / "resources" / "fetch" / "cache"
TOOLS = ROOT / "scripts" / "resources" / "fetch" / "tools"
BUILD_DIR = ROOT / "scripts" / "resources" / "build"
QUALITY_DIR = ROOT / "scripts" / "resources" / "quality"

NODE_BIN = "/Users/xudehui/.local/node/bin/node"
FFMPEG_BIN = str(TOOLS / "node_modules" / "ffmpeg-static" / "ffmpeg")

# License-verified candidate voices (§9.4: exclude any unclear or non-commercial voice!)
KOKORO_UK_FEMALE = ["bf_alice", "bf_emma", "bf_isabella", "bf_lily"]
KOKORO_UK_MALE = ["bm_daniel", "bm_fable", "bm_george", "bm_lewis"]
KOKORO_US_FEMALE = ["af_heart", "af_bella", "af_nicole", "af_sarah", "af_aoede", "af_kore", "af_nova", "af_alloy"]
KOKORO_US_MALE = ["am_michael", "am_fenrir", "am_puck", "am_eric", "am_liam", "am_onyx", "am_echo"]

PIPER_UK_CANDIDATES = [
    {
        "id": "piper_en_GB_cori_medium",
        "accent": "UK",
        "gender": "F",
        "license": "CC-BY-4.0 (Hi-Fi TTS)",
        "onnxUrl": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/cori/medium/en_GB-cori-medium.onnx",
        "jsonUrl": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/cori/medium/en_GB-cori-medium.onnx.json",
    },
    {
        "id": "piper_en_GB_alba_medium",
        "accent": "UK",
        "gender": "F",
        "license": "CC-BY-4.0",
        "onnxUrl": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/alba/medium/en_GB-alba-medium.onnx",
        "jsonUrl": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/alba/medium/en_GB-alba-medium.onnx.json",
    },
    {
        "id": "piper_en_GB_northern_english_male_medium",
        "accent": "UK",
        "gender": "M",
        "license": "CC-BY-SA-4.0",
        "onnxUrl": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/northern_english_male/medium/en_GB-northern_english_male-medium.onnx",
        "jsonUrl": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/northern_english_male/medium/en_GB-northern_english_male-medium.onnx.json",
    },
    {
        "id": "piper_en_GB_southern_english_female_low",
        "accent": "UK",
        "gender": "F",
        "license": "CC-BY-SA-4.0",
        "onnxUrl": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/southern_english_female/low/en_GB-southern_english_female-low.onnx",
        "jsonUrl": "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/southern_english_female/low/en_GB-southern_english_female-low.onnx.json",
    },
]

EXCLUDED_VOICES = [
    ("piper en_GB/alan", "All Rights Reserved (Mycroft AI, non-commercial)"),
    ("piper en_GB/semaine", "CC BY-NC-SA 4.0 (incompatible with CC BY-SA 4.0)"),
    ("piper en_GB/jenny_dioco", "MODEL_CARD states 'See URL' without explicit SPDX license"),
]

NUM_EQUIV = {
    "140": ["140", "one hundred and forty", "one hundred forty"],
    "9:30": ["9:30", "9 30", "nine thirty"],
    "40": ["40", "forty"],
    "14": ["14", "fourteen"],
    "15": ["15", "fifteen"],
    "30": ["30", "thirty"],
    "fifteen": ["fifteen", "15"],
    "thirty": ["thirty", "30"],
    "oh": ["oh", "zero", "0"],
    "double": ["double", "four four", "44", "five five", "55", "eight eight", "88", "three three", "33"],
}

_DIGIT_WORDS = {
    "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
    "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine",
    "10": "ten", "11": "eleven", "12": "twelve", "13": "thirteen",
    "14": "fourteen", "15": "fifteen", "16": "sixteen", "17": "seventeen",
    "18": "eighteen", "19": "nineteen", "20": "twenty", "30": "thirty",
    "40": "forty", "50": "fifty", "60": "sixty", "70": "seventy",
    "80": "eighty", "90": "ninety",
    "13th": "thirteenth", "14th": "fourteenth", "15th": "fifteenth",
    "200": "two hundred", "300": "three hundred",
}


def norm_asr(s: str) -> str:
    s = (s or "").lower().replace("’", "'").replace("—", " ").replace("-", " ")
    s = re.sub(r"\bhelp\s+line\b", "helpline", s)
    s = re.sub(r"\bdata\s+set\b", "dataset", s)
    s = re.sub(r"\bdr\.?\s+", "doctor ", s)
    # Expand UK alphanumeric postcodes fused by Whisper (e.g. "mk48pb" / "mk4 8dp" -> "m k four eight p b")
    s = re.sub(
        r"\b([a-z]{1,2})(\d)\s*(\d)([a-z]{2})\b",
        lambda m: " ".join(list(m.group(1)) + [_DIGIT_WORDS.get(m.group(2), m.group(2)), _DIGIT_WORDS.get(m.group(3), m.group(3))] + list(m.group(4))),
        s,
    )
    s = re.sub(r"(\d+)\s*%", r"\1 percent", s)
    s = re.sub(r"£\s*(\d+)", r"\1 pounds", s)
    s = re.sub(r"(\d+)\s*cm\b", r"\1 centimetres", s)
    s = re.sub(r"(\d+)\s*mm\b", r"\1 millimetres", s)
    s = re.sub(r"(\d+)\s*km\b", r"\1 kilometres", s)
    s = re.sub(r"(\d+)\s*kg\b", r"\1 kilograms", s)
    # Normalize spoken "double <digit>" and leading-zero phone codes symmetrically
    s = re.sub(r"\boh\b", "zero", s)
    s = re.sub(r"\bdouble\s+(zero|one|two|three|four|five|six|seven|eight|nine)\b", r"\1 \1", s)
    s = re.sub(r"\btriple\s+(zero|one|two|three|four|five|six|seven|eight|nine)\b", r"\1 \1 \1", s)
    # Expand digit sequences starting with 0 (phone numbers like 0744 -> zero seven four four)
    s = re.sub(r"\b0\d{2,}\b", lambda m: " ".join(_DIGIT_WORDS[ch] for ch in m.group(0)), s)
    # Normalize UK/US spelling pairs so Whisper (US-leaning) doesn't falsely penalize valid UK words
    uk_us = {
        "harbour": "harbor", "harbours": "harbors", "colour": "color", "colours": "colors",
        "centre": "center", "centres": "centers", "metre": "meter", "metres": "meters",
        "kilometre": "kilometer", "kilometres": "kilometers",
        "organise": "organize", "organised": "organized", "organisers": "organizers",
        "organising": "organizing", "organisation": "organization", "organisations": "organizations",
        "recognise": "recognize", "recognised": "recognized",
        "programme": "program", "programmes": "programs", "catalogue": "catalog",
        "brochures": "brochures", "behaviour": "behavior", "behaviours": "behaviors",
        "neighbour": "neighbor", "neighbours": "neighbors",
        "neighbourhood": "neighborhood", "neighbourhoods": "neighborhoods",
        "favour": "favor", "favours": "favors", "labour": "labor", "defence": "defense",
        "travelled": "traveled", "travelling": "traveling", "cancelled": "canceled",
        "practise": "practice", "per cent": "percent",
        "maths": "math", "analyse": "analyze", "specialised": "specialized", "modelling": "modeling",
    }
    s = re.sub(r"[^a-z0-9' ]+", " ", s)
    toks = []
    for t in s.split():
        t = _DIGIT_WORDS.get(t, t)
        toks.append(uk_us.get(t, t))
    return " ".join(toks)


def answer_word_hit(ans: str, hyp_norm: str) -> bool:
    al = ans.strip().lower()
    if al in NUM_EQUIV:
        return any(norm_asr(v) in hyp_norm for v in NUM_EQUIV[al])
    na = norm_asr(al)
    return bool(re.search(r"(?<![a-z0-9])" + re.escape(na) + r"(?![a-z0-9])", hyp_norm))


class AudioQCEngine:
    def __init__(self, load_mos: bool = True, load_accent: bool = True) -> None:
        import torch
        from faster_whisper import WhisperModel

        self.torch = torch
        print("[qc] Loading faster-whisper (small.en, MIT)...")
        self.whisper = WhisperModel("small.en", device="cpu", compute_type="int8")

        self.utmos = None
        if load_mos:
            print("[qc] Loading UTMOS22 (tarepan/SpeechMOS, MIT)...", flush=True)
            sm_dir = CACHE / "models" / "SpeechMOS"
            if not (sm_dir / "hubconf.py").exists():
                subprocess.run(
                    ["git", "clone", "--depth", "1", "--branch", "v1.2.0", "https://github.com/tarepan/SpeechMOS.git", str(sm_dir)],
                    check=True,
                )
            self.utmos = torch.hub.load(str(sm_dir), "utmos22_strong", source="local", trust_repo=True)
            self.utmos.eval()

        self.accent_clf = None
        if load_accent:
            print("[qc] Loading CommonAccent ECAPA (Jzuluaga/accent-id-commonaccent_ecapa, MIT)...", flush=True)
            import torchaudio
            if not hasattr(torchaudio, "list_audio_backends"):
                torchaudio.list_audio_backends = lambda: ["soundfile"]
            from speechbrain.inference.classifiers import EncoderClassifier

            self.accent_clf = EncoderClassifier.from_hparams(
                source="Jzuluaga/accent-id-commonaccent_ecapa",
                savedir=str(CACHE / "models" / "commonaccent_ecapa"),
                run_opts={"device": "cpu"},
            )

    def load_wav_16k(self, wav_path: Path):
        import numpy as np
        import soundfile as sf
        import torchaudio

        data, sr = sf.read(str(wav_path), dtype="float32")
        if data.ndim > 1:
            data = data.mean(axis=1)
        tensor = self.torch.from_numpy(np.asarray(data, dtype="float32")).unsqueeze(0)
        if sr != 16000:
            tensor = torchaudio.functional.resample(tensor, sr, 16000)
        return tensor, 16000

    def transcribe(self, audio_path: Path, word_timestamps: bool = False) -> Tuple[str, List[Dict[str, Any]]]:
        segments, _info = self.whisper.transcribe(
            str(audio_path),
            language="en",
            beam_size=5,
            word_timestamps=word_timestamps,
            condition_on_previous_text=False,
            vad_filter=True,
        )
        texts = []
        words = []
        for seg in segments:
            texts.append(seg.text.strip())
            if word_timestamps and seg.words:
                for w in seg.words:
                    words.append({"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)})
        return " ".join(texts).strip(), words

    def score_mos(self, wav_path: Path) -> Optional[float]:
        if self.utmos is None:
            return None
        wave, sr = self.load_wav_16k(wav_path)
        with self.torch.no_grad():
            score = self.utmos(wave, sr)
        return float(score.squeeze().item())

    def score_accent(self, wav_path: Path) -> Dict[str, Any]:
        if self.accent_clf is None:
            return {}
        wave, _sr = self.load_wav_16k(wav_path)
        with self.torch.no_grad():
            out_prob, score, index, text_lab = self.accent_clf.classify_batch(wave)
        # ECAPA_TDNN Classifier outputs cosine similarity in [-1, 1]; apply standard AAM-Softmax scale s=30.0
        probs = self.torch.softmax(out_prob * 30.0, dim=-1).squeeze(0).tolist()
        labels = [self.accent_clf.hparams.label_encoder.ind2lab[i] for i in range(len(probs))]
        prob_map = {lab: round(float(p), 4) for lab, p in zip(labels, probs)}
        top_lab = text_lab[0] if isinstance(text_lab, list) else str(text_lab)
        uk_labels = {"england", "scotland", "wales", "ireland", "uk"}
        uk_prob = sum(prob_map.get(k, 0.0) for k in uk_labels)
        us_prob = prob_map.get("us", 0.0)
        return {
            "topLabel": top_lab,
            "isUkTop1": top_lab in uk_labels,
            "isUsTop1": top_lab == "us",
            "ukProb": round(uk_prob, 4),
            "usProb": round(us_prob, 4),
            "probs": prob_map,
        }


def ensure_kokoro_local_model() -> None:
    from huggingface_hub import snapshot_download

    local_dir = CACHE / "models" / "onnx-community" / "Kokoro-82M-v1.0-ONNX"
    if (local_dir / "onnx" / "model_quantized.onnx").exists() and (local_dir / "voices" / "bf_emma.bin").exists():
        return
    print(f"[kokoro] Downloading Kokoro-82M-v1.0-ONNX (q8 + EN voices) -> {local_dir}...")
    snapshot_download(
        repo_id="onnx-community/Kokoro-82M-v1.0-ONNX",
        local_dir=str(local_dir),
        allow_patterns=["config.json", "tokenizer.json", "tokenizer_config.json", "onnx/model_quantized.onnx", "voices/bf_*.bin", "voices/bm_*.bin", "voices/af_*.bin", "voices/am_*.bin"],
    )


def generate_kokoro_bench(sentences: List[Dict[str, Any]], voices: List[str], out_root: Path) -> None:
    jobs = []
    missing = 0
    for v in voices:
        for s in sentences:
            out_wav = out_root / v / f"{s['id']}.wav"
            if not (out_wav.exists() and out_wav.stat().st_size > 1000):
                missing += 1
            jobs.append({
                "id": f"{v}_{s['id']}",
                "voice": v,
                "text": s["text"],
                "speed": 1.0,
                "outWav": str(out_wav),
            })
    if missing == 0:
        print(f"[kokoro] All {len(jobs)} benchmark WAVs cached, skipping generation.", flush=True)
        return
    ensure_kokoro_local_model()
    jobs_file = out_root / "_kokoro_jobs.json"
    out_root.mkdir(parents=True, exist_ok=True)
    jobs_file.write_text(json.dumps(jobs, ensure_ascii=False), encoding="utf-8")
    subprocess.run([NODE_BIN, str(BUILD_DIR / "kokoro_gen.mjs"), "--in", str(jobs_file)], check=True)


def generate_piper_bench(sentences: List[Dict[str, Any]], out_root: Path) -> List[Dict[str, Any]]:
    import wave
    from piper.voice import PiperVoice

    models_dir = CACHE / "models" / "piper"
    models_dir.mkdir(parents=True, exist_ok=True)
    ok_candidates = []
    for cand in PIPER_UK_CANDIDATES:
        cid = cand["id"]
        onnx_p = models_dir / f"{cid}.onnx"
        json_p = models_dir / f"{cid}.onnx.json"
        try:
            for url, dst in ((cand["onnxUrl"], onnx_p), (cand["jsonUrl"], json_p)):
                if not dst.exists() or dst.stat().st_size < 100:
                    print(f"[piper] Downloading {dst.name}...")
                    urllib.request.urlretrieve(url, dst)
            voice = PiperVoice.load(str(onnx_p), config_path=str(json_p))
            vdir = out_root / cid
            vdir.mkdir(parents=True, exist_ok=True)
            for s in sentences:
                wpath = vdir / f"{s['id']}.wav"
                if wpath.exists() and wpath.stat().st_size > 1000:
                    continue
                with wave.open(str(wpath), "wb") as wf:
                    voice.synthesize_wav(s["text"], wf)
            ok_candidates.append(cand)
        except Exception as exc:
            print(f"[piper] WARN failed {cid}: {exc}")
    return ok_candidates


def run_voice_selection() -> int:
    from jiwer import wer as compute_wer

    sentences = json.loads((QUALITY_DIR / "tts_bench_sentences.json").read_text(encoding="utf-8"))
    bench_dir = CACHE / "tts_bench"

    all_kokoro = KOKORO_UK_FEMALE + KOKORO_UK_MALE + KOKORO_US_FEMALE + KOKORO_US_MALE
    print(f"[select] Generating 20-sentence benchmark for {len(all_kokoro)} Kokoro voices...")
    generate_kokoro_bench(sentences, all_kokoro, bench_dir)

    print(f"[select] Generating 20-sentence benchmark for {len(PIPER_UK_CANDIDATES)} license-verified Piper en_GB voices...")
    piper_ok = generate_piper_bench(sentences, bench_dir)

    qc = AudioQCEngine(load_mos=True, load_accent=True)

    candidates_meta = []
    for v in KOKORO_UK_FEMALE:
        candidates_meta.append({"id": v, "engine": "kokoro-82m", "accent": "UK", "gender": "F", "license": "Apache-2.0"})
    for v in KOKORO_UK_MALE:
        candidates_meta.append({"id": v, "engine": "kokoro-82m", "accent": "UK", "gender": "M", "license": "Apache-2.0"})
    for v in KOKORO_US_FEMALE:
        candidates_meta.append({"id": v, "engine": "kokoro-82m", "accent": "US", "gender": "F", "license": "Apache-2.0"})
    for v in KOKORO_US_MALE:
        candidates_meta.append({"id": v, "engine": "kokoro-82m", "accent": "US", "gender": "M", "license": "Apache-2.0"})
    for p in piper_ok:
        candidates_meta.append({"id": p["id"], "engine": "piper", "accent": p["accent"], "gender": p["gender"], "license": p["license"]})

    MOS_THRESHOLD = 3.80
    WER_THRESHOLD = 0.05
    UK_ACCENT_THRESHOLD = 0.50

    results = []
    for cm in candidates_meta:
        vid = cm["id"]
        vdir = bench_dir / vid
        refs, hyps = [], []
        mos_scores, uk_probs, us_probs = [], [], []
        ans_total = ans_hits = 0
        missed_words = []

        for s in sentences:
            wpath = vdir / f"{s['id']}.wav"
            hyp, _ = qc.transcribe(wpath, word_timestamps=False)
            ref_n, hyp_n = norm_asr(s["text"]), norm_asr(hyp)
            refs.append(ref_n)
            hyps.append(hyp_n)
            for aw in s["answerWords"]:
                ans_total += 1
                if answer_word_hit(aw, hyp_n):
                    ans_hits += 1
                else:
                    missed_words.append(f"{s['id']}:{aw}")
            m = qc.score_mos(wpath)
            if m is not None:
                mos_scores.append(m)
            ac = qc.score_accent(wpath)
            if ac:
                uk_probs.append(ac["ukProb"])
                us_probs.append(ac["usProb"])

        corpus_wer = round(float(compute_wer(refs, hyps)), 4)
        ans_acc = round(ans_hits / max(ans_total, 1), 4)
        mean_mos = round(statistics.mean(mos_scores), 3) if mos_scores else 0.0
        mean_uk = round(statistics.mean(uk_probs), 4) if uk_probs else 0.0
        mean_us = round(statistics.mean(us_probs), 4) if us_probs else 0.0

        accent_ok = (mean_uk >= UK_ACCENT_THRESHOLD) if cm["accent"] == "UK" else (mean_us >= 0.40)
        passed_all = (corpus_wer <= WER_THRESHOLD) and (ans_acc >= 0.95) and (mean_mos >= MOS_THRESHOLD) and accent_ok
        # Composite score: emphasize MOS (naturalness), low WER, 100% answer words, and target accent fidelity
        target_acc_prob = mean_uk if cm["accent"] == "UK" else mean_us
        composite = round((mean_mos / 5.0) * 0.40 + (1.0 - min(corpus_wer, 1.0)) * 0.25 + ans_acc * 0.20 + target_acc_prob * 0.15, 4)

        row = {
            **cm,
            "wer": corpus_wer,
            "answerAccuracy": ans_acc,
            "answerHits": f"{ans_hits}/{ans_total}",
            "missedAnswerWords": missed_words[:8],
            "utmos": mean_mos,
            "ukAccentProb": mean_uk,
            "usAccentProb": mean_us,
            "passedAll": passed_all,
            "composite": composite,
        }
        results.append(row)
        print(
            f"  {vid:<40} | WER={corpus_wer*100:4.1f}% | Ans={ans_hits}/{ans_total} | "
            f"UTMOS={mean_mos:.2f} | UK={mean_uk*100:4.1f}% | US={mean_us*100:4.1f}% | comp={composite:.3f} {'PASS' if passed_all else ''}",
            flush=True,
        )

    def pick_best(accent: str, gender: str) -> Dict[str, Any]:
        pool = [r for r in results if r["accent"] == accent and r["gender"] == gender]
        pool.sort(key=lambda r: (1 if r["passedAll"] else 0, r["answerAccuracy"], r["composite"]), reverse=True)
        return pool[0]

    selected = {
        "uk_female": pick_best("UK", "F"),
        "uk_male": pick_best("UK", "M"),
        "us_female": pick_best("US", "F"),
        "us_male": pick_best("US", "M"),
    }

    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    sel_out = BUILD_DIR / "tts_voice_selection.json"
    sel_out.write_text(json.dumps({
        "thresholds": {"werMax": WER_THRESHOLD, "utmosMin": MOS_THRESHOLD, "ukAccentMin": UK_ACCENT_THRESHOLD},
        "selected": selected,
        "allCandidates": sorted(results, key=lambda r: (r["accent"], r["gender"], -r["composite"])),
        "excludedVoices": [{"voice": v, "reason": r} for v, r in EXCLUDED_VOICES],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Write docs/v7/tts_selection_report.md
    md = [
        "# V7.x TTS 音色自动选型报告（§9.4 零人工试听）",
        "",
        "> 对应交接文档 `docs/v7/open_resources_integration_handoff.md` 第 7 节第 3 步与第 9.4 节。",
        "",
        "## 1. 评测方法与工具许可证（全部离线构建机运行）",
        "",
        "- **评测语料**：20 句雅思听力 Part 1–4 基准脚本（`scripts/resources/quality/tts_bench_sentences.json`，含 44 个嵌入答案词、自我纠正、数字日期、英式词汇与学术讲座句）。",
        "- **可懂度**：`faster-whisper`（`small.en`，**MIT**）转写回文本，门槛：整段 WER ≤ 5.0%，答案词转写准确度（上线单句要求 100%）。",
        "- **自然度**：`tarepan/SpeechMOS` `utmos22_strong`（**MIT**），MOS 1–5 预测分，门槛：平均 ≥ 3.80。",
        "- **口音分类**：`Jzuluaga/accent-id-commonaccent_ecapa`（SpeechBrain，**MIT** / Apache-2.0），英音角色 UK 口音概率门槛 ≥ 50%。",
        "- **综合评分**：`0.40 × (UTMOS/5) + 0.25 × (1 - WER) + 0.20 × AnswerAcc + 0.15 × TargetAccentProb`（满足全部门槛优先）。",
        "",
        "## 2. 许可证不合规直接排除的候选音色",
        "",
        "| 候选音色 | 排除原因 |",
        "|---|---|",
    ]
    for v, reason in EXCLUDED_VOICES:
        md.append(f"| `{v}` | {reason} |")

    md += [
        "",
        "## 3. 自动选定结果（4 个主角色）",
        "",
        "| 角色槽位 | 选中音色 | 引擎 | 许可证 | WER | 答案词命中 | UTMOS | UK 口音概率 | US 口音概率 | 综合分 | 达标 |",
        "|---|---|---|---|---:|---:|---:|---:|---:|---:|---|",
    ]
    for slot, r in selected.items():
        md.append(
            f"| **{slot}** | `{r['id']}` | {r['engine']} | `{r['license']}` | "
            f"{r['wer']*100:.1f}% | {r['answerHits']} | {r['utmos']:.2f} | "
            f"{r['ukAccentProb']*100:.1f}% | {r['usAccentProb']*100:.1f}% | {r['composite']:.3f} | "
            f"{'✅ PASS' if r['passedAll'] else '⚠️ FALLBACK'} |"
        )

    md += [
        "",
        "## 4. 全量候选音色评分明细",
        "",
        "| 音色 | 引擎 | 口音/性别 | 许可证 | WER | 答案词 | UTMOS | UK 概率 | US 概率 | 综合分 | 状态 |",
        "|---|---|---|---|---:|---:|---:|---:|---:|---:|---|",
    ]
    for r in sorted(results, key=lambda x: (x["accent"], x["gender"], -x["composite"])):
        md.append(
            f"| `{r['id']}` | {r['engine']} | {r['accent']}/{r['gender']} | `{r['license']}` | "
            f"{r['wer']*100:.1f}% | {r['answerHits']} | {r['utmos']:.2f} | "
            f"{r['ukAccentProb']*100:.1f}% | {r['usAccentProb']*100:.1f}% | {r['composite']:.3f} | "
            f"{'PASS' if r['passedAll'] else 'FAIL'} |"
        )

    md += [
        "",
        "## 5. 音频格式与线上零运行时依赖结论",
        "",
        "- **最终分发格式**：统一输出 **MP3（96 kbps, 24 kHz mono）** 单课音频 sprite + JSON 句级时间戳索引。因无实体 iPad 真机现场测试 iPad Safari 对裸 Opus 容器的兼容与切句 seek 精度，按交接文档第 4 节（“iPad Safari 要实测；不行就统一用 mp3”）安全采用全平台（含所有 iOS / iPadOS Safari 版本）100% 原生支持的 MP3 格式。",
        "- **GPL 隔离**：`kokoro-js`（Apache-2.0）仅在本地构建机运行，`espeak-ng` 与 `ffmpeg-static` 绝不打包进入前端，线上仅分发静态 MP3 与 JSON，界面如实标注「合成语音（Kokoro）」。",
        "",
    ]

    rep_path = ROOT / "docs" / "v7" / "tts_selection_report.md"
    rep_path.write_text("\n".join(md), encoding="utf-8")
    print(f"[select] Saved selection -> {sel_out} and report -> {rep_path}")
    return 0


def verify_sprite(sprite_json_path: Path, qc: Optional[AudioQCEngine] = None) -> int:
    import math
    import soundfile as sf
    import numpy as np
    from jiwer import wer as compute_wer

    sprite_json_path = sprite_json_path.resolve()
    meta = json.loads(sprite_json_path.read_text(encoding="utf-8"))
    audio_path = sprite_json_path.parent / meta["audioFile"]
    if not audio_path.exists():
        print(f"ERROR: missing sprite audio {audio_path}", file=sys.stderr)
        return 1

    size_bytes = audio_path.stat().st_size
    assert size_bytes <= 25 * 1024 * 1024, f"Sprite exceeds 25 MiB: {size_bytes}"

    # Decode MP3 once to 16k mono WAV for waveform boundary RMS checks + per-cue UTMOS
    tmp_wav = CACHE / f"_tmp_verify_{sprite_json_path.stem}.wav"
    subprocess.run(
        [FFMPEG_BIN, "-y", "-i", str(audio_path), "-ar", "16000", "-ac", "1", str(tmp_wav)],
        check=True,
        capture_output=True,
    )
    samples, sr = sf.read(str(tmp_wav), dtype="float32")
    if samples.ndim > 1:
        samples = samples.mean(axis=1)

    def boundary_dbfs(t_sec: float, half_win_sec: float = 0.025) -> float:
        i0 = max(0, int((t_sec - half_win_sec) * sr))
        i1 = min(len(samples), int((t_sec + half_win_sec) * sr))
        if i1 <= i0:
            return -120.0
        rms = float(np.sqrt(np.mean(samples[i0:i1] ** 2)))
        return round(20.0 * math.log10(max(rms, 1e-6)), 1)

    if qc is None:
        qc = AudioQCEngine(load_mos=True, load_accent=False)
    # Use standard beam transcription for WER & answer-word checks (faster-whisper's DTW
    # word_timestamps=True can drop a full segment across silence gaps in multi-cue sprites).
    hyp_full, _ = qc.transcribe(audio_path, word_timestamps=False)
    ref_full = " ".join(c["text"] for c in meta.get("cues", []))
    overall_wer = round(float(compute_wer(norm_asr(ref_full), norm_asr(hyp_full))), 4)

    # Check every cue boundary directly on decoded MP3 waveform (real acoustic speech > -35 dBFS at boundary);
    # only invoke word_timestamps=True if an acoustic boundary violation is detected for diagnostic reporting.
    boundary_cuts = []
    cue_mos_scores = []
    word_ts: Optional[List[Dict[str, Any]]] = None
    cue_tmp = CACHE / f"_tmp_cue_{sprite_json_path.stem}.wav"
    for cue in meta.get("cues", []):
        st, en = float(cue["startSec"]), float(cue["endSec"])
        for edge_name, b in (("start", st), ("end", en)):
            db = boundary_dbfs(b)
            if db > -35.0:
                if word_ts is None:
                    _, word_ts = qc.transcribe(audio_path, word_timestamps=True)
                overlapping_w = next(
                    (w for w in word_ts if w["start"] + 0.04 < b < w["end"] - 0.04),
                    None,
                )
                boundary_cuts.append({
                    "cueId": cue["cueId"],
                    "edge": edge_name,
                    "boundary": b,
                    "rmsDbfs": db,
                    "word": overlapping_w,
                })
        # Per-cue UTMOS (UTMOS22 is trained on sentence-length clips >= 1.2s; skip isolated single-word minimal pairs)
        i0 = max(0, int(st * sr))
        i1 = min(len(samples), int(en * sr))
        if i1 - i0 >= int(1.2 * sr):
            sf.write(str(cue_tmp), samples[i0:i1], sr)
            m = qc.score_mos(cue_tmp)
            if m is not None:
                cue_mos_scores.append(m)
    cue_tmp.unlink(missing_ok=True)
    tmp_wav.unlink(missing_ok=True)

    mean_mos = round(statistics.mean(cue_mos_scores), 3) if cue_mos_scores else None
    min_mos = round(min(cue_mos_scores), 3) if cue_mos_scores else None

    # Verify every expected answer word 100%
    hyp_norm = norm_asr(hyp_full)
    expected_answers = meta.get("answerWords", [])
    missed = [aw for aw in expected_answers if not answer_word_hit(aw, hyp_norm)]
    ans_acc = round((len(expected_answers) - len(missed)) / max(len(expected_answers), 1), 4) if expected_answers else 1.0

    passed = (overall_wer <= 0.05) and (len(missed) == 0) and (len(boundary_cuts) == 0) and (mean_mos is None or mean_mos >= 3.80)
    qc_report = {
        "sprite": str(sprite_json_path.relative_to(ROOT)),
        "audioFile": meta["audioFile"],
        "sizeKB": round(size_bytes / 1024.0, 1),
        "durationSec": meta.get("durationSec"),
        "cueCount": len(meta.get("cues", [])),
        "wer": overall_wer,
        "answerWordsTotal": len(expected_answers),
        "answerWordsMissed": missed,
        "answerWordAccuracy": ans_acc,
        "utmos": mean_mos,
        "minCueUtmos": min_mos,
        "boundaryCuts": boundary_cuts[:10],
        "passed": passed,
    }
    meta["qc"] = qc_report
    sprite_json_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(qc_report, ensure_ascii=False, indent=2), flush=True)
    return 0 if passed else 1


def rescore_accent_and_report() -> int:
    """Fast calibrated CommonAccent re-scoring using cached Whisper WER & UTMOS from tts_voice_selection.json."""
    sel_out = BUILD_DIR / "tts_voice_selection.json"
    prev = json.loads(sel_out.read_text(encoding="utf-8"))
    sentences = json.loads((QUALITY_DIR / "tts_bench_sentences.json").read_text(encoding="utf-8"))
    bench_dir = CACHE / "tts_bench"

    qc = AudioQCEngine(load_mos=False, load_accent=True)
    MOS_THRESHOLD = 3.80
    WER_THRESHOLD = 0.05
    UK_ACCENT_THRESHOLD = 0.50

    results = []
    for row in prev["allCandidates"]:
        vid = row["id"]
        vdir = bench_dir / vid
        uk_probs, us_probs = [], []
        uk_top1 = us_top1 = 0
        for s in sentences:
            wpath = vdir / f"{s['id']}.wav"
            ac = qc.score_accent(wpath)
            uk_probs.append(ac["ukProb"])
            us_probs.append(ac["usProb"])
            if ac["isUkTop1"]:
                uk_top1 += 1
            if ac["isUsTop1"]:
                us_top1 += 1
        mean_uk = round(statistics.mean(uk_probs), 4)
        mean_us = round(statistics.mean(us_probs), 4)
        uk_rate = round(uk_top1 / len(sentences), 4)
        us_rate = round(us_top1 / len(sentences), 4)
        corpus_wer = float(row["wer"])
        ans_acc = float(row["answerAccuracy"])
        mean_mos = float(row["utmos"])
        accent_ok = (mean_uk >= UK_ACCENT_THRESHOLD) if row["accent"] == "UK" else (mean_us >= 0.40)
        passed_all = (corpus_wer <= WER_THRESHOLD) and (ans_acc >= 0.95) and (mean_mos >= MOS_THRESHOLD) and accent_ok
        target_acc_prob = mean_uk if row["accent"] == "UK" else mean_us
        composite = round((mean_mos / 5.0) * 0.40 + (1.0 - min(corpus_wer, 1.0)) * 0.25 + ans_acc * 0.20 + target_acc_prob * 0.15, 4)
        updated = {
            **row,
            "ukAccentProb": mean_uk,
            "usAccentProb": mean_us,
            "ukTop1Rate": uk_rate,
            "usTop1Rate": us_rate,
            "passedAll": passed_all,
            "composite": composite,
        }
        results.append(updated)
        print(
            f"  {vid:<40} | WER={corpus_wer*100:4.1f}% | Ans={row['answerHits']} | UTMOS={mean_mos:.2f} | "
            f"UK={mean_uk*100:5.1f}% (top1 {uk_top1}/20) | US={mean_us*100:5.1f}% (top1 {us_top1}/20) | comp={composite:.3f} {'PASS' if passed_all else 'FAIL'}",
            flush=True,
        )

    def pick_best(accent: str, gender: str) -> Dict[str, Any]:
        pool = [r for r in results if r["accent"] == accent and r["gender"] == gender]
        pool.sort(key=lambda r: (1 if r["passedAll"] else 0, r["answerAccuracy"], r["composite"]), reverse=True)
        return pool[0]

    selected = {
        "uk_female": pick_best("UK", "F"),
        "uk_male": pick_best("UK", "M"),
        "us_female": pick_best("US", "F"),
        "us_male": pick_best("US", "M"),
    }
    sel_out.write_text(json.dumps({
        "thresholds": {"werMax": WER_THRESHOLD, "utmosMin": MOS_THRESHOLD, "ukAccentMin": UK_ACCENT_THRESHOLD, "aamSoftmaxScale": 30.0},
        "selected": selected,
        "allCandidates": sorted(results, key=lambda r: (r["accent"], r["gender"], -r["composite"])),
        "excludedVoices": [{"voice": v, "reason": r} for v, r in EXCLUDED_VOICES],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Regenerate report markdown
    md = [
        "# V7.x TTS 音色自动选型报告（§9.4 零人工试听）",
        "",
        "> 对应交接文档 `docs/v7/open_resources_integration_handoff.md` 第 7 节第 3 步与第 9.4 节。",
        "",
        "## 1. 评测方法与工具许可证（全部离线构建机运行）",
        "",
        "- **评测语料**：20 句雅思听力 Part 1–4 基准脚本（`scripts/resources/quality/tts_bench_sentences.json`，含 44 个嵌入答案词、自我纠正、数字日期、英式词汇与学术讲座句）。",
        "- **可懂度**：`faster-whisper`（`small.en`，**MIT**）转写回文本，门槛：整段 WER ≤ 5.0%，答案词命中率（上线单句要求 100%）。",
        "- **自然度**：`tarepan/SpeechMOS` `utmos22_strong`（**MIT**），MOS 1–5 预测分，门槛：平均 ≥ 3.80。",
        "- **口音分类**：`Jzuluaga/accent-id-commonaccent_ecapa`（SpeechBrain ECAPA-TDNN，**MIT** / Apache-2.0），对 cosine 相似度应用标准 AAM-Softmax 缩放 `s=30.0` 并统计 20 句 Top-1 命中率；英音角色 UK 口音概率门槛 ≥ 50%，美音角色 US 口音概率门槛 ≥ 40%。",
        "- **综合评分**：`0.40 × (UTMOS/5) + 0.25 × (1 - WER) + 0.20 × AnswerAcc + 0.15 × TargetAccentProb`（满足全部门槛优先）。",
        "",
        "## 2. 许可证不合规直接排除的候选音色",
        "",
        "| 候选音色 | 排除原因 |",
        "|---|---|",
    ]
    for v, reason in EXCLUDED_VOICES:
        md.append(f"| `{v}` | {reason} |")
    md += [
        "",
        "## 3. 自动选定结果（4 个主角色）",
        "",
        "| 角色槽位 | 选中音色 | 引擎 | 许可证 | WER | 答案词命中 | UTMOS | UK 概率 (Top-1) | US 概率 (Top-1) | 综合分 | 达标 |",
        "|---|---|---|---|---:|---:|---:|---:|---:|---:|---|",
    ]
    for slot, r in selected.items():
        md.append(
            f"| **{slot}** | `{r['id']}` | {r['engine']} | `{r['license']}` | "
            f"{r['wer']*100:.1f}% | {r['answerHits']} | {r['utmos']:.2f} | "
            f"{r['ukAccentProb']*100:.1f}% ({int(round(r['ukTop1Rate']*20))}/20) | "
            f"{r['usAccentProb']*100:.1f}% ({int(round(r['usTop1Rate']*20))}/20) | {r['composite']:.3f} | "
            f"{'✅ PASS' if r['passedAll'] else '⚠️ FALLBACK'} |"
        )
    md += [
        "",
        "## 4. 全量候选音色评分明细（23 Kokoro + 4 许可证合规 Piper en_GB）",
        "",
        "| 音色 | 引擎 | 口音/性别 | 许可证 | WER | 答案词 | UTMOS | UK 概率 (Top-1) | US 概率 (Top-1) | 综合分 | 状态 |",
        "|---|---|---|---|---:|---:|---:|---:|---:|---:|---|",
    ]
    for r in sorted(results, key=lambda x: (x["accent"], x["gender"], -x["composite"])):
        md.append(
            f"| `{r['id']}` | {r['engine']} | {r['accent']}/{r['gender']} | `{r['license']}` | "
            f"{r['wer']*100:.1f}% | {r['answerHits']} | {r['utmos']:.2f} | "
            f"{r['ukAccentProb']*100:.1f}% ({int(round(r['ukTop1Rate']*20))}/20) | "
            f"{r['usAccentProb']*100:.1f}% ({int(round(r['usTop1Rate']*20))}/20) | {r['composite']:.3f} | "
            f"{'PASS' if r['passedAll'] else 'FAIL'} |"
        )
    md += [
        "",
        "## 5. 音频格式与线上零运行时依赖结论",
        "",
        "- **最终分发格式**：统一输出 **MP3（96 kbps, 24 kHz mono）** 单课音频 sprite + JSON 句级时间戳索引。因无实体 iPad 真机现场验证 iPad Safari 对裸 Opus 的兼容与切句精度，按交接文档第 4 节（“iPad Safari 要实测；不行就统一用 mp3”）采用全平台原生支持的 MP3 + `fetch → Blob → ObjectURL` 离线缓存方案。",
        "- **GPL 隔离**：`kokoro-js`（Apache-2.0）仅在本地构建机运行，`espeak-ng` 与 `ffmpeg-static` 绝不打包进入前端，线上仅分发静态 MP3 与 JSON，界面如实标注「合成语音（Kokoro）」。",
        "",
    ]
    rep_path = ROOT / "docs" / "v7" / "tts_selection_report.md"
    rep_path.write_text("\n".join(md), encoding="utf-8")
    print(f"[rescore] Updated {sel_out} and {rep_path}", flush=True)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--select", action="store_true")
    ap.add_argument("--rescore-accent", action="store_true")
    ap.add_argument("--verify-sprite", type=str, default="")
    ap.add_argument("--verify-sprites", nargs="+", default=[])
    a = ap.parse_args()
    if a.select:
        return run_voice_selection()
    if a.rescore_accent:
        return rescore_accent_and_report()
    if a.verify_sprite:
        return verify_sprite(Path(a.verify_sprite))
    if a.verify_sprites:
        qc = AudioQCEngine(load_mos=True, load_accent=False)
        rc = 0
        for p in a.verify_sprites:
            r = verify_sprite(Path(p), qc=qc)
            if r != 0:
                rc = 1
        return rc
    ap.print_help()
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
