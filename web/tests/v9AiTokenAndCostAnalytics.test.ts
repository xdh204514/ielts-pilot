// @vitest-environment happy-dom
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../src/db/db';
import { AccountSyncPanel } from '../src/features/settings/AccountSyncPanel';
import {
  CloudAuthError,
  fetchAdminAiUsage,
  fetchCloudMe,
  loginCloudAccount,
  logoutCloudAccount,
  registerCloudAccount,
  setSyncFetchImpl,
} from '../src/sync/authClient';
import { resetSyncEngineForTests } from '../src/sync/syncEngine';
import {
  createMockCloudflareEnv,
  createMockD1Database,
  createMockV1Fetch,
  MIGRATION_0001_PATH,
  type MockCloudflareEnv,
} from './helpers/mockCloudflareEnv';
// @ts-expect-error Cloudflare Pages Function JS module
import { ensureAiUsageTokenColumns, isAdminAccount } from '../functions/_lib/aiUsageSchema.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { estimateGeminiCostUsd, extractGeminiTokenBreakdown } from '../functions/_lib/gemini.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { resetRateLimitsForTests } from '../functions/_lib/http.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { getBeijingMonthPrefix, getBeijingStudyDayKey } from '../functions/_lib/studyDay.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function flushUi(ticks = 4): Promise<void> {
  for (let i = 0; i < ticks; i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
  }
}

