#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8.3b Immersion Library Builder & Local Kokoro-82M Audio Pipeline.

Builds:
  - web/public/audio/v8/immersion/<articleId>.mp3 (64kbps mono 24kHz, <= 2 MB)
  - web/public/packs/v8/immersion_library.json (with exact sentence-level `cues`)

Usage:
  # 1. Canary run (2 articles: 1 A2 + 1 B2) + Whisper WER check
  python3 scripts/build_v83b_immersion_library.py --canary --verify-whisper

  # 2. Full 16-article build + Whisper WER spot-check
  python3 scripts/build_v83b_immersion_library.py --verify-whisper
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import struct
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any, Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts" / "resources" / "fetch" / "cache"
TOOLS = ROOT / "scripts" / "resources" / "fetch" / "tools"
BUILD_DIR = ROOT / "scripts" / "resources" / "build"
WORK_DIR = CACHE / "immersion_work"

PACK_OUT = ROOT / "web" / "public" / "packs" / "v8" / "immersion_library.json"
AUDIO_OUT_DIR = ROOT / "web" / "public" / "audio" / "v8" / "immersion"

NODE_BIN = (
    "/Users/xudehui/.local/node/bin/node"
    if Path("/Users/xudehui/.local/node/bin/node").exists()
    else (shutil.which("node") or "node")
)
FFMPEG_BIN = str(TOOLS / "node_modules" / "ffmpeg-static" / "ffmpeg")
AUDIO_PYTHON = str(TOOLS / "audio_venv" / "bin" / "python")

GENRE_META: List[Dict[str, str]] = [
    {
        "genreId": "workplace_life",
        "title": "现代职场与实用生活",
        "subtitle": "高效沟通、习惯养成、健康科普与工作决策",
    },
    {
        "genreId": "science_society",
        "title": "科技、心理与社会观察",
        "subtitle": "自然科学、城市生态、认知心理与全球社会议题",
    },
    {
        "genreId": "speeches_opinion",
        "title": "经典演讲与深度观点",
        "subtitle": "结构化观点短讲与公有领域经典名篇核心段",
    },
    {
        "genreId": "stories_essays",
        "title": "经典短篇与人文随笔",
        "subtitle": "Project Gutenberg 公有领域名家故事与哲理随笔",
    },
]

