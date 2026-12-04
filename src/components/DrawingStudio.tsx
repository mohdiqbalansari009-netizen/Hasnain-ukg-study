import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eraser, Palette, RotateCcw, Save } from 'lucide-react';
import { AppRoute, ProgressState, SavedDrawing } from '../types';
import { playCelebrationSound, playTapSound, speakText } from '../utils/audio';

interface DrawingStudioProps {
  progress: ProgressState;
  onNavigate: (route: AppRoute) => void;
  onSaveDrawing: (drawing: SavedDrawing) => void;
}

type StudioCategory = 'coloring' | 'english-trace' | 'hindi-trace' | 'number-trace' | 'free';

const CRAYONS = [
  { name: 'Red', hex: '#EF4444' },
  { name: 'Orange', hex: '#F97316' },
  { name: 'Yellow', hex: '#EAB308' },
  { name: 'Green', hex: '#22C55E' },
  { name: 'Sky Blue', hex: '#0EA5E9' },
  { name: 'Indigo', hex: '#6366F1' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Brown', hex: '#92400E' },
  { name: 'Black', hex: '#1E293B' },
];

const COLORING_TEMPLATES = [
  { id: 'apple', labelEn: 'Apple', labelHi: 'सेब', emoji: '🍎' },
  { id: 'mango', labelEn: 'Mango', labelHi: 'आम', emoji: '🥭' },
  { id: 'flower', labelEn: 'Flower', labelHi: 'फूल', emoji: '🌼' },
  { id: 'sun', labelEn: 'Smiling Sun', labelHi: 'सूरज', emoji: '☀️' },
  { id: 'cat', labelEn: 'Cute Cat', labelHi: 'बिल्ली', emoji: '🐱' },
  { id: 'house', labelEn: 'My House', labelHi: 'घर', emoji: '🏠' },
];

const EN_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const HI_LETTERS = ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'क', 'ख', 'ग', 'घ', 'च', 'प', 'म', 'र', 'स', 'ह'];
const NUMBERS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '१', '२', '३', '४', '५'];

