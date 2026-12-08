import React, { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Wind } from 'lucide-react';
import { UIStrings } from '../utils/i18n';

interface BreathingStudioProps {
  t: UIStrings;
  autoStartSignal?: number;
}

type PatternKey = '478' | 'box';
type PhaseKey = 'inhale' | 'hold' | 'exhale' | 'rest';

interface PhaseSpec {
  phase: PhaseKey;
  seconds: number;
}

const PATTERNS: Record<PatternKey, PhaseSpec[]> = {
  '478': [
    { phase: 'inhale', seconds: 4 },
    { phase: 'hold', seconds: 7 },
    { phase: 'exhale', seconds: 8 },
  ],
  box: [
    { phase: 'inhale', seconds: 4 },
    { phase: 'hold', seconds: 4 },
    { phase: 'exhale', seconds: 4 },
    { phase: 'rest', seconds: 4 },
  ],
};

export const BreathingStudio: React.FC<BreathingStudioProps> = ({ t, autoStartSignal }) => {
  const [pattern, setPattern] = useState<PatternKey>('478');
  const [isRunning, setIsRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PATTERNS['478'][0].seconds);
  const [cycles, setCycles] = useState(0);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  useEffect(() => {
    if (autoStartSignal && autoStartSignal > 0) {
      setPhaseIdx(0);
      setSecondsLeft(PATTERNS[pattern][0].seconds);
      setIsRunning(true);
    }
  }, [autoStartSignal, pattern]);

  useEffect(() => {
    if (!isRunning) return;
    const specs = PATTERNS[pattern];

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((currentIdx) => {
          const nextIdx = (currentIdx + 1) % specs.length;
          if (nextIdx === 0) {
            setCycles((c) => c + 1);
          }
          setSecondsLeft(specs[nextIdx].seconds);
          return nextIdx;
        });
        return prev;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, pattern]);

  const selectPattern = (next: PatternKey) => {
    setPattern(next);
    setIsRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(PATTERNS[next][0].seconds);
    setCycles(0);
  };

  const reset = () => {
    setIsRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(PATTERNS[pattern][0].seconds);
    setCycles(0);
  };

  const currentPhase = PATTERNS[pattern][phaseIdx]?.phase ?? 'inhale';
  const phaseLabel =
    currentPhase === 'inhale'
      ? t.inhale
      : currentPhase === 'hold'
        ? t.hold
        : currentPhase === 'exhale'
          ? t.exhale
          : t.restPhase;

  const orbScale = !isRunning
    ? 'scale(1)'
    : currentPhase === 'inhale'
      ? 'scale(1.24)'
      : currentPhase === 'hold'
        ? 'scale(1.24)'
        : 'scale(0.86)';

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-24 md:pb-10">
      <div className="max-w-2xl">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl text-balance">
          {t.breatheTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          {t.breatheSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Breathing Visualizer */}
        <section className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-slate-800/80 bg-[#0D1424]/75 p-6 sm:p-8 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => selectPattern('478')}
              className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pattern === '478'
                  ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
                  : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {t.breathe478}
            </button>
            <button
              type="button"
              onClick={() => selectPattern('box')}
              className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pattern === 'box'
                  ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
                  : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {t.breatheBox}
            </button>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            {pattern === '478' ? t.breathe478Desc : t.breatheBoxDesc}
          </p>

          {/* Animated Orb */}
          <div className="my-10 flex flex-col items-center justify-center">
            <div className="relative flex h-56 w-56 items-center justify-center">
              <div
                className="absolute inset-0 rounded-full bg-sky-500/10 blur-2xl transition-transform duration-[1800ms] ease-in-out"
                style={{ transform: orbScale }}
              />
              <div
                className="absolute inset-4 rounded-full border border-sky-400/25 bg-gradient-to-br from-sky-500/20 via-blue-900/30 to-slate-900/60 transition-transform duration-[1800ms] ease-in-out"
                style={{ transform: orbScale }}
              />
              <div className="relative z-10 flex flex-col items-center text-center">
                <Wind className="mb-2 h-5 w-5 text-sky-300/80" />
                <span className="font-display text-3xl font-semibold tabular-nums text-slate-100">
                  {secondsLeft}
                </span>
                <span className="mt-1 text-xs font-medium text-sky-200">
                  {phaseLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/70 pt-5">
            <div className="text-xs text-slate-400">
              <span>{t.cycleCount}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span className="font-semibold tabular-nums text-slate-200">{cycles}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.resetSession}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-sky-500/90 px-5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isRunning ? t.pauseSession : t.startSession}</span>
              </button>
            </div>
          </div>
        </section>

        {/* 5-4-3-2-1 Grounding Walk */}
        <section className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-slate-800/80 bg-[#0D1424]/75 p-6 sm:p-8 backdrop-blur-md">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              {t.groundingTitle}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              {t.groundingDesc}
            </p>

            <div className="mt-6 space-y-2.5">
              {t.groundingSteps.map((step, idx) => {
                const done = checkedSteps.includes(idx);
                return (
                  <button
                    key={step.sense}
                    type="button"
                    onClick={() => toggleStep(idx)}
                    className={`flex w-full items-start gap-3.5 rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                      done
                        ? 'border-sky-400/30 bg-sky-500/10'
                        : 'border-slate-800/80 bg-[#070B14]/50 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold tabular-nums ${
                        done
                          ? 'bg-sky-400 text-slate-950'
                          : 'border border-slate-700 bg-slate-900 text-sky-300'
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : step.count}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-200">{step.sense}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{step.prompt}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {checkedSteps.length === t.groundingSteps.length && (
            <div className="mt-5 rounded-2xl border border-sky-400/25 bg-sky-500/10 px-4 py-3 text-xs leading-relaxed text-sky-200">
              {t.groundingDone}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
