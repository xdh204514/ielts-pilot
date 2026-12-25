#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Screen fetched Mozilla Common Voice 17.0 (CC0-1.0) multi-accent human speech clips
through §9.4 objective audio QC (faster-whisper WER <= 5% and UTMOS >= 3.50) to pick
clean real human clips for Stage 4 multi-accent intensive dictation.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "scripts" / "resources" / "quality"))
from audio_qc_and_select import AudioQCEngine, norm_asr  # noqa: E402
from jiwer import wer as compute_wer  # noqa: E402


def main() -> int:
    idx_path = ROOT / "scripts" / "resources" / "fetch" / "cache" / "common_voice" / "accent_clips_index.json"
    data = json.loads(idx_path.read_text(encoding="utf-8"))
    qc = AudioQCEngine(load_mos=True, load_accent=False)

    screened = {}
    for bucket, clips in data.get("buckets", {}).items():
        passed_rows = []
        all_rows = []
        for c in clips:
            ap = ROOT / c["localAudio"]
            if not ap.exists():
                continue
            hyp, _ = qc.transcribe(ap, word_timestamps=False)
            ref_n = norm_asr(c["sentence"])
            hyp_n = norm_asr(hyp)
            w = round(float(compute_wer(ref_n, hyp_n)), 4) if ref_n else 1.0
            m = qc.score_mos(ap)
            m_r = round(m, 3) if m is not None else 0.0
            ok = (w <= 0.05) and (m_r >= 3.50) and (5 <= len(ref_n.split()) <= 14)
            row = {
                **c,
                "asrTranscript": hyp.strip(),
                "wer": w,
                "utmos": m_r,
                "passedQc": ok,
            }
            all_rows.append(row)
            if ok:
                passed_rows.append(row)
        passed_rows.sort(key=lambda r: (r["wer"], -r["utmos"]))
        screened[bucket] = {
            "total": len(all_rows),
            "passed": len(passed_rows),
            "selected": passed_rows[:6],
        }
        print(f"[cv-qc] {bucket:<10}: {len(passed_rows)}/{len(all_rows)} passed (WER<=5%, UTMOS>=3.5)", flush=True)
        for r in passed_rows[:4]:
            print(f"    {r['clipId']} | WER={r['wer']*100:4.1f}% | UTMOS={r['utmos']:.2f} | {r['sentence']}", flush=True)

    out_path = ROOT / "scripts" / "resources" / "select" / "common_voice_screened.json"
    out_path.write_text(json.dumps(screened, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[cv-qc] Saved -> {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
