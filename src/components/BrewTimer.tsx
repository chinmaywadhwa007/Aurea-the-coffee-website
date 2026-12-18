import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { CafeAmbiencePill } from './CafeAmbiencePill';

interface TimerStage {
  label: string;
  startSec: number;
  waterRatio: number;
  tip: string;
}

interface BrewPreset {
  id: string;
  name: string;
  totalSec: number;
  coffeePerCup: number;
  waterPerCup: number;
  temp: string;
  stages: TimerStage[];
}

const BREW_PRESETS: BrewPreset[] = [
  {
    id: 'v60',
    name: 'V60 Pour-Over',
    totalSec: 165,
    coffeePerCup: 15,
    waterPerCup: 240,
    temp: '94°C',
    stages: [
      { label: 'Bloom', startSec: 0, waterRatio: 0.18, tip: 'Saturate grounds evenly & release CO₂' },
      { label: 'First Pour', startSec: 40, waterRatio: 0.62, tip: 'Slow golden spiral from center outward' },
      { label: 'Second Pour', startSec: 85, waterRatio: 1.0, tip: 'Gentle steady circles keeping level bed' },
      { label: 'Drawdown', startSec: 120, waterRatio: 1.0, tip: 'Swirl lightly once and let drip finish' },
    ],
  },
  {
    id: 'espresso',
    name: 'Espresso Shot',
    totalSec: 28,
    coffeePerCup: 18,
    waterPerCup: 36,
    temp: '93°C',
    stages: [
      { label: 'Pre-Infusion', startSec: 0, waterRatio: 0.12, tip: 'First velvety dark droplets form' },
      { label: 'Core Pull', startSec: 7, waterRatio: 0.85, tip: 'Warm honey-thick tiger-stripe stream' },
      { label: 'Crema Finish', startSec: 22, waterRatio: 1.0, tip: 'Stop right as stream blondes' },
    ],
  },
  {
    id: 'french-press',
    name: 'French Press',
    totalSec: 240,
    coffeePerCup: 18,
    waterPerCup: 270,
    temp: '94°C',
    stages: [
      { label: 'Bloom & Saturate', startSec: 0, waterRatio: 0.4, tip: 'Pour hot water & coat coarse grounds' },
      { label: 'Full Steep', startSec: 30, waterRatio: 1.0, tip: 'Rest lid gently on top, do not plunge yet' },
      { label: 'Break Crust & Press', startSec: 210, waterRatio: 1.0, tip: 'Stir crust gently, then press slowly' },
    ],
  },
  {
    id: 'aeropress',
    name: 'AeroPress',
    totalSec: 105,
    coffeePerCup: 15,
    waterPerCup: 210,
    temp: '89°C',
    stages: [
      { label: 'Pour & Stir', startSec: 0, waterRatio: 1.0, tip: 'Add water, stir smoothly 5 times' },
      { label: 'Steep', startSec: 15, waterRatio: 1.0, tip: 'Insert plunger to create gentle seal' },
      { label: 'Slow Press', startSec: 70, waterRatio: 1.0, tip: 'Press evenly until soft hiss' },
    ],
  },
  {
    id: 'chemex',
    name: 'Chemex',
    totalSec: 225,
    coffeePerCup: 18,
    waterPerCup: 290,
    temp: '93°C',
    stages: [
      { label: 'Bloom', startSec: 0, waterRatio: 0.16, tip: 'Wet grounds through thick bonded paper' },
      { label: 'Heart Pour', startSec: 45, waterRatio: 0.65, tip: 'Pour in quiet concentric rings' },
      { label: 'Top Off', startSec: 110, waterRatio: 1.0, tip: 'Keep walls rinsed clean of dry grounds' },
      { label: 'Final Draw', startSec: 160, waterRatio: 1.0, tip: 'Swirl carafe softly to aerate aromas' },
    ],
  },
];

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.58);
  } catch {
    // Ignore audio context restrictions
  }
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface BrewTimerProps {
  defaultMethodId?: string;
  compact?: boolean;
}

