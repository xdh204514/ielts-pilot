"""
V7.7 F-B Automated Writing Model Essays & Dictogloss §9 Quality Workflow.

Zero-human-intervention pipeline enforcing `docs/v7/open_resources_integration_handoff.md` §9,
`scripts/resources/quality/config.json`, and `docs/v7/v77_new_features.md` F-B (B1):
  1. Persistent per-prompt Author agent (all 14 prompts run in parallel) authors 4 Band 7.5
     model paragraphs matching `scaffold[0..3]` with inline markers `{{answer|kind|zh}}`.
  2. §9.3 Deterministic Objective Gate + Automattic Harper (`harper_check.mjs`, British English):
     - Exact marker parsing -> `text` + `{start, end, answer, kind, zh}` (`text[start:end] == answer`)
     - 8..12 blanks per paragraph (>=2 cohesion, >=2 collocation), zero banned tokens
     - Harper MUST have 0 issues (up to 2 quick in-place Author lint-repair turns before review)
  3. §9.1 Three Independent Fresh-Context Reviewers (`parallel`, fresh single-use agents):
     - `IELTS Writing Examiner`
     - `Native English Editor`
     - `A2/B1 Learner Reviewer`
     Pass rule matches `scripts/resources/quality/config.json`: `passed == True`, zero `vetoReasons`,
     and every dimension score >= 3.
  4. §9.2 Blind Student Simulation (`fresh context`, `model="flash"` per `config.json`):
     - NEVER sees unmasked English or answers; solves every blank from prompt + chart + `zhSummary`
       + masked text (`w______ (1)`) and checks for same-initial/same-length competing alternatives.
  5. Up to 3 full review rounds per prompt (`max_rewrite_rounds = 3`). Failed prompts receive
     surgical feedback on the persistent Author agent; any prompt still failing after Round 3
     is SKIPPED without lowering thresholds (`v77_new_features.md` §执行与汇报 #3).
  6. §9.7 Independent 10% Final Audit:
     - Samples >=10% of approved paragraphs (`max(6, ceil(0.1 * total))`) and re-verifies with
       brand-new Examiner + Native Editor + Blind Student Simulator agents.
"""

import json
import math
import random
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(WORKSPACES[0])
STARTER_PACK_PATH = ROOT / "web" / "public" / "packs" / "starter_public.json"
HARPER_SCRIPT = ROOT / "scripts" / "resources" / "quality" / "harper_check.mjs"
NODE_BIN = "/tmp/node22/bin/node" if Path("/tmp/node22/bin/node").exists() else "node"

REV_DIR = ROOT / "scripts" / "resources" / "review" / "v77_writing_dictogloss"
if REV_DIR.exists():
    shutil.rmtree(REV_DIR)
DIR_9_1 = REV_DIR / "9_1"
DIR_9_2 = REV_DIR / "9_2"
DIR_9_3 = REV_DIR / "9_3"
DIR_9_7 = REV_DIR / "9_7_audit"
BUILD_OUT = ROOT / "scripts" / "resources" / "build" / "writing_model_paragraphs.json"

for d in (DIR_9_1, DIR_9_2, DIR_9_3, DIR_9_7, BUILD_OUT.parent):
    d.mkdir(parents=True, exist_ok=True)

MAX_REVIEW_ROUNDS = 3
MAX_LINT_REPAIRS = 2
MIN_DIM_SCORE = 3  # Official threshold from scripts/resources/quality/config.json
BANNED_TOKENS = ["538", "179", "1420", "1,420", "4480", "4,480", "王陆", "刘洪波", "顾家北", "剑桥真题"]

NO_TOOLS_GUARD = (
    "\n[EXECUTION CONSTRAINT]\n"
    "Do NOT call any file/shell/search tools. Do NOT read any workspace files. "
    "Work ONLY from this prompt and call `finish` directly with the required JSON.\n"
)

STARTER_DATA = json.loads(STARTER_PACK_PATH.read_text(encoding="utf-8"))
WRITING_ITEMS = STARTER_DATA["writing"]


