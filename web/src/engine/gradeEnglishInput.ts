/**
 * Unified English Fill-in-the-Blank, Dictation & Sentence Grader (`gradeEnglishInput`).
 *
 * Normalizes:
 *  1. iPadOS / iOS Safari smart curly apostrophes & quotes (`’`, `‘` -> `'`; `“`, `”` -> `"`)
 *  2. Hyphen vs space compound equivalence (`well-known` <-> `well known`, `part-time` <-> `part time`)
 *     without merging distinct unrelated tokens (`well known` !== `wellknown`)
 *  3. Optional bracketed articles/determiners in answer keys (`(a) deposit`, `(the) library`)
 *  4. Multi-answer arrays (`acceptedAnswers: string[]`)
 *  5. Core British <-> American orthographic equivalence pairs (same grammatical form only!)
 *
 * Strict Guardrail §4.2:
 *  - NEVER tolerates wrong singular/plural number (`student` vs `students`, `centre` vs `centers`)
 *  - NEVER tolerates wrong verb tense/aspect (`travel` vs `travelled`, `walk` vs `walked`)
 *  - NEVER tolerates numeric discrepancies (`13` vs `30`, `2015` vs `2016`)
 *  - ZERO JS regex lookbehind assertions for full older Safari/WebKit compatibility
 */

export type EnglishInputGradingMode = 'slot' | 'sentence' | 'word_token';

export interface GradeEnglishInputOptions {
  /** Primary expected answer string */
  expected?: string;
  /** Multiple accepted answer keys (supports optional bracket notation like "(a) deposit") */
  acceptedAnswers?: readonly string[];
  /** Comparison mode: 'slot' (default), 'sentence', or 'word_token' */
  mode?: EnglishInputGradingMode;
  /** Allow verified UK <-> US spelling equivalence of identical inflection (default: true) */
  allowUkUsVariants?: boolean;
  /** Allow hyphen <-> space equivalence on compound words (default: true) */
  allowHyphenSpaceEquivalence?: boolean;
}

export interface GradeEnglishInputResult {
  isCorrect: boolean;
  normalizedUser: string;
  matchedAnswer?: string;
}

/**
 * Curated bidirectional UK -> US canonical orthographic table.
 * Every entry maps ONLY the exact same morphological inflection (singular->singular,
 * plural->plural, past->past, gerund->gerund) so grammatical errors NEVER pass!
 */
