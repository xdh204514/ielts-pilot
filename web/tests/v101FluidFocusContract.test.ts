// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  getActiveSpringCount,
  isSpringLoopRunning,
  isTestRuntime,
  projectMomentum,
  rubberband,
  Spring,
  SPRING_PRESETS,
  stepAllSprings,
} from '../src/engine/springPhysics';
import {
  FluidModalShell,
  HydraulicCollapse,
  LiquidMorphBox,
  OpticalClipTabs,
  sanitizeGhostNode,
  SpringUnderlineTabs,
} from '../src/components/FluidMotion';
import {
  MasteryCourseWorkspaceShell,
  type WorkspaceShellRenderApi,
  type WorkspaceShellUnit,
} from '../src/features/course/MasteryCourseWorkspaceShell';
import { MasteryUnitPlayer } from '../src/features/course/MasteryUnitPlayer';
import type { V10MasteryCoursePack } from '../src/types/v10MasterySchema';
import { resolveRouteTransition, type AppRoute } from '../src/app/Router';
import { maskAnswerInContextSentence } from '../src/engine/clozeMask';
import { isSafeQuizKeyEvent, matchChoiceKeyIndex } from '../src/engine/quizKeyboard';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const WEB_ROOT = path.resolve(__dirname, '..');
const SRC_ROOT = path.join(WEB_ROOT, 'src');
const read = (rel: string) => fs.readFileSync(path.join(SRC_ROOT, rel), 'utf-8');

function collectDataAttrLeaks(root: Element): string[] {
  const leaks: string[] = [];
  for (const el of [root, ...Array.from(root.querySelectorAll('*'))]) {
    for (const attr of Array.from(el.attributes)) {
      const n = attr.name.toLowerCase();
      if (n.startsWith('data-') || n === 'id' || n === 'role') leaks.push(`${el.tagName}[${n}]`);
    }
  }
  return leaks;
}

function simulate(dtSeconds: number, totalSeconds: number, s: Spring, samples: Map<number, number>) {
  const frames = Math.round(totalSeconds / dtSeconds);
  for (let i = 1; i <= frames; i++) {
    s.step(dtSeconds);
    const tMs = Math.round(i * dtSeconds * 1000);
    samples.set(tMs, s.x);
  }
}