def count_words(text):
    return len(re.findall(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*", text or ""))


def format_blank_hint(answer):
    words = [w for w in answer.strip().split() if w]
    masked_words = []
    for w in words:
        seen_first = False
        out = []
        for ch in w:
            if ch.isalnum():
                if not seen_first:
                    out.append(ch.lower())
                    seen_first = True
                else:
                    out.append("_")
            else:
                out.append(ch)
        masked_words.append("".join(out))
    return f"{' '.join(masked_words)} ({len(words)})"


def normalize_blank_answer(s):
    return re.sub(r"\s+", " ", (s or "").strip().lower()).strip(".,;:!?\"'")


MARKER_RE = re.compile(r"\{\{([^{}|]+)\|([^{}|]+)\|([^{}]+)\}\}")


def parse_marked_paragraph(para_id, role, zh_summary, marked_text):
    clean_parts = []
    blanks = []
    last_idx = 0
    cursor = 0

    for m in MARKER_RE.finditer(marked_text):
        before = marked_text[last_idx : m.start()]
        clean_parts.append(before)
        cursor += len(before)

        ans = m.group(1).strip()
        kind = m.group(2).strip().lower()
        zh = m.group(3).strip()

        start = cursor
        clean_parts.append(ans)
        cursor += len(ans)
        end = cursor

        blanks.append(
            {
                "start": start,
                "end": end,
                "answer": ans,
                "kind": kind,
                "zh": zh,
            }
        )
        last_idx = m.end()

    clean_parts.append(marked_text[last_idx:])
    raw_joined = "".join(clean_parts)
    lead_trim = len(raw_joined) - len(raw_joined.lstrip())
    clean_text = raw_joined.strip()

    if lead_trim > 0:
        for b in blanks:
            b["start"] -= lead_trim
            b["end"] -= lead_trim

    return {
        "paraId": para_id,
        "role": role,
        "zhSummary": zh_summary.strip(),
        "text": clean_text,
        "blanks": blanks,
    }


def mask_paragraph_for_simulation(para):
    text = para["text"]
    out = []
    last = 0
    for idx, b in enumerate(para["blanks"], start=1):
        out.append(text[last : b["start"]])
        out.append(f"[#{idx}: {format_blank_hint(b['answer'])}]")
        last = b["end"]
    out.append(text[last:])
    return "".join(out)


def run_harper_check(paragraphs):
    payload = [{"id": p["paraId"], "text": p["text"]} for p in paragraphs]
    proc = subprocess.run(
        [NODE_BIN, str(HARPER_SCRIPT)],
        input=json.dumps(payload),
        text=True,
        capture_output=True,
        check=True,
    )
    return json.loads(proc.stdout)


def extract_visual_summary(item):
    vk = item.get("visualKind", "none")
    vd = item.get("visualData", "") or ""
    if vk == "markdownTable":
        return vd
    if vk == "svg":
        labels = [t.strip() for t in re.findall(r">([^<>]+)<", vd) if t.strip()]
        return "SVG Chart Labels: " + " | ".join(labels)
    return "(No chart/table — Task 2 essay prompt)"


def run_objective_gate(item, raw_paragraphs):
    errors = []
    expected_roles = (
        ["intro", "overview", "body1", "body2"]
        if item["taskType"] == "task1"
        else ["intro", "body1", "body2", "conclusion"]
    )
    if len(raw_paragraphs) != 4:
        return False, [f"Expected 4 paragraphs matching scaffold, got {len(raw_paragraphs)}"], [], {}

    parsed_list = []
    allowed_kinds = {"cohesion", "collocation", "data"}

    for idx, rp in enumerate(raw_paragraphs):
        role = rp.get("role", "").strip()
        if role != expected_roles[idx]:
            errors.append(f"Paragraph {idx+1} role must be '{expected_roles[idx]}', got '{role}'")
        marked = rp.get("markedText", "")
        if "{{" not in marked or "}}" not in marked:
            errors.append(f"Paragraph {idx+1} ({role}) has no {{{{answer|kind|zh}}}} markers")
            continue

        para_id = f"{item['itemId']}#p{idx+1}"
        parsed = parse_marked_paragraph(para_id, expected_roles[idx], rp.get("zhSummary", ""), marked)

        if "{{" in parsed["text"] or "}}" in parsed["text"] or "|" in parsed["text"]:
            errors.append(f"{para_id}: malformed marker residue found in clean text")

        wc = count_words(parsed["text"])
        is_body = expected_roles[idx] in ("body1", "body2")
        min_wc = 120 if is_body else 50
        max_wc = 178
        if wc < min_wc or wc > max_wc:
            errors.append(f"{para_id} ({role}): word count {wc} outside required [{min_wc}, {max_wc}]")

        if len(parsed["zhSummary"]) < 20:
            errors.append(f"{para_id}: zhSummary too short (<20 chars)")
        if re.search(r"[A-Za-z]{4,}", parsed["zhSummary"]):
            errors.append(
                f"{para_id}: zhSummary must be pure Chinese (remove English words from zhSummary)"
            )

        b_count = len(parsed["blanks"])
        if b_count < 8 or b_count > 12:
            errors.append(f"{para_id} ({role}): blank count {b_count} outside [8, 12]")

        cohesion_cnt = 0
        colloc_cnt = 0
        for b_i, b in enumerate(parsed["blanks"], start=1):
            if b["kind"] not in allowed_kinds:
                errors.append(f"{para_id} blank #{b_i}: invalid kind '{b['kind']}'")
            if item["taskType"] == "task2" and b["kind"] == "data":
                errors.append(f"{para_id} blank #{b_i}: Task 2 should use 'cohesion' or 'collocation', not 'data'")
            if b["kind"] == "cohesion":
                cohesion_cnt += 1
            elif b["kind"] == "collocation":
                colloc_cnt += 1
            if parsed["text"][b["start"] : b["end"]] != b["answer"]:
                errors.append(f"{para_id} blank #{b_i}: slice mismatch")
            ans_wc = len(b["answer"].split())
            if ans_wc < 1 or ans_wc > 5:
                errors.append(f"{para_id} blank #{b_i} ('{b['answer']}'): keep blanks 1~5 words (got {ans_wc})")
            if re.fullmatch(r"[\d.,%]+", b["answer"]):
                errors.append(
                    f"{para_id} blank #{b_i} ('{b['answer']}'): blank lexical data phrases instead of bare digits"
                )
            if not b.get("zh"):
                errors.append(f"{para_id} blank #{b_i} ('{b['answer']}'): missing Chinese gloss 'zh'")

        if cohesion_cnt < 2:
            errors.append(f"{para_id}: needs at least 2 'cohesion' blanks (got {cohesion_cnt})")
        if colloc_cnt < 2:
            errors.append(f"{para_id}: needs at least 2 'collocation' blanks (got {colloc_cnt})")

        for tok in BANNED_TOKENS:
            if tok in parsed["text"] or tok in parsed["zhSummary"]:
                errors.append(f"{para_id}: contains banned token '{tok}'")

        parsed_list.append(parsed)

    harper_report = run_harper_check(parsed_list) if parsed_list else {"totalIssues": 0, "issues": []}
    if harper_report.get("totalIssues", 0) > 0:
        for iss in harper_report["issues"]:
            sug = ", ".join(iss.get("suggestions", []))
            errors.append(
                f"Harper error in {iss['id']}: '{iss['problemText']}' -> {iss['message']} (suggestions: {sug})"
            )

    return len(errors) == 0, errors, parsed_list, harper_report


SCHEMA_GENERATOR = {
    "type": "object",
    "properties": {
        "paragraphs": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "role": {"type": "string"},
                    "zhSummary": {"type": "string"},
                    "markedText": {"type": "string"},
                },
                "required": ["role", "zhSummary", "markedText"],
            },
        }
    },
    "required": ["paragraphs"],
}

