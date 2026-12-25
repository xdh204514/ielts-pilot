# Third-Party Notices & Content Provenance

> Full auto-generated open-resource provenance counts and license links are maintained in `ATTRIBUTION.md` and `scripts/resources/ATTRIBUTION.md`.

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

## 2. Content Licensing & Open-Resource Integration (V7.1+)

- **Content License**: `CC BY-SA 4.0` (see `LICENSE-CONTENT`), replacing earlier `CC BY-NC-SA 4.0` for full compatibility with CC BY-SA 4.0 upstream wordlists and corpora (NGSL 1.01, NAWL 1.0, Octanove C1/C2, Simple English Wikipedia).
- **Reading & Academic Vocabulary (`web/public/packs/reading_vocab_core.json`)**: Built from NGSL 1.01 (CC BY-SA 4.0), NAWL 1.0 (CC BY-SA 4.0), CEFR-J Vocabulary Profile 1.5 (TUFS, free with citation), Octanove C1/C2 1.0 (CC BY-SA 4.0), ipa-dict `en_UK` (MIT), and ECDICT metadata only (MIT; zero Chinese definitions copied). All Chinese definitions and contextual examples are `self_generated` and verified by independent §9.1 review.
- **Listening Spelling Core (`web/public/packs/starter_public.json`)**: Built from a 10-scenario × 11-spelling-rule matrix (§9.6) grounded in NGSL/NAWL/CEFR-J with full per-entry `source` fields.
- **Curriculum, Passages, Paraphrases & 100 Sentences (`web/public/packs/v6/**`)**: Every item carries structured `source` metadata verified by `L-SRC`, `L-BANNED`, and `L-UPSTREAM` in `scripts/lint_content.py`.

## 3. UI Interaction Inspiration Disclosures (Zero Code or Content Copied)

- `cuixueshe/earthworm` (`AGPL-3.0`): Sentence-length progression UX concept only; zero code or sentences copied.
- `RealKai42/qwerty-learner` / `TypeWords` (`GPL-3.0`): Multi-tier spelling ramp-up UX concept only; zero code or dictionaries copied.
- `hefengxian/my-ielts`, `tinyzqh/IELTS_100_Sentence`, `openIELTS`, `IELTS-practice`: Zero code or content copied (continuously verified by `L-UPSTREAM`).

## 4. Speech & Fallback Endpoints Disclosure

- Pre-generated listening audio sprites produced at build time with `Kokoro-82M` (Apache-2.0) are served statically with zero external runtime dependencies and labelled **“合成语音（Kokoro）”**.
- For ad-hoc word lookups without pre-generated audio, `"auto"` mode may fall back to online dictionary endpoints or the browser's local Web Speech API (`speechSynthesis`), and users can switch to `"system_only"` in **我的 → 偏好设置** for 100% offline local speech.