describe('Mode B — AI Token & Cost Analytics (Personal Usage + Admin Site-Wide Dashboard)', () => {
  let env: MockCloudflareEnv;
  let apiFetch: typeof fetch;
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    resetSyncEngineForTests();
    resetRateLimitsForTests();
    localStorage.clear();
    await db.delete();
    await db.open();
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    if (container) {
      container.remove();
      container = null;
    }
    logoutCloudAccount();
    setSyncFetchImpl(null);
    env?.uninstallGlobalCaches();
    env?.DB.close();
  });

  it('1) computes exact token breakdown and official gemini-3-flash / flash-lite USD costs', () => {
    // Mixed audio + text promptTokensDetails + thoughtsTokenCount on gemini-3-flash:
    // Text input: 600 * $0.50 / 1M = $0.000300
    // Audio input: 1400 * $1.00 / 1M = $0.001400
    // Output + Thought: (500 + 300) * $3.00 / 1M = $0.002400
    // Total = $0.004100
    const mixedMeta = {
      promptTokenCount: 2000,
      candidatesTokenCount: 500,
      thoughtsTokenCount: 300,
      promptTokensDetails: [
        { modality: 'AUDIO', tokenCount: 1400 },
        { modality: 'TEXT', tokenCount: 600 },
      ],
    };
    const breakdown = extractGeminiTokenBreakdown(mixedMeta, true);
    expect(breakdown).toEqual({
      inputTextTokens: 600,
      inputAudioTokens: 1400,
      outputTokens: 500,
      thoughtTokens: 300,
      totalTokens: 2800,
    });
    expect(estimateGeminiCostUsd('gemini-3-flash', mixedMeta, true)).toBe(0.0041);
    expect(estimateGeminiCostUsd('gemini-3-flash-preview', mixedMeta, true)).toBe(0.0041);

    // Same tokens on flash-lite fallback ($0.10 text / $0.30 audio / $0.40 output+thought):
    // 600 * 0.10/1M ($0.00006) + 1400 * 0.30/1M ($0.00042) + 800 * 0.40/1M ($0.00032) = $0.0008
    expect(estimateGeminiCostUsd('gemini-3.5-flash-lite', mixedMeta, true)).toBe(0.0008);

    // Without promptTokensDetails: falls back to hasAudioInput flag
    const audioNoDetails = {
      promptTokenCount: 1000,
      candidatesTokenCount: 200,
      thoughtsTokenCount: 100,
    };
    expect(extractGeminiTokenBreakdown(audioNoDetails, true)).toEqual({
      inputTextTokens: 0,
      inputAudioTokens: 1000,
      outputTokens: 200,
      thoughtTokens: 100,
      totalTokens: 1300,
    });
    // 1000 * $1.00/1M ($0.001) + 300 * $3.00/1M ($0.0009) = $0.0019
    expect(estimateGeminiCostUsd('gemini-3-flash', audioNoDetails, true)).toBe(0.0019);

    expect(extractGeminiTokenBreakdown(audioNoDetails, false)).toEqual({
      inputTextTokens: 1000,
      inputAudioTokens: 0,
      outputTokens: 200,
      thoughtTokens: 100,
      totalTokens: 1300,
    });
    // 1000 * $0.50/1M ($0.0005) + 300 * $3.00/1M ($0.0009) = $0.0014
    expect(estimateGeminiCostUsd('gemini-3-flash', audioNoDetails, false)).toBe(0.0014);

    // Clamps audio tokens if details report > promptTokenCount
    const overAudio = extractGeminiTokenBreakdown(
      {
        promptTokenCount: 500,
        candidatesTokenCount: 100,
        promptTokensDetails: [{ modality: 'audio', tokenCount: 900 }],
      },
      true
    );
    expect(overAudio.inputAudioTokens).toBe(500);
    expect(overAudio.inputTextTokens).toBe(0);

    // Missing/empty usageMetadata -> official fallback floors
    expect(estimateGeminiCostUsd('gemini-3-flash', null, false)).toBe(0.0005);
    expect(estimateGeminiCostUsd('gemini-3.5-flash-lite', {}, false)).toBe(0.0001);
  });

  it('2) auto-migrates a 0001-only D1 database via ensureAiUsageTokenColumns with zero data loss and WeakSet caching', async () => {
    const legacyDb = createMockD1Database([MIGRATION_0001_PATH]);
    try {
      const beforeCols = (
        legacyDb.raw.prepare('PRAGMA table_info(ai_usage)').all() as Array<{ name: string }>
      ).map((c) => c.name);
      expect(beforeCols).toEqual([
        'user_id',
        'day_key',
        'heavy_count',
        'light_count',
        'estimated_usd',
        'updated_at',
      ]);

      // Seed historical pre-migration row
      legacyDb.raw
        .prepare(
          `INSERT INTO ai_usage (user_id, day_key, heavy_count, light_count, estimated_usd, updated_at)
           VALUES ('u-legacy', '2026-11-15', 3, 12, 0.0456, 1700000000000)`
        )
        .run();

      const prepareSpy = vi.spyOn(legacyDb, 'prepare');
      await ensureAiUsageTokenColumns(legacyDb);

      const afterCols = (
        legacyDb.raw.prepare('PRAGMA table_info(ai_usage)').all() as Array<{ name: string }>
      ).map((c) => c.name);
      expect(afterCols).toEqual([
        'user_id',
        'day_key',
        'heavy_count',
        'light_count',
        'estimated_usd',
        'updated_at',
        'input_text_tokens',
        'input_audio_tokens',
        'output_tokens',
        'thought_tokens',
      ]);

      const preserved = legacyDb.raw
        .prepare('SELECT * FROM ai_usage WHERE user_id = ? AND day_key = ?')
        .get('u-legacy', '2026-11-15') as Record<string, number | string>;
      expect(preserved).toMatchObject({
        user_id: 'u-legacy',
        day_key: '2026-11-15',
        heavy_count: 3,
        light_count: 12,
        estimated_usd: 0.0456,
        input_text_tokens: 0,
        input_audio_tokens: 0,
        output_tokens: 0,
        thought_tokens: 0,
      });

      // Second call on the same isolate DB instance is cached in WeakSet (0 SQL calls)
      prepareSpy.mockClear();
      await ensureAiUsageTokenColumns(legacyDb);
      expect(prepareSpy).not.toHaveBeenCalled();
    } finally {
      legacyDb.close();
    }

    // Verify ADMIN_ACCOUNTS helper normalization & empty-default safety
    expect(isAdminAccount('XDH204514@GMAIL.COM ', { ADMIN_ACCOUNTS: 'xdh204514@gmail.com' })).toBe(
      true
    );
    expect(
      isAdminAccount('ops@example.com', {
        ADMIN_ACCOUNTS: 'xdh204514@gmail.com, OPS@example.com',
      })
    ).toBe(true);
    expect(isAdminAccount('learner@example.com', { ADMIN_ACCOUNTS: 'xdh204514@gmail.com' })).toBe(
      false
    );
    expect(isAdminAccount('xdh204514@gmail.com', {})).toBe(false);
    expect(isAdminAccount('xdh204514@gmail.com', { ADMIN_ACCOUNTS: '   ' })).toBe(false);
  });

  it('3) accumulates exact token columns across speaking-eval + tutor and returns today/month/lifetime stats in /api/v1/auth/me', async () => {
    const mockGeminiFetch = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const parsedBody = init?.body ? JSON.parse(String(init.body)) : {};
      const userParts = parsedBody?.contents?.[0]?.parts || [];
      const hasAudio = userParts.some(
        (p: { inlineData?: { data?: string } }) => Boolean(p?.inlineData?.data)
      );

      if (hasAudio) {
        // Speaking eval: 400 text + 1600 audio + 500 out + 300 thought = 2800 tokens
        // Cost on gemini-3-flash: 400*0.5/1M ($0.0002) + 1600*1.0/1M ($0.0016) + 800*3.0/1M ($0.0024) = $0.0042
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        overallScoreLabel: 'Band 6.5',
                        verbatimTranscript: 'I commute by subway every weekday morning.',
                        pronunciationBand: '6.5',
                        pronunciationNote: '重音与连读清晰',
                        pronunciationFixes: [],
                        fluencyAndCoherence: { band: '6.5', comment: '连贯自然' },
                        lexicalResource: { band: '6.5', comment: '词伙准确' },
                        grammaticalRangeAndAccuracy: { band: '6.5', comment: '句式稳定' },
                        upgradedExpressions: [{ phrase: 'beat the rush hour', zh: '避开早高峰' }],
                        clinicAtomIds: [],
                        feedbackZh: '整体表达自然清晰。',
                      }),
                    },
                  ],
                },
              },
            ],
            usageMetadata: {
              promptTokenCount: 2000,
              candidatesTokenCount: 500,
              thoughtsTokenCount: 300,
              promptTokensDetails: [
                { modality: 'AUDIO', tokenCount: 1600 },
                { modality: 'TEXT', tokenCount: 400 },
              ],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      // Tutor: 800 text + 0 audio + 250 out + 150 thought = 1200 tokens
      // Cost on gemini-3-flash: 800*0.5/1M ($0.0004) + 400*3.0/1M ($0.0012) = $0.0016
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: '我们可以把主干拆成 Early intervention mitigated the risk。' }],
              },
            },
          ],
          usageMetadata: {
            promptTokenCount: 800,
            candidatesTokenCount: 250,
            thoughtsTokenCount: 150,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    env = createMockCloudflareEnv({
      GEMINI_FETCH_IMPL: mockGeminiFetch as unknown as typeof fetch,
    });
    env.installGlobalCaches();
    apiFetch = createMockV1Fetch(env);
    setSyncFetchImpl(apiFetch);

    const reg = await registerCloudAccount({
      account: 'alice@example.com',
      password: 'password123',
      displayName: 'Alice',
    });

    const todayKey = getBeijingStudyDayKey();
    const monthPrefix = getBeijingMonthPrefix(todayKey);

    // Seed a prior-year row to verify lifetime vs current month separation
    env.DB.raw
      .prepare(
        `INSERT INTO ai_usage (
           user_id, day_key, heavy_count, light_count, estimated_usd,
           input_text_tokens, input_audio_tokens, output_tokens, thought_tokens, updated_at
         ) VALUES (?, '2025-05-10', 2, 5, 0.0125, 3000, 1000, 1500, 500, ?)`
      )
      .run(reg.user.userId, Date.now());

    // 1. Call heavy speaking-eval with inline base64 audio
    const fakeAudioBase64 = btoa('fake-webm-opus-audio-bytes-payload');
    const speakRes = await apiFetch('https://ielts.204514.xyz/api/v1/ai/speaking-eval', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        trackId: 'ielts',
        promptText: 'How do you usually commute to work or school?',
        audioBase64: fakeAudioBase64,
        audioMimeType: 'audio/webm',
        vadMetrics: {
          totalDurationSec: 12,
          voicedDurationSec: 9.2,
          voicedRatio: 0.77,
          pauseCountOver350Ms: 2,
          maxPauseMs: 600,
        },
      }),
    });
    expect(speakRes.status).toBe(200);

    // 2. Call light tutor
    const tutorRes = await apiFetch('https://ielts.204514.xyz/api/v1/ai/tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        scene: 'guide_card',
        baseCefr: 'B1',
        trackId: 'ielts',
        questionStem: 'Early intervention mitigated the risk.',
        officialExplanation: 'mitigate = 减轻、缓和',
        userFollowupQuestion: '这句话的主干和词伙怎么记？',
      }),
    });
    expect(tutorRes.status).toBe(200);

    // Verify D1 row for today accumulated both calls accurately
    const dbRow = env.DB.raw
      .prepare('SELECT * FROM ai_usage WHERE user_id = ? AND day_key = ?')
      .get(reg.user.userId, todayKey) as Record<string, number>;
    expect(dbRow).toMatchObject({
      heavy_count: 1,
      light_count: 1,
      input_text_tokens: 1200, // 400 + 800
      input_audio_tokens: 1600, // 1600 + 0
      output_tokens: 750, // 500 + 250
      thought_tokens: 450, // 300 + 150
      estimated_usd: 0.0058, // 0.0042 + 0.0016
    });

    // Verify /api/v1/auth/me returns personal today / month / lifetime stats
    const me = await fetchCloudMe();
    expect(me.isAdmin).toBe(false);
    expect(me.aiUsageStats).toEqual({
      today: {
        heavyCount: 1,
        lightCount: 1,
        inputTextTokens: 1200,
        inputAudioTokens: 1600,
        outputTokens: 750,
        thoughtTokens: 450,
        totalTokens: 4000,
        estimatedUsd: 0.0058,
      },
      month: {
        monthKey: monthPrefix,
        heavyCount: 1,
        lightCount: 1,
        inputTextTokens: 1200,
        inputAudioTokens: 1600,
        outputTokens: 750,
        thoughtTokens: 450,
        totalTokens: 4000,
        estimatedUsd: 0.0058,
      },
      lifetime: {
        heavyCount: 3, // 1 + 2
        lightCount: 6, // 1 + 5
        inputTextTokens: 4200, // 1200 + 3000
        inputAudioTokens: 2600, // 1600 + 1000
        outputTokens: 2250, // 750 + 1500
        thoughtTokens: 950, // 450 + 500
        totalTokens: 10000,
        estimatedUsd: 0.0183, // 0.0058 + 0.0125
      },
    });
  });

  it('4) enforces 403 on /api/v1/admin/usage for non-admins, returns full leaderboard & daily rows for xdh204514@gmail.com, and renders Mode B UI in AccountSyncPanel', async () => {
    env = createMockCloudflareEnv({
      ADMIN_ACCOUNTS: 'xdh204514@gmail.com',
    });
    env.installGlobalCaches();
    apiFetch = createMockV1Fetch(env);
    setSyncFetchImpl(apiFetch);

    // Unauthenticated request -> 401
    const unauthRes = await apiFetch('https://ielts.204514.xyz/api/v1/admin/usage', {
      method: 'GET',
    });
    expect(unauthRes.status).toBe(401);

    // Register 2 learners + 1 admin
    const bob = await registerCloudAccount({
      account: 'bob@example.com',
      password: 'password123',
      displayName: 'Bob Learner',
    });
    const carol = await registerCloudAccount({
      account: 'carol@example.com',
      password: 'password123',
      displayName: 'Carol Learner',
    });

    const todayKey = getBeijingStudyDayKey();
    const monthPrefix = getBeijingMonthPrefix(todayKey);

    // Seed AI usage for Bob (higher month spend) and Carol (lower month spend + prior month spend)
    const now = Date.now();
    env.DB.raw
      .prepare(
        `INSERT INTO ai_usage (
           user_id, day_key, heavy_count, light_count, estimated_usd,
           input_text_tokens, input_audio_tokens, output_tokens, thought_tokens, updated_at
         ) VALUES (?, ?, 4, 10, 0.0325, 8000, 6000, 4500, 3000, ?)`
      )
      .run(bob.user.userId, todayKey, now);

    env.DB.raw
      .prepare(
        `INSERT INTO ai_usage (
           user_id, day_key, heavy_count, light_count, estimated_usd,
           input_text_tokens, input_audio_tokens, output_tokens, thought_tokens, updated_at
         ) VALUES (?, ?, 1, 3, 0.0095, 2500, 1000, 1200, 800, ?)`
      )
      .run(carol.user.userId, todayKey, now);

    env.DB.raw
      .prepare(
        `INSERT INTO ai_usage (
           user_id, day_key, heavy_count, light_count, estimated_usd,
           input_text_tokens, input_audio_tokens, output_tokens, thought_tokens, updated_at
         ) VALUES (?, '2025-10-20', 2, 4, 0.015, 4000, 2000, 2000, 1000, ?)`
      )
      .run(carol.user.userId, now);

    // Carol is currently logged in -> calling fetchAdminAiUsage MUST throw 403 FORBIDDEN_NOT_ADMIN
    await expect(fetchAdminAiUsage()).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN_NOT_ADMIN',
    } satisfies Partial<CloudAuthError>);

    // Mount AccountSyncPanel while logged in as non-admin Carol -> personal usage visible, admin board hidden
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    await act(async () => {
      root?.render(React.createElement(AccountSyncPanel, { onNotify: () => {} }));
    });
    await flushUi();

    const personalCard = container.querySelector('[data-personal-ai-usage="true"]');
    expect(personalCard).not.toBeNull();
    expect(personalCard?.textContent).toContain('5,500 Tokens');
    expect(personalCard?.textContent).toContain('$0.0095');
    expect(personalCard?.textContent).toContain('累计 $0.0245');
    expect(container.querySelector('[data-admin-ai-dashboard="true"]')).toBeNull();

    // Register & log in as admin xdh204514@gmail.com
    let adminReg!: Awaited<ReturnType<typeof registerCloudAccount>>;
    await act(async () => {
      logoutCloudAccount();
      adminReg = await registerCloudAccount({
        account: 'xdh204514@gmail.com',
        password: 'adminPassword123',
        displayName: 'Dehui Admin',
      });
    });
    expect(adminReg.user.account).toBe('xdh204514@gmail.com');

    let adminMe!: Awaited<ReturnType<typeof fetchCloudMe>>;
    await act(async () => {
      adminMe = await fetchCloudMe();
    });
    expect(adminMe.isAdmin).toBe(true);

    const report = await fetchAdminAiUsage();
    expect(report.monthKey).toBe(monthPrefix);
    expect(report.monthlyBudgetUsd).toBe(90);
    expect(report.summary).toEqual({
      totalRegisteredUsers: 3,
      activeAiUsersInMonth: 2,
      monthHeavyCount: 5, // 4 + 1
      monthLightCount: 13, // 10 + 3
      monthInputTextTokens: 10500, // 8000 + 2500
      monthInputAudioTokens: 7000, // 6000 + 1000
      monthOutputTokens: 5700, // 4500 + 1200
      monthThoughtTokens: 3800, // 3000 + 800
      monthTotalTokens: 27000,
      monthEstimatedUsd: 0.042, // 0.0325 + 0.0095
      lifetimeTotalTokens: 36000, // 27000 + 9000
      lifetimeEstimatedUsd: 0.057, // 0.042 + 0.015
    });

    // Leaderboard ordered by monthEstimatedUsd DESC -> Bob ($0.0325), Carol ($0.0095), Admin ($0)
    expect(report.users.map((u) => u.account)).toEqual([
      'bob@example.com',
      'carol@example.com',
      'xdh204514@gmail.com',
    ]);
    expect(report.users[0]).toMatchObject({
      account: 'bob@example.com',
      monthHeavyCount: 4,
      monthLightCount: 10,
      monthTotalTokens: 21500,
      monthEstimatedUsd: 0.0325,
      lifetimeTotalTokens: 21500,
      lifetimeEstimatedUsd: 0.0325,
    });
    expect(report.users[1]).toMatchObject({
      account: 'carol@example.com',
      monthTotalTokens: 5500,
      monthEstimatedUsd: 0.0095,
      lifetimeTotalTokens: 14500,
      lifetimeEstimatedUsd: 0.0245,
    });

    // Daily rows ordered by day_key DESC, estimated_usd DESC
    expect(report.recentDaily).toHaveLength(3);
    expect(report.recentDaily[0]).toMatchObject({
      dayKey: todayKey,
      account: 'bob@example.com',
      totalTokens: 21500,
      estimatedUsd: 0.0325,
    });
    expect(report.recentDaily[1]).toMatchObject({
      dayKey: todayKey,
      account: 'carol@example.com',
      totalTokens: 5500,
      estimatedUsd: 0.0095,
    });
    expect(report.recentDaily[2]).toMatchObject({
      dayKey: '2025-10-20',
      account: 'carol@example.com',
      totalTokens: 9000,
      estimatedUsd: 0.015,
    });

    // Optional ?month=2025-10 query filters month summary & month columns accurately
    const octReport = await fetchAdminAiUsage('2025-10');
    expect(octReport.monthKey).toBe('2025-10');
    expect(octReport.summary.activeAiUsersInMonth).toBe(1);
    expect(octReport.summary.monthTotalTokens).toBe(9000);
    expect(octReport.summary.monthEstimatedUsd).toBe(0.015);
    expect(octReport.summary.lifetimeEstimatedUsd).toBe(0.057);

    // Flush UI for admin session -> admin dashboard renders automatically with title tooltips (§1.5)
    await flushUi();
    const adminBoard = container.querySelector('[data-admin-ai-dashboard="true"]');
    expect(adminBoard).not.toBeNull();
    expect(adminBoard?.textContent).toContain('全站 AI Token 与费用统计看板（管理员专属）');
    expect(adminBoard?.textContent).toContain('$0.0420 / $90');
    expect(adminBoard?.textContent).toContain('27,000');

    const bobRow = container.querySelector('[data-admin-user-row="bob@example.com"]');
    expect(bobRow).not.toBeNull();
    expect(bobRow?.textContent).toContain('Bob Learner');
    // Every `.truncate` cell inside the admin dashboard carries a non-empty `title` attribute (§1.5)
    const truncatedEls = Array.from(adminBoard!.querySelectorAll('.truncate'));
    expect(truncatedEls.length).toBeGreaterThan(0);
    for (const el of truncatedEls) {
      expect((el.getAttribute('title') || '').trim().length).toBeGreaterThan(0);
    }

    // Daily table defaults to collapsed and toggles open on click
    expect(container.querySelector('[data-admin-daily-table="true"]')).toBeNull();
    const toggleDailyBtn = container.querySelector(
      '[data-admin-toggle-daily="true"]'
    ) as HTMLButtonElement | null;
    expect(toggleDailyBtn).not.toBeNull();
    await act(async () => {
      toggleDailyBtn?.click();
    });
    const dailyTable = container.querySelector('[data-admin-daily-table="true"]');
    expect(dailyTable).not.toBeNull();
    expect(dailyTable?.textContent).toContain('2025-10-20');

    // Switching back to non-admin Bob immediately unmounts admin dashboard (zero state leak)
    await act(async () => {
      await loginCloudAccount({ account: 'bob@example.com', password: 'password123' });
    });
    await flushUi();
    expect(container.querySelector('[data-admin-ai-dashboard="true"]')).toBeNull();
  });
});