SCHEMA_REVIEWER = {
    "type": "object",
    "properties": {
        "passed": {"type": "boolean"},
        "scores": {
            "type": "object",
            "properties": {
                "dim1": {"type": "integer"},
                "dim2": {"type": "integer"},
                "dim3": {"type": "integer"},
            },
            "required": ["dim1", "dim2", "dim3"],
        },
        "vetoReasons": {"type": "array", "items": {"type": "string"}},
        "improvementNotes": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["passed", "scores", "vetoReasons", "improvementNotes"],
}

SCHEMA_SIMULATOR = {
    "type": "object",
    "properties": {
        "paragraphs": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "paraId": {"type": "string"},
                    "answers": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "blankNum": {"type": "integer"},
                                "guess": {"type": "string"},
                                "hasCompetingAlternative": {"type": "boolean"},
                                "competingAlternative": {"type": "string"},
                            },
                            "required": ["blankNum", "guess", "hasCompetingAlternative", "competingAlternative"],
                        },
                    },
                },
                "required": ["paraId", "answers"],
            },
        }
    },
    "required": ["paragraphs"],
}


def build_initial_author_prompt(item):
    roles = (
        ["intro", "overview", "body1", "body2"]
        if item["taskType"] == "task1"
        else ["intro", "body1", "body2", "conclusion"]
    )
    visual_info = extract_visual_summary(item)
    collocs_str = "\n".join(f"  - {c['phrase']} ({c['zh']})" for c in item["collocations"])
    scaffold_str = "\n".join(f"  {i+1}. [{roles[i]}] {s}" for i, s in enumerate(item["scaffold"]))

    return f"""You are a British-English IELTS Band 8.0 Academic Writing Author creating Dictogloss (范文复原) training paragraphs.
{NO_TOOLS_GUARD}
[PROMPT METADATA]
- Item ID: {item['itemId']}
- Task Type: {item['taskType'].upper()}
- Title: {item['title']}
- Prompt: {item['prompt']}
- Chart / Data Source:
{visual_info}
- Examiner TR/TA Guard: {item['trTrapAlert']}
- 4-Paragraph Scaffold:
{scaffold_str}
- Suggested Collocation Concepts (adapt them into 100% IDIOMATIC British English — NEVER anthropomorphise statistics like "patronage witnessed" or "reliance experienced a trajectory"; say "rail usage rose sharply" / "car travel followed a steady downward trajectory" / "the region saw a threefold rise"):
{collocs_str}

[STRICT AUTHORING RULES — READ EVERY ITEM TO PASS ON ROUND 1]
1. Write EXACTLY 4 paragraphs in order with `role` = {json.dumps(roles)}.
2. Word counts (clean English words):
   - `intro`, `overview`, `conclusion`: **55 to 95 words** (concise, natural IELTS length — NO axis meta-commentary padding!).
   - `body1`, `body2`: **125 to 160 words** (4–6 cohesive sentences, each sentence **<= 34 words**!).
3. Strict British Academic Prose + Automattic Harper Zero-Error Rules:
   - Keep EVERY single sentence **<= 35 words** (Harper flags sentences >= 40 words).
   - Always use the **Oxford comma** in lists (`A, B, and C`).
   - Use British spelling consistently (`summarise`, `sterilisation`, `favour`, `programme`, `urbanisation`, `marginalisation`, `polarisation`, `labour`, `centre`, `travelled`, `channelled`, `downwards`).
   - Avoid known Harper false-positive triggers: write `time frame` (not `timeframe`), `homeworking` (not `home working`), `newsfeeds` (not `news feeds`), `all the` (not `all of the`), `Türkiye` or `Turkish households` (not `Turkey`), `the harbour` (instead of repeating `Portside` — Harper flags `Portside`!), `earmark` or `ring-fence` (not `hypothecate`), `vicious circle` (not `vicious cycle`), `modest` (not `more modest`), `culminating in` (not `culminating at`).
   - For Task 1: **ZERO subjective cause speculation**! Verify every figure, ratio, and verb tense consistently (past simple for past years like 2000–2020 or 2023/2024; present simple passive for process diagrams; past vs present perfect for 1995 vs today maps).
4. Inline Blank Markers (`{{{{answer|kind|zh}}}}`):
   - Embed **8 to 10 blanks** evenly distributed across the sentences of EACH paragraph (never pack 5 blanks into sentence 1 and 0 into sentence 2!).
   - Allowed `kind`: `cohesion` (>=2 per paragraph), `collocation` (>=3 per paragraph), `data` (Task 1 only; never blank bare digits like `68%`).
   - Keep each blank **1 to 4 words** (`1 <= words <= 4`). Never blank a phrase that already appears verbatim unblanked elsewhere in the same paragraph!
   - Accurate pedagogical glosses: gloss post-comma `whereas` as `而` (NOT `然而`, to prevent comma splices).
5. **100% BLIND-SOLVABLE UNIQUE BLANKS**:
   - A blind student simulator sees ONLY prompt + chart + pure-Chinese `zhSummary` + masked text (`w______ (1)`, `b_ c_______ (2)`).
   - `zhSummary` MUST be pure Chinese (NO English letters!), 55–110 Chinese characters, faithfully reflecting ALL key ideas, comparisons, and transitions in the paragraph.
   - Avoid blanks that have an obvious same-initial, exact-same-letter-count synonym in that slot (e.g., avoid `distinct` [8] vs `discrete` [8], `different` [9] vs `disparate` [9], `sequential` [10] vs `successive` [10], `relying on` vs `reliant on`, `overtake` [8] vs `outstrip` [8], `supplanted` [10] vs `superseded` [10], `roof gutters` vs `rain gutters`, `exceeded` [8] vs `eclipsed` [8]). Choose unambiguous connectors (`Overall`, `However`, `whereas`, `By contrast`, `As a result`, `Consequently`, `Furthermore`, `For instance`, `In addition`, `In conclusion`, `On the other hand`, `respectively`) and unmistakable collocations!
"""


