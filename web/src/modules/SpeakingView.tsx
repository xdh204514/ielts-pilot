import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  db,
  evaluateStar3,
  generateUuidV7,
  recordPracticeActivity,
} from '../db/db';
import { playPronunciation } from '../engine/audioEngine';
import { playSuccessDing } from '../engine/soundEffects';
import type { SpeakingRecordingSegment } from '../types/pack';

interface SpeakingViewProps {
  activeLessonId?: string;
  onNotify: (msg: string) => void;
  onCompleteFlow?: () => void;
}

type SegmentSlotKey = 'part2' | 'part3_q1' | 'part3_q2';

export const SpeakingView: React.FC<SpeakingViewProps> = ({
  activeLessonId,
  onNotify,
  onCompleteFlow,
}) => {
  const allTopics = useLiveQuery(() => db.speakingItems.toArray(), []);
  const allSessions = useLiveQuery(() => db.speakingSessions.orderBy('updatedAt').reverse().toArray(), []);

  const [subMode, setSubMode] = useState<'studio' | 'archive'>('studio');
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

  useEffect(() => {
    return () => {
      void wakeLockRef.current?.release?.();
    };
  }, []);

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
      // Ignore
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
        label: '第一段 · Part 2 个人话题独白 (建议讲满 120 秒)',
        promptText: currentTopic.cueCard,
        hint: '看着上方关键词白板自然脱稿讲述，注意回忆过去经历时使用过去时态',
        maxSec: 120,
      },
      {
        key: 'part3_q1' as SegmentSlotKey,
        label: '第二段 · Part 3 考官深入追问 1 (45 秒即兴作答)',
        promptText: q1.question,
        hint: q1.angle_hint,
        maxSec: 45,
      },
      {
        key: 'part3_q2' as SegmentSlotKey,
        label: '第三段 · Part 3 考官深入追问 2 (45 秒即兴作答)',
        promptText: q2.question,
        hint: q2.angle_hint,
        maxSec: 45,
      },
    ];
  }, [currentTopic]);

  const startSlotRecording = async (slotKey: SegmentSlotKey, label: string, promptText: string) => {
    if (!currentTopic) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onNotify('当前浏览器未开放麦克风录音权限');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      await acquireWakeLock();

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

        await db.speakingTakes.put({
          takeId: generateUuidV7(),
          topicId: topicSnapshot.itemId,
          slotKey,
          lessonId: activeLessonId,
          blob,
          mimeType: actualMime,
          durationSec: durSec,
          recordedAt: Date.now(),
        });

        if (activeLessonId) {
          await evaluateStar3(activeLessonId);
        }

        await recordPracticeActivity({ field: 'outputCount', delta: 1, completedStepId: 'step_output' });

        setSegments(mergedSegments);
        setAudioUrls((prev) => {
          if (prev[slotKey]) URL.revokeObjectURL(prev[slotKey]);
          return { ...prev, [slotKey]: URL.createObjectURL(blob) };
        });
        setActiveSlot(null);
        playSuccessDing();
        onNotify(`录音已保存（时长 ${durSec} 秒），点击播放器即可回听自检`);
      };

      recorderRef.current = recorder;
      recorder.start();
    } catch (err) {
      await releaseWakeLock();
      setActiveSlot(null);
      onNotify('未能启动麦克风：' + (err instanceof Error ? err.message : String(err)));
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
      source: '口语地道表达',
      snapshot: {
        word: phrase,
        cardKind: 'writing_collocation',
        prompt: zh,
        answers: [phrase],
        clozePattern: buildClozePattern(phrase),
        detail: `口语话题《${currentTopic?.title || ''}》表达：${phrase}`,
      },
    });
    playSuccessDing();
    setAddedCollocs((prev) => ({ ...prev, [phrase]: true }));
    onNotify(`已将「${phrase}」加入复习词库`);
  };

  if (!currentTopic) {
    return <div className="p-10 text-center text-xs text-slate-500">正在加载口语题库...</div>;
  }

  const keywordCount = keywords.trim() ? keywords.trim().split(/[\s/|,]+/).filter(Boolean).length : 0;
  const recordedCount = Object.keys(segments).length;
  const recordedArchives = (allSessions || []).filter((s) => Object.keys(s.segments || {}).length > 0);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Sub-navigation: Mock Studio vs Recording Archive */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 text-xs">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setSubMode('studio')}
            className={`px-3.5 py-2 rounded-xl font-bold transition ${
              subMode === 'studio' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            🎙️ 口语串题与连考录音室
          </button>
          <button
            type="button"
            onClick={() => setSubMode('archive')}
            className={`px-3.5 py-2 rounded-xl font-bold transition ${
              subMode === 'archive' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            🗂️ 我的历史录音库 ({recordedArchives.length})
          </button>
        </div>

        {wakeLockOn && (
          <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold">
            🔆 录音期间屏幕保持常亮
          </span>
        )}
      </div>

      {subMode === 'archive' ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 text-xs">
          <div className="text-base font-extrabold">我的口语模考录音记录</div>
          {recordedArchives.length === 0 ? (
            <div className="py-12 text-center text-slate-500">还没有保存的口语录音，切回录音室开始你的第一次脱稿模考吧！</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recordedArchives.map((sess) => {
                const segCount = Object.keys(sess.segments || {}).length;
                return (
                  <button
                    key={sess.sessionId}
                    type="button"
                    onClick={() => {
                      const foundIdx = (allTopics || []).findIndex((t) => t.itemId === sess.sessionId);
                      if (foundIdx !== -1) setSelectedIdx(foundIdx);
                      setStage('record');
                      setSubMode('studio');
                    }}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-left space-y-1.5 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{sess.title}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
                        已录 {segCount}/3 段
                      </span>
                    </div>
                    <div className="text-slate-500 font-mono truncate">提纲：{sess.keywords}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 shadow-xs text-xs">
          {/* Topic Story Pill Selector (Replaces ugly <select>!) */}
          <div className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-600 dark:text-slate-300">选择万能串题故事卡（共 8 组 · 覆盖 35+ 当季真题）</span>
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
                <button
                  type="button"
                  onClick={() => setStage('prep')}
                  className={`px-3 py-1.5 rounded-lg font-bold ${stage === 'prep' ? 'bg-blue-600 text-white' : ''}`}
                >
                  1. 60秒提纲准备
                </button>
                <button
                  type="button"
                  onClick={() => setStage('record')}
                  className={`px-3 py-1.5 rounded-lg font-bold ${stage === 'record' ? 'bg-blue-600 text-white' : ''}`}
                >
                  2. 连续三段录音 ({recordedCount}/3)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(allTopics || []).map((t, i) => (
                <button
                  key={t.itemId}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(i);
                    setStage('prep');
                  }}
                  className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                    i === selectedIdx
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  #{i + 1} {t.title.split('（')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Cue Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-500 font-semibold">一卡可串话题：</span>
              {currentTopic.linkedThemes.map((th) => (
                <span
                  key={th}
                  className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-medium"
                >
                  {th}
                </span>
              ))}
            </div>
            <div className="text-sm sm:text-base font-bold pt-1">{currentTopic.cueCard}</div>
            <ul className="list-disc pl-5 text-slate-600 dark:text-slate-400 space-y-0.5">
              {currentTopic.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>

          {stage === 'prep' ? (
            <div className="p-5 rounded-2xl border-2 border-dashed border-amber-500/50 bg-amber-500/5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-amber-700 dark:text-amber-400">
                  ⏱️ 考场 1 分钟准备白板（参考范文已隐藏，只写不超过 15 个英文关键词）：
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-extrabold text-base">{prepSeconds}s</span>
                  <button
                    type="button"
                    onClick={() => setPrepRunning((r) => !r)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold"
                  >
                    {prepRunning ? '暂停' : '▶ 开始 60s 计时'}
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={keywords}
                onChange={(e) => void handleKeywordsChange(e.target.value)}
                placeholder="用 / 分隔关键词，例如：last spring / server crash / rollback / relieved..."
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={keywordCount > 15 ? 'text-red-600 font-bold' : 'text-slate-500'}>
                  已写关键词：{keywordCount} / 15（切忌背诵整句，自然看着关键词串联才不会被考官压分）
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPrepRunning(false);
                    setStage('record');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold"
                >
                  🎙️ 开始脱稿模考录音 →
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                <span>
                  📝 你的提示词白板：<strong className="font-mono">{keywords || '(无提示词裸考)'}</strong>
                </span>
              </div>

              <div className="space-y-2.5">
                {slotDefinitions.map((slot) => {
                  const isRec = activeSlot === slot.key;
                  const savedSeg = segments[slot.key];
                  const playUrl = audioUrls[slot.key];

                  return (
                    <div
                      key={slot.key}
                      className={`p-4 rounded-2xl border bg-slate-50/70 dark:bg-slate-950/60 space-y-2.5 ${
                        isRec ? 'border-2 border-red-500' : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm">{slot.label}</span>
                            <button
                              type="button"
                              onClick={() => playPronunciation({ text: slot.promptText, rate: 1.0, accent: 'en-GB' })}
                              className="px-2.5 py-0.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium"
                            >
                              🔊 听考官提问
                            </button>
                            {savedSeg && (
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                ✓ 已录制 ({savedSeg.durationSec}秒)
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
                              ⏹ 停止保存 ({recSeconds}s / {slot.maxSec}s)
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={activeSlot !== null}
                              onClick={() => void startSlotRecording(slot.key, slot.label, slot.promptText)}
                              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold"
                            >
                              🎙️ {savedSeg ? '重新录制' : '开始录音'}
                            </button>
                          )}
                        </div>
                      </div>

                      {playUrl && (
                        <div className="pt-1">
                          <audio controls src={playUrl} className="h-9 w-full max-w-md" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">🎧 回听自检要点：</span>
                  <button
                    type="button"
                    onClick={() => setShowHiddenNotes((v) => !v)}
                    className="text-blue-600 dark:text-blue-400 font-semibold"
                  >
                    {showHiddenNotes ? '收起故事参考思路 ▲' : '录完核对：查看参考思路与地道搭配 ▼'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-600 dark:text-slate-400">
                  <div>1. 讲过去经历时动词过去式是否准确？</div>
                  <div>2. 句间是否有明显卡壳或过多口头禅？</div>
                  <div>3. Part 3 是否从社会层面展开了原因分析？</div>
                </div>

                {showHiddenNotes && (
                  <div className="mt-2 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 animate-fade-up">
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
                            className={`px-3 py-1 rounded-xl font-semibold ${
                              added ? 'bg-slate-200 dark:bg-slate-800 text-slate-500' : 'bg-blue-600 text-white'
                            }`}
                          >
                            {added ? `✓ 已收藏: ${col.phrase}` : `+ 收藏: ${col.phrase} (${col.zh})`}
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
                      className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold"
                    >
                      🎉 完成今日四科训练打卡
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
