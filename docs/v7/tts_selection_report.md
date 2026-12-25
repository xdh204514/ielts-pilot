# V7.x TTS 音色自动选型报告（§9.4 零人工试听）

> 对应交接文档 `docs/v7/open_resources_integration_handoff.md` 第 7 节第 3 步与第 9.4 节。

## 1. 评测方法与工具许可证（全部离线构建机运行）

- **评测语料**：20 句雅思听力 Part 1–4 基准脚本（`scripts/resources/quality/tts_bench_sentences.json`，含 44 个嵌入答案词、自我纠正、数字日期、英式词汇与学术讲座句）。
- **可懂度**：`faster-whisper`（`small.en`，**MIT**）转写回文本，门槛：整段 WER ≤ 5.0%，答案词命中率（上线单句要求 100%）。
- **自然度**：`tarepan/SpeechMOS` `utmos22_strong`（**MIT**），MOS 1–5 预测分，门槛：平均 ≥ 3.80。
- **口音分类**：`Jzuluaga/accent-id-commonaccent_ecapa`（SpeechBrain ECAPA-TDNN，**MIT** / Apache-2.0），对 cosine 相似度应用标准 AAM-Softmax 缩放 `s=30.0` 并统计 20 句 Top-1 命中率；英音角色 UK 口音概率门槛 ≥ 50%，美音角色 US 口音概率门槛 ≥ 40%。
- **综合评分**：`0.40 × (UTMOS/5) + 0.25 × (1 - WER) + 0.20 × AnswerAcc + 0.15 × TargetAccentProb`（满足全部门槛优先）。

## 2. 许可证不合规直接排除的候选音色

| 候选音色 | 排除原因 |
|---|---|
| `piper en_GB/alan` | All Rights Reserved (Mycroft AI, non-commercial) |
| `piper en_GB/semaine` | CC BY-NC-SA 4.0 (incompatible with CC BY-SA 4.0) |
| `piper en_GB/jenny_dioco` | MODEL_CARD states 'See URL' without explicit SPDX license |

## 3. 自动选定结果（4 个主角色）

| 角色槽位 | 选中音色 | 引擎 | 许可证 | WER | 答案词命中 | UTMOS | UK 概率 (Top-1) | US 概率 (Top-1) | 综合分 | 达标 |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---|
| **uk_female** | `bf_isabella` | kokoro-82m | `Apache-2.0` | 4.5% | 44/44 | 4.39 | 100.0% (20/20) | 0.0% (0/20) | 0.940 | ✅ PASS |
| **uk_male** | `bm_george` | kokoro-82m | `Apache-2.0` | 4.1% | 44/44 | 4.20 | 99.6% (20/20) | 0.4% (0/20) | 0.925 | ✅ PASS |
| **us_female** | `af_kore` | kokoro-82m | `Apache-2.0` | 3.8% | 44/44 | 4.50 | 0.0% (0/20) | 99.6% (20/20) | 0.950 | ✅ PASS |
| **us_male** | `am_puck` | kokoro-82m | `Apache-2.0` | 3.8% | 44/44 | 4.47 | 0.0% (0/20) | 99.9% (20/20) | 0.948 | ✅ PASS |

## 4. 全量候选音色评分明细（23 Kokoro + 4 许可证合规 Piper en_GB）

