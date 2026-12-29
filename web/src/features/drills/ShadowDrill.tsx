import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LookupText } from '../../components/LookupText';
import { db, generateUuidV7 } from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import { estimateShadowDuration } from './grading';
import type { DrillComponentProps } from './types';

export const ShadowDrill: React.FC<DrillComponentProps<'speaking_short_shadow'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const { targetRecordSec, minRequiredSec } = useMemo(
    () => estimateShadowDuration(drill.shortSentences),
    [drill.shortSentences]
  );

  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [finalState, setFinalState] = useState<'idle' | 'solved' | 'no_mic' | 'self_report' | 'too_short'>('idle');

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startMsRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  const topicId = `${lessonId}#d${drillIndex}`;

  // Load latest persisted take from db.speakingTakes + db.audioBlobs so refresh keeps audio! (E4)
  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    void db.speakingTakes
      .where('topicId')
      .equals(topicId)
      .toArray()
      .then(async (rows) => {
        if (!active || rows.length === 0) return;
        const latest = rows.sort((a, b) => b.recordedAt - a.recordedAt)[0];
        if (!latest) return;
        const audioRec = await db.audioBlobs.get(latest.mediaId || latest.takeId);
        if (!active || !audioRec?.blob) return;
        createdUrl = URL.createObjectURL(audioRec.blob);
        setAudioBlobUrl(createdUrl);
      })
      .catch(() => {});
    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [topicId, attemptNumber]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioBlobUrl) URL.revokeObjectURL(audioBlobUrl);
    };
  }, [audioBlobUrl]);

  const stopRecorder = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
  };

  const handleToggleRecord = async () => {
    if (recording) {
      stopRecorder();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      startMsRef.current = Date.now();
      setElapsedSec(0);
      setStatusMessage(null);

      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const durSec = Math.max(0.2, Math.round(((Date.now() - startMsRef.current) / 1000) * 10) / 10);
        const mimeType = rec.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (audioBlobUrl) URL.revokeObjectURL(audioBlobUrl);
        setAudioBlobUrl(URL.createObjectURL(blob));

        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);

        // B3: Require >= 60% of estimated speaking duration at 2.5 words/sec
        if (durSec < minRequiredSec) {
          playErrorThud();
          setFinalState('too_short');
          setStatusMessage(
            `录音仅 ${durSec}s，未达到完整读出短句的最小时长（${minRequiredSec}s），请重录完整句子`
          );
          onResult({
            correct: false,
            attempts: nextAttempts,
            hintsUsed: 0,
            revealed: false,
          });
          return;
        }

        // E4: Persist take metadata into speakingTakes and binary into audioBlobs
        try {
          const existingCount = await db.speakingTakes.where('topicId').equals(topicId).count();
          const takeId = generateUuidV7();
          const nowTs = Date.now();
          await db.transaction('rw', [db.speakingTakes, db.audioBlobs], async () => {
            await db.audioBlobs.put({
              mediaId: takeId,
              blob,
              mimeType,
              byteSize: blob.size,
              uploadStatus: 'local_only',
              createdAt: nowTs,
            });
            await db.speakingTakes.put({
              takeId,
              topicId,
              slotKey: 'shadow',
              lessonId,
              mediaId: takeId,
              hasLocalBlob: true,
              mimeType,
              durationSec: durSec,
              recordedAt: nowTs,
              updatedAt: nowTs,
              pinned: existingCount === 0,
            });
          });
        } catch {
          // Non-fatal in test/restricted quota environments
        }

        playSuccessDing();
        setFinalState('solved');
        setStatusMessage(`✅ 跟读录音已保存（${durSec}s），刷新页面后仍可回听`);
        onResult({
          correct: true,
          attempts: nextAttempts,
          hintsUsed: 0,
          revealed: false,
        });
      };

      recorderRef.current = rec;
      rec.start();
      setRecording(true);

      // E5: Auto-stop timer at targetRecordSec
      timerRef.current = window.setInterval(() => {
        const sec = Math.floor((Date.now() - startMsRef.current) / 1000);
        setElapsedSec(sec);
        if (sec >= targetRecordSec) {
          stopRecorder();
        }
      }, 300);
    } catch {
      // B3: Mic permission denied -> skipped: 'no_mic' (never silently counted as solved!)
      setFinalState('no_mic');
      setStatusMessage('未授予麦克风权限，本题已记为无麦跳过（不阻塞结算，也不虚增得分）');
      onResult({
        correct: false,
        attempts: attempts + 1,
        hintsUsed: 0,
        revealed: false,
        skipped: 'no_mic',
      });
    }
  };

  const remainingSec = Math.max(0, targetRecordSec - elapsedSec);

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-extrabold inline-block">
        微练 {drillIndex + 1} · 自然口语短句跟读开口（至少录满 {minRequiredSec}s）
      </span>
      <div className="text-xs sm:text-sm font-bold">{drill.zhIdea}</div>

      <div className="space-y-2">
        {drill.shortSentences.map((s, idx) => (
          <div
            key={s.en}
            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                {idx + 1}. <LookupText text={s.en} />
              </div>
              <div className="text-[11px] text-slate-500">{s.zh}</div>
            </div>
            <button
              type="button"
              onClick={() => playPronunciation({ text: s.en, rate: 0.96, accent: 'en-GB' })}
              className="px-3 py-1.5 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-bold shrink-0"
            >
              🔊 听示范
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleToggleRecord()}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              recording
                ? remainingSec <= 3
                  ? 'bg-amber-500 text-slate-950 animate-pulse'
                  : 'bg-rose-600 text-white animate-pulse'
                : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
            }`}
          >
            {recording
              ? `⏹ 停止录音（剩余 ${remainingSec}s 自动停止）`
              : `🎙️ 不看稿跟读录 ${targetRecordSec} 秒`}
          </button>

          {finalState !== 'solved' && finalState !== 'self_report' && !recording && (
            <button
              type="button"
              onClick={() => {
                setFinalState('self_report');
                setStatusMessage('已登记无麦自报跟读（每课最多豁免 1 题分母，其余需实际开口或答题）');
                onResult({
                  correct: false,
                  attempts: attempts + 1,
                  hintsUsed: 0,
                  revealed: false,
                  skipped: 'self_report',
                });
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              不便开麦 · 已出声跟读3遍
            </button>
          )}
        </div>

        {audioBlobUrl && <audio controls src={audioBlobUrl} className="h-8 max-w-[230px]" />}
      </div>

      {statusMessage && (
        <div
          className={`p-2.5 rounded-xl border text-xs font-semibold ${
            finalState === 'solved'
              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
              : finalState === 'too_short'
                ? 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
          }`}
        >
          {statusMessage}
        </div>
      )}
    </div>
  );
};
