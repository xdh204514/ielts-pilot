// @vitest-environment happy-dom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ContextualTutorDrawer } from '../src/components/ContextualTutorDrawer';
import { AiKeyVaultPanel } from '../src/features/settings/AiKeyVaultPanel';
import {
  AI_DIRECT_TIMEOUT_MS,
  buildEssayReviewPromptForClipboard,
  buildSpeakingReviewPromptForClipboard,
  BYOK_VENDOR_ORDER,
  callOpenAiCompatible,
  clearIsolatedVault,
  encryptAndSaveVaultWithPassphrase,
  isByokConfigured,
  isVaultEncrypted,
  isVaultSessionUnlocked,
  loadIsolatedVault,
  lockVaultSession,
  parseDirtyEssayReviewText,
  parseDirtySpeakingReviewText,
  savePlaintextApiKey,
  unlockVaultWithPassphrase,
  updateVaultEndpointMeta,
  VENDOR_PRESETS,
} from '../src/providers/aiCoach';

describe('E2, E3 & E7 AI Relay Prompts, Rubric Schemas & WebCrypto Key Protection', () => {
  beforeEach(() => {
    clearIsolatedVault();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('E2: removes hardcoded 6.5/6.0 score anchoring and validates 0~9 step-0.5 bands with evidence', () => {
    const prompt = buildEssayReviewPromptForClipboard({
      taskType: 'task2',
      promptText: 'Some people think public libraries are obsolete.',
      essayText: 'Public libraries remain vital civic hubs for lifelong education.',
    });
    expect(prompt).not.toContain('"6.5"');
    expect(prompt).not.toContain('"6.0"');
    expect(prompt).toContain('<0-9，步长 0.5>');
    expect(prompt).toContain('evidence');

    const valid = parseDirtyEssayReviewText(
      JSON.stringify({
        overallBand: '6.5',
        trOrTa: { band: '6.5', comment: '回应清晰', evidence: 'Public libraries remain vital civic hubs' },
        cc: { band: '6.5', comment: '衔接自然', evidence: 'remain vital civic hubs' },
        lr: { band: '7.0', comment: '词伙地道', evidence: 'civic hubs for lifelong education' },
        gra: { band: '6.0', comment: '语法准确', evidence: 'Public libraries remain vital' },
        recommendedCollocations: [{ phrase: 'foster digital literacy', zh: '培养数字素养' }],
      })
    );
    expect(valid.trOrTa.evidence).toContain('civic hubs');

    // Reject invalid band step like 6.3 or > 9
    expect(() =>
      parseDirtyEssayReviewText(
        JSON.stringify({
          overallBand: '6.3',
          trOrTa: { band: '6.5', comment: 'ok' },
          cc: { band: '6.5', comment: 'ok' },
          lr: { band: '6.5', comment: 'ok' },
          gra: { band: '6.5', comment: 'ok' },
        })
      )
    ).toThrow();
  });

  it('E3: builds speaking transcript prompt explicitly excluding Pronunciation scoring', () => {
    const prompt = buildSpeakingReviewPromptForClipboard({
      partLabel: 'Part 2',
      promptText: 'Describe a quiet place you enjoy visiting.',
      transcript: 'I often visit a small riverside park near my apartment on Sunday mornings.',
      durationSec: 85,
    });
    expect(prompt).toContain('绝不给 Pronunciation 打分');
    const parsed = parseDirtySpeakingReviewText(
      JSON.stringify({
        fluencyAndCoherence: { band: '6.5', comment: '流畅', evidence: 'I often visit a small riverside park' },
        lexicalResource: { band: '6.5', comment: '自然', evidence: 'riverside park' },
        grammaticalRangeAndAccuracy: { band: '6.0', comment: '准确', evidence: 'near my apartment' },
      })
    );
    expect(parsed.pronunciationNote).toContain('Pronunciation');
  });

  it('E7: defaults to Web Relay (unconfigured), orders CORS-verified domestic presets first (incl. DashScope qwen-plus & DeepSeek), and encrypts API key via PBKDF2+AES-GCM', async () => {
    expect(isByokConfigured()).toBe(false);
    expect(BYOK_VENDOR_ORDER[0]).toBe('dashscope');
    expect(BYOK_VENDOR_ORDER[1]).toBe('deepseek');
    expect(BYOK_VENDOR_ORDER[2]).toBe('siliconflow');
    expect(VENDOR_PRESETS.dashscope.defaultModel).toBe('qwen-plus');
    expect(VENDOR_PRESETS.dashscope.baseUrl).toContain('dashscope.aliyuncs.com');
    expect(VENDOR_PRESETS.gemini.label).toContain('需要境外网络');
    expect(VENDOR_PRESETS.openrouter.label).toContain('需要境外网络');

    await encryptAndSaveVaultWithPassphrase(
      {
        vendor: 'siliconflow',
        baseUrl: VENDOR_PRESETS.siliconflow.baseUrl,
        model: VENDOR_PRESETS.siliconflow.defaultModel,
        apiKey: 'sk-test-secret-key-9988',
      },
      'my-pass-2026'
    );

    expect(isVaultEncrypted()).toBe(true);
    const rawStored = localStorage.getItem('ielts_pilot_vault_v7') || '';
    expect(rawStored).not.toContain('sk-test-secret-key-9988');

    // Wrong passphrase fails
    await expect(unlockVaultWithPassphrase('wrong-pass')).rejects.toThrow();

    // Correct passphrase decrypts in memory
    const unlocked = await unlockVaultWithPassphrase('my-pass-2026');
    expect(unlocked).toBe('sk-test-secret-key-9988');
    expect(loadIsolatedVault().apiKey).toBe('sk-test-secret-key-9988');
  });

  it('PR-1.2: preserves encryptedPayload untouched and keeps apiKey === "" in localStorage when switching vendor/model in BOTH unlocked and locked states', async () => {
    await encryptAndSaveVaultWithPassphrase(
      {
        vendor: 'siliconflow',
        baseUrl: VENDOR_PRESETS.siliconflow.baseUrl,
        model: VENDOR_PRESETS.siliconflow.defaultModel,
        apiKey: 'sk-cipher-protected-7788',
      },
      'vault-pass-2026'
    );

    const initialStored = JSON.parse(localStorage.getItem('ielts_pilot_vault_v7')!);
    expect(initialStored.apiKey).toBe('');
    expect(initialStored.encryptedPayload).toBeDefined();
    const originalCipher = initialStored.encryptedPayload;

    // 1) UNLOCKED state: sessionUnlockedApiKey is in memory
    expect(isVaultSessionUnlocked()).toBe(true);
    expect(loadIsolatedVault().apiKey).toBe('sk-cipher-protected-7788');

    // Switch vendor & model via AiKeyVaultPanel UI while UNLOCKED
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(AiKeyVaultPanel, { onNotify: vi.fn() }));
    });

    const deepseekBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('DeepSeek')
    )!;
    await act(async () => {
      deepseekBtn.click();
    });

    const textInputs = Array.from(host.querySelectorAll('input[type="text"]')) as HTMLInputElement[];
    const modelInput = textInputs[1];
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(modelInput, 'deepseek-reasoner');
      modelInput.dispatchEvent(new Event('input', { bubbles: true }));
      modelInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const rawUnlocked = localStorage.getItem('ielts_pilot_vault_v7')!;
    expect(rawUnlocked).not.toContain('sk-cipher-protected-7788');
    const parsedUnlocked = JSON.parse(rawUnlocked);
    expect(parsedUnlocked.vendor).toBe('deepseek');
    expect(parsedUnlocked.model).toBe('deepseek-reasoner');
    expect(parsedUnlocked.apiKey).toBe('');
    expect(parsedUnlocked.encryptedPayload).toEqual(originalCipher);

    await act(async () => {
      root.unmount();
    });

    // 2) LOCKED state: simulate closing/reopening tab (sessionUnlockedApiKey cleared)
    lockVaultSession();
    expect(isVaultEncrypted()).toBe(true);
    expect(isVaultSessionUnlocked()).toBe(false);
    expect(loadIsolatedVault().apiKey).toBe('');

    updateVaultEndpointMeta({
      vendor: 'dashscope',
      baseUrl: VENDOR_PRESETS.dashscope.baseUrl,
      model: 'qwen-max',
    });

    const rawLocked = localStorage.getItem('ielts_pilot_vault_v7')!;
    expect(rawLocked).not.toContain('sk-cipher-protected-7788');
    const parsedLocked = JSON.parse(rawLocked);
    expect(parsedLocked.vendor).toBe('dashscope');
    expect(parsedLocked.model).toBe('qwen-max');
    expect(parsedLocked.apiKey).toBe('');
    expect(parsedLocked.encryptedPayload).toEqual(originalCipher);

    // Unlocking with original passphrase STILL recovers exact secret key!
    const recovered = await unlockVaultWithPassphrase('vault-pass-2026');
    expect(recovered).toBe('sk-cipher-protected-7788');
    host.remove();
  });

  it('PR-1.2: enforces 25s AbortController timeout on callOpenAiCompatible and composes cleanly with external AbortSignal', async () => {
    expect(AI_DIRECT_TIMEOUT_MS).toBe(25_000);
    savePlaintextApiKey('sk-timeout-check', {
      vendor: 'deepseek',
      baseUrl: VENDOR_PRESETS.deepseek.baseUrl,
      model: VENDOR_PRESETS.deepseek.defaultModel,
    });

    vi.useFakeTimers();
    let capturedSignal: AbortSignal | undefined;
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init?: RequestInit) => {
        capturedSignal = init?.signal ?? undefined;
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
        });
      })
    );

    let settled = false;
    const pending = callOpenAiCompatible('system', 'hello').then(
      () => null,
      (err: unknown) => {
        settled = true;
        return err instanceof Error ? err : new Error(String(err));
      }
    );

    await vi.advanceTimersByTimeAsync(24_999);
    expect(capturedSignal?.aborted).toBe(false);
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    const settledError = await pending;
    expect(capturedSignal?.aborted).toBe(true);
    expect(settledError?.message).toContain('25s');
    expect(settledError?.message).toContain('超时');

    // External AbortSignal aborts early without disguising as 25s timeout
    const extController = new AbortController();
    const extPending = callOpenAiCompatible('system', 'hello', {
      signal: extController.signal,
    }).then(
      () => null,
      (err: unknown) => (err instanceof Error ? err : new Error(String(err)))
    );
    extController.abort(new Error('用户手动取消请求'));
    const extErr = await extPending;
    expect(extErr?.message).toBe('用户手动取消请求');
  });

  it('PR-1.2: ContextualTutorDrawer distinguishes configured Key real API errors (401/429/timeout) vs unconfigured/locked guides', async () => {
    const clipboardSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: clipboardSpy },
      configurable: true,
    });

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    const onNotify = vi.fn();

    const mountAndAsk = async (ctxId: string) => {
      await act(async () => {
        root.render(
          React.createElement(ContextualTutorDrawer, {
            scene: 'clinic_wrong',
            contextId: ctxId,
            title: '定语从句关系词',
            content: 'which vs where',
            userAnswer: 'which',
            officialExplanation: '先行词在从句作地点状语用 where',
            onNotify,
          })
        );
      });
      const openBtn = host.querySelector('button') as HTMLButtonElement;
      await act(async () => {
        openBtn.click();
      });
      const presetBtn = Array.from(host.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('为什么我这个答案不对')
      ) as HTMLButtonElement;
      await act(async () => {
        presetBtn.click();
      });
    };

    // Case A: Unconfigured Key + Edge /api/tutor unavailable -> setup guide
    clearIsolatedVault();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503, text: async () => '' }));
    await mountAndAsk('ctx_unconfigured');
    expect(host.querySelector('[data-tutor-error="unconfigured"]')).not.toBeNull();
    expect(host.textContent).toContain('尚未配置个人 API Key');

    // Case B: Encrypted Vault is LOCKED -> unlock guide
    await encryptAndSaveVaultWithPassphrase(
      {
        vendor: 'dashscope',
        baseUrl: VENDOR_PRESETS.dashscope.baseUrl,
        model: VENDOR_PRESETS.dashscope.defaultModel,
        apiKey: 'sk-locked-test',
      },
      'pass-1234'
    );
    lockVaultSession();
    await mountAndAsk('ctx_locked');
    expect(host.querySelector('[data-tutor-error="vault_locked"]')).not.toBeNull();
    expect(host.textContent).toContain('尚未解锁');

    // Case C: Configured & Unlocked Key + HTTP 401 -> surfaces real 401 error + copy fallback (NEVER "未配置 API Key")
    savePlaintextApiKey('sk-invalid-401', {
      vendor: 'deepseek',
      baseUrl: VENDOR_PRESETS.deepseek.baseUrl,
      model: VENDOR_PRESETS.deepseek.defaultModel,
    });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        text: async () => 'Invalid API key provided',
      })
    );
    await mountAndAsk('ctx_401');
    const errBox401 = host.querySelector('[data-tutor-error="api_error"]');
    expect(errBox401).not.toBeNull();
    expect(errBox401?.textContent).toContain('401');
    expect(errBox401?.textContent).toContain('Invalid API key provided');
    expect(errBox401?.textContent).not.toContain('尚未配置个人 API Key');
    expect(errBox401?.textContent).not.toContain('未配置 API Key');

    // One-click copy fallback button works directly inside the error banner
    const copyFallbackBtn = errBox401?.querySelector('button') as HTMLButtonElement;
    expect(copyFallbackBtn).not.toBeNull();
    await act(async () => {
      copyFallbackBtn.click();
    });
    expect(clipboardSpy).toHaveBeenCalledTimes(1);

    // Case D: Configured Key + HTTP 429 rate limit -> surfaces real 429 error
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        text: async () => 'Rate limit reached',
      })
    );
    await mountAndAsk('ctx_429');
    const errBox429 = host.querySelector('[data-tutor-error="api_error"]');
    expect(errBox429?.textContent).toContain('429');
    expect(errBox429?.textContent).toContain('Rate limit reached');

    await act(async () => {
      root.unmount();
    });
    host.remove();
  });
});
