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

type LinterLike = {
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

let linterPromise: Promise<LinterLike> | null = null;
let loadFailureReason: string | null = null;

function resolveHarperWasmUrl(): string {
  const base = typeof document !== 'undefined' && document.baseURI ? document.baseURI : 'http://localhost/';
  return new URL('wasm/harper_wasm_slim_bg.wasm', base).href;
}

async function getHarperLinter(): Promise<LinterLike> {
  if (loadFailureReason) {
    throw new Error(loadFailureReason);
  }
  if (!linterPromise) {
    linterPromise = (async () => {
      if (typeof WebAssembly === 'undefined') {
        throw new Error('当前浏览器不支持 WebAssembly，已自动降级为本地词数与必用词核验');
      }
      const mod = await import('harper.js');
      const wasmUrl = resolveHarperWasmUrl();
      const binary = mod.createBinaryModuleFromUrl(wasmUrl, 'slim');
      const linter = new mod.LocalLinter({
        binary,
        dialect: mod.Dialect.British,
      });
      await linter.setup();
      return linter as unknown as LinterLike;
    })().catch((err) => {
      linterPromise = null;
      const msg = err instanceof Error ? err.message : String(err);
      loadFailureReason = `本地语法引擎未能在本设备上加载（${msg}），已自动回退为词数与基础检查`;
      throw new Error(loadFailureReason);
    });
  }
  return linterPromise;
}

export function isHarperLoaded(): boolean {
  return linterPromise !== null && loadFailureReason === null;
}

export function resetHarperLoaderForTest(): void {
  linterPromise = null;
  loadFailureReason = null;
}

/**
 * Run local British-English Harper hints on user text. Never throws and never outputs a score.
 */
export async function checkEnglishWithHarper(
  text: string,
  loaderOverride?: () => Promise<LinterLike>
): Promise<HarperCheckResult> {
  const trimmed = text.trim();
  if (!trimmed) {
    return { available: true, hints: [] };
  }
  try {
    const linter = loaderOverride ? await loaderOverride() : await getHarperLinter();
    const lints = await linter.lint(trimmed);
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
