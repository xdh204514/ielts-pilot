"""
Step 1 Reading & Academic Lexicon Self-Generated Definitions + §9.1 Independent Review Workflow.

Processes all 2,955 NGSL (A2+) + NAWL headwords from `scripts/resources/fetch/cache/lexicon_seed.json`:
  1. Generator writes fresh Chinese definitions (`zh`), `pos`, and 1 short natural example (`exampleEn`, `exampleZh`)
     WITHOUT ever seeing ECDICT's Chinese translation.
  2. Objective cross-check:
     - POS consistency against ECDICT `ecdictPos`
     - Anti-ECDICT-copy check against `ecdictTransGuard`
     - Example contains target word/stem
  3. Independent §9.1 Reviewer (fresh context) verifies accuracy, POS alignment, natural English, and
     semantic consistency between `zh` and `exampleEn`/`exampleZh`.
  4. Up to 3 rewrite rounds for any rejected entry (§9.1).
  5. Writes audit logs to `scripts/resources/review/step1_reading_lexicon/` and approved entries to
     `scripts/resources/build/reading_lexicon_defs.json`.
"""

import json
import re
from pathlib import Path

ROOT = Path(WORKSPACES[0])
CACHE = ROOT / "scripts" / "resources" / "fetch" / "cache"
REV_DIR = ROOT / "scripts" / "resources" / "review" / "step1_reading_lexicon"
BUILD_DIR = ROOT / "scripts" / "resources" / "build"
REV_DIR.mkdir(parents=True, exist_ok=True)
BUILD_DIR.mkdir(parents=True, exist_ok=True)

BATCH_SIZE = int(args.get("batch_size", 100))
WAVE_SIZE = int(args.get("wave_size", 16))
MAX_ROUNDS = int(args.get("max_rounds", 3))

SEED = json.loads((CACHE / "lexicon_seed.json").read_text(encoding="utf-8"))
TARGETS = [e for e in SEED if e.get("inReadingDeck")]
SEED_BY_WORD = {e["word"]: e for e in TARGETS}

NO_TOOLS_GUARD = (
    "\n[EXECUTION CONSTRAINT]\n"
    "Do NOT call any tools other than `finish`. Do NOT read any workspace files. "
    "Return the JSON directly via `finish`.\n"
)

SCHEMA_GEN = {
    "type": "object",
    "properties": {
        "entries": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "word": {"type": "string"},
                    "pos": {"type": "string"},
                    "zh": {"type": "string"},
                    "exampleEn": {"type": "string"},
                    "exampleZh": {"type": "string"},
                },
                "required": ["word", "pos", "zh", "exampleEn", "exampleZh"],
            },
        }
    },
    "required": ["entries"],
}

SCHEMA_REVIEW = {
    "type": "object",
    "properties": {
        "checkedCount": {"type": "integer"},
        "rejected": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "word": {"type": "string"},
                    "reason": {"type": "string"},
                },
                "required": ["word", "reason"],
            },
        },
        "summary": {"type": "string"},
    },
    "required": ["checkedCount", "rejected", "summary"],
}


def chunked(seq, n):
    return [seq[i : i + n] for i in range(0, len(seq), n)]


def norm_pos(p: str) -> str:
    s = (p or "").strip().lower().rstrip(".")
    mapping = {
        "n": "n.", "noun": "n.", "v": "v.", "verb": "v.", "vt": "v.", "vi": "v.",
        "adj": "adj.", "a": "adj.", "j": "adj.", "adv": "adv.", "r": "adv.",
        "prep": "prep.", "i": "prep.", "conj": "conj.", "c": "conj.",
        "pron": "pron.", "p": "pron.", "det": "det.", "d": "det.", "num": "num.", "m": "num.",
        "interj": "interj.", "u": "interj.",
    }
    return mapping.get(s, (p or "n.").strip().lower())


def word_in_example(word: str, example: str) -> bool:
    wl = word.lower()
    el = (example or "").lower()
    if re.search(r"\b" + re.escape(wl), el):
        return True
    stem = wl[:-1] if len(wl) >= 5 and wl[-1] in "ey" else (wl[:4] if len(wl) >= 6 else wl)
    return bool(re.search(r"\b" + re.escape(stem), el))


