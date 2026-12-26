import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildEssayReviewPromptForClipboard,
  buildSpeakingReviewPromptForClipboard,
  BYOK_VENDOR_ORDER,
  clearIsolatedVault,
  encryptAndSaveVaultWithPassphrase,
  isByokConfigured,
  isVaultEncrypted,
  loadIsolatedVault,
  parseDirtyEssayReviewText,
  parseDirtySpeakingReviewText,
  unlockVaultWithPassphrase,
  VENDOR_PRESETS,
} from '../src/providers/aiCoach';

describe('E2, E3 & E7 AI Relay Prompts, Rubric Schemas & WebCrypto Key Protection', () => {
  beforeEach(() => {
    clearIsolatedVault();
    localStorage.clear();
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
});
