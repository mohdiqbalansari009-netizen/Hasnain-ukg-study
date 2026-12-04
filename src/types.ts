export type Language = 'en' | 'hi';

export type SubjectId = 'hindi' | 'english' | 'maths' | 'evs' | 'gk' | 'drawing';

export type AcademicSubjectId = 'hindi' | 'english' | 'maths' | 'evs' | 'gk';

export type TermId = 'term1' | 'term2' | 'revision' | 'final';

export type AppRoute =
  | { view: 'home' }
  | { view: 'subject'; subjectId: SubjectId }
  | { view: 'topic'; subjectId: AcademicSubjectId; topicId: string }
  | { view: 'drawing'; initialCategory?: string }
  | { view: 'daily-practice' }
  | { view: 'quiz-hub' }
  | { view: 'quiz-play'; mode: 'subject' | 'exam' | 'mixed'; subjectId?: AcademicSubjectId; title: string; titleHi: string }
  | { view: 'revision' }
  | { view: 'progress' }
  | { view: 'parent' };

export interface BilingualText {
  en: string;
  hi: string;
}

export interface LessonCardItem {
  id: string;
  symbol: string;       // Big display character/number/word (e.g., "अ", "A a", "5", "👁️")
  emoji: string;        // Visual cartoon icon/emoji
  titleEn: string;      // English label
  titleHi: string;      // Hindi label / meaning
  subtitleEn?: string;  // Simple sentence or phonics hint in English
  subtitleHi?: string;  // Simple sentence or phonics hint in Hindi
  speechTextEn: string; // Audio spoken in English mode
  speechTextHi: string; // Audio spoken in Hindi mode
  traceChar?: string;   // Character to trace in Practice step (optional)
  countObjects?: number;// Visual counting count (optional for Maths)
}

export interface Topic {
  id: string;
  subjectId: AcademicSubjectId;
  term: TermId;
  title: BilingualText;
  shortDesc: BilingualText;
  icon: string;
  accentBg: string;
  practiceType: 'trace' | 'match' | 'count' | 'listen';
  items: LessonCardItem[];
}

export type QuizQuestionType =
  | 'mcq'
  | 'picture'
  | 'match'
  | 'drag-order'
  | 'fill-blank'
  | 'count';

export interface MatchPair {
  id: string;
  left: string;
  right: string;
  emoji?: string;
}

export interface QuizQuestion {
  id: string;
  subjectId: AcademicSubjectId;
  topicId: string;
  difficulty: 1 | 2 | 3;
  type: QuizQuestionType;
  prompt: BilingualText;
  speechPrompt?: BilingualText;
  visualEmoji?: string;
  countEmoji?: string;
  countTarget?: number;
  blankDisplay?: string; // e.g., "A _ P L E" or "4, 5, _, 7"
  options?: Array<{
    id: string;
    label: string;
    labelHi?: string;
    emoji?: string;
  }>;
  correctOptionId?: string;
  matchPairs?: MatchPair[];
  orderItems?: string[]; // Correct order for drag-order / tap-order
  examTag?: 'term1' | 'term2' | 'final';
}

export interface QuizAttempt {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  title: string;
  subjectId: AcademicSubjectId | 'mixed' | 'daily' | 'exam';
  topicId?: string;
  score: number;
  total: number;
  starsEarned: number;
}

export interface DailyActivityLog {
  date: string; // YYYY-MM-DD
  minutes: number;
  questionsAnswered: number;
  starsEarned: number;
  dailyPracticeDone: boolean;
}

export interface SavedDrawing {
  id: string;
  title: string;
  dataUrl: string;
  createdAt: number;
}

export interface ProgressState {
  childName: string;
  language: Language;
  parentPin: string;
  audioEnabled: boolean;
  slowAudio: boolean;
  stars: number;
  streakDays: number;
  lastActiveDate: string;
  completedTopics: string[];
  topicStars: Record<string, number>;
  topicAccuracy: Record<string, { correct: number; total: number }>;
  quizHistory: QuizAttempt[];
  dailyLogs: Record<string, DailyActivityLog>;
  drawingsCount: number;
  savedDrawings: SavedDrawing[];
}

export interface BadgeDefinition {
  id: string;
  emoji: string;
  title: BilingualText;
  desc: BilingualText;
  checkUnlocked: (state: ProgressState) => boolean;
}
