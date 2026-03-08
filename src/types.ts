export type Word = {
  english: string;
  chinese: string;
};

export type HistoryItem = {
  id: string;
  timestamp: number;
  words: Word[];
  rawInput: string;
  systemMode: SystemMode;
  name?: string;
  lastGroupIndex?: number;
};

export type QuizMode = 'EN_TO_CN' | 'CN_TO_EN';

export type SystemMode = 'AI' | 'STANDARD';

export type AppState = 'START_SELECTION' | 'INPUT' | 'LOADING' | 'MODE_SELECTION' | 'LEARN' | 'QUIZ' | 'GROUP_SUMMARY';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
