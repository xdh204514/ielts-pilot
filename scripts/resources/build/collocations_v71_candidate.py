#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V7.1 — Clean 8-Domain Academic Writing Collocations Bank.

Replaces the legacy 10-topic layout with an original 8-domain IELTS Writing
taxonomy (Task 1 Data/Maps/Processes + 7 Task 2 analytical domains):
  - 8 domains x 38 collocations = 304 original Band 7.0–8.0 British-English
    verb-phrase collocations.
  - Zero US spellings, zero Harper British issues, zero banned commercial
    references, zero duplicate phrases.

Export:
  WRITING_COLLOCATION_DOMAINS: List[Tuple[str, str, List[Tuple[str, str]]]]
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Tuple

SCRIPTS_DIR = Path(__file__).resolve().parents[2]
QUALITY_DIR = Path(__file__).resolve().parents[1] / "quality"

COLLOCATIONS_SOURCE_META: Dict[str, Any] = {
    "origin": "self_generated",
    "id": "v71:writing_collocations:8domains",
    "license": "CC-BY-SA-4.0",
    "attribution": "IELTS Pilot V7.1 Curriculum (self_generated, CC BY-SA 4.0)",
}

WRITING_COLLOCATION_DOMAINS: List[Tuple[str, str, List[Tuple[str, str]]]] = [
    # -------------------------------------------------------------------------
    # Domain 1: Task 1 Data Trends, Static Proportions, Maps & Processes (32)
    # -------------------------------------------------------------------------
    (
        "wcolloc_d01",
        "图表趋势、比例对比与地图流程（Task 1 Data, Maps & Processes）",
        [
            ("illustrate shifts in household spending", "展示家庭支出的变化"),
            ("follow a steady upward trajectory", "呈现稳步上升的轨迹"),
            ("experience a sharp downward trend", "经历急剧的下降趋势"),
            ("witness a marked expansion in rail travel", "见证铁路出行的大幅增长"),
            ("surpass private car usage by the final year", "在末年超过私家车使用率"),
            ("fluctuate within a narrow range", "在较窄区间内上下波动"),
            ("stabilise at roughly two thirds of total output", "在总产出的约三分之二处趋稳"),
            ("reach a peak in the middle of the period", "在统计中期达到峰值"),
            ("decline gradually over a twenty-year period", "在二十年期间逐步下降"),
            ("remain broadly unchanged throughout the decade", "在整个十年间基本保持不变"),
            ("double in volume between the first two intervals", "在前两个时间段内体量翻倍"),
            ("fall to a low point near the end of the century", "在世纪末附近跌至低点"),
            ("constitute the largest single share of expenditure", "构成支出中最大的单一份额"),
            ("account for a marginal proportion of total energy", "在总能源中仅占微小比例"),
            ("dominate national electricity production", "主导全国电力生产"),
            ("reveal a stark disparity between regions", "揭示地区之间的悬殊差距"),
            ("represent a twofold gap between the two cities", "体现两座城市间两倍的落差"),
            ("claim a negligible slice of municipal budgets", "在市政预算中仅占微乎其微的一小块"),
            ("demolish disused factories to make way for flats", "拆除废弃工厂为公寓腾地"),
            ("repurpose brick warehouses into art galleries", "将砖砌仓库改造成美术馆"),
            ("redevelop former dockyards for public leisure", "重新开发旧船坞用于公共休闲"),
            ("clear eastern woodland to construct sports courts", "清除东侧林地以修建运动场"),
            ("extend the coastal railway line southward", "将沿海铁路线向南延伸"),
            ("convert a traffic road into a pedestrian zone", "将机动车道改造为步行区"),
            ("preserve historic landmarks intact along the coast", "沿海岸完好保留历史地标"),
            ("construct a footbridge adjacent to the main pier", "在主栈桥毗邻处修建人行天桥"),
            ("comprise six distinct stages of production", "包含六个清晰的制造阶段"),
            ("extract raw clay from open quarry sites", "从露天采石场开采原生黏土"),
            ("purify collected rainwater through layered filters", "通过多层滤网净化收集的雨水"),
            ("heat crushed glass inside a high-temperature furnace", "在高温熔炉中加热碎玻璃"),
            ("condense rising vapour into liquid water", "将上升蒸汽冷凝为液态水"),
            ("distribute finished goods to regional retailers", "将成品配送至区域零售商"),
            ("overtake older transport modes before the final year", "在末年前反超旧有交通方式"),
            ("shrink sharply across the middle decade", "在中间十年内急剧萎缩"),
            ("outnumber rural residents by a wide margin", "在人数上大幅超过乡村居民"),
            ("replace former industrial yards with landscaped parks", "以景观公园取代旧工业堆场"),
            ("separate crushed material through automated screens", "通过自动筛网分拣粉碎物料"),
            ("cool molten glass inside shaped steel moulds", "在定型钢模中冷却熔融玻璃"),
        ],
    ),
    # -------------------------------------------------------------------------
    # Domain 2: Public Finance, Infrastructure & Urban Mobility (32)
    # -------------------------------------------------------------------------
    (
        "wcolloc_d02",
        "公共财政、城市基建与交通治理（Public Finance, Infrastructure & Urban Mobility）",
        [
            ("allocate public funds to essential services", "将公共资金划拨给基础民生服务"),
            ("prioritise capital investment in commuter rail", "优先向市域铁路投入基建资金"),
            ("alleviate peak-hour congestion on arterial roads", "缓解主干道高峰时段交通拥堵"),
            ("subsidise season tickets for low-income commuters", "为低收入通勤者补贴交通季票"),
            ("expand protected cycle lanes across city centres", "在市中心扩建受保护的自行车道"),
            ("modernise ageing water and power networks", "现代化改造老化的供水与供电管网"),
            ("curb uncontrolled suburban expansion", "遏制无序的郊区蔓延扩张"),
            ("provide affordable housing near transit hubs", "在交通枢纽附近提供可负担住房"),
            ("revitalise neglected industrial neighbourhoods", "振兴被忽视的旧工业街区"),
            ("improve pedestrian safety around primary schools", "提升小学周边的行人道路安全"),
            ("introduce congestion charges in busy inner zones", "在繁忙核心区推行交通拥堵费"),
            ("reduce household reliance on private cars", "降低家庭对私家车的依赖"),
            ("integrate green parks into high-density estates", "将绿色公园融入高密度住宅区"),
            ("bridge the infrastructure divide between towns", "弥合城镇间的基础设施鸿沟"),
            ("maintain transparent audits of public contracts", "保持对公共合同的透明审计"),
            ("weigh immediate fiscal costs against social returns", "权衡短期财政成本与长期社会回报"),
            ("ensure equitable access to municipal libraries", "保障市民公平使用市政图书馆"),
            ("upgrade rural roads and regional bus links", "升级乡村道路与区域公交线路"),
            ("relieve pressure on crowded central stations", "缓解拥挤中心车站的客流压力"),
            ("protect public squares from excessive commercialisation", "保护公共广场免受过度商业化侵蚀"),
            ("design step-free stations for older passengers", "为年长乘客设计无障碍无台阶车站"),
            ("cooperate with civic groups on local planning", "与市民团体合作开展地方规划"),
            ("direct tax revenue towards community centres", "将税收收入投向社区活动中心"),
            ("encourage active travel on short urban journeys", "鼓励在短途城市出行中步行或骑行"),
            ("balance commercial growth with urban liveability", "平衡商业发展与城市宜居性"),
            ("prevent costly delays in large public works", "防范大型公共工程出现高昂延期"),
            ("support regional regeneration in coastal towns", "支持沿海城镇的区域经济复兴"),
            ("manage municipal waste collection efficiently", "高效管理市政垃圾清运工作"),
            ("install reliable street lighting along footpaths", "在步行道沿线安装可靠路灯"),
            ("avoid short-sighted cuts to public transport", "避免对公共交通进行短视削减"),
            ("deliver dependable services in remote villages", "在偏远村庄提供可靠的公共服务"),
            ("strengthen long-term resilience of civic utilities", "增强市政公用设施的长期韧性"),
            ("expand suburban park-and-ride facilities near stations", "在车站旁扩建郊区驻车换乘设施"),
            ("finance affordable rental homes for key workers", "为关键岗位从业者资助可负担租赁住房"),
            ("coordinate regional rail timetables across neighbouring towns", "在邻近城镇间协调区域铁路时刻表"),
            ("eliminate traffic bottlenecks at busy city junctions", "消除繁忙城市路口的交通瓶颈"),
            ("renew outdated drainage pipes to prevent urban flooding", "更新老旧排水管网以防城市内涝"),
            ("dedicate council budgets to accessible civic amenities", "将市政预算专项用于便民公共配套设施"),
        ],
    ),
    # -------------------------------------------------------------------------
    # Domain 3: Climate Action, Clean Energy & Ecological Stewardship (32)
    # -------------------------------------------------------------------------
    (
        "wcolloc_d03",
        "气候行动、清洁能源与生态保护（Climate Action, Clean Energy & Ecology）",
        [
            ("curb national greenhouse gas emissions", "遏制国家温室气体排放"),
            ("accelerate the shift towards renewable electricity", "加快向可再生电力转型的步伐"),
            ("phase out coal-fired power stations gradually", "逐步淘汰燃煤发电站"),
            ("harness offshore wind and coastal tidal power", "开发海上风能与沿海潮汐能"),
            ("subsidise domestic solar panel installations", "补贴家庭太阳能电池板安装"),
            ("enforce strict limits on industrial air pollution", "对工业空气污染执行严格上限"),
            ("impose carbon levies on heavy manufacturing", "对重工业制造业征收碳税"),
            ("protect fragile marine ecosystems from excessive fishing", "保护脆弱的海洋生态系统免受过度捕捞"),
            ("halt irreversible loss of forest habitats", "制止森林栖息地的不可逆丧失"),
            ("restore degraded wetlands along river deltas", "修复河口三角洲退化的湿地"),
            ("conserve scarce freshwater reserves during droughts", "在干旱期间节约稀缺淡水储备"),
            ("reduce single-use plastic packaging in retail", "减少零售环节的一次性塑料包装"),
            ("promote repair and recycling across consumer goods", "在消费品领域推广维修与回收"),
            ("mitigate flood risks in low-lying coastal towns", "减轻低洼沿海城镇的洪涝风险"),
            ("improve home insulation to cut winter energy waste", "改善房屋隔热以减少冬季能源浪费"),
            ("adopt sustainable farming methods to guard soil", "采用可持续耕作方式保护土壤"),
            ("limit chemical runoff into inland rivers", "限制化学径流排入内陆河流"),
            ("safeguard endangered wildlife corridors", "保护濒危野生动物迁徙廊道"),
            ("lower average household carbon footprints in wealthy cities", "降低富裕城市的户均碳足迹"),
            ("support clean freight logistics along main corridors", "支持主干走廊的清洁货运物流"),
            ("discourage wasteful consumption of fast fashion", "抑制对快时尚的浪费性消费"),
            ("establish marine reserves around coral reefs", "在珊瑚礁周边设立海洋保护区"),
            ("monitor urban air quality in real time", "实时监测城市空气质量"),
            ("plant native woodland to absorb carbon dioxide", "种植本土林木以吸收二氧化碳"),
            ("reduce food waste across supermarket supply chains", "减少超市供应链中的食物浪费"),
            ("invest in grid storage for solar electricity", "投资用于太阳能电力的电网储能"),
            ("coordinate international agreements on climate targets", "协调关于气候目标的国际协议"),
            ("tackle illegal dumping of hazardous electronic waste", "治理有害电子废弃物的非法倾倒"),
            ("encourage green building standards for new estates", "鼓励新建社区采用绿色建筑标准"),
            ("balance ecological preservation with rural livelihoods", "平衡生态保护与乡村居民生计"),
            ("rehabilitate polluted soil on former mining sites", "修复旧矿区受污染的土壤"),
            ("foster lasting environmental stewardship in schools", "在校园培育长久的环保责任意识"),
            ("replace disposable packaging with refillable glass bottles", "以可循环灌装玻璃瓶取代一次性包装"),
            ("expand charging stations for electric delivery fleets", "为电动货运车队扩建充电站"),
            ("protect polar ice sheets through rapid carbon cuts", "通过快速减碳保护极地冰盖"),
            ("restrict heavy industrial discharge into coastal waters", "限制重工业废水排入近海海域"),
            ("encourage local farmers to adopt organic pest control", "鼓励当地农户采用有机病虫害防治"),
            ("preserve peat bogs as vital natural carbon stores", "保护泥炭沼泽作为重要天然碳库"),
        ],
    ),
    # -------------------------------------------------------------------------
    # Domain 4: Education Equity, Curricula & Talent Development (32)
    # -------------------------------------------------------------------------
    (
        "wcolloc_d04",
        "教育公平、课程改革与人才培养（Education Equity, Curricula & Talent Development）",
        [
            ("cultivate independent critical thinking in pupils", "培养学生的独立批判性思维"),
            ("equip university graduates with transferable skills", "赋予大学毕业生可迁移的通用技能"),
            ("move beyond rote memorisation for standard exams", "超越面向标准考试的死记硬背"),
            ("provide targeted support for struggling learners", "为学习困难的学生提供针对性帮扶"),
            ("expand access to quality early childhood education", "扩大优质学前教育的覆盖面"),
            ("fund vocational apprenticeships for school leavers", "为中学毕业生资助职业学徒项目"),
            ("bridge the learning gap between urban and rural schools", "弥合城乡学校之间的学习差距"),
            ("reduce excessive exam pressure on teenagers", "减轻青少年过重的应试压力"),
            ("integrate practical financial literacy into school syllabuses", "将实用财商素养融入学校教学大纲"),
            ("foster intellectual curiosity through project work", "通过项目式学习激发求知欲"),
            ("attract dedicated teachers to underfunded districts", "吸引敬业教师前往经费不足的地区"),
            ("invest in ongoing professional training for educators", "投资教师的持续专业发展培训"),
            ("encourage collaborative problem solving in classrooms", "鼓励课堂上的协作式问题解决"),
            ("promote foreign-language learning from primary age", "从小学阶段推广外语学习"),
            ("nurture artistic creativity alongside core sciences", "在核心理科之外同步培养艺术创造力"),
            ("offer tuition grants to students from modest homes", "向普通困难家庭学生提供学费资助"),
            ("maintain rigorous academic standards in research", "在学术研究中坚持严谨标准"),
            ("combine theoretical study with workplace placements", "将理论学习与职场实习相结合"),
            ("teach constructive teamwork through school sport", "通过校园体育培养建设性团队协作"),
            ("broaden young learners' awareness of global issues", "拓宽年轻学习者对全球议题的认知"),
            ("build lifelong reading habits during primary years", "在小学阶段养成终身阅读习惯"),
            ("prevent school bullying through clear pastoral rules", "通过明确的校园关怀制度防范霸凌"),
            ("assess student progress through balanced coursework", "通过均衡的平时作业评估学生进步"),
            ("update laboratory equipment in state secondary schools", "更新公立中学的实验室设备"),
            ("encourage respectful debate on complex social topics", "鼓励就复杂社会议题开展理性辩论"),
            ("support adult learners returning for new qualifications", "支持重返课堂考取新资质的成年学习者"),
            ("protect free time for unstructured childhood play", "保障儿童自由玩耍的非结构化时间"),
            ("strengthen links between universities and local industry", "加强高校与地方产业的联系"),
            ("instil civic responsibility during secondary schooling", "在中学教育阶段培育公民责任感"),
            ("adapt classroom methods to diverse learning paces", "使课堂方法适应多元的学习节奏"),
            ("reward original enquiry rather than passive copying", "奖励原创探索而非被动照抄"),
            ("safeguard equal opportunities for disabled students", "保障残障学生享有平等教育机会"),
            ("provide free school meals for low-income families", "为低收入家庭提供免费校园餐"),
            ("reduce overcrowded class sizes in urban primary schools", "缩小城市小学过于拥挤的班级规模"),
            ("prepare secondary pupils for rapid technological change", "帮助中学生做好应对技术快速变革的准备"),
            ("encourage peer mentoring across different year groups", "鼓励跨年级学生开展朋辈互助辅导"),
            ("expand public libraries inside underserved rural communities", "在服务不足的乡村社区扩建公共图书馆"),
            ("balance academic rigour with practical life skills", "平衡学术严谨性与实用生活技能"),
        ],
    ),
    # -------------------------------------------------------------------------
    # Domain 5: Digital Innovation, Automation & Media Literacy (32)
    # -------------------------------------------------------------------------
    (
        "wcolloc_d05",
        "数字创新、自动化与信息素养（Digital Innovation, Automation & Media Literacy）",
        [
            ("automate routine clerical tasks across offices", "使办公室常规文书任务自动化"),
            ("safeguard personal privacy in digital databases", "在数字数据库中保障个人隐私"),
            ("curb the rapid spread of online misinformation", "遏制网络虚假信息的快速传播"),
            ("strengthen critical media literacy among citizens", "提升公民的批判性媒介素养"),
            ("bridge the digital divide in remote rural counties", "弥合偏远乡村地区的数字鸿沟"),
            ("regulate artificial intelligence with clear legal safeguards", "以明确法律保障规范人工智能"),
            ("maintain human oversight over automated decisions", "对自动化决策保持人类监督"),
            ("protect young users from harmful online advertising", "保护年轻用户免受不良网络广告侵害"),
            ("verify factual claims before sharing breaking news", "在转发突发新闻前核实事实内容"),
            ("combat persistent online harassment and abuse", "打击持续性的网络骚扰与辱骂"),
            ("support independent investigative journalism in democracies", "支持独立深度调查新闻的发展"),
            ("counteract narrow ideological echo chambers online", "抵消网络上狭隘的观念信息茧房"),
            ("preserve deep reading habits in a screen-heavy era", "在屏幕密集时代保留深度阅读习惯"),
            ("expand reliable broadband coverage for village clinics", "为乡村诊所扩展可靠宽带覆盖"),
            ("commercialise promising scientific breakthroughs responsibly", "负责任地将前景广阔的科研突破商业化"),
            ("reduce public dependence on opaque recommendation feeds", "降低公众对不透明推荐信息流的依赖"),
            ("distinguish objective news reporting from paid promotion", "区分客观新闻报道与付费软文推广"),
            ("improve diagnostic accuracy with medical imaging software", "借助医学影像软件提升诊断准确度"),
            ("extend the working lifespan of household electronic devices", "延长家用电子设备的使用寿命"),
            ("resist deliberate obsolescence in consumer technology", "抵制消费电子领域的刻意加速淘汰"),
            ("defend public networks against coordinated cyber threats", "保护公共网络免受协同网络威胁"),
            ("require clear labelling of sponsored social-media posts", "要求对社交媒体赞助贴文作清晰标注"),
            ("promote open-access repositories for academic journals", "推广学术期刊的开放获取知识库"),
            ("limit addictive design features on youth platforms", "限制面向青少年平台的成瘾性设计"),
            ("enable seamless remote collaboration across time zones", "实现跨时区的顺畅远程协作"),
            ("address ethical concerns surrounding facial recognition", "回应围绕人脸识别技术的伦理关切"),
            ("foster constructive civic dialogue on public forums", "在公共论坛培育建设性公民对话"),
            ("provide offline alternatives for essential banking tasks", "为基础银行业务保留离线替代途径"),
            ("prevent algorithmic bias in automated hiring tools", "防范自动化招聘工具中的算法偏见"),
            ("accelerate medical research through shared datasets", "通过共享数据集加快医学研究"),
            ("teach children to manage daily screen exposure wisely", "教导儿童明智管理日常屏幕使用"),
            ("balance rapid technical convenience with user security", "平衡快速的技术便利与用户安全"),
            ("enforce strict penalties for corporate data breaches", "对企业数据泄露执行严厉处罚"),
            ("support digital training workshops for elderly residents", "支持面向老年居民的数字技能培训坊"),
            ("reduce unnecessary energy use in large data centres", "降低大型数据中心不必要的能源消耗"),
            ("require transparent consent before collecting user profiles", "在收集用户画像前要求透明知情同意"),
            ("preserve reliable face-to-face channels for public services", "为公共服务保留可靠的面对面办理渠道"),
            ("verify automated medical advice through qualified doctors", "由执业医生核验自动化医疗建议"),
        ],
    ),
    # -------------------------------------------------------------------------
    # Domain 6: Modern Workplaces, Employment & Regional Economies (32)
    # -------------------------------------------------------------------------
    (
        "wcolloc_d06",
        "现代职场、就业结构与区域经济（Modern Workplaces, Employment & Regional Economies）",
        [
            ("adopt structured hybrid schedules for office teams", "为办公团队采用结构化混合办公制度"),
            ("eliminate tiring daily commutes for knowledge workers", "为知识型员工免去疲惫的日常通勤"),
            ("reconcile flexible autonomy with in-person teamwork", "调和灵活自主权与面对面团队协作"),
            ("prevent chronic occupational burnout among staff", "预防员工出现长期职业倦怠"),
            ("fund continuous workforce retraining amid automation", "在自动化浪潮中资助持续劳动力再培训"),
            ("lower annual staff turnover across key departments", "降低核心部门的年度员工流失率"),
            ("nurture small enterprises in regional market towns", "扶持区域市镇中的中小企业"),
            ("diversify local economies beyond a single industry", "推动地方经济摆脱单一产业实现多元化"),
            ("protect gig-economy workers with fair benefit rules", "以公平福利规则保障零工经济从业者"),
            ("respect employees' right to switch off after hours", "尊重员工下班后离线休息的权利"),
            ("promote equal pay and leadership paths for women", "推动女性享有同工同酬与管理晋升路径"),
            ("combat subtle age discrimination in job recruitment", "消除求职招聘中隐蔽的年龄歧视"),
            ("strengthen mentorship for junior recruits on site", "加强在岗对初级新员工的带教指导"),
            ("boost workplace productivity through clear priorities", "通过清晰的工作优先级提升职场生产率"),
            ("encourage transparent feedback between managers and staff", "鼓励管理者与员工之间开展透明反馈"),
            ("expand parental leave entitlements for working families", "扩大双职工家庭的育儿假权益"),
            ("attract sustainable business investment to northern regions", "向北方地区吸引可持续的商业投资"),
            ("cushion displaced factory workers during economic change", "在经济转型期为被替代工厂工人提供缓冲"),
            ("reward collaborative achievement rather than solo rivalry", "奖励团队协作成就而非单打独斗内卷"),
            ("shorten excessive working weeks to protect staff health", "缩短过长的每周工时以保障员工健康"),
            ("simplify administrative rules for independent startups", "简化独立初创企业的行政审批规定"),
            ("maintain ethical labour standards across supply chains", "在供应链各环节维持合乎伦理的劳工标准"),
            ("stabilise regional employment during global downturns", "在全球经济下行期稳住区域就业"),
            ("raise real wages in line with living costs", "使实际工资随生活成本同步增长"),
            ("support fair collective negotiation on employment terms", "支持就雇佣条款开展公平的集体协商"),
            ("tap into wider talent pools beyond capital cities", "在首都之外发掘更广泛的人才池"),
            ("reduce unnecessary office overheads through shared hubs", "通过共享办公枢纽削减冗余办公开销"),
            ("foster mutual trust inside distributed project teams", "在分布式项目团队中培育互信"),
            ("encourage entrepreneurship among recent university graduates", "鼓励应届大学毕业生开展创业"),
            ("guard against unfair redundancy in automated sectors", "防范自动化行业中的不公正裁员"),
            ("align corporate strategy with long-term social value", "将企业战略与长期社会价值对齐"),
            ("sustain healthy career progression over four decades", "在四十年的职业生涯中维系健康发展"),
            ("offer paid study leave for technical upskilling", "提供带薪学习假以支持技术技能升级"),
            ("maintain fair minimum wages across service industries", "在服务行业维持公平的最低工资标准"),
            ("support local cooperatives in rural agricultural towns", "扶持乡村农业市镇的地方合作社"),
            ("streamline cross-border customs checks for small exporters", "为小型出口商精简跨境海关查验"),
            ("provide affordable studio space for independent designers", "为独立设计师提供可负担的工作室空间"),
            ("encourage older specialists to mentor younger colleagues", "鼓励资深专家指导年轻同事"),
        ],
    ),
    # -------------------------------------------------------------------------
    # Domain 7: Public Health, Ageing Societies & Daily Habits (32)
    # -------------------------------------------------------------------------
    (
        "wcolloc_d07",
        "公共卫生、老龄社会与日常习惯（Public Health, Ageing Societies & Daily Habits）",
        [
            ("prioritise preventive healthcare over late-stage treatment", "将预防性医疗置于晚期治疗之上"),
            ("counteract sedentary desk routines with daily exercise", "以日常锻炼抵消久坐伏案惯例的危害"),
            ("curb rising childhood obesity through school nutrition", "通过校园营养餐遏制儿童肥胖率上升"),
            ("restrict aggressive marketing of sugary drinks to minors", "限制向未成年人激进营销含糖饮料"),
            ("subsidise fresh fruit and vegetables in poor districts", "在贫困街区补贴新鲜水果和蔬菜"),
            ("expand community care centres for older residents", "扩建面向年长居民的社区照料中心"),
            ("alleviate growing pressure on public hospital wards", "缓解公立医院病房日益增长的压力"),
            ("improve early screening for preventable heart conditions", "完善针对可预防心脏疾病的早期筛查"),
            ("remove social stigma around mental health counselling", "消除围绕心理健康咨询的社会污名"),
            ("promote balanced diets based on whole natural foods", "推广以天然全食物为基础的均衡饮食"),
            ("reduce excessive dietary salt and refined sugar intake", "减少饮食中过量的盐分与精制糖摄入"),
            ("build accessible neighbourhood gyms and swimming pools", "建设便民可及的社区健身房与泳池"),
            ("address chronic sleep loss among urban teenagers", "应对城市青少年的长期睡眠不足问题"),
            ("tackle social isolation among elderly people living alone", "治理独居老年人的社交孤立问题"),
            ("strengthen public vaccination drives against seasonal illness", "加强针对季节性疾病的公共疫苗接种"),
            ("require clear nutritional labels on packaged meals", "要求包装食品贴上清晰的营养标签"),
            ("train sufficient nurses to meet ageing demographic needs", "培养充足护士以满足人口老龄化需求"),
            ("protect shift workers from severe biological fatigue", "保护轮班工作者免受严重生物钟疲劳"),
            ("encourage restorative outdoor walks in urban greenery", "鼓励在城市绿地中进行恢复身心的散步"),
            ("ensure clean drinking water across rural settlements", "保障乡村聚落的清洁饮用水供应"),
            ("prevent antibiotic resistance through strict prescription rules", "通过严格处方规则预防抗生素耐药性"),
            ("fund school sports programmes for every age group", "为各个年龄段资助校园体育项目"),
            ("regulate misleading health claims on dietary supplements", "监管膳食补充剂上误导性的功效宣称"),
            ("support working families with affordable childcare places", "以可负担托育名额支持在职家庭"),
            ("alleviate financial strain on national pension schemes", "缓解国家养老金体系的财政压力"),
            ("promote active healthy ageing through local clubs", "通过地方社团促进积极健康的老年生活"),
            ("improve emergency response times in rural counties", "缩短乡村地区的急救响应时间"),
            ("foster supportive family mealtimes away from screens", "养成远离电子屏幕的温馨家庭共餐习惯"),
            ("cut preventable hospital admissions through primary clinics", "借助基层诊所减少可预防的住院病例"),
            ("encourage workplace breaks to relieve mental stress", "鼓励职场工间休息以缓解精神压力"),
            ("guarantee equitable medical coverage for low earners", "保障低收入群体享有公平的医疗覆盖"),
            ("sustain physical vitality throughout adult life", "在成年一生中持续保持身体活力"),
            ("expand free dental checkups for primary school children", "扩大面向小学生的免费牙科检查"),
            ("provide quiet green spaces near busy urban hospitals", "在繁忙城市医院旁设置安静绿地"),
            ("discourage late-night screen use among tired adolescents", "引导疲惫的青少年减少深夜使用屏幕"),
            ("fund community walking groups for retired neighbours", "资助面向退休邻里的社区健走小组"),
            ("improve indoor air ventilation across public schools", "改善公立学校的室内空气通风条件"),
            ("reduce waiting lists for routine surgical procedures", "缩短常规外科手术的候诊名单"),
        ],
    ),
    # -------------------------------------------------------------------------
    # Domain 8: Rule of Law, Cultural Heritage & Global Cooperation (32)
    # -------------------------------------------------------------------------
    (
        "wcolloc_d08",
        "法治公正、文化遗产与全球合作（Law, Cultural Heritage & Global Cooperation）",
        [
            ("curb repeat offending through prison education schemes", "通过狱中教育项目遏制再犯率"),
            ("facilitate smooth reintegration of former offenders", "促进刑满人员平稳重新融入社会"),
            ("address the economic root causes of youth crime", "解决青少年犯罪的经济根源问题"),
            ("serve as a clear legal deterrent against fraud", "对诈骗行为起到明确的法律威慑作用"),
            ("assign community service for minor first offences", "对轻微初犯判处社区服务替代监禁"),
            ("strengthen visible community policing in residential areas", "在居民区加强可见的社区警务巡逻"),
            ("uphold judicial independence and equal legal aid", "维护司法独立与平等的法律援助"),
            ("enforce strict penalties for dangerous drink driving", "对危险酒驾行为执行严厉处罚"),
            ("mentor vulnerable teenagers through local youth clubs", "借助地方青年社团引导高风险青少年"),
            ("balance public security cameras with personal freedom", "平衡公共监控安全与个人隐私自由"),
            ("safeguard endangered regional languages and dialects", "保护濒危的地方语言与方言"),
            ("preserve intangible folk crafts for younger generations", "为年轻一代留存非物质民间手工技艺"),
            ("resist global cultural uniformity in historic cities", "在历史名城中抵制全球文化趋同"),
            ("manage visitor numbers at fragile heritage sites", "在脆弱遗产地管控游客接待数量"),
            ("reinvest tourism income into local community welfare", "将旅游收入反哺当地社区民生福利"),
            ("respect local customs and sacred cultural traditions", "尊重当地风俗与庄严的文化传统"),
            ("digitise fragile historical archives for public study", "将脆弱的历史档案数字化供公众研究"),
            ("protect historic streets during urban renewal", "在城市更新中保护历史街区风貌"),
            ("foster mutual empathy across diverse cultural backgrounds", "在不同文化背景之间增进相互共情"),
            ("celebrate multicultural arts festivals in public parks", "在公共公园举办多元文化艺术节庆"),
            ("encourage responsible travel to rural heritage regions", "鼓励前往乡村遗产地开展负责任旅行"),
            ("regulate short-term holiday lets in historic centres", "规范历史城区内的短期度假民宿出租"),
            ("fund free national museums to enrich civic life", "资助免费国家博物馆以丰富市民生活"),
            ("promote international research exchanges among universities", "促进高校之间的国际科研交流"),
            ("strengthen cross-border cooperation against digital crime", "加强打击数字网络犯罪的跨境执法协作"),
            ("support fair trade terms for small rural producers", "为乡村小微生产者争取公平贸易条件"),
            ("coordinate global responses to public health emergencies", "协调全球对突发公共卫生事件的应对"),
            ("protect archaeological sites from illegal looting", "保护考古遗址免遭非法盗掘"),
            ("rebuild grassroots cohesion in rapidly changing towns", "在快速变迁的城镇中重建基层凝聚力"),
            ("overcome language barriers in international diplomacy", "在国际外交中克服语言沟通障碍"),
            ("uphold transparent rules in global commercial treaties", "在全球商业条约中坚持透明规则"),
            ("cultivate shared civic pride across diverse neighbourhoods", "在多元社区中培育共同的市民自豪感"),
            ("protect whistleblowers who expose serious corporate fraud", "保护揭露严重企业欺诈的举报人"),
            ("provide free language classes for newly settled residents", "为新定居居民提供免费语言课程"),
            ("restore historic town halls for public civic meetings", "修缮历史市政厅用于公共市民会议"),
            ("coordinate joint rescue operations after natural disasters", "在自然灾害后协调联合救援行动"),
            ("fund youth orchestras across regional state schools", "在区域公立学校资助青少年交响乐团"),
            ("encourage ethical museum policies on shared artefacts", "鼓励博物馆就共享文物实行合乎伦理的政策"),
        ],
    ),
]


