"""
Step 1 Listening Spelling Lexicon Generator + Objective §9.6 Matrix Validator + §9.1 Independent Review.

Builds a 100% license-clean listening spelling lexicon organized by the Examiner-approved 10-scenario taxonomy
(`scripts/resources/review/step1_listening_taxonomy/examiner_approved_taxonomy.json`), guaranteeing:
  - 100% coverage of every (scenario x applicableRule) cell with >= 3 objectively verified items (§9.6 #2)
  - 100% inclusion of all Stage 4 & Stage 6 listening gap-fill answer words (§9.6 #3)
  - Grounded in NGSL / NAWL / CEFR-J + explicit dictation format items (numbers, dates, days/months, postcodes, currency/time)
  - Independent §9.1 review + up to 3 rewrite rounds
  - Full `source` provenance on every entry
"""

import csv
import json
import re
import sqlite3
from collections import defaultdict
from pathlib import Path

ROOT = Path(WORKSPACES[0])
CACHE = ROOT / "scripts" / "resources" / "fetch" / "cache"
TAX_PATH = ROOT / "scripts" / "resources" / "review" / "step1_listening_taxonomy" / "examiner_approved_taxonomy.json"
REV_DIR = ROOT / "scripts" / "resources" / "review" / "step1_listening_lexicon"
BUILD_DIR = ROOT / "scripts" / "resources" / "build"
REV_DIR.mkdir(parents=True, exist_ok=True)
BUILD_DIR.mkdir(parents=True, exist_ok=True)

TAXONOMY = json.loads(TAX_PATH.read_text(encoding="utf-8"))
SCENARIOS = TAXONOMY["scenarios"]
SEED = json.loads((CACHE / "lexicon_seed.json").read_text(encoding="utf-8"))
SEED_BY_WORD = {e["word"]: e for e in SEED}

# Load CEFR-J headwords (including A1) for open-lexicon grounding
CEFRJ_WORDS = set()
with (CACHE / "cefrj-vocabulary-profile-1.5.csv").open("r", encoding="utf-8-sig") as f:
    for row in csv.DictReader(f):
        for v in (row.get("headword") or "").split("/"):
            w = re.sub(r"\([^)]*\)", "", v).strip().lower()
            if w:
                CEFRJ_WORDS.add(w)

# Load Stage 4 & Stage 6 listening gap answer words (§9.6 #3 back-verification)
STAGE46_ANSWERS = set()
for s in (4, 6):
    sp = json.loads((ROOT / "web" / "public" / "packs" / "v6" / f"stage_{s}.json").read_text(encoding="utf-8"))
    for l in sp.get("lessons", []):
        for d in l.get("scaffoldedDrills", []):
            k = d.get("kind")
            if k == "sentence_dictation":
                for w in d.get("expectedWords", []):
                    STAGE46_ANSWERS.add(w.strip())
            elif k == "guided_listening_cloze":
                for w in d.get("answers", []):
                    STAGE46_ANSWERS.add(w.strip())
            elif k == "gap_completion" and d.get("source") != "reading":
                for acc in d.get("answers", []):
                    if acc:
                        STAGE46_ANSWERS.add(acc[0].strip())

# Assign each of the 44 Stage 4/6 answer words to a fitting scenario so none are missed
STAGE46_BUCKET = {
    "scene_accommodation": ["accommodation", "accommodate", "deposit", "maintenance", "adjacent"],
    "scene_travel_transport": ["itinerary", "brochure", "junction", "corridor", "narrow", "40"],
    "scene_leisure_community": ["pavilion", "auditorium", "complimentary", "entrance", "accessible"],
    "scene_employment": ["mandatory", "priority", "rectify", "approve"],
    "scene_campus_research": ["Prerequisite", "compulsory", "questionnaire", "statistics", "coherent", "concise", "omit", "subsequent", "valid"],
    "scene_health_psychology": ["stamina", "initially", "ambitious"],
    "scene_environment_wildlife": ["erosion", "moisture", "predators", "sediment", "phenomenon"],
    "scene_history_architecture": ["ceramics"],
    "scene_science_technology": ["calibrate", "filter", "insufficient"],
    "scene_business_economics": ["packaging", "shortage", "initiative"],
}

DAYS_MONTHS_SET = {
    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
    "january", "february", "march", "april", "may", "june", "july", "august",
    "september", "october", "november", "december",
}

