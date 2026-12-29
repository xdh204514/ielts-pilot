# -*- coding: utf-8 -*-
"""
100% original, self-authored General & Workplace Practical English dataset (`track_general.json`).
License: CC-BY-SA-4.0 (`origin: "self_generated"`). Zero exam-jargon or past-paper content.
"""

from __future__ import annotations

from typing import Any, Dict

GENERAL_TRACK_RAW: Dict[str, Any] = {
    "packId": "v9_track_general",
    "trackId": "general",
    "titleZh": "日常与职场英语综合实战题包",
    "rubricId": "cefr_practical_v1",
    "spriteLessonId": "cet_general_listening",
    "listening": [
        {
            "passageId": "gen_lis_meet_01",
            "sectionKind": "workplace_meeting",
            "topicTag": "work_economy",
            "title": "Cross-Regional Product Release Readiness Sync",
            "subtitle": "多口音职场会议精听 · 英美跨时区研发发布排期协调、支付网关压测与灰度上线决策",
            "recommendedMinutes": 6,
            "speakers": [
                {"id": "A", "role": "Sophie (Product Lead, London UK)", "accent": "UK", "voice": "bf_isabella"},
                {"id": "B", "role": "Marcus (Backend Engineer, Seattle US)", "accent": "US", "voice": "am_puck"},
                {"id": "C", "role": "Gavin (QA Lead, Manchester UK)", "accent": "UK", "voice": "bm_daniel"},
            ],
            "turns": [
                {
                    "speaker": "A",
                    "voice": "bf_isabella",
                    "text": "Thanks everyone for hopping on. We are forty-eight hours away from Thursday's billing portal rollout. Marcus, how did overnight load testing go?",
                },
                {
                    "speaker": "B",
                    "voice": "am_puck",
                    "text": "Core checkout handled five thousand concurrent requests smoothly, Sophie, except invoice PDF exports queued up whenever customers attached multipage receipts.",
                },
                {
                    "speaker": "C",
                    "voice": "bm_daniel",
                    "text": "Our quality checks saw the same bottleneck. Nobody lost payment data, yet export emails arrived nearly twelve minutes late under peak load.",
                },
                {
                    "speaker": "A",
                    "voice": "bf_isabella",
                    "text": "Twelve minutes will trigger duplicate support tickets from enterprise finance teams. Can we isolate PDF rendering onto a separate worker queue today?",
                },
                {
                    "speaker": "B",
                    "voice": "am_puck",
                    "text": "Yes, splitting the background worker takes about three hours, and we can rerun the stress test before London logs on tomorrow morning.",
                },
                {
                    "speaker": "A",
                    "voice": "bf_isabella",
                    "text": "Great. Let's keep Thursday's launch as a staged rollout to twenty percent of accounts first, and hold full release until Friday morning once latency stays under ten seconds.",
                },
            ],
            "questions": [
                {
                    "questionId": "gen_lis_meet_01_q1",
                    "qType": "mcq",
                    "prompt": "Which part of the billing system slowed down during overnight load testing?",
                    "options": [
                        "Exporting invoice PDFs with multipage receipt attachments.",
                        "Verifying credit card numbers during initial account sign-up.",
                        "Logging enterprise users into the London dashboard portal.",
                        "Converting foreign currency totals into British pounds.",
                    ],
                    "answer": "Exporting invoice PDFs with multipage receipt attachments.",
                    "evidenceTurnIdx": 1,
                    "evidenceQuote": "invoice PDF exports queued up whenever customers attached multipage receipts",
                    "distractorNoteZh": "Core checkout handled ... smoothly 是正常通过项，except 后才是真正卡顿模块（附带多页收据的 PDF 发票导出排队积压）。",
                    "explanationZh": "Marcus 汇报核心结账并发一切顺畅，唯独客户附加多页收据时 PDF 发票导出会出现队列积压。",
                    "errorTag": "general:listening_connected_speech",
                },
                {
                    "questionId": "gen_lis_meet_01_q2",
                    "qType": "mcq",
                    "prompt": "Why is Sophie concerned about the twelve-minute email delay?",
                    "options": [
                        "Corporate clients might submit repeated customer-support requests.",
                        "Payment records could be permanently erased from the database.",
                        "Banking regulators impose fines whenever receipts take ten minutes.",
                        "Seattle engineers would have to cancel their weekend holiday.",
                    ],
                    "answer": "Corporate clients might submit repeated customer-support requests.",
                    "evidenceTurnIdx": 3,
                    "evidenceQuote": "Twelve minutes will trigger duplicate support tickets from enterprise finance teams.",
                    "distractorNoteZh": "Gavin 已澄清 Nobody lost payment data（无数据丢失），Sophie 担心的是企业财务团队因迟迟收不到邮件而重复提工单。",
                    "explanationZh": "十二分钟延迟虽不丢数据，但会导致企业客户财务人员误以为导出失败而重复提交客服工单。",
                    "errorTag": "general:listening_connected_speech",
                },
                {
                    "questionId": "gen_lis_meet_01_q3",
                    "qType": "mcq",
                    "prompt": "How does Sophie adjust Thursday's release plan at the end of the meeting?",
                    "options": [
                        "Launch initially to one-fifth of users before expanding on Friday.",
                        "Postpone the entire billing portal rollout until next Wednesday.",
                        "Release the update to all accounts on Thursday without PDF exports.",
                        "Move customer support operations temporarily to the Seattle office.",
                    ],
                    "answer": "Launch initially to one-fifth of users before expanding on Friday.",
                    "evidenceTurnIdx": 5,
                    "evidenceQuote": "keep Thursday's launch as a staged rollout to twenty percent of accounts first, and hold full release until Friday morning",
                    "distractorNoteZh": "twenty percent 同义对应 one-fifth；staged rollout 即分阶段灰度上线。",
                    "explanationZh": "Sophie 决定周四先面向 20% 账户灰度发布，待延迟稳定在十秒内后于周五早间全量放开。",
                    "errorTag": "general:listening_connected_speech",
                },
                {
                    "questionId": "gen_lis_meet_01_q4",
                    "qType": "gap_completion",
                    "prompt": "Complete the engineering action: Full Friday release depends on keeping export ____ under ten seconds.",
                    "wordLimit": 1,
                    "answer": "latency",
                    "acceptedAnswers": ["latency"],
                    "evidenceTurnIdx": 5,
                    "evidenceQuote": "hold full release until Friday morning once latency stays under ten seconds",
                    "distractorNoteZh": "留意职场高频工程词汇 latency（响应延迟）。",
                    "explanationZh": "原文尾句明确以 once latency stays under ten seconds 作为周五全量放行的技术指标。",
                    "errorTag": "general:listening_minimal_pairs",
                },
            ],
        },
        {
            "passageId": "gen_lis_serv_01",
            "sectionKind": "daily_service",
            "topicTag": "transport_travel",
            "title": "Resolving an International Courier Customs Hold and Redelivery",
            "subtitle": "生活服务精听 · 国际快件清关资料补交、免仓储费时限与指定邻里代收柜改派",
            "recommendedMinutes": 5,
            "speakers": [
                {"id": "A", "role": "Rachel (Customer, US)", "accent": "US", "voice": "af_kore"},
                {"id": "B", "role": "Oliver (Logistics Coordinator, UK)", "accent": "UK", "voice": "bm_george"},
            ],
            "turns": [
                {
                    "speaker": "A",
                    "voice": "af_kore",
                    "text": "Hello, I received a text alert saying my parcel from Frankfurt is being held at the regional depot. Could you check what is missing?",
                },
                {
                    "speaker": "B",
                    "voice": "bm_george",
                    "text": "Certainly. Looking at your tracking record, the sender declared replacement camera lenses, but the commercial invoice omits the serial numbers.",
                },
                {
                    "speaker": "A",
                    "voice": "af_kore",
                    "text": "I have the repair workshop's PDF receipt right here on my laptop. Will I be charged daily warehouse storage fees while customs reviews it?",
                },
                {
                    "speaker": "B",
                    "voice": "bm_george",
                    "text": "No storage fee applies during the first five business days, provided you upload the document through our clearance portal before five o'clock today.",
                },
                {
                    "speaker": "A",
                    "voice": "af_kore",
                    "text": "I will upload it right after this call. Also, I am travelling on Wednesday—can the driver leave the parcel at a self-service locker instead of my flat?",
                },
                {
                    "speaker": "B",
                    "voice": "bm_george",
                    "text": "Yes, once customs clears the shipment, select the pharmacy parcel locker on Station Road in the app and you will receive a six-digit pickup code.",
                },
            ],
            "questions": [
                {
                    "questionId": "gen_lis_serv_01_q1",
                    "qType": "mcq",
                    "prompt": "Why is Rachel's parcel from Frankfurt currently held at the depot?",
                    "options": [
                        "The attached invoice lacks serial numbers for the camera lenses.",
                        "The street postcode on the shipping label was printed blurred.",
                        "Import duty payment was declined by her credit card issuer.",
                        "Fragile optical equipment requires a separate safety inspection.",
                    ],
                    "answer": "The attached invoice lacks serial numbers for the camera lenses.",
                    "evidenceTurnIdx": 1,
                    "evidenceQuote": "the sender declared replacement camera lenses, but the commercial invoice omits the serial numbers",
                    "distractorNoteZh": "omits the serial numbers 同义对应 lacks serial numbers。",
                    "explanationZh": "客服查询追踪记录后指出，寄件人申报了替换相机镜头，但商业发票漏填了产品序列号。",
                    "errorTag": "general:listening_connected_speech",
                },
                {
                    "questionId": "gen_lis_serv_01_q2",
                    "qType": "mcq",
                    "prompt": "Under what condition can Rachel avoid paying warehouse storage charges?",
                    "options": [
                        "Uploading the receipt online before five o'clock today within five workdays.",
                        "Visiting the airport customs counter in person tomorrow morning.",
                        "Paying an express clearance surcharge of fifteen pounds online.",
                        "Asking the Frankfurt repair shop to fax a new shipping label.",
                    ],
                    "answer": "Uploading the receipt online before five o'clock today within five workdays.",
                    "evidenceTurnIdx": 3,
                    "evidenceQuote": "No storage fee applies during the first five business days, provided you upload the document through our clearance portal before five o'clock today.",
                    "distractorNoteZh": "留意双重条件：前五个工作日免收仓储费，且今天下午五点前经清关门户上传单据。",
                    "explanationZh": "前五个工作日免收仓储费，前提是她在今日下午五点前通过清关门户上传维修单据。",
                    "errorTag": "general:listening_connected_speech",
                },
                {
                    "questionId": "gen_lis_serv_01_q3",
                    "qType": "mcq",
                    "prompt": "How will Rachel collect her parcel while she is away from her flat on Wednesday?",
                    "options": [
                        "Redirecting it to a pharmacy locker with a six-digit code.",
                        "By authorizing her downstairs neighbour to sign for the package.",
                        "By rescheduling home delivery for the following Monday evening.",
                        "By picking it up directly from the regional depot reception desk.",
                    ],
                    "answer": "Redirecting it to a pharmacy locker with a six-digit code.",
                    "evidenceTurnIdx": 5,
                    "evidenceQuote": "select the pharmacy parcel locker on Station Road in the app and you will receive a six-digit pickup code",
                    "distractorNoteZh": "对应客服给出的自助改派方案：清关放行后在应用内改选车站路药房快递柜，凭六位取件码自取。",
                    "explanationZh": "清关完成后可在 App 中选择车站路药房自助快递柜，届时会收到六位数字取件码。",
                    "errorTag": "general:listening_connected_speech",
                },
                {
                    "questionId": "gen_lis_serv_01_q4",
                    "qType": "gap_completion",
                    "prompt": "Complete the detail: The sender's commercial ____ omitted the lens serial numbers.",
                    "wordLimit": 1,
                    "answer": "invoice",
                    "acceptedAnswers": ["invoice"],
                    "evidenceTurnIdx": 1,
                    "evidenceQuote": "the commercial invoice omits the serial numbers",
                    "distractorNoteZh": "高频跨境物流与商务实务词 invoice（商业发票）。",
                    "explanationZh": "原文第二轮明确提到 commercial invoice（商业发票）遗漏了序列号。",
                    "errorTag": "general:listening_minimal_pairs",
                },
            ],
        },
    ],
    "bankedCloze": [],
    "paragraphMatching": [],
    "carefulReading": [
        {
            "passageId": "gen_cr_01",
            "tier": "full_800",
            "topicTag": "work_economy",
            "title": "Why Asynchronous Documentation Outperforms Back-to-Back Video Calls",
            "subtitle": "外刊商业与技术深度阅读 · 跨时区工程与产品团队如何用“异步文档先行”终结会议疲劳",
            "recommendedMinutes": 10,
            "paragraphs": [
                {
                    "id": "A",
                    "text": "When organizations first shifted to hybrid and distributed schedules, many managers tried to replicate hallway conversations by booking thirty-minute video calls for every minor decision. Within months, calendars filled with back-to-back blocks from nine to six, forcing engineers, analysts, and designers to push actual deep work into late evening hours. What looked like constant alignment on the calendar often masked decision amnesia: agreements reached verbally vanished as soon as the call window closed.",
                },
                {
                    "id": "B",
                    "text": "High-performing international teams have responded by adopting an asynchronous-first workflow anchored in concise written decision briefs. Before scheduling any cross-time-zone meeting, a project owner circulates a one-page memo outlining context, constraints, two viable options, and an explicit recommendation. Colleagues in Singapore, Berlin, and Toronto add structured margin comments during their normal working hours rather than dialing in at midnight.",
                },
                {
                    "id": "C",
                    "text": "Writing proposals down beforehand changes the quality of reasoning itself. In live meetings, charisma and quick speaking speed frequently overshadow quieter specialists—especially second-language English speakers who may have spotted a subtle operational risk. Asynchronous memos level the playing field by rewarding clarity of evidence over theatrical delivery, while simultaneously creating a searchable institutional archive for colleagues who join the team six months later.",
                },
                {
                    "id": "D",
                    "text": "Asynchronous collaboration is not a crusade to abolish live conversation altogether. Sensitive performance feedback, urgent production incidents, and early-stage creative brainstorming still benefit immensely from real-time voice tone and rapid give-and-take. The golden rule practised by mature teams is straightforward: default to structured writing for status updates and routine trade-offs, so live meetings remain rare, well-prepared, and genuinely engaging.",
                },
            ],
            "questions": [
                {
                    "questionId": "gen_cr_01_q1",
                    "qType": "mcq",
                    "prompt": "What does the author mean by 'decision amnesia' in Paragraph A?",
                    "paragraphRef": "A",
                    "options": [
                        "Verbal agreements from unrecorded calls are soon forgotten.",
                        "Managers forget to send calendar invitations to remote team members.",
                        "Employees lose focus when working alone without video supervision.",
                        "Software tools accidentally delete shared project calendars overnight.",
                    ],
                    "answer": "Verbal agreements from unrecorded calls are soon forgotten.",
                    "evidenceParagraph": "A",
                    "evidenceQuote": "agreements reached verbally vanished as soon as the call window closed",
                    "errorTag": "general:reading_paraphrase",
                    "explanationZh": "冒号后直接解释了 decision amnesia：纯靠口头达成的共识往往在视频窗口关闭后便烟消云散、无据可查。",
                },
                {
                    "questionId": "gen_cr_01_q2",
                    "qType": "mcq",
                    "prompt": "How do distributed teams use one-page decision briefs before cross-time-zone discussions?",
                    "paragraphRef": "B",
                    "options": [
                        "Staff review options and comment during their local work hours.",
                        "Colleagues must stay awake until midnight to read the document together live.",
                        "Project owners hide their own preference until everyone votes anonymously.",
                        "Briefs are restricted to twenty-page legal contracts reviewed by executives.",
                    ],
                    "answer": "Staff review options and comment during their local work hours.",
                    "evidenceParagraph": "B",
                    "evidenceQuote": "Colleagues in Singapore, Berlin, and Toronto add structured margin comments during their normal working hours rather than dialing in at midnight.",
                    "errorTag": "general:reading_long_clause",
                    "explanationZh": "B 段说明一页纸决策简报让新加坡、柏林与多伦多的同事都能在各自正常工作时段批注意见，无需半夜参会。",
                },
                {
                    "questionId": "gen_cr_01_q3",
                    "qType": "mcq",
                    "prompt": "Why do written memos benefit second-language English speakers and quieter specialists?",
                    "paragraphRef": "C",
                    "options": [
                        "Focus shifts toward clear evidence over fast spoken delivery.",
                        "Automated translation tools write all engineering proposals on their behalf.",
                        "Written memos excuse technical specialists from justifying their opinions.",
                        "New employees are barred from reading past debates for six months.",
                    ],
                    "answer": "Focus shifts toward clear evidence over fast spoken delivery.",
                    "evidenceParagraph": "C",
                    "evidenceQuote": "Asynchronous memos level the playing field by rewarding clarity of evidence over theatrical delivery",
                    "errorTag": "general:reading_paraphrase",
                    "explanationZh": "C 段指出实时会议中口才语速易压过谨慎的专家（尤其是非母语者），而书面简报以论据清晰度而非即兴表现力论英雄。",
                },
                {
                    "questionId": "gen_cr_01_q4",
                    "qType": "mcq",
                    "prompt": "Which situations still call for real-time synchronous conversation according to Paragraph D?",
                    "paragraphRef": "D",
                    "options": [
                        "Delicate personal feedback, urgent outages, and open-ended ideation.",
                        "Weekly routine status reports across five different time zones.",
                        "Archiving technical specifications for future engineering hires.",
                        "Approving minor formatting changes in internal documentation.",
                    ],
                    "answer": "Delicate personal feedback, urgent outages, and open-ended ideation.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "Sensitive performance feedback, urgent production incidents, and early-stage creative brainstorming still benefit immensely from real-time voice tone and rapid give-and-take.",
                    "errorTag": "general:reading_paraphrase",
                    "explanationZh": "D 段明确列出三类仍高度受益于实时语音语调与快速互动的场景：敏感绩效反馈、紧急线上故障与早期创意头脑风暴。",
                },
                {
                    "questionId": "gen_cr_01_q5",
                    "qType": "mcq",
                    "prompt": "What overarching principle do mature hybrid teams follow?",
                    "paragraphRef": "D",
                    "options": [
                        "Default to clear writing so live meetings remain rare and focused.",
                        "Cancel all live voice calls permanently in favour of instant chat messages.",
                        "Hold daily nine-to-six video calls to protect company team spirit.",
                        "Reserve written memos exclusively for external client negotiations.",
                    ],
                    "answer": "Default to clear writing so live meetings remain rare and focused.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "default to structured writing for status updates and routine trade-offs, so live meetings remain rare, well-prepared, and genuinely engaging",
                    "errorTag": "general:reading_long_clause",
                    "explanationZh": "D 段尾句总结黄金准则：常规进度同步与方案权衡默认走结构化文档，从而让实时会议精简、有备而来且真正高效。",
                },
            ],
        },
        {
            "passageId": "gen_cr_02",
            "tier": "medium_450",
            "topicTag": "technology",
            "title": "Service-Level Agreement & Escalation Guide for Enterprise Cloud Clients",
            "subtitle": "实用职场文档阅读 · 企业级云服务 SLA 可用性分级、故障响应时效与赔付申报细则",
            "recommendedMinutes": 8,
            "paragraphs": [
                {
                    "id": "A",
                    "text": "Northern Cloud Services commits to a monthly uptime percentage of at least 99.95% across all production database clusters. Scheduled maintenance windows—announced via email and dashboard banner at least seven calendar days in advance and capped at two hours per quarter—are excluded from downtime calculations, provided maintenance occurs between 02:00 and 05:00 UTC on Sundays.",
                },
                {
                    "id": "B",
                    "text": "Incident response times depend on severity classification submitted through the Verified Support Portal. Severity-1 (Critical Outage: complete loss of production checkout or authentication affecting multiple users) guarantees first engineer acknowledgement within fifteen minutes, 24/7. Severity-2 (Degraded Performance: partial feature slowdown with an available operational workaround) carries a two-hour acknowledgement target during business days.",
                },
                {
                    "id": "C",
                    "text": "Please note that chat messages sent directly to an account manager or replies to automatic billing emails do not initiate the official SLA response clock. To trigger Severity-1 paging, authorized client administrators must file a ticket inside the portal and select 'Production Impact: Critical', which immediately alerts the on-call reliability engineer.",
                },
                {
                    "id": "D",
                    "text": "If monthly uptime falls below 99.95%, affected enterprise customers are eligible for a service credit equal to ten percent of that month's base hosting fee (rising to twenty-five percent if uptime drops below 99.0%). Credit claims must be submitted with affected cluster IDs within thirty calendar days after the close of the billing month; credits are applied against future invoices and are not redeemable as cash refunds.",
                },
            ],
            "questions": [
                {
                    "questionId": "gen_cr_02_q1",
                    "qType": "mcq",
                    "prompt": "When is scheduled maintenance excluded from monthly downtime calculations?",
                    "paragraphRef": "A",
                    "options": [
                        "When notified seven days ahead, under two quarterly hours, in Sunday early UTC hours.",
                        "Whenever engineers complete database patches in less than sixty minutes on weekdays.",
                        "When announced twenty-four hours beforehand through a direct message to managers.",
                        "Whenever monthly cluster uptime remains above ninety-eight percent overall.",
                    ],
                    "answer": "When notified seven days ahead, under two quarterly hours, in Sunday early UTC hours.",
                    "evidenceParagraph": "A",
                    "evidenceQuote": "announced via email and dashboard banner at least seven calendar days in advance and capped at two hours per quarter—are excluded from downtime calculations, provided maintenance occurs between 02:00 and 05:00 UTC on Sundays",
                    "errorTag": "general:reading_long_clause",
                    "explanationZh": "A 段长句包含三项并列豁免条件：提前至少 7 个自然日通知、每季度不超过 2 小时、且在周日 UTC 02:00–05:00 时段内执行。",
                },
                {
                    "questionId": "gen_cr_02_q2",
                    "qType": "mcq",
                    "prompt": "How would a partial feature slowdown that still has a working temporary solution be classified?",
                    "paragraphRef": "B",
                    "options": [
                        "Severity-2, with a two-hour response target on business days.",
                        "Severity-1, with a fifteen-minute response guarantee round the clock.",
                        "Scheduled maintenance, excluded from any engineer response target.",
                        "Billing inquiry, handled automatically at the end of the quarter.",
                    ],
                    "answer": "Severity-2, with a two-hour response target on business days.",
                    "evidenceParagraph": "B",
                    "evidenceQuote": "Severity-2 (Degraded Performance: partial feature slowdown with an available operational workaround) carries a two-hour acknowledgement target during business days.",
                    "errorTag": "general:reading_paraphrase",
                    "explanationZh": "B 段明确定义：局部功能变慢且有可用临时替代方案（operational workaround）属于 Severity-2，工作日响应目标为两小时。",
                },
                {
                    "questionId": "gen_cr_02_q3",
                    "qType": "mcq",
                    "prompt": "What must a client administrator do to start the official Severity-1 SLA timer?",
                    "paragraphRef": "C",
                    "options": [
                        "File a portal ticket marked critical production impact.",
                        "Send an urgent instant message directly to their dedicated account manager.",
                        "Reply to the monthly automated billing email with server screenshots.",
                        "Wait thirty calendar days until the current billing cycle closes.",
                    ],
                    "answer": "File a portal ticket marked critical production impact.",
                    "evidenceParagraph": "C",
                    "evidenceQuote": "authorized client administrators must file a ticket inside the portal and select 'Production Impact: Critical'",
                    "errorTag": "general:reading_long_clause",
                    "explanationZh": "C 段特别提醒私聊客户经理或回复账单邮件均不会启动 SLA 计时，必须在支持门户提单并勾选关键生产影响。",
                },
                {
                    "questionId": "gen_cr_02_q4",
                    "qType": "mcq",
                    "prompt": "What compensation applies if a production cluster achieves 99.4% uptime in a month?",
                    "paragraphRef": "D",
                    "options": [
                        "A ten percent credit deducted from upcoming hosting invoices.",
                        "A twenty-five percent direct cash refund wired to the client's bank.",
                        "A full waiver of all hosting fees for the following three months.",
                        "No compensation, because uptime stayed above ninety-nine percent.",
                    ],
                    "answer": "A ten percent credit deducted from upcoming hosting invoices.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "If monthly uptime falls below 99.95%, affected enterprise customers are eligible for a service credit equal to ten percent of that month's base hosting fee",
                    "errorTag": "general:reading_long_clause",
                    "explanationZh": "99.4% 低于 99.95% 但高于 99.0%，因此适用 10% 服务抵扣额度（用于抵扣后续账单，不可兑现退款）。",
                },
                {
                    "questionId": "gen_cr_02_q5",
                    "qType": "mcq",
                    "prompt": "What is the deadline for submitting a service credit claim?",
                    "paragraphRef": "D",
                    "options": [
                        "Within thirty calendar days after the relevant billing month ends.",
                        "Within fifteen minutes of the initial production database outage.",
                        "At least seven calendar days before the next quarterly maintenance.",
                        "Within two business hours after the reliability engineer responds.",
                    ],
                    "answer": "Within thirty calendar days after the relevant billing month ends.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "Credit claims must be submitted with affected cluster IDs within thirty calendar days after the close of the billing month",
                    "errorTag": "general:reading_paraphrase",
                    "explanationZh": "D 段规定赔付额度申请须在该计费月结束后的 30 个自然日内附上受影响集群 ID 提交。",
                },
            ],
        },
    ],
    "writing": [
        {
            "promptId": "gen_wr_01",
            "taskType": "workplace_email",
            "rubricId": "cefr_practical_v1",
            "topicTag": "work_economy",
            "title": "Cross-Departmental Email: Aligning Launch Dates After API Security Review",
            "scenarioZh": "跨部门职场邮件：你是产品项目负责人，因安全审计发现第三方接口需补做加密加固，原定下周三的海外新功能上线需顺延五天至下周一。请给市场与客服团队负责人写一封专业对齐邮件（120–200 词）。",
            "promptEn": (
                "Write a clear, professional email (120–200 words) to the Marketing and Customer Support leads "
                "explaining a five-day launch adjustment (moving from next Wednesday to the following Monday) so "
                "engineering can complete an API encryption upgrade. State the updated timeline clearly, outline "
                "impact on their teams, and propose next steps."
            ),
            "minWords": 120,
            "maxWords": 200,
            "recommendedMinutes": 20,
            "outlineScaffold": [
                "首段（结论先行 BLUF）：第一句直接写明上线日期由下周三微调至下周一及核心原因（完成第三方支付接口加密升级），绝不绕弯铺垫。",
                "中段（跨部门影响与就绪项）：分别说明对市场宣发邮件排期与客服知识库预演的具体时间节点更新。",
                "尾段（明确行动项 CTA）：附上更新后的时间表链接，并确认明早 15 分钟简短同步会前需反馈的事项。",
            ],
            "collocations": [
                {"phrase": "shift our target release window from ... to ...", "zh": "将目标发布窗口从……调整至……"},
                {"phrase": "complete an encryption patch", "zh": "完成一项加密安全补丁"},
                {"phrase": "avoid weekend customer friction", "zh": "避免周末客户体验波动"},
                {"phrase": "flag any scheduling conflicts by...", "zh": "在……前标出任何排期冲突"},
            ],
            "pitfallAlertZh": "国际职场邮件贵在 BLUF（Bottom Line Up Front 结论先行）、不推诿指责（blameless tone）且行动截止时间精确到具体日期。",
            "modelEssayEn": (
                "Subject: Launch Timeline Update: International Checkout Moves to Monday, 18 May\n\n"
                "Hi Elena and David,\n\n"
                "Quick heads-up on our International Checkout release: we are shifting our target launch window by "
                "five days, from Wednesday, 13 May to Monday, 18 May at 09:00 UTC. During yesterday's security audit, "
                "our engineering team identified a third-party webhook encryption patch that we want to complete and "
                "stress-test thoroughly before opening traffic.\n\n"
                "Here is how the revised schedule affects our shared milestones:\n"
                "- Marketing: Please hold the customer announcement newsletter and social posts until Monday morning.\n"
                "- Customer Support: Staging access is ready now, so Thursday's agent walkthrough can proceed as planned "
                "with zero changes to the user interface.\n\n"
                "Launching on a Monday morning also gives all three teams full weekday coverage to monitor early "
                "transactions and avoid weekend customer friction. Please let me know by 16:00 tomorrow if this five-day "
                "shift creates any campaign conflicts.\n\n"
                "Best regards,\n"
                "Alex"
            ),
            "modelEssayZh": (
                "主题：上线时间更新：国际结账功能调整至 5 月 18 日（周一）发布\n\n"
                "Elena、David 你们好：\n\n"
                "同步一下国际结账功能的发布进展：我们将目标上线窗口顺延五天，由 5 月 13 日（周三）调整至 5 月 18 日（周一）UTC 09:00。在昨天的安全审计中，工程团队发现一处第三方回调接口需补充加密补丁，我们希望在放开流量前完成加固与完整压测。\n\n"
                "排期更新对各组里程碑的具体影响如下：\n"
                "- 市场组：请将客户上线公告邮件与社媒推文暂缓至周一早间发送。\n"
                "- 客服组：预发环境现已就绪，且前端界面零改动，周四的客服演练可按原计划正常进行。\n\n"
                "改在周一早间上线也便于我们三方团队拥有完整工作日值守观察早期交易。若五天顺延对宣发排期有任何冲突，请在明天 16:00 前告知我。\n\n"
                "顺颂工作顺利，\nAlex"
            ),
            "errorTag": "general:writing_register_tone",
        },
        {
            "promptId": "gen_wr_02",
            "taskType": "project_postmortem",
            "rubricId": "cefr_practical_v1",
            "topicTag": "technology",
            "title": "Blameless Project Postmortem: Search Latency Spike & Prevention Plan",
            "scenarioZh": "职场项目复盘简报：周二促销高峰期站内搜索响应一度延迟 8 秒，团队在 25 分钟内通过扩容缓存恢复。请撰写一份对事不对人（Blameless）的复盘摘要（120–200 词），涵盖事件影响、根因分析与两项长效预防措施。",
            "promptEn": (
                "Write a concise, blameless project postmortem summary (120–200 words) following a 25-minute search "
                "latency spike during Tuesday's promotional campaign. Summarize customer impact, explain the technical "
                "root cause clearly, and commit to two concrete preventative actions with clear ownership."
            ),
            "minWords": 120,
            "maxWords": 200,
            "recommendedMinutes": 25,
            "outlineScaffold": [
                "事件影响摘要（Impact Summary）：精确量化受影响时长（25 分钟）、波及范围与恢复方式，不隐瞒亦不渲染情绪。",
                "根因定位（Root Cause）：聚焦系统机制（如新上线筛选器未命中缓存索引触发全表查询）而非归咎个人失误。",
                "预防改进项（Preventative Action Items）：列出 2 条可验证的工程护栏（自动化慢查询门禁、促销前两倍峰值预压测）。",
            ],
            "collocations": [
                {"phrase": "experience elevated search latency", "zh": "遭遇搜索响应延迟升高"},
                {"phrase": "restore normal response times", "zh": "恢复正常响应速度"},
                {"phrase": "bypass the memory cache", "zh": "绕过了内存缓存"},
                {"phrase": "prevent recurrence during peak traffic", "zh": "防止在流量高峰期重演"},
            ],
            "pitfallAlertZh": "职场复盘报告最忌模糊词汇（如 We will be more careful next time），每条改进措施必须是具体可落地的系统机制。",
            "modelEssayEn": (
                "Incident Postmortem Summary: Promotional Search Slowdown (12 May)\n\n"
                "Impact: Between 10:05 and 10:30 UTC on Tuesday, approximately eighteen percent of catalogue search "
                "queries experienced elevated latency of up to eight seconds. Payment processing and saved carts remained "
                "unaffected, and the on-call team restored normal sub-second response times at 10:30 UTC by scaling "
                "read replicas and enabling query caching.\n\n"
                "Root Cause: A newly added price-range filter bypassed our primary memory cache whenever users sorted "
                "items by discount percentage, triggering full-table database scans once promotional traffic tripled.\n\n"
                "Preventative Actions:\n"
                "1. Add composite database indexes and automated slow-query checks to our release pipeline so missing "
                "index filters fail pre-deployment builds (Owner: Backend Team, due Friday).\n"
                "2. Run mandatory double-peak load simulations forty-eight hours before every major marketing campaign "
                "to verify cache hit rates across all filter combinations (Owner: Platform QA, starting next sprint)."
            ),
            "modelEssayZh": (
                "故障复盘简报：促销期间搜索响应变慢事件（5 月 12 日）\n\n"
                "影响范围：周二 UTC 10:05 至 10:30 期间，约 18% 的商品目录搜索请求出现最高 8 秒的响应延迟。结账与购物车功能未受影响，值班团队通过扩容只读副本并启用查询缓存，于 10:30 恢复亚秒级正常响应。\n\n"
                "根本原因：新上线的价格区间筛选器在用户按折扣率排序时绕过了主内存缓存，导致促销流量翻三倍后触发无索引数据库扫描。\n\n"
                "长效预防措施：\n"
                "1. 补齐复合数据库索引，并在发布流水线接入慢查询自动门禁，使未命中索引的筛选条件在部署前即被拦截（负责人：后端组，周五前完成）。\n"
                "2. 每次大型营销活动前 48 小时执行双倍峰值负载压测，核验全部筛选组合的缓存命中率（负责人：平台测试组，下个迭代起执行）。"
            ),
            "errorTag": "general:writing_register_tone",
        },
    ],
    "speaking": [
        {
            "speakingId": "gen_sp_01",
            "taskKind": "status_report_2min",
            "rubricId": "cefr_practical_v1",
            "topicTag": "work_economy",
            "title": "Two-Minute Weekly Work Status & Blocker Escalation Report",
            "scenarioZh": "2 分钟工作汇报口语：在跨部门周例会上，用 2 分钟清晰汇报本周已交付的核心进展、当前遇到的一项外部依赖卡点（Blocker）及需要相关团队配合的具体支持。",
            "promptEn": "Deliver a structured two-minute weekly status update to your cross-functional team. Cover your completed milestone, one current dependency blocker, and the specific support you need this week.",
            "prepSeconds": 60,
            "speakSeconds": 120,
            "structureBullets": [
                "已完成进展（Completed）：用 30 秒简明交付结果与量化效果，不报流水账。",
                "当前卡点与影响（Current Blocker）：客观指出卡在哪一项接口或审批上，以及若不解决对下周里程碑的影响。",
                "明确求助与下一步（Ask & Next Steps）：点明需要哪位伙伴在何时前协助确认，自己同步推进的备选工作。",
            ],
            "usefulChunks": [
                {"phrase": "wrap up the onboarding redesign", "zh": "完成新用户引导改版收尾"},
                {"phrase": "hit a dependency blocker on...", "zh": "在……上遇到一项外部依赖卡点"},
                {"phrase": "keep Friday's milestone on track", "zh": "确保周五的里程碑按期推进"},
                {"phrase": "in parallel, we are moving ahead with...", "zh": "与此同时，我们正同步推进……"},
            ],
            "followUpQuestions": [
                {
                    "questionEn": "If the external team cannot deliver by Thursday, what fallback option will you propose?",
                    "angleHintZh": "可提出采用功能开关（feature flag）先上线核心主流程、次要模块下周热更新的折中预案。",
                },
                {
                    "questionEn": "How do you keep a status update concise when senior executives ask unexpected detail questions?",
                    "angleHintZh": "可先用一句话直接回答结论，再提议会后发送详细数据附录以免占用全员时间。",
                },
            ],
            "sampleResponseEn": (
                "Good morning everyone. Here is a quick two-minute update on our mobile onboarding redesign. "
                "First, on completed work: yesterday we wrapped up usability testing with twenty new customers, and "
                "our simplified three-step registration flow raised completion rates from sixty-two to eighty-four "
                "percent. Second, we currently have one dependency blocker: the localized SMS verification templates "
                "for our German and Japanese users are still awaiting legal sign-off. If those strings are not approved "
                "by Wednesday afternoon, Friday's international beta build will slip into next week. Could someone "
                "from Legal review the four short templates I linked in the shared tracker today? In parallel, our "
                "engineers are finalizing analytics events and dark-mode polish so we remain ready to ship the moment "
                "approval lands."
            ),
            "errorTag": "general:speaking_fluency_chunks",
        },
        {
            "speakingId": "gen_sp_02",
            "taskKind": "scenario_response",
            "rubricId": "cefr_practical_v1",
            "topicTag": "work_economy",
            "title": "Negotiating Scope Trade-Offs When a Client Requests Urgent Additions",
            "scenarioZh": "职场情景沟通应对：距离交付仅剩一周，客户突然希望临时追加“自定义导出报表”功能且不愿推迟原定上线日。请用礼貌坚定的职业英语回应并给出分期交付方案。",
            "promptEn": "One week before a major project deadline, an important client asks to add a custom reporting dashboard without moving the launch date. Respond empathetically, protect quality, and propose a phased delivery trade-off.",
            "prepSeconds": 45,
            "speakSeconds": 90,
            "structureBullets": [
                "共情肯定需求价值：先认可该自定义报表对客户月度复盘的实际价值，避免生硬说 No。",
                "透明阐明质量风险：解释距上线仅剩一周，强塞新模块会压缩核心测试并危及首发稳定性。",
                "给出双赢二选一方案（Phased Trade-off）：保下周按时高质量上线核心版 + 紧接着两周内作为 1.1 版本交付自定义报表。",
            ],
            "usefulChunks": [
                {"phrase": "see why that dashboard adds real value", "zh": "理解为何该看板能带来切实价值"},
                {"phrase": "compromise stability right before launch", "zh": "在临上线前牺牲系统稳定性"},
                {"phrase": "propose a two-phase delivery approach", "zh": "提议分两期交付的方案"},
                {"phrase": "ship a rock-solid core release on schedule", "zh": "按期交付稳健可靠的核心首发版"},
            ],
            "followUpQuestions": [
                {
                    "questionEn": "What if the client insists they need basic export data for a board meeting next Friday?",
                    "angleHintZh": "可提供轻量临时折中解（一键导出标准 CSV 数据表），把复杂可视化看板留到二期开发。",
                },
                {
                    "questionEn": "Why is offering trade-off options more effective than simply saying engineers are too busy?",
                    "angleHintZh": "把对抗性的“做不到”转化为由客户共同参与优先级取舍的透明商业决策。",
                },
            ],
            "sampleResponseEn": (
                "Thank you for sharing how your regional managers plan to use the custom reporting dashboard—I can "
                "completely see why having tailored filters adds real value for your monthly review. Because we are "
                "now in final quality assurance for next Friday's launch, squeezing a brand-new reporting module into "
                "this build would cut regression testing short and risk stability at launch. To protect your release "
                "while delivering the analytics you need, I would like to propose a two-phase approach. We can ship "
                "the rock-solid core platform on schedule next Friday with a clean CSV data export, and then deliver "
                "the interactive custom dashboard two weeks later in Version 1.1. Would "
                "that phased plan cover your immediate board metrics?"
            ),
            "errorTag": "general:speaking_tense_consistency",
        },
    ],
}
