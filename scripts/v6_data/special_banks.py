# -*- coding: utf-8 -*-
"""IELTS Pilot V7 Specialized Open-Source-Inspired Training Banks (D1 + D5 Upgraded).

Exports:
- PARAPHRASE_BANK_V6: 12 structured units (8 Reading Core + 4 Listening Core, 336 contextual E-E pairs across 6 canonical ruleTypes)
- HUNDRED_SENTENCES_V6: 100 Cambridge-isomorphic 12-38 word academic sentences sorted progressively by clauseDepth & wordCount across stage_1 / stage_2 / stage_5 / stage_3
"""

PARAPHRASE_BANK_V6: dict = {
    "units": [
        {
            "unitId": "para_r01",
            "category": "reading_core",
            "title": "阅读同义 01 · 趋势增减、恶化与激增",
            "subtitle": "考场最高频的动词/名词词性转换、倍数占比与趋势句式映射",
            "pairs": [
                {
                    "pairId": "para_r01_01",
                    "stem": "deteriorate",
                    "paraphrase": "take a turn for the worse",
                    "ruleType": "释义解释",
                    "zh": "恶化，变糟",
                    "contextExample": "Water clarity across the shallow lagoon took a sharp turn for the worse after 1995. ⇄ Wetland water quality deteriorated markedly during the late nineties."
                },
                {
                    "pairId": "para_r01_02",
                    "stem": "soar",
                    "paraphrase": "experience a dramatic surge",
                    "ruleType": "词性转换",
                    "zh": "猛增，飙升",
                    "contextExample": "Inner-city land values experienced a dramatic surge once the commuter railway opened. ⇄ Urban property prices soared following rail expansion."
                },
                {
                    "pairId": "para_r01_03",
                    "stem": "plummet",
                    "paraphrase": "suffer a steep drop",
                    "ruleType": "词性转换",
                    "zh": "暴跌，骤降",
                    "contextExample": "Regional wool export revenues suffered a steep drop within two harsh winters. ⇄ Income from overseas wool sales plummeted over a two-year period."
                },
                {
                    "pairId": "para_r01_04",
                    "stem": "fluctuate",
                    "paraphrase": "vary considerably from year to year",
                    "ruleType": "释义解释",
                    "zh": "波动，起伏不定",
                    "contextExample": "Monsoon rainfall totals varied considerably from year to year across the plateau. ⇄ Annual precipitation in the highland basin fluctuated significantly."
                },
                {
                    "pairId": "para_r01_05",
                    "stem": "escalate",
                    "paraphrase": "be driven rapidly upwards",
                    "ruleType": "语态句式",
                    "zh": "逐步升级，迅速攀升",
                    "contextExample": "Tunnel repair budgets were driven rapidly upwards by groundwater seepage. ⇄ Maintenance expenses escalated as subterranean water infiltrated the shafts."
                },
                {
                    "pairId": "para_r01_06",
                    "stem": "diminish",
                    "paraphrase": "undergo a steady reduction",
                    "ruleType": "词性转换",
                    "zh": "减少，削弱",
                    "contextExample": "Summer meltwater runoff underwent a steady reduction over three decades. ⇄ Glacial stream flow diminished progressively each decade."
                },
                {
                    "pairId": "para_r01_07",
                    "stem": "proliferate",
                    "paraphrase": "multiply at an alarming rate",
                    "ruleType": "数量表达",
                    "zh": "激增，迅速繁殖",
                    "contextExample": "Toxic blue-green algae multiplied at an alarming rate in stagnant reservoirs. ⇄ Harmful algal blooms proliferated across slow-moving water bodies."
                },
                {
                    "pairId": "para_r01_08",
                    "stem": "dwindle",
                    "paraphrase": "shrink to a tiny fraction",
                    "ruleType": "数量表达",
                    "zh": "逐渐减少，萎缩",
                    "contextExample": "Wild bumblebee colonies shrank to a tiny fraction of their former size near motorways. ⇄ Native pollinator populations dwindled beside major traffic corridors."
                },
                {
                    "pairId": "para_r01_09",
                    "stem": "stagnate",
                    "paraphrase": "show little or no growth",
                    "ruleType": "反义否定",
                    "zh": "停滞不前",
                    "contextExample": "Manufacturing output per worker showed little or no growth throughout the decade. ⇄ Industrial productivity in the province stagnated for ten years."
                },
                {
                    "pairId": "para_r01_10",
                    "stem": "ameliorate",
                    "paraphrase": "bring about a marked improvement in",
                    "ruleType": "词性转换",
                    "zh": "改善，改良",
                    "contextExample": "Legume crop rotation brought about a marked improvement in exhausted topsoil. ⇄ Planting nitrogen-fixing beans ameliorated degraded farmland fertility."
                },
                {
                    "pairId": "para_r01_11",
                    "stem": "exacerbate",
                    "paraphrase": "compound the severity of",
                    "ruleType": "词性转换",
                    "zh": "加剧，使恶化",
                    "contextExample": "Hillside timber clearance compounded the severity of downstream flash floods. ⇄ Upland deforestation exacerbated seasonal flooding in valley towns."
                },
                {
                    "pairId": "para_r01_12",
                    "stem": "stabilise",
                    "paraphrase": "remain steady without further swings",
                    "ruleType": "反义否定",
                    "zh": "趋于平稳",
                    "contextExample": "National birth rates remained steady without further swings after a decade of decline. ⇄ Demographic fertility figures stabilised once urban housing improved."
                },
                {
                    "pairId": "para_r01_13",
                    "stem": "surge",
                    "paraphrase": "rise sharply over a brief period",
                    "ruleType": "词性转换",
                    "zh": "激增，突增",
                    "contextExample": "Household electricity consumption rose sharply over a brief period during July heatwaves. ⇄ Summer air-conditioning triggered a sudden surge in grid demand."
                },
                {
                    "pairId": "para_r01_14",
                    "stem": "curtail",
                    "paraphrase": "impose deep cuts on",
                    "ruleType": "词性转换",
                    "zh": "削减，缩减",
                    "contextExample": "City authorities imposed deep cuts on non-essential lawn irrigation during the drought. ⇄ Municipal councils curtailed outdoor water consumption."
                },
                {
                    "pairId": "para_r01_15",
                    "stem": "expand",
                    "paraphrase": "undergo substantial enlargement",
                    "ruleType": "词性转换",
                    "zh": "扩张，扩大",
                    "contextExample": "Container dock facilities underwent substantial enlargement during the 1980s. ⇄ Commercial harbour capacity expanded significantly in the late twentieth century."
                },
                {
                    "pairId": "para_r01_16",
                    "stem": "wane",
                    "paraphrase": "no longer command strong support",
                    "ruleType": "反义否定",
                    "zh": "衰落，减弱",
                    "contextExample": "Canal freight schemes no longer commanded strong investor support once steam trains arrived. ⇄ Financial enthusiasm for inland waterways waned in the railway age."
                },
                {
                    "pairId": "para_r01_17",
                    "stem": "rebound",
                    "paraphrase": "stage a strong recovery",
                    "ruleType": "词性转换",
                    "zh": "回升，反弹",
                    "contextExample": "North Sea herring stocks staged a strong recovery five years after trawling bans. ⇄ Coastal fish populations rebounded once strict catch quotas took effect."
                },
                {
                    "pairId": "para_r01_18",
                    "stem": "outstrip",
                    "paraphrase": "grow faster than and overtake",
                    "ruleType": "语态句式",
                    "zh": "超过，赶超",
                    "contextExample": "New solar generation capacity grew faster than and overtook coal additions last year. ⇄ Renewable power installations outstripped fossil-fuel expansion."
                },
                {
                    "pairId": "para_r01_19",
                    "stem": "halve",
                    "paraphrase": "drop by fifty per cent",
                    "ruleType": "数量表达",
                    "zh": "减半",
                    "contextExample": "Post-operative infection rates dropped by fifty per cent under the antiseptic protocol. ⇄ Surgical complications halved after wards adopted sterilisation rules."
                },
                {
                    "pairId": "para_r01_20",
                    "stem": "quadruple",
                    "paraphrase": "increase fourfold",
                    "ruleType": "数量表达",
                    "zh": "翻两番，增长至四倍",
                    "contextExample": "Annual rail freight tonnage across the harbour increased fourfold within twenty years. ⇄ Cargo volume handled by the port quadrupled over two decades."
                },
                {
                    "pairId": "para_r01_21",
                    "stem": "peak",
                    "paraphrase": "reach an all-time high",
                    "ruleType": "词性转换",
                    "zh": "达到峰值",
                    "contextExample": "Whale-oil imports reached an all-time high in 1846 before kerosene lamps spread. ⇄ Commercial demand for whale oil peaked in the mid-nineteenth century."
                },
                {
                    "pairId": "para_r01_22",
                    "stem": "alleviate",
                    "paraphrase": "ease the burden on",
                    "ruleType": "词性转换",
                    "zh": "缓解，减轻",
                    "contextExample": "Suburban park-and-ride hubs eased the daily pressure on historic town bridges. ⇄ Perimeter rail car parks alleviated inner-city traffic strain."
                },
                {
                    "pairId": "para_r01_23",
                    "stem": "intensify",
                    "paraphrase": "experience heightened competition",
                    "ruleType": "词性转换",
                    "zh": "加剧，增强",
                    "contextExample": "Arid river basins experienced heightened competition for scarce aquifer reserves. ⇄ Rivalry over underground water supplies intensified during dry spells."
                },
                {
                    "pairId": "para_r01_24",
                    "stem": "coastal erosion",
                    "paraphrase": "shoreline cliffs being worn away",
                    "ruleType": "语态句式",
                    "zh": "海岸侵蚀",
                    "contextExample": "Soft chalk cliffs along the bay are being worn away by winter storm swells. ⇄ Accelerated coastal erosion threatens clifftop villages."
                },
                {
                    "pairId": "para_r01_25",
                    "stem": "economic boom",
                    "paraphrase": "rapid surge in commercial output",
                    "ruleType": "词性转换",
                    "zh": "经济繁荣期",
                    "contextExample": "Shipbuilding towns enjoyed a rapid surge in commercial output after trade tariffs fell. ⇄ Maritime districts experienced an unprecedented economic boom."
                },
                {
                    "pairId": "para_r01_26",
                    "stem": "manufacturing slump",
                    "paraphrase": "prolonged contraction in factory orders",
                    "ruleType": "词性转换",
                    "zh": "制造业萧条",
                    "contextExample": "Northern textile mills endured a prolonged contraction in factory orders after 1929. ⇄ A severe manufacturing slump forced dozens of looms to close."
                },
                {
                    "pairId": "para_r01_27",
                    "stem": "accelerate",
                    "paraphrase": "pick up pace markedly",
                    "ruleType": "释义解释",
                    "zh": "加速，加快",
                    "contextExample": "Glacial retreat across the southern Andes picked up pace markedly after 2000. ⇄ Ice-field melting in Patagonia accelerated at the turn of the century."
                },
                {
                    "pairId": "para_r01_28",
                    "stem": "decelerate",
                    "paraphrase": "grow at a much slower rate",
                    "ruleType": "数量表达",
                    "zh": "减速，放缓",
                    "contextExample": "Suburban population expansion grew at a much slower rate during the nineties. ⇄ Metropolitan sprawl decelerated toward the end of the century."
                },
                {
                    "pairId": "para_r01_29",
                    "stem": "revive",
                    "paraphrase": "enjoy a renewed resurgence",
                    "ruleType": "词性转换",
                    "zh": "复苏，复兴",
                    "contextExample": "Lime-mortar stone masonry enjoyed a renewed resurgence in cathedral conservation. ⇄ Traditional building crafts revived thanks to heritage restoration grants."
                }
            ]
        },
        {
            "unitId": "para_r02",
            "category": "reading_core",
            "title": "阅读同义 02 · 因果导致、触发与抑制促进",
            "subtitle": "锁定 TRUE/FALSE 因果链条、主动被动倒置与催化遏制表达",
            "pairs": [
                {
                    "pairId": "para_r02_01",
                    "stem": "trigger",
                    "paraphrase": "be set in motion by",
                    "ruleType": "语态句式",
                    "zh": "触发，引发",
                    "contextExample": "A multi-year drop in summer temperatures was set in motion by stratospheric ash clouds. ⇄ The volcanic eruption triggered widespread hemispheric cooling."
                },
                {
                    "pairId": "para_r02_02",
                    "stem": "stem from",
                    "paraphrase": "have its origins in",
                    "ruleType": "词性转换",
                    "zh": "源于，起因于",
                    "contextExample": "The treaty dispute had its origins in upstream irrigation dam construction. ⇄ Cross-border tensions stemmed from competing river water claims."
                },
                {
                    "pairId": "para_r02_03",
                    "stem": "give rise to",
                    "paraphrase": "pave the way for",
                    "ruleType": "释义解释",
                    "zh": "引起，促成",
                    "contextExample": "Inexpensive rotary printing presses paved the way for mass daily newspapers. ⇄ Cheaper paper and mechanical typesetting gave rise to popular journalism."
                },
                {
                    "pairId": "para_r02_04",
                    "stem": "inhibit",
                    "paraphrase": "prevent seedlings from thriving",
                    "ruleType": "反义否定",
                    "zh": "抑制，阻止",
                    "contextExample": "Elevated soil salinity prevents young marsh seedlings from developing deep roots. ⇄ Salt accumulation in irrigated fields inhibits crop root growth."
                },
                {
                    "pairId": "para_r02_05",
                    "stem": "foster",
                    "paraphrase": "create fertile ground for",
                    "ruleType": "释义解释",
                    "zh": "促进，培育",
                    "contextExample": "Shared laboratory workshops created fertile ground for cross-disciplinary patents. ⇄ Informal campus common rooms fostered scientific collaboration."
                },
                {
                    "pairId": "para_r02_06",
                    "stem": "attribute to",
                    "paraphrase": "be identified as the root cause of",
                    "ruleType": "语态句式",
                    "zh": "把……归因于",
                    "contextExample": "Rising sea-surface heat was identified as the root cause of mass reef bleaching. ⇄ Marine biologists attributed coral mortality to prolonged thermal anomalies."
                },
                {
                    "pairId": "para_r02_07",
                    "stem": "culminate in",
                    "paraphrase": "ultimately result in",
                    "ruleType": "释义解释",
                    "zh": "最终导致，以……告终",
                    "contextExample": "Two decades of public-health campaigning ultimately resulted in clean-air statutes. ⇄ Persistent civic lobbying culminated in strict smoke-abatement laws."
                },
                {
                    "pairId": "para_r02_08",
                    "stem": "act as a catalyst",
                    "paraphrase": "accelerate the transition toward",
                    "ruleType": "词性转换",
                    "zh": "充当催化剂，加速促成",
                    "contextExample": "Wartime metal shortages accelerated the industrial transition toward synthetic polymers. ⇄ Raw-material scarcity acted as a catalyst for plastics engineering."
                },
                {
                    "pairId": "para_r02_09",
                    "stem": "hamper",
                    "paraphrase": "slow down rescue operations",
                    "ruleType": "释义解释",
                    "zh": "妨碍，束缚",
                    "contextExample": "Freezing sea fog and drifting pack ice slowed down coastal salvage vessels. ⇄ Severe polar weather hampered maritime search efforts."
                },
                {
                    "pairId": "para_r02_10",
                    "stem": "spur",
                    "paraphrase": "provide a powerful incentive for",
                    "ruleType": "词性转换",
                    "zh": "激励，鞭策",
                    "contextExample": "Steep carbon levies provided a powerful incentive for cleaner kiln designs. ⇄ Higher emission taxes spurred energy-saving innovation in cement plants."
                },
                {
                    "pairId": "para_r02_11",
                    "stem": "stifle",
                    "paraphrase": "leave little room for creative experiment",
                    "ruleType": "反义否定",
                    "zh": "扼杀，压制",
                    "contextExample": "Rigid guild apprenticeships left little room for independent technical experiment. ⇄ Overly strict workshop regulations stifled artisanal innovation."
                },
                {
                    "pairId": "para_r02_12",
                    "stem": "engender",
                    "paraphrase": "build lasting public confidence",
                    "ruleType": "释义解释",
                    "zh": "产生，促成（信任等）",
                    "contextExample": "Publishing independent water-testing data built lasting confidence among residents. ⇄ Transparent municipal audits engendered strong civic trust."
                },
                {
                    "pairId": "para_r02_13",
                    "stem": "ensue",
                    "paraphrase": "break out shortly afterwards",
                    "ruleType": "语态句式",
                    "zh": "随之发生，接踵而至",
                    "contextExample": "Severe grain shortages broke out shortly afterwards when autumn rains failed. ⇄ Prolonged drought struck the province and widespread famine ensued."
                },
                {
                    "pairId": "para_r02_14",
                    "stem": "precipitate",
                    "paraphrase": "bring on a sudden collapse",
                    "ruleType": "释义解释",
                    "zh": "骤然引发，加速促成",
                    "contextExample": "Speculative railway bond defaults brought on a sudden collapse in regional credit. ⇄ Overextended bank lending precipitated the financial panic of 1873."
                },
                {
                    "pairId": "para_r02_15",
                    "stem": "counteract",
                    "paraphrase": "offset the damaging impact of",
                    "ruleType": "释义解释",
                    "zh": "抵消，对抗",
                    "contextExample": "Crushed limestone applications offset the damaging impact of acid rain on lakes. ⇄ Alkaline mineral treatment counteracted watershed acidification."
                },
                {
                    "pairId": "para_r02_16",
                    "stem": "facilitate",
                    "paraphrase": "enable smoother cargo transfer",
                    "ruleType": "词性转换",
                    "zh": "促进，使便利",
                    "contextExample": "Uniform steel freight boxes enabled smoother cargo transfer between ships and trains. ⇄ Standardised containers facilitated global intermodal trade."
                },
                {
                    "pairId": "para_r02_17",
                    "stem": "detrimental to",
                    "paraphrase": "inflict lasting harm upon",
                    "ruleType": "词性转换",
                    "zh": "对……有害",
                    "contextExample": "Bright highway floodlights inflict lasting harm upon nocturnal moth navigation. ⇄ Artificial night lighting proves detrimental to insect pollinators."
                },
                {
                    "pairId": "para_r02_18",
                    "stem": "conducive to",
                    "paraphrase": "offer ideal conditions for",
                    "ruleType": "词性转换",
                    "zh": "有助于，有利于",
                    "contextExample": "Cool limestone cellars offer ideal conditions for ageing artisan cheeses. ⇄ Stable subterranean humidity is highly conducive to slow fermentation."
                },
                {
                    "pairId": "para_r02_19",
                    "stem": "repercussion",
                    "paraphrase": "unintended downstream consequence",
                    "ruleType": "释义解释",
                    "zh": "连锁后果，不良影响",
                    "contextExample": "Trapping river silt behind high dams produced unintended downstream consequences for deltas. ⇄ Engineers underestimated the ecological repercussions of river damming."
                },
                {
                    "pairId": "para_r02_20",
                    "stem": "by-product",
                    "paraphrase": "be generated alongside primary manufacturing",
                    "ruleType": "语态句式",
                    "zh": "副产品，附带产物",
                    "contextExample": "Coal tar was generated alongside municipal gas manufacturing and later yielded synthetic dyes. ⇄ An industrial by-product of town-gas plants launched organic chemistry."
                },
                {
                    "pairId": "para_r02_21",
                    "stem": "hinge on",
                    "paraphrase": "be heavily dependent upon",
                    "ruleType": "词性转换",
                    "zh": "取决于，依……而定",
                    "contextExample": "Successful desert seed germination is heavily dependent upon brief winter downpours. ⇄ Survival of annual arid flora hinges on seasonal rainfall timing."
                },
                {
                    "pairId": "para_r02_22",
                    "stem": "undermine",
                    "paraphrase": "erode the effectiveness of",
                    "ruleType": "释义解释",
                    "zh": "暗中削弱，动摇",
                    "contextExample": "Cross-border contraband trade eroded the effectiveness of high import duties. ⇄ Widespread coastal smuggling undermined royal customs revenues."
                },
                {
                    "pairId": "para_r02_23",
                    "stem": "bolster",
                    "paraphrase": "lend substantial support to",
                    "ruleType": "词性转换",
                    "zh": "巩固，增强",
                    "contextExample": "Newly discovered tax rolls lent substantial support to the demographic thesis. ⇄ Archival parish records bolstered the historian's population estimate."
                },
                {
                    "pairId": "para_r02_24",
                    "stem": "deter",
                    "paraphrase": "discourage motorists from entering",
                    "ruleType": "反义否定",
                    "zh": "威慑，劝阻",
                    "contextExample": "Weekday congestion tolls discouraged solo motorists from entering the historic core. ⇄ Peak-hour road pricing deterred private car commuting."
                },
                {
                    "pairId": "para_r02_25",
                    "stem": "prompt",
                    "paraphrase": "lead safety inspectors to overhaul",
                    "ruleType": "语态句式",
                    "zh": "促使，激起",
                    "contextExample": "Hairline girder cracks led bridge inspectors to overhaul structural safety codes. ⇄ Minor fatigue fractures prompted an immediate engineering review."
                },
                {
                    "pairId": "para_r02_26",
                    "stem": "suppress",
                    "paraphrase": "keep undergrowth blazes in check",
                    "ruleType": "释义解释",
                    "zh": "压制，抑制",
                    "contextExample": "Decades of total fire exclusion kept minor undergrowth blazes in check artificially. ⇄ Forestry crews suppressed natural low-intensity woodland fires."
                },
                {
                    "pairId": "para_r02_27",
                    "stem": "account for",
                    "paraphrase": "explain why coastal winters remain mild",
                    "ruleType": "语态句式",
                    "zh": "解释，说明原因",
                    "contextExample": "Warm North Atlantic currents explain why Norwegian ports remain ice-free in January. ⇄ Ocean heat transport accounts for mild high-latitude winters."
                },
                {
                    "pairId": "para_r02_28",
                    "stem": "ramification",
                    "paraphrase": "far-reaching legal implication",
                    "ruleType": "释义解释",
                    "zh": "深远后果，衍生影响",
                    "contextExample": "Patenting human gene sequences carried far-reaching legal implications for hospitals. ⇄ Courts debated the ethical ramifications of biotechnology patents."
                },
                {
                    "pairId": "para_r02_29",
                    "stem": "stimulate",
                    "paraphrase": "give a decisive boost to",
                    "ruleType": "词性转换",
                    "zh": "刺激，激发",
                    "contextExample": "Guaranteed feed-in tariffs gave a decisive boost to domestic solar panel factories. ⇄ Public clean-energy subsidies stimulated local green manufacturing."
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
                    "paraphrase": "impossible to survive without",
                    "ruleType": "反义否定",
                    "zh": "不可或缺的",
                    "contextExample": "Forest pine seedlings find it impossible to survive without symbiotic root fungi. ⇄ Mycorrhizal networks prove indispensable to conifer establishment."
                },
                {
                    "pairId": "para_r03_02",
                    "stem": "ubiquitous",
                    "paraphrase": "found in virtually every habitat",
                    "ruleType": "数量表达",
                    "zh": "无处不在的",
                    "contextExample": "Synthetic microfibres are now found in virtually every marine habitat sampled. ⇄ Microscopic plastic debris has become ubiquitous across ocean basins."
                },
                {
                    "pairId": "para_r03_03",
                    "stem": "paramount",
                    "paraphrase": "take precedence over all other goals",
                    "ruleType": "词性转换",
                    "zh": "至高无上的，首要的",
                    "contextExample": "Crew survivability took precedence over all other design goals in capsule tests. ⇄ Astronaut safety remained paramount throughout spacecraft engineering."
                },
                {
                    "pairId": "para_r03_04",
                    "stem": "inevitable",
                    "paraphrase": "cannot be avoided in the long run",
                    "ruleType": "反义否定",
                    "zh": "不可避免的，必然的",
                    "contextExample": "Gradual mechanical wear on turbine blades cannot be avoided in the long run. ⇄ Component fatigue is an inevitable outcome of continuous wind loading."
                },
                {
                    "pairId": "para_r03_05",
                    "stem": "pivotal",
                    "paraphrase": "play a decisive central role in",
                    "ruleType": "词性转换",
                    "zh": "关键的，枢轴的",
                    "contextExample": "Sixteenth-century Antwerp played a decisive central role in European cloth finance. ⇄ The port city occupied a pivotal position in woollen trade networks."
                },
                {
                    "pairId": "para_r03_06",
                    "stem": "prevalent",
                    "paraphrase": "affect a high proportion of residents",
                    "ruleType": "数量表达",
                    "zh": "普遍的，盛行的",
                    "contextExample": "Iron deficiency affected a high proportion of mill workers on monotonous grain diets. ⇄ Nutritional anaemia remained prevalent across early industrial towns."
                },
                {
                    "pairId": "para_r03_07",
                    "stem": "prerequisite",
                    "paraphrase": "must be satisfied before work begins",
                    "ruleType": "语态句式",
                    "zh": "先决条件，前提",
                    "contextExample": "Reliable enforceable contracts must be satisfied before long-distance credit expands. ⇄ Legal trust forms an essential prerequisite for maritime commerce."
                },
                {
                    "pairId": "para_r03_08",
                    "stem": "cornerstone",
                    "paraphrase": "form the bedrock of",
                    "ruleType": "释义解释",
                    "zh": "基石，核心基础",
                    "contextExample": "Independent replication experiments form the bedrock of modern clinical medicine. ⇄ Blinded peer verification remains the cornerstone of scientific inquiry."
                },
                {
                    "pairId": "para_r03_09",
                    "stem": "pervasive",
                    "paraphrase": "permeate every layer of daily life",
                    "ruleType": "词性转换",
                    "zh": "弥漫的，遍布各处的",
                    "contextExample": "Automated recommendation engines now permeate every layer of online consumption. ⇄ Algorithmic filtering has become a pervasive feature of digital retail."
                },
                {
                    "pairId": "para_r03_10",
                    "stem": "imperative",
                    "paraphrase": "require urgent action from planners",
                    "ruleType": "词性转换",
                    "zh": "迫切必要的",
                    "contextExample": "Subsiding delta megacities require urgent action from groundwater regulators. ⇄ Restricting deep well extraction has become imperative for coastal cities."
                },
                {
                    "pairId": "para_r03_11",
                    "stem": "commonplace",
                    "paraphrase": "no longer regarded as unusual",
                    "ruleType": "反义否定",
                    "zh": "司空见惯的",
                    "contextExample": "Clear glass windowpanes were no longer regarded as unusual in eighteenth-century cottages. ⇄ Domestic glazed windows became commonplace as kiln taxes fell."
                },
                {
                    "pairId": "para_r03_12",
                    "stem": "intrinsic",
                    "paraphrase": "inseparable from human nature",
                    "ruleType": "反义否定",
                    "zh": "固有的，内在的",
                    "contextExample": "Exploratory pretend play appears inseparable from early childhood cognitive growth. ⇄ Spontaneous curiosity is an intrinsic aspect of infant development."
                },
                {
                    "pairId": "para_r03_13",
                    "stem": "salient",
                    "paraphrase": "stand out most clearly in the survey",
                    "ruleType": "词性转换",
                    "zh": "显著的，突出的",
                    "contextExample": "Rural-to-urban youth migration stood out most clearly in the ten-year census report. ⇄ Demographers highlighted the most salient population shifts."
                },
                {
                    "pairId": "para_r03_14",
                    "stem": "integral",
                    "paraphrase": "form an inseparable part of",
                    "ruleType": "反义否定",
                    "zh": "构成整体所必需的",
                    "contextExample": "Tidal mangrove forests form an inseparable part of tropical shoreline defence. ⇄ Coastal wetlands are integral to typhoon surge protection."
                },
                {
                    "pairId": "para_r03_15",
                    "stem": "omnipresent",
                    "paraphrase": "heard across every district of the city",
                    "ruleType": "语态句式",
                    "zh": "无所不在的",
                    "contextExample": "Low-frequency tyre noise is heard across every district of sprawling motor cities. ⇄ Background traffic hum feels omnipresent in modern suburbs."
                },
                {
                    "pairId": "para_r03_16",
                    "stem": "overriding",
                    "paraphrase": "outweigh every secondary consideration",
                    "ruleType": "释义解释",
                    "zh": "压倒一切的，首要的",
                    "contextExample": "Structural weight limits outweighed every secondary consideration in airship frames. ⇄ Mass reduction remained the overriding priority for early aviation."
                },
                {
                    "pairId": "para_r03_17",
                    "stem": "invariable",
                    "paraphrase": "occur without a single exception",
                    "ruleType": "反义否定",
                    "zh": "一成不变的，毫无例外的",
                    "contextExample": "Arctic terns followed the coastal ridge without a single exception across eight years. ⇄ Satellite tags revealed an almost invariable autumn migration corridor."
                },
                {
                    "pairId": "para_r03_18",
                    "stem": "mainstay",
                    "paraphrase": "provide the primary livelihood for",
                    "ruleType": "词性转换",
                    "zh": "支柱，主要依靠",
                    "contextExample": "Inshore lobster trapping provided the primary livelihood for dozens of island villages. ⇄ Small-boat shellfish harvesting remained the economic mainstay."
                },
                {
                    "pairId": "para_r03_19",
                    "stem": "endemic to",
                    "paraphrase": "restricted exclusively to one region",
                    "ruleType": "语态句式",
                    "zh": "某地特有的，地方性的",
                    "contextExample": "Flightless kiwi species are restricted exclusively to New Zealand forest habitats. ⇄ Several nocturnal ground birds are endemic to isolated island chains."
                },
                {
                    "pairId": "para_r03_20",
                    "stem": "compelling",
                    "paraphrase": "persuasive enough to convince experts",
                    "ruleType": "释义解释",
                    "zh": "令人信服的，极具说服力的",
                    "contextExample": "Deep ice-core records proved persuasive enough to convince sceptical experts. ⇄ Glacial data provided compelling proof for the climate shift hypothesis."
                },
                {
                    "pairId": "para_r03_21",
                    "stem": "fundamental",
                    "paraphrase": "reshape the very foundation of",
                    "ruleType": "词性转换",
                    "zh": "根本的，基础的",
                    "contextExample": "Grid-scale lithium batteries are reshaping the very foundation of power dispatch. ⇄ Cheap storage represents a fundamental shift in electricity networks."
                },
                {
                    "pairId": "para_r03_22",
                    "stem": "unavoidable",
                    "paraphrase": "impossible to prevent altogether",
                    "ruleType": "反义否定",
                    "zh": "无法回避的",
                    "contextExample": "Minor frictional heat losses prove impossible to prevent altogether in mechanical gears. ⇄ Some energy dissipation is unavoidable during power transmission."
                },
                {
                    "pairId": "para_r03_23",
                    "stem": "customary",
                    "paraphrase": "long established as standard practice",
                    "ruleType": "语态句式",
                    "zh": "惯常的，习俗规定的",
                    "contextExample": "Seven-year workshop contracts were long established as standard practice among silversmiths. ⇄ Formal guild apprenticeships were customary in medieval crafts."
                },
                {
                    "pairId": "para_r03_24",
                    "stem": "landmark study",
                    "paraphrase": "research that transformed medical thinking",
                    "ruleType": "语态句式",
                    "zh": "里程碑式的研究",
                    "contextExample": "Doll and Hill published clinical research that transformed medical thinking on tobacco. ⇄ A landmark epidemiological study linked smoking to lung disease."
                },
                {
                    "pairId": "para_r03_25",
                    "stem": "universal",
                    "paraphrase": "observed across every known culture",
                    "ruleType": "语态句式",
                    "zh": "普遍适用的，全人类的",
                    "contextExample": "Gentle rhythmic lullabies are observed across every known human society studied. ⇄ Soothing infant songs appear to be a nearly universal cultural trait."
                },
                {
                    "pairId": "para_r03_26",
                    "stem": "crucial",
                    "paraphrase": "of decisive importance to recovery",
                    "ruleType": "词性转换",
                    "zh": "至关重要的",
                    "contextExample": "Prompt rehydration therapy proved of decisive importance to patient survival. ⇄ Early clinical intervention was crucial during waterborne epidemics."
                },
                {
                    "pairId": "para_r03_27",
                    "stem": "predominant",
                    "paraphrase": "account for the vast majority of",
                    "ruleType": "数量表达",
                    "zh": "占主导地位的",
                    "contextExample": "Maritime container vessels still account for the vast majority of intercontinental freight. ⇄ Ocean shipping remains the predominant mode of global trade."
                },
                {
                    "pairId": "para_r03_28",
                    "stem": "irreplaceable",
                    "paraphrase": "lack any viable artificial substitute",
                    "ruleType": "反义否定",
                    "zh": "不可替代的",
                    "contextExample": "Ancient boreal peatlands lack any viable artificial substitute for dense carbon storage. ⇄ Intact bog ecosystems remain irreplaceable climate buffers."
                },
                {
                    "pairId": "para_r03_29",
                    "stem": "routine inspection",
                    "paraphrase": "safety checks carried out regularly",
                    "ruleType": "词性转换",
                    "zh": "常规例行检查",
                    "contextExample": "Ultrasonic hull checks are carried out regularly whenever tankers enter dry dock. ⇄ Routine vessel inspections prevent catastrophic offshore oil leaks."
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
                    "stem": "vulnerable to",
                    "paraphrase": "easily damaged by rising heat",
                    "ruleType": "语态句式",
                    "zh": "易受……伤害的，脆弱的",
                    "contextExample": "Shallow branching corals are easily damaged by even brief summer temperature spikes. ⇄ Reef-building organisms remain highly vulnerable to marine heatwaves."
                },
                {
                    "pairId": "para_r04_02",
                    "stem": "jeopardise",
                    "paraphrase": "place coastal livelihoods at grave risk",
                    "ruleType": "词性转换",
                    "zh": "危及，损害",
                    "contextExample": "Unregulated bottom trawling placed artisanal fishing livelihoods at grave risk. ⇄ Destructive seabed nets jeopardised inshore fish nurseries."
                },
                {
                    "pairId": "para_r04_03",
                    "stem": "bottleneck",
                    "paraphrase": "hold up capacity across the entire line",
                    "ruleType": "释义解释",
                    "zh": "瓶颈，制约因素",
                    "contextExample": "A single-track Victorian tunnel held up freight capacity across the entire rail corridor. ⇄ Outdated junction infrastructure created a severe transport bottleneck."
                },
                {
                    "pairId": "para_r04_04",
                    "stem": "susceptible to",
                    "paraphrase": "prone to contracting fungal blight",
                    "ruleType": "释义解释",
                    "zh": "易受……影响的，易患……的",
                    "contextExample": "Genetically uniform potato fields proved prone to contracting devastating fungal blight. ⇄ Monoculture crops are far more susceptible to epidemic pathogens."
                },
                {
                    "pairId": "para_r04_05",
                    "stem": "on the brink of extinction",
                    "paraphrase": "hover near total disappearance",
                    "ruleType": "词性转换",
                    "zh": "濒临灭绝",
                    "contextExample": "Yangtze freshwater porpoises hovered near total disappearance before sand dredging halted. ⇄ Several river cetaceans stood on the brink of extinction."
                },
                {
                    "pairId": "para_r04_06",
                    "stem": "impede",
                    "paraphrase": "obstruct the free flow of barges",
                    "ruleType": "释义解释",
                    "zh": "阻碍，妨碍",
                    "contextExample": "Shifting estuarine sandbars obstructed the free flow of heavily laden grain barges. ⇄ Silt accumulation impeded inland river navigation."
                },
                {
                    "pairId": "para_r04_07",
                    "stem": "fragile",
                    "paraphrase": "recover poorly once trampled",
                    "ruleType": "反义否定",
                    "zh": "脆弱的，难恢复的",
                    "contextExample": "High-alpine moss crusts recover poorly once trampled by off-trail hikers. ⇄ Mountain tundra constitutes an exceptionally fragile plant community."
                },
                {
                    "pairId": "para_r04_08",
                    "stem": "deplete",
                    "paraphrase": "drain underground reserves almost dry",
                    "ruleType": "数量表达",
                    "zh": "耗尽，使枯竭",
                    "contextExample": "Decades of centre-pivot irrigation drained fossil aquifers almost dry across the plains. ⇄ Intensive desert farming depleted non-renewable groundwater."
                },
                {
                    "pairId": "para_r04_09",
                    "stem": "constraint",
                    "paraphrase": "restrict how far early aircraft could fly",
                    "ruleType": "词性转换",
                    "zh": "限制，约束条件",
                    "contextExample": "Heavy lead-acid batteries restricted how far early electric prototypes could fly. ⇄ Energy density acted as the primary technical constraint on aviation."
                },
                {
                    "pairId": "para_r04_10",
                    "stem": "perish",
                    "paraphrase": "fail to survive sub-zero frosts",
                    "ruleType": "反义否定",
                    "zh": "死亡，消亡",
                    "contextExample": "Uninsulated citrus saplings failed to survive prolonged sub-zero January frosts. ⇄ Young orchard trees perished during the severe winter freeze."
                },
                {
                    "pairId": "para_r04_11",
                    "stem": "vanish",
                    "paraphrase": "leave behind no surviving trace",
                    "ruleType": "反义否定",
                    "zh": "消失，绝迹",
                    "contextExample": "Several timber mining camps left behind no surviving trace once silver veins ran out. ⇄ Remote frontier settlements vanished within a single decade."
                },
                {
                    "pairId": "para_r04_12",
                    "stem": "precarious",
                    "paraphrase": "lack any guaranteed weekly income",
                    "ruleType": "反义否定",
                    "zh": "不稳定的，岌岌可危的",
                    "contextExample": "Casual dockworkers lacked any guaranteed weekly income when winter gales closed ports. ⇄ Maritime day labourers endured a precarious financial existence."
                },
                {
                    "pairId": "para_r04_13",
                    "stem": "obstruct",
                    "paraphrase": "be blocked by fallen masonry",
                    "ruleType": "语态句式",
                    "zh": "堵塞，遮挡",
                    "contextExample": "The Roman stone aqueduct was blocked by fallen arch masonry after the tremor. ⇄ Earthquake debris obstructed municipal water channels."
                },
                {
                    "pairId": "para_r04_14",
                    "stem": "eradicate",
                    "paraphrase": "wipe out the disease completely",
                    "ruleType": "释义解释",
                    "zh": "根除，彻底消灭",
                    "contextExample": "Coordinated global ring-vaccination campaigns wiped out smallpox completely by 1980. ⇄ Public-health teams successfully eradicated the viral pathogen."
                },
                {
                    "pairId": "para_r04_15",
                    "stem": "handicap",
                    "paraphrase": "put inland regions at a disadvantage",
                    "ruleType": "词性转换",
                    "zh": "妨碍，使处于不利地位",
                    "contextExample": "Steep mountain passes put landlocked provinces at a severe trading disadvantage. ⇄ Difficult terrain handicapped bulk agricultural exports."
                },
                {
                    "pairId": "para_r04_16",
                    "stem": "finite resource",
                    "paraphrase": "deposits that cannot be replenished",
                    "ruleType": "反义否定",
                    "zh": "有限的不可再生资源",
                    "contextExample": "High-grade phosphate rock consists of geological deposits that cannot be replenished. ⇄ Mineral fertilisers rely upon a strictly finite natural resource."
                },
                {
                    "pairId": "para_r04_17",
                    "stem": "defenceless",
                    "paraphrase": "possess no natural defence against",
                    "ruleType": "反义否定",
                    "zh": "毫无防备的",
                    "contextExample": "Island ground-nesting parrots possessed no natural defence against shipborne rats. ⇄ Flightless endemic birds proved defenceless against invasive predators."
                },
                {
                    "pairId": "para_r04_18",
                    "stem": "thwart",
                    "paraphrase": "prevent salvage crews from reaching",
                    "ruleType": "反义否定",
                    "zh": "挫败，阻挠",
                    "contextExample": "Relentless autumn gales prevented diving crews from reaching the sunken galleon. ⇄ Violent sea conditions thwarted treasure recovery attempts."
                },
                {
                    "pairId": "para_r04_19",
                    "stem": "soil degradation",
                    "paraphrase": "fertile farmland losing organic matter",
                    "ruleType": "语态句式",
                    "zh": "土壤退化",
                    "contextExample": "Overgrazed dryland pastures are rapidly losing topsoil and organic carbon matter. ⇄ Widespread soil degradation threatens semi-arid ranching."
                },
                {
                    "pairId": "para_r04_20",
                    "stem": "freshwater scarcity",
                    "paraphrase": "chronic shortfall in drinking supplies",
                    "ruleType": "数量表达",
                    "zh": "淡水匮乏",
                    "contextExample": "Rapidly growing oasis towns face a chronic shortfall in safe drinking supplies. ⇄ Arid basins confront worsening freshwater scarcity."
                },
                {
                    "pairId": "para_r04_21",
                    "stem": "encroach on",
                    "paraphrase": "push steadily into wildlife wetlands",
                    "ruleType": "释义解释",
                    "zh": "蚕食，侵占",
                    "contextExample": "Low-density suburban housing estates pushed steadily into coastal migratory marshes. ⇄ Urban sprawl encroached on protected wading-bird habitats."
                },
                {
                    "pairId": "para_r04_22",
                    "stem": "curb",
                    "paraphrase": "place strict ceilings on",
                    "ruleType": "词性转换",
                    "zh": "遏制，限制",
                    "contextExample": "Port authorities placed strict sulphur ceilings on marine bunker fuels. ⇄ Harbour regulations curbed toxic ship exhaust emissions."
                },
                {
                    "pairId": "para_r04_23",
                    "stem": "exposed to",
                    "paraphrase": "left unprotected against damp air",
                    "ruleType": "反义否定",
                    "zh": "暴露于，遭受",
                    "contextExample": "Excavated limestone reliefs were left unprotected against corrosive urban moisture. ⇄ Ancient carvings exposed to acid humidity weathered rapidly."
                },
                {
                    "pairId": "para_r04_24",
                    "stem": "act as a deterrent",
                    "paraphrase": "discourage poachers from offending",
                    "ruleType": "词性转换",
                    "zh": "起到威慑遏制作用",
                    "contextExample": "GPS collar tracking and heavy fines discouraged ivory poachers from entering reserves. ⇄ Ranger patrols acted as an effective deterrent against wildlife crime."
                },
                {
                    "pairId": "para_r04_25",
                    "stem": "decimate",
                    "paraphrase": "wipe out over two-thirds of",
                    "ruleType": "数量表达",
                    "zh": "毁掉大部分，重创",
                    "contextExample": "Imported chestnut blight wiped out over two-thirds of mature canopy trees within years. ⇄ The fungal epidemic decimated eastern hardwood forests."
                },
                {
                    "pairId": "para_r04_26",
                    "stem": "restrictive",
                    "paraphrase": "allow builders very little flexibility",
                    "ruleType": "反义否定",
                    "zh": "限制性的，严苛的",
                    "contextExample": "Heritage conservation bylaws allow homeowners very little exterior design flexibility. ⇄ Historic districts enforce highly restrictive renovation codes."
                },
                {
                    "pairId": "para_r04_27",
                    "stem": "at stake",
                    "paraphrase": "risk being lost forever",
                    "ruleType": "语态句式",
                    "zh": "岌岌可危，面临得失风险",
                    "contextExample": "Centuries of oral botanical knowledge risk being lost forever as elders pass away. ⇄ Indigenous medicinal traditions are at stake across rainforest regions."
                },
                {
                    "pairId": "para_r04_28",
                    "stem": "exhaust",
                    "paraphrase": "use up every accessible coal seam",
                    "ruleType": "数量表达",
                    "zh": "耗尽，用光",
                    "contextExample": "Eighteenth-century miners used up every easily accessible surface coal seam first. ⇄ Early collieries exhausted shallow fuel deposits within decades."
                },
                {
                    "pairId": "para_r04_29",
                    "stem": "timber, slate and lime mortar",
                    "paraphrase": "traditional building materials",
                    "ruleType": "上下义",
                    "zh": "传统建筑材料",
                    "contextExample": "Cottages built from local timber, split slate and breathable lime mortar resisted damp. ⇄ Historic rural homes relied on traditional building materials."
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
                    "paraphrase": "put forward a forceful argument that",
                    "ruleType": "词性转换",
                    "zh": "主张，坚称",
                    "contextExample": "Several cognitive linguists put forward a forceful argument that grammar rules are innate. ⇄ Chomsky's followers contend that syntactic wiring is inborn."
                },
                {
                    "pairId": "para_r05_02",
                    "stem": "skeptical",
                    "paraphrase": "remain unconvinced by early claims",
                    "ruleType": "反义否定",
                    "zh": "怀疑的，持保留态度的",
                    "contextExample": "Most geophysicists remained unconvinced by Wegener's early continental-drift lectures. ⇄ Mainstream researchers were initially skeptical of plate motion."
                },
                {
                    "pairId": "para_r05_03",
                    "stem": "refute",
                    "paraphrase": "disprove the long-standing hypothesis",
                    "ruleType": "反义否定",
                    "zh": "驳倒，证伪",
                    "contextExample": "Accelerator radiocarbon dates disproved the long-standing late-settlement hypothesis. ⇄ New archaeological chronology refuted earlier migration models."
                },
                {
                    "pairId": "para_r05_04",
                    "stem": "advocate",
                    "paraphrase": "campaign publicly in favour of",
                    "ruleType": "词性转换",
                    "zh": "提倡，拥护",
                    "contextExample": "Public-health doctors campaigned publicly in favour of pedestrianised school streets. ⇄ Medical associations advocated car-free zones outside classrooms."
                },
                {
                    "pairId": "para_r05_05",
                    "stem": "scientific consensus",
                    "paraphrase": "broad agreement among researchers",
                    "ruleType": "释义解释",
                    "zh": "科学界共识",
                    "contextExample": "Broad agreement among atmospheric researchers emerged after satellite ozone measurements. ⇄ Firm scientific consensus backed the Montreal CFC treaty."
                },
                {
                    "pairId": "para_r05_06",
                    "stem": "popular misconception",
                    "paraphrase": "widely believed myth that proves false",
                    "ruleType": "反义否定",
                    "zh": "普遍的误解",
                    "contextExample": "The widely believed myth that desert bats cannot see in daylight proved completely false. ⇄ Field biologists corrected a popular misconception regarding bat vision."
                },
                {
                    "pairId": "para_r05_07",
                    "stem": "postulate",
                    "paraphrase": "propose the existence of an unseen body",
                    "ruleType": "词性转换",
                    "zh": "假定，提出假说",
                    "contextExample": "Nineteenth-century mathematicians proposed the existence of an outer planet from orbit wobbles. ⇄ Astronomers postulated Neptune before telescopes spotted it."
                },
                {
                    "pairId": "para_r05_08",
                    "stem": "dismiss",
                    "paraphrase": "write off as impractical fantasy",
                    "ruleType": "释义解释",
                    "zh": "对……不予理会，摒弃",
                    "contextExample": "Railway investors initially wrote off transoceanic voice cables as impractical fantasy. ⇄ Prominent engineers dismissed early submarine telephony."
                },
                {
                    "pairId": "para_r05_09",
                    "stem": "corroborate",
                    "paraphrase": "be backed up by independent ice cores",
                    "ruleType": "语态句式",
                    "zh": "证实，佐证",
                    "contextExample": "Medieval monastery weather chronicles were backed up by Greenland sulphate ice cores. ⇄ Geological evidence corroborated historical volcanic records."
                },
                {
                    "pairId": "para_r05_10",
                    "stem": "dispute",
                    "paraphrase": "call the accuracy of figures into question",
                    "ruleType": "词性转换",
                    "zh": "对……提出异议，争论",
                    "contextExample": "Economic historians called the accuracy of medieval port customs rolls into question. ⇄ Several scholars disputed the official tax census totals."
                },
                {
                    "pairId": "para_r05_11",
                    "stem": "concede",
                    "paraphrase": "admit reluctantly that limits exist",
                    "ruleType": "释义解释",
                    "zh": "承认，退一步说",
                    "contextExample": "Even ardent wind-power supporters admit reluctantly that calm winter weeks require backup. ⇄ Clean-energy proponents concede the need for grid storage."
                },
                {
                    "pairId": "para_r05_12",
                    "stem": "scrutinise",
                    "paraphrase": "subject trial logs to close inspection",
                    "ruleType": "词性转换",
                    "zh": "仔细审查，详查",
                    "contextExample": "Independent statisticians subjected every clinical trial log to close line-by-line inspection. ⇄ Regulatory panels scrutinised raw hospital patient data."
                },
                {
                    "pairId": "para_r05_13",
                    "stem": "endorse",
                    "paraphrase": "give formal backing to",
                    "ruleType": "词性转换",
                    "zh": "赞同，背书支持",
                    "contextExample": "Paediatric associations gave formal institutional backing to fortified infant cereals. ⇄ National nutrition boards endorsed micronutrient supplementation."
                },
                {
                    "pairId": "para_r05_14",
                    "stem": "controversial",
                    "paraphrase": "spark fierce debate among residents",
                    "ruleType": "词性转换",
                    "zh": "有争议的",
                    "contextExample": "Reintroducing grey wolves into alpine valleys sparked fierce debate among sheep farmers. ⇄ Predator rewilding remained highly controversial in rural districts."
                },
                {
                    "pairId": "para_r05_15",
                    "stem": "speculate",
                    "paraphrase": "advance tentative guesses without proof",
                    "ruleType": "反义否定",
                    "zh": "推测，臆测",
                    "contextExample": "Without intact DNA samples, palaeontologists could only advance tentative guesses about plumage. ⇄ Early fossil hunters speculated about dinosaur colouration."
                },
                {
                    "pairId": "para_r05_16",
                    "stem": "prevailing orthodoxy",
                    "paraphrase": "dominant view accepted at the time",
                    "ruleType": "语态句式",
                    "zh": "当时占统治地位的主流学说",
                    "contextExample": "Galileo challenged the dominant astronomical view accepted across seventeenth-century universities. ⇄ Telescopic moons overturned the prevailing orthodoxy."
                },
                {
                    "pairId": "para_r05_17",
                    "stem": "cast doubt on",
                    "paraphrase": "undermine confidence in earlier models",
                    "ruleType": "释义解释",
                    "zh": "对……产生怀疑",
                    "contextExample": "Deep-sea stone tools undermined scholarly confidence in coastal-route migration dates. ⇄ Underwater excavations cast doubt on conventional settlement timelines."
                },
                {
                    "pairId": "para_r05_18",
                    "stem": "substantiate",
                    "paraphrase": "support claims with empirical measurements",
                    "ruleType": "词性转换",
                    "zh": "用事实证实",
                    "contextExample": "Three-year acoustic buoy logs supported her whale-detour claims with empirical measurements. ⇄ Field telemetry substantiated the marine noise hypothesis."
                },
                {
                    "pairId": "para_r05_19",
                    "stem": "ambiguous",
                    "paraphrase": "open to conflicting interpretations",
                    "ruleType": "释义解释",
                    "zh": "模棱两可的，含糊的",
                    "contextExample": "Fragmentary Bronze Age clay tablets remain open to conflicting scholarly interpretations. ⇄ Undeciphered linear symbols yielded ambiguous translation results."
                },
                {
                    "pairId": "para_r05_20",
                    "stem": "reconcile",
                    "paraphrase": "bridge the gap between rival theories",
                    "ruleType": "释义解释",
                    "zh": "调和，使一致",
                    "contextExample": "Quantum electrodynamics bridged the apparent gap between wave and particle light theories. ⇄ Twentieth-century physicists reconciled two competing optical models."
                },
                {
                    "pairId": "para_r05_21",
                    "stem": "overlook",
                    "paraphrase": "fail to take soil microbes into account",
                    "ruleType": "反义否定",
                    "zh": "忽视，未注意到",
                    "contextExample": "Early carbon-cycle simulations failed to take subterranean fungal respiration into account. ⇄ First-generation climate models overlooked microbial soil activity."
                },
                {
                    "pairId": "para_r05_22",
                    "stem": "central tenet",
                    "paraphrase": "foundational assumption underlying",
                    "ruleType": "释义解释",
                    "zh": "核心信条，基本前提",
                    "contextExample": "Rational self-interest formed the foundational assumption underlying classical market models. ⇄ Behavioural experiments challenged a central tenet of economics."
                },
                {
                    "pairId": "para_r05_23",
                    "stem": "debunk",
                    "paraphrase": "expose skull-reading claims as fraudulent",
                    "ruleType": "释义解释",
                    "zh": "揭穿，破除迷信",
                    "contextExample": "Controlled anatomical measurements exposed nineteenth-century phrenology claims as unfounded. ⇄ Neurologists thoroughly debunked skull-bump personality theories."
                },
                {
                    "pairId": "para_r05_24",
                    "stem": "proponent",
                    "paraphrase": "those campaigning in support of",
                    "ruleType": "词性转换",
                    "zh": "支持者，倡导者",
                    "contextExample": "Engineers campaigning in support of tidal lagoons cited predictable lunar generation cycles. ⇄ Proponents of estuarine barrages emphasised reliable output."
                },
                {
                    "pairId": "para_r05_25",
                    "stem": "critics of the scheme",
                    "paraphrase": "opponents who voiced strong objections",
                    "ruleType": "词性转换",
                    "zh": "该方案的批评反对者",
                    "contextExample": "Local anglers voiced strong objections to damming the salmon spawning estuary. ⇄ Critics of the hydroelectric scheme warned of fish migration losses."
                },
                {
                    "pairId": "para_r05_26",
                    "stem": "shift in public perception",
                    "paraphrase": "marshes came to be seen differently",
                    "ruleType": "语态句式",
                    "zh": "公众认知观念的转变",
                    "contextExample": "Coastal marshes came to be seen as valuable flood buffers rather than mosquito swamps. ⇄ Environmental education drove a major shift in public perception."
                },
                {
                    "pairId": "para_r05_27",
                    "stem": "unfounded",
                    "paraphrase": "lack any solid empirical basis",
                    "ruleType": "反义否定",
                    "zh": "毫无根据的",
                    "contextExample": "Early panics that passenger trains would suffocate riders lacked any solid physical basis. ⇄ Nineteenth-century fears of high-speed rail travel proved unfounded."
                },
                {
                    "pairId": "para_r05_28",
                    "stem": "verify",
                    "paraphrase": "confirm the accuracy of readings",
                    "ruleType": "词性转换",
                    "zh": "核实，查证",
                    "contextExample": "Laser satellite altimetry confirmed the accuracy of coastal tide-gauge sea-level logs. ⇄ Spaceborne instruments verified century-long ocean measurements."
                },
                {
                    "pairId": "para_r05_29",
                    "stem": "journals, monographs and census rolls",
                    "paraphrase": "printed archival sources",
                    "ruleType": "上下义",
                    "zh": "书面档案文献资料",
                    "contextExample": "Historians cross-checked parish journals, guild monographs and royal tax census rolls. ⇄ Demographic reconstructions relied on diverse printed archival sources."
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
                    "stem": "precursor to",
                    "paraphrase": "pave the way for later calculators",
                    "ruleType": "释义解释",
                    "zh": "……的先驱/前身",
                    "contextExample": "Punched-card jacquard silk looms paved the way for mechanical tabulating machines. ⇄ Automated weaving frames served as a direct precursor to early computers."
                },
                {
                    "pairId": "para_r06_02",
                    "stem": "subsequent",
                    "paraphrase": "carried out in later decades",
                    "ruleType": "语态句式",
                    "zh": "随后的，后来的",
                    "contextExample": "Deeper radar surveys carried out in later decades revealed a buried outer moat. ⇄ Subsequent excavations expanded the mapped boundary of the citadel."
                },
                {
                    "pairId": "para_r06_03",
                    "stem": "contemporary",
                    "paraphrase": "constructed in the present era",
                    "ruleType": "语态句式",
                    "zh": "当代的",
                    "contextExample": "Cross-laminated timber towers constructed in the present era rival concrete high-rises. ⇄ Contemporary wooden architecture meets strict fire-resistance codes."
                },
                {
                    "pairId": "para_r06_04",
                    "stem": "obsolete",
                    "paraphrase": "fall out of practical use",
                    "ruleType": "反义否定",
                    "zh": "淘汰的，过时的",
                    "contextExample": "Morse-code coastal signal stations fell out of practical use once satellite beacons spread. ⇄ Manual telegraph relays became obsolete in maritime rescue."
                },
                {
                    "pairId": "para_r06_05",
                    "stem": "simultaneous",
                    "paraphrase": "occur at the exact same moment",
                    "ruleType": "释义解释",
                    "zh": "同时发生的",
                    "contextExample": "Seismographs recorded tremors occurring at the exact same moment on opposite ocean rims. ⇄ Simultaneous fault ruptures triggered trans-Pacific tsunami warnings."
                },
                {
                    "pairId": "para_r06_06",
                    "stem": "date back to",
                    "paraphrase": "have been practised since 3000 BCE",
                    "ruleType": "语态句式",
                    "zh": "追溯到，起源于",
                    "contextExample": "Stone-walled terraced irrigation has been practised in Andean valleys since 3000 BCE. ⇄ Highland water-harvesting engineering dates back five millennia."
                },
                {
                    "pairId": "para_r06_07",
                    "stem": "rudimentary",
                    "paraphrase": "consist of little more than simple lenses",
                    "ruleType": "反义否定",
                    "zh": "初步的，简陋原始的",
                    "contextExample": "Seventeenth-century microscopes consisted of little more than hand-ground glass droplets. ⇄ Leeuwenhoek observed bacteria using rudimentary optical instruments."
                },
                {
                    "pairId": "para_r06_08",
                    "stem": "in chronological order",
                    "paraphrase": "arranged from earliest to most recent",
                    "ruleType": "上下义",
                    "zh": "按时间先后顺序",
                    "contextExample": "Portrait galleries are arranged from the earliest Tudor sketches to twentieth-century oils. ⇄ Museum curators hang royal paintings in strict chronological order."
                },
                {
                    "pairId": "para_r06_09",
                    "stem": "unprecedented",
                    "paraphrase": "never previously recorded in history",
                    "ruleType": "反义否定",
                    "zh": "史无前例的",
                    "contextExample": "Post-war metropolitan Tokyo grew at a speed never previously recorded in urban history. ⇄ Rapid industrialisation drove unprecedented city expansion."
                },
                {
                    "pairId": "para_r06_10",
                    "stem": "archaic",
                    "paraphrase": "survive from remote antiquity",
                    "ruleType": "语态句式",
                    "zh": "古老的，古体的",
                    "contextExample": "Several maritime salvage statutes survive almost unchanged from Mediterranean antiquity. ⇄ Admiralty courts occasionally interpret archaic legal phrasing."
                },
                {
                    "pairId": "para_r06_11",
                    "stem": "transient",
                    "paraphrase": "last for no more than a few days",
                    "ruleType": "数量表达",
                    "zh": "短暂的，转瞬即逝的",
                    "contextExample": "Atacama desert wildflower carpets last for no more than a few days after rare winter rain. ⇄ Arid botanical blooms remain brief, transient phenomena."
                },
                {
                    "pairId": "para_r06_12",
                    "stem": "perpetual",
                    "paraphrase": "continue non-stop without interruption",
                    "ruleType": "反义否定",
                    "zh": "永久的，持续不断的",
                    "contextExample": "Abyssal ocean trenches remain in darkness non-stop without seasonal interruption. ⇄ Deep-sea hydrothermal fauna evolve in perpetual obscurity."
                },
                {
                    "pairId": "para_r06_13",
                    "stem": "with the advent of",
                    "paraphrase": "once chilled cargo holds were introduced",
                    "ruleType": "语态句式",
                    "zh": "随着……的问世/出现",
                    "contextExample": "Transatlantic beef trade boomed once mechanically chilled cargo holds were introduced. ⇄ Livestock farming shifted dramatically with the advent of refrigeration."
                },
                {
                    "pairId": "para_r06_14",
                    "stem": "evolve",
                    "paraphrase": "develop incrementally across generations",
                    "ruleType": "释义解释",
                    "zh": "演变，进化",
                    "contextExample": "Ultrasonic bat echolocation developed incrementally across millions of nocturnal generations. ⇄ Complex biosonar hunting strategies evolved gradually."
                },
                {
                    "pairId": "para_r06_15",
                    "stem": "prior to",
                    "paraphrase": "before steam reapers were invented",
                    "ruleType": "语态句式",
                    "zh": "在……之前",
                    "contextExample": "Harvesting wheat required dozens of scythe labourers before steam reapers were invented. ⇄ Seasonal farm employment peaked prior to agricultural mechanisation."
                },
                {
                    "pairId": "para_r06_16",
                    "stem": "in the aftermath of",
                    "paraphrase": "immediately following the catastrophic blaze",
                    "ruleType": "释义解释",
                    "zh": "在……发生后的余波期",
                    "contextExample": "Strict brick-building ordinances passed immediately following London's catastrophic 1666 blaze. ⇄ Timber overhanging eaves were banned in the aftermath of the fire."
                },
                {
                    "pairId": "para_r06_17",
                    "stem": "longevity",
                    "paraphrase": "endure intact for two millennia",
                    "ruleType": "数量表达",
                    "zh": "长寿，持久耐用性",
                    "contextExample": "Volcanic-ash harbour piers have endured intact beneath seawater for two millennia. ⇄ Scientists marvel at the remarkable structural longevity of Roman concrete."
                },
                {
                    "pairId": "para_r06_18",
                    "stem": "bygone era",
                    "paraphrase": "historical period long since past",
                    "ruleType": "释义解释",
                    "zh": "逝去的旧时代",
                    "contextExample": "Clipper tea-racing ships evoke a maritime commercial period long since past. ⇄ Copper-hulled sailing vessels belonged to a bygone trading era."
                },
                {
                    "pairId": "para_r06_19",
                    "stem": "pioneer",
                    "paraphrase": "be the first to introduce",
                    "ruleType": "词性转换",
                    "zh": "开创，当先驱",
                    "contextExample": "Florence Nightingale was among the first to introduce polar-area mortality diagrams. ⇄ Nineteenth-century reformers pioneered visual medical statistics."
                },
                {
                    "pairId": "para_r06_20",
                    "stem": "antiquated",
                    "paraphrase": "no longer adequate for modern traffic",
                    "ruleType": "反义否定",
                    "zh": "陈旧过时的",
                    "contextExample": "Narrow wrought-iron canal bridges proved no longer adequate for heavy articulated lorries. ⇄ Municipalities reinforced antiquated nineteenth-century crossings."
                },
                {
                    "pairId": "para_r06_21",
                    "stem": "imminent",
                    "paraphrase": "expected to erupt within hours",
                    "ruleType": "数量表达",
                    "zh": "迫在眉睫的，即将来临的",
                    "contextExample": "Shallow harmonic tremors warned geologists that magma release was expected within hours. ⇄ Seismic swarms signalled an imminent volcanic eruption."
                },
                {
                    "pairId": "para_r06_22",
                    "stem": "intermittent",
                    "paraphrase": "stop and start at irregular intervals",
                    "ruleType": "反义否定",
                    "zh": "间歇性的，断断续续的",
                    "contextExample": "Offshore wind turbines stop and start generating power at irregular weather intervals. ⇄ Grid operators balance intermittent renewable electricity."
                },
                {
                    "pairId": "para_r06_23",
                    "stem": "enduring legacy",
                    "paraphrase": "influence that persists centuries later",
                    "ruleType": "语态句式",
                    "zh": "经久不衰的深远影响",
                    "contextExample": "Moorish courtyard irrigation channels exert an influence that persists centuries later in Spain. ⇄ Medieval hydraulic engineers left an enduring architectural legacy."
                },
                {
                    "pairId": "para_r06_24",
                    "stem": "since its inception",
                    "paraphrase": "from the year it was founded",
                    "ruleType": "语态句式",
                    "zh": "自创立之初起",
                    "contextExample": "The royal botanical herbarium has catalogued dried flora from the year it was founded in 1759. ⇄ Specimen exchange has continued since the institute's inception."
                },
                {
                    "pairId": "para_r06_25",
                    "stem": "supersede",
                    "paraphrase": "take the place of older copper cables",
                    "ruleType": "词性转换",
                    "zh": "取代，替代",
                    "contextExample": "High-capacity glass fibre optics took the place of older copper telephone trunk lines. ⇄ Laser data transmission rapidly superseded electrical telegraphy."
                },
                {
                    "pairId": "para_r06_26",
                    "stem": "premature",
                    "paraphrase": "announced before trials were complete",
                    "ruleType": "语态句式",
                    "zh": "过早的，草率的",
                    "contextExample": "Early press claims of cold-fusion breakthroughs were announced before replication trials finished. ⇄ Optimistic newspaper headlines proved wholly premature."
                },
                {
                    "pairId": "para_r06_27",
                    "stem": "span six decades",
                    "paraphrase": "stretch across sixty years",
                    "ruleType": "数量表达",
                    "zh": "横跨六十年",
                    "contextExample": "Jane Goodall's Gombe chimpanzee behavioural logs stretch across more than sixty years. ⇄ Continuous primate field observations span six full decades."
                },
                {
                    "pairId": "para_r06_28",
                    "stem": "novel approach",
                    "paraphrase": "method never tried before",
                    "ruleType": "反义否定",
                    "zh": "新颖独特的方法",
                    "contextExample": "Engineers tested a graphene desalination filter never tried before in municipal plants. ⇄ Researchers unveiled a novel membrane purification approach."
                },
                {
                    "pairId": "para_r06_29",
                    "stem": "stone axes, bone needles and pottery",
                    "paraphrase": "prehistoric domestic tools",
                    "ruleType": "上下义",
                    "zh": "史前日常器物工具",
                    "contextExample": "Hearths yielded polished stone axes, eyed bone needles and cord-marked cooking pottery. ⇄ Excavators catalogued a rich assemblage of prehistoric domestic tools."
                }
            ]
        },
        {
            "unitId": "para_r07",
            "category": "reading_core",
            "title": "阅读同义 07 · 数量规模、占比充足与微不足道",
            "subtitle": "精准区分大量、占主导、稀缺不足与可忽略不计的数量表达",
            "pairs": [
                {
                    "pairId": "para_r07_01",
                    "stem": "negligible",
                    "paraphrase": "so tiny as to be practically zero",
                    "ruleType": "数量表达",
                    "zh": "微不足道的，可忽略的",
                    "contextExample": "Conductive heat leakage through vacuum-insulated panels proved practically zero in winter tests. ⇄ Triple-glazed facades reduced thermal loss to a negligible level."
                },
                {
                    "pairId": "para_r07_02",
                    "stem": "abundant",
                    "paraphrase": "exist in plentiful supply",
                    "ruleType": "词性转换",
                    "zh": "丰富的，充裕的",
                    "contextExample": "Giant kelp forests exist in plentiful supply wherever cold nutrient-rich currents rise. ⇄ Marine macroalgae remain abundant along upwelling coastlines."
                },
                {
                    "pairId": "para_r07_03",
                    "stem": "marginal gain",
                    "paraphrase": "slight improvement of barely two per cent",
                    "ruleType": "数量表达",
                    "zh": "微小的边际收益",
                    "contextExample": "Deep sub-soiling produced a slight yield improvement of barely two per cent on dry plots. ⇄ Farmers achieved only marginal productivity gains from extra tillage."
                },
                {
                    "pairId": "para_r07_04",
                    "stem": "constitute",
                    "paraphrase": "account for roughly one-tenth of",
                    "ruleType": "数量表达",
                    "zh": "构成，占（比例）",
                    "contextExample": "Blanket peat bogs account for roughly one-tenth of the island's total land surface. ⇄ Waterlogged moorlands constitute ten per cent of regional territory."
                },
                {
                    "pairId": "para_r07_05",
                    "stem": "a plethora of",
                    "paraphrase": "dozens of competing varieties",
                    "ruleType": "数量表达",
                    "zh": "过多，大量",
                    "contextExample": "Consumers faced dozens of competing incompatible charger plugs before standardisation. ⇄ Electronics shops stocked a confusing plethora of power adapters."
                },
                {
                    "pairId": "para_r07_06",
                    "stem": "a dearth of",
                    "paraphrase": "severe shortage of surviving records",
                    "ruleType": "反义否定",
                    "zh": "匮乏，严重不足",
                    "contextExample": "Historians confront a severe shortage of surviving timber tax records before 1300. ⇄ Research is hindered by a dearth of early medieval manuscripts."
                },
                {
                    "pairId": "para_r07_07",
                    "stem": "substantial",
                    "paraphrase": "run into hundreds of millions",
                    "ruleType": "数量表达",
                    "zh": "大量的，可观的",
                    "contextExample": "Upgrading coastal sea dykes ran into hundreds of millions of euros over five years. ⇄ Flood-defence modernisation required substantial capital investment."
                },
                {
                    "pairId": "para_r07_08",
                    "stem": "a tiny fraction",
                    "paraphrase": "less than five per cent of",
                    "ruleType": "数量表达",
                    "zh": "极小一部分",
                    "contextExample": "LED streetlamps consume less than five per cent of the power drawn by older bulbs. ⇄ Solid-state lighting operates at a tiny fraction of former energy costs."
                },
                {
                    "pairId": "para_r07_09",
                    "stem": "myriad",
                    "paraphrase": "hundreds of distinct species",
                    "ruleType": "数量表达",
                    "zh": "无数种，大量的",
                    "contextExample": "A single tropical canopy oak harbours hundreds of distinct bark-dwelling beetle species. ⇄ Myriad insect populations coexist within old-growth tree crowns."
                },
                {
                    "pairId": "para_r07_10",
                    "stem": "disproportionate",
                    "paraphrase": "far exceed its share of population",
                    "ruleType": "数量表达",
                    "zh": "不成比例的",
                    "contextExample": "Metropolitan hubs consume energy volumes that far exceed their share of national land. ⇄ Megacities account for a disproportionate slice of electricity demand."
                },
                {
                    "pairId": "para_r07_11",
                    "stem": "modest increase",
                    "paraphrase": "rise only slightly rather than surge",
                    "ruleType": "反义否定",
                    "zh": "小幅适度增长",
                    "contextExample": "Regional museum attendance rose only slightly rather than surging after ticket reforms. ⇄ Extended evening hours produced a modest increase in visitor numbers."
                },
                {
                    "pairId": "para_r07_12",
                    "stem": "ample",
                    "paraphrase": "more than sufficient to meet peak demand",
                    "ruleType": "数量表达",
                    "zh": "充足的，绰绰有余的",
                    "contextExample": "Highland snowmelt reservoirs hold volumes more than sufficient to meet August demand. ⇄ Mountain dams provide ample summer drinking-water storage."
                },
                {
                    "pairId": "para_r07_13",
                    "stem": "meagre",
                    "paraphrase": "fall far short of daily calorie needs",
                    "ruleType": "反义否定",
                    "zh": "贫乏的，少得可怜的",
                    "contextExample": "Overwintering polar crews subsisted on biscuit rations falling far short of calorie needs. ⇄ Nineteenth-century Arctic explorers survived on meagre food supplies."
                },
                {
                    "pairId": "para_r07_14",
                    "stem": "the lion's share",
                    "paraphrase": "well over two-thirds of the budget",
                    "ruleType": "数量表达",
                    "zh": "最大份额，绝大多数",
                    "contextExample": "Suburban commuter rail extensions absorbed well over two-thirds of municipal transport funds. ⇄ Underground metro works claimed the lion's share of infrastructure spending."
                },
                {
                    "pairId": "para_r07_15",
                    "stem": "infinitesimal",
                    "paraphrase": "detectable only under electron microscopes",
                    "ruleType": "数量表达",
                    "zh": "极微小的",
                    "contextExample": "Iridium dust grains detectable only under precision spectrometers marked the boundary clay. ⇄ Geologists measured infinitesimal traces of extraterrestrial metal."
                },
                {
                    "pairId": "para_r07_16",
                    "stem": "immense",
                    "paraphrase": "stretch across millions of square kilometres",
                    "ruleType": "数量表达",
                    "zh": "巨大的，浩瀚的",
                    "contextExample": "Subterranean artesian water basins stretch across millions of square kilometres beneath Australia. ⇄ Pastoral stations tap an immense underground aquifer system."
                },
                {
                    "pairId": "para_r07_17",
                    "stem": "scarce",
                    "paraphrase": "in increasingly short supply",
                    "ruleType": "词性转换",
                    "zh": "稀缺的，罕见的",
                    "contextExample": "Straight-grained mature oak beams fell into increasingly short supply for naval dockyards. ⇄ Seasoned shipbuilding timber grew scarce by the late 1700s."
                },
                {
                    "pairId": "para_r07_18",
                    "stem": "the bulk of",
                    "paraphrase": "nearly eighty per cent by volume",
                    "ruleType": "数量表达",
                    "zh": "主体，绝大部分",
                    "contextExample": "Nearly eighty per cent of Earth's unfrozen freshwater by volume lies in deep lakes and aquifers. ⇄ Underground basins store the bulk of accessible liquid water."
                },
                {
                    "pairId": "para_r07_19",
                    "stem": "trivial",
                    "paraphrase": "carry almost no practical significance",
                    "ruleType": "反义否定",
                    "zh": "琐碎的，微不足道的",
                    "contextExample": "Colour variations in ceramic glaze carried almost no practical significance for storage jars. ⇄ Early excavators dismissed rim markings as a trivial decorative detail."
                },
                {
                    "pairId": "para_r07_20",
                    "stem": "copious",
                    "paraphrase": "fill dozens of thick notebooks",
                    "ruleType": "数量表达",
                    "zh": "大量的，丰富的",
                    "contextExample": "Darwin filled dozens of thick leather notebooks with finch and barnacle sketches at sea. ⇄ The naturalist compiled copious field observations aboard the Beagle."
                },
                {
                    "pairId": "para_r07_21",
                    "stem": "only a handful",
                    "paraphrase": "fewer than half a dozen examples",
                    "ruleType": "数量表达",
                    "zh": "少数几个，寥寥无几",
                    "contextExample": "Fewer than half a dozen intact wooden waterwheels survive from the fourteenth century. ⇄ Only a handful of medieval mill structures escaped decay."
                },
                {
                    "pairId": "para_r07_22",
                    "stem": "grain surplus",
                    "paraphrase": "harvests exceeding local food needs",
                    "ruleType": "数量表达",
                    "zh": "粮食盈余/过剩",
                    "contextExample": "Irrigated river valleys produced bumper barley harvests exceeding local village food needs. ⇄ Reliable agricultural surpluses supported specialist craft guilds."
                },
                {
                    "pairId": "para_r07_23",
                    "stem": "budget deficit",
                    "paraphrase": "spending outstripping annual tax revenue",
                    "ruleType": "数量表达",
                    "zh": "财政赤字/缺口",
                    "contextExample": "Municipal expenditure outstripped annual property-tax revenue for three consecutive years. ⇄ The city council confronted a widening budget deficit."
                },
                {
                    "pairId": "para_r07_24",
                    "stem": "minutiae",
                    "paraphrase": "every minor clause and sub-rule",
                    "ruleType": "释义解释",
                    "zh": "细枝末节，琐碎细节",
                    "contextExample": "Apprentices memorised every minor workshop clause and weight-inspection sub-rule. ⇄ Guild ledgers recorded the finest minutiae of medieval cloth trading."
                },
                {
                    "pairId": "para_r07_25",
                    "stem": "prolific",
                    "paraphrase": "turn out hundreds of patented designs",
                    "ruleType": "数量表达",
                    "zh": "多产的，高产的",
                    "contextExample": "Edison's Menlo Park workshop turned out hundreds of patented electrical designs in a decade. ⇄ The laboratory proved extraordinarily prolific during the 1880s."
                },
                {
                    "pairId": "para_r07_26",
                    "stem": "sparse",
                    "paraphrase": "scattered thinly across arid plains",
                    "ruleType": "释义解释",
                    "zh": "稀疏的，稀少的",
                    "contextExample": "Drought-hardy tussock grasses grow scattered thinly across interior plateau plains. ⇄ Semi-arid steppes support only sparse perennial vegetation."
                },
                {
                    "pairId": "para_r07_27",
                    "stem": "exhaustive survey",
                    "paraphrase": "leave no regional parish unrecorded",
                    "ruleType": "反义否定",
                    "zh": "详尽无遗的普查",
                    "contextExample": "Royal cartographers left no coastal parish or tidal creek unrecorded across twelve volumes. ⇄ Eighteenth-century surveyors completed an exhaustive land inventory."
                },
                {
                    "pairId": "para_r07_28",
                    "stem": "nominal fee",
                    "paraphrase": "charge a token sum of one shilling",
                    "ruleType": "数量表达",
                    "zh": "象征性的微薄费用",
                    "contextExample": "Mechanics' institutes charged working readers a token annual sum of just one shilling. ⇄ Evening lending libraries asked only a nominal membership fee."
                },
                {
                    "pairId": "para_r07_29",
                    "stem": "wheat, oats, rye and millet",
                    "paraphrase": "hardy temperate cereal crops",
                    "ruleType": "上下义",
                    "zh": "耐寒温带谷物作物",
                    "contextExample": "Northern smallholders rotated winter wheat, oats, hardy rye and fast-ripening millet. ⇄ Upland farms diversified across several temperate cereal crops."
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
                    "paraphrase": "native plant and animal species",
                    "ruleType": "上下义",
                    "zh": "动植物群",
                    "contextExample": "Volcanic archipelagos shelter native plant and animal species isolated for millions of years. ⇄ Remote oceanic islands boast unique endemic flora and fauna."
                },
                {
                    "pairId": "para_r08_02",
                    "stem": "citrus, berries and stone fruits",
                    "paraphrase": "commercial orchard crops",
                    "ruleType": "上下义",
                    "zh": "商业果园水果作物",
                    "contextExample": "Growers of citrus, soft berries and summer stone fruits rely heavily on wild mason bees. ⇄ Pollination shortfalls threaten high-value commercial orchard crops."
                },
                {
                    "pairId": "para_r08_03",
                    "stem": "droughts, blizzards and heatwaves",
                    "paraphrase": "extreme weather events",
                    "ruleType": "上下义",
                    "zh": "极端天气事件",
                    "contextExample": "Prolonged droughts, severe spring blizzards and record July heatwaves strained power grids. ⇄ Insurance losses rose alongside more frequent extreme weather events."
                },
                {
                    "pairId": "para_r08_04",
                    "stem": "cholera, typhoid and dysentery",
                    "paraphrase": "waterborne infectious diseases",
                    "ruleType": "上下义",
                    "zh": "水源性传染病",
                    "contextExample": "Sand-filtered municipal reservoirs eliminated outbreaks of cholera, typhoid and dysentery. ⇄ Clean piped water curbed deadly waterborne infectious diseases."
                },
                {
                    "pairId": "para_r08_05",
                    "stem": "pottery shards, bronze axes and coins",
                    "paraphrase": "excavated archaeological artefacts",
                    "ruleType": "上下义",
                    "zh": "考古出土文物",
                    "contextExample": "Sieving trench soil yielded painted pottery shards, socketed bronze axes and silver coins. ⇄ Conservators catalogued thousands of excavated archaeological artefacts."
                },
                {
                    "pairId": "para_r08_06",
                    "stem": "newspapers, radio and broadcast TV",
                    "paraphrase": "traditional mass media",
                    "ruleType": "上下义",
                    "zh": "传统大众媒体",
                    "contextExample": "Printed newspapers, FM radio stations and evening broadcast TV lost classified ad income. ⇄ Digital platforms disrupted revenue across traditional mass media."
                },
                {
                    "pairId": "para_r08_07",
                    "stem": "coal, crude oil and natural gas",
                    "paraphrase": "carbon-intensive fossil fuels",
                    "ruleType": "上下义",
                    "zh": "化石燃料",
                    "contextExample": "Industrial boilers burning coal, heavy crude oil and piped natural gas drove emissions up. ⇄ Heavy manufacturing remained reliant on carbon-intensive fossil fuels."
                },
                {
                    "pairId": "para_r08_08",
                    "stem": "commuters, delivery vans and hauliers",
                    "paraphrase": "motorway road users",
                    "ruleType": "上下义",
                    "zh": "公路交通使用者",
                    "contextExample": "Suburban commuters, parcel delivery vans and long-distance freight hauliers share ring roads. ⇄ Electronic tolling charges diverse motorway road users by axle weight."
                },
                {
                    "pairId": "para_r08_09",
                    "stem": "barley, rice and maize",
                    "paraphrase": "staple cereal grains",
                    "ruleType": "上下义",
                    "zh": "主食谷物",
                    "contextExample": "Selective domestication of wild barley, wetland rice and highland maize anchored early states. ⇄ Agrarian civilisations depended upon high-yield staple cereal grains."
                },
                {
                    "pairId": "para_r08_10",
                    "stem": "cod, haddock and herring",
                    "paraphrase": "commercial marine fish stocks",
                    "ruleType": "上下义",
                    "zh": "商业海洋鱼类种群",
                    "contextExample": "Acoustic sonar surveys tracked spawning cod, offshore haddock and migratory herring shoals. ⇄ Strict seasonal quotas helped rebuild commercial marine fish stocks."
                },
                {
                    "pairId": "para_r08_11",
                    "stem": "copper, tin and iron ore",
                    "paraphrase": "raw metallic minerals",
                    "ruleType": "上下义",
                    "zh": "原生金属矿产",
                    "contextExample": "Packhorse trains carried smelted copper ingots, Cornish tin and bog iron ore to coast ports. ⇄ Bronze and iron workshops traded heavily in raw metallic minerals."
                },
                {
                    "pairId": "para_r08_12",
                    "stem": "infants, toddlers and teenagers",
                    "paraphrase": "younger age groups",
                    "ruleType": "上下义",
                    "zh": "青少年及低龄儿童群体",
                    "contextExample": "Screen-time sleep studies compared six-month infants, nursery toddlers and school teenagers. ⇄ Evening blue-light sensitivity varied across younger age groups."
                },
                {
                    "pairId": "para_r08_13",
                    "stem": "glaciers, ice caps and permafrost",
                    "paraphrase": "frozen cryospheric water reserves",
                    "ruleType": "上下义",
                    "zh": "冰川与冻土固态储水",
                    "contextExample": "Satellite gravimetry measured mass loss across mountain glaciers, polar ice caps and permafrost. ⇄ Warming high latitudes are shrinking frozen cryospheric water reserves."
                },
                {
                    "pairId": "para_r08_14",
                    "stem": "surgeons, pharmacists and ward nurses",
                    "paraphrase": "frontline healthcare professionals",
                    "ruleType": "上下义",
                    "zh": "一线医疗卫生人员",
                    "contextExample": "Simulation wards train trauma surgeons, clinical pharmacists and acute ward nurses together. ⇄ Checklist protocols reduced errors among frontline healthcare professionals."
                },
                {
                    "pairId": "para_r08_15",
                    "stem": "not uncommon",
                    "paraphrase": "occur fairly frequently",
                    "ruleType": "反义否定",
                    "zh": "并不罕见（相当常见）",
                    "contextExample": "Late-spring frost damage occurred fairly frequently across high-elevation vineyards. ⇄ Sudden May temperature drops were not uncommon in upland valleys."
                },
                {
                    "pairId": "para_r08_16",
                    "stem": "hardly negligible",
                    "paraphrase": "prove statistically substantial",
                    "ruleType": "反义否定",
                    "zh": "绝非微不足道（相当显著）",
                    "contextExample": "Methane bubbling from thawing tundra lakes proved statistically substantial in autumn surveys. ⇄ Arctic wetland gas seepage was hardly negligible."
                },
                {
                    "pairId": "para_r08_17",
                    "stem": "far from unanimous",
                    "paraphrase": "remain sharply divided",
                    "ruleType": "反义否定",
                    "zh": "远未达成一致（意见分歧）",
                    "contextExample": "Advisory panellists remained sharply divided over deep-sea polymetallic nodule mining. ⇄ International legal delegates were far from unanimous on seabed licences."
                },
                {
                    "pairId": "para_r08_18",
                    "stem": "cannot be ruled out",
                    "paraphrase": "remain a plausible explanation",
                    "ruleType": "反义否定",
                    "zh": "不能排除（仍有可能）",
                    "contextExample": "Submarine landslide triggering remains a plausible explanation for the 1908 cable break. ⇄ Seismic seabed slumping cannot be ruled out by oceanographers."
                },
                {
                    "pairId": "para_r08_19",
                    "stem": "not without drawbacks",
                    "paraphrase": "carry notable practical limitations",
                    "ruleType": "反义否定",
                    "zh": "并非没有缺点（伴随局限性）",
                    "contextExample": "Reverse-osmosis desalination plants carry notable brine-disposal and energy limitations. ⇄ Seawater purification technology is not without environmental drawbacks."
                },
                {
                    "pairId": "para_r08_20",
                    "stem": "seldom disputed",
                    "paraphrase": "almost universally accepted",
                    "ruleType": "反义否定",
                    "zh": "鲜有争议（广泛公认）",
                    "contextExample": "Bacterial causation of peptic ulcers is now almost universally accepted in gastroenterology. ⇄ Marshall's clinical findings are seldom disputed today."
                },
                {
                    "pairId": "para_r08_21",
                    "stem": "no longer exclusive to elites",
                    "paraphrase": "become affordable for working families",
                    "ruleType": "反义否定",
                    "zh": "不再由权贵独享（平民可及）",
                    "contextExample": "Excursion railway tickets became affordable for factory families by the late 1860s. ⇄ Seaside holiday travel was no longer exclusive to wealthy elites."
                },
                {
                    "pairId": "para_r08_22",
                    "stem": "barely distinguishable from",
                    "paraphrase": "look virtually identical to",
                    "ruleType": "反义否定",
                    "zh": "几乎无法区分（极度相似）",
                    "contextExample": "Lab-grown sapphire crystals look virtually identical to mined stones to the naked eye. ⇄ Synthetic corundum gems are barely distinguishable from natural specimens."
                },
                {
                    "pairId": "para_r08_23",
                    "stem": "fail to comply with",
                    "paraphrase": "violate mandatory safety standards",
                    "ruleType": "反义否定",
                    "zh": "未能遵守（违反规定）",
                    "contextExample": "Three riverside tanneries violated mandatory effluent filtration standards last quarter. ⇄ Workshops that failed to comply with pollution bylaws lost permits."
                },
                {
                    "pairId": "para_r08_24",
                    "stem": "devoid of vegetation",
                    "paraphrase": "left completely barren",
                    "ruleType": "反义否定",
                    "zh": "毫无植被（寸草不生）",
                    "contextExample": "Fresh basalt lava fields remained completely barren for decades after cooling. ⇄ Newly formed volcanic slopes stood devoid of vascular vegetation."
                },
                {
                    "pairId": "para_r08_25",
                    "stem": "by no means irreversible",
                    "paraphrase": "can still be successfully restored",
                    "ruleType": "反义否定",
                    "zh": "绝非不可逆转（仍可修复）",
                    "contextExample": "Acidified upland streams can still be successfully restored once smokestack scrubbers operate. ⇄ Industrial watershed damage proved by no means irreversible."
                },
                {
                    "pairId": "para_r08_26",
                    "stem": "little short of revolutionary",
                    "paraphrase": "transform surgical practice overnight",
                    "ruleType": "反义否定",
                    "zh": "不亚于一场革命（极具变革性）",
                    "contextExample": "Carbolic antiseptic sprays transformed nineteenth-century ward mortality rates almost overnight. ⇄ Lister's sterile surgical technique proved little short of revolutionary."
                },
                {
                    "pairId": "para_r08_27",
                    "stem": "never immune to outside pressure",
                    "paraphrase": "repeatedly shaped by political lobbying",
                    "ruleType": "反义否定",
                    "zh": "并非不受外部压力影响",
                    "contextExample": "Tariff commissions were repeatedly shaped by intense regional manufacturing lobbying. ⇄ Trade regulatory boards proved never wholly immune to outside pressure."
                },
                {
                    "pairId": "para_r08_28",
                    "stem": "unlikely to endure",
                    "paraphrase": "prove short-lived in practice",
                    "ruleType": "反义否定",
                    "zh": "难以持久（昙花一现）",
                    "contextExample": "Speculative tulip bulb price spikes proved short-lived once winter auctions stalled. ⇄ Unregulated asset manias are unlikely to endure for long."
                },
                {
                    "pairId": "para_r08_29",
                    "stem": "untouched by human activity",
                    "paraphrase": "free from industrial disturbance",
                    "ruleType": "反义否定",
                    "zh": "免受人类干预（原生态）",
                    "contextExample": "Sub-glacial Antarctic lakes have remained free from surface industrial disturbance for eons. ⇄ Deep ice-sealed waters survive untouched by human activity."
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
                    "paraphrase": "provided at no extra cost",
                    "ruleType": "反义否定",
                    "zh": "免费，不另收费",
                    "contextExample": "Multilingual audio headsets are provided at no extra cost at the museum desk. ⇄ Visitors can borrow gallery tour guides free of charge."
                },
                {
                    "pairId": "para_l01_02",
                    "stem": "book in advance",
                    "paraphrase": "make a prior reservation online",
                    "ruleType": "词性转换",
                    "zh": "提前预订",
                    "contextExample": "Weekend kayak groups must make a prior reservation online at least two days ahead. ⇄ All watercraft hire needs to be booked in advance."
                },
                {
                    "pairId": "para_l01_03",
                    "stem": "non-refundable deposit",
                    "paraphrase": "upfront sum that will not be returned",
                    "ruleType": "反义否定",
                    "zh": "不可退还的定金",
                    "contextExample": "Applicants pay a twenty-pound upfront sum that will not be returned upon cancellation. ⇄ Securing a stall requires a non-refundable deposit."
                },
                {
                    "pairId": "para_l01_04",
                    "stem": "concession rate",
                    "paraphrase": "reduced ticket price for seniors and students",
                    "ruleType": "数量表达",
                    "zh": "优惠票价（老人/学生）",
                    "contextExample": "Reduced ticket prices are available for full-time students and retired pensioners. ⇄ Eligible visitors qualify for the weekday concession rate."
                },
                {
                    "pairId": "para_l01_05",
                    "stem": "within budget",
                    "paraphrase": "avoid spending more than planned",
                    "ruleType": "反义否定",
                    "zh": "在预算范围内",
                    "contextExample": "Choosing the community hall helped the club avoid spending more than planned. ⇄ Venue hire for the awards dinner stayed comfortably within budget."
                },
                {
                    "pairId": "para_l01_06",
                    "stem": "included in the fee",
                    "paraphrase": "covered by the standard registration charge",
                    "ruleType": "语态句式",
                    "zh": "包含在报名费内",
                    "contextExample": "Wetsuits, paddles and lockers are all covered by the standard registration charge. ⇄ Safety equipment hire is included in the course fee."
                },
                {
                    "pairId": "para_l01_07",
                    "stem": "incur a surcharge",
                    "paraphrase": "pay an extra ten pounds on top",
                    "ruleType": "数量表达",
                    "zh": "产生额外附加费",
                    "contextExample": "Passengers checking oversized surfboards pay an extra ten pounds on top of base fares. ⇄ Bulky sports luggage will incur an additional surcharge."
                },
                {
                    "pairId": "para_l01_08",
                    "stem": "half price",
                    "paraphrase": "fifty per cent off the standard fare",
                    "ruleType": "数量表达",
                    "zh": "半价，五折",
                    "contextExample": "Accompanied children under twelve receive fifty per cent off the standard ferry fare. ⇄ Junior passengers travel half price on coastal crossings."
                },
                {
                    "pairId": "para_l01_09",
                    "stem": "waive the joining fee",
                    "paraphrase": "drop the initial sign-up charge",
                    "ruleType": "释义解释",
                    "zh": "免除入会注册费",
                    "contextExample": "The fitness centre has dropped its thirty-pound sign-up charge for October entrants. ⇄ New members joining this week have the joining fee waived."
                },
                {
                    "pairId": "para_l01_10",
                    "stem": "reimburse out-of-pocket expenses",
                    "paraphrase": "pay back money spent from personal funds",
                    "ruleType": "语态句式",
                    "zh": "报销个人垫付费用",
                    "contextExample": "The charity treasurer pays back train fares spent from volunteers' personal funds. ⇄ Keep receipts so the office can reimburse out-of-pocket expenses."
                },
                {
                    "pairId": "para_l01_11",
                    "stem": "entitled to a full refund",
                    "paraphrase": "get all your ticket money back",
                    "ruleType": "语态句式",
                    "zh": "有权获得全额退款",
                    "contextExample": "If storms cancel the harbour cruise, passengers get all their ticket money back. ⇄ Customers are entitled to a full refund when sailings are called off."
                },
                {
                    "pairId": "para_l01_12",
                    "stem": "peak-season tariff",
                    "paraphrase": "higher room rates during July and August",
                    "ruleType": "数量表达",
                    "zh": "旺季高价收费标准",
                    "contextExample": "Coastal cottages charge higher nightly room rates during busy July and August weeks. ⇄ Holiday bookings in mid-summer pay the peak-season tariff."
                },
                {
                    "pairId": "para_l01_13",
                    "stem": "group discount",
                    "paraphrase": "ten per cent off for parties of twelve or more",
                    "ruleType": "数量表达",
                    "zh": "团体购票折扣",
                    "contextExample": "Parties of twelve or more visitors get ten per cent off gallery admission. ⇄ Larger school bookings qualify for a generous group discount."
                },
                {
                    "pairId": "para_l01_14",
                    "stem": "utility bills",
                    "paraphrase": "monthly gas, water and electricity charges",
                    "ruleType": "上下义",
                    "zh": "水电煤气生活杂费",
                    "contextExample": "Tenants split the monthly gas, water and electricity charges equally between flatmates. ⇄ Weekly rent for the flat excludes household utility bills."
                },
                {
                    "pairId": "para_l01_15",
                    "stem": "exorbitant",
                    "paraphrase": "far too expensive for ordinary students",
                    "ruleType": "数量表达",
                    "zh": "要价过高的，天价的",
                    "contextExample": "City-centre parking garages proved far too expensive for daily student commuters. ⇄ Drivers complained about exorbitant hourly garage charges."
                },
                {
                    "pairId": "para_l01_16",
                    "stem": "pay in instalments",
                    "paraphrase": "spread the fee across three monthly payments",
                    "ruleType": "数量表达",
                    "zh": "分期付款",
                    "contextExample": "Evening diploma learners may spread tuition across three equal monthly payments. ⇄ Course fees can be settled in interest-free instalments."
                },
                {
                    "pairId": "para_l01_17",
                    "stem": "cash only",
                    "paraphrase": "credit cards and mobile pay are not accepted",
                    "ruleType": "反义否定",
                    "zh": "仅收现金",
                    "contextExample": "Credit cards and contactless phone payments are not accepted at the orchard gate. ⇄ Please bring notes and coins because the farm stall is cash only."
                },
                {
                    "pairId": "para_l01_18",
                    "stem": "redeem a voucher",
                    "paraphrase": "exchange a gift coupon at the till",
                    "ruleType": "词性转换",
                    "zh": "兑换代金券",
                    "contextExample": "Survey participants can exchange a ten-pound bookshop coupon at the main till. ⇄ Winners may redeem their gift voucher at any campus branch."
                },
                {
                    "pairId": "para_l01_19",
                    "stem": "subsidised meals",
                    "paraphrase": "canteen lunches partly funded by the college",
                    "ruleType": "语态句式",
                    "zh": "享受补贴的餐食",
                    "contextExample": "Hot cafeteria lunches are partly funded by the college union to keep prices low. ⇄ Apprentices enjoy affordable subsidised meals on weekdays."
                },
                {
                    "pairId": "para_l01_20",
                    "stem": "refundable breakage deposit",
                    "paraphrase": "fifty pounds returned if nothing is damaged",
                    "ruleType": "语态句式",
                    "zh": "可退还的物品损坏押金",
                    "contextExample": "Fifty pounds is returned at check-out provided no crockery or furniture is damaged. ⇄ Cabin guests leave a refundable breakage deposit on arrival."
                },
                {
                    "pairId": "para_l01_21",
                    "stem": "annual subscription",
                    "paraphrase": "membership fee paid once a year",
                    "ruleType": "数量表达",
                    "zh": "年度会员订阅费",
                    "contextExample": "Cycling club members settle a forty-pound membership fee paid once a year in May. ⇄ Your annual subscription covers guided Sunday rides."
                },
                {
                    "pairId": "para_l01_22",
                    "stem": "good value for money",
                    "paraphrase": "well worth the modest ticket price",
                    "ruleType": "释义解释",
                    "zh": "性价比高，物有所值",
                    "contextExample": "Three hours of coaching and boat hire proved well worth the modest fifteen-pound price. ⇄ Reviewers praised the sailing taster as great value for money."
                },
                {
                    "pairId": "para_l01_23",
                    "stem": "written quote",
                    "paraphrase": "itemised cost estimate before repairs start",
                    "ruleType": "词性转换",
                    "zh": "书面报价估价单",
                    "contextExample": "Always ask the roofer for an itemised cost estimate before any scaffolding goes up. ⇄ Compare at least two written quotes prior to hiring builders."
                },
                {
                    "pairId": "para_l01_24",
                    "stem": "tuition, rent and textbooks",
                    "paraphrase": "overall living and study expenses",
                    "ruleType": "上下义",
                    "zh": "学费房租书本等综合开销",
                    "contextExample": "Scholarship grants help cover seminar tuition, hall rent and required lab textbooks. ⇄ Bursaries ease students' overall living and study expenses."
                },
                {
                    "pairId": "para_l01_25",
                    "stem": "entry by donation",
                    "paraphrase": "contribute whatever amount you wish",
                    "ruleType": "反义否定",
                    "zh": "随喜捐赠入场（免固定门票）",
                    "contextExample": "Concertgoers pay no fixed ticket price and simply contribute whatever amount they wish. ⇄ Admission to the cathedral organ recital is by voluntary donation."
                },
                {
                    "pairId": "para_l01_26",
                    "stem": "early-bird discount",
                    "paraphrase": "lower fee for registering before May",
                    "ruleType": "数量表达",
                    "zh": "早鸟提前报名优惠",
                    "contextExample": "Delegates pay a much lower conference fee by registering online before May first. ⇄ Sign up early to secure the early-bird discount."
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
                    "paraphrase": "once every two weeks",
                    "ruleType": "数量表达",
                    "zh": "每两周一次",
                    "contextExample": "Green garden-waste wheelie bins are emptied by council lorries once every two weeks. ⇄ Kerbside compost collections run on a fortnightly schedule."
                },
                {
                    "pairId": "para_l02_02",
                    "stem": "postpone",
                    "paraphrase": "be put back until the following Thursday",
                    "ruleType": "语态句式",
                    "zh": "推迟，延后",
                    "contextExample": "The orchestra rehearsal has been put back from Tuesday until the following Thursday. ⇄ Organisers had to postpone the evening practice session."
                },
                {
                    "pairId": "para_l02_03",
                    "stem": "call off",
                    "paraphrase": "be cancelled altogether due to gales",
                    "ruleType": "语态句式",
                    "zh": "彻底取消",
                    "contextExample": "Sunday's coastal rowing regatta was cancelled altogether due to severe gale warnings. ⇄ Harbour marshals decided to call off the boat race."
                },
                {
                    "pairId": "para_l02_04",
                    "stem": "bring forward",
                    "paraphrase": "move to an earlier morning slot",
                    "ruleType": "语态句式",
                    "zh": "把（时间）提前",
                    "contextExample": "Dr Patel moved Friday's tutorial to an earlier Wednesday morning slot instead. ⇄ The dissertation supervision meeting was brought forward two days."
                },
                {
                    "pairId": "para_l02_05",
                    "stem": "quarterly",
                    "paraphrase": "issued every three months",
                    "ruleType": "数量表达",
                    "zh": "每季度一次",
                    "contextExample": "Itemised water-meter statements are issued to households every three months. ⇄ Residents receive utility billing on a regular quarterly cycle."
                },
                {
                    "pairId": "para_l02_06",
                    "stem": "biannual",
                    "paraphrase": "take place twice a year",
                    "ruleType": "数量表达",
                    "zh": "一年两次的",
                    "contextExample": "Free dental hygiene check-ups take place twice a year in April and October. ⇄ Members are invited to attend a biannual clinic inspection."
                },
                {
                    "pairId": "para_l02_07",
                    "stem": "biennial",
                    "paraphrase": "staged once every second year",
                    "ruleType": "数量表达",
                    "zh": "每两年一次的",
                    "contextExample": "The international glass-sculpture festival is staged once every second year in Venice. ⇄ Curators spend eighteen months preparing the biennial exhibition."
                },
                {
                    "pairId": "para_l02_08",
                    "stem": "depart punctually",
                    "paraphrase": "leave dead on eight o'clock",
                    "ruleType": "释义解释",
                    "zh": "准点发车",
                    "contextExample": "Excursion coaches leave the museum forecourt dead on eight o'clock without waiting. ⇄ Field-trip buses depart punctually each Saturday morning."
                },
                {
                    "pairId": "para_l02_09",
                    "stem": "fall behind schedule",
                    "paraphrase": "run three weeks later than planned",
                    "ruleType": "数量表达",
                    "zh": "进度滞后，晚点",
                    "contextExample": "Bridge Masonry repairs are running three weeks later than planned after heavy rain. ⇄ Exterior restoration work has fallen behind schedule."
                },
                {
                    "pairId": "para_l02_10",
                    "stem": "round the clock",
                    "paraphrase": "stay open twenty-four hours a day",
                    "ruleType": "数量表达",
                    "zh": "全天候二十四小时不间断",
                    "contextExample": "The engineering computer commons stays open twenty-four hours a day during May exams. ⇄ Final-year students enjoy round-the-clock library access."
                },
                {
                    "pairId": "para_l02_11",
                    "stem": "provisional date",
                    "paraphrase": "pencilled in subject to confirmation",
                    "ruleType": "语态句式",
                    "zh": "暂定待确认日期",
                    "contextExample": "June twelfth has been pencilled in for the awards picnic subject to hall confirmation. ⇄ The committee announced a provisional date for the summer social."
                },
                {
                    "pairId": "para_l02_12",
                    "stem": "overdue",
                    "paraphrase": "kept past the two-week loan deadline",
                    "ruleType": "语态句式",
                    "zh": "逾期未还的",
                    "contextExample": "Small daily fines accrue once short-loan journals are kept past the return deadline. ⇄ Borrowers cannot renew books while any item remains overdue."
                },
                {
                    "pairId": "para_l02_13",
                    "stem": "at short notice",
                    "paraphrase": "with less than a day's warning",
                    "ruleType": "反义否定",
                    "zh": "临时通知，仓促之间",
                    "contextExample": "Supply teachers are occasionally called in with less than a day's advance warning. ⇄ Staff sickness required finding a replacement tutor at short notice."
                },
                {
                    "pairId": "para_l02_14",
                    "stem": "weekday mornings",
                    "paraphrase": "Monday to Friday before twelve noon",
                    "ruleType": "上下义",
                    "zh": "工作日上午",
                    "contextExample": "Adult lane-swimming sessions operate Monday to Friday before twelve noon only. ⇄ Retirees prefer quiet pool hours on weekday mornings."
                },
                {
                    "pairId": "para_l02_15",
                    "stem": "public bank holiday",
                    "paraphrase": "closed on national days off",
                    "ruleType": "反义否定",
                    "zh": "法定公共休假日",
                    "contextExample": "Suburban branch post offices remain closed on all statutory national days off. ⇄ Counter services do not operate on a public bank holiday."
                },
                {
                    "pairId": "para_l02_16",
                    "stem": "valid for twelve months",
                    "paraphrase": "expire exactly one year after purchase",
                    "ruleType": "数量表达",
                    "zh": "有效期十二个月/一年",
                    "contextExample": "Annual railcards expire exactly one full year after the date of purchase. ⇄ Your commuter parking permit remains valid for twelve months."
                },
                {
                    "pairId": "para_l02_17",
                    "stem": "drop-in session",
                    "paraphrase": "attend without booking an appointment",
                    "ruleType": "释义解释",
                    "zh": "免预约随到随询时段",
                    "contextExample": "Undergraduates can walk in on Wednesdays and attend without booking an appointment. ⇄ The campus careers hub runs a weekly drop-in session for students."
                },
                {
                    "pairId": "para_l02_18",
                    "stem": "morning rush hour",
                    "paraphrase": "peak commuting period between seven and nine",
                    "ruleType": "数量表达",
                    "zh": "早高峰通勤时段",
                    "contextExample": "Dedicated bus lanes operate during the peak commuting period between seven and nine. ⇄ Cyclists avoid the ring road throughout morning rush hour."
                },
                {
                    "pairId": "para_l02_19",
                    "stem": "twenty-minute interval",
                    "paraphrase": "short break halfway through the play",
                    "ruleType": "数量表达",
                    "zh": "演出中场幕间休息",
                    "contextExample": "Ice cream and coffee are served during a short break halfway through the drama. ⇄ Audience members stretch their legs in the twenty-minute interval."
                },
                {
                    "pairId": "para_l02_20",
                    "stem": "adjourn the meeting",
                    "paraphrase": "pause discussions and resume after lunch",
                    "ruleType": "语态句式",
                    "zh": "休会，暂停后继续",
                    "contextExample": "The committee chair paused budget discussions at noon to resume after lunch. ⇄ Councillors voted to adjourn the planning hearing briefly."
                },
                {
                    "pairId": "para_l02_21",
                    "stem": "on a daily basis",
                    "paraphrase": "every single day",
                    "ruleType": "语态句式",
                    "zh": "每天，日常地",
                    "contextExample": "Engineers inspect the filtration pumps every single day before the pool opens. ⇄ Water-treatment equipment at the leisure centre is checked on a daily basis."
                },
                {
                    "pairId": "para_l02_22",
                    "stem": "seasonal opening",
                    "paraphrase": "shut to visitors throughout winter",
                    "ruleType": "反义否定",
                    "zh": "季节性开放（冬季闭馆）",
                    "contextExample": "The clifftop lighthouse shuts to visitors from November right through until Easter. ⇄ Coastal heritage towers operate on restricted seasonal opening."
                },
                {
                    "pairId": "para_l02_23",
                    "stem": "two-hour duration",
                    "paraphrase": "last for a full hundred and twenty minutes",
                    "ruleType": "数量表达",
                    "zh": "持续两小时时长",
                    "contextExample": "Each guided pottery-throwing workshop lasts for a full hundred and twenty minutes. ⇄ Beginners book a practical session of two-hour duration."
                },
                {
                    "pairId": "para_l02_24",
                    "stem": "deadline extension",
                    "paraphrase": "grant five extra days to hand in work",
                    "ruleType": "数量表达",
                    "zh": "截止日期顺延宽限",
                    "contextExample": "Tutors granted hospitalized students five extra days to hand in lab reports. ⇄ Medical certificates are required for a coursework deadline extension."
                },
                {
                    "pairId": "para_l02_25",
                    "stem": "prior commitment",
                    "paraphrase": "already promised to attend another event",
                    "ruleType": "语态句式",
                    "zh": "事先已约好的安排",
                    "contextExample": "Professor Grant had already promised to chair a conference in Leeds that Friday. ⇄ The keynote speaker apologised due to a prior commitment."
                },
                {
                    "pairId": "para_l02_26",
                    "stem": "phased in gradually",
                    "paraphrase": "rolled out in three stages over six months",
                    "ruleType": "语态句式",
                    "zh": "分阶段逐步推行",
                    "contextExample": "Contactless smart gates will be rolled out in three stages across six months. ⇄ Paperless tram ticketing is being phased in gradually."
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
                    "paraphrase": "stand right next door to",
                    "ruleType": "释义解释",
                    "zh": "紧挨着，毗邻",
                    "contextExample": "The covered bicycle shelter stands right next door to the glass reception lobby. ⇄ Commuter bike racks are located immediately adjacent to the entrance."
                },
                {
                    "pairId": "para_l03_02",
                    "stem": "at full capacity",
                    "paraphrase": "every single seat has been booked",
                    "ruleType": "数量表达",
                    "zh": "满员，座无虚席",
                    "contextExample": "Every single bench seat in Saturday's woodworking class has already been booked. ⇄ The weekend craft workshop is operating at full capacity."
                },
                {
                    "pairId": "para_l03_03",
                    "stem": "renovate",
                    "paraphrase": "undergo complete interior refurbishment",
                    "ruleType": "词性转换",
                    "zh": "翻新，装修改造",
                    "contextExample": "The Victorian grain warehouse underwent complete interior refurbishment last autumn. ⇄ Council architects renovated the harbourside brick building."
                },
                {
                    "pairId": "para_l03_04",
                    "stem": "within walking distance",
                    "paraphrase": "less than ten minutes away on foot",
                    "ruleType": "数量表达",
                    "zh": "步行可达，很近",
                    "contextExample": "Two supermarkets and a chemist lie less than ten minutes away on foot. ⇄ Essential shops sit within easy walking distance of the hostel."
                },
                {
                    "pairId": "para_l03_05",
                    "stem": "directly opposite",
                    "paraphrase": "face each other across High Street",
                    "ruleType": "语态句式",
                    "zh": "在……正对面",
                    "contextExample": "The new community pharmacy faces the town library directly across High Street. ⇄ Wait at the bus stop directly opposite the lending library."
                },
                {
                    "pairId": "para_l03_06",
                    "stem": "on the outskirts",
                    "paraphrase": "built along the outer rim of town",
                    "ruleType": "语态句式",
                    "zh": "在市郊，城边",
                    "contextExample": "A new park-and-ride terminal was built along the northern outer rim of town. ⇄ Long-stay coach parking sits on the outskirts of the city."
                },
                {
                    "pairId": "para_l03_07",
                    "stem": "convert into",
                    "paraphrase": "be adapted to serve as art studios",
                    "ruleType": "语态句式",
                    "zh": "改建为，改造用途",
                    "contextExample": "Disused brick tram sheds were adapted to serve as bright sunlit pottery studios. ⇄ Developers converted the historic depot into community workshops."
                },
                {
                    "pairId": "para_l03_08",
                    "stem": "demolish",
                    "paraphrase": "be knocked down to clear space",
                    "ruleType": "语态句式",
                    "zh": "拆除，推倒",
                    "contextExample": "The rotting timber boathouse was knocked down last winter to clear shoreline space. ⇄ Safety inspectors ordered crews to demolish the unstable structure."
                },
                {
                    "pairId": "para_l03_09",
                    "stem": "wheelchair accessible",
                    "paraphrase": "fitted with step-free ramps and wide lifts",
                    "ruleType": "语态句式",
                    "zh": "无障碍轮椅可通行的",
                    "contextExample": "Every exhibition gallery is fitted with step-free ramps and wide passenger lifts. ⇄ The entire science museum is fully wheelchair accessible."
                },
                {
                    "pairId": "para_l03_10",
                    "stem": "overlooking the harbour",
                    "paraphrase": "command an open view across the boats",
                    "ruleType": "词性转换",
                    "zh": "俯瞰海港",
                    "contextExample": "Upstairs reading desks command an uninterrupted view across the moored fishing boats. ⇄ Visitors relax on a sunlit terrace overlooking the harbour."
                },
                {
                    "pairId": "para_l03_11",
                    "stem": "tucked away",
                    "paraphrase": "hidden quietly behind the conservatory",
                    "ruleType": "语态句式",
                    "zh": "隐藏在僻静角落",
                    "contextExample": "A fragrant medicinal herb garden lies hidden quietly behind the glass conservatory. ⇄ The quiet seating courtyard is tucked away off the main path."
                },
                {
                    "pairId": "para_l03_12",
                    "stem": "spacious",
                    "paraphrase": "offer plenty of room to stretch out",
                    "ruleType": "词性转换",
                    "zh": "宽敞的",
                    "contextExample": "The top-floor yoga studio offers twenty mats plenty of room to stretch out. ⇄ Members praised the bright, spacious exercise hall."
                },
                {
                    "pairId": "para_l03_13",
                    "stem": "cramped",
                    "paraphrase": "far too narrow and short of legroom",
                    "ruleType": "反义否定",
                    "zh": "狭窄拥挤的",
                    "contextExample": "Basement changing cubicles felt far too narrow and short of bench space at noon. ⇄ Swimmers complained about cramped locker facilities."
                },
                {
                    "pairId": "para_l03_14",
                    "stem": "pedestrian-only zone",
                    "paraphrase": "closed to all motor vehicles",
                    "ruleType": "反义否定",
                    "zh": "步行街区（禁行机动车）",
                    "contextExample": "Cobblestone Market Square was permanently closed to cars and delivery lorries in May. ⇄ The historic shopping arcade is now a pedestrian-only zone."
                },
                {
                    "pairId": "para_l03_15",
                    "stem": "at the road junction",
                    "paraphrase": "where Mill Lane crosses Station Road",
                    "ruleType": "语态句式",
                    "zh": "在道路交叉口",
                    "contextExample": "Turn sharp left at the traffic lights where Mill Lane crosses Station Road. ⇄ The red postbox stands right at the main road junction."
                },
                {
                    "pairId": "para_l03_16",
                    "stem": "library annexe",
                    "paraphrase": "modern wing built onto the side",
                    "ruleType": "语态句式",
                    "zh": "图书馆附属配楼",
                    "contextExample": "Quiet group-study pods occupy the modern glass wing built onto the east wall. ⇄ Evening seminars meet inside the newly opened library annexe."
                },
                {
                    "pairId": "para_l03_17",
                    "stem": "out of bounds",
                    "paraphrase": "no unauthorised visitors permitted inside",
                    "ruleType": "反义否定",
                    "zh": "禁止入内，非请莫入",
                    "contextExample": "No visitors without lab badges are permitted inside the radiation storage corridor. ⇄ The basement archive remains strictly out of bounds to tours."
                },
                {
                    "pairId": "para_l03_18",
                    "stem": "fully soundproofed",
                    "paraphrase": "lined with thick acoustic wall panels",
                    "ruleType": "语态句式",
                    "zh": "完全隔音的",
                    "contextExample": "Drum rehearsal booths are lined with thick acoustic foam panels to block noise. ⇄ Basement music rooms were fully soundproofed over summer."
                },
                {
                    "pairId": "para_l03_19",
                    "stem": "relocate",
                    "paraphrase": "transfer operations to a larger site",
                    "ruleType": "词性转换",
                    "zh": "搬迁，迁址",
                    "contextExample": "The physiotherapy clinic transferred all patient appointments to a larger riverside site. ⇄ Expanding demand persuaded the practice to relocate."
                },
                {
                    "pairId": "para_l03_20",
                    "stem": "on the ground floor",
                    "paraphrase": "at street level straight inside the doors",
                    "ruleType": "释义解释",
                    "zh": "在一楼大厅层",
                    "contextExample": "Left-luggage lockers sit at street level straight inside the revolving glass doors. ⇄ Heavy backpacks can be stored on the ground floor."
                },
                {
                    "pairId": "para_l03_21",
                    "stem": "quiet cul-de-sac",
                    "paraphrase": "no-through lane without passing traffic",
                    "ruleType": "反义否定",
                    "zh": "无过境车流的尽头小巷",
                    "contextExample": "The cottage sits at the end of a leafy no-through lane without passing cars. ⇄ Families preferred houses along a quiet residential cul-de-sac."
                },
                {
                    "pairId": "para_l03_22",
                    "stem": "on-site amenities",
                    "paraphrase": "hot showers, laundry rooms and a cafe",
                    "ruleType": "上下义",
                    "zh": "场地配套便利设施",
                    "contextExample": "Holidaymakers praised the spotless hot showers, coin laundry rooms and camp cafe. ⇄ Ticket prices include full access to all on-site amenities."
                },
                {
                    "pairId": "para_l03_23",
                    "stem": "well ventilated",
                    "paraphrase": "extractor fans keep fresh air circulating",
                    "ruleType": "语态句式",
                    "zh": "通风良好的",
                    "contextExample": "Ceiling extractor fans keep fresh outdoor air circulating through the welding bay. ⇄ Oil-painting studios must remain well ventilated at all times."
                },
                {
                    "pairId": "para_l03_24",
                    "stem": "en-suite bedroom",
                    "paraphrase": "study room with its own private shower",
                    "ruleType": "词性转换",
                    "zh": "带独立卫浴的卧室",
                    "contextExample": "Postgraduate halls feature single study rooms each fitted with a private shower pod. ⇄ International students often request an en-suite bedroom."
                },
                {
                    "pairId": "para_l03_25",
                    "stem": "maximum occupancy",
                    "paraphrase": "fire rules cap attendance at eighty",
                    "ruleType": "数量表达",
                    "zh": "最大容纳人数上限",
                    "contextExample": "Municipal fire regulations cap recital-hall attendance strictly at eighty seated guests. ⇄ Ushers count heads so the room never exceeds maximum occupancy."
                },
                {
                    "pairId": "para_l03_26",
                    "stem": "northern bypass",
                    "paraphrase": "ring road diverting lorries around town",
                    "ruleType": "语态句式",
                    "zh": "北侧绕城公路",
                    "contextExample": "A new dual-carriageway ring road diverts heavy quarry lorries around the old centre. ⇄ Long-distance freight traffic now uses the northern bypass."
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
                    "stem": "major drawback",
                    "paraphrase": "chief downside lies in low response rates",
                    "ruleType": "释义解释",
                    "zh": "主要缺点与弊端",
                    "contextExample": "The chief downside of postal questionnaires lies in their disappointingly low return rates. ⇄ Low participation proved a major drawback of mail surveys."
                },
                {
                    "pairId": "para_l04_02",
                    "stem": "mandatory",
                    "paraphrase": "attendance is required of every entrant",
                    "ruleType": "语态句式",
                    "zh": "必修的，强制性的",
                    "contextExample": "Attendance at Wednesday's chemical-safety briefing is required of every lab entrant. ⇄ The induction workshop is mandatory for first-year students."
                },
                {
                    "pairId": "para_l04_03",
                    "stem": "optional module",
                    "paraphrase": "elective unit chosen at students' discretion",
                    "ruleType": "词性转换",
                    "zh": "选修模块课程",
                    "contextExample": "Marine photography is an elective unit chosen entirely at final-year students' discretion. ⇄ Field illustration runs as an optional summer module."
                },
                {
                    "pairId": "para_l04_04",
                    "stem": "be in two minds",
                    "paraphrase": "hesitate between two research topics",
                    "ruleType": "释义解释",
                    "zh": "犹豫不决，拿不定主意",
                    "contextExample": "Liam is still hesitating between coastal erosion and urban heat-island case studies. ⇄ Both partners remain in two minds over their dissertation focus."
                },
                {
                    "pairId": "para_l04_05",
                    "stem": "see eye to eye",
                    "paraphrase": "be in complete agreement over",
                    "ruleType": "词性转换",
                    "zh": "看法完全一致",
                    "contextExample": "Both seminar speakers were in complete agreement over trimming the intro slides. ⇄ The project pair saw eye to eye on presentation structure."
                },
                {
                    "pairId": "para_l04_06",
                    "stem": "out of the question",
                    "paraphrase": "impossible within our tight three-week deadline",
                    "ruleType": "反义否定",
                    "zh": "绝无可能，不予考虑",
                    "contextExample": "Interviewing fifty hospital wards proved impossible within our tight three-week deadline. ⇄ Expanding the clinical survey was completely out of the question."
                },
                {
                    "pairId": "para_l04_07",
                    "stem": "methodological shortcoming",
                    "paraphrase": "flaw in how participants were selected",
                    "ruleType": "释义解释",
                    "zh": "研究方法上的缺陷",
                    "contextExample": "The external examiner spotted a serious flaw in how control-group households were picked. ⇄ Biased recruitment remained a key methodological shortcoming."
                },
                {
                    "pairId": "para_l04_08",
                    "stem": "reach a unanimous decision",
                    "paraphrase": "every panel member voted in favour",
                    "ruleType": "数量表达",
                    "zh": "达成全体一致决定",
                    "contextExample": "Every single grant-committee member voted in favour of funding the wetland archive. ⇄ Assessors reached a unanimous decision on the research award."
                },
                {
                    "pairId": "para_l04_09",
                    "stem": "tedious",
                    "paraphrase": "repetitive and mind-numbingly dull",
                    "ruleType": "释义解释",
                    "zh": "乏味冗长的，枯燥的",
                    "contextExample": "Manually coding four hundred hours of interview audio felt repetitive and dull. ⇄ Students found raw tape transcription unexpectedly tedious."
                },
                {
                    "pairId": "para_l04_10",
                    "stem": "narrow down the scope",
                    "paraphrase": "focus on a single decade instead",
                    "ruleType": "数量表达",
                    "zh": "缩小选题范围",
                    "contextExample": "Dr Morales advised focusing on a single post-war decade instead of a whole century. ⇄ The tutor urged us to narrow down our essay scope."
                },
                {
                    "pairId": "para_l04_11",
                    "stem": "behind the times",
                    "paraphrase": "rely on outdated nineties case studies",
                    "ruleType": "反义否定",
                    "zh": "落伍的，材料过时的",
                    "contextExample": "Chapter four relied heavily on outdated nineties retail case studies before smartphones. ⇄ Reviewers felt the recommended textbook was behind the times."
                },
                {
                    "pairId": "para_l04_12",
                    "stem": "first-hand data",
                    "paraphrase": "measurements gathered directly in the field",
                    "ruleType": "语态句式",
                    "zh": "一手实地调研数据",
                    "contextExample": "Water-clarity measurements were gathered directly in the estuary by student kayakers. ⇄ Marks rewarded projects collecting original first-hand data."
                },
                {
                    "pairId": "para_l04_13",
                    "stem": "insufficient sample size",
                    "paraphrase": "far too few households were interviewed",
                    "ruleType": "数量表达",
                    "zh": "样本量过小/不足",
                    "contextExample": "Only fourteen commuters were interviewed, far too few to represent the whole suburb. ⇄ The pilot report suffered from an insufficient sample size."
                },
                {
                    "pairId": "para_l04_14",
                    "stem": "heavily biased",
                    "paraphrase": "skewed toward affluent city commuters",
                    "ruleType": "语态句式",
                    "zh": "存在严重样本偏差的",
                    "contextExample": "Lunchtime café interviews were skewed heavily toward salaried city-centre office staff. ⇄ Tutor feedback warned that our street poll looked biased."
                },
                {
                    "pairId": "para_l04_15",
                    "stem": "feasible",
                    "paraphrase": "realistic to complete within one semester",
                    "ruleType": "释义解释",
                    "zh": "切实可行的",
                    "contextExample": "Testing thirty soil plots proved realistic to complete within a twelve-week semester. ⇄ Our supervisor confirmed the revised lab plan was feasible."
                },
                {
                    "pairId": "para_l04_16",
                    "stem": "overambitious",
                    "paraphrase": "attempt to cover far too many variables",
                    "ruleType": "数量表达",
                    "zh": "过于贪大求全的",
                    "contextExample": "Our first draft attempted to track twelve economic variables across eight countries at once. ⇄ The adviser warned that our research outline was overambitious."
                },
                {
                    "pairId": "para_l04_17",
                    "stem": "leave out",
                    "paraphrase": "be omitted from the final slides",
                    "ruleType": "语态句式",
                    "zh": "删去，省掉",
                    "contextExample": "Dense regression appendices should be omitted from the ten-minute oral slide deck. ⇄ Let us leave out raw statistical tables during the talk."
                },
                {
                    "pairId": "para_l04_18",
                    "stem": "keep headings concise",
                    "paraphrase": "use no more than five words per bullet",
                    "ruleType": "数量表达",
                    "zh": "保持标题简明扼要",
                    "contextExample": "Poster guidelines advise using no more than five crisp words per bullet point. ⇄ Visual slides work best when speakers keep headings concise."
                },
                {
                    "pairId": "para_l04_19",
                    "stem": "empirical evidence",
                    "paraphrase": "findings grounded in controlled experiments",
                    "ruleType": "语态句式",
                    "zh": "实证实验证据",
                    "contextExample": "Claims must be supported by findings grounded in repeatable controlled lab experiments. ⇄ Examiners expect empirical evidence rather than anecdote."
                },
                {
                    "pairId": "para_l04_20",
                    "stem": "have reservations about",
                    "paraphrase": "express serious doubts regarding",
                    "ruleType": "词性转换",
                    "zh": "对……持保留怀疑态度",
                    "contextExample": "Professor Lin expressed serious doubts regarding self-reported teenager sleep diaries. ⇄ Our supervisor had reservations about unverified questionnaire logs."
                },
                {
                    "pairId": "para_l04_21",
                    "stem": "peer-reviewed articles",
                    "paraphrase": "papers vetted by independent specialists",
                    "ruleType": "语态句式",
                    "zh": "经同行专家评审的论文",
                    "contextExample": "Literature reviews should cite only papers vetted in advance by independent specialists. ⇄ Stick to peer-reviewed journal articles for your bibliography."
                },
                {
                    "pairId": "para_l04_22",
                    "stem": "penalties for plagiarism",
                    "paraphrase": "fail to credit quoted authors properly",
                    "ruleType": "反义否定",
                    "zh": "学术剽窃/漏标引用的处罚",
                    "contextExample": "Marks are deducted whenever essays fail to credit quoted researchers properly. ⇄ Faculty handbooks outline strict penalties for plagiarism."
                },
                {
                    "pairId": "para_l04_23",
                    "stem": "hands-on placement",
                    "paraphrase": "gain practical lab experience rather than lectures",
                    "ruleType": "反义否定",
                    "zh": "亲手实操实习",
                    "contextExample": "Third-year interns gain practical pathology experience rather than sitting in lecture halls. ⇄ Employers value graduates who complete a hands-on placement."
                },
                {
                    "pairId": "para_l04_24",
                    "stem": "steep learning curve",
                    "paraphrase": "tricky to get the hang of at first",
                    "ruleType": "释义解释",
                    "zh": "初期上手难度较大",
                    "contextExample": "GIS mapping tools feel tricky to get the hang of during the first fortnight. ⇄ New software packages often involve a steep learning curve."
                },
                {
                    "pairId": "para_l04_25",
                    "stem": "unexpected silver lining",
                    "paraphrase": "bring a welcome bonus despite the setback",
                    "ruleType": "释义解释",
                    "zh": "挫折中的意外转机/收获",
                    "contextExample": "Storm delays brought a welcome bonus by letting crews record rare flood-peak runoff. ⇄ Cancelled boat surveys offered an unexpected silver lining."
                },
                {
                    "pairId": "para_l04_26",
                    "stem": "trams, ferries and commuter rail",
                    "paraphrase": "municipal public transport networks",
                    "ruleType": "上下义",
                    "zh": "城市公共交通网络",
                    "contextExample": "Integrated smartcards work seamlessly across city trams, harbour ferries and commuter rail. ⇄ Subsidised student passes cover municipal public transport networks."
                }
            ]
        }
    ]
}