const RAW_UK_US_PAIRS: ReadonlyArray<readonly [string, string]> = [
  // -re / -er
  ['centre', 'center'],
  ['centres', 'centers'],
  ['centred', 'centered'],
  ['centring', 'centering'],
  ['theatre', 'theater'],
  ['theatres', 'theaters'],
  ['metre', 'meter'],
  ['metres', 'meters'],
  ['kilometre', 'kilometer'],
  ['kilometres', 'kilometers'],
  ['centimetre', 'centimeter'],
  ['centimetres', 'centimeters'],
  ['millimetre', 'millimeter'],
  ['millimetres', 'millimeters'],
  ['litre', 'liter'],
  ['litres', 'liters'],
  ['millilitre', 'milliliter'],
  ['millilitres', 'milliliters'],
  ['fibre', 'fiber'],
  ['fibres', 'fibers'],
  ['fibreglass', 'fiberglass'],
  ['calibre', 'caliber'],
  ['lustre', 'luster'],
  ['manoeuvre', 'maneuver'],
  ['manoeuvres', 'maneuvers'],
  ['manoeuvred', 'maneuvered'],
  ['manoeuvring', 'maneuvering'],
  ['meagre', 'meager'],
  ['sombre', 'somber'],
  ['spectre', 'specter'],
  ['spectres', 'specters'],

  // -our / -or
  ['colour', 'color'],
  ['colours', 'colors'],
  ['coloured', 'colored'],
  ['colouring', 'coloring'],
  ['colourful', 'colorful'],
  ['colourless', 'colorless'],
  ['favour', 'favor'],
  ['favours', 'favors'],
  ['favoured', 'favored'],
  ['favouring', 'favoring'],
  ['favourite', 'favorite'],
  ['favourites', 'favorites'],
  ['favourable', 'favorable'],
  ['favourably', 'favorably'],
  ['unfavourable', 'unfavorable'],
  ['behaviour', 'behavior'],
  ['behaviours', 'behaviors'],
  ['behavioural', 'behavioral'],
  ['neighbour', 'neighbor'],
  ['neighbours', 'neighbors'],
  ['neighbourhood', 'neighborhood'],
  ['neighbourhoods', 'neighborhoods'],
  ['neighbouring', 'neighboring'],
  ['neighbourly', 'neighborly'],
  ['labour', 'labor'],
  ['labours', 'labors'],
  ['laboured', 'labored'],
  ['labouring', 'laboring'],
  ['labourer', 'laborer'],
  ['labourers', 'laborers'],
  ['honour', 'honor'],
  ['honours', 'honors'],
  ['honoured', 'honored'],
  ['honouring', 'honoring'],
  ['honourable', 'honorable'],
  ['dishonour', 'dishonor'],
  ['humour', 'humor'],
  ['humours', 'humors'],
  ['humoured', 'humored'],
  ['humourless', 'humorless'],
  ['flavour', 'flavor'],
  ['flavours', 'flavors'],
  ['flavoured', 'flavored'],
  ['flavouring', 'flavoring'],
  ['flavourings', 'flavorings'],
  ['harbour', 'harbor'],
  ['harbours', 'harbors'],
  ['harboured', 'harbored'],
  ['harbouring', 'harboring'],
  ['odour', 'odor'],
  ['odours', 'odors'],
  ['odourless', 'odorless'],
  ['rumour', 'rumor'],
  ['rumours', 'rumors'],
  ['tumour', 'tumor'],
  ['tumours', 'tumors'],
  ['vapour', 'vapor'],
  ['vapours', 'vapors'],
  ['vigour', 'vigor'],
  ['endeavour', 'endeavor'],
  ['endeavours', 'endeavors'],
  ['endeavoured', 'endeavored'],
  ['endeavouring', 'endeavoring'],
  ['saviour', 'savior'],
  ['saviours', 'saviors'],
  ['splendour', 'splendor'],
  ['armour', 'armor'],
  ['parlour', 'parlor'],

  // -ise / -ize & -isation / -ization & -yse / -yze
  ['organise', 'organize'],
  ['organises', 'organizes'],
  ['organised', 'organized'],
  ['organising', 'organizing'],
  ['organiser', 'organizer'],
  ['organisers', 'organizers'],
  ['organisation', 'organization'],
  ['organisations', 'organizations'],
  ['organisational', 'organizational'],
  ['reorganise', 'reorganize'],
  ['reorganised', 'reorganized'],
  ['reorganisation', 'reorganization'],
  ['disorganised', 'disorganized'],
  ['realise', 'realize'],
  ['realises', 'realizes'],
  ['realised', 'realized'],
  ['realising', 'realizing'],
  ['realisation', 'realization'],
  ['recognise', 'recognize'],
  ['recognises', 'recognizes'],
  ['recognised', 'recognized'],
  ['recognising', 'recognizing'],
  ['recognisable', 'recognizable'],
  ['unrecognisable', 'unrecognizable'],
  ['analyse', 'analyze'],
  ['analyses', 'analyzes'],
  ['analysed', 'analyzed'],
  ['analysing', 'analyzing'],
  ['paralyse', 'paralyze'],
  ['paralysed', 'paralyzed'],
  ['paralysing', 'paralyzing'],
  ['catalyse', 'catalyze'],
  ['catalysed', 'catalyzed'],
  ['apologise', 'apologize'],
  ['apologises', 'apologizes'],
  ['apologised', 'apologized'],
  ['apologising', 'apologizing'],
  ['criticise', 'criticize'],
  ['criticises', 'criticizes'],
  ['criticised', 'criticized'],
  ['criticising', 'criticizing'],
  ['emphasise', 'emphasize'],
  ['emphasises', 'emphasizes'],
  ['emphasised', 'emphasized'],
  ['emphasising', 'emphasizing'],
  ['specialise', 'specialize'],
  ['specialises', 'specializes'],
  ['specialised', 'specialized'],
  ['specialising', 'specializing'],
  ['specialisation', 'specialization'],
  ['summarise', 'summarize'],
  ['summarises', 'summarizes'],
  ['summarised', 'summarized'],
  ['summarising', 'summarizing'],
  ['memorise', 'memorize'],
  ['memorises', 'memorizes'],
  ['memorised', 'memorized'],
  ['memorising', 'memorizing'],
  ['prioritise', 'prioritize'],
  ['prioritises', 'prioritizes'],
  ['prioritised', 'prioritized'],
  ['prioritising', 'prioritizing'],
  ['prioritisation', 'prioritization'],
  ['modernise', 'modernize'],
  ['modernises', 'modernizes'],
  ['modernised', 'modernized'],
  ['modernising', 'modernizing'],
  ['modernisation', 'modernization'],
  ['urbanise', 'urbanize'],
  ['urbanised', 'urbanized'],
  ['urbanisation', 'urbanization'],
  ['globalise', 'globalize'],
  ['globalised', 'globalized'],
  ['globalisation', 'globalization'],
  ['industrialise', 'industrialize'],
  ['industrialised', 'industrialized'],
  ['industrialisation', 'industrialization'],
  ['standardise', 'standardize'],
  ['standardises', 'standardizes'],
  ['standardised', 'standardized'],
  ['standardising', 'standardizing'],
  ['standardisation', 'standardization'],
  ['optimise', 'optimize'],
  ['optimises', 'optimizes'],
  ['optimised', 'optimized'],
  ['optimising', 'optimizing'],
  ['optimisation', 'optimization'],
  ['maximise', 'maximize'],
  ['maximises', 'maximizes'],
  ['maximised', 'maximized'],
  ['maximising', 'maximizing'],
  ['minimise', 'minimize'],
  ['minimises', 'minimizes'],
  ['minimised', 'minimized'],
  ['minimising', 'minimizing'],
  ['utilise', 'utilize'],
  ['utilises', 'utilizes'],
  ['utilised', 'utilized'],
  ['utilising', 'utilizing'],
  ['utilisation', 'utilization'],
  ['characterise', 'characterize'],
  ['characterises', 'characterizes'],
  ['characterised', 'characterized'],
  ['characterising', 'characterizing'],
  ['categorise', 'categorize'],
  ['categorises', 'categorizes'],
  ['categorised', 'categorized'],
  ['categorising', 'categorizing'],
  ['symbolise', 'symbolize'],
  ['symbolises', 'symbolizes'],
  ['symbolised', 'symbolized'],
  ['symbolising', 'symbolizing'],
  ['visualise', 'visualize'],
  ['visualises', 'visualizes'],
  ['visualised', 'visualized'],
  ['visualising', 'visualizing'],
  ['stabilise', 'stabilize'],
  ['stabilises', 'stabilizes'],
  ['stabilised', 'stabilized'],
  ['stabilising', 'stabilizing'],
  ['stabilisation', 'stabilization'],
  ['fertilise', 'fertilize'],
  ['fertiliser', 'fertilizer'],
  ['fertilisers', 'fertilizers'],
  ['civilise', 'civilize'],
  ['civilised', 'civilized'],
  ['civilisation', 'civilization'],
  ['civilisations', 'civilizations'],
  ['colonise', 'colonize'],
  ['colonisation', 'colonization'],
  ['commercialise', 'commercialize'],
  ['commercialisation', 'commercialization'],
  ['privatise', 'privatize'],
  ['privatisation', 'privatization'],
  ['digitise', 'digitize'],
  ['digitised', 'digitized'],
  ['digitisation', 'digitization'],
  ['customise', 'customize'],
  ['customises', 'customizes'],
  ['customised', 'customized'],
  ['customising', 'customizing'],
  ['authorise', 'authorize'],
  ['authorises', 'authorizes'],
  ['authorised', 'authorized'],
  ['authorising', 'authorizing'],
  ['authorisation', 'authorization'],
  ['unauthorised', 'unauthorized'],
  ['legalise', 'legalize'],
  ['legalised', 'legalized'],
  ['legalisation', 'legalization'],
  ['penalise', 'penalize'],
  ['penalised', 'penalized'],
  ['subsidise', 'subsidize'],
  ['subsidised', 'subsidized'],
  ['subsidising', 'subsidizing'],
  ['jeopardise', 'jeopardize'],
  ['jeopardised', 'jeopardized'],
  ['harmonise', 'harmonize'],
  ['neutralise', 'neutralize'],
  ['generalise', 'generalize'],
  ['generalisation', 'generalization'],
  ['centralise', 'centralize'],
  ['centralisation', 'centralization'],
  ['decentralise', 'decentralize'],
  ['decentralised', 'decentralized'],
  ['localise', 'localize'],
  ['localised', 'localized'],
  ['socialise', 'socialize'],
  ['socialising', 'socializing'],
  ['economise', 'economize'],

  // Doubled -ll- / single -l-
  ['travelling', 'traveling'],
  ['travelled', 'traveled'],
  ['traveller', 'traveler'],
  ['travellers', 'travelers'],
  ['cancelling', 'canceling'],
  ['cancelled', 'canceled'],
  ['modelling', 'modeling'],
  ['modelled', 'modeled'],
  ['modeller', 'modeler'],
  ['modellers', 'modelers'],
  ['labelled', 'labeled'],
  ['labelling', 'labeling'],
  ['counsellor', 'counselor'],
  ['counsellors', 'counselors'],
  ['counselling', 'counseling'],
  ['counselled', 'counseled'],
  ['signalling', 'signaling'],
  ['signalled', 'signaled'],
  ['fuelling', 'fueling'],
  ['fuelled', 'fueled'],
  ['dialled', 'dialed'],
  ['dialling', 'dialing'],
  ['equalled', 'equaled'],
  ['equalling', 'equaling'],
  ['levelled', 'leveled'],
  ['levelling', 'leveling'],
  ['quarrelled', 'quarreled'],
  ['quarrelling', 'quarreling'],
  ['marvellous', 'marvelous'],
  ['woollen', 'woolen'],
  ['enrol', 'enroll'],
  ['enrols', 'enrolls'],
  ['enrolment', 'enrollment'],
  ['enrolments', 'enrollments'],
  ['fulfil', 'fulfill'],
  ['fulfils', 'fulfills'],
  ['fulfilment', 'fulfillment'],
  ['instalment', 'installment'],
  ['instalments', 'installments'],
  ['skilful', 'skillful'],
  ['skilfully', 'skillfully'],
  ['wilful', 'willful'],

  // -ogue / -og & -amme / -am
  ['programme', 'program'],
  ['programmes', 'programs'],
  ['catalogue', 'catalog'],
  ['catalogues', 'catalogs'],
  ['catalogued', 'cataloged'],
  ['cataloguing', 'cataloging'],
  ['dialogue', 'dialog'],
  ['dialogues', 'dialogs'],
  ['monologue', 'monolog'],
  ['monologues', 'monologs'],
  ['analogue', 'analog'],
  ['prologue', 'prolog'],
  ['epilogue', 'epilog'],

  // -ce / -se & core lexical spelling pairs
  ['defence', 'defense'],
  ['defences', 'defenses'],
  ['offence', 'offense'],
  ['offences', 'offenses'],
  ['pretence', 'pretense'],
  ['licence', 'license'],
  ['licences', 'licenses'],
  ['practise', 'practice'],
  ['practises', 'practices'],
  ['practised', 'practiced'],
  ['practising', 'practicing'],
  ['grey', 'gray'],
  ['greys', 'grays'],
  ['jewellery', 'jewelry'],
  ['cheque', 'check'],
  ['cheques', 'checks'],
  ['tyre', 'tire'],
  ['tyres', 'tires'],
  ['plough', 'plow'],
  ['ploughs', 'plows'],
  ['ploughed', 'plowed'],
  ['ploughing', 'plowing'],
  ['mould', 'mold'],
  ['moulds', 'molds'],
  ['moulded', 'molded'],
  ['moulding', 'molding'],
  ['smoulder', 'smolder'],
  ['sceptical', 'skeptical'],
  ['sceptic', 'skeptic'],
  ['sceptics', 'skeptics'],
  ['scepticism', 'skepticism'],
  ['aluminium', 'aluminum'],
  ['aeroplane', 'airplane'],
  ['aeroplanes', 'airplanes'],
  ['artefact', 'artifact'],
  ['artefacts', 'artifacts'],
  ['enquiry', 'inquiry'],
  ['enquiries', 'inquiries'],
  ['enquire', 'inquire'],
  ['enquires', 'inquires'],
  ['enquired', 'inquired'],
  ['enquiring', 'inquiring'],
  ['archaeology', 'archeology'],
  ['archaeological', 'archeological'],
  ['archaeologist', 'archeologist'],
  ['archaeologists', 'archeologists'],
  ['aesthetic', 'esthetic'],
  ['aesthetics', 'esthetics'],
  ['paediatric', 'pediatric'],
  ['anaesthetic', 'anesthetic'],
  ['encyclopaedia', 'encyclopedia'],
  ['ageing', 'aging'],
  ['judgement', 'judgment'],
  ['judgements', 'judgments'],
  ['acknowledgement', 'acknowledgment'],
  ['acknowledgements', 'acknowledgments'],
  ['moustache', 'mustache'],
  ['pyjamas', 'pajamas'],
  ['kerb', 'curb'],
  ['kerbs', 'curbs'],
  ['draught', 'draft'],
  ['draughts', 'drafts'],
  ['maths', 'math'],
  ['speciality', 'specialty'],
  ['specialities', 'specialties'],
  ['cosy', 'cozy'],
  ['mum', 'mom'],
  ['sulphur', 'sulfur'],
];

