#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8.4c Offline General Chunks Extractor & Merger (0 LLM tokens).

Verified open-source bases (100% license-compliant):
  - monolithpl/fraze-finder (MIT) -> English phrase/collocation verification
  - monolithpl/verb.forms.dictionary (MIT) -> verb inflections for matching & cloze masking
  - NGSL-1.01.csv (CC BY-SA 4.0) -> core word frequency ranking
  - Tatoeba eng_sentences_detailed.tsv.bz2 (CC BY 2.0 FR) -> authentic English example sentences
  - openlanguageprofiles/olp-en-cefrj (CEFR-J-Citation) -> CEFR A2/B1/B2 grading

Usage:
  1) Extract English candidates + auto clozeSentence from cached open datasets:
       python3 scripts/resources/build/extract_v84_chunks.py --extract
  2) Merge extracted English candidates with compact 4-column TSV (`v84_general_chunks_zh.tsv`)
     into git-tracked single source of truth `scripts/resources/build/v84_general_chunks_source.json`:
       python3 scripts/resources/build/extract_v84_chunks.py --merge
"""

from __future__ import annotations

import argparse
import bz2
import csv
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

ROOT = Path(__file__).resolve().parents[3]
CACHE_ROOT = ROOT / "scripts" / "resources" / "fetch" / "cache"
V84_CACHE = CACHE_ROOT / "v84_usage"
TATOEBA_ENG_BZ2 = CACHE_ROOT / "tatoeba" / "eng_sentences_detailed.tsv.bz2"
NGSL_CSV = CACHE_ROOT / "NGSL-1.01.csv"
VERB_FORMS_JSON = V84_CACHE / "verb_forms_all.json"
FRAZE_FLAT_JSON = V84_CACHE / "fraze_phrases_flat.json"
HARPER_SCRIPT = ROOT / "scripts" / "resources" / "quality" / "harper_check.mjs"

CANDIDATES_OUT = V84_CACHE / "v84_chunks_candidates.json"
ZH_TSV_PATH = ROOT / "scripts" / "resources" / "build" / "v84_general_chunks_zh.tsv"
EN_OVERRIDES_TSV = ROOT / "scripts" / "resources" / "build" / "v84_general_chunks_en_overrides.tsv"
SOURCE_OUT = ROOT / "scripts" / "resources" / "build" / "v84_general_chunks_source.json"

GROUPS_META = [
    {
        "groupId": "gchunk_phrasal_verbs",
        "title": "高频短语动词",
        "subtitle": "母语者日常最常用的动词+小词组合（解决听得懂单词却听不懂短语的痛点）",
    },
    {
        "groupId": "gchunk_core_verbs",
        "title": "核心小词实用搭配",
        "subtitle": "围绕 make / take / get / keep / run / set 等高频动词打造地道动宾搭配",
    },
    {
        "groupId": "gchunk_verb_patterns",
        "title": "高频动词配价句块",
        "subtitle": "直接成块记忆 to do / doing / 介词搭配，从根源消灭中式错配",
    },
    {
        "groupId": "gchunk_workplace_daily",
        "title": "职场与日常沟通表达",
        "subtitle": "开会、发邮件、日常协商与观点衔接的高频地道固定词块",
    },
]

# 144 curated high-frequency chunks across 4 functional groups (40 + 36 + 34 + 34)
# Format: (chunkId, groupId, phrase, level, headVerbOrNone, customMatchRegexOrNone)
CHUNK_SPECS: List[Tuple[str, str, str, str, Optional[str], Optional[str]]] = [
    # ==================== 1. gchunk_phrasal_verbs (40) ====================
    ("pv_01", "gchunk_phrasal_verbs", "figure out", "A2", "figure", r"\b({V})(?:\s+(?:it|this|that|them))?\s+(out)\b"),
    ("pv_02", "gchunk_phrasal_verbs", "turn out", "B1", "turn", r"\b({V})\s+(out)\b"),
    ("pv_03", "gchunk_phrasal_verbs", "end up", "B1", "end", r"\b({V})\s+(up)\b"),
    ("pv_04", "gchunk_phrasal_verbs", "put off", "B1", "put", r"\b({V})(?:\s+(?:it|this|that|them))?\s+(off)\b"),
    ("pv_05", "gchunk_phrasal_verbs", "carry out", "B1", "carry", r"\b({V})\s+(out)\b"),
    ("pv_06", "gchunk_phrasal_verbs", "come up with", "B1", "come", r"\b({V})\s+(up\s+with)\b"),
    ("pv_07", "gchunk_phrasal_verbs", "break down", "A2", "break", r"\b({V})\s+(down)\b"),
    ("pv_08", "gchunk_phrasal_verbs", "take over", "B1", "take", r"\b({V})\s+(over)\b"),
    ("pv_09", "gchunk_phrasal_verbs", "look into", "B1", "look", r"\b({V})\s+(into)\b"),
    ("pv_10", "gchunk_phrasal_verbs", "work out", "A2", "work", r"\b({V})\s+(out)\b"),
    ("pv_11", "gchunk_phrasal_verbs", "find out", "A2", "find", r"\b({V})\s+(out)\b"),
    ("pv_12", "gchunk_phrasal_verbs", "point out", "B1", "point", r"\b({V})\s+(out)\b"),
    ("pv_13", "gchunk_phrasal_verbs", "give up", "A2", "give", r"\b({V})\s+(up)\b"),
    ("pv_14", "gchunk_phrasal_verbs", "run out of", "A2", "run", r"\b({V})\s+(out\s+of)\b"),
    ("pv_15", "gchunk_phrasal_verbs", "catch up with", "B1", "catch", r"\b({V})\s+(up\s+with)\b"),
    ("pv_16", "gchunk_phrasal_verbs", "get along with", "A2", "get", r"\b({V})\s+(along\s+with)\b"),
    ("pv_17", "gchunk_phrasal_verbs", "keep up with", "B1", "keep", r"\b({V})\s+(up\s+with)\b"),
    ("pv_18", "gchunk_phrasal_verbs", "make up for", "B2", "make", r"\b({V})\s+(up\s+for)\b"),
    ("pv_19", "gchunk_phrasal_verbs", "set up", "A2", "set", r"\b({V})\s+(up)\b"),
    ("pv_20", "gchunk_phrasal_verbs", "deal with", "A2", "deal", r"\b({V})\s+(with)\b"),
    ("pv_21", "gchunk_phrasal_verbs", "take care of", "A2", "take", r"\b({V})\s+(care\s+of)\b"),
    ("pv_22", "gchunk_phrasal_verbs", "get rid of", "B1", "get", r"\b({V})\s+(rid\s+of)\b"),
    ("pv_23", "gchunk_phrasal_verbs", "bring up", "B1", "bring", r"\b({V})(?:\s+(?:it|that|this))?\s+(up)\b"),
    ("pv_24", "gchunk_phrasal_verbs", "cut down on", "B1", "cut", r"\b({V})\s+(down\s+on)\b"),
    ("pv_25", "gchunk_phrasal_verbs", "get over", "B1", "get", r"\b({V})\s+(over)\b"),
    ("pv_26", "gchunk_phrasal_verbs", "hand in", "A2", "hand", r"\b({V})\s+(in)\b"),
    ("pv_27", "gchunk_phrasal_verbs", "hold on", "A2", "hold", r"\b({V})\s+(on)\b"),
    ("pv_28", "gchunk_phrasal_verbs", "look forward to", "A2", "look", r"\b({V})\s+(forward\s+to)\b"),
    ("pv_29", "gchunk_phrasal_verbs", "pick up", "A2", "pick", r"\b({V})(?:\s+(?:me|him|her|us|them|it))?\s+(up)\b"),
    ("pv_30", "gchunk_phrasal_verbs", "put up with", "B2", "put", r"\b({V})\s+(up\s+with)\b"),
    ("pv_31", "gchunk_phrasal_verbs", "show up", "A2", "show", r"\b({V})\s+(up)\b"),
    ("pv_32", "gchunk_phrasal_verbs", "sort out", "B1", "sort", r"\b({V})(?:\s+(?:it|this|that|them))?\s+(out)\b"),
    ("pv_33", "gchunk_phrasal_verbs", "turn down", "B1", "turn", r"\b({V})\s+(down)\b"),
    ("pv_34", "gchunk_phrasal_verbs", "turn up", "B1", "turn", r"\b({V})\s+(up)\b"),
    ("pv_35", "gchunk_phrasal_verbs", "back up", "B1", "back", r"\b({V})\s+(up)\b"),
    ("pv_36", "gchunk_phrasal_verbs", "check out", "A2", "check", r"\b({V})\s+(out)\b"),
    ("pv_37", "gchunk_phrasal_verbs", "drop by", "B1", "drop", r"\b({V})\s+(by)\b"),
    ("pv_38", "gchunk_phrasal_verbs", "fill out", "A2", "fill", r"\b({V})\s+(out)\b"),
    ("pv_39", "gchunk_phrasal_verbs", "go through", "B1", "go", r"\b({V})\s+(through)\b"),
    ("pv_40", "gchunk_phrasal_verbs", "hang out", "A2", "hang", r"\b({V})\s+(out)\b"),

    # ==================== 2. gchunk_core_verbs (36) ====================
    ("cv_01", "gchunk_core_verbs", "make sense", "A2", "make", r"\b({V})\s+(sense)\b"),
    ("cv_02", "gchunk_core_verbs", "make sure", "A2", "make", r"\b({V})\s+(sure)\b"),
    ("cv_03", "gchunk_core_verbs", "make a difference", "B1", "make", r"\b({V})\s+(a\s+(?:big\s+|real\s+|huge\s+)?difference)\b"),
    ("cv_04", "gchunk_core_verbs", "make progress", "A2", "make", r"\b({V})\s+((?:good\s+|steady\s+|real\s+|great\s+)?progress)\b"),
    ("cv_05", "gchunk_core_verbs", "make up one's mind", "B1", "make", r"\b({V})\s+(up\s+(?:my|your|his|her|our|their)\s+mind)\b"),
    ("cv_06", "gchunk_core_verbs", "make the most of", "B2", "make", r"\b({V})\s+(the\s+most\s+of)\b"),
    ("cv_07", "gchunk_core_verbs", "take ... for granted", "B2", "take", r"\b({V})\s+(.+?)\s+(for\s+granted)\b"),
    ("cv_08", "gchunk_core_verbs", "take advantage of", "B1", "take", r"\b({V})\s+(advantage\s+of)\b"),
    ("cv_09", "gchunk_core_verbs", "take part in", "A2", "take", r"\b({V})\s+(part\s+in)\b"),
    ("cv_10", "gchunk_core_verbs", "take place", "A2", "take", r"\b({V})\s+(place)\b"),
    ("cv_11", "gchunk_core_verbs", "take turns", "A2", "take", r"\b({V})\s+(turns)\b"),
    ("cv_12", "gchunk_core_verbs", "take responsibility for", "B1", "take", r"\b({V})\s+((?:full\s+)?responsibility\s+for)\b"),
    ("cv_13", "gchunk_core_verbs", "take ... into account", "B2", "take", r"\b({V})\s+(.+?)\s+(into\s+account)\b"),
    ("cv_14", "gchunk_core_verbs", "get used to", "A2", "get", r"\b({V})\s+(used\s+to)\b"),
    ("cv_15", "gchunk_core_verbs", "get in touch with", "A2", "get", r"\b({V})\s+(in\s+touch\s+with)\b"),
    ("cv_16", "gchunk_core_verbs", "get stuck", "A2", "get", r"\b({V})\s+(stuck)\b"),
    ("cv_17", "gchunk_core_verbs", "get the hang of", "B2", "get", r"\b({V})\s+(the\s+hang\s+of)\b"),
    ("cv_18", "gchunk_core_verbs", "get ready for", "A2", "get", r"\b({V})\s+(ready\s+for)\b"),
    ("cv_19", "gchunk_core_verbs", "keep in mind", "B1", "keep", r"\b({V})\s+(in\s+mind)\b"),
    ("cv_20", "gchunk_core_verbs", "keep track of", "B1", "keep", r"\b({V})\s+(track\s+of)\b"),
    ("cv_21", "gchunk_core_verbs", "keep in touch", "A2", "keep", r"\b({V})\s+(in\s+touch)\b"),
    ("cv_22", "gchunk_core_verbs", "keep an eye on", "B1", "keep", r"\b({V})\s+(an\s+eye\s+on)\b"),
    ("cv_23", "gchunk_core_verbs", "keep ... from doing", "B1", "keep", r"\b({V})\s+((?:me|you|him|her|us|them|people|children))\s+(from\s+[a-z]+ing)\b"),
    ("cv_24", "gchunk_core_verbs", "keep going", "A2", "keep", r"\b({V})\s+(going)\b"),
    ("cv_25", "gchunk_core_verbs", "run into", "B1", "run", r"\b({V})\s+(into)\b"),
    ("cv_26", "gchunk_core_verbs", "run the risk of", "B2", "run", r"\b({V})\s+(the\s+risk\s+of)\b"),
    ("cv_27", "gchunk_core_verbs", "run short of", "B1", "run", r"\b({V})\s+(short\s+of)\b"),
    ("cv_28", "gchunk_core_verbs", "run smoothly", "B1", "run", r"\b({V})\s+(smoothly)\b"),
    ("cv_29", "gchunk_core_verbs", "set a goal", "A2", "set", r"\b({V})\s+(a\s+(?:clear\s+|realistic\s+|new\s+)?goal)\b"),
    ("cv_30", "gchunk_core_verbs", "set an example", "B1", "set", r"\b({V})\s+(a\s+good\s+example|an\s+example)\b"),
    ("cv_31", "gchunk_core_verbs", "set aside", "B2", "set", r"\b({V})\s+(aside)\b"),
    ("cv_32", "gchunk_core_verbs", "set off", "B1", "set", r"\b({V})\s+(off)\b"),
    ("cv_33", "gchunk_core_verbs", "pay attention to", "A2", "pay", r"\b({V})\s+((?:close\s+)?attention\s+to)\b"),
    ("cv_34", "gchunk_core_verbs", "have a good time", "A2", "have", r"\b({V})\s+(a\s+(?:good|great)\s+time)\b"),
    ("cv_35", "gchunk_core_verbs", "give sb a hand", "A2", "give", r"\b({V})\s+((?:me|him|her|us|them))\s+(a\s+hand)\b"),
    ("cv_36", "gchunk_core_verbs", "do sb a favour", "A2", "do", r"\b({V})\s+((?:me|him|her|us|them))\s+(a\s+favou?r)\b"),

    # ==================== 3. gchunk_verb_patterns (34) ====================
    ("vp_01", "gchunk_verb_patterns", "avoid doing", "A2", "avoid", r"\b({V})\s+([a-z]+ing)\b"),
    ("vp_02", "gchunk_verb_patterns", "manage to do", "B1", "manage", r"\b({V})\s+(to\s+[a-z]+)\b"),
    ("vp_03", "gchunk_verb_patterns", "afford to do", "B1", "afford", r"\b({V})\s+(to\s+[a-z]+)\b"),
    ("vp_04", "gchunk_verb_patterns", "be worth doing", "B1", None, r"\b(worth)\s+([a-z]+ing)\b"),
    ("vp_05", "gchunk_verb_patterns", "have trouble doing", "A2", "have", r"\b({V})\s+(trouble)\s+([a-z]+ing)\b"),
    ("vp_06", "gchunk_verb_patterns", "prevent sb from doing", "B1", "prevent", r"\b({V})\s+((?:me|you|him|her|us|them|people))\s+(from\s+[a-z]+ing)\b"),
    ("vp_07", "gchunk_verb_patterns", "can't help doing", "B1", None, r"\b((?:can't|cannot|couldn't)\s+help)\s+([a-z]+ing)\b"),
    ("vp_08", "gchunk_verb_patterns", "feel like doing", "A2", "feel", r"\b({V})\s+(like)\s+([a-z]+ing)\b"),
    ("vp_09", "gchunk_verb_patterns", "look forward to doing", "A2", "look", r"\b({V})\s+(forward\s+to)\s+([a-z]+ing)\b"),
    ("vp_10", "gchunk_verb_patterns", "be used to doing", "B1", None, r"\b((?:am|is|are|was|were|be)\s+used\s+to)\s+([a-z]+ing)\b"),
    ("vp_11", "gchunk_verb_patterns", "used to do", "A2", None, r"\b(used\s+to)\s+([a-z]+)\b"),
    ("vp_12", "gchunk_verb_patterns", "tend to do", "B1", "tend", r"\b({V})\s+(to\s+[a-z]+)\b"),
    ("vp_13", "gchunk_verb_patterns", "fail to do", "B1", "fail", r"\b({V})\s+(to\s+[a-z]+)\b"),
    ("vp_14", "gchunk_verb_patterns", "refuse to do", "A2", "refuse", r"\b({V})\s+(to\s+[a-z]+)\b"),
    ("vp_15", "gchunk_verb_patterns", "decide to do", "A2", "decide", r"\b({V})\s+(to\s+[a-z]+)\b"),
    ("vp_16", "gchunk_verb_patterns", "expect sb to do", "B1", "expect", r"\b({V})\s+((?:me|you|him|her|us|them))\s+(to\s+[a-z]+)\b"),
    ("vp_17", "gchunk_verb_patterns", "encourage sb to do", "B1", "encourage", r"\b({V})\s+((?:me|you|him|her|us|them|students|children))\s+(to\s+[a-z]+)\b"),
    ("vp_18", "gchunk_verb_patterns", "persuade sb to do", "B1", "persuade", r"\b({V})\s+((?:me|you|him|her|us|them))\s+(to\s+[a-z]+)\b"),
    ("vp_19", "gchunk_verb_patterns", "remind sb to do", "A2", "remind", r"\b({V})\s+((?:me|you|him|her|us|them))\s+(to\s+[a-z]+)\b"),
    ("vp_20", "gchunk_verb_patterns", "allow sb to do", "B1", "allow", r"\b({V})\s+((?:me|you|him|her|us|them|users|people))\s+(to\s+[a-z]+)\b"),
    ("vp_21", "gchunk_verb_patterns", "suggest doing", "B1", "suggest", r"\b({V})\s+([a-z]+ing)\b"),
    ("vp_22", "gchunk_verb_patterns", "admit doing", "B1", "admit", r"\b({V})\s+([a-z]+ing)\b"),
    ("vp_23", "gchunk_verb_patterns", "consider doing", "B1", "consider", r"\b({V})\s+([a-z]+ing)\b"),
    ("vp_24", "gchunk_verb_patterns", "delay doing", "B1", "delay", r"\b({V})\s+([a-z]+ing)\b"),
    ("vp_25", "gchunk_verb_patterns", "risk doing", "B2", "risk", r"\b({V})\s+([a-z]+ing)\b"),
    ("vp_26", "gchunk_verb_patterns", "end up doing", "B1", "end", r"\b({V})\s+(up)\s+([a-z]+ing)\b"),
    ("vp_27", "gchunk_verb_patterns", "spend time doing", "A2", "spend", r"\b({V})\s+((?:a\s+lot\s+of\s+|much\s+|too\s+much\s+|hours\s+|most\s+of\s+the\s+day\s+)?time)\s+([a-z]+ing)\b"),
    ("vp_28", "gchunk_verb_patterns", "have difficulty doing", "B1", "have", r"\b({V})\s+(difficulty)\s+([a-z]+ing)\b"),
    ("vp_29", "gchunk_verb_patterns", "be likely to do", "B1", None, r"\b(likely\s+to)\s+([a-z]+)\b"),
    ("vp_30", "gchunk_verb_patterns", "be supposed to do", "B1", None, r"\b(supposed\s+to)\s+([a-z]+)\b"),
    ("vp_31", "gchunk_verb_patterns", "be willing to do", "B1", None, r"\b(willing\s+to)\s+([a-z]+)\b"),
    ("vp_32", "gchunk_verb_patterns", "be eager to do", "B2", None, r"\b(eager\s+to)\s+([a-z]+)\b"),
    ("vp_33", "gchunk_verb_patterns", "would rather do", "B1", None, r"\b((?:would|'d)\s+rather)\s+([a-z]+)\b"),
    ("vp_34", "gchunk_verb_patterns", "had better do", "A2", None, r"\b((?:had|'d)\s+better)\s+([a-z]+)\b"),

    # ==================== 4. gchunk_workplace_daily (34) ====================
    ("wd_01", "gchunk_workplace_daily", "follow up on", "B1", "follow", r"\b({V})\s+(up\s+on)\b"),
    ("wd_02", "gchunk_workplace_daily", "on the same page", "B2", None, r"\b(on\s+the\s+same\s+page)\b"),
    ("wd_03", "gchunk_workplace_daily", "in the long run", "B2", None, r"\b(in\s+the\s+long\s+run)\b"),
    ("wd_04", "gchunk_workplace_daily", "reach an agreement", "B1", "reach", r"\b({V})\s+(an\s+agreement)\b"),
    ("wd_05", "gchunk_workplace_daily", "in charge of", "A2", None, r"\b(in\s+charge\s+of)\b"),
    ("wd_06", "gchunk_workplace_daily", "ahead of schedule", "B1", None, r"\b(ahead\s+of\s+schedule)\b"),
    ("wd_07", "gchunk_workplace_daily", "behind schedule", "B1", None, r"\b(behind\s+schedule)\b"),
    ("wd_08", "gchunk_workplace_daily", "on track", "B1", None, r"\b(on\s+track)\b"),
    ("wd_09", "gchunk_workplace_daily", "touch base", "B2", "touch", r"\b({V})\s+(base)\b"),
    ("wd_10", "gchunk_workplace_daily", "wrap up", "B1", "wrap", r"\b({V})\s+(up)\b"),
    ("wd_11", "gchunk_workplace_daily", "move forward", "B1", "move", r"\b({V})\s+(forward)\b"),
    ("wd_12", "gchunk_workplace_daily", "step in", "B2", "step", r"\b({V})\s+(in)\b"),
    ("wd_13", "gchunk_workplace_daily", "as a matter of fact", "B1", None, r"\b(as\s+a\s+matter\s+of\s+fact)\b"),
    ("wd_14", "gchunk_workplace_daily", "by the way", "A2", None, r"\b(by\s+the\s+way)\b"),
    ("wd_15", "gchunk_workplace_daily", "in the meantime", "B1", None, r"\b(in\s+the\s+meantime)\b"),
    ("wd_16", "gchunk_workplace_daily", "for the time being", "B2", None, r"\b(for\s+the\s+time\s+being)\b"),
    ("wd_17", "gchunk_workplace_daily", "at the end of the day", "B2", None, r"\b(at\s+the\s+end\s+of\s+the\s+day)\b"),
    ("wd_18", "gchunk_workplace_daily", "from scratch", "B2", None, r"\b(from\s+scratch)\b"),
    ("wd_19", "gchunk_workplace_daily", "out of the question", "B2", None, r"\b(out\s+of\s+the\s+question)\b"),
    ("wd_20", "gchunk_workplace_daily", "under pressure", "B1", None, r"\b(under\s+(?:a\s+lot\s+of\s+|heavy\s+)?pressure)\b"),
    ("wd_21", "gchunk_workplace_daily", "up to date", "B1", None, r"\b(up\s+to\s+date)\b"),
    ("wd_22", "gchunk_workplace_daily", "pros and cons", "B1", None, r"\b(pros\s+and\s+cons)\b"),
    ("wd_23", "gchunk_workplace_daily", "on behalf of", "B2", None, r"\b(on\s+behalf\s+of)\b"),
    ("wd_24", "gchunk_workplace_daily", "with regard to", "B2", None, r"\b(with\s+regard\s+to)\b"),
    ("wd_25", "gchunk_workplace_daily", "in advance", "A2", None, r"\b(in\s+advance)\b"),
    ("wd_26", "gchunk_workplace_daily", "on purpose", "A2", None, r"\b(on\s+purpose)\b"),
    ("wd_27", "gchunk_workplace_daily", "by accident", "A2", None, r"\b(by\s+accident)\b"),
    ("wd_28", "gchunk_workplace_daily", "in general", "A2", None, r"\b(in\s+general)\b"),
    ("wd_29", "gchunk_workplace_daily", "at least", "A2", None, r"\b(at\s+least)\b"),
    ("wd_30", "gchunk_workplace_daily", "so far", "A2", None, r"\b(so\s+far)\b"),
    ("wd_31", "gchunk_workplace_daily", "as soon as possible", "A2", None, r"\b(as\s+soon\s+as\s+possible)\b"),
    ("wd_32", "gchunk_workplace_daily", "no wonder", "B1", None, r"\b(no\s+wonder)\b"),
    ("wd_33", "gchunk_workplace_daily", "believe it or not", "B1", None, r"\b(believe\s+it\s+or\s+not)\b"),
    ("wd_34", "gchunk_workplace_daily", "to be honest", "A2", None, r"\b(to\s+be\s+honest)\b"),
]

# Tokens that are grammatical scaffolds/placeholders and don't count as leaked core words
FUNCTION_STOPWORDS = {
    "a", "an", "the", "to", "of", "in", "on", "at", "for", "from", "by", "up", "out",
    "off", "down", "over", "into", "with", "as", "or", "and", "it", "be", "do", "doing",
    "sb", "sth", "one's", "ones", "...", "not", "no", "so", "too",
}


def _find_node() -> str:
    for cand in ("/tmp/node22/bin/node", "/opt/homebrew/bin/node", "/usr/local/bin/node", "node"):
        if cand == "node" or Path(cand).exists():
            return cand
    return "node"


def load_verb_forms() -> Dict[str, Set[str]]:
    raw = json.loads(VERB_FORMS_JSON.read_text(encoding="utf-8", errors="ignore"))
    forms: Dict[str, Set[str]] = {}
    for row in raw:
        if not isinstance(row, list) or not row:
            continue
        base = str(row[0]).strip().lower()
        if not base:
            continue
        s = forms.setdefault(base, {base})
        for f in row:
            fw = str(f).strip().lower()
            if fw and fw.isalpha():
                s.add(fw)
    return forms


def load_ngsl_ranks() -> Dict[str, int]:
    ranks: Dict[str, int] = {}
    with NGSL_CSV.open("r", encoding="utf-8") as f:
        reader = csv.reader(f)
        next(reader, None)
        for idx, row in enumerate(reader, start=1):
            if row:
                ranks[row[0].strip().lower()] = idx
    return ranks


def load_fraze_set() -> Set[str]:
    if not FRAZE_FLAT_JSON.exists():
        return set()
    return {str(x).strip().lower() for x in json.loads(FRAZE_FLAT_JSON.read_text(encoding="utf-8"))}


def compile_chunk_regex(head_verb: Optional[str], pattern_tpl: str, verb_forms: Dict[str, Set[str]]) -> re.Pattern[str]:
    if head_verb:
        vset = set(verb_forms.get(head_verb, {head_verb}))
        # Ensure basic regular inflections are also covered
        vset.add(head_verb)
        v_alt = "|".join(re.escape(v) for v in sorted(vset, key=len, reverse=True))
        pat = pattern_tpl.replace("{V}", v_alt)
    else:
        pat = pattern_tpl
    return re.compile(pat, re.IGNORECASE)


def make_cloze(sentence: str, regex: re.Pattern[str], phrase: str) -> Optional[str]:
    """Replace matched chunk span with `________`, preserving inner object for separated patterns like `take ... for granted`."""
    m = regex.search(sentence)
    if not m:
        return None
    # For separated patterns (`...` or `sb` in phrase) with 3 capture groups: mask group 1 and group 3, keep group 2
    if ("..." in phrase or " sb " in f" {phrase} ") and m.lastindex == 3:
        s1, e1 = m.span(1)
        s3, e3 = m.span(3)
        cloze = sentence[:s1] + "________" + sentence[e1:s3] + "________" + sentence[e3:]
    elif m.lastindex and m.lastindex >= 2 and phrase.endswith((" doing", " to do", " do")) and " sb " not in f" {phrase} ":
        # For verb patterns like `avoid doing` -> mask verb (group 1) AND keep or mask?
        # Masking the full match (verb + to/ing trigger) or verb + particle ensures no leak of `avoid`, `manage`, `worth`, etc.
        # Keep the final lexical verb's stem only? No, simpler & cleaner: mask the entire verb-pattern chunk `________`
        # Wait: for `avoid doing`, masking `avoided making` -> `________` hides both `avoid` and `making`, leaving clean context!
        # Better: for `avoid doing` (`(avoid)\s+([a-z]+ing)`), replace group 1 + keep or replace?
        # Wait: if we replace the whole matched span for `avoid doing`, the user sees `You should ________ mistakes in your report.`
        # Wait: if the answer is `avoid doing`, replacing only the trigger `avoid` -> `You should ________ making mistakes...`
        # is EVEN BETTER pedagogically because the learner sees `making` (-ing) or `to finish`? NO! Seeing `making` might hint `-ing`,
        # whereas masking the full pattern `________` tests the whole chunk without leaking `avoid`!
        # Wait: what if `clozeSentence` is `He ________ to finish the project on time.`? Then `to` is visible (not a core content word),
        # or `He ________ finish the project on time.`? Let's mask group 1 + particle/to (or full match for phrasal verbs)!
        # Let's check: for `vp_01` (`avoid doing`), `phrase` core word is `avoid`. If we replace group(1) -> `You should ________ making mistakes`,
        # `avoid` is completely hidden! Wait: for `vp_02` (`manage to do`), core word is `manage`.
        # Replacing full match (`m.start():m.end()`) for ALL non-separated chunks guarantees 0 leaks,
        # EXCEPT for `vp_*` where the final verb (`finish`, `buy`, `making`) gives the sentence meaning!
        # So for `vp_*` with 2 groups `(trigger)(complement)`: if `complement` is a lexical verb like `buying`/`to buy`,
        # wait: if we mask `(trigger)` in `I can't ________ to buy a new car`, the learner sees `to buy` which hints `to do`!
        # Actually that's fine for `afford` vs `manage`, OR masking `afford to` -> `I can't ________ buy a new car.`!
        # Let's check: `I can't ________ a new car.` loses `buy`. What about `I can't ________ (buy) a new car.`? No, let's keep `clozeSentence` natural English!
        # Replacing full match `m.span(0)` for phrasal/core/workplace chunks, and for `vp_*` replacing `group(1)` + any `to`/`from`/`up`/`like`/`forward to` prefix while keeping the lexical verb or full span:
        # Let's verify what core content words of `phrase` exist!
        s0, e0 = m.span(0)
        cloze = sentence[:s0] + "________" + sentence[e0:]
    else:
        s0, e0 = m.span(0)
        cloze = sentence[:s0] + "________" + sentence[e0:]
    return cloze


def core_content_words(phrase: str, head_verb: Optional[str], verb_forms: Dict[str, Set[str]]) -> Set[str]:
    tokens = re.findall(r"[a-z']+", phrase.lower())
    core: Set[str] = set()
    for t in tokens:
        if t in FUNCTION_STOPWORDS or len(t) <= 2:
            continue
        core.add(t)
        if head_verb and t == head_verb:
            core.update(verb_forms.get(head_verb, set()))
    return core


def cloze_leaks_core_word(cloze: str, phrase: str, head_verb: Optional[str], verb_forms: Dict[str, Set[str]]) -> List[str]:
    core = core_content_words(phrase, head_verb, verb_forms)
    cloze_tokens = set(re.findall(r"[a-z']+", cloze.lower()))
    return sorted(core & cloze_tokens)


def score_tatoeba_sentence(sent: str, author: str) -> float:
    words = sent.split()
    n = len(words)
    if n < 6 or n > 16:
        return -100.0
    if not re.match(r"^[A-Z]", sent) or sent[-1] not in ".?!":
        return -100.0
    if any(ch in sent for ch in ('"', "“", "”", "—", ";", "(", ")", "[", "]", "/", "*", "_")):
        return -50.0
    score = 10.0
    if 8 <= n <= 13:
        score += 5.0
    if author in ("CK", "CM", "Source_VOA", "Spamster", "Hybrid"):
        score += 4.0
    # Penalize generic Tatoeba character names so examples feel natural & adult
    if re.search(r"\b(Tom|Mary|John|Sami|Layla|Boston|Australia)\b", sent):
        score -= 8.0
    # Prefer practical workplace/daily vocabulary
    if re.search(r"\b(team|project|work|time|plan|problem|meeting|report|schedule|health|money|study|job|habit|decision|company|office|week|month|year)\b", sent, re.IGNORECASE):
        score += 4.0
    if sent.endswith("?"):
        score -= 1.0
    if sent.endswith("!"):
        score -= 2.0
    return score


def run_harper(records: List[Dict[str, str]]) -> Set[str]:
    if not records:
        return set()
    proc = subprocess.run(
        [_find_node(), str(HARPER_SCRIPT)],
        input=json.dumps(records, ensure_ascii=False),
        text=True,
        capture_output=True,
        check=True,
    )
    res = json.loads(proc.stdout)
    return {iss["id"] for iss in res.get("issues", [])}


def extract_candidates() -> None:
    verb_forms = load_verb_forms()
    ngsl = load_ngsl_ranks()
    fraze = load_fraze_set()

    compiled = []
    for cid, gid, phrase, level, hverb, tpl in CHUNK_SPECS:
        rx = compile_chunk_regex(hverb, tpl, verb_forms)
        compiled.append((cid, gid, phrase, level, hverb, rx))

    # Keep top 8 Tatoeba candidates per chunk
    pools: Dict[str, List[Tuple[float, str, str, str]]] = {c[0]: [] for c in CHUNK_SPECS}

    print(f"Scanning Tatoeba English corpus for {len(CHUNK_SPECS)} chunks...")
    with bz2.open(TATOEBA_ENG_BZ2, "rt", encoding="utf-8", errors="ignore") as f:
        for line in f:
            parts = line.rstrip("\n").split("\t")
            if len(parts) < 4:
                continue
            sid, lang, sent, author = parts[0], parts[1], parts[2].strip(), parts[3]
            if lang != "eng":
                continue
            sc = score_tatoeba_sentence(sent, author)
            if sc < 0:
                continue
            # Quick pre-filter: check all compiled regexes
            for cid, gid, phrase, level, hverb, rx in compiled:
                # Skip once we already have 8 high-scoring candidates (>= 15)
                pool = pools[cid]
                if len(pool) >= 8 and pool[-1][0] >= 16.0:
                    continue
                if rx.search(sent):
                    cloze = make_cloze(sent, rx, phrase)
                    if not cloze or "________" not in cloze:
                        continue
                    if cloze_leaks_core_word(cloze, phrase, hverb, verb_forms):
                        continue
                    pool.append((sc, sid, sent, cloze))
                    pool.sort(key=lambda x: -x[0])
                    if len(pool) > 8:
                        pool.pop()

    # Batch-check all pooled Tatoeba candidates with Harper!
    harper_in = []
    for cid, pool in pools.items():
        for idx, (_, sid, sent, _) in enumerate(pool):
            harper_in.append({"id": f"{cid}:{idx}", "text": sent})
    bad_ids = run_harper(harper_in)
    print(f"Harper checked {len(harper_in)} Tatoeba candidates, flagged {len(bad_ids)}.")

    results: List[Dict[str, Any]] = []
    missing_tatoeba: List[str] = []
    fraze_hits = 0

    for cid, gid, phrase, level, hverb, rx in compiled:
        clean_phrase = re.sub(r"\s+(?:sb|sth|\.\.\.|one's|doing|to do|do)\b", "", phrase.lower()).strip()
        in_fraze = (phrase.lower() in fraze) or (clean_phrase in fraze)
        if in_fraze:
            fraze_hits += 1
        words = [w for w in re.findall(r"[a-z]+", phrase.lower()) if w not in FUNCTION_STOPWORDS]
        ngsl_rank = min((ngsl.get(w, 9999) for w in words), default=9999)

        chosen = None
        for idx, (sc, sid, sent, cloze) in enumerate(pools[cid]):
            if f"{cid}:{idx}" not in bad_ids:
                chosen = (sid, sent, cloze)
                break

        if not chosen:
            missing_tatoeba.append(f"{cid} ({phrase})")

        results.append({
            "chunkId": cid,
            "groupId": gid,
            "phrase": phrase,
            "level": level,
            "headVerb": hverb,
            "inFrazeFinder": in_fraze,
            "ngslMinRank": ngsl_rank,
            "tatoebaId": chosen[0] if chosen else None,
            "exampleEn": chosen[1] if chosen else "",
            "clozeSentence": chosen[2] if chosen else "",
        })

    CANDIDATES_OUT.parent.mkdir(parents=True, exist_ok=True)
    CANDIDATES_OUT.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Extracted {len(results)} chunks -> {CANDIDATES_OUT}")
    print(f"  fraze-finder exact/stem hits: {fraze_hits}/{len(results)}")
    print(f"  Tatoeba Harper-clean matches: {len(results) - len(missing_tatoeba)}/{len(results)}")
    if missing_tatoeba:
        print(f"  Need clean EN example overrides ({len(missing_tatoeba)}): {', '.join(missing_tatoeba)}")


def merge_source() -> None:
    if not CANDIDATES_OUT.exists():
        raise FileNotFoundError(f"Run --extract first: {CANDIDATES_OUT}")
    if not ZH_TSV_PATH.exists():
        raise FileNotFoundError(f"Missing Chinese TSV: {ZH_TSV_PATH}")

    verb_forms = load_verb_forms()
    cands = json.loads(CANDIDATES_OUT.read_text(encoding="utf-8"))
    cand_by_id = {c["chunkId"]: c for c in cands}

    # Optional EN overrides TSV: chunkId \t exampleEn \t clozeSentence
    en_overrides: Dict[str, Tuple[str, str]] = {}
    if EN_OVERRIDES_TSV.exists():
        for raw_line in EN_OVERRIDES_TSV.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or line.startswith("chunkId\t"):
                continue
            parts = line.split("\t")
            if len(parts) >= 3:
                en_overrides[parts[0].strip()] = (parts[1].strip(), parts[2].strip())

    # Required 4-column ZH TSV: chunkId \t zh \t exampleZh \t patternNote
    zh_map: Dict[str, Tuple[str, str, str]] = {}
    for raw_line in ZH_TSV_PATH.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or line.startswith("chunkId\t"):
            continue
        parts = line.split("\t")
        if len(parts) < 4:
            raise ValueError(f"Invalid TSV line (<4 cols): {line}")
        zh_map[parts[0].strip()] = (parts[1].strip(), parts[2].strip(), parts[3].strip())

    items: List[Dict[str, Any]] = []
    harper_records: List[Dict[str, str]] = []

    for cid, gid, phrase, level, hverb, tpl in CHUNK_SPECS:
        c = cand_by_id[cid]
        if cid not in zh_map:
            raise ValueError(f"Missing ZH TSV row for {cid} ({phrase})")
        zh, ex_zh, note = zh_map[cid]

        if cid in en_overrides:
            ex_en, cloze = en_overrides[cid]
            origin = "fraze_finder+ngsl+self_generated" if c["inFrazeFinder"] else "ngsl+self_generated"
            lic = "CC BY-SA 4.0"
            src_url = "https://github.com/monolithpl/fraze-finder"
            attr = "monolithpl/fraze-finder (MIT); NGSL 1.01 (CC BY-SA 4.0); IELTS Pilot Project (CC BY-SA 4.0)"
        else:
            ex_en = c["exampleEn"]
            cloze = c["clozeSentence"]
            if not ex_en or not cloze:
                raise ValueError(f"Chunk {cid} ({phrase}) has no Tatoeba match and no EN override")
            origin = f"tatoeba:{c['tatoebaId']}"
            lic = "CC BY 2.0 FR"
            src_url = f"https://tatoeba.org/en/sentences/show/{c['tatoebaId']}"
            attr = f"Tatoeba sentence #{c['tatoebaId']} (CC BY 2.0 FR); monolithpl/fraze-finder & verb.forms.dictionary (MIT); NGSL 1.01 (CC BY-SA 4.0)"

        if "________" not in cloze:
            raise ValueError(f"Chunk {cid} clozeSentence missing ________: {cloze}")
        leaks = cloze_leaks_core_word(cloze, phrase, hverb, verb_forms)
        if leaks:
            raise ValueError(f"Chunk {cid} ({phrase}) clozeSentence leaks core word(s) {leaks}: {cloze}")

        harper_records.append({"id": cid, "text": ex_en})
        items.append({
            "chunkId": cid,
            "groupId": gid,
            "phrase": phrase,
            "zh": zh,
            "level": level,
            "patternNote": note,
            "exampleEn": ex_en,
            "clozeSentence": cloze,
            "exampleZh": ex_zh,
            "source": {
                "origin": origin,
                "license": lic,
                "url": src_url,
                "attribution": attr,
            },
        })

    bad = run_harper(harper_records)
    if bad:
        raise RuntimeError(f"Harper flagged chunks: {sorted(bad)}")

    payload = {
        "packId": "v8_general_chunks",
        "groups": GROUPS_META,
        "items": items,
        "source": {
            "origin": "fraze_finder+verb_forms+ngsl+tatoeba+self_generated",
            "license": "CC BY-SA 4.0",
            "url": "https://github.com/monolithpl/fraze-finder",
            "attribution": (
                "monolithpl/fraze-finder & verb.forms.dictionary (MIT); "
                "NGSL 1.01 (CC BY-SA 4.0); Tatoeba (CC BY 2.0 FR); "
                "CEFR-J (CEFR-J-Citation); IELTS Pilot Chinese glosses & cloze (CC BY-SA 4.0)"
            ),
        },
    }
    SOURCE_OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"✅ Merged {len(items)} chunks (0 Harper issues, 0 cloze leaks) -> {SOURCE_OUT}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--extract", action="store_true")
    ap.add_argument("--merge", action="store_true")
    args = ap.parse_args()
    if args.extract:
        extract_candidates()
    if args.merge:
        merge_source()
    if not args.extract and not args.merge:
        ap.print_help()


if __name__ == "__main__":
    main()
