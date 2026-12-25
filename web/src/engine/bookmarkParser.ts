import type {
  BookmarkScopeStageId,
  LessonIndexEntry,
  ResourcePlatform,
  ResourceSkillTag,
} from '../types/curriculum';

export interface ParsedShareBookmark {
  cleanUrl: string;
  title: string;
  platform: ResourcePlatform;
  recommendedStageId: BookmarkScopeStageId;
  recommendedLessonId?: string;
  recommendedSkillTag: ResourceSkillTag;
  matchReason: string;
}

const KEYWORD_RULES: Array<{
  keywords: string[];
  stageId: BookmarkScopeStageId;
  lessonId?: string;
  skillTag: ResourceSkillTag;
  reason: string;
}> = [
  {
    keywords: ['连读', '吞音', '失爆', '重音', '音标', '发音'],
    stageId: 'stage_1',
    lessonId: 'L1.1',
    skillTag: 'listening',
    reason: '识别到语音连读/辨音关键词 ➔ 推荐挂载 L1.1 听说语音底盘',
  },
  {
    keywords: ['自然拼读', '音节', '背单词', '长难词'],
    stageId: 'stage_1',
    lessonId: 'L1.2',
    skillTag: 'grammar_vocab',
    reason: '识别到音节背词法关键词 ➔ 推荐挂载 L1.2 音节切词法',
  },
  {
    keywords: ['词根', '词缀', '前缀', '后缀'],
    stageId: 'stage_1',
    lessonId: 'L1.3',
    skillTag: 'grammar_vocab',
    reason: '识别到词根词缀关键词 ➔ 推荐挂载 L1.3 高频词根词缀倍增器',
  },
  {
    keywords: ['主谓宾', '简单句', '句子主干', '五种基本句型', '句子结构'],
    stageId: 'stage_1',
    lessonId: 'L1.4',
    skillTag: 'grammar_vocab',
    reason: '识别到基础句型关键词 ➔ 推荐挂载 L1.4 英文句子的脊椎骨',
  },
  {
    keywords: ['介词短语', '后置定语', '括号法'],
    stageId: 'stage_1',
    lessonId: 'L1.5',
    skillTag: 'grammar_vocab',
    reason: '识别到介词修饰关键词 ➔ 推荐挂载 L1.5 句子的括号挂件',
  },
  {
    keywords: ['时态', '过去时', '现在完成时'],
    stageId: 'stage_1',
    lessonId: 'L1.6',
    skillTag: 'grammar_vocab',
    reason: '识别到时态关键词 ➔ 推荐挂载 L1.6 雅思三大生死时态',
  },
  {
    keywords: ['数字', '邮编', '电话', '金额', '日期', '星期', '月份'],
    stageId: 'stage_1',
    lessonId: 'L1.7',
    skillTag: 'listening',
    reason: '识别到听力数字日期关键词 ➔ 推荐挂载 L1.7 听力数字邮编底盘',
  },
  {
    keywords: ['定语从句', 'which', '先行词', '关系代词'],
    stageId: 'stage_2',
    lessonId: 'L2.1',
    skillTag: 'grammar_vocab',
    reason: '识别到定语从句关键词 ➔ 推荐挂载 L2.1 定语从句拆解',
  },
  {
    keywords: ['名词性从句', '主语从句', '宾语从句', '同位语从句'],
    stageId: 'stage_2',
    lessonId: 'L2.2',
    skillTag: 'grammar_vocab',
    reason: '识别到名词性/同位语从句关键词 ➔ 推荐挂载 L2.2 名词性从句',
  },
  {
    keywords: ['让步', '转折', 'although', 'while', '长难句'],
    stageId: 'stage_2',
    lessonId: 'L2.3',
    skillTag: 'grammar_vocab',
    reason: '识别到长难句/让步转折关键词 ➔ 推荐挂载 L2.3 让步转折黄金逻辑',
  },
  {
    keywords: ['非谓语', '分词', '伴随状语'],
    stageId: 'stage_2',
    lessonId: 'L2.4',
    skillTag: 'grammar_vocab',
    reason: '识别到非谓语分词关键词 ➔ 推荐挂载 L2.4 分词浓缩器',
  },
  {
    keywords: ['被动语态', '形式主语'],
    stageId: 'stage_2',
    lessonId: 'L2.5',
    skillTag: 'grammar_vocab',
    reason: '识别到被动语态/形式主语关键词 ➔ 推荐挂载 L2.5 客观学术腔',
  },
  {
    keywords: ['倒装', '强调句', '插入语'],
    stageId: 'stage_3',
    lessonId: 'L3.2',
    skillTag: 'reading',
    reason: '识别到倒装/强调/插入语关键词 ➔ 推荐挂载第三阶 L3.2 学术长句定位破拆',
  },
  {
    keywords: ['租房', '语料库', '场景词', '住宿', 'part1', 'part 1'],
    stageId: 'stage_2',
    lessonId: 'L2.7',
    skillTag: 'listening',
    reason: '识别到听力生存场景词 ➔ 推荐挂载 L2.7 租房住宿精听',
  },
  {
    keywords: ['干扰项', '听力转折', '自我修正'],
    stageId: 'stage_2',
    lessonId: 'L2.12',
    skillTag: 'listening',
    reason: '识别到听力干扰项关键词 ➔ 推荐挂载 L2.12 干扰项排雷总决战',
  },
  {
    keywords: ['同义替换', '考点词', '同义改写'],
    stageId: 'stage_3',
    lessonId: 'L3.1',
    skillTag: 'reading',
    reason: '识别到阅读同义替换关键词 ➔ 推荐挂载 L3.1 四大同义替换套路',
  },
  {
    keywords: ['summary', '阅读填空', '摘要填空'],
    stageId: 'stage_3',
    lessonId: 'L3.3',
    skillTag: 'reading',
    reason: '识别到阅读填空题关键词 ➔ 推荐挂载 L3.3 Summary/句子填空题',
  },
  {
    keywords: ['not given', 'tfng', '判断题', 'true', 'false', '真假未提及'],
    stageId: 'stage_3',
    lessonId: 'L3.5',
    skillTag: 'reading',
    reason: '识别到阅读判断题关键词 ➔ 推荐挂载 L3.5 NOT GIVEN 防脑补课',
  },
  {
    keywords: ['heading', '段落大意', '主旨题'],
    stageId: 'stage_3',
    lessonId: 'L3.6',
    skillTag: 'reading',
    reason: '识别到段落主旨题关键词 ➔ 推荐挂载 L3.6 List of Headings',
  },
  {
    keywords: ['断子绝孙', '段落细节', '段落匹配', '人名配对', 'matching'],
    stageId: 'stage_3',
    lessonId: 'L3.7',
    skillTag: 'reading',
    reason: '识别到阅读乱序配对题关键词 ➔ 推荐挂载 L3.7 段落细节信息配对',
  },
  {
    keywords: ['平行阅读', '定位词', '扫读', '阅读技巧'],
    stageId: 'stage_3',
    lessonId: 'L3.11',
    skillTag: 'reading',
    reason: '识别到平行阅读法关键词 ➔ 推荐挂载 L3.11 平行阅读法实战',
  },
  {
    keywords: ['地图题', '方位词', '听力地图'],
    stageId: 'stage_4',
    lessonId: 'L4.1',
    skillTag: 'listening',
    reason: '识别到听力地图题关键词 ➔ 推荐挂载第四阶 L4.1 听力地图方位课',
  },
  {
    keywords: ['听力同义', '听力转换', '听力选择', '听力单选', '听力多选', '听力配对'],
    stageId: 'stage_4',
    lessonId: 'L4.4',
    skillTag: 'listening',
    reason: '识别到听力选择与同义转换关键词 ➔ 推荐挂载第四阶 L4.4 听力单多选破局',
  },
  {
    keywords: ['part4', 'part 4', 'part3', '学术听力', '路标词', '信号词'],
    stageId: 'stage_4',
    lessonId: 'L4.7',
    skillTag: 'listening',
    reason: '识别到听力 Part 3/4 关键词 ➔ 推荐挂载第四阶 L4.7 学术讲座路标词',
  },
  {
    keywords: ['小作文', 'task1', 'task 1', '折线图', '柱状图', '饼图', 'overall'],
    stageId: 'stage_5',
    lessonId: 'L5.1',
    skillTag: 'writing',
    reason: '识别到图表小作文关键词 ➔ 推荐挂载第五阶 L5.1 小作文 Overall',
  },
  {
    keywords: ['流程图', '写作地图', '地图变迁', '静态图'],
    stageId: 'stage_5',
    lessonId: 'L5.4',
    skillTag: 'writing',
    reason: '识别到地图/流程图小作文关键词 ➔ 推荐挂载第五阶 L5.4 地图与流程图',
  },
  {
    keywords: ['审题', '跑题', 'task2', 'task 2', '大作文', '学术写作', '词伙', '逻辑链'],
    stageId: 'stage_5',
    lessonId: 'L5.7',
    skillTag: 'writing',
    reason: '识别到大作文论证/词伙关键词 ➔ 推荐挂载第五阶 L5.7 四步因果推导链',
  },
  {
    keywords: ['让步段', '双边讨论', '同意与否', '报告类', '议论文结构'],
    stageId: 'stage_5',
    lessonId: 'L5.8',
    skillTag: 'writing',
    reason: '识别到大作文四大题型关键词 ➔ 推荐挂载第五阶 L5.8 题型分型课',
  },
  {
    keywords: ['口语', '串题', '题库', 'part2', 'part 2', 'part3'],
    stageId: 'stage_6',
    lessonId: 'L6.3',
    skillTag: 'speaking',
    reason: '识别到口语串题/表达关键词 ➔ 推荐挂载第六阶 L6.3 口语一卡串多题',
  },
  {
    keywords: ['限时模考', '全真模考', '套题模考', '机考流程', '考前冲刺'],
    stageId: 'stage_6',
    lessonId: 'L6.8',
    skillTag: 'overview',
    reason: '识别到全真模考冲刺关键词 ➔ 推荐挂载第六阶 L6.8 限时模考冲刺飞轮',
  },
  {
    keywords: ['备考规划', '小白', '零基础', '入门', '全攻略', '学习计划', '怎么学', '评分标准'],
    stageId: 'stage_0',
    lessonId: undefined,
    skillTag: 'overview',
    reason: '识别到全局备考攻略关键词 ➔ 推荐挂载 Stage 0 全景导览合集',
  },
];