function ColoringOutlineSvg({ templateId }: { templateId: string }) {
  switch (templateId) {
    case 'apple':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full pointer-events-none">
          <path d="M150 95 C150 65, 175 55, 190 50" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <path d="M162 72 C185 52, 215 62, 200 88 C182 94, 168 85, 162 72 Z" fill="none" stroke="#475569" strokeWidth="5" />
          <path
            d="M150 100 C105 80, 65 115, 72 170 C78 220, 115 258, 150 245 C185 258, 222 220, 228 170 C235 115, 195 80, 150 100 Z"
            fill="none"
            stroke="#334155"
            strokeWidth="6"
          />
        </svg>
      );
    case 'mango':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full pointer-events-none">
          <path d="M165 60 L158 92" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <path d="M162 78 C195 55, 225 75, 205 100 C185 108, 168 95, 162 78 Z" fill="none" stroke="#475569" strokeWidth="5" />
          <path
            d="M155 90 C100 95, 80 155, 95 205 C108 248, 155 262, 188 232 C215 208, 205 155, 198 125 C192 100, 175 88, 155 90 Z"
            fill="none"
            stroke="#334155"
            strokeWidth="6"
          />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full pointer-events-none">
          <line x1="150" y1="160" x2="150" y2="275" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="122" cy="225" rx="28" ry="14" transform="rotate(-25 122 225)" fill="none" stroke="#475569" strokeWidth="5" />
          <ellipse cx="178" cy="225" rx="28" ry="14" transform="rotate(25 178 225)" fill="none" stroke="#475569" strokeWidth="5" />
          <circle cx="150" cy="82" r="30" fill="none" stroke="#334155" strokeWidth="5" />
          <circle cx="195" cy="112" r="30" fill="none" stroke="#334155" strokeWidth="5" />
          <circle cx="178" cy="162" r="30" fill="none" stroke="#334155" strokeWidth="5" />
          <circle cx="122" cy="162" r="30" fill="none" stroke="#334155" strokeWidth="5" />
          <circle cx="105" cy="112" r="30" fill="none" stroke="#334155" strokeWidth="5" />
          <circle cx="150" cy="128" r="28" fill="#FFFFFF" stroke="#334155" strokeWidth="6" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full pointer-events-none">
          <circle cx="150" cy="150" r="65" fill="none" stroke="#334155" strokeWidth="6" />
          <circle cx="130" cy="138" r="5" fill="#334155" />
          <circle cx="170" cy="138" r="5" fill="#334155" />
          <path d="M128 164 Q150 185 172 164" fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="150"
              y1="62"
              x2="150"
              y2="34"
              stroke="#334155"
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${deg} 150 150)`}
            />
          ))}
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full pointer-events-none">
          <polygon points="88,125 98,65 135,98" fill="none" stroke="#334155" strokeWidth="6" strokeLinejoin="round" />
          <polygon points="212,125 202,65 165,98" fill="none" stroke="#334155" strokeWidth="6" strokeLinejoin="round" />
          <circle cx="150" cy="160" r="72" fill="none" stroke="#334155" strokeWidth="6" />
          <circle cx="125" cy="148" r="7" fill="#334155" />
          <circle cx="175" cy="148" r="7" fill="#334155" />
          <polygon points="143,168 157,168 150,178" fill="#334155" />
          <path d="M135 186 Q150 198 165 186" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="65" y1="162" x2="108" y2="168" stroke="#334155" strokeWidth="4" />
          <line x1="65" y1="182" x2="108" y2="178" stroke="#334155" strokeWidth="4" />
          <line x1="235" y1="162" x2="192" y2="168" stroke="#334155" strokeWidth="4" />
          <line x1="235" y1="182" x2="192" y2="178" stroke="#334155" strokeWidth="4" />
        </svg>
      );
    default: // house
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full pointer-events-none">
          <polygon points="55,145 150,62 245,145" fill="none" stroke="#334155" strokeWidth="6" strokeLinejoin="round" />
          <rect x="78" y="145" width="144" height="110" fill="none" stroke="#334155" strokeWidth="6" />
          <rect x="130" y="190" width="40" height="65" fill="none" stroke="#334155" strokeWidth="5" />
          <rect x="92" y="165" width="28" height="28" fill="none" stroke="#334155" strokeWidth="4" />
          <rect x="180" y="165" width="28" height="28" fill="none" stroke="#334155" strokeWidth="4" />
        </svg>
      );
  }
}

export function DrawingStudio({ progress, onNavigate, onSaveDrawing }: DrawingStudioProps) {
  const isHi = progress.language === 'hi';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const [category, setCategory] = useState<StudioCategory>('coloring');
  const [templateId, setTemplateId] = useState('apple');
  const [traceChar, setTraceChar] = useState('A');
  const [color, setColor] = useState(CRAYONS[0].hex);
  const [brushSize, setBrushSize] = useState(16);
  const [isEraser, setIsEraser] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    clearCanvas();
  }, [category, templateId, traceChar]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = isEraser ? 26 : brushSize;
    ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
    ctx.strokeStyle = color;
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleUp = () => {
    isDrawingRef.current = false;
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const title =
      category === 'coloring'
        ? COLORING_TEMPLATES.find((t) => t.id === templateId)?.labelEn || 'Coloring'
        : category === 'free'
          ? 'My Drawing'
          : `Trace ${traceChar}`;

    onSaveDrawing({
      id: `art_${Date.now()}`,
      title,
      dataUrl,
      createdAt: Date.now(),
    });
    setSavedNotice(true);
    playCelebrationSound(progress.audioEnabled);
    speakText(isHi ? 'शाबाश! आपका सुंदर चित्र सेव हो गया!' : 'Awesome! Your colorful drawing is saved!', progress.language, {
      enabled: progress.audioEnabled,
      slow: progress.slowAudio,
    });
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const categoryTabs: Array<{ id: StudioCategory; labelEn: string; labelHi: string }> = [
    { id: 'coloring', labelEn: 'Color Pictures', labelHi: 'रंग भरो' },
    { id: 'english-trace', labelEn: 'Trace A–Z', labelHi: 'A–Z लिखो' },
    { id: 'hindi-trace', labelEn: 'Trace अ–ह', labelHi: 'हिंदी अक्षर' },
    { id: 'number-trace', labelEn: 'Trace 1–10', labelHi: 'गिनती लिखो' },
    { id: 'free', labelEn: 'Free Draw', labelHi: 'खुला चित्र' },
  ];

  return (
    <div className="space-y-5 pb-8">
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

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-rose-700 inline-flex items-center gap-2">
          <Palette className="w-7 h-7" />
          <span>{isHi ? 'ड्राइंग और रंग भरो स्टूडियो' : 'Drawing & Coloring Studio'}</span>
        </h1>
      </div>

      {/* Mode Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categoryTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              playTapSound(progress.audioEnabled);
              setCategory(tab.id);
              if (tab.id === 'english-trace') setTraceChar('A');
              if (tab.id === 'hindi-trace') setTraceChar('अ');
              if (tab.id === 'number-trace') setTraceChar('1');
            }}
            className={`min-h-[44px] px-4 py-2 rounded-2xl font-display font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer ${
              category === tab.id
                ? 'bg-rose-500 text-white border-b-3 border-rose-700'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-rose-50'
            }`}
          >
            {isHi ? tab.labelHi : tab.labelEn}
          </button>
        ))}
      </div>

      {/* Sub-picker for templates or letters */}
      {category === 'coloring' && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {COLORING_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                playTapSound(progress.audioEnabled);
                setTemplateId(tpl.id);
              }}
              className={`min-h-[46px] px-4 py-2 rounded-2xl font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                templateId === tpl.id
                  ? 'bg-amber-400 text-slate-900 border-b-3 border-amber-600'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              <span className="text-xl">{tpl.emoji}</span>
              <span>{isHi ? tpl.labelHi : tpl.labelEn}</span>
            </button>
          ))}
        </div>
      )}

      {(category === 'english-trace' || category === 'hindi-trace' || category === 'number-trace') && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(category === 'english-trace'
            ? EN_LETTERS
            : category === 'hindi-trace'
              ? HI_LETTERS
              : NUMBERS
          ).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => {
                playTapSound(progress.audioEnabled);
                setTraceChar(ch);
                speakText(ch, progress.language, {
                  enabled: progress.audioEnabled,
                  slow: progress.slowAudio,
                });
              }}
              className={`min-w-[46px] min-h-[46px] px-3 rounded-xl font-display text-xl font-bold shrink-0 cursor-pointer ${
                traceChar === ch
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-800'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      )}

      {/* Main Canvas + Toolbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8">
          <div className="relative mx-auto w-full max-w-xl aspect-square rounded-3xl bg-white border-4 border-rose-200 shadow-sm overflow-hidden select-none touch-none">
            {/* Drawing Layer */}
            <canvas
              ref={canvasRef}
              width={600}
              height={600}
              onPointerDown={handleDown}
              onPointerMove={handleMove}
              onPointerUp={handleUp}
              onPointerCancel={handleUp}
              className="relative z-10 w-full h-full cursor-crosshair touch-none"
            />

            {/* Guide Overlay (on top with pointer-events-none so outlines remain crisp while coloring!) */}
            {category === 'coloring' && (
              <div className="pointer-events-none absolute inset-0 z-20 p-6">
                <ColoringOutlineSvg templateId={templateId} />
              </div>
            )}

            {(category === 'english-trace' ||
              category === 'hindi-trace' ||
              category === 'number-trace') && (
              <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
                <span className="font-display text-[220px] sm:text-[260px] leading-none font-bold text-slate-200/80 select-none">
                  {traceChar}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Crayon & Action Deck */}
        <div className="lg:col-span-4 rounded-3xl bg-white border-2 border-slate-200 p-5 space-y-5">
          <div>
            <div className="text-sm font-bold text-slate-600 mb-3">
              {isHi ? 'रंग चुनें (Crayons)' : 'Pick a Crayon Color'}
            </div>
            <div className="grid grid-cols-5 gap-2.5">
              {CRAYONS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={c.name}
                  onClick={() => {
                    playTapSound(progress.audioEnabled);
                    setIsEraser(false);
                    setColor(c.hex);
                  }}
                  className={`w-11 h-11 rounded-2xl cursor-pointer transition-transform ${
                    !isEraser && color === c.hex
                      ? 'scale-110 ring-4 ring-amber-300'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <button
                type="button"
                aria-label="Eraser"
                onClick={() => {
                  playTapSound(progress.audioEnabled);
                  setIsEraser(true);
                }}
                className={`w-11 h-11 rounded-2xl border-2 flex items-center justify-center cursor-pointer ${
                  isEraser
                    ? 'bg-rose-100 border-rose-500 text-rose-700 scale-110'
                    : 'bg-slate-100 border-slate-200 text-slate-600'
                }`}
              >
                <Eraser className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div>
            <div className="text-sm font-bold text-slate-600 mb-2">
              {isHi ? 'ब्रश का आकार' : 'Brush Size'}
            </div>
            <div className="flex items-center gap-2">
              {[10, 18, 30].map((size, idx) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    playTapSound(progress.audioEnabled);
                    setBrushSize(size);
                  }}
                  className={`flex-1 min-h-[44px] rounded-xl font-bold text-sm cursor-pointer ${
                    brushSize === size
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {idx === 0 ? (isHi ? 'पतला' : 'Small') : idx === 1 ? (isHi ? 'मध्यम' : 'Medium') : isHi ? 'मोटा' : 'Big'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                playTapSound(progress.audioEnabled);
                clearCanvas();
              }}
              className="kid-btn min-h-[50px] px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isHi ? 'साफ़ करें' : 'Clear'}</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="kid-btn min-h-[50px] px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold border-b-4 border-emerald-700 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isHi ? 'सेव करें' : 'Save (+3⭐)'}</span>
            </button>
          </div>

          {savedNotice && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-center font-bold text-emerald-800 inline-flex items-center justify-center gap-2 w-full">
              <CheckCircle2 className="w-5 h-5" />
              <span>{isHi ? 'चित्र सेव हो गया! ⭐' : 'Saved to Gallery! ⭐'}</span>
            </div>
          )}

          {progress.savedDrawings.length > 0 && (
            <div className="pt-2 space-y-2">
              <div className="text-xs font-bold text-slate-500">
                {isHi ? 'मेरे बनाए चित्र' : 'My Saved Artwork'} ({progress.savedDrawings.length})
              </div>
              <div className="grid grid-cols-3 gap-2">
                {progress.savedDrawings.slice(0, 3).map((art) => (
                  <div
                    key={art.id}
                    className="aspect-square rounded-xl bg-[#FAF8F2] border border-slate-200 overflow-hidden p-1"
                  >
                    <img src={art.dataUrl} alt={art.title} className="w-full h-full object-contain" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
