// @vitest-environment happy-dom
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../src/db/db';
import { AiKeyVaultPanel } from '../src/features/settings/AiKeyVaultPanel';
import { DataBackupPanel } from '../src/features/settings/DataBackupPanel';
import {
  getAiCapabilityStatusSnapshot,
  getAiTransportPreference,
  notifyAiCapabilityChanged,
  setAiTransportPreference,
} from '../src/hooks/useAiCapabilityStatus';
import {
  clearIsolatedVault,
  encryptAndSaveVaultWithPassphrase,
  lockVaultSession,
  savePlaintextApiKey,
  unlockVaultWithPassphrase,
  VENDOR_PRESETS,
} from '../src/providers/aiCoach';
import {
  aiGateway,
  bindAiGatewayToCloudAuth,
  getAiGatewayTransport,
  resetAiGatewayTransport,
  syncAiGatewayTransportWithAuth,
} from '../src/services/aiGateway';
import {
  CLOUD_AUTH_STORAGE_KEY,
  logoutCloudAccount,
  setSyncFetchImpl,
  type CloudAuthSession,
} from '../src/sync/authClient';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function flushUi(ticks = 4): Promise<void> {
  for (let i = 0; i < ticks; i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 15));
    });
  }
}

function seedLoggedInCloudSession(account = 'learner@example.com'): CloudAuthSession {
  const session: CloudAuthSession = {
    token: 'cloud-jwt-token-v9-test',
    apiBaseUrl: 'https://cloud.englishpilot.test',
    lastSyncSeq: 1,
    includeByoc: true,
    lastSyncedAt: Date.now(),
    user: {
      userId: 'u_v9_priority_1',
      account,
      displayName: 'V9 Learner',
      tokenVersion: 1,
      syncSeq: 1,
      audioBytesUsed: 0,
      createdAt: Date.now(),
    },
  };
  localStorage.setItem(CLOUD_AUTH_STORAGE_KEY, JSON.stringify(session));
  notifyAiCapabilityChanged();
  return session;
}

