import React, { useEffect, useRef, useState } from 'react';
import { Eraser, RotateCcw } from 'lucide-react';
import { Language } from '../types';
import { playSuccessSound, playTapSound } from '../utils/audio';

interface TracingPadProps {
  guideChar: string;
  language: Language;
  audioEnabled: boolean;
  onTraced?: () => void;
}

const TRACE_COLORS = ['#EA580C', '#0284C7', '#059669', '#E11D48', '#7C3AED'];

export function TracingPad({ guideChar, language, audioEnabled, onTraced }: TracingPadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const [color, setColor] = useState(TRACE_COLORS[0]);
  const [praised, setPraised] = useState(false);
  const isHi = language === 'hi';

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    strokeCountRef.current = 0;
    setPraised(false);
  };

  useEffect(() => {
    clearCanvas();
  }, [guideChar]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 18;
    ctx.strokeStyle = color;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    strokeCountRef.current += 1;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (strokeCountRef.current > 12 && !praised) {
      setPraised(true);
      playSuccessSound(audioEnabled);
      onTraced?.();
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative mx-auto w-full max-w-md aspect-square rounded-3xl bg-[#FFFDF7] border-4 border-dashed border-amber-300 overflow-hidden select-none touch-none">
        {/* Writing Notebook Lines */}
        <div className="pointer-events-none absolute inset-x-0 top-1/4 border-t border-sky-200/80" />
        <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-rose-200/80" />
        <div className="pointer-events-none absolute inset-x-0 top-3/4 border-t border-sky-200/80" />

        {/* Faint Tracing Guide Letter */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="font-display text-[170px] sm:text-[200px] leading-none font-bold text-slate-300/65 select-none">
            {guideChar}
          </span>
        </div>

        <canvas
          ref={canvasRef}
          width={420}
          height={420}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 w-full h-full cursor-crosshair touch-none"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-2xl border border-slate-200">
          {TRACE_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Select color ${c}`}
              onClick={() => {
                playTapSound(audioEnabled);
                setColor(c);
              }}
              className={`w-9 h-9 rounded-full cursor-pointer transition-transform ${
                color === c ? 'scale-110 ring-4 ring-amber-300' : 'hover:scale-105'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            playTapSound(audioEnabled);
            clearCanvas();
          }}
          className="kid-btn min-h-[44px] px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isHi ? 'साफ़ करें' : 'Clear'}</span>
        </button>

        {praised && (
          <span className="font-display text-lg font-bold text-emerald-700 inline-flex items-center gap-1">
            <Eraser className="w-4 h-4 hidden" />
            {isHi ? 'शाबाश! बहुत सुंदर लिखा ⭐' : 'Great tracing! ⭐'}
          </span>
        )}
      </div>
    </div>
  );
}
