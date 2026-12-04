import { useMemo, useState } from 'react';
import { ArrowLeft, CalendarCheck, GraduationCap, RefreshCw, Sparkles, Trophy, Volume2 } from 'lucide-react';
import { SUBJECTS, TOPICS } from '../data/curriculum';
import { generateDailyPracticeQuestions } from '../data/questions';
import { AcademicSubjectId, AppRoute, ProgressState } from '../types';
import { playTapSound, speakText } from '../utils/audio';
import { QuizEngine } from './QuizEngine';

interface DailyPracticeViewProps {
  progress: ProgressState;
  onNavigate: (route: AppRoute) => void;
  onComplete: (result: {
    score: number;
    total: number;
    starsEarned: number;
    topicResults: Array<{ topicId: string; isCorrect: boolean }>;
  }) => void;
}

export function DailyPracticeView({ progress, onNavigate, onComplete }: DailyPracticeViewProps) {
  const isHi = progress.language === 'hi';
  const [started, setStarted] = useState(false);

  const { questions, level } = useMemo(() => generateDailyPracticeQuestions(progress), [progress]);

  const levelLabel =
    level === 'Champion'
      ? isHi
        ? 'चैंपियन स्तर'
        : 'Champion Level'
      : level === 'Growing'
        ? isHi
          ? 'बढ़ता स्तर'
          : 'Growing Level'
        : isHi
          ? 'शुरुआती स्तर'
          : 'Starter Level';

  if (started) {
    return (
      <div className="space-y-5 pb-8">
        <button
          type="button"
          onClick={() => {
            playTapSound(progress.audioEnabled);
            setStarted(false);
          }}
          className="kid-btn min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isHi ? 'वापस जाएँ' : 'Back'}</span>
        </button>

        <QuizEngine
          title={isHi ? 'दैनिक अभ्यास (13 सवाल)' : 'Daily Practice (13 Questions)'}
          questions={questions}
          language={progress.language}
          audioEnabled={progress.audioEnabled}
          slowAudio={progress.slowAudio}
          onComplete={onComplete}
          onExit={() => onNavigate({ view: 'home' })}
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-8">
      <button
        type="button"
        onClick={() => {
          playTapSound(progress.audioEnabled);
          onNavigate({ view: 'home' });
        }}
        className="kid-btn min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{isHi ? 'होम' : 'Home'}</span>
      </button>

      <section className="rounded-3xl bg-white border-2 border-emerald-200 shadow-sm p-6 sm:p-10 text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-emerald-100 mx-auto flex items-center justify-center">
          <CalendarCheck className="w-10 h-10 text-emerald-600" />
        </div>

        <div className="space-y-2">
          <div className="text-sm font-bold text-emerald-700">
            {levelLabel} · {questions.length} {isHi ? 'सवाल' : 'Questions'}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {isHi ? 'आज का दैनिक अभ्यास' : 'Today’s Daily Practice'}
          </h1>
          <p className="text-slate-600 font-semibold max-w-lg mx-auto">
            {isHi
              ? 'हर दिन सभी 5 विषयों से 13 आसान और मज़ेदार सवाल! आपके प्रदर्शन के हिसाब से स्तर धीरे-धीरे बढ़ता है।'
              : '13 fun mixed questions from all 5 UKG subjects! Difficulty grows gently as you earn more stars.'}
          </p>
        </div>

        {/* Breakdown of the 13 questions */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {[
            { label: isHi ? 'हिंदी' : 'Hindi', count: 3, bg: 'bg-orange-50 text-orange-800 border-orange-200' },
            { label: isHi ? 'अंग्रेज़ी' : 'English', count: 3, bg: 'bg-sky-50 text-sky-800 border-sky-200' },
            { label: isHi ? 'गणित' : 'Maths', count: 3, bg: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
            { label: isHi ? 'EVS' : 'EVS', count: 2, bg: 'bg-amber-50 text-amber-800 border-amber-200' },
            { label: isHi ? 'GK' : 'GK', count: 2, bg: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
          ].map((item) => (
            <div key={item.label} className={`rounded-2xl border p-3 ${item.bg}`}>
              <div className="font-display text-2xl font-bold tabular-nums">{item.count}</div>
              <div className="text-xs font-bold">{item.label}</div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            playTapSound(progress.audioEnabled);
            setStarted(true);
          }}
          className="kid-btn min-h-[58px] px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display text-xl font-bold border-b-4 border-emerald-700 inline-flex items-center gap-2.5 cursor-pointer"
        >
          <Sparkles className="w-6 h-6" />
          <span>{isHi ? 'अभ्यास शुरू करें' : 'Start Practice Now'}</span>
        </button>
      </section>
    </div>
  );
}

interface QuizHubViewProps {
  progress: ProgressState;
  onNavigate: (route: AppRoute) => void;
}

export function QuizHubView({ progress, onNavigate }: QuizHubViewProps) {
  const isHi = progress.language === 'hi';
  const academicSubjects = SUBJECTS.filter((s) => s.id !== 'drawing');

  return (
    <div className="space-y-7 pb-8">
      <button
        type="button"
        onClick={() => {
          playTapSound(progress.audioEnabled);
          onNavigate({ view: 'home' });
        }}
        className="kid-btn min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{isHi ? 'होम' : 'Home'}</span>
      </button>

      {/* UP Board School Exam Practice Featured Banner */}
      <section className="rounded-3xl bg-white border-2 border-indigo-200 shadow-sm p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-sm font-bold text-indigo-700">
            {isHi ? 'UP बोर्ड UKG विशेष' : 'UP Board UKG Special'} · 13 {isHi ? 'सवाल' : 'Questions'}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {isHi ? 'स्कूल एग्जाम प्रैक्टिस (School Exam)' : 'UP School Exam Practice'}
          </h1>
          <p className="text-slate-600 font-semibold">
            {isHi
              ? 'टर्म 1, टर्म 2 और वार्षिक परीक्षा की तैयारी के लिए आसान, चित्रों वाले UKG स्तर के सवाल!'
              : 'Simple picture-based UKG exam practice paper covering Hindi, English, Maths, EVS & UP GK.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playTapSound(progress.audioEnabled);
            onNavigate({
              view: 'quiz-play',
              mode: 'exam',
              title: 'UP Board School Exam Practice',
              titleHi: 'UP बोर्ड स्कूल एग्जाम प्रैक्टिस',
            });
          }}
          className="kid-btn min-h-[56px] px-7 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-display text-lg font-bold border-b-4 border-indigo-800 inline-flex items-center gap-2.5 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <GraduationCap className="w-6 h-6" />
          <span>{isHi ? 'एग्जाम शुरू करें' : 'Start Exam Practice'}</span>
        </button>
      </section>

      {/* Subject-wise Quizzes */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {isHi ? 'विषय के अनुसार क्विज़ चुनें' : 'Choose a Subject Quiz'}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {academicSubjects.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => {
                playTapSound(progress.audioEnabled);
                onNavigate({
                  view: 'quiz-play',
                  mode: 'subject',
                  subjectId: sub.id as AcademicSubjectId,
                  title: `${sub.title.en} Quiz`,
                  titleHi: `${sub.title.hi} क्विज़`,
                });
              }}
              className={`kid-btn text-left rounded-3xl bg-white border-2 ${sub.borderColor} border-b-4 p-5 flex items-center gap-4 cursor-pointer`}
            >
              <div
                className={`w-16 h-16 rounded-2xl ${sub.bgSoft} flex items-center justify-center font-display text-2xl font-bold ${sub.textAccent} shrink-0`}
              >
                {sub.iconEmoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-display text-xl font-bold text-slate-900 truncate">
                  {isHi ? sub.title.hi : sub.title.en}
                </div>
                <div className="text-xs font-bold text-slate-500 mt-0.5">
                  {isHi ? 'चित्र, मिलान और सवाल' : 'Pictures, Match & MCQ'}
                </div>
              </div>
              <Trophy className="w-6 h-6 text-amber-500 shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

interface RevisionHubViewProps {
  progress: ProgressState;
  onNavigate: (route: AppRoute) => void;
}

export function RevisionHubView({ progress, onNavigate }: RevisionHubViewProps) {
  const isHi = progress.language === 'hi';
  const [selectedSubject, setSelectedSubject] = useState<'all' | AcademicSubjectId>('all');

  const academicSubjects = SUBJECTS.filter((s) => s.id !== 'drawing');
  const cards = useMemo(() => {
    const filteredTopics =
      selectedSubject === 'all'
        ? TOPICS
        : TOPICS.filter((t) => t.subjectId === selectedSubject);
    return filteredTopics.flatMap((t) =>
      t.items.slice(0, 4).map((it) => ({ ...it, topicTitle: t.title, subjectId: t.subjectId }))
    );
  }, [selectedSubject]);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            playTapSound(progress.audioEnabled);
            onNavigate({ view: 'home' });
          }}
          className="kid-btn min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isHi ? 'होम' : 'Home'}</span>
        </button>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 inline-flex items-center gap-2">
          <RefreshCw className="w-6 h-6 text-amber-600" />
          <span>{isHi ? 'झटपट रिवीजन कार्ड' : 'Quick Revision Flashcards'}</span>
        </h1>
      </div>

      {/* Subject Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => {
            playTapSound(progress.audioEnabled);
            setSelectedSubject('all');
          }}
          className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer ${
            selectedSubject === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          {isHi ? 'सभी विषय' : 'All Subjects'}
        </button>

        {academicSubjects.map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() => {
              playTapSound(progress.audioEnabled);
              setSelectedSubject(sub.id as AcademicSubjectId);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer ${
              selectedSubject === sub.id
                ? 'bg-orange-500 text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {isHi ? sub.title.hi : sub.title.en}
          </button>
        ))}
      </div>

      <p className="text-sm font-bold text-slate-600">
        {isHi
          ? 'किसी भी कार्ड को दबाएँ और उसकी आवाज़ सुनकर दोहराएँ!'
          : 'Tap any flashcard to hear it spoken aloud and revise quickly!'}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {cards.map((item) => (
          <button
            key={`${item.subjectId}-${item.id}`}
            type="button"
            onClick={() => {
              playTapSound(progress.audioEnabled);
              speakText(isHi ? item.speechTextHi : item.speechTextEn, progress.language, {
                enabled: progress.audioEnabled,
                slow: progress.slowAudio,
              });
            }}
            className="kid-btn rounded-3xl bg-white border-2 border-amber-200 hover:border-orange-400 border-b-4 p-4 text-center space-y-2 cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-400">
              <span className="truncate">{isHi ? item.topicTitle.hi : item.topicTitle.en}</span>
              <Volume2 className="w-4 h-4 text-sky-500 shrink-0" />
            </div>
            <div className="text-5xl py-1">{item.emoji}</div>
            <div className="font-display text-2xl font-bold text-orange-600">{item.symbol}</div>
            <div className="text-sm font-bold text-slate-900">
              {isHi ? item.titleHi : item.titleEn}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              {isHi ? item.titleEn : item.titleHi}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
