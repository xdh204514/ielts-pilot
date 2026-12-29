# -*- coding: utf-8 -*-
"""
IELTS Pilot V3.2 — Public-domain / original exam-isomorphic Writing Task 1 & Task 2 corpus.
14 sets total: 7 Academic Task 1 (SVG charts & Markdown tables) + 7 Task 2 classic archetypes.
"""

WRITING_PROMPTS = [
    # ==================== TASK 1 (7 sets · 20 min / 150+ words) ====================
    {
        "task_type": "task1",
        "title": "英国三类通勤方式比例演变（动态双线反超折线图）",
        "topic_tag": "transport_trends",
        "prompt": "The graph below shows the percentage of commuters using rail networks, private cars, and buses in three UK metropolitan regions between 2000 and 2020. Summarise the main features and make comparisons where relevant.",
        "visual_kind": "svg",
        "visual_data": (
            '<svg viewBox="0 0 340 165" class="w-full rounded-xl border border-slate-300/60 p-2">'
            '<line x1="38" y1="16" x2="38" y2="130" stroke="currentColor" stroke-opacity="0.3"/>'
            '<line x1="38" y1="130" x2="320" y2="130" stroke="currentColor" stroke-opacity="0.3"/>'
            '<text x="8" y="24" font-size="10" fill="currentColor">80%</text>'
            '<text x="8" y="76" font-size="10" fill="currentColor">40%</text>'
            '<text x="12" y="130" font-size="10" fill="currentColor">0%</text>'
            '<polyline fill="none" stroke="#2563eb" stroke-width="2.6" points="42,98 110,82 180,58 250,39 312,26"/>'
            '<polyline fill="none" stroke="#d97706" stroke-width="2.6" stroke-dasharray="5 3" points="42,32 110,38 180,51 250,60 312,68"/>'
            '<polyline fill="none" stroke="#16a34a" stroke-width="2.2" points="42,88 110,90 180,94 250,96 312,99"/>'
            '<text x="36" y="148" font-size="10" fill="currentColor">2000</text>'
            '<text x="102" y="148" font-size="10" fill="currentColor">2005</text>'
            '<text x="172" y="148" font-size="10" fill="currentColor">2010</text>'
            '<text x="242" y="148" font-size="10" fill="currentColor">2015</text>'
            '<text x="298" y="148" font-size="10" fill="currentColor">2020</text>'
            '<text x="180" y="22" font-size="10" fill="#2563eb">━ Rail (22% → 68%)</text>'
            '<text x="180" y="78" font-size="10" fill="#d97706">┅ Private Cars (71% → 44%)</text>'
            '<text x="180" y="114" font-size="10" fill="#16a34a">━ Local Buses (28% → 21%)</text>'
            '</svg>'
        ),
        "tr_trap_alert": "Task 1 铁律：严禁发表个人主观原因猜测（如“因为油价上涨”）；必须写 Overall 段点出「铁路大幅攀升并在 2011 年左右反超私家车，公交车缓慢下滑」。",
        "scaffold": [
            "第1段 (改写题干)：The line graph illustrates shifts in the proportion of commuters relying on three transport modes across UK urban regions over a 20-year period.",
            "第2段 (Overall 必写)：Overall, rail patronage experienced dramatic growth to overtake private cars as the primary commuting mode, whereas car and bus usage declined.",
            "第3段 (主体特征1 · 交叉反超)：对比 Rail (22% 跃升逾三倍至 68%) 与 Cars (从 71% 主导地位稳步回落至 44%，2011 年形成交叉点)。",
            "第4段 (主体特征2 · 次要趋势)：概括 Buses 全程波动最小，从 28% 温和降至期末最低值 21%。"
        ],
        "collocations": [
            {"phrase": "overtake private cars as the dominant mode", "zh": "反超私家车成为主导出行方式"},
            {"phrase": "witness a threefold surge", "zh": "经历了三倍的激增"},
            {"phrase": "experience a steady downward trajectory", "zh": "呈现稳步下降轨迹"},
            {"phrase": "remain the least favoured option", "zh": "始终是最少被选择的方案"}
        ],
    },
    {
        "task_type": "task1",
        "title": "四国可再生能源发电占比对比（双年份分组柱状图）",
        "topic_tag": "energy_comparison",
        "prompt": "The bar chart below compares the share of total electricity generated from renewable sources in four countries in 2010 and 2024. Summarise the main features and make comparisons where relevant.",
        "visual_kind": "svg",
        "visual_data": (
            '<svg viewBox="0 0 340 165" class="w-full rounded-xl border border-slate-300/60 p-2">'
            '<line x1="38" y1="15" x2="38" y2="128" stroke="currentColor" stroke-opacity="0.3"/>'
            '<line x1="38" y1="128" x2="325" y2="128" stroke="currentColor" stroke-opacity="0.3"/>'
            '<rect x="55" y="46" width="18" height="82" fill="#94a3b8"/><rect x="76" y="24" width="18" height="104" fill="#2563eb"/>'
            '<rect x="125" y="96" width="18" height="32" fill="#94a3b8"/><rect x="146" y="54" width="18" height="74" fill="#2563eb"/>'
            '<rect x="195" y="106" width="18" height="22" fill="#94a3b8"/><rect x="216" y="64" width="18" height="64" fill="#2563eb"/>'
            '<rect x="265" y="114" width="18" height="14" fill="#94a3b8"/><rect x="286" y="98" width="18" height="30" fill="#2563eb"/>'
            '<text x="54" y="145" font-size="10" fill="currentColor">Norway</text>'
            '<text x="126" y="145" font-size="10" fill="currentColor">Germany</text>'
            '<text x="198" y="145" font-size="10" fill="currentColor">Spain</text>'
            '<text x="268" y="145" font-size="10" fill="currentColor">Poland</text>'
            '<text x="50" y="16" font-size="10" fill="currentColor">■ 2010 (灰) vs ■ 2024 (蓝): Norway 72%→91% | Germany 24%→58% | Spain 19%→51% | Poland 10%→24%</text>'
            '</svg>'
        ),
        "tr_trap_alert": "静态/双时间点图既要比「纵向增幅（德国与西班牙翻倍以上）」，也要比「横向排名（挪威始终断层第一，波兰垫底）」。",
        "scaffold": [
            "第1段 (改写题干)：The bar chart compares the percentage of electricity derived from renewable energy across four European nations in 2010 and 2024.",
            "第2段 (Overall 必写)：Overall, renewable electricity share rose across all four countries, with Norway maintaining an overwhelming lead and Germany recording the sharpest proportional expansion.",
            "第3段 (领跑组与追赶组)：描写 Norway 高基数稳增 (72%→91%)，以及 Germany (24%→58%) 与 Spain (19%→51%) 均突破半数大关。",
            "第4段 (落后组对比)：指出 Poland 虽翻倍有余 (10%→24%)，但在 2024 年才刚达到德国 2010 年的起始水平。"
        ],
        "collocations": [
            {"phrase": "maintain an overwhelming lead", "zh": "保持压倒性的领先地位"},
            {"phrase": "more than double over the fourteen-year span", "zh": "在十四年间增长超过一倍"},
            {"phrase": "surpass the fifty-percent threshold", "zh": "突破 50% 的大关"},
            {"phrase": "lag considerably behind its counterparts", "zh": "显著落后于其他对比国"}
        ],
    },
    {
        "task_type": "task1",
        "title": "五国家庭月均消费支出结构（静态多维对比表格）",
        "topic_tag": "household_spending",
        "prompt": "The table below gives information on the proportion of monthly household income spent on four categories in five countries in 2023. Summarise the main features and make comparisons where relevant.",
        "visual_kind": "svg",
        "visual_data": (
            '<svg viewBox="0 0 540 242" class="w-full rounded-xl border border-slate-300/60 p-2">'
            '<text x="14" y="18" font-size="11" font-weight="700" fill="currentColor">Monthly Household Income Spent by Category (%, 2023)</text>'
            '<rect x="14" y="28" width="10" height="10" rx="2" fill="#d97706"/><text x="28" y="37" font-size="9.5" fill="currentColor">Food &amp; Groceries</text>'
            '<rect x="132" y="28" width="10" height="10" rx="2" fill="#2563eb"/><text x="146" y="37" font-size="9.5" fill="currentColor">Housing &amp; Utilities</text>'
            '<rect x="262" y="28" width="10" height="10" rx="2" fill="#0d9488"/><text x="276" y="37" font-size="9.5" fill="currentColor">Transport</text>'
            '<rect x="348" y="28" width="10" height="10" rx="2" fill="#7c3aed"/><text x="362" y="37" font-size="9.5" fill="currentColor">Leisure &amp; Education</text>'
            '<line x1="12" y1="48" x2="528" y2="48" stroke="currentColor" stroke-opacity="0.28"/>'
            '<text x="16" y="64" font-size="9.5" font-weight="700" fill="currentColor">Country</text>'
            '<text x="96" y="64" font-size="9.5" font-weight="700" fill="currentColor">Food &amp; Groceries</text>'
            '<text x="206" y="64" font-size="9.5" font-weight="700" fill="currentColor">Housing &amp; Utilities</text>'
            '<text x="322" y="64" font-size="9.5" font-weight="700" fill="currentColor">Transport</text>'
            '<text x="416" y="64" font-size="9.5" font-weight="700" fill="currentColor">Leisure &amp; Educ.</text>'
            '<line x1="12" y1="72" x2="528" y2="72" stroke="currentColor" stroke-opacity="0.22"/>'
            '<text x="16" y="92" font-size="10" font-weight="600" fill="currentColor">Japan</text>'
            '<rect x="96" y="82" width="25.6" height="12" rx="2" fill="#d97706" fill-opacity="0.82"/><text x="162" y="92" font-size="10" fill="currentColor">16%</text>'
            '<rect x="206" y="82" width="54.4" height="12" rx="2" fill="#2563eb" fill-opacity="0.82"/><text x="278" y="92" font-size="10" fill="currentColor">34%</text>'
            '<rect x="322" y="82" width="17.6" height="12" rx="2" fill="#0d9488" fill-opacity="0.82"/><text x="374" y="92" font-size="10" fill="currentColor">11%</text>'
            '<rect x="416" y="82" width="30.4" height="12" rx="2" fill="#7c3aed" fill-opacity="0.82"/><text x="484" y="92" font-size="10" fill="currentColor">19%</text>'
            '<line x1="12" y1="104" x2="528" y2="104" stroke="currentColor" stroke-opacity="0.12"/>'
            '<text x="16" y="124" font-size="10" font-weight="600" fill="currentColor">UK</text>'
            '<rect x="96" y="114" width="22.4" height="12" rx="2" fill="#d97706" fill-opacity="0.82"/><text x="162" y="124" font-size="10" fill="currentColor">14%</text>'
            '<rect x="206" y="114" width="59.2" height="12" rx="2" fill="#2563eb" fill-opacity="0.82"/><text x="278" y="124" font-size="10" fill="currentColor">37%</text>'
            '<rect x="322" y="114" width="22.4" height="12" rx="2" fill="#0d9488" fill-opacity="0.82"/><text x="374" y="124" font-size="10" fill="currentColor">14%</text>'
            '<rect x="416" y="114" width="33.6" height="12" rx="2" fill="#7c3aed" fill-opacity="0.82"/><text x="484" y="124" font-size="10" fill="currentColor">21%</text>'
            '<line x1="12" y1="136" x2="528" y2="136" stroke="currentColor" stroke-opacity="0.12"/>'
            '<text x="16" y="156" font-size="10" font-weight="600" fill="currentColor">Turkey</text>'
            '<rect x="96" y="146" width="51.2" height="12" rx="2" fill="#d97706" fill-opacity="0.82"/><text x="162" y="156" font-size="10" fill="currentColor">32%</text>'
            '<rect x="206" y="146" width="38.4" height="12" rx="2" fill="#2563eb" fill-opacity="0.82"/><text x="278" y="156" font-size="10" fill="currentColor">24%</text>'
            '<rect x="322" y="146" width="19.2" height="12" rx="2" fill="#0d9488" fill-opacity="0.82"/><text x="374" y="156" font-size="10" fill="currentColor">12%</text>'
            '<rect x="416" y="146" width="14.4" height="12" rx="2" fill="#7c3aed" fill-opacity="0.82"/><text x="484" y="156" font-size="10" fill="currentColor">9%</text>'
            '<line x1="12" y1="168" x2="528" y2="168" stroke="currentColor" stroke-opacity="0.12"/>'
            '<text x="16" y="188" font-size="10" font-weight="600" fill="currentColor">Vietnam</text>'
            '<rect x="96" y="178" width="57.6" height="12" rx="2" fill="#d97706" fill-opacity="0.82"/><text x="162" y="188" font-size="10" fill="currentColor">36%</text>'
            '<rect x="206" y="178" width="33.6" height="12" rx="2" fill="#2563eb" fill-opacity="0.82"/><text x="278" y="188" font-size="10" fill="currentColor">21%</text>'
            '<rect x="322" y="178" width="20.8" height="12" rx="2" fill="#0d9488" fill-opacity="0.82"/><text x="374" y="188" font-size="10" fill="currentColor">13%</text>'
            '<rect x="416" y="178" width="17.6" height="12" rx="2" fill="#7c3aed" fill-opacity="0.82"/><text x="484" y="188" font-size="10" fill="currentColor">11%</text>'
            '<line x1="12" y1="200" x2="528" y2="200" stroke="currentColor" stroke-opacity="0.12"/>'
            '<text x="16" y="220" font-size="10" font-weight="600" fill="currentColor">Canada</text>'
            '<rect x="96" y="210" width="20.8" height="12" rx="2" fill="#d97706" fill-opacity="0.82"/><text x="162" y="220" font-size="10" fill="currentColor">13%</text>'
            '<rect x="206" y="210" width="56.0" height="12" rx="2" fill="#2563eb" fill-opacity="0.82"/><text x="278" y="220" font-size="10" fill="currentColor">35%</text>'
            '<rect x="322" y="210" width="25.6" height="12" rx="2" fill="#0d9488" fill-opacity="0.82"/><text x="374" y="220" font-size="10" fill="currentColor">16%</text>'
            '<rect x="416" y="210" width="28.8" height="12" rx="2" fill="#7c3aed" fill-opacity="0.82"/><text x="484" y="220" font-size="10" fill="currentColor">18%</text>'
            '<line x1="12" y1="232" x2="528" y2="232" stroke="currentColor" stroke-opacity="0.24"/>'
            '</svg>'
        ),
        "tr_trap_alert": "静态表格切忌把 20 个数字流水账报一遍！必须按「高收入国住房占大头 vs 发展中国家食品占大头 + 交通支出普遍接近」分组聚类！",
        "scaffold": [
            "第1段 (改写题干)：The table breaks down household expenditure ratios across four living categories in five nations during 2023.",
            "第2段 (Overall 聚类概括)：Overall, Housing dominated budgets in the UK, Canada, and Japan, whereas households in Vietnam and Turkey allocated the largest share to Food.",
            "第3段 (住房与休闲高占比组)：聚合 UK (37%)、Canada (35%)、Japan (34%) 的住房峰值及较高的休闲教育投入 (18%~21%)。",
            "第4段 (食品高占比组与交通共性)：对比 Vietnam (36%) 与 Turkey (32%) 的食品支出约为英加的三倍，同时点出各国 Transport 均集中在 11%~16% 窄区间。"
        ],
        "collocations": [
            {"phrase": "account for the lion's share of household budgets", "zh": "占据家庭预算的最大份额"},
            {"phrase": "allocate roughly a third of income to", "zh": "将大约三分之一的收入分配给……"},
            {"phrase": "cluster within a narrow band between 11% and 16%", "zh": "集中在 11% 至 16% 的窄幅区间内"},
            {"phrase": "exhibit an inverse spending pattern", "zh": "呈现出相反的支出结构模式"}
        ],
    },
    {
        "task_type": "task1",
        "title": "大学图书馆纸质书与电子资源借阅量（交叉趋势柱线概念图）",
        "topic_tag": "education_digital",
        "prompt": "The chart below shows annual borrowing figures (in thousands) for print books, e-books, and audiobooks at a major university library from 2014 to 2024. Summarise the main features and make comparisons where relevant.",
        "visual_kind": "svg",
        "visual_data": (
            '<svg viewBox="0 0 520 245" class="w-full rounded-xl border border-slate-300/60 p-2">'
            '<text x="16" y="18" font-size="11" font-weight="700" fill="currentColor">Annual University Library Borrowings (in thousands, 2014–2024)</text>'
            '<rect x="16" y="27" width="11" height="10" rx="2" fill="#475569"/><text x="31" y="36" font-size="9.5" fill="currentColor">Print Books (k)</text>'
            '<rect x="126" y="27" width="11" height="10" rx="2" fill="#2563eb"/><text x="141" y="36" font-size="9.5" fill="currentColor">E-Books (k)</text>'
            '<rect x="224" y="27" width="11" height="10" rx="2" fill="#16a34a"/><text x="239" y="36" font-size="9.5" fill="currentColor">Audiobooks (k)</text>'
            '<line x1="46" y1="55" x2="496" y2="55" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="3 3"/>'
            '<line x1="46" y1="105" x2="496" y2="105" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="3 3"/>'
            '<line x1="46" y1="155" x2="496" y2="155" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="3 3"/>'
            '<line x1="46" y1="50" x2="46" y2="205" stroke="currentColor" stroke-opacity="0.35"/>'
            '<line x1="46" y1="205" x2="496" y2="205" stroke="currentColor" stroke-opacity="0.35"/>'
            '<text x="38" y="59" font-size="9.5" text-anchor="end" fill="currentColor">300</text>'
            '<text x="38" y="109" font-size="9.5" text-anchor="end" fill="currentColor">200</text>'
            '<text x="38" y="159" font-size="9.5" text-anchor="end" fill="currentColor">100</text>'
            '<text x="38" y="208" font-size="9.5" text-anchor="end" fill="currentColor">0</text>'
            '<rect x="70" y="85" width="22" height="120" rx="2" fill="#475569"/><text x="81" y="80" font-size="9" text-anchor="middle" fill="currentColor">240</text>'
            '<rect x="95" y="172.5" width="22" height="32.5" rx="2" fill="#2563eb"/><text x="106" y="167" font-size="9" text-anchor="middle" fill="currentColor">65</text>'
            '<rect x="120" y="199" width="22" height="6" rx="1" fill="#16a34a"/><text x="131" y="194" font-size="9" text-anchor="middle" fill="currentColor">12</text>'
            '<text x="106" y="224" font-size="10" font-weight="600" text-anchor="middle" fill="currentColor">2014</text>'
            '<rect x="178" y="107.5" width="22" height="97.5" rx="2" fill="#475569"/><text x="189" y="102" font-size="9" text-anchor="middle" fill="currentColor">195</text>'
            '<rect x="203" y="145" width="22" height="60" rx="2" fill="#2563eb"/><text x="214" y="140" font-size="9" text-anchor="middle" fill="currentColor">120</text>'
            '<rect x="228" y="195" width="22" height="10" rx="1" fill="#16a34a"/><text x="239" y="190" font-size="9" text-anchor="middle" fill="currentColor">20</text>'
            '<text x="214" y="224" font-size="10" font-weight="600" text-anchor="middle" fill="currentColor">2017</text>'
            '<rect x="286" y="150" width="22" height="55" rx="2" fill="#475569"/><text x="297" y="145" font-size="9" text-anchor="middle" fill="currentColor">110</text>'
            '<rect x="311" y="97.5" width="22" height="107.5" rx="2" fill="#2563eb"/><text x="322" y="92" font-size="9" text-anchor="middle" fill="currentColor">215</text>'
            '<rect x="336" y="186" width="22" height="19" rx="2" fill="#16a34a"/><text x="347" y="181" font-size="9" text-anchor="middle" fill="currentColor">38</text>'
            '<text x="322" y="224" font-size="10" font-weight="600" text-anchor="middle" fill="currentColor">2020</text>'
            '<rect x="394" y="142.5" width="22" height="62.5" rx="2" fill="#475569"/><text x="405" y="137" font-size="9" text-anchor="middle" fill="currentColor">125</text>'
            '<rect x="419" y="75" width="22" height="130" rx="2" fill="#2563eb"/><text x="430" y="70" font-size="9" text-anchor="middle" fill="currentColor">260</text>'
            '<rect x="444" y="178" width="22" height="27" rx="2" fill="#16a34a"/><text x="455" y="173" font-size="9" text-anchor="middle" fill="currentColor">54</text>'
            '<text x="430" y="224" font-size="10" font-weight="600" text-anchor="middle" fill="currentColor">2024</text>'
            '</svg>'
        ),
        "tr_trap_alert": "注意两个微妙细节：① 单位是 in thousands（写数字必须带 thousand，不能只写 240 books！）；② 纸质书在 2020 触底后到 2024 有小幅回升（110k→125k），点出这一转折直接拉高 TA 分数！",
        "scaffold": [
            "第1段 (改写题干+交代单位)：交代 2014–2024 十年间某高校图书馆三类媒介年借阅次数变化。",
            "第2段 (Overall)：电子书与有声书持续增长，电子书在 2020 年前反超纸质书成为主流；纸质书整体减半但期末略有回暖。",
            "第3段 (数字媒介爆发)：电子书翻了整整四倍 (65,000 → 260,000)；有声书基数虽最小，但相对增幅超过四倍 (12,000 → 54,000)。",
            "第4段 (纸质书先跌后稳)：纸质书从 240,000 腰斩至 2020 年的 110,000 低谷，随后温和反弹至 125,000。"
        ],
        "collocations": [
            {"phrase": "quadruple over the decade", "zh": "在十年间翻了四倍"},
            {"phrase": "plummet to a trough of 110,000", "zh": "暴跌至 11 万的低谷"},
            {"phrase": "stage a modest rebound", "zh": "出现温和反弹"},
            {"phrase": "supplant print volumes as the primary format", "zh": "取代纸质书成为主要借阅形态"}
        ],
    },
    {
        "task_type": "task1",
        "title": "不同年龄段居民每日屏幕休闲时长分布（年龄分层表）",
        "topic_tag": "media_demographics",
        "prompt": "The table below shows the average daily minutes spent by four age groups on broadcast TV, short-form mobile video, and digital reading in 2024. Summarise the main features and make comparisons where relevant.",
        "visual_kind": "svg",
        "visual_data": (
            '<svg viewBox="0 0 540 220" class="w-full rounded-xl border border-slate-300/60 p-2">'
            '<text x="14" y="18" font-size="11" font-weight="700" fill="currentColor">Average Daily Screen Time by Age Group (minutes/day, 2024)</text>'
            '<rect x="14" y="27" width="10" height="10" rx="2" fill="#2563eb"/><text x="28" y="36" font-size="9.5" fill="currentColor">Broadcast TV</text>'
            '<rect x="118" y="27" width="10" height="10" rx="2" fill="#db2777"/><text x="132" y="36" font-size="9.5" fill="currentColor">Short-Form Mobile Video</text>'
            '<rect x="282" y="27" width="10" height="10" rx="2" fill="#16a34a"/><text x="296" y="36" font-size="9.5" fill="currentColor">Digital Reading</text>'
            '<line x1="12" y1="46" x2="528" y2="46" stroke="currentColor" stroke-opacity="0.28"/>'
            '<text x="16" y="62" font-size="9.5" font-weight="700" fill="currentColor">Age Group</text>'
            '<text x="104" y="62" font-size="9.5" font-weight="700" fill="currentColor">Broadcast TV (min)</text>'
            '<text x="248" y="62" font-size="9.5" font-weight="700" fill="currentColor">Short-Form Mobile Video (min)</text>'
            '<text x="418" y="62" font-size="9.5" font-weight="700" fill="currentColor">Digital Reading (min)</text>'
            '<line x1="12" y1="70" x2="528" y2="70" stroke="currentColor" stroke-opacity="0.22"/>'
            '<text x="16" y="92" font-size="10" font-weight="600" fill="currentColor">16–24</text>'
            '<rect x="104" y="82" width="9" height="12" rx="2" fill="#2563eb" fill-opacity="0.82"/><text x="200" y="92" font-size="10" fill="currentColor">18</text>'
            '<rect x="248" y="82" width="57.5" height="12" rx="2" fill="#db2777" fill-opacity="0.82"/><text x="364" y="92" font-size="10" fill="currentColor">115</text>'
            '<rect x="418" y="82" width="12" height="12" rx="2" fill="#16a34a" fill-opacity="0.82"/><text x="492" y="92" font-size="10" fill="currentColor">24</text>'
            '<line x1="12" y1="104" x2="528" y2="104" stroke="currentColor" stroke-opacity="0.12"/>'
            '<text x="16" y="126" font-size="10" font-weight="600" fill="currentColor">25–44</text>'
            '<rect x="104" y="116" width="21" height="12" rx="2" fill="#2563eb" fill-opacity="0.82"/><text x="200" y="126" font-size="10" fill="currentColor">42</text>'
            '<rect x="248" y="116" width="42" height="12" rx="2" fill="#db2777" fill-opacity="0.82"/><text x="364" y="126" font-size="10" fill="currentColor">84</text>'
            '<rect x="418" y="116" width="18" height="12" rx="2" fill="#16a34a" fill-opacity="0.82"/><text x="492" y="126" font-size="10" fill="currentColor">36</text>'
            '<line x1="12" y1="138" x2="528" y2="138" stroke="currentColor" stroke-opacity="0.12"/>'
            '<text x="16" y="160" font-size="10" font-weight="600" fill="currentColor">45–64</text>'
            '<rect x="104" y="150" width="48" height="12" rx="2" fill="#2563eb" fill-opacity="0.82"/><text x="200" y="160" font-size="10" fill="currentColor">96</text>'
            '<rect x="248" y="150" width="22.5" height="12" rx="2" fill="#db2777" fill-opacity="0.82"/><text x="364" y="160" font-size="10" fill="currentColor">45</text>'
            '<rect x="418" y="150" width="15.5" height="12" rx="2" fill="#16a34a" fill-opacity="0.82"/><text x="492" y="160" font-size="10" fill="currentColor">31</text>'
            '<line x1="12" y1="172" x2="528" y2="172" stroke="currentColor" stroke-opacity="0.12"/>'
            '<text x="16" y="194" font-size="10" font-weight="600" fill="currentColor">65+</text>'
            '<rect x="104" y="184" width="84" height="12" rx="2" fill="#2563eb" fill-opacity="0.82"/><text x="200" y="194" font-size="10" fill="currentColor">168</text>'
            '<rect x="248" y="184" width="11" height="12" rx="2" fill="#db2777" fill-opacity="0.82"/><text x="364" y="194" font-size="10" fill="currentColor">22</text>'
            '<rect x="418" y="184" width="14" height="12" rx="2" fill="#16a34a" fill-opacity="0.82"/><text x="492" y="194" font-size="10" fill="currentColor">28</text>'
            '<line x1="12" y1="208" x2="528" y2="208" stroke="currentColor" stroke-opacity="0.24"/>'
            '</svg>'
        ),
        "tr_trap_alert": "抓两条清晰的年龄梯度主线：传统电视时长随年龄正相关递增（18→168），短视频随年龄负相关递减（115→22），数字阅读各年龄段最均衡（24~36）。",
        "scaffold": [
            "第1段 (改写题干)：概括四个年龄段在三类屏幕媒介上的日均耗时。",
            "第2段 (Overall)：媒介偏好呈现鲜明的代际分化——年长群体高度集中于电视，青年群体主导短视频，而数字阅读跨代差异最小。",
            "第3段 (电视与短视频剪刀差)：对比 65+ 岁看电视 (168分钟，接近青年组 18 分钟的十倍) 与 16–24 岁刷短视频 (115分钟)。",
            "第4段 (数字阅读稳态)：指出 Digital Reading 在 25–44 岁达峰值 36 分钟，全年龄段均稳定在半小时上下。"
        ],
        "collocations": [
            {"phrase": "display a stark generational divide", "zh": "呈现出鲜明的代际分化"},
            {"phrase": "increase progressively with age", "zh": "随年龄增长而递进上升"},
            {"phrase": "show an inverse correlation with age", "zh": "与年龄呈负相关"},
            {"phrase": "remain relatively uniform across all cohorts", "zh": "在各年龄群体间保持相对均匀"}
        ],
    },
    {
        "task_type": "task1",
        "title": "市政雨水收集与中水净化循环系统（工序流程图）",
        "topic_tag": "process_diagram",
        "prompt": "The diagram below illustrates the stages involved in a municipal rainwater harvesting and greywater recycling system. Summarise the main features and describe the process.",
        "visual_kind": "svg",
        "visual_data": (
            '<svg viewBox="0 0 360 135" class="w-full rounded-xl border border-slate-300/60 p-2">'
            '<rect x="8" y="18" width="76" height="36" rx="6" fill="#dbeafe" stroke="#2563eb"/><text x="15" y="40" font-size="9.5" fill="#1e3a8a">1. Roof Gutter</text>'
            '<text x="88" y="40" font-size="12" fill="currentColor">→</text>'
            '<rect x="102" y="18" width="80" height="36" rx="6" fill="#dbeafe" stroke="#2563eb"/><text x="108" y="40" font-size="9.5" fill="#1e3a8a">2. Leaf Mesh</text>'
            '<text x="186" y="40" font-size="12" fill="currentColor">→</text>'
            '<rect x="200" y="18" width="82" height="36" rx="6" fill="#dbeafe" stroke="#2563eb"/><text x="206" y="40" font-size="9.5" fill="#1e3a8a">3. Settling Tank</text>'
            '<text x="240" y="68" font-size="12" fill="currentColor">↓</text>'
            '<rect x="195" y="76" width="152" height="40" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="203" y="99" font-size="9.5" fill="#14532d">4. Sand &amp; UV Steriliser</text>'
            '<text x="176" y="99" font-size="12" fill="currentColor">←</text>'
            '<rect x="12" y="76" width="158" height="40" rx="6" fill="#fef3c7" stroke="#d97706"/><text x="18" y="99" font-size="9.5" fill="#78350f">5. Irrigation &amp; Toilet Flush</text>'
            '</svg>'
        ),
        "tr_trap_alert": "流程图三大拿分关键：① Overall 交代总共有 5 个线性步骤（起点屋顶收集，终点非饮用回用）；② 全程主导使用「一般现在时被动语态（is channelled / are filtered out）」；③ 用工序衔接词替代机械的 First, Second。",
        "scaffold": [
            "第1段 (改写题干)：The flow diagram depicts how urban rainwater is collected, purified, and distributed for non-potable domestic use.",
            "第2段 (Overall)：Overall, the linear process comprises five main stages, beginning with rooftop runoff capture and culminating in secondary household supply.",
            "第3段 (物理初滤阶段 1~3)：雨水经屋檐排水沟汇集 (is channelled through roof gutters)，穿过金属滤网拦截落叶碎屑，再入沉淀池使泥沙沉降。",
            "第4段 (深度消毒与回用阶段 4~5)：上清液泵入砂滤层与紫外线杀菌器去除微生物，最终输送至园林灌溉与冲厕管网。"
        ],
        "collocations": [
            {"phrase": "comprise five sequential stages", "zh": "包含五个连续的阶段"},
            {"phrase": "trap coarse debris and fallen leaves", "zh": "拦截粗大杂物与落叶"},
            {"phrase": "undergo sand filtration and ultraviolet sterilisation", "zh": "经过砂滤与紫外线杀菌处理"},
            {"phrase": "be redistributed for non-potable applications", "zh": "被重新分配用于非饮用用途"}
        ],
    },
    {
        "task_type": "task1",
        "title": "海滨旧货运港区改造前后布局对比（地图题方位变迁图）",
        "topic_tag": "map_redevelopment",
        "prompt": "The plan below compares the layout of Portside Harbour in 1995 with its redeveloped layout today. Summarise the main features and make comparisons where relevant.",
        "visual_kind": "svg",
        "visual_data": (
            '<svg viewBox="0 0 580 282" class="w-full rounded-xl border border-slate-300/60 p-2">'
            '<text x="14" y="20" font-size="11" font-weight="700" fill="currentColor">Portside Harbour Layout: 1995 vs Present Day</text>'
            '<g transform="translate(290,22)">'
            '<circle cx="0" cy="0" r="14" fill="none" stroke="currentColor" stroke-opacity="0.35"/>'
            '<line x1="0" y1="-12" x2="0" y2="12" stroke="currentColor" stroke-width="1.2"/>'
            '<line x1="-12" y1="0" x2="12" y2="0" stroke="currentColor" stroke-width="1.2"/>'
            '<polygon points="0,-14 -3,-7 3,-7" fill="#2563eb"/>'
            '<text x="0" y="-16" font-size="8.5" font-weight="700" text-anchor="middle" fill="#2563eb">N</text>'
            '<text x="18" y="3" font-size="8" text-anchor="middle" fill="currentColor">E</text>'
            '<text x="0" y="22" font-size="8" text-anchor="middle" fill="currentColor">S</text>'
            '<text x="-18" y="3" font-size="8" text-anchor="middle" fill="currentColor">W</text>'
            '</g>'
            '<g transform="translate(12,48)">'
            '<rect x="0" y="0" width="264" height="224" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2"/>'
            '<path d="M 142,0 L 264,0 L 264,104 L 166,104 L 142,68 Z" fill="#dbeafe" stroke="#60a5fa" stroke-width="1"/>'
            '<text x="208" y="22" font-size="9" font-weight="700" text-anchor="middle" fill="#1d4ed8">Harbour Basin (Sea)</text>'
            '<rect x="10" y="8" width="84" height="18" rx="4" fill="#334155"/>'
            '<text x="52" y="20" font-size="9.5" font-weight="700" text-anchor="middle" fill="#ffffff">1995 Layout</text>'
            '<rect x="12" y="36" width="118" height="58" rx="5" fill="#e2e8f0" stroke="#64748b"/>'
            '<text x="71" y="58" font-size="9" font-weight="700" text-anchor="middle" fill="#0f172a">Fish Processing</text>'
            '<text x="71" y="71" font-size="9" font-weight="700" text-anchor="middle" fill="#0f172a">Factory &amp; Cranes</text>'
            '<text x="71" y="85" font-size="8" text-anchor="middle" fill="#475569">(North-West)</text>'
            '<rect x="156" y="42" width="98" height="48" rx="4" fill="#cbd5e1" stroke="#475569"/>'
            '<text x="205" y="61" font-size="9" font-weight="700" text-anchor="middle" fill="#0f172a">Cargo Pier</text>'
            '<text x="205" y="74" font-size="8.5" text-anchor="middle" fill="#334155">(Freight Ships · NE)</text>'
            '<line x1="8" y1="118" x2="246" y2="118" stroke="#475569" stroke-width="3" stroke-dasharray="6 4"/>'
            '<text x="126" y="133" font-size="9" font-weight="700" text-anchor="middle" fill="#334155">Freight Railway Line (Central)</text>'
            '<rect x="12" y="146" width="116" height="64" rx="5" fill="#fef3c7" stroke="#d97706"/>'
            '<text x="70" y="172" font-size="9" font-weight="700" text-anchor="middle" fill="#78350f">Timber Storage</text>'
            '<text x="70" y="185" font-size="9" font-weight="700" text-anchor="middle" fill="#78350f">Warehouses</text>'
            '<text x="70" y="199" font-size="8" text-anchor="middle" fill="#92400e">(South-West)</text>'
            '<rect x="140" y="146" width="112" height="64" rx="5" fill="#f1f5f9" stroke="#64748b" stroke-dasharray="4 3"/>'
            '<text x="196" y="174" font-size="9" font-weight="700" text-anchor="middle" fill="#1e293b">Unpaved Lorry</text>'
            '<text x="196" y="187" font-size="9" font-weight="700" text-anchor="middle" fill="#1e293b">Car Park</text>'
            '<text x="196" y="200" font-size="8" text-anchor="middle" fill="#475569">(South-East)</text>'
            '</g>'
            '<g transform="translate(304,48)">'
            '<rect x="0" y="0" width="264" height="224" rx="8" fill="#f8fafc" stroke="#60a5fa" stroke-width="1.2"/>'
            '<path d="M 142,0 L 264,0 L 264,104 L 166,104 L 142,68 Z" fill="#dbeafe" stroke="#3b82f6" stroke-width="1"/>'
            '<text x="208" y="22" font-size="9" font-weight="700" text-anchor="middle" fill="#1d4ed8">Harbour Basin (Sea)</text>'
            '<rect x="10" y="8" width="96" height="18" rx="4" fill="#2563eb"/>'
            '<text x="58" y="20" font-size="9.5" font-weight="700" text-anchor="middle" fill="#ffffff">Present Layout</text>'
            '<rect x="12" y="36" width="118" height="58" rx="5" fill="#e0e7ff" stroke="#4f46e5"/>'
            '<text x="71" y="58" font-size="9" font-weight="700" text-anchor="middle" fill="#1e1b4b">Maritime Museum</text>'
            '<text x="71" y="71" font-size="9" font-weight="700" text-anchor="middle" fill="#1e1b4b">&amp; Public Plaza</text>'
            '<text x="71" y="85" font-size="8" text-anchor="middle" fill="#4338ca">(North-West)</text>'
            '<rect x="156" y="42" width="98" height="48" rx="4" fill="#e0f2fe" stroke="#0284c7"/>'
            '<text x="205" y="61" font-size="9" font-weight="700" text-anchor="middle" fill="#0c4a6e">Yacht Marina &amp;</text>'
            '<text x="205" y="74" font-size="8.5" font-weight="700" text-anchor="middle" fill="#0369a1">Ferry Terminal (NE)</text>'
            '<line x1="8" y1="118" x2="246" y2="118" stroke="#2563eb" stroke-width="2.8"/>'
            '<circle cx="64" cy="118" r="3.5" fill="#2563eb"/><circle cx="152" cy="118" r="3.5" fill="#2563eb"/><circle cx="228" cy="118" r="3.5" fill="#2563eb"/>'
            '<text x="126" y="133" font-size="9" font-weight="700" text-anchor="middle" fill="#1d4ed8">Passenger Tramway (Central)</text>'
            '<rect x="12" y="146" width="116" height="64" rx="5" fill="#fce7f3" stroke="#db2777"/>'
            '<text x="70" y="172" font-size="9" font-weight="700" text-anchor="middle" fill="#831843">Waterfront</text>'
            '<text x="70" y="185" font-size="9" font-weight="700" text-anchor="middle" fill="#831843">Apartments &amp; Cafes</text>'
            '<text x="70" y="199" font-size="8" text-anchor="middle" fill="#9d174d">(South-West)</text>'
            '<rect x="140" y="146" width="112" height="64" rx="5" fill="#dcfce7" stroke="#16a34a"/>'
            '<text x="196" y="172" font-size="9" font-weight="700" text-anchor="middle" fill="#14532d">Pedestrian Park</text>'
            '<text x="196" y="185" font-size="9" font-weight="700" text-anchor="middle" fill="#14532d">&amp; Cycle Track</text>'
            '<text x="196" y="199" font-size="8" text-anchor="middle" fill="#15803d">(South-East)</text>'
            '</g>'
            '</svg>'
        ),
        "tr_trap_alert": "地图题必考四类方位与改造动词：拆除（demolished / cleared）、改建（converted / repurposed into）、新建（constructed）、保留升级（adapted）；Overall 必须点出“从重工业货运港彻底转型为商住休闲滨水区”。",
        "scaffold": [
            "第1段 (改写题干)：The comparison map/matrix illustrates the transformation of Portside Harbour from 1995 to the present day.",
            "第2段 (Overall 性质剧变)：Overall, the harbour has undergone complete de-industrialisation, shifting from a freight and fishing hub into a pedestrian-friendly residential and recreational waterfront.",
            "第3段 (北区与中轴交通改造)：西北鱼类加工厂被改建为海事博物馆与广场；东北货运码头转型为游艇港；中央货运铁路被巧妙改造（repurposed）为有轨电车线。",
            "第4段 (南区商住绿化升级)：西南木材仓库拆除新建滨水公寓与咖啡馆；东南货车停车场被辟为步行公园与自行车道。"
        ],
        "collocations": [
            {"phrase": "undergo sweeping urban regeneration", "zh": "经历了彻底的城市更新改造"},
            {"phrase": "be demolished to make way for", "zh": "被拆除以为……腾出空间"},
            {"phrase": "be repurposed into a passenger tramway", "zh": "被改造复用为客运有轨电车线"},
            {"phrase": "shift from heavy freight handling to public recreation", "zh": "从重型货运转向公共休闲"}
        ],
    },

    # ==================== TASK 2 (7 sets · 40 min / 250+ words) ====================
    {
        "task_type": "task2",
        "title": "公共财政预算：优先投资铁路还是公路（rather than 比较陷阱）",
        "topic_tag": "government_spending",
        "prompt": "Some people think governments should spend public money on railways rather than roads. To what extent do you agree or disagree?",
        "visual_kind": "none",
        "visual_data": "",
        "tr_trap_alert": "核心扣题点在比较短语 rather than（预算优先级取舍）！若只写两段高铁好处、完全不提公路为何不能被砍掉，TR 直接掉到 5.5！必须在对比中论证“城际通勤重点倾斜铁路，但末端物流与偏远地区仍离不开公路维护”。",
        "scaffold": [
            "第1段 (引入+明确均衡立场)：改写争议，亮明观点——大都市走廊理应优先向高运量铁路倾斜，但完全忽视公路基础设施并不现实。",
            "第2段 (论证铁路优先性)：从运力效率与减排切入——单条电气化铁路运力相当于多车道高速，可有效缓解城际拥堵与人均碳排。",
            "第3段 (论证公路不可替代性)：正面回应 rather than——铁路受固定轨道限制，生鲜门到门物流（door-to-door freight）、应急救护及低密度乡村仍依赖公路网。",
            "第4段 (结论段)：重申“干线重铁 + 支线养路”的互补预算分配原则。"
        ],
        "collocations": [
            {"phrase": "channel fiscal resources into mass transit", "zh": "将财政资源投入大容量公共交通"},
            {"phrase": "alleviate inter-city gridlock", "zh": "缓解城际严重交通拥堵"},
            {"phrase": "remain indispensable for last-mile logistics", "zh": "对最后一公里物流仍不可或缺"},
            {"phrase": "strike a pragmatic budgetary balance", "zh": "达成务实的预算平衡"},
            {"phrase": "lower per-capita carbon footprints", "zh": "降低人均碳足迹"}
        ],
    },
    {
        "task_type": "task2",
        "title": "远程居家办公的利弊权衡（outweigh 权重对比题）",
        "topic_tag": "work_technology",
        "prompt": "In many industries, employees are increasingly permitted to work from home for part or all of the week. Do the advantages of this trend outweigh the disadvantages?",
        "visual_kind": "none",
        "visual_data": "",
        "tr_trap_alert": "Do A outweigh B 题型严禁做成“一半利一半弊和稀泥”！必须明确哪一边分量更重，最佳结构是「第2段承认弊端（新人指导难与工作生活边界模糊）并指出可通过混合办公化解 + 第3段重锤压倒性优势（省通勤时间、扩大人才池）」。",
        "scaffold": [
            "第1段 (引入+明确净收益大于弊端)：远程办公虽带来协作摩擦，但其对个人福祉与企业效率的净收益显著占优。",
            "第2段 (让步承认弊端)：初级员工缺乏耳濡目染的隐性学习机会（informal mentorship），且居家易导致随时在线的职业倦怠。",
            "第3段 (核心优势压过弊端)：每天省下两小时无效通勤释放了深度专注力，企业也能跨越地理限制招募人才并削减高昂租金。",
            "第4段 (结论)：弊端可通过每周两天的混合办公（hybrid schedules）弥补，因此整体利远大于弊。"
        ],
        "collocations": [
            {"phrase": "eliminate unproductive daily commuting", "zh": "消除无产出的日常通勤"},
            {"phrase": "blur the boundary between professional duties and private life", "zh": "模糊职业职责与私人生活的边界"},
            {"phrase": "erode spontaneous mentorship for junior staff", "zh": "削弱对初级员工的自发指导"},
            {"phrase": "tap into a geographically diverse talent pool", "zh": "发掘跨地域的多元人才池"},
            {"phrase": "adopt structured hybrid working arrangements", "zh": "采用结构化的混合办公制度"}
        ],
    },
    {
        "task_type": "task2",
        "title": "大学教育目的：职场实用技能还是纯粹学术探索（双边讨论题）",
        "topic_tag": "higher_education",
        "prompt": "Some people believe universities should focus on providing graduates with workplace skills, while others think universities should pursue academic knowledge for its own sake. Discuss both these views and give your own opinion.",
        "visual_kind": "none",
        "visual_data": "",
        "tr_trap_alert": "Discuss both views + opinion 必须做到三碗水端平：甲方观点独立一段说明合理性、乙方观点独立一段说明合理性、自己的融合立场清晰贯穿结尾（切忌在甲方段一上来就把甲方骂得体无完肤，那是单边驳论文不是双边讨论！）。",
        "scaffold": [
            "第1段 (引入双边+亮明己见)：概述职业导向派与纯学术派之争，提出高等教育应在夯实批判性思维底座的同时嵌入职业衔接。",
            "第2段 (共情甲方 · 就业导向合理性)：学费高企与技术迭代快，学生期待获得可迁移技能以偿还学贷并填补产业缺口。",
            "第3段 (共情乙方 · 基础学科价值)：历史、哲学与基础物理虽无即时商业回报，却是突破性创新的源头活水；过窄的职业培训很快会因自动化过时。",
            "第4段 (个人综合结论)：大学不应沦为短期技校，培养底层研究与思辨能力才是最持久的职业竞争力。"
        ],
        "collocations": [
            {"phrase": "equip graduates with marketable competencies", "zh": "赋予毕业生具市场竞争力的能力"},
            {"phrase": "pursue foundational inquiry independent of commercial gain", "zh": "独立于短期商业利益开展基础探索"},
            {"phrase": "become obsolete amid rapid automation", "zh": "在快速自动化浪潮中变得过时"},
            {"phrase": "cultivate transferable analytical rigour", "zh": "培养可迁移的严谨分析能力"},
            {"phrase": "bridge ivory-tower research and industry demands", "zh": "架起象牙塔研究与产业需求的桥梁"}
        ],
    },
    {
        "task_type": "task2",
        "title": "提高化石燃料税能否真正解决环境污染（政策有效性思辨）",
        "topic_tag": "environment_policy",
        "prompt": "Increasing the price of petrol and other fossil fuels through higher taxes is the best way to solve growing traffic and air pollution problems. To what extent do you agree or disagree?",
        "visual_kind": "none",
        "visual_data": "",
        "tr_trap_alert": "紧盯题干最高级限定词 the best way！面对“A 是解决 B 的最佳方法”，最高效的 7+ 破题法是：「承认燃油税有短期价格抑制作用，但由于通勤刚需缺乏弹性，若不配套平价公共交通与清洁能源补贴，单靠加税既低效又有失公平」。",
        "scaffold": [
            "第1段 (引入+反驳“单一最佳论”)：燃油税是必要的价格信号工具，但绝非单打独斗的“最佳方案”。",
            "第2段 (燃油税的局限性)：在缺乏公交覆盖的郊区，驾车上班属于刚性需求（inelastic demand），单纯加税只会加重中低收入家庭负担却难以减少车流。",
            "第3段 (真正治本的组合拳)：只有将税收专款投入扩建地铁电动公交网、完善充电桩与清洁技术研发，市民才有可行的低碳替代选项。",
            "第4段 (结论)：税收惩罚必须与绿色基建激励并行，方能根治拥堵与雾霾。"
        ],
        "collocations": [
            {"phrase": "act as a financial deterrent against wasteful driving", "zh": "充当抑制非必要驾车的经济威慑"},
            {"phrase": "exhibit low price elasticity among rural commuters", "zh": "在远郊通勤群体中表现出低价格弹性"},
            {"phrase": "impose a disproportionate burden on low-income households", "zh": "给低收入家庭造成不成比例的负担"},
            {"phrase": "provide viable low-carbon alternatives", "zh": "提供切实可行的低碳替代方案"},
            {"phrase": "hypothecate fuel tax revenues for public transit", "zh": "将燃油税收入专款用于公共交通"}
        ],
    },
    {
        "task_type": "task2",
        "title": "城市老建筑保护还是推倒建现代住宅（城市化与文化遗产）",
        "topic_tag": "urban_heritage",
        "prompt": "In many rapidly growing cities, historic buildings are being demolished to make room for modern housing and commercial blocks. To what extent should historic architecture be preserved when housing shortages are severe?",
        "visual_kind": "none",
        "visual_data": "",
        "tr_trap_alert": "切忌写成非黑即白的“全拆”或“全保”！高分关键是提出分级分类方案（selective preservation & adaptive reuse）：核心地标严格保护以留住城市记忆，无结构价值的破败旧房则改造开发或保留立面内部现代化。",
        "scaffold": [
            "第1段 (引入矛盾+分级保护立场)：在住房危机下盲目冻结一切老旧街区并不明智，应实行分级保护与适应性改造。",
            "第2段 (核心历史建筑不可再生的价值)：地标古建承载城市文化认同（cultural continuity）并带动文旅经济，一旦推平便是永久损失。",
            "第3段 (民生居住权与适应性改造)：部分年久失修、缺乏通风抗震能力的一般旧房占用稀缺市中心土地，可通过外立面保留+内部高密度改造兼顾居住容量。",
            "第4段 (结论)：用科学分级评估取代一刀切拆留。"
        ],
        "collocations": [
            {"phrase": "embody irreplaceable architectural heritage", "zh": "承载不可替代的建筑遗产"},
            {"phrase": "foster a shared sense of civic identity", "zh": "培育共同的城市归属与认同感"},
            {"phrase": "alleviate acute urban housing shortages", "zh": "缓解严峻的城市住房短缺"},
            {"phrase": "embrace adaptive reuse of heritage facades", "zh": "采用历史建筑立面的适应性活化复用"},
            {"phrase": "prevent cities from becoming homogeneous concrete jungles", "zh": "防止城市沦为千篇一律的水泥森林"}
        ],
    },
    {
        "task_type": "task2",
        "title": "延长监禁刑期还是教育改造更能降低再犯率（犯罪与司法）",
        "topic_tag": "crime_justice",
        "prompt": "Research suggests that many released prisoners commit further crimes. What are the main causes of reoffending, and what measures can effectively reduce it?",
        "visual_kind": "none",
        "visual_data": "",
        "tr_trap_alert": "这是「原因 + 解决方案（Causes & Solutions）」双问题题型！两个问题必须各占一个饱满主体段，且第3段的措施必须与第2段指出的原因一一咬合对应！",
        "scaffold": [
            "第1段 (引入现象)：概述刑满释放人员高再犯率（recidivism）源于技能脱节与社会污名化，需靠狱内技能培训与就业帮扶破解。",
            "第2段 (剖析两大核心成因)：① 服刑期间与数字社会脱节且缺乏谋生技能；② 犯罪记录标签导致求职屡屡碰壁，被迫重回犯罪圈子。",
            "第3段 (针对性治本对策)：① 狱内开设电工、编程等认证职业培训与心理矫治；② 对雇佣轻罪刑满人员的企业给予过渡期税务减免，建立社区中途宿舍。",
            "第4段 (结论)：惩罚与社会再融入并重才能切断再犯恶性循环。"
        ],
        "collocations": [
            {"phrase": "curb high rates of recidivism", "zh": "遏制高企的再次犯罪率"},
            {"phrase": "face entrenched social stigma in the job market", "zh": "在求职市场面临根深蒂固的社会污名"},
            {"phrase": "deliver accredited vocational training behind bars", "zh": "在服刑期间提供有资质认证的职业培训"},
            {"phrase": "facilitate smooth reintegration into law-abiding society", "zh": "促进平稳重新融入守法社会"},
            {"phrase": "break the vicious cycle of marginalisation", "zh": "打破边缘化的恶性循环"}
        ],
    },
    {
        "task_type": "task2",
        "title": "算法个性化新闻推送对公众认知的影响（媒体与信息茧房）",
        "topic_tag": "media_algorithms",
        "prompt": "Today, most people consume news curated by social media algorithms rather than traditional newspapers or television broadcasts. Is this a positive or negative development?",
        "visual_kind": "none",
        "visual_data": "",
        "tr_trap_alert": "Positive or Negative 题型要避免只骂不夸显得片面：先简要肯定算法推送在突发公共事件中的即时触达优势，再深入批判“点击率导向诱发耸人听闻标题党与回音室极化”，得出整体弊大于利的深刻判断。",
        "scaffold": [
            "第1段 (引入+定调倾向消极)：算法分发虽提升了资讯获取便利度，但其对信息真实性与公共理性的侵蚀使其整体偏向消极。",
            "第2段 (承认局部积极面)：打破传统媒体时段限制，能根据专业兴趣定制行业动态并即时推送灾害预警。",
            "第3段 (剖析深层消极后果)：算法优化停留时长而非事实核查，助长情绪化谣言传播，并将读者困在“信息茧房（echo chambers）”中加剧社会偏见对立。",
            "第4段 (结论)：除非强化算法透明度与公民媒介素养，否则个性化喂养将持续窄化公众视野。"
        ],
        "collocations": [
            {"phrase": "trap users inside ideological echo chambers", "zh": "将用户困在观念回音室（信息茧房）中"},
            {"phrase": "prioritise sensational clickbait over editorial verification", "zh": "将耸人听闻的标题党置于编辑核实之上"},
            {"phrase": "amplify societal polarisation", "zh": "加剧社会两极分化"},
            {"phrase": "democratise instant access to breaking news", "zh": "使突发新闻的即时获取大众化"},
            {"phrase": "foster critical media literacy among citizens", "zh": "培养公民的批判性媒介素养"}
        ],
    },
]