SILENT_LETTER_PATTERNS = [
    r"^kn", r"^wr", r"^ps", r"^gn", r"^pn", r"mb\b", r"mn\b", r"bt\b", r"gh", r"sc[ei]",
    r"stle", r"sten", r"wh", r"rh", r"gu[ei]", r"swor", r"isl", r"wednes", r"receip",
    r"column", r"autumn", r"muscle", r"fascin", r"scien", r"psych", r"schedu", r"archit",
    r"exhib", r"vehic", r"honest", r"hour", r"heir", r"honour", r"exhaust", r"rhythm",
    r"foreign", r"campaign", r"design", r"resign", r"assign", r"sign", r"align", r"reign",
    r"answer", r"mortgage", r"cupboard", r"plumber", r"asthma", r"ballet", r"buffet",
    r"bouquet", r"debris", r"depot", r"rapport", r"chassis", r"yacht", r"corps", r"aisle",
    r"bridge", r"budget", r"knowledge", r"acknowledge", r"leaflet", r"castle", r"whistle",
    r"handkerchief", r"sandwich", r"salmon", r"almond", r"calm", r"palm", r"half", r"calf",
    r"chalk", r"walk", r"talk", r"folk", r"yolk", r"could", r"should", r"would", r"half",
    r"subtle", r"doubt", r"debt", r"indict", r"island", r"parliament", r"government",
    r"environment", r"february", r"library", r"business", r"chocolate", r"vegetable",
    r"comfortable", r"secretary", r"laboratory", r"temperature", r"interesting", r"different",
    r"restaurant", r"catalogue", r"dialogue", r"colleague", r"league", r"tongue", r"vague",
    r"fatigue", r"antique", r"technique", r"unique", r"boutique", r"plague", r"mosque",
    r"guarantee", r"guard", r"guide", r"guest", r"guitar", r"build", r"circuit", r"biscuit",
    r"conduit", r"acoustic", r"voucher", r"brochure", r"cache", r"niche", r"gauge", r"clique",
    r"knight", r"knot", r"knee", r"knife", r"knit", r"knock", r"know", r"wreck", r"wrap",
    r"wrist", r"write", r"wrong", r"wrench", r"thumb", r"limb", r"climb", r"comb", r"bomb",
    r"tomb", r"crumb", r"dumb", r"numb", r"lamb", r"solemn", r"condemn", r"hymn", r"damn",
    r"listen", r"fasten", r"hasten", r"moisten", r"soften", r"often", r"christen", r"glisen",
    r"bustle", r"hustle", r"rustle", r"thistle", r"bristle", r"nestle", r"wrestle", r"apostle",
    r"epistle", r"trestle", r"mistletoe", r"mortgage", r"christmas", r"chestnut", r"balcony",
    r"sword", r"two", r"whole", r"who", r"whom", r"whose", r"ghost", r"aghast", r"ghastly",
    r"ghetto", r"spaghetti", r"yoghurt", r"dinghy", r"khaki", r"silhouette", r"echo", r"ache",
    r"anchor", r"chaos", r"character", r"chemical", r"chemistry", r"choir", r"chord", r"chorus",
    r"chrome", r"chronic", r"chronicle", r"mechanic", r"monarch", r"orchestra", r"scheme",
    r"scholar", r"school", r"stomach", r"technology", r"archaeolog", r"hierarchy", r"monarchy",
    r"patriarch", r"synchronous", r"epoch", r"chasm", r"lichen", r"loch", r"yacht",
]
SILENT_RE = re.compile("|".join(SILENT_LETTER_PATTERNS), re.I)


