import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Star, Trophy, Volume2 } from 'lucide-react';
import { Language, QuizQuestion } from '../types';
import {
  getEncouragement,
  playCelebrationSound,
  playSuccessSound,
  playTapSound,
  playTryAgainSound,
  speakText,
} from '../utils/audio';

interface QuizEngineProps {
  title: string;
  questions: QuizQuestion[];
  language: Language;
  audioEnabled: boolean;
  slowAudio: boolean;
  onComplete: (result: {
    score: number;
    total: number;
    starsEarned: number;
    topicResults: Array<{ topicId: string; isCorrect: boolean }>;
  }) => void;
  onExit?: () => void;
  embedded?: boolean;
}

function deterministicShuffle<T>(arr: T[], seed: string): T[] {
  const copy = [...arr];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 10000;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    hash = (hash * 17 + 13) % 10000;
    const j = hash % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizEngine({
  title,
  questions,
  language,
  audioEnabled,
  slowAudio,
  onComplete,
  onExit,
  embedded = false,
}: QuizEngineProps) {
  const isHi = language === 'hi';
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [topicResults, setTopicResults] = useState<Array<{ topicId: string; isCorrect: boolean }>>([]);
  const [answered, setAnswered] = useState(false);
  const [hadWrongTry, setHadWrongTry] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'good' | 'retry'; text: string } | null>(null);
  const [finished, setFinished] = useState(false);

  // Match-the-pairs state
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  // Order / Drag-Order state
  const [pickedOrder, setPickedOrder] = useState<string[]>([]);

  const question = questions[currentIndex];

  const shuffledRightPairs = useMemo(() => {
    if (!question?.matchPairs) return [];
    return deterministicShuffle(question.matchPairs, question.id + 'right');
  }, [question]);

  const shuffledOrderPool = useMemo(() => {
    if (!question?.orderItems) return [];
    const shuffled = deterministicShuffle(question.orderItems, question.id + 'order');
    // Ensure not already identical if possible
    if (shuffled.length > 1 && shuffled.every((v, idx) => v === question.orderItems![idx])) {
      return [...shuffled.slice(1), shuffled[0]];
    }
    return shuffled;
  }, [question]);

  const speakCurrentQuestion = () => {
    if (!question) return;
    const txt = isHi
      ? question.speechPrompt?.hi || question.prompt.hi
      : question.speechPrompt?.en || question.prompt.en;
    speakText(txt, language, { enabled: audioEnabled, slow: slowAudio });
  };

  useEffect(() => {
    setAnswered(false);
    setHadWrongTry(false);
    setSelectedOption(null);
    setFeedback(null);
    setSelectedLeftId(null);
    setMatchedIds([]);
    setPickedOrder([]);
  }, [currentIndex, questions]);

  const markQuestionSolved = () => {
    const firstTryCorrect = !hadWrongTry;
    const msg = getEncouragement(true, language);
    setFeedback({ type: 'good', text: msg });
    setAnswered(true);
    playSuccessSound(audioEnabled);
    speakText(msg, language, { enabled: audioEnabled, slow: slowAudio });

    if (firstTryCorrect) {
      setScore((s) => s + 1);
    }
    setTopicResults((prev) => [...prev, { topicId: question.topicId, isCorrect: firstTryCorrect }]);
  };

  const handleGentleRetry = () => {
    setHadWrongTry(true);
    const msg = getEncouragement(false, language);
    setFeedback({ type: 'retry', text: msg });
    playTryAgainSound(audioEnabled);
    speakText(msg, language, { enabled: audioEnabled, slow: slowAudio });
  };

  const handleOptionClick = (optId: string) => {
    if (answered) return;
    setSelectedOption(optId);
    if (optId === question.correctOptionId) {
      markQuestionSolved();
    } else {
      handleGentleRetry();
    }
  };

  const handleRightPairClick = (pairId: string) => {
    if (answered || !selectedLeftId || matchedIds.includes(pairId)) return;
    if (selectedLeftId === pairId) {
      const next = [...matchedIds, pairId];
      setMatchedIds(next);
      setSelectedLeftId(null);
      playTapSound(audioEnabled);
      if (question.matchPairs && next.length === question.matchPairs.length) {
        markQuestionSolved();
      }
    } else {
      setSelectedLeftId(null);
      handleGentleRetry();
    }
  };

  const handlePickOrderToken = (token: string) => {
    if (answered || pickedOrder.includes(token)) return;
    playTapSound(audioEnabled);
    const next = [...pickedOrder, token];
    setPickedOrder(next);

    if (question.orderItems && next.length === question.orderItems.length) {
      const isRight = next.every((val, idx) => val === question.orderItems![idx]);
      if (isRight) {
        markQuestionSolved();
      } else {
        handleGentleRetry();
        setTimeout(() => {
          setPickedOrder([]);
        }, 700);
      }
    }
  };

  const handleNext = () => {
    playTapSound(audioEnabled);
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      const total = questions.length;
      const pct = total > 0 ? score / total : 1;
      const starsEarned = Math.max(2, Math.round(pct * 5) + 1);
      setFinished(true);
      playCelebrationSound(audioEnabled);
      const cheer = isHi
        ? `शाबाश! आपने ${total} में से ${score} सही उत्तर दिए और ${starsEarned} स्टार जीते!`
        : `Hurray! You got ${score} out of ${total} right and earned ${starsEarned} stars!`;
      speakText(cheer, language, { enabled: audioEnabled, slow: slowAudio });
      onComplete({ score, total, starsEarned, topicResults });
    }
  };

  const handleRestart = () => {
    playTapSound(audioEnabled);
    setCurrentIndex(0);
    setScore(0);
    setTopicResults([]);
    setFinished(false);
  };

  if (questions.length === 0) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center">
        <p className="font-bold text-slate-600">
          {isHi ? 'इस विषय के लिए सवाल तैयार हो रहे हैं।' : 'Questions are being prepared.'}
        </p>
      </div>
    );
  }

  if (finished) {
    const total = questions.length;
    const starsEarned = Math.max(2, Math.round((score / total) * 5) + 1);
    const praise =
      score === total
        ? isHi
          ? 'वाह! आपने सारे सवाल पहले प्रयास में सही किए! 🌟'
          : 'Amazing! You got every question right! 🌟'
        : isHi
          ? 'शाबाश! बहुत बढ़िया कोशिश की! ऐसे ही रोज़ अभ्यास करें! 🎉'
          : 'Very Good! You did a great job practicing today! 🎉';

    return (
      <div className="rounded-3xl bg-white border-2 border-amber-200 shadow-sm p-6 sm:p-10 text-center space-y-6 max-w-2xl mx-auto">
        <div className="w-24 h-24 rounded-3xl bg-amber-100 mx-auto flex items-center justify-center animate-float-soft">
          <Trophy className="w-12 h-12 text-amber-500" />
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {isHi ? 'शाबाश! क्विज़ पूरा हुआ!' : 'Well Done! Quiz Complete!'}
          </h2>
          <p className="text-lg font-semibold text-slate-600">{praise}</p>
        </div>

        {/* Visual Stars */}
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: Math.min(5, starsEarned) }).map((_, i) => (
            <Star key={i} className="w-10 h-10 text-amber-400 fill-amber-400" />
          ))}
        </div>

        {/* Clean Unboxed Score Metrics */}
        <div className="grid grid-cols-3 gap-3 bg-amber-50/70 rounded-2xl p-4 border border-amber-100">
          <div>
            <div className="text-xs font-bold text-slate-500">{isHi ? 'सही उत्तर' : 'Correct'}</div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums">
              {score}/{total}
            </div>
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500">{isHi ? 'स्कोर' : 'Score'}</div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-sky-700 tabular-nums">
              {Math.round((score / total) * 100)}%
            </div>
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500">{isHi ? 'स्टार मिले' : 'Stars Earned'}</div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-amber-600 tabular-nums">
              +{starsEarned} ⭐
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleRestart}
            className="kid-btn min-h-[52px] px-6 py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-display font-bold border-b-4 border-amber-300 inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>{isHi ? 'फिर से खेलें' : 'Play Again'}</span>
          </button>

          {onExit && (
            <button
              type="button"
              onClick={() => {
                playTapSound(audioEnabled);
                onExit();
              }}
              className="kid-btn min-h-[52px] px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold border-b-4 border-emerald-700 inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{isHi ? 'आगे बढ़ें' : 'Continue'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-5 ${embedded ? '' : 'max-w-3xl mx-auto pb-8'}`}>
      {/* Top Quiz Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="text-sm font-bold text-slate-600">
          {title} ·{' '}
          <span className="tabular-nums text-slate-900">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>
        <div className="text-sm font-bold text-amber-700 tabular-nums">
          ⭐ {score} {isHi ? 'सही' : 'Correct'}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-3.5 w-full rounded-full bg-amber-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-orange-400 to-emerald-500 transition-all duration-300"
          style={{ width: `${((currentIndex + (answered ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-white border-2 border-slate-200 shadow-sm p-5 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
            {isHi ? question.prompt.hi : question.prompt.en}
          </h3>
          <button
            type="button"
            onClick={speakCurrentQuestion}
            aria-label="Listen to question"
            className="kid-btn w-12 h-12 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-700 shrink-0 flex items-center justify-center border-b-3 border-sky-300 cursor-pointer"
          >
            <Volume2 className="w-6 h-6" />
          </button>
        </div>

        {/* Visual Prompt Aids */}
        {question.type === 'count' && question.countEmoji && question.countTarget && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 flex flex-wrap items-center justify-center gap-4">
            {Array.from({ length: question.countTarget }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  playTapSound(audioEnabled);
                  speakText(String(idx + 1), language, { enabled: audioEnabled, slow: slowAudio });
                }}
                className="text-5xl sm:text-6xl hover:scale-110 active:scale-95 transition-transform cursor-pointer"
              >
                {question.countEmoji}
              </button>
            ))}
          </div>
        )}

        {question.type === 'fill-blank' && question.blankDisplay && (
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-6 text-center space-y-2">
            {question.visualEmoji && <div className="text-5xl">{question.visualEmoji}</div>}
            <div className="font-display text-3xl sm:text-4xl font-bold tracking-widest text-sky-900">
              {question.blankDisplay}
            </div>
          </div>
        )}

        {question.type === 'mcq' && question.visualEmoji && (
          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-5 text-center text-4xl sm:text-5xl">
            {question.visualEmoji}
          </div>
        )}

        {/* MECHANIC 1, 2, 5, 6: MCQ / Picture / Fill-Blank / Count Options */}
        {(question.type === 'mcq' ||
          question.type === 'picture' ||
          question.type === 'fill-blank' ||
          question.type === 'count') &&
          question.options && (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              {question.options.map((opt) => {
                const isPicked = selectedOption === opt.id;
                const isCorrectOpt = opt.id === question.correctOptionId;
                let styleClass =
                  'bg-[#FAF8F2] hover:bg-amber-50 border-slate-200 hover:border-amber-300 text-slate-900';

                if (answered && isCorrectOpt) {
                  styleClass = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                } else if (isPicked && !isCorrectOpt && !answered) {
                  styleClass = 'bg-amber-50 border-amber-400 text-amber-900';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleOptionClick(opt.id)}
                    className={`kid-btn min-h-[76px] sm:min-h-[88px] p-4 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer ${styleClass}`}
                  >
                    {opt.emoji && <span className="text-4xl sm:text-5xl">{opt.emoji}</span>}
                    <span className="font-display text-xl sm:text-2xl font-bold text-center">
                      {isHi && opt.labelHi ? opt.labelHi : opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

        {/* MECHANIC 3: MATCH THE PAIRS */}
        {question.type === 'match' && question.matchPairs && (
          <div className="space-y-3">
            <p className="text-sm font-bold text-slate-500">
              {isHi
                ? 'पहले बाएँ डिब्बे पर टैप करें, फिर दाएँ सही जोड़ी पर टैप करें।'
                : 'Tap one item on the left, then tap its matching partner on the right.'}
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                {question.matchPairs.map((pair) => {
                  const isMatched = matchedIds.includes(pair.id);
                  const isSelected = selectedLeftId === pair.id;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={isMatched}
                      onClick={() => {
                        playTapSound(audioEnabled);
                        setSelectedLeftId(pair.id);
                      }}
                      className={`kid-btn w-full min-h-[64px] px-4 py-3 rounded-2xl border-2 border-b-4 font-display text-xl font-bold cursor-pointer ${
                        isMatched
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-800 opacity-85'
                          : isSelected
                            ? 'bg-sky-100 border-sky-500 text-sky-900'
                            : 'bg-white border-slate-200 hover:border-amber-300 text-slate-900'
                      }`}
                    >
                      {pair.left} {isMatched && '✓'}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                {shuffledRightPairs.map((pair) => {
                  const isMatched = matchedIds.includes(pair.id);
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleRightPairClick(pair.id)}
                      className={`kid-btn w-full min-h-[64px] px-4 py-3 rounded-2xl border-2 border-b-4 font-display text-2xl font-bold cursor-pointer ${
                        isMatched
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-800 opacity-85'
                          : 'bg-[#FAF8F2] border-slate-200 hover:border-sky-400 text-slate-900'
                      }`}
                    >
                      {pair.right}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* MECHANIC 4: TAP / DRAG TO ORDER */}
        {question.type === 'drag-order' && question.orderItems && (
          <div className="space-y-5">
            {/* Answer Slots */}
            <div className="min-h-[76px] rounded-2xl bg-amber-50 border-2 border-dashed border-amber-300 p-4 flex flex-wrap items-center justify-center gap-3">
              {pickedOrder.length === 0 ? (
                <span className="text-sm font-bold text-amber-700">
                  {isHi ? 'नीचे दिए गए कार्ड को सही क्रम में दबाएँ' : 'Tap the tiles below in the right order'}
                </span>
              ) : (
                pickedOrder.map((tok, i) => (
                  <span
                    key={i}
                    className="px-5 py-2.5 rounded-2xl bg-white border-2 border-emerald-400 font-display text-2xl font-bold text-slate-900 shadow-xs"
                  >
                    {tok}
                  </span>
                ))
              )}
            </div>

            {/* Tile Pool */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {shuffledOrderPool.map((tok) => {
                const isUsed = pickedOrder.includes(tok);
                return (
                  <button
                    key={tok}
                    type="button"
                    disabled={isUsed || answered}
                    onClick={() => handlePickOrderToken(tok)}
                    className={`kid-btn min-w-[76px] min-h-[64px] px-5 py-3 rounded-2xl border-2 border-b-4 font-display text-2xl font-bold cursor-pointer ${
                      isUsed
                        ? 'bg-slate-100 border-slate-200 text-slate-400'
                        : 'bg-white border-sky-300 hover:bg-sky-50 text-sky-900'
                    }`}
                  >
                    {tok}
                  </button>
                );
              })}

              {pickedOrder.length > 0 && !answered && (
                <button
                  type="button"
                  onClick={() => {
                    playTapSound(audioEnabled);
                    setPickedOrder([]);
                  }}
                  className="min-h-[48px] px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer"
                >
                  {isHi ? 'फिर से' : 'Reset'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Friendly Feedback Banner (Never harsh) */}
        {feedback && (
          <div
            className={`rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 ${
              feedback.type === 'good'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-2.5 font-display text-xl font-bold">
              {feedback.type === 'good' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              ) : (
                <span className="text-2xl">😊</span>
              )}
              <span>{feedback.text}</span>
            </div>

            {answered && (
              <button
                type="button"
                onClick={handleNext}
                className="kid-btn min-h-[48px] px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold border-b-4 border-emerald-700 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>
                  {currentIndex + 1 < questions.length
                    ? isHi
                      ? 'अगला सवाल'
                      : 'Next Question'
                    : isHi
                      ? 'नतीजा देखें'
                      : 'See Score'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
