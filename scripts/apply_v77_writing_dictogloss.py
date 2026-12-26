#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Applies §9-approved `writing_model_paragraphs.json` into:
  1. `web/public/packs/starter_public.json` (via `scripts/build_starter_pack.py`)
  2. `web/public/packs/v6/stage_5.json` (adds 1 `dictogloss` drill per lesson L5.1..L5.12, idempotent)
  3. `web/public/packs/v6/manifest.json` (updates L5.1..L5.12 `drillCount`, `contentVersions`, and `version`)

Also verifies §9.5 Stage 5 non-regression (`new_drill_count >= 6` for every lesson in Stage 5).
"""

from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT / "scripts") not in sys.path:
    sys.path.insert(0, str(ROOT / "scripts"))
from v6_data.stage5_6 import LESSONS_STAGE_5_6_V6  # noqa: E402
BUILD_JSON = ROOT / "scripts" / "resources" / "build" / "writing_model_paragraphs.json"
STARTER_JSON = ROOT / "web" / "public" / "packs" / "starter_public.json"
STAGE5_JSON = ROOT / "web" / "public" / "packs" / "v6" / "stage_5.json"
MANIFEST_JSON = ROOT / "web" / "public" / "packs" / "v6" / "manifest.json"


def sha256_short(payload: object) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


LESSON_TO_TARGET: dict[str, tuple[str, str, str]] = {
    "L5.1": ("starter:write:0002", "body1", "Task 1 分组柱状图核心对比段复原"),
    "L5.2": ("starter:write:0001", "body1", "Task 1 动态双线交叉反超段复原"),
    "L5.3": ("starter:write:0003", "body1", "Task 1 静态表格高占比组聚类段复原"),
    "L5.4": ("starter:write:0007", "body1", "Task 1 港口地图方位与改造被动段复原"),
    "L5.5": ("starter:write:0006", "body1", "Task 1 市政雨水收集工序流程段复原"),
    "L5.6": ("starter:write:0008", "body2", "Task 2 回应 rather than 预算取舍段复原"),
    "L5.7": ("starter:write:0011", "body1", "Task 2 燃油税价格弹性因果推导段复原"),
    "L5.8": ("starter:write:0012", "body1", "Task 2 历史建筑不可再生价值论证段复原"),
    "L5.9": ("starter:write:0010", "body2", "Task 2 双边讨论基础学科长远价值段复原"),
    "L5.10": ("starter:write:0009", "body2", "Task 2 远程办公核心优势压过弊端段复原"),
    "L5.11": ("starter:write:0013", "body2", "Task 2 降低再犯率靶向矫正措施段复原"),
    "L5.12": ("starter:write:0014", "body2", "Task 2 算法回音室与标题党消极后果段复原"),
}


def pick_paragraph(
    writing_by_id: dict[str, dict],
    preferred_id: str,
    preferred_role: str,
    task_type: str,
) -> tuple[str, dict]:
    cand_item = writing_by_id.get(preferred_id)
    if cand_item and cand_item.get("modelParagraphs"):
        for p in cand_item["modelParagraphs"]:
            if p["role"] == preferred_role:
                return preferred_id, p
        return preferred_id, cand_item["modelParagraphs"][0]

    # Fallback if preferred prompt was skipped by §9 3-round gate
    for iid, item in writing_by_id.items():
        if item["taskType"] == task_type and item.get("modelParagraphs"):
            for p in item["modelParagraphs"]:
                if p["role"] in ("body1", "body2"):
                    return iid, p
            return iid, item["modelParagraphs"][0]
    raise RuntimeError(f"No §9-approved modelParagraphs available for {task_type}")


def main() -> None:
    if not BUILD_JSON.exists():
        print(f"❌ Missing {BUILD_JSON}", file=sys.stderr)
        sys.exit(1)

    # 1. Rebuild starter_public.json cleanly
    subprocess.run([sys.executable, str(ROOT / "scripts" / "build_starter_pack.py")], check=True)
    starter = json.loads(STARTER_JSON.read_text(encoding="utf-8"))
    writing_by_id = {w["itemId"]: w for w in starter["writing"]}

    # 2. Update Stage 5 lessons with 1 dictogloss drill per lesson + synced star3Homework (idempotent)
    stage5 = json.loads(STAGE5_JSON.read_text(encoding="utf-8"))
    stage5_hw_by_id = {
        l["lessonId"]: l["star3Homework"]
        for l in LESSONS_STAGE_5_6_V6
        if l.get("stageId") == "stage_5"
    }
    lesson_drill_counts: dict[str, int] = {}

    for lesson in stage5["lessons"]:
        lid = lesson["lessonId"]
        if lid in stage5_hw_by_id:
            lesson["star3Homework"] = stage5_hw_by_id[lid]
        base_drills = [d for d in lesson["scaffoldedDrills"] if d.get("kind") != "dictogloss"]
        old_non_dictogloss_cnt = len(base_drills)
        assert old_non_dictogloss_cnt >= 6, f"§9.5 baseline check failed on {lid}: {old_non_dictogloss_cnt} < 6"

        pref_id, pref_role, title = LESSON_TO_TARGET[lid]
        expected_task = "task1" if lesson.get("arenaJumpModule") == "writing_task1" else "task2"
        chosen_id, chosen_para = pick_paragraph(writing_by_id, pref_id, pref_role, expected_task)

        dictogloss_drill = {
            "kind": "dictogloss",
            "title": title,
            "promptId": chosen_id,
            "taskType": expected_task,
            "readSeconds": 75,
            "paragraph": chosen_para,
            "source": {
                "origin": "self_generated",
                "license": "CC-BY-SA-4.0",
                "attribution": "IELTS Pilot Project (self_generated)",
            },
        }
        lesson["scaffoldedDrills"] = base_drills + [dictogloss_drill]
        lesson_drill_counts[lid] = len(lesson["scaffoldedDrills"])
        assert lesson_drill_counts[lid] >= old_non_dictogloss_cnt + 1

    stage5_no_ver = {k: v for k, v in stage5.items() if k != "version"}
    stage5["version"] = f"7.7.0-{sha256_short(stage5_no_ver)}"
    STAGE5_JSON.write_text(json.dumps(stage5, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 3. Sync manifest.json lessonIndex.drillCount, contentVersions, and version
    manifest = json.loads(MANIFEST_JSON.read_text(encoding="utf-8"))
    for entry in manifest["lessonIndex"]:
        if entry["lessonId"] in lesson_drill_counts:
            entry["drillCount"] = lesson_drill_counts[entry["lessonId"]]
        if entry["lessonId"] in stage5_hw_by_id:
            entry["star3Homework"] = stage5_hw_by_id[entry["lessonId"]]

    manifest["contentVersions"]["starter_public"] = starter["version"]
    manifest["contentVersions"]["stage_5"] = stage5["version"]
    manifest_no_ver = {k: v for k, v in manifest.items() if k != "version"}
    manifest["version"] = f"7.7.0-{sha256_short(manifest_no_ver)}"
    MANIFEST_JSON.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    approved_cnt = sum(1 for w in starter["writing"] if len(w.get("modelParagraphs", [])) >= 4)
    print("==================================================================")
    print(f"✅ Applied V7.7 F-B Writing Dictogloss to packs!")
    print(f"   • Approved Writing Prompts with modelParagraphs : {approved_cnt} / {len(starter['writing'])}")
    print(f"   • starter_public.json version                   : {starter['version']}")
    print(f"   • stage_5.json version (7 drills x 12 lessons)  : {stage5['version']}")
    print(f"   • manifest.json version                         : {manifest['version']}")
    print("==================================================================")


if __name__ == "__main__":
    main()
