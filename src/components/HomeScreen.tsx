import { Award, BookOpen, CalendarCheck, GraduationCap, Lock, RefreshCw, Star, Volume2 } from 'lucide-react';
import { HERO_MASCOT_IMAGE, SUBJECTS, getTopicsBySubject } from '../data/curriculum';
import { AcademicSubjectId, AppRoute, ProgressState } from '../types';
import { playTapSound, speakText } from '../utils/audio';
import { getSubjectCompletionPercent, getTodayKey } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeScreenProps {
  progress: ProgressState;
  onNavigate: (route: AppRoute) => void;
}

export function HomeScreen({ progress, onNavigate }: HomeScreenProps) {
  const isHi = progress.language === 'hi';
  const todayLog = progress.dailyLogs[getTodayKey()];
  const todayQuestions = todayLog?.questionsAnswered || 0;
  const dailyGoal = 13;
  const todayPercent = Math.min(
    100,
    Math.round(((todayQuestions + (todayLog?.dailyPracticeDone ? 5 : 0)) / dailyGoal) * 100)
  );

  const greetAudio = () => {
    const msg = isHi
      ? `नमस्ते ${progress.childName}! आज हम मज़े से पढ़ाई करेंगे। कोई भी विषय चुनो!`
      : `Hello ${progress.childName}! Welcome to My UKG Study. Pick a colorful subject to start learning!`;
    speakText(msg, progress.language, {
      enabled: progress.audioEnabled,
      slow: progress.slowAudio,
    });
  };

  return (
    <div className="space-y-8 pb-6">
      {/* HERO WELCOME CARD */}
      <section className="rounded-3xl bg-white border border-amber-200/80 shadow-sm p-5 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-bold text-amber-700">
              <span>{isHi ? 'उत्तर प्रदेश बोर्ड · कक्षा UKG' : 'UP Board · Class UKG'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {progress.stars} {isHi ? 'स्टार ⭐' : 'Stars ⭐'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {progress.streakDays} {isHi ? 'दिन स्ट्रीक 🔥' : 'Day Streak 🔥'}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 leading-tight">
              {isHi
                ? `नमस्ते ${progress.childName}! चलो सीखें`
                : `Hello, ${progress.childName}! Let’s Learn`}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl">
              {isHi
                ? 'मेरी UKG पढ़ाई में आपका स्वागत है। खेल-खेल में हिंदी, अंग्रेज़ी, गणित, पर्यावरण और सामान्य ज्ञान सीखें!'
                : 'Welcome to My UKG Study — your friendly UP Board teacher and colorful practice book.'}
            </p>

            {/* Today's Learning Progress */}
            <div className="pt-1 max-w-xl">
              <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-2">
                <span>{isHi ? 'आज की पढ़ाई' : 'Today’s Learning Progress'}</span>
                <span className="tabular-nums text-emerald-700">{todayPercent}%</span>
              </div>
              <div className="h-4 w-full rounded-full bg-amber-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500"
                  style={{ width: `${Math.max(8, todayPercent)}%` }}
                />
              </div>
            </div>

            {/* Single Primary CTA + Friendly Listen Button */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  playTapSound(progress.audioEnabled);
                  onNavigate({ view: 'daily-practice' });
                }}
                className="kid-btn min-h-[52px] px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display text-lg font-bold border-b-4 border-emerald-700 inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
              >
                <CalendarCheck className="w-5 h-5" />
                <span>{isHi ? 'आज का अभ्यास शुरू करें' : 'Start Daily Practice'}</span>
              </button>

              <button
                type="button"
                onClick={greetAudio}
                className="kid-btn min-h-[52px] px-5 py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-display text-base font-bold border-b-4 border-amber-300 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-5 h-5" />
                <span>{isHi ? 'सुनें' : 'Listen'}</span>
              </button>

              <PWAInstallButton
                language={progress.language}
                audioEnabled={progress.audioEnabled}
                variant="hero"
              />
            </div>
          </div>

          {/* Mascot Illustration */}
          <div className="lg:col-span-4 flex justify-center">
            <button
              type="button"
              onClick={greetAudio}
              aria-label="Tap owl teacher to listen"
              className="group relative w-44 h-44 sm:w-52 sm:h-52 rounded-3xl overflow-hidden bg-amber-50 border-4 border-amber-200 shadow-sm cursor-pointer active:scale-95 transition-transform"
            >
              <img
                src={HERO_MASCOT_IMAGE}
                alt="Friendly UKG owl teacher mascot"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </button>
          </div>
        </div>
      </section>

      {/* SUBJECTS GRID — LARGE COLORFUL BUTTONS */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {isHi ? 'अपने विषय चुनें' : 'Choose a Subject'}
          </h2>
          <span className="text-sm font-bold text-slate-500">
            {isHi ? '6 मज़ेदार विषय' : '6 Fun Subjects'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SUBJECTS.map((sub) => {
            const isAcademic = sub.id !== 'drawing';
            const topics = isAcademic ? getTopicsBySubject(sub.id as AcademicSubjectId) : [];
            const pct = isAcademic
              ? getSubjectCompletionPercent(
                  progress,
                  sub.id as AcademicSubjectId,
                  topics.map((t) => t.id)
                )
              : progress.drawingsCount > 0
                ? 100
                : 0;

            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  playTapSound(progress.audioEnabled);
                  speakText(
                    isHi ? sub.title.hi : sub.title.en,
                    progress.language,
                    { enabled: progress.audioEnabled, slow: progress.slowAudio }
                  );
                  if (sub.id === 'drawing') {
                    onNavigate({ view: 'drawing' });
                  } else {
                    onNavigate({ view: 'subject', subjectId: sub.id });
                  }
                }}
                className={`kid-btn group text-left rounded-3xl bg-white border-2 ${sub.borderColor} border-b-4 overflow-hidden shadow-sm hover:shadow-md flex flex-col cursor-pointer`}
              >
                <div className={`relative w-full aspect-[16/10] overflow-hidden ${sub.bgSoft}`}>
                  <img
                    src={sub.bannerImage}
                    alt={sub.title.en}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 w-12 h-12 rounded-2xl bg-white/95 shadow-sm flex items-center justify-center font-display text-2xl font-bold text-slate-800">
                    {sub.iconEmoji}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className={`font-display text-2xl font-bold ${sub.textAccent}`}>
                      {isHi ? sub.title.hi : sub.title.en}
                    </h3>
                    <p className="text-sm font-semibold text-slate-600 mt-0.5">
                      {isHi ? sub.subtitle.hi : sub.subtitle.en}
                    </p>
                  </div>

                  {isAcademic ? (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-slate-500">
                        <span>
                          {topics.length} {isHi ? 'पाठ' : 'Topics'}
                        </span>
                        <span className="tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${sub.colorClass} transition-all duration-500`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs font-bold text-rose-600">
                      {isHi ? 'लिखो, चित्र बनाओ और रंग भरो →' : 'Trace letters & color pictures →'}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* QUICK ACTIVITIES: DAILY PRACTICE, REVISION, QUIZ, EXAM, PROGRESS, PARENT */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {isHi ? 'अभ्यास और खेल' : 'Practice, Quiz & Progress'}
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <button
            type="button"
            onClick={() => {
              playTapSound(progress.audioEnabled);
              onNavigate({ view: 'daily-practice' });
            }}
            className="kid-btn min-h-[120px] p-5 rounded-3xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 border-b-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <CalendarCheck className="w-9 h-9 text-emerald-600" />
            <div>
              <div className="font-display text-lg font-bold text-emerald-900">
                {isHi ? 'दैनिक अभ्यास' : 'Daily Practice'}
              </div>
              <div className="text-xs font-semibold text-emerald-700">
                {isHi ? '13 मिले-जुले सवाल' : '13 Mixed Questions'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playTapSound(progress.audioEnabled);
              onNavigate({ view: 'revision' });
            }}
            className="kid-btn min-h-[120px] p-5 rounded-3xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 border-b-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <RefreshCw className="w-9 h-9 text-amber-600" />
            <div>
              <div className="font-display text-lg font-bold text-amber-900">
                {isHi ? 'रिवीजन' : 'Revision'}
              </div>
              <div className="text-xs font-semibold text-amber-800">
                {isHi ? 'फ्लैशकार्ड दोहराएँ' : 'Quick Flashcards'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playTapSound(progress.audioEnabled);
              onNavigate({ view: 'quiz-hub' });
            }}
            className="kid-btn min-h-[120px] p-5 rounded-3xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 border-b-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <GraduationCap className="w-9 h-9 text-sky-600" />
            <div>
              <div className="font-display text-lg font-bold text-sky-900">
                {isHi ? 'क्विज़ व परीक्षा' : 'Quiz & Exam'}
              </div>
              <div className="text-xs font-semibold text-sky-700">
                {isHi ? 'स्कूल एग्जाम प्रैक्टिस' : 'UP School Exam Prep'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playTapSound(progress.audioEnabled);
              onNavigate({ view: 'progress' });
            }}
            className="kid-btn min-h-[120px] p-5 rounded-3xl bg-violet-50 hover:bg-violet-100 border-2 border-violet-200 border-b-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <Star className="w-9 h-9 text-amber-500 fill-amber-400" />
              <Award className="w-7 h-7 text-violet-600" />
            </div>
            <div>
              <div className="font-display text-lg font-bold text-violet-900">
                {isHi ? 'स्टार और बैज' : 'Stars & Badges'}
              </div>
              <div className="text-xs font-semibold text-violet-700 tabular-nums">
                {progress.stars} {isHi ? 'स्टार जीते' : 'Stars Earned'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playTapSound(progress.audioEnabled);
              onNavigate({ view: 'parent' });
            }}
            className="kid-btn col-span-2 lg:col-span-1 min-h-[120px] p-5 rounded-3xl bg-slate-100 hover:bg-slate-200/80 border-2 border-slate-300 border-b-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <Lock className="w-9 h-9 text-slate-700" />
            <div>
              <div className="font-display text-lg font-bold text-slate-900">
                {isHi ? 'माता-पिता अनुभाग' : 'Parent Section'}
              </div>
              <div className="text-xs font-semibold text-slate-600">
                {isHi ? 'PIN सुरक्षित रिपोर्ट' : 'PIN Protected Report'}
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Safe Offline Learning Footer */}
      <footer className="pt-2 text-center text-xs font-semibold text-slate-500 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1">
          <BookOpen className="w-3.5 h-3.5" />
          {isHi ? 'UP बोर्ड UKG पाठ्यक्रम' : 'UP Board UKG Curriculum'}
        </span>
        <span aria-hidden="true">·</span>
        <span>{isHi ? '100% सुरक्षित व विज्ञापन-मुक्त' : '100% Kid-Safe & Ad-Free'}</span>
        <span aria-hidden="true">·</span>
        <span>{isHi ? 'ऑफ़लाइन-अनुकूल' : 'Works Offline on Your Device'}</span>
      </footer>
    </div>
  );
}