def _load_banned_re_from_lint() -> re.Pattern[str]:
    """Extract the official L-BANNED regex from scripts/lint_content.py without duplicating banned literals."""
    lint_src = (SCRIPTS_DIR / "lint_content.py").read_text(encoding="utf-8")
    m = re.search(
        r'(?:banned_re|BANNED_COMMERCIAL_RE)\s*=\s*re\.compile\(\s*r"([^"]+)"\s*\)',
        lint_src,
    )
    if not m:
        raise RuntimeError("Could not locate banned_re in scripts/lint_content.py")
    return re.compile(m.group(1))


BANNED_RE = _load_banned_re_from_lint()

US_SPELLING_RE = re.compile(
    r"\b(?:optimize|prioritize|subsidize|urbanization|neighborhood|neighborhoods|"
    r"program|programs|labor|defense|offense|skeptical|center|centers|meter|meters|"
    r"color|colors|analyze|realize|organize|modernize|revitalize|stabilize|"
    r"democratize|commercialize|incentivize|destigmatize|equalize|harmonize|"
    r"penalize|trivialize|digitize|contextualize|counseling|traveling|labeling|"
    r"wellbeing|timeframe|caregiving)\b",
    re.I,
)


def find_node_bin() -> str:
    for cand in ("/Users/xudehui/.local/node/bin/node", "/opt/homebrew/bin/node", "/usr/local/bin/node", "node"):
        if cand == "node" or Path(cand).exists():
            return cand
    return "node"


