# -*- coding: utf-8 -*-
"""IELTS Pilot V6 Specialized Open-Source-Inspired Training Banks.

Exports:
- PARAPHRASE_BANK_V6: 12 structured units (8 Reading Core + 4 Listening Core, 336 unique E-E pairs)
- HUNDRED_SENTENCES_V6: 100 Cambridge-isomorphic 22-42 word academic sentences across 5 categories
"""

PARAPHRASE_BANK_V6: dict = {
    "units": [
        {
            "unitId": "para_r01",
            "category": "reading_core",
            "title": "阅读同义 01 · 趋势增减、恶化与激增",
            "subtitle": "考场最高频的动词/名词词性转换与趋势短语映射",
            "pairs": [
                {
                    "pairId": "para_r01_01",
                    "stem": "deteriorate",
                    "paraphrase": "take a turn for the worse",
                    "ruleType": "释义改写",
                    "zh": "恶化，变糟",
                    "contextExample": "Wetland water quality deteriorated ⇄ took a sharp turn for the worse."
                },
                {
                    "pairId": "para_r01_02",
                    "stem": "soar",
                    "paraphrase": "rise dramatically",
                    "ruleType": "近义替换",
                    "zh": "猛增，飙升",
                    "contextExample": "Urban land prices soared ⇄ rose dramatically during the railway boom."
                },
                {
                    "pairId": "para_r01_03",
                    "stem": "plummet",
                    "paraphrase": "experience a sharp drop",
                    "ruleType": "词性转换",
                    "zh": "暴跌，骤降",
                    "contextExample": "Export revenues plummeted ⇄ experienced a sharp drop within two winters."
                },
                {
                    "pairId": "para_r01_04",
                    "stem": "fluctuate",
                    "paraphrase": "vary considerably over time",
                    "ruleType": "释义改写",
                    "zh": "波动，起伏不定",
                    "contextExample": "Seasonal rainfall fluctuated ⇄ varied considerably over time across the basin."
                },
                {
                    "pairId": "para_r01_05",
                    "stem": "escalate",
                    "paraphrase": "spiral upwards rapidly",
                    "ruleType": "近义替换",
                    "zh": "逐步升级，迅速攀升",
                    "contextExample": "Maintenance expenses escalated ⇄ spiralled upwards rapidly as tunnels aged."
                },
                {
                    "pairId": "para_r01_06",
                    "stem": "diminish",
                    "paraphrase": "become progressively smaller",
                    "ruleType": "释义改写",
                    "zh": "减少，削弱",
                    "contextExample": "Glacial meltwater diminished ⇄ became progressively smaller each decade."
                },
                {
                    "pairId": "para_r01_07",
                    "stem": "proliferate",
                    "paraphrase": "multiply at a rapid pace",
                    "ruleType": "释义改写",
                    "zh": "激增，迅速繁殖",
                    "contextExample": "Invasive algae proliferated ⇄ multiplied at a rapid pace in warm lagoons."
                },
                {
                    "pairId": "para_r01_08",
                    "stem": "dwindle",
                    "paraphrase": "shrink steadily in number",
                    "ruleType": "释义改写",
                    "zh": "逐渐减少，萎缩",
                    "contextExample": "Wild pollinator colonies dwindled ⇄ shrank steadily in number near highways."
                },
                {
                    "pairId": "para_r01_09",
                    "stem": "stagnate",
                    "paraphrase": "show little or no growth",
                    "ruleType": "反义否定",
                    "zh": "停滞不前",
                    "contextExample": "Regional productivity stagnated ⇄ showed little or no growth throughout the decade."
                },
                {
                    "pairId": "para_r01_10",
                    "stem": "ameliorate",
                    "paraphrase": "bring about an improvement in",
                    "ruleType": "词性转换",
                    "zh": "改善，改良",
                    "contextExample": "Crop rotation ameliorated soil fertility ⇄ brought about an improvement in soil health."
                },
                {
                    "pairId": "para_r01_11",
                    "stem": "exacerbate",
                    "paraphrase": "make an existing problem worse",
                    "ruleType": "释义改写",
                    "zh": "加剧，使恶化",
                    "contextExample": "Deforestation exacerbated flooding ⇄ made existing flood hazards far worse."
                },
                {
                    "pairId": "para_r01_12",
                    "stem": "stabilise",
                    "paraphrase": "level off after a period of change",
                    "ruleType": "近义替换",
                    "zh": "趋于平稳",
                    "contextExample": "Birth rates stabilised ⇄ levelled off after a period of rapid demographic change."
                },
                {
                    "pairId": "para_r01_13",
                    "stem": "surge",
                    "paraphrase": "sudden upward spike",
                    "ruleType": "近义替换",
                    "zh": "激增，突增",
                    "contextExample": "A surge in electricity demand ⇄ a sudden upward spike in grid consumption."
                },
                {
                    "pairId": "para_r01_14",
                    "stem": "curtail",
                    "paraphrase": "cut back significantly",
                    "ruleType": "近义替换",
                    "zh": "削减，缩减",
                    "contextExample": "Municipalities curtailed water usage ⇄ cut back significantly on irrigation."
                },
                {
                    "pairId": "para_r01_15",
                    "stem": "expand",
                    "paraphrase": "undergo substantial enlargement",
                    "ruleType": "词性转换",
                    "zh": "扩张，扩大",
                    "contextExample": "Harbour facilities expanded ⇄ underwent substantial enlargement in the 1890s."
                },
                {
                    "pairId": "para_r01_16",
                    "stem": "wane",
                    "paraphrase": "gradually lose strength or influence",
                    "ruleType": "释义改写",
                    "zh": "衰落，减弱",
                    "contextExample": "Public enthusiasm waned ⇄ gradually lost strength once subsidies ended."
                },
                {
                    "pairId": "para_r01_17",
                    "stem": "rebound",
                    "paraphrase": "recover from an earlier decline",
                    "ruleType": "释义改写",
                    "zh": "回升，反弹",
                    "contextExample": "Herring populations rebounded ⇄ recovered from an earlier decline after fishing bans."
                },
                {
                    "pairId": "para_r01_18",
                    "stem": "outstrip",
                    "paraphrase": "grow faster than and exceed",
                    "ruleType": "释义改写",
                    "zh": "超过，赶超",
                    "contextExample": "Solar installations outstripped coal ⇄ grew faster than and exceeded coal capacity."
                },
                {
                    "pairId": "para_r01_19",
                    "stem": "halve",
                    "paraphrase": "fall by fifty per cent",
                    "ruleType": "释义改写",
                    "zh": "减半",
                    "contextExample": "Infant mortality halved ⇄ fell by fifty per cent following clean-water reforms."
                },
                {
                    "pairId": "para_r01_20",
                    "stem": "quadruple",
                    "paraphrase": "increase fourfold",
                    "ruleType": "词性转换",
                    "zh": "翻两番，增长至四倍",
                    "contextExample": "Freight tonnage quadrupled ⇄ increased fourfold within twenty years."
                },
                {
                    "pairId": "para_r01_21",
                    "stem": "peak",
                    "paraphrase": "reach its highest point",
                    "ruleType": "释义改写",
                    "zh": "达到峰值",
                    "contextExample": "Timber extraction peaked in 1920 ⇄ reached its highest point just after the war."
                },
                {
                    "pairId": "para_r01_22",
                    "stem": "alleviate",
                    "paraphrase": "reduce the severity of",
                    "ruleType": "释义改写",
                    "zh": "缓解，减轻",
                    "contextExample": "Parkland belts alleviated urban heat ⇄ reduced the severity of summer temperatures."
                },
                {
                    "pairId": "para_r01_23",
                    "stem": "intensify",
                    "paraphrase": "grow more acute",
                    "ruleType": "词性转换",
                    "zh": "加剧，增强",
                    "contextExample": "Competition for groundwater intensified ⇄ grew far more acute during dry spells."
                },
                {
                    "pairId": "para_r01_24",
                    "stem": "erosion",
                    "paraphrase": "gradual wearing away",
                    "ruleType": "释义改写",
                    "zh": "侵蚀，流失",
                    "contextExample": "Coastal cliff erosion ⇄ the gradual wearing away of exposed limestone headlands."
                },
                {
                    "pairId": "para_r01_25",
                    "stem": "boom",
                    "paraphrase": "period of rapid prosperity",
                    "ruleType": "释义改写",
                    "zh": "繁荣期，激增期",
                    "contextExample": "The post-war housing boom ⇄ a sustained period of rapid construction prosperity."
                },
                {
                    "pairId": "para_r01_26",
                    "stem": "slump",
                    "paraphrase": "steep economic downturn",
                    "ruleType": "近义替换",
                    "zh": "暴跌，萧条",
                    "contextExample": "A prolonged manufacturing slump ⇄ a steep economic downturn across mill towns."
                },
                {
                    "pairId": "para_r01_27",
                    "stem": "accelerate",
                    "paraphrase": "gather speed",
                    "ruleType": "近义替换",
                    "zh": "加速，加快",
                    "contextExample": "Ice-sheet retreat accelerated ⇄ gathered speed during the late twentieth century."
                },
                {
                    "pairId": "para_r01_28",
                    "stem": "decelerate",
                    "paraphrase": "slow down noticeably",
                    "ruleType": "近义替换",
                    "zh": "减速，放缓",
                    "contextExample": "Population expansion decelerated ⇄ slowed down noticeably in industrialised nations."
                },
                {
                    "pairId": "para_r01_29",
                    "stem": "revive",
                    "paraphrase": "enjoy a renewed resurgence",
                    "ruleType": "词性转换",
                    "zh": "复苏，复兴",
                    "contextExample": "Traditional stone masonry revived ⇄ enjoyed a renewed resurgence in heritage restoration."
                }
            ]
        },
        {
            "unitId": "para_r02",
            "category": "reading_core",
            "title": "阅读同义 02 · 因果导致、触发与抑制促进",
            "subtitle": "锁定 TRUE/FALSE 因果链条与催化、遏制类动词替换",
            "pairs": [
                {
                    "pairId": "para_r02_01",
                    "stem": "trigger",
                    "paraphrase": "set in motion",
                    "ruleType": "近义替换",
                    "zh": "触发，引发",
                    "contextExample": "Volcanic ash triggered cooling ⇄ set in motion a multi-year drop in temperatures."
                },
                {
                    "pairId": "para_r02_02",
                    "stem": "stem from",
                    "paraphrase": "have its roots in",
                    "ruleType": "近义替换",
                    "zh": "源于，起因于",
                    "contextExample": "The dispute stemmed from water rights ⇄ had its roots in upstream damming."
                },
                {
                    "pairId": "para_r02_03",
                    "stem": "give rise to",
                    "paraphrase": "bring about",
                    "ruleType": "近义替换",
                    "zh": "引起，导致",
                    "contextExample": "Cheap printing gave rise to literacy ⇄ brought about mass newspaper readership."
                },
                {
                    "pairId": "para_r02_04",
                    "stem": "inhibit",
                    "paraphrase": "hold back the development of",
                    "ruleType": "释义改写",
                    "zh": "抑制，阻止",
                    "contextExample": "High salinity inhibits root growth ⇄ holds back the development of young seedlings."
                },
                {
                    "pairId": "para_r02_05",
                    "stem": "foster",
                    "paraphrase": "encourage the growth of",
                    "ruleType": "释义改写",
                    "zh": "促进，培育",
                    "contextExample": "Open-plan labs fostered collaboration ⇄ encouraged the growth of cross-team exchanges."
                },
                {
                    "pairId": "para_r02_06",
                    "stem": "attribute to",
                    "paraphrase": "identify as the underlying cause",
                    "ruleType": "释义改写",
                    "zh": "把……归因于",
                    "contextExample": "Researchers attributed coral bleaching to heat ⇄ identified warming seas as the underlying cause."
                },
                {
                    "pairId": "para_r02_07",
                    "stem": "culminate in",
                    "paraphrase": "eventually lead to",
                    "ruleType": "近义替换",
                    "zh": "最终导致，以……告终",
                    "contextExample": "Decades of lobbying culminated in reform ⇄ eventually led to clean-air legislation."
                },
                {
                    "pairId": "para_r02_08",
                    "stem": "catalyst",
                    "paraphrase": "driving force behind rapid change",
                    "ruleType": "释义改写",
                    "zh": "催化剂，诱因",
                    "contextExample": "Railways acted as a catalyst ⇄ served as the driving force behind rapid urbanisation."
                },
                {
                    "pairId": "para_r02_09",
                    "stem": "hamper",
                    "paraphrase": "interfere with steady progress",
                    "ruleType": "释义改写",
                    "zh": "妨碍，束缚",
                    "contextExample": "Poor visibility hampered rescue vessels ⇄ interfered with steady search progress."
                },
                {
                    "pairId": "para_r02_10",
                    "stem": "spur",
                    "paraphrase": "provide an incentive for",
                    "ruleType": "词性转换",
                    "zh": "激励，鞭策",
                    "contextExample": "Fuel taxes spurred engine innovation ⇄ provided an incentive for lighter vehicles."
                },
                {
                    "pairId": "para_r02_11",
                    "stem": "stifle",
                    "paraphrase": "prevent from developing freely",
                    "ruleType": "释义改写",
                    "zh": "扼杀，压制",
                    "contextExample": "Rigid guild rules stifled experimentation ⇄ prevented artisans from innovating freely."
                },
                {
                    "pairId": "para_r02_12",
                    "stem": "engender",
                    "paraphrase": "produce a particular state or feeling",
                    "ruleType": "释义改写",
                    "zh": "产生，引起",
                    "contextExample": "Transparent audits engendered public trust ⇄ produced lasting civic confidence."
                },
                {
                    "pairId": "para_r02_13",
                    "stem": "ensue",
                    "paraphrase": "happen immediately afterwards as a result",
                    "ruleType": "释义改写",
                    "zh": "随之发生，接踵而至",
                    "contextExample": "Crop failure occurred and famine ensued ⇄ food shortages happened immediately afterwards as a result."
                },
                {
                    "pairId": "para_r02_14",
                    "stem": "precipitate",
                    "paraphrase": "hasten the occurrence of",
                    "ruleType": "近义替换",
                    "zh": "加速促成，骤然引发",
                    "contextExample": "Bank collapses precipitated a crisis ⇄ hastened the occurrence of credit freezes."
                },
                {
                    "pairId": "para_r02_15",
                    "stem": "counteract",
                    "paraphrase": "offset the harmful effects of",
                    "ruleType": "近义替换",
                    "zh": "抵消，对抗",
                    "contextExample": "Lime treatment counteracted acid rain ⇄ offset the harmful effects of acidic runoff."
                },
                {
                    "pairId": "para_r02_16",
                    "stem": "facilitate",
                    "paraphrase": "make a complex process easier",
                    "ruleType": "释义改写",
                    "zh": "促进，使便利",
                    "contextExample": "Standardised containers facilitated trade ⇄ made global cargo transfer far easier."
                },
                {
                    "pairId": "para_r02_17",
                    "stem": "detrimental to",
                    "paraphrase": "exert a damaging effect on",
                    "ruleType": "词性转换",
                    "zh": "对……有害",
                    "contextExample": "Artificial night light is detrimental to moths ⇄ exerts a damaging effect on nocturnal insects."
                },
                {
                    "pairId": "para_r02_18",
                    "stem": "conducive to",
                    "paraphrase": "create favourable conditions for",
                    "ruleType": "释义改写",
                    "zh": "有助于，有利于",
                    "contextExample": "Quiet libraries are conducive to recall ⇄ create favourable conditions for deep study."
                },
                {
                    "pairId": "para_r02_19",
                    "stem": "repercussion",
                    "paraphrase": "unintended knock-on consequence",
                    "ruleType": "近义替换",
                    "zh": "连锁后果，不良影响",
                    "contextExample": "Ecological repercussions of damming ⇄ unintended knock-on consequences downstream."
                },
                {
                    "pairId": "para_r02_20",
                    "stem": "by-product",
                    "paraphrase": "incidental secondary outcome",
                    "ruleType": "近义替换",
                    "zh": "副产品，附带结果",
                    "contextExample": "Molasses was a by-product of refining ⇄ an incidental secondary outcome of sugar mills."
                },
                {
                    "pairId": "para_r02_21",
                    "stem": "hinge on",
                    "paraphrase": "depend critically upon",
                    "ruleType": "近义替换",
                    "zh": "取决于，依……而定",
                    "contextExample": "Seed germination hinges on moisture ⇄ depends critically upon spring rainfall."
                },
                {
                    "pairId": "para_r02_22",
                    "stem": "undermine",
                    "paraphrase": "gradually weaken the effectiveness of",
                    "ruleType": "释义改写",
                    "zh": "暗中削弱，动摇",
                    "contextExample": "Smuggling undermined tariff barriers ⇄ gradually weakened the effectiveness of customs laws."
                },
                {
                    "pairId": "para_r02_23",
                    "stem": "bolster",
                    "paraphrase": "reinforce and strengthen",
                    "ruleType": "近义替换",
                    "zh": "巩固，增强",
                    "contextExample": "Sea walls bolstered coastal defences ⇄ reinforced and strengthened harbour protection."
                },
                {
                    "pairId": "para_r02_24",
                    "stem": "deter",
                    "paraphrase": "discourage people from acting",
                    "ruleType": "释义改写",
                    "zh": "威慑，劝阻",
                    "contextExample": "Congestion charges deterred solo drivers ⇄ discouraged commuters from driving alone."
                },
                {
                    "pairId": "para_r02_25",
                    "stem": "prompt",
                    "paraphrase": "persuade someone to take immediate action",
                    "ruleType": "释义改写",
                    "zh": "促使，激起",
                    "contextExample": "Bridge cracks prompted inspections ⇄ persuaded engineers to take immediate action."
                },
                {
                    "pairId": "para_r02_26",
                    "stem": "suppress",
                    "paraphrase": "keep under strict control",
                    "ruleType": "释义改写",
                    "zh": "压制，抑制",
                    "contextExample": "Controlled burns suppressed wildfire fuel ⇄ kept dry undergrowth under strict control."
                },
                {
                    "pairId": "para_r02_27",
                    "stem": "account for",
                    "paraphrase": "explain the reason behind",
                    "ruleType": "释义改写",
                    "zh": "解释，说明原因",
                    "contextExample": "Ocean currents account for mild winters ⇄ explain the reason behind coastal warmth."
                },
                {
                    "pairId": "para_r02_28",
                    "stem": "ramification",
                    "paraphrase": "far-reaching implication",
                    "ruleType": "近义替换",
                    "zh": "深远后果，衍生影响",
                    "contextExample": "Legal ramifications of gene editing ⇄ far-reaching implications for medical ethics."
                },
                {
                    "pairId": "para_r02_29",
                    "stem": "stimulate",
                    "paraphrase": "act as a boost to",
                    "ruleType": "词性转换",
                    "zh": "刺激，激发",
                    "contextExample": "Public grants stimulated clean tech ⇄ acted as a decisive boost to battery research."
                }
            ]
        },
        {
            "unitId": "para_r03",
            "category": "reading_core",
            "title": "阅读同义 03 · 核心重要、必然性与普遍存在",
            "subtitle": "识别剑桥学术文中表示至关重要、不可或缺与普遍流行的表达",
            "pairs": [
                {
                    "pairId": "para_r03_01",
                    "stem": "indispensable",
                    "paraphrase": "impossible to do without",
                    "ruleType": "反义否定",
                    "zh": "不可或缺的",
                    "contextExample": "Mycorrhizal fungi prove indispensable ⇄ are impossible for forest pines to do without."
                },
                {
                    "pairId": "para_r03_02",
                    "stem": "ubiquitous",
                    "paraphrase": "present almost everywhere",
                    "ruleType": "释义改写",
                    "zh": "无处不在的",
                    "contextExample": "Microplastics have become ubiquitous ⇄ are now present almost everywhere in marine sediment."
                },
                {
                    "pairId": "para_r03_03",
                    "stem": "paramount",
                    "paraphrase": "more important than anything else",
                    "ruleType": "释义改写",
                    "zh": "至高无上的，首要的",
                    "contextExample": "Passenger safety remained paramount ⇄ was treated as more important than anything else."
                },
                {
                    "pairId": "para_r03_04",
                    "stem": "inevitable",
                    "paraphrase": "bound to happen sooner or later",
                    "ruleType": "近义替换",
                    "zh": "不可避免的，必然的",
                    "contextExample": "Mechanical wear was inevitable ⇄ was bound to happen sooner or later under heavy loads."
                },
                {
                    "pairId": "para_r03_05",
                    "stem": "pivotal",
                    "paraphrase": "play a central decisive role",
                    "ruleType": "词性转换",
                    "zh": "关键的，枢轴的",
                    "contextExample": "Antwerp occupied a pivotal position ⇄ played a central decisive role in wool commerce."
                },
                {
                    "pairId": "para_r03_06",
                    "stem": "prevalent",
                    "paraphrase": "widespread across a population",
                    "ruleType": "近义替换",
                    "zh": "普遍的，盛行的",
                    "contextExample": "Vitamin deficiency remained prevalent ⇄ was widespread across northern port crews."
                },
                {
                    "pairId": "para_r03_07",
                    "stem": "prerequisite",
                    "paraphrase": "essential prior condition",
                    "ruleType": "释义改写",
                    "zh": "先决条件，前提",
                    "contextExample": "Trust is a prerequisite for trade ⇄ forms an essential prior condition for credit networks."
                },
                {
                    "pairId": "para_r03_08",
                    "stem": "cornerstone",
                    "paraphrase": "foundational element",
                    "ruleType": "近义替换",
                    "zh": "基石，核心基础",
                    "contextExample": "Peer review remains the cornerstone ⇄ serves as the foundational element of scientific publishing."
                },
                {
                    "pairId": "para_r03_09",
                    "stem": "pervasive",
                    "paraphrase": "spreading throughout every part",
                    "ruleType": "释义改写",
                    "zh": "弥漫的，遍布各处的",
                    "contextExample": "Algorithmic recommendations are pervasive ⇄ have spread throughout every part of retail."
                },
                {
                    "pairId": "para_r03_10",
                    "stem": "imperative",
                    "paraphrase": "urgently necessary",
                    "ruleType": "近义替换",
                    "zh": "迫切必要的",
                    "contextExample": "Early flood warnings became imperative ⇄ proved urgently necessary along delta villages."
                },
                {
                    "pairId": "para_r03_11",
                    "stem": "commonplace",
                    "paraphrase": "no longer unusual or rare",
                    "ruleType": "反义否定",
                    "zh": "司空见惯的",
                    "contextExample": "Glass windows became commonplace ⇄ were no longer unusual or rare by the eighteenth century."
                },
                {
                    "pairId": "para_r03_12",
                    "stem": "intrinsic",
                    "paraphrase": "built-in and inseparable",
                    "ruleType": "近义替换",
                    "zh": "固有的，内在的",
                    "contextExample": "Curiosity is intrinsic to childhood play ⇄ is a built-in and inseparable feature of exploration."
                },
                {
                    "pairId": "para_r03_13",
                    "stem": "salient",
                    "paraphrase": "most noticeable and significant",
                    "ruleType": "近义替换",
                    "zh": "显著的，突出的",
                    "contextExample": "The report highlighted salient trends ⇄ focused on the most noticeable and significant shifts."
                },
                {
                    "pairId": "para_r03_14",
                    "stem": "integral",
                    "paraphrase": "forming a vital component of the whole",
                    "ruleType": "释义改写",
                    "zh": "构成整体所必需的",
                    "contextExample": "Mangroves are integral to coastal defence ⇄ form a vital component of shoreline protection."
                },
                {
                    "pairId": "para_r03_15",
                    "stem": "omnipresent",
                    "paraphrase": "encountered in every setting",
                    "ruleType": "释义改写",
                    "zh": "无所不在的",
                    "contextExample": "Ambient traffic hum is omnipresent ⇄ is encountered in almost every metropolitan setting."
                },
                {
                    "pairId": "para_r03_16",
                    "stem": "overriding",
                    "paraphrase": "taking priority over all other factors",
                    "ruleType": "释义改写",
                    "zh": "压倒一切的，首要的",
                    "contextExample": "Cost remained the overriding concern ⇄ took priority over all other engineering factors."
                },
                {
                    "pairId": "para_r03_17",
                    "stem": "invariable",
                    "paraphrase": "occurring without exception",
                    "ruleType": "反义否定",
                    "zh": "一成不变的，毫无例外的",
                    "contextExample": "Migration followed an invariable route ⇄ occurred along the same ridge without exception."
                },
                {
                    "pairId": "para_r03_18",
                    "stem": "mainstay",
                    "paraphrase": "chief source of support",
                    "ruleType": "释义改写",
                    "zh": "支柱，主要依靠",
                    "contextExample": "Barley remained the mainstay of diet ⇄ served as the chief source of nutritional support."
                },
                {
                    "pairId": "para_r03_19",
                    "stem": "endemic",
                    "paraphrase": "regularly found within a specific region",
                    "ruleType": "释义改写",
                    "zh": "某地特有的，地方性的",
                    "contextExample": "Flightless rails endemic to remote islands ⇄ regularly found only within specific island chains."
                },
                {
                    "pairId": "para_r03_20",
                    "stem": "compelling",
                    "paraphrase": "strong enough to command attention",
                    "ruleType": "释义改写",
                    "zh": "令人信服的，引人注目的",
                    "contextExample": "Ice-core records offer compelling proof ⇄ provide evidence strong enough to command consensus."
                },
                {
                    "pairId": "para_r03_21",
                    "stem": "fundamental",
                    "paraphrase": "lying at the very core",
                    "ruleType": "释义改写",
                    "zh": "根本的，基础的",
                    "contextExample": "A fundamental shift in energy storage ⇄ a transformation lying at the very core of grids."
                },
                {
                    "pairId": "para_r03_22",
                    "stem": "unavoidable",
                    "paraphrase": "cannot be prevented or escaped",
                    "ruleType": "反义否定",
                    "zh": "无法回避的",
                    "contextExample": "Some heat loss is unavoidable ⇄ cannot be prevented or escaped in steam turbines."
                },
                {
                    "pairId": "para_r03_23",
                    "stem": "customary",
                    "paraphrase": "established as normal practice",
                    "ruleType": "释义改写",
                    "zh": "惯常的，习俗规定的",
                    "contextExample": "Apprenticeships were customary in guilds ⇄ were established as normal practice for trainees."
                },
                {
                    "pairId": "para_r03_24",
                    "stem": "landmark",
                    "paraphrase": "major historical turning point",
                    "ruleType": "近义替换",
                    "zh": "里程碑式的，重大转折点",
                    "contextExample": "A landmark clinical trial ⇄ a major historical turning point in vaccine assessment."
                },
                {
                    "pairId": "para_r03_25",
                    "stem": "universal",
                    "paraphrase": "shared across all human cultures",
                    "ruleType": "释义改写",
                    "zh": "普遍适用的，全人类的",
                    "contextExample": "Lullabies appear nearly universal ⇄ are shared across virtually all human cultures."
                },
                {
                    "pairId": "para_r03_26",
                    "stem": "crucial",
                    "paraphrase": "of decisive importance",
                    "ruleType": "词性转换",
                    "zh": "至关重要的",
                    "contextExample": "Early diagnosis proved crucial ⇄ was of decisive importance for patient recovery."
                },
                {
                    "pairId": "para_r03_27",
                    "stem": "predominant",
                    "paraphrase": "exerting the greatest influence",
                    "ruleType": "释义改写",
                    "zh": "占主导地位的",
                    "contextExample": "Maritime shipping remained predominant ⇄ continued exerting the greatest influence on trade."
                },
                {
                    "pairId": "para_r03_28",
                    "stem": "irreplaceable",
                    "paraphrase": "having no adequate substitute",
                    "ruleType": "反义否定",
                    "zh": "不可替代的",
                    "contextExample": "Ancient peatlands are irreplaceable ⇄ have no adequate artificial substitute for carbon storage."
                },
                {
                    "pairId": "para_r03_29",
                    "stem": "routine",
                    "paraphrase": "carried out on a regular basis",
                    "ruleType": "词性转换",
                    "zh": "常规的，例行的",
                    "contextExample": "Routine hull inspections ⇄ safety checks carried out on a regular basis in dry dock."
                }
            ]
        },
        {
            "unitId": "para_r04",
            "category": "reading_core",
            "title": "阅读同义 04 · 限制阻碍、脆弱易损与濒危消亡",
            "subtitle": "生态、历史与工程类篇章高频的瓶颈、易受伤害与灭绝替换",
            "pairs": [
                {
                    "pairId": "para_r04_01",
                    "stem": "vulnerable",
                    "paraphrase": "easily harmed by external threats",
                    "ruleType": "释义改写",
                    "zh": "脆弱的，易受害的",
                    "contextExample": "Shallow reefs remain vulnerable ⇄ are easily harmed by external thermal threats."
                },
                {
                    "pairId": "para_r04_02",
                    "stem": "jeopardise",
                    "paraphrase": "put at serious risk",
                    "ruleType": "词性转换",
                    "zh": "危及，损害",
                    "contextExample": "Oil spills jeopardised seabird colonies ⇄ put coastal nesting grounds at serious risk."
                },
                {
                    "pairId": "para_r04_03",
                    "stem": "bottleneck",
                    "paraphrase": "major obstacle slowing down progress",
                    "ruleType": "释义改写",
                    "zh": "瓶颈，制约因素",
                    "contextExample": "Port congestion created a bottleneck ⇄ became a major obstacle slowing down grain exports."
                },
                {
                    "pairId": "para_r04_04",
                    "stem": "susceptible to",
                    "paraphrase": "prone to suffering from",
                    "ruleType": "近义替换",
                    "zh": "易受……影响的，易患……的",
                    "contextExample": "Monoculture crops are susceptible to blight ⇄ are prone to suffering from fungal outbreaks."
                },
                {
                    "pairId": "para_r04_05",
                    "stem": "on the brink of extinction",
                    "paraphrase": "facing imminent disappearance",
                    "ruleType": "近义替换",
                    "zh": "濒临灭绝",
                    "contextExample": "River dolphins stood on the brink of extinction ⇄ were facing imminent disappearance."
                },
                {
                    "pairId": "para_r04_06",
                    "stem": "impede",
                    "paraphrase": "place barriers in the way of",
                    "ruleType": "词性转换",
                    "zh": "阻碍，妨碍",
                    "contextExample": "Dense silt impeded navigation ⇄ placed natural barriers in the way of river barges."
                },
                {
                    "pairId": "para_r04_07",
                    "stem": "fragile",
                    "paraphrase": "delicate and easily disrupted",
                    "ruleType": "近义替换",
                    "zh": "脆弱的，易碎的",
                    "contextExample": "Alpine tundra forms a fragile ecosystem ⇄ remains delicate and easily disrupted by trampling."
                },
                {
                    "pairId": "para_r04_08",
                    "stem": "deplete",
                    "paraphrase": "use up almost completely",
                    "ruleType": "释义改写",
                    "zh": "耗尽，使枯竭",
                    "contextExample": "Deep pumping depleted aquifers ⇄ used up underground water reserves almost completely."
                },
                {
                    "pairId": "para_r04_09",
                    "stem": "constraint",
                    "paraphrase": "limiting factor",
                    "ruleType": "近义替换",
                    "zh": "限制，约束条件",
                    "contextExample": "Battery weight acted as a constraint ⇄ remained the chief limiting factor in early aviation."
                },
                {
                    "pairId": "para_r04_10",
                    "stem": "perish",
                    "paraphrase": "fail to survive harsh conditions",
                    "ruleType": "反义否定",
                    "zh": "死亡，消亡",
                    "contextExample": "Unprotected saplings perished in frost ⇄ failed to survive harsh sub-zero conditions."
                },
                {
                    "pairId": "para_r04_11",
                    "stem": "vanish",
                    "paraphrase": "disappear without a trace",
                    "ruleType": "近义替换",
                    "zh": "消失，绝迹",
                    "contextExample": "Several timber settlements vanished ⇄ disappeared without a trace after mines closed."
                },
                {
                    "pairId": "para_r04_12",
                    "stem": "precarious",
                    "paraphrase": "dangerously unstable and uncertain",
                    "ruleType": "近义替换",
                    "zh": "岌岌可危的，不稳固的",
                    "contextExample": "Freelance weavers eked out a precarious living ⇄ faced dangerously unstable and uncertain incomes."
                },
                {
                    "pairId": "para_r04_13",
                    "stem": "obstruct",
                    "paraphrase": "block access or movement",
                    "ruleType": "释义改写",
                    "zh": "堵塞，遮挡",
                    "contextExample": "Fallen masonry obstructed the aqueduct ⇄ blocked water movement along the stone channel."
                },
                {
                    "pairId": "para_r04_14",
                    "stem": "eradicate",
                    "paraphrase": "wipe out altogether",
                    "ruleType": "近义替换",
                    "zh": "根除，彻底消灭",
                    "contextExample": "Vaccination campaigns eradicated smallpox ⇄ wiped out the viral disease altogether."
                },
                {
                    "pairId": "para_r04_15",
                    "stem": "handicap",
                    "paraphrase": "put at a competitive disadvantage",
                    "ruleType": "词性转换",
                    "zh": "妨碍，使处于不利地位",
                    "contextExample": "Landlocked geography handicapped trade ⇄ put inland provinces at a competitive disadvantage."
                },
                {
                    "pairId": "para_r04_16",
                    "stem": "finite",
                    "paraphrase": "existing only in limited supply",
                    "ruleType": "释义改写",
                    "zh": "有限的，非取之不尽的",
                    "contextExample": "Phosphate rock is a finite resource ⇄ exists only in strictly limited geological supply."
                },
                {
                    "pairId": "para_r04_17",
                    "stem": "defenceless",
                    "paraphrase": "lacking any natural protection",
                    "ruleType": "反义否定",
                    "zh": "毫无防备的",
                    "contextExample": "Ground-nesting birds proved defenceless ⇄ lacked any natural protection against introduced rats."
                },
                {
                    "pairId": "para_r04_18",
                    "stem": "thwart",
                    "paraphrase": "prevent a plan from succeeding",
                    "ruleType": "释义改写",
                    "zh": "挫败，阻挠",
                    "contextExample": "Monsoon gales thwarted salvage attempts ⇄ prevented diving teams from succeeding."
                },
                {
                    "pairId": "para_r04_19",
                    "stem": "degradation",
                    "paraphrase": "loss of ecological quality",
                    "ruleType": "释义改写",
                    "zh": "退化，恶化",
                    "contextExample": "Pasture degradation across drylands ⇄ severe loss of ecological quality in grazing zones."
                },
                {
                    "pairId": "para_r04_20",
                    "stem": "scarcity",
                    "paraphrase": "chronic shortage",
                    "ruleType": "近义替换",
                    "zh": "稀缺，匮乏",
                    "contextExample": "Freshwater scarcity in arid basins ⇄ a chronic shortage of reliable drinking supplies."
                },
                {
                    "pairId": "para_r04_21",
                    "stem": "encroach on",
                    "paraphrase": "gradually intrude into natural habitat",
                    "ruleType": "释义改写",
                    "zh": "蚕食，侵占",
                    "contextExample": "Suburban roads encroached on marshland ⇄ gradually intruded into migratory bird habitat."
                },
                {
                    "pairId": "para_r04_22",
                    "stem": "curb",
                    "paraphrase": "impose strict limits upon",
                    "ruleType": "词性转换",
                    "zh": "遏制，限制",
                    "contextExample": "New bylaws curbed diesel emissions ⇄ imposed strict limits upon heavy exhaust fumes."
                },
                {
                    "pairId": "para_r04_23",
                    "stem": "exposed to",
                    "paraphrase": "left unprotected against",
                    "ruleType": "反义否定",
                    "zh": "暴露于，遭受",
                    "contextExample": "Frescoes exposed to humid air ⇄ wall paintings left unprotected against moisture."
                },
                {
                    "pairId": "para_r04_24",
                    "stem": "deterrent",
                    "paraphrase": "factor that discourages harmful action",
                    "ruleType": "词性转换",
                    "zh": "威慑物，遏制因素",
                    "contextExample": "Steep fines acted as a deterrent ⇄ served as a factor that discouraged illegal logging."
                },
                {
                    "pairId": "para_r04_25",
                    "stem": "decimate",
                    "paraphrase": "destroy a large proportion of",
                    "ruleType": "释义改写",
                    "zh": "毁掉大部分，重创",
                    "contextExample": "Chestnut blight decimated woodland ⇄ destroyed a large proportion of mature canopy trees."
                },
                {
                    "pairId": "para_r04_26",
                    "stem": "restrictive",
                    "paraphrase": "leaving little room for flexibility",
                    "ruleType": "反义否定",
                    "zh": "限制性的，严苛的",
                    "contextExample": "Restrictive zoning regulations ⇄ planning rules leaving little room for design flexibility."
                },
                {
                    "pairId": "para_r04_27",
                    "stem": "at stake",
                    "paraphrase": "in danger of being lost",
                    "ruleType": "释义改写",
                    "zh": "处于危急关头，岌岌可危",
                    "contextExample": "Thousands of coastal livelihoods are at stake ⇄ are in immediate danger of being lost."
                },
                {
                    "pairId": "para_r04_28",
                    "stem": "exhaust",
                    "paraphrase": "drain every remaining reserve",
                    "ruleType": "释义改写",
                    "zh": "耗尽，用光",
                    "contextExample": "Intensive mining exhausted copper veins ⇄ drained every remaining ore reserve within decades."
                },
                {
                    "pairId": "para_r04_29",
                    "stem": "adversity",
                    "paraphrase": "prolonged difficult circumstances",
                    "ruleType": "释义改写",
                    "zh": "逆境，困境",
                    "contextExample": "Resilience in the face of adversity ⇄ adaptation during prolonged difficult circumstances."
                }
            ]
        },
        {
            "unitId": "para_r05",
            "category": "reading_core",
            "title": "阅读同义 05 · 学者认知、观点主张与质疑反驳",
            "subtitle": "Matching 学者观点配对题必考的赞同、怀疑、归因与反驳动词",
            "pairs": [
                {
                    "pairId": "para_r05_01",
                    "stem": "contend",
                    "paraphrase": "argue forcefully that",
                    "ruleType": "近义替换",
                    "zh": "主张，坚称",
                    "contextExample": "Linguists contend that syntax is innate ⇄ argue forcefully that grammar wiring is inborn."
                },
                {
                    "pairId": "para_r05_02",
                    "stem": "skeptical",
                    "paraphrase": "unconvinced by the claim",
                    "ruleType": "反义否定",
                    "zh": "怀疑的，持保留态度的",
                    "contextExample": "Geologists remained skeptical ⇄ were unconvinced by the early continental-drift claim."
                },
                {
                    "pairId": "para_r05_03",
                    "stem": "refute",
                    "paraphrase": "prove an argument to be false",
                    "ruleType": "释义改写",
                    "zh": "驳倒，证伪",
                    "contextExample": "Radiocarbon dating refuted the theory ⇄ proved the earlier settlement timeline to be false."
                },
                {
                    "pairId": "para_r05_04",
                    "stem": "advocate",
                    "paraphrase": "publicly speak in favour of",
                    "ruleType": "词性转换",
                    "zh": "提倡，拥护",
                    "contextExample": "Urbanists advocated car-free squares ⇄ publicly spoke in favour of pedestrian plazas."
                },
                {
                    "pairId": "para_r05_05",
                    "stem": "consensus",
                    "paraphrase": "broad agreement among specialists",
                    "ruleType": "释义改写",
                    "zh": "共识，一致意见",
                    "contextExample": "Scientific consensus emerged ⇄ broad agreement among specialists formed in the 1990s."
                },
                {
                    "pairId": "para_r05_06",
                    "stem": "misconception",
                    "paraphrase": "widely held false belief",
                    "ruleType": "释义改写",
                    "zh": "误解，错误观念",
                    "contextExample": "A popular misconception about bats ⇄ a widely held false belief that bats are blind."
                },
                {
                    "pairId": "para_r05_07",
                    "stem": "postulate",
                    "paraphrase": "put forward as a working hypothesis",
                    "ruleType": "释义改写",
                    "zh": "假定，提出假说",
                    "contextExample": "Astronomers postulated an unseen planet ⇄ put forward an outer body as a working hypothesis."
                },
                {
                    "pairId": "para_r05_08",
                    "stem": "dismiss",
                    "paraphrase": "reject as unworthy of serious consideration",
                    "ruleType": "释义改写",
                    "zh": "对……不予理会，摒弃",
                    "contextExample": "Critics initially dismissed steam carriages ⇄ rejected them as unworthy of serious consideration."
                },
                {
                    "pairId": "para_r05_09",
                    "stem": "corroborate",
                    "paraphrase": "provide independent evidence supporting",
                    "ruleType": "释义改写",
                    "zh": "证实，佐证",
                    "contextExample": "Pollen cores corroborated written annals ⇄ provided independent evidence supporting chronicles."
                },
                {
                    "pairId": "para_r05_10",
                    "stem": "dispute",
                    "paraphrase": "call the validity into question",
                    "ruleType": "词性转换",
                    "zh": "对……提出异议，争论",
                    "contextExample": "Several historians disputed the census ⇄ called the validity of tax figures into question."
                },
                {
                    "pairId": "para_r05_11",
                    "stem": "concede",
                    "paraphrase": "reluctantly admit that a point is true",
                    "ruleType": "释义改写",
                    "zh": "承认，退一步说",
                    "contextExample": "Even opponents conceded its efficiency ⇄ reluctantly admitted that fuel savings were real."
                },
                {
                    "pairId": "para_r05_12",
                    "stem": "scrutinise",
                    "paraphrase": "examine in painstaking detail",
                    "ruleType": "释义改写",
                    "zh": "仔细审查，详查",
                    "contextExample": "Auditors scrutinised laboratory logs ⇄ examined every trial record in painstaking detail."
                },
                {
                    "pairId": "para_r05_13",
                    "stem": "endorse",
                    "paraphrase": "give official approval and backing",
                    "ruleType": "词性转换",
                    "zh": "赞同，背书支持",
                    "contextExample": "Medical boards endorsed the guideline ⇄ gave official approval and backing to early screening."
                },
                {
                    "pairId": "para_r05_14",
                    "stem": "controversial",
                    "paraphrase": "sparking intense public disagreement",
                    "ruleType": "释义改写",
                    "zh": "有争议的",
                    "contextExample": "Rewilding wolves proved controversial ⇄ sparked intense public disagreement among ranchers."
                },
                {
                    "pairId": "para_r05_15",
                    "stem": "speculate",
                    "paraphrase": "form theories without firm proof",
                    "ruleType": "释义改写",
                    "zh": "推测，臆测",
                    "contextExample": "Chroniclers could only speculate ⇄ formed theories without firm archaeological proof."
                },
                {
                    "pairId": "para_r05_16",
                    "stem": "prevailing view",
                    "paraphrase": "dominant mainstream opinion",
                    "ruleType": "近义替换",
                    "zh": "主流观点，盛行看法",
                    "contextExample": "Challenging the prevailing view ⇄ overturning the dominant mainstream opinion of the era."
                },
                {
                    "pairId": "para_r05_17",
                    "stem": "cast doubt on",
                    "paraphrase": "question the reliability of",
                    "ruleType": "近义替换",
                    "zh": "对……产生怀疑",
                    "contextExample": "New fossils cast doubt on the model ⇄ questioned the reliability of linear evolution."
                },
                {
                    "pairId": "para_r05_18",
                    "stem": "substantiate",
                    "paraphrase": "back up with solid empirical data",
                    "ruleType": "释义改写",
                    "zh": "用事实证实",
                    "contextExample": "Field surveys substantiated her claim ⇄ backed up the hypothesis with solid empirical data."
                },
                {
                    "pairId": "para_r05_19",
                    "stem": "ambiguous",
                    "paraphrase": "open to more than one interpretation",
                    "ruleType": "释义改写",
                    "zh": "模棱两可的，含糊的",
                    "contextExample": "Inscriptions remained ambiguous ⇄ were open to more than one scholarly interpretation."
                },
                {
                    "pairId": "para_r05_20",
                    "stem": "reconcile",
                    "paraphrase": "find common ground between conflicting ideas",
                    "ruleType": "释义改写",
                    "zh": "调和，使一致",
                    "contextExample": "Physicists sought to reconcile both models ⇄ tried to find common ground between conflicting theories."
                },
                {
                    "pairId": "para_r05_21",
                    "stem": "overlook",
                    "paraphrase": "fail to take into account",
                    "ruleType": "反义否定",
                    "zh": "忽视，未注意到",
                    "contextExample": "Early models overlooked soil microbes ⇄ failed to take underground fungi into account."
                },
                {
                    "pairId": "para_r05_22",
                    "stem": "tenet",
                    "paraphrase": "core principle of a theory",
                    "ruleType": "释义改写",
                    "zh": "信条，核心原则",
                    "contextExample": "A central tenet of classical economics ⇄ a core principle underlying market theory."
                },
                {
                    "pairId": "para_r05_23",
                    "stem": "debunk",
                    "paraphrase": "expose the falseness of a myth",
                    "ruleType": "释义改写",
                    "zh": "揭穿，破除迷信",
                    "contextExample": "Controlled experiments debunked phrenology ⇄ exposed the falseness of skull-reading myths."
                },
                {
                    "pairId": "para_r05_24",
                    "stem": "proponent",
                    "paraphrase": "active supporter of a proposal",
                    "ruleType": "近义替换",
                    "zh": "支持者，倡导者",
                    "contextExample": "Proponents of tidal barrages ⇄ active supporters of estuarine power proposals."
                },
                {
                    "pairId": "para_r05_25",
                    "stem": "critic",
                    "paraphrase": "commentator who points out flaws",
                    "ruleType": "释义改写",
                    "zh": "批评者，反对者",
                    "contextExample": "Critics of standardised testing ⇄ commentators who point out flaws in exam rankings."
                },
                {
                    "pairId": "para_r05_26",
                    "stem": "perception",
                    "paraphrase": "way in which something is understood",
                    "ruleType": "释义改写",
                    "zh": "看法，认知",
                    "contextExample": "Public perception of wetlands shifted ⇄ the way marshes were understood changed markedly."
                },
                {
                    "pairId": "para_r05_27",
                    "stem": "unfounded",
                    "paraphrase": "lacking any factual basis",
                    "ruleType": "反义否定",
                    "zh": "毫无根据的",
                    "contextExample": "Fears of tunnel collapse proved unfounded ⇄ lacked any factual engineering basis."
                },
                {
                    "pairId": "para_r05_28",
                    "stem": "verify",
                    "paraphrase": "confirm the accuracy of",
                    "ruleType": "词性转换",
                    "zh": "核实，查证",
                    "contextExample": "Satellite altimetry verified sea levels ⇄ confirmed the accuracy of tide-gauge readings."
                },
                {
                    "pairId": "para_r05_29",
                    "stem": "stance",
                    "paraphrase": "attitude adopted towards an issue",
                    "ruleType": "释义改写",
                    "zh": "立场，态度",
                    "contextExample": "The academy softened its stance ⇄ modified the attitude it adopted towards vernacular speech."
                }
            ]
        },
        {
            "unitId": "para_r06",
            "category": "reading_core",
            "title": "阅读同义 06 · 时间先后、起源演变与古老现代",
            "subtitle": "历史发展线与考古科技篇章中的年代、最初、随后与当代替换",
            "pairs": [
                {
                    "pairId": "para_r06_01",
                    "stem": "precursor",
                    "paraphrase": "early forerunner that paved the way",
                    "ruleType": "近义替换",
                    "zh": "先驱，前身",
                    "contextExample": "Abacuses served as a precursor ⇄ were an early forerunner that paved the way for calculators."
                },
                {
                    "pairId": "para_r06_02",
                    "stem": "subsequent",
                    "paraphrase": "occurring at a later stage",
                    "ruleType": "释义改写",
                    "zh": "随后的，后来的",
                    "contextExample": "Subsequent excavations revealed kilns ⇄ digs occurring at a later stage uncovered pottery ovens."
                },
                {
                    "pairId": "para_r06_03",
                    "stem": "contemporary",
                    "paraphrase": "belonging to the present era or same period",
                    "ruleType": "释义改写",
                    "zh": "当代的；同时代的",
                    "contextExample": "Contemporary timber skyscrapers ⇄ tall wooden structures belonging to the present era."
                },
                {
                    "pairId": "para_r06_04",
                    "stem": "obsolete",
                    "paraphrase": "outdated and no longer in practical use",
                    "ruleType": "反义否定",
                    "zh": "淘汰的，过时的",
                    "contextExample": "Telegraph codes became obsolete ⇄ grew outdated and were no longer in practical use."
                },
                {
                    "pairId": "para_r06_05",
                    "stem": "simultaneous",
                    "paraphrase": "taking place at the exact same moment",
                    "ruleType": "释义改写",
                    "zh": "同时发生的",
                    "contextExample": "Simultaneous observations across oceans ⇄ measurements taking place at the exact same moment."
                },
                {
                    "pairId": "para_r06_06",
                    "stem": "date back to",
                    "paraphrase": "originate in an earlier historical period",
                    "ruleType": "近义替换",
                    "zh": "追溯到，起源于",
                    "contextExample": "Terraced irrigation dates back to 3000 BCE ⇄ originated in an early Bronze Age period."
                },
                {
                    "pairId": "para_r06_07",
                    "stem": "rudimentary",
                    "paraphrase": "at an early, basic stage of development",
                    "ruleType": "释义改写",
                    "zh": "初步的，简陋原始的",
                    "contextExample": "Rudimentary stone lenses ⇄ optical tools at an early, basic stage of development."
                },
                {
                    "pairId": "para_r06_08",
                    "stem": "chronological",
                    "paraphrase": "arranged in order of time",
                    "ruleType": "释义改写",
                    "zh": "按时间先后排列的",
                    "contextExample": "Galleries follow a chronological layout ⇄ display portraits arranged in order of time."
                },
                {
                    "pairId": "para_r06_09",
                    "stem": "unprecedented",
                    "paraphrase": "never witnessed or recorded before",
                    "ruleType": "反义否定",
                    "zh": "史无前例的",
                    "contextExample": "Unprecedented urban growth ⇄ city expansion never witnessed or recorded before."
                },
                {
                    "pairId": "para_r06_10",
                    "stem": "archaic",
                    "paraphrase": "belonging to remote antiquity",
                    "ruleType": "近义替换",
                    "zh": "古老的，古体的",
                    "contextExample": "Archaic legal terminology ⇄ statutory phrasing belonging to remote antiquity."
                },
                {
                    "pairId": "para_r06_11",
                    "stem": "transient",
                    "paraphrase": "lasting for only a brief duration",
                    "ruleType": "释义改写",
                    "zh": "短暂的，转瞬即逝的",
                    "contextExample": "Desert wildflower blooms are transient ⇄ last for only a brief duration after rain."
                },
                {
                    "pairId": "para_r06_12",
                    "stem": "perpetual",
                    "paraphrase": "continuing indefinitely without interruption",
                    "ruleType": "反义否定",
                    "zh": "永久的，持续不断的",
                    "contextExample": "Deep trenches lie in perpetual darkness ⇄ remain without sunlight indefinitely without interruption."
                },
                {
                    "pairId": "para_r06_13",
                    "stem": "advent",
                    "paraphrase": "initial arrival of a notable invention",
                    "ruleType": "释义改写",
                    "zh": "出现，问世",
                    "contextExample": "With the advent of refrigeration ⇄ following the initial arrival of chilled cargo holds."
                },
                {
                    "pairId": "para_r06_14",
                    "stem": "evolve",
                    "paraphrase": "develop gradually over generations",
                    "ruleType": "释义改写",
                    "zh": "演变，进化",
                    "contextExample": "Echolocation evolved independently ⇄ developed gradually over generations in bats and whales."
                },
                {
                    "pairId": "para_r06_15",
                    "stem": "prior to",
                    "paraphrase": "ahead of a particular event",
                    "ruleType": "近义替换",
                    "zh": "在……之前",
                    "contextExample": "Prior to mechanized harvesting ⇄ ahead of the introduction of steam reapers."
                },
                {
                    "pairId": "para_r06_16",
                    "stem": "aftermath",
                    "paraphrase": "period immediately following a major crisis",
                    "ruleType": "释义改写",
                    "zh": "余波，灾后时期",
                    "contextExample": "In the aftermath of the 1666 fire ⇄ during the period immediately following the blaze."
                },
                {
                    "pairId": "para_r06_17",
                    "stem": "longevity",
                    "paraphrase": "remarkably long lifespan",
                    "ruleType": "近义替换",
                    "zh": "长寿，持久性",
                    "contextExample": "Roman concrete owes its longevity ⇄ achieves a remarkably long structural lifespan."
                },
                {
                    "pairId": "para_r06_18",
                    "stem": "era",
                    "paraphrase": "distinct historical epoch",
                    "ruleType": "近义替换",
                    "zh": "时代，纪元",
                    "contextExample": "The mercantile sailing era ⇄ a distinct historical epoch of wind-powered commerce."
                },
                {
                    "pairId": "para_r06_19",
                    "stem": "pioneer",
                    "paraphrase": "be among the first to explore or develop",
                    "ruleType": "词性转换",
                    "zh": "开创，当先驱",
                    "contextExample": "Nightingale pioneered hospital statistics ⇄ was among the first to develop medical charts."
                },
                {
                    "pairId": "para_r06_20",
                    "stem": "antiquated",
                    "paraphrase": "too old-fashioned for modern needs",
                    "ruleType": "释义改写",
                    "zh": "陈旧过时的",
                    "contextExample": "Antiquated drainage networks ⇄ Victorian pipes too old-fashioned for modern storm runoff."
                },
                {
                    "pairId": "para_r06_21",
                    "stem": "imminent",
                    "paraphrase": "about to happen very soon",
                    "ruleType": "释义改写",
                    "zh": "迫在眉睫的，即将来临的",
                    "contextExample": "Seismometers signalled imminent eruption ⇄ warned that magma release was about to happen very soon."
                },
                {
                    "pairId": "para_r06_22",
                    "stem": "intermittent",
                    "paraphrase": "stopping and starting at irregular intervals",
                    "ruleType": "释义改写",
                    "zh": "间歇性的，断断续续的",
                    "contextExample": "Wind turbines produce intermittent power ⇄ generate electricity at irregular intervals."
                },
                {
                    "pairId": "para_r06_23",
                    "stem": "enduring",
                    "paraphrase": "persisting over many centuries",
                    "ruleType": "近义替换",
                    "zh": "持久的，经久不衰的",
                    "contextExample": "An enduring architectural influence ⇄ a stylistic legacy persisting over many centuries."
                },
                {
                    "pairId": "para_r06_24",
                    "stem": "inception",
                    "paraphrase": "moment when an institution first began",
                    "ruleType": "释义改写",
                    "zh": "创立，开端",
                    "contextExample": "Since the archive's inception in 1884 ⇄ from the moment when the collection first began."
                },
                {
                    "pairId": "para_r06_25",
                    "stem": "supersede",
                    "paraphrase": "replace an older method that has fallen behind",
                    "ruleType": "释义改写",
                    "zh": "取代，替代",
                    "contextExample": "Fibre optics superseded copper wire ⇄ replaced older cables that had fallen behind in speed."
                },
                {
                    "pairId": "para_r06_26",
                    "stem": "premature",
                    "paraphrase": "happening earlier than expected or appropriate",
                    "ruleType": "释义改写",
                    "zh": "过早的，草率的",
                    "contextExample": "Celebrations proved premature ⇄ happened earlier than warranted by trial results."
                },
                {
                    "pairId": "para_r06_27",
                    "stem": "legacy",
                    "paraphrase": "long-lasting impact handed down from the past",
                    "ruleType": "释义改写",
                    "zh": "遗产，深远影响",
                    "contextExample": "The canal network left a lasting legacy ⇄ created a long-lasting impact handed down from the past."
                },
                {
                    "pairId": "para_r06_28",
                    "stem": "span",
                    "paraphrase": "extend across a period of time",
                    "ruleType": "词性转换",
                    "zh": "横跨，持续",
                    "contextExample": "Her botanical diaries spanned sixty years ⇄ extended across six decades of field study."
                },
                {
                    "pairId": "para_r06_29",
                    "stem": "novel",
                    "paraphrase": "new and markedly different from anything before",
                    "ruleType": "释义改写",
                    "zh": "新颖的，前所未有的",
                    "contextExample": "A novel desalination membrane ⇄ a filtration layer markedly different from anything before."
                }
            ]
        },
        {
            "unitId": "para_r07",
            "category": "reading_core",
            "title": "阅读同义 07 · 数量规模、占比充足与微不足道",
            "subtitle": "精准区分大量、占主导、稀缺不足与可忽略不计的程度词",
            "pairs": [
                {
                    "pairId": "para_r07_01",
                    "stem": "negligible",
                    "paraphrase": "too tiny to be worth considering",
                    "ruleType": "释义改写",
                    "zh": "微不足道的，可忽略的",
                    "contextExample": "Heat loss through triple glazing was negligible ⇄ proved too tiny to be worth considering."
                },
                {
                    "pairId": "para_r07_02",
                    "stem": "abundant",
                    "paraphrase": "present in generous quantities",
                    "ruleType": "释义改写",
                    "zh": "丰富的，充裕的",
                    "contextExample": "Kelp forests remained abundant ⇄ grew in generous quantities along cold upwellings."
                },
                {
                    "pairId": "para_r07_03",
                    "stem": "marginal",
                    "paraphrase": "very slight in size or significance",
                    "ruleType": "近义替换",
                    "zh": "微小的，边缘的",
                    "contextExample": "Yield gains proved only marginal ⇄ remained very slight in practical agricultural significance."
                },
                {
                    "pairId": "para_r07_04",
                    "stem": "constitute",
                    "paraphrase": "make up a specific share of",
                    "ruleType": "近义替换",
                    "zh": "构成，占（比例）",
                    "contextExample": "Peat bogs constitute ten per cent ⇄ make up a tenth of the island's land area."
                },
                {
                    "pairId": "para_r07_05",
                    "stem": "plethora",
                    "paraphrase": "overwhelming excess or wide array",
                    "ruleType": "近义替换",
                    "zh": "过多，大量",
                    "contextExample": "A plethora of conflicting apps ⇄ an overwhelming array of competing software tools."
                },
                {
                    "pairId": "para_r07_06",
                    "stem": "dearth",
                    "paraphrase": "acute lack of supply",
                    "ruleType": "近义替换",
                    "zh": "匮乏，严重不足",
                    "contextExample": "A dearth of written records ⇄ an acute lack of surviving archival documents."
                },
                {
                    "pairId": "para_r07_07",
                    "stem": "substantial",
                    "paraphrase": "considerable in scale or amount",
                    "ruleType": "近义替换",
                    "zh": "大量的，可观的",
                    "contextExample": "Substantial investment in rail ⇄ funding considerable in scale across regional lines."
                },
                {
                    "pairId": "para_r07_08",
                    "stem": "fraction",
                    "paraphrase": "only a small proportion of the total",
                    "ruleType": "释义改写",
                    "zh": "极小一部分",
                    "contextExample": "At a fraction of the original cost ⇄ requiring only a small proportion of earlier budgets."
                },
                {
                    "pairId": "para_r07_09",
                    "stem": "myriad",
                    "paraphrase": "countless diverse varieties",
                    "ruleType": "近义替换",
                    "zh": "无数种，大量的",
                    "contextExample": "Myriad beetle species inhabit canopy bark ⇄ countless diverse varieties live in treetops."
                },
                {
                    "pairId": "para_r07_10",
                    "stem": "disproportionate",
                    "paraphrase": "out of balance with its true share",
                    "ruleType": "释义改写",
                    "zh": "不成比例的",
                    "contextExample": "Cities consume a disproportionate share ⇄ use energy out of balance with their land area."
                },
                {
                    "pairId": "para_r07_11",
                    "stem": "modest",
                    "paraphrase": "relatively limited rather than large",
                    "ruleType": "反义否定",
                    "zh": "适度的，不太大的",
                    "contextExample": "Initial enrolment remained modest ⇄ was relatively limited rather than large in year one."
                },
                {
                    "pairId": "para_r07_12",
                    "stem": "ample",
                    "paraphrase": "more than enough to meet demand",
                    "ruleType": "释义改写",
                    "zh": "充足的，绰绰有余的",
                    "contextExample": "Ample storage capacity in reservoirs ⇄ water volume more than enough to meet dry-season demand."
                },
                {
                    "pairId": "para_r07_13",
                    "stem": "meagre",
                    "paraphrase": "woefully insufficient in amount",
                    "ruleType": "近义替换",
                    "zh": "贫乏的，少得可怜的",
                    "contextExample": "Explorers survived on meagre rations ⇄ subsisted on food woefully insufficient in amount."
                },
                {
                    "pairId": "para_r07_14",
                    "stem": "lion's share",
                    "paraphrase": "vast majority of the total",
                    "ruleType": "近义替换",
                    "zh": "最大份额，绝大多数",
                    "contextExample": "Transport claimed the lion's share ⇄ absorbed the vast majority of municipal funding."
                },
                {
                    "pairId": "para_r07_15",
                    "stem": "infinitesimal",
                    "paraphrase": "microscopically small",
                    "ruleType": "近义替换",
                    "zh": "极微小的",
                    "contextExample": "Infinitesimal traces of iridium ⇄ microscopically small metallic particles in clay layers."
                },
                {
                    "pairId": "para_r07_16",
                    "stem": "immense",
                    "paraphrase": "extraordinarily vast in scale",
                    "ruleType": "近义替换",
                    "zh": "巨大的，浩瀚的",
                    "contextExample": "Immense subterranean salt caverns ⇄ underground chambers extraordinarily vast in scale."
                },
                {
                    "pairId": "para_r07_17",
                    "stem": "scarce",
                    "paraphrase": "hard to obtain due to short supply",
                    "ruleType": "释义改写",
                    "zh": "稀缺的，罕见的",
                    "contextExample": "Seasoned oak timber grew scarce ⇄ became hard to obtain due to woodland clearance."
                },
                {
                    "pairId": "para_r07_18",
                    "stem": "bulk",
                    "paraphrase": "largest portion by volume",
                    "ruleType": "近义替换",
                    "zh": "主体，绝大部分",
                    "contextExample": "The bulk of Antarctic freshwater ⇄ the largest portion by volume locked in ice sheets."
                },
                {
                    "pairId": "para_r07_19",
                    "stem": "trivial",
                    "paraphrase": "of little practical value",
                    "ruleType": "近义替换",
                    "zh": "琐碎的，微不足道的",
                    "contextExample": "Dismissed as a trivial detail ⇄ treated as a minor point of little practical value."
                },
                {
                    "pairId": "para_r07_20",
                    "stem": "copious",
                    "paraphrase": "produced in large volumes",
                    "ruleType": "释义改写",
                    "zh": "大量的，丰富的",
                    "contextExample": "Darwin kept copious field notes ⇄ notebooks produced in large volumes aboard the Beagle."
                },
                {
                    "pairId": "para_r07_21",
                    "stem": "handful",
                    "paraphrase": "only a very small number",
                    "ruleType": "释义改写",
                    "zh": "少数几个，寥寥无几",
                    "contextExample": "Only a handful of manuscripts survived ⇄ just a very small number of texts escaped fire."
                },
                {
                    "pairId": "para_r07_22",
                    "stem": "surplus",
                    "paraphrase": "amount left over beyond what is needed",
                    "ruleType": "释义改写",
                    "zh": "过剩，盈余",
                    "contextExample": "Grain surpluses enabled town trade ⇄ harvests left over beyond subsistence fed artisans."
                },
                {
                    "pairId": "para_r07_23",
                    "stem": "deficit",
                    "paraphrase": "shortfall between supply and demand",
                    "ruleType": "近义替换",
                    "zh": "赤字，缺口",
                    "contextExample": "An acute housing deficit ⇄ a growing shortfall between new homes and urban demand."
                },
                {
                    "pairId": "para_r07_24",
                    "stem": "minutiae",
                    "paraphrase": "minor precise details",
                    "ruleType": "近义替换",
                    "zh": "细枝末节，琐事",
                    "contextExample": "Recording the minutiae of guild rules ⇄ documenting every minor precise detail of workshop law."
                },
                {
                    "pairId": "para_r07_25",
                    "stem": "prolific",
                    "paraphrase": "producing an unusually high output",
                    "ruleType": "释义改写",
                    "zh": "多产的，高产的",
                    "contextExample": "A prolific nineteenth-century inventor ⇄ an engineer producing an unusually high patent output."
                },
                {
                    "pairId": "para_r07_26",
                    "stem": "sparse",
                    "paraphrase": "thinly scattered across a wide area",
                    "ruleType": "释义改写",
                    "zh": "稀疏的，稀少的",
                    "contextExample": "Sparse steppe vegetation ⇄ tough grasses thinly scattered across a wide semi-arid plain."
                },
                {
                    "pairId": "para_r07_27",
                    "stem": "exhaustive",
                    "paraphrase": "covering almost every possible item",
                    "ruleType": "释义改写",
                    "zh": "详尽无遗的，彻底的",
                    "contextExample": "An exhaustive botanical catalogue ⇄ a survey covering almost every possible regional plant."
                },
                {
                    "pairId": "para_r07_28",
                    "stem": "nominal",
                    "paraphrase": "token and minimal in real amount",
                    "ruleType": "近义替换",
                    "zh": "象征性的，微不足道的",
                    "contextExample": "Museums charged a nominal entrance fee ⇄ asked only a token, minimal sum at the door."
                },
                {
                    "pairId": "para_r07_29",
                    "stem": "multitude",
                    "paraphrase": "large gathering of individuals or items",
                    "ruleType": "释义改写",
                    "zh": "众多，大量",
                    "contextExample": "A multitude of micro-organisms ⇄ a large gathering of bacterial species in topsoil."
                }
            ]
        },
        {
            "unitId": "para_r08",
            "category": "reading_core",
            "title": "阅读同义 08 · 上下义学科概括与反义双重否定",
            "subtitle": "剑桥高阶难题必考的具体到抽象上下义归纳及双重否定等值改写",
            "pairs": [
                {
                    "pairId": "para_r08_01",
                    "stem": "flora and fauna",
                    "paraphrase": "plant and animal species",
                    "ruleType": "上下义归纳",
                    "zh": "动植物群",
                    "contextExample": "Indigenous island flora and fauna ⇄ native plant and animal species isolated for millennia."
                },
                {
                    "pairId": "para_r08_02",
                    "stem": "citrus, berries and orchard crops",
                    "paraphrase": "cultivated fruit varieties",
                    "ruleType": "上下义归纳",
                    "zh": "人工栽培水果品类",
                    "contextExample": "Citrus, berries and orchard crops ⇄ cultivated fruit varieties reliant on bee pollination."
                },
                {
                    "pairId": "para_r08_03",
                    "stem": "droughts, blizzards and heatwaves",
                    "paraphrase": "extreme weather events",
                    "ruleType": "上下义归纳",
                    "zh": "极端天气事件",
                    "contextExample": "Prolonged droughts, blizzards and heatwaves ⇄ extreme weather events disrupting power grids."
                },
                {
                    "pairId": "para_r08_04",
                    "stem": "cholera, malaria and typhus",
                    "paraphrase": "infectious diseases",
                    "ruleType": "上下义归纳",
                    "zh": "传染性疾病",
                    "contextExample": "Outbreaks of cholera, malaria and typhus ⇄ infectious diseases linked to poor sanitation."
                },
                {
                    "pairId": "para_r08_05",
                    "stem": "pottery shards, bronze tools and coins",
                    "paraphrase": "archaeological artefacts",
                    "ruleType": "上下义归纳",
                    "zh": "考古出土文物",
                    "contextExample": "Pottery shards, bronze tools and coins ⇄ archaeological artefacts catalogued by trench depth."
                },
                {
                    "pairId": "para_r08_06",
                    "stem": "newspapers, radio and television",
                    "paraphrase": "conventional mass media",
                    "ruleType": "上下义归纳",
                    "zh": "传统大众媒体",
                    "contextExample": "Newspapers, radio and television ⇄ conventional mass media losing ad revenue to online platforms."
                },
                {
                    "pairId": "para_r08_07",
                    "stem": "coal, crude oil and natural gas",
                    "paraphrase": "fossil fuels",
                    "ruleType": "上下义归纳",
                    "zh": "化石燃料",
                    "contextExample": "Burning coal, crude oil and natural gas ⇄ reliance on carbon-intensive fossil fuels."
                },
                {
                    "pairId": "para_r08_08",
                    "stem": "commuters, tourists and freight hauliers",
                    "paraphrase": "road network users",
                    "ruleType": "上下义归纳",
                    "zh": "道路交通使用者",
                    "contextExample": "Commuters, tourists and freight hauliers ⇄ diverse road network users sharing ring motorways."
                },
                {
                    "pairId": "para_r08_09",
                    "stem": "wheat, barley and maize",
                    "paraphrase": "staple cereal grains",
                    "ruleType": "上下义归纳",
                    "zh": "主食谷物作物",
                    "contextExample": "Domestication of wheat, barley and maize ⇄ selective breeding of staple cereal grains."
                },
                {
                    "pairId": "para_r08_10",
                    "stem": "salmon, cod and herring",
                    "paraphrase": "commercial marine fish stocks",
                    "ruleType": "上下义归纳",
                    "zh": "商业海洋鱼类种群",
                    "contextExample": "Quotas on salmon, cod and herring ⇄ catch limits protecting commercial marine fish stocks."
                },
                {
                    "pairId": "para_r08_11",
                    "stem": "copper, tin and iron ore",
                    "paraphrase": "raw mineral resources",
                    "ruleType": "上下义归纳",
                    "zh": "原生矿产资源",
                    "contextExample": "Smelting copper, tin and iron ore ⇄ processing raw mineral resources near mountain streams."
                },
                {
                    "pairId": "para_r08_12",
                    "stem": "infants, toddlers and adolescents",
                    "paraphrase": "younger age groups",
                    "ruleType": "上下义归纳",
                    "zh": "青少年及低龄群体",
                    "contextExample": "Sleep patterns in infants, toddlers and adolescents ⇄ circadian shifts across younger age groups."
                },
                {
                    "pairId": "para_r08_13",
                    "stem": "glaciers, ice caps and permafrost",
                    "paraphrase": "frozen water reserves",
                    "ruleType": "上下义归纳",
                    "zh": "固态冰川冻土储水",
                    "contextExample": "Thawing glaciers, ice caps and permafrost ⇄ shrinking frozen water reserves at high latitudes."
                },
                {
                    "pairId": "para_r08_14",
                    "stem": "surgeons, pharmacists and nurses",
                    "paraphrase": "healthcare practitioners",
                    "ruleType": "上下义归纳",
                    "zh": "医疗卫生从业人员",
                    "contextExample": "Training surgeons, pharmacists and nurses ⇄ certifying frontline healthcare practitioners."
                },
                {
                    "pairId": "para_r08_15",
                    "stem": "not uncommon",
                    "paraphrase": "fairly frequent",
                    "ruleType": "反义否定",
                    "zh": "并不罕见（相当常见）",
                    "contextExample": "Crop failure was not uncommon ⇄ harvest shortfalls remained fairly frequent in upland valleys."
                },
                {
                    "pairId": "para_r08_16",
                    "stem": "hardly negligible",
                    "paraphrase": "statistically significant",
                    "ruleType": "反义否定",
                    "zh": "绝非微不足道（相当显著）",
                    "contextExample": "Methane seepage proved hardly negligible ⇄ represented a statistically significant emission source."
                },
                {
                    "pairId": "para_r08_17",
                    "stem": "far from unanimous",
                    "paraphrase": "still divided in opinion",
                    "ruleType": "反义否定",
                    "zh": "远未达成一致（意见分歧）",
                    "contextExample": "Committee members were far from unanimous ⇄ panellists remained divided in opinion."
                },
                {
                    "pairId": "para_r08_18",
                    "stem": "cannot be ruled out",
                    "paraphrase": "remains a plausible possibility",
                    "ruleType": "反义否定",
                    "zh": "不能排除（仍有可能）",
                    "contextExample": "Volcanic triggering cannot be ruled out ⇄ geothermal activity remains a plausible possibility."
                },
                {
                    "pairId": "para_r08_19",
                    "stem": "not without drawbacks",
                    "paraphrase": "accompanied by certain limitations",
                    "ruleType": "反义否定",
                    "zh": "并非没有缺点（伴随局限性）",
                    "contextExample": "Desalination is not without drawbacks ⇄ brine disposal is accompanied by certain limitations."
                },
                {
                    "pairId": "para_r08_20",
                    "stem": "seldom disputed",
                    "paraphrase": "widely accepted as accurate",
                    "ruleType": "反义否定",
                    "zh": "鲜有争议（广泛公认）",
                    "contextExample": "Pasteur's germ findings are seldom disputed ⇄ are now widely accepted as accurate."
                },
                {
                    "pairId": "para_r08_21",
                    "stem": "no longer exclusive to elites",
                    "paraphrase": "accessible to ordinary citizens",
                    "ruleType": "反义否定",
                    "zh": "不再由权贵独享（平民可及）",
                    "contextExample": "Rail travel was no longer exclusive to elites ⇄ became accessible to ordinary working citizens."
                },
                {
                    "pairId": "para_r08_22",
                    "stem": "barely distinguishable from",
                    "paraphrase": "almost identical in appearance to",
                    "ruleType": "反义否定",
                    "zh": "几乎无法区分（外观极度相似）",
                    "contextExample": "Synthetic gems are barely distinguishable from natural stones ⇄ look almost identical in appearance."
                },
                {
                    "pairId": "para_r08_23",
                    "stem": "fail to comply with",
                    "paraphrase": "breach the established regulations",
                    "ruleType": "反义否定",
                    "zh": "未能遵守（违反规定）",
                    "contextExample": "Factories that failed to comply with limits ⇄ plants that breached the established emission rules."
                },
                {
                    "pairId": "para_r08_24",
                    "stem": "devoid of vegetation",
                    "paraphrase": "completely barren",
                    "ruleType": "反义否定",
                    "zh": "毫无植被（寸草不生）",
                    "contextExample": "Slopes devoid of vegetation ⇄ lava plains left completely barren for decades."
                },
                {
                    "pairId": "para_r08_25",
                    "stem": "by no means irreversible",
                    "paraphrase": "capable of being restored",
                    "ruleType": "反义否定",
                    "zh": "绝非不可逆转（仍可修复）",
                    "contextExample": "River pollution proved by no means irreversible ⇄ estuaries remained capable of being restored."
                },
                {
                    "pairId": "para_r08_26",
                    "stem": "little short of revolutionary",
                    "paraphrase": "truly transformative",
                    "ruleType": "反义否定",
                    "zh": "不亚于一场革命（真正具有变革性）",
                    "contextExample": "Transistor miniaturisation was little short of revolutionary ⇄ proved truly transformative."
                },
                {
                    "pairId": "para_r08_27",
                    "stem": "immune to external pressure",
                    "paraphrase": "unaffected by outside forces",
                    "ruleType": "反义否定",
                    "zh": "不受外部压力影响",
                    "contextExample": "No judicial body is immune to external pressure ⇄ rarely remains wholly unaffected by outside forces."
                },
                {
                    "pairId": "para_r08_28",
                    "stem": "unlikely to endure",
                    "paraphrase": "expected to be short-lived",
                    "ruleType": "反义否定",
                    "zh": "难以持久（预计昙花一现）",
                    "contextExample": "Speculative bubbles are unlikely to endure ⇄ are widely expected to be short-lived."
                },
                {
                    "pairId": "para_r08_29",
                    "stem": "free from human interference",
                    "paraphrase": "left in an untouched natural state",
                    "ruleType": "反义否定",
                    "zh": "免受人类干预（保持原生态）",
                    "contextExample": "Core sanctuaries free from human interference ⇄ reserves left in an untouched natural state."
                }
            ]
        },
        {
            "unitId": "para_l01",
            "category": "listening_core",
            "title": "听力同义 01 · 费用免费、折扣预算与预订押金",
            "subtitle": "Part 1/2 租房旅游购票必考的价格、免单、退改与提前预订替换",
            "pairs": [
                {
                    "pairId": "para_l01_01",
                    "stem": "free of charge",
                    "paraphrase": "complimentary / at no extra cost",
                    "ruleType": "近义替换",
                    "zh": "免费，不另收费",
                    "contextExample": "Audio guides are free of charge ⇄ complimentary headsets are provided at no extra cost."
                },
                {
                    "pairId": "para_l01_02",
                    "stem": "book in advance",
                    "paraphrase": "make a prior reservation",
                    "ruleType": "词性转换",
                    "zh": "提前预订",
                    "contextExample": "Visitors must book in advance ⇄ you need to make a prior reservation online."
                },
                {
                    "pairId": "para_l01_03",
                    "stem": "non-refundable deposit",
                    "paraphrase": "upfront payment you cannot get back",
                    "ruleType": "释义改写",
                    "zh": "不可退还的押金/定金",
                    "contextExample": "A twenty-pound non-refundable deposit ⇄ an upfront sum you cannot get back if you cancel."
                },
                {
                    "pairId": "para_l01_04",
                    "stem": "concession rate",
                    "paraphrase": "discounted price for students or seniors",
                    "ruleType": "释义改写",
                    "zh": "优惠票价（学生/老人/儿童）",
                    "contextExample": "Concession rates apply on weekdays ⇄ discounted prices are offered to students and pensioners."
                },
                {
                    "pairId": "para_l01_05",
                    "stem": "within budget",
                    "paraphrase": "affordable without overspending",
                    "ruleType": "反义否定",
                    "zh": "在预算范围内",
                    "contextExample": "Keep venue hire within budget ⇄ choose a hall affordable without overspending our grant."
                },
                {
                    "pairId": "para_l01_06",
                    "stem": "included in the fee",
                    "paraphrase": "covered by the standard ticket price",
                    "ruleType": "近义替换",
                    "zh": "包含在费用内",
                    "contextExample": "Safety helmets are included in the fee ⇄ all gear is covered by the standard ticket price."
                },
                {
                    "pairId": "para_l01_07",
                    "stem": "surcharge",
                    "paraphrase": "additional fee on top of the base rate",
                    "ruleType": "释义改写",
                    "zh": "附加费，额外收费",
                    "contextExample": "Late check-out incurs a surcharge ⇄ carries an additional fee on top of the room rate."
                },
                {
                    "pairId": "para_l01_08",
                    "stem": "half price",
                    "paraphrase": "fifty per cent off the normal fare",
                    "ruleType": "释义改写",
                    "zh": "半价，五折",
                    "contextExample": "Children travel half price ⇄ under-twelves get fifty per cent off the normal rail fare."
                },
                {
                    "pairId": "para_l01_09",
                    "stem": "waive the registration fee",
                    "paraphrase": "drop the sign-up charge",
                    "ruleType": "近义替换",
                    "zh": "免除注册费/报名费",
                    "contextExample": "The gym waived the registration fee ⇄ dropped the initial sign-up charge this month."
                },
                {
                    "pairId": "para_l01_10",
                    "stem": "out of pocket",
                    "paraphrase": "paid using your own personal funds",
                    "ruleType": "释义改写",
                    "zh": "自掏腰包垫付",
                    "contextExample": "Volunteers should not be out of pocket ⇄ travel expenses paid from personal funds are reimbursed."
                },
                {
                    "pairId": "para_l01_11",
                    "stem": "full refund",
                    "paraphrase": "all your money returned",
                    "ruleType": "释义改写",
                    "zh": "全额退款",
                    "contextExample": "Entitled to a full refund ⇄ you will have all your ticket money returned within five days."
                },
                {
                    "pairId": "para_l01_12",
                    "stem": "peak-season tariff",
                    "paraphrase": "higher rate charged during busy months",
                    "ruleType": "释义改写",
                    "zh": "旺季高价收费标准",
                    "contextExample": "Peak-season tariffs start in July ⇄ higher cottage rates are charged during busy summer months."
                },
                {
                    "pairId": "para_l01_13",
                    "stem": "group discount",
                    "paraphrase": "reduced rate for bookings of ten or more",
                    "ruleType": "释义改写",
                    "zh": "团体折扣",
                    "contextExample": "Eligible for a group discount ⇄ parties of ten or more qualify for a reduced admission rate."
                },
                {
                    "pairId": "para_l01_14",
                    "stem": "utility bills",
                    "paraphrase": "monthly charges for gas, water and electricity",
                    "ruleType": "上下义归纳",
                    "zh": "水电煤气等生活杂费",
                    "contextExample": "Rent excludes utility bills ⇄ tenants pay monthly charges for gas, water and electricity separately."
                },
                {
                    "pairId": "para_l01_15",
                    "stem": "exorbitant",
                    "paraphrase": "steeply overpriced",
                    "ruleType": "近义替换",
                    "zh": "要价过高的，天价的",
                    "contextExample": "Airport parking proved exorbitant ⇄ terminal garages were steeply overpriced for long trips."
                },
                {
                    "pairId": "para_l01_16",
                    "stem": "pay in instalments",
                    "paraphrase": "spread the cost over several monthly payments",
                    "ruleType": "释义改写",
                    "zh": "分期付款",
                    "contextExample": "Tuition can be paid in instalments ⇄ students may spread the cost over three monthly payments."
                },
                {
                    "pairId": "para_l01_17",
                    "stem": "cash only",
                    "paraphrase": "cards and digital payments are not accepted",
                    "ruleType": "反义否定",
                    "zh": "仅收现金",
                    "contextExample": "The farm stall is cash only ⇄ credit cards and mobile payments are not accepted there."
                },
                {
                    "pairId": "para_l01_18",
                    "stem": "voucher",
                    "paraphrase": "gift coupon redeemable at the counter",
                    "ruleType": "释义改写",
                    "zh": "代金券，抵用券",
                    "contextExample": "Each entrant receives a bookshop voucher ⇄ gets a ten-pound coupon redeemable at the counter."
                },
                {
                    "pairId": "para_l01_19",
                    "stem": "subsidised",
                    "paraphrase": "partly funded by the council or college",
                    "ruleType": "释义改写",
                    "zh": "有补贴的，受资助的",
                    "contextExample": "Subsidised campus childcare ⇄ nursery places partly funded by the university union."
                },
                {
                    "pairId": "para_l01_20",
                    "stem": "breakage deposit",
                    "paraphrase": "security sum held against accidental damage",
                    "ruleType": "释义改写",
                    "zh": "损坏押金",
                    "contextExample": "A fifty-pound breakage deposit ⇄ a refundable security sum held against accidental damage."
                },
                {
                    "pairId": "para_l01_21",
                    "stem": "annual subscription",
                    "paraphrase": "yearly membership payment",
                    "ruleType": "近义替换",
                    "zh": "年费，年度订阅费",
                    "contextExample": "Renew your annual subscription ⇄ settle the yearly membership payment before October."
                },
                {
                    "pairId": "para_l01_22",
                    "stem": "bargain",
                    "paraphrase": "remarkably good value for money",
                    "ruleType": "释义改写",
                    "zh": "划算的买卖，便宜货",
                    "contextExample": "The off-peak pass is a real bargain ⇄ offers remarkably good value for money."
                },
                {
                    "pairId": "para_l01_23",
                    "stem": "quote",
                    "paraphrase": "estimated cost given before work begins",
                    "ruleType": "释义改写",
                    "zh": "报价单，估价",
                    "contextExample": "Ask three plumbers for a written quote ⇄ compare estimated costs given before repairs begin."
                },
                {
                    "pairId": "para_l01_24",
                    "stem": "overdrawn",
                    "paraphrase": "having spent more than is in the bank account",
                    "ruleType": "释义改写",
                    "zh": "账户透支",
                    "contextExample": "Avoid going overdrawn ⇄ check your balance so you never spend more than is in the account."
                },
                {
                    "pairId": "para_l01_25",
                    "stem": "suggested donation",
                    "paraphrase": "voluntary contribution rather than a fixed ticket",
                    "ruleType": "反义否定",
                    "zh": "建议随喜捐赠（无固定票价）",
                    "contextExample": "Entry is by suggested donation ⇄ visitors make a voluntary contribution rather than buying a ticket."
                },
                {
                    "pairId": "para_l01_26",
                    "stem": "early-bird rate",
                    "paraphrase": "lower price for signing up ahead of the deadline",
                    "ruleType": "释义改写",
                    "zh": "早鸟优惠价",
                    "contextExample": "Qualify for the early-bird rate ⇄ pay a lower conference price by signing up before May."
                }
            ]
        },
        {
            "unitId": "para_l02",
            "category": "listening_core",
            "title": "听力同义 02 · 时间推迟、取消改期与频率周期",
            "subtitle": "识破音频中先说原定时间再用 put back / fortnightly 改口的时间陷阱",
            "pairs": [
                {
                    "pairId": "para_l02_01",
                    "stem": "fortnightly",
                    "paraphrase": "every two weeks",
                    "ruleType": "释义改写",
                    "zh": "每两周一次",
                    "contextExample": "Garden waste is collected fortnightly ⇄ green bins are emptied every two weeks."
                },
                {
                    "pairId": "para_l02_02",
                    "stem": "postpone",
                    "paraphrase": "put back to a later date",
                    "ruleType": "近义替换",
                    "zh": "推迟，延后",
                    "contextExample": "Organisers postponed the choir rehearsal ⇄ put Thursday's session back to next week."
                },
                {
                    "pairId": "para_l02_03",
                    "stem": "call off",
                    "paraphrase": "cancel altogether",
                    "ruleType": "近义替换",
                    "zh": "取消",
                    "contextExample": "High winds forced them to call off sailing ⇄ the regatta had to be cancelled altogether."
                },
                {
                    "pairId": "para_l02_04",
                    "stem": "bring forward",
                    "paraphrase": "reschedule to an earlier time slot",
                    "ruleType": "释义改写",
                    "zh": "把（时间）提前",
                    "contextExample": "The seminar was brought forward ⇄ was rescheduled from Friday afternoon to Wednesday morning."
                },
                {
                    "pairId": "para_l02_05",
                    "stem": "quarterly",
                    "paraphrase": "once every three months",
                    "ruleType": "释义改写",
                    "zh": "每季度一次",
                    "contextExample": "Water meters are read quarterly ⇄ statements arrive once every three months."
                },
                {
                    "pairId": "para_l02_06",
                    "stem": "biannual",
                    "paraphrase": "held twice a year",
                    "ruleType": "释义改写",
                    "zh": "一年两次的",
                    "contextExample": "A biannual dental check-up ⇄ routine inspection appointments held twice a year."
                },
                {
                    "pairId": "para_l02_07",
                    "stem": "biennial",
                    "paraphrase": "taking place every other year",
                    "ruleType": "释义改写",
                    "zh": "每两年一次的",
                    "contextExample": "The biennial sculpture festival ⇄ an outdoor arts exhibition taking place every other year."
                },
                {
                    "pairId": "para_l02_08",
                    "stem": "punctual",
                    "paraphrase": "starting strictly on schedule",
                    "ruleType": "近义替换",
                    "zh": "准时的，守时的",
                    "contextExample": "Coaches depart punctually at eight ⇄ leave the forecourt strictly on schedule."
                },
                {
                    "pairId": "para_l02_09",
                    "stem": "behind schedule",
                    "paraphrase": "running later than planned",
                    "ruleType": "近义替换",
                    "zh": "晚点，进度落后",
                    "contextExample": "Roof repairs fell behind schedule ⇄ scaffolding work was running three weeks later than planned."
                },
                {
                    "pairId": "para_l02_10",
                    "stem": "round the clock",
                    "paraphrase": "open twenty-four hours a day",
                    "ruleType": "释义改写",
                    "zh": "全天候，二十四小时不间断",
                    "contextExample": "The study hub operates round the clock ⇄ remains open twenty-four hours a day during exams."
                },
                {
                    "pairId": "para_l02_11",
                    "stem": "provisional date",
                    "paraphrase": "temporary schedule subject to confirmation",
                    "ruleType": "释义改写",
                    "zh": "暂定日期（待确认）",
                    "contextExample": "Pencil in a provisional date ⇄ set a temporary date subject to speaker confirmation."
                },
                {
                    "pairId": "para_l02_12",
                    "stem": "overdue",
                    "paraphrase": "past the official return deadline",
                    "ruleType": "释义改写",
                    "zh": "逾期未还的，延误的",
                    "contextExample": "Fines apply to overdue journals ⇄ charges accrue once books pass the official return deadline."
                },
                {
                    "pairId": "para_l02_13",
                    "stem": "at short notice",
                    "paraphrase": "with very little advance warning",
                    "ruleType": "反义否定",
                    "zh": "临时通知，仓促之间",
                    "contextExample": "Arrange cover at short notice ⇄ find a replacement tutor with very little advance warning."
                },
                {
                    "pairId": "para_l02_14",
                    "stem": "weekday mornings",
                    "paraphrase": "Monday to Friday before noon",
                    "ruleType": "上下义归纳",
                    "zh": "工作日上午",
                    "contextExample": "Lap swimming runs on weekday mornings ⇄ lanes are reserved Monday to Friday before noon."
                },
                {
                    "pairId": "para_l02_15",
                    "stem": "bank holiday",
                    "paraphrase": "official public day off",
                    "ruleType": "近义替换",
                    "zh": "法定公共假日",
                    "contextExample": "Closed on bank holidays ⇄ clinics shut on every official public day off."
                },
                {
                    "pairId": "para_l02_16",
                    "stem": "valid for twelve months",
                    "paraphrase": "expires after one full year",
                    "ruleType": "释义改写",
                    "zh": "有效期一年",
                    "contextExample": "Permits remain valid for twelve months ⇄ your parking pass expires after one full year."
                },
                {
                    "pairId": "para_l02_17",
                    "stem": "drop-in session",
                    "paraphrase": "no fixed appointment time required",
                    "ruleType": "反义否定",
                    "zh": "免预约随到随询时段",
                    "contextExample": "Wednesday is a drop-in session ⇄ students may attend with no fixed appointment time required."
                },
                {
                    "pairId": "para_l02_18",
                    "stem": "rush hour",
                    "paraphrase": "peak commuting period",
                    "ruleType": "近义替换",
                    "zh": "上下班交通高峰期",
                    "contextExample": "Avoid travelling during rush hour ⇄ cycle paths get crowded in the peak commuting period."
                },
                {
                    "pairId": "para_l02_19",
                    "stem": "interval",
                    "paraphrase": "short break halfway through a performance",
                    "ruleType": "释义改写",
                    "zh": "幕间休息",
                    "contextExample": "Refreshments are served during the interval ⇄ drinks await in the short break halfway through."
                },
                {
                    "pairId": "para_l02_20",
                    "stem": "adjourn",
                    "paraphrase": "pause the meeting and resume later",
                    "ruleType": "释义改写",
                    "zh": "休会，暂停后继续",
                    "contextExample": "The chair adjourned the hearing ⇄ paused the committee meeting to resume after lunch."
                },
                {
                    "pairId": "para_l02_21",
                    "stem": "on a daily basis",
                    "paraphrase": "every single day",
                    "ruleType": "词性转换",
                    "zh": "每天，日常地",
                    "contextExample": "Filters are checked on a daily basis ⇄ technicians inspect water pumps every single day."
                },
                {
                    "pairId": "para_l02_22",
                    "stem": "seasonal opening",
                    "paraphrase": "closed during the winter months",
                    "ruleType": "反义否定",
                    "zh": "季节性开放（冬季闭馆）",
                    "contextExample": "The lighthouse has seasonal opening ⇄ welcomes visitors from April to October and closes in winter."
                },
                {
                    "pairId": "para_l02_23",
                    "stem": "duration",
                    "paraphrase": "total length of time it lasts",
                    "ruleType": "释义改写",
                    "zh": "持续时长",
                    "contextExample": "A workshop of two hours' duration ⇄ the pottery class has a total length of two hours."
                },
                {
                    "pairId": "para_l02_24",
                    "stem": "deadline extension",
                    "paraphrase": "extra days granted to submit work",
                    "ruleType": "释义改写",
                    "zh": "截止日期顺延/宽限期",
                    "contextExample": "Apply for a deadline extension ⇄ request seven extra days to submit your dissertation."
                },
                {
                    "pairId": "para_l02_25",
                    "stem": "prior engagement",
                    "paraphrase": "existing commitment arranged earlier",
                    "ruleType": "近义替换",
                    "zh": "事先约好的安排",
                    "contextExample": "Unable to attend due to a prior engagement ⇄ tied up with an existing commitment arranged earlier."
                },
                {
                    "pairId": "para_l02_26",
                    "stem": "phased in",
                    "paraphrase": "introduced step by step over several months",
                    "ruleType": "释义改写",
                    "zh": "分阶段逐步推行",
                    "contextExample": "Smart ticketing will be phased in ⇄ new gates are being introduced step by step over six months."
                }
            ]
        },
        {
            "unitId": "para_l03",
            "category": "listening_core",
            "title": "听力同义 03 · 方位邻近、扩建改造与设施容量",
            "subtitle": "地图题与场馆导览高频的位置毗邻、翻新改建与满员限流表达",
            "pairs": [
                {
                    "pairId": "para_l03_01",
                    "stem": "adjacent to",
                    "paraphrase": "right next to",
                    "ruleType": "近义替换",
                    "zh": "紧挨着，毗邻",
                    "contextExample": "The cycle shelter is adjacent to reception ⇄ stands right next to the main entrance."
                },
                {
                    "pairId": "para_l03_02",
                    "stem": "at full capacity",
                    "paraphrase": "completely booked up",
                    "ruleType": "近义替换",
                    "zh": "满员，满负荷",
                    "contextExample": "Saturday's pottery class is at full capacity ⇄ all sixteen places are completely booked up."
                },
                {
                    "pairId": "para_l03_03",
                    "stem": "renovate",
                    "paraphrase": "refurbish and modernise",
                    "ruleType": "近义替换",
                    "zh": "翻新，装修改造",
                    "contextExample": "The old granary was renovated ⇄ builders refurbished and modernised the brick warehouse."
                },
                {
                    "pairId": "para_l03_04",
                    "stem": "within walking distance",
                    "paraphrase": "only a short stroll away",
                    "ruleType": "近义替换",
                    "zh": "步行可达，很近",
                    "contextExample": "Shops lie within walking distance ⇄ the supermarket is only a five-minute stroll away."
                },
                {
                    "pairId": "para_l03_05",
                    "stem": "opposite",
                    "paraphrase": "directly across the road from",
                    "ruleType": "释义改写",
                    "zh": "在……正对面",
                    "contextExample": "Wait opposite the pharmacy ⇄ stand directly across the road from the chemist's."
                },
                {
                    "pairId": "para_l03_06",
                    "stem": "on the outskirts",
                    "paraphrase": "at the outer edge of the city",
                    "ruleType": "释义改写",
                    "zh": "在市郊，城边",
                    "contextExample": "A retail park on the outskirts ⇄ new warehouses built at the outer edge of the city."
                },
                {
                    "pairId": "para_l03_07",
                    "stem": "convert into",
                    "paraphrase": "turn an old building to a new purpose",
                    "ruleType": "释义改写",
                    "zh": "改建为，改造用途",
                    "contextExample": "Stables were converted into studios ⇄ architects turned the old stables into craft rooms."
                },
                {
                    "pairId": "para_l03_08",
                    "stem": "demolish",
                    "paraphrase": "knock down completely",
                    "ruleType": "近义替换",
                    "zh": "拆除，推倒",
                    "contextExample": "The unsafe pavilion was demolished ⇄ crews knocked down the wooden structure completely."
                },
                {
                    "pairId": "para_l03_09",
                    "stem": "wheelchair accessible",
                    "paraphrase": "equipped with step-free ramps and lifts",
                    "ruleType": "释义改写",
                    "zh": "无障碍轮椅可通行的",
                    "contextExample": "All galleries are wheelchair accessible ⇄ every floor is equipped with step-free ramps and lifts."
                },
                {
                    "pairId": "para_l03_10",
                    "stem": "overlooking",
                    "paraphrase": "offering an unobstructed view down towards",
                    "ruleType": "释义改写",
                    "zh": "俯瞰，面朝",
                    "contextExample": "A terrace overlooking the harbour ⇄ a balcony offering an unobstructed view down towards boats."
                },
                {
                    "pairId": "para_l03_11",
                    "stem": "tucked away",
                    "paraphrase": "hidden in a quiet corner",
                    "ruleType": "近义替换",
                    "zh": "隐藏在僻静角落",
                    "contextExample": "The herb garden is tucked away ⇄ lies hidden in a quiet corner behind the conservatory."
                },
                {
                    "pairId": "para_l03_12",
                    "stem": "spacious",
                    "paraphrase": "plenty of room to move around",
                    "ruleType": "词性转换",
                    "zh": "宽敞的",
                    "contextExample": "The upstairs rehearsal hall is spacious ⇄ gives dancers plenty of room to move around."
                },
                {
                    "pairId": "para_l03_13",
                    "stem": "cramped",
                    "paraphrase": "short of space and overcrowded",
                    "ruleType": "反义否定",
                    "zh": "狭窄拥挤的",
                    "contextExample": "The basement locker area felt cramped ⇄ was short of space and overcrowded at noon."
                },
                {
                    "pairId": "para_l03_14",
                    "stem": "pedestrian-only zone",
                    "paraphrase": "closed to all motor traffic",
                    "ruleType": "反义否定",
                    "zh": "步行街区（禁止机动车通行）",
                    "contextExample": "Market Square became a pedestrian-only zone ⇄ was closed to all motor traffic last spring."
                },
                {
                    "pairId": "para_l03_15",
                    "stem": "junction",
                    "paraphrase": "point where two main roads meet",
                    "ruleType": "释义改写",
                    "zh": "交叉路口",
                    "contextExample": "Turn left at the traffic-light junction ⇄ branch off at the point where Mill Road meets High Street."
                },
                {
                    "pairId": "para_l03_16",
                    "stem": "annexe",
                    "paraphrase": "extension wing attached to the main building",
                    "ruleType": "释义改写",
                    "zh": "附属建筑，配楼",
                    "contextExample": "Seminars meet in the library annexe ⇄ use the modern extension wing attached to the main hall."
                },
                {
                    "pairId": "para_l03_17",
                    "stem": "out of bounds",
                    "paraphrase": "restricted to authorised staff only",
                    "ruleType": "反义否定",
                    "zh": "禁止入内，非请莫入",
                    "contextExample": "The laboratory corridor is out of bounds ⇄ access is restricted to authorised technical staff only."
                },
                {
                    "pairId": "para_l03_18",
                    "stem": "soundproofed",
                    "paraphrase": "fitted with acoustic insulation against noise",
                    "ruleType": "释义改写",
                    "zh": "隔音的",
                    "contextExample": "Practice booths are fully soundproofed ⇄ rooms are fitted with acoustic panels against outside noise."
                },
                {
                    "pairId": "para_l03_19",
                    "stem": "relocate",
                    "paraphrase": "move premises to a different site",
                    "ruleType": "释义改写",
                    "zh": "搬迁，迁址",
                    "contextExample": "The dental clinic relocated ⇄ moved its premises to a larger site near the station."
                },
                {
                    "pairId": "para_l03_20",
                    "stem": "ground floor",
                    "paraphrase": "street level upon entering",
                    "ruleType": "近义替换",
                    "zh": "一楼，底层",
                    "contextExample": "Lockers sit on the ground floor ⇄ are located at street level immediately upon entering."
                },
                {
                    "pairId": "para_l03_21",
                    "stem": "cul-de-sac",
                    "paraphrase": "dead-end street with no through traffic",
                    "ruleType": "释义改写",
                    "zh": "死胡同，尽头路",
                    "contextExample": "The cottage stands in a quiet cul-de-sac ⇄ sits on a dead-end street with no through traffic."
                },
                {
                    "pairId": "para_l03_22",
                    "stem": "amenities",
                    "paraphrase": "on-site facilities such as lockers and cafes",
                    "ruleType": "上下义归纳",
                    "zh": "配套便利设施",
                    "contextExample": "Excellent campsite amenities ⇄ clean on-site facilities including showers, laundry and a cafe."
                },
                {
                    "pairId": "para_l03_23",
                    "stem": "well ventilated",
                    "paraphrase": "supplied with steady fresh airflow",
                    "ruleType": "释义改写",
                    "zh": "通风良好的",
                    "contextExample": "Kiln workshops must be well ventilated ⇄ need extractor fans supplying steady fresh airflow."
                },
                {
                    "pairId": "para_l03_24",
                    "stem": "en-suite",
                    "paraphrase": "having a private bathroom attached",
                    "ruleType": "释义改写",
                    "zh": "带独立卫浴的卧室",
                    "contextExample": "Upgrade to an en-suite single room ⇄ book a dormitory room having a private bathroom attached."
                },
                {
                    "pairId": "para_l03_25",
                    "stem": "maximum occupancy",
                    "paraphrase": "upper limit on how many people may enter",
                    "ruleType": "释义改写",
                    "zh": "最大容纳人数上限",
                    "contextExample": "Fire rules set a maximum occupancy of eighty ⇄ place an upper limit on how many guests may enter."
                },
                {
                    "pairId": "para_l03_26",
                    "stem": "bypass",
                    "paraphrase": "ring road going around the town centre",
                    "ruleType": "释义改写",
                    "zh": "绕城公路，旁道",
                    "contextExample": "Lorries now take the northern bypass ⇄ use the new ring road going around the historic town centre."
                }
            ]
        },
        {
            "unitId": "para_l04",
            "category": "listening_core",
            "title": "听力同义 04 · Part 3/4 学术态度、必修规定与优缺点",
            "subtitle": "攻克双人学术讨论与教授讲座中的赞成保留、强制要求与利弊评估",
            "pairs": [
                {
                    "pairId": "para_l04_01",
                    "stem": "drawback",
                    "paraphrase": "downside / limitation",
                    "ruleType": "近义替换",
                    "zh": "缺点，弊端",
                    "contextExample": "The main drawback of postal surveys ⇄ a major downside and limitation is low response rates."
                },
                {
                    "pairId": "para_l04_02",
                    "stem": "mandatory",
                    "paraphrase": "compulsory for all participants",
                    "ruleType": "近义替换",
                    "zh": "必修的，强制性的",
                    "contextExample": "Lab safety induction is mandatory ⇄ attendance is compulsory for all first-year students."
                },
                {
                    "pairId": "para_l04_03",
                    "stem": "optional",
                    "paraphrase": "left to personal choice / elective",
                    "ruleType": "近义替换",
                    "zh": "选修的，自愿选择的",
                    "contextExample": "The field trip to York is optional ⇄ joining the excursion is an elective left to personal choice."
                },
                {
                    "pairId": "para_l04_04",
                    "stem": "be in two minds",
                    "paraphrase": "hesitate and remain undecided",
                    "ruleType": "释义改写",
                    "zh": "犹豫不决，拿不定主意",
                    "contextExample": "I am still in two minds about the topic ⇄ I hesitate and remain undecided between two case studies."
                },
                {
                    "pairId": "para_l04_05",
                    "stem": "see eye to eye",
                    "paraphrase": "fully agree with each other",
                    "ruleType": "释义改写",
                    "zh": "看法完全一致",
                    "contextExample": "Both teammates saw eye to eye on slides ⇄ fully agreed with each other about visual charts."
                },
                {
                    "pairId": "para_l04_06",
                    "stem": "out of the question",
                    "paraphrase": "completely unfeasible and rejected",
                    "ruleType": "反义否定",
                    "zh": "绝无可能，不予考虑",
                    "contextExample": "Re-interviewing fifty firms is out of the question ⇄ is completely unfeasible given our deadline."
                },
                {
                    "pairId": "para_l04_07",
                    "stem": "shortcoming",
                    "paraphrase": "weakness in the methodology",
                    "ruleType": "近义替换",
                    "zh": "缺陷，不足之处",
                    "contextExample": "The tutor pointed out a shortcoming ⇄ highlighted a clear weakness in our sampling method."
                },
                {
                    "pairId": "para_l04_08",
                    "stem": "unanimous",
                    "paraphrase": "agreed upon by everyone in the group",
                    "ruleType": "释义改写",
                    "zh": "全体一致同意的",
                    "contextExample": "The panel reached a unanimous verdict ⇄ the decision was agreed upon by everyone in the group."
                },
                {
                    "pairId": "para_l04_09",
                    "stem": "tedious",
                    "paraphrase": "monotonous and overly repetitive",
                    "ruleType": "近义替换",
                    "zh": "乏味冗长的，枯燥的",
                    "contextExample": "Transcribing tapes proved tedious ⇄ typing every word felt monotonous and overly repetitive."
                },
                {
                    "pairId": "para_l04_10",
                    "stem": "narrow down",
                    "paraphrase": "focus on a smaller, more manageable scope",
                    "ruleType": "释义改写",
                    "zh": "缩小选题范围",
                    "contextExample": "You should narrow down your thesis ⇄ focus on a smaller, more manageable historical period."
                },
                {
                    "pairId": "para_l04_11",
                    "stem": "behind the times",
                    "paraphrase": "relying on outdated methods",
                    "ruleType": "释义改写",
                    "zh": "落伍的，方法过时的",
                    "contextExample": "The textbook felt behind the times ⇄ relied on outdated eighties software examples."
                },
                {
                    "pairId": "para_l04_12",
                    "stem": "first-hand data",
                    "paraphrase": "primary evidence gathered directly in the field",
                    "ruleType": "近义替换",
                    "zh": "一手调研数据",
                    "contextExample": "Collect your own first-hand data ⇄ gather primary evidence directly through interviews."
                },
                {
                    "pairId": "para_l04_13",
                    "stem": "insufficient sample size",
                    "paraphrase": "too few respondents surveyed",
                    "ruleType": "释义改写",
                    "zh": "样本量过小/不足",
                    "contextExample": "Critics cited an insufficient sample size ⇄ complained that too few households were surveyed."
                },
                {
                    "pairId": "para_l04_14",
                    "stem": "biased",
                    "paraphrase": "skewed towards one side rather than neutral",
                    "ruleType": "反义否定",
                    "zh": "有偏见的，样本失衡的",
                    "contextExample": "Leading questions produce biased answers ⇄ yield results skewed towards one side rather than neutral."
                },
                {
                    "pairId": "para_l04_15",
                    "stem": "feasible",
                    "paraphrase": "realistic and practical to carry out",
                    "ruleType": "近义替换",
                    "zh": "可行的，切合实际的",
                    "contextExample": "Testing twenty commuters is feasible ⇄ proves realistic and practical to carry out in one week."
                },
                {
                    "pairId": "para_l04_16",
                    "stem": "overambitious",
                    "paraphrase": "trying to cover far too much at once",
                    "ruleType": "释义改写",
                    "zh": "过于贪大求全的",
                    "contextExample": "Our initial outline was overambitious ⇄ tried to cover far too many industries at once."
                },
                {
                    "pairId": "para_l04_17",
                    "stem": "leave out",
                    "paraphrase": "omit from the final presentation",
                    "ruleType": "近义替换",
                    "zh": "删去，省掉",
                    "contextExample": "Let us leave out Appendix B ⇄ omit those raw tables from the final ten-minute presentation."
                },
                {
                    "pairId": "para_l04_18",
                    "stem": "concise",
                    "paraphrase": "brief and straight to the point",
                    "ruleType": "近义替换",
                    "zh": "简明扼要的",
                    "contextExample": "Keep slide bullet points concise ⇄ make every heading brief and straight to the point."
                },
                {
                    "pairId": "para_l04_19",
                    "stem": "empirical",
                    "paraphrase": "based on real observation and experiment",
                    "ruleType": "释义改写",
                    "zh": "实证的，经验观察的",
                    "contextExample": "Backed by empirical findings ⇄ supported by measurements based on real lab observation."
                },
                {
                    "pairId": "para_l04_20",
                    "stem": "have reservations about",
                    "paraphrase": "harbour doubts regarding the plan",
                    "ruleType": "近义替换",
                    "zh": "对……持保留/怀疑态度",
                    "contextExample": "Dr Evans had reservations about questionnaires ⇄ harboured doubts regarding self-reported diaries."
                },
                {
                    "pairId": "para_l04_21",
                    "stem": "peer-reviewed",
                    "paraphrase": "evaluated by independent academic specialists",
                    "ruleType": "释义改写",
                    "zh": "经同行评审的",
                    "contextExample": "Cite only peer-reviewed journals ⇄ rely on articles evaluated by independent academic specialists."
                },
                {
                    "pairId": "para_l04_22",
                    "stem": "plagiarism",
                    "paraphrase": "copying uncredited material from other sources",
                    "ruleType": "释义改写",
                    "zh": "抄袭，学术剽窃",
                    "contextExample": "Strict penalties for plagiarism ⇄ zero tolerance for copying uncredited material from articles."
                },
                {
                    "pairId": "para_l04_23",
                    "stem": "hands-on experience",
                    "paraphrase": "practical fieldwork rather than pure theory",
                    "ruleType": "反义否定",
                    "zh": "亲手实操经验",
                    "contextExample": "Placements offer hands-on experience ⇄ provide practical fieldwork rather than pure lecture theory."
                },
                {
                    "pairId": "para_l04_24",
                    "stem": "steep learning curve",
                    "paraphrase": "difficult to master at the beginning",
                    "ruleType": "释义改写",
                    "zh": "初期上手难度大",
                    "contextExample": "Statistics software has a steep learning curve ⇄ feels difficult to master at the very beginning."
                },
                {
                    "pairId": "para_l04_25",
                    "stem": "silver lining",
                    "paraphrase": "unexpected positive aspect in a setback",
                    "ruleType": "释义改写",
                    "zh": "困境中的一线转机/好处",
                    "contextExample": "Rainy fieldwork had a silver lining ⇄ brought an unexpected positive aspect by testing drainage."
                },
                {
                    "pairId": "para_l04_26",
                    "stem": "reach a compromise",
                    "paraphrase": "settle on a middle-ground solution",
                    "ruleType": "释义改写",
                    "zh": "达成折中妥协方案",
                    "contextExample": "The pair reached a compromise ⇄ settled on a middle-ground solution combining video and charts."
                }
            ]
        }
    ]
}