describe('V10.1 ① 240Hz sub-stepped spring physics (deterministic math)', () => {
  it('converges identically at 60Hz and 120Hz (< 0.5px drift at every shared timestamp)', () => {
    const s60 = new Spring(0, SPRING_PRESETS.shell);
    const s120 = new Spring(0, SPRING_PRESETS.shell);
    s60.animateTo(320);
    s120.animateTo(320);
    const a = new Map<number, number>();
    const b = new Map<number, number>();
    simulate(1 / 60, 1.2, s60, a);
    simulate(1 / 120, 1.2, s120, b);
    let maxDrift = 0;
    let shared = 0;
    for (const [t, x] of a) {
      const y = b.get(t);
      if (y === undefined) continue;
      shared += 1;
      maxDrift = Math.max(maxDrift, Math.abs(x - y));
    }
    expect(shared).toBeGreaterThan(60);
    expect(maxDrift).toBeLessThan(0.5);
    expect(s60.settled && s120.settled).toBe(true);
    expect(s60.x).toBe(320);
    expect(s120.x).toBe(320);
    stepAllSprings(0.064);
  });

  it('preserves non-zero instantaneous velocity when retargeted mid-flight (no restart from rest)', () => {
    const s = new Spring(0, SPRING_PRESETS.glider);
    s.animateTo(400);
    for (let i = 0; i < 4; i++) s.step(1 / 60);
    const vBefore = s.v;
    const xBefore = s.x;
    expect(Math.abs(vBefore)).toBeGreaterThan(100);
    s.animateTo(-120);
    expect(s.v).toBe(vBefore);
    expect(s.x).toBe(xBefore);
    s.step(1 / 240);
    // Velocity evolves continuously from the inherited value (one sub-step can only bend it, never zero it).
    expect(Math.sign(s.v)).toBe(Math.sign(vBefore));
    expect(Math.abs(s.v - vBefore)).toBeLessThan(Math.abs(vBefore));
    s.animateTo(-120, -250);
    expect(s.v).toBeLessThan(vBefore);
    s.stop();
  });

  it('clamps a backgrounded-tab frame (dt > 64ms) and releases the global rAF loop at rest', () => {
    const s = new Spring(0, SPRING_PRESETS.spatial);
    s.animateTo(200);
    expect(getActiveSpringCount()).toBe(1);
    if (typeof requestAnimationFrame === 'function') expect(isSpringLoopRunning()).toBe(true);
    const clampProbe = new Spring(0, SPRING_PRESETS.spatial);
    clampProbe.animateTo(200);
    const twin = new Spring(0, SPRING_PRESETS.spatial);
    twin.animateTo(200);
    clampProbe.step(5);
    twin.step(0.064);
    expect(clampProbe.x).toBeCloseTo(twin.x, 9);
    clampProbe.stop();
    twin.stop();
    for (let i = 0; i < 400 && getActiveSpringCount() > 0; i++) stepAllSprings(1 / 60);
    expect(s.settled).toBe(true);
    expect(s.x).toBe(200);
    expect(getActiveSpringCount()).toBe(0);
    expect(isSpringLoopRunning()).toBe(false);
  });

  it('snaps synchronously (0ms) under the test runtime and exposes canonical presets + helpers', () => {
    expect(isTestRuntime()).toBe(true);
    const seen: Array<[number, boolean]> = [];
    const s = new Spring(10, SPRING_PRESETS.tactileDeck, (x, settled) => seen.push([x, settled]));
    s.setTarget(480, 900);
    expect(s.x).toBe(480);
    expect(s.v).toBe(0);
    expect(s.settled).toBe(true);
    expect(seen).toEqual([[480, true]]);
    expect(getActiveSpringCount()).toBe(0);
    expect(SPRING_PRESETS).toEqual({
      shell: { stiffness: 420, damping: 38 },
      glider: { stiffness: 460, damping: 38 },
      spatial: { stiffness: 390, damping: 34 },
      tactileDeck: { stiffness: 350, damping: 26 },
    });
    expect(rubberband(0, 140)).toBe(0);
    expect(Math.abs(rubberband(1000, 140))).toBeLessThan(140);
    expect(rubberband(-80, 140)).toBeCloseTo(-rubberband(80, 140), 9);
    expect(projectMomentum(1000)).toBeCloseTo((1 * 0.9965) / 0.0035, 6);
    const springSrc = read('engine/springPhysics.ts');
    expect(springSrc).toContain(
      "import.meta.env.MODE === 'test' || (typeof globalThis !== 'undefined' && '__vitest_worker__' in globalThis)"
    );
    expect(springSrc).not.toMatch(/import\.meta\.env\??\.VITEST/);
  });

  it('derives direction-aware top-level transitions from slot order and drill-down depth', () => {
    const today: AppRoute = { top: 'today' };
    const review: AppRoute = { top: 'review', section: 'due' };
    const shelf: AppRoute = { top: 'foundation', tab: 'overview' as never };
    const studio: AppRoute = { top: 'foundation', tab: 'overview' as never, studio: 'grammar' as never };
    expect(resolveRouteTransition(null, today)).toBe('none');
    expect(resolveRouteTransition(today, review)).toBe('forward');
    expect(resolveRouteTransition(review, today)).toBe('back');
    expect(resolveRouteTransition(shelf, studio)).toBe('depth-in');
    expect(resolveRouteTransition(studio, shelf)).toBe('depth-out');
    expect(resolveRouteTransition(studio, { ...studio, unit: 'G02' } as AppRoute)).toBe('none');
  });
});