describe('V9 PR-3 — cloud_first / byok_first AI Transport Priority & DataBackupPanel Convergence', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;
  let unbindGateway: (() => void) | null = null;

  beforeEach(async () => {
    clearIsolatedVault();
    resetAiGatewayTransport();
    logoutCloudAccount();
    localStorage.clear();
    setAiTransportPreference('cloud_first');
    await db.delete();
    await db.open();
  });

  afterEach(async () => {
    unbindGateway?.();
    unbindGateway = null;
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    if (host) {
      host.remove();
      host = null;
    }
    clearIsolatedVault();
    resetAiGatewayTransport();
    logoutCloudAccount();
    setSyncFetchImpl(null);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('1) defaults to cloud_first: logged-in cloud users resolve to cloud_official and call /api/v1/ai/* even when a plaintext or locked encrypted BYOK vault exists (eliminating vault_locked hijack)', async () => {
    // Configure an encrypted BYOK vault and lock it (the classic vault_locked hijack setup)
    await encryptAndSaveVaultWithPassphrase(
      {
        vendor: 'deepseek',
        baseUrl: VENDOR_PRESETS.deepseek.baseUrl,
        model: VENDOR_PRESETS.deepseek.defaultModel,
        apiKey: 'sk-locked-hijack-test',
      },
      'pass-9988'
    );
    lockVaultSession();

    // While logged out, snapshot correctly reflects byok_locked
    expect(getAiTransportPreference()).toBe('cloud_first');
    expect(getAiCapabilityStatusSnapshot().effectiveEngine).toBe('byok_locked');

    const cloudCalledPaths: string[] = [];
    setSyncFetchImpl(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      cloudCalledPaths.push(url);
      return new Response(
        JSON.stringify({
          trackId: 'cet4',
          rubricId: 'cet4_15pt_v1',
          overallScoreLabel: '13 / 15',
          dimensions: [
            {
              id: 'content',
              labelZh: '内容切题',
              scoreLabel: '13/15',
              comment: '官方云端 gemini-3-flash 批改通过',
              evidence: 'Digital reading broadens access to knowledge.',
            },
          ],
          recommendedCollocations: [{ phrase: 'broaden access to', zh: '拓宽获取……的渠道' }],
          clinicAtomIds: [],
          sourceLabel: '官方云端 Gemini 3 Flash',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const byokGlobalFetchSpy = vi.fn().mockRejectedValue(new Error('BYOK fetch must not be called'));
    vi.stubGlobal('fetch', byokGlobalFetchSpy);

    // Log in to cloud account -> effectiveEngine immediately upgrades to cloud_official (no vault_locked hijack!)
    seedLoggedInCloudSession();
    expect(getAiCapabilityStatusSnapshot().effectiveEngine).toBe('cloud_official');

    const activeTransport = syncAiGatewayTransportWithAuth();
    expect(activeTransport.transportId).toBe('backend_api_v1');

    const lockedVaultEval = await aiGateway.evaluateWriting({
      trackId: 'cet4',
      rubricId: 'cet4_15pt_v1',
      taskType: 'essay',
      promptText: 'Write an essay on digital reading.',
      draftText: 'Digital reading broadens access to knowledge for college students everywhere.',
    });
    expect(lockedVaultEval.overallScoreLabel).toBe('13 / 15');
    expect(lockedVaultEval.sourceLabel).toContain('Gemini 3 Flash');
    expect(cloudCalledPaths).toEqual(['https://cloud.englishpilot.test/api/v1/ai/writing-eval']);
    expect(byokGlobalFetchSpy).not.toHaveBeenCalled();

    // Even if BYOK is plaintext & unlocked, default cloud_first STILL prioritizes official cloud
    savePlaintextApiKey('sk-plaintext-unlocked-key', {
      vendor: 'deepseek',
      baseUrl: VENDOR_PRESETS.deepseek.baseUrl,
      model: VENDOR_PRESETS.deepseek.defaultModel,
    });
    notifyAiCapabilityChanged();
    expect(getAiCapabilityStatusSnapshot().effectiveEngine).toBe('cloud_official');
    syncAiGatewayTransportWithAuth();

    await aiGateway.evaluateWriting({
      trackId: 'cet4',
      rubricId: 'cet4_15pt_v1',
      taskType: 'essay',
      promptText: 'Write an essay on digital reading.',
      draftText: 'Digital reading broadens access to knowledge for college students everywhere.',
    });
    expect(cloudCalledPaths).toHaveLength(2);
    expect(byokGlobalFetchSpy).not.toHaveBeenCalled();
  });

  it('2) supports byok_first: unlocked BYOK handles text endpoints while raw audioBlob speaking still routes to cloud multimodal /api/v1/ai/speaking-eval, and locked BYOK smoothly falls back to cloud_official', async () => {
    await encryptAndSaveVaultWithPassphrase(
      {
        vendor: 'deepseek',
        baseUrl: VENDOR_PRESETS.deepseek.baseUrl,
        model: VENDOR_PRESETS.deepseek.defaultModel,
        apiKey: 'sk-unlocked-byok-first',
      },
      'pass-2026'
    );
    await unlockVaultWithPassphrase('pass-2026');
    seedLoggedInCloudSession();

    const cloudCalledPaths: string[] = [];
    setSyncFetchImpl(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      cloudCalledPaths.push(url);
      if (url.endsWith('/api/v1/ai/speaking-eval')) {
        return new Response(
          JSON.stringify({
            trackId: 'ielts',
            overallScoreLabel: 'Band 7.0',
            vadMetrics: {
              totalDurationSec: 12,
              voicedDurationSec: 9.5,
              voicedRatio: 0.79,
              pauseCountOver350Ms: 2,
              maxPauseMs: 480,
            },
            silenceBlocked: false,
            verbatimTranscript: 'I usually commute by subway because it is punctual.',
            pronunciationFixes: [
              {
                word: 'punctual',
                issueZh: '重音应落在第一音节',
                ipaHint: '/ˈpʌŋk.tʃu.əl/',
              },
            ],
            feedbackZh: '官方云端多模态原声诊断完成',
            upgradedExpressions: [{ phrase: 'reliable rail transit', zh: '可靠的轨道交通' }],
            clinicAtomIds: [],
            sourceLabel: '官方云端多模态 Gemini 3 Flash',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({
          trackId: 'cet4',
          rubricId: 'cet4_15pt_v1',
          overallScoreLabel: '12 / 15',
          dimensions: [
            {
              id: 'content',
              labelZh: '内容与任务达成',
              scoreLabel: '12/15',
              comment: '云端回退批改完成',
              evidence: 'Sample evidence sentence.',
            },
          ],
          recommendedCollocations: [],
          clinicAtomIds: [],
          sourceLabel: '官方云端兜底',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const byokCalledUrls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL | Request) => {
        const url =
          typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        byokCalledUrls.push(url);
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    overallScoreLabel: '14 / 15',
                    dimensions: [
                      {
                        id: 'content',
                        labelZh: '内容与任务达成',
                        scoreLabel: '14/15',
                        comment: '个人 BYOK 模型直连精批',
                        evidence: 'Libraries foster quiet reflection.',
                      },
                      {
                        id: 'cohesion',
                        labelZh: '结构与逻辑衔接',
                        scoreLabel: '14/15',
                        comment: '衔接紧凑',
                        evidence: 'Libraries foster quiet reflection.',
                      },
                      {
                        id: 'language',
                        labelZh: '词汇与句法准确度',
                        scoreLabel: '14/15',
                        comment: '表达地道',
                        evidence: 'Libraries foster quiet reflection.',
                      },
                    ],
                    recommendedCollocations: [{ phrase: 'quiet reflection', zh: '静心思考' }],
                    errorTags: [],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      })
    );

    unbindGateway = bindAiGatewayToCloudAuth();
    expect(getAiGatewayTransport().transportId).toBe('backend_api_v1');

    // Toggle to byok_first via AiKeyVaultPanel segmented button
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root?.render(React.createElement(AiKeyVaultPanel, { onNotify: () => {}, embedded: true }));
    });
    await flushUi(2);

    const byokFirstBtn = host.querySelector<HTMLButtonElement>(
      '[data-ai-transport-pref-btn="byok_first"]'
    );
    expect(byokFirstBtn).not.toBeNull();
    await act(async () => {
      byokFirstBtn?.click();
    });

    expect(getAiTransportPreference()).toBe('byok_first');
    expect(getAiCapabilityStatusSnapshot().effectiveEngine).toBe('byok_unlocked');
    expect(getAiGatewayTransport().transportId).toBe('byok_first_hybrid');

    // 2a) Text writing evaluation uses unlocked BYOK first without hitting cloud
    const writingRes = await aiGateway.evaluateWriting({
      trackId: 'cet4',
      rubricId: 'cet4_15pt_v1',
      taskType: 'essay',
      promptText: 'Libraries in modern campuses',
      draftText: 'Libraries foster quiet reflection and deep academic inquiry.',
    });
    expect(writingRes.overallScoreLabel).toBe('14 / 15');
    expect(writingRes.sourceLabel).toBe('个人直连模型');
    expect(byokCalledUrls).toHaveLength(1);
    expect(byokCalledUrls[0]).toContain('deepseek.com');
    expect(cloudCalledPaths).toHaveLength(0);

    // 2b) Raw speaking audioBlob (without manual transcript) automatically routes to official cloud multimodal
    const speakingRes = await aiGateway.evaluateSpeaking({
      trackId: 'ielts',
      partLabel: 'Part 1',
      promptText: 'How do you usually commute?',
      vadMetrics: {
        totalDurationSec: 12,
        voicedDurationSec: 9.5,
        voicedRatio: 0.79,
        pauseCountOver350Ms: 2,
        maxPauseMs: 480,
      },
      audioBlob: new Blob([new Uint8Array([1, 2, 3, 4, 5, 6])], { type: 'audio/webm' }),
    });
    expect(speakingRes.overallScoreLabel).toBe('Band 7.0');
    expect(speakingRes.verbatimTranscript).toContain('commute by subway');
    expect(speakingRes.pronunciationFixes).toHaveLength(1);
    expect(cloudCalledPaths).toEqual(['https://cloud.englishpilot.test/api/v1/ai/speaking-eval']);
    expect(byokCalledUrls).toHaveLength(1);

    // 2c) Locking BYOK while byok_first is selected smoothly falls back to cloud_official for logged-in user
    lockVaultSession();
    notifyAiCapabilityChanged();
    expect(getAiTransportPreference()).toBe('byok_first');
    expect(getAiCapabilityStatusSnapshot().effectiveEngine).toBe('cloud_official');
    expect(getAiGatewayTransport().transportId).toBe('backend_api_v1');

    const fallbackCloudWriting = await aiGateway.evaluateWriting({
      trackId: 'cet4',
      rubricId: 'cet4_15pt_v1',
      taskType: 'essay',
      promptText: 'Libraries in modern campuses',
      draftText: 'Libraries foster quiet reflection and deep academic inquiry.',
    });
    expect(fallbackCloudWriting.overallScoreLabel).toBe('12 / 15');
    expect(cloudCalledPaths).toContain('https://cloud.englishpilot.test/api/v1/ai/writing-eval');
  });

  it('3) hides [data-export-legacy-bookmarks="true"] in DataBackupPanel when db.resourceBookmarks has 0 rows and shows it automatically once a bookmark exists', async () => {
    expect(await db.resourceBookmarks.count()).toBe(0);

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root?.render(
        React.createElement(DataBackupPanel, {
          onPlanUpdated: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    // Nested AccountSyncPanel removed; legacy bookmark button hidden when count === 0
    expect(host.querySelector('[data-account-sync-panel="true"]')).toBeNull();
    expect(host.querySelector('[data-export-legacy-bookmarks="true"]')).toBeNull();

    // Insert 1 legacy bookmark -> useLiveQuery updates and renders the export button with (1)
    await act(async () => {
      await db.resourceBookmarks.put({
        bookmarkId: 'bm_v9_legacy_check',
        title: 'VOA Learning English Archive',
        cleanUrl: 'https://learningenglish.voanews.com',
        platform: 'web',
        stageId: 'inbox',
        skillTag: 'listening',
        takeawayNote: '',
        consumed: false,
        createdAt: new Date().toISOString(),
      });
    });
    await flushUi(5);

    const legacyBtn = host.querySelector<HTMLButtonElement>(
      '[data-export-legacy-bookmarks="true"]'
    );
    expect(legacyBtn).not.toBeNull();
    expect(legacyBtn?.textContent).toContain('(1)');
  });
});
