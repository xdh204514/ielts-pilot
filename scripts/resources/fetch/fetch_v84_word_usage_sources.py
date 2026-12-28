#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Offline open-source fetcher for V8.4b `v8/word_usage_index.json` (0 LLM tokens).

Compliant upstream sources ONLY (all verified licenses):
  1. monolithpl/verb.forms.dictionary (MIT) -> verbs-all.json + LICENSE
  2. kbatsuren/MorphyNet (CC BY-SA 3.0) -> eng.derivational.v1.tsv + eng.inflectional.v1.tsv + LICENSE
  3. monolithpl/fraze-finder (MIT) -> repo collocation/phrase data + LICENSE
  4. openlanguageprofiles/olp-en-cefrj (CEFR-J-Citation) -> cefrj-grammar-profile-20180315.csv + README
  5. Kaikki.org / Wiktextract English Wiktionary (CC BY-SA 4.0) -> per-word JSONL + LICENSE notice

All raw downloads & upstream LICENSE copies are cached in `scripts/resources/fetch/cache/v84_usage/`
(gitignored) so CI remains 100% offline.
"""

from __future__ import annotations

import concurrent.futures
import json
import subprocess
import urllib.parse
from pathlib import Path
from typing import List, Tuple

ROOT = Path(__file__).resolve().parents[3]
CACHE_DIR = ROOT / "scripts" / "resources" / "fetch" / "cache" / "v84_usage"
KAIKKI_DIR = CACHE_DIR / "kaikki_words"
LOOKUP_DICT_PATH = ROOT / "web" / "public" / "packs" / "lookup_dict.json"

USER_AGENT = "IELTSPilot-OpenSourceFetcher/8.4.1"

# Curated ~300 high-frequency adult error-prone English words (valency, countability, irregulars,
# double-consonant / spelling traps, confusable pairs) — all filtered against lookup_dict.json.
TARGET_WORDS_SEED: List[str] = [
    # --- 1. Core valency / transitivity / verb-pattern & double-consonant traps ---
    "suggest", "recommend", "avoid", "admit", "consider", "deny", "enjoy", "finish",
    "imagine", "mind", "miss", "postpone", "practice", "quit", "risk", "delay",
    "afford", "agree", "attempt", "choose", "decide", "demand", "deserve", "expect",
    "fail", "hesitate", "hope", "intend", "manage", "offer", "plan", "pretend",
    "promise", "refuse", "seem", "tend", "threaten", "wish", "allow", "advise",
    "encourage", "enable", "force", "forbid", "invite", "order", "permit", "persuade",
    "remind", "require", "urge", "warn", "prevent", "stop", "keep", "make",
    "let", "help", "discuss", "marry", "approach", "enter", "reach", "mention",
    "explain", "describe", "introduce", "reply", "listen", "wait", "depend", "insist",
    "consist", "belong", "suffer", "succeed", "apologize", "complain", "concentrate", "focus",
    "participate", "contribute", "adapt", "adjust", "apply", "attach", "devote", "object",
    "react", "refer", "respond", "lead", "result", "occur", "happen", "appear",
    "disappear", "exist", "remain", "arise", "rise", "raise", "lie", "lay",
    "seat", "fall", "find", "found", "hang", "bear", "beat", "bite",
    "blow", "break", "bring", "build", "burn", "buy", "catch", "cost",
    "cut", "deal", "draw", "drink", "drive", "eat", "feed", "feel",
    "fight", "fly", "forget", "freeze", "give", "grow", "hear", "hide",
    "hit", "hold", "know", "leave", "lend", "borrow", "lose", "mean",
    "meet", "pay", "put", "read", "ride", "ring", "run", "say",
    "see", "seek", "sell", "send", "set", "shine", "shoot", "show",
    "shut", "sing", "sink", "sleep", "speak", "spend", "spread", "stand",
    "steal", "stick", "strike", "swear", "sweep", "swim", "take", "teach",
    "tear", "tell", "think", "throw", "understand", "wake", "wear", "win",
    "write", "charge", "lack", "suit", "fit", "match", "serve", "attend",
    "join", "contact", "affect", "influence", "increase", "decrease", "reduce", "improve",
    "develop", "provide", "supply", "equip", "replace", "compare", "connect", "combine",
    "separate", "divide", "share", "protect", "escape", "survive", "achieve", "acquire",
    "obtain", "gain", "earn", "prove", "confirm", "claim", "argue", "indicate",
    "demonstrate", "express", "reveal", "solve", "handle", "tackle", "address", "create",
    "produce", "promote", "support", "maintain", "preserve", "waste", "consume", "release",
    "damage", "destroy", "harm", "cure", "treat", "recover", "believe", "trust",
    "doubt", "suspect", "suppose", "assume", "predict", "estimate", "measure", "evaluate",
    "assess", "analyze", "examine", "investigate", "discover", "invent", "establish", "organize",
    "arrange", "prepare", "cancel", "extend", "expand", "limit", "restrict", "ban",
    "prohibit", "approve", "reject", "accept", "receive", "decline", "commit", "submit",
    "omit", "transfer", "prefer", "differ", "benefit", "visit", "travel", "control",
    "regret", "begin", "drop", "slip", "step", "wrap", "grab", "chat",
    "upset",
    # --- 2. Uncountable / countability / collective noun traps ---
    "equipment", "information", "advice", "furniture", "accommodation", "luggage", "baggage", "news",
    "knowledge", "evidence", "research", "progress", "homework", "weather", "traffic", "transport",
    "software", "data", "feedback", "access", "permission", "behavior", "health", "wealth",
    "energy", "pollution", "paper", "glass", "wood", "clothing", "bread", "money",
    "cash", "experience", "room", "space", "time", "noise", "hair", "fruit",
    "fish", "sheep", "species", "series", "police", "staff", "audience", "committee",
    "government", "environment", "education", "technology", "society", "economy", "confidence", "patience",
    "trouble", "difficulty", "stress", "pressure", "effort", "attention", "interest", "amount",
    "number", "percentage", "rate", "variety", "majority", "facility", "resource", "material",
    "expense", "salary", "wage", "profit", "debt", "opportunity", "chance", "advantage",
    "impact", "effect", "consequence", "purpose", "receipt", "recipe", "schedule", "media",
    "criterion", "phenomenon", "analysis", "crisis", "basis",
    # --- 3. Confusable adjectives / adverbs / conjunctions ---
    "necessary", "definite", "independent", "different", "important", "significant", "relevant", "available",
    "accessible", "responsible", "comfortable", "reasonable", "suitable", "appropriate", "sufficient", "efficient",
    "effective", "economic", "historic", "historical", "classic", "classical", "sensible", "sensitive",
    "considerate", "considerable", "continuous", "boring", "aware", "familiar", "similar", "capable",
    "likely", "worth", "anxious", "grateful", "hard", "hardly", "late", "near",
    "nearly", "close", "closely", "high", "highly", "especially", "although", "however",
    "therefore", "nevertheless", "otherwise", "instead", "despite", "besides", "except", "unless",
    "until", "while", "whereas", "whether", "because",
]


def curl_download(url: str, dest: Path, max_time: int = 45, extra_headers: List[str] | None = None) -> Tuple[bool, str]:
    if dest.exists() and dest.stat().st_size > 0:
        return True, f"cached ({dest.stat().st_size}B)"
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".tmp")
    cmd = [
        "curl",
        "-fsSL",
        "--compressed",
        "--connect-timeout",
        "15",
        "--max-time",
        str(max_time),
        "-A",
        USER_AGENT,
    ]
    for h in extra_headers or []:
        cmd.extend(["-H", h])
    cmd.extend(["-o", str(tmp), url])
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0 and tmp.exists() and tmp.stat().st_size > 0:
        tmp.replace(dest)
        return True, f"downloaded ({dest.stat().st_size}B)"
    if tmp.exists():
        tmp.unlink(missing_ok=True)
    err = (res.stderr or "").strip().splitlines()
    return False, err[-1] if err else f"exit {res.returncode}"


def download_first_ok(urls: List[str], dest: Path, max_time: int = 45, extra_headers: List[str] | None = None) -> Tuple[bool, str]:
    last_msg = ""
    for u in urls:
        ok, msg = curl_download(u, dest, max_time=max_time, extra_headers=extra_headers)
        if ok:
            return True, f"{msg} <- {u.split('/')[-1]}"
        last_msg = msg
    return False, last_msg


def fetch_kaikki_word(word: str) -> Tuple[str, bool, str]:
    w = word.lower().strip()
    dest = KAIKKI_DIR / f"{w}.jsonl"
    if dest.exists() and dest.stat().st_size > 0:
        return w, True, "cached"
    p1 = w[0]
    p2 = w[:2] if len(w) >= 2 else w
    url = f"https://kaikki.org/dictionary/English/meaning/{p1}/{p2}/{urllib.parse.quote(w)}.jsonl"
    ok, msg = curl_download(url, dest, max_time=45)
    return w, ok, msg


def main() -> None:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    KAIKKI_DIR.mkdir(parents=True, exist_ok=True)

    # 0. Save Kaikki / Wiktionary CC BY-SA 4.0 license notice
    kaikki_lic = CACHE_DIR / "kaikki-wiktionary-LICENSE.txt"
    kaikki_lic.write_text(
        "Kaikki.org / Wiktextract (tatuylonen/wiktextract) English Wiktionary data\n"
        "License: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)\n"
        "Source: https://kaikki.org/dictionary/English/ & https://en.wiktionary.org/\n"
        "Attribution: Wiktionary contributors via Kaikki.org / Wiktextract\n",
        encoding="utf-8",
    )

    print("=== 1. Downloading GitHub upstream datasets & LICENSE copies ===", flush=True)
    GH_RAW = ["Accept: application/vnd.github.raw"]
    tasks: List[Tuple[str, List[str], int, List[str]]] = [
        (
            "verb_forms_all.json",
            [
                "https://api.github.com/repos/monolithpl/verb.forms.dictionary/contents/json/verbs-all.json",
                "https://raw.githubusercontent.com/monolithpl/verb.forms.dictionary/master/json/verbs-all.json",
            ],
            30,
            GH_RAW,
        ),
        (
            "verb_forms-LICENSE",
            [
                "https://api.github.com/repos/monolithpl/verb.forms.dictionary/contents/LICENSE",
                "https://api.github.com/repos/monolithpl/verb.forms.dictionary/contents/README.md",
            ],
            15,
            GH_RAW,
        ),
        (
            "morphynet-LICENSE",
            [
                "https://api.github.com/repos/kbatsuren/MorphyNet/contents/LICENSE",
                "https://api.github.com/repos/kbatsuren/MorphyNet/contents/README.md",
            ],
            15,
            GH_RAW,
        ),
        (
            "morphynet_eng_contents.json",
            ["https://api.github.com/repos/kbatsuren/MorphyNet/contents/eng"],
            15,
            [],
        ),
        (
            "fraze_finder-LICENSE",
            [
                "https://api.github.com/repos/monolithpl/fraze-finder/contents/LICENSE",
            ],
            15,
            GH_RAW,
        ),
        (
            "fraze_expressions.js",
            [
                "https://api.github.com/repos/monolithpl/fraze-finder/contents/expressions.js",
            ],
            90,
            GH_RAW,
        ),
        (
            "fraze_efrt_unpack.js",
            [
                "https://api.github.com/repos/monolithpl/fraze-finder/contents/efrt-unpack.es5.js",
            ],
            20,
            GH_RAW,
        ),
        (
            "cefrj_grammar_profile.csv",
            [
                "https://api.github.com/repos/openlanguageprofiles/olp-en-cefrj/contents/cefrj-grammar-profile-20180315.csv",
            ],
            25,
            GH_RAW,
        ),
    ]
    for fname, urls, timeout_s, hdrs in tasks:
        ok, msg = download_first_ok(urls, CACHE_DIR / fname, max_time=timeout_s, extra_headers=hdrs)
        print(f"  {fname:34s} -> {ok} ({msg})", flush=True)

    # Download MorphyNet eng derivational file via api.github.com git blob (reliable vs raw.githubusercontent.com)
    mn_contents_path = CACHE_DIR / "morphynet_eng_contents.json"
    if mn_contents_path.exists():
        try:
            mn_items = json.loads(mn_contents_path.read_text(encoding="utf-8"))
            if isinstance(mn_items, list):
                print("  MorphyNet/eng files:", [(x.get("name"), x.get("size")) for x in mn_items], flush=True)
                for it in mn_items:
                    name = str(it.get("name") or "")
                    git_url = str(it.get("git_url") or "")
                    if "derivational" in name and git_url:
                        m_ok, m_msg = curl_download(
                            git_url,
                            CACHE_DIR / f"morphynet_{name}",
                            max_time=120,
                            extra_headers=GH_RAW,
                        )
                        print(f"    - {name}: {m_ok} ({m_msg})", flush=True)
        except Exception as e:
            print(f"  MorphyNet API parse warn: {e}", flush=True)

    # 2. Check fraze-finder tree & grab phrase data if any
    tree_path = CACHE_DIR / "fraze_finder_tree.json"
    ok, msg = curl_download(
        "https://api.github.com/repos/monolithpl/fraze-finder/git/trees/master?recursive=1",
        tree_path,
        max_time=20,
    )
    print(f"  {'fraze_finder_tree.json':34s} -> {ok} ({msg})", flush=True)
    if ok and tree_path.exists():
        tree = json.loads(tree_path.read_text(encoding="utf-8")).get("tree", [])
        data_files = [
            it["path"]
            for it in tree
            if it.get("type") == "blob"
            and any(it["path"].endswith(ext) for ext in (".json", ".txt", ".csv", ".tsv"))
            and int(it.get("size", 0)) < 15_000_000
        ]
        print(f"  fraze-finder data files: {data_files[:12]}", flush=True)
        for rel in data_files[:6]:
            safe = "fraze_" + rel.replace("/", "_")
            u = f"https://raw.githubusercontent.com/monolithpl/fraze-finder/master/{urllib.parse.quote(rel)}"
            f_ok, f_msg = curl_download(u, CACHE_DIR / safe, max_time=45)
            print(f"    - {rel}: {f_ok} ({f_msg})", flush=True)

    # 3. Filter target words against lookup_dict.json and fetch Kaikki.org JSONL
    lookup = json.loads(LOOKUP_DICT_PATH.read_text(encoding="utf-8"))
    entries = lookup.get("entries", {})
    seen = set()
    valid_words: List[str] = []
    for w in TARGET_WORDS_SEED:
        lw = w.lower().strip()
        if lw not in seen and lw in entries:
            seen.add(lw)
            valid_words.append(lw)

    print(f"=== 2. Fetching Kaikki.org JSONL for {len(valid_words)} target words ===", flush=True)
    ok_cnt = 0
    fail_words: List[Tuple[str, str]] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        futs = [pool.submit(fetch_kaikki_word, w) for w in valid_words]
        done = 0
        for fut in concurrent.futures.as_completed(futs):
            w, ok, msg = fut.result()
            done += 1
            if ok:
                ok_cnt += 1
            else:
                fail_words.append((w, msg))
            if done % 100 == 0 or done == len(valid_words):
                print(f"  progress: {done}/{len(valid_words)} (ok={ok_cnt}, fail={len(fail_words)})", flush=True)

    print(f"=== DONE: Kaikki {ok_cnt}/{len(valid_words)} cached ===", flush=True)
    if fail_words:
        print("  Sample failures:", fail_words[:10], flush=True)


if __name__ == "__main__":
    main()
