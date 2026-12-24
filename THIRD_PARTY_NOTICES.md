# Third-Party Notices & Content Provenance

## 1. Runtime & Build Open-Source Dependencies (`web/package.json`)

| Package | License | Purpose |
|---|---|---|
| `react` / `react-dom` | MIT | Declarative UI rendering |
| `dexie` / `dexie-react-hooks` | Apache-2.0 | Local IndexedDB (`IeltsPilotDB_V7`) storage & reactive queries |
| `ts-fsrs` | MIT | Free Spaced Repetition Scheduler (FSRS) memory scheduling |
| `zod` | MIT | Strict runtime schema validation for content packs, AI outputs, and V7 backups |
| `jsonrepair` | MIT | Fallback dirty JSON repair for clipboard AI responses and backups |
| `lucide-react` | ISC | Tree-shaken UI icons |
| `vite` / `vitest` / `vite-plugin-pwa` / `tailwindcss` | MIT | Static PWA build, Workbox service worker precaching, and unit test runner |

## 2. Content Provenance & Pedagogical Inspiration (`I4` Audit Record)

1. **4,480-Item 3-Tier Lexical & Collocation Pool (`scripts/corpus_data/generate_clean_lexical_pool.py` -> `lexical_pool.json`)**
   - **Provenance**: **100% self-authored (`自编`)** for IELTS Pilot V7 under `CC BY-NC-SA 4.0`.
   - Comprises 1,568 survival/campus/lecture listening items, 3,045 disjoint CEFR B1–C1 academic reading items, and 310 thematic speaking/writing collocations, with original UK RP IPA transcriptions and Chinese definitions. Zero files or entries are copied from `RealKai42/qwerty-learner` (GPL-3.0) or commercial vocabulary books.

2. **60-Lesson 6-Stage Curriculum, Academic Passages, Paraphrase Bank & 100 Annotated Sentences (`scripts/v6_data/**`)**
   - **Provenance**: **100% self-authored (`自编`)** original practice materials under `CC BY-NC-SA 4.0`.
   - No Cambridge IELTS past-paper passages, audio recordings, official Band Descriptors verbatim prose, or commercial textbook lists are reproduced. Writing and Speaking rubric summaries inside `web/src/providers/aiCoach.ts` are independently paraphrased summaries with links to publicly available official IELTS information.

3. **UI Interaction Inspiration Disclosures (Zero Code or Content Copied)**
   - `cuixueshe/earthworm` (`AGPL-3.0`): Inspired the word-by-word sentence construction and blind-retype interaction concept (`DualModeSentenceBuilder`). Zero code, identifiers, or curriculum sentences from `earthworm` are used in this repository.
   - `RealKai42/qwerty-learner` (`GPL-3.0`): Inspired the immediate muscle-memory retype-on-typo UX in `ListeningView`. Zero code or dictionary files from `qwerty-learner` are used.
   - `hefengxian/my-ielts` & `tinyzqh/IELTS_100_Sentence`: Neither repository carries an open-source license; zero sentences, word lists, or code from those repositories are included in IELTS Pilot V7.

## 3. Public Pronunciation Endpoints Disclosure (`H2`)

- In **"自动优选音源" (`auto`)** mode, the client browser may request pronunciation audio streams from public dictionary/translation endpoints (`dict.youdao.com`, `fanyi.baidu.com`, or the project's Origin-protected Cloudflare Pages Edge Function `/api/tts`).
- Availability of third-party public endpoints is not guaranteed and may change at any time. Users can switch to **"仅系统离线语音" (`system_only`)** in **我的 → 设置** at any time for 100% local, zero-network Web Speech API synthesis.