describe('V10.1 ② layout subtraction static scan (zero top unit-pill walls, zero motion deps)', () => {
  const HOSTS = [
    'features/ielts/IeltsStrategyCoursePanel.tsx',
    'features/foundation/GrammarStudioView.tsx',
    'features/foundation/SoundSpellingStudioView.tsx',
  ];

  it('mounts MasteryCourseWorkspaceShell in 100% of multi-unit course hosts and removes the legacy 3-col pill wall', () => {
    const missing: string[] = [];
    const walls: string[] = [];
    for (const rel of HOSTS) {
      const src = read(rel);
      if (!/import\s*\{[^}]*MasteryCourseWorkspaceShell[^}]*\}\s*from\s*'[^']*MasteryCourseWorkspaceShell'/.test(src) ||
          !src.includes('<MasteryCourseWorkspaceShell')) {
        missing.push(rel);
      }
      const hits = src.match(/grid-cols-1 sm:grid-cols-2 lg:grid-cols-3/g) ?? [];
      if (hits.length > 0) walls.push(`${rel} x${hits.length}`);
    }
    expect(missing).toEqual([]);
    expect(walls).toEqual([]);
  });

  it('ships zero third-party motion libraries and keeps primitives free of bare React.lazy', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(WEB_ROOT, 'package.json'), 'utf-8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
    for (const banned of ['framer-motion', 'motion', 'gsap', 'react-spring', '@react-spring/web', 'popmotion']) {
      expect(deps[banned], `${banned} must not be installed`).toBeUndefined();
    }
    const motionSources = [
      'components/FluidMotion.tsx',
      'components/FluidMotionCore.tsx',
      'engine/springPhysics.ts',
      'features/course/MasteryCourseWorkspaceShell.tsx',
    ];
    for (const rel of motionSources) {
      const src = read(rel);
      expect(src).not.toMatch(/from ['"](?:framer-motion|motion|gsap|@react-spring\/web)['"]/);
      expect(src).not.toMatch(/\bReact\.lazy\s*\(/);
    }
    expect(read('features/course/MasteryCourseWorkspaceShell.tsx')).toContain('lg:[--ws-aside-base:272px]');
  });
});

