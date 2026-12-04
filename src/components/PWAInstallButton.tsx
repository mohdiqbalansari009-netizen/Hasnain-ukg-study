import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';
import { playTapSound } from '../utils/audio';

interface PWAInstallButtonProps {
  language: Language;
  audioEnabled?: boolean;
  variant?: 'hero' | 'settings';
}

export function PWAInstallButton({
  language,
  audioEnabled = true,
  variant = 'hero',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const isHi = language === 'hi';

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          playTapSound(audioEnabled);
          void install();
        }}
        className={
          variant === 'hero'
            ? 'kid-btn min-h-[52px] px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-display text-base font-bold border-b-4 border-sky-700 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap'
            : 'kid-btn min-h-[46px] px-5 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap'
        }
      >
        <Download className="w-5 h-5" />
        <span>{isHi ? 'ऐप इंस्टॉल करें' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            playTapSound(audioEnabled);
            setShowIOSGuide(true);
          }}
          className={
            variant === 'hero'
              ? 'kid-btn min-h-[52px] px-5 py-3 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-display text-base font-bold border-b-4 border-sky-300 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap'
              : 'kid-btn min-h-[46px] px-5 py-2.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap'
          }
        >
          <Share className="w-5 h-5" />
          <span>{isHi ? 'होम स्क्रीन पर जोड़ें' : 'Install on iPhone / iPad'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white border-2 border-amber-200 p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {isHi ? 'iPhone / iPad पर इंस्टॉल करें' : 'Install Hasnain UKG Study'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="space-y-2 text-sm font-semibold text-slate-700 list-decimal pl-5">
                <li>
                  {isHi
                    ? 'Safari के नीचे Share बटन पर टैप करें।'
                    : 'Tap the Share button in the Safari toolbar.'}
                </li>
                <li>
                  {isHi
                    ? 'नीचे स्क्रॉल करें और "Add to Home Screen" चुनें।'
                    : 'Scroll down and tap "Add to Home Screen".'}
                </li>
                <li>
                  {isHi
                    ? '"Add" दबाएँ — ऐप आपके होम स्क्रीन पर जुड़ जाएगा!'
                    : 'Tap "Add" to open Hasnain UKG Study like a full app!'}
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="kid-btn w-full min-h-[46px] rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold border-b-4 border-orange-700 cursor-pointer"
              >
                {isHi ? 'समझ गया' : 'Got It'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
