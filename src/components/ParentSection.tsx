import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lightbulb,
  Lock,
  Settings,
  ShieldCheck,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import { SUBJECTS, TOPICS, getTopicById, getTopicsBySubject } from '../data/curriculum';
import { AcademicSubjectId, AppRoute, Language, ProgressState } from '../types';
import { playTapSound } from '../utils/audio';
import { getLast7DaysLogs, getSubjectCompletionPercent } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface ParentSectionProps {
  progress: ProgressState;
  onNavigate: (route: AppRoute) => void;
  onUpdateSettings: (updates: Partial<ProgressState>) => void;
  onResetProgress: () => void;
}

export function ParentSection({
  progress,
  onNavigate,
  onUpdateSettings,
  onResetProgress,
}: ParentSectionProps) {
  const isHi = progress.language === 'hi';
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Settings form state
  const [childNameDraft, setChildNameDraft] = useState(progress.childName);
  const [newPinDraft, setNewPinDraft] = useState(progress.parentPin);
  const [savedMsg, setSavedMsg] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handlePinDigit = (digit: string) => {
    playTapSound(progress.audioEnabled);
    setPinError(false);
    const next = (pinInput + digit).slice(0, 4);
    setPinInput(next);
    if (next.length === 4) {
      if (next === progress.parentPin) {
        setUnlocked(true);
      } else {
        setPinError(true);
        setTimeout(() => setPinInput(''), 450);
      }
    }
  };

  // Analytics calculations
  const totalMinutes = useMemo(() => {
    return Object.values(progress.dailyLogs).reduce((acc, log) => acc + (log.minutes || 0), 0);
  }, [progress.dailyLogs]);

  const avgQuizScore = useMemo(() => {
    if (progress.quizHistory.length === 0) return null;
    const sum = progress.quizHistory.reduce(
      (acc, q) => acc + (q.total > 0 ? (q.score / q.total) * 100 : 0),
      0
    );
    return Math.round(sum / progress.quizHistory.length);
  }, [progress.quizHistory]);

  const { strongTopics, weakTopics, recommendedTopic } = useMemo(() => {
    const strong: Array<{ id: string; title: string; pct: number }> = [];
    const weak: Array<{ id: string; title: string; pct: number }> = [];

    for (const [topicId, stat] of Object.entries(progress.topicAccuracy)) {
      if (stat.total === 0) continue;
      const pct = Math.round((stat.correct / stat.total) * 100);
      const t = getTopicById(topicId);
      if (!t) continue;
      const title = isHi ? t.title.hi : t.title.en;
      if (pct >= 75) strong.push({ id: topicId, title, pct });
      else weak.push({ id: topicId, title, pct });
    }

    // Dynamic recommendation for parents (defaults to Hindi Matra – आ की मात्रा if not yet mastered!)
    let recText = isHi
      ? 'आज का अभ्यास: हिंदी मात्राएँ – आ की मात्रा (ा)'
      : 'Today practice: Hindi Matra – आ की मात्रा';

    if (weak.length > 0) {
      recText = isHi
        ? `आज का अभ्यास: ${weak[0].title} (${weak[0].pct}% स्कोर — थोड़ा और दोहराएँ)`
        : `Today practice: ${weak[0].title} (${weak[0].pct}% score — gentle revision helps!)`;
    } else if (progress.completedTopics.includes('hindi-matra')) {
      const nextUnfinished = TOPICS.find((t) => !progress.completedTopics.includes(t.id));
      if (nextUnfinished) {
        recText = isHi
          ? `आज का अभ्यास: ${nextUnfinished.title.hi}`
          : `Today practice: ${nextUnfinished.title.en}`;
      }
    }

    return { strongTopics: strong, weakTopics: weak, recommendedTopic: recText };
  }, [progress.topicAccuracy, progress.completedTopics, isHi]);

  const weeklyLogs = useMemo(() => getLast7DaysLogs(progress), [progress]);
  const maxWeeklyMins = Math.max(15, ...weeklyLogs.map((d) => d.minutes));
  const academicSubjects = SUBJECTS.filter((s) => s.id !== 'drawing');

  // LOCKED PIN SCREEN
  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto space-y-6 pb-8 pt-2">
        <button
          type="button"
          onClick={() => {
            playTapSound(progress.audioEnabled);
            onNavigate({ view: 'home' });
          }}
          className="kid-btn min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isHi ? 'होम' : 'Back to Child View'}</span>
        </button>

        <div className="rounded-3xl bg-white border-2 border-slate-200 shadow-sm p-6 sm:p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8 text-slate-700" />
          </div>

          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {isHi ? 'माता-पिता अनुभाग (PIN)' : 'Parent Section (PIN Lock)'}
            </h1>
            <p className="text-sm font-semibold text-slate-500">
              {isHi
                ? 'आगे बढ़ने के लिए 4 अंकों का PIN दर्ज करें (डिफ़ॉल्ट: 1234)'
                : 'Enter 4-digit Parent PIN to view reports & settings (Default: 1234)'}
            </p>
          </div>

          {/* PIN Dots */}
          <div className="flex items-center justify-center gap-4 py-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center font-display text-2xl font-bold ${
                  pinError
                    ? 'border-rose-400 bg-rose-50 text-rose-700'
                    : idx < pinInput.length
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-300'
                }`}
              >
                {idx < pinInput.length ? '●' : ''}
              </div>
            ))}
          </div>

          {pinError && (
            <p className="text-sm font-bold text-rose-600">
              {isHi ? 'गलत PIN — कृपया फिर से प्रयास करें' : 'Incorrect PIN — please try again'}
            </p>
          )}

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handlePinDigit(d)}
                className="kid-btn h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 font-display text-2xl font-bold text-slate-900 cursor-pointer"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPinInput('')}
              className="kid-btn h-14 rounded-2xl bg-amber-50 hover:bg-amber-100 text-sm font-bold text-amber-800 cursor-pointer"
            >
              {isHi ? 'साफ़' : 'Clear'}
            </button>
            <button
              type="button"
              onClick={() => handlePinDigit('0')}
              className="kid-btn h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 font-display text-2xl font-bold text-slate-900 cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPinInput((p) => p.slice(0, -1))}
              className="kid-btn h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 text-sm font-bold text-slate-700 cursor-pointer"
            >
              ⌫
            </button>
          </div>
        </div>
      </div>
    );
  }

  // UNLOCKED PARENT DASHBOARD
  return (
    <div className="space-y-6 pb-10">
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
          <span>{isHi ? 'बच्चे के होम पर जाएँ' : 'Back to Child View'}</span>
        </button>

        <div className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700">
          <ShieldCheck className="w-5 h-5" />
          <span>{isHi ? 'माता-पिता डैशबोर्ड (सुरक्षित)' : 'Parent Dashboard (Unlocked)'}</span>
        </div>
      </div>

      {/* Personalized Recommendation Banner */}
      <section className="rounded-3xl bg-amber-50 border-2 border-amber-300 p-5 sm:p-6 flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-900 flex items-center justify-center shrink-0">
          <Lightbulb className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <div className="text-xs font-bold text-amber-800">
            {isHi ? 'सुझाया गया अगला अभ्यास' : 'Recommended Practice'}
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            {recommendedTopic}
          </h2>
          <p className="text-sm font-semibold text-slate-600">
            {isHi
              ? 'रोज़ाना 10–15 मिनट का नियमित अभ्यास UKG के बच्चों के लिए सबसे उत्तम है।'
              : '10–15 minutes of gentle daily practice works best for UKG learners.'}
          </p>
        </div>
      </section>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-1">
          <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-sky-600" />
            <span>{isHi ? 'कुल पढ़ाई समय' : 'Total Study Time'}</span>
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {totalMinutes} {isHi ? 'मिनट' : 'mins'}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-1">
          <div className="text-xs font-bold text-slate-500">
            {isHi ? 'पूरे किए गए पाठ' : 'Lessons Completed'}
          </div>
          <div className="font-display text-3xl font-bold text-emerald-700 tabular-nums">
            {progress.completedTopics.length} / {TOPICS.length}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-1">
          <div className="text-xs font-bold text-slate-500">
            {isHi ? 'औसत क्विज़ स्कोर' : 'Avg Quiz Score'}
          </div>
          <div className="font-display text-3xl font-bold text-indigo-700 tabular-nums">
            {avgQuizScore !== null ? `${avgQuizScore}%` : '—'}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-1">
          <div className="text-xs font-bold text-slate-500">
            {isHi ? 'कुल स्टार' : 'Total Stars'}
          </div>
          <div className="font-display text-3xl font-bold text-amber-600 tabular-nums">
            {progress.stars} ⭐
          </div>
        </div>
      </div>

      {/* Weekly Progress Chart + Subject Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <span>{isHi ? 'साप्ताहिक प्रगति (7 दिन)' : 'Weekly Study Activity (7 Days)'}</span>
            </h3>
            <span className="text-xs font-bold text-slate-500">{isHi ? 'मिनट / दिन' : 'Mins / day'}</span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 pt-4">
            {weeklyLogs.map((day) => {
              const barPct = Math.max(8, Math.round((day.minutes / maxWeeklyMins) * 100));
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-bold text-slate-600 tabular-nums">
                    {day.minutes > 0 ? `${day.minutes}m` : ''}
                  </span>
                  <div className="w-full max-w-[36px] bg-slate-100 rounded-t-xl h-28 flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-t-xl bg-emerald-500 transition-all duration-300"
                      style={{ height: `${barPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500">{day.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
          <h3 className="font-display text-xl font-bold text-slate-900">
            {isHi ? 'विषयवार प्रगति' : 'Subjects Studied'}
          </h3>
          <div className="space-y-3">
            {academicSubjects.map((sub) => {
              const topics = getTopicsBySubject(sub.id as AcademicSubjectId);
              const pct = getSubjectCompletionPercent(
                progress,
                sub.id as AcademicSubjectId,
                topics.map((t) => t.id)
              );
              return (
                <div key={sub.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>{isHi ? sub.title.hi : sub.title.en}</span>
                    <span className="tabular-nums">{pct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${sub.colorClass}`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Strong Topics & Weak Topics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
          <h3 className="font-display text-xl font-bold text-emerald-800">
            {isHi ? 'मज़बूत विषय (Strong Topics)' : 'Strong Topics'}
          </h3>
          {strongTopics.length === 0 ? (
            <p className="text-sm text-slate-500 font-semibold">
              {isHi
                ? 'क्विज़ खेलने के बाद मज़बूत विषय यहाँ दिखाई देंगे।'
                : 'Complete a quiz to see your child’s strongest topics here.'}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {strongTopics.map((item) => (
                <li key={item.id} className="py-2.5 flex items-center justify-between text-sm font-bold">
                  <span className="text-slate-800">{item.title}</span>
                  <span className="text-emerald-700 tabular-nums">{item.pct}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
          <h3 className="font-display text-xl font-bold text-amber-800">
            {isHi ? 'अभ्यास की ज़रूरत (Weak Topics)' : 'Topics Needing Practice'}
          </h3>
          {weakTopics.length === 0 ? (
            <p className="text-sm text-slate-500 font-semibold">
              {isHi
                ? 'अभी कोई कमज़ोर विषय नहीं मिला! रोज़ अभ्यास जारी रखें।'
                : 'No weak topics detected yet — keep up the daily practice!'}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {weakTopics.map((item) => (
                <li key={item.id} className="py-2.5 flex items-center justify-between text-sm font-bold">
                  <span className="text-slate-800">{item.title}</span>
                  <span className="text-amber-700 tabular-nums">{item.pct}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recent Quiz Scores & Completed Lessons */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-slate-900">
          {isHi ? 'हाल के क्विज़ स्कोर' : 'Recent Quiz Scores'}
        </h3>
        {progress.quizHistory.length === 0 ? (
          <p className="text-sm text-slate-500 font-semibold">
            {isHi ? 'अभी तक कोई क्विज़ नहीं खेला गया है।' : 'No quizzes completed yet.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                  <th className="py-2 pr-4">{isHi ? 'क्विज़' : 'Quiz'}</th>
                  <th className="py-2 pr-4">{isHi ? 'तारीख' : 'Date'}</th>
                  <th className="py-2 pr-4">{isHi ? 'स्कोर' : 'Score'}</th>
                  <th className="py-2">{isHi ? 'स्टार' : 'Stars'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold">
                {progress.quizHistory.slice(0, 8).map((q) => (
                  <tr key={q.id}>
                    <td className="py-2.5 pr-4 text-slate-900">{q.title}</td>
                    <td className="py-2.5 pr-4 text-slate-500 tabular-nums">{q.date}</td>
                    <td className="py-2.5 pr-4 text-emerald-700 tabular-nums">
                      {q.score}/{q.total}
                    </td>
                    <td className="py-2.5 text-amber-600 tabular-nums">+{q.starsEarned} ⭐</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Parent Settings Card */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-5">
        <h3 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
          <Settings className="w-5 h-5 text-slate-600" />
          <span>{isHi ? 'ऐप सेटिंग्स (भाषा, नाम, ऑडियो और PIN)' : 'App Settings (Language, Name, Audio & PIN)'}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Child Name */}
          <div className="space-y-1.5">
            <label htmlFor="child-name-input" className="block text-sm font-bold text-slate-700">
              {isHi ? 'बच्चे का नाम' : 'Child’s Name'}
            </label>
            <input
              id="child-name-input"
              type="text"
              value={childNameDraft}
              onChange={(e) => setChildNameDraft(e.target.value)}
              maxLength={24}
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          {/* Language Switch */}
          <div className="space-y-1.5">
            <div className="text-sm font-bold text-slate-700">
              {isHi ? 'ऐप की भाषा (Language)' : 'App Language'}
            </div>
            <div className="flex gap-2">
              {(['en', 'hi'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdateSettings({ language: lang })}
                  className={`flex-1 min-h-[46px] rounded-xl font-bold text-sm cursor-pointer ${
                    progress.language === lang
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {lang === 'hi' ? 'हिंदी' : 'English'}
                </button>
              ))}
            </div>
          </div>

          {/* Audio Controls */}
          <div className="space-y-2">
            <div className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4" />
              <span>{isHi ? 'आवाज़ और स्पीड' : 'Audio & Speech Speed'}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ audioEnabled: !progress.audioEnabled })}
                className={`flex-1 min-h-[44px] rounded-xl font-bold text-sm cursor-pointer ${
                  progress.audioEnabled
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {progress.audioEnabled
                  ? isHi
                    ? 'आवाज़ चालू ✓'
                    : 'Sound On ✓'
                  : isHi
                    ? 'आवाज़ बंद'
                    : 'Sound Off'}
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ slowAudio: !progress.slowAudio })}
                className={`flex-1 min-h-[44px] rounded-xl font-bold text-sm cursor-pointer ${
                  progress.slowAudio
                    ? 'bg-sky-100 text-sky-900 border border-sky-300'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {progress.slowAudio
                  ? isHi
                    ? 'धीमी आवाज़ ✓'
                    : 'Slow Voice ✓'
                  : isHi
                    ? 'सामान्य स्पीड'
                    : 'Normal Speed'}
              </button>
            </div>
          </div>

          {/* Update Parent PIN */}
          <div className="space-y-1.5">
            <label htmlFor="pin-input" className="block text-sm font-bold text-slate-700">
              {isHi ? 'माता-पिता PIN (4 अंक)' : 'Parent PIN (4 digits)'}
            </label>
            <input
              id="pin-input"
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={newPinDraft}
              onChange={(e) => setNewPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 font-bold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const cleanName = childNameDraft.trim() || 'Aarav';
                const cleanPin = newPinDraft.length === 4 ? newPinDraft : progress.parentPin;
                onUpdateSettings({ childName: cleanName, parentPin: cleanPin });
                setSavedMsg(true);
                setTimeout(() => setSavedMsg(false), 2200);
              }}
              className="kid-btn min-h-[46px] px-6 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer"
            >
              {isHi ? 'सेटिंग्स सेव करें' : 'Save Settings'}
            </button>
            <PWAInstallButton
              language={progress.language}
              audioEnabled={progress.audioEnabled}
              variant="settings"
            />
            {savedMsg && (
              <span className="text-sm font-bold text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {isHi ? 'सेव हो गया' : 'Saved'}
              </span>
            )}
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              {isHi ? 'प्रगति रीसेट करें' : 'Reset Progress'}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-rose-700">
                {isHi ? 'क्या आप सचमुच रीसेट करना चाहते हैं?' : 'Reset all stars & progress?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                {isHi ? 'हाँ, रीसेट करें' : 'Yes, Reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