| 音色 | 引擎 | 口音/性别 | 许可证 | WER | 答案词 | UTMOS | UK 概率 (Top-1) | US 概率 (Top-1) | 综合分 | 状态 |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---|
| `bf_isabella` | kokoro-82m | UK/F | `Apache-2.0` | 4.5% | 44/44 | 4.39 | 100.0% (20/20) | 0.0% (0/20) | 0.940 | PASS |
| `bf_emma` | kokoro-82m | UK/F | `Apache-2.0` | 4.5% | 44/44 | 4.37 | 100.0% (20/20) | 0.0% (0/20) | 0.939 | PASS |
| `bf_alice` | kokoro-82m | UK/F | `Apache-2.0` | 4.5% | 44/44 | 4.29 | 99.9% (20/20) | 0.0% (0/20) | 0.932 | PASS |
| `bf_lily` | kokoro-82m | UK/F | `Apache-2.0` | 3.8% | 44/44 | 4.26 | 99.9% (20/20) | 0.1% (0/20) | 0.931 | PASS |
| `piper_en_GB_alba_medium` | piper | UK/F | `CC-BY-4.0` | 5.5% | 44/44 | 4.14 | 99.8% (20/20) | 0.0% (0/20) | 0.917 | FAIL |
| `piper_en_GB_cori_medium` | piper | UK/F | `CC-BY-4.0 (Hi-Fi TTS)` | 4.5% | 44/44 | 4.26 | 85.0% (17/20) | 0.0% (0/20) | 0.907 | PASS |
| `piper_en_GB_southern_english_female_low` | piper | UK/F | `CC-BY-SA-4.0` | 8.3% | 43/44 | 4.06 | 100.0% (20/20) | 0.0% (0/20) | 0.900 | FAIL |
| `bm_george` | kokoro-82m | UK/M | `Apache-2.0` | 4.1% | 44/44 | 4.20 | 99.6% (20/20) | 0.4% (0/20) | 0.925 | PASS |
| `bm_daniel` | kokoro-82m | UK/M | `Apache-2.0` | 3.8% | 44/44 | 4.17 | 98.2% (20/20) | 0.0% (0/20) | 0.922 | PASS |
| `bm_lewis` | kokoro-82m | UK/M | `Apache-2.0` | 4.5% | 44/44 | 4.04 | 100.0% (20/20) | 0.0% (0/20) | 0.912 | PASS |
| `piper_en_GB_northern_english_male_medium` | piper | UK/M | `CC-BY-SA-4.0` | 5.5% | 44/44 | 4.05 | 100.0% (20/20) | 0.0% (0/20) | 0.910 | FAIL |
| `bm_fable` | kokoro-82m | UK/M | `Apache-2.0` | 4.5% | 44/44 | 4.30 | 80.1% (17/20) | 3.8% (0/20) | 0.903 | PASS |
| `af_kore` | kokoro-82m | US/F | `Apache-2.0` | 3.8% | 44/44 | 4.50 | 0.0% (0/20) | 99.6% (20/20) | 0.950 | PASS |
| `af_sarah` | kokoro-82m | US/F | `Apache-2.0` | 3.8% | 44/44 | 4.49 | 0.0% (0/20) | 96.8% (20/20) | 0.945 | PASS |
| `af_aoede` | kokoro-82m | US/F | `Apache-2.0` | 3.8% | 44/44 | 4.38 | 0.0% (0/20) | 99.8% (20/20) | 0.940 | PASS |
| `af_nova` | kokoro-82m | US/F | `Apache-2.0` | 4.1% | 44/44 | 4.48 | 0.0% (0/20) | 85.0% (17/20) | 0.926 | PASS |
| `af_bella` | kokoro-82m | US/F | `Apache-2.0` | 3.8% | 44/44 | 4.28 | 0.0% (0/20) | 82.2% (18/20) | 0.906 | PASS |
| `af_alloy` | kokoro-82m | US/F | `Apache-2.0` | 3.8% | 44/44 | 4.38 | 0.0% (0/20) | 64.8% (13/20) | 0.888 | PASS |
| `af_heart` | kokoro-82m | US/F | `Apache-2.0` | 3.8% | 44/44 | 4.50 | 0.0% (0/20) | 55.3% (11/20) | 0.884 | PASS |
| `af_nicole` | kokoro-82m | US/F | `Apache-2.0` | 3.8% | 44/44 | 3.01 | 0.0% (0/20) | 66.9% (15/20) | 0.781 | FAIL |
| `am_puck` | kokoro-82m | US/M | `Apache-2.0` | 3.8% | 44/44 | 4.47 | 0.0% (0/20) | 99.9% (20/20) | 0.948 | PASS |
| `am_echo` | kokoro-82m | US/M | `Apache-2.0` | 4.5% | 44/44 | 4.42 | 0.0% (0/20) | 100.0% (20/20) | 0.943 | PASS |
| `am_fenrir` | kokoro-82m | US/M | `Apache-2.0` | 4.5% | 44/44 | 4.46 | 0.0% (0/20) | 97.7% (20/20) | 0.942 | PASS |
| `am_eric` | kokoro-82m | US/M | `Apache-2.0` | 3.8% | 44/44 | 4.37 | 0.0% (0/20) | 100.0% (20/20) | 0.940 | PASS |
| `am_michael` | kokoro-82m | US/M | `Apache-2.0` | 3.8% | 44/44 | 4.33 | 0.2% (0/20) | 99.4% (20/20) | 0.936 | PASS |
| `am_liam` | kokoro-82m | US/M | `Apache-2.0` | 3.8% | 44/44 | 4.41 | 0.0% (0/20) | 93.8% (19/20) | 0.934 | PASS |
| `am_onyx` | kokoro-82m | US/M | `Apache-2.0` | 4.1% | 44/44 | 4.32 | 0.0% (0/20) | 89.7% (18/20) | 0.920 | PASS |

## 5. 音频格式与线上零运行时依赖结论

- **最终分发格式**：统一输出 **MP3（96 kbps, 24 kHz mono）** 单课音频 sprite + JSON 句级时间戳索引。因无实体 iPad 真机现场验证 iPad Safari 对裸 Opus 的兼容与切句精度，按交接文档第 4 节（“iPad Safari 要实测；不行就统一用 mp3”）采用全平台原生支持的 MP3 + `fetch → Blob → ObjectURL` 离线缓存方案。
- **GPL 隔离**：`kokoro-js`（Apache-2.0）仅在本地构建机运行，`espeak-ng` 与 `ffmpeg-static` 绝不打包进入前端，线上仅分发静态 MP3 与 JSON，界面如实标注「合成语音（Kokoro）」。
