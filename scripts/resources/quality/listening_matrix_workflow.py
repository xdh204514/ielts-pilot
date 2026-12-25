"""
§9.6 Listening Scenario Taxonomy Discovery Workflow:
  1. Three completely independent agents each propose IELTS Listening Part 1-4 common scenarios
     and high-frequency gap-fill word types.
  2. Majority merge (kept if proposed by >= 2 of 3 independent agents).
  3. Independent §9.1 Examiner review & final sign-off on the merged scenario taxonomy
     and its mapping to the 11 §9.6 spelling error rules.
"""

import json
from pathlib import Path

ROOT = Path(WORKSPACES[0])
OUT_DIR = ROOT / "scripts" / "resources" / "review" / "step1_listening_taxonomy"
OUT_DIR.mkdir(parents=True, exist_ok=True)

NO_TOOLS_GUARD = (
    "\n[EXECUTION CONSTRAINT]\n"
    "Do NOT call any tools other than `finish`. Do NOT read any workspace files. "
    "Output strictly from your domain knowledge via `finish`.\n"
)

SCHEMA_PROPOSAL = {
    "type": "object",
    "properties": {
        "scenarios": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "canonicalKey": {"type": "string"},
                    "nameZh": {"type": "string"},
                    "ieltsParts": {"type": "array", "items": {"type": "string"}},
                    "gapFillWordTypes": {"type": "array", "items": {"type": "string"}},
                    "exampleTargetWords": {"type": "array", "items": {"type": "string"}},
                },
                "required": ["canonicalKey", "nameZh", "ieltsParts", "gapFillWordTypes", "exampleTargetWords"],
            },
        }
    },
    "required": ["scenarios"],
}

SCHEMA_EXAMINER_TAXONOMY = {
    "type": "object",
    "properties": {
        "approved": {"type": "boolean"},
        "scenarios": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "sceneId": {"type": "string"},
                    "titleZh": {"type": "string"},
                    "subtitleZh": {"type": "string"},
                    "ieltsParts": {"type": "array", "items": {"type": "string"}},
                    "applicableRules": {"type": "array", "items": {"type": "string"}},
                    "gapFillWordTypes": {"type": "array", "items": {"type": "string"}},
                },
                "required": ["sceneId", "titleZh", "subtitleZh", "ieltsParts", "applicableRules", "gapFillWordTypes"],
            },
        },
        "comment": {"type": "string"},
    },
    "required": ["approved", "scenarios", "comment"],
}

phase("9.6 Step 1: 3 Independent Scenario Proposals")

proposal_prompt = (
    "You are an IELTS Listening curriculum specialist working independently.\n"
    "List the 8 to 10 most common, distinct IELTS Listening Part 1–4 scenarios and, for each scenario, "
    "the highest-frequency gap-fill answer word types (e.g., for accommodation: address, street name, rent/fee, "
    "date, facility nouns, appliances). Do NOT copy any commercial textbook chapter numbering (like Ch.01~Ch.11).\n"
    "Use clean lowercase snake_case `canonicalKey` (e.g. `accommodation_housing`, `campus_library`, etc.)."
    + NO_TOOLS_GUARD
)

proposals = await parallel(
    [1, 2, 3],
    lambda idx: agent(proposal_prompt, schema=SCHEMA_PROPOSAL, role=f"9.6 Proposer #{idx}", model="inherit"),
)

for idx, p in enumerate(proposals, 1):
    (OUT_DIR / f"proposer_{idx}.json").write_text(json.dumps(p, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

phase("9.6 Step 2: Majority Merge & 9.1 Examiner Review")

SPELLING_RULES = [
    "plural",           # 复数 (-s/-es/-ies)
    "double_consonant", # 双写辅音
    "silent_letter",    # 不发音字母
    "able_ible",        # -able / -ible
    "ance_ence",        # -ance / -ence
    "ei_ie",            # ei / ie
    "numbers",          # 数字 (13/30, decimals, quantities)
    "dates",            # 日期 (14th May, etc.)
    "days_months",      # 星期月份
    "letter_spelling",  # 字母拼读（姓名、邮编、代码、街道名）
    "currency_time",    # 货币与时间格式 (£45.50, 9:30 a.m.)
]

examiner_prompt = (
    "You are a senior IELTS Examiner (§9.1) reviewing 3 independent specialists' proposals for an original "
    "IELTS Listening Part 1–4 scenario taxonomy (§9.6).\n\n"
    "Rules:\n"
    "1. Include ONLY scenarios supported by at least 2 of the 3 independent proposers (merge synonyms cleanly).\n"
    "2. Produce 8 to 10 clean, non-overlapping scenarios with IDs `scene_<slug>` (NEVER use Ch.01..Ch.11).\n"
    "3. Assign each scenario its `applicableRules` chosen strictly from this 11-rule list:\n"
    f"   {json.dumps(SPELLING_RULES)}\n"
    "   - Lexical rules (`plural`, `double_consonant`, `silent_letter`, `able_ible`, `ance_ence`, `ei_ie`) apply wherever natural for that scenario.\n"
    "   - Format/dictation rules (`numbers`, `dates`, `days_months`, `letter_spelling`, `currency_time`) MUST each be assigned to at least 2 relevant scenarios (e.g. accommodation, travel, booking, dates/numbers, finance/work, campus) so that every single one of the 11 rules is well-covered across the matrix.\n"
    "4. Every scenario must have concise Chinese `titleZh` and `subtitleZh` (zero textbook branding or numbers like 1420/538)."
    + NO_TOOLS_GUARD
    + f"\nProposals:\n```json\n{json.dumps(proposals, ensure_ascii=False)}\n```"
)

merged = await agent(examiner_prompt, schema=SCHEMA_EXAMINER_TAXONOMY, role="9.1 Examiner Taxonomy Review", model="inherit")
(OUT_DIR / "examiner_approved_taxonomy.json").write_text(json.dumps(merged, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
log(f"Approved={merged['approved']}, scenarios={[s['sceneId'] for s in merged['scenarios']]}")
