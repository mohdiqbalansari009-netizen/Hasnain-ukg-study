import { BookOpen, Home, Lock, Sparkles, Star, Trophy } from 'lucide-react';
import { AppRoute, Language } from '../types';
import { playTapSound } from '../utils/audio';

interface NavigationProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  language: Language;
  onToggleLanguage: () => void;
  audioEnabled: boolean;
}

export function TopNav({
  route,
  onNavigate,
  language,
  onToggleLanguage,
  audioEnabled,
}: NavigationProps) {
  const isHi = language === 'hi';

  const navItems: Array<{ label: string; route: AppRoute; active: boolean }> = [
    { label: isHi ? 'होम' : 'Home', route: { view: 'home' }, active: route.view === 'home' },
    {
      label: isHi ? 'रोज़ अभ्यास' : 'Daily Practice',
      route: { view: 'daily-practice' },
      active: route.view === 'daily-practice',
    },
    {
      label: isHi ? 'क्विज़' : 'Quiz',
      route: { view: 'quiz-hub' },
      active: route.view === 'quiz-hub' || route.view === 'quiz-play',
    },
    {
      label: isHi ? 'स्टार' : 'Progress',
      route: { view: 'progress' },
      active: route.view === 'progress',
    },
    {
      label: isHi ? 'माता-पिता' : 'Parents',
      route: { view: 'parent' },
      active: route.view === 'parent',
    },
  ];

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#FAF8F2]/95 backdrop-blur-md border-b border-amber-200/70">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            playTapSound(audioEnabled);
            onNavigate({ view: 'home' });
          }}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 hover:text-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isHi ? 'मेरी UKG पढ़ाई' : 'My UKG Study'}
        </button>

        {/* Zone 2: 5 concise single-line text links (Desktop) */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-bold text-slate-600">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                playTapSound(audioEnabled);
                onNavigate(item.route);
              }}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                item.active
                  ? 'text-orange-600 border-orange-500'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action (Language Toggle) */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => {
              playTapSound(audioEnabled);
              onToggleLanguage();
            }}
            aria-label="Switch language between Hindi and English"
            className="kid-btn min-h-[40px] px-4 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-semibold text-sm border-b-3 border-orange-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isHi ? 'English' : 'हिंदी'}
          </button>
        </div>
      </div>
    </header>
  );
}

export function BottomNav({
  route,
  onNavigate,
  language,
  audioEnabled,
}: Omit<NavigationProps, 'onToggleLanguage'>) {
  const isHi = language === 'hi';

  const tabs: Array<{
    id: string;
    label: string;
    icon: typeof Home;
    target: AppRoute;
    active: boolean;
  }> = [
    {
      id: 'home',
      label: isHi ? 'होम' : 'Home',
      icon: Home,
      target: { view: 'home' },
      active: route.view === 'home' || route.view === 'subject' || route.view === 'topic',
    },
    {
      id: 'daily',
      label: isHi ? 'अभ्यास' : 'Practice',
      icon: Sparkles,
      target: { view: 'daily-practice' },
      active: route.view === 'daily-practice' || route.view === 'revision',
    },
    {
      id: 'quiz',
      label: isHi ? 'क्विज़' : 'Quiz',
      icon: Trophy,
      target: { view: 'quiz-hub' },
      active: route.view === 'quiz-hub' || route.view === 'quiz-play',
    },
    {
      id: 'progress',
      label: isHi ? 'स्टार' : 'Stars',
      icon: Star,
      target: { view: 'progress' },
      active: route.view === 'progress',
    },
    {
      id: 'parent',
      label: isHi ? 'माता-पिता' : 'Parents',
      icon: Lock,
      target: { view: 'parent' },
      active: route.view === 'parent',
    },
  ];

  // Keep icon import used cleanly
  void BookOpen;

  return (
    <nav
      aria-label="Bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-amber-200/80 shadow-[0_-4px_16px_rgba(15,23,42,0.05)]"
    >
      <div className="grid grid-cols-5 h-full max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playTapSound(audioEnabled);
                onNavigate(tab.target);
              }}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                tab.active ? 'text-orange-600' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${tab.active ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[11px] font-bold leading-tight truncate max-w-[64px]">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
