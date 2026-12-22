# -*- coding: utf-8 -*-
"""
IELTS Pilot V3.2 — Public-domain / original exam-isomorphic Academic Reading TFNG corpus.
32 academic micro-passages (strictly 60~85 words each) balanced across TRUE (11), FALSE (11), and NOT GIVEN (10).
Zero stem underline spoilers. Anchor token indices are computed & asserted automatically from anchor_phrase.
"""

READING_PASSAGES = [
    # ==================== NOT GIVEN (10 items) ====================
    {
        "topic": "工业史与公共卫生 · 比较级未提及陷阱",
        "passage": (
            "While overall manufacturing output expanded dramatically across northern industrial regions throughout the 1890s, "
            "surviving municipal hospital records indicate that environmental conditions deteriorated at an alarming rate "
            "within densely populated textile districts. Thick coal smoke lingered over narrow brick streets for days during winter inversions, "
            "prompting heated debates among local councillors over urban sanitation budgets, clean water piping, and stricter factory chimney height regulations."
        ),
        "anchor_phrase": "environmental conditions deteriorated at an alarming rate",
        "statement": "During the 1890s, air quality worsened rapidly in textile districts, causing more hospital admissions than in coal-mining towns.",
        "answer": "NOT GIVEN",
        "trap_type": "comparative_unmentioned",
        "explanation": "前半句同义替换吻合（air quality worsened rapidly ⇄ environmental conditions deteriorated at an alarming rate），但题干后半句与“煤矿城镇（coal-mining towns）”的住院人数比较在原文中完全未提及，切忌脑补成 FALSE。",
        "paraphrases": [
            {"stem": "worsened rapidly", "passage": "deteriorated at an alarming rate", "zh": "以惊人速度恶化"}
        ],
    },
    {
        "topic": "城市生态屋顶 · 比较效率未提及",
        "passage": (
            "Installing sedum-covered green roofs on large commercial warehouses significantly moderates indoor summer temperatures "
            "and retains up to sixty percent of stormwater runoff during intense seasonal downpours. Vegetation layers also shield "
            "waterproof membranes from ultraviolet cracking, extending roof lifespans by two decades. Municipal planners in Rotterdam "
            "have consequently offered generous property tax rebates to commercial owners who retrofit flat concrete rooftops."
        ),
        "anchor_phrase": "retains up to sixty percent of stormwater runoff",
        "statement": "Green roofs absorb stormwater runoff more cost-effectively than underground concrete drainage tanks.",
        "answer": "NOT GIVEN",
        "trap_type": "comparative_unmentioned",
        "explanation": "原文说明绿色屋顶能截留高达 60% 的雨水径流、延长防水层寿命并获税收补贴，但通篇未提及“地下混凝土排水池（underground concrete drainage tanks）”，更未比较两者的成本效益。",
        "paraphrases": [
            {"stem": "absorb stormwater", "passage": "retains up to sixty percent of stormwater runoff", "zh": "截留/吸收雨水径流"}
        ],
    },
    {
        "topic": "深海热泉微生物 · 主观商业应用未提及",
        "passage": (
            "Hydrothermal vents along volcanic mid-ocean ridges release mineral-rich superheated water at depths exceeding two thousand metres, "
            "where surface sunlight never penetrates. Remarkably, dense mats of chemosynthetic bacteria thrive around these black smoker chimneys "
            "by oxidising dissolved hydrogen sulphide, forming the energetic foundation of an isolated marine food web populated by giant crimson "
            "tube worms, pale crabs, and blind vent shrimp."
        ),
        "anchor_phrase": "chemosynthetic bacteria thrive around these black smoker chimneys by oxidising dissolved hydrogen sulphide",
        "statement": "Pharmaceutical companies have begun harvesting hydrothermal vent bacteria to manufacture heat-resistant antibiotics.",
        "answer": "NOT GIVEN",
        "trap_type": "purpose_unmentioned",
        "explanation": "原文仅客观描述化能合成细菌依靠氧化溶解硫化氢在无光深海热泉口繁衍生息并支撑食物链，完全未提及制药公司采集它们生产耐高温抗生素。",
        "paraphrases": [
            {"stem": "flourish without sunlight", "passage": "thrive around these black smoker chimneys", "zh": "在热泉口周围繁衍生息"}
        ],
    },
    {
        "topic": "儿童双语认知 · 未来学业毕业率未提及",
        "passage": (
            "Longitudinal classroom observations conducted across multicultural primary schools show that children raised in bilingual households "
            "routinely outperform monolingual peers on laboratory tasks requiring selective attention, conflict monitoring, and rapid rule-switching. "
            "Cognitive neuroscientists attribute this enhanced executive flexibility to the continuous daily mental workout of suppressing one active "
            "lexical system while retrieving grammatical structures from another spoken language during everyday family conversations."
        ),
        "anchor_phrase": "outperform monolingual peers on laboratory tasks requiring selective attention",
        "statement": "Bilingual children tend to achieve higher university graduation rates than monolingual students later in life.",
        "answer": "NOT GIVEN",
        "trap_type": "scope_unmentioned",
        "explanation": "原文仅证实双语家庭儿童在“选择性注意与规则切换实验任务”上表现优于单语同龄人，并未追踪或提及他们成年后的“大学毕业率”。",
        "paraphrases": [
            {"stem": "mental adaptability", "passage": "enhanced executive flexibility", "zh": "更强的执行认知灵活性"}
        ],
    },
    {
        "topic": "古罗马海工混凝土 · 失传原因未提及",
        "passage": (
            "Unlike modern steel-reinforced Portland cement breakwaters that corrode and crumble within several decades in harsh saltwater, "
            "ancient Roman harbour piers along the Italian coastline have endured pounding Mediterranean waves for two millennia. "
            "High-resolution mineralogical X-ray scans reveal that seawater percolating through volcanic ash mortar triggered the gradual growth "
            "of rare interlocking plate-like crystals that automatically sealed microscopic stress fractures over time."
        ),
        "anchor_phrase": "triggered the gradual growth of rare interlocking plate-like crystals",
        "statement": "Medieval builders abandoned the Roman marine concrete recipe because volcanic ash became too expensive to transport.",
        "answer": "NOT GIVEN",
        "trap_type": "cause_unmentioned",
        "explanation": "原文解释了古罗马海工混凝土在海水渗透火山灰砂浆时生成连锁片状晶体自动愈合微裂缝的化学机制，完全未提及中世纪工匠弃用该配方的原因或运输费用。",
        "paraphrases": [
            {"stem": "withstood ocean waves for two thousand years", "passage": "endured pounding Mediterranean waves for two millennia", "zh": "经受了两千年海浪拍打"}
        ],
    },
    {
        "topic": "蜜蜂摇摆舞导航 · 逆风耗时变化未提及",
        "passage": (
            "Upon returning to a pitch-dark hive interior, successful scout honeybees perform a precise figure-eight waggle dance across vertical wax combs. "
            "The angle of their straight waggle run relative to vertical gravity encodes the outbound flight bearing toward profitable flower patches "
            "relative to the sun's azimuth, while the exact duration of rapid abdomen vibrations reliably signals flight distance to watching recruits."
        ),
        "anchor_phrase": "exact duration of rapid abdomen vibrations reliably signals flight distance",
        "statement": "Scout honeybees dance for a longer duration when strong headwinds slow their return flight to the hive.",
        "answer": "NOT GIVEN",
        "trap_type": "detail_unmentioned",
        "explanation": "原文仅指出腹部快速振动的持续时间向同伴传递飞行距离信息（reliably signals flight distance），并未提及遇到强逆风（headwinds）返巢时舞蹈时长是否会变长。",
        "paraphrases": [
            {"stem": "indicates how far away flowers are", "passage": "reliably signals flight distance", "zh": "可靠地传递飞行距离信号"}
        ],
    },
    {
        "topic": "博物馆柔和照明 · 访客主观抱怨未提及",
        "passage": (
            "Short-wavelength ultraviolet radiation and intense visible gallery spotlights irreversibly break down delicate plant-derived organic dyes "
            "in centuries-old woven tapestries and watercolour scrolls. Textile conservators therefore restrict exhibition room illumination strictly "
            "to fifty lux, install motion-activated dimming sensors, and rotate fragile garments into dark climate-controlled archival vaults "
            "every six months to prolong original pigment integrity for future generations of visiting scholars."
        ),
        "anchor_phrase": "restrict exhibition room illumination strictly to fifty lux",
        "statement": "Most museum visitors complain that fifty-lux gallery lighting makes intricate tapestry patterns difficult to appreciate.",
        "answer": "NOT GIVEN",
        "trap_type": "reaction_unmentioned",
        "explanation": "原文只阐述文物保护专家将展厅照度严格限制在 50 勒克斯、加装感应调光并每半年轮换入库以保护天然染料，完全未提及观众是否抱怨光线昏暗看不清花纹。",
        "paraphrases": [
            {"stem": "permanently damage natural colours", "passage": "irreversibly break down delicate plant-derived organic dyes", "zh": "不可逆地分解植物有机染料"}
        ],
    },
    {
        "topic": "远程办公与通勤碳排 · 郊区与市中心住户耗电比较未提及",
        "passage": (
            "Although widespread telecommuting eliminates millions of daily rush-hour passenger car journeys, comprehensive lifecycle energy audits "
            "caution that anticipated carbon savings are partially offset by rebound domestic consumption. Net emissions reductions shrink considerably "
            "during winter months when dispersed employees heat individual suburban houses throughout the working day while half-empty central "
            "corporate office floors remain fully lit, ventilated, and heated throughout empty weekdays."
        ),
        "anchor_phrase": "anticipated carbon savings are partially offset by rebound domestic consumption",
        "statement": "Suburban employees who work remotely four days a week consume more domestic electricity than city-centre apartment dwellers.",
        "answer": "NOT GIVEN",
        "trap_type": "comparative_unmentioned",
        "explanation": "原文指出员工冬季白天在郊区住宅单独供暖且办公楼仍维持照明供暖会部分抵消减排收益，但从未将“每周远程四天的郊区员工”与“市中心公寓住户”的家庭用电量做比较。",
        "paraphrases": [
            {"stem": "counterbalanced to some degree", "passage": "partially offset", "zh": "被部分抵消"}
        ],
    },
    {
        "topic": "北极永久冻土融化 · 科研站冬季经费未提及",
        "passage": (
            "As high-latitude Arctic permafrost thaws at record depths each summer, dormant soil microbes awaken to decompose ancient organic plant "
            "remains and release vast plumes of methane and carbon dioxide into the atmosphere. Because methane molecules trap outgoing infrared heat "
            "far more potently than carbon dioxide over twenty-year timescales, atmospheric physicists warn of an accelerating, self-reinforcing "
            "planetary warming feedback loop across the northern hemisphere."
        ),
        "anchor_phrase": "trap outgoing infrared heat far more potently than carbon dioxide",
        "statement": "Arctic research stations lack sufficient funding to measure winter methane emissions across remote Siberian tundra.",
        "answer": "NOT GIVEN",
        "trap_type": "detail_unmentioned",
        "explanation": "原文探讨北极冻土深层融化促使微生物分解古植物释放甲烷及其强温室效应正反馈风险，丝毫未涉及科研站经费是否匮乏或西伯利亚冬季实地监测问题。",
        "paraphrases": [
            {"stem": "amplifying cycle", "passage": "self-reinforcing planetary warming feedback loop", "zh": "自我强化的变暖正反馈循环"}
        ],
    },
    {
        "topic": "古代美索不达米亚盐碱化 · 邻国粮食进口未提及",
        "passage": (
            "Extensive river-fed canal irrigation transformed arid southern Mesopotamia into an early Bronze Age agricultural powerhouse, "
            "yet flat topography and poor natural subsurface drainage caused saline groundwater tables to creep upward. Intense summer evaporation "
            "left behind white crusts of dissolved mineral salts across fertile topsoil, forcing temple estate farmers around 2000 BCE "
            "to replace salt-sensitive emmer wheat with hardier, salt-tolerant barley crops."
        ),
        "anchor_phrase": "replace salt-sensitive emmer wheat with hardier, salt-tolerant barley crops",
        "statement": "Even after switching to barley, Mesopotamian cities had to import grain from neighbouring regions to feed urban populations.",
        "answer": "NOT GIVEN",
        "trap_type": "consequence_unmentioned",
        "explanation": "原文只交代排水不畅与强烈蒸发引发土壤盐碱化，迫使农民在公元前 2000 年左右用更耐盐的大麦替代小麦，完全未提及改种大麦后是否仍需从邻近地区进口粮食。",
        "paraphrases": [
            {"stem": "more resilient grain varieties", "passage": "hardier, salt-tolerant barley crops", "zh": "更耐盐顽强的大麦作物"}
        ],
    },

    # ==================== FALSE (11 items) ====================
    {
        "topic": "睡眠阶段与记忆巩固分工 · 绝对词偷换矛盾",
        "passage": (
            "Overnight polysomnography trials in university sleep laboratories demonstrate that slow-wave deep non-REM sleep plays a pivotal role "
            "in replaying and transferring newly acquired declarative factual knowledge from temporary hippocampal buffers to long-term neocortical storage. "
            "By contrast, subsequent rapid-eye-movement dreaming phases primarily stabilise complex procedural motor sequences and recalibrate "
            "emotional memory associations rather than academic vocabulary lists or complex historical dates."
        ),
        "anchor_phrase": "slow-wave deep non-REM sleep plays a pivotal role in replaying and transferring newly acquired declarative factual knowledge",
        "statement": "Consolidation of newly learned factual information occurs exclusively during rapid-eye-movement sleep.",
        "answer": "FALSE",
        "trap_type": "polarity_contradiction",
        "explanation": "直接张冠李戴+绝对化冲突：原文明确指出新学事实性陈述知识的转移巩固主要由“慢波深度非快速眼动睡眠（slow-wave deep non-REM sleep）”负责，REM 阶段主要稳定动作技能与情绪记忆，绝非“仅在 REM 阶段发生”。",
        "paraphrases": [
            {"stem": "crucial function", "passage": "pivotal role", "zh": "关键核心作用"}
        ],
    },
    {
        "topic": "风力涡轮机单叶涂黑防撞鸟实验 · 数量条件冲突",
        "passage": (
            "A nine-year ecological field experiment conducted across a coastal Norwegian island archipelago revealed a remarkably simple intervention "
            "for wildlife protection: painting just one of a wind turbine's three white rotor blades jet-black reduced fatal bird collisions "
            "by more than seventy percent. Interrupting visual motion smear helped soaring sea eagles perceive rapidly spinning obstacles "
            "early enough to veer safely away during coastal windstorms."
        ),
        "anchor_phrase": "painting just one of a wind turbine's three white rotor blades jet-black",
        "statement": "All three blades of a wind turbine must be painted black in order to reduce bird collisions noticeably.",
        "answer": "FALSE",
        "trap_type": "absolute_modifier",
        "explanation": "数量条件正面矛盾：题干称“必须把三片扇叶全部涂黑（All three blades... must）”，原文明确强调“只需将三片白扇叶中的一片涂成纯黑（painting just one of... three）即可减少逾 70% 的致死撞击”。",
        "paraphrases": [
            {"stem": "deadly bird strikes", "passage": "fatal bird collisions", "zh": "致命鸟类撞击"}
        ],
    },
    {
        "topic": "咖啡因抗疲劳神经机制 · 生理原理相反",
        "passage": (
            "Rather than supplying fresh chemical energy to exhausted neurons, caffeine temporarily masks drowsiness by competitively binding "
            "to adenosine receptors embedded in brain cell membranes. While those receptors are occupied, natural sleep-pressure signals are blocked; "
            "however, once liver enzymes metabolise the caffeine molecules several hours later, accumulated adenosine floods the freed receptors "
            "simultaneously, triggering a pronounced afternoon energy crash among habitual coffee drinkers."
        ),
        "anchor_phrase": "Rather than supplying fresh chemical energy to exhausted neurons, caffeine temporarily masks drowsiness",
        "statement": "Caffeine eliminates drowsiness by directly generating additional chemical energy inside brain cells.",
        "answer": "FALSE",
        "trap_type": "mechanism_contradiction",
        "explanation": "原文开篇即否定该机制（Rather than supplying fresh chemical energy... = 并非向神经元提供新的化学能量，而是抢占腺苷受体暂时掩盖困意），与题干“直接产生额外化学能量消除困意”完全相反。",
        "paraphrases": [
            {"stem": "conceals fatigue temporarily", "passage": "temporarily masks drowsiness", "zh": "暂时掩盖困倦感"}
        ],
    },
    {
        "topic": "手写笔记与笔记本电脑打字速记对比 · 主客体结果颠倒",
        "passage": (
            "Undergraduate students typing lecture notes on laptops typically transcribe far more spoken words verbatim than classmates writing "
            "longhand on paper pads. Nevertheless, controlled follow-up comprehension assessments administered one week later after identical review time "
            "showed that longhand note-takers scored substantially higher on conceptual application questions, because slower manual writing compelled "
            "them to select and rephrase core arguments actively in their own words."
        ),
        "anchor_phrase": "longhand note-takers scored substantially higher on conceptual application questions",
        "statement": "Laptop users achieved better conceptual test scores because they recorded fuller verbatim lecture transcripts.",
        "answer": "FALSE",
        "trap_type": "subject_reversal",
        "explanation": "主客体结果完全颠倒：笔记本打字虽然逐字记下了更多词，但在一周后的概念应用测试中，“手写记笔记的学生（longhand note-takers）”得分才显著更高。",
        "paraphrases": [
            {"stem": "word-for-word", "passage": "verbatim", "zh": "逐字逐句地"}
        ],
    },
    {
        "topic": "海洋热浪珊瑚白化现象 · 生死状态误判",
        "passage": (
            "When summer sea surface temperatures rise merely two degrees Celsius above regional averages for several consecutive weeks, "
            "heat-stressed reef corals expel the colourful photosynthetic algae living inside their translucent tissues and turn ghostly skeletal white. "
            "Crucially, newly bleached coral colonies remain alive initially and can gradually regain their symbiotic partners and vigour "
            "if cooler ocean currents return promptly before starvation sets in."
        ),
        "anchor_phrase": "newly bleached coral colonies remain alive initially and can gradually regain their symbiotic partners",
        "statement": "Once a coral colony turns white during a marine heatwave, the coral polyps die immediately and cannot recover.",
        "answer": "FALSE",
        "trap_type": "polarity_contradiction",
        "explanation": "原文强调刚白化的珊瑚群落起初依然存活（remain alive initially），若凉爽洋流及时回归即可重新接纳共生藻并恢复生机，与题干“变白即刻死亡且无法恢复”正面冲突。",
        "paraphrases": [
            {"stem": "swiftly", "passage": "promptly", "zh": "迅速及时地"}
        ],
    },
    {
        "topic": "伦敦市中心拥堵费十年车速演变 · 趋势方向相反",
        "passage": (
            "London's central congestion charging zone immediately cut private passenger car entries by thirty percent upon its introduction in 2003, "
            "producing an impressive initial jump in bus reliability. Over the subsequent decade, however, average vehicular traffic speeds "
            "gradually crept back toward pre-charge levels as app-based ride-hailing cars, utility roadworks, and online shopping delivery vans—initially "
            "exempt from daily fees—proliferated across downtown streets."
        ),
        "anchor_phrase": "average vehicular traffic speeds gradually crept back toward pre-charge levels",
        "statement": "Average vehicle speeds in central London continued to increase steadily throughout the decade following 2003.",
        "answer": "FALSE",
        "trap_type": "trend_contradiction",
        "explanation": "趋势完全相反：原文指出在随后的十年间，由于豁免收费的网约车与快递厢式车激增，市中心平均车速“逐渐退回到了收费前的拥堵水平（crept back toward pre-charge levels）”，而非持续稳步上升。",
        "paraphrases": [
            {"stem": "multiplied rapidly", "passage": "proliferated", "zh": "激增，大量涌现"}
        ],
    },
    {
        "topic": "晚更新世猛犸象灭绝成因 · 唯一归因错误",
        "passage": (
            "Radiocarbon dating and ancient DNA isotope analyses of late Pleistocene permafrost fossils strongly challenge the popular notion "
            "that prehistoric human spear-hunters single-handedly wiped out woolly mammoths. Rapid post-glacial climate warming replaced dry, "
            "nutrient-rich steppe grasslands with boggy birch and spruce forests across northern Eurasia, severely fragmenting grazing mammoth herds "
            "thousands of years before human hunting camps expanded northward into Siberia."
        ),
        "anchor_phrase": "strongly challenge the popular notion that prehistoric human spear-hunters single-handedly wiped out woolly mammoths",
        "statement": "Fossil evidence confirms that human hunting was solely responsible for the extinction of woolly mammoths.",
        "answer": "FALSE",
        "trap_type": "absolute_modifier",
        "explanation": "原文明确指出化石与古 DNA 证据“有力挑战了史前人类猎人凭一己之力灭绝猛犸象的流行说法（strongly challenge... single-handedly）”，冰期后气候变暖致草原退化早已割裂象群，与题干“证实人类狩猎是唯一原因”矛盾。",
        "paraphrases": [
            {"stem": "alone / exclusively", "passage": "single-handedly", "zh": "独自，单凭一方之力"}
        ],
    },
    {
        "topic": "欧洲商业街步行化改造 · 真实营收与店主担忧相反",
        "passage": (
            "Local shopkeepers frequently lobby against municipal proposals to pedestrianise central shopping streets because business owners "
            "systematically overestimate the proportion of patrons arriving by private automobile. Yet audited point-of-sale turnover data "
            "collected across twelve European cities consistently revealed that ground-floor retail revenues rose by fifteen to thirty percent "
            "after noisy kerbside car parking was replaced with shaded pavements and cycle lanes."
        ),
        "anchor_phrase": "ground-floor retail revenues rose by fifteen to thirty percent after noisy kerbside car parking was replaced",
        "statement": "Removing kerbside car parking along European high streets led to a consistent decline in local shop revenues.",
        "answer": "FALSE",
        "trap_type": "polarity_contradiction",
        "explanation": "12 座欧洲城市的收银审计数据一致表明，取消路边停车位改建步行道与自行车道后，“沿街零售营业额增长了 15%~30%（retail revenues rose）”，与题干“导致商店营收持续下滑”完全相反。",
        "paraphrases": [
            {"stem": "convert streets for walkers only", "passage": "pedestrianise central shopping streets", "zh": "将商业中心街改造为步行街"}
        ],
    },
    {
        "topic": "反渗透海水淡化浓盐水排放 · 生态影响反义",
        "passage": (
            "Large-scale reverse-osmosis desalination plants secure reliable municipal drinking water for arid coastal megacities, "
            "but for every litre of potable freshwater produced they pump roughly one and a half litres of hypersaline chemical-laden brine "
            "back into nearshore waters. Because this dense discharge sinks directly onto shallow seabeds, it suffocates benthic organisms "
            "and severely depletes dissolved oxygen levels around fragile seagrass meadows."
        ),
        "anchor_phrase": "suffocates benthic organisms and severely depletes dissolved oxygen levels around fragile seagrass meadows",
        "statement": "The concentrated brine discharged by desalination plants dissolves harmlessly without affecting seabed ecosystems.",
        "answer": "FALSE",
        "trap_type": "polarity_contradiction",
        "explanation": "原文指出高密度浓盐水直接沉降到浅海海床，“令底栖生物窒息并严重耗尽脆弱海草床周围的溶解氧”，直接否定题干“无害溶解且不影响海床生态”。",
        "paraphrases": [
            {"stem": "exhausts / reduces severely", "passage": "severely depletes", "zh": "严重耗尽，大幅削减"}
        ],
    },
    {
        "topic": "开放式办公空间实证研究 · 面对面沟通暴跌",
        "passage": (
            "Corporate architects widely promoted wall-free open-plan offices on the intuitive assumption that removing physical cubicles "
            "would spark spontaneous cross-team conversations. However, empirical studies tracking employees with wearable sociometric badges "
            "and microphone sensors at two Fortune 500 headquarters unexpectedly documented a seventy percent drop in face-to-face interaction, "
            "as distracted workers put on noise-cancelling headphones and shifted daily exchanges to instant email."
        ),
        "anchor_phrase": "unexpectedly documented a seventy percent drop in face-to-face interaction",
        "statement": "Removing office partition walls substantially increased face-to-face communication among headquarters staff.",
        "answer": "FALSE",
        "trap_type": "polarity_contradiction",
        "explanation": "可穿戴传感器实测出人意料地记录到拆除隔断后“面对面交流暴跌了 70%（a seventy percent drop in face-to-face interaction）”，员工纷纷戴上降噪耳机改发邮件，与题干完全相反。",
        "paraphrases": [
            {"stem": "trigger unplanned discussions", "passage": "spark spontaneous cross-team conversations", "zh": "激发自发的跨团队交谈"}
        ],
    },
    {
        "topic": "全球有机农业与传统农业单产荟萃分析 · 高低颠倒",
        "passage": (
            "Comprehensive agronomic meta-analyses comparing paired farming systems across thirty-four countries conclude that organic crop fields "
            "support thirty percent greater wild pollinator richness and healthier soil microbial biomass than conventional plots. "
            "Nevertheless, average harvest yields per hectare under organic management remain nineteen percent lower overall, "
            "with the steepest production gap observed in staple cereal grains reliant on readily soluble soil nitrogen."
        ),
        "anchor_phrase": "average harvest yields per hectare under organic management remain nineteen percent lower overall",
        "statement": "Organic farming currently produces higher average grain yields per hectare than conventional agriculture.",
        "answer": "FALSE",
        "trap_type": "comparative_contradiction",
        "explanation": "跨 34 国荟萃分析明确指出：有机农业虽然传粉昆虫与土壤微生物更丰富，但“每公顷平均作物单产总体仍低 19%（remain nineteen percent lower），主粮谷物差距尤甚”，与题干相反。",
        "paraphrases": [
            {"stem": "crop output per unit area", "passage": "harvest yields per hectare", "zh": "每公顷收获单产"}
        ],
    },

    # ==================== TRUE (11 items) ====================
    {
        "topic": "津巴布韦白蚁丘仿生自降温大厦 · 同义改写命中",
        "passage": (
            "Harare's landmark Eastgate shopping and office complex consumes less than ten percent of the electricity required by conventional "
            "glass-curtain air-conditioned buildings of comparable floor area. Its lead architect famously imitated self-cooling African termite mounds "
            "by embedding hollow concrete thermal chimneys and porous masonry slabs that draw in cool night air and passively vent accumulated "
            "daytime body and equipment heat upward."
        ),
        "anchor_phrase": "imitated self-cooling African termite mounds by embedding hollow concrete thermal chimneys",
        "statement": "The temperature-regulation design of the Eastgate complex was modelled on natural structures built by insects.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "精准同义替换：was modelled on ⇄ imitated（模仿）；natural structures built by insects ⇄ self-cooling African termite mounds（非洲白蚁筑造的自降温蚁丘）。",
        "paraphrases": [
            {"stem": "was modelled on", "passage": "imitated", "zh": "模仿，以……为原型"}
        ],
    },
    {
        "topic": "婴儿周岁语音知觉窄化 · 时间与趋势吻合",
        "passage": (
            "At six months of age, pre-verbal infants raised in any linguistic community can effortlessly distinguish subtle phonetic contrasts "
            "drawn from virtually all spoken human languages worldwide. By their first birthday, however, experience-dependent neural pruning "
            "sharpens auditory perception specifically around their native household tongue, markedly diminishing sensitivity to unfamiliar "
            "foreign consonant distinctions that carry no lexical meaning within their immediate home environment."
        ),
        "anchor_phrase": "markedly diminishing sensitivity to unfamiliar foreign consonant distinctions",
        "statement": "Twelve-month-old babies are less capable of telling apart non-native speech sounds than six-month-old infants.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "Twelve-month-old babies ⇄ By their first birthday；less capable of telling apart non-native speech sounds ⇄ markedly diminishing sensitivity to unfamiliar foreign consonant distinctions。",
        "paraphrases": [
            {"stem": "reducing awareness of", "passage": "markedly diminishing sensitivity to", "zh": "显著降低对……的辨别敏感度"}
        ],
    },
    {
        "topic": "树木年轮气候学重建古降水 · 干旱特征一致",
        "passage": (
            "Dendrochronologists reconstruct pre-industrial European rainfall variability with annual precision by measuring microscopic growth rings "
            "inside centuries-old oak cathedral rafters and bridge pilings. Abundant spring and early-summer precipitation produces wide, pale porous "
            "wood bands, whereas prolonged summer droughts severely restrict cell expansion and leave densely packed, narrow rings across trees "
            "sharing the same regional river watershed across medieval western and central Europe."
        ),
        "anchor_phrase": "prolonged summer droughts severely restrict cell expansion and leave densely packed, narrow rings",
        "statement": "Extended periods of dry summer weather result in thinner annual growth rings in oak timber.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "Extended periods of dry summer weather ⇄ prolonged summer droughts；result in thinner annual growth rings ⇄ leave densely packed, narrow rings。",
        "paraphrases": [
            {"stem": "extended periods of dry weather", "passage": "prolonged summer droughts", "zh": "长期的夏季干旱"}
        ],
    },
    {
        "topic": "公开标签安慰剂临床试验 · 知情无药效仍可缓解症状",
        "passage": (
            "For decades, medical ethicists and physicians assumed that placebo pills worked only through covert deception, when patients mistakenly "
            "believed they were swallowing potent active pharmaceuticals. Landmark clinical trials involving irritable-bowel sufferers overturned "
            "that assumption: volunteers who were honestly informed they were taking inert sugar tablets twice daily still reported significantly "
            "greater symptom relief than an untreated waitlist control group over a three-week period."
        ),
        "anchor_phrase": "volunteers who were honestly informed they were taking inert sugar tablets twice daily still reported significantly greater symptom relief",
        "statement": "Placebo treatments can alleviate physical symptoms even when patients know the pills contain no active medicine.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "know the pills contain no active medicine ⇄ honestly informed they were taking inert sugar tablets（诚实告知服用的是无活性糖片）；alleviate physical symptoms ⇄ reported significantly greater symptom relief。",
        "paraphrases": [
            {"stem": "inactive tablets", "passage": "inert sugar tablets", "zh": "无药理活性的惰性糖片"}
        ],
    },
    {
        "topic": "海底光纤电缆承载跨洲通信绝大部分流量",
        "passage": (
            "Despite intense public media attention surrounding commercial low-orbit satellite constellations, over ninety-eight percent of global "
            "intercontinental internet data, cloud computing backups, and trillions of dollars in daily banking settlements still travel through "
            "armoured bundles of hair-thin glass optical fibres laid across deep ocean basins, favoured for their unmatched bandwidth capacity "
            "and minimal signal transmission latency across thousands of nautical miles."
        ),
        "anchor_phrase": "over ninety-eight percent of global intercontinental internet data, cloud computing backups, and trillions of dollars in daily banking settlements still travel through",
        "statement": "The vast majority of global data transmitted between continents relies on undersea fibre-optic cables rather than satellites.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "The vast majority ⇄ over ninety-eight percent；undersea fibre-optic cables ⇄ glass optical fibres laid across deep ocean basins；rather than satellites 对应首句 Despite... satellite constellations。",
        "paraphrases": [
            {"stem": "extremely low transmission delay", "passage": "minimal signal transmission latency", "zh": "极低的信号传输延迟"}
        ],
    },
    {
        "topic": "摩天大楼夜间照明对夜间迁徙候鸟的致命干扰",
        "passage": (
            "Hundreds of songbird species migrate overnight across continents by navigating with starlight constellations and subtle geomagnetic inclination cues. "
            "Brightly illuminated glass skyscrapers situated along major coastal and riverine flyways disorient exhausted flocks descending through low autumn "
            "fog banks, luring thousands of exhausted songbirds into fatal glass window collisions unless downtown commercial building managers dim non-essential exterior architectural lighting after midnight."
        ),
        "anchor_phrase": "Brightly illuminated glass skyscrapers situated along major coastal and riverine flyways disorient exhausted flocks",
        "statement": "Artificial lighting on tall urban buildings can confuse nocturnal migrating birds and cause deadly collisions.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "confuse nocturnal migrating birds ⇄ disorient exhausted flocks (migrate overnight)；cause deadly collisions ⇄ luring thousands of birds into fatal window collisions。",
        "paraphrases": [
            {"stem": "confuse / cause to lose direction", "passage": "disorient", "zh": "使迷失方向"}
        ],
    },
    {
        "topic": "南极深层冰芯封存气泡测定史前温室气体浓度",
        "passage": (
            "As annual snowfall layers gradually compact into solid crystalline glacial ice over centuries across the East Antarctic plateau, "
            "microscopic pockets of ancient atmosphere become permanently sealed between ice grains. By extracting three-kilometre vertical ice cores "
            "and analysing these pristine trapped gas bubbles in vacuum chambers, paleoclimatologists directly measure prehistoric carbon dioxide "
            "and methane concentrations spanning eight hundred thousand years of glacial cycles."
        ),
        "anchor_phrase": "analysing these pristine trapped gas bubbles in vacuum chambers, paleoclimatologists directly measure prehistoric carbon dioxide",
        "statement": "Air bubbles preserved inside Antarctic ice cores enable scientists to determine prehistoric greenhouse gas levels.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "Air bubbles preserved inside Antarctic ice cores ⇄ pockets of ancient atmosphere permanently sealed / pristine trapped gas bubbles；determine prehistoric greenhouse gas levels ⇄ directly measure prehistoric carbon dioxide and methane concentrations。",
        "paraphrases": [
            {"stem": "permanently enclosed", "passage": "permanently sealed", "zh": "被永久封存"}
        ],
    },
    {
        "topic": "古腾堡活字印刷普及意外引爆欧洲眼镜工坊需求",
        "passage": (
            "Johannes Gutenberg's mid-fifteenth-century movable-type printing press did far more than democratise vernacular literacy across European towns. "
            "As affordable, closely typeset pocket books circulated widely outside monasteries for the first time, tens of thousands of middle-aged artisans "
            "and merchants suddenly realised they suffered from age-related farsightedness, sparking unprecedented commercial demand for convex ground-glass "
            "reading spectacles in Venetian and Nuremberg workshops within two decades."
        ),
        "anchor_phrase": "sparking unprecedented commercial demand for convex ground-glass reading spectacles",
        "statement": "The spread of inexpensive printed books contributed to a surge in the production of reading glasses.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "inexpensive printed books ⇄ affordable, closely typeset pocket books；contributed to a surge in reading glasses ⇄ sparking unprecedented commercial demand for convex ground-glass reading spectacles。",
        "paraphrases": [
            {"stem": "triggered record-breaking need for", "passage": "sparking unprecedented commercial demand for", "zh": "激发了空前的商业需求"}
        ],
    },
    {
        "topic": "天然泥炭沼泽排水开垦后从碳汇逆转为碳排放源",
        "passage": (
            "Waterlogged northern peatlands cover barely three percent of Earth's terrestrial surface yet lock away twice as much partially decayed "
            "organic carbon as all global forest biomass combined. When these acidic bogs are ditched and drained for commercial timber plantations "
            "or livestock grazing, atmospheric oxygen penetrates deep into dried peat layers and accelerates microbial decomposition, turning ancient "
            "carbon sinks into persistent greenhouse emission sources."
        ),
        "anchor_phrase": "turning ancient carbon sinks into persistent greenhouse emission sources",
        "statement": "Draining natural peat marshes for agriculture transforms them from carbon-storing landscapes into emitters of carbon.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "Draining... for agriculture ⇄ ditched and drained for commercial timber plantations or livestock grazing；transforms them from carbon-storing landscapes into emitters ⇄ turning ancient carbon sinks into persistent greenhouse emission sources。",
        "paraphrases": [
            {"stem": "carbon-absorbing reservoirs", "passage": "carbon sinks", "zh": "碳汇（储碳生态库）"}
        ],
    },
    {
        "topic": "企业决策中的沉没成本谬误 · 不愿核销既往投入",
        "passage": (
            "Behavioural economists studying corporate governance observe that senior executives frequently continue pouring engineering budgets "
            "into underperforming software platforms simply because tens of millions have already been spent on development. Strictly rational "
            "capital allocation requires disregarding irrecoverable historical expenditure—formally termed sunk costs—and evaluating troubled ventures "
            "solely on whether future incremental commercial returns clearly justify additional financial investment from corporate boardrooms and external shareholders."
        ),
        "anchor_phrase": "continue pouring engineering budgets into underperforming software platforms simply because tens of millions have already been spent",
        "statement": "Managers sometimes persist with unprofitable initiatives because they are reluctant to write off money already invested.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "persist with unprofitable initiatives ⇄ continue pouring engineering budgets into underperforming software platforms；money already invested ⇄ tens of millions have already been spent / irrecoverable historical expenditure。",
        "paraphrases": [
            {"stem": "unrecoverable previous spending", "passage": "irrecoverable historical expenditure", "zh": "无法收回的历史既往开支"}
        ],
    },
    {
        "topic": "都市阔叶行道树冠层遮阴与蒸腾双重降温",
        "passage": (
            "High-resolution airborne thermal infrared mapping across dense metropolitan neighbourhoods demonstrates that residential avenues shaded "
            "by continuous mature broadleaf tree canopies register peak asphalt surface temperatures up to twelve degrees Celsius cooler during "
            "July heatwaves than adjacent treeless boulevards. Urban foresters attribute this cooling effect to both direct solar radiation blocking "
            "and evaporative heat loss from leaf transpiration throughout hot summer afternoons."
        ),
        "anchor_phrase": "attribute this cooling effect to both direct solar radiation blocking and evaporative heat loss from leaf transpiration",
        "statement": "Mature street trees reduce summer road surface heat through both physical shade and moisture released by leaves.",
        "answer": "TRUE",
        "trap_type": "synonym_paraphrase",
        "explanation": "reduce summer road surface heat ⇄ register peak asphalt surface temperatures up to 12°C cooler；both physical shade and moisture released by leaves ⇄ both direct solar radiation blocking and evaporative heat loss from leaf transpiration。",
        "paraphrases": [
            {"stem": "evaporative cooling from foliage", "passage": "leaf transpiration", "zh": "叶片蒸腾散热"}
        ],
    },
]