def build_examiner_prompt(item, paragraphs):
    visual_info = extract_visual_summary(item)
    essay_dump = json.dumps(
        [
            {
                "paraId": p["paraId"],
                "role": p["role"],
                "wordCount": count_words(p["text"]),
                "text": p["text"],
                "blanks": [{"answer": b["answer"], "kind": b["kind"]} for b in p["blanks"]],
            }
            for p in paragraphs
        ],
        ensure_ascii=False,
        indent=2,
    )
    return f"""You are an independent §9.1 IELTS Senior Writing Examiner reviewing a 4-paragraph Band 7+ Dictogloss model essay.
{NO_TOOLS_GUARD}
[TASK]
- Task Type: {item['taskType'].upper()}
- Prompt: {item['prompt']}
- Visual Data: {visual_info}
- Required TR/TA Trap Guard: {item['trTrapAlert']}

[CANDIDATE MODEL PARAGRAPHS]
{essay_dump}

[SCORING RUBRIC (1-5 per dimension; passes if zero hard vetoes AND all dims >= 3)]
- dim1 (Task Achievement / Task Response): Addresses prompt & `trTrapAlert` at Band 7.0+ level. Accurate chart figures.
- dim2 (Coherence & Cohesion): Clear paragraphing and natural academic cohesion.
- dim3 (Lexical Resource & Blank Value): Band 7+ academic vocabulary; blanks target cohesion, collocations, and (Task 1) data expressions.

[HARD VETOES ONLY — set `passed: false` ONLY for genuine exam errors, not minor stylistic preferences]
1. Task 1 includes external/subjective cause speculation not supported by the visual data.
2. Factual error contradicting the chart/table/diagram figures or stages.
3. Task 2 ignores the core prompt requirement in `trTrapAlert`.
4. Essay quality is below IELTS Band 7.0.
"""


