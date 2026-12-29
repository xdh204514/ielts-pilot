import type { NamespacedErrorTag, SentenceBuilderItem, V8GuideCard } from '../types/v8';

export type SentenceBuilderFeedbackTier = 'hit' | 'partial' | 'review';

export type GrammarRedlineCode =
  | 'double_predicate_be_verb'
  | 'double_predicate_there_be'
  | 'double_predicate_aux_clash'
  | 'subject_verb_agreement';

export interface GrammarRedlineIssue {
  code: GrammarRedlineCode;
  titleZh: string;
  messageZh: string;
  matchedSpan: string;
  clinicAtomIds: string[];
  errorTag: NamespacedErrorTag;
}

export interface MinimalDiffSegment {
  op: 'equal' | 'delete' | 'insert';
  text: string;
}

export interface SentenceBuilderEvalResult {
  tier: SentenceBuilderFeedbackTier;
  label: string;
  summary: string;
  matchedCount: number;
  totalPatterns: number;
  coreSkeletonMatched: boolean;
  ratio: number;
  redlineIssues?: GrammarRedlineIssue[];
  clinicAtomIds?: string[];
}

export interface FoundationLectureGroup {
  lessonId: string;
  title: string;
  spineOrder: number;
  atomId: string;
  linkedCategory?: string;
  linkedBuilderGroupId?: string;
  cards: V8GuideCard[];
}

