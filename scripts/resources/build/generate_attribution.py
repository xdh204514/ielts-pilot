#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Auto-generate `ATTRIBUTION.md` and `scripts/resources/ATTRIBUTION.md` by scanning all `source`
metadata across `web/public/packs/**/*.json` and combining with verified official license URLs.
"""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path
from typing import Any, Dict

ROOT = Path(__file__).resolve().parents[3]
PACKS_DIR = ROOT / "web" / "public" / "packs"
AUDIO_DIR = ROOT / "web" / "public" / "audio"

RESOURCE_CATALOG = [
    {
        "key": "ngsl_1.01",
        "name": "New General Service List (NGSL 1.01)",
        "authors": "Browne, C., Culligan, B., & Phillips, J.",
        "license": "CC BY-SA 4.0",
        "url": "https://www.newgeneralservicelist.com/new-general-service-list",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
        "usage": "Core general reading & listening headword selection",
    },
    {
        "key": "nawl_1.0",
        "name": "New Academic Word List (NAWL 1.0)",
        "authors": "Browne, C., Culligan, B., & Phillips, J.",
        "license": "CC BY-SA 4.0",
        "url": "https://www.newgeneralservicelist.com/nawl-new-academic-word-list",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
        "usage": "Academic vocabulary selection & `ieltsFocus` tagging",
    },
    {
        "key": "cefrj_1.5",
        "name": "CEFR-J Vocabulary Profile (ver 1.5) & CEFR-J Grammar Profile",
        "authors": "Yukio Tono / Tono Laboratory, Tokyo University of Foreign Studies (TUFS)",
        "license": "Free for research & commercial use with citation",
        "url": "https://github.com/openlanguageprofiles/olp-en-cefrj",
        "licenseUrl": "https://github.com/openlanguageprofiles/olp-en-cefrj#terms-of-use",
        "usage": "CEFR A1–B2 vocabulary grading, stage lexical linting (L-CEFR), V8.4b word usage tags & V8.4c G10–G12 grammar spine alignment",
    },
    {
        "key": "octanove_c1c2_1.0",
        "name": "Octanove Vocabulary Profile C1/C2 (ver 1.0)",
        "authors": "Octanove Labs",
        "license": "CC BY-SA 4.0",
        "url": "https://github.com/openlanguageprofiles/olp-en-cefrj",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
        "usage": "CEFR C1/C2 vocabulary grading extension",
    },
    {
        "key": "ipa-dict:en_UK",
        "name": "ipa-dict (en_UK)",
        "authors": "open-dict-data contributors",
        "license": "MIT",
        "url": "https://github.com/open-dict-data/ipa-dict",
        "licenseUrl": "https://github.com/open-dict-data/ipa-dict/blob/master/LICENSE",
        "usage": "British English IPA phonetic transcriptions",
    },
    {
        "key": "ecdict",
        "name": "ECDICT (MIT-licensed English-Chinese dictionary & morphological exchange table)",
        "authors": "skywind3000 / ECDICT contributors",
        "license": "MIT",
        "url": "https://github.com/skywind3000/ECDICT",
        "licenseUrl": "https://github.com/skywind3000/ECDICT/blob/master/LICENSE",
        "usage": "V9 25k–30k offline `packs/lookup_dict.json` incremental high-frequency lemma expansion (preserving all 8,322 curated seed entries & notes), POS/BNC/COCA frequency/exam-tag ranking, multi-syllabus `examTags` (`ielts`/`cet4`/`cet6`) mapping on `reading_vocab_core.json` & `v8/general_chunks.json` (zero Chinese definitions copied), morphological `inflections` links, and fallback IPA",
    },
    {
        "key": "cmudict",
        "name": "CMU Pronouncing Dictionary (cmudict)",
        "authors": "Carnegie Mellon University",
        "license": "BSD-2-Clause",
        "url": "https://github.com/cmusphinx/cmudict",
        "licenseUrl": "https://github.com/cmusphinx/cmudict/blob/master/LICENSE",
        "usage": "Build-time syllable count, primary stress alignment (`s` field in 25k+ `packs/lookup_dict.json`), & minimal-pair mining",
    },
    {
        "key": "tatoeba",
        "name": "Tatoeba Sentence Corpus",
        "authors": "Tatoeba contributors (per-sentence author/ID credited in item `source`)",
        "license": "CC BY 2.0 FR",
        "url": "https://tatoeba.org/en/terms_of_use",
        "licenseUrl": "https://creativecommons.org/licenses/by/2.0/fr/",
        "usage": "Sentence-builder, long-sentence, V8.4b word usage examples & V8.4c general chunks authentic sentences (filtered by CEFR, length & Harper)",
    },
    {
        "key": "voa_learning_english",
        "name": "VOA Learning English (excluding AP/Reuters wire content)",
        "authors": "Voice of America (U.S. Government Works)",
        "license": "Public Domain",
        "url": "https://learningenglish.voanews.com/",
        "licenseUrl": "https://www.voanews.com/p/5338.html",
        "usage": "Source material adapted locally into IELTS academic reading passages",
    },
    {
        "key": "simple_wikipedia",
        "name": "Simple English Wikipedia",
        "authors": "Wikipedia contributors (per-article URL credited in item `source`)",
        "license": "CC BY-SA 4.0",
        "url": "https://simple.wikipedia.org/",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
        "usage": "Source material adapted locally into IELTS academic reading passages",
    },
    {
        "key": "kokoro_82m",
        "name": "Kokoro-82M TTS",
        "authors": "hexgrad / Kokoro contributors",
        "license": "Apache-2.0",
        "url": "https://huggingface.co/hexgrad/Kokoro-82M",
        "licenseUrl": "https://www.apache.org/licenses/LICENSE-2.0",
        "usage": "Build-time pre-generated multi-speaker UK/US synthetic listening audio sprites across IELTS, CAT v2, CET-4, CET-6 & General tracks (`web/public/audio/v8/*.mp3`, labelled as synthetic speech in UI)",
    },
    {
        "key": "wiktionary",
        "name": "English Wiktionary (via Kaikki.org / Wiktextract)",
        "authors": "Wiktionary contributors & Tatu Ylonen (Kaikki.org / tatuylonen/wiktextract)",
        "license": "CC BY-SA 4.0",
        "url": "https://kaikki.org/",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
        "usage": "V8.0 45 Latin/Greek root family etymologies (`v8/root_lookup_index.json`, `v8/roots_drills.json`) & V8.4b sense-level grammar/transitivity/countability tags (`v8/word_usage_index.json`; strictly zero Etymonline)",
    },
    {
        "key": "verb_forms_dictionary",
        "name": "verb.forms.dictionary",
        "authors": "monolithpl",
        "license": "MIT",
        "url": "https://github.com/monolithpl/verb.forms.dictionary",
        "licenseUrl": "https://github.com/monolithpl/verb.forms.dictionary/blob/master/LICENSE",
        "usage": "V8.4b irregular & regular verb inflection tables (`v8/word_usage_index.json`) & V8.4c inflection-aware anti-spoiler cloze generation (`v8/general_chunks.json`)",
    },
    {
        "key": "morphynet",
        "name": "MorphyNet (English Derivational Morphology)",
        "authors": "Khuyagbaatar Batsuren et al. (kbatsuren/MorphyNet)",
        "license": "CC BY-SA 3.0",
        "url": "https://github.com/kbatsuren/MorphyNet",
        "licenseUrl": "https://github.com/kbatsuren/MorphyNet/blob/main/LICENSE",
        "usage": "V8.4b verified derivational word families intersected with `affix_whitelist.json` (`v8/word_usage_index.json`, distributed under CC BY-SA 4.0)",
    },
    {
        "key": "fraze_finder",
        "name": "fraze-finder (English Phrase & Collocation Index)",
        "authors": "monolithpl",
        "license": "MIT",
        "url": "https://github.com/monolithpl/fraze-finder",
        "licenseUrl": "https://github.com/monolithpl/fraze-finder/blob/master/LICENSE",
        "usage": "V8.4b collocation verification (`v8/word_usage_index.json`) & V8.4c general high-frequency chunks grounding (`v8/general_chunks.json`)",
    },
    {
        "key": "openstax",
        "name": "OpenStax Open Textbooks",
        "authors": "OpenStax / Rice University",
        "license": "CC BY 4.0",
        "url": "https://openstax.org/",
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
        "usage": "V8.1 graded academic reading & V8.3b science/society immersion reading adaptations",
    },
    {
        "key": "global_voices",
        "name": "Global Voices",
        "authors": "Global Voices contributors",
        "license": "CC BY 3.0",
        "url": "https://globalvoices.org/",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
        "usage": "V8.3b international commentary & society graded immersion passages",
    },
    {
        "key": "project_gutenberg_nih",
        "name": "Project Gutenberg & U.S. NIH / Public Domain Speeches",
        "authors": "Public Domain authors & U.S. Government Works",
        "license": "Public Domain",
        "url": "https://www.gutenberg.org/",
        "licenseUrl": "https://www.gutenberg.org/policy/license.html",
        "usage": "V8.3b graded stories, essays, speeches & health reading adaptations",
    },
    {
        "key": "harper",
        "name": "Automattic Harper",
        "authors": "Automattic / Harper contributors",
        "license": "Apache-2.0",
        "url": "https://github.com/Automattic/harper",
        "licenseUrl": "https://github.com/Automattic/harper/blob/master/LICENSE",
        "usage": "Build-time English grammar QC (§9.3) & local writing grammar hints (hints only, no scoring)",
    },
]


def scan_sources() -> Dict[str, Counter]:
    origins: Counter = Counter()
    ipa_sources: Counter = Counter()
    cefr_sources: Counter = Counter()
    zh_sources: Counter = Counter()
    licenses: Counter = Counter()

    def visit(obj: Any) -> None:
        if isinstance(obj, dict):
            src = obj.get("source") if isinstance(obj.get("source"), dict) else (
                obj.get("contentSource") if isinstance(obj.get("contentSource"), dict) else None
            )
            if src:
                origins[src.get("origin", "unknown")] += 1
                licenses[src.get("license", "unknown")] += 1
                if src.get("ipaSource"):
                    ipa_sources[src["ipaSource"]] += 1
                if src.get("cefrSource"):
                    cefr_sources[src["cefrSource"]] += 1
                if src.get("zhSource"):
                    zh_sources[src["zhSource"]] += 1
            for v in obj.values():
                visit(v)
        elif isinstance(obj, list):
            for x in obj:
                visit(x)

    for fp in sorted(PACKS_DIR.rglob("*.json")):
        visit(json.loads(fp.read_text(encoding="utf-8")))
    if AUDIO_DIR.exists():
        for fp in sorted(AUDIO_DIR.rglob("*.json")):
            visit(json.loads(fp.read_text(encoding="utf-8")))

    return {
        "origins": origins,
        "ipa": ipa_sources,
        "cefr": cefr_sources,
        "zh": zh_sources,
        "licenses": licenses,
    }


def main() -> int:
    stats = scan_sources()
    lines = [
        "# Open Resources Attribution & License Notice",
        "",
        "> Auto-generated by `scripts/resources/build/generate_attribution.py` from live `source` metadata across `web/public/packs/**`.",
        "",
        "## 1. Project Licensing",
        "",
        "- **Application Source Code** (`web/src/**`, `scripts/**`): **MIT License** (see `LICENSE`).",
        "- **Educational Content & Lexical Packs** (`web/public/packs/**`, `web/public/audio/**`, `scripts/resources/build/**`): **CC BY-SA 4.0** (see `LICENSE-CONTENT`), ensuring full license compatibility with CC BY-SA 4.0 upstream resources (NGSL, NAWL, Octanove C1/C2, Simple English Wikipedia, English Wiktionary / Kaikki.org).",
        "- **AI / Self-Generated Content Disclosure**: Original texts, practice questions, multi-track benchmark packs (`v8/track_cet4.json`, `v8/track_cet6.json`, `v8/track_general.json`), and Chinese definitions authored for this project are explicitly tagged `\"origin\": \"self_generated\"` or `\"zhSource\": \"self_generated\"` and do **not** claim to be official past papers.",
        "- **Synthetic Speech Disclosure**: Any pre-generated listening audio produced with Kokoro-82M is tagged `\"audioType\": \"synthetic\"` and explicitly labelled **“合成语音（Kokoro）”** in the UI.",
        "",
        "## 2. Live Pack Provenance Counts",
        "",
        "### By `source.origin`",
        "",
        "| Origin | Entries |",
        "|---|---:|",
    ]
    for k, v in stats["origins"].most_common():
        lines.append(f"| `{k}` | {v} |")

    lines += [
        "",
        "### By `source.license`",
        "",
        "| License | Entries |",
        "|---|---:|",
    ]
    for k, v in stats["licenses"].most_common():
        lines.append(f"| `{k}` | {v} |")

    if stats["ipa"]:
        lines += [
            "",
            "### Phonetic (`ipaSource`) & CEFR (`cefrSource`) Breakdown",
            "",
            "- **IPA**: " + ", ".join(f"`{k}` ({v})" for k, v in stats["ipa"].most_common()),
            "- **CEFR**: " + ", ".join(f"`{k}` ({v})" for k, v in stats["cefr"].most_common()),
            "- **Chinese definitions (`zhSource`)**: " + ", ".join(f"`{k}` ({v})" for k, v in stats["zh"].most_common()),
        ]

    lines += [
        "",
        "## 3. Third-Party Open Resources & Verified License URLs",
        "",
        "| Resource | Authors / Maintainers | License | Official URL & License | Usage in IELTS Pilot |",
        "|---|---|---|---|---|",
    ]
    for r in RESOURCE_CATALOG:
        lines.append(
            f"| **{r['name']}** | {r['authors']} | `{r['license']}` | "
            f"[Homepage]({r['url']}) · [License]({r['licenseUrl']}) | {r['usage']} |"
        )

    lines += [
        "",
        "## 4. Non-Copied Inspiration Disclosures (Zero Code or Data Copied)",
        "",
        "The following projects are GPL/AGPL-licensed, unlicensed, or derived from commercial textbooks. "
        "IELTS Pilot **does not copy any code or data** from them (verified automatically by `L-UPSTREAM` in `scripts/lint_content.py`):",
        "",
        "- `cuixueshe/earthworm` (AGPL-3.0) — sentence-building length ladder UX concept only",
        "- `RealKai42/qwerty-learner` / `TypeWords` (GPL-3.0) — 3-tier spelling ramp-up UX concept only",
        "- `hefengxian/my-ielts` / `IELTS_100_Sentence` / `openIELTS` / `IELTS-practice` — zero data/code copied",
        "- `WithEnglishWeCan/generated-english-phrasal-verbs` (no LICENSE file on GitHub) — audited & excluded; replaced 100% by MIT `monolithpl/fraze-finder` + CC BY 2.0 FR `Tatoeba`",
        "",
        "## 5. Build-Machine-Only Tools (Zero Runtime / Frontend Distribution)",
        "",
        "- `espeak-ng` (GPL-3.0): If used on the local Mac build machine by a TTS backend, it stays strictly build-time only and is NEVER bundled into `web/` or served to end users.",
        "- `Whisper` (MIT) / `UTMOS` / `SpeechBrain`: Local build-time automated audio QC only (§9.4).",
        "",
    ]

    content = "\n".join(lines)
    for target in (ROOT / "ATTRIBUTION.md", ROOT / "scripts" / "resources" / "ATTRIBUTION.md"):
        target.write_text(content, encoding="utf-8")
        print(f"Wrote {target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