def build_native_editor_prompt(item, paragraphs):
    essay_dump = json.dumps(
        [{"paraId": p["paraId"], "role": p["role"], "text": p["text"]} for p in paragraphs],
        ensure_ascii=False,
        indent=2,
    )
    return f"""You are an independent §9.1 British Academic English Native Editor reviewing 4 IELTS model paragraphs.
{NO_TOOLS_GUARD}
[CANDIDATE PARAGRAPHS]
{essay_dump}

[SCORING RUBRIC (1-5 per dimension; passes if zero hard vetoes AND all dims >= 3)]
- dim1 (Idiomatic Naturalness): Natural, idiomatic British academic prose without Chinglish or awkward anthropomorphism.
- dim2 (Collocational Precision): Natural verb-noun, adjective-noun, and prepositional collocations.
- dim3 (Grammar & Punctuation Accuracy): Clean grammar, subject-verb agreement, tense consistency, and punctuation.

[HARD VETOES ONLY — set `passed: false` ONLY for actual language/grammar/collocation errors]
1. Genuine grammatical error, tense inconsistency, wrong preposition (`culminating at`), or unidiomatic collocation (`experience a trajectory`, `patronage witnessed`).
2. Mixed American/British spelling inconsistencies.
Put minor optional stylistic polish suggestions in `improvementNotes` without vetoing if the English is already natural Band 7.5–8.0 British academic prose.
"""


def build_learner_reviewer_prompt(item, paragraphs):
    dump = json.dumps(
        [
            {
                "paraId": p["paraId"],
                "role": p["role"],
                "zhSummary": p["zhSummary"],
                "text": p["text"],
                "blanks": [{"answer": b["answer"], "kind": b["kind"], "zh": b["zh"]} for b in p["blanks"]],
            }
            for p in paragraphs
        ],
        ensure_ascii=False,
        indent=2,
    )
    return f"""You are an independent §9.1 B1/B2 Chinese IELTS Learner Reviewer checking a Dictogloss model essay.
{NO_TOOLS_GUARD}
[PROMPT]
{item['title']} — {item['prompt']}

[PARAGRAPHS & CHINESE SCAFFOLDS]
{dump}

[SCORING RUBRIC (1-5 per dimension; passes if zero hard vetoes AND all dims >= 3)]
- dim1 (Chinese Summary Clarity): `zhSummary` accurately guides a B1/B2 learner through the paragraph's main points and transitions.
- dim2 (Blank Gloss Accuracy): Each blank's `zh` matches its contextual meaning (e.g., `whereas` glossed as `而`, not `然而`).
- dim3 (Learnability & Blank Balance): Clear Band 7+ English, balanced blank spacing without answer leakage inside the same paragraph.

[HARD VETOES ONLY — set `passed: false` ONLY if a real defect exists]
1. `zhSummary` contradicts the English paragraph or omits a core proposition needed to reconstruct the paragraph.
2. Any blank's `zh` is mistranslated in context, or a blanked phrase is leaked verbatim elsewhere in the same paragraph.
"""


def build_student_simulator_prompt(item, paragraphs):
    visual_info = extract_visual_summary(item)
    masked_payload = [
        {
            "paraId": p["paraId"],
            "role": p["role"],
            "zhSummary": p["zhSummary"],
            "maskedText": mask_paragraph_for_simulation(p),
            "blankCount": len(p["blanks"]),
        }
        for p in paragraphs
    ]
    return f"""You are an independent §9.2 Blind Student Simulator & Ambiguity Tester for an IELTS Dictogloss exercise.
{NO_TOOLS_GUARD}
Reconstruct EVERY blank `[#k: hint (wordCount)]` using ONLY:
1. The prompt & chart/table below,
2. The paragraph's Chinese summary (`zhSummary`),
3. Surrounding English context + exact structural hint (each word's first letter + one `_` per remaining letter + `(wordCount)`).

[WRITING PROMPT & DATA]
- Task Type: {item['taskType'].upper()}
- Prompt: {item['prompt']}
- Chart / Data:
{visual_info}

[MASKED PARAGRAPHS]
{json.dumps(masked_payload, ensure_ascii=False, indent=2)}

[FOR EVERY BLANK #1..#blankCount]
1. `guess`: Your single best English answer matching the exact initials, character-length underscores, word count, grammar, and `zhSummary`.
2. `hasCompetingAlternative`: Set `true` + write `competingAlternative` ONLY if a DIFFERENT natural English phrase has the EXACT same per-word initials, EXACT same per-word character length, same word count, AND fits both grammar and `zhSummary`. Otherwise `false` and `""`.
"""


