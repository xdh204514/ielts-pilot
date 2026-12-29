/**
 * Lazy on-demand browser English grammar & spelling hint engine powered by Automattic Harper (Apache-2.0).
 *
 * Hard constraints (§2 Stage 5 & §8):
 * - NEVER loaded on initial app boot; dynamically imports `harper.js` + `wasm/harper_wasm_slim_bg.wasm`
 *   ONLY when the learner explicitly triggers local grammar hints.
 * - NEVER computes or displays a numeric grammar score or IELTS band! Only surfaces concrete
 *   spelling / subject-verb / article / punctuation hints with optional replacement suggestions.
 * - Gracefully degrades on memory-constrained / non-WASM browsers (e.g., older iPad Safari) without throwing.
 */

export interface HarperGrammarHint {
  id: string;
  spanText: string;
  start: number;
  end: number;
  kind: string;
  message: string;
  suggestions: string[];
}

export interface HarperCheckResult {
  available: boolean;
  hints: HarperGrammarHint[];
  errorMessage?: string;
}

export type HarperLinterLike = {
  lint: (text: string) => Promise<
    Array<{
      get_problem_text: () => string;
      lint_kind_pretty: () => string;
      message: () => string;
      span: () => { start: number; end: number };
      suggestions: () => Array<{ get_replacement_text: () => string }>;
    }>
  >;
  setup: () => Promise<void>;
};

export interface HarperModuleLike {
  createBinaryModuleFromUrl: (url: string, flavor?: 'full' | 'slim') => unknown;
  WorkerLinter?: new (init: { binary: unknown; dialect: unknown }) => HarperLinterLike;
  LocalLinter: new (init: { binary: unknown; dialect: unknown }) => HarperLinterLike;
  Dialect: { British: unknown };
}

let linterInitPromise: Promise<HarperLinterLike> | null = null;
let linterLoaded = false;
let harperModuleImporterOverride: (() => Promise<HarperModuleLike>) | null = null;

function resolveHarperWasmUrl(): string {
  const base = typeof document !== 'undefined' && document.baseURI ? document.baseURI : 'http://localhost/';
  return new URL('wasm/harper_wasm_slim_bg.wasm', base).href;
}

export function createHarperLinterFromModule(
  mod: HarperModuleLike,
  wasmUrl: string,
  hasWorker: boolean = typeof Worker !== 'undefined'
): HarperLinterLike {
  const binary = mod.createBinaryModuleFromUrl(wasmUrl, 'slim');
  const LinterCtor =
    hasWorker && typeof mod.WorkerLinter === 'function' ? mod.WorkerLinter : mod.LocalLinter;
  return new LinterCtor({
    binary,
    dialect: mod.Dialect.British,
  });
}

async function getHarperLinter(): Promise<HarperLinterLike> {
  if (!linterInitPromise) {
    linterInitPromise = (async () => {
      if (typeof WebAssembly === 'undefined') {
        throw new Error('当前浏览器不支持 WebAssembly，已自动降级为本地词数与必用词核验');
      }
      const mod = harperModuleImporterOverride
        ? await harperModuleImporterOverride()
        : ((await import('harper.js')) as unknown as HarperModuleLike);
      const wasmUrl = resolveHarperWasmUrl();
      const linter = createHarperLinterFromModule(mod, wasmUrl, typeof Worker !== 'undefined');
      await linter.setup();
      linterLoaded = true;
      return linter;
    })().catch((err) => {
      // Reset cached init promise so transient WASM/Worker load failures allow subsequent retry!
      linterInitPromise = null;
      linterLoaded = false;
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`本地语法引擎未能在本设备上加载（${msg}），已自动回退为词数与基础检查`);
    });
  }
  return linterInitPromise;
}

export function isHarperLoaded(): boolean {
  return linterLoaded && linterInitPromise !== null;
}

export function setHarperModuleImporterForTest(
  importer: (() => Promise<HarperModuleLike>) | null
): void {
  harperModuleImporterOverride = importer;
}

export function resetHarperLoaderForTest(): void {
  linterInitPromise = null;
  linterLoaded = false;
  harperModuleImporterOverride = null;
}

/**
 * Run local British-English Harper hints on user text. Never throws and never outputs a score.
 * Passes untrimmed `text` directly to `linter.lint(text)` so span `start`/`end` offsets match `text` 1:1.
 */
export async function checkEnglishWithHarper(
  text: string,
  loaderOverride?: () => Promise<HarperLinterLike>
): Promise<HarperCheckResult> {
  if (!text.trim()) {
    return { available: true, hints: [] };
  }
  try {
    const linter = loaderOverride ? await loaderOverride() : await getHarperLinter();
    const lints = await linter.lint(text);
    const hints: HarperGrammarHint[] = [];
    for (let i = 0; i < Math.min(lints.length, 25); i++) {
      const l = lints[i];
      const sp = l.span();
      const sugs = (l.suggestions() || [])
        .map((s) => s.get_replacement_text())
        .filter((s) => s.length > 0)
        .slice(0, 3);
      hints.push({
        id: `h_${i}_${sp.start}_${sp.end}`,
        spanText: l.get_problem_text(),
        start: sp.start,
        end: sp.end,
        kind: l.lint_kind_pretty(),
        message: l.message(),
        suggestions: sugs,
      });
    }
    return { available: true, hints };
  } catch (err) {
    return {
      available: false,
      hints: [],
      errorMessage: err instanceof Error ? err.message : String(err),
    };
  }
}