HUNDRED_SENTENCES_V6: list[dict] = [
    # ==================== 01. 定语从句与同位语 (S001 - S020) ====================
    {
        "sentenceId": "S001",
        "order": 1,
        "category": "定语从句与同位语",
        "fullSentence": "Municipal authorities that prioritise shaded pedestrian infrastructure over multi-lane urban motorways consistently report substantially lower chronic respiratory illness rates among vulnerable elderly residents.",
        "segments": [
            {"text": "Municipal authorities", "grammarRole": "subject"},
            {"text": "that prioritise shaded pedestrian infrastructure over multi-lane urban motorways", "grammarRole": "modifier"},
            {"text": "consistently", "grammarRole": "modifier"},
            {"text": "report", "grammarRole": "verb"},
            {"text": "substantially lower chronic respiratory illness rates", "grammarRole": "object"},
            {"text": "among vulnerable elderly residents.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Municipal authorities",
            "that prioritise shaded pedestrian infrastructure",
            "over multi-lane urban motorways",
            "consistently report",
            "substantially lower chronic respiratory illness rates",
            "among vulnerable elderly residents."
        ],
        "zhTranslation": "优先建设林荫步行基础设施而非多车道城市快速路的市政当局，一贯报告其脆弱老年居民群体的慢性呼吸系统疾病发病率显著更低。",
        "analysisTip": "先括掉主语后的 that...motorways 定语从句与句末 among... 介词短语，23 词长句瞬间浓缩为核心主干：Municipal authorities report lower illness rates。",
        "keyVocab": [
            {"word": "municipal", "zh": "adj. 市政的"},
            {"word": "prioritise", "zh": "v. 优先考虑"},
            {"word": "respiratory", "zh": "adj. 呼吸系统的"}
        ]
    },
    {
        "sentenceId": "S002",
        "order": 2,
        "category": "定语从句与同位语",
        "fullSentence": "Coral reefs whose symbiotic algae perish during prolonged marine heatwaves rapidly lose the calcium carbonate skeletons on which thousands of coastal species depend.",
        "segments": [
            {"text": "Coral reefs", "grammarRole": "subject"},
            {"text": "whose symbiotic algae perish during prolonged marine heatwaves", "grammarRole": "modifier"},
            {"text": "rapidly", "grammarRole": "modifier"},
            {"text": "lose", "grammarRole": "verb"},
            {"text": "the calcium carbonate skeletons", "grammarRole": "object"},
            {"text": "on which thousands of coastal species depend.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Coral reefs",
            "whose symbiotic algae perish",
            "during prolonged marine heatwaves",
            "rapidly lose",
            "the calcium carbonate skeletons",
            "on which thousands of coastal species depend."
        ],
        "zhTranslation": "共生藻类在持久海洋热浪中死亡的珊瑚礁，会迅速失去成千上万种沿海生物赖以生存的碳酸钙骨骼结构。",
        "analysisTip": "识别两处定语从句：whose 引导所属关系修饰珊瑚礁，句末 on which 还原为 depend on the skeletons，主干仅 4 词：Coral reefs lose skeletons。",
        "keyVocab": [
            {"word": "symbiotic", "zh": "adj. 共生的"},
            {"word": "perish", "zh": "v. 死亡，消亡"},
            {"word": "prolonged", "zh": "adj. 持续很久的"}
        ]
    },
    {
        "sentenceId": "S003",
        "order": 3,
        "category": "定语从句与同位语",
        "fullSentence": "The long-held assumption that hunter-gatherer communities lacked permanent ceremonial architecture collapsed completely when archaeologists excavated monumental carved limestone pillars across southeastern Anatolia.",
        "segments": [
            {"text": "The long-held assumption", "grammarRole": "subject"},
            {"text": "that hunter-gatherer communities lacked permanent ceremonial architecture", "grammarRole": "modifier"},
            {"text": "collapsed", "grammarRole": "verb"},
            {"text": "completely", "grammarRole": "modifier"},
            {"text": "when archaeologists excavated monumental carved limestone pillars across southeastern Anatolia.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "The long-held assumption",
            "that hunter-gatherer communities",
            "lacked permanent ceremonial architecture",
            "collapsed completely",
            "when archaeologists excavated",
            "monumental carved limestone pillars",
            "across southeastern Anatolia."
        ],
        "zhTranslation": "认为狩猎采集部落缺乏永久性礼仪建筑这一长期假定，在考古学家于安纳托利亚东南部发掘出巨型雕刻石灰岩柱时彻底崩塌。",
        "analysisTip": "抽象名词 assumption 后的 that 从句不是定语从句而是同位语从句（完整解释假定的内容），主句谓语直到 collapsed 才真正出现！",
        "keyVocab": [
            {"word": "assumption", "zh": "n. 假定，设想"},
            {"word": "ceremonial", "zh": "adj. 礼仪的，宗教仪式的"},
            {"word": "excavate", "zh": "v. 发掘，挖掘"}
        ]
    },
    {
        "sentenceId": "S004",
        "order": 4,
        "category": "定语从句与同位语",
        "fullSentence": "Subterranean fungal networks through which mature forest trees exchange dissolved carbon and warning chemicals enable shaded saplings to survive severe seasonal droughts.",
        "segments": [
            {"text": "Subterranean fungal networks", "grammarRole": "subject"},
            {"text": "through which mature forest trees exchange dissolved carbon and warning chemicals", "grammarRole": "modifier"},
            {"text": "enable", "grammarRole": "verb"},
            {"text": "shaded saplings", "grammarRole": "object"},
            {"text": "to survive severe seasonal droughts.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Subterranean fungal networks",
            "through which mature forest trees",
            "exchange dissolved carbon and warning chemicals",
            "enable shaded saplings",
            "to survive severe seasonal droughts."
        ],
        "zhTranslation": "成年森林树木借以交换溶解碳与预警化学物质的地下真菌网络，使林荫下的幼苗得以熬过严重的季节性干旱。",
        "analysisTip": "看到『介词 + which』（through which），把先行词 fungal networks 代入介词后理解（通过这些真菌网络），主干即 Fungal networks enable saplings to survive droughts。",
        "keyVocab": [
            {"word": "subterranean", "zh": "adj. 地下的"},
            {"word": "dissolved", "zh": "adj. 溶解的"},
            {"word": "sapling", "zh": "n. 树苗，幼树"}
        ]
    },
    {
        "sentenceId": "S005",
        "order": 5,
        "category": "定语从句与同位语",
        "fullSentence": "Roman harbour engineers perfected pozzolanic concrete, a volcanic-ash mixture whose chemical reaction with seawater gradually reinforces underwater piers rather than eroding them.",
        "segments": [
            {"text": "Roman harbour engineers", "grammarRole": "subject"},
            {"text": "perfected", "grammarRole": "verb"},
            {"text": "pozzolanic concrete,", "grammarRole": "object"},
            {"text": "a volcanic-ash mixture whose chemical reaction with seawater gradually reinforces underwater piers rather than eroding them.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Roman harbour engineers",
            "perfected pozzolanic concrete,",
            "a volcanic-ash mixture",
            "whose chemical reaction with seawater",
            "gradually reinforces underwater piers",
            "rather than eroding them."
        ],
        "zhTranslation": "古罗马港口工程师完善了火山灰混凝土——一种与海水发生化学反应后不仅不会侵蚀反而会逐步加固水下桥墩的火山灰混合物。",
        "analysisTip": "剑桥专有名词必考套路：遇到生词 pozzolanic concrete 别慌，紧随其后的逗号同位语 a volcanic-ash mixture 直接白送中文定义，其后再嵌 whose 定语从句。",
        "keyVocab": [
            {"word": "reinforce", "zh": "v. 加固，强化"},
            {"word": "pier", "zh": "n. 桥墩，码头栈桥"},
            {"word": "erode", "zh": "v. 侵蚀，腐蚀"}
        ]
    },
    {
        "sentenceId": "S006",
        "order": 6,
        "category": "定语从句与同位语",
        "fullSentence": "Bilingual infants raised in households where two distinct phonological systems coexist demonstrate heightened executive control long before they utter complete grammatical sentences.",
        "segments": [
            {"text": "Bilingual infants", "grammarRole": "subject"},
            {"text": "raised in households where two distinct phonological systems coexist", "grammarRole": "modifier"},
            {"text": "demonstrate", "grammarRole": "verb"},
            {"text": "heightened executive control", "grammarRole": "object"},
            {"text": "long before they utter complete grammatical sentences.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Bilingual infants",
            "raised in households",
            "where two distinct phonological systems coexist",
            "demonstrate heightened executive control",
            "long before they utter",
            "complete grammatical sentences."
        ],
        "zhTranslation": "在两种截然不同语音体系并存的家庭中抚养长大的双语婴儿，早在说出完整合乎语法的句子之前很久就展现出更强的执行控制能力。",
        "analysisTip": "过去分词短语 raised in households 内再嵌套 where 引导的抽象地点定语从句，跳过两层修饰直抓核心：Bilingual infants demonstrate executive control。",
        "keyVocab": [
            {"word": "phonological", "zh": "adj. 语音体系的"},
            {"word": "coexist", "zh": "v. 共存，并存"},
            {"word": "utter", "zh": "v. 说出，发出声音"}
        ]
    },
    {
        "sentenceId": "S007",
        "order": 7,
        "category": "定语从句与同位语",
        "fullSentence": "Nineteenth-century telegraph cables, the copper cores of which required natural gutta-percha insulation harvested from tropical forests, transformed diplomatic decision-making across distant continents.",
        "segments": [
            {"text": "Nineteenth-century telegraph cables,", "grammarRole": "subject"},
            {"text": "the copper cores of which required natural gutta-percha insulation harvested from tropical forests,", "grammarRole": "modifier"},
            {"text": "transformed", "grammarRole": "verb"},
            {"text": "diplomatic decision-making", "grammarRole": "object"},
            {"text": "across distant continents.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Nineteenth-century telegraph cables,",
            "the copper cores of which",
            "required natural gutta-percha insulation",
            "harvested from tropical forests,",
            "transformed diplomatic decision-making",
            "across distant continents."
        ],
        "zhTranslation": "十九世纪的电报电缆——其铜芯需要从热带森林采集的天然古塔胶做绝缘层——彻底改变了遥远大陆之间的外交决策方式。",
        "analysisTip": "双逗号之间的『名词 + of which』（the copper cores of which = whose copper cores）是非限制性定语从句插入语，先跳读双逗号即可一眼连通主谓宾！",
        "keyVocab": [
            {"word": "insulation", "zh": "n. 绝缘材料，隔热层"},
            {"word": "harvest", "zh": "v. 采集，收割"},
            {"word": "diplomatic", "zh": "adj. 外交的"}
        ]
    },
    {
        "sentenceId": "S008",
        "order": 8,
        "category": "定语从句与同位语",
        "fullSentence": "Glaciologists studying deep Antarctic ice cores have identified abrupt atmospheric methane spikes that correspond precisely to ancient monsoon shifts across vast tropical wetlands.",
        "segments": [
            {"text": "Glaciologists", "grammarRole": "subject"},
            {"text": "studying deep Antarctic ice cores", "grammarRole": "modifier"},
            {"text": "have identified", "grammarRole": "verb"},
            {"text": "abrupt atmospheric methane spikes", "grammarRole": "object"},
            {"text": "that correspond precisely to ancient monsoon shifts across vast tropical wetlands.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Glaciologists studying deep Antarctic ice cores",
            "have identified",
            "abrupt atmospheric methane spikes",
            "that correspond precisely",
            "to ancient monsoon shifts",
            "across vast tropical wetlands."
        ],
        "zhTranslation": "研究南极冰芯的冰川学家识别出了大气甲烷浓度的骤增峰值，这些峰值与古代热带湿地的季风变迁精确吻合。",
        "analysisTip": "主语带现在分词后置修饰，宾语 spikes 后接 that 定语从句说明这些峰值的科学意义；核心主干：Glaciologists have identified methane spikes。",
        "keyVocab": [
            {"word": "abrupt", "zh": "adj. 突然的，骤然的"},
            {"word": "correspond", "zh": "v. 相吻合，对应"},
            {"word": "monsoon", "zh": "n. 季风"}
        ]
    },
    {
        "sentenceId": "S009",
        "order": 9,
        "category": "定语从句与同位语",
        "fullSentence": "Seed vaults constructed deep inside Arctic permafrost safeguard wild crop relatives whose genetic diversity could rescue staple harvests from emerging agricultural pathogens.",
        "segments": [
            {"text": "Seed vaults", "grammarRole": "subject"},
            {"text": "constructed deep inside Arctic permafrost", "grammarRole": "modifier"},
            {"text": "safeguard", "grammarRole": "verb"},
            {"text": "wild crop relatives", "grammarRole": "object"},
            {"text": "whose genetic diversity could rescue staple harvests from emerging agricultural pathogens.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Seed vaults",
            "constructed deep inside Arctic permafrost",
            "safeguard wild crop relatives",
            "whose genetic diversity",
            "could rescue staple harvests",
            "from emerging agricultural pathogens."
        ],
        "zhTranslation": "建在北极永久冻土层深处的种子库保护着野生作物近缘种，这些物种的基因多样性能够挽救主食作物免遭新兴农业病原体侵害。",
        "analysisTip": "constructed... 修饰主语种子库，whose genetic diversity... 修饰宾语野生近缘种；剥离两头定语，主干为 Seed vaults safeguard wild crop relatives。",
        "keyVocab": [
            {"word": "permafrost", "zh": "n. 永久冻土层"},
            {"word": "safeguard", "zh": "v. 保护，捍卫"},
            {"word": "pathogen", "zh": "n. 病原体"}
        ]
    },
    {
        "sentenceId": "S010",
        "order": 10,
        "category": "定语从句与同位语",
        "fullSentence": "Museum conservators increasingly deploy multispectral imaging, a non-invasive optical technique by which faded medieval manuscripts reveal erased Latin texts underneath later ink.",
        "segments": [
            {"text": "Museum conservators", "grammarRole": "subject"},
            {"text": "increasingly", "grammarRole": "modifier"},
            {"text": "deploy", "grammarRole": "verb"},
            {"text": "multispectral imaging,", "grammarRole": "object"},
            {"text": "a non-invasive optical technique by which faded medieval manuscripts reveal erased Latin texts underneath later ink.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Museum conservators",
            "increasingly deploy multispectral imaging,",
            "a non-invasive optical technique",
            "by which faded medieval manuscripts",
            "reveal erased Latin texts",
            "underneath later ink."
        ],
        "zhTranslation": "博物馆文物修复师越来越多地运用多光谱成像技术——一种褪色中世纪手稿借以显露出后世墨迹下方被擦除拉丁文的无损光学技术。",
        "analysisTip": "逗号后 a non-invasive optical technique 是宾语的同位语解释，紧接着用 by which（凭借这种技术）引导定语从句说明其工作原理。",
        "keyVocab": [
            {"word": "deploy", "zh": "v. 部署，有效运用"},
            {"word": "non-invasive", "zh": "adj. 无损的，非侵入式的"},
            {"word": "manuscript", "zh": "n. 手稿，古抄本"}
        ]
    },
    {
        "sentenceId": "S011",
        "order": 11,
        "category": "定语从句与同位语",
        "fullSentence": "Empirical evidence that chronic adolescent sleep deprivation impairs hippocampal memory consolidation has persuaded several regional educational boards to delay secondary school morning timetables.",
        "segments": [
            {"text": "Empirical evidence", "grammarRole": "subject"},
            {"text": "that chronic adolescent sleep deprivation impairs hippocampal memory consolidation", "grammarRole": "modifier"},
            {"text": "has persuaded", "grammarRole": "verb"},
            {"text": "several regional educational boards", "grammarRole": "object"},
            {"text": "to delay secondary school morning timetables.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Empirical evidence",
            "that chronic adolescent sleep deprivation",
            "impairs hippocampal memory consolidation",
            "has persuaded several regional educational boards",
            "to delay secondary school morning timetables."
        ],
        "zhTranslation": "证明长期睡眠不足会损害海马体记忆巩固的实证证据，已说服多个教育委员会推迟中学早间上课时间表。",
        "analysisTip": "evidence 后的 that 从句结构完整、不缺成分，属于同位语从句；跳过同位语即可锁定主干：Empirical evidence has persuaded boards to delay timetables。",
        "keyVocab": [
            {"word": "deprivation", "zh": "n. 剥夺，匮乏"},
            {"word": "impair", "zh": "v. 损害，削弱"},
            {"word": "consolidation", "zh": "n. 巩固，强化"}
        ]
    },
    {
        "sentenceId": "S012",
        "order": 12,
        "category": "定语从句与同位语",
        "fullSentence": "Desert beetles native to arid coastal Namibia harvest airborne moisture through microscopic shell bumps on which dense morning fog condenses into drinkable water droplets.",
        "segments": [
            {"text": "Desert beetles", "grammarRole": "subject"},
            {"text": "native to arid coastal Namibia", "grammarRole": "modifier"},
            {"text": "harvest", "grammarRole": "verb"},
            {"text": "airborne moisture", "grammarRole": "object"},
            {"text": "through microscopic shell bumps on which dense morning fog condenses into drinkable water droplets.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Desert beetles",
            "native to arid coastal Namibia",
            "harvest airborne moisture",
            "through microscopic shell bumps",
            "on which dense morning fog condenses",
            "into drinkable water droplets."
        ],
        "zhTranslation": "原产于纳米比亚沿海的沙漠甲虫通过甲壳上的微观凸起收集空气水分，晨雾会在这些凸起表面凝结成可饮用的水滴。",
        "analysisTip": "形容词短语 native to... 后置修饰主语甲虫，句尾 on which 修饰 bumps（晨雾在凸起上凝结），主干清晰：Desert beetles harvest airborne moisture。",
        "keyVocab": [
            {"word": "airborne", "zh": "adj. 空气传播的，空气中的"},
            {"word": "microscopic", "zh": "adj. 微观的，极微小的"},
            {"word": "condense", "zh": "v. 凝结，浓缩"}
        ]
    },
    {
        "sentenceId": "S013",
        "order": 13,
        "category": "定语从句与同位语",
        "fullSentence": "Pre-industrial windmills, many of which operated continuously along low-lying Dutch polders for centuries, inspired aerodynamic blade profiles used in modern offshore turbines.",
        "segments": [
            {"text": "Pre-industrial windmills,", "grammarRole": "subject"},
            {"text": "many of which operated continuously along low-lying Dutch polders for centuries,", "grammarRole": "modifier"},
            {"text": "inspired", "grammarRole": "verb"},
            {"text": "aerodynamic blade profiles", "grammarRole": "object"},
            {"text": "used in modern offshore turbines.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Pre-industrial windmills,",
            "many of which operated continuously",
            "along low-lying Dutch polders for centuries,",
            "inspired aerodynamic blade profiles",
            "used in modern offshore turbines."
        ],
        "zhTranslation": "前工业时代的风车——其中许多在低洼的荷兰圩田上连续运转了数百年——启发了现代海上风力涡轮机所采用的空气动力学叶片外形。",
        "analysisTip": "『不定代词/数词 + of which』（many of which）是雅思阅读与大作文通用的高分衔接结构，双逗号内先括号略读，直取主干：Windmills inspired blade profiles。",
        "keyVocab": [
            {"word": "low-lying", "zh": "adj. 低洼的"},
            {"word": "aerodynamic", "zh": "adj. 空气动力学的"},
            {"word": "offshore", "zh": "adj. 近海的，离岸的"}
        ]
    },
    {
        "sentenceId": "S014",
        "order": 14,
        "category": "定语从句与同位语",
        "fullSentence": "Acoustic ecologists actively monitor coastal whale migration corridors where continuous low-frequency container-ship noise masks the long-distance mating calls essential for endangered baleen population recovery.",
        "segments": [
            {"text": "Acoustic ecologists", "grammarRole": "subject"},
            {"text": "actively", "grammarRole": "modifier"},
            {"text": "monitor", "grammarRole": "verb"},
            {"text": "coastal whale migration corridors", "grammarRole": "object"},
            {"text": "where continuous low-frequency container-ship noise masks the long-distance mating calls essential for endangered baleen population recovery.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Acoustic ecologists actively monitor",
            "coastal whale migration corridors",
            "where continuous low-frequency container-ship noise",
            "masks the long-distance mating calls",
            "essential for endangered baleen population recovery."
        ],
        "zhTranslation": "声学生态学家监测鲸类迁徙通道，在这些海域里，集装箱船的低频噪音掩盖了对须鲸种群复苏至关重要的远距离求偶鸣叫。",
        "analysisTip": "前 5 词即完整主谓宾（Acoustic ecologists monitor corridors），where 引导定语从句修饰迁徙通道，末尾 essential for... 形容词短语后置修饰 calls。",
        "keyVocab": [
            {"word": "acoustic", "zh": "adj. 声学的，听觉的"},
            {"word": "corridor", "zh": "n. 走廊，迁徙通道"},
            {"word": "mask", "zh": "v. 掩盖，遮蔽"}
        ]
    },
    {
        "sentenceId": "S015",
        "order": 15,
        "category": "定语从句与同位语",
        "fullSentence": "The widespread notion that medieval cartographers depicted Earth as a flat disc stems largely from nineteenth-century literary caricatures rather than authentic historical maps.",
        "segments": [
            {"text": "The widespread notion", "grammarRole": "subject"},
            {"text": "that medieval cartographers depicted Earth as a flat disc", "grammarRole": "modifier"},
            {"text": "stems", "grammarRole": "verb"},
            {"text": "largely", "grammarRole": "modifier"},
            {"text": "from nineteenth-century literary caricatures rather than authentic historical maps.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "The widespread notion",
            "that medieval cartographers",
            "depicted Earth as a flat disc",
            "stems largely",
            "from nineteenth-century literary caricatures",
            "rather than authentic historical maps."
        ],
        "zhTranslation": "认为中世纪制图师把地球描绘成扁平圆盘这一普遍观念，主要源于十九世纪的文学夸张讽刺，而非真实的历史地图。",
        "analysisTip": "notion 后的 that 从句解释观念具体内容（同位语从句），主句谓语动词是 stems (from)，阅读判断题常在 rather than 前后设正误陷阱！",
        "keyVocab": [
            {"word": "notion", "zh": "n. 观念，看法"},
            {"word": "depict", "zh": "v. 描绘，刻画"},
            {"word": "authentic", "zh": "adj. 真实的，真品的"}
        ]
    },
    {
        "sentenceId": "S016",
        "order": 16,
        "category": "定语从句与同位语",
        "fullSentence": "High-altitude observatories situated on arid Chilean plateaus enjoy cloud-free night skies in which infrared telescopes detect faint exoplanets orbiting distant red-dwarf stars.",
        "segments": [
            {"text": "High-altitude observatories", "grammarRole": "subject"},
            {"text": "situated on arid Chilean plateaus", "grammarRole": "modifier"},
            {"text": "enjoy", "grammarRole": "verb"},
            {"text": "cloud-free night skies", "grammarRole": "object"},
            {"text": "in which infrared telescopes detect faint exoplanets orbiting distant red-dwarf stars.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "High-altitude observatories",
            "situated on arid Chilean plateaus",
            "enjoy cloud-free night skies",
            "in which infrared telescopes",
            "detect faint exoplanets",
            "orbiting distant red-dwarf stars."
        ],
        "zhTranslation": "坐落于干旱智利高原上的高海拔天文台拥有无云的夜空，红外望远镜得以在这样的夜空中探测到围绕遥远红矮星运行的微弱系外行星。",
        "analysisTip": "situated on... 修饰主语天文台，in which (= where) 修饰夜空，句末 orbiting... 分词再修饰 exoplanets；层层右展但主干极简：Observatories enjoy skies。",
        "keyVocab": [
            {"word": "arid", "zh": "adj. 干旱的"},
            {"word": "plateau", "zh": "n. 高原"},
            {"word": "faint", "zh": "adj. 微弱的，模糊的"}
        ]
    },
    {
        "sentenceId": "S017",
        "order": 17,
        "category": "定语从句与同位语",
        "fullSentence": "Victorian sanitation reformers championed pressurized cast-iron water mains, an engineering breakthrough that dramatically curtailed waterborne cholera outbreaks across densely populated industrial districts.",
        "segments": [
            {"text": "Victorian sanitation reformers", "grammarRole": "subject"},
            {"text": "championed", "grammarRole": "verb"},
            {"text": "pressurized cast-iron water mains,", "grammarRole": "object"},
            {"text": "an engineering breakthrough that dramatically curtailed waterborne cholera outbreaks across densely populated industrial districts.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Victorian sanitation reformers",
            "championed pressurized cast-iron water mains,",
            "an engineering breakthrough",
            "that dramatically curtailed",
            "waterborne cholera outbreaks",
            "across densely populated industrial districts."
        ],
        "zhTranslation": "维多利亚时代的公共卫生改革者大力倡导加压铸铁供水干管——这一工程突破大幅遏制了人口稠密工业区的水源性霍乱疫情。",
        "analysisTip": "逗号后的概括性同位语 an engineering breakthrough 总结前面整套供水管道技术，再用 that 定语从句引出其历史成效，也是大作文极佳句式！",
        "keyVocab": [
            {"word": "champion", "zh": "v. 倡导，力挺"},
            {"word": "curtail", "zh": "v. 遏制，缩减"},
            {"word": "waterborne", "zh": "adj. 水传播的，水源性的"}
        ]
    },
    {
        "sentenceId": "S018",
        "order": 18,
        "category": "定语从句与同位语",
        "fullSentence": "Behavioural economists investigate cognitive framing effects whereby identical financial risks elicit starkly different consumer choices depending on whether outcomes emphasize losses or gains.",
        "segments": [
            {"text": "Behavioural economists", "grammarRole": "subject"},
            {"text": "investigate", "grammarRole": "verb"},
            {"text": "cognitive framing effects", "grammarRole": "object"},
            {"text": "whereby identical financial risks elicit starkly different consumer choices depending on whether outcomes emphasize losses or gains.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Behavioural economists",
            "investigate cognitive framing effects",
            "whereby identical financial risks",
            "elicit starkly different consumer choices",
            "depending on whether outcomes",
            "emphasize losses or gains."
        ],
        "zhTranslation": "行为经济学家研究认知框架效应——凭借这一机制，完全相同的财务风险会因结果表述强调损失还是收益而引发截然不同的消费者选择。",
        "analysisTip": "whereby 在剑桥学术句中等同于 by which / through which（凭此机制），引导定语从句修饰 framing effects，主干在前四词已全部交代完毕。",
        "keyVocab": [
            {"word": "whereby", "zh": "adv. 借此，凭此机制"},
            {"word": "identical", "zh": "adj. 完全相同的"},
            {"word": "elicit", "zh": "v. 引发，引出"}
        ]
    },
    {
        "sentenceId": "S019",
        "order": 19,
        "category": "定语从句与同位语",
        "fullSentence": "Paleobotanists examining fossilized amber droplets from northern Myanmar recovered microscopic fern spores whose cellular walls preserve delicate reproductive structures after ninety million years.",
        "segments": [
            {"text": "Paleobotanists", "grammarRole": "subject"},
            {"text": "examining fossilized amber droplets from northern Myanmar", "grammarRole": "modifier"},
            {"text": "recovered", "grammarRole": "verb"},
            {"text": "microscopic fern spores", "grammarRole": "object"},
            {"text": "whose cellular walls preserve delicate reproductive structures after ninety million years.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Paleobotanists",
            "examining fossilized amber droplets",
            "from northern Myanmar",
            "recovered microscopic fern spores",
            "whose cellular walls preserve",
            "delicate reproductive structures",
            "after ninety million years."
        ],
        "zhTranslation": "研究缅甸北部石化琥珀水滴的古植物学家发现了微观蕨类孢子，其细胞壁在九千万年后依然保存着精细的繁殖结构。",
        "analysisTip": "主语后接 examining... 分词定语，宾语 spores 后接 whose 所属关系定语从句；抓准过去式动词 recovered，主干即 Paleobotanists recovered fern spores。",
        "keyVocab": [
            {"word": "fossilized", "zh": "adj. 石化的，变成化石的"},
            {"word": "spore", "zh": "n. 孢子"},
            {"word": "reproductive", "zh": "adj. 繁殖的，生殖的"}
        ]
    },
    {
        "sentenceId": "S020",
        "order": 20,
        "category": "定语从句与同位语",
        "fullSentence": "Periods during which solar magnetic activity declines markedly coincide with subtle shifts in stratospheric wind circulation that alter winter rainfall across western Europe.",
        "segments": [
            {"text": "Periods", "grammarRole": "subject"},
            {"text": "during which solar magnetic activity declines markedly", "grammarRole": "modifier"},
            {"text": "coincide", "grammarRole": "verb"},
            {"text": "with subtle shifts in stratospheric wind circulation that alter winter rainfall across western Europe.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Periods",
            "during which solar magnetic activity",
            "declines markedly",
            "coincide with subtle shifts",
            "in stratospheric wind circulation",
            "that alter winter rainfall",
            "across western Europe."
        ],
        "zhTranslation": "太阳磁活动显著减弱的时期，恰好与平流层风环流的微妙变化相吻合，而这种风环流变化会改变西欧的冬季降雨格局。",
        "analysisTip": "主语仅一个词 Periods，紧跟 during which (= when) 定语从句，不要把 declines 误当主句谓语；真正的主句谓语是后面的复数动词 coincide！",
        "keyVocab": [
            {"word": "coincide", "zh": "v. 同时发生，相吻合"},
            {"word": "subtle", "zh": "adj. 微妙的，细微的"},
            {"word": "circulation", "zh": "n. 环流，循环"}
        ]
    },

    # ==================== 02. 让步转折与条件对比 (S021 - S040) ====================
    {
        "sentenceId": "S021",
        "order": 21,
        "category": "让步转折与条件对比",
        "fullSentence": "Although automated desalination plants generate reliable freshwater supplies for arid coastal metropolises, discharging concentrated brine back into shallow bays threatens seagrass ecosystems.",
        "segments": [
            {"text": "Although automated desalination plants generate reliable freshwater supplies for arid coastal metropolises,", "grammarRole": "modifier"},
            {"text": "discharging concentrated brine back into shallow bays", "grammarRole": "subject"},
            {"text": "threatens", "grammarRole": "verb"},
            {"text": "seagrass ecosystems.", "grammarRole": "object"}
        ],
        "chunks": [
            "Although automated desalination plants",
            "generate reliable freshwater supplies",
            "for arid coastal metropolises,",
            "discharging concentrated brine",
            "back into shallow bays",
            "threatens seagrass ecosystems."
        ],
        "zhTranslation": "尽管自动化海水淡化厂能为干旱沿海大都市生产可靠的淡水供应，但将高浓度盐水排回浅水海湾仍威胁着海草生态系统。",
        "analysisTip": "剑桥铁律『让步为虚、转折为实』：Although 前半句夸海水淡化只是铺垫，逗号后动名词主语 discharging brine threatens ecosystems 才是作者真正强调的考点！",
        "keyVocab": [
            {"word": "desalination", "zh": "n. 海水淡化"},
            {"word": "brine", "zh": "n. 高浓度盐水，卤水"},
            {"word": "metropolis", "zh": "n. 大都市"}
        ]
    },
    {
        "sentenceId": "S022",
        "order": 22,
        "category": "让步转折与条件对比",
        "fullSentence": "Whereas conventional monoculture plantations exhaust topsoil nitrogen within a few harvest cycles, agroforestry systems intercropping legumes maintain long-term fertility without synthetic fertilizers.",
        "segments": [
            {"text": "Whereas conventional monoculture plantations exhaust topsoil nitrogen within a few harvest cycles,", "grammarRole": "modifier"},
            {"text": "agroforestry systems", "grammarRole": "subject"},
            {"text": "intercropping legumes", "grammarRole": "modifier"},
            {"text": "maintain", "grammarRole": "verb"},
            {"text": "long-term fertility", "grammarRole": "object"},
            {"text": "without synthetic fertilizers.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Whereas conventional monoculture plantations",
            "exhaust topsoil nitrogen",
            "within a few harvest cycles,",
            "agroforestry systems intercropping legumes",
            "maintain long-term fertility",
            "without synthetic fertilizers."
        ],
        "zhTranslation": "传统单一作物种植园在几个收获周期内就会耗尽表层土氮素，而间作豆科植物的农林复合系统无需合成化肥即可保持长期肥力。",
        "analysisTip": "Whereas 专用于两组事物天平式强对比（单一作物种植 vs 农林复合系统），阅读配对题常利用这种句式同时命制两道特征归属题！",
        "keyVocab": [
            {"word": "monoculture", "zh": "n. 单一作物种植"},
            {"word": "fertility", "zh": "n. 肥沃，肥力"},
            {"word": "synthetic", "zh": "adj. 人工合成的"}
        ]
    },
    {
        "sentenceId": "S023",
        "order": 23,
        "category": "让步转折与条件对比",
        "fullSentence": "Despite widespread enthusiasm surrounding electric passenger vehicles, urban traffic congestion will scarcely diminish unless municipalities simultaneously expand high-capacity rail and cycling networks.",
        "segments": [
            {"text": "Despite widespread enthusiasm surrounding electric passenger vehicles,", "grammarRole": "modifier"},
            {"text": "urban traffic congestion", "grammarRole": "subject"},
            {"text": "will scarcely diminish", "grammarRole": "verb"},
            {"text": "unless municipalities simultaneously expand high-capacity rail and cycling networks.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Despite widespread enthusiasm",
            "surrounding electric passenger vehicles,",
            "urban traffic congestion",
            "will scarcely diminish",
            "unless municipalities simultaneously expand",
            "high-capacity rail and cycling networks."
        ],
        "zhTranslation": "尽管公众对电动乘用车普遍怀有热情，但除非市政当局同步扩展大容量轨道交通与骑行网络，否则城市交通拥堵几乎不会减轻。",
        "analysisTip": "本句叠加『Despite 让步 + scarcely 准否定 + unless 反面条件』三大考点：scarcely diminish = 几乎不减少，unless = 如果不，双重否定还原为『必须扩建公交才能减堵』。",
        "keyVocab": [
            {"word": "congestion", "zh": "n. 交通拥堵"},
            {"word": "scarcely", "zh": "adv. 几乎不"},
            {"word": "simultaneously", "zh": "adv. 同时地"}
        ]
    },
    {
        "sentenceId": "S024",
        "order": 24,
        "category": "让步转折与条件对比",
        "fullSentence": "While early industrialists viewed wetland marshes merely as unproductive wastelands awaiting drainage, contemporary hydrologists recognize these sponges as indispensable buffers against catastrophic river flooding.",
        "segments": [
            {"text": "While early industrialists viewed wetland marshes merely as unproductive wastelands awaiting drainage,", "grammarRole": "modifier"},
            {"text": "contemporary hydrologists", "grammarRole": "subject"},
            {"text": "recognize", "grammarRole": "verb"},
            {"text": "these sponges", "grammarRole": "object"},
            {"text": "as indispensable buffers against catastrophic river flooding.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "While early industrialists",
            "viewed wetland marshes",
            "merely as unproductive wastelands awaiting drainage,",
            "contemporary hydrologists recognize these sponges",
            "as indispensable buffers",
            "against catastrophic river flooding."
        ],
        "zhTranslation": "早期实业家仅仅把沼泽湿地视为等待排干的无产荒地，而当代水文学家则将这些天然海绵体公认为抵御灾难性河流洪水的不可或缺屏障。",
        "analysisTip": "句首 While 此处不表『当……时』，而表『尽管/然而（古今认知对比）』；重心落在后半句主干：Contemporary hydrologists recognize these sponges as buffers。",
        "keyVocab": [
            {"word": "drainage", "zh": "n. 排水，排干"},
            {"word": "indispensable", "zh": "adj. 不可或缺的"},
            {"word": "buffer", "zh": "n. 缓冲物，天然屏障"}
        ]
    },
    {
        "sentenceId": "S025",
        "order": 25,
        "category": "让步转折与条件对比",
        "fullSentence": "Provided that museum display cases maintain strictly stable relative humidity throughout seasonal fluctuations, fragile papyrus scrolls can endure public exhibition without measurable fibre degradation.",
        "segments": [
            {"text": "Provided that museum display cases maintain strictly stable relative humidity throughout seasonal fluctuations,", "grammarRole": "modifier"},
            {"text": "fragile papyrus scrolls", "grammarRole": "subject"},
            {"text": "can endure", "grammarRole": "verb"},
            {"text": "public exhibition", "grammarRole": "object"},
            {"text": "without measurable fibre degradation.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Provided that museum display cases",
            "maintain strictly stable relative humidity",
            "throughout seasonal fluctuations,",
            "fragile papyrus scrolls",
            "can endure public exhibition",
            "without measurable fibre degradation."
        ],
        "zhTranslation": "只要博物馆展柜在季节波动期间保持严格稳定的相对湿度，脆弱的纸莎草卷轴就能经受公开展出而不出现可测量的纤维退化。",
        "analysisTip": "Provided that (= as long as / on condition that) 引导严格前提条件状语从句，TRUE/FALSE 题常把『在满足某前提下可行』偷换成『无条件可行』！",
        "keyVocab": [
            {"word": "humidity", "zh": "n. 湿度"},
            {"word": "fluctuation", "zh": "n. 波动，起伏"},
            {"word": "degradation", "zh": "n. 退化，降解"}
        ]
    },
    {
        "sentenceId": "S026",
        "order": 26,
        "category": "让步转折与条件对比",
        "fullSentence": "Even though artificial lighting extends productive working hours inside modern factories, nocturnal exposure to short-wavelength blue spectra disrupts human melatonin secretion and circadian rhythms.",
        "segments": [
            {"text": "Even though artificial lighting extends productive working hours inside modern factories,", "grammarRole": "modifier"},
            {"text": "nocturnal exposure", "grammarRole": "subject"},
            {"text": "to short-wavelength blue spectra", "grammarRole": "modifier"},
            {"text": "disrupts", "grammarRole": "verb"},
            {"text": "human melatonin secretion and circadian rhythms.", "grammarRole": "object"}
        ],
        "chunks": [
            "Even though artificial lighting",
            "extends productive working hours",
            "inside modern factories,",
            "nocturnal exposure",
            "to short-wavelength blue spectra",
            "disrupts human melatonin secretion",
            "and circadian rhythms."
        ],
        "zhTranslation": "尽管人造照明延长了现代工厂内的有效工时，但夜间暴露于短波蓝光光谱会扰乱人体褪黑素分泌与昼夜节律。",
        "analysisTip": "Even though 让步从句退居次位，主句核心主干：Nocturnal exposure disrupts melatonin secretion and circadian rhythms。",
        "keyVocab": [
            {"word": "nocturnal", "zh": "adj. 夜间的"},
            {"word": "secretion", "zh": "n. 分泌"},
            {"word": "circadian", "zh": "adj. 昼夜节律的"}
        ]
    },
    {
        "sentenceId": "S027",
        "order": 27,
        "category": "让步转折与条件对比",
        "fullSentence": "Regardless of how accurately meteorological supercomputers forecast cyclone trajectories days ahead, coastal casualties remain unacceptably high whenever evacuation warnings fail to reach isolated fishing villages.",
        "segments": [
            {"text": "Regardless of how accurately meteorological supercomputers forecast cyclone trajectories days ahead,", "grammarRole": "modifier"},
            {"text": "coastal casualties", "grammarRole": "subject"},
            {"text": "remain", "grammarRole": "verb"},
            {"text": "unacceptably high", "grammarRole": "object"},
            {"text": "whenever evacuation warnings fail to reach isolated fishing villages.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Regardless of how accurately",
            "meteorological supercomputers",
            "forecast cyclone trajectories days ahead,",
            "coastal casualties remain unacceptably high",
            "whenever evacuation warnings",
            "fail to reach isolated fishing villages."
        ],
        "zhTranslation": "无论气象超级计算机提前数天预测气旋轨迹有多精准，只要疏散警报未能传达至偏远渔村，沿海伤亡人数依然居高不下。",
        "analysisTip": "Regardless of how...（无论多么……）引导让步状语，句末 whenever... 引导时间/条件状语，夹在中间的 5 词才是主干：Coastal casualties remain unacceptably high。",
        "keyVocab": [
            {"word": "meteorological", "zh": "adj. 气象学的"},
            {"word": "trajectory", "zh": "n. 轨迹，路径"},
            {"word": "evacuation", "zh": "n. 疏散，撤离"}
        ]
    },
    {
        "sentenceId": "S028",
        "order": 28,
        "category": "让步转折与条件对比",
        "fullSentence": "Rather than eradicating forest fires altogether, indigenous land managers historically ignited controlled low-intensity burns so that dry underbrush could never accumulate into catastrophic crown blazes.",
        "segments": [
            {"text": "Rather than eradicating forest fires altogether,", "grammarRole": "modifier"},
            {"text": "indigenous land managers", "grammarRole": "subject"},
            {"text": "historically", "grammarRole": "modifier"},
            {"text": "ignited", "grammarRole": "verb"},
            {"text": "controlled low-intensity burns", "grammarRole": "object"},
            {"text": "so that dry underbrush could never accumulate into catastrophic crown blazes.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Rather than eradicating forest fires altogether,",
            "indigenous land managers",
            "historically ignited",
            "controlled low-intensity burns",
            "so that dry underbrush",
            "could never accumulate",
            "into catastrophic crown blazes."
        ],
        "zhTranslation": "原住民土地管理者历史上并非彻底扑灭一切森林火灾，而是主动点燃受控的低强度火烧，使干燥灌木丛永远无法堆积成毁灭性的树冠大火。",
        "analysisTip": "Rather than...（并非……而是……）在句首排除旧做法，主句 Managers ignited controlled burns 是实际做法，so that 引出防火目的。",
        "keyVocab": [
            {"word": "eradicate", "zh": "v. 根除，彻底消灭"},
            {"word": "indigenous", "zh": "adj. 原住民的，本土的"},
            {"word": "accumulate", "zh": "v. 堆积，积累"}
        ]
    },
    {
        "sentenceId": "S029",
        "order": 29,
        "category": "让步转折与条件对比",
        "fullSentence": "In contrast to rigid concrete seawalls that deflect wave energy onto neighbouring beaches, restored mangrove belts dissipate storm surges while trapping nutrient-rich estuarine sediment.",
        "segments": [
            {"text": "In contrast to rigid concrete seawalls that deflect wave energy onto neighbouring beaches,", "grammarRole": "modifier"},
            {"text": "restored mangrove belts", "grammarRole": "subject"},
            {"text": "dissipate", "grammarRole": "verb"},
            {"text": "storm surges", "grammarRole": "object"},
            {"text": "while trapping nutrient-rich estuarine sediment.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "In contrast to rigid concrete seawalls",
            "that deflect wave energy",
            "onto neighbouring beaches,",
            "restored mangrove belts",
            "dissipate storm surges",
            "while trapping nutrient-rich estuarine sediment."
        ],
        "zhTranslation": "与将波浪能量折射到邻近海滩的刚性混凝土海堤截然不同，修复后的红树林带能够消散风暴潮，同时截留富含营养的河口沉积物。",
        "analysisTip": "In contrast to... 介词短语内部还套了一个 that 定语从句修饰海堤；读到逗号立刻切换到真正主角：Restored mangrove belts dissipate storm surges。",
        "keyVocab": [
            {"word": "deflect", "zh": "v. 使偏转，折射"},
            {"word": "dissipate", "zh": "v. 消散，驱散"},
            {"word": "sediment", "zh": "n. 沉积物，泥沙"}
        ]
    },
    {
        "sentenceId": "S030",
        "order": 30,
        "category": "让步转折与条件对比",
        "fullSentence": "Notwithstanding substantial reductions in manufacturing costs over the past decade, utility-scale battery storage remains economically unviable unless grid operators reward rapid peak-hour frequency stabilization.",
        "segments": [
            {"text": "Notwithstanding substantial reductions in manufacturing costs over the past decade,", "grammarRole": "modifier"},
            {"text": "utility-scale battery storage", "grammarRole": "subject"},
            {"text": "remains", "grammarRole": "verb"},
            {"text": "economically unviable", "grammarRole": "object"},
            {"text": "unless grid operators reward rapid peak-hour frequency stabilization.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Notwithstanding substantial reductions",
            "in manufacturing costs",
            "over the past decade,",
            "utility-scale battery storage",
            "remains economically unviable",
            "unless grid operators reward",
            "rapid peak-hour frequency stabilization."
        ],
        "zhTranslation": "尽管过去十年制造成本大幅下降，但除非电网运营商对用电高峰期的快速频率稳定服务给予经济回报，否则公用事业级电池储能在经济上仍不可行。",
        "analysisTip": "Notwithstanding 是剑桥 C1 级学术介词，完全等同于 Despite（尽管）；主干系表结构极精炼：Battery storage remains economically unviable。",
        "keyVocab": [
            {"word": "notwithstanding", "zh": "prep. 尽管，虽然"},
            {"word": "unviable", "zh": "adj. 不可行的，无法维持的"},
            {"word": "stabilization", "zh": "n. 稳定化"}
        ]
    },
    {
        "sentenceId": "S031",
        "order": 31,
        "category": "让步转折与条件对比",
        "fullSentence": "Even if global carbon emissions plateau within the coming decade, thermal inertia stored across deep ocean layers will continue driving gradual sea-level expansion for centuries.",
        "segments": [
            {"text": "Even if global carbon emissions plateau within the coming decade,", "grammarRole": "modifier"},
            {"text": "thermal inertia", "grammarRole": "subject"},
            {"text": "stored across deep ocean layers", "grammarRole": "modifier"},
            {"text": "will continue driving", "grammarRole": "verb"},
            {"text": "gradual sea-level expansion", "grammarRole": "object"},
            {"text": "for centuries.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Even if global carbon emissions",
            "plateau within the coming decade,",
            "thermal inertia",
            "stored across deep ocean layers",
            "will continue driving",
            "gradual sea-level expansion for centuries."
        ],
        "zhTranslation": "即便全球碳排放在未来十年内趋于平稳，深海层中蓄积的热惯性仍将在数百年间持续推动海平面缓慢扩张上升。",
        "analysisTip": "注意 plateau 此处作动词（趋于平缓）；Even if 假设让步退后，主句核心：Thermal inertia will continue driving sea-level expansion。",
        "keyVocab": [
            {"word": "plateau", "zh": "v. 趋于平稳，达到稳定期"},
            {"word": "thermal", "zh": "adj. 热量的，热能的"},
            {"word": "inertia", "zh": "n. 惯性，惰性"}
        ]
    },
    {
        "sentenceId": "S032",
        "order": 32,
        "category": "让步转折与条件对比",
        "fullSentence": "In spite of meticulous conservation efforts inside zoological breeding centres, captive-born predators frequently falter after release because they lack culturally transmitted hunting strategies.",
        "segments": [
            {"text": "In spite of meticulous conservation efforts inside zoological breeding centres,", "grammarRole": "modifier"},
            {"text": "captive-born predators", "grammarRole": "subject"},
            {"text": "frequently", "grammarRole": "modifier"},
            {"text": "falter", "grammarRole": "verb"},
            {"text": "after release", "grammarRole": "modifier"},
            {"text": "because they lack culturally transmitted hunting strategies.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "In spite of meticulous conservation efforts",
            "inside zoological breeding centres,",
            "captive-born predators",
            "frequently falter after release",
            "because they lack",
            "culturally transmitted hunting strategies."
        ],
        "zhTranslation": "尽管动物繁育中心付出了细致入微的保护努力，人工圈养出生的掠食者在放归野外后仍屡屡受挫，因为它们缺乏由群体文化传承的捕猎策略。",
        "analysisTip": "In spite of 让步状语 + 主句（Captive-born predators falter）+ because 原因状语，三段逻辑清晰交代『为何人工繁育放归难成功』。",
        "keyVocab": [
            {"word": "meticulous", "zh": "adj. 细致入微的，一丝不苟的"},
            {"word": "captive", "zh": "adj. 圈养的，捕获的"},
            {"word": "falter", "zh": "v. 受挫，表现不佳"}
        ]
    },
    {
        "sentenceId": "S033",
        "order": 33,
        "category": "让步转折与条件对比",
        "fullSentence": "While phonetic alphabets represent individual spoken consonants and vowels economically, logographic writing systems allow speakers of mutually unintelligible dialects to share identical written texts.",
        "segments": [
            {"text": "While phonetic alphabets represent individual spoken consonants and vowels economically,", "grammarRole": "modifier"},
            {"text": "logographic writing systems", "grammarRole": "subject"},
            {"text": "allow", "grammarRole": "verb"},
            {"text": "speakers of mutually unintelligible dialects", "grammarRole": "object"},
            {"text": "to share identical written texts.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "While phonetic alphabets",
            "represent individual spoken consonants and vowels economically,",
            "logographic writing systems",
            "allow speakers",
            "of mutually unintelligible dialects",
            "to share identical written texts."
        ],
        "zhTranslation": "表音字母能经济高效地记录单个口语辅音和元音，而表意文字系统则让操着彼此无法听懂方言的人们能够共享完全相同的书面文本。",
        "analysisTip": "语言学高频话题：While 对比表音文字（phonetic alphabets）与表意文字（logographic systems），主句核心：Logographic systems allow speakers to share texts。",
        "keyVocab": [
            {"word": "consonant", "zh": "n. 辅音"},
            {"word": "unintelligible", "zh": "adj. 难以理解的，听不懂的"},
            {"word": "dialect", "zh": "n. 方言"}
        ]
    },
    {
        "sentenceId": "S034",
        "order": 34,
        "category": "让步转折与条件对比",
        "fullSentence": "As long as municipal procurement rules evaluate construction tenders solely by upfront capital expenditure, contractors have scant incentive to incorporate durable low-carbon timber materials.",
        "segments": [
            {"text": "As long as municipal procurement rules evaluate construction tenders solely by upfront capital expenditure,", "grammarRole": "modifier"},
            {"text": "contractors", "grammarRole": "subject"},
            {"text": "have", "grammarRole": "verb"},
            {"text": "scant incentive", "grammarRole": "object"},
            {"text": "to incorporate durable low-carbon timber materials.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "As long as municipal procurement rules",
            "evaluate construction tenders",
            "solely by upfront capital expenditure,",
            "contractors have scant incentive",
            "to incorporate durable low-carbon timber materials."
        ],
        "zhTranslation": "只要市政采购规则仅仅依据前期资本支出来评估建筑招标，承包商就几乎没有动力去采用耐用的低碳木材原料。",
        "analysisTip": "注意隐蔽否定词 scant（极少的，几乎没有 = little / hardly any）！As long as 条件句指出制度病根，主干：Contractors have scant incentive。",
        "keyVocab": [
            {"word": "procurement", "zh": "n. 政府或企业采购"},
            {"word": "upfront", "zh": "adj. 前期的，预付的"},
            {"word": "scant", "zh": "adj. 极少的，不足的"}
        ]
    },
    {
        "sentenceId": "S035",
        "order": 35,
        "category": "让步转折与条件对比",
        "fullSentence": "Precision drip irrigation dramatically reduces agricultural water wastage per hectare; nevertheless, total basin consumption often rises when farmers expand cultivation onto previously fallow desert margins.",
        "segments": [
            {"text": "Precision drip irrigation dramatically reduces agricultural water wastage per hectare;", "grammarRole": "modifier"},
            {"text": "nevertheless,", "grammarRole": "connector"},
            {"text": "total basin consumption", "grammarRole": "subject"},
            {"text": "often", "grammarRole": "modifier"},
            {"text": "rises", "grammarRole": "verb"},
            {"text": "when farmers expand cultivation onto previously fallow desert margins.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Precision drip irrigation",
            "dramatically reduces agricultural water wastage per hectare;",
            "nevertheless, total basin consumption",
            "often rises",
            "when farmers expand cultivation",
            "onto previously fallow desert margins."
        ],
        "zhTranslation": "精准滴灌技术大幅减少了每公顷农业用水浪费；然而，当农民将耕种面积扩大到原先休耕的沙漠边缘时，整个流域的总耗水量往往反而上升。",
        "analysisTip": "分号 + nevertheless（然而）构成强转折，揭示著名的『节水反弹悖论』：前半句每公顷省水是真，后半句总耗水量上升（consumption rises）才是核心结论！",
        "keyVocab": [
            {"word": "irrigation", "zh": "n. 灌溉"},
            {"word": "hectare", "zh": "n. 公顷"},
            {"word": "fallow", "zh": "adj. 休耕的，未耕种的"}
        ]
    },
    {
        "sentenceId": "S036",
        "order": 36,
        "category": "让步转折与条件对比",
        "fullSentence": "Although early steamships consumed prodigious quantities of coal compared with clipper sailing vessels, predictable arrival schedules quickly enabled steam liners to dominate perishable mail contracts.",
        "segments": [
            {"text": "Although early steamships consumed prodigious quantities of coal compared with clipper sailing vessels,", "grammarRole": "modifier"},
            {"text": "predictable arrival schedules", "grammarRole": "subject"},
            {"text": "quickly", "grammarRole": "modifier"},
            {"text": "enabled", "grammarRole": "verb"},
            {"text": "steam liners", "grammarRole": "object"},
            {"text": "to dominate perishable mail contracts.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Although early steamships",
            "consumed prodigious quantities of coal",
            "compared with clipper sailing vessels,",
            "predictable arrival schedules",
            "quickly enabled steam liners",
            "to dominate perishable mail contracts."
        ],
        "zhTranslation": "尽管与快速帆船相比，早期蒸汽船消耗惊人数量的煤炭，但可预测的到港时刻表很快就使蒸汽班轮垄断了时效性邮件与易腐货物合同。",
        "analysisTip": "Although 承认蒸汽船耗煤巨大的缺点，主句立刻给出其胜出的真正王牌：Predictable arrival schedules enabled steam liners to dominate contracts。",
        "keyVocab": [
            {"word": "prodigious", "zh": "adj. 巨大的，惊人的"},
            {"word": "vessel", "zh": "n. 船只，舰艇"},
            {"word": "perishable", "zh": "adj. 易腐烂的，时效性强的"}
        ]
    },
    {
        "sentenceId": "S037",
        "order": 37,
        "category": "让步转折与条件对比",
        "fullSentence": "Unless clinical trials recruit participants across diverse demographic and genetic backgrounds, subtle adverse drug reactions affecting specific subpopulations may remain undetected until widespread prescription begins.",
        "segments": [
            {"text": "Unless clinical trials recruit participants across diverse demographic and genetic backgrounds,", "grammarRole": "modifier"},
            {"text": "subtle adverse drug reactions", "grammarRole": "subject"},
            {"text": "affecting specific subpopulations", "grammarRole": "modifier"},
            {"text": "may remain", "grammarRole": "verb"},
            {"text": "undetected", "grammarRole": "object"},
            {"text": "until widespread prescription begins.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Unless clinical trials recruit participants",
            "across diverse demographic and genetic backgrounds,",
            "subtle adverse drug reactions",
            "affecting specific subpopulations",
            "may remain undetected",
            "until widespread prescription begins."
        ],
        "zhTranslation": "除非临床试验招募来自不同人口统计特征与遗传背景的受试者，否则影响特定亚群体的细微药物不良反应可能在广泛处方应用开始前一直未被察觉。",
        "analysisTip": "Unless (= If...not) 引导反面条件，主句主语 reactions 后带 affecting... 分词修饰，核心系表主干：Adverse drug reactions may remain undetected。",
        "keyVocab": [
            {"word": "demographic", "zh": "adj. 人口统计学的"},
            {"word": "adverse", "zh": "adj. 不良的，有害的"},
            {"word": "prescription", "zh": "n. 处方，开药"}
        ]
    },
    {
        "sentenceId": "S038",
        "order": 38,
        "category": "让步转折与条件对比",
        "fullSentence": "Whereas adult learners typically analyse foreign grammar rules consciously before speaking, young children internalize complex syntactic patterns effortlessly through repetitive social interaction.",
        "segments": [
            {"text": "Whereas adult learners typically analyse foreign grammar rules consciously before speaking,", "grammarRole": "modifier"},
            {"text": "young children", "grammarRole": "subject"},
            {"text": "internalize", "grammarRole": "verb"},
            {"text": "complex syntactic patterns", "grammarRole": "object"},
            {"text": "effortlessly through repetitive social interaction.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Whereas adult learners",
            "typically analyse foreign grammar rules",
            "consciously before speaking,",
            "young children internalize",
            "complex syntactic patterns",
            "effortlessly through repetitive social interaction."
        ],
        "zhTranslation": "成年学习者通常在开口前有意识地分析外语语法规则，而幼童则通过重复性的社交互动毫不费力地内化复杂的句法模式。",
        "analysisTip": "Whereas 精准构建成人（consciously 有意识分析）与幼童（effortlessly 无意识内化）的二元对比，主干：Young children internalize syntactic patterns。",
        "keyVocab": [
            {"word": "internalize", "zh": "v. 内化，吸收"},
            {"word": "syntactic", "zh": "adj. 句法的"},
            {"word": "effortlessly", "zh": "adv. 毫不费力地"}
        ]
    },
    {
        "sentenceId": "S039",
        "order": 39,
        "category": "让步转折与条件对比",
        "fullSentence": "Albeit celebrated initially as miracle pest-control agents, persistent organochlorine insecticides gradually bioaccumulated up food chains until predatory raptors suffered catastrophic eggshell thinning.",
        "segments": [
            {"text": "Albeit celebrated initially as miracle pest-control agents,", "grammarRole": "modifier"},
            {"text": "persistent organochlorine insecticides", "grammarRole": "subject"},
            {"text": "gradually", "grammarRole": "modifier"},
            {"text": "bioaccumulated", "grammarRole": "verb"},
            {"text": "up food chains until predatory raptors suffered catastrophic eggshell thinning.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Albeit celebrated initially",
            "as miracle pest-control agents,",
            "persistent organochlorine insecticides",
            "gradually bioaccumulated up food chains",
            "until predatory raptors",
            "suffered catastrophic eggshell thinning."
        ],
        "zhTranslation": "尽管最初被誉为神奇的害虫防治药剂，持久性有机氯杀虫剂却沿着食物链逐步生物富集，直至猛禽遭遇灾难性的蛋壳变薄危机。",
        "analysisTip": "Albeit (= although) 常直接接过去分词短语（Albeit celebrated... = Although they were celebrated...）作浓缩让步状语，短小精悍、阅读极高频！",
        "keyVocab": [
            {"word": "albeit", "zh": "conj. 尽管，虽然"},
            {"word": "persistent", "zh": "adj. 持久残留的，持续的"},
            {"word": "predatory", "zh": "adj. 捕食性的，食肉的"}
        ]
    },
    {
        "sentenceId": "S040",
        "order": 40,
        "category": "让步转折与条件对比",
        "fullSentence": "Remote sensing satellites measure canopy greenness across vast rainforest basins effortlessly, yet ground-based botanical transects remain irreplaceable for assessing understorey species richness.",
        "segments": [
            {"text": "Remote sensing satellites measure canopy greenness across vast rainforest basins effortlessly,", "grammarRole": "modifier"},
            {"text": "yet", "grammarRole": "connector"},
            {"text": "ground-based botanical transects", "grammarRole": "subject"},
            {"text": "remain", "grammarRole": "verb"},
            {"text": "irreplaceable", "grammarRole": "object"},
            {"text": "for assessing understorey species richness.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Remote sensing satellites",
            "measure canopy greenness",
            "across vast rainforest basins effortlessly,",
            "yet ground-based botanical transects",
            "remain irreplaceable",
            "for assessing understorey species richness."
        ],
        "zhTranslation": "遥感卫星能够轻而易举地测量广阔雨林盆地的树冠绿度，然而在评估林下层物种丰富度方面，地面植物样带调查依然不可替代。",
        "analysisTip": "句中逗号 + yet（然而 = but / nevertheless）是阅读最高频转折路标：前半句夸卫星厉害只是让步，yet 之后 transects remain irreplaceable 才是考点重心！",
        "keyVocab": [
            {"word": "canopy", "zh": "n. 森林树冠层"},
            {"word": "irreplaceable", "zh": "adj. 不可替代的"},
            {"word": "understorey", "zh": "n. 林下植被层"}
        ]
    },

    # ==================== 03. 非谓语分词浓缩结构 (S041 - S060) ====================
    {
        "sentenceId": "S041",
        "order": 41,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Deprived of annual silt deposits once delivered by seasonal Nile inundations, coastal delta farmlands now require artificial phosphate fertilizers to sustain staple wheat yields.",
        "segments": [
            {"text": "Deprived of annual silt deposits once delivered by seasonal Nile inundations,", "grammarRole": "modifier"},
            {"text": "coastal delta farmlands", "grammarRole": "subject"},
            {"text": "now", "grammarRole": "modifier"},
            {"text": "require", "grammarRole": "verb"},
            {"text": "artificial phosphate fertilizers", "grammarRole": "object"},
            {"text": "to sustain staple wheat yields.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Deprived of annual silt deposits",
            "once delivered by seasonal Nile inundations,",
            "coastal delta farmlands",
            "now require artificial phosphate fertilizers",
            "to sustain staple wheat yields."
        ],
        "zhTranslation": "由于失去了曾由尼罗河季节性泛滥带来的年度淤泥沉积，沿海三角洲农田如今需要人工磷肥来维持主食小麦产量。",
        "analysisTip": "句首过去分词短语 Deprived of...（被剥夺了……）表被动原因，逻辑主语即逗号后的 farmlands；其内部还嵌有 delivered by... 二级分词修饰 silt deposits！",
        "keyVocab": [
            {"word": "deprive", "zh": "v. 剥夺，使丧失"},
            {"word": "silt", "zh": "n. 淤泥，泥沙"},
            {"word": "inundation", "zh": "n. 泛滥，洪水淹没"}
        ]
    },
    {
        "sentenceId": "S042",
        "order": 42,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Drawing upon more than three decades of tree-ring scar records across subarctic boreal spruce forests, dendrochronologists reconstructed historical wildfire frequencies with unprecedented regional precision.",
        "segments": [
            {"text": "Drawing upon more than three decades of tree-ring scar records across subarctic boreal spruce forests,", "grammarRole": "modifier"},
            {"text": "dendrochronologists", "grammarRole": "subject"},
            {"text": "reconstructed", "grammarRole": "verb"},
            {"text": "historical wildfire frequencies", "grammarRole": "object"},
            {"text": "with unprecedented regional precision.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Drawing upon more than three decades",
            "of tree-ring scar records",
            "across subarctic boreal spruce forests,",
            "dendrochronologists reconstructed",
            "historical wildfire frequencies",
            "with unprecedented regional precision."
        ],
        "zhTranslation": "凭借北方云杉林长达三十年的树皮年轮记录，树木年代学家以前所未有的区域精度重建了历史野火发生频率。",
        "analysisTip": "句首现在分词短语 Drawing upon...（借助/利用……）表示主语主动采用的研究手段，读完逗号直奔核心：Dendrochronologists reconstructed wildfire frequencies。",
        "keyVocab": [
            {"word": "draw upon", "zh": "phr. 利用，凭借"},
            {"word": "boreal", "zh": "adj. 北方针叶林带的"},
            {"word": "unprecedented", "zh": "adj. 史无前例的"}
        ]
    },
    {
        "sentenceId": "S043",
        "order": 43,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Bronze ingots salvaged from Late Bronze Age shipwrecks off southern Turkey bear Cypriot mining isotopes, confirming extensive maritime metal trade across eastern Mediterranean kingdoms.",
        "segments": [
            {"text": "Bronze ingots", "grammarRole": "subject"},
            {"text": "salvaged from Late Bronze Age shipwrecks off southern Turkey", "grammarRole": "modifier"},
            {"text": "bear", "grammarRole": "verb"},
            {"text": "Cypriot mining isotopes,", "grammarRole": "object"},
            {"text": "confirming extensive maritime metal trade across eastern Mediterranean kingdoms.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Bronze ingots",
            "salvaged from Late Bronze Age shipwrecks",
            "off southern Turkey",
            "bear Cypriot mining isotopes,",
            "confirming extensive maritime metal trade",
            "across eastern Mediterranean kingdoms."
        ],
        "zhTranslation": "从土耳其南部海域晚青铜时代沉船中打捞出的青铜锭带有塞浦路斯矿区同位素特征，从而证实了东地中海各王国之间广泛的海上金属贸易。",
        "analysisTip": "千万别把 salvaged 当谓语（如果它是谓语后面就没有宾语了）！它是过去分词修饰青铜锭，真正的谓语是 bear（带有），句尾 confirming... 现在分词作结果状语。",
        "keyVocab": [
            {"word": "ingot", "zh": "n. 金属锭，铸块"},
            {"word": "salvage", "zh": "v. 打捞，抢救"},
            {"word": "maritime", "zh": "adj. 海上的，海事的"}
        ]
    },
    {
        "sentenceId": "S044",
        "order": 44,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Once dismissed by orthodox twentieth-century neurologists as structurally fixed after adolescence, adult mammalian brains continuously reorganize complex synaptic pathways following intensive sensorimotor skill training.",
        "segments": [
            {"text": "Once dismissed by orthodox twentieth-century neurologists as structurally fixed after adolescence,", "grammarRole": "modifier"},
            {"text": "adult mammalian brains", "grammarRole": "subject"},
            {"text": "continuously", "grammarRole": "modifier"},
            {"text": "reorganize", "grammarRole": "verb"},
            {"text": "complex synaptic pathways", "grammarRole": "object"},
            {"text": "following intensive sensorimotor skill training.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Once dismissed by orthodox twentieth-century neurologists",
            "as structurally fixed after adolescence,",
            "adult mammalian brains",
            "continuously reorganize complex synaptic pathways",
            "following intensive sensorimotor skill training."
        ],
        "zhTranslation": "成年哺乳动物的大脑曾被传统神经学家轻视为青春期后结构便固定不变，但实际上在经过高强度感觉运动训练后会持续重组突触通路。",
        "analysisTip": "Once + 过去分词（Once dismissed as... 曾被认为/摒弃为……）是剑桥科普文最爱的『欲扬先抑』开篇模板，逗号后才是科学新真相！",
        "keyVocab": [
            {"word": "orthodox", "zh": "adj. 传统的，正统的"},
            {"word": "mammalian", "zh": "adj. 哺乳动物的"},
            {"word": "synaptic", "zh": "adj. 神经突触的"}
        ]
    },
    {
        "sentenceId": "S045",
        "order": 45,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "With mountain glaciers retreating rapidly across the upper Indus catchment, downstream irrigation districts face erratic spring meltwater surges followed by acute late-summer shortages.",
        "segments": [
            {"text": "With mountain glaciers retreating rapidly across the upper Indus catchment,", "grammarRole": "modifier"},
            {"text": "downstream irrigation districts", "grammarRole": "subject"},
            {"text": "face", "grammarRole": "verb"},
            {"text": "erratic spring meltwater surges", "grammarRole": "object"},
            {"text": "followed by acute late-summer shortages.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "With mountain glaciers retreating rapidly",
            "across the upper Indus catchment,",
            "downstream irrigation districts",
            "face erratic spring meltwater surges",
            "followed by acute late-summer shortages."
        ],
        "zhTranslation": "随着印度河上游集水区的高山冰川迅速消退，下游灌区面临着春季融水激增无常、紧接着夏末严重缺水的双重困境。",
        "analysisTip": "『With + 名词 + 现在分词』（With glaciers retreating...）独立主格结构表伴随原因，句末 followed by... 过去分词表先后衔接，也是图表小作文满分句型！",
        "keyVocab": [
            {"word": "retreat", "zh": "v. 消退，后退"},
            {"word": "catchment", "zh": "n. 集水区，流域"},
            {"word": "erratic", "zh": "adj. 不稳定的，反常的"}
        ]
    },
    {
        "sentenceId": "S046",
        "order": 46,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Engineered from cross-laminated softwood panels prefabricated off-site, contemporary timber high-rises slash construction noise while locking atmospheric carbon inside structural beams for decades.",
        "segments": [
            {"text": "Engineered from cross-laminated softwood panels prefabricated off-site,", "grammarRole": "modifier"},
            {"text": "contemporary timber high-rises", "grammarRole": "subject"},
            {"text": "slash", "grammarRole": "verb"},
            {"text": "construction noise", "grammarRole": "object"},
            {"text": "while locking atmospheric carbon inside structural beams for decades.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Engineered from cross-laminated softwood panels",
            "prefabricated off-site,",
            "contemporary timber high-rises",
            "slash construction noise",
            "while locking atmospheric carbon",
            "inside structural beams for decades."
        ],
        "zhTranslation": "当代木结构高层建筑采用场外预制的交错层压软木板材建造而成，在大幅削减施工噪音的同时，还能将大气碳锁定在结构梁内长达数十年。",
        "analysisTip": "句首 Engineered from... 与其内嵌的 prefabricated off-site 均为过去分词修饰主语 high-rises，句末 while locking... 分词表同步伴随优势。",
        "keyVocab": [
            {"word": "prefabricate", "zh": "v. 预制"},
            {"word": "slash", "zh": "v. 大幅削减"},
            {"word": "beam", "zh": "n. 横梁，结构梁"}
        ]
    },
    {
        "sentenceId": "S047",
        "order": 47,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Confronted with acute labour shortages after fourteenth-century epidemic outbreaks, European estate owners replaced feudal serf obligations with cash wages and labour-saving watermills.",
        "segments": [
            {"text": "Confronted with acute labour shortages after fourteenth-century epidemic outbreaks,", "grammarRole": "modifier"},
            {"text": "European estate owners", "grammarRole": "subject"},
            {"text": "replaced", "grammarRole": "verb"},
            {"text": "feudal serf obligations", "grammarRole": "object"},
            {"text": "with cash wages and labour-saving watermills.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Confronted with acute labour shortages",
            "after fourteenth-century epidemic outbreaks,",
            "European estate owners",
            "replaced feudal serf obligations",
            "with cash wages and labour-saving watermills."
        ],
        "zhTranslation": "面对十四世纪疫情爆发后的严重劳动力短缺，欧洲庄园主用现金工资和节省劳力的水磨取代了封建农奴劳役制度。",
        "analysisTip": "Confronted with / Faced with（面对……）过去分词置于句首作背景原因状语，核心动作是 replace A with B（用 B 取代 A）。",
        "keyVocab": [
            {"word": "confronted with", "zh": "phr. 面临，面对"},
            {"word": "epidemic", "zh": "n. 流行病，疫情"},
            {"word": "obligation", "zh": "n. 义务，劳役"}
        ]
    },
    {
        "sentenceId": "S048",
        "order": 48,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Subterranean African termites cultivate specialized symbiotic fungus gardens inside intricately ventilated mud mounds, maintaining remarkably constant interior temperatures despite scorching midday desert heat outside.",
        "segments": [
            {"text": "Subterranean African termites", "grammarRole": "subject"},
            {"text": "cultivate", "grammarRole": "verb"},
            {"text": "specialized symbiotic fungus gardens", "grammarRole": "object"},
            {"text": "inside intricately ventilated mud mounds,", "grammarRole": "modifier"},
            {"text": "maintaining remarkably constant interior temperatures despite scorching midday desert heat outside.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Subterranean African termites",
            "cultivate specialized symbiotic fungus gardens",
            "inside intricately ventilated mud mounds,",
            "maintaining remarkably constant interior temperatures",
            "despite scorching midday desert heat outside."
        ],
        "zhTranslation": "地下白蚁在通风良好的泥土蚁丘内培育专门的真菌园，即便外部正午酷热难耐，也能维持恒定的内部温度。",
        "analysisTip": "前半句 SVO 主干完整（Termites cultivate fungus gardens），逗号后 maintaining... 现在分词短语补充说明通风蚁丘带来的恒温效果。",
        "keyVocab": [
            {"word": "cultivate", "zh": "v. 培育，耕作"},
            {"word": "ventilated", "zh": "adj. 通风的"},
            {"word": "scorching", "zh": "adj. 酷热的，灼热的"}
        ]
    },
    {
        "sentenceId": "S049",
        "order": 49,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Shielded from lethal solar ultraviolet radiation beneath thick layers of iron-rich regolith, ancient Martian subsurface brines could theoretically have harboured resilient extremophile microbial communities.",
        "segments": [
            {"text": "Shielded from lethal solar ultraviolet radiation beneath thick layers of iron-rich regolith,", "grammarRole": "modifier"},
            {"text": "ancient Martian subsurface brines", "grammarRole": "subject"},
            {"text": "could theoretically have harboured", "grammarRole": "verb"},
            {"text": "resilient extremophile microbial communities.", "grammarRole": "object"}
        ],
        "chunks": [
            "Shielded from lethal solar ultraviolet radiation",
            "beneath thick layers of iron-rich regolith,",
            "ancient Martian subsurface brines",
            "could theoretically have harboured",
            "resilient extremophile microbial communities."
        ],
        "zhTranslation": "在富含铁质的风化层厚层之下免受紫外线辐射侵害的古老火星地下卤水，理论上曾可能孕育过嗜极微生物群落。",
        "analysisTip": "Shielded from...（受保护而免遭……）过去分词作原因/条件状语，谓语 could have harboured（过去本可能孕育过，注意 harbour 作动词意为『庇护/孕育』）！",
        "keyVocab": [
            {"word": "shield", "zh": "v. 遮挡，保护"},
            {"word": "ultraviolet", "zh": "adj. 紫外线的"},
            {"word": "harbour", "zh": "v. 孕育，藏有，庇护"}
        ]
    },
    {
        "sentenceId": "S050",
        "order": 50,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Invasive zebra mussels introduced inadvertently via transoceanic ballast tanks clog municipal intake pipes, costing Great Lakes water utilities millions annually in mechanical clearing.",
        "segments": [
            {"text": "Invasive zebra mussels", "grammarRole": "subject"},
            {"text": "introduced inadvertently via transoceanic ballast tanks", "grammarRole": "modifier"},
            {"text": "clog", "grammarRole": "verb"},
            {"text": "municipal intake pipes,", "grammarRole": "object"},
            {"text": "costing Great Lakes water utilities millions annually in mechanical clearing.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Invasive zebra mussels",
            "introduced inadvertently",
            "via transoceanic ballast tanks",
            "clog municipal intake pipes,",
            "costing Great Lakes water utilities",
            "millions annually in mechanical clearing."
        ],
        "zhTranslation": "通过远洋船舶压载水舱无意间引入的入侵斑马贻贝堵塞了市政取水管道，使五大湖区供水公司每年耗费数百万美元进行机械清淤。",
        "analysisTip": "典型『前有 -ed 后置定语、后有 -ing 结果状语』三明治结构：括掉 introduced...tanks 和 costing...clearing，中间只剩 5 词核心：Zebra mussels clog intake pipes！",
        "keyVocab": [
            {"word": "invasive", "zh": "adj. 入侵的"},
            {"word": "inadvertently", "zh": "adv. 无意地，不经意间"},
            {"word": "clog", "zh": "v. 堵塞，阻塞"}
        ]
    },
    {
        "sentenceId": "S051",
        "order": 51,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Prompted by catastrophic collapses in North Atlantic cod stocks during the early nineties, maritime nations established satellite-monitored exclusion zones protecting offshore spawning grounds.",
        "segments": [
            {"text": "Prompted by catastrophic collapses in North Atlantic cod stocks during the early nineties,", "grammarRole": "modifier"},
            {"text": "maritime nations", "grammarRole": "subject"},
            {"text": "established", "grammarRole": "verb"},
            {"text": "satellite-monitored exclusion zones", "grammarRole": "object"},
            {"text": "protecting offshore spawning grounds.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Prompted by catastrophic collapses",
            "in North Atlantic cod stocks",
            "during the early nineties,",
            "maritime nations established",
            "satellite-monitored exclusion zones",
            "protecting offshore spawning grounds."
        ],
        "zhTranslation": "受九十年代初北大西洋鳕鱼种群灾难性崩溃的触动，各海洋国家建立了由卫星监控的禁渔区，以保护近海产卵场。",
        "analysisTip": "句首 Prompted by...（受……促使/触发）是因果题高频同义替换锚点，句尾 protecting... 现在分词修饰禁渔区功能；主干：Maritime nations established exclusion zones。",
        "keyVocab": [
            {"word": "prompt", "zh": "v. 促使，触发"},
            {"word": "exclusion", "zh": "n. 排除，禁入"},
            {"word": "spawning", "zh": "n. 产卵"}
        ]
    },
    {
        "sentenceId": "S052",
        "order": 52,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Operating silently hundreds of metres beneath polar pack ice, autonomous profiling floats transmit real-time salinity measurements whenever they surface briefly between winter storms.",
        "segments": [
            {"text": "Operating silently hundreds of metres beneath polar pack ice,", "grammarRole": "modifier"},
            {"text": "autonomous profiling floats", "grammarRole": "subject"},
            {"text": "transmit", "grammarRole": "verb"},
            {"text": "real-time salinity measurements", "grammarRole": "object"},
            {"text": "whenever they surface briefly between winter storms.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Operating silently hundreds of metres",
            "beneath polar pack ice,",
            "autonomous profiling floats",
            "transmit real-time salinity measurements",
            "whenever they surface briefly",
            "between winter storms."
        ],
        "zhTranslation": "在极地浮冰下方数百米处静默运行的自主剖面浮标，每当在冬季风暴间隙短暂浮出水面时，就会传输实时盐度测量数据。",
        "analysisTip": "句首 Operating... 现在分词描绘主语浮标的工作状态，注意 whenever 从句里的 surface 此处作动词（浮出水面）！主干：Autonomous floats transmit salinity measurements。",
        "keyVocab": [
            {"word": "autonomous", "zh": "adj. 自主运行的，自治的"},
            {"word": "salinity", "zh": "n. 盐度"},
            {"word": "surface", "zh": "v. 浮出水面"}
        ]
    },
    {
        "sentenceId": "S053",
        "order": 53,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Ceramic amphorae unearthed along western Indian coastlines contain Mediterranean olive-oil residues, demonstrating direct monsoon-driven shipping routes connecting Roman Egypt with Malabar ports.",
        "segments": [
            {"text": "Ceramic amphorae", "grammarRole": "subject"},
            {"text": "unearthed along western Indian coastlines", "grammarRole": "modifier"},
            {"text": "contain", "grammarRole": "verb"},
            {"text": "Mediterranean olive-oil residues,", "grammarRole": "object"},
            {"text": "demonstrating direct monsoon-driven shipping routes connecting Roman Egypt with Malabar ports.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Ceramic amphorae",
            "unearthed along western Indian coastlines",
            "contain Mediterranean olive-oil residues,",
            "demonstrating direct monsoon-driven shipping routes",
            "connecting Roman Egypt with Malabar ports."
        ],
        "zhTranslation": "在印度西海岸出土的陶制双耳瓶含有地中海橄榄油残留物，证实了连接罗马统治下的埃及与马拉巴尔港口的季风直航贸易航线。",
        "analysisTip": "三处分词各司其职：unearthed... 过去分词修饰主语陶瓶，demonstrating... 现在分词表推论结果，connecting... 现在分词修饰航线；主干：Ceramic amphorae contain residues。",
        "keyVocab": [
            {"word": "ceramic", "zh": "adj. 陶瓷的"},
            {"word": "unearth", "zh": "v. 发掘，出土"},
            {"word": "residue", "zh": "n. 残留物"}
        ]
    },
    {
        "sentenceId": "S054",
        "order": 54,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Having exhausted easily accessible surface coal seams by the mid-eighteenth century, British colliery proprietors invested heavily in atmospheric steam pumps to drain flooded deep shafts.",
        "segments": [
            {"text": "Having exhausted easily accessible surface coal seams by the mid-eighteenth century,", "grammarRole": "modifier"},
            {"text": "British colliery proprietors", "grammarRole": "subject"},
            {"text": "invested", "grammarRole": "verb"},
            {"text": "heavily", "grammarRole": "modifier"},
            {"text": "in atmospheric steam pumps to drain flooded deep shafts.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Having exhausted easily accessible surface coal seams",
            "by the mid-eighteenth century,",
            "British colliery proprietors",
            "invested heavily in atmospheric steam pumps",
            "to drain flooded deep shafts."
        ],
        "zhTranslation": "到十八世纪中叶耗尽了易于开采的地表煤层之后，英国煤矿主大力投资大气蒸汽抽水泵，以排干积水的深层矿井。",
        "analysisTip": "『Having + 过去分词』（Having exhausted...）是现在分词的完成式，明确强调『先耗尽浅层煤，后投资抽水机』的时间先后与因果链条！",
        "keyVocab": [
            {"word": "exhaust", "zh": "v. 耗尽，用光"},
            {"word": "proprietor", "zh": "n. 业主，所有人"},
            {"word": "shaft", "zh": "n. 矿井竖井"}
        ]
    },
    {
        "sentenceId": "S055",
        "order": 55,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Left unchecked by natural bark-beetle predators during mild winters, pest outbreaks sweep rapidly across drought-stressed pine plantations, turning vast carbon sinks into net emission sources.",
        "segments": [
            {"text": "Left unchecked by natural bark-beetle predators during mild winters,", "grammarRole": "modifier"},
            {"text": "pest outbreaks", "grammarRole": "subject"},
            {"text": "sweep", "grammarRole": "verb"},
            {"text": "rapidly across drought-stressed pine plantations,", "grammarRole": "modifier"},
            {"text": "turning vast carbon sinks into net emission sources.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Left unchecked by natural bark-beetle predators",
            "during mild winters,",
            "pest outbreaks sweep rapidly",
            "across drought-stressed pine plantations,",
            "turning vast carbon sinks",
            "into net emission sources."
        ],
        "zhTranslation": "在暖冬期间失去了天敌对树皮甲虫的天然制衡后，虫害迅速席卷受干旱胁迫的松树林场，将巨大的碳汇转变为净碳排放源。",
        "analysisTip": "句首 Left unchecked...（未受遏制）过去分词作条件/原因，句尾 turning A into B 现在分词作自然结果，主干简练有力：Pest outbreaks sweep across plantations。",
        "keyVocab": [
            {"word": "unchecked", "zh": "adj. 未受遏制的，放任的"},
            {"word": "outbreak", "zh": "n. （虫害、疫情）爆发"},
            {"word": "carbon sink", "zh": "n. 碳汇"}
        ]
    },
    {
        "sentenceId": "S056",
        "order": 56,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Equipped with upward-facing bioluminescent organs precisely matching faint downwelling ocean moonlight, mesopelagic hatchetfish effectively erase their own dark silhouettes from upward-looking deep-sea predators below.",
        "segments": [
            {"text": "Equipped with upward-facing bioluminescent organs precisely matching faint downwelling ocean moonlight,", "grammarRole": "modifier"},
            {"text": "mesopelagic hatchetfish", "grammarRole": "subject"},
            {"text": "effectively", "grammarRole": "modifier"},
            {"text": "erase", "grammarRole": "verb"},
            {"text": "their own dark silhouettes", "grammarRole": "object"},
            {"text": "from upward-looking deep-sea predators below.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Equipped with upward-facing bioluminescent organs",
            "precisely matching faint downwelling ocean moonlight,",
            "mesopelagic hatchetfish",
            "effectively erase their own dark silhouettes",
            "from upward-looking deep-sea predators below."
        ],
        "zhTranslation": "中层带斧头鱼长有与微弱下行月光亮度相匹配的生物发光器官，从而在向上窥视的深海掠食者眼中抹去自身的剪影轮廓。",
        "analysisTip": "Equipped with...（配备有……）内嵌 matching... 现在分词修饰发光器官；生词 mesopelagic hatchetfish 只需认出 fish 即可抓稳主干：Hatchetfish erase their own silhouettes。",
        "keyVocab": [
            {"word": "bioluminescent", "zh": "adj. 生物发光的"},
            {"word": "faint", "zh": "adj. 微弱的"},
            {"word": "silhouette", "zh": "n. 剪影，轮廓"}
        ]
    },
    {
        "sentenceId": "S057",
        "order": 57,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Spanning more than four thousand kilometres along steep Andean ridges, Inca stone highways relied on braided grass suspension bridges rather than wheeled transport.",
        "segments": [
            {"text": "Spanning more than four thousand kilometres along steep Andean ridges,", "grammarRole": "modifier"},
            {"text": "Inca stone highways", "grammarRole": "subject"},
            {"text": "relied", "grammarRole": "verb"},
            {"text": "on braided grass suspension bridges rather than wheeled transport.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Spanning more than four thousand kilometres",
            "along steep Andean ridges,",
            "Inca stone highways",
            "relied on braided grass suspension bridges",
            "rather than wheeled transport."
        ],
        "zhTranslation": "印加石砌驿道沿着陡峭的安第斯山脊绵延四千多公里，依靠编织草索吊桥而非轮式交通工具连接通行。",
        "analysisTip": "句首 Spanning...（横跨/绵延……）修饰逗号后的主语 Inca stone highways，主干动词短语 relied on...rather than... 直接锁定正误判断考点。",
        "keyVocab": [
            {"word": "span", "zh": "v. 横跨，绵延"},
            {"word": "ridge", "zh": "n. 山脊"},
            {"word": "suspension bridge", "zh": "n. 吊桥，悬索桥"}
        ]
    },
    {
        "sentenceId": "S058",
        "order": 58,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "With household refrigeration becoming affordable across post-war suburbs, daily neighbourhood shopping trips gave way to weekly bulk purchases stored inside domestic freezers.",
        "segments": [
            {"text": "With household refrigeration becoming affordable across post-war suburbs,", "grammarRole": "modifier"},
            {"text": "daily neighbourhood shopping trips", "grammarRole": "subject"},
            {"text": "gave way to", "grammarRole": "verb"},
            {"text": "weekly bulk purchases", "grammarRole": "object"},
            {"text": "stored inside domestic freezers.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "With household refrigeration becoming affordable",
            "across post-war suburbs,",
            "daily neighbourhood shopping trips",
            "gave way to weekly bulk purchases",
            "stored inside domestic freezers."
        ],
        "zhTranslation": "随着家用制冷设备在战后郊区变得经济实惠，每日社区采购逐渐被储存在家用冰柜里的每周大宗采购所取代。",
        "analysisTip": "With + 名词 + becoming... 作背景趋势状语，主句短语动词 gave way to（让位于/被……取代）注意方向：A gave way to B 意味着 B 取代了 A！",
        "keyVocab": [
            {"word": "refrigeration", "zh": "n. 制冷，冷藏技术"},
            {"word": "give way to", "zh": "phr. 让位于，被……取代"},
            {"word": "bulk", "zh": "adj. 大宗的，批量的"}
        ]
    },
    {
        "sentenceId": "S059",
        "order": 59,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Analysing microscopic phytoliths trapped inside calcified dental plaque on Neanderthal molars, paleoanthropologists proved that Ice Age hominins cooked starchy wild tubers alongside big-game meat.",
        "segments": [
            {"text": "Analysing microscopic phytoliths trapped inside calcified dental plaque on Neanderthal molars,", "grammarRole": "modifier"},
            {"text": "paleoanthropologists", "grammarRole": "subject"},
            {"text": "proved", "grammarRole": "verb"},
            {"text": "that Ice Age hominins cooked starchy wild tubers alongside big-game meat.", "grammarRole": "object"}
        ],
        "chunks": [
            "Analysing microscopic phytoliths",
            "trapped inside calcified dental plaque",
            "on Neanderthal molars,",
            "paleoanthropologists proved",
            "that Ice Age hominins cooked",
            "starchy wild tubers alongside big-game meat."
        ],
        "zhTranslation": "通过分析被困在尼安德特人臼齿钙化牙菌斑中的微观植硅体，古人类学家证实冰河时代的古人类除大型猎物肉类外还烹食富含淀粉的野生块茎。",
        "analysisTip": "句首 Analysing... 现在分词内嵌 trapped inside... 过去分词，修饰研究证据；逗号后主句极清晰：Paleoanthropologists proved that...（宾语从句）。",
        "keyVocab": [
            {"word": "calcified", "zh": "adj. 钙化的"},
            {"word": "plaque", "zh": "n. 牙菌斑；牌匾"},
            {"word": "tuber", "zh": "n. 块茎作物（如薯类）"}
        ]
    },
    {
        "sentenceId": "S060",
        "order": 60,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Triggered by sudden undersea landslide displacements along continental shelves, tsunami waves travel imperceptibly across deep basins before towering violently over shallow coastal bays.",
        "segments": [
            {"text": "Triggered by sudden undersea landslide displacements along continental shelves,", "grammarRole": "modifier"},
            {"text": "tsunami waves", "grammarRole": "subject"},
            {"text": "travel", "grammarRole": "verb"},
            {"text": "imperceptibly across deep basins", "grammarRole": "modifier"},
            {"text": "before towering violently over shallow coastal bays.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Triggered by sudden undersea landslide displacements",
            "along continental shelves,",
            "tsunami waves travel imperceptibly",
            "across deep basins",
            "before towering violently",
            "over shallow coastal bays."
        ],
        "zhTranslation": "由大陆架突发海底滑坡位移触发的海啸波，在深海盆地中不易察觉地穿行，随后在浅水海湾上空猛烈掀起巨浪。",
        "analysisTip": "句首 Triggered by... 交代海啸成因，句尾 before towering...（介词 + 动名词/分词）交代近岸剧变，注意 tower 此处作动词（高耸掀起）！",
        "keyVocab": [
            {"word": "displacement", "zh": "n. 位移，排开"},
            {"word": "imperceptibly", "zh": "adv. 不易察觉地"},
            {"word": "continental shelf", "zh": "n. 大陆架"}
        ]
    },

    # ==================== 04. 被动语态与客观形式主语 (S061 - S080) ====================
    {
        "sentenceId": "S061",
        "order": 61,
        "category": "被动语态与客观形式主语",
        "fullSentence": "It was long assumed by classical economists that individual consumers evaluate every purchasing decision through strictly rational cost-benefit calculations unaffected by social peer pressure.",
        "segments": [
            {"text": "It", "grammarRole": "subject"},
            {"text": "was long assumed", "grammarRole": "verb"},
            {"text": "by classical economists", "grammarRole": "modifier"},
            {"text": "that individual consumers evaluate every purchasing decision through strictly rational cost-benefit calculations unaffected by social peer pressure.", "grammarRole": "object"}
        ],
        "chunks": [
            "It was long assumed",
            "by classical economists",
            "that individual consumers",
            "evaluate every purchasing decision",
            "through strictly rational cost-benefit calculations",
            "unaffected by social peer pressure."
        ],
        "zhTranslation": "古典经济学家长期以来假定，个体消费者在评估每一项购买决策时都遵循严格理性的成本效益计算，而不受同伴社会压力影响。",
        "analysisTip": "剑桥经典『靶子句』：凡见到 It was long assumed / thought / believed that...（过去人们长期以为……），下文 99% 会出现转折推翻这一旧假设！",
        "keyVocab": [
            {"word": "assume", "zh": "v. 假定，想当然认为"},
            {"word": "rational", "zh": "adj. 理性的"},
            {"word": "unaffected", "zh": "adj. 不受影响的"}
        ]
    },
    {
        "sentenceId": "S062",
        "order": 62,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Vast tracts of lowland peat bog across northern Europe have been systematically drained since the seventeenth century to create arable pastures and commercial forestry plantations.",
        "segments": [
            {"text": "Vast tracts of lowland peat bog", "grammarRole": "subject"},
            {"text": "across northern Europe", "grammarRole": "modifier"},
            {"text": "have been systematically drained", "grammarRole": "verb"},
            {"text": "since the seventeenth century", "grammarRole": "modifier"},
            {"text": "to create arable pastures and commercial forestry plantations.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Vast tracts of lowland peat bog",
            "across northern Europe",
            "have been systematically drained",
            "since the seventeenth century",
            "to create arable pastures",
            "and commercial forestry plantations."
        ],
        "zhTranslation": "自十七世纪以来，北欧大片低地泥炭沼泽被系统性地排干，以开辟可耕牧场和商业林业种植园。",
        "analysisTip": "现在完成时被动语态 have been systematically drained 省去了宽泛施事者（人类/农户），凸显受事主语 peat bog 持续至今的改造状态与目的（to create...）。",
        "keyVocab": [
            {"word": "tract", "zh": "n. 大片土地"},
            {"word": "peat bog", "zh": "n. 泥炭沼泽"},
            {"word": "arable", "zh": "adj. 可耕种的"}
        ]
    },
    {
        "sentenceId": "S063",
        "order": 63,
        "category": "被动语态与客观形式主语",
        "fullSentence": "It remains fiercely debated among evolutionary anthropologists whether symbolic cave painting emerged abruptly through genetic mutation or accumulated gradually across dispersed African populations.",
        "segments": [
            {"text": "It", "grammarRole": "subject"},
            {"text": "remains fiercely debated", "grammarRole": "verb"},
            {"text": "among evolutionary anthropologists", "grammarRole": "modifier"},
            {"text": "whether symbolic cave painting emerged abruptly through genetic mutation or accumulated gradually across dispersed African populations.", "grammarRole": "object"}
        ],
        "chunks": [
            "It remains fiercely debated",
            "among evolutionary anthropologists",
            "whether symbolic cave painting",
            "emerged abruptly through genetic mutation",
            "or accumulated gradually",
            "across dispersed African populations."
        ],
        "zhTranslation": "进化人类学家之间仍在激烈争论：象征性洞穴壁画究竟是通过基因突变骤然涌现的，还是在分散的非洲人群中逐步积累演进而来的。",
        "analysisTip": "形式主语 It 避免头重脚轻，真正的主语是后面 whether...or...（究竟是 A 还是 B）引导的名词性从句；遇到 debated 说明学界尚无定论（常对应 NOT GIVEN 陷阱）！",
        "keyVocab": [
            {"word": "symbolic", "zh": "adj. 象征性的，符号的"},
            {"word": "mutation", "zh": "n. 基因突变"},
            {"word": "dispersed", "zh": "adj. 分散的，散布的"}
        ]
    },
    {
        "sentenceId": "S064",
        "order": 64,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Submarine canyons incised deeply into continental margins are now known to funnel oxygen-rich surface currents and organic detritus down toward abyssal benthic ecosystems.",
        "segments": [
            {"text": "Submarine canyons", "grammarRole": "subject"},
            {"text": "incised deeply into continental margins", "grammarRole": "modifier"},
            {"text": "are now known to funnel", "grammarRole": "verb"},
            {"text": "oxygen-rich surface currents and organic detritus", "grammarRole": "object"},
            {"text": "down toward abyssal benthic ecosystems.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Submarine canyons",
            "incised deeply into continental margins",
            "are now known to funnel",
            "oxygen-rich surface currents and organic detritus",
            "down toward abyssal benthic ecosystems."
        ],
        "zhTranslation": "深深切入大陆边缘的海底峡谷，如今已知能够将富氧表层洋流与有机碎屑像漏斗一样向下输送至深海海底生态系统。",
        "analysisTip": "『主语 + be known / thought / shown to do』（如今已知能够……）是英语最地道的客观学术被动结构，注意 funnel 此处名词活用作动词（像漏斗般汇聚输送）！",
        "keyVocab": [
            {"word": "submarine", "zh": "adj. 海底的；n. 潜艇"},
            {"word": "funnel", "zh": "v. 汇聚输送；n. 漏斗"},
            {"word": "detritus", "zh": "n. 碎屑，残骸"}
        ]
    },
    {
        "sentenceId": "S065",
        "order": 65,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Standardized shipping containers made it economically feasible for component manufacturers dispersed across three continents to coordinate just-in-time assembly schedules with minimal warehouse inventory.",
        "segments": [
            {"text": "Standardized shipping containers", "grammarRole": "subject"},
            {"text": "made", "grammarRole": "verb"},
            {"text": "it", "grammarRole": "object"},
            {"text": "economically feasible for component manufacturers dispersed across three continents to coordinate just-in-time assembly schedules with minimal warehouse inventory.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Standardized shipping containers",
            "made it economically feasible",
            "for component manufacturers",
            "dispersed across three continents",
            "to coordinate just-in-time assembly schedules",
            "with minimal warehouse inventory."
        ],
        "zhTranslation": "标准化货运集装箱使得分散在三大洲的零部件制造商在保持极低仓库库存的同时协调准时制组装计划在经济上成为可能。",
        "analysisTip": "高分写作必背『make + it（形式宾语）+ adj. + for sb. to do（真正宾语）』结构！因为 for manufacturers...to coordinate... 太长，先用 it 占住宾语位置。",
        "keyVocab": [
            {"word": "standardized", "zh": "adj. 标准化的"},
            {"word": "feasible", "zh": "adj. 可行的"},
            {"word": "inventory", "zh": "n. 库存，存货"}
        ]
    },
    {
        "sentenceId": "S066",
        "order": 66,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Nearly forty per cent of edible horticultural produce harvested on smallholder farms is estimated to be lost before reaching urban retail markets owing to inadequate cold-chain transport.",
        "segments": [
            {"text": "Nearly forty per cent of edible horticultural produce", "grammarRole": "subject"},
            {"text": "harvested on smallholder farms", "grammarRole": "modifier"},
            {"text": "is estimated to be lost", "grammarRole": "verb"},
            {"text": "before reaching urban retail markets", "grammarRole": "modifier"},
            {"text": "owing to inadequate cold-chain transport.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Nearly forty per cent",
            "of edible horticultural produce",
            "harvested on smallholder farms",
            "is estimated to be lost",
            "before reaching urban retail markets",
            "owing to inadequate cold-chain transport."
        ],
        "zhTranslation": "据估计，小农户农场收获的可食用园艺农产品中，有近四成因冷链运输不足而在抵达城市零售市场之前损耗殆尽。",
        "analysisTip": "双重被动浓缩谓语 is estimated to be lost（据估计被损耗），主语后带 harvested... 过去分词修饰，句末 owing to（由于）引出损耗根源。",
        "keyVocab": [
            {"word": "edible", "zh": "adj. 可食用的"},
            {"word": "horticultural", "zh": "adj. 园艺学的"},
            {"word": "inadequate", "zh": "adj. 不足的，不充分的"}
        ]
    },
    {
        "sentenceId": "S067",
        "order": 67,
        "category": "被动语态与客观形式主语",
        "fullSentence": "It has been conclusively demonstrated through double-blind clinical trials that early dietary exposure to peanut proteins substantially lowers childhood allergy incidence among high-risk infants.",
        "segments": [
            {"text": "It", "grammarRole": "subject"},
            {"text": "has been conclusively demonstrated", "grammarRole": "verb"},
            {"text": "through double-blind clinical trials", "grammarRole": "modifier"},
            {"text": "that early dietary exposure to peanut proteins substantially lowers childhood allergy incidence among high-risk infants.", "grammarRole": "object"}
        ],
        "chunks": [
            "It has been conclusively demonstrated",
            "through double-blind clinical trials",
            "that early dietary exposure",
            "to peanut proteins",
            "substantially lowers childhood allergy incidence",
            "among high-risk infants."
        ],
        "zhTranslation": "双盲临床试验已确凿证实，早期饮食接触花生蛋白能显著降低高危婴儿的儿童期过敏发病率。",
        "analysisTip": "与 It was assumed 相反，It has been conclusively demonstrated that...（已被确凿证实……）标志着权威科学定论，that 从句内即为阅读核心事实考点！",
        "keyVocab": [
            {"word": "conclusively", "zh": "adv. 确凿地，决定性地"},
            {"word": "dietary", "zh": "adj. 饮食的"},
            {"word": "incidence", "zh": "n. 发病率，发生率"}
        ]
    },
    {
        "sentenceId": "S068",
        "order": 68,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Disused Victorian brick railway viaducts cutting across post-industrial inner cities are increasingly being repurposed into elevated linear public parks planted with drought-tolerant native perennials.",
        "segments": [
            {"text": "Disused Victorian brick railway viaducts", "grammarRole": "subject"},
            {"text": "cutting across post-industrial inner cities", "grammarRole": "modifier"},
            {"text": "are increasingly being repurposed", "grammarRole": "verb"},
            {"text": "into elevated linear public parks planted with drought-tolerant native perennials.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Disused Victorian brick railway viaducts",
            "cutting across post-industrial inner cities",
            "are increasingly being repurposed",
            "into elevated linear public parks",
            "planted with drought-tolerant native perennials."
        ],
        "zhTranslation": "横跨后工业时代内城区的废弃铁路高架桥，正越来越多地被改造成种植着耐旱本土多年生植物的空中线性公园。",
        "analysisTip": "现在进行时被动语态 are increasingly being repurposed (into...) 生动表达『正在被越来越多地改造为……』，听力地图题和建筑阅读均极高频！",
        "keyVocab": [
            {"word": "disused", "zh": "adj. 废弃不用的"},
            {"word": "repurpose", "zh": "v. 改变用途，重新利用"},
            {"word": "elevated", "zh": "adj. 高架的，抬高的"}
        ]
    },
    {
        "sentenceId": "S069",
        "order": 69,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Dramatic declines in European house-sparrow populations over the past four decades cannot be attributed to a single agricultural chemical or urban architectural change alone.",
        "segments": [
            {"text": "Dramatic declines", "grammarRole": "subject"},
            {"text": "in European house-sparrow populations over the past four decades", "grammarRole": "modifier"},
            {"text": "cannot be attributed", "grammarRole": "verb"},
            {"text": "to a single agricultural chemical or urban architectural change alone.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Dramatic declines",
            "in European house-sparrow populations",
            "over the past four decades",
            "cannot be attributed",
            "to a single agricultural chemical",
            "or urban architectural change alone."
        ],
        "zhTranslation": "过去四十年间欧洲家麻雀种群数量的急剧下降，不能仅仅归因于某一种单一的农用化学品或城市建筑形态变化。",
        "analysisTip": "情态动词被动结构 cannot be attributed to...alone（不能仅仅归因于……）是雅思阅读多项原因题的经典结论句：排除单一归因，强调多因素共同作用。",
        "keyVocab": [
            {"word": "dramatic", "zh": "adj. 急剧的，引人注目的"},
            {"word": "attribute to", "zh": "phr. 把……归因于"},
            {"word": "architectural", "zh": "adj. 建筑学的"}
        ]
    },
    {
        "sentenceId": "S070",
        "order": 70,
        "category": "被动语态与客观形式主语",
        "fullSentence": "It is imperative for coastal megacities built atop subsiding river deltas to restrict unregulated groundwater extraction before saltwater intrusion contaminates municipal drinking aquifers.",
        "segments": [
            {"text": "It", "grammarRole": "subject"},
            {"text": "is", "grammarRole": "verb"},
            {"text": "imperative", "grammarRole": "object"},
            {"text": "for coastal megacities built atop subsiding river deltas to restrict unregulated groundwater extraction before saltwater intrusion contaminates municipal drinking aquifers.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "It is imperative",
            "for coastal megacities",
            "built atop subsiding river deltas",
            "to restrict unregulated groundwater extraction",
            "before saltwater intrusion",
            "contaminates municipal drinking aquifers."
        ],
        "zhTranslation": "对于建在下沉河流三角洲之上的沿海特大城市而言，在海水倒灌污染市政饮用含水层之前限制无序地下水开采已是当务之急。",
        "analysisTip": "『It is imperative for sb. to do sth.』（对某人而言做某事迫在眉睫）既是阅读政策建议句常客，也是写作 Task 2 提出解决方案的 7.5 分利器！",
        "keyVocab": [
            {"word": "imperative", "zh": "adj. 迫切必要的"},
            {"word": "subside", "zh": "v. 沉降，下陷"},
            {"word": "contaminate", "zh": "v. 污染"}
        ]
    },
    {
        "sentenceId": "S071",
        "order": 71,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Medieval guild apprenticeships were rigidly regulated by municipal charters so that artisanal trade secrets and metallurgical quality standards could be preserved across generations.",
        "segments": [
            {"text": "Medieval guild apprenticeships", "grammarRole": "subject"},
            {"text": "were rigidly regulated", "grammarRole": "verb"},
            {"text": "by municipal charters", "grammarRole": "modifier"},
            {"text": "so that artisanal trade secrets and metallurgical quality standards could be preserved across generations.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Medieval guild apprenticeships",
            "were rigidly regulated",
            "by municipal charters",
            "so that artisanal trade secrets",
            "and metallurgical quality standards",
            "could be preserved across generations."
        ],
        "zhTranslation": "中世纪行会学徒制受市政特许状严格规管，以便手工艺商业机密与冶金质量标准能够世代得以保存传承。",
        "analysisTip": "主句与 so that 目的状语从句双双采用被动语态（were regulated / could be preserved），客观严谨地呈现制度设计与工艺传承的因果闭环。",
        "keyVocab": [
            {"word": "rigidly", "zh": "adv. 严格地，死板地"},
            {"word": "charter", "zh": "n. 特许状，宪章"},
            {"word": "artisanal", "zh": "adj. 手工艺的"}
        ]
    },
    {
        "sentenceId": "S072",
        "order": 72,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Short-term cereal productivity gains achieved through intensive mechanical deep-ploughing tillage must be weighed carefully against irreversible long-term soil compaction and accelerated organic-carbon oxidation.",
        "segments": [
            {"text": "Short-term cereal productivity gains", "grammarRole": "subject"},
            {"text": "achieved through intensive mechanical deep-ploughing tillage", "grammarRole": "modifier"},
            {"text": "must be weighed", "grammarRole": "verb"},
            {"text": "carefully", "grammarRole": "modifier"},
            {"text": "against irreversible long-term soil compaction and accelerated organic-carbon oxidation.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Short-term cereal productivity gains",
            "achieved through intensive mechanical deep-ploughing tillage",
            "must be weighed carefully",
            "against irreversible long-term soil compaction",
            "and accelerated organic-carbon oxidation."
        ],
        "zhTranslation": "通过高强度深耕作业所取得的短期生产力收益，必须与长期土壤板结及有机碳加速氧化的代价加以审慎权衡。",
        "analysisTip": "be weighed against（与……相权衡）是雅思学术议论文与阅读评估段核心搭配，achieved through... 为过去分词修饰主语 gains。",
        "keyVocab": [
            {"word": "tillage", "zh": "n. 耕作，犁地"},
            {"word": "weigh against", "zh": "phr. 与……权衡对比"},
            {"word": "compaction", "zh": "n. 压实，板结"}
        ]
    },
    {
        "sentenceId": "S073",
        "order": 73,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Polynesian double-hulled voyaging canoes are believed to have navigated thousands of open-ocean miles using wave-refraction patterns, star compasses, and seabird flight paths.",
        "segments": [
            {"text": "Polynesian double-hulled voyaging canoes", "grammarRole": "subject"},
            {"text": "are believed to have navigated", "grammarRole": "verb"},
            {"text": "thousands of open-ocean miles", "grammarRole": "object"},
            {"text": "using wave-refraction patterns, star compasses, and seabird flight paths.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Polynesian double-hulled voyaging canoes",
            "are believed to have navigated",
            "thousands of open-ocean miles",
            "using wave-refraction patterns,",
            "star compasses, and seabird flight paths."
        ],
        "zhTranslation": "波利尼西亚双体远航独木舟被认为曾利用波浪折射规律、星盘方位与海鸟飞行路径，在远洋上航行了数千英里。",
        "analysisTip": "注意不定式完成式『are believed to have navigated』：are believed 是现在的学界看法，to have navigated 表示远航动作发生在遥远的过去！",
        "keyVocab": [
            {"word": "voyaging", "zh": "adj. 远航的"},
            {"word": "navigate", "zh": "v. 航行，导航"},
            {"word": "refraction", "zh": "n. 折射"}
        ]
    },
    {
        "sentenceId": "S074",
        "order": 74,
        "category": "被动语态与客观形式主语",
        "fullSentence": "It was not until high-resolution electron microscopy became widely available in the mid-twentieth century that viral capsid geometries could be visualized directly.",
        "segments": [
            {"text": "It", "grammarRole": "subject"},
            {"text": "was", "grammarRole": "verb"},
            {"text": "not until high-resolution electron microscopy became widely available in the mid-twentieth century", "grammarRole": "modifier"},
            {"text": "that viral capsid geometries could be visualized directly.", "grammarRole": "object"}
        ],
        "chunks": [
            "It was not until",
            "high-resolution electron microscopy",
            "became widely available",
            "in the mid-twentieth century",
            "that viral capsid geometries",
            "could be visualized directly."
        ],
        "zhTranslation": "直到二十世纪中叶高分辨率电子显微镜广泛普及之后，病毒衣壳的几何结构才得以被直接可视化观测。",
        "analysisTip": "『It was not until A that B』（直到 A 发生，B 才实现）融合了形式强调结构与被动语态：意味着在二十世纪中叶之前，人们无法直接看到病毒结构（时间分水岭必考）！",
        "keyVocab": [
            {"word": "high-resolution", "zh": "adj. 高分辨率的"},
            {"word": "geometry", "zh": "n. 几何结构"},
            {"word": "visualize", "zh": "v. 使可视化，观测到"}
        ]
    },
    {
        "sentenceId": "S075",
        "order": 75,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Countless vernacular dialects spoken across isolated mountain valleys are projected to vanish within two generations unless bilingual community archives receive sustained institutional funding.",
        "segments": [
            {"text": "Countless vernacular dialects", "grammarRole": "subject"},
            {"text": "spoken across isolated mountain valleys", "grammarRole": "modifier"},
            {"text": "are projected to vanish", "grammarRole": "verb"},
            {"text": "within two generations", "grammarRole": "modifier"},
            {"text": "unless bilingual community archives receive sustained institutional funding.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Countless vernacular dialects",
            "spoken across isolated mountain valleys",
            "are projected to vanish",
            "within two generations",
            "unless bilingual community archives",
            "receive sustained institutional funding."
        ],
        "zhTranslation": "除非双语社区档案馆获得持续的机构资金支持，否则在偏远山谷中使用的无数本土方言预计将在两代人之内消亡。",
        "analysisTip": "are projected to vanish（预计将消亡，project 作动词意为『预测/推算』），spoken across... 过去分词修饰方言，unless 引出挽救条件。",
        "keyVocab": [
            {"word": "vernacular", "zh": "adj. 本土方言的，白话的"},
            {"word": "project", "zh": "v. 预测，推算"},
            {"word": "sustained", "zh": "adj. 持续不断的"}
        ]
    },
    {
        "sentenceId": "S076",
        "order": 76,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Microscopic plastic fibres shed from synthetic winter garments during domestic laundering have been detected inside remote alpine snowpacks thousands of kilometres from cities.",
        "segments": [
            {"text": "Microscopic plastic fibres", "grammarRole": "subject"},
            {"text": "shed from synthetic winter garments during domestic laundering", "grammarRole": "modifier"},
            {"text": "have been detected", "grammarRole": "verb"},
            {"text": "inside remote alpine snowpacks thousands of kilometres from cities.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Microscopic plastic fibres",
            "shed from synthetic winter garments",
            "during domestic laundering",
            "have been detected",
            "inside remote alpine snowpacks",
            "thousands of kilometres from cities."
        ],
        "zhTranslation": "家庭洗涤过程中从合成纤维冬衣上脱落的微塑料纤维，已在距离城市数千公里外的偏远高山积雪层中被检测出来。",
        "analysisTip": "注意不规则动词 shed 的三态同形（shed-shed-shed）：此处 shed from... 是过去分词作后置定语（从冬衣上脱落的），真正谓语是 have been detected！",
        "keyVocab": [
            {"word": "shed", "zh": "v. 脱落，散发"},
            {"word": "garment", "zh": "n. 服装，衣物"},
            {"word": "alpine", "zh": "adj. 高山的"}
        ]
    },
    {
        "sentenceId": "S077",
        "order": 77,
        "category": "被动语态与客观形式主语",
        "fullSentence": "It is increasingly recognized by geriatric clinicians that regular resistance exercise preserves skeletal muscle density far more effectively than passive nutritional supplementation alone.",
        "segments": [
            {"text": "It", "grammarRole": "subject"},
            {"text": "is increasingly recognized", "grammarRole": "verb"},
            {"text": "by geriatric clinicians", "grammarRole": "modifier"},
            {"text": "that regular resistance exercise preserves skeletal muscle density far more effectively than passive nutritional supplementation alone.", "grammarRole": "object"}
        ],
        "chunks": [
            "It is increasingly recognized",
            "by geriatric clinicians",
            "that regular resistance exercise",
            "preserves skeletal muscle density",
            "far more effectively",
            "than passive nutritional supplementation alone."
        ],
        "zhTranslation": "老年医学临床医生越来越普遍地认识到，规律的抗阻运动在维持骨骼肌密度方面远比单纯依赖被动营养补充剂有效得多。",
        "analysisTip": "It is increasingly recognized that...（人们日益认识到……）代表当代主流积极共识，that 从句内含比较级 far more effectively than...，直接锁定考点。",
        "keyVocab": [
            {"word": "geriatric", "zh": "adj. 老年医学的"},
            {"word": "skeletal", "zh": "adj. 骨骼的"},
            {"word": "supplementation", "zh": "n. 补充，增补剂"}
        ]
    },
    {
        "sentenceId": "S078",
        "order": 78,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Wild vanilla orchids native to Mesoamerican cloud forests must be pollinated manually on commercial overseas plantations because their specialized stingless-bee partners live exclusively in Mexico.",
        "segments": [
            {"text": "Wild vanilla orchids", "grammarRole": "subject"},
            {"text": "native to Mesoamerican cloud forests", "grammarRole": "modifier"},
            {"text": "must be pollinated", "grammarRole": "verb"},
            {"text": "manually on commercial overseas plantations", "grammarRole": "modifier"},
            {"text": "because their specialized stingless-bee partners live exclusively in Mexico.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Wild vanilla orchids",
            "native to Mesoamerican cloud forests",
            "must be pollinated manually",
            "on commercial overseas plantations",
            "because their specialized stingless-bee partners",
            "live exclusively in Mexico."
        ],
        "zhTranslation": "原产于中美洲云雾林的野生香草兰在海外商业种植园里必须依靠人工授粉，因为它们专有的无刺蜂传粉伙伴仅生活在墨西哥。",
        "analysisTip": "情态被动谓语 must be pollinated (manually) + because 原因从句（注意绝对限定副词 exclusively『仅仅/唯独』，是阅读判断题最经典的设题点）！",
        "keyVocab": [
            {"word": "pollinate", "zh": "v. 给……授粉"},
            {"word": "manually", "zh": "adv. 手工地，人工地"},
            {"word": "exclusively", "zh": "adv. 唯独，专门地"}
        ]
    },
    {
        "sentenceId": "S079",
        "order": 79,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Thermal energy wasted during industrial steel smelting can be captured through regenerative heat exchangers and piped directly into neighbouring residential district-heating networks.",
        "segments": [
            {"text": "Thermal energy", "grammarRole": "subject"},
            {"text": "wasted during industrial steel smelting", "grammarRole": "modifier"},
            {"text": "can be captured", "grammarRole": "verb"},
            {"text": "through regenerative heat exchangers and piped directly into neighbouring residential district-heating networks.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Thermal energy",
            "wasted during industrial steel smelting",
            "can be captured",
            "through regenerative heat exchangers",
            "and piped directly",
            "into neighbouring residential district-heating networks."
        ],
        "zhTranslation": "工业炼钢过程中散失的热能可以通过蓄热式换热器加以捕获，并直接通过管道输送至邻近的居民区域供暖网络。",
        "analysisTip": "wasted during... 是过去分词修饰能源（被浪费的热能），真正谓语是并列被动结构 can be captured...and (be) piped...（被捕获并通过管道输送）。",
        "keyVocab": [
            {"word": "smelting", "zh": "n. 冶炼，熔炼"},
            {"word": "regenerative", "zh": "adj. 再生的，蓄热式的"},
            {"word": "residential", "zh": "adj. 住宅的，居民区的"}
        ]
    },
    {
        "sentenceId": "S080",
        "order": 80,
        "category": "被动语态与客观形式主语",
        "fullSentence": "Rarely had delicate silk funerary banners been preserved intact inside waterlogged tombs until airtight white-clay seals were uncovered during twentieth-century excavations in Changsha.",
        "segments": [
            {"text": "Rarely", "grammarRole": "modifier"},
            {"text": "had", "grammarRole": "verb"},
            {"text": "delicate silk funerary banners", "grammarRole": "subject"},
            {"text": "been preserved intact", "grammarRole": "object"},
            {"text": "inside waterlogged tombs until airtight white-clay seals were uncovered during twentieth-century excavations in Changsha.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Rarely had delicate silk funerary banners",
            "been preserved intact",
            "inside waterlogged tombs",
            "until airtight white-clay seals",
            "were uncovered",
            "during twentieth-century excavations in Changsha."
        ],
        "zhTranslation": "直到二十世纪长沙考古发掘揭开密封的白膏泥封层之前，精美的丝绸随葬旌幡极少能在积水墓葬中完好无损地保存下来。",
        "analysisTip": "过去完成时被动语态 had been preserved 与否定副词 Rarely 结合提前助动词 had，自然衔接下一单元的倒装结构：还原语序即 Silk banners had rarely been preserved intact。",
        "keyVocab": [
            {"word": "intact", "zh": "adj. 完好无损的"},
            {"word": "waterlogged", "zh": "adj. 积水的，水淹的"},
            {"word": "airtight", "zh": "adj. 密闭不透气的"}
        ]
    },

    # ==================== 05. 倒装强调与多重嵌套 (S081 - S100) ====================
    {
        "sentenceId": "S081",
        "order": 81,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Not only do urban street trees intercept torrential summer rainwater before storm drains overflow, but their transpiring canopies also lower surrounding pavement temperatures markedly.",
        "segments": [
            {"text": "Not only do", "grammarRole": "connector"},
            {"text": "urban street trees", "grammarRole": "subject"},
            {"text": "intercept", "grammarRole": "verb"},
            {"text": "torrential summer rainwater", "grammarRole": "object"},
            {"text": "before storm drains overflow,", "grammarRole": "modifier"},
            {"text": "but their transpiring canopies also lower surrounding pavement temperatures markedly.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Not only do urban street trees",
            "intercept torrential summer rainwater",
            "before storm drains overflow,",
            "but their transpiring canopies",
            "also lower surrounding pavement temperatures markedly."
        ],
        "zhTranslation": "城市行道树不仅能在雨水管道溢流前截留夏季暴雨雨水，而且其蒸腾树冠还能显著降低周围人行道表面温度。",
        "analysisTip": "Not only 置于句首触发部分倒装（助动词 do 提到主语 urban street trees 之前），后半句 but...also... 恢复正常主谓宾语序，也是写作大作文提分王牌句！",
        "keyVocab": [
            {"word": "intercept", "zh": "v. 拦截，截留"},
            {"word": "torrential", "zh": "adj. 倾盆大雨的，湍急的"},
            {"word": "pavement", "zh": "n. 人行道，路面"}
        ]
    },
    {
        "sentenceId": "S082",
        "order": 82,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Only when high-altitude ice cores were cross-checked against Mediterranean tree rings did paleoclimatologists pinpoint the exact decade of the Bronze Age volcanic eruption.",
        "segments": [
            {"text": "Only when high-altitude ice cores were cross-checked against Mediterranean tree rings", "grammarRole": "modifier"},
            {"text": "did", "grammarRole": "modifier"},
            {"text": "paleoclimatologists", "grammarRole": "subject"},
            {"text": "pinpoint", "grammarRole": "verb"},
            {"text": "the exact decade of the Bronze Age volcanic eruption.", "grammarRole": "object"}
        ],
        "chunks": [
            "Only when high-altitude ice cores",
            "were cross-checked",
            "against Mediterranean tree rings",
            "did paleoclimatologists pinpoint",
            "the exact decade",
            "of the Bronze Age volcanic eruption."
        ],
        "zhTranslation": "直到将高海拔冰芯与地中海树木年轮进行交叉核对之后，古气候学家才精准锁定那场青铜时代火山喷发的确切年代。",
        "analysisTip": "『Only when + 从句』放句首时，从句本身不倒装，真正倒装的是主句（did paleoclimatologists pinpoint...）！见到助动词 did 立刻定位主句开头！",
        "keyVocab": [
            {"word": "cross-check", "zh": "v. 交叉核对"},
            {"word": "pinpoint", "zh": "v. 精准确定，精确定位"},
            {"word": "eruption", "zh": "n. 火山喷发"}
        ]
    },
    {
        "sentenceId": "S083",
        "order": 83,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "So sensitive are migratory songbirds to weak geomagnetic inclination angles that artificial radio-frequency interference around brightly lit cities can disorient nocturnal flocks completely.",
        "segments": [
            {"text": "So sensitive", "grammarRole": "modifier"},
            {"text": "are", "grammarRole": "verb"},
            {"text": "migratory songbirds", "grammarRole": "subject"},
            {"text": "to weak geomagnetic inclination angles", "grammarRole": "modifier"},
            {"text": "that artificial radio-frequency interference around brightly lit cities can disorient nocturnal flocks completely.", "grammarRole": "object"}
        ],
        "chunks": [
            "So sensitive are migratory songbirds",
            "to weak geomagnetic inclination angles",
            "that artificial radio-frequency interference",
            "around brightly lit cities",
            "can disorient nocturnal flocks completely."
        ],
        "zhTranslation": "迁徙鸣禽对微弱的地磁倾角是如此敏感，以至于灯火通明城市周围的人造射频干扰就足以彻底打乱夜间迁徙鸟群的方向感。",
        "analysisTip": "『So + 形容词 + be/助动词 + 主语 + that...』倒装强调结构：正常语序为 Migratory songbirds are so sensitive to... angles that...，把表语提前凸显极端程度。",
        "keyVocab": [
            {"word": "migratory", "zh": "adj. 迁徙的，洄游的"},
            {"word": "geomagnetic", "zh": "adj. 地磁的"},
            {"word": "disorient", "zh": "v. 使迷失方向"}
        ]
    },
    {
        "sentenceId": "S084",
        "order": 84,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Little did nineteenth-century quarry workers unearthing giant reptilian vertebrae along Dorset cliffs suspect that their coastal fossils would overturn prevailing biblical chronologies.",
        "segments": [
            {"text": "Little did", "grammarRole": "modifier"},
            {"text": "nineteenth-century quarry workers", "grammarRole": "subject"},
            {"text": "unearthing giant reptilian vertebrae along Dorset cliffs", "grammarRole": "modifier"},
            {"text": "suspect", "grammarRole": "verb"},
            {"text": "that their coastal fossils would overturn prevailing biblical chronologies.", "grammarRole": "object"}
        ],
        "chunks": [
            "Little did nineteenth-century quarry workers",
            "unearthing giant reptilian vertebrae",
            "along Dorset cliffs",
            "suspect that their coastal fossils",
            "would overturn prevailing biblical chronologies."
        ],
        "zhTranslation": "在多塞特悬崖边发掘出巨大爬行动物脊椎骨的十九世纪采石场工人做梦也没想到，他们发现的海岸化石竟会颠覆当时盛行的圣经纪年观。",
        "analysisTip": "否定词 Little 放句首意为『毫不/根本没有』，触发 did...suspect 部分倒装；主语 workers 与谓语动词原形 suspect 之间还夹着 unearthing... 分词定语！",
        "keyVocab": [
            {"word": "quarry", "zh": "n. 采石场"},
            {"word": "suspect", "zh": "v. 猜想，料想"},
            {"word": "overturn", "zh": "v. 推翻，颠覆"}
        ]
    },
    {
        "sentenceId": "S085",
        "order": 85,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Were Arctic permafrost thawing to accelerate beyond current intermediate projections, microbial decomposition of ancient peat would release vast methane reserves that amplify global warming.",
        "segments": [
            {"text": "Were Arctic permafrost thawing to accelerate beyond current intermediate projections,", "grammarRole": "modifier"},
            {"text": "microbial decomposition", "grammarRole": "subject"},
            {"text": "of ancient peat", "grammarRole": "modifier"},
            {"text": "would release", "grammarRole": "verb"},
            {"text": "vast methane reserves", "grammarRole": "object"},
            {"text": "that amplify global warming.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Were Arctic permafrost thawing",
            "to accelerate beyond current intermediate projections,",
            "microbial decomposition of ancient peat",
            "would release vast methane reserves",
            "that amplify global warming."
        ],
        "zhTranslation": "假使北极永久冻土融化速度加快并超出当前的中等预测值，古老泥炭的微生物分解将释放出加剧全球变暖的巨量甲烷储藏。",
        "analysisTip": "虚拟语气省略 if 倒装：句首 Were...to accelerate = If Arctic permafrost thawing were to accelerate...（如果未来发生……），主句核心：Decomposition would release methane reserves。",
        "keyVocab": [
            {"word": "thaw", "zh": "v./n. 融化，解冻"},
            {"word": "decomposition", "zh": "n. 分解，腐烂"},
            {"word": "amplify", "zh": "v. 放大，加剧"}
        ]
    },
    {
        "sentenceId": "S086",
        "order": 86,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "It was precisely the unpredictable variability of monsoon rainfall — rather than chronic soil infertility — that compelled ancient Deccan kingdoms to construct interconnected stepwell reservoirs.",
        "segments": [
            {"text": "It was", "grammarRole": "modifier"},
            {"text": "precisely the unpredictable variability of monsoon rainfall", "grammarRole": "subject"},
            {"text": "— rather than chronic soil infertility —", "grammarRole": "modifier"},
            {"text": "that", "grammarRole": "connector"},
            {"text": "compelled", "grammarRole": "verb"},
            {"text": "ancient Deccan kingdoms", "grammarRole": "object"},
            {"text": "to construct interconnected stepwell reservoirs.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "It was precisely",
            "the unpredictable variability of monsoon rainfall",
            "— rather than chronic soil infertility —",
            "that compelled ancient Deccan kingdoms",
            "to construct interconnected stepwell reservoirs."
        ],
        "zhTranslation": "正是季风降雨难以预测的多变性——而非长期的土壤贫瘠——迫使古代德干高原各王国修建了彼此连通的阶梯井蓄水池。",
        "analysisTip": "『It was A — rather than B — that V...』是强调句型叠加双破折号排除项的巅峰结构：去壳（去掉 It was 和 that）并跳过双破折号，即 Variability compelled kingdoms to construct reservoirs！",
        "keyVocab": [
            {"word": "variability", "zh": "n. 多变性，变率"},
            {"word": "infertility", "zh": "n. 贫瘠，不肥沃"},
            {"word": "compel", "zh": "v. 迫使，强迫"}
        ]
    },
    {
        "sentenceId": "S087",
        "order": 87,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Only by integrating real-time smart-meter pricing with decentralised rooftop solar storage can regional electricity grids absorb midday renewable surpluses without costly transmission upgrades.",
        "segments": [
            {"text": "Only by integrating real-time smart-meter pricing with decentralised rooftop solar storage", "grammarRole": "modifier"},
            {"text": "can", "grammarRole": "modifier"},
            {"text": "regional electricity grids", "grammarRole": "subject"},
            {"text": "absorb", "grammarRole": "verb"},
            {"text": "midday renewable surpluses", "grammarRole": "object"},
            {"text": "without costly transmission upgrades.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Only by integrating",
            "real-time smart-meter pricing",
            "with decentralised rooftop solar storage",
            "can regional electricity grids",
            "absorb midday renewable surpluses",
            "without costly transmission upgrades."
        ],
        "zhTranslation": "唯有将实时智能电表定价与分布式屋顶光伏储能结合起来，区域电网才能在不进行昂贵输电升级的情况下消纳正午的可再生能源盈余。",
        "analysisTip": "『Only by doing sth. + can + 主语 + 动词原形』是阅读对策段与写作结论段通用黄金句：看到情态动词 can 提前，紧随其后的 regional electricity grids 就是主句主语！",
        "keyVocab": [
            {"word": "integrate", "zh": "v. 整合，融合"},
            {"word": "decentralised", "zh": "adj. 分散式的，去中心化的"},
            {"word": "surplus", "zh": "n. 盈余，过剩电量"}
        ]
    },
    {
        "sentenceId": "S088",
        "order": 88,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Had mid-nineteenth-century municipal boards heeded John Snow's spatial mapping of Broad Street cholera cases earlier, thousands of preventable London deaths might have been averted.",
        "segments": [
            {"text": "Had mid-nineteenth-century municipal boards heeded John Snow's spatial mapping of Broad Street cholera cases earlier,", "grammarRole": "modifier"},
            {"text": "thousands of preventable London deaths", "grammarRole": "subject"},
            {"text": "might have been averted.", "grammarRole": "verb"}
        ],
        "chunks": [
            "Had mid-nineteenth-century municipal boards",
            "heeded John Snow's spatial mapping",
            "of Broad Street cholera cases earlier,",
            "thousands of preventable London deaths",
            "might have been averted."
        ],
        "zhTranslation": "假使十九世纪中叶的市政委员会更早采纳约翰·斯诺对宽街霍乱病例的空间地图分析，伦敦成千上万本可预防的死亡或许就得以避免。",
        "analysisTip": "句首 Had...heeded (= If boards had heeded...) 是对过去事实相反的虚拟倒装（意味着当年实际上没有及早听取！），主句被动虚拟谓语 might have been averted。",
        "keyVocab": [
            {"word": "heed", "zh": "v. 听从，留心采纳"},
            {"word": "spatial", "zh": "adj. 空间的"},
            {"word": "avert", "zh": "v. 避免，防止"}
        ]
    },
    {
        "sentenceId": "S089",
        "order": 89,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "What distinguishes human cumulative culture from chimpanzee tool traditions is our capacity to refine inherited innovations incrementally so that no single generation starts from scratch.",
        "segments": [
            {"text": "What distinguishes human cumulative culture from chimpanzee tool traditions", "grammarRole": "subject"},
            {"text": "is", "grammarRole": "verb"},
            {"text": "our capacity", "grammarRole": "object"},
            {"text": "to refine inherited innovations incrementally so that no single generation starts from scratch.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "What distinguishes human cumulative culture",
            "from chimpanzee tool traditions",
            "is our capacity",
            "to refine inherited innovations incrementally",
            "so that no single generation",
            "starts from scratch."
        ],
        "zhTranslation": "将人类累积性文化与黑猩猩工具传统区分开来的核心特质，是我们能够对继承而来的创新加以渐进式改良，从而使任何一代人都无需从零开始。",
        "analysisTip": "What 引导的主语从句（……的东西/特质）一直延伸到系动词 is 之前！抓准腰部系动词 is，全句等式瞬间明朗：What distinguishes A from B = our capacity to refine innovations。",
        "keyVocab": [
            {"word": "cumulative", "zh": "adj. 累积的"},
            {"word": "incrementally", "zh": "adv. 渐进地，逐步增加地"},
            {"word": "from scratch", "zh": "phr. 从零开始，白手起家"}
        ]
    },
    {
        "sentenceId": "S090",
        "order": 90,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Under no circumstances should ancient waterlogged oak timbers recovered from estuarine shipwrecks be allowed to air-dry untreated, lest rapid cellular shrinkage shatter every carved joint.",
        "segments": [
            {"text": "Under no circumstances should", "grammarRole": "modifier"},
            {"text": "ancient waterlogged oak timbers", "grammarRole": "subject"},
            {"text": "recovered from estuarine shipwrecks", "grammarRole": "modifier"},
            {"text": "be allowed to air-dry untreated,", "grammarRole": "verb"},
            {"text": "lest rapid cellular shrinkage shatter every carved joint.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Under no circumstances should",
            "ancient waterlogged oak timbers",
            "recovered from estuarine shipwrecks",
            "be allowed to air-dry untreated,",
            "lest rapid cellular shrinkage",
            "shatter every carved joint."
        ],
        "zhTranslation": "在任何情况下都绝不允许将从河口沉船中打捞出的古老饱水橡木构件未经处理便直接风干，以免细胞急速收缩震碎每一处雕刻榫接。",
        "analysisTip": "否定介词短语 Under no circumstances（决不）触发情态动词 should 提前；注意句尾 lest（以免/唯恐）引导的目的状语从句自带虚拟语气（shatter 用动词原形）！",
        "keyVocab": [
            {"word": "estuarine", "zh": "adj. 河口的"},
            {"word": "lest", "zh": "conj. 唯恐，以免"},
            {"word": "shrinkage", "zh": "n. 收缩，缩水"}
        ]
    },
    {
        "sentenceId": "S091",
        "order": 91,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Behind the apparent simplicity of infant pointing gestures lies an intricate social-cognitive architecture capable of modelling what another person already knows or intends.",
        "segments": [
            {"text": "Behind the apparent simplicity of infant pointing gestures", "grammarRole": "modifier"},
            {"text": "lies", "grammarRole": "verb"},
            {"text": "an intricate social-cognitive architecture", "grammarRole": "subject"},
            {"text": "capable of modelling what another person already knows or intends.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Behind the apparent simplicity",
            "of infant pointing gestures",
            "lies an intricate social-cognitive architecture",
            "capable of modelling",
            "what another person already knows or intends."
        ],
        "zhTranslation": "在婴儿指物手势看似简单的表象背后，潜藏着一套能够模拟他人已知信息或意图的精密社会认知架构。",
        "analysisTip": "方位介词短语 Behind... 置于句首触发『完全倒装』：单数谓语动词 lies 前置，真正的主语是它后面的 architecture（不是前面的复数 gestures）！",
        "keyVocab": [
            {"word": "apparent", "zh": "adj. 表面上的；显而易见的"},
            {"word": "intricate", "zh": "adj. 错综复杂的，精密的"},
            {"word": "intend", "zh": "v. 打算，意图"}
        ]
    },
    {
        "sentenceId": "S092",
        "order": 92,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "The more heavily agricultural lowlands rely on uniform high-yield hybrid seeds, the faster opportunistic fungal pathogens evolve virulence capable of devastating entire regional harvests.",
        "segments": [
            {"text": "The more heavily agricultural lowlands rely on uniform high-yield hybrid seeds,", "grammarRole": "modifier"},
            {"text": "the faster", "grammarRole": "modifier"},
            {"text": "opportunistic fungal pathogens", "grammarRole": "subject"},
            {"text": "evolve", "grammarRole": "verb"},
            {"text": "virulence", "grammarRole": "object"},
            {"text": "capable of devastating entire regional harvests.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "The more heavily agricultural lowlands",
            "rely on uniform high-yield hybrid seeds,",
            "the faster opportunistic fungal pathogens",
            "evolve virulence",
            "capable of devastating entire regional harvests."
        ],
        "zhTranslation": "农业低地越是高度依赖单一同质的高产杂交种子，机会性真菌病原体就越快进化出足以摧毁整个地区收成的致命毒力。",
        "analysisTip": "『The + 比较级..., the + 比较级...』（越……就越……）表正相关同步变化，阅读题常考两者之间的正反比例关系；后半句核心：Pathogens evolve virulence。",
        "keyVocab": [
            {"word": "uniform", "zh": "adj. 均一的，清一色的"},
            {"word": "hybrid", "zh": "adj. 杂交的；混合的"},
            {"word": "devastate", "zh": "v. 摧毁，毁灭"}
        ]
    },
    {
        "sentenceId": "S093",
        "order": 93,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Seldom have urban archaeologists uncovered stratigraphy as undisturbed as the waterlogged timber wharves sealed beneath modern London office foundations along the northern Thames embankment.",
        "segments": [
            {"text": "Seldom have", "grammarRole": "modifier"},
            {"text": "urban archaeologists", "grammarRole": "subject"},
            {"text": "uncovered", "grammarRole": "verb"},
            {"text": "stratigraphy", "grammarRole": "object"},
            {"text": "as undisturbed as the waterlogged timber wharves sealed beneath modern London office foundations along the northern Thames embankment.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Seldom have urban archaeologists",
            "uncovered stratigraphy",
            "as undisturbed as",
            "the waterlogged timber wharves",
            "sealed beneath modern London office foundations",
            "along the northern Thames embankment."
        ],
        "zhTranslation": "城市考古学家极少发掘出像泰晤士河北岸堤坝沿线现代伦敦办公楼地基下封存的饱水木码头那样未受扰动的地层。",
        "analysisTip": "否定频度副词 Seldom 置首触发 have...uncovered 部分倒装，后接 as undisturbed as... 同级比较，其内再嵌 sealed beneath... 过去分词修饰木码头。",
        "keyVocab": [
            {"word": "undisturbed", "zh": "adj. 未受扰动的，完好的"},
            {"word": "wharf", "zh": "n. 码头（复数 wharves）"},
            {"word": "embankment", "zh": "n. 堤岸，河堤"}
        ]
    },
    {
        "sentenceId": "S094",
        "order": 94,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Should North Atlantic thermohaline circulation weaken substantially due to Greenland meltwater influx, winter temperatures across northwestern Europe could drop despite rising global averages.",
        "segments": [
            {"text": "Should North Atlantic thermohaline circulation weaken substantially due to Greenland meltwater influx,", "grammarRole": "modifier"},
            {"text": "winter temperatures", "grammarRole": "subject"},
            {"text": "across northwestern Europe", "grammarRole": "modifier"},
            {"text": "could drop", "grammarRole": "verb"},
            {"text": "despite rising global averages.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Should North Atlantic thermohaline circulation",
            "weaken substantially",
            "due to Greenland meltwater influx,",
            "winter temperatures across northwestern Europe",
            "could drop despite rising global averages."
        ],
        "zhTranslation": "万一北大西洋温盐环流因格陵兰融水涌入而大幅减弱，尽管全球平均气温仍在上升，西北欧的冬季气温却可能反而下降。",
        "analysisTip": "句首 Should...weaken 并非『应该减弱』，而是省略 if 的条件倒装（= If circulation should weaken... 万一环流减弱）！看清这一点才不会把科学假设误读为政策建议！",
        "keyVocab": [
            {"word": "circulation", "zh": "n. 环流，循环"},
            {"word": "influx", "zh": "n. 涌入，汇集"},
            {"word": "average", "zh": "n. 平均水平"}
        ]
    },
    {
        "sentenceId": "S095",
        "order": 95,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Such was the commercial appetite for porcelain tableware across eighteenth-century European courts that German alchemists spent years reverse-engineering Chinese kaolin kiln temperatures.",
        "segments": [
            {"text": "Such", "grammarRole": "modifier"},
            {"text": "was", "grammarRole": "verb"},
            {"text": "the commercial appetite", "grammarRole": "subject"},
            {"text": "for porcelain tableware across eighteenth-century European courts", "grammarRole": "modifier"},
            {"text": "that German alchemists spent years reverse-engineering Chinese kaolin kiln temperatures.", "grammarRole": "object"}
        ],
        "chunks": [
            "Such was the commercial appetite",
            "for porcelain tableware",
            "across eighteenth-century European courts",
            "that German alchemists spent years",
            "reverse-engineering Chinese kaolin kiln temperatures."
        ],
        "zhTranslation": "十八世纪欧洲宫廷对瓷器餐具的商业渴求达到如此狂热的地步，以至于德国炼金术士耗费数年时间逆向破解中国高岭土窑炉烧制温度。",
        "analysisTip": "『Such + be + 主语 + that...』倒装结构（= The commercial appetite was so great that...），appetite 在学术文中常作抽象比喻意为『强烈需求/渴求』。",
        "keyVocab": [
            {"word": "appetite", "zh": "n. 强烈需求，欲望；胃口"},
            {"word": "porcelain", "zh": "n. 瓷器"},
            {"word": "kiln", "zh": "n. 窑炉"}
        ]
    },
    {
        "sentenceId": "S096",
        "order": 96,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "No sooner had refrigerated steamships connected Argentine pampas ranches with British industrial cities in the 1880s than European upland livestock farmers faced unprecedented price competition.",
        "segments": [
            {"text": "No sooner had refrigerated steamships connected Argentine pampas ranches with British industrial cities in the 1880s", "grammarRole": "modifier"},
            {"text": "than", "grammarRole": "connector"},
            {"text": "European upland livestock farmers", "grammarRole": "subject"},
            {"text": "faced", "grammarRole": "verb"},
            {"text": "unprecedented price competition.", "grammarRole": "object"}
        ],
        "chunks": [
            "No sooner had refrigerated steamships",
            "connected Argentine pampas ranches",
            "with British industrial cities in the 1880s",
            "than European upland livestock farmers",
            "faced unprecedented price competition."
        ],
        "zhTranslation": "十九世纪八十年代冷藏蒸汽船刚一将阿根廷潘帕斯牧场与英国工业城市连接起来，欧洲高地畜牧农户紧接着便面临史无前例的价格竞争。",
        "analysisTip": "固定搭配『No sooner had A done... than B did...』（A 刚一发生，B 紧接着就发生），前半句用过去完成时部分倒装，than 引出紧随其后的连锁冲击。",
        "keyVocab": [
            {"word": "refrigerated", "zh": "adj. 冷藏的，冷冻的"},
            {"word": "ranch", "zh": "n. 大牧场"},
            {"word": "livestock", "zh": "n. 牲畜，家畜"}
        ]
    },
    {
        "sentenceId": "S097",
        "order": 97,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Crucial to the long-term survival of fragmented woodland butterfly populations is a network of hedgerow corridors — however narrow — linking otherwise isolated breeding meadows.",
        "segments": [
            {"text": "Crucial to the long-term survival of fragmented woodland butterfly populations", "grammarRole": "modifier"},
            {"text": "is", "grammarRole": "verb"},
            {"text": "a network of hedgerow corridors", "grammarRole": "subject"},
            {"text": "— however narrow —", "grammarRole": "modifier"},
            {"text": "linking otherwise isolated breeding meadows.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Crucial to the long-term survival",
            "of fragmented woodland butterfly populations",
            "is a network of hedgerow corridors",
            "— however narrow —",
            "linking otherwise isolated breeding meadows."
        ],
        "zhTranslation": "对碎片化林地蝴蝶种群长期生存至关重要的，是一套连接原本孤立繁育草甸的树篱走廊网络——无论这些走廊有多狭窄。",
        "analysisTip": "形容词表语短语 Crucial to... 置首触发主系表完全倒装！看到单数系动词 is，说明前面的复数 populations 绝非主语，is 后面的 a network 才是真主语！",
        "keyVocab": [
            {"word": "fragmented", "zh": "adj. 碎片化的，分割的"},
            {"word": "hedgerow", "zh": "n. 树篱"},
            {"word": "otherwise", "zh": "adv. 原本会，否则"}
        ]
    },
    {
        "sentenceId": "S098",
        "order": 98,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "That octopuses — molluscs diverged from vertebrate lineages over five hundred million years ago — solve multi-step puzzle boxes challenges simplistic linear models of cognitive evolution.",
        "segments": [
            {"text": "That octopuses", "grammarRole": "subject"},
            {"text": "— molluscs diverged from vertebrate lineages over five hundred million years ago —", "grammarRole": "modifier"},
            {"text": "solve multi-step puzzle boxes", "grammarRole": "subject"},
            {"text": "challenges", "grammarRole": "verb"},
            {"text": "simplistic linear models of cognitive evolution.", "grammarRole": "object"}
        ],
        "chunks": [
            "That octopuses",
            "— molluscs diverged from vertebrate lineages",
            "over five hundred million years ago —",
            "solve multi-step puzzle boxes",
            "challenges simplistic linear models",
            "of cognitive evolution."
        ],
        "zhTranslation": "章鱼——五亿多年前便与脊椎动物谱系分道扬镳的软体动物——能够解开多步机关盒这一事实，挑战了关于认知进化的简单化线性模型。",
        "analysisTip": "句首 That 引导整句主语从句（That octopuses solve puzzle boxes『章鱼能解开机关盒这件事』），中间被双破折号同位语切开，整件事作单数对待，主句谓语是第三人称单数 challenges！",
        "keyVocab": [
            {"word": "diverge", "zh": "v. 分化，分叉"},
            {"word": "vertebrate", "zh": "n./adj. 脊椎动物（的）"},
            {"word": "simplistic", "zh": "adj. 过于简单化的"}
        ]
    },
    {
        "sentenceId": "S099",
        "order": 99,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Neither the sheer monumentality of Gothic cathedral vaults nor their luminous stained-glass clerestories could have been realized had twelfth-century masons not mastered exterior flying buttresses.",
        "segments": [
            {"text": "Neither the sheer monumentality of Gothic cathedral vaults nor their luminous stained-glass clerestories", "grammarRole": "subject"},
            {"text": "could have been realized", "grammarRole": "verb"},
            {"text": "had twelfth-century masons not mastered exterior flying buttresses.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Neither the sheer monumentality",
            "of Gothic cathedral vaults",
            "nor their luminous stained-glass clerestories",
            "could have been realized",
            "had twelfth-century masons not mastered",
            "exterior flying buttresses."
        ],
        "zhTranslation": "假使十二世纪的石匠没有掌握外部飞扶壁技术，哥特式大教堂拱顶的宏伟气势与流光溢彩的彩绘玻璃高窗都不可能得以实现。",
        "analysisTip": "三重高阶结构合一：Neither A nor B 并列否定主语 + could have been realized 情态完成被动 + 句尾 had...not mastered 省略 if 的后置虚拟条件倒装（= if masons had not mastered...）！",
        "keyVocab": [
            {"word": "vault", "zh": "n. 拱顶；金库"},
            {"word": "luminous", "zh": "adj. 发光的，流光溢彩的"},
            {"word": "mason", "zh": "n. 石匠"}
        ]
    },
    {
        "sentenceId": "S100",
        "order": 100,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Not until deep-sea submersibles discovered chemosynthetic tube-worm ecosystems thriving around sunless hydrothermal vents in 1977 did biologists abandon the dogma that all complex life requires photosynthesis.",
        "segments": [
            {"text": "Not until deep-sea submersibles discovered chemosynthetic tube-worm ecosystems thriving around sunless hydrothermal vents in 1977", "grammarRole": "modifier"},
            {"text": "did", "grammarRole": "modifier"},
            {"text": "biologists", "grammarRole": "subject"},
            {"text": "abandon", "grammarRole": "verb"},
            {"text": "the dogma", "grammarRole": "object"},
            {"text": "that all complex life requires photosynthesis.", "grammarRole": "modifier"}
        ],
        "chunks": [
            "Not until deep-sea submersibles discovered",
            "chemosynthetic tube-worm ecosystems",
            "thriving around sunless hydrothermal vents in 1977",
            "did biologists abandon the dogma",
            "that all complex life requires photosynthesis."
        ],
        "zhTranslation": "直到 1977 年深海潜水器发现在不见阳光的热液喷口周围繁衍生息的化能合成管虫生态系统之后，生物学家才摒弃了『一切复杂生命皆需光合作用』的教条。",
        "analysisTip": "百句压轴终极大招：句首 Not until...1977 时间状语从句（内嵌 thriving... 分词定语）触发主句 did biologists abandon 部分倒装，句尾 dogma 后再接 that 同位语从句！主干仅 4 词：Biologists abandoned the dogma！",
        "keyVocab": [
            {"word": "submersible", "zh": "n. 深海潜水器"},
            {"word": "thrive", "zh": "v. 繁衍生息，茁壮成长"},
            {"word": "dogma", "zh": "n. 教条，信条"}
        ]
    }
]