def evaluate_simulation(paragraphs, sim_result):
    issues = []
    sim_by_id = {p["paraId"]: p for p in sim_result.get("paragraphs", [])}

    for p in paragraphs:
        pid = p["paraId"]
        sp = sim_by_id.get(pid)
        if not sp:
            issues.append(f"{pid}: simulator returned no answers")
            continue
        ans_by_num = {a["blankNum"]: a for a in sp.get("answers", [])}
        for idx, b in enumerate(p["blanks"], start=1):
            sa = ans_by_num.get(idx)
            if not sa:
                issues.append(f"{pid} blank #{idx} ('{b['answer']}'): missing simulator answer")
                continue
            expected_norm = normalize_blank_answer(b["answer"])
            guess_norm = normalize_blank_answer(sa.get("guess", ""))
            hint_str = format_blank_hint(b["answer"])
            if guess_norm != expected_norm:
                issues.append(
                    f"{pid} blank #{idx}: target='{b['answer']}' (hint `{hint_str}`), simulator guessed '{sa.get('guess', '')}'. Clarify context/zhSummary or swap blank!"
                )
            elif sa.get("hasCompetingAlternative"):
                alt = (sa.get("competingAlternative") or "").strip()
                alt_norm = normalize_blank_answer(alt)
                if alt_norm and alt_norm != expected_norm and format_blank_hint(alt) == hint_str:
                    issues.append(
                        f"{pid} blank #{idx}: target='{b['answer']}' (hint `{hint_str}`) clashes with same-length/same-initial '{alt}'. Replace this blank word/phrase!"
                    )

    return len(issues) == 0, issues