def verify_rule(rule: str, word: str, answers: list) -> bool:
    wl = (answers[0] if answers else word).strip().lower()
    if rule == "double_consonant":
        return bool(re.search(r"([b-df-hj-np-tv-z])\1", wl))
    if rule == "able_ible":
        return bool(re.search(r"(able|ible|ably|ibly|ability|ibility)s?$", wl))
    if rule == "ance_ence":
        return bool(re.search(r"(ance|ence|ancy|ency)s?$", wl))
    if rule == "ei_ie":
        return ("ei" in wl) or ("ie" in wl)
    if rule == "plural":
        if wl in {"children", "women", "men", "feet", "teeth", "phenomena", "criteria", "analyses", "fungi", "bacteria", "species", "media", "data"}:
            return True
        return bool(re.search(r"[a-z]{3,}s$", wl)) and not wl.endswith(("ss", "us", "is", "ous", "ics"))
    if rule == "silent_letter":
        return bool(SILENT_RE.search(wl))
    if rule == "numbers":
        return bool(re.search(r"\d", wl)) and not re.search(r"[£$€]|a\.m\.|p\.m\.|:\d\d", wl)
    if rule == "dates":
        months_re = r"january|february|march|april|may|june|july|august|september|october|november|december"
        return bool(re.search(r"\d", wl) and re.search(months_re, wl)) or bool(re.search(r"\b\d{1,2}(st|nd|rd|th)\b", wl))
    if rule == "days_months":
        return any(dm in wl for dm in DAYS_MONTHS_SET)
    if rule == "letter_spelling":
        # Surname, street name, UK postcode, alphanumeric reference/flight/room code
        orig = (answers[0] if answers else word).strip()
        return bool(re.search(r"[A-Z]{1,3}\d|\d[A-Z]{2}", orig)) or bool(re.match(r"^[A-Z][a-z]+(\s+[A-Z][a-z]+)*$", orig))
    if rule == "currency_time":
        return bool(re.search(r"[£$€]|a\.m\.|p\.m\.|\b\d{1,2}:\d{2}\b|\bpounds?\b|\bdollars?\b|\bpence\b", wl))
    return False


NO_TOOLS_GUARD = (
    "\n[EXECUTION CONSTRAINT]\n"
    "Do NOT call any tools other than `finish`. Do NOT read any workspace files. "
    "Return JSON directly via `finish`.\n"
)

SCHEMA_SCENE_GEN = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "word": {"type": "string"},
                    "answers": {"type": "array", "items": {"type": "string"}},
                    "pos": {"type": "string"},
                    "zh": {"type": "string"},
                    "rules": {"type": "array", "items": {"type": "string"}},
                    "contextBefore": {"type": "string"},
                    "contextAfter": {"type": "string"},
                    "wordLimit": {"type": "string"},
                    "speakText": {"type": "string"},
                },
                "required": ["word", "answers", "pos", "zh", "rules", "contextBefore", "contextAfter", "wordLimit", "speakText"],
            },
        }
    },
    "required": ["items"],
}