# Full 16-article matrix: 4 genres x 4 CEFR tiers (A2, B1, B2, C1).
# Every item is strictly 180-420 words and uses verified PD / CC BY / CC BY-SA 4.0 licenses (zero ND/NC).
ARTICLES: List[Dict[str, Any]] = [
    # ==================== 1. workplace_life (A2 / B1 / B2 / C1) ====================
    {
        "articleId": "imm_work_a2",
        "title": "Writing Clear Emails at Work",
        "zhTitle": "职场邮件怎么写才清楚高效",
        "genre": "workplace_life",
        "cefr": "A2",
        "topicTag": "work_economy",
        "estimatedMinutes": 12,
        "voiceSlot": "us_female",
        "summaryZh": "介绍四个实用原则，帮助你在日常工作中写出主题明确、重点突出、便于同事快速回复的英文邮件。",
        "text": (
            "Many office workers spend over two hours every day reading and writing emails. "
            "When an email is long and messy, busy teammates often miss the main point or delay their reply. "
            "Writing a clear message is a simple habit that saves time for everyone on your team.\n\n"
            "First, always start with a specific subject line. "
            "Instead of writing \"Quick question\" or \"Update,\" tell the reader what the email is about, "
            "such as \"Design review moved to Thursday at 3 PM.\" "
            "A clear title helps people find your message later when they search their inbox.\n\n"
            "Second, put your main request in the first two sentences. "
            "Do not hide an important deadline at the bottom of a long paragraph. "
            "If you need a colleague to check a file, write the file name, what you want them to review, "
            "and when you need their feedback.\n\n"
            "Third, keep paragraphs short and use bullet points when you list dates or tasks. "
            "White space makes an email much easier to scan on a phone screen. "
            "Finally, read your message once before you press send. "
            "Check that you attached the right document and used a polite closing line. "
            "Clear writing shows respect for other people's time and helps projects move forward smoothly."
        ),
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "attribution": "IELTS Pilot Original Workplace Reading (CC BY-SA 4.0)",
        },
    },
    {
        "articleId": "imm_work_b1",
        "title": "Why Consistent Sleep Protects Daily Focus",
        "zhTitle": "为什么规律睡眠能稳住白天的专注力",
        "genre": "workplace_life",
        "cefr": "B1",
        "topicTag": "health",
        "estimatedMinutes": 14,
        "voiceSlot": "uk_female",
        "summaryZh": "改编自美国国立卫生研究院（NIH）公有领域睡眠健康指南，说明规律作息如何影响记忆巩固、判断力与情绪稳定。",
        "text": (
            "Many adults treat sleep as optional time that can be trimmed whenever work deadlines pile up. "
            "Yet health researchers emphasize that regular, high-quality sleep is an active biological process "
            "rather than passive rest. "
            "While you sleep, your brain sorts new information from the day and strengthens the pathways "
            "that support learning, problem solving, and emotional balance.\n\n"
            "When people lose even one or two hours of sleep for several nights in a row, "
            "the effects build up quietly. "
            "Reaction times become slower, small mistakes increase, and complex tasks feel far harder than usual. "
            "Because tired people often underestimate how much their focus has dropped, "
            "they may continue working late while achieving less than they would after a full night of rest.\n\n"
            "According to public health guidance, most adults perform best with seven to nine hours of sleep each night. "
            "Keeping a steady wake-up time, even on weekends, helps anchor the body's internal clock. "
            "Getting natural daylight in the morning and dimming bright screens an hour before bed "
            "also send clear signals that prepare the brain for rest.\n\n"
            "Small adjustments during the day matter as well. "
            "Avoiding caffeine in the late afternoon, keeping the bedroom cool and quiet, "
            "and writing down tomorrow's tasks before lying down can reduce racing thoughts. "
            "Treating sleep as part of your daily schedule is one of the simplest ways to protect long-term energy and health."
        ),
        "source": {
            "origin": "U.S. NIH NHLBI Health Topics (adapted)",
            "license": "Public Domain",
            "attribution": "Adapted from National Heart, Lung, and Blood Institute (U.S. NIH, Public Domain)",
            "url": "https://www.nhlbi.nih.gov/health/sleep/why-sleep-important",
        },
    },
    {
        "articleId": "imm_work_b2",
        "title": "Running Meetings That Actually Lead to Decisions",
        "zhTitle": "如何开出真正能落地的团队决策会",
        "genre": "workplace_life",
        "cefr": "B2",
        "topicTag": "work_economy",
        "estimatedMinutes": 16,
        "voiceSlot": "us_male",
        "summaryZh": "剖析低效会议的常见症结，提供会前书面背景、明确决策人以及会后行动清单三步实用方法。",
        "text": (
            "Across modern organizations, few workplace complaints are as universal as calendar fatigue. "
            "Professionals frequently move from one video call to the next without enough uninterrupted time "
            "to complete the projects those meetings were meant to coordinate. "
            "The root cause is rarely a lack of goodwill; rather, many teams treat meetings as the default channel "
            "for sharing routine status updates that could have been read in three minutes.\n\n"
            "Effective teams draw a sharp boundary between broadcasting information and making a live decision. "
            "Before scheduling a discussion, the organizer should circulate a short written brief outlining the problem, "
            "two or three realistic options, and the specific question that needs resolution. "
            "When participants read the context beforehand, the opening ten minutes are no longer wasted on background storytelling.\n\n"
            "During the meeting itself, clarity about roles prevents circular debate. "
            "Every agenda item should name a single decision owner who listens carefully to dissenting evidence "
            "but remains accountable for choosing a direction before time runs out. "
            "Inviting only the colleagues who contribute expertise or carry out the result keeps conversations candid and concise.\n\n"
            "Finally, a meeting is unfinished until its outcomes are written down in plain language. "
            "A brief recap listing what was decided, who owns each next step, and when progress will be checked "
            "eliminates confusion after people disconnect. "
            "When meetings are reserved for genuine trade-offs, teams gain both faster alignment and quieter afternoons for deep work."
        ),
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "attribution": "IELTS Pilot Original Workplace Reading (CC BY-SA 4.0)",
        },
    },
    {
        "articleId": "imm_work_c1",
        "title": "Decision Hygiene: Separating Evidence from Assumption",
        "zhTitle": "决策卫生：在复杂判断中区分事实与假设",
        "genre": "workplace_life",
        "cefr": "C1",
        "topicTag": "data_process",
        "estimatedMinutes": 18,
        "voiceSlot": "uk_male",
        "summaryZh": "探讨团队在关键项目评审中如何借助结构化决策日志、独立匿名评估与事前验尸机制减少隐性偏误。",
        "text": (
            "Experienced leaders often assume that flawed strategic choices stem from insufficient data. "
            "In practice, high-stakes errors just as frequently arise from noisy judgment: two equally capable teams "
            "examining identical figures can reach contradictory conclusions depending on which anecdote was mentioned first. "
            "To counter these subtle distortions, disciplined organizations cultivate decision hygiene, "
            "a set of repeatable habits designed to inspect reasoning before commitments become irreversible.\n\n"
            "The first habit is maintaining an explicit decision log that distinguishes verified metrics from working assumptions. "
            "When a team records not only what it chose, but also what evidence would prove the forecast wrong, "
            "future reviewers can evaluate the quality of the reasoning rather than judging solely by lucky or unlucky outcomes. "
            "Without such records, hindsight bias quietly rewrites institutional memory.\n\n"
            "A second safeguard is collecting independent assessments prior to group debate. "
            "When senior voices speak first, junior analysts naturally anchor their estimates to the prevailing view, "
            "depriving the group of valuable skepticism. "
            "Asking each contributor to submit a brief written estimate independently preserves diverse perspectives "
            "and surfaces hidden disagreements early.\n\n"
            "Equally valuable is the pre-mortem exercise, in which participants imagine that a proposed initiative has failed "
            "twelve months later and work backward to explain why. "
            "By legitimizing constructive doubt before launch, teams uncover operational bottlenecks while adjustments remain inexpensive. "
            "Ultimately, sound judgment is less a private gift than an engineered process that protects clarity under uncertainty."
        ),
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "attribution": "IELTS Pilot Original Workplace Essay (CC BY-SA 4.0)",
        },
    },
    {
        "articleId": "imm_work_email_b1",
        "title": "Following Up Politely on Delayed Project Deliverables",
        "zhTitle": "如何得体跟进延期的跨部门工作交付物",
        "genre": "workplace_life",
        "cefr": "B1",
        "topicTag": "work_economy",
        "estimatedMinutes": 13,
        "voiceSlot": "uk_female",
        "summaryZh": "解析跨团队协作中催推进度而不伤和气的实用邮件结构：重申背景节点、询问具体卡点并提供可执行的替代日期。",
        "text": (
            "Waiting on an overdue file from another department is one of the most awkward situations in office communication. "
            "If you send a blunt message asking why the work is late, colleagues often become defensive. "
            "On the other hand, staying silent puts your own project schedule at serious risk.\n\n"
            "A well-structured follow-up email solves both problems by focusing on shared progress rather than blame. "
            "Begin by replying in the original email thread so the recipient immediately sees the agreed context and attachment history. "
            "In your opening sentence, state the exact deliverable you are waiting for and explain how it connects to the next milestone, "
            "such as preparing Thursday's client demonstration.\n\n"
            "Next, make it easy for your teammate to respond honestly if priorities have shifted. "
            "Instead of asking an open question like \"Any update?\" offer a concrete check-in: "
            "ask whether Friday noon is realistic or whether a partial draft is ready for early review today. "
            "Giving two clear options lowers the mental effort required to reply.\n\n"
            "Finally, close by asking if any missing information from your side is blocking their progress. "
            "Assuming good intentions keeps working relationships warm while signalling that the timeline still matters."
        ),
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "attribution": "IELTS Pilot Original Workplace Communication Reading (CC BY-SA 4.0)",
        },
    },
    {
        "articleId": "imm_work_comm_b2",
        "title": "Giving Constructive Feedback in Document and Project Reviews",
        "zhTitle": "如何在文档与方案评审中给出建设性反馈",
        "genre": "workplace_life",
        "cefr": "B2",
        "topicTag": "work_economy",
        "estimatedMinutes": 15,
        "voiceSlot": "us_male",
        "summaryZh": "介绍跨职能方案与文档评审中的三条沟通准则：评价文档而非作者、区分阻塞性缺陷与风格偏好、附带可落地的改写建议。",
        "text": (
            "Written peer reviews are essential for catching blind spots before a proposal reaches external stakeholders. "
            "However, poorly phrased comments can turn a routine quality check into unnecessary friction. "
            "Because written remarks lack vocal warmth and facial cues, brief criticisms often sound harsher on screen than the reviewer intended.\n\n"
            "Skilled collaborators follow three practical habits when leaving asynchronous feedback. "
            "First, comment on the document's effect on the reader rather than judging the author's ability. "
            "Writing \"First-time readers may miss the budget limit in paragraph three\" invites problem solving, "
            "whereas \"You explained the budget poorly\" triggers defensiveness.\n\n"
            "Second, label the weight of each suggestion clearly. "
            "When minor wording preferences are mixed together with critical factual errors, authors struggle to see what truly requires revision before launch. "
            "Marking whether a note is a blocking issue, an optional polish, or a clarifying question helps teammates allocate their editing time wisely.\n\n"
            "Third, pair every major critique with a concrete direction forward. "
            "Pointing out a vague conclusion is helpful, yet proposing a short example sentence or outlining the missing metric moves the draft toward completion. "
            "Thoughtful feedback strengthens both the final deliverable and mutual trust across the team."
        ),
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "attribution": "IELTS Pilot Original Workplace Communication Reading (CC BY-SA 4.0)",
        },
    },

    # ==================== 2. science_society (A2 / B1 / B2 / C1) ====================
    {
        "articleId": "imm_sci_a2",
        "title": "How Green Roofs Cool Busy Cities",
        "zhTitle": "屋顶绿化如何帮拥挤城市降温",
        "genre": "science_society",
        "cefr": "A2",
        "topicTag": "city_housing",
        "estimatedMinutes": 12,
        "voiceSlot": "uk_female",
        "summaryZh": "改编自 Simple English Wikipedia，介绍屋顶绿化的基本结构及其缓解城市热岛效应与吸收雨水的实际作用。",
        "text": (
            "A green roof, sometimes called a living roof, is the top of a building covered partly or fully with living plants. "
            "Under the plants, builders place thin layers of soil, a drainage mat, and a waterproof sheet "
            "that keeps rain from leaking into the rooms below. "
            "Green roofs can be added to small garages, family apartments, schools, and large office buildings.\n\n"
            "Modern cities often become much hotter than nearby countryside areas. "
            "Dark roads and flat concrete roofs absorb strong sunlight all day and release heat back into the evening air. "
            "Scientists call this problem the urban heat island effect. "
            "When plants grow on rooftops, their leaves create shade and cool the air around the building.\n\n"
            "Green roofs also help cities handle heavy rainstorms. "
            "Instead of letting rainwater rush straight into crowded street drains, the soil and roots absorb a large part of the water "
            "and release it slowly. "
            "In addition, rooftop plants provide safe resting spots for birds, bees, and butterflies in busy neighborhoods.\n\n"
            "There are two main types of green roofs. "
            "Extensive roofs are light and shallow, so they need very little care and work well on older buildings. "
            "Intensive roofs have deeper soil that can support small trees and walking paths, turning unused rooftops into peaceful city gardens."
        ),
        "source": {
            "origin": "Simple English Wikipedia (adapted)",
            "license": "CC BY-SA 4.0",
            "attribution": "Adapted from Simple English Wikipedia contributors: 'Green roof' and 'Urban heat island' (CC BY-SA 4.0)",
            "url": "https://simple.wikipedia.org/wiki/Green_roof",
        },
    },
    {
        "articleId": "imm_sci_b1",
        "title": "Why Mangrove Forests Matter to Coastal Towns",
        "zhTitle": "红树林为何是沿海城镇的天然防线",
        "genre": "science_society",
        "cefr": "B1",
        "topicTag": "environment",
        "estimatedMinutes": 14,
        "voiceSlot": "us_female",
        "summaryZh": "改编自 Simple English Wikipedia，讲解红树林适应咸水潮汐的独特本领，以及防风消浪与固碳护鱼的生态价值。",
        "text": (
            "Mangroves are hardy trees and shrubs that grow along warm coastlines where rivers meet the salty ocean. "
            "Most land plants quickly die when seawater covers their roots, "
            "yet mangroves have evolved remarkable ways to survive harsh coastal conditions. "
            "Some species filter out most of the salt before water even enters their roots, "
            "while others push extra salt out through tiny pores on the surface of their leaves.\n\n"
            "Because muddy tidal flats contain very little oxygen, many mangroves grow tall arching roots above the waterline. "
            "These tangled roots look like natural stilts and allow the trees to breathe even when high tides flood the shore. "
            "Underwater, that dense web of roots creates a sheltered nursery where young fish, crabs, and shrimp "
            "can hide from larger ocean predators.\n\n"
            "For human communities living near the sea, healthy mangrove forests provide vital protection. "
            "During severe storms and high waves, the thick trunks and roots absorb wave energy "
            "and reduce flooding and coastal erosion. "
            "Scientists have also found that mangrove soils trap large amounts of carbon for centuries, "
            "helping slow down global climate change.\n\n"
            "Despite these benefits, many mangrove areas have been cleared for coastal construction and fish farming. "
            "Today, conservation groups and local governments are working together to replant native trees "
            "and restore these living shields along vulnerable shorelines."
        ),
        "source": {
            "origin": "Simple English Wikipedia (adapted)",
            "license": "CC BY-SA 4.0",
            "attribution": "Adapted from Simple English Wikipedia contributors: 'Mangrove' (CC BY-SA 4.0)",
            "url": "https://simple.wikipedia.org/wiki/Mangrove",
        },
    },
    {
        "articleId": "imm_sci_b2",
        "title": "Why Mars Appears Red: Clues of an Ancient Wet Planet",
        "zhTitle": "火星为何呈现红色：远古液态水的新线索",
        "genre": "science_society",
        "cefr": "B2",
        "topicTag": "technology",
        "estimatedMinutes": 16,
        "voiceSlot": "uk_male",
        "summaryZh": "基于 VOA 科技报道改编，探讨科学家如何通过火星尘埃中的水铁矿成分重新推断火星远古时期的气候与水源。",
        "text": (
            "Scientists may have identified the exact mineral responsible for giving Mars its unmistakable reddish color. "
            "For decades, planetary researchers suspected that hematite, an iron oxide that typically forms in dry conditions, "
            "coated the surface of the Red Planet. "
            "However, new laboratory experiments combined with spacecraft observations point to a different mineral called ferrihydrite.\n\n"
            "Unlike hematite, ferrihydrite forms rapidly in cool, water-rich environments. "
            "Its widespread presence across Martian dust and rock layers strengthens the case that Mars once held abundant liquid water "
            "before shifting into the cold, arid world we observe today. "
            "An international research group led by scientists at Brown University and the University of Bern published these findings "
            "after comparing synthetic Martian dust with data from multiple missions.\n\n"
            "To test their hypothesis, the researchers recreated fine dust mixtures in the laboratory and measured how light bounced off each sample. "
            "They then matched those light patterns against readings captured by NASA's Mars Reconnaissance Orbiter, "
            "European Space Agency orbiters, and robotic rovers exploring the Martian surface. "
            "The spectral signature of ferrihydrite mixed with volcanic basalt matched the spacecraft measurements far more closely than dry hematite alone.\n\n"
            "Because ferrihydrite preserves its chemical structure even after billions of years of extreme dryness, "
            "it acts like a durable archive of ancient Martian weather. "
            "Future sample-return missions could finally test real dust grains on Earth and settle how long Mars remained potentially habitable."
        ),
        "source": {
            "origin": "VOA Learning English (adapted)",
            "license": "Public Domain",
            "attribution": "Adapted from Voice of America Learning English (U.S. Government Work, Public Domain)",
            "url": "https://learningenglish.voanews.com/a/new-discovery-could-explain-what-gives-mars-its-red-color/7990107.html",
        },
    },
    {
        "articleId": "imm_sci_c1",
        "title": "Cognitive Load and the Myth of Effortless Multitasking",
        "zhTitle": "认知负荷与“轻松多任务并行”的迷思",
        "genre": "science_society",
        "cefr": "C1",
        "topicTag": "education",
        "estimatedMinutes": 18,
        "voiceSlot": "uk_female",
        "summaryZh": "改编自 OpenStax 开源心理学教材，解析工作记忆的容量限制与任务切换损耗如何悄悄拖慢深度学习效率。",
        "text": (
            "In an era of constant notifications, many learners pride themselves on answering messages "
            "while listening to lectures or drafting analytical reports. "
            "Cognitive psychology, however, reveals that the human brain rarely processes two demanding verbal tasks simultaneously. "
            "What feels like smooth multitasking is usually rapid task switching, "
            "in which attention shifts back and forth between competing goals.\n\n"
            "Each shift carries a measurable switch cost. "
            "Working memory, the mental workspace that temporarily holds and manipulates ideas, has a strictly bounded capacity. "
            "Whenever an incoming alert interrupts a complex chain of reasoning, the brain must suspend one rule set, "
            "load another, and later reconstruct the original context from scratch. "
            "Laboratory studies consistently show that people who switch tasks frequently take longer to finish "
            "and commit more subtle comprehension errors than peers who work in uninterrupted blocks.\n\n"
            "The penalty is especially steep during language acquisition and deep reading. "
            "Converting unfamiliar vocabulary into durable long-term memory requires sustained elaborative rehearsal: "
            "connecting new words to prior knowledge, grammar patterns, and meaningful context. "
            "Fragmented attention leaves information trapped at a shallow level of processing, "
            "creating the illusion of familiarity without reliable recall.\n\n"
            "Reducing extraneous cognitive load does not require heroic willpower. "
            "Simple environmental boundaries, such as silencing non-urgent alerts for twenty-five minutes "
            "and keeping a single tab open during study sessions, preserve limited working memory for genuine understanding."
        ),
        "source": {
            "origin": "OpenStax Psychology 2e (adapted)",
            "license": "CC BY 4.0",
            "attribution": "Adapted from OpenStax Psychology 2e (Rice University, CC BY 4.0)",
            "url": "https://openstax.org/books/psychology-2e/pages/8-1-how-memory-functions",
        },
    },

    # ==================== 3. speeches_opinion (A2 / B1 / B2 / C1) ====================
    {
        "articleId": "imm_spch_a2",
        "title": "Small Daily Habits Beat Rare Bursts of Motivation",
        "zhTitle": "微小的每日习惯胜过偶尔的热血冲刺",
        "genre": "speeches_opinion",
        "cefr": "A2",
        "topicTag": "education",
        "estimatedMinutes": 12,
        "voiceSlot": "us_male",
        "summaryZh": "一段结构清晰的 2 分钟现代观点短讲，用真实学习体验说明为什么每天 15 分钟的稳定投入远比周末突击更持久。",
        "text": (
            "Think about the last time you felt excited to learn a new skill. "
            "Maybe you bought a thick textbook, watched three hours of videos on Sunday, "
            "and promised yourself you would study every single night. "
            "Then Monday arrived, work got busy, and by Friday the book stayed closed on your desk.\n\n"
            "Most of us think we fail because we do not have enough motivation. "
            "I used to believe that too, until I noticed something simple: "
            "motivation is like the weather. "
            "It feels bright on some mornings and disappears without warning on tired evenings. "
            "If your study plan depends on feeling inspired, it will break every time life gets stressful.\n\n"
            "A much stronger approach is to shrink your daily goal until it feels almost too easy. "
            "Instead of aiming for two hours of English, aim for fifteen focused minutes after breakfast "
            "or during your train ride home. "
            "Read one short page, review ten words, or listen carefully to five sentences.\n\n"
            "Fifteen minutes may look tiny on a single Tuesday. "
            "Yet over one full year, those quiet minutes add up to more than ninety hours of steady practice. "
            "Do not wait for a burst of energy to begin. "
            "Build a small habit you can repeat even on your busiest days, and watch how far it carries you."
        ),
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "attribution": "IELTS Pilot Original Short Talk (CC BY-SA 4.0)",
        },
    },
    {
        "articleId": "imm_spch_b1",
        "title": "Designing Cities Around People Instead of Cars",
        "zhTitle": "把城市还给行人，而不只是留给汽车",
        "genre": "speeches_opinion",
        "cefr": "B1",
        "topicTag": "transport_travel",
        "estimatedMinutes": 15,
        "voiceSlot": "uk_female",
        "summaryZh": "一段关于城市规划的现代观点短讲，探讨步行友好街道、树荫单车道与可靠公共交通如何提升社区活力。",
        "text": (
            "Walk down almost any busy avenue in a modern city and ask yourself a simple question: "
            "who was this street really built for? "
            "In many places, four wide lanes belong to speeding cars, while people on foot are squeezed onto narrow sidewalks "
            "next to noisy traffic and parked vans. "
            "For decades, planners assumed that wider roads would solve traffic jams, "
            "yet wider roads almost always invite even more cars.\n\n"
            "Now imagine a different kind of neighborhood. "
            "Shops, schools, clinics, and parks sit within a fifteen-minute walk or a short bicycle ride from home. "
            "Protected bike lanes allow children and older adults to ride safely without fear of heavy trucks. "
            "Reliable buses and trains arrive every few minutes, making public transit the easiest choice rather than a last resort.\n\n"
            "Whenever cities test calmer streets, skeptics worry that local businesses will lose customers. "
            "Surprisingly, evidence from towns around the world often shows the opposite. "
            "Drivers pass shop windows at fifty kilometers an hour, "
            "whereas pedestrians slow down, notice neighborhood cafes, and meet friends on shaded benches.\n\n"
            "Of course, cars still have an important role for emergency services, deliveries, and rural travel. "
            "The goal is not to punish drivers, but to restore balance. "
            "When we design streets around human comfort and safety, our cities become quieter, healthier, "
            "and far more connected places to live."
        ),
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "attribution": "IELTS Pilot Original Opinion Talk (CC BY-SA 4.0)",
        },
    },
    {
        "articleId": "imm_spch_b2",
        "title": "We Choose to Go to the Moon (Rice University, 1962)",
        "zhTitle": "我们选择登上月球（肯尼迪 1962 莱斯大学演讲核心段）",
        "genre": "speeches_opinion",
        "cefr": "B2",
        "topicTag": "technology",
        "estimatedMinutes": 16,
        "voiceSlot": "us_male",
        "summaryZh": "节选自美国总统约翰·肯尼迪 1962 年莱斯大学公有领域经典演讲，感受排比修辞与迎难而上的探索精神。",
        "text": (
            "Those who came before us made certain that this country rode the first waves of the industrial revolutions, "
            "the first waves of modern invention, and the first wave of nuclear power, "
            "and this generation does not intend to founder in the backwash of the coming age of space. "
            "We mean to be a part of it, and we mean to lead it.\n\n"
            "For the eyes of the world now look into space, to the moon and to the planets beyond, "
            "and we have vowed that we shall not see it governed by a hostile flag of conquest, "
            "but by a banner of freedom and peace. "
            "We have vowed that we shall not see space filled with weapons of mass destruction, "
            "but with instruments of knowledge and understanding.\n\n"
            "There is no strife, no prejudice, no national conflict in outer space as yet. "
            "Its hazards are hostile to us all. "
            "Its conquest deserves the best of all mankind, and its opportunity for peaceful cooperation may never come again. "
            "But why, some say, the moon? Why choose this as our goal?\n\n"
            "We choose to go to the moon. "
            "We choose to go to the moon in this decade and do the other things, not because they are easy, "
            "but because they are hard, because that goal will serve to organize and measure the best of our energies and skills, "
            "because that challenge is one that we are willing to accept, one we are unwilling to postpone, and one which we intend to win."
        ),
        "source": {
            "origin": "John F. Kennedy Rice University Speech (1962)",
            "license": "Public Domain",
            "attribution": "President John F. Kennedy, Address at Rice University, September 12, 1962 (U.S. Government Work, Public Domain)",
            "url": "https://www.jfklibrary.org/learn/about-jfk/historic-speeches/address-at-rice-university-on-the-nations-space-effort",
        },
    },
    {
        "articleId": "imm_spch_c1",
        "title": "Citizenship in a Republic: The Man in the Arena (1910)",
        "zhTitle": "竞技场中的实干者（西奥多·罗斯福 1910 巴黎演讲核心段）",
        "genre": "speeches_opinion",
        "cefr": "C1",
        "topicTag": "society_culture",
        "estimatedMinutes": 18,
        "voiceSlot": "uk_male",
        "summaryZh": "节选自西奥多·罗斯福 1910 年索邦大学公有领域经典演说，剖析空谈批评与躬身实干之间的本质差异。",
        "text": (
            "Let the man of learning, the man of lettered leisure, beware of that queer and cheap temptation "
            "to pose to himself and to others as a cynic, as the man who has outgrown emotions and beliefs, "
            "the man to whom good and evil are as one. "
            "The poorest way to face life is to face it with a sneer. "
            "There are many men who feel a kind of twisted pride in cynicism; there are many who confine themselves "
            "to criticism of the way others do what they themselves dare not even attempt.\n\n"
            "There is no more unhealthy being, no man less worthy of respect, than he who either really holds, "
            "or feigns to hold, an attitude of sneering disbelief toward all that is great and lofty, "
            "whether in achievement or in that noble effort which, even if it fails, comes second to achievement. "
            "A cynical habit of thought and speech, a readiness to criticize work which the critic himself never tries to perform, "
            "are among the surest marks of a narrow mind.\n\n"
            "It is not the critic who counts; not the man who points out how the strong man stumbles, "
            "or where the doer of deeds could have done them better. "
            "The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood; "
            "who strives valiantly; who errs, who comes short again and again, because there is no effort without error and shortcoming; "
            "but who does actually strive to do the deeds; who knows great enthusiasms, the great devotions; "
            "who spends himself in a worthy cause; who at the best knows in the end the triumph of high achievement, "
            "and who at the worst, if he fails, at least fails while daring greatly."
        ),
        "source": {
            "origin": "Theodore Roosevelt Sorbonne Speech (1910)",
            "license": "Public Domain",
            "attribution": "Theodore Roosevelt, 'Citizenship in a Republic', Sorbonne, Paris, April 23, 1910 (Public Domain)",
            "url": "https://en.wikisource.org/wiki/Citizenship_in_a_Republic",
        },
    },

    # ==================== 4. stories_essays (A2 / B1 / B2 / C1) ====================
    {
        "articleId": "imm_stor_a2",
        "title": "The Bundle of Sticks and Quiet Cooperation",
        "zhTitle": "一捆木棍与安静的合作（改编自伊索寓言）",
        "genre": "stories_essays",
        "cefr": "A2",
        "topicTag": "society_culture",
        "estimatedMinutes": 12,
        "voiceSlot": "uk_female",
        "summaryZh": "基于 Project Gutenberg 公有领域《伊索寓言》控词改写，用生动故事展现合作与倾听的力量。",
        "text": (
            "An old carpenter lived in a quiet mountain village with his three grown sons. "
            "Each son was clever and strong, yet they argued almost every evening over small matters. "
            "One wanted to repair the roof first, another wanted to paint the wooden fence, "
            "and the youngest insisted on building a new table. "
            "Because they never agreed, half their jobs remained unfinished.\n\n"
            "One cool autumn afternoon, the father called all three sons into the courtyard. "
            "On the bench lay a tight bundle of twelve thin willow sticks tied together with a rope. "
            "He handed the bundle to his eldest son and said, \"Please break this in half for me.\"\n\n"
            "The eldest son pressed the bundle against his knee and pulled with all his strength, "
            "but the sticks did not even bend. "
            "The second son tried next, and then the youngest tried as well. "
            "None of them could snap the bundle.\n\n"
            "Then the old carpenter untied the rope and gave each son a single stick. "
            "Within seconds, every stick snapped easily in their hands. "
            "\"You see,\" the father smiled gently, \"when you stand apart and fight each other, "
            "the smallest difficulty can break your plans. "
            "When you work together with patience and respect, you become much stronger than any single person alone.\""
        ),
        "source": {
            "origin": "Project Gutenberg (adapted_from Aesop's Fables)",
            "license": "Public Domain",
            "attribution": "Adapted from Aesop's Fables, Project Gutenberg eBook #11339 (Public Domain)",
            "url": "https://www.gutenberg.org/ebooks/11339",
        },
    },
    {
        "articleId": "imm_stor_b1",
        "title": "A Quiet Exchange: Adapted from The Gift of the Magi",
        "zhTitle": "静默的交换（改编自欧·亨利《麦琪的礼物》）",
        "genre": "stories_essays",
        "cefr": "B1",
        "topicTag": "society_culture",
        "estimatedMinutes": 14,
        "voiceSlot": "us_female",
        "summaryZh": "基于 Project Gutenberg 公有领域欧·亨利经典短篇控词精简改写，体会平实叙述中的温情与反转。",
        "text": (
            "Della counted her savings three times on the afternoon before Christmas, "
            "hoping the coins might somehow multiply, yet she still had less than two dollars. "
            "She and her husband Jim lived in a modest furnished apartment and worked hard for every penny. "
            "More than anything, Della wanted to buy Jim a gift worthy of his quiet kindness.\n\n"
            "In their small home, the couple owned only two treasures they truly prized. "
            "One was Jim's gold pocket watch, handed down from his grandfather, though it hung on a worn leather strap. "
            "The other was Della's long, shining brown hair, which fell past her waist like a cascade of silk. "
            "Looking in the narrow mirror, Della made a sudden, brave decision.\n\n"
            "She hurried down the wintry street to a wig shop and sold her hair for twenty dollars. "
            "With that money, she searched the shops until she found a simple platinum watch chain "
            "that looked calm, sturdy, and dignified, just like Jim. "
            "That evening, she waited nervously by the door with short curls framing her face.\n\n"
            "When Jim stepped inside, he stared at her in stunned silence before placing a small package on the table. "
            "Inside lay a set of beautiful combs Della had long admired for her hair. "
            "Smiling softly, Jim confessed he had sold his watch to buy them. "
            "Neither gift could be used right away, yet both realized their sacrifice had proved something far richer than gold."
        ),
        "source": {
            "origin": "Project Gutenberg (adapted_from O. Henry, 1905)",
            "license": "Public Domain",
            "attribution": "Adapted from O. Henry, 'The Gift of the Magi' (1905), Project Gutenberg eBook #7256 (Public Domain)",
            "url": "https://www.gutenberg.org/ebooks/7256",
        },
    },
    {
        "articleId": "imm_stor_b2",
        "title": "The Happy Prince (Opening Excerpt)",
        "zhTitle": "快乐王子（王尔德 1888 经典原味节选）",
        "genre": "stories_essays",
        "cefr": "B2",
        "topicTag": "society_culture",
        "estimatedMinutes": 16,
        "voiceSlot": "uk_male",
        "summaryZh": "节选自奥斯卡·王尔德 1888 年公有领域名篇《快乐王子》，赏析优美凝练的文学意象与反讽笔法。",
        "text": (
            "High above the city, on a tall column, stood the statue of the Happy Prince. "
            "He was gilded all over with thin leaves of fine gold, for eyes he had two bright sapphires, "
            "and a large red ruby glowed on his sword-hilt. "
            "He was very much admired indeed. "
            "\"He is as beautiful as a weathercock,\" remarked one of the Town Councillors who wished to gain a reputation "
            "for having artistic tastes; \"only not quite so useful,\" he added, fearing lest people should think him unpractical, "
            "which he really was not.\n\n"
            "\"Why can't you be like the Happy Prince?\" asked a sensible mother of her little boy who was crying for the moon. "
            "\"The Happy Prince never dreams of crying for anything.\" "
            "\"I am glad there is someone in the world who is quite happy,\" muttered a disappointed man as he gazed at the wonderful statue. "
            "\"He looks just like an angel,\" said the Charity Children as they came out of the cathedral in their bright scarlet cloaks "
            "and their clean white pinafores.\n\n"
            "One night there flew over the city a little Swallow. "
            "His friends had gone away to Egypt six weeks before, but he had stayed behind. "
            "All day long he flew, and at night-time he arrived at the city. "
            "\"Where shall I put up?\" he said; \"I hope the town has made preparations.\" "
            "Then he saw the statue on the tall column. "
            "\"I will put up there,\" he cried; \"it is a fine position with plenty of fresh air.\" "
            "So he alighted just between the feet of the Happy Prince."
        ),
        "source": {
            "origin": "Project Gutenberg (Oscar Wilde, 1888)",
            "license": "Public Domain",
            "attribution": "Oscar Wilde, 'The Happy Prince and Other Tales' (1888), Project Gutenberg eBook #902 (Public Domain)",
            "url": "https://www.gutenberg.org/ebooks/902",
        },
    },
    {
        "articleId": "imm_stor_c1",
        "title": "To Build a Fire (Yukon Trail Excerpt)",
        "zhTitle": "生火（杰克·伦敦 1908 极地自然主义经典节选）",
        "genre": "stories_essays",
        "cefr": "C1",
        "topicTag": "environment",
        "estimatedMinutes": 18,
        "voiceSlot": "us_male",
        "summaryZh": "节选自杰克·伦敦 1908 年公有领域短篇《生火》，品味冷静克制的环境描写与人类直面严寒自然的张力。",
        "text": (
            "Day had broken cold and gray, exceedingly cold and gray, when the man turned aside from the main Yukon trail "
            "and climbed the high earth-bank, where a dim and little-travelled trail led eastward through the fat spruce timberland. "
            "It was a steep bank, and he paused for breath at the top, excusing the act to himself by looking at his watch. "
            "It was nine o'clock. There was no sun nor hint of sun, though there was not a cloud in the sky. "
            "It was a clear day, and yet there seemed an intangible pall over the face of things, "
            "a subtle gloom that made the day dark, and that was due to the absence of sun.\n\n"
            "This fact did not worry the man. He was used to the lack of sun. "
            "It had been days since he had seen the sun, and he knew that a few more days must pass "
            "before that cheerful orb, due south, would just peep above the sky-line and dip immediately from view. "
            "The man flung a look back along the way he had come. "
            "The Yukon lay a mile wide and hidden under three feet of ice. "
            "On top of this ice were as many feet of snow. "
            "It was all pure white, rolling in gentle undulations where the ice-jams of the freeze-up had formed.\n\n"
            "But all this, the mysterious, far-reaching hairline trail, the absence of sun from the sky, "
            "the tremendous cold, and the strangeness and weirdness of it all, made no impression on the man. "
            "He was a newcomer in the land, a chechaquo, and this was his first winter. "
            "The trouble with him was that he was without imagination. "
            "He was quick and alert in the things of life, but only in the things, and not in the significances. "
            "Fifty degrees below zero meant eighty-odd degrees of frost. Such fact impressed him as being cold and uncomfortable, and that was all."
        ),
        "source": {
            "origin": "Project Gutenberg (Jack London, 1908)",
            "license": "Public Domain",
            "attribution": "Jack London, 'To Build a Fire' (1908), Project Gutenberg eBook #2068 (Public Domain)",
            "url": "https://www.gutenberg.org/ebooks/2068",
        },
    },
]