export function BrewTimer({ defaultMethodId = 'v60', compact = false }: BrewTimerProps) {
  const initialPreset = BREW_PRESETS.some((p) => p.id === defaultMethodId) ? defaultMethodId : 'v60';
  const [methodId, setMethodId] = useState(initialPreset);
  const [cups, setCups] = useState<1 | 2 | 4>(1);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [chimeOn, setChimeOn] = useState(true);
  const lastStageIdxRef = useRef(0);

  const preset = useMemo(
    () => BREW_PRESETS.find((p) => p.id === methodId) ?? BREW_PRESETS[0],
    [methodId]
  );

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= preset.totalSec) {
          setRunning(false);
          if (chimeOn) playChime();
          return preset.totalSec;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, preset.totalSec, chimeOn]);

  const currentStageIdx = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < preset.stages.length; i += 1) {
      if (elapsed >= preset.stages[i].startSec) idx = i;
    }
    return idx;
  }, [elapsed, preset.stages]);

  useEffect(() => {
    if (running && currentStageIdx !== lastStageIdxRef.current) {
      lastStageIdxRef.current = currentStageIdx;
      if (chimeOn) playChime();
    }
  }, [currentStageIdx, running, chimeOn]);

  const switchMethod = (id: string) => {
    setMethodId(id);
    setElapsed(0);
    setRunning(false);
    lastStageIdxRef.current = 0;
  };

  const reset = () => {
    setElapsed(0);
    setRunning(false);
    lastStageIdxRef.current = 0;
  };

  const stage = preset.stages[currentStageIdx];
  const coffeeGrams = preset.coffeePerCup * cups;
  const totalWater = preset.waterPerCup * cups;
  const targetStageWater = Math.round(totalWater * stage.waterRatio);
  const progress = Math.min(1, elapsed / preset.totalSec);
  const done = elapsed >= preset.totalSec;

  // Watch-bezel SVG math
  const r = 90;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className={`soft-card-shadow rounded-[22px] border gold-border-strong bg-white ${compact ? 'p-4.5 sm:p-6' : 'p-4.5 sm:p-8'}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow-rule mb-1 inline-flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
            Watch-Bezel Brew Timer
          </span>
          <h3 className="font-serif text-[1.8rem] font-medium leading-tight text-ink">
            {preset.name} Ritual
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border gold-border bg-pearl p-1" aria-label="Serving cups">
            {([1, 2, 4] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCups(n)}
                className={`relative rounded-full px-3 py-1 text-[0.72rem] font-semibold tabular-nums transition-colors ${
                  cups === n ? 'text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {cups === n && (
                  <motion.span
                    layoutId="timer-cups-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-gold"
                  />
                )}
                <span className="relative z-10">
                  {n} {n === 1 ? 'cup' : 'cups'}
                </span>
              </button>
            ))}
          </div>

          <CafeAmbiencePill
            variant="timer"
            suggestedPreset={methodId === 'espresso' ? 'steam' : 'pour'}
          />

          <button
            type="button"
            onClick={() => setChimeOn((v) => !v)}
            aria-label={chimeOn ? 'Mute stage chime' : 'Enable stage chime'}
            title={chimeOn ? 'Stage chime enabled' : 'Stage chime muted'}
            className="grid h-9 w-9 place-items-center rounded-full border gold-border bg-pearl text-gold-deep hover:border-gold"
          >
            {chimeOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-60" />}
          </button>
        </div>
      </div>

      {/* Method Tabs */}
      <div className="mobile-pill-rail mb-6 gap-2">
        {BREW_PRESETS.map((p) => {
          const active = methodId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => switchMethod(p.id)}
              className={`relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[0.74rem] font-medium transition-colors duration-200 ${
                active
                  ? 'text-white'
                  : 'border gold-border bg-pearl text-ink-secondary hover:border-gold hover:text-gold-deep'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="timer-method-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="gold-gradient absolute inset-0 rounded-full shadow-[0_4px_14px_rgba(184,147,74,0.25)]"
                />
              )}
              <span className="relative z-10">{p.name}</span>
            </button>
          );
        })}
      </div>

      <div className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
        {/* Circular Watch-Bezel Dial */}
      <div className="relative mx-auto flex h-[204px] w-[204px] items-center justify-center sm:h-[220px] sm:w-[220px]">
          <svg width={220} height={220} viewBox="0 0 220 220" className="h-full w-full -rotate-90">
            {/* Bezel ticks */}
            {Array.from({ length: 60 }, (_, i) => {
              const angle = (i * 6 * Math.PI) / 180;
              const isMajor = i % 5 === 0;
              const r1 = isMajor ? 99 : 102;
              const r2 = 106;
              return (
                <line
                  key={i}
                  x1={(110 + r1 * Math.cos(angle)).toFixed(1)}
                  y1={(110 + r1 * Math.sin(angle)).toFixed(1)}
                  x2={(110 + r2 * Math.cos(angle)).toFixed(1)}
                  y2={(110 + r2 * Math.sin(angle)).toFixed(1)}
                  stroke={isMajor ? 'var(--accent-gold)' : 'var(--border-gold)'}
                  strokeWidth={isMajor ? 1.5 : 0.8}
                />
              );
            })}
            <circle cx={110} cy={110} r={r} fill="none" stroke="var(--border-gold)" strokeWidth={4} />
            <circle
              cx={110}
              cy={110}
              r={r}
              fill="none"
              stroke="var(--accent-gold)"
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 0.6s linear' }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              {done ? 'Complete' : stage.label}
            </span>
            <span className="my-1 font-serif text-[2.85rem] font-medium leading-none tabular-nums text-ink">
              {formatSec(elapsed)}
            </span>
            <span className="text-[0.72rem] tabular-nums text-ink-muted">
              of {formatSec(preset.totalSec)}
            </span>
          </div>
        </div>

        {/* Live Guidance & Controls */}
        <div className="flex flex-col gap-4 sm:gap-5">
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
            <div className="rounded-[12px] border gold-border bg-pearl p-2.5 text-center sm:p-3">
              <span className="block font-serif text-[1.22rem] font-semibold leading-none tabular-nums text-ink sm:text-[1.45rem]">
                {coffeeGrams} g
              </span>
              <span className="mt-1 block text-[0.58rem] uppercase tracking-[0.12em] text-gold-deep sm:text-[0.62rem] sm:tracking-[0.14em]">
                Coffee
              </span>
            </div>
            <div className="rounded-[12px] border gold-border bg-pearl p-2.5 text-center sm:p-3">
              <span className="block font-serif text-[1.22rem] font-semibold leading-none tabular-nums text-ink sm:text-[1.45rem]">
                {targetStageWater} ml
              </span>
              <span className="mt-1 block text-[0.58rem] uppercase tracking-[0.12em] text-gold-deep sm:text-[0.62rem] sm:tracking-[0.14em]">
                Pour Target
              </span>
            </div>
            <div className="rounded-[12px] border gold-border bg-pearl p-2.5 text-center sm:p-3">
              <span className="block font-serif text-[1.22rem] font-semibold leading-none tabular-nums text-ink sm:text-[1.45rem]">
                {preset.temp}
              </span>
              <span className="mt-1 block text-[0.58rem] uppercase tracking-[0.12em] text-gold-deep sm:text-[0.62rem] sm:tracking-[0.14em]">
                Water Temp
              </span>
            </div>
          </div>

          <div className="rounded-[12px] border gold-border bg-champagne p-4">
            <p className="text-[0.88rem] font-medium text-ink">
              {done ? 'Your brew is ready—swirl gently, pour into warmed porcelain, and enjoy.' : stage.tip}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {preset.stages.map((s, idx) => (
                <span
                  key={s.label}
                  className={`rounded-full border px-2.5 py-0.5 text-[0.68rem] tabular-nums ${
                    idx === currentStageIdx && !done
                      ? 'border-gold bg-gold text-white font-medium'
                      : idx < currentStageIdx || done
                        ? 'gold-border bg-gold-pale text-gold-deep'
                        : 'gold-border bg-white text-ink-muted'
                  }`}
                >
                  {formatSec(s.startSec)} · {s.label}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={() => {
                if (done) reset();
                setRunning((prev) => !prev);
              }}
              className="gold-gradient gold-shadow inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.76rem] font-medium uppercase tracking-[0.07em] text-white sm:px-6 sm:text-[0.78rem]"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? 'Pause' : done ? 'Again' : elapsed > 0 ? 'Resume' : 'Start'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-white px-5 py-2.5 text-[0.76rem] font-medium uppercase tracking-[0.07em] text-ink hover:border-gold hover:text-gold-deep"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
