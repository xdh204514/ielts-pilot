#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V9 — Clean 8-Domain Academic & Practical Collocations Bank with Bilingual Examples.

Provides:
  - `WRITING_COLLOCATION_DOMAINS` (8 x 38 = 304 British-English collocations: `wcolloc_d01` Task 1
    data/maps/processes sunk to L3-IELTS + `wcolloc_d02..d08` 266 universal academic collocations)
  - `build_collocation_bilingual_example(domain_id, idx, phrase, zh)` producing 100% authentic
    British-English `exampleEn`, `exampleZh`, and anti-spoiler `clozeSentence` (`________`).
"""

from __future__ import annotations

import re
import sys
from pathlib import Path
from typing import Dict, Tuple

_BUILD_DIR = Path(__file__).resolve().parent.parent / "resources" / "build"
if str(_BUILD_DIR) not in sys.path:
    sys.path.insert(0, str(_BUILD_DIR))

from collocations_v71_candidate import (  # noqa: E402
    COLLOCATIONS_SOURCE_META,
    WRITING_COLLOCATION_DOMAINS,
)

# Backwards-compatible alias
TEN_THEME_COLLOCATIONS = WRITING_COLLOCATION_DOMAINS

# Special phrase overrides where subject semantics must match chart/process/map/legal voice
_EXPLICIT_PHRASE_FRAMES: Dict[str, Tuple[str, str]] = {
    # Domain 1: Chart subjects
    "illustrate shifts in household spending": (
        "The two bar charts {phrase} across four decades.",
        "这两张柱状图在四十年跨度内{zh}。",
    ),
    "reveal a stark disparity between regions": (
        "Recent regional surveys {phrase} in broadband access.",
        "近期区域调查在宽带覆盖方面{zh}。",
    ),
    "represent a twofold gap between the two cities": (
        "The final figures {phrase} in commuter rail capacity.",
        "末期数据在市域铁路运力上{zh}。",
    ),
    "comprise six distinct stages of production": (
        "Modern glass recycling plants {phrase} from sorting to moulding.",
        "现代玻璃回收工厂从分拣到成型共{zh}。",
    ),
    "outnumber rural residents by a wide margin": (
        "By the final decade, urban commuters {phrase} across the province.",
        "到最后一个十年，全省城市通勤者已{zh}。",
    ),
    # Domain 1: Map redevelopment (planner / council subject)
    "demolish disused factories to make way for flats": (
        "Under the harbour renewal plan, municipal planners {phrase} along the riverfront.",
        "在港区更新规划下，市政规划部门在沿江地带{zh}。",
    ),
    "repurpose brick warehouses into art galleries": (
        "Over the past decade, coastal towns have begun to {phrase} for residents and visitors.",
        "过去十年间，沿海城镇已开始面向居民与游客{zh}。",
    ),
    "redevelop former dockyards for public leisure": (
        "City authorities plan to {phrase} while keeping historic cranes intact.",
        "市政部门计划在完好保留历史起重机的同时{zh}。",
    ),
    "clear eastern woodland to construct sports courts": (
        "According to the revised map, developers {phrase} near the campus entrance.",
        "根据修订后的平面图，开发方在校区入口旁{zh}。",
    ),
    "extend the coastal railway line southward": (
        "Regional transport engineers {phrase} to connect two harbour towns.",
        "区域交通工程师{zh}，以连通两座海港城镇。",
    ),
    "convert a traffic road into a pedestrian zone": (
        "During the town-centre redesign, local authorities {phrase} lined with small shops.",
        "在市中心改造期间，地方政府在沿街商铺旁{zh}。",
    ),
    "preserve historic landmarks intact along the coast": (
        "Strict planning rules require builders to {phrase} during port expansion.",
        "严格的规划条例要求建设方在港口扩建期间{zh}。",
    ),
    "construct a footbridge adjacent to the main pier": (
        "Civil engineers {phrase} so pedestrians can cross the harbour safely.",
        "土木工程师{zh}，方便行人安全穿行港区。",
    ),
    "replace former industrial yards with landscaped parks": (
        "Ambitious regeneration schemes {phrase} for nearby families.",
        "力度可观的城市更新项目面向周边家庭{zh}。",
    ),
    # Domain 1: Manufacturing / treatment process steps
    "extract raw clay from open quarry sites": (
        "In the initial stage, mechanical diggers {phrase} before crushing begins.",
        "在初始阶段，机械挖掘机在粉碎工序开始前先{zh}。",
    ),
    "purify collected rainwater through layered filters": (
        "Modern treatment units {phrase} made of sand and charcoal.",
        "现代水处理装置利用砂石与木炭{zh}。",
    ),
    "heat crushed glass inside a high-temperature furnace": (
        "During the melting stage, operators {phrase} until it becomes molten.",
        "在熔化阶段，操作人员{zh}直至其呈熔融态。",
    ),
    "condense rising vapour into liquid water": (
        "Cooling coils at the top of the chamber {phrase} for clean storage.",
        "腔体顶部的冷却盘管{zh}以便洁净储存。",
    ),
    "distribute finished goods to regional retailers": (
        "In the final stage, electric lorries {phrase} across neighbouring cities.",
        "在最后阶段，电动货车面向周边城市{zh}。",
    ),
    "separate crushed material through automated screens": (
        "Conveyor belts carry fragments forward and {phrase} by particle size.",
        "传送带将碎片向前输送，并按颗粒大小{zh}。",
    ),
    "cool molten glass inside shaped steel moulds": (
        "Automated production lines {phrase} to form sturdy bottles.",
        "自动化生产线{zh}，从而制成坚固瓶体。",
    ),
    # Domain 8: Non-agentive legal subject
    "serve as a clear legal deterrent against fraud": (
        "Transparent audits and proportionate fines {phrase} in public procurement.",
        "透明审计与相称罚金在公共采购领域能够{zh}。",
    ),
}

_D01_TREND_FRAMES: Tuple[Tuple[str, str], ...] = (
    (
        "Over the surveyed period, renewable energy outputs {phrase}, reshaping the national mix.",
        "在整个统计周期内，可再生能源产出{zh}，重塑了全国能源结构。",
    ),
    (
        "According to the annual dataset, suburban rail journeys {phrase} despite fuel price shifts.",
        "根据年度数据集，尽管燃料价格波动，市域铁路出行量仍{zh}。",
    ),
    (
        "Between the opening and closing benchmarks, clean technology exports {phrase}.",
        "在起止基准年份之间，清洁技术出口额{zh}。",
    ),
    (
        "Across most metropolitan regions, electric bus fleets {phrase} in official transport reports.",
        "在多数大都市区，官方交通报告中的电动公交车队规模{zh}。",
    ),
)

_DOMAIN_POLICY_FRAMES: Dict[str, Tuple[Tuple[str, str], ...]] = {
    "wcolloc_d02": (
        (
            "Forward-looking municipal councils {phrase} to improve everyday urban life.",
            "富有远见的市政议会会{zh}，以改善市民日常生活品质。",
        ),
        (
            "Well-governed metropolitan authorities aim to {phrase} over the next decade.",
            "治理良好的大都市主管部门力求在未来十年内{zh}。",
        ),
        (
            "Regional transport planners can {phrase} when long-term budgets remain stable.",
            "当长期预算保持稳定时，区域交通规划者能够{zh}。",
        ),
        (
            "Civic planners increasingly seek to {phrase} in rapidly growing districts.",
            "在新兴快速发展的片区，城市规划人员正日益致力于{zh}。",
        ),
    ),
    "wcolloc_d03": (
        (
            "Coordinated environmental policies help nations {phrase} before damage becomes permanent.",
            "协同一致的环保政策有助于各国在损害不可逆转之前{zh}。",
        ),
        (
            "Responsible governments and industries must {phrase} over the coming decades.",
            "负责任的政府与产业界必须在未来数十年间{zh}。",
        ),
        (
            "Regional conservation agencies work closely with residents to {phrase}.",
            "区域生态保护机构与当地居民密切协作，共同{zh}。",
        ),
        (
            "Practical climate strategies enable coastal and rural communities to {phrase}.",
            "务实的气候应对策略使沿海与乡村社区能够{zh}。",
        ),
    ),
    "wcolloc_d04": (
        (
            "Well-designed school curricula aim to {phrase} rather than rewarding mechanical drills.",
            "设计优良的学校课程体系致力于{zh}，而非一味奖励机械刷题。",
        ),
        (
            "Progressive education ministries work to {phrase} across diverse regions.",
            "积极进取的教育主管部门努力在不同地区{zh}。",
        ),
        (
            "Experienced teachers and school leaders consistently {phrase} in daily practice.",
            "经验丰富的教师与学校管理者在日常教学中坚持{zh}。",
        ),
        (
            "Public investment in schools helps communities {phrase} for the next generation.",
            "对学校的公共投入有助于社区面向下一代{zh}。",
        ),
    ),
    "wcolloc_d05": (
        (
            "Thoughtful digital governance can {phrase} without stifling useful innovation.",
            "周密的数字治理能够在不扼杀有益创新的前提下{zh}。",
        ),
        (
            "Modern organisations and educators increasingly {phrase} in daily workflows.",
            "现代机构与教育工作者正日益在日常工作流中{zh}。",
        ),
        (
            "Independent regulators and civic institutions strive to {phrase} across public platforms.",
            "独立监管机构与公共组织致力于在各大公共平台上{zh}。",
        ),
        (
            "Responsible technology teams {phrase} before deploying large-scale systems.",
            "负责任的技术团队会在大规模部署系统之前{zh}。",
        ),
    ),
    "wcolloc_d06": (
        (
            "Resilient employers and regional policymakers {phrase} during periods of structural change.",
            "富有韧性的雇主与区域决策者会在结构转型期{zh}。",
        ),
        (
            "Forward-thinking organisations aim to {phrase} so teams stay productive and healthy.",
            "有前瞻性的机构致力于{zh}，让团队保持高效与健康。",
        ),
        (
            "Sound employment policies help provincial towns {phrase} over the long term.",
            "稳健的就业政策有助于地方城镇在长期发展中{zh}。",
        ),
        (
            "Mature leadership teams consistently {phrase} across modern workplaces.",
            "成熟的管理团队在现代职场中一贯注重{zh}。",
        ),
    ),
    "wcolloc_d07": (
        (
            "Evidence-based public health programmes {phrase} across both cities and rural counties.",
            "循证公共卫生项目在城市与乡村地区同步{zh}。",
        ),
        (
            "Health authorities and community clinics work together to {phrase}.",
            "卫生主管部门与社区诊所携手合作，共同{zh}。",
        ),
        (
            "Preventive medical initiatives enable families to {phrase} before chronic illness develops.",
            "预防性医疗举措帮助家庭在慢性病形成之前{zh}。",
        ),
        (
            "Sustainable healthcare reforms aim to {phrase} for ageing populations.",
            "可持续的医疗改革致力于面向老龄化人群{zh}。",
        ),
    ),
    "wcolloc_d08": (
        (
            "Fair legal institutions and civic partnerships {phrase} to strengthen social trust.",
            "公正的法律制度与社会协作机制通过{zh}来增强社会信任。",
        ),
        (
            "Cultural agencies and municipal leaders collaborate to {phrase} for future citizens.",
            "文化机构与市政管理者通力合作，为后代公民{zh}。",
        ),
        (
            "Constructive international and local frameworks help societies {phrase}.",
            "富有建设性的国际与地方机制有助于社会各界{zh}。",
        ),
        (
            "Responsible public institutions strive to {phrase} while respecting civic rights.",
            "负责任的公共机构在尊重公民权利的同时努力{zh}。",
        ),
    ),
}


def build_collocation_bilingual_example(
    domain_id: str,
    idx: int,
    phrase: str,
    zh: str,
) -> Dict[str, str]:
    clean_phrase = phrase.strip()
    clean_zh = zh.strip()

    if clean_phrase in _EXPLICIT_PHRASE_FRAMES:
        en_tpl, zh_tpl = _EXPLICIT_PHRASE_FRAMES[clean_phrase]
    elif domain_id == "wcolloc_d01":
        en_tpl, zh_tpl = _D01_TREND_FRAMES[idx % len(_D01_TREND_FRAMES)]
    else:
        frames = _DOMAIN_POLICY_FRAMES[domain_id]
        en_tpl, zh_tpl = frames[idx % len(frames)]

    example_en = en_tpl.format(phrase=clean_phrase)
    example_zh = zh_tpl.format(zh=clean_zh)
    cloze_sentence = re.sub(
        re.escape(clean_phrase),
        "________",
        example_en,
        count=1,
        flags=re.IGNORECASE,
    )
    assert "________" in cloze_sentence, f"Failed to build clozeSentence for {clean_phrase!r}"
    return {
        "exampleEn": example_en,
        "exampleZh": example_zh,
        "clozeSentence": cloze_sentence,
    }