# 2-question anti-spoiler comprehension checks for every article (strictly balanced option lengths: len(correct) <= max(distractors) & 0/1/2 correctIndex)
COMPREHENSION_CHECKS: Dict[str, List[Dict[str, Any]]] = {
    "imm_work_a2": [
        {
            "questionId": "imm_work_a2_q1",
            "prompt": "根据文章，为什么工作邮件应该把核心请求放在最前面两句？",
            "options": [
                "避免同事漏看截止期或推迟回复",
                "方便邮件系统自动把整封正文翻译成多种语言",
                "可以让收件人在不打开附件的情况下直接归档",
            ],
            "correctIndex": 0,
            "explanation": "原文第二、三段指出，长邮件容易让忙碌同事漏掉重点，因此应在前两句直接写明核心请求与截止时间。",
        },
        {
            "questionId": "imm_work_a2_q2",
            "prompt": "点击发送邮件之前，作者建议做哪项最后检查？",
            "options": [
                "把所有短段落合并成一段完整的长文字以显正式",
                "确认挂对附件并写好礼貌结尾句",
                "将邮件标题改成简短模糊的提问词来吸引点击",
            ],
            "correctIndex": 1,
            "explanation": "最后一段明确建议发送前通读一遍，确认附件无误并带有礼貌结尾。",
        },
    ],
    "imm_work_b1": [
        {
            "questionId": "imm_work_b1_q1",
            "prompt": "连续几晚少睡一两个小时后，人们为什么仍常常继续熬夜工作？",
            "options": [
                "夜间安静的环境能够显著加快大脑处理复杂信息的速度",
                "短期缺睡会刺激身体分泌更多能量，从而彻底消除小失误",
                "疲惫者常低估自身专注力下滑程度",
            ],
            "correctIndex": 2,
            "explanation": "第二段指出，睡眠不足的人常低估自己注意力下滑的幅度，结果熬夜工作产出反而低于睡饱后的表现。",
        },
        {
            "questionId": "imm_work_b1_q2",
            "prompt": "下列哪项做法有助于稳住人体内在生物钟并改善入睡？",
            "options": [
                "周末固定时间起床并早晒自然光",
                "工作日下午晚些时候喝浓咖啡来维持傍晚清醒度",
                "睡前一小时调亮电子屏幕，提前阅读次日复杂报告",
            ],
            "correctIndex": 0,
            "explanation": "第三、四段说明固定起床时间、早晨晒自然光、睡前调暗屏幕及午后避免咖啡因都有助于规律睡眠。",
        },
    ],
    "imm_work_b2": [
        {
            "questionId": "imm_work_b2_q1",
            "prompt": "高效团队在召集实时会议前会先做什么准备工作？",
            "options": [
                "邀请公司所有相关部门全员旁听，确保信息同步无遗漏",
                "提前传阅列明问题与选项的简报",
                "把例行进度汇报全部留到会议开头十分钟逐人口头宣读",
            ],
            "correctIndex": 1,
            "explanation": "第二段指出，组织者应在会前分发简短书面简报，交代问题、可行方案与核心待决事项，省去开头铺垫背景的浪费。",
        },
        {
            "questionId": "imm_work_b2_q2",
            "prompt": "文章认为怎样才算真正完成了一场团队决策会议？",
            "options": [
                "每位参会者都在会上发表了完全一致且毫无分歧的意见",
                "会议时长严格控制在十五分钟以内并立即开启下一场通话",
                "书面记清决议、责任人与跟进时间",
            ],
            "correctIndex": 2,
            "explanation": "第四段强调，唯有把决议内容、下一步负责人及检查节点用清晰文字写下来，会议才算真正收尾。",
        },
    ],
    "imm_work_c1": [
        {
            "questionId": "imm_work_c1_q1",
            "prompt": "团队维护“决策日志”并记录证伪条件，主要目的是什么？",
            "options": [
                "防事后偏误篡改记忆并客观复盘推理",
                "在项目失败时快速追查最早发言的初级分析师并追究责任",
                "替代耗时的独立书面评估流程，让资深主管直接拍板定案",
            ],
            "correctIndex": 0,
            "explanation": "第二段说明，区分已核实指标与假设并记录证伪条件，可避免事后偏误改写组织记忆，让复盘聚焦推理质量而非运气。",
        },
        {
            "questionId": "imm_work_c1_q2",
            "prompt": "文中提到的“事前验尸”练习是如何帮助团队降低风险的？",
            "options": [
                "要求全体成员在正式讨论前先服从资深主管给出的基准估算",
                "先假定方案失败并倒推原因以暴露瓶颈",
                "在项目上线满十二个月后聘请外部审计团队全面复核财务报表",
            ],
            "correctIndex": 1,
            "explanation": "第四段解释 pre-mortem 是假定方案一年后失败并逆向推导原因，使合理质疑合法化，提前发现运营瓶颈。",
        },
    ],
    "imm_work_email_b1": [
        {
            "questionId": "imm_work_email_b1_q1",
            "prompt": "跟进跨部门延期文件时，为什么建议直接在原邮件串中回复？",
            "options": [
                "这样能向管理层公开施压，迫使对方部门为延误承担全部责任",
                "可以触发邮箱系统的自动置顶提醒，每小时向对方发送弹窗通知",
                "便于对方直看约定背景与下游节点",
            ],
            "correctIndex": 2,
            "explanation": "第二段指出，在原邮件串中回复能直接呈现既有上下文与附件记录，并交代该交付物与下一里程碑的关联。",
        },
        {
            "questionId": "imm_work_email_b1_q2",
            "prompt": "相比笼统询问有无进展，作者推荐怎样提问更易获得及时回复？",
            "options": [
                "提供两个具体时间或初稿选项供勾选",
                "附上长达数页的项目甘特图，要求对方逐项重新填写全部排期表",
                "保持沉默直到截止日过后再一次性发送正式的跨部门延期投诉信",
            ],
            "correctIndex": 0,
            "explanation": "第三段说明，提供如“周五中午是否可行或今日能否先看部分初稿”两个清晰选项能降低对方回复的心理负担。",
        },
    ],
    "imm_work_comm_b2": [
        {
            "questionId": "imm_work_comm_b2_q1",
            "prompt": "为什么在异步文档评审中建议聚焦“读者感受”而非直接评判作者？",
            "options": [
                "文字缺语调温度，评判个人易引抵触",
                "因为外部客户通常会直接查看内部文档上的每一条原始批注记录",
                "因为大多数审阅者并不了解项目的真实预算上限与核心业务指标",
            ],
            "correctIndex": 0,
            "explanation": "第一、二段指出书面评论缺乏语调温度，聚焦文档对读者的影响能够引导共同解决问题，而非触发抵触情绪。",
        },
        {
            "questionId": "imm_work_comm_b2_q2",
            "prompt": "审阅者在留言时区分“阻塞性问题”与“可选润色”有什么实际作用？",
            "options": [
                "可以让文档协作软件自动删除所有非阻塞性的措辞润色批注",
                "帮作者分清主次，优先修改关键硬伤",
                "免去审阅者提供具体改写示例的麻烦，只需指出结论含糊即可",
            ],
            "correctIndex": 1,
            "explanation": "第三段指出，若将细微措辞偏好与严重事实错误混为一谈，作者难以判断上线前真正必须修改的重点。",
        },
    ],
    "imm_sci_a2": [
        {
            "questionId": "imm_sci_a2_q1",
            "prompt": "在暴雨天气里，屋顶绿化对城市排水系统有什么帮助？",
            "options": [
                "利用屋顶内置加热垫迅速蒸发积水，让雨水完全不进入土壤层",
                "把雨水直接快速导向街道下水道，加快路面积水的冲刷排放速度",
                "土层与根系先吸水再缓释减压",
            ],
            "correctIndex": 2,
            "explanation": "第三段说明，屋顶土壤和植物根系能吸收大量雨水并缓慢释放，避免雨水瞬间涌入拥挤的街道排水沟。",
        },
        {
            "questionId": "imm_sci_a2_q2",
            "prompt": "关于文中提到的“轻型浅层屋顶绿化”，下列描述哪项正确？",
            "options": [
                "质轻土浅且免常护，适合老旧建筑",
                "土层深厚稳固，能够支撑小型乔木生长并铺设供市民散步的步道",
                "必须每天人工浇水施肥，因此只适合新建的大型商业办公综合体",
            ],
            "correctIndex": 0,
            "explanation": "第四段对比了两种类型：Extensive roofs 轻且土浅、维护少，适合老建筑；Intensive roofs 土深可种小树设步道。",
        },
    ],
    "imm_sci_b1": [
        {
            "questionId": "imm_sci_b1_q1",
            "prompt": "面对泥泞缺氧的潮间带滩涂，许多红树林演化出了怎样的生存结构？",
            "options": [
                "在海底深处长出完全密封的球状根，彻底隔绝海水与空气接触",
                "长出高于水面的拱形气生根助呼吸",
                "在每次大潮来临前迅速脱落全部叶片，靠树干储存的淡水度过旱季",
            ],
            "correctIndex": 1,
            "explanation": "第二段解释潮滩淤泥缺氧，红树长出高于水面的高拱形气生根，即使涨潮也能正常呼吸。",
        },
        {
            "questionId": "imm_sci_b1_q2",
            "prompt": "健康的红树林能为沿海人类社区带来什么重要保护？",
            "options": [
                "将近海高盐度海水彻底淡化为可供居民直接饮用的天然地下淡水",
                "阻挡热带阳光直射海面，使近岸浅海区域常年保持低温冰凉状态",
                "风暴时消浪防洪防侵蚀并长期固碳",
            ],
            "correctIndex": 2,
            "explanation": "第三段指出红树林粗壮树干和根系能消浪防洪防侵蚀，且土壤能封存大量碳达数百年。",
        },
    ],
    "imm_sci_b2": [
        {
            "questionId": "imm_sci_b2_q1",
            "prompt": "火星表面广泛存在“水铁矿”，这一发现为何具有重要科学意义？",
            "options": [
                "它形成于凉爽富水环境，佐证远古有水",
                "水铁矿只能在极度干燥高温的火山口生成，推翻了火星曾有海洋的猜想",
                "水铁矿会在短短数百万年内彻底分解，说明火星如今仍在频繁降雨",
            ],
            "correctIndex": 0,
            "explanation": "第二段说明，与干热环境形成的赤铁矿不同，水铁矿在凉爽富水环境中快速形成，强化了火星远古富含液态水的证据。",
        },
        {
            "questionId": "imm_sci_b2_q2",
            "prompt": "科研团队是如何在地球上验证这一火星矿物假说的？",
            "options": [
                "直接化验了最新一艘火星采样返回飞船带回地球的真实火星岩石颗粒",
                "配制模拟尘埃测光谱并与探测器比对",
                "利用地面大型射电望远镜穿透火星极地冰盖，探测深层地下液态水湖泊",
            ],
            "correctIndex": 1,
            "explanation": "第三段指出研究团队在实验室人工混合微细尘埃并测量反射光谱，与轨道器及火星车观测数据高度吻合；真实采样返回尚待未来任务。",
        },
    ],
    "imm_sci_c1": [
        {
            "questionId": "imm_sci_c1_q1",
            "prompt": "认知心理学认为，边听讲座边回消息时大脑实际上在发生什么？",
            "options": [
                "左右脑分别独立并行处理两项复杂语言任务，整体认知耗能完全不变",
                "工作记忆容量在外部压力下自动翻倍，从而彻底抵消弹窗通知的干扰",
                "注意力来回快速切换并产生重建损耗",
            ],
            "correctIndex": 2,
            "explanation": "第一、二段指出大脑极少同时并行处理两项高要求语言任务，所谓多任务其实是高损耗的快速任务切换。",
        },
        {
            "questionId": "imm_sci_c1_q2",
            "prompt": "为什么碎片化的注意力对语言习得与深度阅读的伤害尤为显著？",
            "options": [
                "信息困于浅层加工，难转入长时记忆",
                "频繁静音通知会导致学习者逐渐丧失在嘈杂环境中提取核心词汇的能力",
                "一次只打开一个浏览器标签页会严重限制学习者查阅多语种同义词的广度",
            ],
            "correctIndex": 0,
            "explanation": "第三段阐明词汇转入持久长时记忆需要持续的精细复述，注意力碎片化会让信息困在浅层加工，只觉眼熟却无法可靠提取。",
        },
    ],
    "imm_spch_a2": [
        {
            "questionId": "imm_spch_a2_q1",
            "prompt": "作者为什么把学习动力比作“天气”？",
            "options": [
                "因为只要提前查看计划表，每个人都能精准预测下一周的学习热情",
                "动力忽高忽低，疲惫时便会突然消失",
                "因为早晨在户外阳光下朗读英语的效果永远优于夜晚在书桌前默读",
            ],
            "correctIndex": 1,
            "explanation": "第二段比喻动力像天气，有些早晨明媚，疲惫傍晚却毫无预警地消失，依赖一时热情的计划遇忙必断。",
        },
        {
            "questionId": "imm_spch_a2_q2",
            "prompt": "为了让英语学习在最忙碌的日子里也能坚持下来，作者给出了什么建议？",
            "options": [
                "每逢周日集中看三小时教学视频，把整周的学习任务一次性提前学完",
                "买一本足够厚重的权威教材放在书桌显眼处，用来时刻督促自己发奋",
                "缩小到每天专注十五分钟并稳步重复",
            ],
            "correctIndex": 2,
            "explanation": "第三、四段建议把每日目标缩小到早饭后或通勤途中专注 15 分钟，一年累计可达 90 小时以上。",
        },
    ],
    "imm_spch_b1": [
        {
            "questionId": "imm_spch_b1_q1",
            "prompt": "当城市让街道放慢车速、增加步行空间时，街边商铺往往会发生什么？",
            "options": [
                "行人放慢脚步驻足留意，商铺更活跃",
                "由于过境机动车车速大幅下降，沿街店铺很快失去绝大部分日常客流",
                "货运车辆与急救车被彻底禁止进入街区，导致日常物资配送完全中断",
            ],
            "correctIndex": 0,
            "explanation": "第三段指出实证结果常与怀疑者相反：司机以时速五十公里掠过橱窗，而慢下来的行人会留意店铺并驻足消费。",
        },
        {
            "questionId": "imm_spch_b1_q2",
            "prompt": "作者倡导“围绕人而非仅围绕汽车设计城市”的最终目标是什么？",
            "options": [
                "通过高额交通罚款惩罚所有私家车主，在城乡范围内全面取消机动车通行",
                "兼顾必要行车功能，恢复人本街道平衡",
                "持续拓宽城市中心主干道车道数量，彻底消除早晚高峰期的机动车拥堵",
            ],
            "correctIndex": 1,
            "explanation": "第四段明确指出汽车在急救、配送和乡村出行中仍不可或缺，目标不是惩罚司机，而是恢复以人为本的平衡。",
        },
    ],
    "imm_spch_b2": [
        {
            "questionId": "imm_spch_b2_q1",
            "prompt": "肯尼迪在演讲中表示，人类探索太空应当秉持怎样的愿景？",
            "options": [
                "赶在其他国家之前在月球表面建立军事防御基地，以掌控太空主导权",
                "等所有太空探索风险彻底消除、技术变得轻而易举之后再启动登月工程",
                "让太空承载求知仪器与和平科学合作",
            ],
            "correctIndex": 2,
            "explanation": "第二、三段强调太空不应被敌对征服旗帜或大规模杀伤性武器占据，而应承载自由和平与求知合作。",
        },
        {
            "questionId": "imm_spch_b2_q2",
            "prompt": "选择在十年内登月正是因为这项挑战“艰难”，其深层意义在于什么？",
            "options": [
                "能凝聚并检验人类最顶尖的精力与技艺",
                "只有耗资巨大的艰难工程才能淘汰传统制造业并替代核能技术的地位",
                "艰难的长期目标可以让公众不必关注十年之内的短期科研进展与得失",
            ],
            "correctIndex": 0,
            "explanation": "第四段名句指出：正因为艰难，这一目标才能组织并衡量人类最优秀的精力与技艺。",
        },
    ],
    "imm_spch_c1": [
        {
            "questionId": "imm_spch_c1_q1",
            "prompt": "罗斯福在演说中对“冷嘲热讽的旁观批评者”持什么态度？",
            "options": [
                "认为学识渊博的旁观者保持冷峻挑剔，能有效防止实干家犯下低级错误",
                "自己不尝试却嘲讽他人是狭隘不健康的",
                "主张只要结果未能取得最终胜利，高尚的尝试与冷漠的旁观本质上并无二致",
            ],
            "correctIndex": 1,
            "explanation": "第一、二段严厉批判以犬儒冷笑面对生活的人，指出自己从不敢尝试却挑剔实干者是狭隘心智的明证。",
        },
        {
            "questionId": "imm_spch_c1_q2",
            "prompt": "根据第三段，真正的荣誉应当归属于怎样的人？",
            "options": [
                "站在场外精准指出强者在哪里绊倒、事后总结如何能做得更完美的人",
                "确保万无一失、从未出现任何失误与短板才肯谨慎出手的完美主义者",
                "置身赛场虽有跌倒仍热忱奋战的实干者",
            ],
            "correctIndex": 2,
            "explanation": "第三段核心名段指出荣誉属于真正在竞技场中满脸尘土汗血、虽有失误却勇毅实干的人，即便失败也是在勇敢进取中落败。",
        },
    ],
    "imm_stor_a2": [
        {
            "questionId": "imm_stor_a2_q1",
            "prompt": "故事开头，三个儿子都很聪明强壮，为什么家里的活总是半途而废？",
            "options": [
                "他们总为琐事争吵，无法达成一致",
                "村里长期缺少修补屋顶和粉刷木栅栏所需的柳木材料与结实麻绳",
                "老木匠年事已高，坚持要求三个儿子必须各自独立完成不同的重活",
            ],
            "correctIndex": 0,
            "explanation": "第一段交代三兄弟聪明强壮却总为琐事争执，互不妥协，导致一半工作半途而废。",
        },
        {
            "questionId": "imm_stor_a2_q2",
            "prompt": "老木匠先让儿子折整捆柳枝、再解绳每人折一根，想传达什么道理？",
            "options": [
                "做精细木工活时应该挑选粗壮的硬木，而不能使用容易折断的细柳枝",
                "孤立内斗易受挫，耐心尊重合作才强大",
                "家中遇到意见分歧时应当通过比拼力气来决定由长子还是幼子发号施令",
            ],
            "correctIndex": 1,
            "explanation": "第四段父亲点明寓意：各自争斗时微小的困难也能击垮计划，怀着耐心与尊重携手合作则远比单打独斗强大。",
        },
    ],
    "imm_stor_b1": [
        {
            "questionId": "imm_stor_b1_q1",
            "prompt": "圣诞节前夜，德拉和吉姆各自做出了怎样的牺牲来准备礼物？",
            "options": [
                "德拉辞去了公寓里的日常工作，吉姆则向祖父借钱买了一块全新金怀表",
                "两人事先商量好各自卖掉一件旧家具，共同出资买下发梳和白金怀表链",
                "德拉卖长发买表链，吉姆卖金表买发梳",
            ],
            "correctIndex": 2,
            "explanation": "第三、四段揭示反转：德拉剪掉秀发换得二十美元买了白金表链，而吉姆卖掉金怀表买了德拉心仪已久的发梳。",
        },
        {
            "questionId": "imm_stor_b1_q2",
            "prompt": "虽然礼物暂时都用不上，结尾为什么说两人证明了“比黄金更珍贵的东西”？",
            "options": [
                "甘愿舍弃挚爱宝物，印证了深沉的爱",
                "白金表链与精美发梳在节日过后的二手市场上依然能够卖出高昂价格",
                "他们意识到今后不再需要购买任何节日礼物，可以省下全部日常开支",
            ],
            "correctIndex": 0,
            "explanation": "最后一句指出，尽管两件礼物眼下都无法使用，但双方的牺牲印证了远比黄金富足的真挚情感。",
        },
    ],
    "imm_stor_b2": [
        {
            "questionId": "imm_stor_b2_q1",
            "prompt": "市政议员夸雕像美如风向标，却紧接着补一句“只是没那么实用”，为什么？",
            "options": [
                "他发现雕像剑柄上的红宝石和眼睛上的蓝宝石其实只是廉价的染色玻璃",
                "既想博取艺术名声，又怕被看作不务实",
                "他希望市政厅尽快把高柱上的雕像拆掉，改建成一座能测风向的气象塔",
            ],
            "correctIndex": 1,
            "explanation": "第一段王尔德用反讽笔法写道：议员想赢得有艺术品位的名声，却又生怕被人认为不讲实际，于是赶紧补上一句功利评价。",
        },
        {
            "questionId": "imm_stor_b2_q2",
            "prompt": "小燕子夜晚飞抵城市后，为什么决定落脚在快乐王子雕像双脚之间？",
            "options": [
                "因为它的同伴六周前就约定好在这座雕像下汇合，再一同飞往埃及过冬",
                "因为大教堂门口的慈善学校孩子们热情邀请它留在城中心躲避夜间寒风",
                "看中雕像位置高敞且空气清新宜歇宿",
            ],
            "correctIndex": 2,
            "explanation": "第三段描写小燕子看到高柱上的雕像，赞叹那里位置极佳、新鲜空气充足，便落在王子双脚之间准备歇宿。",
        },
    ],
    "imm_stor_c1": [
        {
            "questionId": "imm_stor_c1_q1",
            "prompt": "天空明明万里无云，育空小径上的白天为什么依然笼罩着阴郁与昏暗？",
            "options": [
                "极地隆冬多日无日出，晴昼亦显灰暗",
                "冰封河面上升起的浓厚水雾遮蔽了密林，预示着午后即将爆发猛烈暴风雪",
                "旅人佩戴的怀表早已在严寒中停摆，使他误把清晨黎明当成了正午时分",
            ],
            "correctIndex": 0,
            "explanation": "第一、二段交代天空虽无云，但太阳已连续多日未露面，还要再过几天才会在南方天际线短暂一现。",
        },
        {
            "questionId": "imm_stor_c1_q2",
            "prompt": "杰克·伦敦在第三段指出这位旅人“缺乏想象力”，具体指的是什么？",
            "options": [
                "他动作迟缓笨拙，在陡峭河岸上完全辨认不出通往东侧林地的模糊小径",
                "只觉严寒难受，未能洞察背后的致命危机",
                "他从未听说过育空河冰层下暗流的传说，也欣赏不了白雪起伏的自然美景",
            ],
            "correctIndex": 1,
            "explanation": "第三段点明题眼：他对生活表象反应敏捷，却看不透事物深层意味——零下五十度对他而言只是“冷和不舒服”，仅此而已。",
        },
    ],
}