export const PLATFORM_BADGES: Record<
  ResourcePlatform,
  { icon: string; label: string; colorClass: string }
> = {
  bilibili: {
    icon: '📺',
    label: 'B站视频',
    colorClass: 'bg-pink-500/12 text-pink-600 dark:text-pink-400 border-pink-500/30',
  },
  douyin: {
    icon: '🎵',
    label: '抖音干货',
    colorClass: 'bg-slate-900/10 dark:bg-white/15 text-slate-800 dark:text-slate-100 border-slate-400/30',
  },
  xiaohongshu: {
    icon: '📕',
    label: '小红书笔记',
    colorClass: 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/30',
  },
  wechat: {
    icon: '📄',
    label: '公众号文章',
    colorClass: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  },
  web: {
    icon: '🔗',
    label: '网页资料',
    colorClass: 'bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-500/30',
  },
};

export function detectResourcePlatform(url: string, rawText: string): ResourcePlatform {
  const lower = `${url} ${rawText}`.toLowerCase();
  if (lower.includes('bilibili.com') || lower.includes('b23.tv') || lower.includes('哔哩哔哩')) {
    return 'bilibili';
  }
  if (lower.includes('douyin.com') || lower.includes('复制打开抖音')) {
    return 'douyin';
  }
  if (lower.includes('xiaohongshu.com') || lower.includes('xhslink.com') || lower.includes('小红书')) {
    return 'xiaohongshu';
  }
  if (lower.includes('mp.weixin.qq.com') || lower.includes('公众号')) {
    return 'wechat';
  }
  return 'web';
}