def run_preflight() -> int:
    errors: List[str] = []
    if len(WRITING_COLLOCATION_DOMAINS) != 8:
        errors.append(f"[COUNT] Expected 8 domains, got {len(WRITING_COLLOCATION_DOMAINS)}")

    seen_en = set()
    seen_zh = set()
    harper_records: List[Dict[str, str]] = []
    total = 0

    for did, dtitle, pairs in WRITING_COLLOCATION_DOMAINS:
        if len(pairs) < 30:
            errors.append(f"[DOMAIN] {did} has only {len(pairs)} items (<30)")
        if BANNED_RE.search(dtitle):
            errors.append(f"[BANNED] title {did}: {dtitle}")
        for idx, (en, zh) in enumerate(pairs):
            total += 1
            en_s = en.strip()
            zh_s = zh.strip()
            if not en_s or not zh_s:
                errors.append(f"[EMPTY] {did}#{idx}")
                continue
            if en_s[0].isupper():
                errors.append(f"[CAP] {did}#{idx}: starts uppercase {en_s!r}")
            if en_s[-1] in ".?!,;":
                errors.append(f"[PUNCT] {did}#{idx}: trailing punct {en_s!r}")
            low = en_s.lower()
            if low in seen_en:
                errors.append(f"[DUP_EN] {did}#{idx}: duplicate {en_s!r}")
            seen_en.add(low)
            if zh_s in seen_zh:
                errors.append(f"[DUP_ZH] {did}#{idx}: duplicate {zh_s!r}")
            seen_zh.add(zh_s)
            if US_SPELLING_RE.search(en_s):
                errors.append(f"[US_SPELL] {did}#{idx}: {en_s!r}")
            if BANNED_RE.search(en_s) or BANNED_RE.search(zh_s):
                errors.append(f"[BANNED] {did}#{idx}: {en_s!r} / {zh_s!r}")

            # Check in Harper British both as standalone sentence & inside infinitive frame
            standalone = en_s[0].upper() + en_s[1:] + "."
            framed = f"They aim to {en_s}."
            harper_records.append({"id": f"{did}#{idx}:standalone", "text": standalone})
            harper_records.append({"id": f"{did}#{idx}:framed", "text": framed})

    if total < 300:
        errors.append(f"[TOTAL] Expected >=300 collocations, got {total}")

    # Check source file itself for banned words (L-BANNED compliance)
    raw_src = Path(__file__).read_text(encoding="utf-8")
    for m in BANNED_RE.finditer(raw_src):
        errors.append(f"[BANNED_FILE] matched {m.group(0)!r}")

    proc = subprocess.run(
        [find_node_bin(), str(QUALITY_DIR / "harper_check.mjs")],
        input=json.dumps(harper_records, ensure_ascii=False),
        capture_output=True,
        text=True,
        check=True,
    )
    hres = json.loads(proc.stdout)
    for iss in hres.get("issues", []):
        errors.append(
            f"[HARPER] {iss['id']}: {iss['kind']} {iss['problemText']!r} -> {iss['message']} (sugg={iss['suggestions']})"
        )

    print(
        f"Collocations V7.1 Preflight: domains={len(WRITING_COLLOCATION_DOMAINS)}, "
        f"total={total}, harper_checked={hres['checkedCount']}, harper_issues={hres['totalIssues']}"
    )
    if errors:
        print(f"  ERRORS ({len(errors)}):")
        for e in errors[:50]:
            print("   ", e)
        return 1
    print("  ALL COLLOCATIONS PREFLIGHT CHECKS PASSED (0 errors)!")
    return 0


if __name__ == "__main__":
    raise SystemExit(run_preflight())
