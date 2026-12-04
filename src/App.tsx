import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DrawingStudio } from './components/DrawingStudio';
import { HomeScreen } from './components/HomeScreen';
import { LearningModule } from './components/LearningModule';
import { BottomNav, TopNav } from './components/Navigation';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ParentSection } from './components/ParentSection';
import { ProgressView } from './components/ProgressView';
import {
  DailyPracticeView,
  QuizHubView,
  RevisionHubView,
} from './components/QuizAndPracticeHub';
import { QuizEngine } from './components/QuizEngine';
import { SubjectHub } from './components/SubjectHub';
import { getQuestionsForSubject, getSchoolExamQuestions } from './data/questions';
import { AcademicSubjectId, AppRoute, ProgressState, SavedDrawing } from './types';
import { playTapSound } from './utils/audio';
import {
  getDefaultProgress,
  getTodayKey,
  loadProgress,
  recordQuizResult,
  saveProgress,
} from './utils/storage';

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [route, setRoute] = useState<AppRoute>({ view: 'home' });

  // Persist to localStorage for offline-friendly storage
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Gently record active study time every 60 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const today = getTodayKey();
        const log = prev.dailyLogs[today] || {
          date: today,
          minutes: 0,
          questionsAnswered: 0,
          starsEarned: 0,
          dailyPracticeDone: false,
        };
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [today]: { ...log, minutes: log.minutes + 1 },
          },
        };
      });
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const handleNavigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLanguage = () => {
    setProgress((prev) => ({
      ...prev,
      language: prev.language === 'en' ? 'hi' : 'en',
    }));
  };

  const handleCompleteTopic = (topicId: string, starsEarned: number) => {
    setProgress((prev) => {
      const already = prev.completedTopics.includes(topicId);
      const today = getTodayKey();
      const log = prev.dailyLogs[today] || {
        date: today,
        minutes: 2,
        questionsAnswered: 0,
        starsEarned: 0,
        dailyPracticeDone: false,
      };
      const addedStars = already ? 1 : starsEarned;
      return {
        ...prev,
        stars: prev.stars + addedStars,
        completedTopics: already ? prev.completedTopics : [...prev.completedTopics, topicId],
        topicStars: {
          ...prev.topicStars,
          [topicId]: Math.max(prev.topicStars[topicId] || 0, starsEarned),
        },
        dailyLogs: {
          ...prev.dailyLogs,
          [today]: {
            ...log,
            minutes: log.minutes + 3,
            starsEarned: log.starsEarned + addedStars,
          },
        },
      };
    });
  };

  const handleSaveDrawing = (drawing: SavedDrawing) => {
    setProgress((prev) => {
      const today = getTodayKey();
      const log = prev.dailyLogs[today] || {
        date: today,
        minutes: 2,
        questionsAnswered: 0,
        starsEarned: 0,
        dailyPracticeDone: false,
      };
      return {
        ...prev,
        stars: prev.stars + 3,
        drawingsCount: prev.drawingsCount + 1,
        savedDrawings: [drawing, ...prev.savedDrawings].slice(0, 6),
        dailyLogs: {
          ...prev.dailyLogs,
          [today]: {
            ...log,
            minutes: log.minutes + 2,
            starsEarned: log.starsEarned + 3,
          },
        },
      };
    });
  };

  const handleUpdateSettings = (updates: Partial<ProgressState>) => {
    setProgress((prev) => ({ ...prev, ...updates }));
  };

  const handleResetProgress = () => {
    const fresh = getDefaultProgress();
    fresh.childName = progress.childName;
    fresh.language = progress.language;
    fresh.parentPin = progress.parentPin;
    setProgress(fresh);
  };

  const isHi = progress.language === 'hi';

  return (
    <div className="min-h-screen bg-[#FAF8F2] text-slate-800 flex flex-col">
      <TopNav
        route={route}
        onNavigate={handleNavigate}
        language={progress.language}
        onToggleLanguage={handleToggleLanguage}
        audioEnabled={progress.audioEnabled}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10">
        {route.view === 'home' && (
          <HomeScreen progress={progress} onNavigate={handleNavigate} />
        )}

        {route.view === 'subject' && route.subjectId !== 'drawing' && (
          <SubjectHub
            subjectId={route.subjectId as AcademicSubjectId}
            progress={progress}
            onNavigate={handleNavigate}
          />
        )}

        {route.view === 'topic' && (
          <LearningModule
            topicId={route.topicId}
            progress={progress}
            onNavigate={handleNavigate}
            onCompleteTopic={handleCompleteTopic}
            onQuizFinish={(res) => {
              setProgress((prev) =>
                recordQuizResult(
                  prev,
                  {
                    title: res.title,
                    subjectId: res.subjectId,
                    topicId: res.topicId,
                    score: res.score,
                    total: res.total,
                    starsEarned: res.starsEarned,
                  },
                  res.topicResults
                )
              );
            }}
          />
        )}

        {route.view === 'drawing' && (
          <DrawingStudio
            progress={progress}
            onNavigate={handleNavigate}
            onSaveDrawing={handleSaveDrawing}
          />
        )}

        {route.view === 'daily-practice' && (
          <DailyPracticeView
            progress={progress}
            onNavigate={handleNavigate}
            onComplete={(res) => {
              setProgress((prev) =>
                recordQuizResult(
                  prev,
                  {
                    title: isHi ? 'दैनिक अभ्यास' : 'Daily Practice',
                    subjectId: 'daily',
                    score: res.score,
                    total: res.total,
                    starsEarned: res.starsEarned,
                  },
                  res.topicResults,
                  true
                )
              );
            }}
          />
        )}

        {route.view === 'quiz-hub' && (
          <QuizHubView progress={progress} onNavigate={handleNavigate} />
        )}

        {route.view === 'quiz-play' && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => {
                playTapSound(progress.audioEnabled);
                handleNavigate({ view: 'quiz-hub' });
              }}
              className="kid-btn min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isHi ? 'क्विज़ हब' : 'Back to Quiz Hub'}</span>
            </button>

            <QuizEngine
              title={isHi ? route.titleHi : route.title}
              questions={
                route.mode === 'exam'
                  ? getSchoolExamQuestions()
                  : route.subjectId
                    ? getQuestionsForSubject(route.subjectId)
                    : getSchoolExamQuestions()
              }
              language={progress.language}
              audioEnabled={progress.audioEnabled}
              slowAudio={progress.slowAudio}
              onComplete={(res) => {
                setProgress((prev) =>
                  recordQuizResult(
                    prev,
                    {
                      title: isHi ? route.titleHi : route.title,
                      subjectId: route.mode === 'exam' ? 'exam' : route.subjectId || 'mixed',
                      score: res.score,
                      total: res.total,
                      starsEarned: res.starsEarned,
                    },
                    res.topicResults
                  )
                );
              }}
              onExit={() => handleNavigate({ view: 'quiz-hub' })}
            />
          </div>
        )}

        {route.view === 'revision' && (
          <RevisionHubView progress={progress} onNavigate={handleNavigate} />
        )}

        {route.view === 'progress' && (
          <ProgressView progress={progress} onNavigate={handleNavigate} />
        )}

        {route.view === 'parent' && (
          <ParentSection
            progress={progress}
            onNavigate={handleNavigate}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <OfflineIndicator language={progress.language} />

      <BottomNav
        route={route}
        onNavigate={handleNavigate}
        language={progress.language}
        audioEnabled={progress.audioEnabled}
      />
    </div>
  );
}
