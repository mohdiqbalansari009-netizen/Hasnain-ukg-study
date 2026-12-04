import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, Star, Trophy } from 'lucide-react';
import { TERM_LABELS, getSubjectMeta, getTopicsBySubject } from '../data/curriculum';
import { AcademicSubjectId, AppRoute, ProgressState, TermId } from '../types';
import { playTapSound, speakText } from '../utils/audio';

interface SubjectHubProps {
  subjectId: AcademicSubjectId;
  progress: ProgressState;
  onNavigate: (route: AppRoute) => void;
}

export function SubjectHub({ subjectId, progress, onNavigate }: SubjectHubProps) {
  const isHi = progress.language === 'hi';
  const meta = getSubjectMeta(subjectId);
  const allTopics = getTopicsBySubject(subjectId);
  const [termFilter, setTermFilter] = useState<'all' | TermId>('all');

  const filteredTopics =
    termFilter === 'all' ? allTopics : allTopics.filter((t) => t.term === termFilter);

  const completedCount = allTopics.filter((t) => progress.completedTopics.includes(t.id)).length;

  const filterButtons: Array<{ id: 'all' | TermId; label: string }> = [
    { id: 'all', label: isHi ? 'सभी पाठ' : 'All Terms' },
    { id: 'term1', label: isHi ? TERM_LABELS.term1.hi : TERM_LABELS.term1.en },
    { id: 'term2', label: isHi ? TERM_LABELS.term2.hi : TERM_LABELS.term2.en },
    { id: 'revision', label: isHi ? TERM_LABELS.revision.hi : TERM_LABELS.revision.en },
    { id: 'final', label: isHi ? TERM_LABELS.final.hi : TERM_LABELS.final.en },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Back button */}
      <button
        type="button"
        onClick={() => {
          playTapSound(progress.audioEnabled);
          onNavigate({ view: 'home' });
        }}
        className="kid-btn min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-2 hover:bg-slate-50 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{isHi ? 'होम पर वापस जाएँ' : 'Back to Home'}</span>
      </button>

      {/* Subject Hero */}
      <section className={`rounded-3xl bg-white border-2 ${meta.borderColor} overflow-hidden shadow-sm`}>
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-5 relative min-h-[180px]">
            <img
              src={meta.bannerImage}
              alt={meta.title.en}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-4">
            <div className="text-sm font-bold text-slate-500">
              {isHi ? 'UP बोर्ड कक्षा UKG' : 'UP Board Class UKG'} ·{' '}
              <span className="tabular-nums">
                {completedCount}/{allTopics.length} {isHi ? 'पाठ पूरे' : 'Topics Done'}
              </span>
            </div>
            <h1 className={`font-display text-3xl sm:text-4xl font-bold ${meta.textAccent}`}>
              {isHi ? meta.title.hi : meta.title.en}
            </h1>
            <p className="text-slate-600 font-semibold">
              {isHi ? meta.subtitle.hi : meta.subtitle.en}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  playTapSound(progress.audioEnabled);
                  onNavigate({
                    view: 'quiz-play',
                    mode: 'subject',
                    subjectId,
                    title: `${meta.title.en} Quiz`,
                    titleHi: `${meta.title.hi} क्विज़`,
                  });
                }}
                className={`kid-btn min-h-[48px] px-5 py-2.5 rounded-2xl text-white font-display font-bold border-b-4 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${meta.buttonBg}`}
              >
                <Trophy className="w-5 h-5" />
                <span>{isHi ? `${meta.title.hi} क्विज़ खेलें` : `Play ${meta.title.en} Quiz`}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Term Filter Segmented Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filterButtons.map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => {
              playTapSound(progress.audioEnabled);
              setTermFilter(btn.id);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              termFilter === btn.id
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Topic Cards */}
      {filteredTopics.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-3">
          <p className="text-lg font-bold text-slate-700">
            {isHi ? 'इस टर्म में अभी कोई अलग पाठ नहीं है।' : 'All lessons for this subject are in other terms.'}
          </p>
          <button
            type="button"
            onClick={() => setTermFilter('all')}
            className="kid-btn min-h-[44px] px-5 py-2 rounded-xl bg-orange-500 text-white font-bold cursor-pointer"
          >
            {isHi ? 'सभी पाठ देखें' : 'Show All Topics'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTopics.map((topic, index) => {
            const isDone = progress.completedTopics.includes(topic.id);
            const stars = progress.topicStars[topic.id] || 0;
            const termName = isHi ? TERM_LABELS[topic.term].hi : TERM_LABELS[topic.term].en;

            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  playTapSound(progress.audioEnabled);
                  speakText(isHi ? topic.title.hi : topic.title.en, progress.language, {
                    enabled: progress.audioEnabled,
                    slow: progress.slowAudio,
                  });
                  onNavigate({ view: 'topic', subjectId, topicId: topic.id });
                }}
                className="kid-btn text-left rounded-3xl bg-white border-2 border-slate-200 hover:border-amber-300 border-b-4 p-5 flex items-center gap-4 cursor-pointer"
              >
                <div
                  className={`w-16 h-16 rounded-2xl shrink-0 flex items-center justify-center font-display text-2xl font-bold ${topic.accentBg}`}
                >
                  {topic.icon}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    <span>
                      {isHi ? `पाठ ${index + 1}` : `Lesson ${index + 1}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{termName}</span>
                    {isDone && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-600 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isHi ? 'पूरा हुआ' : 'Done'}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold text-slate-900 truncate">
                    {isHi ? topic.title.hi : topic.title.en}
                  </h3>

                  <p className="text-sm text-slate-600 line-clamp-1">
                    {isHi ? topic.shortDesc.hi : topic.shortDesc.en}
                  </p>
                </div>

                <div className="shrink-0 flex flex-col items-end gap-2">
                  {stars > 0 && (
                    <div className="flex items-center gap-0.5 text-amber-500">
                      <Star className="w-4 h-4 fill-amber-400" />
                      <span className="text-xs font-bold tabular-nums">{stars}</span>
                    </div>
                  )}
                  <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