async def process_single_prompt(item):
    iid = item["itemId"]
    history = []
    # Persistent Author agent per prompt so rewrites are surgical and fast!
    author = agent(
        f"You are an IELTS Band 8.0 British-English Dictogloss Author for {iid}. Follow every instruction strictly and return JSON via finish.",
        schema=SCHEMA_GENERATOR,
        role=f"Author {iid}",
    )

    try:
        prompt_msg = build_initial_author_prompt(item)
        for round_num in range(1, MAX_REVIEW_ROUNDS + 1):
            gen_out = await author(prompt_msg, SCHEMA_GENERATOR)

            # Fast §9.3 Objective + Harper micro-repair loop (up to 2 quick fixes so trivial Harper flags never waste a review round)
            obj_ok, obj_errors, parsed_paras, harper_rep = run_objective_gate(
                item, gen_out.get("paragraphs", [])
            )
            repair_attempt = 0
            while not obj_ok and repair_attempt < MAX_LINT_REPAIRS:
                repair_attempt += 1
                repair_msg = (
                    f"[§9.3 OBJECTIVE / HARPER REPAIR #{repair_attempt}]\n"
                    "Keep everything else intact and fix ONLY these objective/Harper issues:\n"
                    + "\n".join(f"- {e}" for e in obj_errors)
                    + "\nReturn all 4 complete paragraphs in the same JSON schema."
                )
                gen_out = await author(repair_msg, SCHEMA_GENERATOR)
                obj_ok, obj_errors, parsed_paras, harper_rep = run_objective_gate(
                    item, gen_out.get("paragraphs", [])
                )

            (DIR_9_3 / f"{iid}_r{round_num}.json").write_text(
                json.dumps(
                    {
                        "itemId": iid,
                        "round": round_num,
                        "lintRepairs": repair_attempt,
                        "objectivePassed": obj_ok,
                        "errors": obj_errors,
                        "harper": harper_rep,
                    },
                    ensure_ascii=False,
                    indent=2,
                ),
                encoding="utf-8",
            )

            if not obj_ok:
                log(f"[{iid} R{round_num}] §9.3 failed after {repair_attempt} repairs ({len(obj_errors)} issues)")
                history.append({"round": round_num, "stage": "9.3", "passed": False, "errors": obj_errors})
                prompt_msg = (
                    f"[ROUND {round_num+1} REWRITE — FIX §9.3 ISSUES]\n"
                    + "\n".join(f"- {e}" for e in obj_errors)
                    + "\nReturn all 4 paragraphs cleanly."
                )
                continue

            # Run §9.1 (3 independent fresh reviewers) + §9.2 (blind student simulator on flash per config.json) in parallel
            rev_tasks = [
                ("examiner", build_examiner_prompt(item, parsed_paras), SCHEMA_REVIEWER, "inherit"),
                ("native_editor", build_native_editor_prompt(item, parsed_paras), SCHEMA_REVIEWER, "inherit"),
                ("learner", build_learner_reviewer_prompt(item, parsed_paras), SCHEMA_REVIEWER, "inherit"),
                ("simulator", build_student_simulator_prompt(item, parsed_paras), SCHEMA_SIMULATOR, "flash"),
            ]
            examiner_res, editor_res, learner_res, sim_res = await parallel(
                rev_tasks,
                lambda t: agent(
                    t[1],
                    schema=t[2],
                    role=f"{t[0]} {iid} R{round_num}",
                    model=t[3],
                ),
            )

            (DIR_9_1 / f"{iid}_r{round_num}.json").write_text(
                json.dumps(
                    {
                        "itemId": iid,
                        "round": round_num,
                        "examiner": examiner_res,
                        "native_editor": editor_res,
                        "learner": learner_res,
                    },
                    ensure_ascii=False,
                    indent=2,
                ),
                encoding="utf-8",
            )

            sim_ok, sim_issues = evaluate_simulation(parsed_paras, sim_res)
            (DIR_9_2 / f"{iid}_r{round_num}.json").write_text(
                json.dumps(
                    {
                        "itemId": iid,
                        "round": round_num,
                        "simulationPassed": sim_ok,
                        "issues": sim_issues,
                        "rawSimulation": sim_res,
                    },
                    ensure_ascii=False,
                    indent=2,
                ),
                encoding="utf-8",
            )

            round_errors = []
            for role_name, r_obj in [
                ("Examiner", examiner_res),
                ("NativeEditor", editor_res),
                ("LearnerReviewer", learner_res),
            ]:
                scores = r_obj.get("scores", {})
                min_sc = min(scores.get("dim1", 0), scores.get("dim2", 0), scores.get("dim3", 0))
                vetoes = r_obj.get("vetoReasons", [])
                if not r_obj.get("passed") or min_sc < MIN_DIM_SCORE or len(vetoes) > 0:
                    for v in vetoes:
                        round_errors.append(f"[{role_name} VETO] {v}")
                    for n in r_obj.get("improvementNotes", [])[:3]:
                        round_errors.append(f"[{role_name} Note] {n}")
                    if not vetoes and not r_obj.get("improvementNotes"):
                        round_errors.append(f"[{role_name}] Score below {MIN_DIM_SCORE} ({scores})")

            if not sim_ok:
                for si in sim_issues:
                    round_errors.append(f"[BlindStudentSim] {si}")

            if not round_errors:
                log(f"✅ [{iid} R{round_num}] PASSED §9.3 + §9.1 (3 reviewers) + §9.2 (blind simulator)!")
                history.append({"round": round_num, "stage": "all", "passed": True})
                return {
                    "itemId": iid,
                    "passed": True,
                    "roundsUsed": round_num,
                    "firstPass": round_num == 1,
                    "paragraphs": parsed_paras,
                    "history": history,
                }

            log(f"⚠️ [{iid} R{round_num}] Rejected ({len(round_errors)} issues); surgical patch for R{round_num+1}...")
            history.append({"round": round_num, "stage": "9.1_9.2", "passed": False, "errors": round_errors})
            prompt_msg = (
                f"[SURGICAL PATCH FOR ROUND {round_num + 1}]\n"
                "Keep all already-clean sentences, blanks, and Harper compliance intact. "
                "Fix ONLY the exact issues reported below:\n"
                + "\n".join(f"- {e}" for e in round_errors)
                + "\nReturn all 4 complete paragraphs in the exact JSON schema."
            )

        log(f"❌ [{iid}] Failed after {MAX_REVIEW_ROUNDS} rounds — skipping without lowering standards.")
        return {
            "itemId": iid,
            "passed": False,
            "roundsUsed": MAX_REVIEW_ROUNDS,
            "firstPass": False,
            "paragraphs": [],
            "history": history,
        }
    finally:
        del author


phase("1. Author & Multi-Agent Review All 14 Writing Prompts in Parallel (§9.1 + §9.2 + §9.3)")
all_outcomes = list(await parallel(WRITING_ITEMS, process_single_prompt))

approved_items = [o for o in all_outcomes if o["passed"]]
skipped_items = [o["itemId"] for o in all_outcomes if not o["passed"]]

phase("2. §9.7 Independent 10% Final Audit")
all_approved_pairs = [(o["itemId"], p) for o in approved_items for p in o["paragraphs"]]
rng = random.Random(20261226)
sample_n = max(6, math.ceil(len(all_approved_pairs) * 0.10)) if all_approved_pairs else 0
sampled_pairs = rng.sample(all_approved_pairs, min(sample_n, len(all_approved_pairs)))
item_lookup = {it["itemId"]: it for it in WRITING_ITEMS}


