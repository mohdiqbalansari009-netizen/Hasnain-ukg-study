import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Headphones,
  PenTool,
  RefreshCw,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import { getSubjectMeta, getTopicById } from '../data/curriculum';
import { getQuestionsForTopic } from '../data/questions';
import { AppRoute, ProgressState } from '../types';
import {
  getEncouragement,
  playCelebrationSound,
  playSuccessSound,
  playTapSound,
  playTryAgainSound,
  speakText,
} from '../utils/audio';
import { QuizEngine } from './QuizEngine';
import { TracingPad } from './TracingPad';

interface LearningModuleProps {
  topicId: string;
  progress: ProgressState;
  onNavigate: (route: AppRoute) => void;
  onCompleteTopic: (topicId: string, starsEarned: number) => void;
  onQuizFinish: (result: {
    title: string;
    subjectId: 'hindi' | 'english' | 'maths' | 'evs' | 'gk';
    topicId: string;
    score: number;
    total: number;
    starsEarned: number;
    topicResults: Array<{ topicId: string; isCorrect: boolean }>;
  }) => void;
}

type StepKey = 'learn' | 'pictures' | 'listen' | 'practice' | 'quiz' | 'revision';

export function LearningModule({
  topicId,
  progress,
  onNavigate,
  onCompleteTopic,
  onQuizFinish,
}: LearningModuleProps) {
  const isHi = progress.language === 'hi';
  const topic = getTopicById(topicId);
  const [step, setStep] = useState<StepKey>('learn');
  const [cardIndex, setCardIndex] = useState(0);
  const [show100Chart, setShow100Chart] = useState(false);

  // Listen & Identify ("सुनकर पहचानो") mini-game state
  const [listenTargetIdx, setListenTargetIdx] = useState(0);
  const [listenFeedback, setListenFeedback] = useState<string | null>(null);

  // Practice matching / tracing index
  const [traceIndex, setTraceIndex] = useState(0);
  const [practiceLeftSelected, setPracticeLeftSelected] = useState<string | null>(null);
  const [practiceMatched, setPracticeMatched] = useState<string[]>([]);
  const [revisionDone, setRevisionDone] = useState(false);

  const topicQuestions = useMemo(() => getQuestionsForTopic(topicId), [topicId]);

  if (!topic) {
    return (
      <div className="p-8 text-center">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="px-5 py-3 rounded-2xl bg-orange-500 text-white font-bold"
        >
          Back Home
        </button>
      </div>
    );
  }

  const subjectMeta = getSubjectMeta(topic.subjectId);
  const currentItem = topic.items[cardIndex] || topic.items[0];
  const traceableItems = topic.items.filter((it) => it.traceChar);
  const practiceItems = topic.items.slice(0, 4);

  const steps: Array<{ key: StepKey; labelEn: string; labelHi: string; icon: typeof BookOpen }> = [
    { key: 'learn', labelEn: '1. Learn', labelHi: '1. सीखें', icon: BookOpen },
    { key: 'pictures', labelEn: '2. Pictures', labelHi: '2. चित्र', icon: Eye },
    { key: 'listen', labelEn: '3. Listen', labelHi: '3. सुनें', icon: Headphones },
    { key: 'practice', labelEn: '4. Practice', labelHi: '4. अभ्यास', icon: PenTool },
    { key: 'quiz', labelEn: '5. Quiz', labelHi: '5. क्विज़', icon: Trophy },
    { key: 'revision', labelEn: '6. Revision', labelHi: '6. रिवीजन', icon: RefreshCw },
  ];

  const speakItem = (item = currentItem) => {
    const txt = isHi ? item.speechTextHi : item.speechTextEn;
    speakText(txt, progress.language, {
      enabled: progress.audioEnabled,
      slow: progress.slowAudio,
    });
  };

  const listenTarget = topic.items[listenTargetIdx % topic.items.length];
  const listenChoices = useMemo(() => {
    const target = topic.items[listenTargetIdx % topic.items.length];
    const others = topic.items.filter((it) => it.id !== target.id).slice(0, 3);
    const arr = [target, ...others];
    // Deterministic rotate by index
    const shift = listenTargetIdx % arr.length;
    return [...arr.slice(shift), ...arr.slice(0, shift)];
  }, [topic.items, listenTargetIdx]);

  const handleListenChoice = (chosenId: string) => {
    if (chosenId === listenTarget.id) {
      const msg = getEncouragement(true, progress.language);
      setListenFeedback(msg);
      playSuccessSound(progress.audioEnabled);
      speakText(msg, progress.language, { enabled: progress.audioEnabled, slow: progress.slowAudio });
      setTimeout(() => {
        setListenFeedback(null);
        setListenTargetIdx((i) => (i + 1) % topic.items.length);
      }, 950);
    } else {
      const msg = getEncouragement(false, progress.language);
      setListenFeedback(msg);
      playTryAgainSound(progress.audioEnabled);
      speakText(msg, progress.language, { enabled: progress.audioEnabled, slow: progress.slowAudio });
    }
  };

  const handleFinishRevision = () => {
    setRevisionDone(true);
    playCelebrationSound(progress.audioEnabled);
    const cheer = isHi
      ? 'शाबाश! आपने यह पूरा पाठ सीख लिया और 5 स्टार जीते!'
      : 'Super Star! You completed this lesson and earned 5 stars!';
    speakText(cheer, progress.language, { enabled: progress.audioEnabled, slow: progress.slowAudio });
    onCompleteTopic(topic.id, 5);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            playTapSound(progress.audioEnabled);
            onNavigate({ view: 'subject', subjectId: topic.subjectId });
          }}
          className="kid-btn min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isHi ? subjectMeta.title.hi : subjectMeta.title.en}</span>
        </button>

        <h1 className={`font-display text-xl sm:text-2xl font-bold ${subjectMeta.textAccent}`}>
          {isHi ? topic.title.hi : topic.title.en}
        </h1>
      </div>

      {/* 6-STEP LEARNING METHOD TABS */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {steps.map((s) => {
          const Icon = s.icon;
          const active = step === s.key;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => {
                playTapSound(progress.audioEnabled);
                setStep(s.key);
              }}
              className={`min-h-[46px] px-4 py-2 rounded-2xl font-display font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-orange-500 text-white border-b-3 border-orange-700'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-amber-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{isHi ? s.labelHi : s.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* ============================================================
          STEP 1: LEARN (Big Interactive Flashcards + 1-100 Chart)
      ============================================================ */}
      {step === 'learn' && (
        <div className="space-y-5">
          {topic.id === 'maths-numbers' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  playTapSound(progress.audioEnabled);
                  setShow100Chart((v) => !v);
                }}
                className="kid-btn min-h-[44px] px-4 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-sm cursor-pointer"
              >
                {show100Chart
                  ? isHi
                    ? 'फ्लैशकार्ड देखें'
                    : 'Back to Flashcards'
                  : isHi
                    ? '1 से 100 चार्ट खोलें 🔢'
                    : 'Open 1–100 Interactive Chart 🔢'}
              </button>
            </div>
          )}

          {show100Chart && topic.id === 'maths-numbers' ? (
            <div className="rounded-3xl bg-white border-2 border-emerald-200 p-4 sm:p-6 space-y-4">
              <p className="text-center font-bold text-emerald-800">
                {isHi
                  ? 'किसी भी नंबर पर टैप करें और आवाज़ सुनें (1 से 100)'
                  : 'Tap any number from 1 to 100 to hear its name!'}
              </p>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {Array.from({ length: 100 }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      playTapSound(progress.audioEnabled);
                      speakText(String(num), progress.language, {
                        enabled: progress.audioEnabled,
                        slow: progress.slowAudio,
                      });
                    }}
                    className="kid-btn min-h-[44px] rounded-xl bg-emerald-50 hover:bg-emerald-500 hover:text-white border border-emerald-200 font-display text-lg font-bold text-emerald-900 tabular-nums cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto rounded-3xl bg-white border-2 border-amber-200 shadow-sm p-6 sm:p-10 text-center space-y-6">
              <div className="flex items-center justify-between text-sm font-bold text-slate-500">
                <span>
                  {isHi ? 'कार्ड' : 'Card'} {cardIndex + 1} / {topic.items.length}
                </span>
                <button
                  type="button"
                  onClick={() => speakItem(currentItem)}
                  className="kid-btn min-h-[44px] px-4 py-2 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-800 font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>{isHi ? 'बोलकर सुनें' : 'Listen'}</span>
                </button>
              </div>

              {/* Big Visual Centerpiece */}
              <button
                type="button"
                onClick={() => speakItem(currentItem)}
                className="w-full py-6 rounded-3xl bg-[#FAF8F2] border border-amber-100 hover:bg-amber-50/70 transition-colors cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-center gap-6">
                  <span className="font-display text-6xl sm:text-8xl font-bold text-orange-600">
                    {currentItem.symbol}
                  </span>
                  <span className="text-6xl sm:text-8xl">{currentItem.emoji}</span>
                </div>

                {currentItem.countObjects && currentItem.countObjects <= 10 && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    {Array.from({ length: currentItem.countObjects }).map((_, idx) => (
                      <span key={idx} className="text-3xl">
                        {currentItem.emoji}
                      </span>
                    ))}
                  </div>
                )}
              </button>

              {/* Bilingual Title & Hindi Meaning */}
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  {isHi ? currentItem.titleHi : currentItem.titleEn}
                </h2>
                <p className="text-lg font-bold text-amber-700">
                  {isHi ? currentItem.titleEn : currentItem.titleHi}
                </p>
                {(currentItem.subtitleEn || currentItem.subtitleHi) && (
                  <p className="text-sm font-semibold text-slate-500 pt-1">
                    {isHi ? currentItem.subtitleHi : currentItem.subtitleEn}
                  </p>
                )}
              </div>

              {/* Prev / Next Controls */}
              <div className="flex items-center justify-between gap-4 pt-2">
                <button
                  type="button"
                  disabled={cardIndex === 0}
                  onClick={() => {
                    playTapSound(progress.audioEnabled);
                    const nextIdx = Math.max(0, cardIndex - 1);
                    setCardIndex(nextIdx);
                    speakItem(topic.items[nextIdx]);
                  }}
                  className="kid-btn min-h-[52px] px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-display font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>{isHi ? 'पीछे' : 'Prev'}</span>
                </button>

                {cardIndex + 1 < topic.items.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound(progress.audioEnabled);
                      const nextIdx = cardIndex + 1;
                      setCardIndex(nextIdx);
                      speakItem(topic.items[nextIdx]);
                    }}
                    className="kid-btn min-h-[52px] px-6 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold border-b-4 border-orange-700 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>{isHi ? 'अगला' : 'Next'}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound(progress.audioEnabled);
                      setStep('pictures');
                    }}
                    className="kid-btn min-h-[52px] px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold border-b-4 border-emerald-700 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>{isHi ? 'चित्र देखें' : 'See Pictures'}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          STEP 2: SEE PICTURES (Visual Picture Book Grid)
      ============================================================ */}
      {step === 'pictures' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-slate-600">
              {isHi
                ? 'किसी भी चित्र को दबाएँ और उसका नाम सुनें!'
                : 'Tap any picture card to hear its pronunciation!'}
            </p>
            <button
              type="button"
              onClick={() => {
                playTapSound(progress.audioEnabled);
                setStep('listen');
              }}
              className="kid-btn min-h-[44px] px-5 py-2 rounded-2xl bg-emerald-500 text-white font-display font-bold border-b-3 border-emerald-700 inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{isHi ? 'आगे: सुनकर पहचानो' : 'Next: Listen & Find'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {topic.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playTapSound(progress.audioEnabled);
                  speakItem(item);
                }}
                className="kid-btn rounded-3xl bg-white border-2 border-slate-200 hover:border-amber-300 border-b-4 p-5 text-center space-y-2 cursor-pointer"
              >
                <div className="text-5xl">{item.emoji}</div>
                <div className="font-display text-2xl font-bold text-orange-600">{item.symbol}</div>
                <div className="font-bold text-sm text-slate-900">
                  {isHi ? item.titleHi : item.titleEn}
                </div>
                <div className="text-xs font-semibold text-slate-500">
                  {isHi ? item.titleEn : item.titleHi}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================
          STEP 3: LISTEN ("सुनकर पहचानो" Audio Recognition Game)
      ============================================================ */}
      {step === 'listen' && (
        <div className="max-w-2xl mx-auto rounded-3xl bg-white border-2 border-sky-200 p-6 sm:p-8 text-center space-y-6">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {isHi ? 'सुनकर पहचानो 🎧' : 'Listen & Find 🎧'}
            </h2>
            <p className="text-slate-600 font-semibold">
              {isHi
                ? 'नीले बटन को दबाकर आवाज़ सुनें, फिर सही चित्र चुनें!'
                : 'Tap the big speaker button, listen carefully, and tap the matching picture!'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => speakItem(listenTarget)}
            className="kid-btn mx-auto min-h-[68px] px-8 py-4 rounded-3xl bg-sky-500 hover:bg-sky-600 text-white font-display text-2xl font-bold border-b-4 border-sky-700 inline-flex items-center gap-3 cursor-pointer"
          >
            <Volume2 className="w-8 h-8" />
            <span>{isHi ? 'आवाज़ सुनें' : 'Play Sound'}</span>
          </button>

          <div className="grid grid-cols-2 gap-4 pt-2">
            {listenChoices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => handleListenChoice(choice.id)}
                className="kid-btn min-h-[116px] p-4 rounded-3xl bg-[#FAF8F2] hover:bg-amber-50 border-2 border-slate-200 hover:border-sky-400 border-b-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="text-5xl">{choice.emoji}</span>
                <span className="font-display text-xl font-bold text-slate-900">{choice.symbol}</span>
              </button>
            ))}
          </div>

          {listenFeedback && (
            <div className="font-display text-2xl font-bold text-emerald-700">{listenFeedback}</div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                playTapSound(progress.audioEnabled);
                setStep('practice');
              }}
              className="kid-btn min-h-[48px] px-5 py-2.5 rounded-2xl bg-emerald-500 text-white font-display font-bold border-b-4 border-emerald-700 inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{isHi ? 'आगे: अभ्यास करें' : 'Next: Practice'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ============================================================
          STEP 4: PRACTICE (Tracing Pad OR Interactive Match Board)
      ============================================================ */}
      {step === 'practice' && (
        <div className="max-w-2xl mx-auto rounded-3xl bg-white border-2 border-amber-200 p-6 sm:p-8 space-y-6">
          {traceableItems.length > 0 ? (
            <>
              <div className="text-center space-y-1">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  {isHi ? 'अंगुली से लिखने का अभ्यास ✏️' : 'Trace with Your Finger ✏️'}
                </h2>
                <p className="text-slate-600 font-semibold">
                  {isHi
                    ? 'अक्षर के ऊपर अंगुली या माउस चलाकर लिखना सीखें'
                    : 'Trace over the letter carefully using your finger or mouse'}
                </p>
              </div>

              {/* Character Picker Strip */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 justify-start sm:justify-center">
                {traceableItems.slice(0, 12).map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playTapSound(progress.audioEnabled);
                      setTraceIndex(idx);
                      speakItem(item);
                    }}
                    className={`min-w-[48px] min-h-[48px] px-3 rounded-xl font-display text-xl font-bold shrink-0 cursor-pointer ${
                      traceIndex === idx
                        ? 'bg-orange-500 text-white shadow-sm'
                        : 'bg-amber-50 text-amber-900 border border-amber-200'
                    }`}
                  >
                    {item.traceChar}
                  </button>
                ))}
              </div>

              <TracingPad
                guideChar={traceableItems[traceIndex]?.traceChar || traceableItems[0].traceChar || 'A'}
                language={progress.language}
                audioEnabled={progress.audioEnabled}
              />
            </>
          ) : (
            <>
              <div className="text-center space-y-1">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  {isHi ? 'सही जोड़ी मिलाओ 🧩' : 'Match the Pairs Practice 🧩'}
                </h2>
                <p className="text-slate-600 font-semibold">
                  {isHi
                    ? 'बाएँ शब्द को दाएँ चित्र से मिलाएँ!'
                    : 'Tap a card on the left and match it with its picture on the right!'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  {practiceItems.map((it) => {
                    const done = practiceMatched.includes(it.id);
                    const sel = practiceLeftSelected === it.id;
                    return (
                      <button
                        key={it.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          playTapSound(progress.audioEnabled);
                          setPracticeLeftSelected(it.id);
                        }}
                        className={`kid-btn w-full min-h-[64px] px-4 py-3 rounded-2xl border-2 border-b-4 font-display text-lg font-bold cursor-pointer ${
                          done
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                            : sel
                              ? 'bg-sky-100 border-sky-500 text-sky-900'
                              : 'bg-white border-slate-200 text-slate-900'
                        }`}
                      >
                        {it.symbol} {done && '✓'}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-3">
                  {[...practiceItems].reverse().map((it) => {
                    const done = practiceMatched.includes(it.id);
                    return (
                      <button
                        key={it.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          if (!practiceLeftSelected) return;
                          if (practiceLeftSelected === it.id) {
                            playSuccessSound(progress.audioEnabled);
                            setPracticeMatched((prev) => [...prev, it.id]);
                            setPracticeLeftSelected(null);
                          } else {
                            playTryAgainSound(progress.audioEnabled);
                            setPracticeLeftSelected(null);
                          }
                        }}
                        className={`kid-btn w-full min-h-[64px] px-4 py-3 rounded-2xl border-2 border-b-4 text-3xl cursor-pointer ${
                          done
                            ? 'bg-emerald-50 border-emerald-400'
                            : 'bg-[#FAF8F2] border-slate-200 hover:border-sky-400'
                        }`}
                      >
                        {it.emoji}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                playTapSound(progress.audioEnabled);
                setStep('quiz');
              }}
              className="kid-btn min-h-[48px] px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold border-b-4 border-emerald-700 inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{isHi ? 'आगे: क्विज़ खेलें' : 'Next: Play Quiz'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ============================================================
          STEP 5: QUIZ
      ============================================================ */}
      {step === 'quiz' && (
        <QuizEngine
          embedded
          title={isHi ? topic.title.hi : topic.title.en}
          questions={topicQuestions}
          language={progress.language}
          audioEnabled={progress.audioEnabled}
          slowAudio={progress.slowAudio}
          onComplete={(res) => {
            onQuizFinish({
              title: isHi ? topic.title.hi : topic.title.en,
              subjectId: topic.subjectId,
              topicId: topic.id,
              ...res,
            });
          }}
          onExit={() => setStep('revision')}
        />
      )}

      {/* ============================================================
          STEP 6: REVISION & LESSON COMPLETION
      ============================================================ */}
      {step === 'revision' && (
        <div className="max-w-3xl mx-auto rounded-3xl bg-white border-2 border-emerald-200 p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {isHi ? 'झटपट रिवीजन ⭐' : 'Quick Revision Recap ⭐'}
            </h2>
            <p className="text-slate-600 font-semibold">
              {isHi
                ? 'बोलकर दोहराएँ और अपने 5 स्टार प्राप्त करें!'
                : 'Tap each card to say it aloud one last time and collect your stars!'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {topic.items.slice(0, 8).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => speakItem(item)}
                className="kid-btn text-left p-4 rounded-2xl bg-[#FAF8F2] hover:bg-amber-50 border border-slate-200 flex items-center gap-4 cursor-pointer"
              >
                <span className="text-4xl shrink-0">{item.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-lg font-bold text-slate-900 truncate">
                    {item.symbol} — {isHi ? item.titleHi : item.titleEn}
                  </div>
                  <div className="text-xs font-semibold text-slate-500 truncate">
                    {isHi ? item.titleEn : item.titleHi}
                  </div>
                </div>
                <Volume2 className="w-5 h-5 text-sky-600 shrink-0" />
              </button>
            ))}
          </div>

          <div className="pt-4 text-center space-y-4">
            {revisionDone || progress.completedTopics.includes(topic.id) ? (
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-emerald-700 font-display text-2xl font-bold">
                  <CheckCircle2 className="w-7 h-7" />
                  <span>{isHi ? 'पाठ पूरा हुआ! शाबाश! ⭐' : 'Lesson Completed! Super Star! ⭐'}</span>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'subject', subjectId: topic.subjectId })}
                    className="kid-btn min-h-[52px] px-7 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display text-lg font-bold border-b-4 border-orange-700 cursor-pointer"
                  >
                    {isHi ? 'अगला पाठ चुनें' : 'Choose Next Lesson'}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleFinishRevision}
                className="kid-btn min-h-[56px] px-8 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display text-xl font-bold border-b-4 border-emerald-700 inline-flex items-center gap-2.5 cursor-pointer"
              >
                <Star className="w-6 h-6 fill-amber-300 text-amber-300" />
                <span>{isHi ? 'पाठ पूरा करें (+5 स्टार)' : 'Complete Lesson (+5 Stars)'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