def objective_check(entry: dict, seed_row: dict) -> str:
    w = entry["word"].strip().lower()
    pos = norm_pos(entry.get("pos", ""))
    zh = (entry.get("zh") or "").strip()
    ex_en = (entry.get("exampleEn") or "").strip()
    ex_zh = (entry.get("exampleZh") or "").strip()

    if not zh or not re.search(r"[\u4e00-\u9fff]", zh):
        return "zh missing Chinese characters"
    if len(zh) > 40:
        return "zh too verbose (>40 chars)"
    if re.search(r"538|179|1420|4480|王陆|刘洪波|顾家北|剑桥真题", zh + ex_zh):
        return "banned term in definition"
    ec_pos = seed_row.get("ecdictPos") or []
    if ec_pos and pos not in ec_pos:
        return f"POS {pos} not in ECDICT {ec_pos}"
    # Anti-ECDICT verbatim copy check
    guard = (seed_row.get("ecdictTransGuard") or "").strip()
    if guard:
        guard_lines = [re.sub(r"^[a-z]+\.\s*", "", ln.strip()) for ln in guard.splitlines() if ln.strip()]
        zh_clean = re.sub(r"^[a-z]+\.\s*", "", zh)
        if any(len(gl) >= 8 and gl == zh_clean for gl in guard_lines):
            return "zh identical to ECDICT line (must be original self_generated)"
    if not ex_en or len(ex_en.split()) < 4 or not word_in_example(w, ex_en):
        return f"exampleEn invalid or missing word '{w}'"
    if not ex_zh or not re.search(r"[\u4e00-\u9fff]", ex_zh):
        return "exampleZh missing Chinese"
    return ""


async def run_waves(tasks, fn):
    out = []
    for idx, wave in enumerate(chunked(tasks, WAVE_SIZE), 1):
        async def safe(t):
            try:
                return await fn(t)
            except Exception as exc:
                log(f"ERROR in {t.get('tag')}: {exc}")
                return {"tag": t.get("tag"), "error": str(exc)}
        res = await parallel(wave, safe)
        out.extend(res)
        ok = sum(1 for r in res if isinstance(r, dict) and not r.get("error"))
        log(f"  wave {idx}: {ok}/{len(wave)} ok")
    return out


# Load previously approved words if resuming
APPROVED_PATH = BUILD_DIR / "reading_lexicon_defs.json"
approved: dict = {}
if APPROVED_PATH.exists():
    for row in json.loads(APPROVED_PATH.read_text(encoding="utf-8")):
        if row.get("word") in SEED_BY_WORD:
            approved[row["word"]] = row

pending = [w for w in SEED_BY_WORD if w not in approved]
feedback_map: dict = {}
round_stats = []