def sha256_short(payload: object) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def count_en_words(text: str) -> int:
    return len(re.findall(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*", text or ""))


def split_paragraphs_and_sentences(text: str) -> List[Tuple[str, bool]]:
    """
    Split text into (sentence_text, is_paragraph_end) tuples.
    Matches clean sentence boundaries so frontend cue highlighting & BYOC align cleanly.
    """
    paras = [p.strip() for p in re.split(r"\n+", text.strip()) if p.strip()]
    out: List[Tuple[str, bool]] = []
    for p in paras:
        clean_p = re.sub(r"\s+", " ", p)
        # Protect common abbreviations from false splitting (Mr., Dr., U.S., St.)
        protected = re.sub(r"\b(Mr|Mrs|Ms|Dr|Prof|St|Sr|Jr)\.\s+", r"\1<DOT> ", clean_p)
        sents = [s.replace("<DOT>", ".").strip() for s in re.split(r'(?<=[.!?])\s+(?=[A-Z"“‘(\[])', protected) if s.strip()]
        if not sents:
            sents = [clean_p]
        for idx, s in enumerate(sents):
            out.append((s, idx == len(sents) - 1))
    return out


def wav_duration(p: Path) -> float:
    data = p.read_bytes()
    if len(data) < 44 or data[:4] != b"RIFF" or data[8:12] != b"WAVE":
        raise ValueError(f"Not a valid WAV file: {p}")
    pos = 12
    byte_rate = 0
    data_size = 0
    while pos + 8 <= len(data):
        cid = data[pos : pos + 4]
        csz = struct.unpack_from("<I", data, pos + 4)[0]
        if cid == b"fmt " and csz >= 16:
            byte_rate = struct.unpack_from("<I", data, pos + 16)[0]
        elif cid == b"data":
            data_size = csz
        pos += 8 + csz + (csz & 1)
    if byte_rate <= 0 or data_size <= 0:
        with wave.open(str(p), "rb") as wf:
            return wf.getnframes() / float(wf.getframerate())
    return data_size / float(byte_rate)


def make_silence_wav(dst: Path, duration_sec: float, sr: int = 24000) -> Path:
    if dst.exists() and dst.stat().st_size > 44:
        return dst
    dst.parent.mkdir(parents=True, exist_ok=True)
    nframes = int(round(duration_sec * sr))
    with wave.open(str(dst), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(b"\x00\x00" * nframes)
    return dst


def ensure_pcm16_24k(src: Path, dst: Path) -> Path:
    if dst.exists() and dst.stat().st_size > 1000 and dst.stat().st_mtime >= src.stat().st_mtime:
        return dst
    subprocess.run(
        [FFMPEG_BIN, "-y", "-i", str(src), "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le", str(dst)],
        check=True,
        capture_output=True,
    )
    return dst


def load_selected_voices() -> Dict[str, str]:
    sel_path = BUILD_DIR / "tts_voice_selection.json"
    if sel_path.exists():
        sel = json.loads(sel_path.read_text(encoding="utf-8")).get("selected", {})
        return {
            "uk_female": sel.get("uk_female", {}).get("id", "bf_isabella"),
            "uk_male": sel.get("uk_male", {}).get("id", "bm_george"),
            "us_female": sel.get("us_female", {}).get("id", "af_kore"),
            "us_male": sel.get("us_male", {}).get("id", "am_puck"),
        }
    return {
        "uk_female": "bf_isabella",
        "uk_male": "bm_george",
        "us_female": "af_kore",
        "us_male": "am_puck",
    }


def build_articles(articles: List[Dict[str, Any]], force_audio: bool = False) -> Dict[str, Any]:
    voices = load_selected_voices()
    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)
    WORK_DIR.mkdir(parents=True, exist_ok=True)

    sil_sent = make_silence_wav(WORK_DIR / "_sil_350ms.wav", 0.35)
    sil_para = make_silence_wav(WORK_DIR / "_sil_600ms.wav", 0.60)
    sil_lead = make_silence_wav(WORK_DIR / "_sil_150ms.wav", 0.15)

    # 1. Gather all Kokoro synthesis jobs across selected articles (1 model load total!)
    jobs: List[Dict[str, Any]] = []
    article_plans: List[Tuple[Dict[str, Any], str, List[Tuple[str, bool, Path, Path]], bool]] = []

    for art in articles:
        aid = art["articleId"]
        voice = voices.get(art.get("voiceSlot", "uk_female"), "bf_isabella")
        sent_pairs = split_paragraphs_and_sentences(art["text"])
        adir = WORK_DIR / aid
        adir.mkdir(parents=True, exist_ok=True)
        plan_items: List[Tuple[str, bool, Path, Path]] = []
        needs_synth = False
        for idx, (s_text, is_para_end) in enumerate(sent_pairs):
            raw_wav = adir / f"s{idx:02d}_raw.wav"
            pcm_wav = adir / f"s{idx:02d}_pcm.wav"
            plan_items.append((s_text, is_para_end, raw_wav, pcm_wav))
            if force_audio or not (raw_wav.exists() and raw_wav.stat().st_size > 1000):
                needs_synth = True
                jobs.append({
                    "id": f"{aid}_s{idx:02d}",
                    "voice": voice,
                    "text": s_text,
                    "speed": 0.96 if art["cefr"] == "A2" else 1.0,
                    "outWav": str(raw_wav),
                    "force": force_audio,
                })
        article_plans.append((art, voice, plan_items, needs_synth))

    if jobs:
        jobs_file = WORK_DIR / "_immersion_kokoro_jobs.json"
        jobs_file.write_text(json.dumps(jobs, ensure_ascii=False), encoding="utf-8")
        print(f"[immersion] Synthesizing {len(jobs)} sentences with local Kokoro-82M (q8)...", flush=True)
        subprocess.run([NODE_BIN, str(BUILD_DIR / "kokoro_gen.mjs"), "--in", str(jobs_file)], check=True)
    else:
        print("[immersion] All sentence WAVs already cached.", flush=True)

    # 2. Concatenate per-article MP3 (64kbps mono 24kHz) and compute exact sentence-level cues
    built_articles: List[Dict[str, Any]] = []
    for art, voice, plan_items, needs_synth in article_plans:
        aid = art["articleId"]
        adir = WORK_DIR / aid
        concat_entries: List[Path] = [sil_lead]
        cursor = wav_duration(sil_lead)
        cues: List[Dict[str, Any]] = []

        for idx, (s_text, is_para_end, raw_wav, pcm_wav) in enumerate(plan_items):
            ensure_pcm16_24k(raw_wav, pcm_wav)
            dur = wav_duration(pcm_wav)
            start_sec = round(cursor, 3)
            end_sec = round(cursor + dur, 3)
            cues.append({
                "idx": idx,
                "startSec": start_sec,
                "endSec": end_sec,
                "text": s_text,
                "sentenceIndices": [idx],
            })
            concat_entries.append(pcm_wav)
            cursor += dur
            pad = sil_para if is_para_end else sil_sent
            concat_entries.append(pad)
            cursor += wav_duration(pad)

        concat_txt = adir / "concat.txt"
        concat_txt.write_text(
            "\n".join(f"file '{p.as_posix()}'" for p in concat_entries) + "\n",
            encoding="utf-8",
        )
        mp3_out = AUDIO_OUT_DIR / f"{aid}.mp3"
        if force_audio or needs_synth or not (mp3_out.exists() and mp3_out.stat().st_size > 1000):
            subprocess.run(
                [
                    FFMPEG_BIN,
                    "-y",
                    "-f", "concat",
                    "-safe", "0",
                    "-i", str(concat_txt),
                    "-c:a", "libmp3lame",
                    "-b:a", "64k",
                    "-ar", "24000",
                    "-ac", "1",
                    str(mp3_out),
                ],
                check=True,
                capture_output=True,
            )
        size_kb = round(mp3_out.stat().st_size / 1024.0, 1)
        wc = count_en_words(art["text"])
        total_dur = round(cursor, 2)
        print(
            f"  [ok] {aid:<14} | {art['cefr']} | {wc:3d} words | {len(cues):2d} cues | "
            f"{total_dur:5.1f}s | {size_kb:6.1f} KB | voice={voice}",
            flush=True,
        )
        if mp3_out.stat().st_size > 2 * 1024 * 1024:
            raise RuntimeError(f"MP3 exceeds 2 MB limit: {mp3_out} ({size_kb} KB)")

        comp_qs = COMPREHENSION_CHECKS.get(aid, [])
        assert len(comp_qs) >= 2, f"Missing comprehensionQuestions for {aid}"

        built_articles.append({
            "articleId": aid,
            "title": art["title"],
            "zhTitle": art["zhTitle"],
            "genre": art["genre"],
            "cefr": art["cefr"],
            "topicTag": art["topicTag"],
            "wordCount": wc,
            "estimatedMinutes": art["estimatedMinutes"],
            "summaryZh": art["summaryZh"],
            "text": art["text"],
            "audioUrl": f"audio/v8/immersion/{aid}.mp3",
            "synthesisLabel": "合成语音（Kokoro）",
            "voice": voice,
            "durationSec": total_dur,
            "cues": cues,
            "comprehensionQuestions": comp_qs,
            "source": art["source"],
        })

    pack_core = {
        "packId": "v8_immersion_library",
        "totalArticles": len(built_articles),
        "genres": GENRE_META,
        "articles": built_articles,
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "attribution": "IELTS Pilot V8.3b Multi-Genre Graded Immersion Library (PD / CC BY / CC BY-SA 4.0 + Kokoro-82M Apache-2.0)",
        },
    }
    pack_ver = f"8.0.0-{sha256_short(pack_core)}"
    pack = {
        "packId": pack_core["packId"],
        "version": pack_ver,
        "totalArticles": pack_core["totalArticles"],
        "genres": pack_core["genres"],
        "articles": pack_core["articles"],
        "source": pack_core["source"],
    }
    PACK_OUT.parent.mkdir(parents=True, exist_ok=True)
    PACK_OUT.write_text(json.dumps(pack, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[immersion] Wrote {PACK_OUT} ({round(PACK_OUT.stat().st_size / 1024.0, 1)} KB, {len(built_articles)} articles)", flush=True)
    return pack


def run_whisper_qc(article_ids: List[str]) -> int:
    """Invoke faster-whisper via audio_venv to verify WER <= 5% (0 LLM tokens)."""
    qc_script = f"""
import json, sys
from pathlib import Path
sys.path.insert(0, {str(ROOT / 'scripts' / 'resources' / 'quality')!r})
from audio_qc_and_select import AudioQCEngine, norm_asr
from jiwer import wer as compute_wer

pack = json.loads(Path({str(PACK_OUT)!r}).read_text(encoding='utf-8'))
target_ids = set({article_ids!r})
qc = AudioQCEngine(load_mos=False, load_accent=False)
failed = 0
for art in pack['articles']:
    aid = art['articleId']
    if target_ids and aid not in target_ids:
        continue
    mp3 = Path({str(ROOT / 'web' / 'public')!r}) / art['audioUrl']
    hyp, _ = qc.transcribe(mp3, word_timestamps=False)
    ref_n = norm_asr(art['text'])
    hyp_n = norm_asr(hyp)
    w = round(float(compute_wer(ref_n, hyp_n)), 4)
    ok = w <= 0.05
    if not ok:
        failed += 1
    print(f"  [whisper] {{aid:<14}} | WER={{w*100:4.2f}}% | {{'PASS' if ok else 'FAIL'}}", flush=True)
sys.exit(1 if failed else 0)
"""
    proc = subprocess.run([AUDIO_PYTHON, "-c", qc_script])
    return proc.returncode


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--canary", action="store_true", help="Build only the first 2 canary articles (A2 + B2)")
    ap.add_argument("--force-audio", action="store_true", help="Re-synthesize all WAVs")
    ap.add_argument("--verify-whisper", action="store_true", help="Run local faster-whisper WER check")
    ap.add_argument("--whisper-ids", nargs="*", default=[], help="Specific articleIds for Whisper spot-check")
    args = ap.parse_args()

    selected = ARTICLES[:2] if args.canary else ARTICLES
    build_articles(selected, force_audio=args.force_audio)

    if args.verify_whisper:
        ids = args.whisper_ids if args.whisper_ids else [a["articleId"] for a in selected]
        return run_whisper_qc(ids)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