const UK_TO_US_CANONICAL_MAP: ReadonlyMap<string, string> = (() => {
  const m = new Map<string, string>();
  for (const [uk, us] of RAW_UK_US_PAIRS) {
    m.set(uk, us);
  }
  return m;
})();

/**
 * Normalizes iPadOS/iOS Safari smart curly apostrophes, curly quotes, non-breaking spaces,
 * and typographic en-dashes/non-breaking hyphens into plain ASCII equivalents.
 */
export function normalizeSmartQuotesAndDashes(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/[\u2018\u2019\u201B\u02BC\u00B4\u0060\uFF07]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\uFF02]/g, '"')
    .replace(/[\u2010\u2011\u2013\u2212]/g, '-')
    .replace(/[\u00A0\u3000]/g, ' ');
}

/**
 * Canonicalizes a single lowercase token across verified UK <-> US orthographic pairs,
 * preserving outer punctuation and possessive `'s` / `s'`.
 */
export function canonicalizeUkUsToken(token: string): string {
  if (!token) return '';
  const m = token.match(/^([^a-z0-9]*)([a-z]+(?:'[a-z]+|')?)([^a-z0-9']*)$/);
  if (!m) return token;
  const [, lead, core, trail] = m;
  if (core.endsWith("'s")) {
    const base = core.slice(0, -2);
    const mapped = UK_TO_US_CANONICAL_MAP.get(base) || base;
    return `${lead}${mapped}'s${trail}`;
  }
  if (core.endsWith("'")) {
    const base = core.slice(0, -1);
    const mapped = UK_TO_US_CANONICAL_MAP.get(base) || base;
    return `${lead}${mapped}'${trail}`;
  }
  const mapped = UK_TO_US_CANONICAL_MAP.get(core) || core;
  return `${lead}${mapped}${trail}`;
}

export function normalizeEnglishAnswerText(
  raw: string,
  options?: {
    mode?: EnglishInputGradingMode;
    allowUkUsVariants?: boolean;
    allowHyphenSpaceEquivalence?: boolean;
  }
): string {
  const mode = options?.mode ?? 'slot';
  const allowUkUs = options?.allowUkUsVariants ?? true;
  const allowHyphenSpace = options?.allowHyphenSpaceEquivalence ?? true;

  let text = normalizeSmartQuotesAndDashes(raw).toLowerCase().trim();
  if (!text) return '';

  if (mode === 'sentence') {
    text = text
      .replace(/[.?!]+$/g, '')
      .replace(/\s+([,;:?!.])/g, '$1')
      .trim();
  } else if (mode === 'word_token') {
    // Strip outer sentence punctuation while preserving internal apostrophes/hyphens and plural possessive s'
    text = text.replace(/^[^a-z0-9$£€%-]+/, '');
    if (text.endsWith("s'")) {
      text = `${text.slice(0, -1).replace(/[^a-z0-9%']+$/g, '')}'`;
    } else {
      text = text.replace(/[^a-z0-9%]+$/g, '');
    }
  }

  if (allowHyphenSpace) {
    // Equate hyphens between word parts (`well-known` <-> `well known`, `up-to-date` <-> `up to date`)
    // without touching negative numbers (`-5`), numeric ranges (`10-15`), or merging distinct tokens!
    text = text.replace(/([a-z0-9])-(?=[a-z])/g, '$1 ');
  }

  text = text.replace(/\s+/g, ' ').trim();
  if (!text) return '';

  if (!allowUkUs) {
    return text;
  }

  return text
    .split(' ')
    .map((tok) => canonicalizeUkUsToken(tok))
    .join(' ');
}

/**
 * Expands optional bracketed articles/determiners/segments in answer keys, e.g.:
 *  - `"(a) deposit"` -> `["deposit", "a deposit"]`
 *  - `"(the) library"` -> `["library", "the library"]`
 *  - `"(a/the) youth hostel"` -> `["youth hostel", "a youth hostel", "the youth hostel"]`
 */
export function expandOptionalAnswerBrackets(
  pattern: string,
  normOptions?: {
    mode?: EnglishInputGradingMode;
    allowUkUsVariants?: boolean;
    allowHyphenSpaceEquivalence?: boolean;
  },
  depth = 0
): string[] {
  const cleaned = normalizeSmartQuotesAndDashes(pattern || '');
  const match = depth < 4 ? cleaned.match(/\(([^)]+)\)/) : null;
  if (!match) {
    const norm = normalizeEnglishAnswerText(cleaned, normOptions);
    return norm ? [norm] : [];
  }

  const withoutOpt = cleaned.replace(match[0], ' ');
  const innerAlts = match[1]
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  const expanded: string[] = [
    ...expandOptionalAnswerBrackets(withoutOpt, normOptions, depth + 1),
  ];
  for (const alt of innerAlts) {
    const withOpt = cleaned.replace(match[0], ` ${alt} `);
    expanded.push(...expandOptionalAnswerBrackets(withOpt, normOptions, depth + 1));
  }

  return Array.from(new Set(expanded)).filter(Boolean);
}

/**
 * Unified English input grader for fill-in-the-blank, listening dictation, academic listening,
 * graded reading gap completion, and sentence / 100-sentences builders.
 */
export function gradeEnglishInput(
  userInput: string,
  expectedOrOptions: string | readonly string[] | GradeEnglishInputOptions
): GradeEnglishInputResult {
  const opts: GradeEnglishInputOptions =
    typeof expectedOrOptions === 'string'
      ? { expected: expectedOrOptions }
      : Array.isArray(expectedOrOptions)
        ? { acceptedAnswers: expectedOrOptions }
        : (expectedOrOptions as GradeEnglishInputOptions);

  const normOptions = {
    mode: opts.mode ?? 'slot',
    allowUkUsVariants: opts.allowUkUsVariants ?? true,
    allowHyphenSpaceEquivalence: opts.allowHyphenSpaceEquivalence ?? true,
  };

  const normalizedUser = normalizeEnglishAnswerText(userInput || '', normOptions);
  if (!normalizedUser) {
    return { isCorrect: false, normalizedUser: '' };
  }

  const rawCandidates: string[] = [];
  if (typeof opts.expected === 'string' && opts.expected.trim()) {
    rawCandidates.push(opts.expected);
  }
  if (opts.acceptedAnswers) {
    for (const cand of opts.acceptedAnswers) {
      if (typeof cand === 'string' && cand.trim() && !rawCandidates.includes(cand)) {
        rawCandidates.push(cand);
      }
    }
  }

  for (const rawCand of rawCandidates) {
    const variants =
      normOptions.mode === 'slot'
        ? expandOptionalAnswerBrackets(rawCand, normOptions)
        : [normalizeEnglishAnswerText(rawCand, normOptions)].filter(Boolean);
    if (variants.includes(normalizedUser)) {
      return {
        isCorrect: true,
        normalizedUser,
        matchedAnswer: rawCand,
      };
    }
  }

  return {
    isCorrect: false,
    normalizedUser,
  };
}