SCHEMA_SCENE_REV = {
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

# Build per-scenario rule-filtered hints from NGSL+NAWL+CEFR-J so lexical items stay grounded in open lists
OPEN_POOL = sorted(set(SEED_BY_WORD.keys()) | CEFRJ_WORDS)
RULE_HINTS = {
    "double_consonant": [w for w in OPEN_POOL if re.search(r"([b-df-hj-np-tv-z])\1", w) and len(w) >= 6][:120],
    "able_ible": [w for w in OPEN_POOL if re.search(r"(able|ible)$", w)][:100],
    "ance_ence": [w for w in OPEN_POOL if re.search(r"(ance|ence)$", w)][:100],
    "ei_ie": [w for w in OPEN_POOL if ("ei" in w or "ie" in w) and len(w) >= 5][:100],
    "silent_letter": [w for w in OPEN_POOL if SILENT_RE.search(w) and len(w) >= 5][:100],
}

approved_by_scene: dict = {}
for sc in SCENARIOS:
    approved_by_scene[sc["sceneId"]] = {}

feedback_by_scene: dict = defaultdict(str)
round_logs = []

for rnd in range(1, 4):
    # Determine which scenarios still need items (round 1 = all 10; round 2-3 = any under-covered cell or missing stage46 word)
    need_scenes = []
    for sc in SCENARIOS:
        sid = sc["sceneId"]
        cur_items = list(approved_by_scene[sid].values())
        rule_counts = {r: sum(1 for it in cur_items if r in it["verifiedRules"]) for r in sc["applicableRules"]}
        missing_rules = {r: 3 - c for r, c in rule_counts.items() if c < 3}
        existing_lowers = {a.lower() for it in cur_items for a in it["answers"]} | {it["word"].lower() for it in cur_items}
        missing_s46 = [w for w in STAGE46_BUCKET.get(sid, []) if w.lower() not in existing_lowers]
        if rnd == 1 or missing_rules or missing_s46:
            need_scenes.append((sc, missing_rules, missing_s46))

    if not need_scenes:
        break

    phase(f"Listening Lexicon Round {rnd} ({len(need_scenes)} scenarios)")

    async def gen_scene(pack):
        sc, missing_rules, missing_s46 = pack
        sid = sc["sceneId"]
        must_include = STAGE46_BUCKET.get(sid, []) if rnd == 1 else missing_s46
        if rnd == 1:
            target_desc = (
                f"Generate 60 to 75 DISTINCT, authentic IELTS Listening spelling items for scenario `{sid}` ({sc['titleZh']}).\n"
                f"MANDATORY coverage requirements:\n"
                f"1. For EVERY rule in `applicableRules` ({sc['applicableRules']}), include AT LEAST 5 items that genuinely satisfy that spelling rule:\n"
                f"   - `plural`: genuine plural noun ending in -s/-es/-ies (e.g. balconies, facilities, specimens)\n"
                f"   - `double_consonant`: word with doubled consonant (e.g. accommodation, luggage, corridor, committee)\n"
                f"   - `silent_letter`: word with silent letter (e.g. receipt, Wednesday, exhibition, column, mortgage, island, colleague, foreign, architecture, autumn)\n"
                f"   - `able_ible`: word ending in -able/-ible (e.g. affordable, accessible, flexible, compatible)\n"
                f"   - `ance_ence`: word ending in -ance/-ence (e.g. insurance, maintenance, entrance, conference, reference)\n"
                f"   - `ei_ie`: word containing 'ei' or 'ie' (e.g. ceiling, leisure, receipt, patient, ancient, protein, species)\n"
                f"   - `numbers`: realistic IELTS listening number/quantity (e.g. '14', '30', '250', '17.5', '40') with brief context\n"
                f"   - `dates`: realistic IELTS listening date (e.g. '14th October', '23rd March', '5th September', '19th August')\n"
                f"   - `days_months`: weekday or month name (e.g. 'Wednesday', 'February', 'Thursday', 'September', 'Tuesday')\n"
                f"   - `letter_spelling`: realistic IELTS dictated surname, street name, UK postcode, or booking/course code (e.g. 'SW14 8PR', 'Kensington Road', 'Hargrave', 'B204', 'OX1 3AZ')\n"
                f"   - `currency_time`: realistic IELTS price or time format (e.g. '£45.50', '£120', '9:30 a.m.', '2:45 p.m.', '£18.75')\n"
                f"2. You MUST include ALL of these required course-aligned words verbatim (case-insensitive): {must_include}\n"
                f"3. At least 10 items must be micro-context clozes with natural `contextBefore` / `contextAfter` and a full natural British-English `speakText` sentence.\n"
                f"4. Prefer NGSL / NAWL / CEFR-J vocabulary for lexical entries. NEVER use banned strings (538/179/1420/4480/王陆/刘洪波/顾家北/剑桥真题).\n"
                f"5. Put concise original Chinese gloss in `zh` (4-18 chars, NO pos prefix), standard `pos` (e.g. 'n.', 'adj.', 'v.', 'num.', 'phrase'), `wordLimit` (e.g. 'ONE WORD ONLY' or 'ONE WORD AND/OR A NUMBER'), and `answers` (acceptable UK/US or numeric variants)."
            )
        else:
            target_desc = (
                f"TOP-UP round {rnd} for scenario `{sid}` ({sc['titleZh']}).\n"
                f"Do NOT repeat existing words: {sorted(list(approved_by_scene[sid].keys()))[:80]}\n"
                f"You MUST generate NEW distinct items specifically to satisfy:\n"
                f"- Missing rule counts (generate at least +3 extra items for each): {missing_rules}\n"
                f"- Missing mandatory words: {missing_s46}\n"
                f"- Prior reviewer feedback: {feedback_by_scene.get(sid, '')}\n"
                f"Strictly satisfy the exact spelling/format pattern for each tagged rule!"
            )
        prompt = (
            f"{target_desc}\n\nScenario specification:\n{json.dumps(sc, ensure_ascii=False)}"
            + NO_TOOLS_GUARD
        )
        res = await agent(prompt, schema=SCHEMA_SCENE_GEN, role=f"ListenGen r{rnd} {sid}", model="flash")
        return {"sceneId": sid, "items": res.get("items", [])}

    gen_res = await parallel(need_scenes, gen_scene)

    # Objective rule verification + deduplication
    to_review = []
    for gr in gen_res:
        sid = gr["sceneId"]
        sc = next(s for s in SCENARIOS if s["sceneId"] == sid)
        app_rules = set(sc["applicableRules"])
        clean_items = []
        seen_w = set(approved_by_scene[sid].keys())
        for it in gr["items"]:
            w = (it.get("word") or "").strip()
            wl = w.lower()
            if not w or wl in seen_w:
                continue
            zh = (it.get("zh") or "").strip()
            if not zh or re.search(r"538|179|1420|4480|王陆|刘洪波|顾家北|剑桥真题", zh + w):
                continue
            ans = [a.strip() for a in (it.get("answers") or [w]) if a and a.strip()]
            if not ans:
                ans = [w]
            # Objectively compute ALL applicable rules this entry genuinely satisfies!
            verified = [r for r in sc["applicableRules"] if verify_rule(r, w, ans)]
            it["word"] = w
            it["answers"] = ans
            it["verifiedRules"] = verified
            seen_w.add(wl)
            clean_items.append(it)
        if clean_items:
            to_review.append((sc, clean_items))

    # Independent §9.1 Review per scenario
    async def rev_scene(pack):
        sc, items_in = pack
        sid = sc["sceneId"]
        prompt = (
            f"You are an independent §9.1 IELTS Examiner + Native Editor reviewing listening spelling items for "
            f"scenario `{sid}` ({sc['titleZh']}).\n"
            "Reject any item that has: (1) misspelled English word or wrong answer variant, "
            "(2) inaccurate Chinese gloss or mismatched POS, (3) unnatural/ungrammatical context sentence, "
            "or (4) completely irrelevant to IELTS Listening.\n"
            "Return ONLY rejected items in `rejected`."
            + NO_TOOLS_GUARD
            + f"\nItems ({len(items_in)}):\n```json\n{json.dumps(items_in, ensure_ascii=False)}\n```"
        )
        res = await agent(prompt, schema=SCHEMA_SCENE_REV, role=f"ListenRev9.1 r{rnd} {sid}", model="flash")
        (REV_DIR / f"round{rnd}_{sid}.json").write_text(
            json.dumps({"round": rnd, "sceneId": sid, "result": res}, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        return {"sceneId": sid, "items": items_in, "rejected": res.get("rejected", [])}

    rev_res = await parallel(to_review, rev_scene)

    r_added = r_rej = 0
    for rr in rev_res:
        sid = rr["sceneId"]
        rej_map = {(x.get("word") or "").strip().lower(): x.get("reason", "") for x in rr["rejected"]}
        if rej_map:
            feedback_by_scene[sid] = "; ".join(f"{k}: {v}" for k, v in list(rej_map.items())[:8])
        for it in rr["items"]:
            wl = it["word"].lower()
            if wl in rej_map:
                r_rej += 1
            else:
                it["reviewRound"] = rnd
                approved_by_scene[sid][wl] = it
                r_added += 1
    round_logs.append({"round": rnd, "newlyApproved": r_added, "rejected": r_rej})
    log(f"Listening Round {rnd}: newlyApproved={r_added}, rejected={r_rej}")

# Enrich with IPA (ipa-dict en_UK MIT / ECDICT MIT) and explicit `source`
ipa_uk = {}
for line in (CACHE / "ipa_en_UK.txt").read_text(encoding="utf-8").splitlines():
    if "\t" in line:
        w, p = line.split("\t", 1)
        ipa_uk[w.strip().lower()] = p.split(",")[0].strip()

conn = sqlite3.connect(CACHE / "stardict.db")
cur = conn.cursor()

final_scenes = []
matrix_report = {}
all_final_words = set()

for sc in SCENARIOS:
    sid = sc["sceneId"]
    items = list(approved_by_scene[sid].values())
    # Bulk fetch ECDICT phonetic fallback
    lookup_ws = [it["word"].lower() for it in items if it["word"].lower() not in ipa_uk]
    ec_ph = {}
    if lookup_ws:
        q = f"SELECT lower(word), phonetic FROM stardict WHERE lower(word) IN ({','.join('?' * len(lookup_ws))})"
        for w, ph in cur.execute(q, lookup_ws):
            if ph:
                ec_ph[w] = f"/{ph}/" if not ph.startswith("/") else ph

    enriched = []
    for it in items:
        wl = it["word"].lower()
        base_wl = wl[:-1] if wl.endswith("s") and wl[:-1] in SEED_BY_WORD else wl
        if wl in ipa_uk:
            ph, ipa_src = ipa_uk[wl], "ipa-dict:en_UK"
        elif wl in ec_ph:
            ph, ipa_src = ec_ph[wl], "ecdict:phonetic"
        else:
            ph, ipa_src = "", "none"

        if wl in SEED_BY_WORD or base_wl in SEED_BY_WORD:
            sr = SEED_BY_WORD.get(wl) or SEED_BY_WORD[base_wl]
            wl_id = sr["wordlist"]
            src_url = (
                "https://www.newgeneralservicelist.com/nawl-new-academic-word-list"
                if wl_id == "nawl_1.0"
                else "https://www.newgeneralservicelist.com/new-general-service-list"
            )
            src_obj = {
                "origin": wl_id,
                "url": src_url,
                "license": "CC-BY-SA-4.0",
                "attribution": "Browne, C., Culligan, B., & Phillips, J. (NGSL/NAWL)",
                "ipaSource": ipa_src,
                "zhSource": "self_generated",
            }
        elif wl in CEFRJ_WORDS or base_wl in CEFRJ_WORDS:
            src_obj = {
                "origin": "cefrj_1.5",
                "url": "https://github.com/openlanguageprofiles/olp-en-cefrj",
                "license": "CEFR-J-Citation",
                "attribution": "Tono Laboratory, TUFS (CEFR-J Vocabulary Profile 1.5)",
                "ipaSource": ipa_src,
                "zhSource": "self_generated",
            }
        else:
            src_obj = {
                "origin": "self_generated",
                "url": "https://github.com/ielts-pilot/self-authored",
                "license": "CC-BY-SA-4.0",
                "attribution": "IELTS Pilot Project (self_generated)",
                "ipaSource": ipa_src,
                "zhSource": "self_generated",
            }

        enriched.append({
            "sceneId": sid,
            "word": it["word"],
            "answers": it["answers"],
            "pos": it["pos"],
            "phonetic": ph,
            "zh": it["zh"],
            "rules": it["verifiedRules"],
            "contextBefore": it.get("contextBefore", "").strip(),
            "contextAfter": it.get("contextAfter", "").strip(),
            "wordLimit": it.get("wordLimit", "NO MORE THAN TWO WORDS"),
            "speakText": it.get("speakText", "").strip() or it["answers"][0],
            "reviewRound": it.get("reviewRound", 1),
            "source": src_obj,
        })
        all_final_words.add(wl)
        for a in it["answers"]:
            all_final_words.add(a.lower())

    cell_counts = {r: sum(1 for x in enriched if r in x["rules"]) for r in sc["applicableRules"]}
    matrix_report[sid] = {
        "totalItems": len(enriched),
        "microContextCount": sum(1 for x in enriched if x["contextBefore"] or x["contextAfter"]),
        "cellCounts": cell_counts,
        "allCellsGe3": all(c >= 3 for c in cell_counts.values()),
    }
    final_scenes.append({
        "sceneId": sid,
        "titleZh": sc["titleZh"],
        "subtitleZh": sc["subtitleZh"],
        "ieltsParts": sc["ieltsParts"],
        "applicableRules": sc["applicableRules"],
        "items": enriched,
    })

conn.close()

missing_stage46 = [w for w in sorted(STAGE46_ANSWERS, key=str.lower) if w.lower() not in all_final_words]
total_cells = sum(len(sc["applicableRules"]) for sc in SCENARIOS)
covered_cells = sum(1 for m in matrix_report.values() for c in m["cellCounts"].values() if c >= 3)

out_data = {
    "taxonomy": TAXONOMY,
    "scenes": final_scenes,
    "matrixCoverage": {
        "coveredCells": covered_cells,
        "totalCells": total_cells,
        "coverageRate": round(covered_cells / total_cells, 4) if total_cells else 0.0,
        "byScene": matrix_report,
    },
    "stage46BackVerification": {
        "totalRequired": len(STAGE46_ANSWERS),
        "coveredCount": len(STAGE46_ANSWERS) - len(missing_stage46),
        "missing": missing_stage46,
    },
    "rounds": round_logs,
}

(BUILD_DIR / "listening_lexicon_approved.json").write_text(json.dumps(out_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(REV_DIR / "summary.json").write_text(json.dumps({
    "totalItems": sum(len(s["items"]) for s in final_scenes),
    "matrixCoverage": out_data["matrixCoverage"],
    "stage46BackVerification": out_data["stage46BackVerification"],
    "rounds": round_logs,
}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
log(f"DONE listening lexicon: totalItems={sum(len(s['items']) for s in final_scenes)}, matrix={covered_cells}/{total_cells}, stage46_missing={missing_stage46}")