HUNDRED_SENTENCES_V6: list[dict] = [
    {
        "sentenceId": "S001",
        "order": 1,
        "stageId": "stage_1",
        "wordCount": 12,
        "clauseDepth": 0,
        "category": "简单句与介词修饰",
        "fullSentence": "Coastal mangrove forests along estuaries protect low-lying villages from seasonal typhoon surges.",
        "segments": [
            {
                "text": "Coastal mangrove forests",
                "grammarRole": "subject"
            },
            {
                "text": "along estuaries",
                "grammarRole": "modifier"
            },
            {
                "text": "protect",
                "grammarRole": "verb"
            },
            {
                "text": "low-lying villages",
                "grammarRole": "object"
            },
            {
                "text": "from seasonal typhoon surges.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "coastal mangrove forests",
            "along estuaries",
            "protect low-lying villages",
            "from seasonal typhoon surges"
        ],
        "zhTranslation": "热带河口沿线的沿海红树林保护低洼渔村免受季节性台风风暴潮侵袭。",
        "analysisTip": "先括掉主语后的 along... 与句尾 from... 两个介词短语，一眼锁定核心主谓宾：Mangrove forests protect fishing villages。",
        "keyVocab": [
            {
                "word": "estuary",
                "zh": "n. 河口，入海口"
            },
            {
                "word": "low-lying",
                "zh": "adj. 地势低洼的"
            },
            {
                "word": "surge",
                "zh": "n. 风暴潮，激增"
            }
        ]
    },
    {
        "sentenceId": "S002",
        "order": 2,
        "stageId": "stage_1",
        "wordCount": 15,
        "clauseDepth": 0,
        "category": "简单句与介词修饰",
        "fullSentence": "Prolonged summer droughts across inland river basins severely reduce regional grain harvests and reservoir levels.",
        "segments": [
            {
                "text": "Prolonged summer droughts",
                "grammarRole": "subject"
            },
            {
                "text": "across inland river basins",
                "grammarRole": "modifier"
            },
            {
                "text": "severely",
                "grammarRole": "modifier"
            },
            {
                "text": "reduce",
                "grammarRole": "verb"
            },
            {
                "text": "regional grain harvests",
                "grammarRole": "object"
            },
            {
                "text": "and reservoir levels.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "prolonged summer droughts",
            "across inland river basins",
            "severely reduce",
            "regional grain harvests and reservoir levels"
        ],
        "zhTranslation": "内陆流域持续的夏季干旱严重削减了区域粮食收成与水库蓄水水位。",
        "analysisTip": "无从句单层简单句：跳过地点介词短语 across inland river basins 与程度副词 severely，主干即 Droughts reduce harvests and levels。",
        "keyVocab": [
            {
                "word": "prolonged",
                "zh": "adj. 持续很久的"
            },
            {
                "word": "basin",
                "zh": "n. 流域，盆地"
            },
            {
                "word": "reservoir",
                "zh": "n. 水库，蓄水池"
            }
        ]
    },
    {
        "sentenceId": "S003",
        "order": 3,
        "stageId": "stage_1",
        "wordCount": 15,
        "clauseDepth": 0,
        "category": "简单句与介词修饰",
        "fullSentence": "Ancient Roman aqueducts delivered fresh mountain spring water over vast valleys into crowded urban bathhouses.",
        "segments": [
            {
                "text": "Ancient Roman aqueducts",
                "grammarRole": "subject"
            },
            {
                "text": "delivered",
                "grammarRole": "verb"
            },
            {
                "text": "fresh mountain spring water",
                "grammarRole": "object"
            },
            {
                "text": "over vast valleys",
                "grammarRole": "modifier"
            },
            {
                "text": "into crowded urban bathhouses.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "ancient Roman aqueducts",
            "delivered fresh mountain spring water",
            "over vast valleys",
            "into crowded urban bathhouses"
        ],
        "zhTranslation": "古罗马高架引水渠跨越宽阔山谷，将清冽的山泉水输送进熙攘的城市公共浴场。",
        "analysisTip": "句末连续叠加 over... 与 into... 两组空间路径介词短语，前六词即完整主谓宾：Aqueducts delivered spring water。",
        "keyVocab": [
            {
                "word": "aqueduct",
                "zh": "n. 高架引水渠"
            },
            {
                "word": "deliver",
                "zh": "v. 输送，递送"
            },
            {
                "word": "vast",
                "zh": "adj. 广阔的，巨大的"
            }
        ]
    },
    {
        "sentenceId": "S004",
        "order": 4,
        "stageId": "stage_1",
        "wordCount": 15,
        "clauseDepth": 0,
        "category": "简单句与介词修饰",
        "fullSentence": "Early railway networks in nineteenth-century Britain dramatically lowered overland coal transport costs for inland factories.",
        "segments": [
            {
                "text": "Early railway networks",
                "grammarRole": "subject"
            },
            {
                "text": "in nineteenth-century Britain",
                "grammarRole": "modifier"
            },
            {
                "text": "dramatically",
                "grammarRole": "modifier"
            },
            {
                "text": "lowered",
                "grammarRole": "verb"
            },
            {
                "text": "overland coal transport costs",
                "grammarRole": "object"
            },
            {
                "text": "for inland factories.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "early railway networks",
            "in nineteenth-century Britain",
            "dramatically lowered",
            "overland coal transport costs",
            "for inland factories"
        ],
        "zhTranslation": "十九世纪英国的早期铁路网大幅降低了内陆工厂的陆路煤炭运输成本。",
        "analysisTip": "主语与谓语之间被 in nineteenth-century Britain 隔开，切忌断错节奏；主干极清晰：Railway networks lowered transport costs。",
        "keyVocab": [
            {
                "word": "dramatically",
                "zh": "adv. 大幅地，显著地"
            },
            {
                "word": "overland",
                "zh": "adj. 陆路的"
            },
            {
                "word": "inland",
                "zh": "adj. 内陆的"
            }
        ]
    },
    {
        "sentenceId": "S005",
        "order": 5,
        "stageId": "stage_1",
        "wordCount": 15,
        "clauseDepth": 0,
        "category": "简单句与介词修饰",
        "fullSentence": "Excessive artificial lighting around modern glass skyscrapers disrupts the nocturnal navigation of migratory coastal songbirds.",
        "segments": [
            {
                "text": "Excessive artificial lighting",
                "grammarRole": "subject"
            },
            {
                "text": "around modern glass skyscrapers",
                "grammarRole": "modifier"
            },
            {
                "text": "disrupts",
                "grammarRole": "verb"
            },
            {
                "text": "the nocturnal navigation",
                "grammarRole": "object"
            },
            {
                "text": "of migratory coastal songbirds.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "excessive artificial lighting",
            "around modern glass skyscrapers",
            "disrupts the nocturnal navigation",
            "of migratory coastal songbirds"
        ],
        "zhTranslation": "现代玻璃摩天大楼周围过度的人造照明会扰乱沿海迁徙鸣禽的夜间导航。",
        "analysisTip": "主语和宾语各自带一个介词后置定语（around... 与 of...），剥掉挂件即主干：Artificial lighting disrupts navigation。",
        "keyVocab": [
            {
                "word": "excessive",
                "zh": "adj. 过度的，过量的"
            },
            {
                "word": "nocturnal",
                "zh": "adj. 夜间的"
            },
            {
                "word": "migratory",
                "zh": "adj. 迁徙的"
            }
        ]
    },
    {
        "sentenceId": "S006",
        "order": 6,
        "stageId": "stage_1",
        "wordCount": 15,
        "clauseDepth": 0,
        "category": "简单句与介词修饰",
        "fullSentence": "Affordable public transit between suburbs and downtown offices curbs rush-hour exhaust emissions across metropolitan corridors.",
        "segments": [
            {
                "text": "Affordable public transit",
                "grammarRole": "subject"
            },
            {
                "text": "between suburbs",
                "grammarRole": "modifier"
            },
            {
                "text": "and downtown offices",
                "grammarRole": "modifier"
            },
            {
                "text": "curbs",
                "grammarRole": "verb"
            },
            {
                "text": "rush-hour exhaust emissions",
                "grammarRole": "object"
            },
            {
                "text": "across metropolitan corridors.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "affordable public transit",
            "between suburbs and downtown offices",
            "curbs rush-hour exhaust emissions",
            "across metropolitan corridors"
        ],
        "zhTranslation": "连接郊区住宅区与市中心办公楼的平价公共交通，有效遏制了大都市交通走廊的高峰期尾气排放。",
        "analysisTip": "between A and B 介词短语较长，读到三单动词 curbs 才进入谓语；核心骨架：Public transit curbs exhaust emissions。",
        "keyVocab": [
            {
                "word": "suburban",
                "zh": "adj. 郊区的"
            },
            {
                "word": "curb",
                "zh": "v. 遏制，限制"
            },
            {
                "word": "emission",
                "zh": "n. 排放物，尾气"
            }
        ]
    },
    {
        "sentenceId": "S007",
        "order": 7,
        "stageId": "stage_1",
        "wordCount": 15,
        "clauseDepth": 0,
        "category": "简单句与介词修饰",
        "fullSentence": "Dense peatlands across boreal regions store far greater quantities of carbon than temperate commercial forests.",
        "segments": [
            {
                "text": "Dense peatlands",
                "grammarRole": "subject"
            },
            {
                "text": "across boreal regions",
                "grammarRole": "modifier"
            },
            {
                "text": "store",
                "grammarRole": "verb"
            },
            {
                "text": "far greater quantities of carbon",
                "grammarRole": "object"
            },
            {
                "text": "than temperate commercial forests.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "dense peatlands",
            "across boreal regions",
            "store far greater quantities",
            "of carbon",
            "than temperate commercial forests"
        ],
        "zhTranslation": "北方针叶林带的大片泥炭地储存着比温带商业林多得多的有机碳。",
        "analysisTip": "含比较结构 far greater... than... 的单层简单句，阅读题常考比较对象主次；主干：Peatlands store greater quantities of carbon。",
        "keyVocab": [
            {
                "word": "peatland",
                "zh": "n. 泥炭地"
            },
            {
                "word": "boreal",
                "zh": "adj. 北方针叶林带的"
            },
            {
                "word": "temperate",
                "zh": "adj. 温带的"
            }
        ]
    },
    {
        "sentenceId": "S008",
        "order": 8,
        "stageId": "stage_1",
        "wordCount": 16,
        "clauseDepth": 0,
        "category": "简单句与介词修饰",
        "fullSentence": "Regular aerobic exercise during middle age significantly improves cardiovascular endurance and nocturnal sleep quality in adults.",
        "segments": [
            {
                "text": "Regular aerobic exercise",
                "grammarRole": "subject"
            },
            {
                "text": "during middle age",
                "grammarRole": "modifier"
            },
            {
                "text": "significantly",
                "grammarRole": "modifier"
            },
            {
                "text": "improves",
                "grammarRole": "verb"
            },
            {
                "text": "cardiovascular endurance",
                "grammarRole": "object"
            },
            {
                "text": "and nocturnal sleep quality",
                "grammarRole": "object"
            },
            {
                "text": "in adults.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "regular aerobic exercise",
            "during middle age",
            "significantly improves",
            "cardiovascular endurance",
            "and nocturnal sleep quality in adults"
        ],
        "zhTranslation": "中年时期规律的有氧运动能显著改善成年人的心血管耐力与夜间睡眠质量。",
        "analysisTip": "识别 and 连接的并列双宾语 endurance and sleep quality，核心主干仅 5 词：Exercise improves endurance and quality。",
        "keyVocab": [
            {
                "word": "aerobic",
                "zh": "adj. 有氧的"
            },
            {
                "word": "cardiovascular",
                "zh": "adj. 心血管的"
            },
            {
                "word": "endurance",
                "zh": "n. 耐力，持久力"
            }
        ]
    },
    {
        "sentenceId": "S009",
        "order": 9,
        "stageId": "stage_1",
        "wordCount": 16,
        "clauseDepth": 0,
        "category": "简单句与介词修饰",
        "fullSentence": "Fragile bronze artefacts from damp underground tombs require strictly stable humidity levels inside museum display cabinets.",
        "segments": [
            {
                "text": "Fragile bronze artefacts",
                "grammarRole": "subject"
            },
            {
                "text": "from damp underground tombs",
                "grammarRole": "modifier"
            },
            {
                "text": "require",
                "grammarRole": "verb"
            },
            {
                "text": "strictly stable humidity levels",
                "grammarRole": "object"
            },
            {
                "text": "inside museum display cabinets.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "fragile bronze artefacts",
            "from damp underground tombs",
            "require strictly stable humidity levels",
            "inside museum display cabinets"
        ],
        "zhTranslation": "出土于潮湿地下墓葬的脆弱青铜文物，在博物馆展柜内需要严格稳定的湿度环境。",
        "analysisTip": "from... 说明文物来源，inside... 说明存放位置；去头去尾留骨架：Bronze artefacts require stable humidity levels。",
        "keyVocab": [
            {
                "word": "fragile",
                "zh": "adj. 脆弱的，易损的"
            },
            {
                "word": "artefact",
                "zh": "n. 历史文物，手工艺品"
            },
            {
                "word": "humidity",
                "zh": "n. 湿度"
            }
        ]
    },
    {
        "sentenceId": "S010",
        "order": 10,
        "stageId": "stage_1",
        "wordCount": 16,
        "clauseDepth": 0,
        "category": "简单句与介词修饰",
        "fullSentence": "Standardized freight containers at modern automated ports have transformed maritime supply chains between distant manufacturing economies.",
        "segments": [
            {
                "text": "Standardized freight containers",
                "grammarRole": "subject"
            },
            {
                "text": "at modern automated ports",
                "grammarRole": "modifier"
            },
            {
                "text": "have transformed",
                "grammarRole": "verb"
            },
            {
                "text": "maritime supply chains",
                "grammarRole": "object"
            },
            {
                "text": "between distant manufacturing economies.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "standardized freight containers",
            "at modern automated ports",
            "have transformed maritime supply chains",
            "between distant manufacturing economies"
        ],
        "zhTranslation": "现代自动化港口的标准化货运集装箱，彻底改变了遥远制造业经济体之间的海运供应链。",
        "analysisTip": "现在完成时谓语 have transformed 连接前后名词短语，剥除两处介词短语后主干仅 5 词：Containers have transformed supply chains。",
        "keyVocab": [
            {
                "word": "freight",
                "zh": "n. 货运，货物"
            },
            {
                "word": "maritime",
                "zh": "adj. 海运的，海事的"
            },
            {
                "word": "supply chain",
                "zh": "n. 供应链"
            }
        ]
    },
    {
        "sentenceId": "S011",
        "order": 11,
        "stageId": "stage_1",
        "wordCount": 16,
        "clauseDepth": 1,
        "category": "简单句与介词修饰",
        "fullSentence": "High alpine glaciers retreating rapidly under warmer summers supply essential irrigation water to downstream agricultural valleys.",
        "segments": [
            {
                "text": "High alpine glaciers",
                "grammarRole": "subject"
            },
            {
                "text": "retreating rapidly under warmer summers",
                "grammarRole": "modifier"
            },
            {
                "text": "supply",
                "grammarRole": "verb"
            },
            {
                "text": "essential irrigation water",
                "grammarRole": "object"
            },
            {
                "text": "to downstream agricultural valleys.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "high alpine glaciers",
            "retreating rapidly under warmer summers",
            "supply essential irrigation water",
            "to downstream agricultural valleys"
        ],
        "zhTranslation": "在炎热夏季下迅速退缩的高山冰川，向下游农业山谷提供着必不可少的灌溉水源。",
        "analysisTip": "从简单句迈向长句的第一步：主语后紧跟现在分词短语 retreating... 作后置定语，跳过它直连谓语 supply！",
        "keyVocab": [
            {
                "word": "retreat",
                "zh": "v. 退缩，消退"
            },
            {
                "word": "irrigation",
                "zh": "n. 灌溉"
            },
            {
                "word": "downstream",
                "zh": "adj./adv. 下游的"
            }
        ]
    },
    {
        "sentenceId": "S012",
        "order": 12,
        "stageId": "stage_1",
        "wordCount": 16,
        "clauseDepth": 1,
        "category": "简单句与介词修饰",
        "fullSentence": "Ceramic jars recovered from sunken Mediterranean merchant ships reveal extensive ancient olive-oil trade across coastal ports.",
        "segments": [
            {
                "text": "Ceramic jars",
                "grammarRole": "subject"
            },
            {
                "text": "recovered from sunken Mediterranean merchant ships",
                "grammarRole": "modifier"
            },
            {
                "text": "reveal",
                "grammarRole": "verb"
            },
            {
                "text": "extensive ancient olive-oil trade",
                "grammarRole": "object"
            },
            {
                "text": "across coastal ports.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "ceramic jars",
            "recovered from sunken Mediterranean merchant ships",
            "reveal extensive ancient olive-oil trade",
            "across coastal ports"
        ],
        "zhTranslation": "从地中海沉没商船中打捞出的陶罐，揭示了古代沿海港口之间广泛的橄榄油贸易。",
        "analysisTip": "注意 recovered 此处不是过去式谓语，而是过去分词短语（被从沉船打捞出的）修饰陶罐；真正谓语是复数动词 reveal！",
        "keyVocab": [
            {
                "word": "ceramic",
                "zh": "adj. 陶瓷的"
            },
            {
                "word": "sunken",
                "zh": "adj. 沉没的"
            },
            {
                "word": "extensive",
                "zh": "adj. 广泛的，大规模的"
            }
        ]
    },
    {
        "sentenceId": "S013",
        "order": 13,
        "stageId": "stage_1",
        "wordCount": 16,
        "clauseDepth": 1,
        "category": "简单句与介词修饰",
        "fullSentence": "Botanical gardens established during the eighteenth century preserved rare medicinal plant specimens collected from tropical islands.",
        "segments": [
            {
                "text": "Botanical gardens",
                "grammarRole": "subject"
            },
            {
                "text": "established during the eighteenth century",
                "grammarRole": "modifier"
            },
            {
                "text": "preserved",
                "grammarRole": "verb"
            },
            {
                "text": "rare medicinal plant specimens",
                "grammarRole": "object"
            },
            {
                "text": "collected from tropical islands.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "botanical gardens",
            "established during the eighteenth century",
            "preserved rare medicinal plant specimens",
            "collected from tropical islands"
        ],
        "zhTranslation": "建于十八世纪的植物园保存了从热带岛屿采集而来的珍稀药用植物标本。",
        "analysisTip": "主语和宾语后各带一个过去分词后置定语（established... 与 collected...），唯有中间的 preserved 才是真谓语！",
        "keyVocab": [
            {
                "word": "botanical",
                "zh": "adj. 植物学的"
            },
            {
                "word": "medicinal",
                "zh": "adj. 药用的"
            },
            {
                "word": "specimen",
                "zh": "n. 标本，样本"
            }
        ]
    },
    {
        "sentenceId": "S014",
        "order": 14,
        "stageId": "stage_1",
        "wordCount": 18,
        "clauseDepth": 1,
        "category": "简单句与介词修饰",
        "fullSentence": "Municipal libraries renovated with soundproof glass study pods attract thousands of remote workers and university students every week.",
        "segments": [
            {
                "text": "Municipal libraries",
                "grammarRole": "subject"
            },
            {
                "text": "renovated with soundproof glass study pods",
                "grammarRole": "modifier"
            },
            {
                "text": "attract",
                "grammarRole": "verb"
            },
            {
                "text": "thousands of remote workers",
                "grammarRole": "object"
            },
            {
                "text": "and university students",
                "grammarRole": "object"
            },
            {
                "text": "every week.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "municipal libraries",
            "renovated with soundproof glass study pods",
            "attract thousands of remote workers",
            "and university students every week"
        ],
        "zhTranslation": "增设了隔音玻璃自习舱的市政图书馆，每周吸引着成千上万名远程办公者与大学生。",
        "analysisTip": "过去分词短语 renovated with... 相当于 which were renovated with...，括起修饰语后主干即 Libraries attract workers and students。",
        "keyVocab": [
            {
                "word": "renovate",
                "zh": "v. 翻新，改造"
            },
            {
                "word": "soundproof",
                "zh": "adj. 隔音的"
            },
            {
                "word": "municipal",
                "zh": "adj. 市政的"
            }
        ]
    },
    {
        "sentenceId": "S015",
        "order": 15,
        "stageId": "stage_1",
        "wordCount": 18,
        "clauseDepth": 1,
        "category": "简单句与介词修饰",
        "fullSentence": "Offshore wind turbines anchored along shallow continental shelves generate clean electricity for millions of coastal households throughout winter.",
        "segments": [
            {
                "text": "Offshore wind turbines",
                "grammarRole": "subject"
            },
            {
                "text": "anchored along shallow continental shelves",
                "grammarRole": "modifier"
            },
            {
                "text": "generate",
                "grammarRole": "verb"
            },
            {
                "text": "clean electricity",
                "grammarRole": "object"
            },
            {
                "text": "for millions of coastal households",
                "grammarRole": "modifier"
            },
            {
                "text": "throughout winter.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "offshore wind turbines",
            "anchored along shallow continental shelves",
            "generate clean electricity",
            "for millions of coastal households",
            "throughout winter"
        ],
        "zhTranslation": "锚定在浅海大陆架沿线的海上风力涡轮机，整个冬季为数百万沿海家庭生产清洁电力。",
        "analysisTip": "anchored along... 为过去分词定语修饰风电机组，复数动词 generate 一锤定音锁定主干：Wind turbines generate clean electricity。",
        "keyVocab": [
            {
                "word": "offshore",
                "zh": "adj. 近海的，海上的"
            },
            {
                "word": "anchor",
                "zh": "v. 固定，抛锚"
            },
            {
                "word": "continental shelf",
                "zh": "n. 大陆架"
            }
        ]
    },
    {
        "sentenceId": "S016",
        "order": 16,
        "stageId": "stage_2",
        "wordCount": 19,
        "clauseDepth": 1,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "With household refrigeration becoming affordable across post-war suburbs, daily neighbourhood shopping trips gave way to weekly bulk supermarket purchases.",
        "segments": [
            {
                "text": "With household refrigeration becoming affordable across post-war suburbs,",
                "grammarRole": "modifier"
            },
            {
                "text": "daily neighbourhood shopping trips",
                "grammarRole": "subject"
            },
            {
                "text": "gave way to",
                "grammarRole": "verb"
            },
            {
                "text": "weekly bulk supermarket purchases.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "with household refrigeration becoming affordable",
            "across post-war suburbs,",
            "daily neighbourhood shopping trips",
            "gave way to",
            "weekly bulk supermarket purchases"
        ],
        "zhTranslation": "随着家用制冷设备在战后郊区变得经济实惠，每日社区采购逐渐让位于每周一次的大宗超市采购。",
        "analysisTip": "『With + 名词 + 分词』作伴随背景状语，短语动词 gave way to（被……取代）注意方向：后者取代了前者！",
        "keyVocab": [
            {
                "word": "refrigeration",
                "zh": "n. 制冷冷藏"
            },
            {
                "word": "give way to",
                "zh": "phr. 让位于，被……取代"
            },
            {
                "word": "bulk",
                "zh": "adj. 大宗的，批量的"
            }
        ]
    },
    {
        "sentenceId": "S017",
        "order": 17,
        "stageId": "stage_2",
        "wordCount": 19,
        "clauseDepth": 1,
        "category": "让步转折与条件对比",
        "fullSentence": "Although automated desalination plants generate reliable freshwater for arid coastal cities, discharging concentrated brine severely threatens shallow seagrass ecosystems.",
        "segments": [
            {
                "text": "Although automated desalination plants generate reliable freshwater for arid coastal cities,",
                "grammarRole": "modifier"
            },
            {
                "text": "discharging concentrated brine",
                "grammarRole": "subject"
            },
            {
                "text": "severely",
                "grammarRole": "modifier"
            },
            {
                "text": "threatens",
                "grammarRole": "verb"
            },
            {
                "text": "shallow seagrass ecosystems.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "although automated desalination plants",
            "generate reliable freshwater",
            "for arid coastal cities,",
            "discharging concentrated brine",
            "severely threatens shallow seagrass ecosystems"
        ],
        "zhTranslation": "尽管自动化海水淡化厂能为干旱沿海城市生产可靠淡水，但排放高浓度盐水严重威胁着浅海海草生态系统。",
        "analysisTip": "剑桥铁律『让步为虚、主句为实』：Although 前半句铺垫优点，逗号后动名词主语 discharging brine threatens ecosystems 才是核心考点！",
        "keyVocab": [
            {
                "word": "desalination",
                "zh": "n. 海水淡化"
            },
            {
                "word": "brine",
                "zh": "n. 高浓度盐水"
            },
            {
                "word": "arid",
                "zh": "adj. 干旱的"
            }
        ]
    },
    {
        "sentenceId": "S018",
        "order": 18,
        "stageId": "stage_2",
        "wordCount": 19,
        "clauseDepth": 1,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Triggered by sudden undersea landslides along continental shelves, tsunami waves travel imperceptibly across deep basins toward shallow coastal bays.",
        "segments": [
            {
                "text": "Triggered by sudden undersea landslides along continental shelves,",
                "grammarRole": "modifier"
            },
            {
                "text": "tsunami waves",
                "grammarRole": "subject"
            },
            {
                "text": "travel",
                "grammarRole": "verb"
            },
            {
                "text": "imperceptibly across deep basins",
                "grammarRole": "modifier"
            },
            {
                "text": "toward shallow coastal bays.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "triggered by sudden undersea landslides",
            "along continental shelves,",
            "tsunami waves travel imperceptibly",
            "across deep basins",
            "toward shallow coastal bays"
        ],
        "zhTranslation": "由大陆架突发海底滑坡触发的海啸波，在深海盆地中不易察觉地穿行并扑向浅水海湾。",
        "analysisTip": "句首 Triggered by... 交代海啸成因（因果题同义替换锚点），主句主谓核心仅三词：Tsunami waves travel。",
        "keyVocab": [
            {
                "word": "landslide",
                "zh": "n. 滑坡，塌方"
            },
            {
                "word": "imperceptibly",
                "zh": "adv. 不易察觉地"
            },
            {
                "word": "basin",
                "zh": "n. 海盆，盆地"
            }
        ]
    },
    {
        "sentenceId": "S019",
        "order": 19,
        "stageId": "stage_2",
        "wordCount": 19,
        "clauseDepth": 1,
        "category": "定语从句与同位语",
        "fullSentence": "Subterranean fungal networks through which forest trees exchange dissolved carbon enable shaded young saplings to survive severe seasonal droughts.",
        "segments": [
            {
                "text": "Subterranean fungal networks",
                "grammarRole": "subject"
            },
            {
                "text": "through which forest trees exchange dissolved carbon",
                "grammarRole": "modifier"
            },
            {
                "text": "enable",
                "grammarRole": "verb"
            },
            {
                "text": "shaded young saplings",
                "grammarRole": "object"
            },
            {
                "text": "to survive severe seasonal droughts.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "subterranean fungal networks",
            "through which forest trees",
            "exchange dissolved carbon",
            "enable shaded young saplings",
            "to survive severe seasonal droughts"
        ],
        "zhTranslation": "森林树木借以交换溶解碳的地下真菌网络，使林荫下的幼苗得以熬过严重的季节性干旱。",
        "analysisTip": "看到『介词 + which』（through which），把先行词 networks 代入理解（通过真菌网络），主干：Fungal networks enable saplings to survive droughts。",
        "keyVocab": [
            {
                "word": "subterranean",
                "zh": "adj. 地下的"
            },
            {
                "word": "dissolved",
                "zh": "adj. 溶解的"
            },
            {
                "word": "sapling",
                "zh": "n. 树苗，幼树"
            }
        ]
    },
    {
        "sentenceId": "S020",
        "order": 20,
        "stageId": "stage_2",
        "wordCount": 19,
        "clauseDepth": 1,
        "category": "定语从句与同位语",
        "fullSentence": "The widespread notion that medieval cartographers depicted Earth as flat stems largely from nineteenth-century caricatures rather than historical maps.",
        "segments": [
            {
                "text": "The widespread notion",
                "grammarRole": "subject"
            },
            {
                "text": "that medieval cartographers depicted Earth as flat",
                "grammarRole": "modifier"
            },
            {
                "text": "stems",
                "grammarRole": "verb"
            },
            {
                "text": "largely from nineteenth-century caricatures rather than historical maps.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "the widespread notion",
            "that medieval cartographers",
            "depicted Earth as flat",
            "stems largely from nineteenth-century caricatures",
            "rather than historical maps"
        ],
        "zhTranslation": "认为中世纪制图师把地球描绘成平面的普遍观念，主要源于十九世纪的讽刺漫画而非真实历史地图。",
        "analysisTip": "抽象名词 notion 后的 that 从句完整解释观念内容（同位语从句），主句真正谓语是三单动词 stems (from)！",
        "keyVocab": [
            {
                "word": "notion",
                "zh": "n. 观念，看法"
            },
            {
                "word": "cartographer",
                "zh": "n. 制图师"
            },
            {
                "word": "depict",
                "zh": "v. 描绘，刻画"
            }
        ]
    },
    {
        "sentenceId": "S021",
        "order": 21,
        "stageId": "stage_2",
        "wordCount": 19,
        "clauseDepth": 1,
        "category": "定语从句与同位语",
        "fullSentence": "Museum conservators increasingly deploy multispectral imaging, an optical technique by which faded manuscripts reveal erased texts underneath dark ink.",
        "segments": [
            {
                "text": "Museum conservators",
                "grammarRole": "subject"
            },
            {
                "text": "increasingly",
                "grammarRole": "modifier"
            },
            {
                "text": "deploy",
                "grammarRole": "verb"
            },
            {
                "text": "multispectral imaging,",
                "grammarRole": "object"
            },
            {
                "text": "an optical technique by which faded manuscripts reveal erased texts underneath dark ink.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "museum conservators",
            "increasingly deploy multispectral imaging,",
            "an optical technique",
            "by which faded manuscripts",
            "reveal erased texts underneath dark ink"
        ],
        "zhTranslation": "博物馆修复师越来越多地运用多光谱成像技术——一种褪色手稿借以显露深色墨迹下方被擦除文字的光学技术。",
        "analysisTip": "专有名词后紧接逗号同位语 an optical technique 给出通俗定义，再用 by which（借此技术）定语从句补充原理。",
        "keyVocab": [
            {
                "word": "conservator",
                "zh": "n. 文物修复保护师"
            },
            {
                "word": "deploy",
                "zh": "v. 有效运用，部署"
            },
            {
                "word": "manuscript",
                "zh": "n. 手稿，古抄本"
            }
        ]
    },
    {
        "sentenceId": "S022",
        "order": 22,
        "stageId": "stage_2",
        "wordCount": 19,
        "clauseDepth": 1,
        "category": "定语从句与同位语",
        "fullSentence": "Roman harbour engineers perfected pozzolanic concrete, a volcanic-ash mixture whose chemical reaction with seawater gradually reinforces submerged stone piers.",
        "segments": [
            {
                "text": "Roman harbour engineers",
                "grammarRole": "subject"
            },
            {
                "text": "perfected",
                "grammarRole": "verb"
            },
            {
                "text": "pozzolanic concrete,",
                "grammarRole": "object"
            },
            {
                "text": "a volcanic-ash mixture whose chemical reaction with seawater gradually reinforces submerged stone piers.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "Roman harbour engineers",
            "perfected pozzolanic concrete,",
            "a volcanic-ash mixture",
            "whose chemical reaction with seawater",
            "gradually reinforces submerged stone piers"
        ],
        "zhTranslation": "古罗马港口工程师完善了火山灰混凝土——一种与海水发生化学反应后会逐步加固水下石桥墩的火山灰混合物。",
        "analysisTip": "遇到生僻术语 pozzolanic concrete 无需慌张，逗号后同位语 a volcanic-ash mixture 直接解释成分，再接 whose 定语从句。",
        "keyVocab": [
            {
                "word": "reinforce",
                "zh": "v. 加固，强化"
            },
            {
                "word": "submerged",
                "zh": "adj. 浸没在水下的"
            },
            {
                "word": "pier",
                "zh": "n. 桥墩，码头栈桥"
            }
        ]
    },
    {
        "sentenceId": "S023",
        "order": 23,
        "stageId": "stage_2",
        "wordCount": 20,
        "clauseDepth": 1,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Deprived of annual silt deposits from seasonal Nile floods, coastal delta farmlands now require synthetic fertilizers to sustain wheat yields.",
        "segments": [
            {
                "text": "Deprived of annual silt deposits from seasonal Nile floods,",
                "grammarRole": "modifier"
            },
            {
                "text": "coastal delta farmlands",
                "grammarRole": "subject"
            },
            {
                "text": "now",
                "grammarRole": "modifier"
            },
            {
                "text": "require",
                "grammarRole": "verb"
            },
            {
                "text": "synthetic fertilizers",
                "grammarRole": "object"
            },
            {
                "text": "to sustain wheat yields.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "deprived of annual silt deposits",
            "from seasonal Nile floods,",
            "coastal delta farmlands",
            "now require synthetic fertilizers",
            "to sustain wheat yields"
        ],
        "zhTranslation": "失去了尼罗河季节性泛滥带来的年度淤泥沉积后，沿海三角洲农田如今需要合成化肥来维持小麦产量。",
        "analysisTip": "句首过去分词短语 Deprived of...（被剥夺了/失去了……）交代因果背景，逗号后主干极简：Delta farmlands require synthetic fertilizers。",
        "keyVocab": [
            {
                "word": "deprive",
                "zh": "v. 剥夺，使丧失"
            },
            {
                "word": "silt",
                "zh": "n. 淤泥，泥沙"
            },
            {
                "word": "sustain",
                "zh": "v. 维持，支撑"
            }
        ]
    },
    {
        "sentenceId": "S024",
        "order": 24,
        "stageId": "stage_2",
        "wordCount": 20,
        "clauseDepth": 1,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Confronted with acute labour shortages after fourteenth-century epidemics, European estate owners replaced feudal serf obligations with cash wages and watermills.",
        "segments": [
            {
                "text": "Confronted with acute labour shortages after fourteenth-century epidemics,",
                "grammarRole": "modifier"
            },
            {
                "text": "European estate owners",
                "grammarRole": "subject"
            },
            {
                "text": "replaced",
                "grammarRole": "verb"
            },
            {
                "text": "feudal serf obligations",
                "grammarRole": "object"
            },
            {
                "text": "with cash wages and watermills.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "confronted with acute labour shortages",
            "after fourteenth-century epidemics,",
            "European estate owners",
            "replaced feudal serf obligations",
            "with cash wages and watermills"
        ],
        "zhTranslation": "面对十四世纪疫情后的严重劳动力短缺，欧洲庄园主用现金工资与省力的水磨取代了封建农奴劳役。",
        "analysisTip": "Confronted with...（面对……）过去分词作原因背景，主句搭配 replace A with B 清晰交代经济制度转型。",
        "keyVocab": [
            {
                "word": "confront",
                "zh": "v. 面临，遭遇"
            },
            {
                "word": "acute",
                "zh": "adj. 严重的，急性的"
            },
            {
                "word": "obligation",
                "zh": "n. 义务，劳役"
            }
        ]
    },
    {
        "sentenceId": "S025",
        "order": 25,
        "stageId": "stage_2",
        "wordCount": 20,
        "clauseDepth": 1,
        "category": "让步转折与条件对比",
        "fullSentence": "Provided that museum display cases maintain strictly stable relative humidity, fragile papyrus scrolls can endure exhibition without measurable fibre degradation.",
        "segments": [
            {
                "text": "Provided that museum display cases maintain strictly stable relative humidity,",
                "grammarRole": "modifier"
            },
            {
                "text": "fragile papyrus scrolls",
                "grammarRole": "subject"
            },
            {
                "text": "can endure",
                "grammarRole": "verb"
            },
            {
                "text": "exhibition",
                "grammarRole": "object"
            },
            {
                "text": "without measurable fibre degradation.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "provided that museum display cases",
            "maintain strictly stable relative humidity,",
            "fragile papyrus scrolls",
            "can endure exhibition",
            "without measurable fibre degradation"
        ],
        "zhTranslation": "只要博物馆展柜保持严格稳定的相对湿度，脆弱的纸莎草卷轴就能经受展出而不出现可测量的纤维退化。",
        "analysisTip": "Provided that (= as long as) 引导严格前提条件从句，阅读判断题常把『满足前提才可行』偷换成『无条件可行』！",
        "keyVocab": [
            {
                "word": "provided that",
                "zh": "conj. 只要，以……为条件"
            },
            {
                "word": "endure",
                "zh": "v. 经受，持久"
            },
            {
                "word": "degradation",
                "zh": "n. 退化，降解"
            }
        ]
    },
    {
        "sentenceId": "S026",
        "order": 26,
        "stageId": "stage_2",
        "wordCount": 20,
        "clauseDepth": 1,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Drawing upon three decades of tree-ring scar records across boreal forests, ecologists reconstructed historical wildfire frequencies with remarkable regional precision.",
        "segments": [
            {
                "text": "Drawing upon three decades of tree-ring scar records across boreal forests,",
                "grammarRole": "modifier"
            },
            {
                "text": "ecologists",
                "grammarRole": "subject"
            },
            {
                "text": "reconstructed",
                "grammarRole": "verb"
            },
            {
                "text": "historical wildfire frequencies",
                "grammarRole": "object"
            },
            {
                "text": "with remarkable regional precision.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "drawing upon three decades",
            "of tree-ring scar records across boreal forests,",
            "ecologists reconstructed",
            "historical wildfire frequencies",
            "with remarkable regional precision"
        ],
        "zhTranslation": "借助北方针叶林跨越三十年的树木年轮火疤记录，生态学家以极高的区域精度重建了历史野火频率。",
        "analysisTip": "句首 Drawing upon...（借助/利用……）是学术阅读交代研究数据来源的高频分词模板；主干：Ecologists reconstructed wildfire frequencies。",
        "keyVocab": [
            {
                "word": "draw upon",
                "zh": "phr. 借助，利用"
            },
            {
                "word": "reconstruct",
                "zh": "v. 重建，复原"
            },
            {
                "word": "precision",
                "zh": "n. 精确度"
            }
        ]
    },
    {
        "sentenceId": "S027",
        "order": 27,
        "stageId": "stage_2",
        "wordCount": 20,
        "clauseDepth": 1,
        "category": "定语从句与同位语",
        "fullSentence": "Municipal authorities that prioritise shaded pedestrian avenues over urban motorways consistently report lower chronic respiratory illness rates among elderly residents.",
        "segments": [
            {
                "text": "Municipal authorities",
                "grammarRole": "subject"
            },
            {
                "text": "that prioritise shaded pedestrian avenues over urban motorways",
                "grammarRole": "modifier"
            },
            {
                "text": "consistently",
                "grammarRole": "modifier"
            },
            {
                "text": "report",
                "grammarRole": "verb"
            },
            {
                "text": "lower chronic respiratory illness rates",
                "grammarRole": "object"
            },
            {
                "text": "among elderly residents.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "municipal authorities",
            "that prioritise shaded pedestrian avenues",
            "over urban motorways",
            "consistently report",
            "lower chronic respiratory illness rates",
            "among elderly residents"
        ],
        "zhTranslation": "优先建设林荫步行大道而非城市快速路的市政当局，一贯报告其老年居民的慢性呼吸系统疾病发病率更低。",
        "analysisTip": "括掉主语后的 that...motorways 定语从句与句尾介词短语，20 词复合句瞬间浓缩为主干：Municipal authorities report lower illness rates。",
        "keyVocab": [
            {
                "word": "prioritise",
                "zh": "v. 优先考虑"
            },
            {
                "word": "pedestrian",
                "zh": "n./adj. 行人（的），步行的"
            },
            {
                "word": "respiratory",
                "zh": "adj. 呼吸系统的"
            }
        ]
    },
    {
        "sentenceId": "S028",
        "order": 28,
        "stageId": "stage_2",
        "wordCount": 20,
        "clauseDepth": 1,
        "category": "定语从句与同位语",
        "fullSentence": "Victorian sanitation reformers championed pressurized cast-iron water mains, an engineering breakthrough that dramatically curtailed cholera outbreaks across dense industrial districts.",
        "segments": [
            {
                "text": "Victorian sanitation reformers",
                "grammarRole": "subject"
            },
            {
                "text": "championed",
                "grammarRole": "verb"
            },
            {
                "text": "pressurized cast-iron water mains,",
                "grammarRole": "object"
            },
            {
                "text": "an engineering breakthrough that dramatically curtailed cholera outbreaks across dense industrial districts.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "Victorian sanitation reformers",
            "championed pressurized cast-iron water mains,",
            "an engineering breakthrough",
            "that dramatically curtailed cholera outbreaks",
            "across dense industrial districts"
        ],
        "zhTranslation": "维多利亚时代的公共卫生改革者大力倡导加压铸铁供水干管——这一工程突破大幅遏制了稠密工业区的霍乱疫情。",
        "analysisTip": "逗号后概括性同位语 an engineering breakthrough 总结前文供水技术，再接 that 定语从句说明历史成效。",
        "keyVocab": [
            {
                "word": "sanitation",
                "zh": "n. 公共卫生设施"
            },
            {
                "word": "champion",
                "zh": "v. 倡导，力挺"
            },
            {
                "word": "curtail",
                "zh": "v. 遏制，缩减"
            }
        ]
    },
    {
        "sentenceId": "S029",
        "order": 29,
        "stageId": "stage_2",
        "wordCount": 20,
        "clauseDepth": 1,
        "category": "让步转折与条件对比",
        "fullSentence": "Despite widespread enthusiasm surrounding electric passenger cars, urban traffic congestion will scarcely diminish unless cities simultaneously expand high-capacity rail networks.",
        "segments": [
            {
                "text": "Despite widespread enthusiasm surrounding electric passenger cars,",
                "grammarRole": "modifier"
            },
            {
                "text": "urban traffic congestion",
                "grammarRole": "subject"
            },
            {
                "text": "will scarcely diminish",
                "grammarRole": "verb"
            },
            {
                "text": "unless cities simultaneously expand high-capacity rail networks.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "despite widespread enthusiasm",
            "surrounding electric passenger cars,",
            "urban traffic congestion",
            "will scarcely diminish",
            "unless cities simultaneously expand",
            "high-capacity rail networks"
        ],
        "zhTranslation": "尽管公众对电动乘用车普遍怀有热情，但除非城市同步扩建大容量轨道交通网，否则城市交通拥堵几乎不会减轻。",
        "analysisTip": "叠加『Despite 介词让步 + scarcely 准否定 + unless 反面条件』：scarcely...unless... 双重否定还原为『必须扩建轨交才能减堵』！",
        "keyVocab": [
            {
                "word": "congestion",
                "zh": "n. 交通拥堵"
            },
            {
                "word": "scarcely",
                "zh": "adv. 几乎不"
            },
            {
                "word": "simultaneously",
                "zh": "adv. 同时地"
            }
        ]
    },
    {
        "sentenceId": "S030",
        "order": 30,
        "stageId": "stage_2",
        "wordCount": 20,
        "clauseDepth": 1,
        "category": "让步转折与条件对比",
        "fullSentence": "Whereas adult learners typically analyse foreign grammar rules consciously, young children internalize complex syntactic patterns effortlessly through repetitive social interaction.",
        "segments": [
            {
                "text": "Whereas adult learners typically analyse foreign grammar rules consciously,",
                "grammarRole": "modifier"
            },
            {
                "text": "young children",
                "grammarRole": "subject"
            },
            {
                "text": "internalize",
                "grammarRole": "verb"
            },
            {
                "text": "complex syntactic patterns",
                "grammarRole": "object"
            },
            {
                "text": "effortlessly through repetitive social interaction.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "whereas adult learners",
            "typically analyse foreign grammar rules consciously,",
            "young children internalize",
            "complex syntactic patterns",
            "effortlessly through repetitive social interaction"
        ],
        "zhTranslation": "成年学习者通常有意识地分析外语语法规则，而幼童则通过重复性社交互动毫不费力地内化复杂句法模式。",
        "analysisTip": "Whereas 构建成人（consciously 有意识分析）与幼童（effortlessly 无意识内化）的二元对比，配对题高频命题点。",
        "keyVocab": [
            {
                "word": "internalize",
                "zh": "v. 内化，吸收"
            },
            {
                "word": "syntactic",
                "zh": "adj. 句法的"
            },
            {
                "word": "effortlessly",
                "zh": "adv. 毫不费力地"
            }
        ]
    },
    {
        "sentenceId": "S031",
        "order": 31,
        "stageId": "stage_2",
        "wordCount": 20,
        "clauseDepth": 1,
        "category": "定语从句与同位语",
        "fullSentence": "Empirical evidence that chronic adolescent sleep deprivation impairs memory consolidation has persuaded several regional school boards to delay morning timetables.",
        "segments": [
            {
                "text": "Empirical evidence",
                "grammarRole": "subject"
            },
            {
                "text": "that chronic adolescent sleep deprivation impairs memory consolidation",
                "grammarRole": "modifier"
            },
            {
                "text": "has persuaded",
                "grammarRole": "verb"
            },
            {
                "text": "several regional school boards",
                "grammarRole": "object"
            },
            {
                "text": "to delay morning timetables.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "empirical evidence",
            "that chronic adolescent sleep deprivation",
            "impairs memory consolidation",
            "has persuaded several regional school boards",
            "to delay morning timetables"
        ],
        "zhTranslation": "证明青少年长期睡眠不足会损害记忆巩固的实证证据，已说服多个地区校董会推迟早间上课时间表。",
        "analysisTip": "evidence 后的 that 从句不缺主宾成分，是解释证据内容的同位语从句；跳过从句得主干：Empirical evidence has persuaded boards。",
        "keyVocab": [
            {
                "word": "empirical",
                "zh": "adj. 实证的，经验的"
            },
            {
                "word": "deprivation",
                "zh": "n. 剥夺，缺乏"
            },
            {
                "word": "consolidation",
                "zh": "n. 巩固，强化"
            }
        ]
    },
    {
        "sentenceId": "S032",
        "order": 32,
        "stageId": "stage_2",
        "wordCount": 20,
        "clauseDepth": 1,
        "category": "让步转折与条件对比",
        "fullSentence": "Remote sensing satellites measure canopy greenness across vast rainforest basins, yet ground botanical surveys remain irreplaceable for assessing understorey biodiversity.",
        "segments": [
            {
                "text": "Remote sensing satellites",
                "grammarRole": "subject"
            },
            {
                "text": "measure",
                "grammarRole": "verb"
            },
            {
                "text": "canopy greenness",
                "grammarRole": "object"
            },
            {
                "text": "across vast rainforest basins,",
                "grammarRole": "modifier"
            },
            {
                "text": "yet",
                "grammarRole": "connector"
            },
            {
                "text": "ground botanical surveys remain irreplaceable for assessing understorey biodiversity.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "remote sensing satellites",
            "measure canopy greenness across vast rainforest basins,",
            "yet ground botanical surveys",
            "remain irreplaceable",
            "for assessing understorey biodiversity"
        ],
        "zhTranslation": "遥感卫星能测量广阔雨林流域的树冠绿度，然而地面植物学调查对于评估林下生物多样性依然不可替代。",
        "analysisTip": "并列转折连词 yet（然而 = but）把重心推向后半分句：卫星虽快，但地面调查对林下物种评估不可替代（irreplaceable）。",
        "keyVocab": [
            {
                "word": "canopy",
                "zh": "n. 森林树冠层"
            },
            {
                "word": "irreplaceable",
                "zh": "adj. 不可替代的"
            },
            {
                "word": "understorey",
                "zh": "n. 林下植被层"
            }
        ]
    },
    {
        "sentenceId": "S033",
        "order": 33,
        "stageId": "stage_2",
        "wordCount": 21,
        "clauseDepth": 1,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Spanning four thousand kilometres along steep Andean ridges, Inca stone highways relied on braided grass suspension bridges rather than wheeled transport.",
        "segments": [
            {
                "text": "Spanning four thousand kilometres along steep Andean ridges,",
                "grammarRole": "modifier"
            },
            {
                "text": "Inca stone highways",
                "grammarRole": "subject"
            },
            {
                "text": "relied",
                "grammarRole": "verb"
            },
            {
                "text": "on braided grass suspension bridges rather than wheeled transport.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "spanning four thousand kilometres",
            "along steep Andean ridges,",
            "Inca stone highways",
            "relied on braided grass suspension bridges",
            "rather than wheeled transport"
        ],
        "zhTranslation": "印加石砌驿道沿着陡峭的安第斯山脊绵延四千公里，依靠编织草索吊桥而非轮式交通工具连接通行。",
        "analysisTip": "句首 Spanning... 现在分词短语修饰逗号后的主语 Inca stone highways，主干 relied on A rather than B 直接锁定判断考点。",
        "keyVocab": [
            {
                "word": "span",
                "zh": "v. 横跨，绵延"
            },
            {
                "word": "ridge",
                "zh": "n. 山脊"
            },
            {
                "word": "suspension bridge",
                "zh": "n. 悬索吊桥"
            }
        ]
    },
    {
        "sentenceId": "S034",
        "order": 34,
        "stageId": "stage_2",
        "wordCount": 21,
        "clauseDepth": 1,
        "category": "让步转折与条件对比",
        "fullSentence": "Even though artificial lighting extends productive working hours inside modern factories, nocturnal blue-light exposure disrupts human melatonin secretion and circadian rhythms.",
        "segments": [
            {
                "text": "Even though artificial lighting extends productive working hours inside modern factories,",
                "grammarRole": "modifier"
            },
            {
                "text": "nocturnal blue-light exposure",
                "grammarRole": "subject"
            },
            {
                "text": "disrupts",
                "grammarRole": "verb"
            },
            {
                "text": "human melatonin secretion and circadian rhythms.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "even though artificial lighting",
            "extends productive working hours",
            "inside modern factories,",
            "nocturnal blue-light exposure",
            "disrupts human melatonin secretion and circadian rhythms"
        ],
        "zhTranslation": "尽管人造照明延长了现代工厂内的有效工时，但夜间蓝光暴露会扰乱人体褪黑素分泌与昼夜节律。",
        "analysisTip": "Even though 引导让步状语从句退居次位，逗号后主句才是结论重心：Blue-light exposure disrupts melatonin secretion and circadian rhythms。",
        "keyVocab": [
            {
                "word": "exposure",
                "zh": "n. 暴露，接触"
            },
            {
                "word": "secretion",
                "zh": "n. 分泌"
            },
            {
                "word": "circadian",
                "zh": "adj. 昼夜节律的"
            }
        ]
    },
    {
        "sentenceId": "S035",
        "order": 35,
        "stageId": "stage_2",
        "wordCount": 21,
        "clauseDepth": 1,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Having exhausted easily accessible surface coal seams by 1750, British mine proprietors invested heavily in atmospheric steam pumps for deep shafts.",
        "segments": [
            {
                "text": "Having exhausted easily accessible surface coal seams by 1750,",
                "grammarRole": "modifier"
            },
            {
                "text": "British mine proprietors",
                "grammarRole": "subject"
            },
            {
                "text": "invested",
                "grammarRole": "verb"
            },
            {
                "text": "heavily in atmospheric steam pumps",
                "grammarRole": "modifier"
            },
            {
                "text": "for deep shafts.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "having exhausted easily accessible surface coal seams",
            "by 1750,",
            "British mine proprietors",
            "invested heavily in atmospheric steam pumps",
            "for deep shafts"
        ],
        "zhTranslation": "到 1750 年耗尽了易于开采的地表煤层之后，英国煤矿主大力投资用于深层竖井的大气蒸汽抽水泵。",
        "analysisTip": "分词完成式『Having + 过去分词』明确标示『先耗尽浅层煤，后投资抽水机』的先后时间与因果关系！",
        "keyVocab": [
            {
                "word": "exhaust",
                "zh": "v. 耗尽，采空"
            },
            {
                "word": "proprietor",
                "zh": "n. 业主，矿主"
            },
            {
                "word": "shaft",
                "zh": "n. 矿井竖井"
            }
        ]
    },
    {
        "sentenceId": "S036",
        "order": 36,
        "stageId": "stage_2",
        "wordCount": 22,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "The long-held assumption that hunter-gatherer communities lacked permanent ceremonial architecture collapsed completely when archaeologists excavated monumental carved limestone pillars across southeastern Anatolia.",
        "segments": [
            {
                "text": "The long-held assumption",
                "grammarRole": "subject"
            },
            {
                "text": "that hunter-gatherer communities lacked permanent ceremonial architecture",
                "grammarRole": "modifier"
            },
            {
                "text": "collapsed",
                "grammarRole": "verb"
            },
            {
                "text": "completely",
                "grammarRole": "modifier"
            },
            {
                "text": "when archaeologists excavated monumental carved limestone pillars across southeastern Anatolia.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "the long-held assumption",
            "that hunter-gatherer communities",
            "lacked permanent ceremonial architecture",
            "collapsed completely",
            "when archaeologists excavated",
            "monumental carved limestone pillars across southeastern Anatolia"
        ],
        "zhTranslation": "认为狩猎采集部落缺乏永久性礼仪建筑这一长期假定，在考古学家于安纳托利亚东南部发掘出巨型雕刻石灰岩柱时彻底崩塌。",
        "analysisTip": "双从句结构：主语 assumption 后嵌 that 同位语从句，句尾接 when 时间状语从句，夹在腰部的 collapsed 才是主句谓语！",
        "keyVocab": [
            {
                "word": "assumption",
                "zh": "n. 假定，设想"
            },
            {
                "word": "ceremonial",
                "zh": "adj. 礼仪的，宗教仪式的"
            },
            {
                "word": "excavate",
                "zh": "v. 发掘，挖掘"
            }
        ]
    },
    {
        "sentenceId": "S037",
        "order": 37,
        "stageId": "stage_2",
        "wordCount": 22,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "Bilingual infants raised in households where two distinct phonological systems coexist demonstrate heightened executive control long before they utter complete grammatical sentences.",
        "segments": [
            {
                "text": "Bilingual infants",
                "grammarRole": "subject"
            },
            {
                "text": "raised in households where two distinct phonological systems coexist",
                "grammarRole": "modifier"
            },
            {
                "text": "demonstrate",
                "grammarRole": "verb"
            },
            {
                "text": "heightened executive control",
                "grammarRole": "object"
            },
            {
                "text": "long before they utter complete grammatical sentences.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "bilingual infants",
            "raised in households",
            "where two distinct phonological systems coexist",
            "demonstrate heightened executive control",
            "long before they utter complete grammatical sentences"
        ],
        "zhTranslation": "在两种截然不同语音体系并存的家庭中长大的双语婴儿，早在说出完整合乎语法的句子之前就展现出更强的执行控制能力。",
        "analysisTip": "分词短语 raised in households 内套 where 定语从句，句末再带 before 时间从句；剥开两层从句得主干：Infants demonstrate executive control。",
        "keyVocab": [
            {
                "word": "phonological",
                "zh": "adj. 语音体系的"
            },
            {
                "word": "coexist",
                "zh": "v. 共存，并存"
            },
            {
                "word": "utter",
                "zh": "v. 说出，发出声音"
            }
        ]
    },
    {
        "sentenceId": "S038",
        "order": 38,
        "stageId": "stage_2",
        "wordCount": 22,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "Nineteenth-century telegraph cables, the copper cores of which required natural gutta-percha insulation harvested from tropical forests, transformed diplomatic decision-making across distant continents.",
        "segments": [
            {
                "text": "Nineteenth-century telegraph cables,",
                "grammarRole": "subject"
            },
            {
                "text": "the copper cores of which required natural gutta-percha insulation harvested from tropical forests,",
                "grammarRole": "modifier"
            },
            {
                "text": "transformed",
                "grammarRole": "verb"
            },
            {
                "text": "diplomatic decision-making",
                "grammarRole": "object"
            },
            {
                "text": "across distant continents.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "nineteenth-century telegraph cables,",
            "the copper cores of which",
            "required natural gutta-percha insulation",
            "harvested from tropical forests,",
            "transformed diplomatic decision-making across distant continents"
        ],
        "zhTranslation": "十九世纪的电报电缆——其铜芯需要从热带森林采集的天然古塔胶做绝缘层——彻底改变了遥远大陆之间的外交决策方式。",
        "analysisTip": "双逗号间『名词 + of which』非限制性定语从句内再嵌 harvested... 分词；先跳读双逗号即可一眼连通主谓宾！",
        "keyVocab": [
            {
                "word": "insulation",
                "zh": "n. 绝缘材料"
            },
            {
                "word": "harvest",
                "zh": "v. 采集，收割"
            },
            {
                "word": "diplomatic",
                "zh": "adj. 外交的"
            }
        ]
    },
    {
        "sentenceId": "S039",
        "order": 39,
        "stageId": "stage_2",
        "wordCount": 22,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "Seed vaults constructed deep inside Arctic permafrost safeguard wild crop relatives whose genetic diversity could rescue staple harvests from emerging agricultural pathogens.",
        "segments": [
            {
                "text": "Seed vaults",
                "grammarRole": "subject"
            },
            {
                "text": "constructed deep inside Arctic permafrost",
                "grammarRole": "modifier"
            },
            {
                "text": "safeguard",
                "grammarRole": "verb"
            },
            {
                "text": "wild crop relatives",
                "grammarRole": "object"
            },
            {
                "text": "whose genetic diversity could rescue staple harvests from emerging agricultural pathogens.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "seed vaults",
            "constructed deep inside Arctic permafrost",
            "safeguard wild crop relatives",
            "whose genetic diversity",
            "could rescue staple harvests",
            "from emerging agricultural pathogens"
        ],
        "zhTranslation": "建在北极永久冻土层深处的种子库保护着野生作物近缘种，其基因多样性能够挽救主食作物免遭新兴农业病原体侵害。",
        "analysisTip": "主语带 constructed... 分词定语，宾语带 whose 所属关系定语从句；两头削平后主干仅 5 词：Seed vaults safeguard crop relatives。",
        "keyVocab": [
            {
                "word": "permafrost",
                "zh": "n. 永久冻土层"
            },
            {
                "word": "safeguard",
                "zh": "v. 保护，捍卫"
            },
            {
                "word": "pathogen",
                "zh": "n. 病原体"
            }
        ]
    },
    {
        "sentenceId": "S040",
        "order": 40,
        "stageId": "stage_2",
        "wordCount": 22,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "High-altitude observatories situated on arid Chilean plateaus enjoy cloud-free night skies in which infrared telescopes detect faint exoplanets orbiting distant red-dwarf stars.",
        "segments": [
            {
                "text": "High-altitude observatories",
                "grammarRole": "subject"
            },
            {
                "text": "situated on arid Chilean plateaus",
                "grammarRole": "modifier"
            },
            {
                "text": "enjoy",
                "grammarRole": "verb"
            },
            {
                "text": "cloud-free night skies",
                "grammarRole": "object"
            },
            {
                "text": "in which infrared telescopes detect faint exoplanets orbiting distant red-dwarf stars.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "high-altitude observatories",
            "situated on arid Chilean plateaus",
            "enjoy cloud-free night skies",
            "in which infrared telescopes",
            "detect faint exoplanets",
            "orbiting distant red-dwarf stars"
        ],
        "zhTranslation": "坐落于干旱智利高原上的高海拔天文台拥有无云夜空，红外望远镜得以在其中探测到围绕遥远红矮星运行的微弱系外行星。",
        "analysisTip": "situated on... 修饰天文台，in which (= where) 修饰夜空，其内再嵌 orbiting... 分词修饰行星；主干：Observatories enjoy skies。",
        "keyVocab": [
            {
                "word": "observatory",
                "zh": "n. 天文台，观测站"
            },
            {
                "word": "plateau",
                "zh": "n. 高原"
            },
            {
                "word": "faint",
                "zh": "adj. 微弱的，暗淡的"
            }
        ]
    },
    {
        "sentenceId": "S041",
        "order": 41,
        "stageId": "stage_2",
        "wordCount": 22,
        "clauseDepth": 2,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Prompted by catastrophic collapses in North Atlantic cod stocks, maritime nations established satellite-monitored marine exclusion zones that protect vital offshore spawning grounds.",
        "segments": [
            {
                "text": "Prompted by catastrophic collapses in North Atlantic cod stocks,",
                "grammarRole": "modifier"
            },
            {
                "text": "maritime nations",
                "grammarRole": "subject"
            },
            {
                "text": "established",
                "grammarRole": "verb"
            },
            {
                "text": "satellite-monitored marine exclusion zones",
                "grammarRole": "object"
            },
            {
                "text": "that protect vital offshore spawning grounds.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "prompted by catastrophic collapses",
            "in North Atlantic cod stocks,",
            "maritime nations established",
            "satellite-monitored marine exclusion zones",
            "that protect vital offshore spawning grounds"
        ],
        "zhTranslation": "受北大西洋鳕鱼种群灾难性崩溃的触动，各海洋国家建立了由卫星监控的海洋禁渔区，以保护重要的近海产卵场。",
        "analysisTip": "句首 Prompted by... 过去分词表原因，句尾 that 定语从句说明禁渔区作用；主干：Maritime nations established exclusion zones。",
        "keyVocab": [
            {
                "word": "prompt",
                "zh": "v. 促使，触发"
            },
            {
                "word": "exclusion",
                "zh": "n. 禁入，排除"
            },
            {
                "word": "spawning",
                "zh": "n. 产卵"
            }
        ]
    },
    {
        "sentenceId": "S042",
        "order": 42,
        "stageId": "stage_2",
        "wordCount": 23,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "Coral reefs whose symbiotic algae perish during prolonged marine heatwaves rapidly lose the calcium carbonate skeletons on which thousands of coastal species depend.",
        "segments": [
            {
                "text": "Coral reefs",
                "grammarRole": "subject"
            },
            {
                "text": "whose symbiotic algae perish during prolonged marine heatwaves",
                "grammarRole": "modifier"
            },
            {
                "text": "rapidly",
                "grammarRole": "modifier"
            },
            {
                "text": "lose",
                "grammarRole": "verb"
            },
            {
                "text": "the calcium carbonate skeletons",
                "grammarRole": "object"
            },
            {
                "text": "on which thousands of coastal species depend.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "coral reefs",
            "whose symbiotic algae perish",
            "during prolonged marine heatwaves",
            "rapidly lose",
            "the calcium carbonate skeletons",
            "on which thousands of coastal species depend"
        ],
        "zhTranslation": "共生藻类在持久海洋热浪中死亡的珊瑚礁，会迅速失去成千上万种沿海生物赖以生存的碳酸钙骨骼结构。",
        "analysisTip": "前后双定语从句夹击：whose 修饰主语珊瑚礁，on which（depend on skeletons）修饰宾语骨骼，主干：Coral reefs lose skeletons。",
        "keyVocab": [
            {
                "word": "symbiotic",
                "zh": "adj. 共生的"
            },
            {
                "word": "perish",
                "zh": "v. 死亡，消亡"
            },
            {
                "word": "skeleton",
                "zh": "n. 骨骼，骨架"
            }
        ]
    },
    {
        "sentenceId": "S043",
        "order": 43,
        "stageId": "stage_2",
        "wordCount": 23,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "Glaciologists studying deep Antarctic ice cores have identified abrupt atmospheric methane spikes that correspond precisely to ancient monsoon shifts across vast tropical wetlands.",
        "segments": [
            {
                "text": "Glaciologists",
                "grammarRole": "subject"
            },
            {
                "text": "studying deep Antarctic ice cores",
                "grammarRole": "modifier"
            },
            {
                "text": "have identified",
                "grammarRole": "verb"
            },
            {
                "text": "abrupt atmospheric methane spikes",
                "grammarRole": "object"
            },
            {
                "text": "that correspond precisely to ancient monsoon shifts across vast tropical wetlands.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "glaciologists studying deep Antarctic ice cores",
            "have identified",
            "abrupt atmospheric methane spikes",
            "that correspond precisely",
            "to ancient monsoon shifts",
            "across vast tropical wetlands"
        ],
        "zhTranslation": "研究南极深层冰芯的冰川学家识别出了大气甲烷骤增峰值，这些峰值与古代广阔热带湿地的季风变迁精确吻合。",
        "analysisTip": "主语后接 studying... 现在分词定语，宾语 spikes 后接 that 定语从句说明科学关联；主干：Glaciologists have identified methane spikes。",
        "keyVocab": [
            {
                "word": "abrupt",
                "zh": "adj. 突然的，骤然的"
            },
            {
                "word": "correspond",
                "zh": "v. 相吻合，对应"
            },
            {
                "word": "monsoon",
                "zh": "n. 季风"
            }
        ]
    },
    {
        "sentenceId": "S044",
        "order": 44,
        "stageId": "stage_2",
        "wordCount": 23,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "Paleobotanists examining fossilized amber droplets from northern Myanmar recovered microscopic fern spores whose cellular walls preserve delicate reproductive structures after ninety million years.",
        "segments": [
            {
                "text": "Paleobotanists",
                "grammarRole": "subject"
            },
            {
                "text": "examining fossilized amber droplets from northern Myanmar",
                "grammarRole": "modifier"
            },
            {
                "text": "recovered",
                "grammarRole": "verb"
            },
            {
                "text": "microscopic fern spores",
                "grammarRole": "object"
            },
            {
                "text": "whose cellular walls preserve delicate reproductive structures after ninety million years.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "paleobotanists",
            "examining fossilized amber droplets from northern Myanmar",
            "recovered microscopic fern spores",
            "whose cellular walls preserve",
            "delicate reproductive structures",
            "after ninety million years"
        ],
        "zhTranslation": "研究缅甸北部石化琥珀水滴的古植物学家发现了微观蕨类孢子，其细胞壁在九千万年后依然保存着精细繁殖结构。",
        "analysisTip": "examining... 现在分词修饰学者，whose 定语从句修饰孢子；抓准过去式动词 recovered 即得主干：Paleobotanists recovered fern spores。",
        "keyVocab": [
            {
                "word": "fossilized",
                "zh": "adj. 石化的"
            },
            {
                "word": "spore",
                "zh": "n. 孢子"
            },
            {
                "word": "reproductive",
                "zh": "adj. 繁殖的，生殖的"
            }
        ]
    },
    {
        "sentenceId": "S045",
        "order": 45,
        "stageId": "stage_2",
        "wordCount": 23,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "Periods during which solar magnetic activity declines markedly coincide with subtle shifts in stratospheric wind circulation that alter winter rainfall across western Europe.",
        "segments": [
            {
                "text": "Periods",
                "grammarRole": "subject"
            },
            {
                "text": "during which solar magnetic activity declines markedly",
                "grammarRole": "modifier"
            },
            {
                "text": "coincide",
                "grammarRole": "verb"
            },
            {
                "text": "with subtle shifts in stratospheric wind circulation that alter winter rainfall across western Europe.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "periods",
            "during which solar magnetic activity declines markedly",
            "coincide with subtle shifts",
            "in stratospheric wind circulation",
            "that alter winter rainfall across western Europe"
        ],
        "zhTranslation": "太阳磁活动显著减弱的时期，恰好与改变西欧冬季降雨格局的平流层风环流微妙变化相吻合。",
        "analysisTip": "主语仅一词 Periods，紧跟 during which 定语从句（切勿把三单 declines 误当主句谓语），真正主句谓语是复数动词 coincide！",
        "keyVocab": [
            {
                "word": "coincide",
                "zh": "v. 同时发生，相吻合"
            },
            {
                "word": "subtle",
                "zh": "adj. 微妙的"
            },
            {
                "word": "circulation",
                "zh": "n. 环流，循环"
            }
        ]
    },
    {
        "sentenceId": "S046",
        "order": 46,
        "stageId": "stage_2",
        "wordCount": 23,
        "clauseDepth": 2,
        "category": "让步转折与条件对比",
        "fullSentence": "In spite of meticulous conservation efforts inside zoological breeding centres, captive-born predators frequently falter after release because they lack culturally transmitted hunting strategies.",
        "segments": [
            {
                "text": "In spite of meticulous conservation efforts inside zoological breeding centres,",
                "grammarRole": "modifier"
            },
            {
                "text": "captive-born predators",
                "grammarRole": "subject"
            },
            {
                "text": "frequently",
                "grammarRole": "modifier"
            },
            {
                "text": "falter",
                "grammarRole": "verb"
            },
            {
                "text": "after release",
                "grammarRole": "modifier"
            },
            {
                "text": "because they lack culturally transmitted hunting strategies.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "in spite of meticulous conservation efforts",
            "inside zoological breeding centres,",
            "captive-born predators",
            "frequently falter after release",
            "because they lack",
            "culturally transmitted hunting strategies"
        ],
        "zhTranslation": "尽管动物繁育中心付出了细致入微的保护努力，圈养出生的掠食者放归后仍屡屡受挫，因为它们缺乏群体文化传承的捕猎策略。",
        "analysisTip": "In spite of 让步状语 + 主句（Captive-born predators falter）+ because 原因从句，三段式清晰揭示人工繁育放归瓶颈。",
        "keyVocab": [
            {
                "word": "meticulous",
                "zh": "adj. 细致入微的"
            },
            {
                "word": "captive",
                "zh": "adj. 圈养的"
            },
            {
                "word": "falter",
                "zh": "v. 受挫，表现不佳"
            }
        ]
    },
    {
        "sentenceId": "S047",
        "order": 47,
        "stageId": "stage_2",
        "wordCount": 23,
        "clauseDepth": 2,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Operating silently hundreds of metres beneath polar pack ice, autonomous profiling floats transmit real-time ocean salinity measurements whenever they surface between winter storms.",
        "segments": [
            {
                "text": "Operating silently hundreds of metres beneath polar pack ice,",
                "grammarRole": "modifier"
            },
            {
                "text": "autonomous profiling floats",
                "grammarRole": "subject"
            },
            {
                "text": "transmit",
                "grammarRole": "verb"
            },
            {
                "text": "real-time ocean salinity measurements",
                "grammarRole": "object"
            },
            {
                "text": "whenever they surface between winter storms.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "operating silently hundreds of metres",
            "beneath polar pack ice,",
            "autonomous profiling floats",
            "transmit real-time ocean salinity measurements",
            "whenever they surface between winter storms"
        ],
        "zhTranslation": "在极地浮冰下方数百米处静默运行的自主剖面浮标，每当在冬季风暴间隙浮出水面时便传输实时海水盐度数据。",
        "analysisTip": "句首 Operating... 现在分词描绘工作状态，句末 whenever 从句中 surface 活用作动词（浮出水面）；主干：Floats transmit measurements。",
        "keyVocab": [
            {
                "word": "autonomous",
                "zh": "adj. 自主运行的"
            },
            {
                "word": "salinity",
                "zh": "n. 盐度"
            },
            {
                "word": "surface",
                "zh": "v. 浮出水面"
            }
        ]
    },
    {
        "sentenceId": "S048",
        "order": 48,
        "stageId": "stage_2",
        "wordCount": 24,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "Desert beetles native to arid coastal Namibia harvest airborne moisture through microscopic shell bumps on which dense morning fog condenses into drinkable water droplets.",
        "segments": [
            {
                "text": "Desert beetles",
                "grammarRole": "subject"
            },
            {
                "text": "native to arid coastal Namibia",
                "grammarRole": "modifier"
            },
            {
                "text": "harvest",
                "grammarRole": "verb"
            },
            {
                "text": "airborne moisture",
                "grammarRole": "object"
            },
            {
                "text": "through microscopic shell bumps on which dense morning fog condenses into drinkable water droplets.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "desert beetles",
            "native to arid coastal Namibia",
            "harvest airborne moisture",
            "through microscopic shell bumps",
            "on which dense morning fog condenses",
            "into drinkable water droplets"
        ],
        "zhTranslation": "原产于纳米比亚干旱海岸的沙漠甲虫通过甲壳上的微观凸起收集空气水分，浓密晨雾会在这些凸起上凝结成可饮用水滴。",
        "analysisTip": "形容词短语 native to... 后置修饰甲虫，句尾 on which 修饰 bumps（雾在凸起上凝结）；主干：Desert beetles harvest airborne moisture。",
        "keyVocab": [
            {
                "word": "airborne",
                "zh": "adj. 空气传播的，空中的"
            },
            {
                "word": "microscopic",
                "zh": "adj. 微观的，极微小的"
            },
            {
                "word": "condense",
                "zh": "v. 凝结，冷凝"
            }
        ]
    },
    {
        "sentenceId": "S049",
        "order": 49,
        "stageId": "stage_2",
        "wordCount": 25,
        "clauseDepth": 2,
        "category": "让步转折与条件对比",
        "fullSentence": "In contrast to rigid concrete seawalls that deflect wave energy onto neighbouring beaches, restored coastal mangrove belts dissipate destructive storm surges while trapping estuarine sediment.",
        "segments": [
            {
                "text": "In contrast to rigid concrete seawalls that deflect wave energy onto neighbouring beaches,",
                "grammarRole": "modifier"
            },
            {
                "text": "restored coastal mangrove belts",
                "grammarRole": "subject"
            },
            {
                "text": "dissipate",
                "grammarRole": "verb"
            },
            {
                "text": "destructive storm surges",
                "grammarRole": "object"
            },
            {
                "text": "while trapping estuarine sediment.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "in contrast to rigid concrete seawalls",
            "that deflect wave energy onto neighbouring beaches,",
            "restored coastal mangrove belts",
            "dissipate destructive storm surges",
            "while trapping estuarine sediment"
        ],
        "zhTranslation": "与将波浪能量折射到邻近海滩的刚性混凝土海堤不同，修复后的沿海红树林带在截留河口泥沙的同时能消散破坏性风暴潮。",
        "analysisTip": "In contrast to... 介词对比结构内套 that 定语从句，句尾加 while 分词状语；主句核心：Mangrove belts dissipate storm surges。",
        "keyVocab": [
            {
                "word": "deflect",
                "zh": "v. 使偏转，折射"
            },
            {
                "word": "dissipate",
                "zh": "v. 消散，驱散"
            },
            {
                "word": "sediment",
                "zh": "n. 沉积物，泥沙"
            }
        ]
    },
    {
        "sentenceId": "S050",
        "order": 50,
        "stageId": "stage_2",
        "wordCount": 25,
        "clauseDepth": 2,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Left unchecked by natural bark-beetle predators during mild winters, insect outbreaks sweep rapidly across drought-stressed pine forests, turning vast carbon sinks into net emission sources.",
        "segments": [
            {
                "text": "Left unchecked by natural bark-beetle predators during mild winters,",
                "grammarRole": "modifier"
            },
            {
                "text": "insect outbreaks",
                "grammarRole": "subject"
            },
            {
                "text": "sweep",
                "grammarRole": "verb"
            },
            {
                "text": "rapidly across drought-stressed pine forests,",
                "grammarRole": "modifier"
            },
            {
                "text": "turning vast carbon sinks into net emission sources.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "left unchecked by natural bark-beetle predators",
            "during mild winters,",
            "insect outbreaks sweep rapidly",
            "across drought-stressed pine forests,",
            "turning vast carbon sinks into net emission sources"
        ],
        "zhTranslation": "在暖冬失去天敌对树皮甲虫的天然制衡后，虫害迅速席卷受干旱胁迫的松林，将巨大的碳汇转变为净碳排放源。",
        "analysisTip": "句首 Left unchecked... 过去分词表原因，句尾 turning A into B 现在分词表自然结果；主干：Insect outbreaks sweep across forests。",
        "keyVocab": [
            {
                "word": "unchecked",
                "zh": "adj. 未受遏制的"
            },
            {
                "word": "outbreak",
                "zh": "n. （虫害或疫情）爆发"
            },
            {
                "word": "carbon sink",
                "zh": "n. 碳汇"
            }
        ]
    },
    {
        "sentenceId": "S051",
        "order": 51,
        "stageId": "stage_5",
        "wordCount": 25,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "It is imperative for coastal megacities built atop subsiding river deltas to restrict unregulated deep groundwater extraction before irreversible saltwater intrusion contaminates municipal freshwater aquifers.",
        "segments": [
            {
                "text": "It",
                "grammarRole": "subject"
            },
            {
                "text": "is",
                "grammarRole": "verb"
            },
            {
                "text": "imperative",
                "grammarRole": "object"
            },
            {
                "text": "for coastal megacities built atop subsiding river deltas to restrict unregulated deep groundwater extraction before irreversible saltwater intrusion contaminates municipal freshwater aquifers.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "it is imperative",
            "for coastal megacities",
            "built atop subsiding river deltas",
            "to restrict unregulated deep groundwater extraction",
            "before irreversible saltwater intrusion",
            "contaminates municipal freshwater aquifers"
        ],
        "zhTranslation": "对于建在下沉河流三角洲上的沿海特大城市而言，在不可逆的海水倒灌污染市政饮用含水层之前限制无序地下水开采已是当务之急。",
        "analysisTip": "『It is imperative for sb. to do sth. before...』既是阅读政策倡议句常客，更是写作大作文结尾段提出对策的 7.5 分句式！",
        "keyVocab": [
            {
                "word": "imperative",
                "zh": "adj. 迫切必要的"
            },
            {
                "word": "subside",
                "zh": "v. 沉降，下陷"
            },
            {
                "word": "contaminate",
                "zh": "v. 污染"
            }
        ]
    },
    {
        "sentenceId": "S052",
        "order": 52,
        "stageId": "stage_5",
        "wordCount": 25,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Standardized steel shipping containers made it economically feasible for electronics manufacturers dispersed across three continents to coordinate just-in-time assembly schedules with minimal regional warehouse inventory.",
        "segments": [
            {
                "text": "Standardized steel shipping containers",
                "grammarRole": "subject"
            },
            {
                "text": "made",
                "grammarRole": "verb"
            },
            {
                "text": "it",
                "grammarRole": "object"
            },
            {
                "text": "economically feasible for electronics manufacturers dispersed across three continents to coordinate just-in-time assembly schedules with minimal regional warehouse inventory.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "standardized steel shipping containers",
            "made it economically feasible",
            "for electronics manufacturers",
            "dispersed across three continents",
            "to coordinate just-in-time assembly schedules",
            "with minimal regional warehouse inventory"
        ],
        "zhTranslation": "标准化钢制货运集装箱使得分散在三大洲的电子制造商在保持极低区域仓库库存的同时协调准时制组装计划在经济上成为可能。",
        "analysisTip": "高分写作必背形式宾语结构『make + it + adj. + for sb. to do sth.』：用 it 占住宾语位置，把冗长不定式从容后置。",
        "keyVocab": [
            {
                "word": "feasible",
                "zh": "adj. 可行的"
            },
            {
                "word": "dispersed",
                "zh": "adj. 分散的，分布各处的"
            },
            {
                "word": "inventory",
                "zh": "n. 库存，存货"
            }
        ]
    },
    {
        "sentenceId": "S053",
        "order": 53,
        "stageId": "stage_5",
        "wordCount": 26,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Whereas conventional monoculture plantations exhaust topsoil nitrogen within several harvest cycles, agroforestry systems intercropping nitrogen-fixing legumes sustain long-term agricultural soil fertility without costly synthetic chemical fertilizers.",
        "segments": [
            {
                "text": "Whereas conventional monoculture plantations exhaust topsoil nitrogen within several harvest cycles,",
                "grammarRole": "modifier"
            },
            {
                "text": "agroforestry systems",
                "grammarRole": "subject"
            },
            {
                "text": "intercropping nitrogen-fixing legumes",
                "grammarRole": "modifier"
            },
            {
                "text": "sustain",
                "grammarRole": "verb"
            },
            {
                "text": "long-term agricultural soil fertility",
                "grammarRole": "object"
            },
            {
                "text": "without costly synthetic chemical fertilizers.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "whereas conventional monoculture plantations",
            "exhaust topsoil nitrogen within several harvest cycles,",
            "agroforestry systems",
            "intercropping nitrogen-fixing legumes",
            "sustain long-term agricultural soil fertility",
            "without costly synthetic chemical fertilizers"
        ],
        "zhTranslation": "传统单一作物种植园在几个收获周期内便会耗尽表土氮素，而间作固氮豆科作物的农林复合系统无需昂贵合成化肥即可维持长期土壤肥力。",
        "analysisTip": "大作文对比论证高分模板：Whereas 从句指出旧模式弊端，主句结合 intercropping... 分词后置定语突出可持续替代方案优势。",
        "keyVocab": [
            {
                "word": "monoculture",
                "zh": "n. 单一作物种植"
            },
            {
                "word": "fertility",
                "zh": "n. 土壤肥力"
            },
            {
                "word": "synthetic",
                "zh": "adj. 人工合成的"
            }
        ]
    },
    {
        "sentenceId": "S054",
        "order": 54,
        "stageId": "stage_5",
        "wordCount": 26,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Short-term cereal productivity gains achieved through intensive mechanical deep-ploughing tillage must be weighed carefully against irreversible long-term topsoil compaction and accelerated organic carbon loss across drylands.",
        "segments": [
            {
                "text": "Short-term cereal productivity gains",
                "grammarRole": "subject"
            },
            {
                "text": "achieved through intensive mechanical deep-ploughing tillage",
                "grammarRole": "modifier"
            },
            {
                "text": "must be weighed",
                "grammarRole": "verb"
            },
            {
                "text": "carefully",
                "grammarRole": "modifier"
            },
            {
                "text": "against irreversible long-term topsoil compaction and accelerated organic carbon loss across drylands.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "short-term cereal productivity gains",
            "achieved through intensive mechanical deep-ploughing tillage",
            "must be weighed carefully",
            "against irreversible long-term topsoil compaction",
            "and accelerated organic carbon loss across drylands"
        ],
        "zhTranslation": "通过高强度机械深耕所取得的短期谷物增产收益，必须与旱地不可逆转的长期表土板结及有机碳加速流失加以审慎权衡。",
        "analysisTip": "大作文利弊权衡段核心句式『short-term gains achieved through... must be weighed carefully against long-term...』，客观严密。",
        "keyVocab": [
            {
                "word": "tillage",
                "zh": "n. 耕作，犁地"
            },
            {
                "word": "weigh against",
                "zh": "phr. 与……相权衡"
            },
            {
                "word": "compaction",
                "zh": "n. 压实，土壤板结"
            }
        ]
    },
    {
        "sentenceId": "S055",
        "order": 55,
        "stageId": "stage_5",
        "wordCount": 26,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "It is increasingly recognized by geriatric health specialists that supervised resistance exercise preserves skeletal muscle density in older adults far more effectively than passive dietary supplements.",
        "segments": [
            {
                "text": "It",
                "grammarRole": "subject"
            },
            {
                "text": "is increasingly recognized",
                "grammarRole": "verb"
            },
            {
                "text": "by geriatric health specialists",
                "grammarRole": "modifier"
            },
            {
                "text": "that supervised resistance exercise preserves skeletal muscle density in older adults far more effectively than passive dietary supplements.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "it is increasingly recognized",
            "by geriatric health specialists",
            "that supervised resistance exercise",
            "preserves skeletal muscle density in older adults",
            "far more effectively than passive dietary supplements"
        ],
        "zhTranslation": "老年医学专家越来越普遍地认识到，有指导的抗阻训练在维持老年人骨骼肌密度方面远比单纯补充营养剂有效得多。",
        "analysisTip": "客观被动形式主语『It is increasingly recognized that...』避免主观武断的 I think，后接 far more effectively than 强对比。",
        "keyVocab": [
            {
                "word": "geriatric",
                "zh": "adj. 老年医学的"
            },
            {
                "word": "skeletal",
                "zh": "adj. 骨骼的"
            },
            {
                "word": "supplement",
                "zh": "n. 补充剂，增补物"
            }
        ]
    },
    {
        "sentenceId": "S056",
        "order": 56,
        "stageId": "stage_5",
        "wordCount": 26,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Precision drip irrigation dramatically reduces agricultural water wastage per hectare; nevertheless, overall basin water consumption frequently rises when commercial farms expand onto previously uncultivated desert margins.",
        "segments": [
            {
                "text": "Precision drip irrigation",
                "grammarRole": "subject"
            },
            {
                "text": "dramatically",
                "grammarRole": "modifier"
            },
            {
                "text": "reduces",
                "grammarRole": "verb"
            },
            {
                "text": "agricultural water wastage per hectare;",
                "grammarRole": "object"
            },
            {
                "text": "nevertheless,",
                "grammarRole": "connector"
            },
            {
                "text": "overall basin water consumption frequently rises when commercial farms expand onto previously uncultivated desert margins.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "precision drip irrigation",
            "dramatically reduces agricultural water wastage per hectare;",
            "nevertheless, overall basin water consumption",
            "frequently rises",
            "when commercial farms expand",
            "onto previously uncultivated desert margins"
        ],
        "zhTranslation": "精准滴灌大幅减少了每公顷农业用水浪费；然而，当商业农场将种植面积扩大到原先未开垦的沙漠边缘时，全流域总耗水量往往反而上升。",
        "analysisTip": "『分号 + nevertheless,』引导高阶学术转折，揭示技术政策常见的反弹效应（单位耗水降 vs 总体规模涨），Task 2 反驳段利器！",
        "keyVocab": [
            {
                "word": "wastage",
                "zh": "n. 浪费，损耗"
            },
            {
                "word": "hectare",
                "zh": "n. 公顷"
            },
            {
                "word": "uncultivated",
                "zh": "adj. 未开垦耕种的"
            }
        ]
    },
    {
        "sentenceId": "S057",
        "order": 57,
        "stageId": "stage_5",
        "wordCount": 26,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Dramatic declines in urban house-sparrow populations across western Europe over four decades cannot be attributed to a single agricultural pesticide or modern roof-insulation trend in isolation.",
        "segments": [
            {
                "text": "Dramatic declines",
                "grammarRole": "subject"
            },
            {
                "text": "in urban house-sparrow populations across western Europe over four decades",
                "grammarRole": "modifier"
            },
            {
                "text": "cannot be attributed",
                "grammarRole": "verb"
            },
            {
                "text": "to a single agricultural pesticide",
                "grammarRole": "modifier"
            },
            {
                "text": "or modern roof-insulation trend",
                "grammarRole": "modifier"
            },
            {
                "text": "in isolation.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "dramatic declines in urban house-sparrow populations",
            "across western Europe over four decades",
            "cannot be attributed",
            "to a single agricultural pesticide",
            "or modern roof-insulation trend in isolation"
        ],
        "zhTranslation": "西欧城市家麻雀种群数量在四十年间的急剧下降，不能孤立地归因于某一种单一农用杀虫剂或现代屋顶保温改造趋势。",
        "analysisTip": "学术归因论证经典句：cannot be attributed to A or B in isolation（不能孤立地归因于单一因素），拒绝片面结论，体现思辨深度。",
        "keyVocab": [
            {
                "word": "attribute to",
                "zh": "phr. 把……归因于"
            },
            {
                "word": "pesticide",
                "zh": "n. 杀虫剂，农药"
            },
            {
                "word": "in isolation",
                "zh": "phr. 孤立地，单独地"
            }
        ]
    },
    {
        "sentenceId": "S058",
        "order": 58,
        "stageId": "stage_5",
        "wordCount": 27,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "As long as municipal procurement rules evaluate construction tenders solely by upfront capital expenditure, commercial building contractors will have scant financial incentive to adopt low-carbon timber materials.",
        "segments": [
            {
                "text": "As long as municipal procurement rules evaluate construction tenders solely by upfront capital expenditure,",
                "grammarRole": "modifier"
            },
            {
                "text": "commercial building contractors",
                "grammarRole": "subject"
            },
            {
                "text": "will have",
                "grammarRole": "verb"
            },
            {
                "text": "scant financial incentive",
                "grammarRole": "object"
            },
            {
                "text": "to adopt low-carbon timber materials.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "as long as municipal procurement rules",
            "evaluate construction tenders",
            "solely by upfront capital expenditure,",
            "commercial building contractors",
            "will have scant financial incentive",
            "to adopt low-carbon timber materials"
        ],
        "zhTranslation": "只要市政采购规则仅仅依据前期资本支出来评估建筑招标，商业建筑承包商就几乎没有经济动力去采用低碳木材原料。",
        "analysisTip": "写作 Task 2 剖析制度根源金句：As long as 锁定政策漏洞，注意隐蔽半否定词 scant（极少/几乎没有 = hardly any）！",
        "keyVocab": [
            {
                "word": "procurement",
                "zh": "n. 政府或机构采购"
            },
            {
                "word": "upfront",
                "zh": "adj. 前期的，预付的"
            },
            {
                "word": "scant",
                "zh": "adj. 极少的，不足的"
            }
        ]
    },
    {
        "sentenceId": "S059",
        "order": 59,
        "stageId": "stage_5",
        "wordCount": 27,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Notwithstanding substantial reductions in solar panel manufacturing costs over the past decade, utility-scale battery storage remains financially unviable unless electricity markets reward rapid peak-hour grid frequency stabilization.",
        "segments": [
            {
                "text": "Notwithstanding substantial reductions in solar panel manufacturing costs over the past decade,",
                "grammarRole": "modifier"
            },
            {
                "text": "utility-scale battery storage",
                "grammarRole": "subject"
            },
            {
                "text": "remains",
                "grammarRole": "verb"
            },
            {
                "text": "financially unviable",
                "grammarRole": "object"
            },
            {
                "text": "unless electricity markets reward rapid peak-hour grid frequency stabilization.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "notwithstanding substantial reductions",
            "in solar panel manufacturing costs over the past decade,",
            "utility-scale battery storage",
            "remains financially unviable",
            "unless electricity markets reward",
            "rapid peak-hour grid frequency stabilization"
        ],
        "zhTranslation": "尽管过去十年太阳能电池板制造成本大幅下降，但除非电力市场对用电高峰期的快速电网频率稳定服务给予回报，否则大型电池储能在财务上仍不可行。",
        "analysisTip": "正式介词 Notwithstanding (= Despite) 置于句首彰显 C1 学术书面语格调，主干系表结构简明扼要：Battery storage remains financially unviable。",
        "keyVocab": [
            {
                "word": "notwithstanding",
                "zh": "prep. 尽管，虽然"
            },
            {
                "word": "unviable",
                "zh": "adj. 不可行的，难以维持的"
            },
            {
                "word": "stabilization",
                "zh": "n. 稳定化"
            }
        ]
    },
    {
        "sentenceId": "S060",
        "order": 60,
        "stageId": "stage_5",
        "wordCount": 27,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Unless clinical trials recruit volunteers across diverse age and genetic backgrounds, subtle adverse drug reactions affecting vulnerable demographic subgroups may remain undetected until nationwide commercial prescription begins.",
        "segments": [
            {
                "text": "Unless clinical trials recruit volunteers across diverse age and genetic backgrounds,",
                "grammarRole": "modifier"
            },
            {
                "text": "subtle adverse drug reactions",
                "grammarRole": "subject"
            },
            {
                "text": "affecting vulnerable demographic subgroups",
                "grammarRole": "modifier"
            },
            {
                "text": "may remain",
                "grammarRole": "verb"
            },
            {
                "text": "undetected",
                "grammarRole": "object"
            },
            {
                "text": "until nationwide commercial prescription begins.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "unless clinical trials recruit volunteers",
            "across diverse age and genetic backgrounds,",
            "subtle adverse drug reactions",
            "affecting vulnerable demographic subgroups",
            "may remain undetected",
            "until nationwide commercial prescription begins"
        ],
        "zhTranslation": "除非临床试验招募不同年龄与遗传背景的志愿者，否则影响脆弱人群亚组的细微药物不良反应可能在全国商业处方应用开始前一直未被察觉。",
        "analysisTip": "Unless 反面假设论证后果，主语后接 affecting... 分词限定范围，句尾再接 until 时间下限；主干：Adverse reactions may remain undetected。",
        "keyVocab": [
            {
                "word": "adverse",
                "zh": "adj. 不良的，有害的"
            },
            {
                "word": "demographic",
                "zh": "adj. 人口统计群体的"
            },
            {
                "word": "prescription",
                "zh": "n. 处方药应用"
            }
        ]
    },
    {
        "sentenceId": "S061",
        "order": 61,
        "stageId": "stage_5",
        "wordCount": 27,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Disused Victorian brick railway viaducts cutting across post-industrial inner cities are increasingly being repurposed into elevated linear pedestrian parks planted with drought-tolerant native wildflowers and shade trees.",
        "segments": [
            {
                "text": "Disused Victorian brick railway viaducts",
                "grammarRole": "subject"
            },
            {
                "text": "cutting across post-industrial inner cities",
                "grammarRole": "modifier"
            },
            {
                "text": "are increasingly being repurposed",
                "grammarRole": "verb"
            },
            {
                "text": "into elevated linear pedestrian parks",
                "grammarRole": "modifier"
            },
            {
                "text": "planted with drought-tolerant native wildflowers and shade trees.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "disused Victorian brick railway viaducts",
            "cutting across post-industrial inner cities",
            "are increasingly being repurposed",
            "into elevated linear pedestrian parks",
            "planted with drought-tolerant native wildflowers and shade trees"
        ],
        "zhTranslation": "横跨后工业时代内城区的废弃维多利亚砖石铁路高架桥，正越来越多地被改造成种植着耐旱本土野花与遮阴乔木的空中线性步行公园。",
        "analysisTip": "城市规划话题高分进行时被动句：cutting across... 修饰高架桥，are increasingly being repurposed into... 精准描绘城市更新趋势。",
        "keyVocab": [
            {
                "word": "disused",
                "zh": "adj. 废弃不用的"
            },
            {
                "word": "repurpose",
                "zh": "v. 改造用途，重新利用"
            },
            {
                "word": "elevated",
                "zh": "adj. 高架的，抬升的"
            }
        ]
    },
    {
        "sentenceId": "S062",
        "order": 62,
        "stageId": "stage_5",
        "wordCount": 27,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "It was long assumed by orthodox nineteenth-century economists that household consumers evaluate every marketplace transaction through strictly rational cost-benefit calculations wholly unaffected by impulsive social status comparisons.",
        "segments": [
            {
                "text": "It",
                "grammarRole": "subject"
            },
            {
                "text": "was long assumed",
                "grammarRole": "verb"
            },
            {
                "text": "by orthodox nineteenth-century economists",
                "grammarRole": "modifier"
            },
            {
                "text": "that household consumers evaluate every marketplace transaction through strictly rational cost-benefit calculations wholly unaffected by impulsive social status comparisons.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "it was long assumed",
            "by orthodox nineteenth-century economists",
            "that household consumers",
            "evaluate every marketplace transaction",
            "through strictly rational cost-benefit calculations",
            "wholly unaffected by impulsive social status comparisons"
        ],
        "zhTranslation": "十九世纪正统经济学家长期假定，家庭消费者在评估每一笔市场交易时都遵循严格理性的成本效益计算，完全不受冲动型社会地位攀比的影响。",
        "analysisTip": "阅读与写作经典『靶子立论句』：It was long assumed that... 树起传统旧观念，下文必然笔锋一转引出新证据加以修正或推翻！",
        "keyVocab": [
            {
                "word": "orthodox",
                "zh": "adj. 正统的，传统的"
            },
            {
                "word": "transaction",
                "zh": "n. 交易，买卖"
            },
            {
                "word": "rational",
                "zh": "adj. 理性的"
            }
        ]
    },
    {
        "sentenceId": "S063",
        "order": 63,
        "stageId": "stage_5",
        "wordCount": 28,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Countless vernacular dialects spoken across isolated mountain communities are projected to vanish within two generations unless regional bilingual school programmes and digital audio archives receive sustained public funding.",
        "segments": [
            {
                "text": "Countless vernacular dialects",
                "grammarRole": "subject"
            },
            {
                "text": "spoken across isolated mountain communities",
                "grammarRole": "modifier"
            },
            {
                "text": "are projected to vanish",
                "grammarRole": "verb"
            },
            {
                "text": "within two generations",
                "grammarRole": "modifier"
            },
            {
                "text": "unless regional bilingual school programmes and digital audio archives receive sustained public funding.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "countless vernacular dialects",
            "spoken across isolated mountain communities",
            "are projected to vanish within two generations",
            "unless regional bilingual school programmes",
            "and digital audio archives",
            "receive sustained public funding"
        ],
        "zhTranslation": "除非区域双语学校项目与数字语音档案获得持续公共资金支持，否则偏远山区社区使用的无数本土方言预计将在两代人之内消亡。",
        "analysisTip": "文化保护类大作文经典预测句：『主语 + are projected to vanish + unless...』，spoken across... 为过去分词定语修饰方言。",
        "keyVocab": [
            {
                "word": "vernacular",
                "zh": "adj. 本土方言的"
            },
            {
                "word": "project",
                "zh": "v. 预测，预计"
            },
            {
                "word": "sustained",
                "zh": "adj. 持续稳定的"
            }
        ]
    },
    {
        "sentenceId": "S064",
        "order": 64,
        "stageId": "stage_5",
        "wordCount": 28,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "While early industrialists dismissed coastal marshes merely as unproductive wastelands awaiting agricultural drainage, contemporary urban hydrologists value these natural wetland sponges as indispensable buffers against extreme river flooding.",
        "segments": [
            {
                "text": "While early industrialists dismissed coastal marshes merely as unproductive wastelands awaiting agricultural drainage,",
                "grammarRole": "modifier"
            },
            {
                "text": "contemporary urban hydrologists",
                "grammarRole": "subject"
            },
            {
                "text": "value",
                "grammarRole": "verb"
            },
            {
                "text": "these natural wetland sponges",
                "grammarRole": "object"
            },
            {
                "text": "as indispensable buffers against extreme river flooding.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "while early industrialists dismissed coastal marshes",
            "merely as unproductive wastelands awaiting agricultural drainage,",
            "contemporary urban hydrologists",
            "value these natural wetland sponges",
            "as indispensable buffers against extreme river flooding"
        ],
        "zhTranslation": "早期实业家仅将沿海沼泽视作等待排干垦殖的无产荒地，而当代城市水文学家则将这些天然湿地海绵体珍视为抵御极端洪水的不可或缺屏障。",
        "analysisTip": "句首 While 构建『过去短视认知 vs 当代科学共识』纵深对比，dismiss A as... 与 value A as... 形成工整修辞呼应。",
        "keyVocab": [
            {
                "word": "dismiss",
                "zh": "v. 轻视，对……不屑一顾"
            },
            {
                "word": "indispensable",
                "zh": "adj. 不可或缺的"
            },
            {
                "word": "buffer",
                "zh": "n. 缓冲屏障"
            }
        ]
    },
    {
        "sentenceId": "S065",
        "order": 65,
        "stageId": "stage_5",
        "wordCount": 28,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Nearly forty per cent of edible horticultural produce harvested on rural smallholder farms is estimated to spoil before reaching urban retail markets owing to inadequate refrigerated cold-chain logistics.",
        "segments": [
            {
                "text": "Nearly forty per cent of edible horticultural produce",
                "grammarRole": "subject"
            },
            {
                "text": "harvested on rural smallholder farms",
                "grammarRole": "modifier"
            },
            {
                "text": "is estimated to spoil",
                "grammarRole": "verb"
            },
            {
                "text": "before reaching urban retail markets",
                "grammarRole": "modifier"
            },
            {
                "text": "owing to inadequate refrigerated cold-chain logistics.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "nearly forty per cent of edible horticultural produce",
            "harvested on rural smallholder farms",
            "is estimated to spoil",
            "before reaching urban retail markets",
            "owing to inadequate refrigerated cold-chain logistics"
        ],
        "zhTranslation": "据估计，农村小农户农场收获的可食用园艺农产品中，有近四成因冷藏冷链物流不足而在运抵城市零售市场之前腐烂损耗。",
        "analysisTip": "小作文与报告类大作文引用估算数据标准模板：『比例主语 + 分词定语 + is estimated to do + owing to 原因短语』。",
        "keyVocab": [
            {
                "word": "edible",
                "zh": "adj. 可食用的"
            },
            {
                "word": "horticultural",
                "zh": "adj. 园艺农产品的"
            },
            {
                "word": "inadequate",
                "zh": "adj. 不足的，落后的"
            }
        ]
    },
    {
        "sentenceId": "S066",
        "order": 66,
        "stageId": "stage_5",
        "wordCount": 28,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Even if global industrial carbon emissions plateau within the coming decade, immense thermal inertia accumulated across deep ocean layers will continue driving gradual sea-level expansion for several centuries.",
        "segments": [
            {
                "text": "Even if global industrial carbon emissions plateau within the coming decade,",
                "grammarRole": "modifier"
            },
            {
                "text": "immense thermal inertia",
                "grammarRole": "subject"
            },
            {
                "text": "accumulated across deep ocean layers",
                "grammarRole": "modifier"
            },
            {
                "text": "will continue driving",
                "grammarRole": "verb"
            },
            {
                "text": "gradual sea-level expansion",
                "grammarRole": "object"
            },
            {
                "text": "for several centuries.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "even if global industrial carbon emissions",
            "plateau within the coming decade,",
            "immense thermal inertia",
            "accumulated across deep ocean layers",
            "will continue driving gradual sea-level expansion",
            "for several centuries"
        ],
        "zhTranslation": "即便全球工业碳排放在未来十年内趋于平稳，深海层中蓄积的巨大热惯性仍将在数个世纪内持续推动海平面缓慢扩张上升。",
        "analysisTip": "Even if 极端退步让步（即便达成减排目标）进一步强化滞后效应的严峻性；注意 plateau 此处作不及物动词（趋于平缓）。",
        "keyVocab": [
            {
                "word": "plateau",
                "zh": "v. 趋于平稳"
            },
            {
                "word": "thermal",
                "zh": "adj. 热量的"
            },
            {
                "word": "inertia",
                "zh": "n. 惯性，滞后惰性"
            }
        ]
    },
    {
        "sentenceId": "S067",
        "order": 67,
        "stageId": "stage_5",
        "wordCount": 28,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Behavioural economists investigate subtle cognitive framing effects whereby identical financial or medical risks elicit starkly different public choices depending on whether policy messages emphasize potential losses or gains.",
        "segments": [
            {
                "text": "Behavioural economists",
                "grammarRole": "subject"
            },
            {
                "text": "investigate",
                "grammarRole": "verb"
            },
            {
                "text": "subtle cognitive framing effects",
                "grammarRole": "object"
            },
            {
                "text": "whereby identical financial or medical risks elicit starkly different public choices depending on whether policy messages emphasize potential losses or gains.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "behavioural economists",
            "investigate subtle cognitive framing effects",
            "whereby identical financial or medical risks",
            "elicit starkly different public choices",
            "depending on whether policy messages",
            "emphasize potential losses or gains"
        ],
        "zhTranslation": "行为经济学家研究微妙的认知框架效应——借此机制，完全相同的财务或医疗风险会因政策宣传强调潜在损失还是收益而引发截然不同的公众选择。",
        "analysisTip": "whereby (= by which) 引导定语从句精密阐释机制，句尾再套 depending on whether... 分词+宾语从句，主干仅前 6 词！",
        "keyVocab": [
            {
                "word": "whereby",
                "zh": "adv. 凭此机制，借此"
            },
            {
                "word": "identical",
                "zh": "adj. 完全相同的"
            },
            {
                "word": "elicit",
                "zh": "v. 引发，诱发"
            }
        ]
    },
    {
        "sentenceId": "S068",
        "order": 68,
        "stageId": "stage_5",
        "wordCount": 28,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "While alphabetic scripts represent individual spoken consonants and vowels economically, logographic writing systems enable communities speaking mutually unintelligible regional dialects to share unified administrative literature across vast territories.",
        "segments": [
            {
                "text": "While alphabetic scripts represent individual spoken consonants and vowels economically,",
                "grammarRole": "modifier"
            },
            {
                "text": "logographic writing systems",
                "grammarRole": "subject"
            },
            {
                "text": "enable",
                "grammarRole": "verb"
            },
            {
                "text": "communities speaking mutually unintelligible regional dialects",
                "grammarRole": "object"
            },
            {
                "text": "to share unified administrative literature across vast territories.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "while alphabetic scripts",
            "represent individual spoken consonants and vowels economically,",
            "logographic writing systems",
            "enable communities",
            "speaking mutually unintelligible regional dialects",
            "to share unified administrative literature across vast territories"
        ],
        "zhTranslation": "表音文字能经济高效地记录单个口语辅音与元音，而表意文字系统则使操着彼此无法互通方言的群体能够在辽阔疆域内共享统一的行政与文学典籍。",
        "analysisTip": "语言与文化类双边讨论典范句：While 承认表音文字优势，主句结合 speaking... 分词修饰 communities 论证表意文字的跨方言凝聚力。",
        "keyVocab": [
            {
                "word": "consonant",
                "zh": "n. 辅音"
            },
            {
                "word": "unintelligible",
                "zh": "adj. 无法听懂的"
            },
            {
                "word": "unified",
                "zh": "adj. 统一的"
            }
        ]
    },
    {
        "sentenceId": "S069",
        "order": 69,
        "stageId": "stage_5",
        "wordCount": 28,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Rather than suppressing all woodland fires indiscriminately, indigenous land stewards historically ignited patchy low-intensity winter burns so that dry leaf litter could never accumulate into catastrophic canopy infernos.",
        "segments": [
            {
                "text": "Rather than suppressing all woodland fires indiscriminately,",
                "grammarRole": "modifier"
            },
            {
                "text": "indigenous land stewards",
                "grammarRole": "subject"
            },
            {
                "text": "historically",
                "grammarRole": "modifier"
            },
            {
                "text": "ignited",
                "grammarRole": "verb"
            },
            {
                "text": "patchy low-intensity winter burns",
                "grammarRole": "object"
            },
            {
                "text": "so that dry leaf litter could never accumulate into catastrophic canopy infernos.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "rather than suppressing all woodland fires indiscriminately,",
            "indigenous land stewards",
            "historically ignited patchy low-intensity winter burns",
            "so that dry leaf litter",
            "could never accumulate",
            "into catastrophic canopy infernos"
        ],
        "zhTranslation": "原住民土地守护者历史上并非不加区分地扑灭一切林火，而是有计划地点燃低强度冬季斑块火烧，使干燥枯枝落叶永远无法堆积成毁灭性树冠大火。",
        "analysisTip": "『Rather than doing A, 主句 did B so that...』集对比排除、具体举措与目的闭环于一身，阅读与写作双料核心句型。",
        "keyVocab": [
            {
                "word": "indiscriminately",
                "zh": "adv. 不加区分地，盲目地"
            },
            {
                "word": "indigenous",
                "zh": "adj. 原住民的，本土的"
            },
            {
                "word": "accumulate",
                "zh": "v. 堆积，蓄积"
            }
        ]
    },
    {
        "sentenceId": "S070",
        "order": 70,
        "stageId": "stage_5",
        "wordCount": 29,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "Wild vanilla orchids native to humid Mesoamerican cloud forests must be pollinated manually with wooden needles on overseas plantations because their specialized stingless-bee partners survive exclusively within native habitats.",
        "segments": [
            {
                "text": "Wild vanilla orchids",
                "grammarRole": "subject"
            },
            {
                "text": "native to humid Mesoamerican cloud forests",
                "grammarRole": "modifier"
            },
            {
                "text": "must be pollinated",
                "grammarRole": "verb"
            },
            {
                "text": "manually with wooden needles on overseas plantations",
                "grammarRole": "modifier"
            },
            {
                "text": "because their specialized stingless-bee partners survive exclusively within native habitats.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "wild vanilla orchids",
            "native to humid Mesoamerican cloud forests",
            "must be pollinated manually with wooden needles",
            "on overseas plantations",
            "because their specialized stingless-bee partners",
            "survive exclusively within native habitats"
        ],
        "zhTranslation": "原产于湿润中美洲云雾林的野生香草兰，在海外种植园里必须用木针人工授粉，因为其专性无刺蜂传粉伙伴仅存于原生栖息地内。",
        "analysisTip": "形容词短语 native to... 后置修饰主语兰花，情态被动谓语 must be pollinated 交代人工措施，句尾 because 从句点明生态专一性根源。",
        "keyVocab": [
            {
                "word": "pollinate",
                "zh": "v. 给……授粉"
            },
            {
                "word": "manually",
                "zh": "adv. 手工地，人工地"
            },
            {
                "word": "exclusively",
                "zh": "adv. 唯一地，排他地"
            }
        ]
    },
    {
        "sentenceId": "S071",
        "order": 71,
        "stageId": "stage_3",
        "wordCount": 29,
        "clauseDepth": 2,
        "category": "定语从句与同位语",
        "fullSentence": "Acoustic marine ecologists actively monitor narrow coastal whale migration corridors where continuous low-frequency container-ship propeller noise masks the long-distance mating calls required for endangered baleen whale population recovery today.",
        "segments": [
            {
                "text": "Acoustic marine ecologists",
                "grammarRole": "subject"
            },
            {
                "text": "actively",
                "grammarRole": "modifier"
            },
            {
                "text": "monitor",
                "grammarRole": "verb"
            },
            {
                "text": "narrow coastal whale migration corridors",
                "grammarRole": "object"
            },
            {
                "text": "where continuous low-frequency container-ship propeller noise masks the long-distance mating calls required for endangered baleen whale population recovery today.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "acoustic marine ecologists",
            "actively monitor narrow coastal whale migration corridors",
            "where continuous low-frequency container-ship propeller noise",
            "masks the long-distance mating calls",
            "required for endangered baleen whale population recovery today"
        ],
        "zhTranslation": "海洋声学生态学家积极监测狭窄的近海鲸类迁徙走廊，在这些区域，集装箱船螺旋桨持续的低频噪音掩盖了濒危须鲸种群恢复所需的远距离求偶鸣叫。",
        "analysisTip": "前 9 词已交代完整主干 Ecologists monitor whale corridors，后面长达 20 词的 where 定语从句内再嵌 required for... 过去分词修饰 calls。",
        "keyVocab": [
            {
                "word": "acoustic",
                "zh": "adj. 声学的，听觉的"
            },
            {
                "word": "corridor",
                "zh": "n. 生态走廊，通道"
            },
            {
                "word": "mask",
                "zh": "v. 掩盖（声音或气味）"
            }
        ]
    },
    {
        "sentenceId": "S072",
        "order": 72,
        "stageId": "stage_3",
        "wordCount": 30,
        "clauseDepth": 2,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Equipped with upward-facing bioluminescent belly organs matching faint downwelling ocean moonlight, mesopelagic hatchetfish effectively erase their dark body silhouettes against bright surface waters when hungry deep-sea predators stalk silently underneath.",
        "segments": [
            {
                "text": "Equipped with upward-facing bioluminescent belly organs matching faint downwelling ocean moonlight,",
                "grammarRole": "modifier"
            },
            {
                "text": "mesopelagic hatchetfish",
                "grammarRole": "subject"
            },
            {
                "text": "effectively",
                "grammarRole": "modifier"
            },
            {
                "text": "erase",
                "grammarRole": "verb"
            },
            {
                "text": "their dark body silhouettes",
                "grammarRole": "object"
            },
            {
                "text": "against bright surface waters",
                "grammarRole": "modifier"
            },
            {
                "text": "when hungry deep-sea predators stalk silently underneath.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "equipped with upward-facing bioluminescent belly organs",
            "matching faint downwelling ocean moonlight,",
            "mesopelagic hatchetfish",
            "effectively erase their dark body silhouettes",
            "against bright surface waters",
            "when hungry deep-sea predators stalk silently underneath"
        ],
        "zhTranslation": "中层带斧头鱼长有与微弱下行海洋月光相匹配的朝上生物发光腹部器官，当饥饿的深海掠食者在下方静默潜伏追猎时，能有效抹去自身映在明亮表层水体下的暗色剪影。",
        "analysisTip": "句首 Equipped with... 内嵌 matching... 分词定语，句尾接 when 时间从句；生词 hatchetfish 认出词根 fish 即可稳抓主干：Hatchetfish erase silhouettes。",
        "keyVocab": [
            {
                "word": "bioluminescent",
                "zh": "adj. 生物发光的"
            },
            {
                "word": "silhouette",
                "zh": "n. 剪影，轮廓"
            },
            {
                "word": "stalk",
                "zh": "v. 潜近追踪（猎物）"
            }
        ]
    },
    {
        "sentenceId": "S073",
        "order": 73,
        "stageId": "stage_3",
        "wordCount": 30,
        "clauseDepth": 2,
        "category": "非谓语分词浓缩结构",
        "fullSentence": "Analysing microscopic plant phytoliths trapped inside calcified dental plaque on fossil Neanderthal molars, paleoanthropologists demonstrated conclusively that Ice Age European hominins regularly boiled starchy wild tubers alongside roasted big-game venison.",
        "segments": [
            {
                "text": "Analysing microscopic plant phytoliths trapped inside calcified dental plaque on fossil Neanderthal molars,",
                "grammarRole": "modifier"
            },
            {
                "text": "paleoanthropologists",
                "grammarRole": "subject"
            },
            {
                "text": "demonstrated",
                "grammarRole": "verb"
            },
            {
                "text": "conclusively",
                "grammarRole": "modifier"
            },
            {
                "text": "that Ice Age European hominins regularly boiled starchy wild tubers alongside roasted big-game venison.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "analysing microscopic plant phytoliths",
            "trapped inside calcified dental plaque on fossil Neanderthal molars,",
            "paleoanthropologists demonstrated conclusively",
            "that Ice Age European hominins",
            "regularly boiled starchy wild tubers",
            "alongside roasted big-game venison"
        ],
        "zhTranslation": "通过分析封存在尼安德特人臼齿化石钙化牙菌斑中的微观植物植硅体，古人类学家确凿证实冰河时代的欧洲古人类除烤制大型猎物鹿肉外还经常煮食富含淀粉的野生块茎。",
        "analysisTip": "句首 13 词分词状语（Analysing... 内套 trapped...）交代实验手段，逗号后主句 Paleoanthropologists demonstrated that... 引出推翻旧认知的考古结论。",
        "keyVocab": [
            {
                "word": "calcified",
                "zh": "adj. 钙化的"
            },
            {
                "word": "conclusively",
                "zh": "adv. 确凿地，决定性地"
            },
            {
                "word": "tuber",
                "zh": "n. 块茎植物"
            }
        ]
    },
    {
        "sentenceId": "S074",
        "order": 74,
        "stageId": "stage_3",
        "wordCount": 30,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "It remains fiercely debated among evolutionary anthropologists and cognitive archaeologists whether upper Palaeolithic symbolic cave painting emerged abruptly through neural mutation or accumulated gradually across geographically dispersed African hunter-gatherer bands.",
        "segments": [
            {
                "text": "It",
                "grammarRole": "subject"
            },
            {
                "text": "remains fiercely debated",
                "grammarRole": "verb"
            },
            {
                "text": "among evolutionary anthropologists and cognitive archaeologists",
                "grammarRole": "modifier"
            },
            {
                "text": "whether upper Palaeolithic symbolic cave painting emerged abruptly through neural mutation or accumulated gradually across geographically dispersed African hunter-gatherer bands.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "it remains fiercely debated",
            "among evolutionary anthropologists and cognitive archaeologists",
            "whether upper Palaeolithic symbolic cave painting",
            "emerged abruptly through neural mutation",
            "or accumulated gradually",
            "across geographically dispersed African hunter-gatherer bands"
        ],
        "zhTranslation": "进化人类学家与认知考古学家之间仍在激烈争论：旧石器时代晚期的象征性洞穴壁画究竟是通过神经突变骤然涌现的，还是在地理分散的非洲狩猎采集部落间逐步积累演进的。",
        "analysisTip": "形式主语 It 搭配 remains fiercely debated 标志『学界尚无定论』（阅读常设 NOT GIVEN 陷阱），真正主语是 whether A or B 双分支从句。",
        "keyVocab": [
            {
                "word": "symbolic",
                "zh": "adj. 象征符号的"
            },
            {
                "word": "mutation",
                "zh": "n. 突变，变异"
            },
            {
                "word": "dispersed",
                "zh": "adj. 散布各处的"
            }
        ]
    },
    {
        "sentenceId": "S075",
        "order": 75,
        "stageId": "stage_3",
        "wordCount": 30,
        "clauseDepth": 2,
        "category": "被动语态与学术论证",
        "fullSentence": "It has been conclusively demonstrated through multi-year randomized clinical trials that supervised dietary introduction of trace peanut proteins during infancy substantially lowers lifelong severe allergy incidence among genetically high-risk children.",
        "segments": [
            {
                "text": "It",
                "grammarRole": "subject"
            },
            {
                "text": "has been conclusively demonstrated",
                "grammarRole": "verb"
            },
            {
                "text": "through multi-year randomized clinical trials",
                "grammarRole": "modifier"
            },
            {
                "text": "that supervised dietary introduction of trace peanut proteins during infancy substantially lowers lifelong severe allergy incidence among genetically high-risk children.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "it has been conclusively demonstrated",
            "through multi-year randomized clinical trials",
            "that supervised dietary introduction",
            "of trace peanut proteins during infancy",
            "substantially lowers lifelong severe allergy incidence",
            "among genetically high-risk children"
        ],
        "zhTranslation": "历时多年的随机临床试验已确凿证实，在婴儿期在指导下通过饮食引入微量花生蛋白，能大幅降低具有高遗传风险儿童的终身严重过敏发病率。",
        "analysisTip": "It has been conclusively demonstrated that... 标志权威医学定论，that 从句内主干为：Supervised dietary introduction lowers allergy incidence。",
        "keyVocab": [
            {
                "word": "randomized",
                "zh": "adj. 随机分组的"
            },
            {
                "word": "infancy",
                "zh": "n. 婴儿期"
            },
            {
                "word": "incidence",
                "zh": "n. 发病率，发生率"
            }
        ]
    },
    {
        "sentenceId": "S076",
        "order": 76,
        "stageId": "stage_3",
        "wordCount": 30,
        "clauseDepth": 2,
        "category": "让步转折与条件对比",
        "fullSentence": "Regardless of how accurately meteorological supercomputers forecast cyclone trajectories days ahead, coastal storm casualties remain unacceptably high whenever emergency evacuation warnings fail to reach isolated estuarine fishing settlements in time.",
        "segments": [
            {
                "text": "Regardless of how accurately meteorological supercomputers forecast cyclone trajectories days ahead,",
                "grammarRole": "modifier"
            },
            {
                "text": "coastal storm casualties",
                "grammarRole": "subject"
            },
            {
                "text": "remain",
                "grammarRole": "verb"
            },
            {
                "text": "unacceptably high",
                "grammarRole": "object"
            },
            {
                "text": "whenever emergency evacuation warnings fail to reach isolated estuarine fishing settlements in time.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "regardless of how accurately",
            "meteorological supercomputers forecast cyclone trajectories days ahead,",
            "coastal storm casualties remain unacceptably high",
            "whenever emergency evacuation warnings",
            "fail to reach isolated estuarine fishing settlements in time"
        ],
        "zhTranslation": "无论气象超级计算机提前数天预测热带气旋轨迹有多精准，只要紧急广播疏散警报未能及时传达到偏远河口渔村，沿海风暴伤亡人数依然居高不下。",
        "analysisTip": "句首 Regardless of how... 让步从句 + 句尾 whenever... 时间条件从句两头包抄，核心主干夹在正中：Coastal storm casualties remain unacceptably high。",
        "keyVocab": [
            {
                "word": "meteorological",
                "zh": "adj. 气象学的"
            },
            {
                "word": "trajectory",
                "zh": "n. 运行轨迹"
            },
            {
                "word": "evacuation",
                "zh": "n. 紧急疏散"
            }
        ]
    },
    {
        "sentenceId": "S077",
        "order": 77,
        "stageId": "stage_3",
        "wordCount": 30,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "It was not until high-resolution cryogenic electron microscopy became widely accessible across university structural biology laboratories in the late twentieth century that delicate viral capsid geometries could be visualized directly.",
        "segments": [
            {
                "text": "It",
                "grammarRole": "subject"
            },
            {
                "text": "was",
                "grammarRole": "verb"
            },
            {
                "text": "not until high-resolution cryogenic electron microscopy became widely accessible across university structural biology laboratories in the late twentieth century",
                "grammarRole": "modifier"
            },
            {
                "text": "that",
                "grammarRole": "connector"
            },
            {
                "text": "delicate viral capsid geometries could be visualized directly.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "it was not until",
            "high-resolution cryogenic electron microscopy",
            "became widely accessible across university structural biology laboratories",
            "in the late twentieth century",
            "that delicate viral capsid geometries",
            "could be visualized directly"
        ],
        "zhTranslation": "直到二十世纪末高分辨率冷冻电子显微镜在大学结构生物学实验室广泛普及之后，精细的病毒衣壳几何形态才得以被直接可视化观测。",
        "analysisTip": "强调句型『It was not until A that B』确立时间分水岭：意味着二十世纪末之前无法直接观测病毒衣壳结构（阅读时间先后必考陷阱）！",
        "keyVocab": [
            {
                "word": "high-resolution",
                "zh": "adj. 高分辨率的"
            },
            {
                "word": "geometry",
                "zh": "n. 几何构造"
            },
            {
                "word": "visualize",
                "zh": "v. 使可视化"
            }
        ]
    },
    {
        "sentenceId": "S078",
        "order": 78,
        "stageId": "stage_3",
        "wordCount": 30,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Rarely had delicate painted silk funerary banners been preserved completely intact inside waterlogged underground timber tombs until airtight white-clay protective seals were uncovered during twentieth-century scientific archaeological excavations around Changsha.",
        "segments": [
            {
                "text": "Rarely",
                "grammarRole": "modifier"
            },
            {
                "text": "had",
                "grammarRole": "verb"
            },
            {
                "text": "delicate painted silk funerary banners",
                "grammarRole": "subject"
            },
            {
                "text": "been preserved",
                "grammarRole": "verb"
            },
            {
                "text": "completely intact inside waterlogged underground timber tombs",
                "grammarRole": "modifier"
            },
            {
                "text": "until airtight white-clay protective seals were uncovered during twentieth-century scientific archaeological excavations around Changsha.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "rarely had delicate painted silk funerary banners",
            "been preserved completely intact",
            "inside waterlogged underground timber tombs",
            "until airtight white-clay protective seals",
            "were uncovered during twentieth-century scientific archaeological excavations around Changsha"
        ],
        "zhTranslation": "直到二十世纪长沙周边的考古发掘揭开密闭白膏泥保护封层之前，精美的彩绘丝绸随葬旌幡极少能在积水地下木椁墓中完好无损地保存下来。",
        "analysisTip": "否定频度副词 Rarely 置首触发过去完成被动部分倒装（had...been preserved），还原正常语序即 Banners had rarely been preserved intact。",
        "keyVocab": [
            {
                "word": "intact",
                "zh": "adj. 完好无损的"
            },
            {
                "word": "waterlogged",
                "zh": "adj. 饱水积水的"
            },
            {
                "word": "airtight",
                "zh": "adj. 密闭不透气的"
            }
        ]
    },
    {
        "sentenceId": "S079",
        "order": 79,
        "stageId": "stage_3",
        "wordCount": 30,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Not only do mature urban street trees intercept torrential summer rainwater before Victorian underground storm drains overflow, but their transpiring leafy canopies also lower surrounding asphalt pavement temperatures during heatwaves.",
        "segments": [
            {
                "text": "Not only",
                "grammarRole": "connector"
            },
            {
                "text": "do",
                "grammarRole": "verb"
            },
            {
                "text": "mature urban street trees",
                "grammarRole": "subject"
            },
            {
                "text": "intercept",
                "grammarRole": "verb"
            },
            {
                "text": "torrential summer rainwater",
                "grammarRole": "object"
            },
            {
                "text": "before Victorian underground storm drains overflow,",
                "grammarRole": "modifier"
            },
            {
                "text": "but their transpiring leafy canopies also lower surrounding asphalt pavement temperatures during heatwaves.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "not only do mature urban street trees",
            "intercept torrential summer rainwater",
            "before Victorian underground storm drains overflow,",
            "but their transpiring leafy canopies",
            "also lower surrounding asphalt pavement temperatures during heatwaves"
        ],
        "zhTranslation": "成年城市行道树不仅能在维多利亚时代地下雨水管道溢流前截留夏季暴雨雨水，而且其蒸腾茂密树冠还能在热浪期间降低周围沥青路面温度。",
        "analysisTip": "Not only 置首触发助动词 do 提前与原形动词 intercept 构成部分倒装谓语；后半句 but...also... 恢复正常主谓宾语序。",
        "keyVocab": [
            {
                "word": "intercept",
                "zh": "v. 截留，拦截"
            },
            {
                "word": "torrential",
                "zh": "adj. 倾盆大雨的"
            },
            {
                "word": "canopy",
                "zh": "n. 树冠层"
            }
        ]
    },
    {
        "sentenceId": "S080",
        "order": 80,
        "stageId": "stage_3",
        "wordCount": 30,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "It was precisely the erratic year-to-year variability of summer monsoon rainfall — rather than inherent mineral soil infertility — that compelled medieval Deccan plateau kingdoms to engineer interconnected subterranean stone stepwell reservoirs.",
        "segments": [
            {
                "text": "It",
                "grammarRole": "subject"
            },
            {
                "text": "was",
                "grammarRole": "verb"
            },
            {
                "text": "precisely the erratic year-to-year variability of summer monsoon rainfall",
                "grammarRole": "object"
            },
            {
                "text": "— rather than inherent mineral soil infertility —",
                "grammarRole": "modifier"
            },
            {
                "text": "that",
                "grammarRole": "connector"
            },
            {
                "text": "compelled",
                "grammarRole": "verb"
            },
            {
                "text": "medieval Deccan plateau kingdoms to engineer interconnected subterranean stone stepwell reservoirs.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "it was precisely",
            "the erratic year-to-year variability of summer monsoon rainfall",
            "— rather than inherent mineral soil infertility —",
            "that compelled medieval Deccan plateau kingdoms",
            "to engineer interconnected subterranean stone stepwell reservoirs"
        ],
        "zhTranslation": "正是夏季季风降雨年际间反复无常的多变性——而非土壤固有的矿物质贫瘠——迫使中世纪德干高原各王国建造了彼此连通的地下阶梯井蓄水系统。",
        "analysisTip": "『It was A — rather than B — that V...』强调句叠加双破折号排除项：阅读单选题必考真因 A（降雨多变）与干扰项 B（土壤贫瘠）！",
        "keyVocab": [
            {
                "word": "erratic",
                "zh": "adj. 反复无常的，不稳定的"
            },
            {
                "word": "variability",
                "zh": "n. 变率，多变性"
            },
            {
                "word": "compel",
                "zh": "v. 迫使，强迫"
            }
        ]
    },
    {
        "sentenceId": "S081",
        "order": 81,
        "stageId": "stage_3",
        "wordCount": 31,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Little did nineteenth-century quarry workers unearthing giant fossilized reptilian vertebrae along windswept Dorset limestone cliffs suspect that their puzzling coastal discoveries would fundamentally overturn prevailing nineteenth-century assumptions regarding Earth's geological antiquity.",
        "segments": [
            {
                "text": "Little",
                "grammarRole": "modifier"
            },
            {
                "text": "did",
                "grammarRole": "verb"
            },
            {
                "text": "nineteenth-century quarry workers",
                "grammarRole": "subject"
            },
            {
                "text": "unearthing giant fossilized reptilian vertebrae along windswept Dorset limestone cliffs",
                "grammarRole": "modifier"
            },
            {
                "text": "suspect",
                "grammarRole": "verb"
            },
            {
                "text": "that their puzzling coastal discoveries would fundamentally overturn prevailing nineteenth-century assumptions regarding Earth's geological antiquity.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "little did nineteenth-century quarry workers",
            "unearthing giant fossilized reptilian vertebrae",
            "along windswept Dorset limestone cliffs",
            "suspect that their puzzling coastal discoveries",
            "would fundamentally overturn prevailing nineteenth-century assumptions",
            "regarding Earth's geological antiquity"
        ],
        "zhTranslation": "在寒风凛冽的多塞特石灰岩悬崖边发掘出巨大石化爬行动物脊椎骨的十九世纪采石场工人做梦也没想到，他们令人困惑的海岸发现竟会彻底颠覆十九世纪盛行的地球地质年代假定。",
        "analysisTip": "否定副词 Little 置首表『毫不/根本没有』，助动词 did 提前与后面动词原形 suspect 共同构成谓语，主语 workers 后还嵌着 unearthing... 分词定语！",
        "keyVocab": [
            {
                "word": "quarry",
                "zh": "n. 采石场"
            },
            {
                "word": "suspect",
                "zh": "v. 料想，猜想"
            },
            {
                "word": "overturn",
                "zh": "v. 推翻，颠覆"
            }
        ]
    },
    {
        "sentenceId": "S082",
        "order": 82,
        "stageId": "stage_3",
        "wordCount": 31,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Only when high-altitude Greenland ice cores were systematically cross-checked against ancient Mediterranean oak tree rings did paleoclimatologists finally pinpoint the exact calendar decade of the catastrophic Bronze Age Aegean volcanic eruption.",
        "segments": [
            {
                "text": "Only when high-altitude Greenland ice cores were systematically cross-checked against ancient Mediterranean oak tree rings",
                "grammarRole": "modifier"
            },
            {
                "text": "did",
                "grammarRole": "verb"
            },
            {
                "text": "paleoclimatologists",
                "grammarRole": "subject"
            },
            {
                "text": "finally",
                "grammarRole": "modifier"
            },
            {
                "text": "pinpoint",
                "grammarRole": "verb"
            },
            {
                "text": "the exact calendar decade of the catastrophic Bronze Age Aegean volcanic eruption.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "only when high-altitude Greenland ice cores",
            "were systematically cross-checked",
            "against ancient Mediterranean oak tree rings",
            "did paleoclimatologists finally pinpoint",
            "the exact calendar decade",
            "of the catastrophic Bronze Age Aegean volcanic eruption"
        ],
        "zhTranslation": "直到将高海拔格陵兰冰芯与古老地中海橡树年轮进行系统交叉核对之后，古气候学家才最终精准锁定那场青铜时代爱琴海灾难性火山喷发的确切年代。",
        "analysisTip": "『Only when + 从句』放句首时从句本身绝不倒装，读到助动词 did 才标志主句正式开始（did paleoclimatologists pinpoint...）！",
        "keyVocab": [
            {
                "word": "cross-check",
                "zh": "v. 交叉核对"
            },
            {
                "word": "pinpoint",
                "zh": "v. 精准确定"
            },
            {
                "word": "eruption",
                "zh": "n. 火山喷发"
            }
        ]
    },
    {
        "sentenceId": "S083",
        "order": 83,
        "stageId": "stage_3",
        "wordCount": 31,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "So exquisitely sensitive are nocturnal migratory songbirds to subtle geomagnetic inclination angles that weak broadband radio-frequency interference emitted around brightly illuminated coastal cities can disorient entire autumn flocks across overcast seas.",
        "segments": [
            {
                "text": "So exquisitely sensitive",
                "grammarRole": "modifier"
            },
            {
                "text": "are",
                "grammarRole": "verb"
            },
            {
                "text": "nocturnal migratory songbirds",
                "grammarRole": "subject"
            },
            {
                "text": "to subtle geomagnetic inclination angles",
                "grammarRole": "modifier"
            },
            {
                "text": "that weak broadband radio-frequency interference emitted around brightly illuminated coastal cities can disorient entire autumn flocks across overcast seas.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "so exquisitely sensitive are nocturnal migratory songbirds",
            "to subtle geomagnetic inclination angles",
            "that weak broadband radio-frequency interference",
            "emitted around brightly illuminated coastal cities",
            "can disorient entire autumn flocks across overcast seas"
        ],
        "zhTranslation": "夜间迁徙鸣禽对细微的地磁倾角是如此精妙敏感，以至于灯火通明沿海城市周围发出的微弱宽带射频干扰就足以在阴天海面上彻底打乱整群秋迁候鸟的方向。",
        "analysisTip": "『So + 形容词表语 + be + 主语 + that...』倒装结构：把表语 sensitive 提前凸显程度之极，that 结果从句内再嵌 emitted... 分词定语。",
        "keyVocab": [
            {
                "word": "geomagnetic",
                "zh": "adj. 地磁的"
            },
            {
                "word": "illuminated",
                "zh": "adj. 灯火通明的"
            },
            {
                "word": "disorient",
                "zh": "v. 使迷失方向"
            }
        ]
    },
    {
        "sentenceId": "S084",
        "order": 84,
        "stageId": "stage_3",
        "wordCount": 31,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Had mid-nineteenth-century metropolitan sanitation boards heeded physician John Snow's statistical mapping of Broad Street cholera fatalities earlier, tens of thousands of preventable waterborne deaths across Victorian London might have been averted.",
        "segments": [
            {
                "text": "Had mid-nineteenth-century metropolitan sanitation boards heeded physician John Snow's statistical mapping of Broad Street cholera fatalities earlier,",
                "grammarRole": "modifier"
            },
            {
                "text": "tens of thousands of preventable waterborne deaths",
                "grammarRole": "subject"
            },
            {
                "text": "across Victorian London",
                "grammarRole": "modifier"
            },
            {
                "text": "might have been averted.",
                "grammarRole": "verb"
            }
        ],
        "chunks": [
            "had mid-nineteenth-century metropolitan sanitation boards",
            "heeded physician John Snow's statistical mapping",
            "of Broad Street cholera fatalities earlier,",
            "tens of thousands of preventable waterborne deaths",
            "across Victorian London",
            "might have been averted"
        ],
        "zhTranslation": "假使十九世纪中叶的大都市卫生委员会更早采纳约翰·斯诺医生对宽街霍乱死亡病例的统计地图分析，维多利亚时代伦敦成千上万本可预防的水源性疫病死亡或许就得以避免。",
        "analysisTip": "句首 Had...heeded (= If boards had heeded...) 为与过去事实相反的虚拟倒装：暗示当年实际上并未及时采纳（判断题隐含否定高频考点）！",
        "keyVocab": [
            {
                "word": "heed",
                "zh": "v. 留心听从，采纳"
            },
            {
                "word": "fatality",
                "zh": "n. 死亡病例"
            },
            {
                "word": "avert",
                "zh": "v. 避免，防止"
            }
        ]
    },
    {
        "sentenceId": "S085",
        "order": 85,
        "stageId": "stage_3",
        "wordCount": 31,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Behind the apparent effortlessness of pre-verbal infant pointing gestures lies an intricate social-cognitive neural architecture capable of modelling whether an adult caregiver already shares visual attention toward a hidden object nearby.",
        "segments": [
            {
                "text": "Behind the apparent effortlessness of pre-verbal infant pointing gestures",
                "grammarRole": "modifier"
            },
            {
                "text": "lies",
                "grammarRole": "verb"
            },
            {
                "text": "an intricate social-cognitive neural architecture",
                "grammarRole": "subject"
            },
            {
                "text": "capable of modelling whether an adult caregiver already shares visual attention toward a hidden object nearby.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "behind the apparent effortlessness",
            "of pre-verbal infant pointing gestures",
            "lies an intricate social-cognitive neural architecture",
            "capable of modelling",
            "whether an adult caregiver already shares visual attention",
            "toward a hidden object nearby"
        ],
        "zhTranslation": "在尚不会说话的婴儿看似毫不费力的指物手势背后，潜藏着一套精密的社会认知神经架构，能够判断成年照料者是否已对附近某件隐藏物品共享视觉注意力。",
        "analysisTip": "方位介词短语 Behind... 置首触发完全倒装：单数动词 lies 之后的名词 architecture 才是真主语，其后再套 capable of + whether 宾语从句。",
        "keyVocab": [
            {
                "word": "apparent",
                "zh": "adj. 表面看似的"
            },
            {
                "word": "intricate",
                "zh": "adj. 错综精密的"
            },
            {
                "word": "caregiver",
                "zh": "n. 照料者，看护人"
            }
        ]
    },
    {
        "sentenceId": "S086",
        "order": 86,
        "stageId": "stage_3",
        "wordCount": 31,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Under no circumstances should ancient waterlogged oak hull timbers excavated from anaerobic estuarine shipwrecks be allowed to air-dry untreated, lest rapid uneven cellular shrinkage warp and shatter every mortise joint irreversibly.",
        "segments": [
            {
                "text": "Under no circumstances",
                "grammarRole": "modifier"
            },
            {
                "text": "should",
                "grammarRole": "verb"
            },
            {
                "text": "ancient waterlogged oak hull timbers",
                "grammarRole": "subject"
            },
            {
                "text": "excavated from anaerobic estuarine shipwrecks",
                "grammarRole": "modifier"
            },
            {
                "text": "be allowed to air-dry untreated,",
                "grammarRole": "verb"
            },
            {
                "text": "lest rapid uneven cellular shrinkage warp and shatter every mortise joint irreversibly.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "under no circumstances should",
            "ancient waterlogged oak hull timbers",
            "excavated from anaerobic estuarine shipwrecks",
            "be allowed to air-dry untreated,",
            "lest rapid uneven cellular shrinkage",
            "warp and shatter every mortise joint irreversibly"
        ],
        "zhTranslation": "在任何情况下都绝不允许将从厌氧河口沉船中发掘出的古老饱水橡木船体构件未经处理便直接风干，以免细胞急速不均匀收缩导致每一处榫卯接缝发生不可逆的翘曲与碎裂。",
        "analysisTip": "否定短语 Under no circumstances 置首触发情态动词 should 提前倒装；句尾连词 lest（唯恐/以免）从句自带虚拟语气（warp and shatter 用原形）！",
        "keyVocab": [
            {
                "word": "anaerobic",
                "zh": "adj. 厌氧缺氧的"
            },
            {
                "word": "lest",
                "zh": "conj. 以免，唯恐"
            },
            {
                "word": "shrinkage",
                "zh": "n. 收缩，干缩"
            }
        ]
    },
    {
        "sentenceId": "S087",
        "order": 87,
        "stageId": "stage_3",
        "wordCount": 31,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Seldom have metropolitan rescue archaeologists uncovered Roman riverfront stratigraphy as remarkably undisturbed as the waterlogged oak wharves sealed beneath modern commercial office foundations along the northern Thames embankment in central London.",
        "segments": [
            {
                "text": "Seldom",
                "grammarRole": "modifier"
            },
            {
                "text": "have",
                "grammarRole": "verb"
            },
            {
                "text": "metropolitan rescue archaeologists",
                "grammarRole": "subject"
            },
            {
                "text": "uncovered",
                "grammarRole": "verb"
            },
            {
                "text": "Roman riverfront stratigraphy",
                "grammarRole": "object"
            },
            {
                "text": "as remarkably undisturbed as the waterlogged oak wharves sealed beneath modern commercial office foundations along the northern Thames embankment in central London.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "seldom have metropolitan rescue archaeologists",
            "uncovered Roman riverfront stratigraphy",
            "as remarkably undisturbed as",
            "the waterlogged oak wharves",
            "sealed beneath modern commercial office foundations",
            "along the northern Thames embankment in central London"
        ],
        "zhTranslation": "大都市抢救性考古学家极少发掘出像伦敦市中心泰晤士河北岸堤坝沿线现代商业办公楼地基下封存的饱水橡木码头那样完好未受扰动的古罗马滨河地层。",
        "analysisTip": "否定副词 Seldom 触发助动词 have 提前与 uncovered 构成部分倒装谓语，后接 as...as 同级比较及 sealed beneath... 过去分词修饰木码头。",
        "keyVocab": [
            {
                "word": "undisturbed",
                "zh": "adj. 未受扰动的"
            },
            {
                "word": "wharf",
                "zh": "n. 码头（复数 wharves）"
            },
            {
                "word": "embankment",
                "zh": "n. 河堤，堤岸"
            }
        ]
    },
    {
        "sentenceId": "S088",
        "order": 88,
        "stageId": "stage_3",
        "wordCount": 31,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Such was the aristocratic obsession with translucent porcelain tableware across eighteenth-century European royal courts that state-sponsored Saxon alchemists spent years systematically testing mineral clays to replicate Chinese high-temperature kaolin kiln formulas.",
        "segments": [
            {
                "text": "Such",
                "grammarRole": "modifier"
            },
            {
                "text": "was",
                "grammarRole": "verb"
            },
            {
                "text": "the aristocratic obsession",
                "grammarRole": "subject"
            },
            {
                "text": "with translucent porcelain tableware across eighteenth-century European royal courts",
                "grammarRole": "modifier"
            },
            {
                "text": "that state-sponsored Saxon alchemists spent years systematically testing mineral clays to replicate Chinese high-temperature kaolin kiln formulas.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "such was the aristocratic obsession",
            "with translucent porcelain tableware",
            "across eighteenth-century European royal courts",
            "that state-sponsored Saxon alchemists spent years",
            "systematically testing mineral clays",
            "to replicate Chinese high-temperature kaolin kiln formulas"
        ],
        "zhTranslation": "十八世纪欧洲王室宫廷对半透明瓷器餐具的贵族式痴迷达到如此狂热的地步，以至于国家资助的萨克森炼金术士耗费数年系统测试矿物黏土，以复刻中国高温高岭土窑炉配方。",
        "analysisTip": "『Such + be + 主语 + that...』强调程度倒装结构（= The obsession was so intense that...），主语 obsession 后带两个介词短语隔开结果从句。",
        "keyVocab": [
            {
                "word": "obsession",
                "zh": "n. 痴迷，狂热追求"
            },
            {
                "word": "translucent",
                "zh": "adj. 半透明的"
            },
            {
                "word": "replicate",
                "zh": "v. 复制，复刻"
            }
        ]
    },
    {
        "sentenceId": "S089",
        "order": 89,
        "stageId": "stage_3",
        "wordCount": 31,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Crucial to the genetic viability of fragmented woodland butterfly metapopulations across intensively farmed plains is an uninterrupted network of native hawthorn hedgerow corridors — however narrow — connecting otherwise isolated wildflower breeding meadows.",
        "segments": [
            {
                "text": "Crucial to the genetic viability of fragmented woodland butterfly metapopulations across intensively farmed plains",
                "grammarRole": "modifier"
            },
            {
                "text": "is",
                "grammarRole": "verb"
            },
            {
                "text": "an uninterrupted network of native hawthorn hedgerow corridors",
                "grammarRole": "subject"
            },
            {
                "text": "— however narrow —",
                "grammarRole": "modifier"
            },
            {
                "text": "connecting otherwise isolated wildflower breeding meadows.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "crucial to the genetic viability",
            "of fragmented woodland butterfly metapopulations across intensively farmed plains",
            "is an uninterrupted network of native hawthorn hedgerow corridors",
            "— however narrow —",
            "connecting otherwise isolated wildflower breeding meadows"
        ],
        "zhTranslation": "对集约化农耕平原上碎片化林地蝴蝶复合种群的基因存续力至关重要的，是一套连接原本孤立野花繁育草甸的不间断本土山楂树篱走廊网络——无论这些走廊有多狭窄。",
        "analysisTip": "长达 14 词的形容词表语短语 Crucial to... 置首触发主系表完全倒装，单数动词 is 后的 a network 才是真主语，再夹双破折号让步插入语！",
        "keyVocab": [
            {
                "word": "viability",
                "zh": "n. 存续能力，生存力"
            },
            {
                "word": "fragmented",
                "zh": "adj. 碎片化的"
            },
            {
                "word": "hedgerow",
                "zh": "n. 树篱带"
            }
        ]
    },
    {
        "sentenceId": "S090",
        "order": 90,
        "stageId": "stage_3",
        "wordCount": 32,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Were subarctic permafrost thawing to accelerate substantially beyond current intermediate climate projections, anaerobic microbial decomposition of ancient frozen peatlands would release immense methane reserves that further amplify atmospheric warming across northern latitudes.",
        "segments": [
            {
                "text": "Were subarctic permafrost thawing to accelerate substantially beyond current intermediate climate projections,",
                "grammarRole": "modifier"
            },
            {
                "text": "anaerobic microbial decomposition",
                "grammarRole": "subject"
            },
            {
                "text": "of ancient frozen peatlands",
                "grammarRole": "modifier"
            },
            {
                "text": "would release",
                "grammarRole": "verb"
            },
            {
                "text": "immense methane reserves",
                "grammarRole": "object"
            },
            {
                "text": "that further amplify atmospheric warming across northern latitudes.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "were subarctic permafrost thawing",
            "to accelerate substantially beyond current intermediate climate projections,",
            "anaerobic microbial decomposition of ancient frozen peatlands",
            "would release immense methane reserves",
            "that further amplify atmospheric warming across northern latitudes"
        ],
        "zhTranslation": "假使亚北极永久冻土融化大幅加快并超出当前中等气候预测值，古老冰冻泥炭地的厌氧微生物分解将释放巨量甲烷储藏，进一步加剧北半球高纬度地区的大气变暖。",
        "analysisTip": "省略 if 的将来虚拟倒装：Were...to accelerate (= If thawing were to accelerate...) 表示低概率高风险科学推演，主句用 would release。",
        "keyVocab": [
            {
                "word": "thaw",
                "zh": "v./n. 融化，解冻"
            },
            {
                "word": "decomposition",
                "zh": "n. 微生物分解"
            },
            {
                "word": "amplify",
                "zh": "v. 放大，加剧"
            }
        ]
    },
    {
        "sentenceId": "S091",
        "order": 91,
        "stageId": "stage_3",
        "wordCount": 32,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Only by integrating dynamic smart-meter electricity tariffs with decentralised neighbourhood battery storage can regional distribution grids absorb midday rooftop solar surpluses without requiring prohibitively expensive high-voltage transmission corridor upgrades across rural landscapes.",
        "segments": [
            {
                "text": "Only by integrating dynamic smart-meter electricity tariffs with decentralised neighbourhood battery storage",
                "grammarRole": "modifier"
            },
            {
                "text": "can",
                "grammarRole": "verb"
            },
            {
                "text": "regional distribution grids",
                "grammarRole": "subject"
            },
            {
                "text": "absorb",
                "grammarRole": "verb"
            },
            {
                "text": "midday rooftop solar surpluses",
                "grammarRole": "object"
            },
            {
                "text": "without requiring prohibitively expensive high-voltage transmission corridor upgrades across rural landscapes.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "only by integrating dynamic smart-meter electricity tariffs",
            "with decentralised neighbourhood battery storage",
            "can regional distribution grids",
            "absorb midday rooftop solar surpluses",
            "without requiring prohibitively expensive",
            "high-voltage transmission corridor upgrades across rural landscapes"
        ],
        "zhTranslation": "唯有将动态智能电表电价与分布式社区电池储能整合起来，区域配电网才能消纳正午屋顶光伏盈余电量，而无需穿越乡村地带建设造价高昂的高压输电走廊升级工程。",
        "analysisTip": "『Only by doing sth. + can + 主语 + 动词原形』：情态助动词 can 提前标志倒装主句起点，与原形动词 absorb 合组谓语。",
        "keyVocab": [
            {
                "word": "decentralised",
                "zh": "adj. 分布式的，去中心化的"
            },
            {
                "word": "surplus",
                "zh": "n. 过剩电量，盈余"
            },
            {
                "word": "prohibitively",
                "zh": "adv. （价格）高得令人望而却步地"
            }
        ]
    },
    {
        "sentenceId": "S092",
        "order": 92,
        "stageId": "stage_3",
        "wordCount": 32,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "The more exclusively commercial agricultural lowlands rely upon genetically uniform hybrid cereal varieties, the more rapidly wind-borne fungal pathogens evolve specialized virulence capable of devastating uninterrupted monoculture harvests across entire continental plains.",
        "segments": [
            {
                "text": "The more exclusively commercial agricultural lowlands rely upon genetically uniform hybrid cereal varieties,",
                "grammarRole": "modifier"
            },
            {
                "text": "the more rapidly",
                "grammarRole": "modifier"
            },
            {
                "text": "wind-borne fungal pathogens",
                "grammarRole": "subject"
            },
            {
                "text": "evolve",
                "grammarRole": "verb"
            },
            {
                "text": "specialized virulence",
                "grammarRole": "object"
            },
            {
                "text": "capable of devastating uninterrupted monoculture harvests across entire continental plains.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "the more exclusively commercial agricultural lowlands",
            "rely upon genetically uniform hybrid cereal varieties,",
            "the more rapidly wind-borne fungal pathogens",
            "evolve specialized virulence",
            "capable of devastating uninterrupted monoculture harvests",
            "across entire continental plains"
        ],
        "zhTranslation": "商业农业低地越是单一地依赖基因整齐划一的杂交谷物品种，风媒真菌病原体就越快进化出专门的强致病力，足以摧毁横跨整片大陆平原的连片单一种植收成。",
        "analysisTip": "『The more..., the more...』双比较级句式锁定正相关因果链：种植单一化程度 ↑ → 病菌进化速度 ↑，阅读趋势填空与选择题高频考点。",
        "keyVocab": [
            {
                "word": "uniform",
                "zh": "adj. 均一的，整齐划一的"
            },
            {
                "word": "virulence",
                "zh": "n. （病原体）毒力，致病力"
            },
            {
                "word": "devastate",
                "zh": "v. 摧毁，重创"
            }
        ]
    },
    {
        "sentenceId": "S093",
        "order": 93,
        "stageId": "stage_3",
        "wordCount": 32,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "That benthic coastal octopuses — soft-bodied molluscs whose evolutionary lineage diverged from vertebrates over five hundred million years ago — solve multi-stage mechanical latch puzzles fundamentally challenges traditional mammal-centred models of complex animal intelligence.",
        "segments": [
            {
                "text": "That benthic coastal octopuses",
                "grammarRole": "subject"
            },
            {
                "text": "— soft-bodied molluscs whose evolutionary lineage diverged from vertebrates over five hundred million years ago —",
                "grammarRole": "modifier"
            },
            {
                "text": "solve multi-stage mechanical latch puzzles",
                "grammarRole": "subject"
            },
            {
                "text": "fundamentally",
                "grammarRole": "modifier"
            },
            {
                "text": "challenges",
                "grammarRole": "verb"
            },
            {
                "text": "traditional mammal-centred models of complex animal intelligence.",
                "grammarRole": "object"
            }
        ],
        "chunks": [
            "that benthic coastal octopuses",
            "— soft-bodied molluscs whose evolutionary lineage",
            "diverged from vertebrates over five hundred million years ago —",
            "solve multi-stage mechanical latch puzzles",
            "fundamentally challenges",
            "traditional mammal-centred models of complex animal intelligence"
        ],
        "zhTranslation": "底栖沿海章鱼——其进化谱系在五亿多年前便与脊椎动物分道扬镳的软体动物——能够解开多步机械插销谜题这一事实，从根本上挑战了传统的以哺乳动物为中心的复杂动物智力模型。",
        "analysisTip": "句首 That 引导整句主语从句（章鱼能解开机关这一事实），腰部被长达 14 词的双破折号同位语+定语从句切开，整件事作单数对应三单谓语 challenges！",
        "keyVocab": [
            {
                "word": "lineage",
                "zh": "n. 进化谱系，血统"
            },
            {
                "word": "diverge",
                "zh": "v. 分化，分道扬镳"
            },
            {
                "word": "vertebrate",
                "zh": "n. 脊椎动物"
            }
        ]
    },
    {
        "sentenceId": "S094",
        "order": 94,
        "stageId": "stage_3",
        "wordCount": 32,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Medieval Islamic astronomical treatises — many of which preserved Greek trigonometric tables while introducing original observational corrections — circulated widely through twelfth-century Toledo translation workshops before shaping Renaissance planetary navigation models across maritime Europe.",
        "segments": [
            {
                "text": "Medieval Islamic astronomical treatises",
                "grammarRole": "subject"
            },
            {
                "text": "— many of which preserved Greek trigonometric tables while introducing original observational corrections —",
                "grammarRole": "modifier"
            },
            {
                "text": "circulated",
                "grammarRole": "verb"
            },
            {
                "text": "widely through twelfth-century Toledo translation workshops",
                "grammarRole": "modifier"
            },
            {
                "text": "before shaping Renaissance planetary navigation models across maritime Europe.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "medieval Islamic astronomical treatises",
            "— many of which preserved Greek trigonometric tables",
            "while introducing original observational corrections —",
            "circulated widely through twelfth-century Toledo translation workshops",
            "before shaping Renaissance planetary navigation models across maritime Europe"
        ],
        "zhTranslation": "中世纪伊斯兰天文学专著——其中许多在引入原创观测修正的同时保存了古希腊三角学星表——在十二世纪托莱多翻译作坊中广泛流传，随后塑造了欧洲航海时代的文艺复兴行星导航模型。",
        "analysisTip": "双破折号内嵌『代词 + of which』非限制性定语从句与 while 分词结构，跳出破折号后立刻接上主句过去式谓语 circulated！",
        "keyVocab": [
            {
                "word": "treatise",
                "zh": "n. 学术专著，论文"
            },
            {
                "word": "observational",
                "zh": "adj. 观测的"
            },
            {
                "word": "circulate",
                "zh": "v. 流传，传播"
            }
        ]
    },
    {
        "sentenceId": "S095",
        "order": 95,
        "stageId": "stage_3",
        "wordCount": 33,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "What fundamentally distinguishes human cumulative technological culture from regional chimpanzee tool-using traditions is our species-unique capacity to transmit high-fidelity modifications socially so that successive generations refine inherited designs rather than starting from scratch.",
        "segments": [
            {
                "text": "What fundamentally distinguishes human cumulative technological culture from regional chimpanzee tool-using traditions",
                "grammarRole": "subject"
            },
            {
                "text": "is",
                "grammarRole": "verb"
            },
            {
                "text": "our species-unique capacity",
                "grammarRole": "object"
            },
            {
                "text": "to transmit high-fidelity modifications socially so that successive generations refine inherited designs rather than starting from scratch.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "what fundamentally distinguishes",
            "human cumulative technological culture",
            "from regional chimpanzee tool-using traditions",
            "is our species-unique capacity",
            "to transmit high-fidelity modifications socially",
            "so that successive generations refine inherited designs",
            "rather than starting from scratch"
        ],
        "zhTranslation": "将人类累积性技术文化与黑猩猩地域性工具使用传统从根本上区分开来的，是我们物种特有的社会化高保真传递改良方案的能力，从而使后代能不断精进继承而来的设计而无需从零开始。",
        "analysisTip": "12 词的 What 主语从句直抵系动词 is，构成『A 的本质特征 = B 能力』天平等式，句尾再跟 to transmit... 不定式与 so that 结果从句。",
        "keyVocab": [
            {
                "word": "cumulative",
                "zh": "adj. 累积演进的"
            },
            {
                "word": "successive",
                "zh": "adj. 连续相继的（后代）"
            },
            {
                "word": "from scratch",
                "zh": "phr. 从零开始"
            }
        ]
    },
    {
        "sentenceId": "S096",
        "order": 96,
        "stageId": "stage_3",
        "wordCount": 34,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Should North Atlantic deep thermohaline circulation weaken markedly owing to accelerating freshwater meltwater influx off Greenland, seasonal winter temperatures across maritime northwestern Europe could paradoxically plummet even while mean global surface temperatures continue climbing.",
        "segments": [
            {
                "text": "Should North Atlantic deep thermohaline circulation weaken markedly owing to accelerating freshwater meltwater influx off Greenland,",
                "grammarRole": "modifier"
            },
            {
                "text": "seasonal winter temperatures",
                "grammarRole": "subject"
            },
            {
                "text": "across maritime northwestern Europe",
                "grammarRole": "modifier"
            },
            {
                "text": "could paradoxically plummet",
                "grammarRole": "verb"
            },
            {
                "text": "even while mean global surface temperatures continue climbing.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "should North Atlantic deep thermohaline circulation",
            "weaken markedly owing to accelerating freshwater meltwater influx off Greenland,",
            "seasonal winter temperatures across maritime northwestern Europe",
            "could paradoxically plummet",
            "even while mean global surface temperatures continue climbing"
        ],
        "zhTranslation": "万一北大西洋深层温盐环流因格陵兰冰盖加速融化的淡水涌入而显著减弱，即便全球平均地表温度仍在持续攀升，西北欧海洋性气候区的冬季气温却可能反常骤降。",
        "analysisTip": "句首 Should...weaken 绝非『应该减弱』，而是省略 If 的条件虚拟倒装（= If circulation should weaken... 万一减弱），句尾再套 even while 让步对比！",
        "keyVocab": [
            {
                "word": "influx",
                "zh": "n. 涌入，汇入"
            },
            {
                "word": "paradoxically",
                "zh": "adv. 看似矛盾地，反常地"
            },
            {
                "word": "plummet",
                "zh": "v. 骤降，暴跌"
            }
        ]
    },
    {
        "sentenceId": "S097",
        "order": 97,
        "stageId": "stage_3",
        "wordCount": 34,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "No sooner had mechanically refrigerated steamships linked Argentine pampas cattle ranches with industrial British ports during the 1880s than traditional European upland livestock smallholders confronted severe import price competition that reshaped rural land-use patterns.",
        "segments": [
            {
                "text": "No sooner",
                "grammarRole": "modifier"
            },
            {
                "text": "had",
                "grammarRole": "verb"
            },
            {
                "text": "mechanically refrigerated steamships",
                "grammarRole": "subject"
            },
            {
                "text": "linked",
                "grammarRole": "verb"
            },
            {
                "text": "Argentine pampas cattle ranches with industrial British ports during the 1880s",
                "grammarRole": "object"
            },
            {
                "text": "than",
                "grammarRole": "connector"
            },
            {
                "text": "traditional European upland livestock smallholders confronted severe import price competition that reshaped rural land-use patterns.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "no sooner had mechanically refrigerated steamships",
            "linked Argentine pampas cattle ranches",
            "with industrial British ports during the 1880s",
            "than traditional European upland livestock smallholders",
            "confronted severe import price competition",
            "that reshaped rural land-use patterns"
        ],
        "zhTranslation": "十九世纪八十年代机械冷藏蒸汽船刚一将阿根廷潘帕斯养牛牧场与英国工业港口连接起来，传统欧洲高地畜牧小农紧接着便面临重塑农村土地利用格局的严峻进口价格竞争。",
        "analysisTip": "时序连锁倒装『No sooner had A done... than B did...』（A 刚一发生，B 紧接着发生），than 从句末尾再嵌 that 定语从句说明深远影响。",
        "keyVocab": [
            {
                "word": "refrigerated",
                "zh": "adj. 冷藏冷冻的"
            },
            {
                "word": "ranch",
                "zh": "n. 大牧场"
            },
            {
                "word": "livestock",
                "zh": "n. 牲畜，家畜"
            }
        ]
    },
    {
        "sentenceId": "S098",
        "order": 98,
        "stageId": "stage_3",
        "wordCount": 34,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Ancient Roman volcanic-ash harbour breakwaters — unlike modern steel-reinforced Portland cement piers that corrode within decades — have grown progressively stronger over two millennia because percolating seawater crystallizes rare interlocking mineral plates inside microscopic lime pores.",
        "segments": [
            {
                "text": "Ancient Roman volcanic-ash harbour breakwaters",
                "grammarRole": "subject"
            },
            {
                "text": "— unlike modern steel-reinforced Portland cement piers that corrode within decades —",
                "grammarRole": "modifier"
            },
            {
                "text": "have grown",
                "grammarRole": "verb"
            },
            {
                "text": "progressively stronger over two millennia",
                "grammarRole": "modifier"
            },
            {
                "text": "because percolating seawater crystallizes rare interlocking mineral plates inside microscopic lime pores.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "ancient Roman volcanic-ash harbour breakwaters",
            "— unlike modern steel-reinforced Portland cement piers",
            "that corrode within decades —",
            "have grown progressively stronger over two millennia",
            "because percolating seawater crystallizes",
            "rare interlocking mineral plates inside microscopic lime pores"
        ],
        "zhTranslation": "古罗马火山灰港口防波堤——不同于几十年内就会锈蚀的现代钢筋波特兰水泥桥墩——在两千年间反而愈发坚固，因为渗透的海水会在微观石灰孔隙内结晶出罕见的交错矿物片层。",
        "analysisTip": "主语与完成时谓语 have grown 之间被双破折号对比插入语（内套 that 定语从句）硬生生劈开 11 词；先跳过双破折号即可秒接主谓！",
        "keyVocab": [
            {
                "word": "breakwater",
                "zh": "n. 防波堤"
            },
            {
                "word": "corrode",
                "zh": "v. 腐蚀，锈蚀"
            },
            {
                "word": "crystallize",
                "zh": "v. 结晶"
            }
        ]
    },
    {
        "sentenceId": "S099",
        "order": 99,
        "stageId": "stage_3",
        "wordCount": 37,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Not until deep-ocean research submersibles discovered dense chemosynthetic tube-worm communities thriving around pitch-dark Pacific hydrothermal vents in 1977 did marine biologists finally abandon the centuries-old textbook dogma that every complex food web ultimately depends upon solar photosynthesis.",
        "segments": [
            {
                "text": "Not until deep-ocean research submersibles discovered dense chemosynthetic tube-worm communities thriving around pitch-dark Pacific hydrothermal vents in 1977",
                "grammarRole": "modifier"
            },
            {
                "text": "did",
                "grammarRole": "verb"
            },
            {
                "text": "marine biologists",
                "grammarRole": "subject"
            },
            {
                "text": "finally",
                "grammarRole": "modifier"
            },
            {
                "text": "abandon",
                "grammarRole": "verb"
            },
            {
                "text": "the centuries-old textbook dogma",
                "grammarRole": "object"
            },
            {
                "text": "that every complex food web ultimately depends upon solar photosynthesis.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "not until deep-ocean research submersibles discovered",
            "dense chemosynthetic tube-worm communities",
            "thriving around pitch-dark Pacific hydrothermal vents in 1977",
            "did marine biologists finally abandon",
            "the centuries-old textbook dogma",
            "that every complex food web ultimately depends upon solar photosynthesis"
        ],
        "zhTranslation": "直到 1977 年深海科研潜水器发现在漆黑太平洋热液喷口周围繁衍生息的密集化能合成管虫群落之后，海洋生物学家才最终摒弃了『一切复杂食物网归根结底都依赖太阳光合作用』这一延续数百年的教科书教条。",
        "analysisTip": "37 词四重嵌套高难句：句首 Not until...1977 时间从句（内嵌 thriving... 分词）触发主句 did marine biologists abandon 部分倒装，句末再接 dogma 的 that 同位语从句！",
        "keyVocab": [
            {
                "word": "submersible",
                "zh": "n. 深海潜水器"
            },
            {
                "word": "thrive",
                "zh": "v. 繁衍生息，茁壮成长"
            },
            {
                "word": "dogma",
                "zh": "n. 教条，信条"
            }
        ]
    },
    {
        "sentenceId": "S100",
        "order": 100,
        "stageId": "stage_3",
        "wordCount": 38,
        "clauseDepth": 3,
        "category": "倒装强调与多重嵌套",
        "fullSentence": "Neither the soaring verticality of twelfth-century French Gothic cathedral vaults nor their expansive stained-glass clerestory windows could ever have been structurally realized had medieval master masons not pioneered exterior arched flying buttresses to channel lateral roof thrust outward.",
        "segments": [
            {
                "text": "Neither the soaring verticality of twelfth-century French Gothic cathedral vaults nor their expansive stained-glass clerestory windows",
                "grammarRole": "subject"
            },
            {
                "text": "could ever have been structurally realized",
                "grammarRole": "verb"
            },
            {
                "text": "had medieval master masons not pioneered exterior arched flying buttresses",
                "grammarRole": "modifier"
            },
            {
                "text": "to channel lateral roof thrust outward.",
                "grammarRole": "modifier"
            }
        ],
        "chunks": [
            "neither the soaring verticality",
            "of twelfth-century French Gothic cathedral vaults",
            "nor their expansive stained-glass clerestory windows",
            "could ever have been structurally realized",
            "had medieval master masons not pioneered",
            "exterior arched flying buttresses to channel lateral roof thrust outward"
        ],
        "zhTranslation": "假使中世纪建筑石匠大师没有首创将屋顶侧向推力向外导出的外部拱形飞扶壁，十二世纪法国哥特式大教堂石拱顶的高耸气势与宽幅彩绘玻璃高窗在结构上就绝无可能得以实现。",
        "analysisTip": "三重 C1 语法巅峰组合：Neither A nor B 长并列否定主语 + could have been realized 情态完成被动 + 句尾 had...not pioneered 后置省略 if 虚拟倒装！",
        "keyVocab": [
            {
                "word": "vault",
                "zh": "n. 拱顶"
            },
            {
                "word": "expansive",
                "zh": "adj. 宽阔宏大的"
            },
            {
                "word": "mason",
                "zh": "n. 石匠"
            }
        ]
    }
]
