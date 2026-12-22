import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { addOrGetFsrsCard, buildClozePattern, db } from '../db/db';
import { speakViaTts } from '../engine/audioEngine';
import type { SpeakingRecordingSegment } from '../types/pack';

interface SpeakingViewProps {
  onNotify: (msg: string) => void;
  onCompleteFlow?: () => void;
}

type SegmentSlotKey = 'part2' | 'part3_q1' | 'part3_q2';

export const SpeakingView: React.FC<SpeakingViewProps> = ({ onNotify, onCompleteFlow }) => {
  const allTopics = useLiveQuery(() => db.speakingItems.toArray(), []);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [stage, setStage] = useState<'prep' | 'record'>('prep');
  const [prepSeconds, setPrepSeconds] = useState(60);
  const [prepRunning, setPrepRunning] = useState(false);

  const [keywords, setKeywords] = useState('');
  const [showHiddenNotes, setShowHiddenNotes] = useState(false);
  const [segments, setSegments] = useState<Record<string, SpeakingRecordingSegment>>({});
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});

  const [activeSlot, setActiveSlot] = useState<SegmentSlotKey | null>(null);
  const [recSeconds, setRecSeconds] = useState(0);
  const [wakeLockOn, setWakeLockOn] = useState(false);
  const [addedCollocs, setAddedCollocs] = useState<Record<string, boolean>>({});

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recStartMsRef = useRef<number>(0);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const currentTopic = allTopics?.[selectedIdx % Math.max(1, allTopics.length)] ?? null;

  // Load saved whiteboard keywords & recorded 3-segment audio blobs from Dexie
  useEffect(() => {
    if (!currentTopic) return;
    let active = true;
    setShowHiddenNotes(false);
    setPrepSeconds(60);
    setPrepRunning(false);

    void db.speakingSessions.get(currentTopic.itemId).then((sess) => {
      if (!active) return;
      setKeywords(sess?.keywords ?? currentTopic.sampleKeywords);
      const loadedSegments = sess?.segments ?? {};
      setSegments(loadedSegments);

      // Build fresh object URLs for stored audio Blobs
      const nextUrls: Record<string, string> = {};
      for (const [k, seg] of Object.entries(loadedSegments)) {
        if (seg?.blob) {
          nextUrls[k] = URL.createObjectURL(seg.blob);
        }
      }
      setAudioUrls((prev) => {
        Object.values(prev).forEach((u) => URL.revokeObjectURL(u));
        return nextUrls;
      });
    });

    return () => {
      active = false;
    };
  }, [currentTopic?.itemId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cleanup URLs & wakeLock on unmount
  useEffect(() => {
    return () => {
      void wakeLockRef.current?.release?.();
    };
  }, []);

  // 60s Preparation Countdown
  useEffect(() => {
    if (!prepRunning) return;
    const id = window.setInterval(() => {
      setPrepSeconds((s) => {
        if (s <= 1) {
          setPrepRunning(false);
          setStage('record');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [prepRunning]);

  // Live Recording Elapsed Counter
  useEffect(() => {
    if (!activeSlot) return;
    const id = window.setInterval(() => {
      setRecSeconds(Math.floor((Date.now() - recStartMsRef.current) / 1000));
    }, 400);
    return () => window.clearInterval(id);
  }, [activeSlot]);

  const acquireWakeLock = async () => {
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (nav.wakeLock) {
        wakeLockRef.current = await nav.wakeLock.request('screen');
        setWakeLockOn(true);
      }
    } catch {
      setWakeLockOn(false);
    }
  };

  const releaseWakeLock = async () => {
    try {
      await wakeLockRef.current?.release();
    } catch {
      // Ignore release errors
    }
    wakeLockRef.current = null;
    setWakeLockOn(false);
  };

  const handleKeywordsChange = async (val: string) => {
    setKeywords(val);
    if (!currentTopic) return;
    await db.speakingSessions.put({
      sessionId: currentTopic.itemId,
      title: currentTopic.title,
      keywords: val,
      updatedAt: Date.now(),
      segments,
    });
  };

  const slotDefinitions = useMemo(() => {
    if (!currentTopic) return [];
    const q1 = currentTopic.part3Questions[0];
    const q2 = currentTopic.part3Questions[1] || currentTopic.part3Questions[0];
    return [
      {
        key: 'part2' as SegmentSlotKey,
        label: '阶段 A · Part 2 个人独白 (限时 120s)',
        promptText: currentTopic.cueCard,
        hint: '看着上方关键词白板连续脱稿陈述，重点留意过去经历的一般过去时 (-ed / 不规则过去式)！',
        maxSec: 120,
      },
      {
        key: 'part3_q1' as SegmentSlotKey,
        label: '阶段 B · Part 3 抽象即兴追问 Q1 (无准备 45s)',
        promptText: q1.question,
        hint: q1.angle_hint,
        maxSec: 45,
      },
      {
        key: 'part3_q2' as SegmentSlotKey,
        label: '阶段 C · Part 3 抽象即兴追问 Q2 (无准备 45s)',
        promptText: q2.question,
        hint: q2.angle_hint,
        maxSec: 45,
      },
    ];
  }, [currentTopic]);

  const startSlotRecording = async (slotKey: SegmentSlotKey, label: string, promptText: string) => {
    if (!currentTopic) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onNotify('⚠️ 当前环境不支持 MediaRecorder 麦克风录音（请在 HTTPS 或 localhost 下运行）');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      await acquireWakeLock();

      // Dynamic WebM (Chromium) vs MP4/AAC (iPadOS Safari) detection at 56kbps (preserves -s/-ed sibilants!)
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';

      const options: MediaRecorderOptions = preferredMime
        ? { mimeType: preferredMime, audioBitsPerSecond: 56000 }
        : { audioBitsPerSecond: 56000 };

      const recorder = new MediaRecorder(stream, options);
      chunksRef.current = [];
      recStartMsRef.current = Date.now();
      setRecSeconds(0);
      setActiveSlot(slotKey);

      const topicSnapshot = currentTopic;
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        await releaseWakeLock();
        const actualMime = recorder.mimeType || preferredMime || 'audio/mp4';
        const blob = new Blob(chunksRef.current, { type: actualMime });
        const durSec = Math.max(1, Math.round((Date.now() - recStartMsRef.current) / 1000));

        const segRecord: SpeakingRecordingSegment = {
          segmentKey: slotKey,
          label,
          promptText,
          blob,
          mimeType: actualMime,
          sizeBytes: blob.size,
          durationSec: durSec,
          recordedAt: Date.now(),
        };

        const existingSession = await db.speakingSessions.get(topicSnapshot.itemId);
        const mergedSegments = { ...(existingSession?.segments || {}), [slotKey]: segRecord };
        await db.speakingSessions.put({
          sessionId: topicSnapshot.itemId,
          title: topicSnapshot.title,
          keywords,
          updatedAt: Date.now(),
          segments: mergedSegments,
        });

        setSegments(mergedSegments);
        setAudioUrls((prev) => {
          if (prev[slotKey]) URL.revokeObjectURL(prev[slotKey]);
          return { ...prev, [slotKey]: URL.createObjectURL(blob) };
        });
        setActiveSlot(null);
        onNotify(
          `🎙️ 已独立保存至本机 IndexedDB（${durSec}s · ${Math.max(1, Math.round(blob.size / 1024))}KB），点击播放器即可当场回听自检！`
        );
      };

      recorderRef.current = recorder;
      recorder.start();
    } catch (err) {
      await releaseWakeLock();
      setActiveSlot(null);
      onNotify('❌ 无法开启麦克风：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const stopSlotRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handleAddSpeakingColloc = async (phrase: string, zh: string) => {
    const itemId = `speak_colloc:${phrase.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    await addOrGetFsrsCard({
      itemId,
      source: '🎙️ 口语串题地道词伙 (主动加入)',
      snapshot: {
        word: phrase,
        cardKind: 'writing_collocation',
        prompt: zh,
        answers: [phrase],
        clozePattern: buildClozePattern(phrase),
        detail: `口语串题《${currentTopic?.title || ''}》自然表达`,
      },
    });
    setAddedCollocs((prev) => ({ ...prev, [phrase]: true }));
    onNotify(`✅ 已将口语表达「${phrase}」加入记忆库！`);
  };

  if (!currentTopic) {
    return <div className="p-8 text-center text-xs text-slate-500">正在加载口语串题与 Part 3 题库...</div>;
  }

  const keywordCount = keywords.trim() ? keywords.trim().split(/[\s/|,]+/).filter(Boolean).length : 0;
  const recordedCount = Object.keys(segments).length;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 shadow-xs text-xs">
        {/* Top Selector & Stage Switch */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedIdx}
              onChange={(e) => {
                setSelectedIdx(Number(e.target.value));
                setStage('prep');
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-bold"
            >
              {(allTopics || []).map((t, i) => (
                <option key={t.itemId} value={i}>
                  串题 #{i + 1}: {t.title}
                </option>
              ))}
            </select>
            {wakeLockOn && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold">
                🔆 WakeLock 屏幕常亮防断录中
              </span>
            )}
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-0.5">
            <button
              type="button"
              onClick={() => setStage('prep')}
              className={`px-3 py-1.5 rounded-lg font-semibold ${
                stage === 'prep' ? 'bg-blue-600 text-white' : ''
              }`}
            >
              1. 60s 强制藏稿准备
            </button>
            <button
              type="button"
              onClick={() => setStage('record')}
              className={`px-3 py-1.5 rounded-lg font-semibold ${
                stage === 'record' ? 'bg-blue-600 text-white' : ''
              }`}
            >
              2. Part 2 + Part 3 三段录音回放 ({recordedCount}/3)
            </button>
          </div>
        </div>

        {/* Cue Card & Linked Part 2 Topics */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 font-semibold">可串联话题：</span>
            {currentTopic.linkedThemes.map((th) => (
              <span
                key={th}
                className="px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-medium"
              >
                {th}
              </span>
            ))}
          </div>
          <div className="text-sm font-bold">{currentTopic.cueCard}</div>
          <ul className="list-disc pl-5 text-slate-600 dark:text-slate-400 space-y-0.5">
            {currentTopic.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>

        {stage === 'prep' ? (
          <div className="p-4 rounded-xl border-2 border-dashed border-amber-500/50 bg-amber-500/5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-amber-700 dark:text-amber-400">
                ⏱️ 60s 考场白板准备期（参考故事已强制隐藏！仅允许写 ≤15 个英文提示词）：
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm">{prepSeconds}s</span>
                <button
                  type="button"
                  onClick={() => setPrepRunning((r) => !r)}
                  className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold"
                >
                  {prepRunning ? '⏸ 暂停' : '▶ 开始 60s 倒计时'}
                </button>
              </div>
            </div>

            <input
              type="text"
              value={keywords}
              onChange={(e) => void handleKeywordsChange(e.target.value)}
              placeholder="输入英文关键词，用 / 分隔..."
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={keywordCount > 15 ? 'text-red-600 font-bold' : 'text-slate-500'}>
                当前关键词数：{keywordCount} / 15（切忌写完整句子照读，否则考场眼神飘忽会被判 Memorised 压分！）
              </span>
              <button
                type="button"
                onClick={() => {
                  setPrepRunning(false);
                  setStage('record');
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
              >
                🎙️ 进入 Part 2 + Part 3 连续三段录音 →
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 flex flex-wrap items-center justify-between gap-2">
              <span>
                📝 你的脱稿关键词白板：<strong className="font-mono">{keywords || '(空)'}</strong>
              </span>
              <span className="text-slate-500">56kbps 保齿音 · 3 段独立落盘 IndexedDB 防中断丢失</span>
            </div>

            {/* 3 Independent Segment Recorders + Instant Native Playback */}
            <div className="space-y-2.5">
              {slotDefinitions.map((slot) => {
                const isRec = activeSlot === slot.key;
                const savedSeg = segments[slot.key];
                const playUrl = audioUrls[slot.key];

                return (
                  <div
                    key={slot.key}
                    className={`p-4 rounded-xl border bg-slate-50/70 dark:bg-slate-950/60 space-y-2.5 ${
                      isRec ? 'border-2 border-red-500' : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm">{slot.label}</span>
                          <button
                            type="button"
                            onClick={() => speakViaTts(slot.promptText, 1.0, 'en-GB')}
                            className="px-2.5 py-0.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium"
                          >
                            🔊 听考官提问
                          </button>
                          {savedSeg && (
                            <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                              ✓ 已存本机 ({savedSeg.durationSec}s · {Math.max(1, Math.round(savedSeg.sizeBytes / 1024))}
                              KB)
                            </span>
                          )}
                        </div>
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{slot.promptText}</div>
                        <div className="text-slate-500">{slot.hint}</div>
                      </div>

                      <div className="shrink-0">
                        {isRec ? (
                          <button
                            type="button"
                            onClick={stopSlotRecording}
                            className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold animate-pulse"
                          >
                            ⏹ 停止并保存 ({recSeconds}s / {slot.maxSec}s)
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={activeSlot !== null}
                            onClick={() => void startSlotRecording(slot.key, slot.label, slot.promptText)}
                            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold"
                          >
                            🎙️ {savedSeg ? '单段重录' : '开始录音'}
                          </button>
                        )}
                      </div>
                    </div>

                    {playUrl && (
                      <div className="pt-1 flex flex-wrap items-center gap-3">
                        <audio controls src={playUrl} className="h-9 flex-1 min-w-[240px]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Post-Recording Self-Check Rubric & Hidden Story Reveal */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold">🎧 本机回放自查三要素（录完自己重听一遍可消灭 80% 明显失分点）：</span>
                <button
                  type="button"
                  onClick={() => setShowHiddenNotes((v) => !v)}
                  className="text-blue-600 dark:text-blue-400 font-semibold"
                >
                  {showHiddenNotes ? '隐藏参考骨架 ▲' : '录完核对：查看故事骨架与过去时动词 ▼'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-600 dark:text-slate-400">
                <div>1. Part 2 讲过去经历时动词是否漏变过去时？</div>
                <div>2. 句首是否有连续 &gt;1.2 秒的嗯啊（um/uh）卡顿？</div>
                <div>3. Part 3 是否跳出了个人小故事，上升到社会普遍原因？</div>
              </div>

              {showHiddenNotes && (
                <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <pre className="whitespace-pre-wrap font-sans text-slate-700 dark:text-slate-300 leading-relaxed">
                    {currentTopic.hiddenStoryNotes}
                  </pre>
                  <div className="flex flex-wrap gap-2">
                    {currentTopic.collocations.map((col) => {
                      const added = Boolean(addedCollocs[col.phrase]);
                      return (
                        <button
                          key={col.phrase}
                          type="button"
                          disabled={added}
                          onClick={() => void handleAddSpeakingColloc(col.phrase, col.zh)}
                          className={`px-2.5 py-1 rounded-lg font-semibold ${
                            added ? 'bg-slate-200 dark:bg-slate-800 text-slate-500' : 'bg-blue-600 text-white'
                          }`}
                        >
                          {added ? `✓ 已入库: ${col.phrase}` : `+ 入库: ${col.phrase} (${col.zh})`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {onCompleteFlow && recordedCount >= 1 && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={onCompleteFlow}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                  >
                    🎉 完成今日四科心流打卡
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