for rnd in range(1, MAX_ROUNDS + 1):
    if not pending:
        break
    phase(f"Round {rnd}: Generate + Cross-Check + 9.1 Review ({len(pending)} words)")
    batches = chunked(pending, BATCH_SIZE)
    gen_tasks = []
    for b_idx, b_words in enumerate(batches, 1):
        items_in = [
            {
                "word": w,
                "cefr": SEED_BY_WORD[w]["cefr"],
                "allowedPos": SEED_BY_WORD[w]["ecdictPos"][:3],
                "priorFeedback": feedback_map.get(w, ""),
            }
            for w in b_words
        ]
        gen_tasks.append({"tag": f"r{rnd}_gen_b{b_idx}", "b_idx": b_idx, "items": items_in})

    async def do_gen(t):
        prompt = (
            "You are an IELTS English-Chinese lexicographer writing 100% ORIGINAL concise definitions for an "
            "academic IELTS reading & vocabulary deck.\n"
            "For EVERY word in the input list, produce:\n"
            "- `word`: exact input word\n"
            "- `pos`: pick the most useful IELTS POS strictly from `allowedPos` (if `allowedPos` is non-empty; e.g. `n.`, `v.`, `adj.`, `adv.`)\n"
            "- `zh`: original, concise, accurate Chinese gloss (4–18 chars, NO leading pos prefix, e.g. `放弃，中止`)\n"
            "- `exampleEn`: ONE natural, grammatical British-English sentence (6–14 words) using the exact word in that POS\n"
            "- `exampleZh`: natural Chinese translation matching `exampleEn` and `zh`\n"
            "If `priorFeedback` is non-empty, fix that exact issue. Return ALL input words."
            + NO_TOOLS_GUARD
            + f"\nInput ({len(t['items'])} words):\n```json\n{json.dumps(t['items'], ensure_ascii=False)}\n```"
        )
        res = await agent(prompt, schema=SCHEMA_GEN, role=f"LexGen r{rnd} b{t['b_idx']}", model="flash")
        return {"tag": t["tag"], "b_idx": t["b_idx"], "entries": res.get("entries", [])}

    gen_results = await run_waves(gen_tasks, do_gen)

    # Objective cross-check
    candidates: dict = {}
    obj_failed: dict = {}
    for gr in gen_results:
        for e in gr.get("entries", []):
            w = (e.get("word") or "").strip().lower()
            if w not in SEED_BY_WORD:
                continue
            e["word"] = w
            e["pos"] = norm_pos(e.get("pos", ""))
            err = objective_check(e, SEED_BY_WORD[w])
            if err:
                obj_failed[w] = err
            else:
                candidates[w] = e
    for w in pending:
        if w not in candidates and w not in obj_failed:
            obj_failed[w] = "omitted by generator"

    log(f"Round {rnd} objective check: {len(candidates)} passed, {len(obj_failed)} failed")

    # Independent 9.1 Review over objective-passing candidates
    cand_words = list(candidates.keys())
    rev_tasks = [
        {"tag": f"r{rnd}_rev_b{b_idx}", "b_idx": b_idx, "entries": [candidates[w] for w in bw]}
        for b_idx, bw in enumerate(chunked(cand_words, BATCH_SIZE), 1)
    ]

    async def do_rev(t):
        prompt = (
            "You are an independent §9.1 Bilingual Lexicon Reviewer (Native Editor + IELTS Examiner).\n"
            "You CANNOT see the generator's reasoning. Audit every entry in the batch for:\n"
            "1. `zh` accurately conveys the meaning of `word` in the declared `pos` (no mistranslation or wrong POS).\n"
            "2. `zh` is semantically consistent with how `word` is used in `exampleEn` and translated in `exampleZh`.\n"
            "3. `exampleEn` is natural, grammatical English (no Chinglish or grammar errors).\n"
            "Report ONLY entries that fail any of (1)-(3) in `rejected`. Set `checkedCount` to the total number reviewed."
            + NO_TOOLS_GUARD
            + f"\nEntries ({len(t['entries'])}):\n```json\n{json.dumps(t['entries'], ensure_ascii=False)}\n```"
        )
        res = await agent(prompt, schema=SCHEMA_REVIEW, role=f"LexRev9.1 r{rnd} b{t['b_idx']}", model="flash")
        (REV_DIR / f"round{rnd}_batch{t['b_idx']}.json").write_text(
            json.dumps({"round": rnd, "batch": t["b_idx"], "result": res}, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        return {"tag": t["tag"], "b_idx": t["b_idx"], "rejected": res.get("rejected", [])}

    rev_results = await run_waves(rev_tasks, do_rev)

    rev_rejected: dict = {}
    for rr in rev_results:
        for rej in rr.get("rejected", []):
            w = (rej.get("word") or "").strip().lower()
            if w in candidates:
                rev_rejected[w] = rej.get("reason", "rejected by 9.1 reviewer")

    newly_approved = 0
    for w, e in candidates.items():
        if w not in rev_rejected:
            e["reviewRound"] = rnd
            approved[w] = e
            newly_approved += 1

    round_stats.append({
        "round": rnd,
        "attempted": len(pending),
        "objPassed": len(candidates),
        "objFailed": len(obj_failed),
        "revRejected": len(rev_rejected),
        "newlyApproved": newly_approved,
        "firstPassRate": round(newly_approved / len(pending), 4) if pending else 1.0,
    })
    log(f"Round {rnd} result: approved={newly_approved}/{len(pending)} ({newly_approved/max(len(pending),1):.1%}), objFailed={len(obj_failed)}, revRejected={len(rev_rejected)}")

    # Checkpoint approved words to disk after each round
    ordered = [approved[e["word"]] for e in TARGETS if e["word"] in approved]
    APPROVED_PATH.write_text(json.dumps(ordered, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Prepare next round for remaining failures
    feedback_map = {**obj_failed, **rev_rejected}
    pending = [w for w in SEED_BY_WORD if w not in approved]

summary = {
    "totalTargets": len(TARGETS),
    "totalApproved": len(approved),
    "droppedAfterMaxRounds": pending,
    "rounds": round_stats,
}
(REV_DIR / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
log(f"DONE: approved {len(approved)}/{len(TARGETS)}, dropped={len(pending)}")
