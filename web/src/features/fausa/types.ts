export interface FausaDialogueLine {
  en: string;
  cn: string;
  start: number;
  end: number;
}

export interface FausaAct {
  actId: string; // e.g. "e01_a1"
  actIndex: number; // 1 | 2 | 3
  label: string; // "Act I" | "Act II" | "Act III"
  audioFile: string; // e.g. "e01_a1.mp3"
  lines: FausaDialogueLine[];
}

export interface FausaEpisode {
  id: number; // 1..26
  title: string;
  titleCn: string;
  acts: FausaAct[];
}

export interface FausaManifest {
  version: string;
  episodeCount: number;
  actCount: number;
  lineCount: number;
  episodes: FausaEpisode[];
}

export type FausaSubtitleMode = 'bilingual' | 'en_only' | 'cn_only' | 'blind';

export interface FausaProgressState {
  completedActIds: string[];
  lastActId: string;
  lastLineIndex: number;
  subtitleMode: FausaSubtitleMode;
  playbackRate: number;
}

export interface FausaSearchHit {
  episodeId: number;
  episodeTitle: string;
  episodeTitleCn: string;
  actId: string;
  actLabel: string;
  lineIndex: number;
  line: FausaDialogueLine;
}