export function parseRawShareText(
  rawInput: string,
  lessons?: Array<Pick<LessonIndexEntry, 'lessonId' | 'stageId' | 'skillTag' | 'title'>>
): ParsedShareBookmark {
  const trimmed = rawInput.trim();
  const urlMatch = trimmed.match(/https?:\/\/[^\s"'<>，。；！）)】\]]+/i);
  const cleanUrl = urlMatch ? urlMatch[0].replace(/[.,;!?]+$/, '') : trimmed;

  const platform = detectResourcePlatform(cleanUrl, trimmed);

  // Strip URL and noisy platform share wrappers to extract clean title
  let candidateTitle = trimmed
    .replace(/https?:\/\/[^\s"'<>]+/gi, ' ')
    .replace(/^\d+\.\d+\s*[A-Za-z@:/$%]*\s*/g, '')
    .replace(/复制打开抖音，?看看/g, '')
    .replace(/复制本条信息，?打开【?小红书】?App查看精彩内容！?/gi, '')
    .replace(/长按复制此条消息，?打开/g, '')
    .replace(/#\S+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // If title has 【Author的作品】Actual Title, prefer keeping clean readable text
  candidateTitle = candidateTitle
    .replace(/^【[^】]{1,20}的作品】\s*/, '')
    .replace(/^[，。：:\-—\s]+|[，。：:\-—\s]+$/g, '')
    .trim();

  if (!candidateTitle || candidateTitle.length < 2) {
    candidateTitle =
      platform === 'bilibili'
        ? 'B站雅思精选教学视频'
        : platform === 'douyin'
          ? '抖音雅思学习笔记分享'
          : platform === 'xiaohongshu'
            ? '小红书雅思备考经验帖'
            : '外部雅思学习参考资料';
  }

  const hay = `${candidateTitle} ${trimmed}`.toLowerCase();

  // Check if title explicitly mentions a lessonId like L2.1
  if (lessons && lessons.length > 0) {
    for (const les of lessons) {
      if (hay.includes(les.lessonId.toLowerCase())) {
        return {
          cleanUrl,
          title: candidateTitle,
          platform,
          recommendedStageId: les.stageId,
          recommendedLessonId: les.lessonId,
          recommendedSkillTag: les.skillTag,
          matchReason: `识别到课号 ${les.lessonId} ➔ 自动匹配《${les.title}》`,
        };
      }
    }
  }

  // Match against keyword dictionary
  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((kw) => hay.includes(kw.toLowerCase()))) {
      // If text looks like a broad multi-lesson collection ("合集 / 全集 / 全套 / 总纲"), mount on stage header!
      const isCollection = /合集|全集|全套|系列课|总纲|完整版/.test(hay);
      return {
        cleanUrl,
        title: candidateTitle,
        platform,
        recommendedStageId: rule.stageId,
        recommendedLessonId: isCollection ? undefined : rule.lessonId,
        recommendedSkillTag: rule.skillTag,
        matchReason: isCollection
          ? '识别到系列合集关键词 ➔ 推荐挂在对应阶段总览头部'
          : rule.reason,
      };
    }
  }

  // Broad skill fallback
  if (hay.includes('听力')) {
    return {
      cleanUrl,
      title: candidateTitle,
      platform,
      recommendedStageId: 'stage_2',
      recommendedSkillTag: 'listening',
      matchReason: '识别到「听力」关键词 ➔ 推荐挂在第二阶听力生存阶段',
    };
  }
  if (hay.includes('阅读')) {
    return {
      cleanUrl,
      title: candidateTitle,
      platform,
      recommendedStageId: 'stage_3',
      recommendedSkillTag: 'reading',
      matchReason: '识别到「阅读」关键词 ➔ 推荐挂在第三阶阅读方法论阶段',
    };
  }
  if (hay.includes('写作') || hay.includes('作文')) {
    return {
      cleanUrl,
      title: candidateTitle,
      platform,
      recommendedStageId: 'stage_5',
      recommendedSkillTag: 'writing',
      matchReason: '识别到「写作」关键词 ➔ 推荐挂在第五阶写作阶段',
    };
  }
  if (hay.includes('口语')) {
    return {
      cleanUrl,
      title: candidateTitle,
      platform,
      recommendedStageId: 'stage_6',
      recommendedSkillTag: 'speaking',
      matchReason: '识别到「口语」关键词 ➔ 推荐挂在第六阶口语与冲刺阶段',
    };
  }

  return {
    cleanUrl,
    title: candidateTitle,
    platform,
    recommendedStageId: 'inbox',
    recommendedSkillTag: 'overview',
    matchReason: '暂未命中具体课节词 ➔ 默认放入「待整理收件箱」，可手动指定阶段或单课',
  };
}
