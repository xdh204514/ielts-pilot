import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { SEMANTIC_TOKENS, type SemanticCategory } from '../src/engine/semanticTokens';

const WEB_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(WEB_ROOT, '..');
const SRC_ROOT = path.join(WEB_ROOT, 'src');
const INDEX_HTML_PATH = path.join(WEB_ROOT, 'index.html');
const INDEX_CSS_PATH = path.join(SRC_ROOT, 'index.css');
const PACKAGE_JSON_PATH = path.join(WEB_ROOT, 'package.json');
const PACKAGE_LOCK_PATH = path.join(WEB_ROOT, 'package-lock.json');
const MASTER_MD_PATH = path.join(REPO_ROOT, 'design-system/english-pilot/MASTER.md');

const FUNCTIONAL_EMOJI_RE =
  /\p{Extended_Pictographic}|\p{Emoji_Presentation}|[\u2600-\u27BF\u2300-\u23FF\u2B50]/u;
const TRUNCATE_CLASS_RE = /\btruncate\b|\bline-clamp-\d+\b/;
const LOOKBEHIND_RE = /\(\?<=|\(\?<!/;

interface ParsedSourceEntry {
  absPath: string;
  relPath: string;
  content: string;
  sourceFile: ts.SourceFile;
}

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

const ALL_SRC_FILES = walkFiles(SRC_ROOT);
const TS_AND_TSX_FILES: ParsedSourceEntry[] = ALL_SRC_FILES.filter(
  (f) => f.endsWith('.ts') || f.endsWith('.tsx')
).map((absPath) => {
  const content = fs.readFileSync(absPath, 'utf-8');
  const relPath = path.relative(SRC_ROOT, absPath).split(path.sep).join('/');
  const sourceFile = ts.createSourceFile(
    absPath,
    content,
    ts.ScriptTarget.Latest,
    true,
    absPath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  return { absPath, relPath, content, sourceFile };
});

function formatNodeLocation(sf: ts.SourceFile, relPath: string, pos: number): string {
  const { line, character } = sf.getLineAndCharacterOfPosition(pos);
  return `${relPath}:${line + 1}:${character + 1}`;
}

function getJsxAttribute(
  opening: ts.JsxOpeningElement | ts.JsxSelfClosingElement,
  attrName: string,
  sf: ts.SourceFile
): ts.JsxAttribute | undefined {
  for (const prop of opening.attributes.properties) {
    if (ts.isJsxAttribute(prop) && prop.name.getText(sf) === attrName) {
      return prop;
    }
  }
  return undefined;
}

function hasTitleOrTooltipOnOpening(
  opening: ts.JsxOpeningElement | ts.JsxSelfClosingElement,
  sf: ts.SourceFile
): boolean {
  const tagName = opening.tagName.getText(sf);
  if (tagName === 'Tooltip' || tagName.endsWith('.Tooltip')) {
    return true;
  }

  const titleAttr = getJsxAttribute(opening, 'title', sf);
  if (titleAttr) {
    if (!titleAttr.initializer) return false;
    if (ts.isStringLiteral(titleAttr.initializer)) {
      return titleAttr.initializer.text.trim().length > 0;
    }
    return true;
  }

  for (const prop of opening.attributes.properties) {
    if (ts.isJsxSpreadAttribute(prop)) {
      const spreadText = prop.expression.getText(sf);
      if (/\btitle\b/.test(spreadText)) {
        return true;
      }
    }
  }

  return false;
}

function isProtectedTruncateElement(
  opening: ts.JsxOpeningElement | ts.JsxSelfClosingElement,
  sf: ts.SourceFile
): boolean {
  if (hasTitleOrTooltipOnOpening(opening, sf)) {
    return true;
  }

  let current: ts.Node | undefined = ts.isJsxOpeningElement(opening)
    ? opening.parent?.parent
    : opening.parent;

  while (current) {
    if (ts.isFunctionDeclaration(current) || ts.isMethodDeclaration(current)) {
      break;
    }
    if (ts.isJsxElement(current) && hasTitleOrTooltipOnOpening(current.openingElement, sf)) {
      return true;
    }
    current = current.parent;
  }

  return false;
}

function collectAstEmojiViolations(sf: ts.SourceFile, relPath: string): string[] {
  const violations: string[] = [];
  const visit = (node: ts.Node) => {
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    ) {
      const text = node.text;
      const match = FUNCTIONAL_EMOJI_RE.exec(text);
      if (match) {
        const loc = formatNodeLocation(sf, relPath, node.getStart(sf));
        const snippet = text.replace(/\s+/g, ' ').trim().slice(0, 80);
        violations.push(`${loc} matched "${match[0]}" in "${snippet}"`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return violations;
}

function collectUnprotectedTruncateViolations(
  sf: ts.SourceFile,
  relPath: string
): { checked: number; violations: string[] } {
  const violations: string[] = [];
  let checked = 0;

  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const classAttr = getJsxAttribute(node, 'className', sf);
      if (classAttr && classAttr.initializer) {
        const classText = classAttr.initializer.getText(sf);
        if (TRUNCATE_CLASS_RE.test(classText)) {
          checked += 1;
          if (!isProtectedTruncateElement(node, sf)) {
            const loc = formatNodeLocation(sf, relPath, node.getStart(sf));
            const snippet = node.getText(sf).replace(/\s+/g, ' ').slice(0, 110);
            violations.push(`${loc} -> ${snippet}`);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return { checked, violations };
}

describe('V9.4 Editorial Studio Visual & AST Architecture Contracts', () => {
  it('Contract 1: enforces zero functional emojis across all runtime AST text nodes in web/src/**/*.{ts,tsx} and web/index.html', () => {
    // Self-verify AST emoji scanner catches runtime text while ignoring code comments
    const probeSf = ts.createSourceFile(
      'probe.tsx',
      '// 💡 comment emoji allowed\nconst label = "🔥 Streak";\nconst view = <span>✨ New</span>;',
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    );
    expect(collectAstEmojiViolations(probeSf, 'probe.tsx')).toHaveLength(2);

    expect(TS_AND_TSX_FILES.length).toBeGreaterThan(100);
    const violations: string[] = [];

    for (const { relPath, sourceFile } of TS_AND_TSX_FILES) {
      violations.push(...collectAstEmojiViolations(sourceFile, relPath));
    }

    const indexHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');
    const htmlWithoutComments = indexHtml.replace(/<!--[\s\S]*?-->/g, '');
    const htmlMatch = FUNCTIONAL_EMOJI_RE.exec(htmlWithoutComments);
    if (htmlMatch) {
      violations.push(`index.html matched "${htmlMatch[0]}"`);
    }

    expect(violations).toEqual([]);
  });

  it('Contract 2: enforces 100% offline Crimson Pro serif fonts and zero external Google Fonts CDN requests', () => {
    const cdnPattern = /fonts\.googleapis\.com|fonts\.gstatic\.com/i;
    const cdnViolations: string[] = [];

    for (const absPath of ALL_SRC_FILES) {
      if (absPath.endsWith('.woff2') || absPath.endsWith('.png') || absPath.endsWith('.jpg')) {
        const rawLatin1 = fs.readFileSync(absPath, 'latin1');
        if (cdnPattern.test(rawLatin1)) {
          cdnViolations.push(path.relative(WEB_ROOT, absPath));
        }
      } else {
        const text = fs.readFileSync(absPath, 'utf-8');
        if (cdnPattern.test(text)) {
          cdnViolations.push(path.relative(WEB_ROOT, absPath));
        }
      }
    }

    const indexHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');
    if (cdnPattern.test(indexHtml)) {
      cdnViolations.push('index.html');
    }
    expect(cdnViolations).toEqual([]);

    const requiredFontAssets = [
      'assets/fonts/crimson-pro-latin.woff2',
      'assets/fonts/crimson-pro-latin-italic.woff2',
      'assets/fonts/CRIMSON_PRO_OFL.txt',
    ];
    for (const relAsset of requiredFontAssets) {
      const assetPath = path.join(SRC_ROOT, relAsset);
      expect(fs.existsSync(assetPath), `Missing font asset ${relAsset}`).toBe(true);
      expect(fs.statSync(assetPath).size, `Empty font asset ${relAsset}`).toBeGreaterThan(0);
    }

    const indexCss = fs.readFileSync(INDEX_CSS_PATH, 'utf-8');
    expect(indexCss).toContain('font-family: "Crimson Pro"');
    expect(indexCss).toContain('./assets/fonts/crimson-pro-latin.woff2');
    expect(indexCss).toContain('./assets/fonts/crimson-pro-latin-italic.woff2');
    expect(indexCss).toContain('font-display: swap');
    expect(indexCss).toMatch(
      /\.font-academic-serif,\s*\.font-editorial-serif\s*\{\s*font-family:\s*var\(--font-editorial-serif\);/
    );

    const requiredSerifViews = [
      'features/reading/PassageExamPlayer.tsx',
      'modules/ReadingView.tsx',
      'features/fsrs/FsrsReviewStage.tsx',
      'components/GlobalWordLookupLayer.tsx',
      'modules/HundredSentencesView.tsx',
    ];
    for (const relView of requiredSerifViews) {
      const viewContent = fs.readFileSync(path.join(SRC_ROOT, relView), 'utf-8');
      expect(
        /font-editorial-serif|font-academic-serif/.test(viewContent),
        `Expected ${relView} to mount font-editorial-serif or font-academic-serif`
      ).toBe(true);
    }
  });

  it('Contract 3: enforces Editorial Studio palette tokens in MASTER.md & index.css and the SEMANTIC_TOKENS 6px Semantic Dot Law', () => {
    expect(fs.existsSync(MASTER_MD_PATH)).toBe(true);
    const masterMd = fs.readFileSync(MASTER_MD_PATH, 'utf-8');
    expect(masterMd).toContain('Editorial Studio');
    expect(masterMd).toContain('#F8F7F4');
    expect(masterMd).toContain('#111214');
    expect(masterMd).toContain('#1E3A5F');
    expect(masterMd).toContain('Crimson Pro');

    const indexCss = fs.readFileSync(INDEX_CSS_PATH, 'utf-8');
    expect(indexCss).toContain('--surface-canvas: #F8F7F4');
    expect(indexCss).toContain('--surface-canvas: #111214');
    expect(indexCss).toContain('--brand-primary: #1E3A5F');
    expect(indexCss).toContain('--brand-primary: #2B4F81');
    expect(indexCss).toContain('--brand-text: #93B4F8');
    expect(indexCss).toContain('@media (prefers-reduced-motion: reduce)');

    const categories: SemanticCategory[] = [
      'core_word',
      'collocation',
      'sentence_pattern',
      'syntax_breakdown',
    ];
    expect(Object.keys(SEMANTIC_TOKENS).sort()).toEqual([...categories].sort());

    const pastelCardTintRe = /\b(?:emerald|amber|blue|indigo|rose|sky|violet|purple)-50\b/;
    const dots = new Set<string>();

    for (const cat of categories) {
      const spec = SEMANTIC_TOKENS[cat];
      expect(spec.id).toBe(cat);
      expect(spec.surfaceCls).toBe('bg-[var(--surface-card)]');
      expect(spec.borderCls).toBe('border-[var(--border-hairline)]');
      expect(spec.badgeCls).toBe(
        'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
      );
      expect(pastelCardTintRe.test(spec.surfaceCls)).toBe(false);
      expect(pastelCardTintRe.test(spec.borderCls)).toBe(false);
      expect(pastelCardTintRe.test(spec.badgeCls)).toBe(false);
      expect(spec.dotCls.trim().length).toBeGreaterThan(0);
      dots.add(spec.dotCls.trim());
    }

    expect(dots.size).toBe(4);
  });

  it('Contract 4: enforces App shell canvas, monochrome header chips, mobile safe-area inset, zero prototype artifacts, and adaptive single/split-desk layouts', () => {
    const appTsx = fs.readFileSync(path.join(SRC_ROOT, 'App.tsx'), 'utf-8');
    expect(appTsx).toContain('bg-[var(--surface-canvas)] text-[var(--ink-primary)]');
    expect(appTsx).not.toContain('bg-slate-50/50 dark:bg-slate-950');
    expect(appTsx).toMatch(
      /data-mobile-bottom-nav="true"[\s\S]{0,220}safe-area-inset-bottom/
    );
    expect(appTsx).toMatch(
      /data-header-track-pill="true"[\s\S]{0,360}bg-\[var\(--surface-inset\)\]/
    );

    const prototypeLeaks: string[] = [];
    for (const { relPath, content } of TS_AND_TSX_FILES) {
      if (
        relPath.includes('features/prototype') ||
        /\b(?:PrototypeSwitcher|DevPrototypeHost)\b/.test(content)
      ) {
        prototypeLeaks.push(relPath);
      }
    }
    expect(prototypeLeaks).toEqual([]);
    expect(fs.existsSync(path.join(SRC_ROOT, 'features/prototype'))).toBe(false);

    const splitDeskFiles = [
      'features/reading/PassageExamPlayer.tsx',
      'features/benchmark/ParagraphMatchingPlayer.tsx',
      'features/benchmark/BankedClozePlayer.tsx',
      'modules/ReadingView.tsx',
    ];
    for (const relPath of splitDeskFiles) {
      const src = fs.readFileSync(path.join(SRC_ROOT, relPath), 'utf-8');
      expect(src, `${relPath} missing lg:grid-cols-12`).toContain('lg:grid-cols-12');
      expect(src, `${relPath} missing lg:col-span-7`).toContain('lg:col-span-7');
      expect(src, `${relPath} missing lg:col-span-5`).toContain('lg:col-span-5');
    }

    const readingViewSrc = fs.readFileSync(
      path.join(SRC_ROOT, 'modules/ReadingView.tsx'),
      'utf-8'
    );
    expect(readingViewSrc).toContain('max-w-3xl');
    expect(readingViewSrc).toMatch(/<=\s*180/);

    // Enforce 100% zero legacy blue-600 / font-extrabold / slate-900 across all web/src/**/*.{ts,tsx}
    const legacyClassViolations: string[] = [];
    const legacyClassRe = /\b(?:blue-600|font-extrabold|slate-900)\b/;
    for (const { relPath, content } of TS_AND_TSX_FILES) {
      const m = legacyClassRe.exec(content);
      if (m) {
        legacyClassViolations.push(`${relPath} matched "${m[0]}"`);
      }
    }
    expect(legacyClassViolations).toEqual([]);
  });

  it('Contract 5: enforces 100% title or <Tooltip> coverage on every JSX element with truncate or line-clamp-* across web/src/**/*.tsx', () => {
    // Self-verify AST truncate scanner catches unprotected elements and accepts title / <Tooltip>
    const probeTruncateSf = ts.createSourceFile(
      'probeTruncate.tsx',
      `const View = () => (
        <div>
          <span className="text-sm truncate">Missing title</span>
          <span className="line-clamp-2" title="Covered">{text}</span>
          <Tooltip content="Covered"><p className="truncate">{text}</p></Tooltip>
        </div>
      );`,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    );
    const probeResult = collectUnprotectedTruncateViolations(
      probeTruncateSf,
      'probeTruncate.tsx'
    );
    expect(probeResult.checked).toBe(3);
    expect(probeResult.violations).toHaveLength(1);

    const tsxFiles = TS_AND_TSX_FILES.filter((entry) => entry.relPath.endsWith('.tsx'));
    const violations: string[] = [];
    let checkedElements = 0;

    for (const { relPath, sourceFile } of tsxFiles) {
      const res = collectUnprotectedTruncateViolations(sourceFile, relPath);
      checkedElements += res.checked;
      violations.push(...res.violations);
    }

    expect(checkedElements).toBeGreaterThan(30);
    expect(violations).toEqual([]);
  });

  it('Contract 6: enforces zero bare React.lazy calls/imports outside lazyWithRetry.ts, zero JS regex lookbehind, and synced package version >= 9.4.0', () => {
    const reactDotLazyViolations: string[] = [];
    const directLazyImportsOutsideWrapper: string[] = [];
    const lookbehindViolations: string[] = [];
    let canonicalWrapperFound = false;

    for (const { relPath, content, sourceFile } of TS_AND_TSX_FILES) {
      if (/\bReact\.lazy\s*\(/.test(content)) {
        reactDotLazyViolations.push(`${relPath} (source React.lazy)`);
      }
      if (LOOKBEHIND_RE.test(content)) {
        lookbehindViolations.push(`${relPath} (source lookbehind)`);
      }

      const visit = (node: ts.Node) => {
        // Detect React.lazy(...) via AST property or element access
        if (
          ts.isPropertyAccessExpression(node) &&
          node.expression.getText(sourceFile) === 'React' &&
          node.name.text === 'lazy'
        ) {
          const loc = formatNodeLocation(sourceFile, relPath, node.getStart(sourceFile));
          reactDotLazyViolations.push(loc);
        }
        if (
          ts.isElementAccessExpression(node) &&
          node.expression.getText(sourceFile) === 'React' &&
          ts.isStringLiteral(node.argumentExpression) &&
          node.argumentExpression.text === 'lazy'
        ) {
          const loc = formatNodeLocation(sourceFile, relPath, node.getStart(sourceFile));
          reactDotLazyViolations.push(loc);
        }

        // Detect import { ..., lazy, ... } from 'react'
        if (
          ts.isImportDeclaration(node) &&
          ts.isStringLiteral(node.moduleSpecifier) &&
          node.moduleSpecifier.text === 'react' &&
          node.importClause?.namedBindings &&
          ts.isNamedImports(node.importClause.namedBindings)
        ) {
          for (const el of node.importClause.namedBindings.elements) {
            const importedName = (el.propertyName ?? el.name).text;
            if (importedName === 'lazy') {
              if (relPath === 'app/lazyWithRetry.ts') {
                canonicalWrapperFound = true;
              } else {
                const loc = formatNodeLocation(
                  sourceFile,
                  relPath,
                  el.getStart(sourceFile)
                );
                directLazyImportsOutsideWrapper.push(loc);
              }
            }
          }
        }

        // Detect regex literal lookbehinds via AST
        if (ts.isRegularExpressionLiteral(node) && LOOKBEHIND_RE.test(node.text)) {
          const loc = formatNodeLocation(sourceFile, relPath, node.getStart(sourceFile));
          lookbehindViolations.push(loc);
        }

        // Detect new RegExp('(?<=...)') or RegExp('(?<!...)') via AST
        if (
          (ts.isCallExpression(node) || ts.isNewExpression(node)) &&
          node.expression.getText(sourceFile) === 'RegExp' &&
          node.arguments &&
          node.arguments.length > 0
        ) {
          const firstArg = node.arguments[0];
          if (
            (ts.isStringLiteral(firstArg) || ts.isNoSubstitutionTemplateLiteral(firstArg)) &&
            LOOKBEHIND_RE.test(firstArg.text)
          ) {
            const loc = formatNodeLocation(sourceFile, relPath, node.getStart(sourceFile));
            lookbehindViolations.push(loc);
          }
        }

        ts.forEachChild(node, visit);
      };
      visit(sourceFile);
    }

    expect(canonicalWrapperFound).toBe(true);
    expect(reactDotLazyViolations).toEqual([]);
    expect(directLazyImportsOutsideWrapper).toEqual([]);
    expect(lookbehindViolations).toEqual([]);

    const pkg = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf-8')) as {
      version: string;
    };
    const lock = JSON.parse(fs.readFileSync(PACKAGE_LOCK_PATH, 'utf-8')) as {
      version: string;
      packages?: Record<string, { version?: string }>;
    };
    expect(pkg.version).toBe(lock.version);
    expect(pkg.version).toBe(lock.packages?.['']?.version);
    const [major, minor] = pkg.version.split('.').map(Number);
    expect(major * 1000 + minor).toBeGreaterThanOrEqual(9004);
  });
});