function normalizeForCompare(text: string): string {
  return text
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^a-z0-9'\s-]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function normalizeForRegex(text: string): string {
  return text
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

const SENTENCE_FUNCTION_WORDS = new Set<string>([
  'a', 'an', 'the', 'this', 'that', 'these', 'those',
  'my', 'our', 'your', 'his', 'her', 'its', 'their',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'us', 'them', 'him', 'one', 'there',
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did',
  'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must',
  'to', 'of', 'in', 'on', 'for', 'with', 'by', 'from', 'at', 'into', 'through', 'across',
  'between', 'about', 'over', 'under', 'during', 'before', 'after', 'without', 'within',
  'because', 'although', 'though', 'while', 'whereas', 'when', 'if', 'unless', 'since',
  'until', 'whether', 'who', 'which', 'where', 'whose', 'what', 'how',
  'and', 'but', 'or', 'so', 'yet', 'than', 'as', 'not',
  'more', 'most', 'many', 'much', 'several', 'some', 'any', 'every', 'each', 'all', 'both', 'no', 'such',
  'often', 'usually', 'always', 'never', 'still', 'already', 'just', 'now', 'also', 'only',
  'however', 'therefore', 'instead', 'too', 'very', 'quite', 'rather', 'especially', 'generally', 'typically',
]);

const VERB_OR_AUX_WORDS = new Set<string>([
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did',
  'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must',
  'depend', 'rely', 'lead', 'cause', 'deal', 'handle', 'focus', 'concentrate', 'benefit',
  'result', 'invest', 'contribute', 'need', 'want', 'make', 'take', 'give', 'get', 'go',
  'come', 'use', 'work', 'help', 'keep', 'stay', 'feel', 'seem', 'become', 'start', 'begin',
  'save', 'spend', 'avoid', 'check', 'review', 'run', 'conduct', 'send', 'share', 'agree',
  'suggest', 'prefer', 'favor', 'decide', 'finish', 'prepare', 'switch', 'face', 'meet',
  'hold', 'miss', 'choose', 'move', 'live', 'study', 'learn', 'read', 'write', 'speak',
  'listen', 'know', 'think', 'believe', 'find', 'show', 'allow', 'enable', 'encourage',
  'require', 'affect', 'influence', 'protect', 'support', 'prevent', 'solve', 'manage',
  'plan', 'join', 'change', 'grow', 'rise', 'fall', 'drop', 'wait', 'pay', 'buy', 'sell',
  'cost', 'mean', 'look', 'put', 'set', 'try', 'ask', 'tell', 'say', 'tend', 'reduce',
  'improve', 'increase', 'provide', 'create', 'build', 'commute', 'drive', 'like', 'love',
  'remember', 'forget', 'expect', 'hope', 'wish', 'ensure', 'clarify', 'confirm', 'explain',
]);

function extractWordTokens(text: string): string[] {
  return (normalizeForCompare(text).match(/[a-z]+(?:'[a-z]+)?/g) || []);
}

function hasPredicateOrVerbCue(words: readonly string[]): boolean {
  return words.some((w) => {
    if (VERB_OR_AUX_WORDS.has(w)) return true;
    if (/'(?:s|re|ve|ll|d|m|t)$/.test(w)) return true;
    if (w.length >= 4 && /(?:ed|ing)$/.test(w)) return true;
    if (w.length >= 4 && /s$/.test(w) && !/(?:ss|us|is|ics|ness|less|ous)$/.test(w)) return true;
    return false;
  });
}

// Safari-safe (zero regex lookbehind) Layer 1 deterministic Chinglish grammar redline rules
const BE_BARE_VERB_RE =
  /\b(?:am|is|are|was|were)\s+(?:not\s+|never\s+|often\s+|usually\s+|always\s+|also\s+|still\s+|really\s+)?(?:agree|agrees|disagree|disagrees|depend|depends|rely|relies|prefer|prefers|belong|belongs|consist|consists|happen|happens|occur|occurs|seem|seems|appear|appears|become|becomes|decide|decides|choose|chooses|tend|tends|afford|affords|avoid|avoids|enjoy|enjoys|suggest|suggests|recommend|recommends|require|requires|allow|allows|enable|enables|encourage|encourages|prevent|prevents|protect|protects|affect|affects|reduce|reduces|improve|improves|increase|increases|provide|provides|create|creates|spend|spends|forget|forgets|remember|remembers|believe|believes|know|knows|understand|understands|commute|commutes|contribute|contributes|participate|participates|complain|complains|hesitate|hesitates|succeed|succeeds|apply|applies|adopt|adopts|blend|blends|weave|weaves|preserve|preserves|promote|promotes|develop|develops|wants)\b/i;

const BE_LIKE_WANT_VERB_RE =
  /\b(?:am|is|are|was|were)\s+(?:not\s+)?(?:like|likes|want|wants|need)\s+(?:to\s+[a-z]+|[a-z]{3,}ing)\b/i;

const THERE_BE_HUMAN_DOUBLE_VERB_RE =
  /\bthere\s+(?:is|are|was|were|has\s+been|have\s+been)\s+(?:(?:many|several|some|a\s+lot\s+of|lots\s+of|plenty\s+of|numerous|a|an|two|three|four|five|more)\s+)?(?:[a-z-]+\s+){0,2}(?:students?|people|users?|employees?|workers?|commuters?|consumers?|parents?|children|learners?|graduates?|residents?|citizens?|customers?|colleagues?|person|child|friends?|teachers?|scholars?|researchers?|designers?|artisans?|scientists?|experts?|historians?|villagers?|tourists?)\s+(?:like|likes|love|loves|prefer|prefers|want|wants|need|needs|choose|chooses|believe|believes|think|thinks|agree|agrees|disagree|disagrees|enjoy|enjoys|spend|spends|use|uses|work|works|live|lives|study|studies|complain|complains|complained|depend|depends|rely|relies|tend|tends|know|knows|apply|applies|adopt|adopts|blend|blends|weave|weaves|have|has)\b/i;

const THERE_BE_CLAUSE_HEAD_RE =
  /\bthere\s+(?:is|are|was|were)\s+([^,.;!?]+?)(?:[,.;!?]|$)/gi;

const CLAUSE_BOUNDARY_OR_REL_RE =
  /\b(?:who|whom|whose|which|that|where|when|while|because|although|though|if|unless|since|and|but|or|so|to)\b/i;

const UNAMBIGUOUS_FINITE_VERBS_IN_THERE_BE_RE =
  /\b(?:prefer|prefers|belong|belongs|consist|consists|depend|depends|rely|relies|decide|decides|choose|chooses|enjoy|enjoys|tend|tends|agree|agrees|disagree|disagrees|complain|complains|complained|wants|likes)\b/i;

const MODAL_INFLECTED_CLASH_RE =
  /\b(?:can|could|should|would|will|must|may|might|did|does|do|didn't|doesn't|don't|cannot|can't|shouldn't|wouldn't|won't|mustn't)\s+(?:not\s+|never\s+|also\s+|often\s+|always\s+)?(?:prefers|depends|relies|agrees|belongs|chooses|decides|allows|enables|requires|reduces|improves|increases|provides|creates|spends|makes|takes|gives|gets|goes|comes|helps|leads|preferred|depended|relied|agreed|belonged|decided|allowed|enabled|required|went|came|took|gave)\b/i;

const HAVE_BASE_VERB_CLASH_RE =
  /\b(?:have|has|had|haven't|hasn't|hadn't)\s+(?:already\s+|just\s+|never\s+|ever\s+|also\s+)?(?:prefer|depend|rely|agree|disagree|belong|decide|choose|allow|enable|require|reduce|improve|increase|provide|create|go|take|give|eat|write|speak|break|drive|forget|begin)\b/i;

const SUBJUNCTIVE_TRIGGER_RE =
  /\b(?:suggest|suggested|recommend|recommended|insist|insisted|demand|demanded|propose|proposed|essential|important|vital|necessary|crucial|imperative)\b[^.?!;]{0,40}\b(?:he|she|it)\b/i;

const QUESTION_INVERSION_3SG_RE =
  /\b(?:does|did|will|would|can|could|should|may|might|must|doesn't|didn't|won't|can't|shouldn't|wouldn't)\s+(?:he|she|it)\b/i;

const SUBJUNCTIVE_WERE_RE = /\b(?:if|wish|wished|though)\b[^.?!;]{0,25}\b(?:i|he|she|it)\s+were\b/i;

const THIRD_SG_BARE_PLURAL_VERB_RE =
  /\b(?:he|she|it|everyone|everybody|everything|someone|somebody|something|nobody|nothing)\s+(?:often\s+|usually\s+|always\s+|never\s+|also\s+|still\s+|really\s+)?(?:are|were|have|do|depend|rely|prefer|like|want|need|make|take|give|get|go|come|work|help|keep|feel|seem|become|lead|cause|allow|enable|require|affect|reduce|improve|increase|provide|spend|avoid|enjoy|tend|belong|consist|mean)\b/i;

const PLURAL_OR_1SG_3SG_VERB_RE =
  /(?:^|[.,;!?]\s+|\b(?:because|although|though|while|whereas|when|if|unless|since|that|and|but|so)\s+)(?:(?:we|you|they)\s+(?:often\s+|usually\s+|always\s+|never\s+|also\s+|still\s+|really\s+)?(?:is|was|has|does|depends|relies|prefers|likes|wants|needs|makes|takes|gives|gets|goes|comes|works|helps|keeps|feels|seems|becomes|leads|causes|allows|enables|requires|affects|reduces|improves|increases|provides|spends|avoids|enjoys|tends|belongs)|i\s+(?:often\s+|usually\s+|always\s+|never\s+|also\s+|still\s+|really\s+)?(?:is|are|were|has|does|depends|relies|prefers|likes|wants|needs|makes|takes|gives|gets|goes|comes|works|helps|keeps|feels|seems|becomes|leads|causes|allows|enables|requires|affects|reduces|improves|increases|provides|spends|avoids|enjoys|tends|belongs))\b/i;

const QUANTIFIER_SINGULAR_NOUN_RE =
  /\b(?:many|several|both|a\s+few|numerous)\s+(?:student|person|child|colleague|company|problem|issue|factor|reason|method|option|result|country|city|worker|employee|user|customer)\b/i;

const PLURAL_SUBJECT_3SG_VERB_RE =
  /\b(?:people|students|children|employees|workers|users|customers|colleagues|companies)\s+(?:often\s+|usually\s+|always\s+|never\s+|also\s+)?(?:is|was|has|does|prefers|depends|relies|likes|wants|needs|chooses|believes|thinks|agrees|tends|spends|enjoys)\b/i;

const THERE_IS_PLURAL_RE =
  /\bthere\s+(?:is|was)\s+(?:many|several|numerous|two|three|four|five)\b/i;

const THERE_ARE_SINGULAR_RE =
  /\bthere\s+(?:are|were)\s+(?:a|an)\s+(?!lot\b|number\b|variety\b|range\b|series\b|couple\b|few\b|great\s+many\b|majority\b|host\b|handful\b)[a-z]+\b/i;

/**
 * Layer 1 local deterministic grammar redline pre-check:
 * Intercepts double finite predicates (`be + bare V`, `there be + NP + V`, `modal/aux + inflected V`)
 * and high-confidence subject-verb agreement errors offline in <1ms with zero lookbehind regexes.
 */
export function checkSentenceGrammarRedlines(rawInput: string): GrammarRedlineIssue[] {
  const cleaned = normalizeForRegex(rawInput);
  if (!cleaned) return [];
  const issues: GrammarRedlineIssue[] = [];

  // 1. `be + bare finite verb` double predicate (e.g. "People are prefer...", "date is depend on...")
  const beVerbHit = BE_BARE_VERB_RE.exec(cleaned) || BE_LIKE_WANT_VERB_RE.exec(cleaned);
  if (beVerbHit) {
    issues.push({
      code: 'double_predicate_be_verb',
      titleZh: '双谓语红线：系动词 be 与实义动词直接连用',
      messageZh: `检测到「${beVerbHit[0]}」同时出现系动词与实义动词原形。一句单句只能有一个核心谓语动词：请去掉 am/is/are/was/were 直接用实义动词，或改为被动语态 / 非谓语结构。`,
      matchedSpan: beVerbHit[0],
      clinicAtomIds: ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
      errorTag: 'core:double_predicate',
    });
  }

  // 2. `There be + NP + bare finite verb` Chinglish (e.g. "There are many students like...")
  let thereBeSpan: string | null = null;
  const directHumanThereBe = THERE_BE_HUMAN_DOUBLE_VERB_RE.exec(cleaned);
  if (directHumanThereBe && !CLAUSE_BOUNDARY_OR_REL_RE.test(directHumanThereBe[0])) {
    thereBeSpan = directHumanThereBe[0];
  } else {
    THERE_BE_CLAUSE_HEAD_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = THERE_BE_CLAUSE_HEAD_RE.exec(cleaned)) !== null) {
      const tail = m[1] || '';
      const beforeBoundary = tail.split(CLAUSE_BOUNDARY_OR_REL_RE)[0] || '';
      if (UNAMBIGUOUS_FINITE_VERBS_IN_THERE_BE_RE.test(beforeBoundary)) {
        thereBeSpan = `there ... ${beforeBoundary.trim()}`;
        break;
      }
    }
  }
  if (thereBeSpan) {
    issues.push({
      code: 'double_predicate_there_be',
      titleZh: '双谓语红线：There be 句型后直接裸接第二个谓语动词',
      messageZh: `检测到「${thereBeSpan}」在 There be 存在句中又直接跟了第二个谓语动词。请改用直接主语（如 Many students prefer...），或将后半部分改为定语从句（who...）/ 分词后置修饰（-ing）。`,
      matchedSpan: thereBeSpan,
      clinicAtomIds: ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
      errorTag: 'core:double_predicate',
    });
  }

  // 3. Auxiliary / modal inflection clash (e.g. "can helps", "have prefer")
  const auxClash = MODAL_INFLECTED_CLASH_RE.exec(cleaned) || HAVE_BASE_VERB_CLASH_RE.exec(cleaned);
  if (auxClash) {
    issues.push({
      code: 'double_predicate_aux_clash',
      titleZh: '谓语形态冲突：情态动词/助动词后动词形态错误',
      messageZh: `检测到「${auxClash[0]}」：情态动词（can/should/will 等）后须接动词原形；完成时 have/has 后须接过去分词。`,
      matchedSpan: auxClash[0],
      clinicAtomIds: ['atom:clinic:out_double_verb', 'atom:clinic:out_tense_passive'],
      errorTag: 'core:double_predicate',
    });
  }

  // 4. High-confidence Subject-Verb Agreement (SVA) redlines
  let svaSpan: string | null = null;
  const thirdSgHit = THIRD_SG_BARE_PLURAL_VERB_RE.exec(cleaned);
  if (
    thirdSgHit &&
    !SUBJUNCTIVE_TRIGGER_RE.test(cleaned) &&
    !QUESTION_INVERSION_3SG_RE.test(cleaned) &&
    !(/\bwere\b/i.test(thirdSgHit[0]) && SUBJUNCTIVE_WERE_RE.test(cleaned))
  ) {
    svaSpan = thirdSgHit[0];
  }
  if (!svaSpan) {
    const pluralPronounHit = PLURAL_OR_1SG_3SG_VERB_RE.exec(cleaned);
    if (
      pluralPronounHit &&
      !(/\bi\s+were\b/i.test(pluralPronounHit[0]) && SUBJUNCTIVE_WERE_RE.test(cleaned))
    ) {
      svaSpan = pluralPronounHit[0].replace(/^[.,;!?]\s+/, '').trim();
    }
  }
  if (!svaSpan) {
    const qHit =
      QUANTIFIER_SINGULAR_NOUN_RE.exec(cleaned) ||
      PLURAL_SUBJECT_3SG_VERB_RE.exec(cleaned) ||
      THERE_IS_PLURAL_RE.exec(cleaned) ||
      THERE_ARE_SINGULAR_RE.exec(cleaned);
    if (qHit) svaSpan = qHit[0];
  }
  if (svaSpan) {
    issues.push({
      code: 'subject_verb_agreement',
      titleZh: '主谓一致与单复数红线',
      messageZh: `检测到「${svaSpan}」存在主谓单复数或量词搭配不一致，请核对第三人称单数 -s 变形及复数量词后的可数名词复数。`,
      matchedSpan: svaSpan,
      clinicAtomIds: ['atom:clinic:spine_l1_4', 'atom:clinic:out_tense_passive'],
      errorTag: 'core:sva_error',
    });
  }

  return issues;
}

/**
 * Deterministic word-level LCS minimal diff between learner sentence and target/corrected sentence.
 */
export function computeWordMinimalDiff(userEn: string, targetEn: string): MinimalDiffSegment[] {
  const tokenize = (s: string) =>
    s
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  const a = tokenize(userEn);
  const b = tokenize(targetEn);
  if (a.length === 0 && b.length === 0) return [];
  if (a.length === 0) return [{ op: 'insert', text: b.join(' ') }];
  if (b.length === 0) return [{ op: 'delete', text: a.join(' ') }];

  const norm = (t: string) => t.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '').toLowerCase();
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (norm(a[i]) === norm(b[j])) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const rawSegs: MinimalDiffSegment[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (norm(a[i]) === norm(b[j])) {
      rawSegs.push({ op: 'equal', text: b[j] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawSegs.push({ op: 'delete', text: a[i] });
      i++;
    } else {
      rawSegs.push({ op: 'insert', text: b[j] });
      j++;
    }
  }
  while (i < m) {
    rawSegs.push({ op: 'delete', text: a[i++] });
  }
  while (j < n) {
    rawSegs.push({ op: 'insert', text: b[j++] });
  }

  const merged: MinimalDiffSegment[] = [];
  for (const seg of rawSegs) {
    const prev = merged[merged.length - 1];
    if (prev && prev.op === seg.op) {
      prev.text = `${prev.text} ${seg.text}`;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}

/**
 * Pure local zero-LLM skeleton matcher for V8.3a Micro Sentence Builder:
 * Evaluates learner input against `requiredPatterns` (regexes supporting synonyms/inflections)
 * without brittle exact-string equality grading, while guarding against short fragments
 * or ungrammatical keyword-soup concatenations of `hintKeywords`.
 */
export function evaluateSentenceBuilderInput(
  rawInput: string,
  item: Pick<SentenceBuilderItem, 'requiredPatterns' | 'naturalRef' | 'formalRef' | 'keySkeleton'> & {
    hintKeywords?: readonly string[];
  }
): SentenceBuilderEvalResult {
  const cleaned = normalizeForRegex(rawInput);
  const totalPatterns = item.requiredPatterns.length;

  if (!cleaned) {
    return {
      tier: 'review',
      label: '建议复盘核心结构',
      summary: `尚未输入英文句子，请先对照下方双版参考句熟悉核心骨架「${item.keySkeleton}」。`,
      matchedCount: 0,
      totalPatterns,
      coreSkeletonMatched: false,
      ratio: 0,
    };
  }

  const normInput = normalizeForCompare(cleaned);
  const exactRefMatch =
    normInput === normalizeForCompare(item.naturalRef) ||
    normInput === normalizeForCompare(item.formalRef);

  let matchedCount = 0;
  let coreSkeletonMatched = false;

  for (let i = 0; i < totalPatterns; i++) {
    const pat = item.requiredPatterns[i];
    try {
      const re = new RegExp(pat, 'i');
      if (re.test(cleaned)) {
        matchedCount++;
        if (i === 0) coreSkeletonMatched = true;
      }
    } catch {
      // Ignore invalid regex defensively
    }
  }

  const ratio = totalPatterns > 0 ? matchedCount / totalPatterns : 0;
  const redlineIssues = exactRefMatch ? [] : checkSentenceGrammarRedlines(cleaned);
  const redlineClinicAtoms = Array.from(
    new Set(redlineIssues.flatMap((iss) => iss.clinicAtomIds))
  );

  if (redlineIssues.length > 0) {
    const firstIssue = redlineIssues[0];
    return {
      tier: coreSkeletonMatched || matchedCount >= 1 ? 'partial' : 'review',
      label: `语法红线拦截（${firstIssue.titleZh}）`,
      summary: `${firstIssue.messageZh}${
        coreSkeletonMatched
          ? `（本题核心骨架「${item.keySkeleton}」已触达，修正上述语法红线即可达标）`
          : ''
      }`,
      matchedCount,
      totalPatterns,
      coreSkeletonMatched,
      ratio,
      redlineIssues,
      clinicAtomIds: redlineClinicAtoms,
    };
  }

  if (exactRefMatch) {
    return {
      tier: 'hit',
      label: '核心骨架命中',
      summary: `已成功用出核心骨架「${item.keySkeleton}」（命中 ${matchedCount}/${totalPatterns} 项结构特征），可再对照双版参考句打磨用词自然度。`,
      matchedCount,
      totalPatterns,
      coreSkeletonMatched: true,
      ratio,
    };
  }

  if (coreSkeletonMatched && (matchedCount === totalPatterns || ratio >= 0.66)) {
    // Anti-word-soup & minimum sentence-completeness guard
    const inputWords = extractWordTokens(cleaned);
    const refCounts = [extractWordTokens(item.naturalRef).length, extractWordTokens(item.formalRef).length].filter(
      (n) => n > 0
    );
    const minRefWords = refCounts.length > 0 ? Math.min(...refCounts) : 8;
    const minRequiredWords = Math.max(5, Math.ceil(minRefWords * 0.6));
    const funcWordCount = inputWords.filter((w) => SENTENCE_FUNCTION_WORDS.has(w)).length;
    const hasVerbCue = hasPredicateOrVerbCue(inputWords);

    const hintWordSet = new Set(
      (item.hintKeywords || []).flatMap((kw) => extractWordTokens(kw))
    );
    const novelWordCount =
      hintWordSet.size > 0
        ? inputWords.filter((w) => !hintWordSet.has(w)).length
        : inputWords.length;

    if (inputWords.length < minRequiredWords) {
      return {
        tier: 'partial',
        label: '句子偏短（请补全完整句式）',
        summary: `命中了核心骨架「${item.keySkeleton}」，但当前仅 ${inputWords.length} 词（建议写出至少 ${minRequiredWords} 词的完整英文句），请补全主干与修饰成分后再对照参考句。`,
        matchedCount,
        totalPatterns,
        coreSkeletonMatched,
        ratio,
      };
    }

    if ((hintWordSet.size > 0 && novelWordCount === 0) || funcWordCount < 2 || !hasVerbCue) {
      return {
        tier: 'partial',
        label: '疑似关键词堆砌（请组织完整语法句）',
        summary: `包含骨架「${item.keySkeleton}」的关键词，但缺少必要的冠词/代词/连词或完整谓语动词形态（不能直接拼接提示词），请补全主语、功能词与动词变化后再对照双版参考句。`,
        matchedCount,
        totalPatterns,
        coreSkeletonMatched,
        ratio,
      };
    }

    return {
      tier: 'hit',
      label: '核心骨架命中',
      summary: `已成功用出核心骨架「${item.keySkeleton}」（命中 ${matchedCount}/${totalPatterns} 项结构特征），可再对照双版参考句打磨用词自然度。`,
      matchedCount,
      totalPatterns,
      coreSkeletonMatched: true,
      ratio,
    };
  }

  if (coreSkeletonMatched || matchedCount >= 1) {
    return {
      tier: 'partial',
      label: '部分接近（对照参考句微调）',
      summary: coreSkeletonMatched
        ? `核心骨架「${item.keySkeleton}」已搭对，但还有部分关键语义词未补全（命中 ${matchedCount}/${totalPatterns}），对照参考句微调即可。`
        : `抓住了部分关键词（命中 ${matchedCount}/${totalPatterns}），但核心骨架「${item.keySkeleton}」尚未完整用出，建议对照参考句重写一遍。`,
      matchedCount,
      totalPatterns,
      coreSkeletonMatched,
      ratio,
    };
  }

  return {
    tier: 'review',
    label: '建议复盘核心结构',
    summary: `尚未命中本题核心骨架「${item.keySkeleton}」，建议先看下方日常版与书面版参考句及避坑提醒，再尝试独立复写一次。`,
    matchedCount: 0,
    totalPatterns,
    coreSkeletonMatched: false,
    ratio: 0,
  };
}

/**
 * Groups cleaned `foundationGrammarGuides` cards by lecture (`L1.1` for phonetics,
 * `L1.4..L2.6` sorted by `spineOrder` 1..9 for syntax_spine).
 */
export function groupFoundationGuidesByLesson(
  cards: readonly V8GuideCard[],
  placement: 'phonetics' | 'syntax_spine'
): FoundationLectureGroup[] {
  const filtered = cards.filter((c) => c.placement === placement);
  const byLesson = new Map<string, V8GuideCard[]>();
  for (const c of filtered) {
    const arr = byLesson.get(c.sourceLessonId);
    if (arr) arr.push(c);
    else byLesson.set(c.sourceLessonId, [c]);
  }

  const groups: FoundationLectureGroup[] = [];
  for (const [lessonId, list] of byLesson.entries()) {
    const sortedCards = [...list].sort((a, b) => a.order - b.order);
    const first = sortedCards[0];
    const fallbackAtom =
      lessonId === 'L1.1'
        ? 'atom:clinic:phonetics_l1_1'
        : `atom:clinic:spine_${lessonId.toLowerCase().replace('.', '_')}`;
    groups.push({
      lessonId,
      title: first.sourceLessonTitle,
      spineOrder: first.spineOrder ?? 0,
      atomId: first.spineAtomId || fallbackAtom,
      linkedCategory: first.linkedCategory,
      linkedBuilderGroupId: first.linkedBuilderGroupId,
      cards: sortedCards,
    });
  }

  return groups.sort((a, b) => a.spineOrder - b.spineOrder || a.lessonId.localeCompare(b.lessonId));
}
