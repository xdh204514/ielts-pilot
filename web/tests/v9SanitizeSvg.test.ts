// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { db, upsertCorpusPack } from '../src/db/db';
import { sanitizeSvgMarkup, sanitizeSvgMarkupFallback } from '../src/engine/sanitizeSvg';
import { WritingView } from '../src/modules/WritingView';
import { CorpusPackSchema, type CorpusPack } from '../src/types/pack';

const STARTER_PACK_PATH = path.resolve(__dirname, '../public/packs/starter_public.json');

describe('V9 PR-1.2 — Whitelist SVG Sanitizer (DOMParser + Node Fallback + Dual-End Enforcement)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('strips onload, <foreignObject>, and <script> leaving only safe geometric <svg><rect .../></svg>', () => {
    const malicious =
      '<svg onload="alert(1)"><foreignObject><script>evil()</script></foreignObject><rect width="10" height="10"/></svg>';

    const cleanedDom = sanitizeSvgMarkup(malicious);
    expect(cleanedDom).toBe('<svg><rect width="10" height="10"/></svg>');

    const cleanedFallback = sanitizeSvgMarkupFallback(malicious);
    expect(cleanedFallback).toBe('<svg><rect width="10" height="10"/></svg>');
  });

  it('strips javascript:, vbscript:, data:text/html, and external URLs while keeping local #fragment refs', () => {
    const payload = [
      '<svg viewBox="0 0 100 100" onclick="steal()">',
      '<defs><linearGradient id="grad-1"><stop offset="0%" stop-color="#2563eb"/></linearGradient></defs>',
      '<iframe src="javascript:alert(1)"></iframe>',
      '<object data="data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;"></object>',
      '<embed src="https://evil.example/x.swf"/>',
      '<set attributeName="onload" to="alert(1)"/>',
      '<use href="javascript:alert(1)" xlink:href="https://evil.example/sprite.svg#icon" x="5" y="5"/>',
      '<use href="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==" x="6" y="6"/>',
      '<use href="#safe-bar" xlink:href="#safe-bar" x="10" y="10"/>',
      '<rect id="safe-bar" width="20" height="30" fill="url(#grad-1)"/>',
      '<rect width="15" height="15" fill="url(https://evil.example/track.svg#leak)"/>',
      '</svg>',
    ].join('');

    for (const sanitize of [sanitizeSvgMarkup, sanitizeSvgMarkupFallback]) {
      const out = sanitize(payload);
      expect(out).not.toContain('onclick');
      expect(out).not.toContain('iframe');
      expect(out).not.toContain('object');
      expect(out).not.toContain('embed');
      expect(out).not.toContain('<set');
      expect(out).not.toContain('javascript:');
      expect(out).not.toContain('data:text/html');
      expect(out).not.toContain('evil.example');
      expect(out).toContain('<linearGradient id="grad-1">');
      expect(out).toContain('href="#safe-bar"');
      expect(out).toContain('xlink:href="#safe-bar"');
      expect(out).toContain('fill="url(#grad-1)"');
      // External url() fill on second rect must be stripped
      expect(out).toContain('<rect width="15" height="15"/>');
    }
  });

  it('strips dangerous <style> blocks and inline style injections (@import, expression, url(javascript:), comment-split)', () => {
    const stylePayload = [
      '<svg viewBox="0 0 80 40">',
      '<style>@import url("https://evil.example/x.css"); rect { fill: url(javascript:alert(1)); }</style>',
      '<rect x="1" y="2" width="30" height="20" style="fill: #2563eb; width: exp/*x*/ression(alert(1)); background: url(javascript:alert(1)); stroke-width: 2"/>',
      '<circle cx="10" cy="10" r="5" style="fill: url(data:text/html,evil); stroke: url(#localGrad)"/>',
      '</svg>',
    ].join('');

    for (const sanitize of [sanitizeSvgMarkup, sanitizeSvgMarkupFallback]) {
      const out = sanitize(stylePayload);
      expect(out).not.toContain('<style');
      expect(out).not.toContain('@import');
      expect(out).not.toContain('expression');
      expect(out).not.toContain('javascript:');
      expect(out).not.toContain('data:text/html');
      expect(out).toContain('style="fill: #2563eb; stroke-width: 2"');
      expect(out).toContain('style="stroke: url(#localGrad)"');
    }
  });

  it('blocks numeric XML entity-encoded URI bypasses and rejects malformed/non-svg inputs cleanly', () => {
    const encodedJsHref =
      '<svg><use href="&#106;&#97;&#118;&#97;&#115;&#99;&#114;&#105;&#112;&#116;:alert(1)"/><circle cx="5" cy="5" r="4"/></svg>';

    expect(sanitizeSvgMarkup(encodedJsHref)).toBe('<svg><circle cx="5" cy="5" r="4"/></svg>');
    expect(sanitizeSvgMarkupFallback(encodedJsHref)).toBe('<svg><circle cx="5" cy="5" r="4"/></svg>');

    // Non-SVG roots, broken XML, and <!ENTITY> expansion bombs return ''
    expect(sanitizeSvgMarkup('<div><script>alert(1)</script></div>')).toBe('');
    expect(sanitizeSvgMarkupFallback('<div><script>alert(1)</script></div>')).toBe('');
    expect(sanitizeSvgMarkup('<svg><rect width="10"></svg>')).toBe('');
    expect(sanitizeSvgMarkupFallback('<svg><rect width="10"></svg>')).toBe('');
    expect(
      sanitizeSvgMarkup('<!DOCTYPE svg [<!ENTITY xxe "boom">]><svg><text>&xxe;</text></svg>')
    ).toBe('');
    expect(
      sanitizeSvgMarkupFallback('<!DOCTYPE svg [<!ENTITY xxe "boom">]><svg><text>&xxe;</text></svg>')
    ).toBe('');
  });

  it('preserves 100% of genuine Task 1 chart SVGs from starter_public.json in both DOMParser and Node fallback', () => {
    const rawPack = JSON.parse(fs.readFileSync(STARTER_PACK_PATH, 'utf-8'));
    const parsedPack = CorpusPackSchema.parse(rawPack);
    const svgPrompts = parsedPack.writing.filter((w) => w.visualKind === 'svg');
    expect(svgPrompts.length).toBeGreaterThanOrEqual(3);

    for (const item of svgPrompts) {
      const domOut = sanitizeSvgMarkup(item.visualData);
      const fallbackOut = sanitizeSvgMarkupFallback(item.visualData);

      expect(domOut.startsWith('<svg ')).toBe(true);
      expect(domOut.endsWith('</svg>')).toBe(true);
      expect(domOut).toBe(fallbackOut);
      expect(domOut).toContain('viewBox=');
      expect(domOut).toContain('<text ');
    }
  });

  it('enforces SVG sanitization on BOTH upsertCorpusPack ingestion (even without DOMParser) AND WritingView rendering', async () => {
    await db.writingItems.clear();

    const rawPack = JSON.parse(fs.readFileSync(STARTER_PACK_PATH, 'utf-8')) as CorpusPack;
    const targetWriting = rawPack.writing.find((w) => w.visualKind === 'svg')!;
    const poisonedPack: CorpusPack = {
      ...rawPack,
      packId: 'poisoned_svg_test_pack',
      listening: [],
      collocations: [],
      reading: [],
      speaking: [],
      writing: [
        {
          ...targetWriting,
          itemId: 'wrt_svg_xss_1',
          visualKind: 'svg',
          visualData:
            '<svg viewBox="0 0 120 60" onload="alert(9)"><foreignObject><script>evilIngest()</script></foreignObject><rect x="4" y="4" width="50" height="20" fill="#2563eb"/><text x="10" y="18" font-size="10">Safe Chart</text></svg>',
        },
      ],
    };

    // Simulate Node environment without DOMParser during pack ingestion
    vi.stubGlobal('DOMParser', undefined);
    await upsertCorpusPack(poisonedPack);
    vi.unstubAllGlobals();

    const stored = await db.writingItems.get('wrt_svg_xss_1');
    expect(stored).toBeDefined();
    expect(stored!.visualData).not.toContain('onload');
    expect(stored!.visualData).not.toContain('foreignObject');
    expect(stored!.visualData).not.toContain('script');
    expect(stored!.visualData).toContain('Safe Chart');

    // Now tamper directly with IndexedDB record to verify WritingView's render-time defense-in-depth
    await db.writingItems.put({
      ...stored!,
      visualData:
        '<svg viewBox="0 0 100 50" onerror="alert(2)"><script>evilRender()</script><circle cx="25" cy="25" r="12" fill="#16a34a"/></svg>',
    });

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);

    await act(async () => {
      root.render(
        React.createElement(WritingView, {
          initialTaskType: 'task1',
          initialMode: 'desk',
          onNotify: vi.fn(),
        })
      );
    });
    // Allow useLiveQuery to resolve
    for (let i = 0; i < 6; i++) {
      await act(async () => {
        await new Promise((r) => setTimeout(r, 15));
      });
    }

    const renderedSvg = host.querySelector('svg');
    expect(renderedSvg).not.toBeNull();
    expect(renderedSvg?.getAttribute('onerror')).toBeNull();
    expect(host.querySelector('script')).toBeNull();
    expect(host.innerHTML).not.toContain('evilRender');
    expect(renderedSvg?.querySelector('circle')?.getAttribute('r')).toBe('12');

    await act(async () => {
      root.unmount();
    });
    host.remove();
  });
});
