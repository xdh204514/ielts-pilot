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
    article_plans: List[Tuple[Dict[str, Any], str, List[Tuple[str, bool, Path, Path]]]] = []

    for art in articles:
        aid = art["articleId"]
        voice = voices.get(art.get("voiceSlot", "uk_female"), "bf_isabella")
        sent_pairs = split_paragraphs_and_sentences(art["text"])
        adir = WORK_DIR / aid
        adir.mkdir(parents=True, exist_ok=True)
        plan_items: List[Tuple[str, bool, Path, Path]] = []
        for idx, (s_text, is_para_end) in enumerate(sent_pairs):
            raw_wav = adir / f"s{idx:02d}_raw.wav"
            pcm_wav = adir / f"s{idx:02d}_pcm.wav"
            plan_items.append((s_text, is_para_end, raw_wav, pcm_wav))
            if force_audio or not (raw_wav.exists() and raw_wav.stat().st_size > 1000):
                jobs.append({
                    "id": f"{aid}_s{idx:02d}",
                    "voice": voice,
                    "text": s_text,
                    "speed": 0.96 if art["cefr"] == "A2" else 1.0,
                    "outWav": str(raw_wav),
                    "force": force_audio,
                })
        article_plans.append((art, voice, plan_items))

    if jobs:
        jobs_file = WORK_DIR / "_immersion_kokoro_jobs.json"
        jobs_file.write_text(json.dumps(jobs, ensure_ascii=False), encoding="utf-8")
        print(f"[immersion] Synthesizing {len(jobs)} sentences with local Kokoro-82M (q8)...", flush=True)
        subprocess.run([NODE_BIN, str(BUILD_DIR / "kokoro_gen.mjs"), "--in", str(jobs_file)], check=True)
    else:
        print("[immersion] All sentence WAVs already cached.", flush=True)

    # 2. Concatenate per-article MP3 (64kbps mono 24kHz) and compute exact sentence-level cues
    built_articles: List[Dict[str, Any]] = []
    for art, voice, plan_items in article_plans:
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
            "source": art["source"],
        })

    pack = {
        "packId": "v8_immersion_library",
        "version": "8.3.0",
        "totalArticles": len(built_articles),
        "genres": GENRE_META,
        "articles": built_articles,
        "source": {
            "origin": "self_generated",
            "license": "CC BY-SA 4.0",
            "attribution": "IELTS Pilot V8.3b Multi-Genre Graded Immersion Library (PD / CC BY / CC BY-SA 4.0 + Kokoro-82M Apache-2.0)",
        },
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
