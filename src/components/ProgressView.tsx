import { ArrowLeft, Award, Flame, Star, Trophy } from 'lucide-react';
import { SUBJECTS, TOPICS, getTopicsBySubject } from '../data/curriculum';
import { AcademicSubjectId, AppRoute, ProgressState } from '../types';
import { playTapSound } from '../utils/audio';
import { BADGES, getSubjectCompletionPercent } from '../utils/storage';

interface ProgressViewProps {
  progress: ProgressState;
  onNavigate: (route: AppRoute) => void;
}

export function ProgressView({ progress, onNavigate }: ProgressViewProps) {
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

      {/* Top Hero Summary */}
      <section className="rounded-3xl bg-white border-2 border-amber-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <div className="text-sm font-bold text-amber-700">
            {progress.childName} · {isHi ? 'कक्षा UKG' : 'Class UKG'}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
            {isHi ? 'मेरे स्टार और प्रगति ⭐' : 'My Stars & Progress ⭐'}
          </h1>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1">
            <div className="flex items-center gap-2 text-amber-700 font-bold text-xs">
              <Star className="w-4 h-4 fill-amber-400" />
              <span>{isHi ? 'कुल स्टार' : 'Total Stars'}</span>
            </div>
            <div className="font-display text-3xl font-bold text-amber-900 tabular-nums">
              {progress.stars}
            </div>
          </div>

          <div className="rounded-2xl bg-orange-50 border border-orange-200 p-4 space-y-1">
            <div className="flex items-center gap-2 text-orange-700 font-bold text-xs">
              <Flame className="w-4 h-4" />
              <span>{isHi ? 'दैनिक स्ट्रीक' : 'Daily Streak'}</span>
            </div>
            <div className="font-display text-3xl font-bold text-orange-900 tabular-nums">
              {progress.streakDays} {isHi ? 'दिन' : 'Days'}
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-1">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs">
              <Award className="w-4 h-4" />
              <span>{isHi ? 'पाठ पूरे' : 'Topics Done'}</span>
            </div>
            <div className="font-display text-3xl font-bold text-emerald-900 tabular-nums">
              {progress.completedTopics.length}/{TOPICS.length}
            </div>
          </div>

          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-1">
            <div className="flex items-center gap-2 text-sky-700 font-bold text-xs">
              <Trophy className="w-4 h-4" />
              <span>{isHi ? 'क्विज़ खेले' : 'Quizzes Played'}</span>
            </div>
            <div className="font-display text-3xl font-bold text-sky-900 tabular-nums">
              {progress.quizHistory.length}
            </div>
          </div>
        </div>
      </section>

      {/* Subject Progress Bars */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-2xl font-bold text-slate-900">
          {isHi ? 'विषयों की प्रगति' : 'Subject Progress'}
        </h2>

        <div className="space-y-4">
          {academicSubjects.map((sub) => {
            const topics = getTopicsBySubject(sub.id as AcademicSubjectId);
            const pct = getSubjectCompletionPercent(
              progress,
              sub.id as AcademicSubjectId,
              topics.map((t) => t.id)
            );
            const doneCount = topics.filter((t) => progress.completedTopics.includes(t.id)).length;

            return (
              <div key={sub.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span className={sub.textAccent}>
                    {sub.iconEmoji} {isHi ? sub.title.hi : sub.title.en}
                  </span>
                  <span className="text-slate-600 tabular-nums">
                    {doneCount}/{topics.length} {isHi ? 'पाठ' : 'lessons'} · {pct}%
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${sub.colorClass} transition-all duration-500`}
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Safe Educational Reward Badges */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">
          {isHi ? 'मेरे रिवॉर्ड बैज 🏆' : 'My Reward Badges 🏆'}
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {BADGES.map((badge) => {
            const unlocked = badge.checkUnlocked(progress);
            return (
              <div
                key={badge.id}
                className={`rounded-3xl border-2 p-5 text-center space-y-2 ${
                  unlocked
                    ? 'bg-white border-amber-300 shadow-sm'
                    : 'bg-slate-50 border-slate-200 opacity-65'
                }`}
              >
                <div className={`text-5xl ${unlocked ? '' : 'grayscale'}`}>{badge.emoji}</div>
                <div className="font-display text-lg font-bold text-slate-900">
                  {isHi ? badge.title.hi : badge.title.en}
                </div>
                <p className="text-xs font-semibold text-slate-600">
                  {isHi ? badge.desc.hi : badge.desc.en}
                </p>
                <div
                  className={`text-xs font-bold pt-1 ${
                    unlocked ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {unlocked
                    ? isHi
                      ? 'अनलॉक हो गया ✓'
                      : 'Unlocked ✓'
                    : isHi
                      ? 'सीखते रहें!'
                      : 'Keep Learning!'}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