describe('V10.1 ③ DOM purity: mirrors, ghosts, de-boxed shell', () => {
  let host: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    await act(async () => {
      root?.unmount();
    });
    root = null;
    host.remove();
  });

  it('OpticalClipTabs mirror layer is aria-hidden, pointer-events-none and leaks zero data-*/id/role', async () => {
    let value = 'b';
    const render = () =>
      root!.render(
        React.createElement(OpticalClipTabs, {
          items: ['a', 'b', 'c'].map((id) => ({
            id,
            label: `Tab ${id}`,
            dataAttrs: { 'data-demo-tab': id },
            suffix: ({ mirror }: { mirror: boolean }) =>
              React.createElement('span', mirror ? {} : { 'data-demo-badge': id }, '1'),
          })),
          value,
          onChange: (id: string) => {
            value = id;
          },
          variant: 'elevated-card',
          dataAttrs: { 'data-demo-rail': 'true' },
        })
      );
    await act(async () => render());
    expect(host.querySelectorAll('[data-demo-tab]')).toHaveLength(3);
    expect(host.querySelectorAll('[data-demo-badge]')).toHaveLength(3);
    expect(host.querySelectorAll('[data-demo-rail]')).toHaveLength(1);
    expect(host.querySelectorAll('[role="tab"]')).toHaveLength(3);
    expect(host.querySelector('[data-demo-tab="b"]')?.getAttribute('aria-selected')).toBe('true');
    const mirror = host.querySelector('[aria-hidden="true"].pointer-events-none');
    expect(mirror).not.toBeNull();
    expect(collectDataAttrLeaks(mirror!)).toEqual([]);
    await act(async () => {
      (host.querySelector('[data-demo-tab="c"]') as HTMLButtonElement).click();
    });
    expect(value).toBe('c');
  });

  it('SpringUnderlineTabs keeps exactly one real button per item and an aria-hidden cursor', async () => {
    await act(async () =>
      root!.render(
        React.createElement(SpringUnderlineTabs, {
          items: ['x', 'y'].map((id) => ({ id, label: id, dataAttrs: { 'data-sub-tab': id } })),
          value: 'y',
          onChange: () => undefined,
        })
      )
    );
    expect(host.querySelectorAll('[data-sub-tab]')).toHaveLength(2);
    const active = host.querySelector('[data-sub-tab="y"]')!;
    expect(active.className).toContain('text-[var(--brand-text)]');
    expect(active.className).toContain('font-semibold');
    const cursor = host.querySelector('[aria-hidden="true"].pointer-events-none');
    expect(cursor && collectDataAttrLeaks(cursor)).toEqual([]);
  });

  it('LiquidMorphBox renders synchronously with zero ghosts in tests; sanitizeGhostNode strips every selector', async () => {
    const renderStage = (k: string) =>
      root!.render(
        React.createElement(
          LiquidMorphBox,
          { stageKey: k, direction: 1 },
          React.createElement('div', { 'data-stage-content': k }, `Stage ${k}`)
        )
      );
    await act(async () => renderStage('u1:1'));
    expect(host.querySelector('[data-stage-content="u1:1"]')).not.toBeNull();
    await act(async () => renderStage('u1:2'));
    expect(host.querySelectorAll('[data-stage-content]')).toHaveLength(1);
    expect(host.querySelector('[data-stage-content="u1:2"]')).not.toBeNull();
    expect(host.querySelectorAll('.liquid-ghost-layer')).toHaveLength(0);

    const probe = document.createElement('div');
    probe.innerHTML =
      '<section id="s" data-mastery-unit-player="IL01" role="region" tabindex="0">' +
      '<button data-mastery-stage-tab="1" role="tab" aria-controls="p1">A</button>' +
      '<input type="radio" name="q1" id="r1" checked /><label for="r1">B</label></section>';
    const ghost = probe.firstElementChild!;
    sanitizeGhostNode(ghost);
    expect(ghost.getAttribute('aria-hidden')).toBe('true');
    expect(ghost.hasAttribute('inert')).toBe(true);
    expect(collectDataAttrLeaks(ghost)).toEqual([]);
    expect(ghost.querySelectorAll('[name],[for],[tabindex],[aria-controls]')).toHaveLength(0);
  });

  it('HydraulicCollapse mounts/unmounts synchronously and resets instantly when itemKey changes', async () => {
    const renderCollapse = (open: boolean, itemKey: string) =>
      root!.render(
        React.createElement(
          HydraulicCollapse,
          { open, itemKey, 'data-collapse-probe': itemKey },
          React.createElement('p', { 'data-answer': itemKey }, 'answer')
        )
      );
    await act(async () => renderCollapse(false, 'q1'));
    expect(host.querySelector('[data-answer]')).toBeNull();
    await act(async () => renderCollapse(true, 'q1'));
    expect(host.querySelector('[data-answer="q1"]')).not.toBeNull();
    await act(async () => renderCollapse(false, 'q2'));
    expect(host.querySelector('[data-answer]')).toBeNull();
    expect(host.querySelector('[data-collapse-probe]')).toBeNull();
  });

  it('MasteryCourseWorkspaceShell keeps 0 nested .surface-card and never unmounts unit buttons when collapsed', async () => {
    const units: WorkspaceShellUnit[] = [
      { unitId: 'IL01', titleZh: '听力生存格式', stagesDone: 4, status: 'mastered', tierLabel: '第一阶' },
      { unitId: 'IL02', titleZh: '数字与拼写', stagesDone: 2, status: 'progress', tierLabel: '第一阶' },
      { unitId: 'IL03', titleZh: '地图题', stagesDone: 0, status: 'exempt', tierLabel: '第二阶' },
      { unitId: 'IL04', titleZh: '多选题', stagesDone: 1, status: 'progress', tierLabel: '第二阶' },
    ];
    let selected = 'IL02';
    const apis: WorkspaceShellRenderApi[] = [];
    const renderShell = () =>
      root!.render(
        React.createElement(MasteryCourseWorkspaceShell, {
          courseTitle: '雅思听力系统方法课',
          units,
          activeUnitId: selected,
          onSelectUnit: (id: string) => {
            selected = id;
          },
          unitPillAttr: 'data-ielts-unit-pill',
          masteredCount: 1,
          summaryAttr: ['data-ielts-course-mastery-summary', 'listening'],
          rootAttrs: { 'data-ielts-strategy-course': 'listening' },
          sidebarFooter: React.createElement('div', { 'data-ielts-listening-section1-entry': 'true' }, 'S1'),
          children: (api: WorkspaceShellRenderApi) => {
            apis.push(api);
            return React.createElement('section', { className: 'surface-card', 'data-mastery-unit-player': selected }, 'player');
          },
        })
      );
    await act(async () => renderShell());
    expect(host.querySelectorAll('.surface-card')).toHaveLength(2);
    expect(host.querySelectorAll('.surface-card .surface-card')).toHaveLength(0);
    expect(host.querySelectorAll('[data-ielts-unit-pill]')).toHaveLength(4);
    expect(host.querySelectorAll('[data-ielts-strategy-course="listening"]')).toHaveLength(1);
    expect(host.querySelector('[data-ielts-course-mastery-summary="listening"]')?.textContent).toContain('已达标 1 / 4 讲');
    expect(host.querySelectorAll('[data-ielts-listening-section1-entry]')).toHaveLength(1);
    expect(host.querySelector('[data-ielts-unit-pill="IL02"]')?.getAttribute('aria-selected')).toBe('true');
    expect(host.querySelectorAll('[role="tablist"] [role="tab"]')).toHaveLength(4);
    for (const el of Array.from(host.querySelectorAll('.truncate, .line-clamp-2'))) {
      expect(el.getAttribute('title') || el.closest('[title]')).toBeTruthy();
    }
    expect(apis.at(-1)?.onExpandCatalog).toBeUndefined();

    await act(async () => {
      (host.querySelector('[data-workspace-collapse-btn]') as HTMLButtonElement).click();
    });
    expect(host.querySelector('[data-mastery-workspace-shell]')?.getAttribute('data-catalog-collapsed')).toBe('true');
    expect(host.querySelectorAll('[data-ielts-unit-pill]')).toHaveLength(4);
    expect(host.querySelector('[data-workspace-catalog]')?.className).toContain('md:pointer-events-none');
    expect(typeof apis.at(-1)?.onExpandCatalog).toBe('function');
    expect(
      (host.querySelector('[data-workspace-grid]') as HTMLElement).style.getPropertyValue('--ws-aside-p')
    ).toBe('0.0000');

    await act(async () => {
      apis.at(-1)!.onExpandCatalog!();
    });
    expect(host.querySelector('[data-mastery-workspace-shell]')?.getAttribute('data-catalog-collapsed')).toBe('false');
    expect(host.querySelectorAll('[data-ielts-unit-pill]')).toHaveLength(4);

    await act(async () => {
      (host.querySelector('[data-ielts-unit-pill="IL04"]') as HTMLButtonElement).click();
    });
    expect(selected).toBe('IL04');

    // Zero font-weight / press-soft reflow on left rail buttons + zero data-*/id/role leaks on gliding pill
    for (const tabBtn of Array.from(host.querySelectorAll('[role="tablist"] [role="tab"]'))) {
      expect(tabBtn.className).not.toContain('press-soft');
      const titleSpan = tabBtn.querySelector('.line-clamp-2')!;
      expect(titleSpan.className).toContain('font-medium');
      expect(titleSpan.className).not.toContain('font-semibold');
    }
    const pillGlider = host.querySelector('[role="tablist"] > [aria-hidden="true"].pointer-events-none');
    expect(pillGlider).not.toBeNull();
    expect(collectDataAttrLeaks(pillGlider!)).toEqual([]);
  });

  it('MasteryUnitPlayer commits unit switches synchronously in one pass and morphs the full .surface-card shell', async () => {
    const pack = JSON.parse(
      fs.readFileSync(path.join(WEB_ROOT, 'public/packs/v8/ielts_listening_course.json'), 'utf-8')
    ) as V10MasteryCoursePack;
    const il01 = pack.units[0]!;
    const il02 = pack.units[1]!;

    await act(async () =>
      root!.render(React.createElement(MasteryUnitPlayer, { unit: il01, initialStage: 3, previewOnly: true }))
    );
    expect(host.querySelector('[data-mastery-unit-player="IL01"]')).not.toBeNull();
    expect(host.querySelector('[data-mastery-stage-tab="3"]')?.getAttribute('aria-selected')).toBe('true');

    //Outer .surface-card itself owns animateHeight LiquidMorphBox and wraps the h1 unit header
    const cardShell = host.querySelector('.surface-card[data-liquid-morph-box="true"][data-liquid-animate-height="true"]');
    expect(cardShell).not.toBeNull();
    expect(cardShell?.querySelector('h1')?.textContent).toBe(il01.titleZh);
    expect(host.querySelectorAll('.surface-card .surface-card')).toHaveLength(0);

    // Switch IL01 (Stage 3) -> IL02 (default Stage 1): must commit Stage 1 immediately with zero stale Stage 3 DOM
    await act(async () =>
      root!.render(React.createElement(MasteryUnitPlayer, { unit: il02, previewOnly: true }))
    );
    expect(host.querySelector('[data-mastery-unit-player="IL02"]')).not.toBeNull();
    expect(host.querySelector('h1')?.textContent).toBe(il02.titleZh);
    expect(host.querySelector('[data-mastery-stage-tab="1"]')?.getAttribute('aria-selected')).toBe('true');
    expect(host.querySelectorAll('.surface-card .surface-card')).toHaveLength(0);
  });

  it('wires TactileCardDeck, 2-layer Benchmark header, word-lookup origin/ghost sanitization, and v10.1.2 release version', () => {
    const benchmarkSrc = read('features/benchmark/BenchmarkArenaHub.tsx');
    expect(benchmarkSrc).toContain('OpticalClipTabs');
    expect(benchmarkSrc).toContain('SpringUnderlineTabs');
    expect(benchmarkSrc).toContain('details-popover');
    expect(benchmarkSrc).toContain('HydraulicCollapse');

    const fsrsSrc = read('features/fsrs/FsrsReviewStage.tsx');
    const conceptSrc = read('features/vocab/ConceptCardReviewStage.tsx');
    const deckSrc = read('features/fsrs/TactileCardDeck.tsx');
    expect(fsrsSrc).toContain('TactileCardDeck');
    expect(conceptSrc).toContain('TactileCardDeck');
    expect(deckSrc).toContain('SPRING_PRESETS.tactileDeck');
    expect(deckSrc).toContain('projectMomentum');
    expect(deckSrc).toContain('rubberband');

    const lookupSrc = read('components/GlobalWordLookupLayer.tsx');
    expect(lookupSrc).toContain('transformOrigin');
    expect(lookupSrc).toContain('sanitizeGhostNode');

    const pkg = JSON.parse(fs.readFileSync(path.join(WEB_ROOT, 'package.json'), 'utf-8')) as {
      version: string;
    };
    const lock = JSON.parse(fs.readFileSync(path.join(WEB_ROOT, 'package-lock.json'), 'utf-8')) as {
      version: string;
      packages?: Record<string, { version?: string }>;
    };
    expect(pkg.version).toBe('10.2.0');
    expect(lock.version).toBe('10.2.0');
    expect(lock.packages?.['']?.version).toBe('10.2.0');

    // V10.2 deep UX & bundle-boundary contracts
    expect(lookupSrc).not.toMatch(/import\s*\{[^}]*useAiCapabilityStatus[^}]*\}\s*from/);
    const indexCss = read('index.css');
    expect(indexCss).toContain('scrollbar-gutter: stable');
    expect(indexCss).toContain('--focus-ring: var(--brand-text)');
    expect(read('modules/HundredSentencesView.tsx')).toContain('data-s100-role-legend');
    expect(read('engine/quizKeyboard.ts')).toContain('isSafeQuizKeyEvent');
    expect(read('engine/clozeMask.ts')).toContain('buildEnglishInflectionRegex');

    // Behavioral assertions for v10.2 inflection cloze masking & input-safe keyboard guard
    expect(
      maskAnswerInContextSentence('New policies mitigated urban heat islands.', ['mitigate'])
    ).toBe('New policies ________ urban heat islands.');
    expect(
      maskAnswerInContextSentence('Household appliances consume standby power.', ['appliance'])
    ).toBe('Household ________ consume standby power.');
    expect(
      maskAnswerInContextSentence('Planners take local budgets into account.', ['take sth. into account'])
    ).toContain('________');
    expect(matchChoiceKeyIndex('2', 4)).toBe(1);
    expect(matchChoiceKeyIndex('c', 4)).toBe(2);
    expect(matchChoiceKeyIndex('5', 4)).toBe(-1);
    const plainKey = new KeyboardEvent('keydown', { key: '1' });
    expect(isSafeQuizKeyEvent(plainKey)).toBe(true);
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();
    expect(isSafeQuizKeyEvent(new KeyboardEvent('keydown', { key: '1' }))).toBe(false);
    input.remove();
  });

  it('enforces v10.1.2 fluid polish invariants: zero transition-all, no double press-scale, clipExit inner morphs, and accessible FluidModalShell', async () => {
    const walkTsx = (dir: string): string[] => {
      const out: string[] = [];
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) out.push(...walkTsx(p));
        else if (e.isFile() && (p.endsWith('.ts') || p.endsWith('.tsx'))) out.push(p);
      }
      return out;
    };
    const transitionAllHits = walkTsx(SRC_ROOT).filter((f) =>
      fs.readFileSync(f, 'utf-8').includes('transition-all')
    );
    expect(transitionAllHits).toEqual([]);

    const css = read('index.css');
    expect(css).toContain('data-no-press-scale="true"');
    expect(css).not.toContain('transform: scale(0.99)');

    const coreSrc = read('components/FluidMotionCore.tsx');
    expect(coreSrc).toContain('data-no-press-scale="true"');
    expect(read('App.tsx')).not.toContain('h-screen');

    expect(read('features/course/courseShared.tsx')).not.toContain('d${wrongPickedIdx');
    expect(read('features/course/Stage2MechanismPanel.tsx')).toContain('clipExit');
    expect(read('features/course/Stage3LadderPanel.tsx')).toContain('clipExit');
    for (const drill of [
      'features/drills/DrillAudioBar.tsx',
      'features/drills/McqDrill.tsx',
      'features/drills/TfngDrill.tsx',
      'features/drills/GapCompletionDrill.tsx',
      'features/drills/SpotAndFixDrill.tsx',
    ]) {
      expect(read(drill), `${drill} must wire HydraulicCollapse`).toContain('HydraulicCollapse');
    }

    await act(async () =>
      root!.render(
        React.createElement(
          FluidModalShell,
          { open: true, ariaLabel: '测试弹窗', dataAttrs: { 'data-test-modal': '1' } },
          React.createElement('div', null, 'modal-body')
        )
      )
    );
    const dlg = host.querySelector('[data-test-modal="1"]');
    expect(dlg?.getAttribute('role')).toBe('dialog');
    expect(dlg?.getAttribute('aria-modal')).toBe('true');

    await act(async () =>
      root!.render(
        React.createElement(
          FluidModalShell,
          { open: false, ariaLabel: '测试弹窗', dataAttrs: { 'data-test-modal': '1' } },
          React.createElement('div', null, 'modal-body')
        )
      )
    );
    expect(host.querySelector('[data-test-modal="1"]')).toBeNull();
  });
});