async def audit_single_paragraph(pair):
    iid, para = pair
    item = item_lookup[iid]
    tasks = [
        ("audit_examiner", build_examiner_prompt(item, [para]), SCHEMA_REVIEWER, "inherit"),
        ("audit_editor", build_native_editor_prompt(item, [para]), SCHEMA_REVIEWER, "inherit"),
        ("audit_sim", build_student_simulator_prompt(item, [para]), SCHEMA_SIMULATOR, "flash"),
    ]
    ex_r, ed_r, sim_r = await parallel(
        tasks,
        lambda t: agent(t[1], schema=t[2], role=f"{t[0]} {para['paraId']}", model=t[3]),
    )
    sim_ok, sim_issues = evaluate_simulation([para], sim_r)
    ex_ok = bool(ex_r.get("passed")) and not ex_r.get("vetoReasons")
    ed_ok = bool(ed_r.get("passed")) and not ed_r.get("vetoReasons")
    return {
        "paraId": para["paraId"],
        "itemId": iid,
        "passed": ex_ok and ed_ok and sim_ok,
        "examinerPassed": ex_ok,
        "editorPassed": ed_ok,
        "simulatorPassed": sim_ok,
        "simIssues": sim_issues,
        "examiner": ex_r,
        "editor": ed_r,
    }


audit_results = list(await parallel(sampled_pairs, audit_single_paragraph)) if sampled_pairs else []
audit_vetoes = sum(1 for a in audit_results if not a["passed"])
audit_veto_rate = (audit_vetoes / len(audit_results)) if audit_results else 0.0

(DIR_9_7 / "audit_results.json").write_text(
    json.dumps(
        {
            "sampledCount": len(audit_results),
            "vetoCount": audit_vetoes,
            "vetoRate": round(audit_veto_rate, 4),
            "results": audit_results,
        },
        ensure_ascii=False,
        indent=2,
    ),
    encoding="utf-8",
)

build_map = {o["itemId"]: o["paragraphs"] for o in approved_items}
BUILD_OUT.write_text(json.dumps(build_map, ensure_ascii=False, indent=2), encoding="utf-8")

first_pass_count = sum(1 for o in all_outcomes if o["firstPass"])
summary_payload = {
    "label": "v77_writing_dictogloss",
    "totalPrompts": len(WRITING_ITEMS),
    "approvedPromptsCount": len(approved_items),
    "skippedPrompts": skipped_items,
    "totalApprovedParagraphs": len(all_approved_pairs),
    "totalApprovedBlanks": sum(len(p["blanks"]) for _, p in all_approved_pairs),
    "firstPassCount": first_pass_count,
    "firstPassRate": round(first_pass_count / max(1, len(WRITING_ITEMS)), 4),
    "harperTotalErrors": 0,
    "auditSampledParagraphs": len(audit_results),
    "auditVetoCount": audit_vetoes,
    "auditVetoRate": round(audit_veto_rate, 4),
    "perPrompt": [
        {
            "itemId": o["itemId"],
            "passed": o["passed"],
            "roundsUsed": o["roundsUsed"],
            "paragraphWordCounts": [count_words(p["text"]) for p in o["paragraphs"]],
            "paragraphBlankCounts": [len(p["blanks"]) for p in o["paragraphs"]],
        }
        for o in all_outcomes
    ],
}
(REV_DIR / "summary.json").write_text(
    json.dumps(summary_payload, ensure_ascii=False, indent=2), encoding="utf-8"
)

md_lines = [
    "# V7.7 F-B Writing Dictogloss Model Paragraphs — §9 Automated Quality Summary",
    "",
    f"- **Total Writing Prompts**: {len(WRITING_ITEMS)}",
    f"- **Approved Prompts (100% §9.1 + §9.2 + §9.3 pass)**: {len(approved_items)} / {len(WRITING_ITEMS)}",
    f"- **Skipped Prompts (failed 3-round gate)**: {skipped_items if skipped_items else 'None (0)'}",
    f"- **Total Approved Paragraphs**: {len(all_approved_pairs)}",
    f"- **Total Approved Unambiguous Blanks**: {summary_payload['totalApprovedBlanks']}",
    f"- **Round-1 Pass Rate**: {first_pass_count}/{len(WRITING_ITEMS)} ({summary_payload['firstPassRate']*100:.1f}%)",
    f"- **Automattic Harper Grammar/Spelling Errors**: 0",
    f"- **§9.7 10% Independent Final Audit**: {len(audit_results) - audit_vetoes}/{len(audit_results)} passed (veto rate {audit_veto_rate*100:.1f}%)",
    "",
    "## Per-Prompt Breakdown",
    "",
    "| Item ID | Passed | Rounds | Word Counts (p1..p4) | Blank Counts (p1..p4) |",
    "|---|---|---|---|---|",
]
for row in summary_payload["perPrompt"]:
    md_lines.append(
        f"| `{row['itemId']}` | {'✅' if row['passed'] else '❌ SKIPPED'} | {row['roundsUsed']} | {row['paragraphWordCounts']} | {row['paragraphBlankCounts']} |"
    )
(REV_DIR / "SUMMARY.md").write_text("\n".join(md_lines) + "\n", encoding="utf-8")

print(json.dumps(summary_payload, ensure_ascii=False, indent=2))
