import { AcademicSubjectId, BadgeDefinition, ProgressState, QuizAttempt } from '../types';

const STORAGE_KEY = 'my_ukg_study_up_board_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultProgress(): ProgressState {
  const today = getTodayKey();
  return {
    childName: 'Aarav',
    language: 'en',
    parentPin: '1234',
    audioEnabled: true,
    slowAudio: false,
    stars: 12,
    streakDays: 1,
    lastActiveDate: today,
    completedTopics: [],
    topicStars: {},
    topicAccuracy: {},
    quizHistory: [],
    dailyLogs: {
      [today]: {
        date: today,
        minutes: 5,
        questionsAnswered: 0,
        starsEarned: 12,
        dailyPracticeDone: false,
      },
    },
    drawingsCount: 0,
    savedDrawings: [],
  };
}

export function loadProgress(): ProgressState {
  if (typeof window === 'undefined') return getDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const defaults = getDefaultProgress();
    const state: ProgressState = {
      ...defaults,
      ...parsed,
      dailyLogs: { ...defaults.dailyLogs, ...(parsed.dailyLogs || {}) },
    };

    // Update streak based on last active date
    const today = getTodayKey();
    if (state.lastActiveDate !== today) {
      const last = new Date(state.lastActiveDate);
      const curr = new Date(today);
      const diffDays = Math.round((curr.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        state.streakDays = (state.streakDays || 0) + 1;
      } else if (diffDays > 1) {
        state.streakDays = 1;
      }
      state.lastActiveDate = today;
      if (!state.dailyLogs[today]) {
        state.dailyLogs[today] = {
          date: today,
          minutes: 1,
          questionsAnswered: 0,
          starsEarned: 0,
          dailyPracticeDone: false,
        };
      }
    }
    return state;
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(state: ProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded or disabled
  }
}

export function recordQuizResult(
  prev: ProgressState,
  attempt: Omit<QuizAttempt, 'id' | 'date' | 'timestamp'>,
  topicAccuracyUpdates: Array<{ topicId: string; isCorrect: boolean }>,
  isDailyPractice = false
): ProgressState {
  const today = getTodayKey();
  const fullAttempt: QuizAttempt = {
    ...attempt,
    id: `quiz_${Date.now()}`,
    date: today,
    timestamp: Date.now(),
  };

  const nextAccuracy = { ...prev.topicAccuracy };
  for (const upd of topicAccuracyUpdates) {
    const existing = nextAccuracy[upd.topicId] || { correct: 0, total: 0 };
    nextAccuracy[upd.topicId] = {
      correct: existing.correct + (upd.isCorrect ? 1 : 0),
      total: existing.total + 1,
    };
  }

  const todayLog = prev.dailyLogs[today] || {
    date: today,
    minutes: 2,
    questionsAnswered: 0,
    starsEarned: 0,
    dailyPracticeDone: false,
  };

  const nextTopicStars = { ...prev.topicStars };
  if (attempt.topicId) {
    nextTopicStars[attempt.topicId] = Math.max(
      nextTopicStars[attempt.topicId] || 0,
      attempt.starsEarned
    );
  }

  return {
    ...prev,
    stars: prev.stars + attempt.starsEarned,
    lastActiveDate: today,
    topicStars: nextTopicStars,
    topicAccuracy: nextAccuracy,
    quizHistory: [fullAttempt, ...prev.quizHistory].slice(0, 40),
    dailyLogs: {
      ...prev.dailyLogs,
      [today]: {
        ...todayLog,
        minutes: todayLog.minutes + Math.max(2, Math.round(attempt.total * 0.5)),
        questionsAnswered: todayLog.questionsAnswered + attempt.total,
        starsEarned: todayLog.starsEarned + attempt.starsEarned,
        dailyPracticeDone: todayLog.dailyPracticeDone || isDailyPractice,
      },
    },
  };
}

export function getSubjectCompletionPercent(
  state: ProgressState,
  subjectId: AcademicSubjectId,
  allTopicIdsForSubject: string[]
): number {
  if (allTopicIdsForSubject.length === 0) return 0;
  const done = allTopicIdsForSubject.filter((id) => state.completedTopics.includes(id)).length;
  return Math.round((done / allTopicIdsForSubject.length) * 100);
}

export function getLast7DaysLogs(state: ProgressState): Array<{ label: string; minutes: number; stars: number; date: string }> {
  const result: Array<{ label: string; minutes: number; stars: number; date: string }> = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const log = state.dailyLogs[key];
    result.push({
      label: dayNames[d.getDay()],
      minutes: log?.minutes || 0,
      stars: log?.starsEarned || 0,
      date: key,
    });
  }
  return result;
}

export const BADGES: BadgeDefinition[] = [
  {
    id: 'super-learner',
    emoji: '⭐',
    title: { en: 'Super Learner', hi: 'सुपर लर्नर' },
    desc: { en: 'Earn 20 or more stars', hi: '20 या अधिक स्टार जीतें' },
    checkUnlocked: (s) => s.stars >= 20,
  },
  {
    id: 'reading-star',
    emoji: '📚',
    title: { en: 'Reading Star', hi: 'रीडिंग स्टार' },
    desc: { en: 'Complete 2 Hindi lessons', hi: 'हिंदी के 2 पाठ पूरे करें' },
    checkUnlocked: (s) => s.completedTopics.filter((id) => id.startsWith('hindi-')).length >= 2,
  },
  {
    id: 'english-star',
    emoji: '🔤',
    title: { en: 'English Star', hi: 'इंग्लिश स्टार' },
    desc: { en: 'Complete 2 English lessons', hi: 'अंग्रेज़ी के 2 पाठ पूरे करें' },
    checkUnlocked: (s) => s.completedTopics.filter((id) => id.startsWith('english-')).length >= 2,
  },
  {
    id: 'maths-champion',
    emoji: '🏆',
    title: { en: 'Maths Champion', hi: 'गणित चैंपियन' },
    desc: { en: 'Complete 2 Maths lessons or a Maths quiz', hi: 'गणित के 2 पाठ या क्विज़ पूरा करें' },
    checkUnlocked: (s) =>
      s.completedTopics.filter((id) => id.startsWith('maths-')).length >= 2 ||
      s.quizHistory.some((q) => q.subjectId === 'maths' && q.score >= Math.ceil(q.total * 0.6)),
  },
  {
    id: 'india-explorer',
    emoji: '🇮🇳',
    title: { en: 'India Explorer', hi: 'भारत एक्सप्लोरर' },
    desc: { en: 'Complete an EVS or GK lesson', hi: 'EVS या GK का पाठ पूरा करें' },
    checkUnlocked: (s) =>
      s.completedTopics.some((id) => id.startsWith('evs-') || id.startsWith('gk-')),
  },
  {
    id: 'little-artist',
    emoji: '🎨',
    title: { en: 'Little Artist', hi: 'नन्हा कलाकार' },
    desc: { en: 'Save a drawing in Drawing Studio', hi: 'ड्राइंग स्टूडियो में चित्र सेव करें' },
    checkUnlocked: (s) => s.drawingsCount >= 1 || s.savedDrawings.length >= 1,
  },
];
